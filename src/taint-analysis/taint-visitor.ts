import { getOrSet } from '../util/collections/defaultmap';
import { AbstractDomain, type AnyAbstractDomain } from '../abstract-interpretation/domains/abstract-domain';
import { AbstractInterpreter, AppliesFunction, type AbsintVisitorConfiguration, type DomainSemantics } from '../abstract-interpretation/absint-inference';
import type { AbsintContext, AbstractSemantics } from '../abstract-interpretation/abstract-semantics';
import type { AbstractProduct, ProductReduction } from '../abstract-interpretation/domains/partial-product-domain';
import type { StateDomain } from '../abstract-interpretation/domains/state-domain';
import { resolveFnCallToTaint } from './taint-resolve';
import { DfgVertex, type DataflowGraphVertexArgument, type DataflowGraphVertexFunctionCall } from '../dataflow/graph/vertex';
import type { MultiValueStateDomain } from '../abstract-interpretation/domains/multi-value-state-domain';
import { getFunctionArgument, getVertexArguments } from '../abstract-interpretation/data-frame/arguments';
import { RString } from '../r-bridge/lang-4.x/ast/model/nodes/r-string';
import { RArgument } from '../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { EdgeType } from '../dataflow/graph/edge';
import { NodeId } from '../r-bridge/lang-4.x/ast/model/processing/node-id';
import { VariableResolve } from '../config';
import type { ResolveInfo } from '../dataflow/eval/resolve/alias-tracking';
import { isNotUndefined } from '../util/assert';
import type { FnCallHookInfo } from './builder/taint-analysis';
import { EmptyArgument, RFunctionCall } from '../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { RBinaryOp } from '../r-bridge/lang-4.x/ast/model/nodes/r-binary-op';
import { RUnaryOp } from '../r-bridge/lang-4.x/ast/model/nodes/r-unary-op';
import { RAccess } from '../r-bridge/lang-4.x/ast/model/nodes/r-access';
import { RSymbol } from '../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import { type BrandedIdentifier, Identifier } from '../dataflow/environments/identifier';
import { REnvironment } from '../dataflow/environments/environment';
import { Dataflow } from '../dataflow/graph/df-helper';
import { FunctionArgument, type DataflowGraph } from '../dataflow/graph/graph';
import { isBaseRPackage } from '../util/r-base-packages';
import type { RNode } from '../r-bridge/lang-4.x/ast/model/model';
import type { ParentInformation } from '../r-bridge/lang-4.x/ast/model/processing/decorate';
import type { TaintMapper, TaintParameterLocation } from './taint-mapping';
import type { TaintProvenanceTracker } from './provenance/taint-provenance-tracker';

/**
 * Function calls the taint analysis is able to handle:
 * named function calls like `f(x)`, method calls (`obj$f(x)`), operators (`x + y`, `-x`), accesses (`x$a`, `x[[1]]`),
 * and functions applied by others (`readLines` in `do.call(readLines, args)`)
 */
export type TaintCallNode = RFunctionCall<ParentInformation> | RBinaryOp<ParentInformation> | RUnaryOp<ParentInformation> | RAccess<ParentInformation> | RSymbol<ParentInformation>;

/** the method `obj$method(...)` calls, as `$method` */
function methodName(node: RNode<ParentInformation> | undefined): Identifier | undefined {
	const field = RFunctionCall.isUnnamed(node) && RAccess.isNamed(node.calledFunction) ? node.calledFunction.access[0]?.value : undefined;
	return RSymbol.is(field) ? Identifier.make(`$${Identifier.getName(field.content)}`) : undefined;
}

/** Whether the given AST node can be handled by the taint analysis (see {@link TaintCallNode}). */
export function isTaintableCallNode(node: RNode<ParentInformation> | undefined): node is TaintCallNode {
	return RFunctionCall.isNamed(node) || RBinaryOp.is(node) || RUnaryOp.is(node) || RAccess.is(node) || RSymbol.is(node) || methodName(node) !== undefined;
}

