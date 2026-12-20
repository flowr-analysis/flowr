import { constants } from 'buffer';
import { StringDecoder } from 'string_decoder';
import { sendMessage } from './send';
import { answerForValidationError, validateBaseMessageFormat, validateMessage } from './validate';
import {
	type FileAnalysisRequestMessage,
	type FileAnalysisResponseMessageCompact,
	type FileAnalysisResponseMessageJson,
	type FileAnalysisResponseMessageNQuads,
	requestAnalysisMessage
} from './messages/message-analysis';
import { requestSliceMessage, type SliceRequestMessage, type SliceResponseMessage } from './messages/message-slice';
import type { FlowrErrorMessage } from './messages/message-error';
import type { IdMessageBase } from './messages/all-messages';
import type { Socket } from './net';
import { serverLog } from './server';
import type { ILogObj, Logger } from 'tslog';
import {
	type ExecuteEndMessage,
	type ExecuteIntermediateResponseMessage,
	type ExecuteRequestMessage,
	requestExecuteReplExpressionMessage
} from './messages/message-repl';
import { replProcessAnswer } from '../core';
import { lazyLog } from '../../../util/log';
import { cfg2quads, type ControlFlowInformation } from '../../../control-flow/control-flow-graph';
import { defaultQuadIdGenerator, type QuadSerializationConfiguration } from '../../../util/quads';
import { printStepResult, StepOutputFormat } from '../../../core/print/print';
import { PARSE_WITH_R_SHELL_STEP } from '../../../core/steps/all/core/00-parse';
import { NORMALIZE } from '../../../core/steps/all/core/10-normalize';
import { STATIC_DATAFLOW } from '../../../core/steps/all/core/20-dataflow';
import { ansiFormatter, voidFormatter } from '../../../util/text/ansi';
import type { DEFAULT_SLICING_PIPELINE, TREE_SITTER_DATAFLOW_PIPELINE } from '../../../core/steps/pipeline/default-pipelines';
import type { PipelineOutput, PipelinePerStepMetaInformation } from '../../../core/steps/pipeline/pipeline';
import type { DeepPartial } from 'ts-essentials';
import { DataflowGraph } from '../../../dataflow/graph/graph';
import * as tmp from 'tmp';
import fs from 'fs';
import type { RParseRequests } from '../../../r-bridge/retriever';
import { type QueryRequestMessage, type QueryResponseMessage, requestQueryMessage } from './messages/message-query';
import type { KnownParser, ParseStepOutput } from '../../../r-bridge/parser';
import { compact } from './compact';
import type { FlowrConfig } from '../../../config';
import { FlowrAnalyzerBuilder } from '../../../project/flowr-analyzer-builder';
import type { FlowrAnalyzer } from '../../../project/flowr-analyzer';
import type { NormalizedAst } from '../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import type { DataflowInformation } from '../../../dataflow/info';
import type { Tree } from 'web-tree-sitter';
import { SliceDirection } from '../../../util/slice-direction';

/**
 * Each connection handles a single client, answering to its requests.
 * There is no need to construct this class manually, {@link FlowRServer} will do it for you.
 */
export class FlowRServerConnection {
	private readonly socket:              Socket;
	private readonly parser:              KnownParser;
	private readonly name:                string;
	private readonly logger:              Logger<ILogObj>;
	private readonly allowRSessionAccess: boolean;
	private readonly config:              FlowrConfig;

	// maps token to information
	private readonly fileMap = new Map<string, {
		filename?: string,
		analyzer:  FlowrAnalyzer
	}>();

	// we do not have to ensure synchronized shell-access as we are always running synchronized
	constructor(socket: Socket, name: string, parser: KnownParser, allowRSessionAccess: boolean, config: FlowrConfig) {
		this.config = config;
		this.socket = socket;
		this.parser = parser;
		this.name = name;
		/* no logger of its own, as the server would keep it after the connection is gone */
		this.logger = serverLog;
		this.socket.on('data', data => this.handleData(data));
		this.socket.on('error', e => this.logger.error(`[${this.name}] Error while handling connection: ${String(e)}`));
		this.socket.on('close', () => {
			this.fileMap.clear();
		});
		this.allowRSessionAccess = allowRSessionAccess;
	}

