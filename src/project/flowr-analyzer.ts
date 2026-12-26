import { FlowrConfig } from '../config';
import type { DeepPartial } from 'ts-essentials';
import { type KnownParser, type KnownParserInformation, ParserName } from '../r-bridge/parser';
import { executeQueries, Query, type Queries, type QueryArgumentsWithType, type QueryResults, type SingleQueryResult, type SupportedQueryTypes } from '../queries/query';
import type { BaseQueryFormat } from '../queries/base-query-format';
import type { ControlFlowInformation } from '../control-flow/control-flow-graph';
import { type NormalizedAst, decorateAst } from '../r-bridge/lang-4.x/ast/model/processing/decorate';
import type { DataflowInformation } from '../dataflow/info';
import type { CfgSimplificationPassName } from '../control-flow/cfg-simplification';
import type { PipelinePerStepMetaInformation } from '../core/steps/pipeline/pipeline';
import type { AnalyzerCacheType, FlowrAnalyzerCache } from './cache/flowr-analyzer-cache';
import type { FlowrSearchLike, SearchOutput } from '../search/flowr-search-builder';
import { type GetSearchElements, runSearch } from '../search/flowr-search-executor';
import type { FlowrAnalyzerContext, ReadOnlyFlowrAnalyzerContext } from './context/flowr-analyzer-context';
import type { RAnalysisRequest } from './context/flowr-analyzer-files-context';
import { type RParseRequest, type RParseRequestFromFile, isParseRequest, fileProtocol, requestFromInput } from '../r-bridge/retriever';
import { isFilePath } from '../util/files';
import { type FlowrFileProvider, FlowrInlineTextFile } from './context/flowr-file';
import type { Tree } from 'web-tree-sitter';
import { normalizeTreeSitterTreeToAst } from '../r-bridge/lang-4.x/tree-sitter/tree-sitter-normalize';
import { TreeSitterExecutor } from '../r-bridge/lang-4.x/tree-sitter/tree-sitter-executor';
import type { CallGraph } from '../dataflow/graph/call-graph';
import { TaintAnalysis, type TaintAnalysisBuilder } from '../taint-analysis/builder/taint-analysis';
/* the guards of functions read how code is reached, which the abstract interpreter works out */
import '../abstract-interpretation/branch-paths-interpreter';
import type { DataflowGraph } from '../dataflow/graph/graph';
import { VertexType } from '../dataflow/graph/vertex';
import { Dataflow } from '../dataflow/graph/df-helper';
import type { InvalidationEvent } from './cache/flowr-cache';
import type { GasOverrides } from '../gas';
import type { FnInfo, FnInfoOptions } from '../dataflow/environments/query-fn-props';
import type { Identifier } from '../dataflow/environments/identifier';
import { FlowrAnalyzerBuilder } from './flowr-analyzer-builder';

/** Options for a single analyzer operation, bounding what it may cost. */
export interface FlowrAnalysisOptions {
	/**
	 * Gas bounds for this call (see {@link GasOverrides}), measured from it rather than against whatever the
	 * analyzer already spent, and winning over `config.gas.thresholds` for its duration:
	 *
	 * ```ts
	 * analyzer.query([...], { gas: { slicer: { critical: 30_000 } } });
	 * ```
	 */
	readonly gas?: GasOverrides;
}

/** Options for forking an analyzer */
export interface ForkOptions {
	/** Shares state until modified */
	readonly lazy?:          boolean;
	/** Reuses the dataflow result from the parent analyzer */
	readonly forkDataflow?:  boolean;
	/** Decouples inline files instead of using their references */
	readonly decoupleFiles?: boolean;
}

/**
 * Extends the {@link ReadonlyFlowrAnalysisProvider} with methods that allow modifying the analyzer state.
 */
