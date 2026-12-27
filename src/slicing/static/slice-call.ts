import type { NodeToSlice } from './slicer-types';
import type { VisitingQueue } from './visiting-queue';
import type { UnusedDefaults } from './unused-defaults';
import { guard } from '../../util/assert';
import { DefaultMap, getOrSet } from '../../util/collections/defaultmap';
import type { Fingerprint } from './fingerprint';
import { getAllLinkedFunctionDefinitions, LinkedFunctionResolver } from '../../dataflow/internal/linker';
import {
	type CallRuledOut,
	type DataflowGraphVertexFunctionCall,
	type DataflowGraphVertexFunctionDefinition,
	type DataflowGraphVertexInfo,
	DfgVertex,
	VertexType
} from '../../dataflow/graph/vertex';
import { REnvironment, type REnvironmentInformation } from '../../dataflow/environments/environment';
import { type DataflowGraph, FunctionArgument, type ReadonlyOutgoingEdges } from '../../dataflow/graph/graph';
import { Resolve } from '../../dataflow/environments/resolve-helper';
import { DfEdge, EdgeType } from '../../dataflow/graph/edge';
import { NodeId } from '../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { type BrandedIdentifier, Identifier, ReferenceType } from '../../dataflow/environments/identifier';
import { callBoundInScope, retrieveActiveEnvironment } from '../../dataflow/internal/process/functions/call/built-in/built-in-function-definition';
import { updatePotentialAddition } from './static-slicer';
import type { DataflowInformation } from '../../dataflow/info';
import type { ReadOnlyFlowrAnalyzerContext } from '../../project/context/flowr-analyzer-context';
import type { AstIdMap } from '../../r-bridge/lang-4.x/ast/model/processing/decorate';
import { RNode } from '../../r-bridge/lang-4.x/ast/model/model';
import { BuiltInProcName } from '../../dataflow/environments/built-in-proc-name';
import { Dataflow } from '../../dataflow/graph/df-helper';
import { ArgProp, CallProp, CallProps, FnSig, SemanticCallTag } from '../../dataflow/environments/built-in-props';
import { callFnProps } from '../../dataflow/environments/query-fn-props';
import { MatchArgs } from '../../dataflow/graph/match-args';
import { RArgument } from '../../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { RFunctionCall } from '../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { RFunctionDefinition } from '../../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';
import { RIfThenElse } from '../../r-bridge/lang-4.x/ast/model/nodes/r-if-then-else';
import { RExpressionList } from '../../r-bridge/lang-4.x/ast/model/nodes/r-expression-list';
import { AmbientStateName, MessageSinks } from '../../dataflow/environments/ambient-state-name';

const NoCallTargets: ReadonlySet<DataflowGraphVertexInfo> = new Set();

const linkedByGraph = new WeakMap<DataflowGraph, Map<string, ReadonlySet<DataflowGraphVertexInfo>>>();

/** The function definitions `ids` lead to: nothing changes the graph while slicing, so all calls share the walks there. */
function definitionsReachedFrom(ids: readonly NodeId[], graph: DataflowGraph): ReadonlySet<Required<DataflowGraphVertexFunctionDefinition>> {
	const reads = new Set(ids);
	return (graph.sharedTargetWalks(g => new LinkedFunctionResolver(g))?.resolve(reads) ?? getAllLinkedFunctionDefinitions(reads, graph))[0];
}

function linkedFunctionsOf(defs: readonly NodeId[], graph: DataflowGraph): ReadonlySet<DataflowGraphVertexInfo> {
	const known = getOrSet(linkedByGraph, graph, () => new Map<string, ReadonlySet<DataflowGraphVertexInfo>>());
	return getOrSet(known, defs.join(';'), () => definitionsReachedFrom(defs, graph));
}

/** An environment a slice looks names up in, with its fingerprint, which is only worked out for whoever needs it. */
interface ActiveEnvironment {
	readonly environment: REnvironmentInformation
	readonly print:       () => Fingerprint
	/** What the body of `fn` sees of it if called here: R scopes lexically, so never the locals of the callers. */
	readonly within:      (fn: DataflowGraphVertexFunctionDefinition) => ActiveEnvironment
}

