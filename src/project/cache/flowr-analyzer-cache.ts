import { type KnownParser, type ParseStepOutput, ParserName } from '../../r-bridge/parser';
import { FlowrCache, type InvalidationEvent, InvalidationEventType } from './flowr-cache';
import {
	createDataflowPipeline,
	type DEFAULT_DATAFLOW_PIPELINE,
	type TREE_SITTER_DATAFLOW_PIPELINE
} from '../../core/steps/pipeline/default-pipelines';
import type { PipelineExecutor } from '../../core/pipeline-executor';
import type { IdGenerator } from '../../r-bridge/lang-4.x/ast/model/processing/decorate';
import type { NoInfo } from '../../r-bridge/lang-4.x/ast/model/model';
import type { TreeSitterExecutor } from '../../r-bridge/lang-4.x/tree-sitter/tree-sitter-executor';
import type { PipelineOutput } from '../../core/steps/pipeline/pipeline';
import { assertUnreachable, guard } from '../../util/assert';
import type { CfgSimplificationPassName } from '../../control-flow/cfg-simplification';
import type { ControlFlowInformation } from '../../control-flow/control-flow-graph';
import type { FlowrAnalyzerContext } from '../context/flowr-analyzer-context';
import type { GasOutcome } from '../context/flowr-analyzer-gas-context';
import { FlowrAnalyzerControlFlowCache } from './flowr-analyzer-controlflow-cache';
import type { Tree } from 'web-tree-sitter';
import { CallGraph } from '../../dataflow/graph/call-graph';
import type { ForkOptions } from '../flowr-analyzer';
import { AnalysisPhase } from '../analysis-progress';
import { NoCodeError } from '../no-code-error';
import type { BaseQueryFormat } from '../../queries/base-query-format';
import { isSameStructure } from '../../util/objects';

interface FlowrAnalyzerCacheOptions<Parser extends KnownParser> {
	parser:  Parser;
	context: FlowrAnalyzerContext;
	getId?:  IdGenerator<NoInfo>
}

/** The queries of one batch with what they were answered, see {@link FlowrAnalyzerCache#sharedQuery}. */
interface SharedQuery {
	readonly queries: readonly BaseQueryFormat[]
	readonly outcome: Promise<GasOutcome<unknown>>
}

type AnalyzerPipeline<Parser extends KnownParser> = Parser extends TreeSitterExecutor ?
        typeof TREE_SITTER_DATAFLOW_PIPELINE : typeof DEFAULT_DATAFLOW_PIPELINE;
type AnalyzerPipelineExecutor<Parser extends KnownParser> = PipelineExecutor<AnalyzerPipeline<Parser>>;

/* for whatever reason, moving the ternary in with `AnalyzerPipeline` just breaks the type system */
export type AnalyzerCacheType<Parser extends KnownParser> = Parser extends TreeSitterExecutor ? Partial<PipelineOutput<typeof TREE_SITTER_DATAFLOW_PIPELINE>>
	: Partial<PipelineOutput<typeof DEFAULT_DATAFLOW_PIPELINE>>;

function isTreeSitterParse(parse: unknown): parse is ParseStepOutput<Tree> {
	return typeof parse === 'object' && parse !== null && 'files' in parse
		&& (parse as ParseStepOutput<unknown>).files.every(
			f => typeof f.parsed === 'object' && f.parsed !== null && 'rootNode' in f.parsed);
}

/** This provides the full analyzer caching layer, please avoid using this directly and prefer the {@link FlowrAnalyzer}. */
export class FlowrAnalyzerCache<Parser extends KnownParser> extends FlowrCache<AnalyzerCacheType<Parser>> {
	private args:              FlowrAnalyzerCacheOptions<Parser>;
	private pipeline!:         AnalyzerPipelineExecutor<Parser>;
	/** the steps of the tape run so far, which the next caller waits for */
	private running:           Promise<unknown> = Promise.resolve();
	private controlFlowCache!: FlowrAnalyzerControlFlowCache;
	private callGraphCache:    CallGraph | undefined = undefined;
	private derivedCache = new Map<object, Promise<unknown>>();
	/** how many runs sharing their queries are in progress, see {@link shareQueries} */
	private sharingRuns = 0;
	private sharedQueries:     SharedQuery[] = [];