	private currentMessageBuffer = '';
	/* a chunk may end within a character */
	private readonly decoder = new StringDecoder('utf8');
	/* requests of a single client share one analyzer, so we handle them one after another to avoid racing on it */
	private requestQueue: Promise<void> = Promise.resolve();
	/** Every message is a line, of which a chunk holds any number, or just a part of one. */
	private handleData(data: Buffer) {
		if(this.currentMessageBuffer.length + data.length > constants.MAX_STRING_LENGTH) {
			this.currentMessageBuffer = '';
			this.sendError(undefined, 'The message is too long.', true);
			this.socket.end();
			return;
		}
		const [end, ...next] = this.decoder.write(data).split('\n');
		this.currentMessageBuffer += end;
		for(const start of next) {
			const message = this.currentMessageBuffer;
			this.currentMessageBuffer = start;
			if(message.trim() !== '') {
				this.handleMessage(message);
			}
		}
	}

	private handleMessage(message: string) {
		lazyLog(this.logger, 'debug', () => `[${this.name}] Received message: ${message}`);

		const request = validateBaseMessageFormat(message);
		if(request.type === 'error') {
			answerForValidationError(this.socket, request);
			return;
		}
		this.requestQueue = this.requestQueue
			/* the other clients get their turn in between */
			.then(() => new Promise<void>(resolve => setImmediate(resolve)))
			.then(() => this.dispatch(request.message))
			.catch(e => {
				this.logger.error(`[${this.name}] Error while handling request: ${String(e)}`);
				this.sendError(request.message.id, `Error while handling request: ${String(e)}`);
			});
	}

	private dispatch(message: IdMessageBase): Promise<void> {
		switch(message.type) {
			case 'request-file-analysis':
				return this.handleFileAnalysisRequest(message as FileAnalysisRequestMessage);
			case 'request-slice':
				return this.handleSliceRequest(message as SliceRequestMessage);
			case 'request-repl-execution':
				return this.handleRepl(message as ExecuteRequestMessage);
			case 'request-query':
				return this.handleQueryRequest(message as QueryRequestMessage);
			default:
				this.sendError(message.id, `The message type ${JSON.stringify(message.type as string | undefined ?? 'undefined')} is not supported.`, true);
				this.socket.end();
				return Promise.resolve();
		}
	}

	private async handleFileAnalysisRequest(base: FileAnalysisRequestMessage) {
		const requestResult = validateMessage(base, requestAnalysisMessage);
		if(requestResult.type === 'error') {
			answerForValidationError(this.socket, requestResult, base.id);
			return;
		}
		const message = requestResult.message;
		this.logger.info(`[${this.name}] Received file analysis request for ${message.filename ?? 'unknown file'}${message.filetoken ? ' with token: ' + message.filetoken : ''}`);

		if(message.content === undefined && message.filepath === undefined) {
			sendMessage<FileAnalysisResponseMessageJson>(this.socket, {
				type:    'response-file-analysis',
				format:  'json',
				id:      message.id,
				results: {} as FileAnalysisResponseMessageJson['results']
			});
			this.invalidateTokens(message.invalidateToken);
			return;
		}

		if(message.filetoken && this.fileMap.has(message.filetoken)) {
			this.logger.warn(`[${this.name}] File token ${message.filetoken} already exists. Overwriting.`);
			// explicitly delete the previous store
			this.fileMap.delete(message.filetoken);
		}

		const tempFile = tmp.fileSync({ postfix: '.R' });
		try {
			const analyzer = await this.createAnalyzerForRequest(message, tempFile.name);
			await this.sendFileAnalysisResponse(analyzer, message);
		} catch(e) {
			this.logger.error(`[${this.name}] Error while analyzing file ${message.filename ?? 'unknown file'}: ${String(e)}`);
			this.sendError(message.id, `Error while analyzing file ${message.filename ?? 'unknown file'}: ${String(e)}`);
		} finally {
			// this is an interestingly named function that means "I am a callback that removes a file" - so this deletes the file
			tempFile.removeCallback();
		}
		this.invalidateTokens(message.invalidateToken);
	}

