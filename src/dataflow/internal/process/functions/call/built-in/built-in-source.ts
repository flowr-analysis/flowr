import { Ternary } from '../../../../../../util/logic';
import { flagValue } from './built-in-ambient-keys';
import type { IdentifierReference } from '../../../../../environments/identifier';
import { bindsUnknownNames } from './built-in-expression-list';
import { handleUnknownSideEffect } from '../../../../../graph/unknown-side-effect';
import { applyAmbientEffects } from './built-in-ambient-state';
import type { AmbientEffects } from '../../../../../environments/ambient-effect';
import { type DataflowProcessorInformation, processDataflowFor } from '../../../../../processor';
import { DataflowInformation } from '../../../../../info';
import { DropPathsOption, type FlowrLaxSourcingOptions, InferWorkingDirectory } from '../../../../../../config';
import { processKnownFunctionCall } from '../known-call-handling';
import { requestFromInput, type RParseRequest, type RParseRequestFromText } from '../../../../../../r-bridge/retriever';
import {
	type IdGenerator,
	type NormalizedAst,
	type ParentInformation,
	sourcedDeterministicCountingIdGenerator
} from '../../../../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import type { PotentiallyEmptyRArgument } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import type { RSymbol } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import type { NodeId } from '../../../../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { dataflowLogger } from '../../../../../logger';
import { type NoInfo, RNode } from '../../../../../../r-bridge/lang-4.x/ast/model/model';
import { SourceRange } from '../../../../../../util/range';
import { expensiveTrace, lazyLog } from '../../../../../../util/log';
import { normalize, normalizeTreeSitter } from '../../../../../../r-bridge/lang-4.x/ast/parser/json/parser';
import { RShellExecutor } from '../../../../../../r-bridge/shell-executor';
import { guard, isNotUndefined } from '../../../../../../util/assert';
import path from 'path';
import { RPath } from '../../../../../../util/files';
import { GasFeatureKey, GasLevel, GasWikiRef } from '../../../../../../gas';
import { NodeValue } from '../../../../../eval/resolve/node-value';
import type { ReadOnlyFlowrAnalyzerContext } from '../../../../../../project/context/flowr-analyzer-context';
import type { RProjectFile } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-project';
import { EdgeType } from '../../../../../graph/edge';
import { BuiltInProcName } from '../../../../../environments/built-in-proc-name';
import { RString } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-string';
import { ControlFlow } from '../../../../control-flow';
import { REnvironment } from '../../../../../environments/environment';
import { FunctionSemantics } from '../../../../../fn/function-semantics';
import type { FnSig } from '../../../../../environments/built-in-props';
import { envirOf, resolveArgToEnvirOrAmbiguous, routeWrittenToEnvir, routeWrittenToStackEnv, unknownIfAmbiguous } from './built-in-envir-utils';

let parserForSource: RShellExecutor | undefined;
/** parses what is sourced while an asynchronous shell analyzes: a fresh R per call, without the default packages, which parsing does not need, so it starts in a third of the time */
function sourceParser(): RShellExecutor {
	return parserForSource ??= new RShellExecutor({ env: { R_DEFAULT_PACKAGES: 'NULL' } });
}

/** Infers working directories based on the given option and reference chain */
export function inferWdFromScript(option: InferWorkingDirectory, referenceChain: readonly (string | undefined)[]): string[] {
	switch(option) {
		case InferWorkingDirectory.MainScript:
			return referenceChain[0] ? [RPath.dirname(referenceChain[0])] : [];
		case InferWorkingDirectory.ActiveScript: {
			const active = referenceChain.at(-1);
			return active ? [RPath.dirname(active)] : [];
		} case InferWorkingDirectory.AnyScript:
			return referenceChain.filter(isNotUndefined).map(RPath.dirname);
		default:
			return [];
	}
}

const AnyPathSeparator = /[/\\]/g;

function returnPlatformPath(p: string): string {
	return p.replaceAll(AnyPathSeparator, path.sep);
}

function applyReplacements(path: string, replacements: readonly (readonly [RegExp, string])[][]): string[] {
	return replacements.map(replacement => {
		let result = path;
		for(const [pattern, value] of replacement) {
			result = result.replaceAll(pattern, value);
		}
		return result;
	});
}

