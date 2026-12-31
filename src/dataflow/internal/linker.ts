import { ProgramOrder } from './program-order';
import { type AnswersByVertex, DerivedAnswers, type GraphView, NewCallers, type StandIn } from '../graph/graph-view';
import { HolderPicks } from '../graph/value-holders';
import { GrowingReach } from '../../util/growing-reach';
import type { ParameterOfArgument } from '../graph/match-args';
import { RArgument } from '../../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { uniqueArrayMerge } from '../../util/collections/arrays';
import { DefaultMap, getOrSet, memoize } from '../../util/collections/defaultmap';
import { RFunctionCall } from '../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { RoleInParent } from '../../r-bridge/lang-4.x/ast/model/processing/role';
import { FunctionSemantics } from '../fn/function-semantics';
import { RLoopConstructs, RNode } from '../../r-bridge/lang-4.x/ast/model/model';
import { isNotUndefined } from '../../util/assert';
import { expensiveTrace } from '../../util/log';
import { type BuiltIn, NodeId } from '../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { type BrandedIdentifier, type InGraphIdentifierDefinition, hasEnvState, Identifier, type IdentifierDefinition, type IdentifierReference, isReferenceType, ReferenceType } from '../environments/identifier';
import { type DataflowFunctionFlowInformation, type DataflowGraph, FunctionArgument, PendingEdges } from '../graph/graph';
import { FnSig } from '../environments/built-in-props';
import { callFnProps } from '../environments/query-fn-props';
import { Ternary } from '../../util/logic';
import type { AstIdMap, ParentInformation } from '../../r-bridge/lang-4.x/ast/model/processing/decorate';
import { dataflowLogger } from '../logger';
import { ControlFlowEdgeTypes, DfEdge, EdgeType } from '../graph/edge';
import {
	type DataflowGraphVertexFunctionCall,
	type DataflowGraphVertexFunctionDefinition,
	type DataflowGraphVertexInfo,
	type DeferredEnvOp,
	EnvOpKind,
	VertexType,
	FunctionDispatch,
	DfgVertex
} from '../graph/vertex';
import { type Environment, REnvironment, type REnvironmentInformation } from '../environments/environment';
import { happensInEveryBranch, type ExitPoint, ControlDependency, negateControlDependency, doesExitPointPropagateCalls, withCds } from '../info';
import { RAccess } from '../../r-bridge/lang-4.x/ast/model/nodes/r-access';
import { RNumber } from '../../r-bridge/lang-4.x/ast/model/nodes/r-number';
import { RString } from '../../r-bridge/lang-4.x/ast/model/nodes/r-string';
import { UnnamedFunctionCallPrefix } from './process/functions/call/unnamed-call-handling';
import { lookedUpName } from './process/functions/call/built-in/built-in-get';
import { EnvironmentProducers, readEnvironmentContents } from './process/functions/call/built-in/built-in-envir-utils';
import { BuiltInProcName } from '../environments/built-in-proc-name';
import { Resolve } from '../environments/resolve-helper';
import { scopeOf } from '../environments/resolve-by-name';
import { RFunctionDefinition } from '../../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';
import { RExpressionList } from '../../r-bridge/lang-4.x/ast/model/nodes/r-expression-list';
import { RIfThenElse } from '../../r-bridge/lang-4.x/ast/model/nodes/r-if-then-else';
import { RWhileLoop } from '../../r-bridge/lang-4.x/ast/model/nodes/r-while-loop';
import { RForLoop } from '../../r-bridge/lang-4.x/ast/model/nodes/r-for-loop';
import { RBinaryOp } from '../../r-bridge/lang-4.x/ast/model/nodes/r-binary-op';
import { RSymbol } from '../../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import type { BuiltInLookup } from '../fn/frame-reflection';
import { Dataflow } from '../graph/df-helper';
import { ClosureFrames } from '../graph/closure-frames';
import { AmbientStateName } from '../environments/ambient-state-name';
import { instanceBindingsOfMethod } from '../fn/class-declaration';
import { KeepsEntryNames } from '../fn/rewritten-definitions';
import { closure, ReachSummaries, unionOfSets } from '../../util/fixpoint';
import { Monoid } from '../../util/monoid';
import { dataLoadNodesForNamespace } from './process/functions/call/built-in/built-in-library';
import { DotsParameterName } from '../../util/arg-matching';
import { limits } from '../limits';

export type NameIdMap = DefaultMap<Identifier, IdentifierReference[]>;

const ValueFlowBits = EdgeType.Reads | EdgeType.DefinedBy | EdgeType.DefinedByOnCall;
const FCallLinkReadBits = EdgeType.Reads | EdgeType.Calls | EdgeType.DefinedByOnCall;

/** Find all reads within the graph that do not reference a local definition in the graph. */
export function findNonLocalReads(graph: DataflowGraph, ignores: ReadonlySet<NodeId> = new Set()): IdentifierReference[] {
	const defs = new Set<NodeId>();
	for(const tag of [VertexType.VariableDefinition, VertexType.FunctionDefinition]) {
		for(const [id] of graph.verticesOfType(tag)) {
			defs.add(id);
		}
	}
	const nonLocalReads: IdentifierReference[] = [];
	/* the tag already says what the reference is, so no vertex has to be fetched to decide; the target of a replacement (`x$a <- v`) reads the binding it replaces as well */
	for(const [tag, type] of [[VertexType.Use, ReferenceType.Variable], [VertexType.FunctionCall, ReferenceType.Function], [VertexType.VariableDefinition, ReferenceType.Unknown]] as const) {
		for(const [nodeId, vertex] of graph.verticesOfType(tag)) {
			if(ignores.has(nodeId) || (DfgVertex.isVariableDefinition(vertex) && !vertex.par)) {
				continue;
			}
			/* a replacement target is defined by its call, it reads only the binding it replaces */
			const reads = graph.edgesFrom(nodeId).entries().filter(([, e]) => DfEdge.includesType(e, EdgeType.Reads) && !(tag === VertexType.VariableDefinition && DfEdge.includesType(e, EdgeType.DefinedBy))).toArray();
			if(reads.length === 0 || reads.some(([target]) => !defs.has(target))) {
				nonLocalReads.push({ nodeId, name: NodeId.recoverBareName(nodeId, graph.idMap), type });
			}
		}
	}
	return nonLocalReads;
}

/** Produces a map from names to all identifier references sharing that name. */
export function produceNameSharedIdMap(references: IdentifierReference[]): NameIdMap {
	const nameIdShares = new DefaultMap<Identifier, IdentifierReference[]>(() => []);
	for(const reference of references) {
		if(reference.name) {
			nameIdShares.get(reference.name).push(reference);
		}
	}
	return nameIdShares;
}

/** what an instance is followed along, see {@link instanceDefinitions} */
const InstanceEdges = EdgeType.Reads | EdgeType.DefinedBy | EdgeType.DefinedByOnCall | EdgeType.Returns;

/** Every variable the value of the receiver of a method call `receiver$m(...)` flows through: aliases, the parameters it is bound to, what called functions return, and the containers it is a field of. The vertices looked at are added to `seen`. */
function instanceDefinitions(receiver: NodeId, graph: DataflowGraph, idMap: AstIdMap, seen: Set<NodeId>): readonly NodeId[] {
	const definitions: NodeId[] = [];
	const todo = [receiver];
	for(let id = todo.pop(); id !== undefined; id = todo.pop()) {
		if(seen.has(id)) {
			continue;
		}
		seen.add(id);
		const node = idMap.get(id);
		if(RArgument.is(node)) {
			todo.push(...node.value ? [node.value.info.id] : []);
			continue;
		}
		const vertex = graph.getVertex(id);
		if(DfgVertex.isUse(vertex)) {
			/* a `self` a method hands back is bound on the call to the instance */
			todo.push(...Dataflow.targetsOf(graph, id, EdgeType.Reads | EdgeType.DefinedByOnCall).filter(t => !NodeId.isBuiltIn(t)));
		} else if(DfgVertex.isFunctionCall(vertex)) {
			/* an access hands back a field of what it accesses, a function what it returns */
			todo.push(...Dataflow.targetsOf(graph, id, EdgeType.Returns));
		} else if(DfgVertex.isVariableDefinition(vertex)) {
			definitions.push(id);
			const value = Dataflow.assignedValueOf(id, graph);
			todo.push(...value === undefined ? Dataflow.targetsOf(graph, id, EdgeType.DefinedByOnCall) : [value]);
		}
	}
	return definitions;
}

/** The {@link instanceDefinitions} of each receiver, for as long as nothing on the way there changes. */
class InstanceDefinitions extends DerivedAnswers {
	private readonly graph: DataflowGraph;
	private readonly known: AnswersByVertex<readonly NodeId[]> = new Map();

	constructor(graph: DataflowGraph) {
		super();
		this.graph = graph;
	}

	public of(receiver: NodeId, idMap: AstIdMap): readonly NodeId[] {
		return this.answer(this.known, receiver, seen => instanceDefinitions(receiver, this.graph, idMap, seen), InstanceEdges);
	}
}

/** The definitions holding the instance the call `id` runs a method on (see {@link instanceDefinitions}), as its environment knows them, with the tracked state they carry. */
function instanceHolders(id: NodeId, graph: DataflowGraph, environment: REnvironmentInformation, idMap: AstIdMap): IdentifierDefinition[] {
	const instances = graph.view(InstanceDefinitions);
	const call = idMap.get(id);
	/* a method taken out of its instance first, `f <- o$m; f()`, still runs on that instance */
	const accesses = RFunctionCall.isUnnamed(call) ? [call.calledFunction] : Dataflow.targetsOf(graph, id, EdgeType.Reads).map(d => idMap.get(Dataflow.assignedValueOf(d, graph) ?? d));
	const receivers = new Set(accesses.filter(RAccess.is).map(a => a.accessed.info.id));
	const definitions = new Set(receivers.values().flatMap(r => instances.of(r, idMap)));
	return Array.from(definitions, d => {
		const name = NodeId.recoverBareName(d, idMap);
		const known = name === undefined ? undefined : Resolve.byNameAndType(name, environment, ReferenceType.Variable)?.find(k => k.nodeId === d);
		return known ?? { nodeId: d, name, type: ReferenceType.Variable, definedAt: d, cds: undefined };
	});
}

/** Links the reads of the names a method sees its instance by (`self`, `private`, `.self`) to the definitions holding the instance the call runs the method on. */
export function linkInstanceReads(graph: DataflowGraph, info: DataflowGraphVertexFunctionCall, fn: Pick<DataflowGraphVertexFunctionDefinition, 'id' | 'subflow'>, environment: REnvironmentInformation, idMap: AstIdMap, linkedFields = new LinkedFieldWrites()): void {
	const bindings = fn.subflow.in.length === 0 ? undefined : instanceBindingsOfMethod(fn.id, graph, idMap);
	const reads = bindings === undefined ? [] : fn.subflow.in.filter(r => r.name !== undefined && bindings.includes(Identifier.getName(r.name)));
	if(reads.length === 0) {
		return;
	}
	const holders = instanceHolders(info.id, graph, environment, idMap);
	const instances = (holders as readonly InGraphIdentifierDefinition[]).filter(h => !fn.subflow.graph.has(h.nodeId) && !NodeId.isBuiltIn(h.nodeId));
	for(const read of instances.length === 0 ? [] : reads) {
		let linked: readonly FieldAccess[];
		let found = fieldAccessesThrough(read.nodeId, graph);
		do{
			linked = found;
			const writes = linked.some(({ write }) => write !== undefined);
			/* thousands of instances may share what they hold and where they are bound, which is all the links of the fields depend on */
			const linkedIn = new DefaultMap<REnvironmentInformation | undefined, Set<NodeId | undefined>>(() => new Set());
			for(const holder of instances) {
				graph.addEdge(read.nodeId, holder.nodeId, EdgeType.DefinedByOnCall);
				graph.addEdge(info.id, holder.nodeId, EdgeType.DefinesOnCall);
				if(addAnew(linkedIn.get(holder.envState), RNode.strictlyEnclosingFunction(holder.nodeId, idMap))) {
					linkFieldWritesOnCall(graph, info.id, fn.id, read.nodeId, holder.nodeId, holder.envState, idMap, linked, linkedFields);
				} else if(writes) {
					graph.addEdge(holder.nodeId, info.id, EdgeType.SideEffectOnCall);
				}
				if(linkedFields.readsAnew(info.id, holder)) {
					readEnvironmentContents(graph, info.id, holder);
				}
			}
			/* linking the fields may show that one of them holds the instance as well */
			found = fieldAccessesThrough(read.nodeId, graph);
		} while(found.length > linked.length);
	}
}

/** The function definition directly within `fn` that holds `id`, `undefined` if `id` is in the body of `fn` itself. */
export function outermostClosureOf(id: NodeId, fn: NodeId, idMap: AstIdMap): NodeId | undefined {
	let closure: NodeId | undefined;
	for(const parent of RNode.iterateParents(idMap.get(id), idMap)) {
		if(parent.info.id === fn) {
			return closure;
		} else if(RFunctionDefinition.is(parent)) {
			closure = parent.info.id;
		}
	}
	return undefined;
}

/** The functions `call` is handed as arguments if neither the code nor flowR defines what it calls, as that may run them. */
export function callbacksOfUnseen(call: DataflowGraphVertexFunctionCall, graph: DataflowGraph): LinkedFunctions[0] | readonly [] {
	if(call.onlyBuiltin || !Dataflow.targetsOf(graph, call.id, EdgeType.Calls).every(NodeId.isBuiltIn)) {
		return [];
	}
	const handed = new Set(call.args.map(FunctionArgument.getReference).filter(isNotUndefined));
	return handed.size === 0 ? [] : getAllLinkedFunctionDefinitions(handed, graph)[0];
}

/** Answers `find` for a call, again only once the call has gained or lost edges since. */
export function memoizeByEdges<V>(graph: DataflowGraph, find: (call: NodeId) => V): (call: NodeId) => V {
	const known = new Map<NodeId, { readonly edges: number, readonly value: V }>();
	return call => {
		const edges = graph.edgesFrom(call).size;
		let entry = known.get(call);
		if(entry?.edges !== edges) {
			known.set(call, entry = { edges, value: find(call) });
		}
		return entry.value;
	};
}

/** Tells for a function which functions the calls in its body may run. */
export function functionsRunIn(graph: DataflowGraph): (fn: NodeId) => readonly NodeId[] {
	const callsIn = memoize((fn: NodeId) => {
		const vertex = graph.getVertex(fn);
		return DfgVertex.isFunctionDefinition(vertex) ? [...vertex.subflow.graph].filter(n => DfgVertex.isFunctionCall(graph.getVertex(n))) : [];
	});
	const runBy = memoizeByEdges(graph, node => {
		const call = graph.getVertex(node) as DataflowGraphVertexFunctionCall;
		/* the calls within a closure are linked only once the program is, until then they read what they call */
		const read = call.onlyBuiltin ? new Set<never>() : sharedFunctionWalks(graph).resolve(new Set(Dataflow.nameReadsOf(node, graph)))[0];
		return Dataflow.targetsOf(graph, node, EdgeType.Calls).concat(Array.from(read.size > 0 ? read : callbacksOfUnseen(call, graph), ({ id }) => id));
	});
	return fn => callsIn(fn).flatMap(runBy);
}