	private invalidateTokens(invalidateToken: string | readonly string[] | undefined) {
		if(!invalidateToken) {
			return;
		}
		const tokens = typeof invalidateToken === 'string' ? [invalidateToken] : invalidateToken;
		for(const token of tokens) {
			if(this.fileMap.delete(token)) {
				this.logger.info(`[${this.name}] Invalidated file token ${token}`);
			} else {
				this.logger.warn(`[${this.name}] Cannot invalidate unknown file token ${token}`);
			}
		}
	}

	private async sendFileAnalysisResponse(analyzer: FlowrAnalyzer, message: FileAnalysisRequestMessage): Promise<void> {
		let cfg: ControlFlowInformation | undefined = undefined;
		if(message.cfg) {
			cfg = await analyzer.controlflow();
		}

		const config = (): QuadSerializationConfiguration => ({ context: message.filename ?? 'unknown', getId: defaultQuadIdGenerator() });
		if(message.format === 'n-quads') {
			sendMessage<FileAnalysisResponseMessageNQuads>(this.socket, {
				type:    'response-file-analysis',
				format:  'n-quads',
				id:      message.id,
				cfg:     cfg ? cfg2quads(cfg, config()) : undefined,
				results: {
					parse:     await printStepResult(PARSE_WITH_R_SHELL_STEP, await analyzer.parse() as ParseStepOutput<string>, StepOutputFormat.RdfQuads, config()),
					normalize: await printStepResult(NORMALIZE, await analyzer.normalize(), StepOutputFormat.RdfQuads, config()),
					dataflow:  await printStepResult(STATIC_DATAFLOW, await analyzer.dataflow(), StepOutputFormat.RdfQuads, config())
				}
			});
		} else {
			const sanitizedResults = sanitizeAnalysisResults(await analyzer.parse(), await analyzer.normalize(), await analyzer.dataflow());
			if(message.format === 'compact') {
				sendMessage<FileAnalysisResponseMessageCompact>(this.socket, {
					type:    'response-file-analysis',
					format:  'compact',
					id:      message.id,
					cfg:     cfg ? compact(cfg) : undefined,
					results: compact(sanitizedResults)
				});
			} else {
				sendMessage(this.socket, { type: 'response-file-analysis', format: 'json', id: message.id, cfg, results: sanitizedResults });
			}
		}
	}

	private async createAnalyzerForRequest(message: FileAnalysisRequestMessage, tempFile: string) {
		let request: RParseRequests;
		if(message.content !== undefined) {
			// we store the code in a temporary file in case it's too big for the shell to handle
			fs.writeFileSync(tempFile, message.content ?? '');
			request = { request: 'file', content: tempFile };
		} else if(message.filepath !== undefined) {
			if(typeof message.filepath === 'string') {
				request = { request: 'file', content: message.filepath };
			} else {
				request = message.filepath.map(fp => ({ request: 'file', content: fp }));
			}
		} else {
			throw new Error('Either content or filepath must be defined.');
		}

		const analyzer = await new FlowrAnalyzerBuilder()
			.setConfig(this.config)
			.setParser(this.parser)
			.build();
		analyzer.addRequest(request);

		if(message.filetoken) {
			this.logger.info(`[${this.name}] Storing file token ${message.filetoken}`);
			this.fileMap.set(message.filetoken, { filename: message.filename, analyzer: analyzer });
		}
		return analyzer;
	}

	private sendError(id: string | undefined, reason: string, fatal = false): void {
		try {
			sendMessage<FlowrErrorMessage>(this.socket, { id, type: 'error', fatal, reason });
		} catch(e) {
			/* nobody is left to tell, but the requests waiting must not fail because of this one */
			this.logger.error(`[${this.name}] Cannot send the error "${reason}": ${String(e)}`);
		}
	}

