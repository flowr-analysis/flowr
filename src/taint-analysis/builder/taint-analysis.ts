import type { FlowrAnalyzer, ReadonlyFlowrAnalysisProvider } from '../../project/flowr-analyzer';
import type { CompositeTaintAnalysisDefinition, RunnableTaintAnalysisDefinition, TaintAnalysisDefinition } from './taint-analysis-definition';
import { type AnyPredefinedTaintAnalysisName, predefinedTaintAnalyses } from '../predefined/predefined';
import type { StateAbstractDomain } from '../../abstract-interpretation/domains/state-abstract-domain';
import type { AnyAbstractDomain } from '../../abstract-interpretation/domains/abstract-domain';
import type { ArgTaintProjector, TaintCallNode, TaintVisitorConfiguration, TaintVisitorHook } from '../taint-visitor';
import type { DataflowGraph } from '../../dataflow/graph/graph';
import type { DataflowGraphVertexFunctionCall } from '../../dataflow/graph/vertex';
import type { ReadOnlyFlowrAnalyzerContext } from '../../project/context/flowr-analyzer-context';
import type { NodeId } from '../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { SourceLocation } from '../../util/range';
import { guard, isNotUndefined } from '../../util/assert';
import { buildFindingContext, renderReport, withTaintOrigins } from './report-template';
import type { TaintConditionFunction, TaintRole } from '../taint-mapping';
import type { TaintFnCategory } from '../function-categories';
import { CallProvenanceTracker, type TaintProvenanceTracker } from '../provenance/taint-provenance-tracker';
import { TaintProvenanceGraph } from '../provenance/taint-provenance-graph';

/** Information passed to a {@link FnCallHook} for each function call visited during taint analysis. */
export interface FnCallHookInfo {
	/** The name of the taint analysis */
	name:       string;
	/** The role of the matched mapping (source/propagator/sink), or `undefined` for unmapped calls */
	role:       TaintRole | undefined;
	/** Name of the {@link TaintFnCategory} the matched mapping stems from, or `undefined` if it was defined manually */
	category?:  string;
	/** The AST node representing the function call */
	node:       TaintCallNode;
	/** Whether the function call had an explicit mapping */
	wasMapped:  boolean;
	/** The abstract domain value at this point (the outgoing/resolved taint) */
	value:      AnyAbstractDomain;
	/** Resolves the incoming taint of any argument node at this call, regardless of mapping rules */
	projectArg: ArgTaintProjector;
	/** The data flow graph vertex of the function call */
	call:       DataflowGraphVertexFunctionCall;
	/** The data flow graph (e.g. for resolving the call's arguments) */
	dfg:        DataflowGraph;
	/** The analysis context (e.g. for resolving argument values) */
	ctx:        ReadOnlyFlowrAnalyzerContext;
}

/** Callback hook invoked when a function call is visited during taint analysis. */
export type FnCallHook = (info: FnCallHookInfo) => void;

/** A single finding produced by a taint analysis, i.e. an AST node whose inferred taint reached Bottom (e.g. a sink call). */
export interface TaintFinding {
	/** The AST node ID that reached Bottom */
	nodeId: NodeId
	/** The source location of the AST node, if it could be resolved */
	loc?:   SourceLocation
	/** The rendered report message for this finding, set only when the analysis uses a per-finding {@link ReportTemplate} */
	msg?:   string
}

/** Result of running a taint analysis, containing the final abstract domain state and any findings. */
export interface TaintInferenceResult {
	/** The final abstract domain state after running the taint analysis visitor */
	domains:     StateAbstractDomain<AnyAbstractDomain>
	/** The message describing the findings */
	msg?:        string
	/** The findings produced by the analysis, i.e. one per AST node whose inferred taint reached Bottom */
	findings:    TaintFinding[]
	/** The tracker that recorded the provenance and the resulting graph */
	provenance?: { tracker: TaintProvenanceTracker, graph: TaintProvenanceGraph }
}

/**
 * Builder stage of a taint analysis, before any analysis definition has been added.
 * {@link RunnableTaintAnalysis.run} only becomes available once
 * {@link add}, {@link addComposite}, or {@link addPredefined} has been called.
 */
export interface TaintAnalysisBuilder<Defs extends readonly string[]> {
	/**
	 * Add rules for function categories (i.e. sets of functions from {@link BuiltInIndex} fulfilling certain properties).
	 * These rules are applied to all added analyses.
	 */
	on(category: TaintFnCategory, handler?: TaintConditionFunction<AnyAbstractDomain>): this;

	/** Add a callback hook that is invoked for each function call mapping during taint analysis. */
	withHook(fnCallHook: FnCallHook): this;

	/**
	 * Record where the taints stem from, available as `provenance` of the results and explained in the message of each finding.
	 * @param createTracker - Creates the tracker for each analysis, by default a {@link CallProvenanceTracker}
	 */
	withProvenance(createTracker?: () => TaintProvenanceTracker): this;

	/** Add a predefined taint analysis by name. */
	addPredefined<Name extends AnyPredefinedTaintAnalysisName>(...names: Name[]): RunnableTaintAnalysis<readonly [...Defs, Name]>;

	/** Add a custom taint analysis definition. */
	add<Name extends string>(...defs: TaintAnalysisDefinition<Name>[]): RunnableTaintAnalysis<readonly [...Defs, Name]>;

	/**
	 * Add a composite taint analysis that combines multiple taint analyses into a product of their lattice values.
	 * @see {@link TaintAnalysisDefinition.compose} to create a composite taint analysis definition.
	 */
	addComposite<Name extends string>(...defs: CompositeTaintAnalysisDefinition<Name>[]): RunnableTaintAnalysis<readonly [...Defs, Name]>;
}