/** Which free reads of the function `fn` are in a closure it makes without calling it: such a closure reads its free variables where it is called, which links them there (or, if nothing calls it, at the end of its scope), so a call of `fn` does not read them. */
export function readsOfUncalledClosures(fn: NodeId, subflow: DataflowFunctionFlowInformation, graph: DataflowGraph, idMap: AstIdMap, runIn = functionsRunIn(graph)): (read: NodeId) => boolean {
	/* grows by what the closures called call themselves, but only as far as a read asks for it */
	const called = new Set([fn]);
	const unseen = called.values();
	const isHandedToCall = memoize((closure: NodeId) => Dataflow.usesOfValue(graph, new Set([closure]), false).some(([by]) => {
		const vertex = graph.getVertex(by);
		return DfgVertex.isFunctionCall(vertex) && !DfgVertex.hasOrigin(vertex, BuiltInProcName.Assignment) && !DfgVertex.hasOrigin(vertex, BuiltInProcName.ExpressionList);
	}));
	return read => {
		const closure = subflow.graph.has(read) ? undefined : outermostClosureOf(read, fn, idMap);
		if(closure === undefined) {
			return false;
		}
		if(!isHandedToCall(closure)) {
			return true;
		}
		while(!called.has(closure)) {
			const { value, done } = unseen.next();
			if(done) {
				return true;
			}
			for(const id of runIn(value)) {
				called.add(id);
			}
		}
		return false;
	};
}

/** Links the free variables of the function `fnId` the call `info` runs to their definitions where the function was defined, as the environment of the call sees them. */
export function linkFreeReads(graph: DataflowGraph, fnSubflow: DataflowGraphVertexFunctionDefinition['subflow'], fnId: NodeId, info: DataflowGraphVertexFunctionCall, idMap: AstIdMap): void {
	const id = info.id;
	const environment = info.environment;
	if(environment !== undefined) {
		let callee: readonly REnvironmentInformation[] | undefined;
		let lexical: REnvironmentInformation | undefined;
		const instance = fnSubflow.in.length === 0 ? undefined : instanceBindingsOfMethod(fnId, graph, idMap);
		const readWhereCalled = graph.view(FunctionWalks).uncalledIn(fnId, () => readsOfUncalledClosures(fnId, fnSubflow, graph, idMap));
		/* for each open ingoing reference, try to resolve it here, and if so, add a read edge from the call to signal that it reads it */
		for(const ingoing of fnSubflow.in) {
			const name = ingoing.name;
			if(name === undefined || instance?.includes(Identifier.getName(name)) || readWhereCalled(ingoing.nodeId)) {
				continue;
			}
			/* a variable is looked up where the function was defined, global state (options, files, the working directory) is what it is where it is called */
			const inCallee = AmbientStateName.is(name) ? undefined : (callee ??= (info.name === undefined ? [] : Resolve.byName(info.name, environment) ?? []).filter(hasEnvState).map(d => d.envState)).values().map(env => Resolve.byNameAndType(name, env, ingoing.type)).find(isNotUndefined);
			let defs = inCallee ?? Resolve.byNameAndType(name, AmbientStateName.is(name) ? environment : lexical ??= REnvironment.visibleTo(fnSubflow.environment.level, environment), ingoing.type) ?? [];
			/* R looks the methods of a dispatch up where the generic is called first */
			if(ingoing.type === ReferenceType.S3MethodPrefix && inCallee === undefined) {
				defs = uniqueArrayMerge(defs, Resolve.byNameAndType(name, environment, ingoing.type) ?? []);
			}
			/* a data set nothing defines is the lazy data of a package attached by the time of the call, as for a read outside of a function */
			if(defs.length === 0 && ingoing.type !== ReferenceType.Function && ingoing.type !== ReferenceType.BuiltInFunction) {
				for(const load of dataLoadNodesForNamespace(environment, Identifier.getName(name))) {
					graph.addEdge(ingoing.nodeId, load, EdgeType.Reads);
				}
			}
			for(const def of defs as readonly InGraphIdentifierDefinition[]) {
				const { nodeId, type, value, definedAt, envState } = def;
				/* the state an earlier run of the function left behind is what its next run reads */
				if(fnSubflow.graph.has(nodeId) && !AmbientStateName.is(name) || NodeId.isBuiltIn(nodeId)) {
					continue;
				}
				graph.addEdge(ingoing.nodeId, nodeId, EdgeType.DefinedByOnCall);
				graph.addEdge(id, nodeId, EdgeType.DefinesOnCall);
				if(envState !== undefined) {
					linkFieldWritesOnCall(graph, id, fnId, ingoing.nodeId, nodeId, envState, idMap);
					readEnvironmentContents(graph, id, def);
				}
				if(definedAt !== undefined && definedAt !== nodeId && !NodeId.isBuiltIn(definedAt)
					&& graph.hasVertex(definedAt) && !DfgVertex.isVariableDefinition(graph.getVertex(nodeId))) {
					graph.addEdge(id, definedAt, EdgeType.Reads);
				}
				if(type === ReferenceType.Function && ingoing.type === ReferenceType.S7MethodPrefix && Array.isArray(value)) {
					for(const v of value) {
						graph.addEdge(id, v, EdgeType.Calls);
						graph.addEdge(ingoing.nodeId, v, EdgeType.Calls);
						const vInfo = graph.getVertex(v);
						if(DfgVertex.isFunctionDefinition(vInfo) && !vInfo.mode?.includes(FunctionDispatch.S7)) {
							(vInfo.mode ??= []).push(FunctionDispatch.S7);
						}
					}
				}
			}
		}
	}
}

/** Links a function call with a single target function definition. */
export function linkFunctionCallWithSingleTarget(graph: DataflowGraph, { subflow: fnSubflow, exitPoints, id: fnId, params, envOps }: DataflowGraphVertexFunctionDefinition, info: DataflowGraphVertexFunctionCall, idMap: AstIdMap): ExitPoint[] {
	const id = info.id;
	const environment = info.environment;
	linkFreeReads(graph, fnSubflow, fnId, info, idMap);

	if(environment !== undefined) {
		linkInstanceReads(graph, info, { subflow: fnSubflow, id: fnId }, environment, idMap);
	}

	for(const node of fnSubflow.graph) {
		if(!DfgVertex.isVariableDefinition(graph.getVertex(node)) || fieldAssignmentOf(node, idMap) === undefined) {
			continue;
		}
		for(const captured of Dataflow.targetsOf(graph, node, EdgeType.Reads)) {
			const frame = fnSubflow.graph.has(captured) ? undefined : RNode.findEnclosing(captured, idMap, RFunctionDefinition.is);
			const owner = frame === undefined ? undefined : graph.getVertex(frame);
			const name = NodeId.recoverBareName(captured, idMap);
			const envState = DfgVertex.isFunctionDefinition(owner) && name !== undefined ? Resolve.byName(name, owner.subflow.environment)?.filter(hasEnvState).find(d => d.nodeId === captured)?.envState : undefined;
			if(envState !== undefined) {
				linkFieldWritesOnCall(graph, id, fnId, node, captured, envState, idMap);
			}
		}
	}

	for(const exitPoint of exitPoints) {
		graph.addEdge(id, exitPoint.nodeId, EdgeType.Returns);
	}
	expensiveTrace(dataflowLogger, () => `recording expr-list-level call from ${NodeId.recoverName(id, idMap)} to ${NodeId.recoverName(fnId, idMap)}`);
	graph.addEdge(id, fnId, EdgeType.Calls);
	const fn = idMap.get(fnId);
	if(RFunctionDefinition.is(fn)) {
		const argToParam = FunctionSemantics.call.match.onCallAndLink(info.args, fn.parameters, graph);
		applyForForcedArgs(graph, id, params, argToParam);
		if(environment !== undefined) {
			readArgumentContents(graph, info.id, environment, argToParam, envOps, idMap);
		}
	}
	return exitPoints.filter(e => doesExitPointPropagateCalls(e.type));
}

/** A call reads everything written into an environment it hands to a parameter (see {@link readEnvironmentContents}), unless the body only writes into what the parameter holds, by writes each call replays (see {@link DeferredEnvOp}): `register <- function(env, f) env$h <- f` reads nothing of `env`, so one call does not read what another stored. */
function readArgumentContents(graph: DataflowGraph, call: NodeId, environment: REnvironmentInformation, argToParam: ParameterOfArgument, envOps: readonly DeferredEnvOp[] | undefined, idMap: AstIdMap): void {
	const written = new Set(envOps?.filter(o => o.kind === EnvOpKind.Define || (o.kind === EnvOpKind.Replace && o.within === undefined)).map(o => o.envir));
	for(const [arg, param] of argToParam) {
		const value = RArgument.valueOf(idMap.get(arg)) ?? idMap.get(arg);
		/* only an environment has contents to read, asking who reads the parameter needs the ingoing edges */
		const holders = RSymbol.is(value) ? Resolve.byName(value.content, environment)?.filter(hasEnvState) : undefined;
		if(!holders?.length || Dataflow.sourcesOf(graph, param, EdgeType.Reads).every(r => written.has(r))) {
			continue;
		}
		for(const holder of holders) {
			readEnvironmentContents(graph, call, holder);
		}
	}
}

/** for each parameter that we link that gets forced, add a reads edge from the call to argument to show that it reads it */
function applyForForcedArgs(graph: DataflowGraph, callId: NodeId, readParams: Record<NodeId, boolean>, argToParam: ParameterOfArgument): void {
	for(const [arg, param] of argToParam) {
		if(readParams[String(param)]) {
			graph.addEdge(callId, arg, EdgeType.Reads);
			/* a call in the argument only runs when the call forces it, so its side effects depend on the call */
			if(DfgVertex.isFunctionCall(graph.getVertex(arg))) {
				graph.addEdge(arg, callId, EdgeType.Reads);
			}
		}
	}
}

export interface FieldAccess {
	readonly read:  NodeId
	readonly write: NodeId | undefined
}

/** Every {@link FieldAccess} on the holders of a value. */
class FieldAccesses extends HolderPicks<FieldAccess> {
	private readonly writes = new WeakMap<readonly FieldAccess[], WritesByFunction>();
	private readonly linked = new WeakMap<readonly FieldAccess[], Map<REnvironmentInformation | undefined, readonly FieldAccess[]>>();

	protected pick(read: NodeId): FieldAccess | undefined {
		const idMap = this.graph.idMap;
		if(idMap === undefined) {
			return undefined;
		}
		const write = fieldAssignmentOf(read, idMap);
		return write !== undefined || accessOf(read, idMap) !== undefined ? { read, write } : undefined;
	}

	/** The writes of the accesses by the function they are in, the same map whenever asked for the same accesses. */
	public writesOf(accesses: readonly FieldAccess[], idMap: AstIdMap): WritesByFunction {
		return getOrSet(this.writes, accesses, () => writesByFunction(accesses, idMap));
	}

	/** Those of the accesses that write, or read a field which `envState` binds, as thousands of calls ask for the same few environments. */
	public linkedIn(accesses: readonly FieldAccess[], envState: REnvironmentInformation | undefined, idMap: AstIdMap): readonly FieldAccess[] {
		const known = getOrSet(this.linked, accesses, () => new Map<REnvironmentInformation | undefined, readonly FieldAccess[]>());
		return getOrSet(known, envState, () => accesses.filter(({ read, write }) =>
			write !== undefined || (envState !== undefined && fieldBoundIn(accessOf(read, idMap), envState) !== undefined)
		));
	}
}

/** The field accesses on whatever may hold the value `start` reads, there may be thousands of holders but few accesses. */
export function fieldAccessesThrough(start: NodeId, graph: DataflowGraph): readonly FieldAccess[] {
	return graph.view(FieldAccesses).of(start);
}

/** What {@link linkFieldWritesOnCall} already linked for one call, or for several as long as no function gains calls in between, so asking again is skipped. */
export class LinkedFieldWrites {
	private readonly bound = new DefaultMap<REnvironmentInformation, DefaultMap<NodeId, Set<NodeId>>>(() => new DefaultMap(() => new Set()));
	private readonly written = new DefaultMap<NodeId, Set<NodeId>>(() => new Set());
	private readonly contents = new DefaultMap<NodeId, Set<IdentifierDefinition>>(() => new Set());
	private readonly done = new DefaultMap<NodeId, DefaultMap<REnvironmentInformation | undefined, DefaultMap<NodeId, Set<readonly FieldAccess[]>>>>(() => new DefaultMap(() => new DefaultMap(() => new Set())));
	private readonly run = new DefaultMap<NodeId, DefaultMap<NodeId | undefined, DefaultMap<NodeId | undefined, Set<readonly FieldAccess[]>>>>(() => new DefaultMap(() => new DefaultMap(() => new Set())));

	/** Whether `call` did not link `accesses` to what `binding` holds with `envState` before, it counts as linked from now on. */
	public linksAnew(call: NodeId, binding: NodeId, envState: REnvironmentInformation | undefined, accesses: readonly FieldAccess[]): boolean {
		return addAnew(this.done.get(call).get(envState).get(binding), accesses);
	}

	/** Whether the writes of `accesses` were not linked to what runs them for a `call` of `fn` and a binding in `scope` before, they count as linked from now on. */
	public runsAnew(call: NodeId, fn: NodeId | undefined, scope: NodeId | undefined, accesses: readonly FieldAccess[]): boolean {
		return addAnew(this.run.get(call).get(fn).get(scope), accesses);
	}

	/** Whether `call` did not read the contents of `holder` before, it counts as read from now on. */
	public readsAnew(call: NodeId, holder: IdentifierDefinition): boolean {
		return addAnew(this.contents.get(call), holder);
	}

	/** Whether `call` did not bind the access at `read` in `envState` before, it counts as bound from now on. */
	public bindsAnew(call: NodeId, read: NodeId, envState: REnvironmentInformation): boolean {
		return addAnew(this.bound.get(envState).get(call), read);
	}

	/** Whether `call` did not run the `write` before, it counts as run from now on. */
	public writesAnew(call: NodeId, write: NodeId): boolean {
		return addAnew(this.written.get(call), write);
	}
}

function addAnew<T>(set: Set<T>, value: T): boolean {
	const size = set.size;
	return set.add(value).size > size;
}