/**
 * The environments called functions run in, shared by calls adding the same to the same environment.
 * @param printOf - see {@link namesLookedUp}, `undefined` if the slice visits everything in one
 */
export function activeEnvironments(ctx: ReadOnlyFlowrAnalyzerContext, printOf: ((env: REnvironmentInformation) => Fingerprint) | undefined): (call: DataflowGraphVertexFunctionCall, current: NodeToSlice) => ActiveEnvironment {
	const known = new DefaultMap<REnvironmentInformation, Map<string, ActiveEnvironment>>(() => new Map<string, ActiveEnvironment>());
	function active(environment: REnvironmentInformation, print: () => Fingerprint): ActiveEnvironment {
		const self: ActiveEnvironment = { environment, print, within: ({ environment: definedIn }) => {
			if(printOf === undefined || definedIn === undefined || definedIn.level >= environment.level) {
				return self;
			}
			const visible = REnvironment.visibleTo(definedIn.level + 1, environment);
			return active(visible, () => printOf(visible));
		} };
		return self;
	}
	return ({ environment: added }, { baseEnvironment, envFingerprint }) => {
		if(added === undefined) {
			return active(baseEnvironment, () => envFingerprint);
		} else if(printOf === undefined) {
			return active(retrieveActiveEnvironment(added, baseEnvironment, ctx), () => envFingerprint);
		}
		return getOrSet(known.get(baseEnvironment), `${added.level}|${printOf(added)}`, () => {
			const environment = retrieveActiveEnvironment(added, baseEnvironment, ctx);
			return active(environment, () => printOf(environment));
		});
	};
}

function getAllFunctionCallTargetsForSlice(dataflowGraph: DataflowGraph, callerInfo: DataflowGraphVertexFunctionCall, activeEnvironment: REnvironmentInformation, ruledOut?: ReadonlySet<NodeId>): ReadonlySet<DataflowGraphVertexInfo> {
	guard(dataflowGraph.hasVertex(callerInfo.id), () => `outgoing edges of id: ${callerInfo.id} must be in graph but can not be found, keep in slice to be sure`);
	/* the environment knows nothing of the scopes a closure is nested in, the graph does for a name they bind first */
	const resolved = (Resolve.byName(callerInfo.name, activeEnvironment) ?? []).filter(d => !NodeId.isBuiltIn(d.definedAt));
	const functionCallDefs = [...resolved.length === 0 || callBoundInScope(callerInfo.id, dataflowGraph) ? [] : resolved.map(d => d.nodeId), ...Dataflow.targetsOf(dataflowGraph, callerInfo.id, EdgeType.Calls)];
	const linked = functionCallDefs.length === 0 ? NoCallTargets : linkedFunctionsOf(functionCallDefs, dataflowGraph);
	/* a lookup by name still finds the methods the dispatch of the call rules out */
	const excludes = callerInfo.ruledOut;
	return excludes === undefined && ruledOut === undefined ? linked : new Set(linked.values().filter(t => !excludes?.includes(t.id) && !ruledOut?.has(t.id)));
}

function linkCallTargets(
	call: NodeId | undefined,
	onlyForSideEffects: boolean,
	functionCallTargets: ReadonlySet<DataflowGraphVertexInfo>,
	active: ActiveEnvironment,
	queue: VisitingQueue,
	defaults: UnusedDefaults | undefined
): void {
	for(const functionCallTarget of functionCallTargets as ReadonlySet<DataflowGraphVertexFunctionDefinition>) {
		const unused = defaults?.enter(functionCallTarget.id, call);
		const body = active.within(functionCallTarget);
		/* a call kept only for what it does needs what its function reads, not what it returns */
		for(const exitPoint of onlyForSideEffects ? [] : functionCallTarget.exitPoints) {
			queue.add(exitPoint.nodeId, body.environment, body.print(), false);
		}
		for(const value of defaults?.lookedUpBy(functionCallTarget.id) ?? []) {
			queue.add(value, body.environment, body.print(), false);
		}
		/* the methods of a dispatch and global state are looked up where the function is called */
		for(const openIn of functionCallTarget.subflow.in) {
			if(unused?.has(openIn.nodeId)) {
				continue;
			}
			for(const res of openIn.name ? Resolve.byName(openIn.name, active.environment) ?? [] : []) {
				updatePotentialAddition(queue, functionCallTarget.id, res.nodeId, active.environment, active.print());
			}
		}
	}
}