function candidatePaths(seed: string, dropPaths: DropPathsOption | undefined): string[] {
	if(dropPaths !== DropPathsOption.Once && dropPaths !== DropPathsOption.All) {
		return [seed];
	}
	const basename = RPath.basename(seed);
	const tryPaths = [seed, basename];
	if(dropPaths === DropPathsOption.All) {
		const dirs = RPath.dirname(seed).split(AnyPathSeparator);
		if(dirs.length !== 1 || dirs[0] !== '.') {
			for(let i = 0; i < dirs.length; i++) {
				tryPaths.push(path.join(...dirs.slice(i), basename));
			}
		}
	}
	return tryPaths;
}

/** Tries to find sourced by a source request and returns the first path that exists */
export function findSource(
	resolveSource: FlowrLaxSourcingOptions | undefined,
	seed: string,
	data: { referenceChain: readonly (string | undefined)[], ctx: ReadOnlyFlowrAnalyzerContext },
): string[] | undefined {
	const capitalization = resolveSource?.ignoreCapitalization ?? false;
	const explorePaths = (resolveSource?.searchPath ?? []).concat(
		inferWdFromScript(resolveSource?.inferWorkingDirectory ?? InferWorkingDirectory.No, data.referenceChain)
	);

	let tryPaths = candidatePaths(seed, resolveSource?.dropPaths);
	if(resolveSource?.applyReplacements) {
		const r = resolveSource.applyReplacements.map(replacement => Object.entries(replacement).map(([key, value]) => [new RegExp(key, 'g'), value] as const));
		tryPaths = tryPaths.flatMap(t => applyReplacements(t, r));
	}

	const found = new Set<string>();
	for(const explore of [undefined, ...explorePaths]) {
		for(const tryPath of tryPaths) {
			const effectivePath = explore ? path.join(explore, tryPath) : tryPath;
			const context = data.ctx.files;
			const get = context.exists(effectivePath, capitalization) ?? context.exists(returnPlatformPath(effectivePath), capitalization);
			if(get) {
				found.add(returnPlatformPath(get));
			}
		}
	}
	lazyLog(dataflowLogger, 'info', () => `Found sourced file ${JSON.stringify(seed)} at ${JSON.stringify([...found])}`);
	return [...found];
}