/** The call `id` of `fnId` (or, without it, of a function which leads there) writes the fields of the environment `binding` holds through every alias of `start`. */
export function linkFieldWritesOnCall(graph: DataflowGraph, id: NodeId, fnId: NodeId | undefined, start: NodeId, binding: NodeId, envState: REnvironmentInformation | undefined, idMap: AstIdMap, accesses = fieldAccessesThrough(start, graph), linked = new LinkedFieldWrites()): void {
	let writes = false;
	for(const { read, write } of linked.linksAnew(id, binding, envState, accesses) ? graph.view(FieldAccesses).linkedIn(accesses, envState, idMap) : []) {
		if(envState !== undefined && linked.bindsAnew(id, read, envState)) {
			bindAccessedField(graph, read, envState, idMap, id);
		}
		writes ||= write !== undefined;
		if(write !== undefined && linked.writesAnew(id, write)) {
			graph.addEdge(id, write, EdgeType.Reads);
		}
	}
	if(writes) {
		graph.addEdge(binding, id, EdgeType.SideEffectOnCall);
	}
	const scope = RNode.strictlyEnclosingFunction(binding, idMap);
	if(linked.runsAnew(id, fnId, scope, accesses)) {
		linkWritesToCallers(graph, id, fnId, scope, accesses, idMap);
	}
}

/** A write in a nested function only runs when that function is called, so each of the writes reads the calls leading there from outside of `fnId`, which `id` calls, and `scope`. */
function linkWritesToCallers(graph: DataflowGraph, id: NodeId, fnId: NodeId | undefined, scope: NodeId | undefined, accesses: readonly FieldAccess[], idMap: AstIdMap): void {
	const callers = graph.view(NewCallers);
	for(const [within, writes] of graph.view(FieldAccesses).writesOf(accesses, idMap)) {
		const runBy = within === fnId ? RNode.strictlyEnclosingFunction(id, idMap) : within;
		if(runBy === undefined || runBy === fnId || runBy === scope || callers.of(runBy, writes).length === 0) {
			continue;
		}
		for(const write of writes) {
			readCallsLeadingTo(runBy, write, graph, idMap, [fnId, scope]);
		}
	}
}

/** Has `write` read the calls leading to `runBy`, up to those of the functions `stopsAt`, or what stands in for them, which never stops and asks as itself. */
function readCallsLeadingTo(runBy: NodeId, write: NodeId, graph: DataflowGraph, idMap: AstIdMap, stopsAt: readonly (NodeId | undefined)[] = [], standsIn?: StandIn): void {
	const callers = graph.view(NewCallers);
	const running = new Set<NodeId | undefined>([runBy]);
	for(const fn of running) {
		if(fn === undefined || stopsAt.includes(fn)) {
			continue;
		}
		const through = callers.standInFor(fn, write);
		if(through !== undefined && through !== standsIn) {
			if(through.write !== write) {
				graph.addEdge(write, through.write, EdgeType.Reads);
			}
			readCallsLeadingTo(fn, through.write, graph, idMap, [], through);
			continue;
		}
		for(const caller of callers.of(fn, standsIn ?? write)) {
			if(standsIn !== undefined || !Dataflow.hasEdge(graph, write, caller, EdgeType.Reads)) {
				graph.addEdge(write, caller, EdgeType.Reads);
				running.add(RNode.strictlyEnclosingFunction(caller, idMap));
			}
		}
	}
}

/** Writes by the function they are in, `undefined` for those at the top. */
type WritesByFunction = ReadonlyMap<NodeId | undefined, readonly NodeId[]>;

function writesByFunction(accesses: readonly FieldAccess[], idMap: AstIdMap): WritesByFunction {
	const writes = accesses.map(a => a.write).filter(isNotUndefined);
	return Map.groupBy(writes, write => RNode.findEnclosing(write, idMap, RFunctionDefinition.is));
}

/** What `holder`, which may hold an environment, is used for: the fields on the way of the access written through it, or none if a call is handed all of it. */
interface EnvironmentUse {
	readonly id:     NodeId
	readonly holder: NodeId
	readonly reads:  boolean
	readonly writes: boolean
	/** `undefined` for a field only known when the program runs */
	readonly fields: readonly (string | undefined)[]
}

/** what looks into nothing it is handed, what its result is used for counts on its own, as do the uses in the body of a function */
const OnlyPassesOn = [BuiltInProcName.List, BuiltInProcName.Vector, BuiltInProcName.Assignment, BuiltInProcName.SuperAssignment, BuiltInProcName.Replacement, BuiltInProcName.Access,
	BuiltInProcName.ExpressionList, BuiltInProcName.IfThenElse, BuiltInProcName.Return];

/** what may bind something in the environment it is handed, or in one within the list it is handed */
const WritesHandedEnvironment = [BuiltInProcName.Eval, BuiltInProcName.Local, BuiltInProcName.With, BuiltInProcName.ListToEnv, BuiltInProcName.Rm];

function environmentUseOf(holder: NodeId, graph: DataflowGraph, idMap: AstIdMap): EnvironmentUse | undefined {
	const fields: (string | undefined)[] = [];
	let id = holder;
	for(let access = accessOf(holder, idMap); access !== undefined; access = accessOf(id, idMap)) {
		fields.push(accessedFieldName(RArgument.valueOf(access.access[0]), RAccess.isNamed(access)));
		id = access.info.id;
	}
	const write = fieldAssignmentOf(holder, idMap);
	if(write !== undefined || fields.length > 0) {
		return { id: write ?? id, holder, reads: write === undefined, writes: write !== undefined, fields };
	}
	const argument = idMap.get(idMap.get(holder)?.info.parent ?? -1);
	const call = graph.getVertex(RArgument.is(argument) ? argument.info.parent ?? -1 : -1);
	return !DfgVertex.isFunctionCall(call) || DfgVertex.hasAnyOrigin(call, OnlyPassesOn) || !Dataflow.calleeIdsOf(graph, call.id).every(NodeId.isBuiltIn) ? undefined
		: { id: call.id, holder, reads: true, writes: DfgVertex.hasAnyOrigin(call, WritesHandedEnvironment), fields: DfgVertex.hasOrigin(call, BuiltInProcName.Get) ? [accessedFieldName(RArgument.valueOf(idMap.get(lookedUpName(call)?.nodeId ?? -1)), false)] : fields };
}

/** what may hand on what it is handed, as flowR does not follow it (`structure(l, class = "k")`) */
const HandsOnUnseen = [BuiltInProcName.Default, BuiltInProcName.DefaultReadAllArgs];

/** The environments whatever the variables hold comes from, `undefined` among them for anything else, shared by all environments of the graph. */
function originsOfHeld(graph: DataflowGraph): ReachSummaries<NodeId, ReadonlySet<NodeId | undefined>> {
	const sourcesOf = memoize((id: NodeId) => Dataflow.valueSources(id, graph));
	/* a free variable of a function holds what its calls bind it to, a call it reads itself only changed what it holds */
	const from = memoize((id: NodeId) => (sourcesOf(id) ?? []).concat(Dataflow.targetsOf(graph, id, EdgeType.DefinedByOnCall))
		.filter(s => s !== id && !(DfgVertex.isFunctionCall(graph.getVertex(s)) && Dataflow.hasEdge(graph, id, s, EdgeType.Reads))));
	const own = (id: NodeId): ReadonlySet<NodeId | undefined> | undefined => {
		if(sourcesOf(id) !== undefined && (from(id).length > 0 || RSymbol.is(graph.idMap?.get(id)))) {
			return undefined;
		}
		return new Set([DfgVertex.hasAnyOrigin(graph.getVertex(id), EnvironmentProducers) ? id : undefined]);
	};
	return new ReachSummaries(from, own, { empty: new Set(), concat: unionOfSets });
}

/** Whatever may hold an environment the `producers` create, on its own or within something else, only a part if it is more than `most`; its fields only without the `origins` telling them apart. */
function holdersOfEnvironment(producers: readonly NodeId[], graph: DataflowGraph, most: number, origins?: ReachSummaries<NodeId, ReadonlySet<NodeId | undefined>>): ReadonlySet<NodeId> {
	const holders = new Set(producers);
	const hasOrigin = (id: NodeId, origin: BuiltInProcName) => DfgVertex.hasOrigin(graph.getVertex(id), origin);
	const isItself = (id: NodeId) => {
		const held = RSymbol.is(graph.idMap?.get(id)) ? origins?.of(id) : undefined;
		return held !== undefined && producers.some(p => held.has(p)) && !held.has(undefined);
	};
	/* the value of `e$f <- v` is `v` rather than the `e` its replacement hands on */
	const takesValue = (by: NodeId, assigned: NodeId) => hasOrigin(assigned, BuiltInProcName.Replacement) && DfgVertex.isFunctionCall(graph.getVertex(by)) && !hasOrigin(by, BuiltInProcName.Replacement);
	const passes = (by: NodeId, holder: NodeId) => !takesValue(by, holder) && !(hasOrigin(by, BuiltInProcName.Access) && isItself(holder));
	for(const [by, holder, edge] of Dataflow.usesOfValue(graph, holders, true, passes)) {
		if(holders.size > most) {
			break;
		} else if(DfEdge.doesNotIncludeType(edge, EdgeType.Argument) || hasOrigin(holder, BuiltInProcName.Replacement)) {
			continue;
		} else if(hasOrigin(by, BuiltInProcName.Replacement)) {
			for(const user of Dataflow.sourcesOf(graph, by, EdgeType.Returns).filter(user => takesValue(user, by))) {
				holders.add(user);
			}
		} else if(DfgVertex.hasAnyOrigin(graph.getVertex(by), HandsOnUnseen) && Dataflow.calleeIdsOf(graph, by).every(NodeId.isBuiltIn)) {
			holders.add(by);
		}
	}
	return holders;
}

/** The values the assignment through `holder` stores in what it holds, of which a call may be handed several (`assign("f", v, envir = e)`). */
function storedBy(holder: NodeId, idMap: AstIdMap): readonly NodeId[] {
	let at = fieldAssignmentOf(holder, idMap) === undefined ? undefined : RNode.directParent(idMap.get(holder) as RNode<ParentInformation>, idMap);
	while(RAccess.is(at) || RArgument.is(at)) {
		at = RNode.directParent(at, idMap);
	}
	return RBinaryOp.is(at) ? [at.rhs.info.id] : RFunctionCall.is(at) ? at.arguments.flatMap(a => RArgument.isEmpty(a) || a.value === undefined || a.value.info.id === holder ? [] : [a.value.info.id]) : [];
}

/** Whether `read` may see what `write` stores, both being uses of the same environment. */
function maySeeWrite(read: EnvironmentUse, write: EnvironmentUse, graph: DataflowGraph, idMap: AstIdMap): boolean {
	const [reading, writing] = [idMap.get(read.holder), idMap.get(write.holder)];
	/* the variable itself tracks what is written through it directly */
	const tracked = read.fields.length === 1 && write.fields.length === 1 && RSymbol.is(reading) && RSymbol.is(writing) && reading.content === writing.content
		&& RNode.strictlyEnclosingFunction(read.holder, idMap) === RNode.strictlyEnclosingFunction(write.holder, idMap);
	const mayMeet = read.fields.length === 0 || write.fields.length === 0 || read.fields.some(r => write.fields.some(w => r === undefined || w === undefined || r === w));
	return read.id !== write.id && !tracked && mayMeet && !ProgramOrder.runsBefore(read.id, write.id, graph);
}

/** The field each use is of, `undefined` for one that may be of any. */
function byField(uses: Iterable<EnvironmentUse>): Map<string | undefined, EnvironmentUse[]> {
	return Map.groupBy(uses, ({ fields }) => fields.length === 1 ? fields[0] : undefined);
}

/** Links the reads to the writes they may see and hands back these writes, in program order if there are more pairs than `limits.alternatives`. */
function linkReadsToWrites(reads: ReadonlyMap<NodeId, EnvironmentUse>, writes: ReadonlyMap<NodeId, EnvironmentUse>, edges: PendingEdges, graph: DataflowGraph, idMap: AstIdMap): Set<NodeId> {
	const seen = new Set<NodeId>();
	if(reads.size * writes.size <= limits.alternatives) {
		for(const write of writes.values()) {
			for(const read of reads.values().filter(read => maySeeWrite(read, write, graph, idMap))) {
				edges.add(read.id, write.id, EdgeType.Reads);
				seen.add(write.id);
			}
		}
		return seen;
	}
	const readsOf = byField(reads.values());
	const writesOf = byField(writes.values());
	/* a read of any field looks at the writes of each */
	const perField = (readsOf.get(undefined)?.length ?? 0) * writesOf.size <= limits.steps;
	for(const [field, written] of perField ? writesOf : [[undefined, Array.from(writes.values())] as const]) {
		const readers = field === undefined ? reads.values() : [...readsOf.get(field) ?? [], ...readsOf.get(undefined) ?? []];
		const ids = new Set(written.map(w => w.id));
		ProgramOrder.linkInOrder(new Set(Iterator.from(readers).map(r => r.id)), ids, (read, write) => !ProgramOrder.runsBefore(read, write, graph), graph, edges);
		for(const id of ids) {
			seen.add(id);
		}
	}
	return seen;
}

/**
 * Whatever shares an environment sees what is written into it, but the variables track this no further than they know which environment a field holds.
 * So where a list or another environment holds one, every read which may see a write into it reads that write, and with it the calls running it.
 */