/** The name mappings of a call are looked up by: the called function, or `$method` for a method call `obj$method(...)` */
export function taintCallName(call: DataflowGraphVertexFunctionCall, node: RNode<ParentInformation> | undefined): Identifier {
	return methodName(node) ?? call.name;
}

/** Whether a mapping can mean the call: a call without namespace which resolves to base R is none of another package's */
export function isCallOfMapped(mapped: Identifier, call: DataflowGraphVertexFunctionCall, graph: DataflowGraph): boolean {
	const pkg = Identifier.getNamespace(mapped);
	if(pkg === undefined || isBaseRPackage(pkg) || Identifier.getNamespace(call.name) !== undefined
		/* without a package database an attached package's export looks like the base one */
		|| (call.environment !== undefined && REnvironment.attachedPackages(call.environment.current).has(pkg))) {
		return true;
	}
	const qualified = Dataflow.qualify(call.id, graph);
	const from = qualified === undefined ? undefined : Identifier.getNamespace(qualified);
	return from === undefined || !isBaseRPackage(from);
}

/**
 * Resolves the inferred abstract taint of an argument node at the current program point, independent of any mapping
 * rule. Returns `undefined` if no taint was inferred for the node.
 */
export type ArgTaintProjector = (id: NodeId) => AnyAbstractDomain | undefined;

/**
 * Callback hook invoked when a function call is visited during taint inference.
 * @param taint      - The resolved taint information for the function call
 * @param node       - The AST node representing the function call
 * @param value      - The abstract domain value at this point in the analysis
 * @param projectArg - Resolves the incoming taint of any argument node, regardless of mapping rules
 * @param call       - The data flow graph vertex of the function call
 * @param role       - The role of the matched mapping (source/propagator/sink), or `undefined` for unmapped calls
 */
export type TaintVisitorHook = (info: Omit<FnCallHookInfo, 'name' | 'dfg' | 'ctx'>) => void;

/** Configuration for the taint inference. */
export type TaintVisitorConfiguration = AbsintVisitorConfiguration & {
	/** Callbacks invoked when each function call is visited during taint inference */
	fnCallHook?:        TaintVisitorHook;
	provenanceTracker?: TaintProvenanceTracker;
};

/**
 * The abstract product mapping the name of a (component) taint analysis to its (value) abstract domain.
 * Each property of the product holds the inferred taint of the respective component analysis.
 */
export type TaintProduct = AbstractProduct;

/**
 * A single component of a taint analysis, i.e. one of the combined taint analyses.
 * It bundles the analysis name (used as the product key), its (value) abstract domain, and its function mapper.
 * Note that {@link TaintAnalysisDefinition} structurally conforms to this interface.
 * @template Domain - The (value) abstract domain of the component analysis
 */
export interface TaintComponent<Domain extends AnyAbstractDomain = AnyAbstractDomain> {
	/** The unique name of the component analysis, used as the key within the {@link TaintProduct}. */
	readonly name:   string;
	/** The (value) abstract domain (taint lattice) of the component analysis. */
	readonly domain: Domain;
	/** The function mapper relating function names to the tainting behavior of the component analysis. */
	readonly mapper: TaintMapper<Domain>;
}

/** The applying calls which hand back what they select from their data instead of what the function returns, `Position` only an index */
const Selecting: ReadonlyMap<BrandedIdentifier, readonly TaintParameterLocation[]> = new Map([
	['Filter', [{ pos: 1, name: 'x' }]],
	['Find', [{ pos: 1, name: 'x' }, { pos: 3, name: 'nomatch' }]],
	['Position', []]
]);

function selectedBy(call: DataflowGraphVertexFunctionCall): readonly TaintParameterLocation[] | undefined {
	return DfgVertex.hasAnyOrigin(call, AppliesFunction) ? Selecting.get(Identifier.getName(call.name)) : undefined;
}