/** The names {@link sliceForCall} looks up in the environment of a call: of whatever else it holds, the slice does not depend. */
export function namesLookedUp(graph: DataflowGraph): ReadonlySet<BrandedIdentifier> {
	const names = new Set(graph.verticesOfType(VertexType.FunctionCall).map(([, { name }]) => Identifier.getName(name)));
	for(const [, { subflow }] of graph.verticesOfType(VertexType.FunctionDefinition)) {
		for(const { name } of subflow.in) {
			if(name !== undefined) {
				names.add(Identifier.getName(name));
			}
		}
	}
	return names;
}

/**
 * Links the call `callerInfo` to the definitions it resolves to, or to the closures of its arguments if it resolves to none.
 * @param activeIn - see {@link activeEnvironments}
 * @param ruledOut - the methods the dispatch of the call does not run in this slice, beyond those it never runs
 * @param defaults - the defaults the slice does not need, told about the functions the call runs
 */
export function sliceForCall(current: NodeToSlice, callerInfo: DataflowGraphVertexFunctionCall, { graph }: DataflowInformation, queue: VisitingQueue, activeIn: ReturnType<typeof activeEnvironments>, ruledOut?: ReadonlySet<NodeId>, defaults?: UnusedDefaults): void {
	const active = activeIn(callerInfo, current);
	const functionCallTargets = getAllFunctionCallTargetsForSlice(graph, callerInfo, active.environment, ruledOut);
	if(functionCallTargets.size > 0) {
		linkCallTargets(callerInfo.id, current.onlyForSideEffects, functionCallTargets, active, queue, defaults);
		return;
	}
	/*
	 * if we do not have any call to resolve this function, we have to assume that every function passed is actually called!
	 * hence, we add all argument values to the queue causing directly
	 * (an assignment or a replacement like `e$h <- f` only stores the function, and a call handing an argument back
	 * unchanged, like `return(f)`, did not call it either: what it is bound to is called later, or never)
	 */
	if(DfgVertex.hasOrigin(callerInfo, BuiltInProcName.Assignment) || DfgVertex.hasOrigin(callerInfo, BuiltInProcName.Replacement)) {
		return;
	}
	for(const arg of callerInfo.args) {
		const reference = FunctionArgument.getReference(arg);
		if(reference && !Dataflow.hasEdge(graph, callerInfo.id, reference, EdgeType.Returns)) {
			linkCallTargets(undefined, false, linkedFunctionsOf([reference], graph), active, queue, defaults);
		}
	}
}

/**
 * The methods a dispatch decided per call of the function `enclosing` holding it does not run in a slice: those it rules
 * out at every call of `enclosing` the slice holds, at such a call with what it rules out at every call the slice holds
 * of the function holding that call in turn. A slice starting in a function, or holding none of its calls, keeps all.
 * @example
 * ```ts
 * // f <- function(x) UseMethod("f"), sliced for f(structure(1, class = "a")) alone
 * ruledOutInSlice(dispatch.ruledOutAt, idOfF, graph, queue, opened); // the method f.b
 * ```
 */
export function ruledOutInSlice(perCall: readonly CallRuledOut[], enclosing: NodeId | undefined, graph: DataflowGraph, queue: VisitingQueue, opened: ReadonlySet<NodeId>): ReadonlySet<NodeId> | undefined {
	if(enclosing === undefined || opened.has(enclosing)) {
		return undefined;
	}
	let common: ReadonlySet<NodeId> | undefined;
	for(const caller of Dataflow.sourcesOf(graph, enclosing, EdgeType.Calls)) {
		if(queue.hasId(caller)) {
			const at = perCall.find(p => p.call === caller);
			const outer = at?.within === undefined || graph.idMap === undefined ? undefined : ruledOutInSlice(at.within, RNode.strictlyEnclosingFunction(caller, graph.idMap), graph, queue, opened);
			const methods = [...at?.methods ?? [], ...outer ?? []];
			const before = common;
			common = new Set(before === undefined ? methods : methods.filter(m => before.has(m)));
			if(common.size === 0) {
				return undefined;
			}
		}
	}
	return common;
}