	protected constructor(args: FlowrAnalyzerCacheOptions<Parser>) {
		super();
		this.args = args;
		this.initCacheProviders();
	}

	private initCacheProviders() {
		this.pipeline = createDataflowPipeline(this.args.parser, {
			context: this.args.context,
			getId:   this.args.getId
		}) as AnalyzerPipelineExecutor<Parser>;
		this.controlFlowCache = new FlowrAnalyzerControlFlowCache();
		this.callGraphCache = undefined;
		this.derivedCache = new Map();
		this.sharedQueries = [];
		this.computeIfAbsent(true, () => this.pipeline?.getResults(true));
	}

	public static create<Parser extends KnownParser>(data: FlowrAnalyzerCacheOptions<Parser>): FlowrAnalyzerCache<Parser> {
		return new FlowrAnalyzerCache<Parser>(data);
	}

	/** Free the current parse trees: tree-sitter trees live on the WASM heap, which the GC does not reclaim. */
	private disposeParse() {
		const files = (this.peekParse() as unknown as { files?: readonly { parsed?: { delete?: () => void } }[] } | undefined)?.files;
		for(const file of files ?? []) {
			file.parsed?.delete?.();
		}
		this.args.context.inc.forgetParseResults();
	}

	public override receive(event: InvalidationEvent): void {
		super.receive(event);
		const type = event.type;
		if(type === InvalidationEventType.Full) {
			this.disposeParse();
		}
		switch(type) {
			case InvalidationEventType.Full:
			case InvalidationEventType.SingleFileInvalidate:
			case InvalidationEventType.ProjectChange:
				this.initCacheProviders();
				break;
			default:
				assertUnreachable(type);
		}
	}

	private get(): AnalyzerCacheType<Parser> {
		/* this will do a ref assignment, so indirect force */
		return this.computeIfAbsent(false, () => this.pipeline?.getResults(true));
	}

	public reset() {
		this.receive({ type: InvalidationEventType.Full });
	}

	private async runTapeUntil<T>(force: boolean | undefined, until: () => T | undefined): Promise<T> {
		/* one tape: a second caller, as `analyzer.normalize()` while `analyzer.dataflow()` still runs, waits for the steps before */
		const run = this.running.then(() => {
			if(!this.args.context.files.hasRequests()) {
				throw new NoCodeError(this.args.context.files);
			}
			if(force) {
				this.reset();
			}
			/* the contingent belongs to the analysis, so stepping the tape starts one of its own */
			return this.args.context.gas.withGas(undefined, () => this.stepTapeUntil(until));
		});
		this.running = run.catch(() => undefined);
		return run;
	}

	private async stepTapeUntil<T>(until: () => T | undefined): Promise<T> {
		const { context } = this.args;
		let g: T | undefined;
		while((g = until()) === undefined && this.pipeline.hasNextStep()) {
			await this.prepareDataflow();
			const { parse, normalize } = this.get();
			context.progress?.(parse === undefined ? AnalysisPhase.Parse : normalize === undefined ? AnalysisPhase.Normalize : AnalysisPhase.Dataflow);
			await this.pipeline.nextStep();
		}
		context.progress?.(AnalysisPhase.Evaluate);

		this.storeIncrementalSnapshotIfAvailable();

		guard(g !== undefined, 'Could not reach the desired pipeline step, invalid cache state(?)');
		return g;
	}

	/** the normalized AST the dependency plugins already {@link FlowrAnalyzerDependenciesContext#prepare|prepared} for */
	private prepared: unknown;

	/** once the AST is there and the dataflow is not, the dependency plugins may wait for what the dataflow asks of them */
	private async prepareDataflow(): Promise<void> {
		const { normalize, dataflow } = this.get();
		if(normalize !== undefined && dataflow === undefined && this.prepared !== normalize) {
			this.prepared = normalize;
			this.args.context.progress?.(AnalysisPhase.Packages);
			await this.args.context.deps.prepare(normalize);
		}
	}