export interface RunnableTaintAnalysis<Defs extends readonly string[]> extends TaintAnalysisBuilder<Defs> {
	run(analyzer?: ReadonlyFlowrAnalysisProvider): Promise<Map<Defs[number], TaintInferenceResult>>;
}

/**
 * Fluent builder class for conducting taint analyses.
 * Please prefer using the {@link FlowrAnalyzer.taint} method to create a taint analysis.
 * Use {@link TaintAnalysis.create} to obtain an instance; {@link TaintAnalysis.run} is only reachable
 * after at least one of {@link add}, {@link addComposite}, or {@link addPredefined} has been called.
 */
export class TaintAnalysis<Defs extends readonly string[] = []> implements RunnableTaintAnalysis<Defs> {
	private readonly analyzer?:  ReadonlyFlowrAnalysisProvider;
	private readonly defs:       RunnableTaintAnalysisDefinition<Defs[number]>[] = [];
	private readonly categories: TaintFnCategory[] = [];
	private fnCallHook:          FnCallHook | undefined;
	private createTracker:       (() => TaintProvenanceTracker) | undefined;

	private constructor(analyzer?: ReadonlyFlowrAnalysisProvider) {
		this.analyzer = analyzer;
	}

	/**
	 * Create a new taint analysis builder. {@link run} is unreachable on the result until at least
	 * one of {@link add}, {@link addComposite}, or {@link addPredefined} has been called on it.
	 */
	public static create<Defs extends readonly string[] = []>(analyzer?: ReadonlyFlowrAnalysisProvider): TaintAnalysisBuilder<Defs> {
		return new TaintAnalysis<Defs>(analyzer);
	}

	on(category: TaintFnCategory, handler?: TaintConditionFunction<AnyAbstractDomain>): this {
		guard(handler || category.handler, 'No handler set for given function category');
		this.categories.push({ ...category, handler: handler ?? category.handler });
		return this;
	}

	public withHook(fnCallHook: FnCallHook): this {
		this.fnCallHook = fnCallHook;
		return this;
	}

	public withProvenance(createTracker: () => TaintProvenanceTracker = () => new CallProvenanceTracker()): this {
		this.createTracker = createTracker;
		return this;
	}

	public addPredefined<Name extends AnyPredefinedTaintAnalysisName>(...names: Name[]): RunnableTaintAnalysis<readonly [...Defs, Name]> {
		for(const name of names) {
			this.defs.push(predefinedTaintAnalyses[name]);
		}
		return this as unknown as RunnableTaintAnalysis<readonly [...Defs, Name]>;
	}

	public add<Name extends string>(...defs: TaintAnalysisDefinition<Name>[]): RunnableTaintAnalysis<readonly [...Defs, Name]> {
		this.defs.push(...defs);
		return this as unknown as RunnableTaintAnalysis<readonly [...Defs, Name]>;
	}

	public addComposite<Name extends string>(...defs: CompositeTaintAnalysisDefinition<Name>[]): RunnableTaintAnalysis<readonly [...Defs, Name]> {
		this.defs.push(...defs);
		return this as unknown as RunnableTaintAnalysis<readonly [...Defs, Name]>;
	}

	/** Run one or multiple taint analyses. */
	public async run(analyzer: ReadonlyFlowrAnalysisProvider | undefined = this.analyzer): Promise<Map<Defs[number], TaintInferenceResult>> {
		guard(isNotUndefined(analyzer), 'No analyzer has been set');

		const results: Map<Defs[number], TaintInferenceResult> = new Map();
		const dfg = (await analyzer.dataflow()).graph;
		const ctx = analyzer.inspectContext();
		for(const def of this.defs) {
			const provenanceTracker = this.createTracker?.();
			const baseConfig: TaintVisitorConfiguration = {
				controlFlow:   await analyzer.controlflow(),
				ctx:           ctx,
				dfg:           dfg,
				normalizedAst: await analyzer.normalize(),
				fnCallHook:    this.wrapFnCallHook(this.fnCallHook, def.name, dfg, ctx),
				provenanceTracker,
			};

			const interpreter = def.createVisitor(baseConfig, this.categories);
			interpreter.start();

			const endState = def.resultState(interpreter);
			const report = def.msg;
			const idMap = baseConfig.normalizedAst.idMap;
			const provenanceGraph = provenanceTracker?.graph(dfg, id => endState.get(id));
			const findings: TaintFinding[] = report === undefined ? [] : endState.getBottomNodes().map(nodeId => {
				const node = idMap.get(nodeId);
				const loc = SourceLocation.fromNode(node);
				if(typeof report !== 'function') {
					return { nodeId, loc };
				}
				const origins = provenanceGraph === undefined ? [] : TaintProvenanceGraph.origins(provenanceGraph, nodeId);
				const finding = buildFindingContext(def.name, nodeId, node, loc, origins);
				return { nodeId, loc, msg: withTaintOrigins(renderReport(report, finding), finding) };
			});

			// If the report message is a constant string, save it only once
			const msg = typeof report === 'string' ? report : undefined;
			const provenance = provenanceTracker === undefined || provenanceGraph === undefined ? undefined : { tracker: provenanceTracker, graph: provenanceGraph };
			results.set(def.name, { domains: endState, msg, findings, provenance });
		}
		return results;
	}

	private wrapFnCallHook(fn: FnCallHook | undefined, name: string, dfg: DataflowGraph, ctx: ReadOnlyFlowrAnalyzerContext): TaintVisitorHook {
		return fn
			? ({ node, value, wasMapped, projectArg, call, role, category }) => fn({ name, node, value, wasMapped, projectArg, call, dfg, ctx, role, category })
			: () => {};
	}
}