/** The calls {@link ruledOutInSlice} looks for in the slice, whether the dispatch is decided for them or, as for a `do.call`, not. */
export function callsDecidingInSlice(perCall: readonly CallRuledOut[], enclosing: NodeId | undefined, graph: DataflowGraph): NodeId[] {
	const { idMap } = graph;
	return enclosing === undefined || idMap === undefined ? [] : Dataflow.sourcesOf(graph, enclosing, EdgeType.Calls).flatMap(caller => {
		const within = perCall.find(p => p.call === caller)?.within;
		return [caller, ...within === undefined ? [] : callsDecidingInSlice(within, RNode.strictlyEnclosingFunction(caller, idMap), graph)];
	});
}

/**
 * The methods a dispatch decided per call does not run when the calls `via` ran it, the call of the function holding
 * it first, then the call of the function holding that one, and so on.
 * @example
 * ```ts
 * // f <- function(x) UseMethod("f"); g <- function(v) f(v); g(structure(1, class = "a"))
 * ruledOutVia(dispatch.ruledOutAt, [idOfFInG, idOfGCall]); // the method f.b
 * ```
 */
export function ruledOutVia(perCall: readonly CallRuledOut[] | undefined, via: readonly NodeId[]): NodeId[] {
	const ruledOut: NodeId[] = [];
	let level = perCall;
	for(const call of via) {
		const at = level?.find(p => p.call === call);
		if(at === undefined) {
			break;
		}
		ruledOut.push(...at.methods);
		level = at.within;
	}
	return ruledOut;
}

/** Every call `perCall` decides for, at any depth. */
export function callsRuledOutAt(perCall: readonly CallRuledOut[]): NodeId[] {
	return perCall.flatMap(p => [p.call, ...callsRuledOutAt(p.within ?? [])]);
}

/**
 * For `includeCallees`: decides whether the current slice of a function definition's body actually depends on
 * the function's interface, i.e., whether the callers can influence the sliced result at all. This is the case iff
 * the sliced body reaches a parameter or captured variable or has a side effect; else the callers are irrelevant.
 */
export function sliceReachesFunctionInterface(fnDefId: NodeId, graph: DataflowGraph, queue: VisitingQueue, idMap: AstIdMap, ctx: ReadOnlyFlowrAnalyzerContext): boolean {
	const vertex = graph.getVertex(fnDefId);
	if(!DfgVertex.isFunctionDefinition(vertex)) {
		return false;
	}
	// (a) the slice reaches a parameter of this definition
	if(Object.keys(vertex.params).some(paramId => queue.hasId(NodeId.normalize(paramId)))) {
		return true;
	}
	// (b) a sliced body node captures a variable from the enclosing scope: it links (via `defined-by-on-call`, the
	// closure/argument binding resolved at the call site) to a non-builtin definition that lives outside this body.
	const bodyIds = RNode.collectAllIds(idMap.get(fnDefId));
	for(const bodyId of bodyIds) {
		if(!queue.hasId(bodyId)) {
			continue;
		}
		const captures = Dataflow.targetsOf(graph, bodyId, EdgeType.DefinedByOnCall);
		if(Dataflow.targetsOf(graph, bodyId, EdgeType.SideEffectOnCall).length > 0 || captures.some(target => !NodeId.isBuiltIn(target) && !bodyIds.has(target))) {
			return true;
		}
	}
	// (c) fallback for captures that could not be resolved at definition time: an open in-reference that is in the
	// slice and resolves to a non-builtin definition in the enclosing scope.
	const definitionEnvironment = vertex.environment ?? ctx.env.makeCleanEnv();
	for(const open of vertex.subflow.in) {
		if(open.name === undefined || !queue.hasId(open.nodeId)) {
			continue;
		}
		const resolved = Resolve.byNameAndType(open.name, definitionEnvironment, open.type ?? ReferenceType.Unknown);
		if(resolved?.some(d => !NodeId.isBuiltIn(d.nodeId))) {
			return true;
		}
	}
	return false;
}

const CalleeBoundaryEdges = EdgeType.DefinedBy | EdgeType.Calls;

