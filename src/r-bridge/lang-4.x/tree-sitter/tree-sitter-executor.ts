import Parser, { type Query, type QueryCapture } from 'web-tree-sitter';
import { joinClosingBrackets, loneCrAsLineFeed } from './split-brackets';
import type { RParseRequest } from '../../retriever';
import { type SyncParser, type TreeSitterInformation, ParserName } from '../../parser';
import type { TreeSitterEngineConfig } from '../../../config';
import { log } from '../../../util/log';
import fs from 'fs';
import type { ReadonlyFlowrAnalysisProvider } from '../../../project/flowr-analyzer';
import type { FlowrAnalyzerContext } from '../../../project/context/flowr-analyzer-context';
import { computeReparseInfo } from '../../../project/incremental/incremental-parse/incremental-parse';

/** Resolves the file through the installed package so it does not depend on the working directory, and keeps the relative path where there is no package to resolve (a bundle). */
function resolveWasm(request: string, fallback: string): string {
	try {
		return require.resolve(request);
	} catch{
		return fallback;
	}
}

export const DEFAULT_TREE_SITTER_R_WASM_PATH = resolveWasm('@davisvaughan/tree-sitter-r/tree-sitter-r.wasm', './node_modules/@davisvaughan/tree-sitter-r/tree-sitter-r.wasm');
export const DEFAULT_TREE_SITTER_WASM_PATH = resolveWasm('web-tree-sitter/tree-sitter.wasm', './node_modules/web-tree-sitter/tree-sitter.wasm');

const wasmLog = log.getSubLogger({ name: 'tree-sitter-wasm' });

/** Synchronous and (way) faster alternative to the {@link RShell} using tree-sitter. */
export class TreeSitterExecutor implements SyncParser<Parser.Tree> {
	public readonly name = ParserName.TreeSitter;
	private readonly parser: Parser;
	private closed = false;
	public readonly incremental = true;
	private static language: Parser.Language;

	/**
	 * Initializes the underlying tree-sitter parser. This only needs to be called once globally.
	 * @param config                     - The configuration for the tree-sitter engine, which can include paths to the wasm files.
	 * @param overrideWasmPath           - The path to the tree-sitter-r wasm file, which takes precedence over the config and default paths if set.
	 * @param overrideTreeSitterWasmPath - The path to the tree-sitter wasm file, which takes precedence over the config and default paths if set.
	 */
	public static async initTreeSitter(config?: TreeSitterEngineConfig, overrideWasmPath?: string, overrideTreeSitterWasmPath?: string): Promise<void> {
		const treeSitterWasmPath = overrideTreeSitterWasmPath ?? config?.treeSitterWasmPath ?? DEFAULT_TREE_SITTER_WASM_PATH;
		// noinspection JSUnusedGlobalSymbols - this is used by emscripten, see https://emscripten.org/docs/api_reference/module.html
		await Parser.init({
			locateFile: treeSitterWasmPath ? (path: string, prefix: string) => {
				// allow setting a custom path for the tree sitter wasm file
				if(path.endsWith('tree-sitter.wasm')) {
					return treeSitterWasmPath;
				}
				return prefix + path;
			} : undefined,
			onAbort:  (s: string | number) => wasmLog.error(`Tree-sitter wasm aborted: ${s}`),
			print:    (s: string) => wasmLog.debug(s),
			printErr: (s: string) => wasmLog.error(s)
		});
		const wasmPath = overrideWasmPath ?? config?.wasmPath ?? DEFAULT_TREE_SITTER_R_WASM_PATH;
		TreeSitterExecutor.language = await Parser.Language.load(wasmPath);
	}

	constructor() {
		this.parser = new Parser();
		this.parser.setLanguage(TreeSitterExecutor.language);
	}

	public rVersion(): Promise<string | 'unknown' | 'none'> {
		return Promise.resolve('none');
	}

	public information(analyzer: ReadonlyFlowrAnalysisProvider): TreeSitterInformation {
		return {
			name:            ParserName.TreeSitter,
			grammarVersion:  this.treeSitterVersion(),
			treeSitterQuery: async(source: Query | string, force?: boolean) => {
				return this.query(source, ...(await analyzer.parse(force)).files.map(p => p.parsed) as Parser.Tree[]);
			}
		};
	}

	public treeSitterVersion(): number {
		return this.parser.getLanguage().version;
	}

	public parse(request: RParseRequest & { filePath?: string }, ctx: FlowrAnalyzerContext): Parser.Tree {
		let sourceCode: string;
		if(request.request === 'file') {
			sourceCode = fs.readFileSync(request.content, 'utf8');
		} else {
			sourceCode = request.content;
		}

		if(request.filePath === undefined || !ctx.inc.handleShouldReparse(request.filePath, ctx)) {
			return this.parseText(sourceCode);
		}

		const reparseInfo = computeReparseInfo(ctx, request.filePath);
		// `computeReparseInfo` needs the stored old content to compute the edit against the
		// previous tree. Once that snapshot has been consumed, drop it so a later invalidation
		// can record a fresh old-content baseline for the next stored tree.
		ctx.inc.deleteOldContentOf(request.filePath);

		if(!reparseInfo) {
			// incremental parsing not possible
			return this.parseText(sourceCode);
		}

		if(!reparseInfo.editRegion) {
			return reparseInfo.previousTree;
		}

		const previousTree = reparseInfo.previousTree;
		previousTree.edit(reparseInfo.editRegion);
		return this.parseText(sourceCode, previousTree);
	}

	/** Parses code that belongs to no analysis, like the sources of a package, without incremental reparsing. */
	public parseCode(code: string): Parser.Tree {
		return this.parseText(code);
	}

	/** Parses the code, with what is fine for R but not for the grammar (see {@link joinClosingBrackets}) written as the grammar knows it. */
	private parseText(code: string, previousTree?: Parser.Tree): Parser.Tree {
		if(this.closed) {
			throw new Error('The parser is closed, and so is the analyzer using it.');
		}
		const lines = loneCrAsLineFeed(code);
		const tree = this.parser.parse(lines, previousTree);
		const joined = tree.rootNode.hasError ? joinClosingBrackets(lines) : undefined;
		if(joined === undefined) {
			return tree;
		}
		tree.delete();
		return this.parser.parse(joined);
	}

	/** Whether {@link initTreeSitter} has loaded the R grammar, which every parser needs. */
	public static isInitialized(): boolean {
		return TreeSitterExecutor.language !== undefined;
	}

	public createQuery(source: string): Query {
		return this.parser.getLanguage().query(source);
	}

	public query(source: Query | string, ...tree: readonly Parser.Tree[]): QueryCapture[] {
		// a Query is WASM-backed, so free it if we created it (a caller-supplied Query stays theirs)
		const ownQuery = typeof source === 'string';
		const query = ownQuery ? this.createQuery(source) : source;
		try {
			return tree
				.flatMap(t => query.matches(t.rootNode))
				.flatMap(m => m.captures);
		} finally {
			if(ownQuery) {
				query.delete();
			}
		}
	}

	public close(): void {
		this.closed = true;
		this.parser.delete();
	}
}
