/**
 * The `FunctionSemantics` facade wires these together, so a sibling here has to call the backing function directly; going through `FunctionSemantics` would make `src/dataflow/fn/function-semantics.ts` import its own importers.
 * @lintIgnore use-instead
 */
import { matchArgumentsToParameters } from '../../util/arg-matching';
import { NodeId } from '../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { FunctionSemantics } from './function-semantics';
import type { AstIdMap, RNodeWithParent } from '../../r-bridge/lang-4.x/ast/model/processing/decorate';
import { RoleInParent, RRole } from '../../r-bridge/lang-4.x/ast/model/processing/role';
import { addEnclosingCds } from '../environments/reference-to-maybe';
import { RNode } from '../../r-bridge/lang-4.x/ast/model/model';
import { EmptyArgument, RFunctionCall } from '../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { type ExitPoint, ControlDependency, type DataflowInformation, ExitPointType } from '../info';
import { errorEscapes } from '../internal/linker';
import { type DataflowGraph, FunctionArgument } from '../graph/graph';
import { DfEdge, EdgeType } from '../graph/edge';
import { NodeValue } from '../eval/resolve/node-value';
import { Resolve } from '../environments/resolve-helper';
import { fallbackUntargetedCall } from '../graph/call-graph';
import { type DataflowGraphVertexFunctionCall, type DataflowGraphVertexFunctionDefinition, DfgVertex, VertexType } from '../graph/vertex';
import { RSymbol } from '../../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import { RString } from '../../r-bridge/lang-4.x/ast/model/nodes/r-string';
import { BuiltInProcName } from '../environments/built-in-proc-name';
import { type ArgProps, ArgProp, CallProp, CallProps, DispatchCallees, evaluatesOnlyDispatched, FnSig as Sig, SemanticCallTag } from '../environments/built-in-props';
import { type BuiltInLookup, reflectiveRolesOf } from './frame-reflection';
import { builtInLookup, callFnProps } from '../environments/query-fn-props';
import { DataMaskingFunctionNames } from '../environments/data-masking-functions';
import { type BrandedIdentifier, Identifier } from '../environments/identifier';
import type { ReadOnlyFlowrAnalyzerContext } from '../../project/context/flowr-analyzer-context';
import { Ternary, TernaryLogic } from '../../util/logic';
import { MatchArgs } from '../graph/match-args';
import { RArgument } from '../../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { RFunctionDefinition } from '../../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';
import { RParameter } from '../../r-bridge/lang-4.x/ast/model/nodes/r-parameter';
import { isNotUndefined } from '../../util/assert';
import { getOrSet, memoize } from '../../util/collections/defaultmap';
import { Dataflow } from '../graph/df-helper';
import { readByEvaluatedCode } from './evaluated-code';
import { isTemplate, rewrittenDefinitions } from './rewritten-definitions';
import { DemandSolver } from '../../util/fixpoint';
import { ProgramOrder } from '../internal/program-order';
import { callsRunningClosuresAround } from '../internal/process/functions/call/deferred';
import { limits } from '../limits';

/** How a function treats its parameters: R hands arguments over as promises, so a parameter is strict when calling the function is enough to force it. */
export interface FunctionStrictness {
	/** whether every parameter is forced */
	readonly strict:     Ternary
	/** the same per parameter, keyed by the id of the parameter's name */
	readonly parameters: Record<NodeId, Ternary>
}

/**
 * Whether the call never evaluates an argument of these `props`: one looked at only for having been supplied ({@link ArgProp.Presence}), or
 * one captured ({@link ArgProp.Nse}) by a call that hands back code (`quote(x)`) or the part of that name (`d$x`). Any other call capturing code
 * may well run it: `with(d, x)`, `on.exit(close(x))`, `tryCatch(1, finally = x)`.
 */
function neverEvaluates(vertex: DataflowGraphVertexFunctionCall, props: ArgProps, state: StrictnessState): boolean {
	return (props & ArgProp.Presence) !== 0
		|| ((props & ArgProp.Nse) !== 0 && (DfgVertex.hasAnyOrigin(vertex, HandsBackParts) || ((state.fnInfo(vertex.name)?.props ?? 0) & CallProp.Lang) !== 0));
}
/** Whether the argument is code in which a name may be that of a column (`subset(d, x > 1)`, `aes(x)`) or which is not run as it stands (a formula), so that the variable of the name may never be read. */
function mayNameColumn(vertex: DataflowGraphVertexFunctionCall, index: number): boolean {
	const name = Identifier.getName(vertex.name);
	return name === '~' || name === 'aes' || (index !== 0 && DataMaskingFunctionNames.has(name));
}
/** The calls with an argument they do not get to for every value of the others, checked in R: `replicate(0, x)`, `Reduce(f, NULL)`, `setdiff(NULL, y)`, `intersect(NULL, y)`, `getOption("digits", y)`. */
const NotAlwaysReached: ReadonlyMap<BrandedIdentifier, readonly BrandedIdentifier[]> = new Map([['replicate', ['n', 'expr']], ['Reduce', ['f']], ['setdiff', ['x', 'y']], ['intersect', ['x', 'y']], ['getOption', ['x', 'default']]]);
/** Whether the argument binds the last of the formals {@link NotAlwaysReached} states. */
function mayNotBeReached(vertex: DataflowGraphVertexFunctionCall, index: number): boolean {
	const formals = NotAlwaysReached.get(Identifier.getName(vertex.name));
	return formals !== undefined && matchArgumentsToParameters(vertex.args.map(FunctionArgument.getName), formals)[index] === formals.length - 1;
}
/** The names rlang, vctrs and what is built on them give what is only needed to word an error: `vctrs::vec_cast(x, 1, call = call)`. */
const OnlyForErrors: ReadonlySet<BrandedIdentifier> = new Set(['call', '.call', 'error_call', '.error_call', 'arg', '.arg', 'error_arg', 'x_arg', 'y_arg', 'to_arg']);
/** What raises a condition whenever it is called, so it always needs to know whose it is. */
const AlwaysRaise: ReadonlySet<BrandedIdentifier> = new Set(['abort', 'warn', 'inform', 'cli_abort', 'cli_warn', 'cli_inform']);
/** Whether the argument is one the call looks at only when it raises an error, which it does not always do. */
function onlyForError(vertex: DataflowGraphVertexFunctionCall, index: number): boolean {
	const arg = vertex.args[index];
	return arg !== undefined && arg !== EmptyArgument && arg.name !== undefined && OnlyForErrors.has(arg.name)
		&& !AlwaysRaise.has(Identifier.getName(vertex.name));
}
const HandsBackParts: readonly BuiltInProcName[] = [BuiltInProcName.Access];
/** What splices a value into the code `bquote` hands back. */
const Splices: ReadonlySet<BrandedIdentifier> = new Set(['.', '..']);
/** What reflection has to reach for a parameter to be evaluated by it (`as.list(environment())`, not `match.call()`/`nargs()`). */
const MayEvaluate = ArgProp.Value | ArgProp.Forced;
/** The processors whose calls reach their first argument and the rest only on the way the run happens to take: `switch` picks one of its branches, and `try`/`tryCatch` reach a handler only when one is needed. */
const LazyAfterFirst: readonly BuiltInProcName[] = [BuiltInProcName.Switch, BuiltInProcName.Try];
/** The processors putting off what they are given until a moment that may never come: a hook runs when the function exits, and `Recall` starts the same function over rather than reading anything itself. */
const LazyThroughout: readonly BuiltInProcName[] = [BuiltInProcName.RegisterHook, BuiltInProcName.Recall];
/** The processors running a function once per element of the data they are given. */
const PerElement: readonly BuiltInProcName[] = [BuiltInProcName.Apply, BuiltInProcName.PurrrFormula];
/** The processors dispatching to a method chosen at run time. */
const DispatchProcessors: readonly BuiltInProcName[] = [BuiltInProcName.S3Dispatch, BuiltInProcName.S3DispatchNext, BuiltInProcName.S7Dispatch];