export interface FlowrAnalysisProvider<Parser extends KnownParser = KnownParser> extends ReadonlyFlowrAnalysisProvider<Parser> {
	/**
	 * Returns project context information.
	 * If you are a user that wants to inspect the context, prefer {@link inspectContext} instead.
	 * Please be aware that modifications to the context may break analyzer assumptions.
	 */
	context():  FlowrAnalyzerContext
	/**
	 * Add one or multiple requests to analyze.
	 * @param request - One or multiple requests or a file path (with the `file://` protocol). If you just enter a string without the {@link fileProtocol}, it will be interpreted as R code.
	 * @see {@link FlowrAnalysisProvider.addFile|addFile} - for adding files to the analyzer's context.
	 */
	addRequest(...request: (RAnalysisRequest | `${typeof fileProtocol}${string}` | string)[]): void
	/**
	 * Add one or multiple files to the analyzer's context.
	 * @param f - One or multiple file paths, file providers, or parse requests from file.
	 * @see {@link FlowrFileProvider} - for creating custom file providers.
	 * @see {@link FlowrAnalysisProvider.addRequest|addRequest} - for adding analysis requests to the analyzer.
	 */
	addFile(...f: (string | FlowrFileProvider<string> | RParseRequestFromFile)[]): void
	/**
	 * Tell the analyzer that the file at `path` changed, e.g., as an editor edits it.
	 * With `content`, the analyzer analyzes that content instead of what is on disk, without `content` it reads the file again.
	 * Only what depends on the file is analyzed again, and with {@link FlowrConfig.incremental.dataflow} the dataflow analysis continues the one before.
	 */
	updateFile(path: string, content?: string): void
	fork(options?: ForkOptions): Promise<FlowrAnalyzer>;
	/** Reset the analyzer state, including the context and the cache. */
	reset(): void;
	/** Receive cache invalidation events from the cache and propagate them to the context and other relevant components. */
	receive(event: InvalidationEvent): void
}

/**
 * Exposes the central analyses and information provided by the {@link FlowrAnalyzer} to the linter, search, and query APIs.
 * This allows us to exchange the underlying implementation of the analyzer without affecting the APIs.
 * You can also use {@link ReadonlyFlowrAnalysisProvider#parseStandalone|parseStandalone} to parse standalone R code snippets.
 */
export interface ReadonlyFlowrAnalysisProvider<Parser extends KnownParser = KnownParser> {
	/**
	 * Returns a set of additional data and helper functions exposed by the underlying {@link KnownParser},
	 * including the parser's {@link BaseParserInformation.name} and corresponding version information.
	 */
	parserInformation(): KnownParserInformation
	/**
	 * Returns a read-only version of the project context information.
	 * This is the preferred method for users that want to inspect the context.
	 */
	inspectContext(): ReadOnlyFlowrAnalyzerContext
	/**
	 * What flowR knows about the function `name`, whether that is one of its own built-ins, a package function
	 * the signature database carries, or both; see {@link fnInfo}.
	 *
	 * A string is read the way R source spells a name, so `'dplyr::lead'` and `'dplyr:::internal'` name the
	 * package function rather than a symbol with a `::` in it (pass an {@link Identifier} for that one).
	 * @param name    - The function to ask about, `'dplyr::lead'` or `Identifier.make('lead', 'dplyr')` to pin the package down.
	 * @param options - The package version to answer for (the one the analysis assumes if omitted), and the fields to leave out (all are there by default).
	 */
	functionInfo(name: Identifier | string, options?: FnInfoOptions): FnInfo | undefined
	/**
	 * Get the parse output for the request.
	 *
	 * The parse result type depends on the {@link KnownParser} used by the analyzer.
	 * @param force - Do not use the cache, instead force a new parse.
	 * @see {@link ReadonlyFlowrAnalysisProvider#peekParse} - to get the parse output if already available without triggering a new computation.
	 */
	parse(force?: boolean): Promise<NonNullable<AnalyzerCacheType<Parser>['parse']>>
	/** Peek at the parse output for the request, if it was already computed. */
	peekParse(): NonNullable<AnalyzerCacheType<Parser>['parse']> | undefined;
	/**
	 * Parse standalone R code provided as a string or via the `file://` protocol.
	 * @param data - The R code to parse, either as a string or as a `file://` URL.
	 * @note this method will always use the {@link TreeSitterExecutor} internally, make sure it is initialized!
	 */
	parseStandalone(data: `${typeof fileProtocol}${string}` | string | RParseRequest): Tree;
	/**
	 * Get the normalized abstract syntax tree for the request.
	 * @param force - Do not use the cache, instead force new analyses.
	 * @see {@link ReadonlyFlowrAnalysisProvider#peekNormalize} - to get the normalized AST if already available without triggering a new computation.
	 */
	normalize(force?: boolean): Promise<NormalizedAst & PipelinePerStepMetaInformation>;
	/** Peek at the normalized abstract syntax tree for the request, if it was already computed. */
	peekNormalize(): NormalizedAst & PipelinePerStepMetaInformation | undefined;