/** Processes a call to `source` or `sys.source`, analyzing the file it names in the caller's frame or the environment its {@link envIn} formal names. */
export function processSourceCall<OtherInfo>(
	name: RSymbol<OtherInfo & ParentInformation>,
	args: readonly PotentiallyEmptyRArgument<OtherInfo & ParentInformation>[],
	rootId: NodeId,
	data: DataflowProcessorInformation<OtherInfo & ParentInformation>,
	config: {
		/** should this produce an explicit source function call in the graph? */
		includeFunctionCall?: boolean,
		/** should this function call be followed, even when the configuration disables it? */
		forceFollow?:         boolean
		ambient?:             AmbientEffects
		/** the formals, to find the file and the environment however they are passed */
		sig?:                 FnSig
		/** the formal naming the environment to evaluate in, `local` for `source` (`TRUE`/`FALSE` there name the caller's frame or the global one) */
		envIn?:               string
	}
): DataflowInformation {
	const bound = FunctionSemantics.call.match.toNames(args, config.sig?.map(([formal]) => formal) ?? ['file']);
	const sourceFileArgument = bound.get('file');
	if(sourceFileArgument === undefined) {
		dataflowLogger.warn('Expected a file argument for source, skipping');
		const unknown = processKnownFunctionCall({ name, args, rootId, data, origin: 'default' }).information;
		bindsUnseen(unknown, rootId, data);
		return unknown;
	}
	const localArg = bound.get(config.envIn ?? 'local');
	/* `T` and `F` are as good as `TRUE` and `FALSE`, everything that is no flag names an environment */
	const local = flagValue(localArg?.value, data);
	const routing = localArg === undefined || local !== Ternary.Maybe ? undefined : resolveArgToEnvirOrAmbiguous(localArg, data);
	const resolution = envirOf(routing);
	/* without an environment to evaluate in (or `local = FALSE`) the code runs in the global one, wherever the call is */
	const global = local === Ternary.Never && !data.environment.current.globalEnv
		? { level: 0, current: REnvironment.findGlobal(data.environment.current) } : undefined;
	const information = config.includeFunctionCall ?
		processKnownFunctionCall({ name, args, rootId, data, origin: BuiltInProcName.Source }).information
		: DataflowInformation.initialize(rootId, data);
	const withAmbient = (): DataflowInformation => config.ambient === undefined ? information : applyAmbientEffects(information, args, rootId, data, config.ambient);

	if(!config.forceFollow && data.ctx.config.ignoreSourceCalls) {
		expensiveTrace(dataflowLogger, () => `Skipping source call ${JSON.stringify(sourceFileArgument)} (disabled in config file)`);
		bindsUnseen(information, rootId, data);
		return withAmbient();
	}

	const sourceFile = RString.is(sourceFileArgument.value) ? [sourceFileArgument.value.content.str] : NodeValue.knownStringsOf(sourceFileArgument.info.id, data);
	const path = sourceFile.length === 1 ? sourceFile[0] : undefined;
	const filepath = path ? findSource(data.ctx.config.solver.resolveSource, path, data) : undefined;
	if(localArg !== undefined && local === Ternary.Maybe && resolution === undefined) {
		bindsUnseen(information, rootId, data);
		return withAmbient();
	}
	if(filepath !== undefined && filepath.length > 0) {
		const evaluatedIn = resolution?.envirData.environment ?? global;
		let result = evaluatedIn ? { ...information, environment: evaluatedIn } : information;
		const origCds = data.cds?.slice() ?? [];
		const maybe = !data.ctx.config.solver.resolveSource?.assumeFilesExist || filepath.length > 1;
		const limit = data.ctx.config.solver.resolveSource?.repeatedSourceLimit ?? 0;
		for(const f of filepath) {
			// check if the sourced file has already been dataflow analyzed, and if so, skip it
			const findCount = data.referenceChain.filter(e => e === f).length;
			if(findCount > limit) {
				dataflowLogger.warn(`Found cycle (>=${limit + 1}) in dataflow analysis for ${JSON.stringify(filepath)}: ${JSON.stringify(data.referenceChain)}, skipping further dataflow analysis`);
				handleUnknownSideEffect(result.graph, result.environment, rootId);
				continue;
			}
			if(filepath.length > 1) {
				data = { ...data, cds: [...origCds, { id: rootId, when: true, file: f }] };
			}
			const idPrefix = (findCount > 0 ? findCount + '::' : '') + data.ctx.files.relativePath(f);
			const getId = sourcedDeterministicCountingIdGenerator(idPrefix, name.location);
			result = sourceRequest(rootId, { request: 'file', content: f }, data, result, maybe, getId);
		}
		if(evaluatedIn === undefined) {
			return result;
		}
		const evaluated = {
			...result,
			...resolution === undefined || resolution.stack === 'global' ? readGlobally(result, information) : {},
			environment: { level: data.environment.level, current: REnvironment.adoptSearchPath(data.environment.current, result.environment.current) }
		};
		if(resolution === undefined) {
			return routeWrittenToStackEnv(evaluated, data.environment, rootId);
		}
		const routed = routeWrittenToEnvir(evaluated, resolution, rootId, data.environment);
		unknownIfAmbiguous(routing, routed, rootId);
		return routed;
	}

	expensiveTrace(dataflowLogger, () => `Non-constant argument ${JSON.stringify(sourceFile)} for source is currently not supported, skipping`);
	bindsUnseen(information, rootId, data);
	return withAmbient();
}

/** Code we cannot see has an unknown side effect, and binds methods only if `solver.resolveSource.unseenMethods` is set. */
function bindsUnseen(information: Pick<DataflowInformation, 'graph' | 'environment'>, rootId: NodeId, data: Pick<DataflowProcessorInformation<unknown>, 'ctx'>): void {
	if(data.ctx.config.solver.resolveSource?.unseenMethods) {
		bindsUnknownNames(information.graph, information.environment, rootId);
	} else {
		handleUnknownSideEffect(information.graph, information.environment, rootId);
	}
}

/** The reads of code evaluated in the global environment, which no frame of the function running it binds; the `call`'s own reads stay as they are. */
function readGlobally(result: DataflowInformation, call: DataflowInformation): Pick<DataflowInformation, 'in' | 'unknownReferences'> {
	const own = new Set([...call.in, ...call.unknownReferences]);
	const global = (refs: readonly IdentifierReference[]) => refs.map(r => own.has(r) ? r : { ...r, outside: 0 });
	return { in: global(result.in), unknownReferences: global(result.unknownReferences) };
}