/** Whether the call hands the work to a method chosen at run time: flowR's own dispatch processors say so for `UseMethod` and `NextMethod`, and {@link DispatchCallees} covers the ones it has no processor for. */
function isDispatch(vertex: DataflowGraphVertexFunctionCall): boolean {
	return DfgVertex.hasAnyOrigin(vertex, DispatchProcessors) || DispatchCallees.has(Identifier.getName(vertex.name));
}

/** What a dispatching body does with the arguments it never mentions itself. */
interface DispatchInformation {
	/** whether the dispatch names the object itself, leaving the first parameter out of it */
	readonly named:   boolean
	/** whether the dispatch happens on every call, unlike one inside a branch */
	readonly certain: boolean
	/** the definitions a `NextMethod` hands the same arguments on to, this one excepted */
	readonly next:    readonly NodeId[]
}

/** What one run of the analysis carries along: an argument handed to another function is only forced if that function forces the parameter it binds to, so answering one definition regularly asks about others. */
interface StrictnessState {
	readonly graph:      DataflowGraph
	readonly idMap:      AstIdMap | undefined
	/** the definition each parameter belongs to, to follow an argument into its callee */
	readonly owner:      Map<NodeId, NodeId>
	/** the definitions whose body dispatches */
	readonly dispatch:   Map<NodeId, DispatchInformation>
	/** what flowR states about a built-in, see {@link BuiltInFnInfo} */
	readonly fnInfo:     BuiltInLookup
	/** the value the condition of an `if` holds wherever it is reached, `undefined` if it may differ */
	readonly branches:   (ifCall: NodeId) => boolean | undefined
	/** the definitions given other formals or another body, see {@link rewrittenDefinitions} */
	readonly rewritten:  (graph: DataflowGraph) => ReadonlySet<NodeId>
	/** the definitions a call without a linked target leads back to, see {@link boundParameters} */
	readonly untargeted: Map<NodeId, readonly NodeId[]>
	/** the names each definition is bound to, see {@link linksItsName} */
	readonly boundAs:    Map<NodeId, readonly (BrandedIdentifier | undefined)[]>
	/** whether a call of a function flowR states nothing about leaves the question open, see {@link FunctionStrictnessesOptions#knownOnly} */
	readonly knownOnly:  boolean
	/** the strictness of each definition asked for, a cycle of definitions settled together */
	readonly solver:     DemandSolver<NodeId, FunctionStrictness>
}

/** The `UseMethod` call of a dispatch vertex: the vertex sits on the generic argument, `"f"` in `UseMethod("f", x)`. */
function dispatchCallOf(id: NodeId, idMap: AstIdMap): RNodeWithParent | undefined {
	const node = idMap.get(id);
	const argument = node !== undefined && node.info.role === RoleInParent.ArgumentValue ? RNode.directParent(node, idMap) : undefined;
	return argument === undefined ? node : RNode.directParent(argument, idMap);
}

/** The definitions whose body dispatches, with what each dispatch does with the arguments. */
function dispatchingDefinitions(graph: DataflowGraph): Map<NodeId, DispatchInformation> {
	const idMap = graph.idMap;
	const dispatch = new Map<NodeId, DispatchInformation>();
	if(idMap === undefined) {
		return dispatch;
	}
	for(const [id, vertex] of graph.verticesOfType(VertexType.FunctionCall)) {
		if(!isDispatch(vertex) || typeof NodeId.normalize(id) !== 'number') {
			continue;
		}
		const within = RNode.findEnclosing(id, idMap, node => DfgVertex.isFunctionDefinition(graph.getVertex(node.info.id)));
		if(within === undefined) {
			continue;
		}
		const node = dispatchCallOf(id, idMap);
		const known = dispatch.get(within);
		dispatch.set(within, {
			named:   (RFunctionCall.is(node) && node.arguments.length > 1) || (known?.named ?? false),
			certain: conditionsBeyond(vertex.cds, graph.getVertex(within)?.cds).length === 0 || (known?.certain ?? false),
			next:    [...known?.next ?? [], ...Dataflow.calleeIdsOf(graph, id).filter(t => t !== within)]
		});
	}
	return dispatch;
}

/** Whether a formal decides what the node evaluates to, so that the next call may hand it something else. */
function readsFormal(id: NodeId, graph: DataflowGraph): boolean {
	const idMap = graph.idMap;
	return idMap !== undefined && Dataflow.provenance(id, graph).values().some(of => RRole.isParameterName(of, idMap));
}

/**
 * The logical value the condition of an `if` holds wherever it is reached, `undefined` if it may differ.
 * With `anyCall`, this is asked for every call there may be rather than for those the program holds, so the value must not hang on a formal.
 */
function branchOutcomes(graph: DataflowGraph, ctx: ReadOnlyFlowrAnalyzerContext | undefined, anyCall: boolean): (ifCall: NodeId) => boolean | undefined {
	return memoize((ifCall: NodeId): boolean | undefined => {
		const call = graph.getVertex(ifCall);
		const isIf = DfgVertex.hasOrigin(call, BuiltInProcName.IfThenElse) && DfgVertex.isFunctionCall(call);
		const condition = isIf ? call.args[0] : EmptyArgument;
		if(ctx === undefined || condition === EmptyArgument) {
			return undefined;
		}
		const values = NodeValue.setOf(condition.nodeId, Resolve.info(graph, ctx))?.elements ?? [];
		const outcomes = new Set(values.map(v => v.type === 'logical' && typeof v.value === 'boolean' ? v.value : undefined));
		const outcome = outcomes.size === 1 ? [...outcomes][0] : undefined;
		return outcome !== undefined && anyCall && readsFormal(condition.nodeId, graph) ? undefined : outcome;
	});
}