/** The built-ins (not ones of the program) a call applies to its data, e.g. `sqrt` in `sapply(x, sqrt)` */
function appliedBuiltIns(call: DataflowGraphVertexFunctionCall, graph: DataflowGraph): DataflowGraphVertexFunctionCall[] {
	return call.args.map(arg => {
		const node = arg === EmptyArgument ? undefined : graph.idMap?.get(arg.nodeId);
		const value = RArgument.isWithValue(node) ? node.value : node;
		if(!RSymbol.is(value) && !RString.is(value)) {
			return undefined;
		}
		const vertex = graph.getVertex(value.info.id);
		const targets = Dataflow.targetsOf(graph, value.info.id, EdgeType.Reads | EdgeType.Calls);
		return DfgVertex.isFunctionCall(vertex) && targets.length > 0 && targets.every(NodeId.isBuiltIn) ? vertex : undefined;
	}).filter(isNotUndefined);
}

function appliedTaint<Domain extends AnyAbstractDomain>(call: DataflowGraphVertexFunctionCall, { domain, mapper }: TaintComponent<Domain>, ctx: AbsintContext<StateDomain<Domain>>): Domain {
	const projectArg = (id: NodeId): Domain | undefined => ctx.getAbstractValue(id);
	const join = (values: (Domain | undefined)[]): Domain =>
		values.length > 0 && values.every(isNotUndefined) ? AbstractDomain.joinAll(values) : domain.top();
	const selected = selectedBy(call);
	if(selected !== undefined && ctx.dfg.idMap !== undefined) {
		const args = getVertexArguments(call, ctx.dfg.idMap);
		const info: ResolveInfo = { graph: ctx.dfg, idMap: ctx.dfg.idMap, full: true, resolve: VariableResolve.Alias, ctx: ctx.context };
		return join(selected.map(location => getFunctionArgument(args, location, info))
			.filter(isNotUndefined)
			.map(arg => arg === EmptyArgument || arg.value === undefined ? undefined : projectArg(arg.value.info.id)));
	}
	const applied = appliedBuiltIns(call, ctx.dfg);
	const returned = Dataflow.targetsOf(ctx.dfg, call.id, EdgeType.Returns);
	/* what a fold like `Reduce` returns besides the function are the data it combines, or hands back if there is only one */
	const folded = returned.filter(id => !applied.some(fn => fn.id === id));
	const data = folded.length > 0 ? join(folded.map(projectArg)) : undefined;
	/* a fold hands the function what the call is worth so far */
	const project = (id: NodeId): Domain | undefined => id === call.id ? data : projectArg(id);
	/* `do.call(f, args)` hands `f` what `args` holds, which is unknown unless the list is written out */
	const passed = new Set(call.args.map(FunctionArgument.getReference));
	const unwritten = applied.some(fn => returned.includes(fn.id) && fn.args.some(arg => passed.has(FunctionArgument.getReference(arg))));
	const results = unwritten ? [] : applied.map(fn => {
		const mappings = mapper.getMappings(fn.name).filter(m => isCallOfMapped(m.identifier, fn, ctx.dfg));
		return resolveFnCallToTaint(fn, mappings, domain, project, ctx.dfg, ctx.context).value;
	});
	return join(results.length > 0 && data !== undefined ? [...results, data] : results);
}