export function linkUsesOfHeldEnvironments(graph: DataflowGraph): void {
	const idMap = graph.idMap;
	if(idMap === undefined) {
		return;
	}
	const isList = (id: NodeId) => DfgVertex.holdsArguments(graph.getVertex(id));
	const isHandedOn = (id: NodeId) => isList(id) || DfgVertex.hasAnyOrigin(graph.getVertex(id), HandsOnUnseen);
	/* a function of the program returns what it is handed (`id(e)`) */
	const isHandedBack = (id: NodeId, holders: ReadonlySet<NodeId>) => {
		const call = graph.getVertex(id);
		return DfgVertex.isFunctionCall(call) && call.args.some(a => FunctionArgument.isNotEmpty(a) && holders.has(a.nodeId)) && !Dataflow.calleeIdsOf(graph, id).every(NodeId.isBuiltIn);
	};
	const storesHeld = (holders: ReadonlySet<NodeId>) => holders.values().some(h => storedBy(h, idMap).some(v => holders.has(v)));
	const origins = originsOfHeld(graph);
	/* environments kept in the same places share most of their holders */
	const useOf = memoize((holder: NodeId) => environmentUseOf(holder, graph, idMap));
	const held = new Map<NodeId, { readonly holders: ReadonlySet<NodeId>, readonly uses: readonly EnvironmentUse[] }>();
	/* the environments a write may go to, which then hold whatever holds the write */
	const writtenBy = new DefaultMap<NodeId, NodeId[]>(() => []);
	const hold = (producers: readonly NodeId[], holders: ReadonlySet<NodeId>) => {
		/* the innermost access of a path tells best what is used, but the last one may be any field */
		const inner = (h: NodeId) => {
			const access = accessOf(h, idMap);
			return access !== undefined && holders.has(access.info.id) && accessOf(access.info.id, idMap) !== undefined;
		};
		const uses = holders.values().filter(h => !inner(h)).map(useOf).filter(isNotUndefined)
			/* `l$n` is no field of the environment if `l` is a list holding it */
			.filter(u => u.fields.length !== 1 || !RSymbol.is(idMap.get(u.holder)) || !Dataflow.valueSources(u.holder, graph)?.every(isList)).toArray();
		for(const producer of producers) {
			held.set(producer, { holders, uses });
		}
		for(const write of holders.values().map(h => fieldAssignmentOf(h, idMap)).filter(isNotUndefined)) {
			writtenBy.get(write).push(...producers);
		}
	};
	/* environments held in more than `limits.steps` places share most of these, so they are looked at as one */
	const wide: NodeId[] = [];
	for(const [producer] of graph.verticesOfType(VertexType.FunctionCall).filter(([, call]) => DfgVertex.hasAnyOrigin(call, EnvironmentProducers))) {
		/* a field of the environment itself holds something else unless the program stores the environment there */
		let holders = holdersOfEnvironment([producer], graph, limits.steps, origins);
		if(holders.size <= limits.steps && storesHeld(holders)) {
			holders = holdersOfEnvironment([producer], graph, limits.steps);
		}
		if(holders.size > limits.steps) {
			wide.push(producer);
		} else {
			hold([producer], holders);
		}
	}
	if(wide.length > 0) {
		hold(wide, holdersOfEnvironment(wide, graph, Infinity));
	}
	const edges = new PendingEdges();
	const grouped = new Set<NodeId>();
	const seenWrites = new Set<NodeId>();
	for(const [producer, { holders }] of held) {
		if(grouped.has(producer) || (!holders.values().some(h => isHandedOn(h) || isHandedBack(h, holders)) && !storesHeld(holders))) {
			continue;
		}
		/* environments sharing a write share their uses, so each group is looked at once and each use counts once */
		const reads = new Map<NodeId, EnvironmentUse>();
		const writes = new Map<NodeId, EnvironmentUse>();
		for(const member of closure([producer], at => held.get(at)?.holders.values().flatMap(h => writtenBy.get(h)) ?? [])) {
			grouped.add(member);
			for(const use of held.get(member)?.uses ?? []) {
				if(use.reads) {
					reads.set(use.holder, use);
				}
				if(use.writes) {
					writes.set(use.holder, use);
				}
			}
		}
		for(const w of linkReadsToWrites(reads, writes, edges, graph, idMap)) {
			seenWrites.add(w);
		}
	}
	/* a write in a function only runs with the calls of it */
	closure(seenWrites, at => {
		const within = RNode.strictlyEnclosingFunction(at, idMap);
		const calls = within === undefined ? [] : Dataflow.sourcesOf(graph, within, EdgeType.Calls);
		for(const call of calls) {
			edges.add(at, call, EdgeType.Reads);
		}
		return calls;
	});
	edges.applyTo(graph);
}

/** Whether an error of the call `from` leaves `expression` as a `stop` there would; `throughForced` also leaves built-ins, as for `x <- f()`. */
export function errorEscapes(from: NodeId, expression: NodeId | undefined, idMap: AstIdMap, graph: DataflowGraph, throughForced = false): boolean {
	for(let node = raisedAt(from, idMap, graph); node !== undefined && node.info.id !== expression;) {
		const parent = RNode.directParent(node, idMap);
		if(parent === undefined) {
			return true;
		}
		const passes = !(throughForced && RFunctionCall.is(parent)) && errorPassesThrough(parent, node.info.id, graph);
		if(!passes && !(throughForced && raisesFromForced(parent, node.info.id, graph))) {
			return false;
		}
		node = parent;
	}
	return true;
}

/** Where what the call `from` raises surfaces: an anonymous function an apply runs raises where it is written, a handler (whose call an argument makes) where the construct running it is. */
function raisedAt(from: NodeId, idMap: AstIdMap, graph: DataflowGraph): RNode<ParentInformation> | undefined {
	if(!NodeId.isAnonymousCall(from)) {
		return idMap.get(from);
	}
	const handler = Dataflow.sourcesOf(graph, from, EdgeType.Calls).map(c => idMap.get(c)).find(RArgument.is);
	return handler === undefined ? NodeId.nodeOf(from, idMap) : RNode.directParent(handler, idMap);
}

/** Whether `parent` is a call of a built-in stating that it always evaluates its argument `child`, and does not handle its errors. */
function raisesFromForced(parent: RNode<ParentInformation>, child: NodeId, graph: DataflowGraph): boolean {
	const call = graph.getVertex(parent.info.id);
	if(!DfgVertex.isFunctionCall(call) || DfgVertex.hasOrigin(call, BuiltInProcName.Try)) {
		return false;
	}
	const at = call.args.findIndex(a => FunctionArgument.getReference(a) === child);
	return at >= 0 && FnSig.forcing(callFnProps(call.id, graph)?.sig, call.args.map(FunctionArgument.getName))?.[at] === Ternary.Always;
}

/** Whether an error raised within the child `child` of `parent` is sure to be raised by `parent` as well. */
function errorPassesThrough(parent: RNode<ParentInformation>, child: NodeId, graph: DataflowGraph): boolean {
	if(RArgument.is(parent) || RExpressionList.is(parent)) {
		return true;
	} else if(RFunctionCall.is(parent)) {
		/* a handler catches the error instead of passing it on */
		return !DfgVertex.hasOrigin(graph.getVertex(parent.info.id), BuiltInProcName.Try);
	} else if(RIfThenElse.is(parent) || RWhileLoop.is(parent)) {
		/* only the condition is guaranteed to be evaluated */
		return parent.condition.info.id === child;
	} else if(RForLoop.is(parent)) {
		return parent.vector.info.id === child;
	}
	return false;
}

/** What {@link linkFunctionCalls} reports for a call it linked. */
export type CalledFunctions = {
	functionCall:        NodeId,
	called:              readonly DataflowGraphVertexInfo[],
	propagateExitPoints: readonly ExitPoint[],
	calledBuiltIns?:     readonly NodeId[],
	/** the call runs one of `called` or a built-in, as a dispatch picks one method, so each only may write what it writes */
	alternatives?:       boolean
};

function returnsDefinition(graph: DataflowGraph, call: NodeId): boolean {
	for(const [target, edge] of graph.edgesWith(call, EdgeType.Returns)) {
		if(DfEdge.includesType(edge, EdgeType.Returns) && DfgVertex.isFunctionDefinition(graph.getVertex(target))) {
			return true;
		}
	}
	return false;
}

/** The built-ins that bind names in their scope; a call to any other only waits for an earlier call (see `linkStateReadsToUnknownMethods`) and names no function for it. */
const BindsNames: ReadonlySet<BuiltInProcName> = new Set([
	BuiltInProcName.Library, BuiltInProcName.Source, BuiltInProcName.Attach, BuiltInProcName.Detach, BuiltInProcName.Load, BuiltInProcName.Assignment,
	BuiltInProcName.AssignmentLike, BuiltInProcName.SuperAssignment, BuiltInProcName.BindsVariable, BuiltInProcName.ListToEnv, BuiltInProcName.Eval,
	BuiltInProcName.Local, BuiltInProcName.Rm, BuiltInProcName.StackEnv, BuiltInProcName.Prefer, BuiltInProcName.TableAssignment,
	BuiltInProcName.S7NewGeneric, BuiltInProcName.ClassGenerator
]);

/** Whether the vertex is a call of a function of the code or an unremarkable built-in, which another call reads for the state it leaves (`#rng`) and not to find its function. */
function bindsNoName(vertex: DataflowGraphVertexInfo | undefined): boolean {
	return DfgVertex.isFunctionCall(vertex) && vertex.origin !== 'unnamed' && vertex.origin.every(o => o === BuiltInProcName.Default || o === BuiltInProcName.Function);
}

/** Whether the call `info` may get its function from `target`, which it has the edge `e` to. */
function mayBeFunctionSource(graph: DataflowGraph, info: DataflowGraphVertexFunctionCall, target: NodeId, e: DfEdge, unbound = false): boolean {
	if(DfEdge.includesType(e, EdgeType.Calls)) {
		return true;
	} else if(NodeId.isAnonymousCall(info.id) && RFunctionDefinition.is(NodeId.nodeOf(info.id, graph.idMap))) {
		/* a function literal handed over is the one that runs, which the call states already */
		return false;
	} else if(DfEdge.includesType(e, EdgeType.DefinedByOnCall)) {
		return DfgVertex.hasOrigin(info, BuiltInProcName.Unnamed) || !bindsNoName(graph.getVertex(target));
	} else if(DfEdge.includesType(e, EdgeType.Returns) || isWithinArgumentOf(graph, info.id, target)) {
		/* what a call returns (a method a built-in runs, `message(cnd)` going on with `conditionMessage`) is its value, not its function */
		return false;
	}
	const vertex = graph.getVertex(target);
	/* an earlier call of the same function binds no name for the later one, which reads it for state only (`#rng` of two `new_class`) */
	if(DfgVertex.isFunctionCall(vertex) && info.name !== undefined && Identifier.getName(vertex.name) === Identifier.getName(info.name)) {
		return false;
	} else if(DfgVertex.hasOrigin(info, BuiltInProcName.Unnamed)) {
		const call = graph.idMap?.get(info.id);
		return !RFunctionCall.isUnnamed(call) || isWithinCall(graph, call.calledFunction.info.id, target);
	} else if(DfgVertex.isFunctionCall(vertex) && ((info.environment !== undefined && (unbound || bindsNoName(vertex))) || graph.view(FunctionWalks).handsBackFunction(target))) {
		return false;
	} else if(info.environment === undefined) {
		/*
		 * a call that only reached built-ins when it was processed keeps no environment, so its name is bound by a definition or a built-in call of its scope binding names (`library(dplyr)`);
		 * a use, a call of the code (what it lets escape is read at its definition) or a call elsewhere is what it waits for (an earlier call that may raise, a site signaling to a handler that leads to it),
		 * and a definition of another name is what it hands on (the parameters `NextMethod` passes to the next method)
		 */
		if(DfgVertex.isVariableDefinition(vertex)) {
			const defined = graph.idMap === undefined ? undefined : NodeId.recoverBareName(target, graph.idMap);
			return defined === undefined || info.name === undefined || defined === Identifier.getName(info.name);
		}
		return (!DfgVertex.isUse(vertex) || isWithinCall(graph, info.id, target)) && (!DfgVertex.isFunctionCall(vertex)
			|| (vertex.origin !== 'unnamed' && vertex.origin.some(o => BindsNames.has(o)) && !DfgVertex.hasOrigin(vertex, BuiltInProcName.Function) && isInScopeOf(graph, info.id, target)));
	}
	/* a use outside the call is one it waits for (an earlier one forcing a promise that may raise), not one naming its function */
	return (!DfgVertex.isUse(vertex) || isWithinCall(graph, info.id, target)) && (!DfgVertex.isFunctionCall(vertex) || (!unbound && !bindsNoName(vertex)));
}

function isWithinCall(graph: DataflowGraph, call: NodeId, target: NodeId): boolean {
	const idMap = graph.idMap;
	return idMap === undefined || RNode.findEnclosing(target, idMap, n => n.info.id === call) !== undefined;
}

/** Whether `target` lies in the body of a function enclosing `call` (or at the top level), where a call may bind a name `call` sees. */
function isInScopeOf(graph: DataflowGraph, call: NodeId, target: NodeId): boolean {
	const own = graph.idMap === undefined ? undefined : RNode.strictlyEnclosingFunction(target, graph.idMap);
	return own === undefined || isWithinCall(graph, own, call);
}

/** Whether `target` lies within an argument of `call`, which the call reads when it forces that argument, not to find its function. */
export function isWithinArgumentOf(graph: DataflowGraph, call: NodeId, target: NodeId): boolean {
	const idMap = graph.idMap;
	if(idMap === undefined) {
		return false;
	}
	for(let node = idMap.get(target); node !== undefined && node.info.id !== call; node = RNode.directParent(node, idMap)) {
		if(Dataflow.hasEdge(graph, call, node.info.id, EdgeType.Argument)) {
			return true;
		}
	}
	return false;
}

function linkFunctionCall(graph: DataflowGraph, id: NodeId, info: DataflowGraphVertexFunctionCall, idMap: AstIdMap, isRoot: boolean): CalledFunctions | undefined {
	const readIds = new Set<NodeId>();
	for(const [t, e] of graph.edgesFrom(id)) {
		if(!NodeId.isBuiltIn(t) && DfEdge.doesNotIncludeType(e, EdgeType.Argument) && DfEdge.includesType(e, FCallLinkReadBits) && mayBeFunctionSource(graph, info, t, e)) {
			readIds.add(t);
		}
	}
	const [functionDefs, builtIns] = getAllLinkedFunctionDefinitions(functionSourcesOf(graph, info, readIds), graph);
	const propagateExitPoints: ExitPoint[] = [];
	for(const def of functionDefs) {
		/* we can skip this if we already linked it */
		if(!Dataflow.hasEdge(graph, id, def.id, EdgeType.Calls)) {
			const exits = linkFunctionCallWithSingleTarget(graph, def, info, idMap);
			if(exits.length > 0 && escapesAnonymousFunction(graph, id, def.id, idMap)) {
				/* it is the call that raises what its callee raises, so what runs after it only runs if the call returns;
				   with several possible callees, an exit only some of them take is not certain */
				const certain = (e: ExitPoint) => functionDefs.size <= 1 || functionDefs.values().every(d => d.exitPoints.some(o => o.type === e.type));
				propagateExitPoints.push(...exits.map(e => ({ ...e, cds: withCds(e.cds, [certain(e) ? { id } : { id, when: true }]) })));
			}
		}
	}
	if(!isRoot || (functionDefs.size === 0 && builtIns.size === 0)) {
		return undefined;
	}
	/* a built-in reached through a variable (`p <- par; p(...)`) was not processed as that built-in */
	const calledBuiltIns = builtIns.size > 0 ? [...builtIns] : undefined;
	return { functionCall: id, called: [...functionDefs], propagateExitPoints, calledBuiltIns, alternatives: functionDefs.size + builtIns.size > 1 };
}

/** An anonymous function the call `id` runs calls the free function `fnId` it reads: whether what `fnId` raises leaves the anonymous function, which a handler around the call within it prevents. */
function escapesAnonymousFunction(graph: DataflowGraph, id: NodeId, fnId: NodeId, idMap: AstIdMap): boolean {
	const anonymous = NodeId.isAnonymousCall(id) ? NodeId.nodeOf(id, idMap) : undefined;
	if(!RFunctionDefinition.is(anonymous) || anonymous.info.id === fnId) {
		return true;
	}
	const within = Dataflow.sourcesOf(graph, fnId, EdgeType.Calls).filter(c => RNode.findEnclosing(c, idMap, RFunctionDefinition.is) === anonymous.info.id);
	return within.length === 0 || within.some(c => errorEscapes(c, anonymous.body.info.id, idMap, graph));
}