/** How far the answers have to hold, see {@link FunctionStrictnessesOptions}. */
interface StrictnessScope extends Pick<FunctionStrictnessesOptions, 'constantBranches' | 'knownOnly'> {
	/** whether they hold for every call of the definitions, those in code flowR does not see included, rather than for the calls of the program only */
	readonly anyCall?: boolean
}

function strictnessStateOf(graph: DataflowGraph, ctx: ReadOnlyFlowrAnalyzerContext | undefined, { constantBranches = true, knownOnly = false, anyCall = false }: StrictnessScope = {}): StrictnessState {
	const owner = new Map<NodeId, NodeId>();
	for(const [id, vertex] of graph.verticesOfType(VertexType.FunctionDefinition)) {
		for(const param of Object.keys(vertex.params)) {
			owner.set(NodeId.normalize(param), id);
		}
	}
	const state: StrictnessState = {
		graph,
		idMap:      graph.idMap,
		owner,
		dispatch:   dispatchingDefinitions(graph),
		fnInfo:     builtInLookup(ctx),
		branches:   branchOutcomes(graph, constantBranches ? ctx : undefined, anyCall),
		rewritten:  memoize(rewrittenDefinitions),
		untargeted: new Map(),
		boundAs:    new Map(),
		knownOnly,
		solver:     new DemandSolver({
			transfer:  id => computeStrictness(id, state),
			equals:    sameStrictness,
			/* a cycle starts out assuming every parameter is forced: a run that keeps recursing never returns, so that claims nothing */
			initial:   id => uniform(parametersOf(id, graph), Ternary.Always),
			rounds:    limits.strictnessRounds,
			exhausted: id => uniform(parametersOf(id, graph), Ternary.Maybe)
		})
	};
	return state;
}

/** What is certain becomes a possibility once something may intervene. */
function weaken(value: Ternary): Ternary {
	return value === Ternary.Always ? Ternary.Maybe : value;
}

/** What several answers amount to when only one applies and nothing says which. */
function agree(values: readonly Ternary[]): Ternary {
	if(values.length === 0) {
		return Ternary.Never;
	}
	return values.every(v => v === values[0]) ? values[0] : Ternary.Maybe;
}

/** The control dependencies beyond the definition's own; a `byPromise` one is no condition here, the walk up asks its holder. */
function conditionsBeyond(cds: readonly ControlDependency[] | undefined, definition: readonly ControlDependency[] | undefined): ControlDependency[] {
	return ControlDependency.minus(cds ?? [], definition ?? []).filter(c => c.byPromise !== true);
}

/** Built-ins force what they are given, and the ones that do not (`quote` and its relatives) leave no read of the argument in the graph in the first place, so there is nothing to hold back here. */
function isBuiltInCall(vertex: DataflowGraphVertexFunctionCall): boolean {
	return vertex.origin !== 'unnamed'
		&& !DfgVertex.hasOrigin(vertex, BuiltInProcName.Function)
		&& !DfgVertex.hasOrigin(vertex, BuiltInProcName.Unnamed);
}

/** Whether all the call is linked to is a built-in flowR states the arguments of, as a lookup whose name is not known (`exists(n)`) is kept as a plain call. */
function callsOnlyStated(vertex: DataflowGraphVertexFunctionCall, state: StrictnessState): boolean {
	const called = Dataflow.targetsOf(state.graph, vertex.id, EdgeType.Calls);
	return called.length > 0 && called.every(NodeId.isBuiltIn) && state.fnInfo(vertex.name)?.sig !== undefined;
}

/** The node whose value an argument stands for, carrying the link to the parameter it binds to. */
function argumentValue(id: NodeId, idMap: AstIdMap): NodeId {
	const node = idMap.get(id);
	return RArgument.is(node) ? node.value?.info.id ?? id : id;
}

/** Where the given node stands in the call's arguments. */
function argumentIndex(call: DataflowGraphVertexFunctionCall, child: NodeId, idMap: AstIdMap): number {
	const value = argumentValue(child, idMap);
	return call.args.findIndex(arg => arg !== EmptyArgument && (arg.nodeId === child || arg.nodeId === value));
}

/** Whether the node is the function a call is of rather than something handed to it. */
function isCallee(call: RNodeWithParent, child: NodeId): boolean {
	if(!RFunctionCall.is(call)) {
		return false;
	}
	return (RFunctionCall.isNamed(call) ? call.functionName.info.id : call.calledFunction.info.id) === child;
}

/** The internal functions that look at their arguments themselves rather than being handed their values. */
const InternalSpecials: ReadonlySet<BrandedIdentifier> = new Set(['lapply', 'vapply', 'eapply', 'mapply', 'Recall']);

/** Whether the call is `.Internal(f(x))` or the `f(x)` in it, which evaluates every argument whatever the function of R named `f` does. */
function isInternal(call: RNodeWithParent, idMap: AstIdMap): boolean {
	const internal = RFunctionCall.isNamed(call, '.Internal') ? call : RNode.iterateParents(call, idMap).find(n => !RArgument.is(n));
	const inner = RFunctionCall.isNamed(internal, '.Internal') ? RArgument.valueOf(internal.arguments[0]) : undefined;
	return RFunctionCall.isNamed(inner) && !InternalSpecials.has(Identifier.getName(inner.functionName.content));
}

/** Whether the argument at `index` is one the generic called does not dispatch on, see {@link evaluatesOnlyDispatched}. */
function isLeftToMethod(vertex: DataflowGraphVertexFunctionCall, index: number, state: StrictnessState): boolean {
	const info = state.fnInfo(vertex.name);
	const arg = vertex.args[index];
	const dispatched = info?.sig?.[0]?.[0];
	const byPosition = dispatched === '...' || arg === undefined || arg === EmptyArgument || arg.name === undefined;
	return evaluatesOnlyDispatched(info) && (byPosition ? index !== 0 : arg.name !== dispatched);
}

/** What flowR states the argument at `index` of the call is used for. */
function argProps(vertex: DataflowGraphVertexFunctionCall, index: number, state: StrictnessState): ArgProps {
	const sig = index < 0 ? undefined : state.fnInfo(vertex.name)?.sig;
	return sig === undefined ? 0 : Sig.propsOf(Sig.layout(sig), vertex.args.map(FunctionArgument.getName))[index];
}