/** The abstract semantics of a taint component: every taintable call gets the taint its mappings resolve to. */
function taintSemantics<Domain extends AnyAbstractDomain>(taint: TaintComponent<Domain>, fnCallHook?: TaintVisitorHook, provenance?: TaintProvenanceTracker): AbstractSemantics<StateDomain<Domain>> {
	const { name: component, domain, mapper } = taint;
	/* a call is visited again for every loop and function it is in, with the same mappings */
	const mappingsByCall = new Map<NodeId, ReturnType<typeof mapper.getMappings>>();
	function handleCall(state: StateDomain<Domain>, call: DataflowGraphVertexFunctionCall, ctx: AbsintContext<StateDomain<Domain>>, explicitOnly: boolean): void {
		const node = ctx.getAstNode(call.id);
		const name = taintCallName(call, node);
		const mappings = getOrSet(mappingsByCall, call.id, () => mapper.getMappings(name).filter(m => isCallOfMapped(m.identifier, call, ctx.dfg)));
		if(!isTaintableCallNode(node) || ((explicitOnly || name !== call.name || RSymbol.is(node)) && !mappings.some(m => m.category === undefined))) {
			return;
		}
		const projectArg = (id: NodeId): Domain | undefined => ctx.getAbstractValue(id);
		let resolved = resolveFnCallToTaint(call, mappings, domain, projectArg, ctx.dfg, ctx.context);
		if(mappings.length === 0 && DfgVertex.hasAnyOrigin(call, AppliesFunction)) {
			resolved = { ...resolved, value: appliedTaint(call, taint, ctx) };
		}
		const { value, role, category } = resolved;
		state.set(call.id, value);
		provenance?.record(call, resolved, component);
		fnCallHook?.({ node, value, wasMapped: mappings.length > 0, projectArg, call, role, category });
	}
	return {
		handleFunctionCall: (state, call, ctx) => handleCall(state, call, ctx, false),
		/* accesses are only tracked with explicit mappings */
		handleAccessCall:   (state, call, ctx) => handleCall(state, call, ctx, true),
		handleAssignmentCall(state, _call, ctx, target, source) {
			const value = ctx.getAbstractValue(source);
			if(value === undefined) {
				state.remove(target);
			} else {
				state.set(target, value);
			}
		}
	};
}

/**
 * Abstract interpreter conducting taint analyses, i.e. applying finite taint lattices on the control-flow graph.
 * All components are evaluated simultaneously during a single control-flow traversal and their taints are combined into
 * a product of the lattice values per CFG node, joined (and widened) component-wise. Optional reductions turn the
 * otherwise direct product into a reduced product, allowing the component analyses to refine each other.
 * A node reaching Bottom marks a finding, so it does not collapse the state.
 *
 * Please prefer using the {@link FlowrAnalyzer.taint} method to create a taint analysis.
 */
export class TaintInterpreter extends AbstractInterpreter<TaintProduct> {
	constructor(
		components: readonly TaintComponent[],
		config: TaintVisitorConfiguration,
		reductions: readonly ProductReduction<TaintProduct>[] = []
	) {
		const domains = Object.fromEntries(components.map(c => [c.name, c.domain])) as Required<TaintProduct>;
		const semantics = Object.fromEntries(components.map(c => [c.name, taintSemantics(c, config.fnCallHook, config.provenanceTracker)])) as DomainSemantics<TaintProduct>;
		/* a component missing from a state is simply unknown, so the reductions see the product as partial */
		super(config, { domains, semantics, reductions: reductions as readonly ProductReduction<Partial<TaintProduct>>[], collapseOnBottom: false });
	}

	public override start(): void {
		super.start();
		this.interpretUncalledFunctions();
	}

	/* taint flows through environment-changing calls as well, so they do not discard what is known */
	protected override isUnsupportedFunctionCall(_nodeId: NodeId): boolean {
		return false;
	}

	protected override sharesValueWithElements(): boolean {
		return true;
	}

	protected override returnedByApplied(call: DataflowGraphVertexArgument | undefined, state: MultiValueStateDomain<Partial<TaintProduct>>): MultiValueStateDomain<Partial<TaintProduct>> | undefined {
		/* the value of the semantics stands for the selecting ones, whatever their predicate returns */
		return DfgVertex.isFunctionCall(call) && selectedBy(call) !== undefined ? undefined : super.returnedByApplied(call, state);
	}
}