/** Returns the called functions within `graph` (ideally a superset of `thisGraph`, the graph searched for calls), which can be used to merge the environments with the call; also links the corresponding arguments. */
export function linkFunctionCalls(
	graph: DataflowGraph,
	idMap: AstIdMap,
	thisGraph: DataflowGraph,
	/** calls `graph` knows of that `thisGraph` does not, as a read that became a call */
	alsoCalls: readonly NodeId[] = []
): CalledFunctions[] {
	const called: (CalledFunctions | undefined)[] = [];
	for(const [id, info] of thisGraph.verticesOfType(VertexType.FunctionCall)) {
		if(!info.onlyBuiltin) {
			called.push(linkFunctionCall(graph, id, info, idMap, thisGraph.isRoot(id)));
		}
	}
	for(const id of alsoCalls) {
		const info = graph.getVertex(id);
		if(DfgVertex.isFunctionCall(info)) {
			called.push(linkFunctionCall(graph, id, info, idMap, graph.isRoot(id)));
		}
	}
	return called.filter(isNotUndefined);
}

/**
 * convenience function returning all known call targets, as well as the name source which defines them Over-approximates for calls through reads and aliases (all functions the read may evaluate to are returned).
 * @useInstead {@link Dataflow.callTargetsOf}
 */
export function getAllFunctionCallTargets(call: NodeId, graph: DataflowGraph, environment?: REnvironmentInformation, resolver?: LinkedFunctionResolver, enough?: (target: NodeId) => boolean): readonly NodeId[] {
	const known = graph.knownCallTargets();
	const search = () => findCallTargets(call, graph, environment, resolver ?? (known && sharedFunctionWalks(graph)), enough);
	return known === undefined || resolver !== undefined || environment !== undefined ? search() : getOrSet(known, call, search);
}

/**
 * Whether one of the {@link getAllFunctionCallTargets} of `call` is a function the program defines, which an export of a package is not. A walk of its own stops at the first one,
 * which is far cheaper than collecting them all (a shared walk collects them anyway, for later questions).
 */
export function mayRunDefinition(call: NodeId, graph: DataflowGraph): boolean {
	const info = graph.getVertex(call);
	const ruledOut = DfgVertex.isFunctionCall(info) ? info.ruledOut : undefined;
	const isRun = (target: NodeId) => !NodeId.isBuiltIn(target) && DfgVertex.isFunctionDefinition(graph.getVertex(target)) && !ruledOut?.includes(target);
	return getAllFunctionCallTargets(call, graph, undefined, undefined, isRun).some(isRun);
}

/** The walks telling calls apart which everyone shares until a vertex they came to changes. */
export function sharedFunctionWalks(graph: DataflowGraph): LinkedFunctionResolver {
	return graph.view(FunctionWalks).resolver();
}

/** With `enough`, a walk of its own (no `resolver`) stops at the first end satisfying it, so the targets may be incomplete. */
function findCallTargets(call: NodeId, graph: DataflowGraph, environment: REnvironmentInformation | undefined, resolver: LinkedFunctionResolver | undefined, enough?: (target: NodeId) => boolean): readonly NodeId[] {
	const info = graph.getVertex(call);
	if(!DfgVertex.isFunctionCall(info)) {
		return [];
	}
	const known = environment ?? info.environment;
	const refType = DfgVertex.hasOrigin(info, BuiltInProcName.S3Dispatch) ? ReferenceType.S3MethodPrefix :
		DfgVertex.hasOrigin(info, BuiltInProcName.S7Dispatch) ? ReferenceType.S7MethodPrefix : ReferenceType.Function;
	let functionCallDefs: NodeId[] = [];
	if(known !== undefined && info.name !== undefined && !Identifier.getName(info.name).startsWith(UnnamedFunctionCallPrefix)) {
		functionCallDefs = Resolve.byNameAndType(info.name, known, refType)?.map(d => d.nodeId) ?? [];
	}
	/* `ls()` reads every binding it lists and a dispatch the string naming its generic, which they do not call */
	const readsNoFunction = refType !== ReferenceType.Function || DfgVertex.hasOrigin(info, BuiltInProcName.EnvContents);
	const followBits = !readsNoFunction && (DfgVertex.hasOrigin(info, BuiltInProcName.Unnamed) || functionCallDefs.length === 0) ? FCallLinkReadBits : EdgeType.Calls;
	const unbound = known !== undefined && functionCallDefs.length === 0;
	for(const [target, edge] of graph.edgesWith(call, followBits)) {
		if(DfEdge.includesType(edge, followBits) && DfEdge.doesNotIncludeType(edge, EdgeType.Argument) && (known !== undefined || !NodeId.isBuiltIn(target))
			&& mayBeFunctionSource(graph, info, target, edge, unbound)) {
			functionCallDefs.push(target);
		}
	}
	if(functionCallDefs.length === 0) {
		return [];
	}
	const reads = functionSourcesOf(graph, info, new Set(functionCallDefs));
	const [targets, builtIns] = resolver?.resolve(reads) ?? getAllLinkedFunctionDefinitions(reads, graph, enough);
	const all = new Set([...targets.values().map(t => t.id), ...builtIns, ...functionCallDefs]);
	/* the methods its dispatch rules out are still found by the name */
	for(const e of info.ruledOut ?? []) {
		all.delete(e);
	}
	return [...all];
}

/** The function definitions and built-ins reads may evaluate to. */
export type LinkedFunctions = readonly [definitions: ReadonlySet<Required<DataflowGraphVertexFunctionDefinition>>, builtIns: ReadonlySet<BuiltIn>];

/**
 * Finds all linked function definitions starting from the given read ids; expects the caller to already have resolved the accessed objects (first layer of reads/returns/calls/...).
 * With `enough`, the walk stops at the first end satisfying it.
 */
export function getAllLinkedFunctionDefinitions(functionDefinitionReadIds: ReadonlySet<NodeId>, dataflowGraph: DataflowGraph, enough?: (end: NodeId) => boolean): LinkedFunctions {
	const walks = dataflowGraph.view(FunctionWalks);
	const ends = new Set<NodeId>();
	let done = false;
	/* once the walk forgets the calls, most states end in the very same sets */
	const reached = new Set<ReadonlySet<NodeId>>();
	function reach(end: NodeId) {
		ends.add(end);
		done ||= enough?.(end) === true;
	}
	const potential: StateInCall[] = Array.from(functionDefinitionReadIds, id => ({ state: walks.stateOf(id, false), call: undefined }));
	/* without a call nothing restricts the walk, so that visit of a state covers those under any call */
	const covered = new Set<WalkState>();
	/* the calls each state was expanded under */
	const expanded = new DefaultMap<WalkState, Set<NodeId>>(() => new Set());
	const scopes: CallScopes = new Map();
	function next(id: NodeId, viaAccess: boolean, call: NodeId | undefined) {
		const state = walks.stateOf(id, viaAccess);
		if(call === undefined ? !covered.has(state) : !expanded.get(state).has(call)) {
			potential.push({ state, call });
		}
	}
	const passedBy = (call: NodeId) => walks.argumentsOf(call);

	for(let steps = 0; !done && potential.length > 0; steps++) {
		const { state, call } = potential.pop() as StateInCall;
		if(covered.has(state)) {
			continue;
		} else if(steps >= limits.alternatives) {
			covered.add(state);
			const further = walks.endsFrom(state);
			if(addAnew(reached, further)) {
				for(const end of further) {
					reach(end);
				}
			}
			continue;
		} else if(call === undefined) {
			covered.add(state);
		} else if(!addAnew(expanded.get(state), call)) {
			continue;
		}
		const from = walks.stepsFrom(state);
		walkLinkedDefinitions(dataflowGraph, from, call, scopes, passedBy, next);
		if(from.end !== undefined) {
			reach(from.end);
		}
	}
	const definitions = new Set<Required<DataflowGraphVertexFunctionDefinition>>();
	const builtIns = new Set<BuiltIn>();
	for(const end of ends) {
		if(NodeId.isBuiltIn(end)) {
			builtIns.add(end);
		} else {
			definitions.add(dataflowGraph.getVertex(end) as Required<DataflowGraphVertexFunctionDefinition>);
		}
	}
	return [definitions, builtIns];
}

/** A state of the walk for function definitions, seen from the `call` it is in, if it is in one. */
interface StateInCall {
	readonly state: WalkState
	readonly call:  NodeId | undefined
}

/** Where the walk for function definitions is: at a vertex, which an access may have led to. */
interface WalkState {
	readonly id:        NodeId
	readonly viaAccess: boolean
	/** as long as the vertex does not change */
	steps?:             LinkedSteps
	/** the functions it names as a string */
	named?:             readonly NodeId[]
}

/** What the walks know of a vertex as long as it does not change. */
interface VisitedVertex {
	readonly direct:    WalkState
	readonly viaAccess: WalkState
	/** the arguments it passes as a call */
	passes?:            ReadonlySet<NodeId>
	/** whether it hands back a function the program defines as a call */
	handsBackFunction?: boolean
}

/** What the walks for function definitions find out about the vertices they come to, which all of them share. */
class FunctionWalks implements GraphView {
	private readonly graph: DataflowGraph;
	private readonly visited = new Map<NodeId, VisitedVertex>();
	private readonly ends:  GrowingReach<WalkState, NodeId>;
	/** the functions named by strings, only for functions handed over and as long as there are no more definitions */
	private names:          GrowingReach<WalkState, readonly NodeId[]> | undefined;
	/** the walks telling calls apart, only as long as no vertex they came to changes */
	private perCall:        LinkedFunctionResolver | undefined;
	private readonly uncalled = new Map<NodeId, (read: NodeId) => boolean>();

	constructor(graph: DataflowGraph) {
		this.graph = graph;
		this.ends = new GrowingReach({
			next: state => this.nextOf(state),
			end:  state => this.stepsFrom(state).end
		});
	}

	public stateOf(id: NodeId, viaAccess: boolean): WalkState {
		const vertex = this.visit(id);
		return viaAccess ? vertex.viaAccess : vertex.direct;
	}

	public stepsFrom(state: WalkState): LinkedSteps {
		return state.steps ??= linkedStepsFrom(this.graph, state.id, state.viaAccess);
	}

	/** Where all walks from the state end which do not tell calls apart. */
	public endsFrom(state: WalkState): ReadonlySet<NodeId> {
		return this.ends.of(state);
	}

	/** What the strings which the walks from the state come to may name, by name. */
	public namedFrom(state: WalkState): ReadonlySet<readonly NodeId[]> {
		this.names ??= new GrowingReach({
			next: at => this.nextOf(at),
			end:  at => {
				const named = at.named ?? functionsNamedBy(this.graph, at.id);
				/* what names nothing may once there are more definitions */
				return at.named = named.length > 0 ? named : undefined;
			}
		});
		return this.names.of(state);
	}

	public resolver(): LinkedFunctionResolver {
		return this.perCall ??= new LinkedFunctionResolver(this.graph, this);
	}

	/** Answers `find` once per function until the graph gains a vertex: a closure called only since has its reads linked by that call. */
	public uncalledIn(fn: NodeId, find: () => (read: NodeId) => boolean): (read: NodeId) => boolean {
		return getOrSet(this.uncalled, fn, find);
	}

	public entered(): void {
		this.uncalled.clear();
		this.names = undefined;
	}

	public argumentsOf(call: NodeId): ReadonlySet<NodeId> {
		return this.visit(call).passes ??= argumentsOf(this.graph, call);
	}

	/** Whether the call hands back a function the program defines, as every later call may ask it of the same one. */
	public handsBackFunction(call: NodeId): boolean {
		return this.visit(call).handsBackFunction ??= returnsDefinition(this.graph, call);
	}

	public changed(id: NodeId, types: EdgeType | number, added?: NodeId): void {
		const vertex = this.visited.get(id);
		if(vertex === undefined) {
			return;
		}
		if(vertex.passes !== undefined) {
			vertex.passes = this.perCall = undefined;
		}
		vertex.handsBackFunction = undefined;
		for(const state of [vertex.direct, vertex.viaAccess]) {
			const { steps } = state;
			if(steps === undefined) {
				continue;
			}
			this.perCall = undefined;
			if(added !== undefined && DfEdge.isOnlyType({ types }, EdgeType.DefinedByOnCall) && steps.onCall.size > 0) {
				/* thousands of calls may bind a parameter, each to one more argument */
				steps.onCall.set(added, steps.follows.length);
				steps.follows.push(added);
				const argument = this.stateOf(added, steps.viaAccess);
				this.ends.extend(state, argument);
				this.names?.extend(state, argument);
			} else {
				state.steps = undefined;
				this.ends.outdate(state);
				this.names?.outdate(state);
			}
		}
	}

	public cleared(): void {
		this.visited.clear();
		this.uncalled.clear();
		this.ends.reset();
		this.names = this.perCall = undefined;
	}

	private visit(id: NodeId): VisitedVertex {
		let vertex = this.visited.get(id);
		if(vertex === undefined) {
			vertex = { direct: { id, viaAccess: false }, viaAccess: { id, viaAccess: true } };
			this.visited.set(id, vertex);
		}
		return vertex;
	}

	private nextOf(state: WalkState): WalkState[] {
		const { named, returns, follows, viaAccess } = this.stepsFrom(state);
		const next: WalkState[] = [];
		for(const id of named) {
			next.push(this.stateOf(id, false));
		}
		for(const id of returns ?? follows) {
			next.push(this.stateOf(id, viaAccess));
		}
		return next;
	}
}

function subsets(node: RNode<ParentInformation> | undefined): boolean {
	return RAccess.is(node) && node.operator === '[';
}

/** Whether the entry a list is given at `argument` is computed, so that an access naming it does not know what it holds. */
function isComputedEntry(graph: DataflowGraph, argument: NodeId): boolean {
	const value = RArgument.valueOf(graph.idMap?.get(argument));
	return RAccess.is(value) || RFunctionCall.is(value);
}

/** The steps from a vertex the walk for the function definitions that reads may evaluate to has, whatever call it is in. */
interface LinkedSteps {
	/** the vertex itself if the walk ends at it, being a built-in or a function definition */
	readonly end?:      NodeId
	/** the lists an access names */
	readonly named:     readonly NodeId[]
	/** what it hands back, which is where the walk goes on to if there is any */
	readonly returns?:  readonly NodeId[]
	/** what it holds otherwise */
	readonly follows:   NodeId[]
	/** the places in `follows` of the arguments calls bind it to, as a parameter */
	readonly onCall:    Map<NodeId, number>
	/** the places of all others, worked out once as thousands of calls may bind the parameter */
	readonly others:    readonly number[]
	/** the call it is if that may run a body and so binds parameters */
	readonly call?:     NodeId
	/** whether an access leads to where the walk goes on to */
	readonly viaAccess: boolean
}