/**
 * Whether the call hands the argument on to the function it runs once per element of its data, as `lapply(x, f, y)` does with `y`:
 * without any element nothing evaluates it. `mapply(f, x, y)` takes its data as the `...`, so it goes over what is handed there.
 */
function handedOnPerElement(vertex: DataflowGraphVertexFunctionCall, index: number, state: StrictnessState): boolean {
	const sig = index >= 0 && DfgVertex.hasAnyOrigin(vertex, PerElement) ? state.fnInfo(vertex.name)?.sig : undefined;
	if(sig === undefined && index >= 0 && DfgVertex.hasOrigin(vertex, BuiltInProcName.PurrrFormula)) {
		/* the formals of these all start with a dot, and at most three come before what is handed on */
		const handed = vertex.args[index];
		return handed !== EmptyArgument && (handed.name === undefined ? index >= 3 : !Identifier.getName(handed.name).startsWith('.'));
	}
	const dots = sig?.findIndex(([name]) => name === '...') ?? -1;
	if(sig === undefined || !sig.slice(0, dots === -1 ? 0 : dots).some(([, props]) => (props & ArgProp.Callee) === 0)) {
		return false;
	}
	const arg = vertex.args[index];
	const given = vertex.args.map(a => a === EmptyArgument ? undefined : a.name);
	return arg !== EmptyArgument && Sig.slots(Sig.layout(sig), given)[index] === dots;
}

/** The verdict a callee's parameter carries over to what is handed to it. */
function handedTo(param: NodeId, state: StrictnessState): Ternary {
	const owner = state.owner.get(param);
	return owner === undefined ? Ternary.Maybe : state.solver.of(owner).parameters[param] ?? Ternary.Maybe;
}

/** Whether the call reads a name from the program itself (a parameter, a variable) rather than a built-in. */
function readsProgramName(call: DataflowGraphVertexFunctionCall, graph: DataflowGraph): boolean {
	return graph.edgesFrom(call.id).entries().some(([target, edge]) => DfEdge.includesType(edge, EdgeType.Reads) && !DfEdge.includesType(edge, EdgeType.Argument) && !NodeId.isBuiltIn(target));
}

/** The parameter at `index` of the definition, `undefined` if it is no definition or a `...` comes first. */
function parameterAt(definition: NodeId, index: number, idMap: AstIdMap, graph: DataflowGraph): NodeId | undefined {
	const node = idMap.get(definition);
	if(!DfgVertex.isFunctionDefinition(graph.getVertex(definition)) || !RFunctionDefinition.is(node)) {
		return undefined;
	}
	const dotsBefore = node.parameters.slice(0, index + 1).some(RParameter.isDotDotDotDot);
	return dotsBefore ? undefined : node.parameters[index]?.name.info.id;
}

/** Whether `id` is the dots handed on as they are (`g(...)`). */
function handsOnDots(id: NodeId, idMap: AstIdMap): boolean {
	const node = idMap.get(id);
	return RSymbol.is(node) && node.content === Identifier.dotdotdot();
}

/** Whether `id`, bound to an argument, is a read of the dots by position (`..1`, `...elt(1)`) rather than a parameter. */
function isElementRead(id: NodeId, graph: DataflowGraph): boolean {
	const vertex = graph.getVertex(id);
	return DfgVertex.isUse(vertex) || DfgVertex.isFunctionCall(vertex);
}
/** The parameters an argument of `call` binds to, by position in each definition an unlinked call may reach, `undefined` if unknown. */

function boundParameters(call: DataflowGraphVertexFunctionCall, argument: NodeId, idMap: AstIdMap, graph: DataflowGraph, origins?: Map<NodeId, readonly NodeId[]>): NodeId[] | undefined {
	const sources = new Set([argument, argumentValue(argument, idMap)]);
	/* a call handed as the argument links on call what its own callees read as well, which binds no parameter, an argument to dots read by position only is bound to the reads of its position (`..1`) */
	const linked = [...sources].flatMap(from => Dataflow.targetsOf(graph, from, EdgeType.DefinesOnCall)).filter(p => RRole.isParameterName(p, idMap) || isElementRead(p, graph));
	if(linked.length > 0 || Dataflow.calleeIdsOf(graph, call.id).length > 0) {
		return linked;
	}
	const index = argumentIndex(call, argument, idMap);
	const arg = call.args[index];
	if(index < 0 || arg === EmptyArgument || arg.name !== undefined || !readsProgramName(call, graph)) {
		return undefined;
	}
	const found = origins?.get(call.id) ?? [...fallbackUntargetedCall(call, graph)];
	origins?.set(call.id, found);
	const params = found.map(definition => parameterAt(definition, index, idMap, graph));
	return params.length > 0 && params.every(isNotUndefined) ? params : undefined;
}

/** Whether a function the call is linked to is bound under the name it calls (`outer <- function(y) y`, even if base has an `outer`), not just a method its generic may pick. */
function linksItsName(call: DataflowGraphVertexFunctionCall, idMap: AstIdMap, { graph, boundAs }: StrictnessState): boolean {
	const name = Identifier.getName(call.name);
	return Dataflow.calleeIdsOf(graph, call.id).some(fn =>
		getOrSet(boundAs, fn, () => Dataflow.sourcesOf(graph, fn, EdgeType.DefinedBy).map(t => NodeId.recoverBareName(t, idMap))).includes(name)
	);
}

/** Whether handing `argument` to `call` forces it. */
function forcedByCallee(call: DataflowGraphVertexFunctionCall, argument: NodeId, idMap: AstIdMap, state: StrictnessState): Ternary {
	const ofProgram = linksItsName(call, idMap, state);
	if(!ofProgram && Dataflow.targetsOf(state.graph, call.id, EdgeType.Calls).some(NodeId.isBuiltIn)) {
		/* a library function, linked to the methods of the program it may dispatch to on its way, which say nothing of what it does with the argument itself */
		const index = argumentIndex(call, argument, idMap);
		return (argProps(call, index, state) & ArgProp.Forced) === 0 || isLeftToMethod(call, index, state) ? Ternary.Maybe : Ternary.Always;
	}
	if(!ofProgram && Identifier.getNamespace(call.name) !== undefined && Dataflow.calleeIdsOf(state.graph, call.id).length > 0 && Dataflow.nameReadsOf(call.id, state.graph).length === 0) {
		/* the same for `pkg::f` of which nothing is known: what it is linked to is not what its name stands for */
		return Ternary.Maybe;
	}
	const bound = boundParameters(call, argument, idMap, state.graph, state.untargeted);
	return bound === undefined || bound.length === 0 ? Ternary.Maybe : agree(bound.map(param => handedTo(param, state)));
}

/** How surely a read forces its parameter, and the branches that alone keep it from certain: reads covering every branch force it. */
interface Forcing {
	readonly value:      Ternary
	readonly onlyUnder?: readonly ControlDependency[]
}