	/**
	 * Normalize standalone R code provided as a string or via the `file://` protocol.
	 * @param data - The R code to normalize, either as a string or as a `file://` URL.
	 * @note this method will always use the {@link TreeSitterExecutor} internally, make sure it is initialized!
	 */
	normalizeStandalone(data: `${typeof fileProtocol}${string}` | string | RParseRequest): NormalizedAst;
	/**
	 * Get the dataflow graph for the request.
	 * @param force - Do not use the cache, instead force new analyses.
	 * @see {@link ReadonlyFlowrAnalysisProvider#peekDataflow} - to get the dataflow graph if already available without triggering a new computation.
	 */
	dataflow(force?: boolean): Promise<DataflowInformation & PipelinePerStepMetaInformation>;
	/** Peek at the dataflow graph for the request, if it was already computed. */
	peekDataflow(): DataflowInformation & PipelinePerStepMetaInformation | undefined;
	/**
	 * Get the control flow graph (CFG) for the request.
	 * @param simplifications - Simplification passes to be applied to the CFG.
	 * @param force           - Do not use the cache, instead force new analyses.
	 * @see {@link ReadonlyFlowrAnalysisProvider#peekControlflow} - to get the CFG if already available without triggering a new computation.
	 */
	controlflow(simplifications?: readonly CfgSimplificationPassName[], force?: boolean): Promise<ControlFlowInformation>;
	/** Peek at the control flow graph (CFG) for the request, if it was already computed. */
	peekControlflow(simplifications?: readonly CfgSimplificationPassName[]): ControlFlowInformation | undefined;
	/** Calculate the call graph for the request. */
	callGraph(force?: boolean): Promise<CallGraph>;
	/** Peek at the call graph for the request, if it was already computed. */
	peekCallGraph(): CallGraph | undefined;
	/**
	 * A value computed from the current analysis once per `key` (e.g. the function computing it), shared by
	 * every query and linter rule asking for it until the analysis is invalidated.
	 * Keep in mind that:
	 * - the key is compared by identity, so use a module-level function or object, not a fresh closure per call
	 * - the value is kept in memory until the analysis changes, so derive small summaries, not copies of the graph
	 * - `compute` runs against the configured gas bounds only, and a result computed under pressure is returned but not kept
	 * - a failed computation is not kept, the next caller runs it again
	 * @example
	 * ```ts
	 * const pdgs = await analyzer.derive(computePdgs, async() => computePdgs(await analyzer.dataflow()));
	 * ```
	 */
	derive<T>(key: object, compute: () => Promise<T>): Promise<T>;
	/**
	 * Every query asked within `run`, however deep, is only executed once, also if it is asked concurrently: asking the same
	 * again gets the same result (with the timing of its execution), so treat results as read-only.
	 * The results are dropped once `run` ends or the analysis is invalidated, and failures are never shared.
	 * The linter runs all rules of one `linter` query like this.
	 * @example
	 * ```ts
	 * await analyzer.shareQueries(async() => {
	 *   const first = await analyzer.query({ type: 'dependencies' });
	 *   const second = await analyzer.query({ type: 'dependencies' }); // the same object
	 * });
	 * ```
	 */
	shareQueries<T>(run: () => Promise<T>): Promise<T>;
	/** Answers the batch of queries with `compute`, once per {@link shareQueries} run; the query executor calls this, everyone else wants {@link query}. */
	sharedQuery<T>(queries: readonly BaseQueryFormat[], compute: () => Promise<T>): Promise<T>;
	/**
	 * Access the query API for the request.
	 * Pass a single query to get its result directly (see {@link Query.one}), a failing query then throws.
	 * Pass a list of queries to get a record of their results by query type, where a failing query type is reported
	 * as an error without affecting the others.
	 * Keep in mind that:
	 * - a single query is the one to use if you ask for one thing, a list is for several kinds of results of one
	 *   analysis. Queries of the same type in a list run as one batch, while the single form returns the one
	 *   entry of a query with {@link SupportedQuery#perQueryResults} (for `static-slice`, `{ slice, reconstruct }`)
	 * - the list form does not throw but reports `{ error }` for the failing type, so check before you use a result
	 * - queries share the analysis (and its cache) of the analyzer, so adding a request after a query invalidates it
	 * @param query   - The query or the list of queries.
	 * @param options - Bounds for this call, see {@link FlowrAnalysisOptions}.
	 * @example
	 * ```ts
	 * const { reconstruct } = await analyzer.query({ type: 'static-slice', criteria: ['3@x'] });
	 * const results = await analyzer.query([{ type: 'normalized-ast' }, { type: 'static-slice', criteria: ['3@x'] }]);
	 * const { slice } = results['static-slice'].results['3@x']; // keyed by the criteria
	 * ```
	 */
	query<Types extends SupportedQueryTypes = SupportedQueryTypes>(query: Queries<Types>, options?: FlowrAnalysisOptions): Promise<QueryResults<Types>>;
	query<Type extends SupportedQueryTypes>(query: QueryArgumentsWithType<Type>, options?: FlowrAnalysisOptions): Promise<SingleQueryResult<Type>>;
	/** Access the taint analysis API for the request. */
	taint<Names extends readonly string[] = []>(): TaintAnalysisBuilder<Names>;
	/**
	 * Run a search on the current analysis.
	 * @param options - Bounds for this call, see {@link FlowrAnalysisOptions}.
	 */
	runSearch<Search extends FlowrSearchLike>(search: Search, options?: FlowrAnalysisOptions): Promise<GetSearchElements<SearchOutput<Search>>>;
	/**
	 * This executes all steps of the core analysis (parse, normalize, dataflow).
	 * @param force   - Do not use the cache, instead force a new analysis.
	 * @param options - Bounds for this call, see {@link FlowrAnalysisOptions}.
	 */
	runFull(force?: boolean, options?: FlowrAnalysisOptions): Promise<void>;
	/** This is the config used for the analyzer */
	flowrConfig: FlowrConfig;
	/** Merge a runtime update into the base config and invalidate the derived config and cached analysis, so it takes effect. */
	updateConfig(update: DeepPartial<FlowrConfig>): void;
	/**
	 * Discard every {@link updateConfig} override made so far and invalidate the cached analysis.
	 * This returns to the configuration the analyzer was built with (see {@link FlowrAnalyzerBuilder}), *not* to the
	 * {@link FlowrConfig.default|default configuration} of flowR.
	 */
	resetConfig(): void;
}