	private storeIncrementalSnapshotIfAvailable(): void {
		if(this.args.parser.name !== ParserName.TreeSitter) {
			return;
		}

		const parse = this.peekParse();
		if(isTreeSitterParse(parse)) {
			this.args.context.inc.storeOldParseResults(parse);
		}
	}

	/**
	 * Get the parse output for the request, parsing if necessary.
	 * @param force - Do not use the cache, instead force a new parse.
	 * @see {@link FlowrAnalyzerCache#peekParse} - to get the parse output if already available without triggering a new parse.
	 */
	public async parse(force?: boolean): Promise<NonNullable<AnalyzerCacheType<Parser>['parse']>> {
		return this.runTapeUntil(force, () => this.get().parse);
	}

	/**
	 * Get the parse output for the request if already available, otherwise return `undefined`.
	 * This will not trigger a new parse.
	 * @see {@link FlowrAnalyzerCache#parse} - to get the parse output, parsing if necessary.
	 */
	public peekParse(): NonNullable<AnalyzerCacheType<Parser>['parse']> | undefined {
		return this.get()?.parse;
	}

	/**
	 * Get the normalized abstract syntax tree for the request, normalizing if necessary.
	 * @param force - Do not use the cache, instead force new analyses.
	 * @see {@link FlowrAnalyzerCache#peekNormalize} - to get the normalized AST if already available without triggering a new normalization.
	 */
	public async normalize(force?: boolean): Promise<NonNullable<AnalyzerCacheType<Parser>['normalize']>> {
		return this.runTapeUntil(force, () => this.get().normalize);
	}

	/**
	 * Get the normalized abstract syntax tree for the request if already available, otherwise return `undefined`.
	 * This will not trigger a new normalization.
	 * @see {@link FlowrAnalyzerCache#normalize} - to get the normalized AST, normalizing if necessary.
	 */
	public peekNormalize(): NonNullable<AnalyzerCacheType<Parser>['normalize']> | undefined {
		return this.get()?.normalize;
	}

	/**
	 * Get the dataflow graph for the request, computing if necessary.
	 * @param force - Do not use the cache, instead force new analyses.
	 * @see {@link FlowrAnalyzerCache#peekDataflow} - to get the dataflow graph if already available without triggering a new computation.
	 */
	public async dataflow(force?: boolean): Promise<NonNullable<AnalyzerCacheType<Parser>['dataflow']>> {
		return this.runTapeUntil(force, () => this.get().dataflow);
	}

	/**
	 * Get the dataflow graph for the request if already available, otherwise return `undefined`.
	 * This will not trigger a new computation.
	 * @see {@link FlowrAnalyzerCache#dataflow} - to get the dataflow graph, computing if necessary.
	 */
	public peekDataflow(): NonNullable<AnalyzerCacheType<Parser>['dataflow']> | undefined {
		return this.get()?.dataflow;
	}

	/** Reuse cached results from the source cache according to the given fork options. */
	public fork(source: FlowrAnalyzerCache<KnownParser>, options?: ForkOptions): void {
		const target = this.get();
		target.normalize = source.peekNormalize();
		const parse = source.peekParse();
		/* each analyzer frees and edits its own trees */
		target.parse = isTreeSitterParse(parse) ? { ...parse, files: parse.files.map(f => ({ ...f, parsed: f.parsed.copy() })) } : parse;
		this.storeIncrementalSnapshotIfAvailable();

		if(options?.forkDataflow ?? true) {
			target.dataflow = source.peekDataflow();
		}
	}

	/**
	 * Get the control flow graph (CFG) for the request, computing if necessary.
	 * @param force           - Do not use the cache, instead force new analyses.
	 * @param simplifications - Simplification passes to be applied to the CFG.
	 */
	public async controlflow(force: boolean | undefined, simplifications?: readonly CfgSimplificationPassName[]): Promise<ControlFlowInformation> {
		const cfgInfo = { ctx: this.args.context, ast: async() => await this.normalize(), dfg: async() => await this.dataflow() };
		return this.controlFlowCache.get(force, cfgInfo, simplifications);
	}