/** What has to hold to get past the statements of the definition which may return, an error aside, as a call raising one does not return at all. `undefined` if unknown. */
function pastEarlyReturns(definition: DataflowGraphVertexFunctionDefinition): ControlDependency[] | undefined {
	const past: ControlDependency[] = [];
	for(const { type, cds } of definition.exitPoints) {
		if(type === ExitPointType.Default || type === ExitPointType.Error) {
			continue;
		} else if(cds === undefined || cds.length === 0) {
			return undefined;
		}
		ControlDependency.append(past, cds.map(ControlDependency.negate));
	}
	return past;
}

/** How far the given read of a parameter is unavoidable: it has to stand under no condition the definition does not already stand under, must not sit in a function or a default of its own that may never be reached, and must not merely be handed to something that leaves it alone. */
function forces(read: NodeId, definition: DataflowGraphVertexFunctionDefinition, state: StrictnessState): Forcing {
	const idMap = state.idMap;
	if(idMap === undefined) {
		return { value: Ternary.Maybe };
	}
	/* the branches the read sits in, and whether anything else keeps it from being certain */
	const conditions: ControlDependency[] = [];
	let lazy = false;
	let spliced = false;
	const verdict = (value: Ternary): Forcing => ({
		value:     lazy || conditions.length > 0 ? weaken(value) : value,
		onlyUnder: lazy || value !== Ternary.Always ? undefined : conditions
	});
	let child = read;
	let node = idMap.get(read);
	const byText = RSymbol.is(node) && node.info.parent !== undefined && RString.is(idMap.get(node.info.parent));
	while(node !== undefined && node.info.id !== definition.id) {
		const vertex = state.graph.getVertex(node.info.id);
		if(vertex?.cds?.length === 0) {
			/* an empty list says that it may not be reached without saying why: an earlier statement may have left the function */
			const past = pastEarlyReturns(definition);
			lazy ||= past === undefined;
			ControlDependency.append(conditions, past);
		}
		const around = conditionsBeyond(vertex?.cds, definition.cds);
		const onlyOne = Dataflow.needsOnlyOneOf(around, state.graph);
		for(const cd of around) {
			const holds = onlyOne || cd.when === undefined ? undefined : state.branches(cd.id);
			if(holds === undefined) {
				ControlDependency.append(conditions, [cd]);
			} else if(holds !== cd.when) {
				return { value: Ternary.Never };
			}
		}
		if(node.info.id !== read) {
			if(DfgVertex.isFunctionDefinition(vertex) || RParameter.is(node)) {
				/* nothing says a nested definition is ever called, and a default is evaluated only when the argument is left out */
				lazy = true;
			} else if(DfgVertex.isFunctionCall(vertex) && !isDispatch(vertex) && !isCallee(node, child) && !isInternal(node, idMap)) {
				if(!isBuiltInCall(vertex) && !callsOnlyStated(vertex, state)) {
					spliced ||= Splices.has(Identifier.getName(vertex.name));
					const handed = forcedByCallee(vertex, child, idMap, state);
					if(handed === Ternary.Never) {
						return { value: Ternary.Never };
					}
					/* what holds the call decides as well: `function() g(x)` and `lazy(g(x))` may never run it */
					lazy ||= handed === Ternary.Maybe;
					child = node.info.id;
					node = node.info.parent === undefined ? undefined : idMap.get(node.info.parent);
					continue;
				}
				if(byText && state.fnInfo(vertex.name)?.tags?.includes(SemanticCallTag.AsksExistence)) {
					/* `exists("x")` finds the variable without looking at its value, only asked for a `mode` it has to */
					if(vertex.args.length === 1) {
						return { value: Ternary.Never };
					}
					lazy = true;
				}
				const index = argumentIndex(vertex, child, idMap);
				const props = argProps(vertex, index, state);
				if(!spliced && neverEvaluates(vertex, props, state)) {
					return { value: Ternary.Never };
				} else if((props & ArgProp.Nse) !== 0 || mayNameColumn(vertex, index) || mayNotBeReached(vertex, index) || onlyForError(vertex, index)) {
					lazy = true;
				} else if((props & ArgProp.Forced) === 0
					&& (DfgVertex.hasAnyOrigin(vertex, LazyThroughout) || (index !== 0 && DfgVertex.hasAnyOrigin(vertex, LazyAfterFirst)))) {
					lazy = true;
				} else if(isLeftToMethod(vertex, index, state)) {
					lazy = true;
				} else if(handedOnPerElement(vertex, index, state)) {
					lazy = true;
				} else if(state.knownOnly && state.fnInfo(vertex.name) === undefined) {
					/* nothing says what the function does with the argument, it may just as well capture it unevaluated */
					lazy = true;
				}
			}
		}
		child = node.info.id;
		node = node.info.parent === undefined ? undefined : idMap.get(node.info.parent);
	}
	return node === undefined ? { value: Ternary.Never } : verdict(Ternary.Always);
}

function strictnessOfParameter(param: NodeId, definition: DataflowGraphVertexFunctionDefinition, state: StrictnessState): Ternary {
	const reads: Ternary[] = [];
	const branches: ControlDependency[] = [];
	for(const read of Dataflow.sourcesOf(state.graph, param, EdgeType.Reads)) {
		/* a `NextMethod` hands the parameter on unforced, the methods it reaches decide below */
		if(!DfgVertex.hasOrigin(state.graph.getVertex(read), BuiltInProcName.S3DispatchNext)) {
			const { value, onlyUnder = [] } = forces(read, definition, state);
			/* a read that may also be of a rebinding (`if(c) v <- h(v); v + 1`) forces the parameter only where it was not rebound */
			const reader = state.graph.getVertex(read);
			if(DfgVertex.isFunctionCall(reader) && Identifier.getName(reader.name) !== NodeId.recoverBareName(param, state.idMap)) {
				/* the call depends on the parameter without reading it here: a closure it is handed does, or a name only known at runtime */
				reads.push(weaken(value));
				continue;
			}
			const rebound = DfgVertex.isUse(reader) && Dataflow.bindingsReadBy(read, state.graph).some(b => b !== param);
			reads.push(rebound ? weaken(value) : value);
			if(!rebound) {
				branches.push(...onlyUnder);
			}
		}
	}
	if(ControlDependency.happensInEveryBranch(branches)) {
		reads.push(Ternary.Always);
	}
	const dispatch = state.dispatch.get(definition.id);
	if(dispatch !== undefined) {
		const surely = (values: readonly Ternary[]) => {
			return dispatch.certain ? agree(values) : weaken(agree(values));
		};
		const methods = Dataflow.targetsOf(state.graph, param, EdgeType.DefinesOnCall).map(target => handedTo(target, state));
		reads.push(surely(methods));
		if(dispatch.next.length > 0) {
			const at = parameterIds(definition.id, state.idMap).indexOf(param);
			const along = at < 0 ? [] : dispatch.next.map(method => {
				const same = parameterIds(method, state.idMap)[at];
				return same === undefined ? Ternary.Maybe : handedTo(same, state);
			});
			reads.push(surely(along));
		}
	}
	return TernaryLogic.or(...reads);
}