const NotOnCall: Map<NodeId, number> = new Map();
const NoSteps: LinkedSteps = { named: [], follows: [], onCall: NotOnCall, others: [], viaAccess: false };

/** The {@link LinkedSteps} from `id`, which hang on nothing but its vertex and the edges leaving it. */
function linkedStepsFrom(graph: DataflowGraph, id: NodeId, viaAccess: boolean): LinkedSteps {
	if(NodeId.isBuiltIn(id)) {
		return { ...NoSteps, end: id };
	}
	const vertex = graph.getVertex(id);
	if(vertex === undefined) {
		return NoSteps;
	} else if(vertex.subflow !== undefined) {
		return { ...NoSteps, end: id };
	}
	/* a subset (`fs[1]`) holds entries as the list does, an element access (`fs[[1]]`, `fs$f`) the entry it names */
	const combines = DfgVertex.hasOrigin(vertex, BuiltInProcName.Vector);
	const nextViaAccess = (viaAccess && !combines && !renamesEntries(graph, vertex)) || (DfgVertex.hasOrigin(vertex, BuiltInProcName.Access) && !subsets(graph.idMap?.get(id)));
	const isSkipType = DfgVertex.isFunctionCall(vertex);
	/* a list an access names (`o$i`) is handed on as a whole */
	const named = !viaAccess && DfgVertex.hasOrigin(vertex, BuiltInProcName.Access) ? Dataflow.targetsOf(graph, id, EdgeType.Reads).filter(t => DfgVertex.hasOrigin(graph.getVertex(t), BuiltInProcName.List)) : NoSteps.named;
	/* a list handed on as a whole yields its entries, an access the one it names, other replacements keep the target (`environment(f) <- e`) */
	const replaces = DfgVertex.isVariableDefinition(vertex) && vertex.par && !nextViaAccess && graph.idMap?.get(id)?.info.role !== RoleInParent.Accessed;
	const isList = DfgVertex.hasOrigin(vertex, BuiltInProcName.List);
	const handedBack = combines || (isList && !viaAccess) ? EdgeType.Returns | EdgeType.Argument : EdgeType.Returns;
	let returns: NodeId[] | undefined;
	const follows: NodeId[] = [];
	let onCall: Map<NodeId, number> | undefined;
	/* an edge stating only a side effect on a call is neither handed back nor followed */
	for(const [target, e] of graph.edgesWith(id, ~EdgeType.SideEffectOnCall)) {
		if(DfEdge.includesType(e, handedBack) || (viaAccess && isList && DfEdge.includesType(e, EdgeType.Argument) && isComputedEntry(graph, target))) {
			(returns ??= []).push(target);
		} else if(!isSkipType && returns === undefined && DfEdge.includesType(e, ValueFlowBits) && DfEdge.doesNotIncludeType(e, replaces ? EdgeType.SideEffectOnCall | EdgeType.DefinedBy : EdgeType.SideEffectOnCall)) {
			if(DfEdge.includesType(e, EdgeType.DefinedByOnCall)) {
				(onCall ??= new Map()).set(target, follows.length);
			}
			follows.push(target);
		} else if(isSkipType && DfEdge.includesType(e, EdgeType.Reads) && DfEdge.doesNotIncludeType(e, EdgeType.Calls) && DfgVertex.isFunctionDefinition(graph.getVertex(target)) && isWithinArgumentOf(graph, id, target)) {
			/* a built-in like `setNames(fs, n)` may hand on the functions it is given but does not call, others it reads for what they change */
			follows.push(target);
		}
	}
	/* only a call into a body binds parameters, a built-in hands back what it is given in the same context */
	const others = onCall === undefined ? NoSteps.others : follows.keys().filter(at => !onCall.has(follows[at])).toArray();
	return { named, returns, follows, onCall: onCall ?? NotOnCall, others, call: DfgVertex.isFunctionCall(vertex) && !vertex.onlyBuiltin ? id : undefined, viaAccess: nextViaAccess };
}

/** Whether `vertex` is what a replacement makes of a list whose entries, or those of a list in it, may have other names before it. */
function renamesEntries(graph: DataflowGraph, vertex: DataflowGraphVertexInfo): boolean {
	return DfgVertex.isVariableDefinition(vertex) && vertex.par === true
		&& closure([vertex.id], id => Dataflow.targetsOf(graph, id, EdgeType.DefinedBy).filter(t => DfgVertex.hasOrigin(graph.getVertex(t), BuiltInProcName.Replacement)))
			.values().map(id => graph.getVertex(id)).some(v => DfgVertex.isFunctionCall(v) && !KeepsEntryNames.has(Identifier.getName(v.name)));
}

/** What names the function `call` runs: the call itself, or what a computed callee evaluates to (`(f)()`). */
export function calleeNamesOf(call: DataflowGraphVertexFunctionCall, graph: DataflowGraph): readonly Pick<IdentifierReference, 'nodeId' | 'name'>[] {
	const node = graph.idMap?.get(call.id);
	if(!RFunctionCall.isUnnamed(node)) {
		return [{ nodeId: call.id, name: call.name }];
	}
	const evaluated = closure([node.calledFunction.info.id], id => Dataflow.targetsOf(graph, id, EdgeType.Returns));
	return [...evaluated].map(id => graph.idMap?.get(id)).filter(RSymbol.is).map(n => ({ nodeId: n.info.id, name: n.content }));
}

/** The arguments the call passes. */
function argumentsOf(graph: DataflowGraph, call: NodeId): ReadonlySet<NodeId> {
	return new Set(Dataflow.targetsOf(graph, call, EdgeType.Argument));
}

/**
 * One step of the walk for the function definitions that reads may evaluate to: hands each state the walk goes on to `from` a vertex to `next`.
 * With `bindsLater`, the step leaves the parameters the call may bind to it: it gets the steps of a parameter, to whose arguments (without a call) the walk goes on to, and the call keeps just those it passes, if it passes any.
 */
function walkLinkedDefinitions(graph: DataflowGraph, from: LinkedSteps, call: NodeId | undefined, scopes: CallScopes, passedBy: (call: NodeId) => ReadonlySet<NodeId>, next: (id: NodeId, viaAccess: boolean, call: NodeId | undefined) => void, bindsLater?: (from: LinkedSteps) => void): void {
	const { named, returns, follows, onCall, others, viaAccess } = from;
	for(const name of named) {
		next(name, false, undefined);
	}
	if(returns !== undefined) {
		for(const target of returns) {
			next(target, viaAccess, from.call === undefined || from.call === call ? scopedTo(graph, scopes, call, target) : from.call);
		}
		return;
	} else if(onCall.size > 0 && call !== undefined) {
		if(bindsLater !== undefined) {
			bindsLater(from);
		}
		/* a parameter the call binds holds only what that call passes, the walk then goes on in the caller */
		const bound = bindsLater === undefined ? boundBy(passedBy(call), onCall) : [];
		if(bound.length > 0 || bindsLater !== undefined) {
			for(const at of [...bound, ...others].sort((a, b) => a - b)) {
				next(follows[at], viaAccess, onCall.has(follows[at]) ? undefined : scopedTo(graph, scopes, call, follows[at]));
			}
			return;
		}
	}
	for(const target of follows) {
		next(target, viaAccess, onCall.has(target) ? undefined : scopedTo(graph, scopes, call, target));
	}
}

/** The places of the arguments a parameter holds {@link LinkedSteps#onCall} that a call has `passed`, in no order; there may be thousands of calls binding it, each passing few. */
function boundBy(passed: ReadonlySet<NodeId>, onCall: ReadonlyMap<NodeId, number>): number[] {
	return passed.values().map(a => onCall.get(a)).filter(isNotUndefined).toArray();
}

/** What the string `node` names as a function where it is written, `undefined` if no call around it states an environment. */
function functionsNamedWhereWritten(graph: DataflowGraph, node: RString<ParentInformation>): readonly NodeId[] | undefined {
	const idMap = graph.idMap;
	for(let at = idMap && RNode.directParent(node, idMap); at !== undefined; at = idMap && RNode.directParent(at, idMap)) {
		const call = graph.getVertex(at.info.id);
		if(DfgVertex.isFunctionCall(call) && call.environment !== undefined) {
			return Resolve.byNameAndType(node.content.str, call.environment, ReferenceType.Function)?.map(d => d.nodeId) ?? [];
		}
	}
	return undefined;
}

/** What the call gets its function from: calling a string is an error, but a function handed over (`do.call(n, l)`) may be named by one its value holds. */
function functionSourcesOf(graph: DataflowGraph, call: DataflowGraphVertexFunctionCall, reads: ReadonlySet<NodeId>): ReadonlySet<NodeId> {
	/* the call of a function handed over stands where the function is named, or is made up */
	const at = graph.idMap?.get(call.id);
	if(at === undefined ? NodeId.isAnonymousCall(call.id) : !RSymbol.is(at)) {
		return reads;
	}
	const walks = graph.view(FunctionWalks);
	/* the field of an environment reads the definition binding it (`assign("f", "g", envir = e)`) */
	const bound = reads.values().flatMap(id => DfgVertex.hasOrigin(graph.getVertex(id), BuiltInProcName.Access) ? Dataflow.targetsOf(graph, id, EdgeType.Reads) : []);
	const named = new Set(reads.union(new Set(bound)).values().flatMap(id => walks.namedFrom(walks.stateOf(id, false))));
	return reads.union(new Set(named.values().flatMap(functions => functions)));
}

/** A string as function (`Map`, `do.call`) is looked up where written, one a variable or call holds may name any definition. */
function functionsNamedBy(graph: DataflowGraph, id: NodeId): readonly NodeId[] {
	const node = graph.idMap?.get(id);
	/* `...` names no function, but every function taking any arguments has a parameter of that name */
	return !RString.is(node) || node.content.str === DotsParameterName ? [] : functionsNamedWhereWritten(graph, node) ?? graph.definitionsNamed(node.content.str);
}

/** The function definitions each call (of the walk) runs, whose parameters it binds. */
type CallScopes = Map<NodeId, ReadonlySet<NodeId>>;

/** The call that restricts what `target` may hold: a call binds only the parameters of the functions it runs, so once the walk leaves their bodies (to a global, say), the call restricts nothing any more. */
function scopedTo(graph: DataflowGraph, scopes: CallScopes, call: NodeId | undefined, target: NodeId): NodeId | undefined {
	const idMap = graph.idMap;
	if(call === undefined || idMap === undefined) {
		return call;
	}
	const bodies = bodiesRunBy(graph, scopes, call);
	for(const fn of functionsAround(target, idMap)) {
		if(bodies.has(fn)) {
			return call;
		}
	}
	return undefined;
}

/** Per AST, the function definitions around each node asked for, as the syntax does not change. */
const functionsAroundCache = new WeakMap<AstIdMap, Map<NodeId, readonly NodeId[]>>();

/** The function definitions the node is in, itself included, the innermost first. The walks ask this of every vertex in every call, and code may be nested deep. */
function functionsAround(id: NodeId, idMap: AstIdMap): readonly NodeId[] {
	const known = getOrSet(functionsAroundCache, idMap, () => new Map<NodeId, readonly NodeId[]>());
	const found = known.get(id);
	if(found !== undefined) {
		return found;
	}
	const path: RNode<ParentInformation>[] = [];
	let around: readonly NodeId[] = [];
	for(let node = idMap.get(id); node !== undefined; node = RNode.directParent(node, idMap)) {
		const outer = known.get(node.info.id);
		if(outer !== undefined) {
			around = outer;
			break;
		}
		path.push(node);
	}
	for(const node of path.reverse()) {
		if(RFunctionDefinition.is(node)) {
			around = [node.info.id, ...around];
		}
		known.set(node.info.id, around);
	}
	return around;
}

/** The function definitions whose bodies `call` runs, see {@link scopedTo}. */
function bodiesRunBy(graph: DataflowGraph, scopes: CallScopes, call: NodeId): ReadonlySet<NodeId> {
	const idMap = graph.idMap;
	return getOrSet(scopes, call, () => idMap === undefined ? new Set() : new Set(Dataflow.targetsOf(graph, call, EdgeType.Calls | EdgeType.Returns).map(t => RNode.findEnclosing(t, idMap, RFunctionDefinition.is)).filter(isNotUndefined)));
}

/** What a state of {@link LinkedFunctionResolver} reaches, the ids of function definitions and built-ins. */
type Reached = ReadonlySet<NodeId>;

/** Finds the function definitions and built-ins that reads may evaluate to (see {@link getAllLinkedFunctionDefinitions}). */
export class LinkedFunctionResolver {
	private readonly graph:     DataflowGraph;
	/** the number of each state, by whether an access led to it, its vertex, and its call */
	private readonly numbers:   readonly [Map<NodeId, Map<NodeId | undefined, number>>, Map<NodeId, Map<NodeId | undefined, number>>] = [new Map(), new Map()];
	/** a state of the walk, or (with `region`) the state of {@link LinkedFunctionResolver#regions} the walk is in under any call running the same bodies */
	private readonly states:    [id: NodeId, viaAccess: boolean, call: NodeId | undefined, region?: number][] = [];
	/** the built-ins and function definitions the walk ends at, by their state */
	private readonly ends =     new Map<number, Reached>();
	private readonly scopes:    CallScopes = new Map();
	private readonly walks:     FunctionWalks;
	private readonly passed =   (call: NodeId) => this.walks.argumentsOf(call);
	private readonly summaries: ReachSummaries<number, Reached>;
	/**
	 * Within the bodies a call runs, the walk goes the same way under every call running them, but for the parameters it binds:
	 * a function calling itself (as `[.data.table` does with each `x[...]`) would else have the walk visit its body once per call.
	 * So the walk in these bodies is done once per set of bodies, by `region`, with `scope` standing for any call running them, and
	 * leaves the parameters it reaches (`hit`) to each call.
	 */
	private readonly regions = {
		numbers:  new Map<NodeId, readonly [Map<NodeId, number>, Map<NodeId, number>]>(),
		states:   [] as [id: NodeId, viaAccess: boolean, scope: NodeId][],
		/* by region state, filled once it is expanded */
		within:   [] as (readonly number[])[],
		leaving:  [] as (readonly number[])[],
		hit:      new Map<number, LinkedSteps>(),
		/** the region states, by their scope, that hold the outer state of the walk in them */
		outer:    new Map<number, number>(),
		/** the scope standing for each call, by the bodies it runs */
		scopeOf:  new Map<NodeId, NodeId>(),
		byBodies: new Map<string, NodeId>()
	};
	/** the region states whose parameters a walk from a region state reaches */
	private readonly hits: ReachSummaries<number, ReadonlySet<number>>;