/**
 * For `includeCallees`: given the id of a function-definition vertex, enqueues the vertex that binds/defines
 * the function (e.g. `f <- function...`, via the `defined-by` edge) as well as all of its call sites (via
 * `calls` edges). Call site arguments are picked up automatically once the call vertex is processed normally,
 * as `argument` edges are always traversed.
 * This is the reverse of what {@link sliceForCall} does for call -\> definition linking.
 * @returns the enqueued ids
 */
export function includeCalleesOfDefinition(fnDefId: NodeId, graph: DataflowGraph, queue: VisitingQueue, baseEnvironment: REnvironmentInformation, baseEnvFingerprint: Fingerprint): NodeId[] {
	const added = Dataflow.sourcesOf(graph, fnDefId, CalleeBoundaryEdges);
	for(const source of added) {
		queue.add(source, baseEnvironment, baseEnvFingerprint, false);
	}
	return added;
}

/** Whether `target` is a branch the reconstruction can leave out of the construct `from`, and which does not jump away from it. A call is printed with its arguments as written, but for the blocks among them. */
function isBranchCompleting(target: NodeId, from: NodeId, graph: DataflowGraph): boolean {
	return (RIfThenElse.is(graph.idMap?.get(from)) || RExpressionList.isBlock(graph.idMap?.get(target))) && Dataflow.hasEdge(graph, target, from, EdgeType.FlowEdge);
}

const PotentialFollowOnReturn = EdgeType.DefinesOnCall | EdgeType.DefinedByOnCall | EdgeType.Argument;
/**
 * Returns true if we found at least one return edge
 * @param decides - the graph if `from` is only needed for what it decides, which leaves out the branches it returns but for those jumping away, as they never complete
 */
export function handleReturns(from: NodeId, queue: VisitingQueue, currentEdges: ReadonlyOutgoingEdges, baseEnvFingerprint: Fingerprint, baseEnvironment: REnvironmentInformation, decides?: DataflowGraph): boolean {
	if(!currentEdges.values().some(edge => DfEdge.includesType(edge, EdgeType.Returns))) {
		return false;
	}
	for(const [target, edge] of currentEdges) {
		if(DfEdge.includesType(edge, EdgeType.Returns) && (decides === undefined || !isBranchCompleting(target, from, decides))) {
			queue.add(target, baseEnvironment, baseEnvFingerprint, false);
		}
	}
	for(const [target, edge] of currentEdges) {
		if(DfEdge.includesType(edge, EdgeType.Reads)) {
			queue.add(target, baseEnvironment, baseEnvFingerprint, false);
		} else if(DfEdge.includesType(edge, PotentialFollowOnReturn)) {
			updatePotentialAddition(queue, from, target, baseEnvironment, baseEnvFingerprint);
		}
	}
	return true;
}

/** What a call states of an argument it does not evaluate where and when it stands: quoted, or called as a function. */
const RunsElsewhere = ArgProp.Nse | ArgProp.Callee;

/** A promise the call does not force may run any number of times, or never, as with `replicate(n, expr)`. */
function runsElsewhere(prop: number): boolean {
	return (prop & RunsElsewhere) !== 0 || (prop & (ArgProp.Value | ArgProp.Forced)) === ArgProp.Value;
}

/** What decides whether a call runs code elsewhere: the role of each argument, and whether it evaluates code (`eval`) at all. */
interface DeferringInfo {
	readonly sig?:      FnSig
	readonly evaluates: boolean
	/** the call does nothing but hand back its argument invisibly, as `invisible(x)` does, which keeps a slice from printing what the program does not */
	readonly hides:     boolean
	/** the call muffles conditions its argument signals, as `suppressMessages(x)` does, which decides whether what the argument reports reaches the message sink */
	readonly muffles:   boolean
}

/**
 * The built-in call that decides when, where or whether the code at `id` runs: the closest call it is an argument
 * of that quotes it or calls it (`on.exit(expr)`, `do.call("f", args)`, `delayedAssign(x, expr)`), up to the
 * function it is defined in. Without that call, the code would run in the order of the caller. A call capturing
 * its argument for another call to evaluate is left to the evaluation of captured code, as that one drops it
 * where the captured code is run in place.
 * @param sigs - the signatures of the calls met on the way, filled as they are asked for
 */