/** The parameters of a definition in the order they are written. */
function parameterIds(definition: NodeId, idMap: AstIdMap | undefined): readonly NodeId[] {
	const node = idMap?.get(definition);
	return RFunctionDefinition.is(node) ? node.parameters.map(p => p.name.info.id) : [];
}

function parametersOf(id: NodeId, graph: DataflowGraph): readonly NodeId[] {
	const vertex = graph.getVertex(id);
	return DfgVertex.isFunctionDefinition(vertex) ? Object.keys(vertex.params) : [];
}

function uniform(params: readonly NodeId[], value: Ternary): FunctionStrictness {
	return { strict: value, parameters: Object.fromEntries(params.map(param => [param, value])) };
}

function sameStrictness(a: FunctionStrictness, b: FunctionStrictness): boolean {
	return a.strict === b.strict && Object.entries(a.parameters).every(([param, value]) => b.parameters[param as NodeId] === value);
}

function computeStrictness(id: NodeId, state: StrictnessState): FunctionStrictness {
	const vertex = state.graph.getVertex(id);
	if(!DfgVertex.isFunctionDefinition(vertex)) {
		return { strict: Ternary.Never, parameters: {} };
	}
	const params = Object.keys(vertex.params);
	const dispatch = state.dispatch.get(id);
	/* a dispatch, or reflection flowR could not follow, may read a parameter without any read of it showing in the code */
	const reflective = (reflectiveRolesOf(vertex, state.graph, { known: state.fnInfo }) & MayEvaluate) !== 0;
	const open = dispatch !== undefined || reflective;
	/* what is written is not what runs, so it tells nothing of either */
	if(params.length > 0 && (state.rewritten(state.graph).has(id) || (state.idMap !== undefined && isTemplate(id, state.idMap)))) {
		return uniform(params.map(NodeId.normalize), Ternary.Maybe);
	}
	const parameters: Record<NodeId, Ternary> = {};
	const evaluated = open ? undefined : readByEvaluatedCode(vertex, state.graph);
	for(const param of params) {
		const own = strictnessOfParameter(NodeId.normalize(param), vertex, state);
		const unseen = open || (own === Ternary.Never && evaluated?.(String(NodeId.recoverBareName(NodeId.normalize(param), state.idMap))) === true);
		parameters[param] = unseen ? TernaryLogic.or(own, Ternary.Maybe) : own;
	}
	/* the object a certain dispatch is on is forced by the dispatch itself */
	const object = dispatch?.certain && !dispatch.named ? parameterIds(id, state.idMap)[0] : undefined;
	if(object !== undefined && parameters[object] !== undefined) {
		parameters[object] = Ternary.Always;
	}
	return { strict: TernaryLogic.and(...Object.values(parameters)), parameters };
}

/**
 * Determines whether the function with the given id is strict, i.e., whether calling it forces its arguments.
 * @useInstead {@link FunctionSemantics.strictness}
 */
export function strictnessOfEach(this: void, ids: Iterable<NodeId>, graph: DataflowGraph, { ctx }: FunctionStrictnessesOptions = {}): Record<NodeId, FunctionStrictness> {
	const state = strictnessStateOf(graph, ctx, { anyCall: true });
	const result: Record<NodeId, FunctionStrictness> = {};
	for(const id of ids) {
		result[id] = state.solver.of(id);
	}
	return result;
}

/** What to ask for beyond the definitions themselves, see {@link strictnessOfEach}. */
export interface FunctionStrictnessesOptions {
	/** how to ask what a built-in states, so a configured or overwritten one answers */
	readonly ctx?:              ReadOnlyFlowrAnalyzerContext
	/** whether to resolve the condition of an `if` to a constant, which costs a value resolution per branch */
	readonly constantBranches?: boolean
	/** whether a call of a function flowR states nothing about leaves open whether it evaluates what it is handed, rather than counting as a built-in that does, for answers that must not claim a promise is forced when it is not */
	readonly knownOnly?:        boolean
}

/** Where the promises bound to `params` may be forced: their reads, calls of closures capturing them, and the callees they are handed to. */
function forcingPointsOf(params: readonly NodeId[], graph: DataflowGraph, idMap: AstIdMap, seen = new Set<NodeId>(), origins = new Map<NodeId, readonly NodeId[]>()): NodeId[] {
	const found: NodeId[] = [];
	for(const param of params) {
		if(seen.has(param)) {
			continue;
		}
		seen.add(param);
		/* a read of the dots by position is bound to the argument itself */
		const element = isElementRead(param, graph);
		const binding = element ? Dataflow.targetsOf(graph, param, EdgeType.Reads).find(t => RRole.isParameterName(t, idMap)) : param;
		const owner = idMap.get(idMap.get(binding ?? -1)?.info.parent ?? -1)?.info.parent;
		/* a promise bound outside of every function (`delayedAssign`) is forced by each call running a closure reading it */
		const global = !element && !DfgVertex.isFunctionDefinition(graph.getVertex(owner ?? ''));
		for(const read of element ? [param] : Dataflow.sourcesOf(graph, param, global ? EdgeType.Reads | EdgeType.DefinedByOnCall : EdgeType.Reads)) {
			found.push(read, ...global ? callersOf(read, graph, idMap) : []);
			/* only a closure within the function owning the parameter captures it, a read elsewhere is no call of one */
			found.push(...callsRunningClosuresAround(read, owner, graph, idMap));
			/* a read in a default hands the promise on (`function(x, y = x)`) to the parameter it is the default of */
			const defaulted = RRole.parameterDefaultedBy(read, idMap);
			if(defaulted !== undefined) {
				for(const at of forcingPointsOf([defaulted], graph, idMap, seen, origins)) {
					found.push(at);
				}
			}
			/* a read that is an argument hands the promise on */
			for(const holder of Dataflow.sourcesOf(graph, read, EdgeType.Argument)) {
				const call = graph.getVertex(holder);
				if(DfgVertex.isFunctionCall(call) && !isBuiltInCall(call)) {
					const bound = boundParameters(call, read, idMap, graph, origins) ?? [];
					found.push(holder, ...forcingPointsOf(bound, graph, idMap, seen, origins));
				} else if(handsOnDots(read, idMap)) {
					/* the dots are evaluated only by the call they are handed to */
					found.push(holder);
				}
			}
		}
	}
	return found;
}