	constructor(graph: DataflowGraph, walks: FunctionWalks = graph.view(FunctionWalks)) {
		this.graph = graph;
		this.walks = walks;
		this.summaries = new ReachSummaries(state => this.expand(state), state => this.ends.get(state), Monoid.set());
		this.hits = new ReachSummaries<number, ReadonlySet<number>>(region => this.expandRegion(region).within, region => this.regions.hit.has(region) ? new Set([region]) : undefined, Monoid.set());
	}

	/** The function definitions and built-ins the reads with the given ids may evaluate to. */
	public resolve(reads: ReadonlySet<NodeId>): [Set<Required<DataflowGraphVertexFunctionDefinition>>, Set<BuiltIn>] {
		const definitions = new Set<Required<DataflowGraphVertexFunctionDefinition>>();
		const builtIns = new Set<BuiltIn>();
		for(const read of reads) {
			for(const id of this.summaries.of(this.state(read, false, undefined))) {
				if(NodeId.isBuiltIn(id)) {
					builtIns.add(id);
				} else {
					definitions.add(this.graph.getVertex(id) as Required<DataflowGraphVertexFunctionDefinition>);
				}
			}
		}
		return [definitions, builtIns];
	}

	private state(id: NodeId, viaAccess: boolean, call: NodeId | undefined): number {
		const byCall = getOrSet(this.numbers[viaAccess ? 1 : 0], id, () => new Map<NodeId | undefined, number>());
		return getOrSet(byCall, call, () => this.states.push([id, viaAccess, call]) - 1);
	}

	/** The scope standing for every call that runs the same bodies as `call`. */
	private scopeOf(call: NodeId): NodeId {
		return getOrSet(this.regions.scopeOf, call, () => {
			const bodies = bodiesRunBy(this.graph, this.scopes, call);
			const key = [...bodies].map(String).sort().join(',');
			return getOrSet(this.regions.byBodies, key, () => {
				/* no vertex has this id, the walk only asks the scopes for the bodies it runs */
				const scope = `\u0000bodies:${key}`;
				this.scopes.set(scope, bodies);
				return scope;
			});
		});
	}

	private regionState(id: NodeId, viaAccess: boolean, scope: NodeId): number {
		const byId = getOrSet(this.regions.numbers, scope, () => [new Map<NodeId, number>(), new Map<NodeId, number>()] as const);
		return getOrSet(byId[viaAccess ? 1 : 0], id, () => this.regions.states.push([id, viaAccess, scope]) - 1);
	}

	/** The state of the walk that is `region`. */
	private outerOf(region: number): number {
		return getOrSet(this.regions.outer, region, () => {
			const [id, viaAccess, scope] = this.regions.states[region];
			return this.states.push([id, viaAccess, scope, region]) - 1;
		});
	}

	/** The steps from a region state, to the states of its scope it goes on to (`within`), and to the others (`leaving`). */
	private expandRegion(region: number): { within: readonly number[], leaving: readonly number[] } {
		const known = this.regions.within[region];
		if(known !== undefined) {
			return { within: known, leaving: this.regions.leaving[region] };
		}
		const [id, viaAccess, scope] = this.regions.states[region];
		const within: number[] = [];
		const leaving: number[] = [];
		const from = this.walks.stepsFrom(this.walks.stateOf(id, viaAccess));
		walkLinkedDefinitions(this.graph, from, scope, this.scopes, this.passed, (target, nextViaAccess, nextCall) => {
			if(nextCall === scope) {
				within.push(this.regionState(target, nextViaAccess, scope));
			} else {
				leaving.push(this.state(target, nextViaAccess, nextCall));
			}
		}, parameter => this.regions.hit.set(region, parameter));
		if(from.end !== undefined) {
			this.ends.set(this.outerOf(region), new Set([from.end]));
		}
		this.regions.within[region] = within;
		this.regions.leaving[region] = leaving;
		return { within, leaving };
	}

	/** The states the walk goes on to from `state`, none for a built-in or function definition it ends at. */
	private expand(state: number): readonly number[] {
		const [id, viaAccess, call, region] = this.states[state];
		if(this.states.length > limits.states) {
			this.ends.set(state, this.walks.endsFrom(this.walks.stateOf(id, viaAccess)));
			return [];
		}
		if(region !== undefined) {
			const { within, leaving } = this.expandRegion(region);
			return [...within.map(r => this.outerOf(r)), ...leaving];
		} else if(call !== undefined) {
			/* the walk in the bodies the call runs, and the arguments of the call the parameters it reaches there are bound to */
			const entry = this.regionState(id, viaAccess, this.scopeOf(call));
			const successors = [this.outerOf(entry)];
			for(const hit of this.hits.of(entry)) {
				const { follows, onCall, viaAccess: nextViaAccess } = this.regions.hit.get(hit) as LinkedSteps;
				/* those it passes, all of them if it passes none (see {@link walkLinkedDefinitions}) */
				const bound = boundBy(this.passed(call), onCall).sort((a, b) => a - b);
				for(const argument of bound.length > 0 ? bound.map(at => follows[at]) : onCall.keys()) {
					successors.push(this.state(argument, nextViaAccess, undefined));
				}
			}
			return successors;
		}
		const successors: number[] = [];
		const from = this.walks.stepsFrom(this.walks.stateOf(id, viaAccess));
		walkLinkedDefinitions(this.graph, from, call, this.scopes, this.passed, (target, nextViaAccess, nextCall) => {
			successors.push(this.state(target, nextViaAccess, nextCall));
		});
		if(from.end !== undefined) {
			this.ends.set(state, new Set([from.end]));
		}
		return successors;
	}
}

/**
 * Links every name in the expression rooted at `expr` against `environment`, as if it were written there, and hands back what stays unresolved.
 * @useInstead {@link FunctionSemantics.call.quoted.evaluateIn}
 */
export function linkExpressionIn<Info>(this: void, graph: DataflowGraph, expr: NodeId, environment: REnvironmentInformation, idMap: AstIdMap<Info & ParentInformation>): readonly IdentifierReference[] {
	const node = idMap.get(expr);
	if(node === undefined) {
		return [];
	}
	const references: IdentifierReference[] = [];
	const callees = new Set<NodeId>();
	RNode.visitAst<Info & ParentInformation>(node, inner => {
		if(RFunctionCall.isNamed(inner)) {
			callees.add(inner.functionName.info.id);
			/* the call vertex carries the call's id, its name symbol has no vertex of its own */
			references.push({ nodeId: inner.info.id, name: inner.functionName.content, cds: undefined, type: ReferenceType.Function });
		} else if(RExpressionList.is(inner)) {
			/* the braces of a group name the group, which already calls `{` */
			for(const brace of inner.grouping ?? []) {
				callees.add(brace.info.id);
			}
		} else if(RSymbol.is(inner) && !callees.has(inner.info.id)) {
			references.push({ nodeId: inner.info.id, name: inner.content, cds: undefined, type: ReferenceType.Unknown });
		}
		return false;
	});
	const unresolved = linkInputs(references, environment, [], graph, false);
	for(const call of references.filter(r => r.type === ReferenceType.Function)) {
		linkCallToDefinitions(graph, call.nodeId, Resolve.byNameAndType(call.name, environment, ReferenceType.Function)?.map(d => d.nodeId) ?? [], idMap);
	}
	return unresolved;
}

/** Links the call `callId` to the functions the given definitions bind, which it did not know of when it was processed. */
export function linkCallToDefinitions(graph: DataflowGraph, callId: NodeId, definitions: readonly NodeId[], idMap: AstIdMap): void {
	if(definitions.length > 0 && DfgVertex.isFunctionCall(graph.getVertex(callId))) {
		linkCallToFunctions(graph, callId, getAllLinkedFunctionDefinitions(new Set(definitions), graph)[0], idMap);
	}
}

/** Links the call `callId` to the given functions, as {@link linkCallToDefinitions} does once it found them. */
export function linkCallToFunctions(graph: DataflowGraph, callId: NodeId, functions: Iterable<Required<DataflowGraphVertexFunctionDefinition>>, idMap: AstIdMap): void {
	const call = graph.getVertex(callId);
	if(!DfgVertex.isFunctionCall(call)) {
		return;
	}
	for(const fn of functions) {
		if(!Dataflow.hasEdge(graph, callId, fn.id, EdgeType.Calls)) {
			linkFunctionCallWithSingleTarget(graph, fn, call, idMap);
		}
	}
}

/** Whether one of `definitions`, or all of them together, binds the name on every path, so a read seeing them looks no further out. */
export function surelyBound(definitions: readonly IdentifierReference[]): boolean {
	const own = definitions.filter(d => !isReferenceType(d.type, ReferenceType.BuiltInConstant | ReferenceType.BuiltInFunction));
	return own.some(d => happensInEveryBranch(d.cds)) || happensInEveryBranch(own.flatMap(d => d.cds ?? []));
}

/** Links a set of read variables to definitions in `environmentInformation`; each reference that is not {@link surelyBound} is added to `givenInputs` (marked maybe if `maybeForRemaining`), and the extended list is returned. */
export function linkInputs(referencesToLinkAgainstEnvironment: readonly IdentifierReference[], environmentInformation: REnvironmentInformation, givenInputs: IdentifierReference[], graph: DataflowGraph, maybeForRemaining: boolean, alsoFrom?: NodeId): IdentifierReference[] {
	for(const bodyInput of referencesToLinkAgainstEnvironment) {
		const probableTarget = bodyInput.name ? Resolve.byNameAndType(Identifier.boundAs(bodyInput.name), scopeOf(bodyInput, environmentInformation), bodyInput.type) : undefined;
		if(probableTarget === undefined) {
			if(maybeForRemaining) {
				bodyInput.cds ??= [];
			}
			givenInputs.push(bodyInput);
			continue;
		}
		for(const target of probableTarget) {
			graph.addEdge(bodyInput.nodeId, target.nodeId, EdgeType.Reads);
			if(alsoFrom !== undefined) {
				graph.addEdge(alsoFrom, target.nodeId, EdgeType.Reads);
			}
		}
		/* the state of the session (options, files, the working directory) may change before the next time the code runs, so it stays open */
		if(!surelyBound(probableTarget) || AmbientStateName.is(bodyInput.name)) {
			givenInputs.push(bodyInput);
		}
	}
	return givenInputs;
}

/** A loop variable read before its within-loop redefinition gets a maybe marker to that def (e.g. `x_2` may read the prior iteration's `x_1` in `for(...) { x_1 <- x_2 + 1 }`); with `environment`, this uses all defs live at loop exit, which the calls in the loop see as well (see {@link linkLoopCarriedCalls}). */
export function linkCircularRedefinitionsWithinALoop(graph: DataflowGraph, openIns: NameIdMap, outgoing: readonly IdentifierReference[], environment?: REnvironmentInformation): void {
	if(environment !== undefined) {
		const outgoingIds = new Set(outgoing.map(o => o.nodeId));
		for(const [name, targets] of openIns.entries()) {
			for(const def of environment.current.memory.get(Identifier.getName(name)) ?? []) {
				/* a definition within an argument of a call (`f(x <- x + 1)`) is made in the loop as well, if it is made at all */
				if(outgoingIds.has(def.nodeId) || DfgVertex.isVariableDefinition(graph.getVertex(def.nodeId))) {
					for(const target of targets) {
						graph.addEdge(target.nodeId, def.nodeId, EdgeType.Reads);
					}
				}
			}
		}
		linkLoopCarriedCalls(graph, environment, outgoingIds, new Set(outgoing.map(o => Identifier.getName(o.name))));
		return;
	}
	/* fallback: keep only the last definition per identifier (used when no environment is available) */
	const lastOutgoing = new Map<Identifier, IdentifierReference>();
	for(const out of outgoing) {
		if(out.name) {
			lastOutgoing.set(out.name, out);
		}
	}
	for(const [name, targets] of openIns.entries()) {
		for(const [outName, { nodeId }] of lastOutgoing) {
			if(Identifier.matches(outName, name)) {
				for(const target of targets) {
					graph.addEdge(target.nodeId, nodeId, EdgeType.Reads);
				}
			}
		}
	}
}

/** A call in a loop runs again after the rest of the body ran, so it sees what the body leaves behind as well (`environment`), and so do the free variables of the closures it calls: in `f <- function() x; for(i in 1:2) { y <- f(); x <- 2 }` the second call of `f` reads `x <- 2`. */
function linkLoopCarriedCalls(graph: DataflowGraph, environment: REnvironmentInformation, made: ReadonlySet<NodeId>, names: ReadonlySet<BrandedIdentifier | undefined>): void {
	const idMap = graph.idMap;
	for(const [id, info] of graph.verticesOfType(VertexType.FunctionCall)) {
		if(info.onlyBuiltin || info.environment?.level !== environment.level) {
			continue;
		}
		info.environment = REnvironment.append(info.environment, idMap === undefined ? environment : carriedTo(graph, info, info.environment, environment, made, names, idMap));
		for(const target of idMap === undefined ? [] : Dataflow.targetsOf(graph, id, EdgeType.Calls)) {
			const fn = graph.getVertex(target);
			if(DfgVertex.isFunctionDefinition(fn)) {
				linkFreeReads(graph, fn.subflow, target, info, idMap as AstIdMap);
			}
		}
	}
}

/** What `exit` carries into the next run for the call `info`, without the `names` the body (`made`) surely binds anew before the call: a binding the call sees that the body makes in an earlier statement, under no condition the call is not under as well. */
function carriedTo(graph: DataflowGraph, info: DataflowGraphVertexFunctionCall, atCall: REnvironmentInformation, exit: REnvironmentInformation, made: ReadonlySet<NodeId>, names: ReadonlySet<BrandedIdentifier | undefined>, idMap: AstIdMap): REnvironmentInformation {
	let carried: Environment | undefined;
	const call = idMap.get(info.id);
	for(const name of names) {
		const defs = name === undefined || exit.current.memory.get(name) === undefined ? undefined : atCall.current.memory.get(name);
		if(defs?.some(d => made.has(d.nodeId) && ControlDependency.minus(graph.getVertex(d.nodeId)?.cds ?? [], info.cds ?? []).length === 0 && RNode.precedesInBlock(idMap.get(d.nodeId), call, idMap))) {
			carried ??= exit.current.clone(false);
			carried.writableMemory.delete(name as BrandedIdentifier);
		}
	}
	return carried === undefined ? exit : { current: carried, level: exit.level };
}