/**
 * Central class for conducting analyses with FlowR.
 * Use the {@link FlowrAnalyzerBuilder} to create a new instance.
 *
 * If you want the original pattern of creating a pipeline and running all steps, you can still do this with {@link FlowrAnalyzer#runFull}.
 *
 * To inspect the context of the analyzer, use {@link FlowrAnalyzer#inspectContext} (if you are a plugin and need to modify it, use {@link FlowrAnalyzer#context} instead).
 * @see https://github.com/flowr-analysis/flowr/wiki/Analyzer
 */
export class FlowrAnalyzer<Parser extends KnownParser = KnownParser> implements ReadonlyFlowrAnalysisProvider<Parser> {
	/** The parser and engine backend */
	private readonly parser: Parser;
	/** The cache used for storing analysis results */
	private readonly cache:  FlowrAnalyzerCache<Parser>;
	private readonly ctx:    FlowrAnalyzerContext;
	private parserInfo:      KnownParserInformation | undefined;
	/** the graph whose calls are already being qualified in the background, see {@link qualifyInBackground} */
	private qualifying:      DataflowGraph | undefined;
	/** stops the background qualification of {@link qualifying}, so a dropped graph is neither worked on nor kept */
	private stopQualifying:  (() => void) | undefined;

	/**
	 * Create a new analyzer instance.
	 * **Prefer the use of the {@link FlowrAnalyzerBuilder} instead of calling this constructor directly.**
	 * @param parser - The parser to use for parsing the given request.
	 * @param ctx    - The context to use for the analyses.
	 * @param cache  - The caching layer to use for storing analysis results.
	 */
	constructor(parser: Parser, ctx: FlowrAnalyzerContext, cache: FlowrAnalyzerCache<Parser>) {
		this.parser = parser;
		this.ctx = ctx;
		ctx.setAnalyzer(this);
		this.cache = cache;
	}

	public async fork(options?: ForkOptions): Promise<FlowrAnalyzer> {
		const forkedPlugins = this.ctx.plugins.values().toArray().flat().map(plugin => {
			return typeof plugin.fork === 'function' ? plugin.fork() : plugin;
		});

		const fork = await  new FlowrAnalyzerBuilder(false)
			.setEngine(this.parser.name)
			.setConfig(FlowrConfig.clone(this.ctx.baseConfig))
			.registerPlugins(...forkedPlugins)
			.build();

		fork.ctx.fork(this.ctx, options);
		fork.cache.fork(this.cache, options);
		return fork;
	}