/** The calls running the closures holding `id`, and those running the closures holding these calls in turn. */
function callersOf(id: NodeId, graph: DataflowGraph, idMap: AstIdMap, seen = new Set<NodeId>()): NodeId[] {
	const closure = RNode.strictlyEnclosingFunction(id, idMap);
	if(closure === undefined || seen.has(closure)) {
		return [];
	}
	seen.add(closure);
	return Dataflow.sourcesOf(graph, closure, EdgeType.Calls).flatMap(call => [call, ...callersOf(call, graph, idMap, seen)]);
}

/** Where the promise bound to `binding` may be forced, see {@link promiseDependencies}. */
export function promiseForcingPoints(this: void, binding: NodeId, graph: DataflowGraph): NodeId[] {
	return graph.idMap === undefined ? [] : forcingPointsOf([binding], graph, graph.idMap);
}

/** Whether it shows when the promise `holders` keep `id` in is forced: `id` does more than compute a value, or reads what may change until then. */
function showsWhenForced(id: NodeId, holders: readonly NodeId[], info: Pick<DataflowInformation, 'graph' | 'environment'>, idMap: AstIdMap): boolean {
	const { graph } = info;
	const isDefinition = (t: NodeId): boolean => DfgVertex.isVariableDefinition(graph.getVertex(t));
	const acts = (t: NodeId): boolean => isDefinition(t) || (DfgVertex.isFunctionCall(graph.getVertex(t))
		&& (DfgVertex.hasOrigin(graph.getVertex(t), BuiltInProcName.Return) || Dataflow.calleeIdsOf(graph, t).length > 0 || !CallProps.hasAll(callFnProps(t, info), CallProp.Pure)));
	/* a call which only computes still runs what its arguments do, as `{ y <- 7; 2 }` does */
	const actsWithin = (node: RNodeWithParent | typeof EmptyArgument | undefined): boolean => node !== undefined && node !== EmptyArgument
		&& !RFunctionDefinition.is(node) && (acts(node.info.id) || RNode.directChildren(node).some(actsWithin));
	if(actsWithin(idMap.get(id))) {
		return true;
	}
	/* what is written after `id`, or in a function it is not in, may change what it reads before the promise is forced, and the holder the object a variable has */
	const readers = DfgVertex.isUse(graph.getVertex(id)) ? [id, ...holders] : [id];
	return readers.some(reader => Dataflow.targetsOf(graph, reader, EdgeType.Reads).some(t => {
		const within = RNode.strictlyEnclosingFunction(t, idMap);
		/* a definition the holder reads binds the function it calls, not the object */
		return !NodeId.isBuiltIn(t) && !holders.includes(t) && !RNode.isWithin(t, reader, idMap) && (reader === id || !isDefinition(t))
			&& (NodeId.compare(t, id) > 0 || (within !== undefined && !RNode.isWithin(id, within, idMap)));
	}));
}

/** What a node within promises needs to run: each `byPromise` holder and, if it shows, where the promise may be forced. */
export function promiseDependencies(this: void, id: NodeId, info: Pick<DataflowInformation, 'graph' | 'environment'>, seen?: Set<NodeId>): NodeId[] {
	const { graph } = info;
	const { idMap } = graph;
	const found: NodeId[] = [];
	const vertex = graph.getVertex(id);
	const holders = vertex?.cds?.filter(cd => cd.byPromise).map(cd => cd.id) ?? [];
	if(idMap === undefined || holders.length === 0) {
		return found;
	}
	const shows = showsWhenForced(id, holders, info, idMap);
	for(const holder of shows || DfgVertex.isFunctionCall(vertex) ? holders : []) {
		const forcing = shows ? forcingPointsOf(bindingsOfPromise(holder, id, graph, idMap), graph, idMap, seen) : [];
		found.push(...DfgVertex.isFunctionCall(graph.getVertex(holder)) ? [holder] : [], ...forcing, ...forcing.flatMap(at => catchersOf(at, idMap, graph)));
	}
	return found;
}

/** The calls catching what is raised at `at` before it leaves its function, as `try(a)` does for what forcing the promise `a` raises. */
function catchersOf(this: void, at: NodeId, idMap: AstIdMap, graph: DataflowGraph): NodeId[] {
	const found: NodeId[] = [];
	for(const node of RNode.iterateParents(idMap.get(at), idMap)) {
		if(RFunctionDefinition.is(node)) {
			break;
		} else if(DfgVertex.hasOrigin(graph.getVertex(node.info.id), BuiltInProcName.Try)) {
			found.push(node.info.id);
		}
	}
	return found;
}

/** What binds the promise that `holder` (a call handed it, or the binding of a `delayedAssign`) holds and `inner` lies in. */
function bindingsOfPromise(holder: NodeId, inner: NodeId, graph: DataflowGraph, idMap: AstIdMap, origins?: Map<NodeId, readonly NodeId[]>): readonly NodeId[] {
	const call = graph.getVertex(holder);
	if(!DfgVertex.isFunctionCall(call)) {
		return [holder];
	}
	const argument = RNode.findEnclosing(inner, idMap, n => n.info.parent === holder);
	return argument === undefined ? [] : boundParameters(call, argument, idMap, graph, origins) ?? [];
}

/** Tells whether an error raised within a promise may be caught where it is forced, as `tryCatch(x, error = ...)` does within the callee. */
function caughtWhereForced(graph: DataflowGraph): (holder: NodeId, inner: NodeId) => boolean {
	const { idMap } = graph;
	if(idMap === undefined) {
		return () => true;
	}
	const origins = new Map<NodeId, readonly NodeId[]>();
	const isCaught = memoize((binding: NodeId) => forcingPointsOf([binding], graph, idMap, undefined, origins).some(at => {
		const fn = idMap.get(RNode.findEnclosing(at, idMap, RFunctionDefinition.is) ?? '');
		return !errorEscapes(at, RFunctionDefinition.is(fn) ? fn.body.info.id : undefined, idMap, graph);
	}));
	return (holder, inner) => bindingsOfPromise(holder, inner, graph, idMap, origins).some(isCaught);
}

/** Whether an error raised by `inner` within the promise of `holder` surely leaves the holder: the holder always forces it and nowhere catches it. */
export function promiseRaises(this: void, graph: DataflowGraph, options: FunctionStrictnessesOptions = {}): (holder: NodeId, inner: NodeId) => boolean {
	const forcing = promiseForcing(graph, options);
	const isCaught = caughtWhereForced(graph);
	return (holder, inner) => forcing(holder, inner) === Ternary.Always && !isCaught(holder, inner);
}