/** the files parsed for an inclusion, a requested file is not among them and its inclusions share its nodes */
const includedFiles = new WeakSet<RProjectFile<unknown>>();

/** Whether the file only runs as part of others (`source(f)`, `eval(parse(text = s))`), so that R echoes none of its statements. */
export function isIncludedFile(file: RProjectFile<unknown>): boolean {
	return includedFiles.has(file);
}

function parseText<OtherInfo>(request: RParseRequestFromText, filePath: string | undefined, data: DataflowProcessorInformation<OtherInfo & ParentInformation>, getId?: IdGenerator<NoInfo>): NormalizedAst<OtherInfo & ParentInformation> {
	const parsed = (!data.parser.async ? data.parser : sourceParser()).parse(request, data.ctx);
	return (typeof parsed !== 'string' ?
		normalizeTreeSitter({ files: [{ parsed, filePath }] }, getId, data.ctx.config)
		: normalize({ files: [{ parsed, filePath }] }, getId)) as NormalizedAst<OtherInfo & ParentInformation>;
}

/** The source text of each expression `parse(text = code)` holds. */
export function expressionsWithin<OtherInfo>(code: string, data: DataflowProcessorInformation<OtherInfo & ParentInformation>): readonly string[] {
	const lines = code.split('\n');
	return parseText(requestFromInput(code), undefined, data).ast.files[0].root.children.map(child => {
		const [startLine, startColumn, endLine, endColumn] = RNode.span(child) ?? SourceRange.invalid();
		return [...lines.slice(startLine - 1, endLine - 1), lines[endLine - 1]?.slice(0, endColumn)].join('\n').slice(startColumn - 1);
	});
}

/** Processes a source request with the given dataflow processor information and existing dataflow information Otherwise, this can be an {@link RProjectFile} representing a standalone source file */
export function sourceRequest<OtherInfo>(rootId: NodeId, request: RParseRequest | RProjectFile<OtherInfo & ParentInformation>, data: DataflowProcessorInformation<OtherInfo & ParentInformation>, information: DataflowInformation, makeMaybe: boolean, getId?: IdGenerator<NoInfo>, evaluatedByRoot = false, rootIsCall = true): DataflowInformation {
	let dataflow: DataflowInformation;
	let fst: RProjectFile<OtherInfo & ParentInformation>;
	let filePath: string | undefined;

	if('root' in request) {
		fst = request;
		filePath = request.filePath;
	} else {
		const textRequest: { r: RParseRequestFromText, path?: string } | undefined = data.ctx.files.resolveRequest(request);

		if(textRequest === undefined && request.request === 'file') {
			dataflowLogger.warn(`Failed to analyze sourced file ${JSON.stringify(request)}: file does not exist`);
			bindsUnseen(information, rootId, data);
			return information;
		}
		guard(textRequest !== undefined, `Expected text request to be defined for sourced file ${JSON.stringify(request)}`);
		const ext = textRequest.path ? /\.[^.]*$/.exec(textRequest.path)?.[0].toLowerCase() : undefined;
		if(ext !== undefined && ext !== '.r') {
			expensiveTrace(dataflowLogger, () => `Skipping source of non-R file ${JSON.stringify(textRequest.path)}`);
			bindsUnseen(information, rootId, data);
			return information;
		}
		const gasLevel = data.ctx.gas.checkGas(GasFeatureKey.Source);
		if(gasLevel >= GasLevel.Critical) {
			dataflowLogger.warn(`Skipping source of ${JSON.stringify(request)} due to resource pressure (gas: critical). See ${GasWikiRef}`);
			bindsUnseen(information, rootId, data);
			return information;
		} else if(gasLevel >= GasLevel.Problematic) {
			dataflowLogger.warn(`Approaching resource limits for source of ${JSON.stringify(request)} (gas: problematic). See ${GasWikiRef}`);
		}
		const requested = textRequest.path === undefined || data.referenceChain.includes(textRequest.path) ? undefined : data.completeAst.ast.files.find(f => f.filePath === textRequest.path && !includedFiles.has(f));
		if(requested) {
			fst = requested;
		} else {
			const normalized = parseText(textRequest.r, textRequest.path, data, getId);
			fst = normalized.ast.files[0];
			includedFiles.add(fst);
			// this can be improved, see issue #628
			for(const [k, v] of normalized.idMap) {
				data.completeAst.idMap.set(k, v);
			}
			data.names.include(normalized.idMap);
			if(!data.completeAst.ast.files.some(f => f.filePath === fst.filePath)) {
				data.completeAst.ast.files.push(fst);
			}
		}
		filePath = textRequest.path;
	}

	try {
		dataflow = processDataflowFor(fst.root, {
			...data,
			environment:    information.environment,
			referenceChain: [...data.referenceChain, fst.filePath]
		});
	} catch(e) {
		dataflowLogger.error(`Failed to analyze sourced file ${JSON.stringify(request)}, skipping: ${(e as Error).stack ?? String(e)}`);
		bindsUnseen(information, rootId, data);
		return information;
	}

	// take the entry point as well as all the written references, and give them a control dependency to the source call to show that they are conditional
	if(rootIsCall) {
		if(evaluatedByRoot) {
			/* the call evaluates the code and builds its result from it, so the value flows into the call */
			for(const exit of dataflow.exitPoints) {
				dataflow.graph.addEdge(rootId, exit.nodeId, EdgeType.Reads);
			}
		} else {
			const ids = dataflow.out.map(o => o.nodeId);
			if(dataflow.graph.hasVertex(dataflow.entryPoint)) {
				ids.unshift(dataflow.entryPoint);
			}
			for(const id of ids) {
				if(makeMaybe) {
					dataflow.graph.addControlDependency(id, rootId, true);
				} else {
					dataflow.graph.addEdge(id, rootId, EdgeType.Reads);
				}
			}
		}
	}

	data.ctx.files.addConsideredFile(filePath ?? '<inline>');

	const graph = information.graph.mergeWith(dataflow.graph);
	ControlFlow.continuesWith(graph, information, ControlFlow.entryOf(dataflow));

	return {
		...information,
		environment:       REnvironment.overwrite(information.environment, dataflow.environment),
		graph,
		in:                information.in.concat(dataflow.in),
		out:               information.out.concat(dataflow.out),
		unknownReferences: information.unknownReferences.concat(dataflow.unknownReferences),
		exitPoints:        dataflow.exitPoints
	};
}