	public get flowrConfig(): FlowrConfig {
		return this.ctx.config;
	}

	public context(): FlowrAnalyzerContext {
		return this.ctx;
	}

	public parserInformation(): KnownParserInformation {
		return this.parserInfo ??= this.parser.information(this);
	}

	public inspectContext(): ReadOnlyFlowrAnalyzerContext {
		return this.ctx.inspect();
	}

	public functionInfo(name: Identifier | string, options?: FnInfoOptions): FnInfo | undefined {
		return this.ctx.functionInfo(name, options);
	}

	public reset() {
		this.stopBackgroundWork();
		this.ctx.reset();
		this.cache.reset();
	}

	private stopBackgroundWork(): void {
		this.stopQualifying?.();
		this.stopQualifying = undefined;
		this.qualifying = undefined;
	}

	public receive(event: InvalidationEvent): void {
		this.stopBackgroundWork();
		this.ctx.receive(event);
		this.cache.receive(event);
	}

	public updateConfig(update: DeepPartial<FlowrConfig>): void {
		this.stopBackgroundWork();
		this.ctx.updateConfig(update);
		// the parse/dataflow results were computed under the previous config, so they must be recomputed
		this.cache.reset();
	}

	public resetConfig(): void {
		this.stopBackgroundWork();
		this.ctx.resetConfig();
		this.cache.reset();
	}

	public parseStandalone(data: `${typeof fileProtocol}${string}` | string | RParseRequest): Tree {
		const request = isParseRequest(data) ? data : requestFromInput(data);
		return this.parser.name === ParserName.TreeSitter ? this.parser.parse(request, this.ctx) : new TreeSitterExecutor().parse(request, this.ctx);
	}

	public normalizeStandalone(data: `${typeof fileProtocol}${string}` | string | RParseRequest): NormalizedAst {
		return decorateAst(normalizeTreeSitterTreeToAst([{ parsed: this.parseStandalone(data), filePath: undefined }], true), {});
	}

	public addRequest(...request: (RAnalysisRequest | readonly RAnalysisRequest[] | `${typeof fileProtocol}${string}` | string)[]): this {
		/* added at once, so that every request knows the folders of the others when its files are added */
		this.ctx.addRequests(request.flatMap((r): RAnalysisRequest | readonly RAnalysisRequest[] => {
			if(typeof r !== 'string') {
				return r;
			}
			const trimmed = r.slice(fileProtocol.length);
			return r.startsWith(fileProtocol) && !isFilePath(trimmed) ? { request: 'project', content: trimmed } : requestFromInput(r);
		}));
		return this;
	}

	public addFile(...f: (string | FlowrFileProvider | RParseRequestFromFile)[]): this {
		this.ctx.addFiles(f);
		return this;
	}

	public updateFile(path: string, content?: string): this {
		const known = this.ctx.files.getFileByPath(path);
		if(content === undefined) {
			known?.invalidate();
		} else if(known instanceof FlowrInlineTextFile) {
			if(known.content() !== content) {
				known.updateInlineContent(content);
			}
		} else {
			const file = new FlowrInlineTextFile(known?.path() ?? path, content);
			if(known === undefined) {
				this.ctx.addFile(file);
			} else {
				this.ctx.files.addFile(file)?.invalidate();
			}
		}
		return this;
	}

	public async parse(force?: boolean): Promise<NonNullable<AnalyzerCacheType<Parser>['parse']>> {
		return this.cache.parse(force);
	}

	public peekParse(): NonNullable<AnalyzerCacheType<Parser>['parse']> | undefined {
		return this.cache.peekParse();
	}

	public async normalize(force?: boolean): Promise<NonNullable<AnalyzerCacheType<Parser>['normalize']>> {
		return this.cache.normalize(force);
	}

	public peekNormalize(): NonNullable<AnalyzerCacheType<Parser>['normalize']> | undefined {
		return this.cache.peekNormalize();
	}

	public async dataflow(force?: boolean): Promise<NonNullable<AnalyzerCacheType<Parser>['dataflow']>> {
		const dataflow = await this.cache.dataflow(force);
		if(this.qualifying !== dataflow.graph) {
			this.stopBackgroundWork();
			this.qualifying = dataflow.graph;
			this.stopQualifying = qualifyInBackground(dataflow.graph, () => this.cache.peekDataflow()?.graph === dataflow.graph);
		}
		return dataflow;
	}