/** A call in a loop runs again, so what its callee writes reaches the reads of the loop before the call as well: in `ch <- function() g <<- 2; for(i in 1:2) { s <- g; ch() }` the second `s <- g` reads `g <<- 2`. */
export function linkWritesCarriedByLoop(graph: DataflowGraph, call: NodeId, written: readonly IdentifierDefinition[], idMap: AstIdMap): void {
	let loop: RNode<ParentInformation> | undefined;
	for(let node = idMap.get(call); node !== undefined && !RFunctionDefinition.is(node); node = RNode.directParent(node, idMap)) {
		if(RLoopConstructs.is(node)) {
			loop = node;
		}
	}
	if(loop === undefined || written.length === 0) {
		return;
	}
	const byName = new Map<BrandedIdentifier, IdentifierDefinition[]>();
	for(const def of written) {
		if(def.name !== undefined) {
			const name = Identifier.getName(def.name);
			getOrSet(byName, name, () => []).push(def);
		}
	}
	const writtenAs = (name: Identifier | undefined) => name === undefined ? undefined : byName.get(Identifier.getName(name));
	for(const id of RNode.collectAllIdsWithStop(loop, RFunctionDefinition.is)) {
		const vertex = graph.getVertex(id);
		if(!DfgVertex.isUse(vertex) && !DfgVertex.isFunctionCall(vertex)) {
			continue;
		}
		for(const def of writtenAs(DfgVertex.isFunctionCall(vertex) ? vertex.name : NodeId.recoverBareName(id, idMap)) ?? []) {
			graph.addEdge(id, def.nodeId, EdgeType.Reads);
			if(DfgVertex.isFunctionCall(vertex)) {
				for(const fn of getAllLinkedFunctionDefinitions(new Set([def.nodeId]), graph)[0]) {
					graph.addEdge(id, fn.id, EdgeType.Calls);
				}
			}
		}
		for(const target of DfgVertex.isFunctionCall(vertex) ? Dataflow.targetsOf(graph, id, EdgeType.Calls) : []) {
			const fn = graph.getVertex(target);
			for(const ingoing of DfgVertex.isFunctionDefinition(fn) ? fn.subflow.in : []) {
				for(const def of writtenAs(ingoing.name) ?? []) {
					graph.addEdge(ingoing.nodeId, def.nodeId, EdgeType.DefinedByOnCall);
					graph.addEdge(id, def.nodeId, EdgeType.DefinesOnCall);
				}
			}
		}
	}
}

function addControlDependency(holder: { cds?: readonly ControlDependency[] | undefined }, cd: ControlDependency): boolean {
	if(holder.cds?.some(c => c.id === cd.id)) {
		return false;
	}
	holder.cds = [...holder.cds ?? [], cd];
	return true;
}

/** Reapplies the loop exit points' control dependencies to the given identifier references. */
export function reapplyLoopExitPoints(exits: readonly ExitPoint[], references: readonly IdentifierReference[], graph: DataflowGraph): void {
	const exitCds = exits.flatMap(e => e.cds?.map(negateControlDependency))
		.filter(isNotUndefined)
		.map(cd => ({ ...cd, byIteration: true }));
	const seenRefs = new Set<NodeId>();
	for(const ref of references) {
		if(seenRefs.has(ref.nodeId)) {
			continue;
		}
		seenRefs.add(ref.nodeId);
		for(const cd of exitCds) {
			if(!addControlDependency(ref, cd)) {
				continue;
			}
			const vertex = graph.getVertex(ref.nodeId);
			if(vertex) {
				addControlDependency(vertex, cd);
			}
		}
	}
}

/** An access of an environment one of `refs` is bound to in `environment` reads its field: `function(i) e$a`, and the call reads what the environment holds, as that of a named function does (see {@link readEnvironmentContents}): `function(i) rd(e)`. */
function bindAccessedFields(refs: readonly IdentifierReference[], environment: REnvironmentInformation, graph: DataflowGraph, idMap: AstIdMap, call: NodeId): void {
	for(const ref of refs) {
		for(const holder of (ref.name === undefined ? undefined : Resolve.byNameAndType(ref.name, environment, ReferenceType.Variable)?.filter(hasEnvState)) ?? []) {
			bindAccessedField(graph, ref.nodeId, holder.envState, idMap, call);
			readEnvironmentContents(graph, call, holder);
		}
	}
}

/**
 * The open references a function definition still carries into its closure.
 * @helper api
 */
export const ClosureRefs = {
	name: 'ClosureRefs',
	/** Resolves the open ingoing references of a definition called anonymously at `callId` against `environment`, links what resolves, and leaves only the references that stay open. */
	resolveOpenIngoing(this: void, graph: DataflowGraph, callId: NodeId, definition: DataflowGraphVertexFunctionDefinition, environment: REnvironmentInformation): void {
		if(graph.idMap !== undefined) {
			bindAccessedFields(definition.subflow.in, environment, graph, graph.idMap, callId);
			/* what the closure writes into an environment a free variable holds is written by this call, as for a named call (see linkFreeReads) */
			for(const ingoing of definition.subflow.in) {
				for(const def of ingoing.name === undefined ? [] : Resolve.byNameAndType(ingoing.name, environment, ingoing.type) ?? []) {
					if(hasEnvState(def) && !NodeId.isBuiltIn(def.nodeId) && !definition.subflow.graph.has(def.nodeId)) {
						linkFieldWritesOnCall(graph, callId, definition.id, ingoing.nodeId, def.nodeId, def.envState, graph.idMap);
						readEnvironmentContents(graph, callId, def);
					}
				}
			}
		}
		definition.subflow.in = linkInputs(definition.subflow.in, environment, [], graph, false, callId);
	}
} as const;

/** The field an access names, if it is written out: `x$f`, `x[["f"]]`, or `x[[2]]`, which is how a list records its positional entries. */
export function accessedFieldName(fieldNode: RNode<ParentInformation> | undefined, treatIndicesAsString: boolean | undefined): string | undefined {
	if(RString.is(fieldNode)) {
		return fieldNode.content.str;
	} else if(treatIndicesAsString) {
		return fieldNode?.lexeme === undefined ? undefined : RString.unquote(fieldNode.lexeme);
	}
	return RNumber.is(fieldNode) && !fieldNode.content.complexNumber && Number.isInteger(fieldNode.content.num) && fieldNode.content.num > 0
		? String(fieldNode.content.num) : undefined;
}

/** Adds the definitions `found` to what the lookup `lookup` finds where it is written, or when `call` runs it, see {@link DataflowGraphVertexFunctionCall#found} and {@link DataflowGraphVertexFunctionCall#foundOnCall}. */
export function recordFound(graph: DataflowGraph, lookup: NodeId, found: readonly NodeId[], call?: NodeId): void {
	const vertex = graph.getVertex(lookup);
	if(found.length === 0 || !DfgVertex.isFunctionCall(vertex)) {
		return;
	} else if(call === undefined) {
		vertex.found = vertex.found === undefined ? found : uniqueArrayMerge(vertex.found, found);
		return;
	}
	const known = (vertex.foundOnCall ??= new Map()).get(call);
	vertex.foundOnCall.set(call, known === undefined ? found : uniqueArrayMerge(known, found));
}

/** Links the access at `accessId` to the `fieldDefs` it reaches; a function held in a field is what the access returns, and so may be a field of unknown kind, like the `read.csv` of `assign("f", read.csv, envir = e)`. */
export function linkFieldReads(graph: DataflowGraph, accessId: NodeId, fieldDefs: readonly IdentifierDefinition[] | undefined, returnsFunctions: boolean, call?: NodeId): void {
	recordFound(graph, accessId, fieldDefs?.map(d => d.nodeId).filter(d => !NodeId.isBuiltIn(d)) ?? [], call);
	for(const fd of fieldDefs ?? []) {
		graph.addEdge(accessId, fd.nodeId, EdgeType.Reads);
		/* a parameter is defined by its parameter node, which has no vertex */
		if(fd.definedAt !== undefined && fd.definedAt !== fd.nodeId && fd.type !== ReferenceType.Parameter) {
			graph.addEdge(accessId, fd.definedAt, EdgeType.Reads);
		}
		if(returnsFunctions && (fd.type & (ReferenceType.Function | ReferenceType.Unknown)) !== 0) {
			graph.addEdge(accessId, fd.nodeId, EdgeType.Returns);
		}
	}
}

const AssignFormals: readonly BrandedIdentifier[] = ['x', 'value', 'pos', 'envir', 'inherits', 'immediate'];

/** The call writing a field into the environment the symbol `readId` holds: `x$f <- v` (its replacement call) or `assign("f", v, envir = x)`. */
function fieldAssignmentOf(readId: NodeId, idMap: AstIdMap): NodeId | undefined {
	const read = idMap.get(readId);
	const access = read === undefined ? undefined : RNode.directParent(read, idMap);
	/* `assign("f", v, envir = x)` writes into `x` as well */
	const call = access === undefined ? undefined : RNode.directParent(access, idMap);
	if(RFunctionCall.isNamed(call, 'assign')) {
		const bound = FunctionSemantics.call.match.toNames(call.arguments, AssignFormals);
		if(access === bound.get('envir') || access === bound.get('pos')) {
			return call.info.id;
		}
	}
	if(!RAccess.is(access) || access.accessed.info.id !== readId) {
		return undefined;
	}
	/* `x$f[[k]] <- v` writes the field `f` as well */
	let target: RNode<ParentInformation> = access;
	let assign = call;
	while(RAccess.is(assign) && assign.accessed.info.id === target.info.id) {
		target = assign;
		assign = RNode.directParent(assign, idMap);
	}
	/* the replacement call `$<-` carries the id of the access it writes through */
	return RBinaryOp.assignment(assign)?.target.info.id === target.info.id ? access.info.id : undefined;
}

function accessOf(readId: NodeId, idMap: AstIdMap): RAccess<ParentInformation> | undefined {
	const read = idMap.get(readId);
	const access = read === undefined ? undefined : RNode.directParent(read, idMap);
	return RAccess.is(access) && access.accessed.info.id === readId ? access : undefined;
}

/** An access `x$f` written where `x` was still open reads the field of whatever `x` is bound to once that binding is known, so binding the read at `readId` to a definition holding `envState` links the access to that field. */
export function bindAccessedField(graph: DataflowGraph, readId: NodeId, envState: REnvironmentInformation, idMap: AstIdMap, call?: NodeId): void {
	const access = accessOf(readId, idMap);
	if(access !== undefined) {
		linkFieldReads(graph, access.info.id, fieldBoundIn(access, envState), true, call);
	}
}

/** What `envState` binds the field to that `access` names. */
function fieldBoundIn(access: RAccess<ParentInformation> | undefined, envState: REnvironmentInformation): readonly IdentifierDefinition[] | undefined {
	const field = access && accessedFieldName(RArgument.valueOf(access.access[0]), RAccess.isNamed(access));
	return field ? envState.current.memory.get(field) : undefined;
}

/** The factory that creates and returns only `closure`, calling only known built-ins and not reflecting on its frame, with the names its frame binds. */
function factoryOf(closure: DataflowGraphVertexFunctionDefinition, graph: DataflowGraph, known: BuiltInLookup, idMap: AstIdMap): { readonly factory: NodeId, readonly locals: ReadonlySet<BrandedIdentifier> } | undefined {
	const id = RNode.strictlyEnclosingFunction(closure.id, idMap);
	const factory = id === undefined ? undefined : graph.getVertex(id);
	if(!DfgVertex.isFunctionDefinition(factory) || factory.exitPoints.length === 0 || !factory.exitPoints.every(e => e.nodeId === closure.id)
		|| FunctionSemantics.frameReflection(factory, graph, { known }) !== 0) {
		return undefined;
	}
	const locals = new Set<BrandedIdentifier>();
	for(const node of factory.subflow.graph) {
		const vertex = graph.getVertex(node);
		if(node === closure.id || closure.subflow.graph.has(node)) {
			continue;
		} else if(DfgVertex.isFunctionDefinition(vertex) || (DfgVertex.isFunctionCall(vertex) && (!vertex.onlyBuiltin || graph.unknownSideEffects.has(NodeId.normalize(node))))
			|| Dataflow.superAssigns(graph, node)) {
			return undefined;
		} else if(DfgVertex.isVariableDefinition(vertex)) {
			locals.add(NodeId.recoverBareName(node, idMap) ?? '');
		}
	}
	for(const param of Object.keys(factory.params)) {
		locals.add(NodeId.recoverBareName(NodeId.normalize(param), idMap) ?? '');
	}
	return { factory: factory.id, locals };
}

/** The factory calls whose closure `call` may run, `undefined` if it may run one created any other way. */
function instancesOf(call: NodeId, closure: NodeId, factory: NodeId, graph: DataflowGraph): readonly NodeId[] | undefined {
	if(!Dataflow.hasEdge(graph, call, closure, EdgeType.Calls)) {
		return undefined;
	}
	const instances = ClosureFrames.instancesOf(graph, call);
	return instances?.every(created => {
		const callees = Dataflow.targetsOf(graph, created, EdgeType.Calls);
		return callees.length === 1 && callees[0] === factory;
	}) ? instances : undefined;
}

/** A closure's `<<-` into its factory frame is seen only by calls of closures from the same factory call, so such calls depend on each other instead. */
export function separateClosureInstances(graph: DataflowGraph, known: BuiltInLookup): void {
	const idMap = graph.idMap;
	if(idMap === undefined) {
		return;
	}
	for(const [closure, vertex] of graph.verticesOfType(VertexType.FunctionDefinition)) {
		/* only a closure writing with `<<-` can share state */
		const superAssignments = vertex.subflow.graph.values().filter(id => Dataflow.superAssigns(graph, id)).toArray();
		const found = superAssignments.length === 0 ? undefined : factoryOf(vertex, graph, known, idMap);
		if(found === undefined) {
			continue;
		}
		const writes = superAssignments.flatMap(id => Dataflow.targetsOf(graph, id, EdgeType.Returns)).filter(target => {
			const name = idMap.get(target);
			return RSymbol.is(name) && found.locals.has(Identifier.getName(name.content));
		});
		/* someone outside the closure seeing the write would see it for every instance */
		const seenOutside = (write: NodeId) => Dataflow.sourcesOf(graph, write, ~ControlFlowEdgeTypes).some(from => !vertex.subflow.graph.has(from));
		if(writes.length === 0 || writes.some(seenOutside)) {
			continue;
		}
		const calls = new Map<NodeId, readonly NodeId[] | undefined>();
		for(const call of writes.flatMap(w => Dataflow.targetsOf(graph, w, EdgeType.SideEffectOnCall))) {
			calls.set(call, instancesOf(call, closure, found.factory, graph));
		}
		if(new Set([...calls.values()].flatMap(i => i ?? [])).size < 2) {
			continue;
		}
		for(const write of writes) {
			for(const call of calls.keys()) {
				graph.removeEdgeType(write, call, EdgeType.SideEffectOnCall);
			}
		}
		for(const [call, instances] of calls) {
			for(const [other, others] of calls) {
				if(other !== call && (instances === undefined || others === undefined || instances.some(i => others.includes(i)))) {
					graph.addEdge(call, other, EdgeType.Reads);
				}
			}
		}
	}
}