/** Processes a standalone source file (i.e., not from a source function call) */
export function standaloneSourceFile<OtherInfo>(
	idx: number,
	file: RProjectFile<OtherInfo & ParentInformation>,
	data: DataflowProcessorInformation<OtherInfo & ParentInformation>,
	information: DataflowInformation
): DataflowInformation {
	// check if the sourced file has already been dataflow analyzed, and if so, skip it
	if(data.referenceChain.some(e => e !== undefined && e === file.filePath)) {
		dataflowLogger.info(`Found loop in dataflow analysis for ${JSON.stringify(file.filePath)}: ${JSON.stringify(data.referenceChain)}, skipping further dataflow analysis`);
		handleUnknownSideEffect(information.graph, information.environment, file.root.info.id);
		return information;
	}

	/* `sourceRequest` appends the file itself, so it runs at the top level just like the first file (e.g., auto-printing) */
	return sourceRequest('file-' + idx, file, {
		...data,
		environment:    information.environment,
		referenceChain: [],
		filesBefore:    information.graph
	}, information, false, undefined, false, false);
}

/** Folds the results of analyzing sourced code back into the information of the call that asked for it, which `eval` and the string templates both need: the code contributes everything it reads, writes, and leaves open. */
export function mergeSourced(information: DataflowInformation, sourced: readonly DataflowInformation[]): DataflowInformation {
	if(sourced.length === 0) {
		return information;
	}
	/* the control flow into the evaluated code is wired by `sourceRequest`, which analyzed it */
	return {
		...information,
		graph:             sourced.reduce((acc, r) => acc.mergeWith(r.graph), information.graph),
		environment:       sourced.reduce((acc, r) => REnvironment.append(acc, r.environment), information.environment),
		in:                information.in.concat(sourced.flatMap(r => r.in)),
		out:               information.out.concat(sourced.flatMap(r => r.out)),
		unknownReferences: information.unknownReferences.concat(sourced.flatMap(r => r.unknownReferences)),
		exitPoints:        information.exitPoints.concat(sourced.flatMap(r => r.exitPoints)),
		hooks:             information.hooks.concat(sourced.flatMap(r => r.hooks))
	};
}