	/**
	 * Get the control flow graph (CFG) for the request if already available, otherwise return `undefined`.
	 * @param simplifications - Simplification passes to be applied to the CFG.
	 * @see {@link FlowrAnalyzerCache#controlflow} - to get the control flow graph, computing if necessary.
	 */
	public peekControlflow(simplifications: readonly CfgSimplificationPassName[] | undefined): ControlFlowInformation | undefined {
		return this.controlFlowCache.peek(simplifications);
	}

	/**
	 * Get the call graph for the request, computing if necessary.
	 * @param force - Do not use the cache, instead force new analyses.
	 */
	public async callGraph(force?: boolean): Promise<CallGraph> {
		if(this.callGraphCache && !force) {
			return this.callGraphCache;
		}
		const { graph } = await this.dataflow(force);
		const callGraph = CallGraph.compute(graph);
		/* the project may have changed in the meantime */
		if(this.peekDataflow()?.graph === graph) {
			this.callGraphCache = callGraph;
		}
		return callGraph;
	}

	/**
	 * A value computed from the current analysis once per `key`, dropped with the analysis.
	 * A failed computation is not kept, so the next caller tries again.
	 * Callers asking while it runs share the one promise, so a value of one analysis is never computed twice
	 * concurrently. See {@link ReadonlyFlowrAnalysisProvider#derive} for what to keep in mind when choosing the `key`.
	 * @example
	 * ```ts
	 * const first = cache.derive(key, compute);
	 * const second = cache.derive(key, compute); // the same promise
	 * ```
	 */
	public derive<T>(key: object, compute: () => Promise<T>): Promise<T> {
		const known = this.derivedCache.get(key) as Promise<T> | undefined;
		if(known !== undefined) {
			return known;
		}
		const store = this.derivedCache;
		/* shared by every later caller, so it runs against a contingent of its own rather than the asking one,
		 * and a result computed under gas pressure (which may be incomplete) is handed out but not kept */
		function forget() {
			if(store.get(key) === computed) {
				store.delete(key);
			}
		}
		const computed: Promise<T> = this.args.context.gas.withFreshGas(compute).then(({ value, degraded }) => {
			if(degraded) {
				forget();
			}
			return value;
		});
		store.set(key, computed);
		computed.catch(forget);
		return computed;
	}

	/** Within `run`, {@link sharedQuery} answers the same queries only once. What it holds is dropped when the last such run ends, or with the analysis. */
	public async shareQueries<T>(run: () => Promise<T>): Promise<T> {
		this.sharingRuns++;
		try {
			return await run();
		} finally {
			if(--this.sharingRuns === 0) {
				this.sharedQueries = [];
			}
		}
	}

	/**
	 * What `compute` answers for the `queries`, or what it answered before in the same {@link shareQueries} run (also if it still computes).
	 * It runs against the gas of whoever asks first, and a failure or a result computed under gas pressure is not kept.
	 */
	public async sharedQuery<T>(queries: readonly BaseQueryFormat[], compute: () => Promise<T>): Promise<T> {
		if(this.sharingRuns === 0) {
			return compute();
		}
		const store = this.sharedQueries;
		const known = store.find(s => isSameStructure(s.queries, queries));
		if(known !== undefined) {
			const { value, degraded } = await known.outcome;
			/* whoever asked first was short on gas, which says nothing about who asks now */
			return degraded ? compute() : value as T;
		}
		const shared: SharedQuery = { queries, outcome: this.args.context.gas.observeGas(compute) };
		store.push(shared);
		let keep = false;
		try {
			const { value, degraded } = await shared.outcome;
			keep = !degraded;
			return value as T;
		} finally {
			if(!keep) {
				store.splice(store.indexOf(shared), 1);
			}
		}
	}

	/** Get the call graph for the request if already available, otherwise return `undefined`. */
	public peekCallGraph(): CallGraph | undefined {
		return this.callGraphCache;
	}
}