	/** Looks up the analysis stored for the given file token, answering with an error message if there is none. */
	private getAnalyzedFile(request: { id?: string, filetoken: string }) {
		const fileInformation = this.fileMap.get(request.filetoken);
		if(!fileInformation) {
			this.sendError(request.id, `The file token ${request.filetoken} has never been analyzed.`);
		}
		return fileInformation;
	}

	private async handleSliceRequest(base: SliceRequestMessage): Promise<void> {
		const requestResult = validateMessage(base, requestSliceMessage);
		if(requestResult.type === 'error') {
			answerForValidationError(this.socket, requestResult, base.id);
			return;
		}

		const request = requestResult.message;
		this.logger.info(`[${this.name}] Received ${request.direction ?? SliceDirection.Backward} slice request for token ${request.filetoken} with criteria ${JSON.stringify(request.criterion)}`);

		const fileInformation = this.getAnalyzedFile(request);
		if(!fileInformation) {
			return;
		}

		try {
			const result = await fileInformation.analyzer.query({
				type:            'static-slice',
				criteria:        request.criterion,
				noMagicComments: request.noMagicComments,
				direction:       request.direction
			});
			sendMessage<SliceResponseMessage>(this.socket, { type: 'response-slice', id: request.id, results: result });
		} catch(e) {
			this.logger.error(`[${this.name}] Error while analyzing file for token ${request.filetoken}: ${String(e)}`);
			this.sendError(request.id, `Error while analyzing file for token ${request.filetoken}: ${String(e)}`);
		}
	}

	private async handleRepl(base: ExecuteRequestMessage): Promise<void> {
		const requestResult = validateMessage(base, requestExecuteReplExpressionMessage);

		if(requestResult.type === 'error') {
			answerForValidationError(this.socket, requestResult, base.id);
			return;
		}

		const request = requestResult.message;

		const out = (stream: 'stdout' | 'stderr', msg: string) => {
			sendMessage<ExecuteIntermediateResponseMessage>(this.socket, {
				type:   'response-repl-execution',
				id:     request.id,
				result: msg,
				stream
			});
		};

		const analyzer = new FlowrAnalyzerBuilder()
			.setConfig(this.config)
			.setParser(this.parser)
			.buildSync();

		await replProcessAnswer(analyzer, {
			formatter: request.ansi ? ansiFormatter : voidFormatter,
			stdout:    msg => out('stdout', msg),
			stderr:    msg => out('stderr', msg)
		}, request.expression,
		this.allowRSessionAccess,
		/* remote */ true
		);
		sendMessage<ExecuteEndMessage>(this.socket, { type: 'end-repl-execution', id: request.id });
	}

	private async handleQueryRequest(base: QueryRequestMessage): Promise<void> {
		const requestResult = validateMessage(base, requestQueryMessage);

		if(requestResult.type === 'error') {
			answerForValidationError(this.socket, requestResult, base.id);
			return;
		}

		const request = requestResult.message;
		this.logger.info(`[${this.name}] Received query request`);

		const fileInformation = this.getAnalyzedFile(request);
		if(!fileInformation) {
			return;
		}

		try {
			const results = await fileInformation.analyzer.query(request.query);
			sendMessage<QueryResponseMessage>(this.socket, { type: 'response-query', id: request.id, results });
		} catch(e) {
			this.logger.error(`[${this.name}] Error while executing query: ${String(e)}`);
			this.sendError(request.id, `Error while executing query: ${String(e)}`);
		}
	}
}

/** Sanitizes analysis results by removing any potentially sensitive information like id maps. */
export function sanitizeAnalysisResults(parse: ParseStepOutput<string | Tree>, normalize: NormalizedAst, dataflow: DataflowInformation): DeepPartial<PipelineOutput<typeof DEFAULT_SLICING_PIPELINE | typeof TREE_SITTER_DATAFLOW_PIPELINE>> {
	return {
		parse:     parse as ParseStepOutput<string> & PipelinePerStepMetaInformation,
		normalize: { ...normalize, idMap: undefined },
		dataflow:  {
			...dataflow,
			// we want to keep the DataflowGraph type information, but not the idMap
			graph: new DataflowGraph(undefined).mergeWith(dataflow?.graph)
		}
	};
}