export function deferringCall(id: NodeId, info: DataflowInformation, idMap: AstIdMap, sigs: Map<NodeId, DeferringInfo>): NodeId | undefined {
	let below = idMap.get(id);
	for(const parent of RNode.iterateParents(below, idMap)) {
		const child = below;
		below = parent;
		if(RFunctionDefinition.is(parent)) {
			break;
		} else if(!RArgument.is(child) || !RFunctionCall.is(parent)) {
			continue;
		}
		const call = parent.info.id;
		let known = sigs.get(call);
		if(known === undefined) {
			const props = callFnProps(call, info);
			known = { sig: props?.sig, evaluates: props?.tags?.includes(SemanticCallTag.Eval) === true, hides: CallProps.hasAll(props, CallProp.Invisible | CallProp.Pure), muffles: (props?.muffles?.length ?? 0) > 0 };
			sigs.set(call, known);
		}
		/* quoted code the dataflow evaluates in place needs neither the quote nor the evaluating call */
		if(DfgVertex.hasOrigin(info.graph.getVertex(call), BuiltInProcName.Quote)) {
			return undefined;
		}
		const prop = known.sig === undefined ? undefined : FnSig.propsOf(FnSig.layout(known.sig), parent.arguments.map(RArgument.getName))[parent.arguments.indexOf(child)];
		const handsOn = ((known.muffles && reports(id, info)) || (known.hides && RArgument.valueOf(child)?.info.id === id)) && prop !== undefined && (prop & ArgProp.Alias) !== 0;
		if(known.evaluates || handsOn || (prop !== undefined && runsElsewhere(prop))) {
			return call;
		}
	}
	return undefined;
}

/** Whether running `id` may write into the message sink, as a message or a warning does, in its arguments (an inner `suppressWarnings(message(m))`) and the functions it calls as well. */
function reports(id: NodeId, info: DataflowInformation): boolean {
	return Dataflow.sideEffects.ambientAccess(info, id).writes.has(MessageSinks.used);
}

/** Whether the call `id` runs while the output is diverted (`sink(f)`), so that what it prints is part of what the program writes, `true` if it keeps no environment to tell. */
function runsDiverted(id: NodeId, info: DataflowInformation): boolean {
	const vertex = info.graph.getVertex(id);
	const environment = DfgVertex.isFunctionCall(vertex) ? vertex.environment : undefined;
	return environment === undefined || (Resolve.byName(AmbientStateName.sinkOpener, environment) ?? []).some(d => !NodeId.isBuiltIn(d.nodeId));
}

/**
 * The top-level assignment `x <- call` the call `id` is the value of, if the call may hand back a visible value while the output is diverted, which R would print
 * into the diversion once a slice dropped the assignment: it runs a closure (a method of the program `print` dispatches to among them), or a built-in not known to return invisibly.
 */
export function assignmentHidingValue(id: NodeId, info: DataflowInformation, idMap: AstIdMap): NodeId | undefined {
	const node = idMap.get(id);
	const parent = node === undefined ? undefined : RNode.directParent(node, idMap);
	if(parent === undefined || RNode.topLevelStatement(parent, idMap) !== parent || !DfgVertex.hasOrigin(info.graph.getVertex(parent.info.id), BuiltInProcName.Assignment)
		|| Dataflow.hasEdge(info.graph, parent.info.id, id, EdgeType.Returns)) {
		return undefined;
	}
	const visible = Dataflow.calleeIdsOf(info.graph, id).some(t => !NodeId.isBuiltIn(t)) || !CallProps.hasAny(callFnProps(id, info), CallProp.Invisible);
	return visible && runsDiverted(id, info) ? parent.info.id : undefined;
}