/** How surely the holder of a promise forces it, asked for a node `inner` within the promise. */
export function promiseForcing(this: void, graph: DataflowGraph, { ctx, constantBranches, knownOnly }: FunctionStrictnessesOptions = {}): (holder: NodeId, inner: NodeId) => Ternary {
	const idMap = graph.idMap;
	let state: StrictnessState | undefined = undefined;
	return (holder, inner) => {
		if(idMap === undefined) {
			return Ternary.Maybe;
		}
		state ??= strictnessStateOf(graph, ctx, { constantBranches, knownOnly });
		if(state.owner.has(holder)) {
			return handedTo(holder, state);
		}
		const call = graph.getVertex(holder);
		if(!DfgVertex.isFunctionCall(call) || isBuiltInCall(call)) {
			return Ternary.Maybe;
		}
		const argument = argumentHolding(call, inner, idMap);
		if(argument === undefined) {
			return Ternary.Maybe;
		}
		const forced = forcedByCallee(call, argument, idMap, state);
		return forced === Ternary.Maybe && dispatchesOn(call, argument, graph, ctx) ? Ternary.Always : forced;
	};
}

/** Whether `argument` is what the generic of a package the call names dispatches on, which `UseMethod` evaluates to find the method. */
function dispatchesOn(call: DataflowGraphVertexFunctionCall, argument: NodeId, graph: DataflowGraph, ctx: ReadOnlyFlowrAnalyzerContext | undefined): boolean {
	const info = Dataflow.calleeIdsOf(graph, call.id).length === 0 ? ctx?.functionInfo(call.name) : undefined;
	const formal = info?.contract?.dispatches;
	return info !== undefined && formal !== undefined && MatchArgs.toSpec(call.args, Object.fromEntries(info.parameters.map(p => [p, p]))).get(formal)?.includes(argument) === true;
}

/** Whether nothing can ever evaluate the promise bound to the parameter: the function never reads it, not even through its frame, and calls nothing but built-ins that leave its frame alone, so no callee looks it up either. */
function neverEvaluated(param: NodeId, state: StrictnessState): boolean {
	const owner = state.owner.get(param);
	const definition = owner === undefined ? undefined : state.graph.getVertex(owner);
	if(!DfgVertex.isFunctionDefinition(definition) || state.dispatch.has(definition.id)
		|| Dataflow.sourcesOf(state.graph, param, EdgeType.Reads).length > 0
		|| reflectiveRolesOf(definition, state.graph, { known: state.fnInfo }) !== 0) {
		return false;
	}
	return Dataflow.callsIn(definition, state.graph).every(([, call]) => call.onlyBuiltin);
}

function argumentHolding(call: DataflowGraphVertexFunctionCall, inner: NodeId, idMap: AstIdMap): NodeId | undefined {
	/* a piped argument is not written within the call */
	return RNode.findEnclosing(inner, idMap, n => n.info.parent === call.id)
		?? RNode.findEnclosing(inner, idMap, n => !RNode.isWithin(n.info.id, call.id, idMap) && call.args.some(a => FunctionArgument.getReference(a) === n.info.id));
}

/** The parameters the promise of `holder` holding `inner` is bound to, `undefined` if the holder is no call linked to definitions only. */
function promisedParameters(holder: NodeId, inner: NodeId, state: StrictnessState, idMap: AstIdMap): readonly NodeId[] | undefined {
	if(state.owner.has(holder)) {
		return [holder];
	}
	const call = state.graph.getVertex(holder);
	const targets = Dataflow.calleeIdsOf(state.graph, holder);
	if(!DfgVertex.isFunctionCall(call) || targets.length === 0 || targets.some(t => NodeId.isBuiltIn(t) || !DfgVertex.isFunctionDefinition(state.graph.getVertex(t)))) {
		return undefined;
	}
	const argument = argumentHolding(call, inner, idMap);
	const bound = argument === undefined ? undefined : boundParameters(call, argument, idMap, state.graph);
	return bound === undefined || bound.length === 0 ? undefined : bound;
}

/** Settles what a definition within a promise (`f(x <- 5)`) does once the calls are linked. */
export function settleDefinitionsInPromises(this: void, graph: DataflowGraph, { ctx }: FunctionStrictnessesOptions = {}): void {
	const idMap = graph.idMap;
	if(idMap === undefined) {
		return;
	}
	let state: StrictnessState | undefined;
	let forcing: ((holder: NodeId, inner: NodeId) => Ternary) | undefined;
	for(const [id, vertex] of graph.verticesOfType(VertexType.VariableDefinition)) {
		const promised = vertex.cds?.filter(cd => cd.byPromise === true) ?? [];
		if(promised.length === 0) {
			continue;
		}
		state ??= strictnessStateOf(graph, ctx);
		const known = state;
		if(promised.some(cd => promisedParameters(cd.id, id, known, idMap)?.every(p => neverEvaluated(p, known)) === true)) {
			for(const reader of Dataflow.sourcesOf(graph, id, EdgeType.Reads)) {
				graph.removeEdgeType(reader, id, EdgeType.Reads);
			}
			continue;
		}
		forcing ??= promiseForcing(graph, { ctx, knownOnly: true });
		addEnclosingCds(graph, id);
		const statement = ProgramOrder.runsOnceAt(id, graph);
		if(statement === undefined || promised.length !== vertex.cds?.length || !promised.every(cd => forcing?.(cd.id, id) === Ternary.Always)) {
			continue;
		}
		ProgramOrder.replaceEarlier(id, statement, graph, false);
	}
}

/** Drops the resume of a jump within a promise ({@link ControlFlow.promise}) once the linked holder surely forces it. */
export function settleJumpsInPromises(this: void, graph: DataflowGraph, topLevel: readonly ExitPoint[], { ctx }: FunctionStrictnessesOptions = {}): void {
	const forcing = promiseForcing(graph, { ctx });
	const isCaught = caughtWhereForced(graph);
	const definitions = graph.verticesOfType(VertexType.FunctionDefinition).map(([, definition]) => definition.exitPoints);
	for(const exit of [topLevel, ...definitions].flat()) {
		for(const cd of exit.cds ?? []) {
			/* a default sits in front of the body in the control flow, but R forces it where the parameter is first read, so the body before that read still runs */
			if(cd.byPromise === true && Dataflow.hasEdge(graph, exit.nodeId, cd.id, EdgeType.FlowEdge) && !RRole.isParameterName(cd.id, graph.idMap) && forcing(cd.id, exit.nodeId) === Ternary.Always && (exit.type !== ExitPointType.Error || !isCaught(cd.id, exit.nodeId))) {
				graph.removeEdgeType(exit.nodeId, cd.id, EdgeType.FlowEdge);
			}
		}
	}
}