	public peekDataflow(): NonNullable<AnalyzerCacheType<Parser>['dataflow']> | undefined {
		return this.cache.peekDataflow();
	}

	public async runFull(force?: boolean, options?: FlowrAnalysisOptions): Promise<void> {
		await this.ctx.gas.withGas(options?.gas, () => this.dataflow(force));
	}

	public async controlflow(simplifications?: readonly CfgSimplificationPassName[], force?: boolean): Promise<ControlFlowInformation> {
		return this.cache.controlflow(force, simplifications);
	}

	public peekControlflow(simplifications?: readonly CfgSimplificationPassName[]): ControlFlowInformation | undefined {
		return this.cache.peekControlflow(simplifications);
	}

	public async callGraph(force?: boolean): Promise<CallGraph> {
		return this.cache.callGraph(force);
	}

	public peekCallGraph(): CallGraph | undefined {
		return this.cache.peekCallGraph();
	}

	public derive<T>(key: object, compute: () => Promise<T>): Promise<T> {
		return this.cache.derive(key, compute);
	}

	public shareQueries<T>(run: () => Promise<T>): Promise<T> {
		return this.cache.shareQueries(run);
	}

	public sharedQuery<T>(queries: readonly BaseQueryFormat[], compute: () => Promise<T>): Promise<T> {
		return this.cache.sharedQuery(queries, compute);
	}

	public async query<Types extends SupportedQueryTypes = SupportedQueryTypes>(query: Queries<Types>, options?: FlowrAnalysisOptions): Promise<QueryResults<Types>>;
	public async query<Type extends SupportedQueryTypes>(query: QueryArgumentsWithType<Type>, options?: FlowrAnalysisOptions): Promise<SingleQueryResult<Type>>;
	public async query(query: Query | Queries, options?: FlowrAnalysisOptions): Promise<unknown> {
		return this.ctx.gas.withGas(options?.gas, () => Array.isArray(query) ? executeQueries({ analyzer: this }, query as Queries) : Query.one({ analyzer: this }, query as Query));
	}

	public async runSearch<Search extends FlowrSearchLike>(search: Search, options?: FlowrAnalysisOptions): Promise<GetSearchElements<SearchOutput<Search>>> {

		return this.ctx.gas.withGas(options?.gas, () => runSearch(search, this));
	}

	public taint<Names extends readonly string[] = []>(): TaintAnalysisBuilder<Names> {
		return TaintAnalysis.create<Names>(this);
	}

	/**
	 * Free the cached analyses (including any WASM-backed parse trees) and close the parser.
	 * Closing is only required for an RShell/remote engine, but this also frees the cached parse trees.
	 */
	public close() {
		this.stopBackgroundWork();
		this.cache.reset();
		return this.parser?.close();
	}
}

/** The timer of the one qualification that is pending: a program analyzing file after file without ever idling would keep the graphs of all of them alive otherwise. */
let pendingQualification: ReturnType<typeof setTimeout> | undefined;

/**
 * Qualifies calls (see {@link Dataflow.qualify}) in idle time on unreferenced timers, so later queries find it done.
 * Stops once the graph is no longer `current` or another one is to be qualified, and returns how to stop it right away: a pending timer keeps the graph alive.
 */
function qualifyInBackground(graph: DataflowGraph, current: () => boolean): () => void {
	const calls = Array.from(graph.verticesOfType(VertexType.FunctionCall), ([id]) => id);
	let next = 0;
	let timer: ReturnType<typeof setTimeout> | undefined;
	function schedule() {
		clearTimeout(pendingQualification);
		pendingQualification = timer = later(step);
	}
	function step() {
		pendingQualification = undefined;
		if(!current()) {
			return;
		}
		for(const end = Math.min(next + 256, calls.length); next < end; next++) {
			Dataflow.qualify(calls[next], graph, false);
		}
		if(next < calls.length) {
			schedule();
		}
	}
	schedule();
	return () => clearTimeout(timer);
}

/** an unreferenced timer where there are such (node), a plain one elsewhere (the browser returns a number) */
function later(step: () => void): ReturnType<typeof setTimeout> {
	const timer = setTimeout(step, 0);
	(timer as { unref?: () => void }).unref?.();
	return timer;
}