/** Every node of the closures what the output `id` reads (`sink()` ending a diversion) prints, as printing a closure deparses its whole definition (`f` at the top level, `print(f)`), but for the methods printing calls. */
export function printedClosures(id: NodeId, graph: DataflowGraph, idMap: AstIdMap): NodeId[] {
	const prints = (at: NodeId, kind: 'reads' | 'writes') => graph.ambientAccessOf(at)?.[kind].has(AmbientStateName.sinkOutput) === true;
	if(!prints(id, 'reads')) {
		return [];
	}
	return Dataflow.targetsOf(graph, id, EdgeType.Reads).filter(printer => printer !== id && prints(printer, 'writes')).flatMap(printer => {
		const called = Dataflow.calleeIdsOf(graph, printer);
		return [...definitionsReachedFrom([printer], graph)].filter(closure => !called.includes(closure.id))
			.flatMap(closure => [...RNode.collectAllIds(idMap.get(closure.id))].filter(n => graph.hasVertex(n)));
	});
}

/** The origins of calls doing with a function they are handed what flowR does not follow: running it, printing it, or handing it on within something else (`unclass(l)`). */
const HandsOnUnseen = [BuiltInProcName.Default, BuiltInProcName.DefaultReadAllArgs, BuiltInProcName.Function, BuiltInProcName.Apply, BuiltInProcName.Unnamed];

/** Whether a call in the slice takes the function `definition` as a value, itself or within a list, and may do with it what flowR does not follow. */
function isTakenUnseen(definition: DataflowGraphVertexInfo, info: DataflowInformation, queue: VisitingQueue): boolean {
	const { graph } = info;
	const holders = new Set([definition.id]);
	for(const holder of holders) {
		for(const [by, edge] of graph.edgesTo(holder)) {
			const vertex = queue.hasId(by) ? graph.getVertex(by) : undefined;
			if(DfgVertex.isFunctionCall(vertex)) {
				if(DfEdge.includesType(edge, EdgeType.Argument) && graph.ambientAccessOf(by)?.writes.has(AmbientStateName.sinkOutput)) {
					return true;
				} else if(DfgVertex.hasOrigin(vertex, BuiltInProcName.Eval) && DfEdge.includesType(edge, EdgeType.Reads)) {
					/* code flowR does not know may run or print it */
					return true;
				} else if(DfEdge.includesType(edge, EdgeType.Returns) || (DfEdge.includesType(edge, EdgeType.Argument) && (DfgVertex.hasAnyOrigin(vertex, [BuiltInProcName.List, BuiltInProcName.Vector])
					|| (DfgVertex.hasOrigin(vertex, BuiltInProcName.Access) && definitionsReachedFrom([by], graph).has(definition as Required<DataflowGraphVertexFunctionDefinition>))))) {
					holders.add(by);
				} else if(DfEdge.includesType(edge, EdgeType.Argument) && DfgVertex.hasAnyOrigin(vertex, HandsOnUnseen) && Dataflow.calleeIdsOf(graph, by).length === 0
					&& !MatchArgs.findWithProps(vertex.args, callFnProps(by, info)?.sig ?? [], ArgProp.Callee | ArgProp.Shape).includes(holder)) {
					return true;
				}
			} else if(vertex !== undefined && !DfgVertex.isFunctionDefinition(vertex) && DfEdge.includesType(edge, EdgeType.DefinedBy | EdgeType.Reads | EdgeType.DefinedByOnCall)) {
				holders.add(by);
			}
		}
	}
	return false;
}

/** What the bodies of the functions need which the slice holds without running them, once something takes them as a value (`print(f)`, `unclass(l)$f(1)`): the bodies, and the definitions `named` like what they read. */
export function bodiesTakenAsValues(info: DataflowInformation, queue: VisitingQueue, idMap: AstIdMap, named: (name: BrandedIdentifier) => readonly NodeId[]): NodeId[] {
	const { graph } = info;
	return queue.visitedIds().flatMap(id => {
		const node = idMap.get(id);
		const definition = RFunctionDefinition.is(node) ? graph.getVertex(id) : undefined;
		if(!RFunctionDefinition.is(node) || !DfgVertex.isFunctionDefinition(definition) || Dataflow.sourcesOf(graph, id, EdgeType.Calls).some(c => queue.hasId(c))) {
			return [];
		}
		const body = [...RNode.collectAllIds(node.body)].filter(n => graph.hasVertex(n));
		return !isTakenUnseen(definition, info, queue) ? []
			: [...body.some(n => queue.hasId(n)) ? [] : body, ...definition.subflow.in.flatMap(({ name }) => name === undefined ? [] : named(Identifier.getName(name)))];
	});
}
