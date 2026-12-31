import { uniqueArray } from '../../../../../../util/collections/arrays';
import { isNotUndefined } from '../../../../../../util/assert';
import { type DataflowGraph, FunctionArgument } from '../../../../../graph/graph';
import { EdgeChanges } from '../../../../../graph/graph-view';
import {
	type DataflowGraphVertexFunctionCall,
	type DataflowGraphVertexFunctionDefinition,
	DfgVertex,
	VertexType
} from '../../../../../graph/vertex';
import { DfEdge, EdgeType } from '../../../../../graph/edge';
import { NodeId } from '../../../../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { EnvType, type Environment, REnvironment, type REnvironmentInformation } from '../../../../../environments/environment';
import type { FlowrAnalyzerContext } from '../../../../../../project/context/flowr-analyzer-context';
import { attachExportVertex, attachLibrary } from './built-in-library';
import {
	type NamedInGraphIdentifierDefinition,
	type BrandedIdentifier,
	type BrandedNamespace,
	type IdentifierDefinition,
	type IdentifierReference,
	Identifier,
	ReferenceType
} from '../../../../../environments/identifier';
import { Frame, type MemoryView } from '../../../../../environments/frame-memory';
import { RLoopConstructs, RNode } from '../../../../../../r-bridge/lang-4.x/ast/model/model';
import { RProject } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-project';
import { ProgramOrder } from '../../../../program-order';
import { Resolve } from '../../../../../environments/resolve-helper';
import { BuiltInProcName } from '../../../../../environments/built-in-proc-name';
import { drawingWritesDevice, hiddenSideEffects, reachesBuiltInLate, readsOfHiddenBuiltIn, writesOfHiddenBuiltIn } from './built-in-ambient-state';
import { DefaultMap, getOrSet, memoize } from '../../../../../../util/collections/defaultmap';
import { Dataflow } from '../../../../../graph/df-helper';
import { type AmbientFamily, AmbientStateName, GraphicsDevices, OutputSinks } from '../../../../../environments/ambient-state-name';
import { AmbientAccess, AmbientAccessKind } from '../../../../../graph/ambient-access';
import { BuiltInIndex, callFnProps, fnSignature, packageOfFunction, queryFnProps } from '../../../../../environments/query-fn-props';
import { ArgProp, type BuiltInFnInfo, CallProp, FnSig, SemanticCallTag } from '../../../../../environments/built-in-props';
import { FunctionSemantics } from '../../../../../fn/function-semantics';
import { Ternary } from '../../../../../../util/logic';
import { type DataflowInformation, ControlDependency, ExitPointType, happensInEveryBranch } from '../../../../../info';
import { closure, ReachSummaries } from '../../../../../../util/fixpoint';
import { Monoid } from '../../../../../../util/monoid';
import { Relation } from '../../../../../../util/collections/relation';
import { RSymbol } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import type { AstIdMap, ParentInformation } from '../../../../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import { RExpressionList } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-expression-list';
import { RIfThenElse } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-if-then-else';
import { RBinaryOp } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-binary-op';
import { RArgument } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { RRole } from '../../../../../../r-bridge/lang-4.x/ast/model/processing/role';
import { EmptyArgument, RFunctionCall } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { linkCallToFunctions, linkCallToDefinitions, memoizeByEdges } from '../../../../linker';
import { functionsHeldBy, type NameIndex } from '../deferred';
import { NodeValue } from '../../../../../eval/resolve/node-value';
import { bindsOutside } from '../../../../../fn/frame-reflection';
import { RValue } from '../../../../../eval/values/r-value';
import { RFunctionDefinition } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';
import { RParameter } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-parameter';
import { removedNameOf } from '../../../../../environments/removal-marker';
import { baseRExportOwner, isBaseRPackage } from '../../../../../../util/r-base-packages';
import { limits } from '../../../../../limits';

/**
 * Computes, for every function-definition vertex `F`, `summary(F) = own(F)` unioned with `summary(G)` over every transitive callee `G`.
 * @useInstead {@link Dataflow.sideEffects.callGraphSummaries}
 */
export function computeCallGraphSummaries<T>(this: void, graph: DataflowGraph, own: (id: NodeId, fdef: DataflowGraphVertexFunctionDefinition) => Iterable<T>): Relation<NodeId, T> {
	return foldCallGraph(graph, Monoid.set<T>(), (id, fdef) => new Set(own(id, fdef)));
}

/**
 * Computes, for every function-definition vertex `F`, what `F` and every function it transitively calls contribute together.
 * @useInstead {@link Dataflow.sideEffects.foldCallGraph}
 */
export function foldCallGraph<M>(this: void, graph: DataflowGraph, monoid: Monoid<M>, own: (id: NodeId, fdef: DataflowGraphVertexFunctionDefinition) => M): Map<NodeId, M> {
	const summaries = new ReachSummaries<NodeId, M>(id => {
		const vertex = graph.getVertex(id);
		if(!DfgVertex.isFunctionDefinition(vertex)) {
			return [];
		}
		/* an exit hook (`on.exit(expr)`) runs as part of the function */
		return Dataflow.callsIn(vertex, graph).flatMap(([node]) => Dataflow.calleeIdsOf(graph, node)).toArray().concat(vertex.subflow.hooks.map(h => h.id));
	}, id => {
		const vertex = graph.getVertex(id);
		return DfgVertex.isFunctionDefinition(vertex) ? own(id, vertex) : undefined;
	}, monoid);
	return new Map(graph.verticesOfType(VertexType.FunctionDefinition).map(([id]) => [id, summaries.of(id)]));
}

/** What the recorded calls of each function and of those it calls access of the global state, which unlike {@link ambientAccessOfFunctions} leaves out what they draw and bind. */
function stateAccessOfFunctions(graph: DataflowGraph): ReadonlyMap<NodeId, AmbientAccess> {
	return foldCallGraph(graph, AmbientAccess.monoid, (_, { subflow }) => Monoid.fold(AmbientAccess.monoid, [...subflow.graph].map(id => graph.ambientAccessOf(id) ?? AmbientAccess.empty)));
}

/** Whether the definition may bind the name outside of the frame it is written in: `y <<- 1`, `assign("y", 1, envir = e)`. */
function mayBindElsewhere(id: NodeId, graph: DataflowGraph, ctx: FlowrAnalyzerContext): boolean {
	return DfgVertex.isVariableDefinition(graph.getVertex(id)) && Dataflow.targetsOf(graph, id, EdgeType.DefinedBy).some(by => {
		const call = graph.getVertex(by);
		const info = DfgVertex.isFunctionCall(call) ? ctx.env.builtInFunctionOf(call.name)?.config : undefined;
		return DfgVertex.isFunctionCall(call) && ((info?.props ?? 0) & CallProp.Scope) !== 0 && bindsOutside(call, info, graph);
	});
}

/** The writes each function and those it calls make outside of their own frame, by name, also those they overwrite before they return (`y <<- 1; force(x); y <<- 2`). */
function writesElsewhereOf(graph: DataflowGraph, idMap: AstIdMap, ctx: FlowrAnalyzerContext): (fn: NodeId, name: BrandedIdentifier) => readonly NodeId[] {
	let summary: ReturnType<typeof computeCallGraphSummaries<NodeId>> | undefined;
	const byName = memoize((fn: NodeId): ReadonlyMap<BrandedIdentifier | undefined, readonly NodeId[]> => {
		summary ??= computeCallGraphSummaries(graph, (_, { subflow }) => subflow.graph.values().filter(id => mayBindElsewhere(id, graph, ctx)));
		return Map.groupBy(summary.get(fn) ?? [], id => NodeId.recoverBareName(id, idMap));
	});
	return (fn, name) => byName(fn).get(name) ?? [];
}

/** A promise reads the state at the point it is forced, which is wherever the callee first needs it: after the call wrote what the promise reads (`g <- function(b) { x <<- 1; b }; g(x)`), after another argument did (`f(n, n <- 4)`), or, once a closure captured its parameter, after the call returned (`mk <- function(a) function() a`). */
export function linkPromisesToWritesOfCall(this: void, graph: DataflowGraph, ctx: FlowrAnalyzerContext): void {
	const idMap = graph.idMap;
	if(idMap === undefined) {
		return;
	}
	const nameOf = (id: NodeId) => NodeId.recoverBareName(id, idMap);
	/* a write may name its target with a string (`assign("y", 5)`), a call changing other state binds no variable (`par(mar = m)`) */
	const boundBy = (id: NodeId) => DfgVertex.isVariableDefinition(graph.getVertex(id)) ? nameOf(id) : undefined;
	let outlives: ((parameter: NodeId) => boolean) | undefined;
	const definedAfter = definitionsAfter(graph, idMap);
	const methods = methodsByGeneric(graph);
	/* a function or method of it defined after the call changes what the same code evaluates to from then on */
	const runBy = (name: BrandedIdentifier) => [name].concat(methods.get(name) ?? []);
	let forcing: ((holder: NodeId, inner: NodeId) => Ternary) | undefined;
	const outlivesCall = (parameter: NodeId) => {
		/* resolving the condition of each branch to a constant would cost a value resolution per branch */
		forcing ??= FunctionSemantics.promiseForcing(graph, { ctx, constantBranches: false });
		outlives ??= promiseOutlivesCall(graph, idMap, forcing);
		return outlives(parameter);
	};
	const keepForced = keepForcedBefore(graph, idMap);
	const callsOfPromise = callsOfPromises(graph);
	const writesElsewhere = writesElsewhereOf(graph, idMap, ctx);
	let order: PromiseOrder | undefined;
	const held: NameIndex['held'] = new Map();
	let functions: ReadonlyMap<NodeId, AmbientAccess> | undefined;
	/* a script calls the same few package functions over and over, and decoding a signature costs */
	const signatureOf = Identifier.memoize(name => packageSignatureOf(name, ctx));
	/* the global state a closure changes while it runs, which a promise it forces may see */
	function changedBy(fns: readonly NodeId[]) {
		functions ??= stateAccessOfFunctions(graph);
		return fns.map(fn => functions?.get(fn) ?? AmbientAccess.empty);
	}
	for(const [id, vertex] of graph.verticesOfType(VertexType.FunctionCall)) {
		/* a function of a package flowR has no body for forces its arguments as its signature states, see `keptPromisesOfPackageCall` */
		const kept = Dataflow.targetsOf(graph, id, EdgeType.Calls).some(t => !NodeId.isBuiltIn(t) && DfgVertex.isFunctionDefinition(graph.getVertex(t)))
			? undefined : keptPromisesOfPackageCall(graph, vertex, signatureOf);
		if(kept === false) {
			continue;
		}
		/* the function `do.call` or `sapply` is handed stands for its call */
		const isHandedOver = !RFunctionCall.is(idMap.get(id)) && !RBinaryOp.is(idMap.get(id));
		const args = vertex.args.filter(FunctionArgument.isNotEmpty).map(a => ({ ids: writtenInArgument(a.nodeId, id, graph, idMap), at: a.nodeId }));
		/* the writes by their name and the argument they are in, if any */
		const writes = new DefaultMap<BrandedIdentifier, Map<ReadonlySet<NodeId> | undefined, NodeId[]>>(() => new Map());
		function write(name: BrandedIdentifier | undefined, def: NodeId, within?: ReadonlySet<NodeId>) {
			if(name !== undefined) {
				getOrSet(writes.get(name), within, () => []).push(def);
			}
		}
		for(const def of Dataflow.sourcesOf(graph, id, EdgeType.SideEffectOnCall)) {
			write(boundBy(def), def);
		}
		for(const { ids } of args) {
			for(const node of ids) {
				write(boundBy(node), node, ids);
			}
		}
		const closures = kept === undefined ? Dataflow.calleeIdsOf(graph, id).filter(t => !NodeId.isBuiltIn(t)) : [];
		for(const { ids } of closures.length > 0 ? args : []) {
			linkAmbientReadsToWrites(graph, ids, () => changedBy(closures));
		}
		const laterDefinitionsOf = memoize((name: BrandedIdentifier) => definedAfter(id, name));
		/* what a closure writes under a name and overwrites again, as it may force the promise in between */
		const overwritten = memoize((name: BrandedIdentifier) => {
			const last = writes.get(name).get(undefined) ?? [];
			return last.length === 0 ? [] : closures.flatMap(fn => writesElsewhere(fn, name)).filter(w => !last.includes(w));
		});
		/* what the call and the code after it write under a name, the same list for every read of it */
		const changesOf = memoize((name: BrandedIdentifier) => (writes.get(name).get(undefined) ?? []).concat(overwritten(name), laterDefinitionsOf(name)));
		for(const { ids, at } of args) {
			/* a promise the package function surely forces sees nothing defined after the call */
			const forcedInCall = kept?.has(at) === false;
			/* whether the promise may be forced after the call, asked only once a read has a later definition to see */
			let late: boolean | undefined;
			const outlived = () => {
				late ??= kept === undefined ? Dataflow.targetsOf(graph, at, EdgeType.DefinesOnCall).some(outlivesCall) && forcing?.(id, at) !== Ternary.Always : kept.has(at);
				return late;
			};
			let bound: readonly NodeId[] | undefined;
			let evaluatesTo: ReadonlySet<NodeId> | undefined;
			const read = new Set<BrandedIdentifier>();
			const parameters = () => bound ??= Dataflow.targetsOf(graph, at, EdgeType.DefinesOnCall);
			for(const node of ids) {
				const inner = graph.getVertex(node);
				const called = DfgVertex.isFunctionCall(inner) ? runBy(Identifier.getName(inner.name)) : [];
				/* the call may replace the function before it forces the promise calling it (`f <- function(x) { g <<- h; x }; f(g())`) */
				const replaced = called.flatMap(n => writes.get(n).entries().filter(([within]) => within !== ids).flatMap(([, defs]) => defs).toArray().concat(overwritten(n)));
				if(replaced.length > 0) {
					for(const def of replaced) {
						graph.addEdge(node, def, EdgeType.Reads);
					}
					linkCallToFunctions(graph, node, functionsHeldBy(replaced, graph, held), idMap);
					for(const n of called) {
						read.add(n);
					}
				}
				const newMethods = forcedInCall ? [] : called.flatMap(n => definedAfter(id, n));
				if(newMethods.length > 0) {
					if(outlived()) {
						for(const method of newMethods) {
							graph.addEdge(node, method, EdgeType.Reads);
						}
						linkCallToFunctions(graph, node, functionsHeldBy(newMethods, graph, held), idMap);
						bound = undefined;
					}
					if(kept === undefined) {
						keepForced(parameters(), []);
					}
				}
				const name = DfgVertex.isUse(inner) ? nameOf(node) : undefined;
				if(name === undefined) {
					continue;
				}
				for(const [within, defs] of writes.get(name)) {
					for(const def of within === ids ? [] : defs) {
						graph.addEdge(node, def, EdgeType.Reads);
					}
				}
				for(const def of overwritten(name)) {
					graph.addEdge(node, def, EdgeType.Reads);
				}
				const after = forcedInCall ? [] : laterDefinitionsOf(name);
				if(after.length > 0 && outlived()) {
					for(const def of after) {
						graph.addEdge(node, def, EdgeType.Reads);
					}
					/* only a name the argument evaluates to, not one it mentions, is what the calls of the parameter run */
					if((evaluatesTo ??= closure([at, RArgument.valueOf(idMap.get(at))?.info.id ?? at], n => Dataflow.targetsOf(graph, n, EdgeType.Returns))).has(node)) {
						linkCallsOfPromise(graph, parameters().flatMap(callsOfPromise), after, held);
					}
				}
				read.add(name);
				/* `do.call(f, list(y))` evaluates what it hands on before */
				if(!isHandedOver) {
					(order ??= new PromiseOrder(graph, idMap)).settle(id, at, node, name);
				}
			}
			const changes = kept === undefined ? read.values().flatMap(changesOf).toArray() : [];
			if(changes.length > 0) {
				keepForced(parameters(), changes);
			}
		}
	}
	const writtenBy = memoize((fn: NodeId) => Dataflow.sourcesOf(graph, fn, EdgeType.Calls).flatMap(c => Dataflow.sourcesOf(graph, c, EdgeType.SideEffectOnCall)));
	for(const [fn] of graph.verticesOfType(VertexType.FunctionDefinition)) {
		const definition = idMap.get(fn);
		for(const parameter of RFunctionDefinition.is(definition) ? definition.parameters : []) {
			if(parameter.defaultValue === undefined) {
				continue;
			}
			const reads = RNode.collectAllIds(parameter.defaultValue);
			linkAmbientReadsToWrites(graph, reads, () => changedBy([fn]));
			for(const read of reads) {
				const name = DfgVertex.isUse(graph.getVertex(read)) ? nameOf(read) : undefined;
				if(name !== undefined) {
					/* the body may call a function writing it before it forces the default, unless the function binds the name itself */
					const own = Dataflow.targetsOf(graph, read, EdgeType.Reads).some(t => DfgVertex.isVariableDefinition(graph.getVertex(t)) && RNode.strictlyEnclosingFunction(t, idMap) === fn && !mayBindElsewhere(t, graph, ctx));
					const last = own ? [] : writtenBy(fn).filter(w => boundBy(w) === name);
					const changes = last.length === 0 ? last : last.concat(writesElsewhere(fn, name));
					for(const write of changes) {
						graph.addEdge(read, write, EdgeType.Reads);
					}
					(order ??= new PromiseOrder(graph, idMap)).settleDefault(fn, parameter.name.info.id, read, name);
					/* a closure keeping the parameter may force the default after the call (`function(z = y) function() z`) */
					const later = own ? [] : Dataflow.sourcesOf(graph, fn, EdgeType.Calls).flatMap(c => definedAfter(c, name));
					const after = later.length > 0 && outlivesCall(parameter.name.info.id) ? later : [];
					for(const def of after) {
						graph.addEdge(read, def, EdgeType.Reads);
					}
					keepForced([parameter.name.info.id], changes.concat(after));
				}
			}
		}
	}
}

/** All that is written in the argument `arg` of `call`, with what its calls hand on without it being written as such (`get("x")` the name `x`, `Vectorize(f)` a function of its own). */
function writtenInArgument(arg: NodeId, call: NodeId, graph: DataflowGraph, idMap: AstIdMap): ReadonlySet<NodeId> {
	const node = idMap.get(arg);
	const ids = new Set(RNode.collectAllIds(node?.info.parent === call ? node : RNode.iterateParents(node, idMap).find(p => p.info.parent === call) ?? node));
	for(const id of ids) {
		const inner = graph.getVertex(id);
		for(const handed of DfgVertex.isFunctionCall(inner) ? inner.args : []) {
			if(FunctionArgument.isNotEmpty(handed)) {
				ids.add(handed.nodeId);
			}
		}
	}
	return ids;
}

/** The calls of a parameter by its name, looked up again only once the reads of the parameter changed. */
function callsOfPromises(graph: DataflowGraph): (parameter: NodeId) => readonly NodeId[] {
	const changes = graph.view(EdgeChanges);
	const known = new Map<NodeId, { readonly version: number, readonly calls: readonly NodeId[] }>();
	return parameter => {
		const version = changes.ofReadsInto(parameter);
		let entry = known.get(parameter);
		if(entry?.version !== version) {
			const name = NodeId.recoverBareName(parameter, graph.idMap);
			known.set(parameter, entry = { version, calls: Dataflow.sourcesOf(graph, parameter, EdgeType.Reads).filter(read => {
				const call = graph.getVertex(read);
				return DfgVertex.isFunctionCall(call) && Identifier.getName(call.name) === name;
			}) });
		}
		return entry.calls;
	};
}

/** A function promised to a parameter is looked up when forced, so the `calls` of the parameter may run what is defined by then */
function linkCallsOfPromise(graph: DataflowGraph, calls: readonly NodeId[], definitions: readonly NodeId[], held: NameIndex['held']): void {
	if(calls.length > 0) {
		for(const fn of functionsHeldBy(definitions, graph, held)) {
			for(const call of calls) {
				graph.addEdge(call, fn.id, EdgeType.Calls);
			}
		}
	}
}

/** The reads of a parameter and of those whose defaults read it, by the function they are in, with how often reads of each of these were added by then. */
interface ParameterReads {
	readonly byFunction: ReadonlyMap<NodeId | undefined, readonly NodeId[]>
	readonly versions:   ReadonlyMap<NodeId, number>
	/** the parameters its reads are handed on to, as of the {@link EdgeChanges#ofBindings} */
	handedOn?:           { readonly to: readonly NodeId[], readonly version: number }
}

/** A promise keeps the value it was forced with, so reads of the parameter after what it reads changed need the statement forcing it: `function(x) { force(x); y <<- 5; x }`. */
function keepForcedBefore(graph: DataflowGraph, idMap: AstIdMap): (parameters: readonly NodeId[], writes: readonly NodeId[]) => void {
	const changes = graph.view(EdgeChanges);
	/* what the closures keep does not depend on the call */
	const closuresLinked = new Set<NodeId>();
	/* most calls hand their arguments on to the same parameters, whose reads hardly change */
	const known = new Map<NodeId, ParameterReads>();
	/* the changes the reads of a parameter in one function are linked for already, as many calls share both */
	const settled = new WeakMap<readonly NodeId[], Set<NodeId>>();
	/* per write, itself and the calls running it by the function they are in, as of the bindings they were asked with */
	const changesOf = new Map<NodeId, ReadonlyMap<NodeId | undefined, readonly NodeId[]>>();
	let changesAsOf = changes.ofBindings();

	function keep(read: NodeId, force: NodeId | undefined): void {
		if(force !== undefined && !RNode.isWithin(read, force, idMap)) {
			graph.addEdge(read, force, EdgeType.Reads);
		}
	}

	/** The statement of the function `within` that is the first to hold one of its `reads`. */
	function statementForcing(within: NodeId | undefined, reads: readonly NodeId[]): RNode<ParentInformation> | undefined {
		const reader = within === undefined ? undefined : idMap.get(within);
		const statements = !RFunctionDefinition.is(reader) ? [] : RExpressionList.is(reader.body) ? reader.body.children : [reader.body];
		return statements.find(s => reads.some(r => RNode.isWithin(r, s.info.id, idMap)));
	}

	function readsOf(parameter: NodeId, fn: NodeId | undefined): ParameterReads {
		const before = known.get(parameter);
		if(before?.versions.entries().every(([p, version]) => changes.ofReadsInto(p) === version)) {
			return before;
		}
		/* a default reading the parameter (`function(x, y = x)`) forces it with its own, and a closure may keep either */
		const forcedWith = closure([parameter], p => Dataflow.sourcesOf(graph, p, EdgeType.Reads).map(r => RRole.parameterDefaultedBy(r, idMap)).filter(isNotUndefined));
		const reads = forcedWith.values().flatMap(p => Dataflow.sourcesOf(graph, p, EdgeType.Reads));
		const byFunction = Map.groupBy(reads, r => RNode.strictlyEnclosingFunction(r, idMap));
		const read: ParameterReads = { byFunction, versions: new Map(forcedWith.values().map(p => [p, changes.ofReadsInto(p)])) };
		known.set(parameter, read);
		const captured = byFunction.entries().filter(([within]) => within !== fn).flatMap(([, others]) => others).toArray();
		const forcing = captured.length === 0 ? undefined : statementForcing(fn, byFunction.get(fn) ?? []);
		for(const r of captured) {
			keep(r, forcing?.info.id);
		}
		return read;
	}

	/** What the reads in `fn` hand the parameter on to (`function(w) mk(w)`), whatever takes it forces and keeps it. */
	function handedOnTo(reads: ParameterReads, fn: NodeId): readonly NodeId[] {
		const version = changes.ofBindings();
		if(reads.handedOn?.version !== version) {
			const to = (reads.byFunction.get(fn) ?? []).flatMap(read => [read, idMap.get(read)?.info.parent ?? read]).flatMap(r => Dataflow.targetsOf(graph, r, EdgeType.DefinesOnCall));
			reads.handedOn = { to, version };
		}
		return reads.handedOn.to;
	}

	function changesIn(within: NodeId, writes: readonly NodeId[]): NodeId[] {
		if(changesAsOf !== changes.ofBindings()) {
			changesOf.clear();
			changesAsOf = changes.ofBindings();
		}
		return writes.flatMap(write => getOrSet(changesOf, write, () =>
			Map.groupBy([write].concat(Dataflow.targetsOf(graph, write, EdgeType.SideEffectOnCall)), w => RNode.strictlyEnclosingFunction(w, idMap))
		).get(within) ?? []);
	}

	return (parameters, writes) => {
		const seen = writes.length === 0 ? closuresLinked : new Set<NodeId>();
		const todo = [...parameters];
		for(let parameter = todo.pop(); parameter !== undefined; parameter = todo.pop()) {
			const fn = seen.has(parameter) ? undefined : RRole.functionOfParameter(parameter, idMap);
			seen.add(parameter);
			if(fn === undefined || !RFunctionDefinition.is(idMap.get(fn))) {
				continue;
			}
			const reads = readsOf(parameter, fn);
			const readsIn = reads.byFunction;
			for(const p of handedOnTo(reads, fn)) {
				todo.push(p);
			}
			for(const [within, own] of readsIn) {
				if(within === undefined) {
					continue;
				}
				const done = getOrSet(settled, own, () => new Set<NodeId>());
				const open = changesIn(within, writes).filter(w => !done.has(w));
				const forcing = open.length === 0 ? undefined : statementForcing(within, own);
				for(const id of open) {
					done.add(id);
					const change = idMap.get(id);
					const later = own.filter(r => RNode.precedesInBlock(change, idMap.get(r), idMap));
					/* the change may be in the statement forcing it (`if(u) { x; y <<- 5 }`), after what forces it there */
					const forces = RNode.precedesInBlock(forcing, change, idMap) ? [forcing?.info.id] : later.length === 0 ? [] : own.filter(r => RNode.precedesInBlock(idMap.get(r), change, idMap));
					for(const read of later) {
						for(const force of forces) {
							keep(read, force);
						}
					}
				}
			}
		}
	};
}

/** A promise (`delayedAssign`) forced where its name is not read at the top level, by a call running a closure that reads it or by an access of an environment holding it, changes the state at that point, which later code reading the state sees. */
export function linkStateWritesOfForcedPromises(this: void, graph: DataflowGraph): void {
	let readers: ReadonlyMap<NodeId, ReadonlySet<AmbientStateName>> | undefined;
	for(const [id] of graph.verticesOfType(VertexType.FunctionCall)) {
		const binding = FunctionSemantics.call.quoted.promisedBinding(graph, id);
		const promise = binding === undefined ? [] : Dataflow.targetsOf(graph, id, EdgeType.NonStandardEvaluation);
		const calls = promise.flatMap(p => [...RNode.collectAllIds(graph.idMap?.get(p))]).filter(c => DfgVertex.isFunctionCall(graph.getVertex(c)));
		/* the calls of the promise changing the state, which run where it is forced even if its value goes unused */
		const writers = calls.filter(c => ambientAccessOf(graph, [c])[AmbientAccessKind.Write].size > 0);
		const written = writers.length === 0 ? [] : [...ambientAccessOf(graph, writers)[AmbientAccessKind.Write].keys()];
		if(binding === undefined || written.length === 0) {
			continue;
		}
		readers ??= new Map([...graph.ambientAccessIds()].map(r => [r, new Set(graph.ambientAccessOf(r)?.[AmbientAccessKind.Read].keys())]));
		for(const site of FunctionSemantics.promiseForcingPoints(binding, graph)) {
			for(const writer of writers) {
				graph.addEdge(site, writer, EdgeType.Reads);
			}
			const statement = ProgramOrder.runsOnceAt(site, graph);
			if(statement === undefined || written.every(name => graph.ambientAccessOf(site)?.[AmbientAccessKind.Write].has(name))) {
				continue;
			}
			for(const expr of promise) {
				graph.addEdge(site, expr, EdgeType.Reads);
			}
			for(const [reader, reads] of readers) {
				if(written.some(name => reads.has(name)) && ProgramOrder.offset(reader, statement, graph) > 0) {
					graph.addEdge(reader, site, EdgeType.Reads);
				}
			}
		}
	}
}

/** The families of instances a scope may open one of for its code, see {@link linkUsesOfScopedInstances}. */
const ScopedInstances: readonly AmbientFamily[] = [OutputSinks, GraphicsDevices];

/** A scope opening an instance for its code (`capture.output`, `with_png`) ends it afterward, so it reads every use of it within its arguments, in the functions they call as well (`capture.output(f())` reads what `f` prints). */
export function linkUsesOfScopedInstances(this: void, graph: DataflowGraph): void {
	const idMap = graph.idMap;
	if(idMap === undefined) {
		return;
	}
	let functions: ReadonlyMap<NodeId, AmbientAccess> | undefined;
	for(const id of graph.ambientAccessIds()) {
		/* a scope changes the states of the instance it opens in its own frame only */
		const local = graph.ambientAccessOf(id)?.[AmbientAccessKind.Local];
		const scoped = ScopedInstances.filter(family => local?.has(family.used) && local.has(family.opened));
		const vertex = graph.getVertex(id);
		if(scoped.length === 0 || !DfgVertex.isFunctionCall(vertex)) {
			continue;
		}
		const code = vertex.args.filter(FunctionArgument.isNotEmpty).flatMap(a => [...RNode.collectAllIds(idMap.get(a.nodeId))]);
		functions ??= ambientAccessOfFunctions(graph);
		const writes = ambientAccessOf(graph, code, { functions })[AmbientAccessKind.Write];
		for(const writer of scoped.flatMap(family => [...writes.get(family.used) ?? []])) {
			if(writer !== id) {
				graph.addEdge(id, writer, EdgeType.Reads);
			}
		}
	}
}

/** Links code processed before its callee's effects were known, as `g(); print(pi)` with `g` setting `options(digits = )`. */
export function linkCodeAfterEffectsOfCalls(this: void, graph: DataflowGraph): void {
	const idMap = graph.idMap;
	if(idMap === undefined) {
		return;
	}
	let functions: ReadonlyMap<NodeId, AmbientAccess> | undefined;
	let writes: WritesOfCalls | undefined;
	let dispatching: ReadonlyMap<NodeId, boolean> | undefined;
	const linked = new DefaultMap<ReadonlySet<NodeId>, Set<NodeId>>(() => new Set());
	/* every call in a block asks for the statements after it */
	const idsOf = memoize((node: RNode<ParentInformation>): readonly NodeId[] => [...RNode.collectAllIds(node)].filter(i => graph.hasVertex(i)));
	const readersIn = memoize((node: RNode<ParentInformation>) => idsOf(node).filter(i => (graph.ambientAccessOf(i)?.[AmbientAccessKind.Read].size ?? 0) > 0));
	for(const [id] of graph.verticesOfType(VertexType.FunctionCall)) {
		const closures = Dataflow.calleeIdsOf(graph, id).filter(t => !NodeId.isBuiltIn(t) && DfgVertex.isFunctionDefinition(graph.getVertex(t)));
		const own: AmbientAccess = { ...AmbientAccess.empty, writes: graph.ambientAccessOf(id)?.writes ?? AmbientAccess.empty.writes };
		const written = closures.length === 0 ? [] : Dataflow.sourcesOf(graph, id, EdgeType.SideEffectOnCall).filter(def => DfgVertex.isVariableDefinition(graph.getVertex(def)));
		if(closures.length > 0) {
			functions ??= stateAccessOfFunctions(graph);
		}
		const changed = [own, ...closures.map(fn => functions?.get(fn) ?? AmbientAccess.empty)];
		if(written.length === 0 && changed.every(c => ChangingAccess.every(kind => c[kind].size === 0))) {
			continue;
		}
		/* the writes of dispatched methods are not yet known where the calls of later top-level statements were linked */
		const dispatched = written.length > 0 && closures.some(fn => (dispatching ??= foldCallGraph(graph, Monoid.any,
			(_, { subflow }) => subflow.graph.values().some(i => DfgVertex.hasOrigin(graph.getVertex(i), BuiltInProcName.S3Dispatch)))).get(fn));
		const { expression, later } = runsAfterCall(id, graph, idMap, idsOf, closures.length > 0, dispatched);
		for(const reader of linkAmbientReadsToWrites(graph, expression.union(new Set(later.flatMap(readersIn))), () => changed, new Set(), linked)) {
			/* the reader sees the write only as the call runs it */
			graph.addEdge(reader, id, EdgeType.Reads);
		}
		if(written.length > 0) {
			(writes ??= new WritesOfCalls(graph, idMap)).linkReads(id, written, expression, new Set(later.flatMap(idsOf)));
		}
	}
}

/** What runs after a call in the frame it is made in, up to the end of its top-level statement or function. */
interface RunsAfterCall {
	/** the calls it is an argument of, and what they evaluate after it */
	readonly expression: ReadonlySet<NodeId>
	/** the later statements of each block around it, and all of a loop around it, if asked for: they know of what a built-in changes */
	readonly later:      readonly RNode<ParentInformation>[]
}

function runsAfterCall(id: NodeId, graph: DataflowGraph, idMap: AstIdMap, idsOf: (node: RNode<ParentInformation>) => readonly NodeId[], withLater: boolean, wholeFile: boolean): RunsAfterCall {
	const expression = new Set<NodeId>();
	const later: RNode<ParentInformation>[] = [];
	let node = idMap.get(id);
	for(let parent = node && RNode.directParent(node, idMap); parent !== undefined && (wholeFile || parent.info.parent !== undefined) && node !== undefined && !RFunctionDefinition.is(parent); parent = RNode.directParent(parent, idMap)) {
		if(RExpressionList.is(parent)) {
			later.push(...withLater ? parent.children.slice(parent.children.indexOf(node) + 1) : []);
		} else if(RLoopConstructs.is(parent)) {
			later.push(...withLater ? [parent] : []);
		} else if(!RIfThenElse.is(parent) || parent.condition === node) {
			const children = RNode.directChildren(parent);
			const others = evaluatesInOrder(parent.info.id, graph) ? children.slice(children.indexOf(node) + 1) : children.filter(c => c !== node);
			for(const other of others) {
				for(const id of other === EmptyArgument ? [] : idsOf(other)) {
					expression.add(id);
				}
			}
		}
		expression.add(parent.info.id);
		node = parent;
	}
	return { expression, later };
}

/** Whether the arguments of the call are evaluated as they are written, unlike those of an assignment, which takes the value first, and of a closure, which forces them as it needs them. */
function evaluatesInOrder(call: NodeId, graph: DataflowGraph): boolean {
	const vertex = graph.getVertex(call);
	/* the replacements of `x[i] <- v` stand for the assignment, which has no vertex then */
	return vertex !== undefined && !DfgVertex.hasAnyOrigin(vertex, [BuiltInProcName.Assignment, BuiltInProcName.SuperAssignment, BuiltInProcName.Replacement])
		&& (!DfgVertex.isFunctionCall(vertex) || Dataflow.calleeIdsOf(graph, call).every(NodeId.isBuiltIn));
}

/** Links the reads running after a call to what its callees write (`<<-`, `assign`) in a frame the reads see. */
class WritesOfCalls {
	private readonly byName:  DefaultMap<BrandedIdentifier, NodeId[]>;
	private readonly scopeOf: (id: NodeId) => NodeId | undefined;
	private readonly frameOf: (def: NodeId) => NodeId | undefined;
	/** the function whose frame a write escaping the function it is in ends up in, `undefined` for the global environment */
	private readonly written: (def: NodeId) => NodeId | undefined;
	/** the reads in each function, and those it calls, of what calls write and it does not bind itself */
	private readonly readsOf: Relation<NodeId, NodeId>;
	private readonly seenBy:  (read: NodeId) => readonly NodeId[];

	constructor(private readonly graph: DataflowGraph, private readonly idMap: AstIdMap) {
		this.byName = Dataflow.definitionsByName(graph);
		this.seenBy = memoizeByEdges(graph, read => this.definitionsSeenBy(read));
		this.scopeOf = memoize((id: NodeId) => RNode.strictlyEnclosingFunction(id, idMap));
		this.written = memoize((def: NodeId) => this.frameWritten(def));
		this.frameOf = memoize((def: NodeId) => this.scopeOf(def) === undefined || Dataflow.definedBySuperAssignment(graph, def) ? this.written(def) : this.scopeOf(def));
		const escapes = new Set(this.byName.entries().filter(([, defs]) => defs.some(d => Dataflow.targetsOf(graph, d, EdgeType.SideEffectOnCall).length > 0)).map(([name]) => String(name)));
		this.readsOf = computeCallGraphSummaries(graph, (_, { subflow }) => [...subflow.graph].filter(id => DfgVertex.isUse(graph.getVertex(id))
			&& escapes.has(NodeId.recoverBareName(id, idMap) ?? '')
			&& !Dataflow.targetsOf(graph, id, EdgeType.Reads).some(t => subflow.graph.has(t) && !Dataflow.definedBySuperAssignment(graph, t))));
	}

	private definitionsSeenBy(read: NodeId): readonly NodeId[] {
		return Dataflow.targetsOf(this.graph, read, EdgeType.Reads | EdgeType.DefinedByOnCall).filter(t => DfgVertex.isVariableDefinition(this.graph.getVertex(t)));
	}

	private frameWritten(def: NodeId): NodeId | undefined {
		const name = NodeId.recoverBareName(def, this.idMap);
		const own = this.scopeOf(def);
		const named = name === undefined ? [] : this.byName.get(name);
		let frame = own === undefined ? undefined : this.scopeOf(own);
		while(frame !== undefined && !named.some(d => this.scopeOf(d) === frame && !Dataflow.definedBySuperAssignment(this.graph, d))) {
			frame = this.scopeOf(frame);
		}
		return frame;
	}

	/** Links what runs after `call`, in the frame of the call or in the functions run there, to what the call wrote. */
	linkReads(call: NodeId, written: readonly NodeId[], expression: ReadonlySet<NodeId>, later: ReadonlySet<NodeId>): void {
		const { graph, idMap } = this;
		const defs = Map.groupBy(written, def => NodeId.recoverBareName(def, idMap));
		const at = idMap.get(call);
		const scope = this.scopeOf(call);
		const link = (read: NodeId, name: string | undefined, types: EdgeType) => {
			const named = name === undefined ? undefined : defs.get(name);
			if(named === undefined) {
				return [];
			}
			/* a call may gain a read along an edge it has already, which its number of edges does not tell */
			const seen = DfgVertex.isUse(graph.getVertex(read)) ? this.seenBy(read) : this.definitionsSeenBy(read);
			/* the read sees only what surely replaced the write */
			if(seen.length > 0 && seen.every(t => this.scopeOf(t) === scope && (expression.has(t) || RNode.precedesInBlock(at, idMap.get(t), idMap))
				&& ControlDependency.minus(graph.getVertex(t)?.cds ?? [], graph.getVertex(read)?.cds ?? []).length === 0)) {
				return [];
			}
			const visible = named.filter(def => {
				const frame = this.written(def);
				return seen.length === 0 ? frame === undefined : seen.some(t => this.frameOf(t) === frame);
			});
			for(const def of visible) {
				graph.addEdge(read, def, types);
			}
			return visible;
		};
		for(const id of expression.union(later)) {
			const vertex = graph.getVertex(id);
			if(DfgVertex.isUse(vertex)) {
				const name = NodeId.recoverBareName(id, idMap);
				if(defs.get(name)?.some(def => !Dataflow.hasEdge(graph, id, def, EdgeType.Reads))) {
					link(id, name, EdgeType.Reads);
				}
			} else if(DfgVertex.isFunctionCall(vertex) && !vertex.onlyBuiltin) {
				linkCallToDefinitions(graph, id, link(id, String(Identifier.getName(vertex.name)), EdgeType.Reads), idMap);
				for(const read of Dataflow.calleeIdsOf(graph, id).flatMap(callee => [...this.readsOf.get(callee) ?? []])) {
					for(const def of link(read, NodeId.recoverBareName(read, idMap), EdgeType.DefinedByOnCall)) {
						graph.addEdge(id, def, EdgeType.DefinesOnCall);
					}
				}
			}
		}
	}
}

/** How code changes the global state for what runs after it. */
const ChangingAccess = [AmbientAccessKind.Write, AmbientAccessKind.Local, AmbientAccessKind.Assumed] as const;

/** Promised reads see what the forcing function `changed` before (`function(code) { set.seed(1); code }`); returns the readers linked. */
function linkAmbientReadsToWrites(graph: DataflowGraph, ids: ReadonlySet<NodeId>, changed: () => readonly AmbientAccess[], own = ids, linked?: DefaultMap<ReadonlySet<NodeId>, Set<NodeId>>): ReadonlySet<NodeId> {
	let access: readonly AmbientAccess[] | undefined;
	const readers = new Set<NodeId>();
	for(const node of ids) {
		for(const name of graph.ambientAccessOf(node)?.[AmbientAccessKind.Read].keys() ?? []) {
			access ??= changed();
			/* what one of them changes is no longer only assumed changed */
			const written = access.some(a => a[AmbientAccessKind.Write].has(name));
			for(const kind of ChangingAccess) {
				for(const writers of kind === AmbientAccessKind.Assumed && written ? [] : access.map(a => a[kind].get(name)).filter(isNotUndefined)) {
					const known = linked?.get(writers);
					if(known?.has(node)) {
						readers.add(node);
						continue;
					}
					for(const writer of writers) {
						if(writer !== node && !own.has(writer)) {
							graph.addEdge(node, writer, EdgeType.Reads);
							readers.add(node);
							known?.add(node);
						}
					}
				}
			}
		}
	}
	return readers;
}

/** Whether the branches of `fn` a node stands under are taken in the frame `call` makes: a parameter holds what that call hands it, so a condition on it may be constant there. */
function branchesTakenIn(conditions: readonly ControlDependency[], fn: NodeId, call: NodeId, graph: DataflowGraph, ctx: FlowrAnalyzerContext): Ternary {
	if(Dataflow.needsOnlyOneOf(conditions, graph)) {
		return Ternary.Maybe;
	}
	let result = Ternary.Always;
	for(const cd of conditions) {
		const branch = graph.getVertex(cd.id);
		const condition = DfgVertex.isFunctionCall(branch) && DfgVertex.hasOrigin(branch, BuiltInProcName.IfThenElse) ? branch.args[0] : undefined;
		const values = condition === undefined || condition === EmptyArgument || cd.when === undefined ? undefined
			: NodeValue.setOf(condition.nodeId, Resolve.info(graph, ctx), { callContext: new Map([[fn, call]]) })?.elements.map(RValue.truthOf);
		const outcome = values !== undefined && values.length > 0 && values.every(v => v !== undefined && v === values[0]) ? values[0] : undefined;
		if(outcome === undefined) {
			result = Ternary.Maybe;
		} else if(outcome !== cd.when) {
			return Ternary.Never;
		}
	}
	return result;
}

/** Whether every reference to the definition is a call of it among `calls`: it is bound to names (`f <- function...`) only these calls read, so no other way leads into it. */
function onlyCalledBy(fn: NodeId, calls: ReadonlySet<NodeId>, graph: DataflowGraph): boolean {
	const binds = (source: NodeId) => DfgVertex.hasOrigin(graph.getVertex(source), BuiltInProcName.Assignment);
	const holders: NodeId[] = [];
	for(const [source, edge] of graph.edgesTo(fn)) {
		if(DfEdge.isOnlyControlFlow(edge) || binds(source) || (DfEdge.isOnlyType(edge, EdgeType.Calls) && calls.has(source))) {
			continue;
		} else if(DfEdge.includesType(edge, EdgeType.DefinedBy) && DfgVertex.isVariableDefinition(graph.getVertex(source))) {
			holders.push(source);
		} else {
			return false;
		}
	}
	return holders.every(holder => graph.edgesTo(holder).entries().every(([source, edge]) => DfEdge.isOnlyControlFlow(edge) || binds(source) || calls.has(source)));
}

/** Settles what a function writes beyond its frame (`<<-`) under branches of its own, once the calls passing the write on are linked: bound to what a call hands it, a parameter may make a branch constant (`f <- function(go) if(go) n <<- 5; f(FALSE)`). */
export function settleConditionalWritesOfCalls(this: void, graph: DataflowGraph, ctx: FlowrAnalyzerContext): void {
	const idMap = graph.idMap;
	if(idMap === undefined) {
		return;
	}
	for(const [write, vertex] of graph.verticesOfType(VertexType.VariableDefinition)) {
		const calls = Dataflow.targetsOf(graph, write, EdgeType.SideEffectOnCall);
		const fn = calls.length === 0 ? undefined : RNode.strictlyEnclosingFunction(write, idMap);
		const conditions = fn === undefined ? [] : ControlDependency.minus(vertex.cds ?? [], graph.getVertex(fn)?.cds ?? []);
		if(fn === undefined || conditions.length === 0 || calls.some(c => !Dataflow.hasEdge(graph, c, fn, EdgeType.Calls))) {
			continue;
		}
		const taken = calls.map(call => branchesTakenIn(conditions, fn, call, graph, ctx));
		if(taken.every(t => t === Ternary.Never)) {
			if(onlyCalledBy(fn, new Set(calls), graph)) {
				for(const reader of Dataflow.sourcesOf(graph, write, EdgeType.Reads)) {
					graph.removeEdgeType(reader, write, EdgeType.Reads);
				}
			}
			continue;
		}
		const definition = graph.getVertex(fn);
		const at = idMap.get(write)?.location;
		/* a return or an error before the write may end the call without it */
		const reached = DfgVertex.isFunctionDefinition(definition) && at !== undefined && RNode.strictlyEnclosingFunction(fn, idMap) === undefined
			&& !definition.exitPoints.some(e => {
				const exit = idMap.get(e.nodeId)?.location;
				return e.type !== ExitPointType.Default && (exit === undefined || exit[0] < at[0] || (exit[0] === at[0] && exit[1] <= at[1]));
			});
		for(let i = 0; reached && i < calls.length; i++) {
			const statement = taken[i] === Ternary.Always && !graph.getVertex(calls[i])?.cds?.length ? ProgramOrder.runsOnceAt(calls[i], graph) : undefined;
			if(statement !== undefined) {
				ProgramOrder.replaceEarlier(write, statement, graph, true);
			}
		}
	}
}

/** When a promise is forced relative to the writes of the call it is handed to: `f <- function(a) { x <<- 2; a }` forces `a` only once `x` is replaced, so `f(x)` never sees what `x` held before the call. */
export class PromiseOrder {
	constructor(private readonly graph: DataflowGraph, private readonly idMap: AstIdMap) {}

	/** The one definition the call is linked to, if it is a closure defined at the top level. */
	private topLevelTarget(call: NodeId): NodeId | undefined {
		const targets = Dataflow.calleeIdsOf(this.graph, call);
		const [target] = targets;
		return targets.length === 1 && !NodeId.isBuiltIn(target) && DfgVertex.isFunctionDefinition(this.graph.getVertex(target))
			&& RNode.strictlyEnclosingFunction(target, this.idMap) === undefined ? target : undefined;
	}

	/** The statements of the body of the definition, in the order they run. */
	private statementsOf(fn: NodeId): readonly RNode<ParentInformation>[] {
		const definition = this.idMap.get(fn);
		if(!RFunctionDefinition.is(definition)) {
			return [];
		}
		return RExpressionList.is(definition.body) ? definition.body.children : [definition.body];
	}

	/** Where among the statements the node is, `-1` if in none. */
	private statementIndex(id: NodeId, statements: readonly RNode<ParentInformation>[]): number {
		const node = this.idMap.get(id);
		for(const at of node === undefined ? [] : [node, ...RNode.iterateParents(node, this.idMap)]) {
			const index = statements.indexOf(at);
			if(index >= 0) {
				return index;
			}
		}
		return -1;
	}

	/** The call a statement makes on its own (`g()`) or assigns the result of (`v <- g()`). */
	private callOf(statement: RNode<ParentInformation>): NodeId | undefined {
		const vertex = this.graph.getVertex(statement.info.id);
		const value = RBinaryOp.is(statement) && DfgVertex.hasOrigin(vertex, BuiltInProcName.Assignment) ? statement.rhs : statement;
		return DfgVertex.isFunctionCall(this.graph.getVertex(value.info.id)) ? value.info.id : undefined;
	}

	/** Whether the call defines `name` in the frame it is evaluated in, with an assignment of its own. */
	private assigns(id: NodeId, name: BrandedIdentifier, origin: BuiltInProcName): boolean {
		return DfgVertex.hasOrigin(this.graph.getVertex(id), origin)
			&& Dataflow.targetsOf(this.graph, id, EdgeType.Returns).some(t => {
				const node = this.idMap.get(t);
				return DfgVertex.isVariableDefinition(this.graph.getVertex(t)) && RSymbol.is(node) && Identifier.getName(node.content) === name;
			});
	}

	/** Whether running the statement of the top-level closure `fn` surely replaces the global `name`: `name <<- v`, a call of a top-level closure surely doing so, or, for the call the promise came from, forcing another of its arguments that assigns `name` (`f(n, n <- 4)`). */
	private surelyWrites(statement: RNode<ParentInformation>, name: BrandedIdentifier, fn: NodeId, call: NodeId, depth: number): boolean {
		const id = statement.info.id;
		if(this.assigns(id, name, BuiltInProcName.SuperAssignment)) {
			return true;
		}
		if(depth === 0 && DfgVertex.isUse(this.graph.getVertex(id))) {
			const forced = Dataflow.targetsOf(this.graph, id, EdgeType.Reads).filter(p => this.idMap.get(this.idMap.get(p)?.info.parent ?? -1)?.info.parent === fn);
			return forced.some(p => Dataflow.argumentsBoundTo(this.graph, p).some(a => RNode.findEnclosing(a, this.idMap, n => n.info.id === call) !== undefined
				&& (this.assigns(a, name, BuiltInProcName.Assignment) || this.assigns(a, name, BuiltInProcName.SuperAssignment))));
		}
		const inner = this.callOf(statement);
		const callee = inner === undefined || depth >= limits.depth ? undefined : this.topLevelTarget(inner);
		if(inner === undefined || callee === undefined) {
			return false;
		}
		const statements = this.statementsOf(callee);
		const at = statements.findIndex(s => this.surelyWrites(s, name, callee, inner, depth + 1));
		const definition = this.graph.getVertex(callee) as DataflowGraphVertexFunctionDefinition;
		/* a return before the write may leave the callee without it */
		return at >= 0 && !definition.exitPoints.some(e => e.type === ExitPointType.Return && this.statementIndex(e.nodeId, statements) < at);
	}

	/** Whether the top-level closure `fn` surely replaces the global `name` before anything forces the promise `call` binds to its parameter `param`: every read of the parameter follows a statement surely writing `name`, or hands the promise on to a callee for which the same holds. */
	private writtenBeforeForced(fn: NodeId, param: NodeId, name: BrandedIdentifier, call: NodeId, depth = 0): boolean {
		const reads = Dataflow.sourcesOf(this.graph, param, EdgeType.Reads);
		const statements = this.statementsOf(fn);
		let firstWrite: number | undefined;
		return reads.length > 0 && reads.every(read => {
			const at = this.ownStatementIndex(fn, read, statements);
			if(at < 0) {
				return false;
			}
			firstWrite ??= statements.findIndex(s => this.surelyWrites(s, name, fn, call, depth));
			if(firstWrite >= 0 && firstWrite < at) {
				return true;
			}
			/* `g(a)`: the promise is handed on, and `g` decides when it is forced */
			const inner = this.callOf(statements[at]);
			const callee = inner === undefined || depth >= limits.depth ? undefined : this.topLevelTarget(inner);
			const argument = this.idMap.get(read)?.info.parent;
			const handed = argument === undefined ? undefined : this.idMap.get(argument);
			if(inner === undefined || callee === undefined || !RArgument.is(handed) || handed.info.parent !== inner) {
				return false;
			}
			const bound = [read, handed.info.id].flatMap(r => Dataflow.targetsOf(this.graph, r, EdgeType.DefinesOnCall));
			return bound.length === 1 && this.writtenBeforeForced(callee, bound[0], name, inner, depth + 1);
		});
	}

	/** Drops what a read in an argument of the top-level call `call` sees of the definitions the program made before the call, when the call replaces the name before it forces the promise. */
	settle(call: NodeId, argument: NodeId, read: NodeId, name: BrandedIdentifier): void {
		const fn = this.topLevelTarget(call);
		const statement = fn === undefined || !this.graph.isRoot(read) ? undefined : ProgramOrder.runsOnceAt(call, this.graph);
		if(fn === undefined || statement === undefined) {
			return;
		}
		const before = Dataflow.targetsOf(this.graph, read, EdgeType.Reads).filter(t => ProgramOrder.runsOnceAt(t, this.graph) !== undefined && ProgramOrder.offset(t, statement, this.graph) < 0);
		const params = before.length === 0 ? [] : Dataflow.targetsOf(this.graph, argument, EdgeType.DefinesOnCall);
		if(params.length !== 1 || !this.writtenBeforeForced(fn, params[0], name, call)) {
			return;
		}
		/* where a `<<-` writes depends on whether the name was bound before, so its writes read what the promise no longer does */
		const writes = Dataflow.sourcesOf(this.graph, call, EdgeType.SideEffectOnCall).filter(w => {
			const node = this.idMap.get(w);
			return RSymbol.is(node) && Identifier.getName(node.content) === name;
		});
		for(const def of before) {
			this.graph.removeEdgeType(read, def, EdgeType.Reads);
			for(const write of writes) {
				this.graph.addEdge(write, def, EdgeType.Reads);
			}
		}
	}

	/** Whether `id` runs in place whenever `conditions` hold (an `on.exit` waits until the function is left); a read passed to a call (`if(u) print(x)`) does not carry all of its conditions, what encloses it does. */
	private runsWhenever(conditions: readonly ControlDependency[], id: NodeId): boolean {
		const unconditional = (node: NodeId) => {
			const vertex = this.graph.getVertex(node);
			return !DfgVertex.hasOrigin(vertex, BuiltInProcName.RegisterHook) && ControlDependency.minus(vertex?.cds ?? [], conditions).length === 0;
		};
		return unconditional(id) && RNode.iterateParents(this.idMap.get(id), this.idMap).every(n => unconditional(n.info.id));
	}

	/** Where among the statements the node is if `fn` runs it itself, `-1` if not. */
	private ownStatementIndex(fn: NodeId, id: NodeId, statements: readonly RNode<ParentInformation>[]): number {
		return RNode.findEnclosing(id, this.idMap, RFunctionDefinition.is) === fn ? this.statementIndex(id, statements) : -1;
	}

	/** The last statement of `fn` that surely defines `name` with one of `assignments` before any may force the default of `param`, `-1` if there is none or nothing tells what forces it. */
	lastWriteBeforeDefault(fn: NodeId, param: NodeId, name: BrandedIdentifier, ...assignments: readonly BuiltInProcName[]): number {
		const statements = this.statementsOf(fn);
		const mayForce = Dataflow.sourcesOf(this.graph, param, EdgeType.Reads).reduce((first, r) => Math.min(first, this.ownStatementIndex(fn, r, statements)), Infinity);
		return Number.isFinite(mayForce) ? statements.findLastIndex((s, i) => i < mayForce && assignments.some(a => this.assigns(s.info.id, name, a))) : -1;
	}

	/** Drops what a read in the default of `param` cannot see: the default is evaluated once, in the frame of `fn`, by the statement first forcing it, so it sees neither what later statements define, nor, once a statement before surely redefines the name, the parameter it names or what came before (`function(a, b = a) { a <- 10; b }`). */
	settleDefault(fn: NodeId, param: NodeId, read: NodeId, name: BrandedIdentifier): void {
		const seen = Dataflow.targetsOf(this.graph, read, EdgeType.Reads);
		if(seen.length < 2) {
			return;
		}
		const statements = this.statementsOf(fn);
		/* the first statement that may force it, and the first that surely does */
		let mayForce = Infinity;
		let surelyForces = Infinity;
		const own = this.graph.getVertex(fn)?.cds ?? [];
		for(const force of Dataflow.sourcesOf(this.graph, param, EdgeType.Reads)) {
			const at = this.ownStatementIndex(fn, force, statements);
			mayForce = Math.min(mayForce, at);
			if(at < surelyForces && this.runsWhenever(own, force)) {
				surelyForces = at;
			}
		}
		if(mayForce < 0 || !Number.isFinite(mayForce)) {
			return;
		}
		const lastWrite = this.lastWriteBeforeDefault(fn, param, name, BuiltInProcName.Assignment);
		for(const before of seen) {
			const parameter = RRole.functionOfParameter(before, this.idMap) === fn;
			const index = this.statementIndex(before, statements);
			if((parameter && lastWrite >= 0) || (index >= 0 && (index < lastWrite || index > surelyForces))) {
				this.graph.removeEdgeType(read, before, EdgeType.Reads);
			}
		}
	}
}

/** What a function of a package states of its parameters, `false` if `name` is no function of a package flowR has no body for (not one of R's own packages, whose functions the built-in configuration states). */
type PackageSignature = { readonly sig?: FnSig } | false;

function packageSignatureOf(name: Identifier, ctx: FlowrAnalyzerContext): PackageSignature {
	/* the package alone rules out most names, which spares decoding the signature and everything it calls */
	const named = packageOfFunction(name, ctx);
	if(named === undefined || isBaseRPackage(named)) {
		return false;
	}
	const info = fnSignature(name, ctx);
	const pkg = info?.package ?? Identifier.getNamespace(name);
	if(pkg === undefined || isBaseRPackage(pkg)) {
		return false;
	}
	return { sig: info?.sig };
}

/** For a call of a package function flowR has no body for, see {@link PackageSignature}: `false` if it is none, else the arguments whose promises may be forced after the call returned. */
function keptPromisesOfPackageCall(graph: DataflowGraph, call: DataflowGraphVertexFunctionCall, signatureOf: (name: Identifier) => PackageSignature): ReadonlySet<NodeId> | false {
	const signature = call.name === undefined ? false : signatureOf(call.name);
	if(signature === false) {
		return false;
	}
	/* a replacement (`x$f <- v`) gets the value already evaluated, whatever function it calls */
	if(DfgVertex.hasOrigin(call, BuiltInProcName.Replacement) || !handsBackCalledValue(graph, call.id)) {
		return new Set();
	}
	const layout = signature.sig === undefined ? undefined : FnSig.layout(signature.sig);
	const args = call.args.filter(FunctionArgument.isNotEmpty);
	const slots = layout === undefined ? undefined : FnSig.slots(layout, args.map(FunctionArgument.getName));
	return new Set(args.filter((_, i) => {
		const props = layout === undefined || slots === undefined || slots[i] < 0 ? 0 : layout.props[slots[i]];
		return (props & (ArgProp.Forced | ArgProp.Lazy)) === 0;
	}).map(a => a.nodeId));
}

/** Whether the value of `call` may be called after it returned: it is a function, or it flows (through variables, returns, and reads) to where a call takes its function from, as `g` in `g <- f(); g()`. */
function handsBackCalledValue(graph: DataflowGraph, call: NodeId): boolean {
	return Dataflow.targetsOf(graph, call, EdgeType.Returns).some(t => DfgVertex.isFunctionDefinition(graph.getVertex(t)))
		|| Dataflow.usesOfValue(graph, new Set([call])).some(([by, , edge]) => DfgVertex.isFunctionCall(graph.getVertex(by)) && DfEdge.includesType(edge, EdgeType.Reads) && !DfEdge.includesType(edge, EdgeType.Argument));
}

/** Whether the promise bound to a parameter may be forced after its call returned: its function does not surely force it, and a closure within the function reads it or it is handed on to a parameter whose promise may. */
function promiseOutlivesCall(graph: DataflowGraph, idMap: AstIdMap, forcing: (holder: NodeId, inner: NodeId) => Ternary): (parameter: NodeId) => boolean {
	const ownerOf = new Map<NodeId, NodeId>();
	for(const [id, definition] of graph.verticesOfType(VertexType.FunctionDefinition)) {
		for(const parameter of Dataflow.parametersOf(definition)) {
			ownerOf.set(parameter, id);
		}
	}
	const handedTo = new DefaultMap<NodeId, NodeId[]>(() => []);
	for(const parameter of ownerOf.keys()) {
		for(const argument of Dataflow.argumentsBoundTo(graph, parameter)) {
			for(const read of Dataflow.targetsOf(graph, argument, EdgeType.Reads)) {
				if(ownerOf.has(read)) {
					handedTo.get(read).push(parameter);
				}
			}
		}
	}
	/* a default reading it forces it only where its own parameter is read */
	for(const [, definition] of graph.verticesOfType(VertexType.FunctionDefinition)) {
		const parameters = Dataflow.parametersOf(definition);
		for(const defaulted of parameters) {
			const value = idMap.get(idMap.get(defaulted)?.info.parent ?? '');
			if(RParameter.is(value) && value.defaultValue !== undefined) {
				for(const read of RNode.collectAllIds(value.defaultValue)) {
					for(const parameter of Dataflow.targetsOf(graph, read, EdgeType.Reads)) {
						if(parameter !== defaulted && parameters.includes(parameter)) {
							handedTo.get(parameter).push(defaulted);
						}
					}
				}
			}
		}
	}
	const captured = (parameter: NodeId) => Dataflow.sourcesOf(graph, parameter, EdgeType.Reads)
		.some(read => RNode.findEnclosing(read, idMap, RFunctionDefinition.is) !== ownerOf.get(parameter));
	const open = (p: NodeId) => forcing(p, p) !== Ternary.Always;
	const outlives = new ReachSummaries<NodeId, boolean>(p => open(p) ? handedTo.get(p) : [], p => open(p) && captured(p), Monoid.any);
	return parameter => ownerOf.has(parameter) && outlives.of(parameter);
}

/** The names the program defines which may be methods, by each generic they may belong to (`format.my.class` by `format` and `format.my`). */
function methodsByGeneric(graph: DataflowGraph): ReadonlyMap<BrandedIdentifier, readonly BrandedIdentifier[]> {
	const methods = new Map<BrandedIdentifier, BrandedIdentifier[]>();
	for(const name of Dataflow.definitionsByName(graph).keys()) {
		for(let dot = name.indexOf('.', 1); dot >= 0; dot = name.indexOf('.', dot + 1)) {
			getOrSet(methods, name.slice(0, dot) as BrandedIdentifier, () => []).push(name);
		}
	}
	return methods;
}

/** Top-level definitions of one file which are in the order of the statements making them. */
interface OrderedDefinitions {
	readonly definitions: readonly NodeId[]
	/** the place of each in {@link definitions} */
	readonly places:      ReadonlyMap<NodeId, number>
	/** the index of the statement making each */
	readonly statements:  readonly number[]
	/** what holds the statements */
	readonly within:      NodeId | undefined
}

function inStatementOrder(definitions: readonly NodeId[], graph: DataflowGraph, idMap: AstIdMap): OrderedDefinitions | undefined {
	const statements = definitions.map(def => idMap.get(def)).filter(isNotUndefined).map(node => RNode.topLevelStatement(node, idMap).info);
	const within = statements[0]?.parent;
	return definitions.every(def => graph.isRoot(def)) && statements.length === definitions.length
		&& statements.every((s, i) => s.parent === within && (i === 0 || statements[i - 1].index <= s.index))
		? { definitions, places: new Map(definitions.map((def, i) => [def, i])), statements: statements.map(s => s.index), within } : undefined;
}

/** The place of the first of the ascending `numbers` that is greater than `than`. */
function firstAfter(numbers: readonly number[], than: number): number {
	let [low, high] = [0, numbers.length];
	while(low < high) {
		const middle = (low + high) >>> 1;
		if(numbers[middle] > than) {
			high = middle;
		} else {
			low = middle + 1;
		}
	}
	return low;
}

/** The definitions of a name that may be made after a call: those in its scope it does not surely run after, and every `<<-`. */
function definitionsAfter(graph: DataflowGraph, idMap: AstIdMap): (call: NodeId, name: BrandedIdentifier) => readonly NodeId[] {
	const byName = Dataflow.definitionsByName(graph);
	const superAssigned = new Set(graph.verticesOfType(VertexType.FunctionCall)
		.filter(([id]) => Dataflow.superAssigns(graph, id))
		.flatMap(([id]) => Dataflow.targetsOf(graph, id, EdgeType.Returns)));
	const scopeOf = memoize((id: NodeId) => graph.isRoot(id) ? undefined : RNode.strictlyEnclosingFunction(id, idMap));
	const inOrder = memoize((name: BrandedIdentifier) => byName.get(name).some(def => superAssigned.has(def)) ? undefined : inStatementOrder(byName.get(name), graph, idMap));
	/* `y <- f(y)` writes after the call returns */
	const writtenWith = memoize((call: NodeId) => [call].concat(RNode.iterateParents(idMap.get(call), idMap).map(p => p.info.id).toArray())
		.flatMap(at => Dataflow.sourcesOf(graph, at, EdgeType.DefinedBy)));
	return (call, name) => {
		const statement = ProgramOrder.runsOnceAt(call, graph);
		const ordered = inOrder(name);
		if(statement !== undefined && ordered !== undefined && ordered.within === statement.info.parent) {
			const later = firstAfter(ordered.statements, statement.info.index);
			const placesWritten = uniqueArray(writtenWith(call).map(def => ordered.places.get(def)).filter(isNotUndefined));
			const writtenBefore = placesWritten.filter(place => place < later).sort((a, b) => a - b).map(place => ordered.definitions[place]);
			return writtenBefore.concat(ordered.definitions.slice(later));
		}
		const scope = scopeOf(call);
		return byName.get(name).filter(def => superAssigned.has(def)
			|| (scopeOf(def) === scope && (statement === undefined || ProgramOrder.offset(def, statement, graph) > 0 || writtenWith(call).includes(def))));
	};
}

/**
 * A function body may run before and after an `rm` of what it reads, so a read in it depends on the removal, and on the load of
 * the package export it may reach from then on (`abort <- function(m) 1; f(); rm(abort); library(rlang); f()`).
 */
export function linkReadsToRemovals(graph: DataflowGraph): void {
	const idMap = graph.idMap;
	if(idMap === undefined) {
		return;
	}
	/* code at the top sees the removal a function it calls before makes, `{ f(); exists("x") }` */
	const removedBefore = (read: NodeId, removal: NodeId) => {
		const remover = RNode.strictlyEnclosingFunction(removal, idMap);
		return remover !== undefined && Dataflow.sourcesOf(graph, remover, EdgeType.Calls).some(c => !ProgramOrder.definedLater(c, ProgramOrder.runsOnceAt(read, graph), graph));
	};
	for(const [removal, vertex] of graph.verticesOfType(VertexType.FunctionCall)) {
		const removed = DfgVertex.hasOrigin(vertex, BuiltInProcName.Rm) ? Dataflow.targetsOf(graph, removal, EdgeType.Reads).filter(t => DfgVertex.isVariableDefinition(graph.getVertex(t))) : [];
		for(const read of removed.flatMap(r => Dataflow.sourcesOf(graph, r, EdgeType.Reads | EdgeType.DefinedByOnCall))) {
			if(read === removal || (RNode.strictlyEnclosingFunction(read, idMap) === undefined && !removedBefore(read, removal))) {
				continue;
			}
			graph.addEdge(read, removal, EdgeType.Reads);
			for(const load of Dataflow.targetsOf(graph, read, EdgeType.Calls).filter(NodeId.isBuiltIn).flatMap(t => Dataflow.targetsOf(graph, t, EdgeType.Reads))) {
				graph.addEdge(read, load, EdgeType.Reads);
			}
		}
	}
}

/** Links every materialized package-export vertex back to the `library()`/`use()` call that loaded it, reading the loading call from the export binding's `definedAt` in the (final, authoritative) environment. */
export function linkMaterializedExportsToLoaders(graph: DataflowGraph, environment: REnvironmentInformation, ctx: FlowrAnalyzerContext): void {
	/* the attached namespaces hold every export of every package, far more than the graph ever materializes, so the cheap direction is to ask the graph first: an export earns an edge only if it is a vertex or something points to it, called or read as a value (`g <- select`). */
	const called = new Set<NodeId>(graph.vertices(true).map(([id]) => id).filter(NodeId.isBuiltIn));
	for(const [, outgoing] of graph.edges()) {
		for(const target of outgoing.keys()) {
			if(NodeId.isBuiltIn(target)) {
				called.add(target);
			}
		}
	}
	if(called.size === 0) {
		return;
	}
	/* export node id -> its loading `library()`/`use()` call, from the final environment */
	const loaders = new Map<NodeId, NodeId>();
	for(const e of REnvironment.frames(environment.current)) {
		if(e.t !== EnvType.Namespace) {
			continue;
		}
		for(const defs of e.memory.values()) {
			for(const d of defs) {
				if(called.has(d.nodeId) && !NodeId.isBuiltIn(d.definedAt)) {
					loaders.set(d.nodeId, d.definedAt);
				}
			}
		}
	}
	/* the loader targets are `library()` call ids, never export ids, so the edges added here never make a further export qualify -- the lazy checks this replaces could not have observed one either */
	for(const [id, loadedAt] of loaders) {
		/* an export only read as a value (`g <- select`) has no vertex yet, which a slice could not pass */
		attachExportVertex(graph, id, environment, ctx);
		graph.addEdge(id, loadedAt, EdgeType.Reads | EdgeType.Calls);
	}
}

/** The packages (see {@link EnvType}) attached directly within a function body, i.e. its own `library()` calls. */
function ownLibraryCalls(_id: NodeId, fdef: DataflowGraphVertexFunctionDefinition): { pack: BrandedNamespace, definedAt: NodeId }[] {
	const packages: { pack: BrandedNamespace, definedAt: NodeId }[] = [];
	for(const e of REnvironment.frames(fdef.subflow.environment.current)) {
		if(e.t === EnvType.Namespace && e.n !== undefined) {
			/* an export binding carries the loading `library()` call in `definedAt` */
			let definedAt: NodeId = NodeId.toBuiltIn(e.n);
			for(const defs of e.memory.values()) {
				const real = defs.find(d => !NodeId.isBuiltIn(d.definedAt));
				if(real !== undefined) {
					definedAt = real.definedAt;
					break;
				}
			}
			packages.push({ pack: e.n, definedAt });
		}
	}
	return packages;
}

/** The non-built-in definitions a function body lets escape to an outer scope (e.g. a `<<-` super-assignment), as a callback for {@link computeCallGraphSummaries}. */
function escapedDefinitions(this: void, graph: DataflowGraph, hidden: ReadonlyMap<NodeId, readonly NamedDefinition[]>): (id: NodeId, fdef: DataflowGraphVertexFunctionDefinition) => readonly NodeId[] {
	const perFrame = new Map<MemoryView, NodeId[]>();
	/* the function an exit hook runs in folds the hook's writes into its final environment in the order R runs the hooks */
	const hooks = new Set(graph.verticesOfType(VertexType.FunctionDefinition).flatMap(([, v]) => v.subflow.hooks.map(h => h.id)));
	return (id, fdef) => {
		const defs: NodeId[] = hidden.keys().filter(call => fdef.subflow.graph.has(call)).toArray();
		if(hooks.has(id)) {
			return defs;
		}
		for(const e of REnvironment.frames(fdef.subflow.environment.current.parent)) {
			let escaped = perFrame.get(e.memory);
			if(escaped === undefined) {
				escaped = [];
				perFrame.set(e.memory, escaped);
				/* an attached package binds nothing but its exports, which are built-ins, and a package frame holds thousands of entries, so this walks the others in place */
				for(const ds of e.memory instanceof Frame && e.memory.lazy() !== undefined ? [] : e.memory.values()) {
					for(const d of ds) {
						if(!NodeId.isBuiltIn(d.nodeId)) {
							escaped.push(d.nodeId);
						}
					}
				}
			}
			for(const d of escaped) {
				/* a package the caller attached is visible in the body, but only one the body attaches escapes it */
				if(e.t === undefined || fdef.subflow.graph.has(d)) {
					defs.push(d);
				}
			}
		}
		return defs;
	};
}

/** Emits {@link EdgeType.SideEffectOnCall} edges for definitions that escape a function transitively. */
function propagateTransitiveDefinitions(graph: DataflowGraph, environment: REnvironmentInformation, ctx: FlowrAnalyzerContext, summary: Relation<NodeId, NodeId>): void {
	/* an escaping package export is only in the environment; materialize its vertex on demand */
	const materialized = memoize((escaping: ReadonlySet<NodeId>) => {
		for(const def of escaping.values().filter(NodeId.isBuiltIn)) {
			attachExportVertex(graph, def, environment, ctx);
		}
		return escaping;
	});
	/* the functions calling each other share their summary, so a call reaching many of them (every method of a generic) takes it once */
	const callsOf = new Map<ReadonlySet<NodeId>, { readonly fn: NodeId, readonly calls: Set<NodeId> }>();
	for(const [id] of graph.verticesOfType(VertexType.FunctionCall)) {
		for(const fn of Dataflow.calleeIdsOf(graph, id)) {
			const escaping = summary.get(fn);
			if(escaping !== undefined && escaping.size > 0) {
				getOrSet(callsOf, escaping, () => ({ fn, calls: new Set<NodeId>() })).calls.add(id);
			}
		}
	}
	for(const [escaping, { fn, calls }] of callsOf) {
		let effects = materialized(escaping);
		if(effects.size * calls.size > limits.alternatives) {
			/* they meet in one vertex, which is all the calls depend on */
			const shared = NodeId.sharedEffects(fn);
			graph.addVertex({ tag: VertexType.Value, id: shared, cds: undefined }, undefined);
			for(const def of effects) {
				graph.addEdge(def, shared, EdgeType.SideEffectOnCall);
			}
			effects = new Set([shared]);
		}
		for(const def of effects) {
			for(const call of calls) {
				graph.addEdge(def, call, EdgeType.SideEffectOnCall);
			}
		}
	}
}

/** Attaches packages transitively loaded by top-level calls to `environment`. */
function propagateTransitivePackages(graph: DataflowGraph, environment: REnvironmentInformation, ctx: FlowrAnalyzerContext): { environment: REnvironmentInformation, grew: boolean } {
	const summary = computeCallGraphSummaries(graph, ownLibraryCalls);
	/* package to its loading `library()` call and, unless a call reaching it surely runs, the cds of one that may */
	const reachable = new Map<BrandedNamespace, { definedAt: NodeId, cds: readonly ControlDependency[] | undefined }>();
	for(const [id, vertex] of graph.verticesOfType(VertexType.FunctionCall)) {
		if(!graph.isRoot(id)) {
			continue;
		}
		const cds = happensInEveryBranch(vertex.cds) ? undefined : vertex.cds;
		for(const target of Dataflow.calleeIdsOf(graph, id)) {
			for(const { pack, definedAt } of summary.get(target) ?? []) {
				const known = reachable.get(pack);
				if(known === undefined || (known.cds !== undefined && cds === undefined)) {
					reachable.set(pack, { definedAt, cds });
				}
			}
		}
	}
	const before = environment;
	for(const [pack, { definedAt, cds }] of reachable) {
		environment = attachLibrary(pack, ctx.deps.getDependency(pack), environment, ctx, {}, definedAt, cds);
	}
	return { environment, grew: environment !== before };
}

type NamedDefinition = NamedInGraphIdentifierDefinition<BrandedIdentifier>;
type AmbientDefinition = NamedInGraphIdentifierDefinition<AmbientStateName>;

/** The ambient writes of body calls only linking resolved to a built-in (see {@link writesOfHiddenBuiltIn}), recording and linking their reads as well. */
function hiddenBuiltInWrites(graph: DataflowGraph, environment: REnvironmentInformation, drawing: boolean): Map<NodeId, AmbientDefinition[]> {
	const builtIns = REnvironment.findBuiltIn(environment.current);
	const writes = new Map<NodeId, AmbientDefinition[]>();
	const reads = new Map<NodeId, AmbientStateName[]>();
	const resolved: [NodeId, readonly IdentifierDefinition[]][] = [];
	for(const [id, vertex] of graph.verticesOfType(VertexType.FunctionCall)) {
		if(graph.isRoot(id) || !reachesBuiltInLate(vertex)) {
			continue;
		}
		const own = DfgVertex.hasOrigin(vertex, BuiltInProcName.Function) ? undefined : vertex.name;
		for(const target of Dataflow.targetsOf(graph, id, EdgeType.Calls)) {
			if(NodeId.isBuiltIn(target) && (own === undefined || NodeId.toBuiltIn(Identifier.getName(own)) !== target)) {
				const targets = Resolve.byNameAndType(NodeId.fromBuiltIn(target), { current: builtIns, level: 0 }, ReferenceType.Function) ?? [];
				resolved.push([id, targets]);
				const defs = targets.flatMap(d => writesOfHiddenBuiltIn(d, id, drawing));
				if(defs.length > 0) {
					getOrSet(writes, id, () => []).push(...defs);
				}
				const names = targets.flatMap(readsOfHiddenBuiltIn);
				if(names.length > 0) {
					getOrSet(reads, id, () => []).push(...names);
				}
			}
		}
	}
	for(const [id, targets] of resolved) {
		hiddenSideEffects(graph, environment, id, targets);
	}
	for(const id of new Set([...writes.keys(), ...reads.keys()])) {
		graph.recordAmbientAccess(id, { reads: reads.get(id), writes: writes.get(id)?.map(d => d.name) });
	}
	linkHiddenReads(graph, reads);
	return writes;
}

/** A hidden call reads the state where the functions running it are called. */
function linkHiddenReads(graph: DataflowGraph, reads: ReadonlyMap<NodeId, readonly AmbientStateName[]>): void {
	if(reads.size === 0) {
		return;
	}
	const summary = computeCallGraphSummaries(graph, (_id, fdef) => fdef.subflow.graph.values().filter(id => reads.has(id)));
	/* functions running the same reads share them, by the name each reads */
	const byName = memoize((running: ReadonlySet<NodeId>) => {
		const readers = new DefaultMap<AmbientStateName, NodeId[]>(() => []);
		for(const call of running) {
			for(const name of new Set(reads.get(call))) {
				readers.get(name).push(call);
			}
		}
		return readers;
	});
	/* most of the calls see the very same definitions */
	const linked = new DefaultMap<readonly NodeId[], Set<readonly IdentifierDefinition[]>>(() => new Set());
	for(const [id, vertex] of graph.verticesOfType(VertexType.FunctionCall)) {
		const { environment } = vertex;
		if(environment === undefined) {
			continue;
		}
		const definitionsOf = memoize((name: AmbientStateName) => Resolve.byName(name, environment) ?? []);
		for(const running of new Set(Dataflow.calleeIdsOf(graph, id).map(target => summary.get(target)).filter(isNotUndefined))) {
			for(const [name, readers] of byName(running).entries()) {
				const definitions = definitionsOf(name);
				if(linked.get(readers).has(definitions)) {
					continue;
				}
				linked.get(readers).add(definitions);
				for(const { nodeId } of definitions.filter(def => graph.hasVertex(def.nodeId))) {
					for(const reader of readers) {
						graph.addEdge(reader, nodeId, EdgeType.Reads);
					}
				}
			}
		}
	}
}

/** Maps each definition escaping into the global frame to its full (name-carrying) definitions, one node may define several names (`options(digits = 3)`); a write from a function defined within another one may be caught by that function's frame instead. */
function escapedDefinitionMap(graph: DataflowGraph, hidden: ReadonlyMap<NodeId, readonly NamedDefinition[]>): Map<NodeId, NamedDefinition[]> {
	const map = new Map<NodeId, NamedDefinition[]>(hidden.entries().map(([id, defs]) => [id, [...defs]]));
	const definitionsOf = new DefaultMap<NodeId, NamedDefinition[]>(() => [], map);
	const seen = new Set<MemoryView>();
	for(const [, vertex] of graph.verticesOfType(VertexType.FunctionDefinition)) {
		const global = REnvironment.frames(vertex.subflow.environment.current.parent).filter(e => e.t === undefined).reduce<Environment | undefined>((_, e) => e, undefined);
		/* a frame shared with an already-visited definition contributes the same entries */
		if(global !== undefined && !seen.has(global.memory)) {
			seen.add(global.memory);
			for(const definitions of global.memory.values()) {
				for(const def of definitions) {
					if(!NodeId.isBuiltIn(def.nodeId) && def.name !== undefined) {
						definitionsOf.get(def.nodeId).push(def as NamedDefinition);
					}
				}
			}
		}
	}
	return map;
}

/** Folds the `<<-` definitions that escape transitively from top-level calls into `environment`. */
function propagateTransitiveEscapedDefinitions(graph: DataflowGraph, environment: REnvironmentInformation, defined: Set<BrandedIdentifier>, hidden: ReadonlyMap<NodeId, readonly NamedDefinition[]>, summary: Relation<NodeId, NodeId>, open: readonly IdentifierReference[]): { environment: REnvironmentInformation, grew: boolean, names: Set<BrandedIdentifier> } {
	const defs = escapedDefinitionMap(graph, hidden);
	const names = new Set<BrandedIdentifier>();
	let byName: DefaultMap<BrandedIdentifier, NodeId[]> | undefined;
	const definitionsNamed = (name: BrandedIdentifier) => (byName ??= Dataflow.definitionsByName(graph)).get(name);
	let grew = false;
	/* all definitions of a summary are in `defined` once it was folded in, so every further call with the same one has nothing to add */
	const folded = new Set<ReadonlySet<NodeId>>();
	for(const [id] of graph.verticesOfType(VertexType.FunctionCall)) {
		if(!graph.isRoot(id)) {
			continue;
		}
		for(const target of Dataflow.calleeIdsOf(graph, id)) {
			const escaping = summary.get(target);
			if(escaping === undefined || folded.has(escaping)) {
				continue;
			}
			folded.add(escaping);
			const readsAfter = memoize((name: BrandedIdentifier) => readsSeeingAfter(graph, id, name, open, definitionsNamed, defs));
			for(const def of escaping.values().flatMap(nodeId => defs.get(nodeId) ?? [])) {
				const nodeId = def.nodeId;
				names.add(def.name);
				/* a name may hold several definitions while a lookup answers with one, so asking the environment would call every shadowed one missing and define it again on every round; what this fixpoint has already folded in is what says whether there is anything left to add */
				const key = `${def.name}\u0000${String(nodeId)}`;
				if(defined.has(key)) {
					continue;
				}
				defined.add(key);
				if(Resolve.byNameAndType(def.name, environment, def.type)?.some(d => d.nodeId === nodeId)) {
					continue;
				}
				environment = REnvironment.define(def, false, environment);
				for(const read of readsAfter(def.name)) {
					graph.addEdge(read, nodeId, EdgeType.Reads);
				}
				grew = true;
			}
		}
	}
	return { environment, grew, names };
}

/** The reads after `call` which may see what it defines instead: `g <- function(f) f(); x <- 1; g(function() x <<- 2); print(x)`. */
function readsSeeingAfter(graph: DataflowGraph, call: NodeId, name: BrandedIdentifier, open: readonly IdentifierReference[], definitionsNamed: (name: BrandedIdentifier) => readonly NodeId[], escaped: ReadonlyMap<NodeId, readonly NamedDefinition[]>): readonly NodeId[] {
	const before = graph.getVertex(call)?.environment;
	const visible = before === undefined ? definitionsNamed(name) : Resolve.byName(name, before)?.map(d => d.nodeId) ?? [];
	/* a write of the call that escapes under another name (`par` beside `plot` in the body) replaces nothing of this one */
	const sameName = (id: NodeId) => escaped.get(id)?.some(d => d.name === name) ?? true;
	const replaced = new Set([...visible, ...Dataflow.sourcesOf(graph, call, EdgeType.SideEffectOnCall).filter(sameName)]);
	const candidates = new Set(open.filter(r => r.name === name).map(r => r.nodeId));
	/* the reads of a replaced definition are its incoming edges, so only those vertices are asked, not every vertex of the graph */
	for(const target of replaced) {
		for(const [id, edge] of graph.edgesToWith(target, EdgeType.Reads)) {
			/* an argument reads the value of a call, not a name the call may define (an ambient state is defined at its call) */
			if(DfEdge.includesType(edge, EdgeType.Reads) && DfEdge.doesNotIncludeType(edge, EdgeType.Argument)) {
				candidates.add(id);
			}
		}
	}
	return [...candidates].filter(id => graph.hasVertex(id) && !ProgramOrder.definedLater(call, ProgramOrder.runsOnceAt(id, graph), graph));
}

/** Re-resolves still-open reads whose name is one of the transitively escaped `<<-` definitions in `escapedNames`, adding {@link EdgeType.Reads} edges. */
export function reResolveOpenReferences(this: void, graph: DataflowGraph, environment: REnvironmentInformation, references: readonly IdentifierReference[], escapedNames: ReadonlySet<BrandedIdentifier>): void {
	for(const ref of references) {
		if(ref.name === undefined || !escapedNames.has(Identifier.toString(ref.name))) {
			continue;
		}
		for(const { nodeId } of Resolve.byNameAndType(ref.name, environment, ref.type) ?? []) {
			if(!NodeId.isBuiltIn(nodeId) && nodeId !== ref.nodeId) {
				graph.addEdge(ref.nodeId, nodeId, EdgeType.Reads);
			}
		}
	}
}

/** Which of the {@link AmbientAccess} to take along when asking {@link ambientAccessOf}. */
export interface AmbientAccessOptions {
	/** whether to add what the functions called by the code access as well, defaults to true */
	readonly includeCallees?: boolean
	/** What {@link ambientAccessOfFunctions} answered for the same graph, to reuse when asking for several scopes. */
	readonly functions?:      ReadonlyMap<NodeId, AmbientAccess>
}

/** The dataflow graph of the whole program, with the environment of the analysis to know its configured built-ins (without, the defaults answer). */
export type AmbientSource = DataflowGraph | (Pick<DataflowInformation, 'graph'> & Partial<Pick<DataflowInformation, 'environment'>>);

function graphOf(from: AmbientSource): [DataflowGraph, REnvironmentInformation | undefined] {
	return 'graph' in from ? [from.graph, from.environment] : [from, undefined];
}

/** Whether the call `id` is tagged as a graphics call, or reaches one through a parameter (`g <- function(f) f(1); g(plot)`). */
function drawsOn(graph: DataflowGraph, id: NodeId, environment: REnvironmentInformation | undefined): boolean {
	const draws = (info: BuiltInFnInfo | undefined) => FunctionSemantics.call.props.hasAny(info, SemanticCallTag.Graphics);
	/* a call in a body linked to functions of the code surely bound under its own name (`title <- function(d) 1`) finds those, not R's; the built-in it links as well is no draw then */
	const call = graph.getVertex(id);
	const name = DfgVertex.isFunctionCall(call) ? call.name : undefined;
	const own = name === undefined || Identifier.getNamespace(name) !== undefined || graph.idMap === undefined ? [] : Dataflow.targetsOf(graph, id, EdgeType.Calls).filter(t => !NodeId.isBuiltIn(t));
	const surely = (t: NodeId) => graph.idMap !== undefined && Dataflow.sourcesOf(graph, t, EdgeType.DefinedBy).some(s => NodeId.recoverBareName(s, graph.idMap) === Identifier.getName(name as Identifier) && graph.getVertex(s)?.cds === undefined);
	if(own.length > 0 && own.every(surely)) {
		return false;
	}
	const info = callFnProps(id, graph, environment);
	if(draws(info)) {
		return true;
	}
	/* a package exporting a graphics function of R under its name (`plot` of colorspace or raster) adds a method to it, which still draws */
	const ns = info === undefined ? undefined : Identifier.getNamespace(info.name);
	const named = info === undefined ? undefined : Identifier.getName(info.name);
	const owner = ns === undefined || named === undefined ? undefined : baseRExportOwner(named);
	if(named !== undefined && owner !== undefined && owner !== ns && draws(BuiltInIndex.default().get(Identifier.make(named, owner)))) {
		return true;
	}
	const builtIns = environment === undefined ? undefined : { level: 0, current: REnvironment.findBuiltIn(environment.current) };
	return Dataflow.targetsOf(graph, id, EdgeType.Calls).some(t => NodeId.isBuiltIn(t)
		&& draws(builtIns === undefined ? BuiltInIndex.default().get(NodeId.fromBuiltIn(t)) : queryFnProps(NodeId.fromBuiltIn(t), { environment: builtIns })));
}

/** What the call `id` itself accesses, without the functions it calls. */
function accessOfCall(graph: DataflowGraph, id: NodeId, environment: REnvironmentInformation | undefined): AmbientAccess {
	const recorded = graph.ambientAccessOf(id) ?? AmbientAccess.empty;
	return drawsOn(graph, id, environment) ? { ...recorded, draws: new Set([id]) } : recorded;
}

/**
 * What each function accesses when it is called: the pseudo variables it reads and changes (see {@link AmbientStateName}), the global variables it binds and the drawing calls it makes, together with what the functions it calls access, unless not `transitive`.
 * @useInstead {@link Dataflow.sideEffects.ambientAccessOfFunctions}
 */
export function ambientAccessOfFunctions(this: void, from: AmbientSource, transitive = true): Map<NodeId, AmbientAccess> {
	const [graph, environment] = graphOf(from);
	const names = escapedDefinitionMap(graph, new Map());
	const escaped = escapedDefinitions(graph, new Map());
	const own = (id: NodeId, fdef: DataflowGraphVertexFunctionDefinition) => Monoid.fold(AmbientAccess.monoid, [
		...Dataflow.callsIn(fdef, graph).map(([call]) => accessOfCall(graph, call, environment)),
		{
			...AmbientAccess.empty,
			/* removing a global is a write of it, as far as what a function binds goes */
			variables: Relation.fromPairs(escaped(id, fdef).flatMap(def => names.get(def) ?? []).filter(({ name }) => !AmbientStateName.is(name)).map(({ name, nodeId }) => [removedNameOf(Identifier.getName(name)), nodeId]))
		}
	]);
	return transitive ? foldCallGraph(graph, AmbientAccess.monoid, own) : new Map(graph.verticesOfType(VertexType.FunctionDefinition).map(([id, fdef]) => [id, own(id, fdef)]));
}

/** The ids of every file a `source` call runs, found by where the call continues with another file. */
function idsSourcedBy(graph: DataflowGraph, id: NodeId): NodeId[] {
	const idMap = graph.idMap;
	if(idMap === undefined || !DfgVertex.hasOrigin(graph.getVertex(id), BuiltInProcName.Source)) {
		return [];
	}
	const file = idMap.get(id)?.info.file;
	return Dataflow.targetsOf(graph, id, EdgeType.FlowEdge).map(next => idMap.get(next)).filter(isNotUndefined).filter(node => node.info.file !== file)
		.flatMap(node => [...RNode.collectAllIds(RNode.iterateParents(node, idMap).reduce((_, parent) => parent, node))]);
}

/** The code to ask {@link ambientAccessOf} for: a whole project (all files), a node with all the code it spans (a file root, a block, a statement), the id of such a node, or exactly the given ids. */
export type AmbientScope = RProject<ParentInformation> | RNode<ParentInformation> | NodeId | Iterable<NodeId>;

function idsOfScope(graph: DataflowGraph, scope: AmbientScope): Set<NodeId> {
	if(typeof scope === 'string' || typeof scope === 'number') {
		const node = graph.idMap?.get(scope);
		return node === undefined ? new Set([scope]) : RNode.collectAllIds(node);
	} else if(RProject.is<ParentInformation>(scope)) {
		return RProject.collectAllIds(scope);
	} else if('type' in scope) {
		return RNode.collectAllIds(scope);
	}
	return new Set(scope);
}

/**
 * What running the given code reads and writes of the global state, see {@link AmbientAccess}: the calls in `scope` and, unless turned off, what the functions they call access.
 * @useInstead {@link Dataflow.sideEffects.ambientAccess}
 */
export function ambientAccessOf(this: void, from: AmbientSource, scope: AmbientScope, opts?: AmbientAccessOptions): AmbientAccess {
	const [graph, environment] = graphOf(from);
	const ids = closure(idsOfScope(graph, scope), id => idsSourcedBy(graph, id));
	/* the bodies of nested definitions, exit hooks among them, are no part of the scope (`collectAllIds` misses the hooks) */
	const bodyOf = (id: NodeId): Iterable<NodeId> => {
		const vertex = graph.getVertex(id);
		return DfgVertex.isFunctionDefinition(vertex) ? vertex.subflow.graph : [];
	};
	const bodies = closure(ids.values().flatMap(bodyOf), bodyOf);
	const accesses: AmbientAccess[] = [];
	const callees = new Set<NodeId>();
	for(const id of ids) {
		if(bodies.has(id) || !DfgVertex.isFunctionCall(graph.getVertex(id))) {
			continue;
		}
		accesses.push(accessOfCall(graph, id, environment));
		if(opts?.includeCallees !== false) {
			for(const callee of Dataflow.calleeIdsOf(graph, id)) {
				callees.add(callee);
			}
		}
		/* what the call evaluates that the code does not write (`eval(parse(text = s))`, `eval(call("f"))`, `do.call(name)`) is part of it */
		for(const made of Dataflow.targetsOf(graph, id, EdgeType.Calls | EdgeType.Returns | EdgeType.Argument)) {
			if(!NodeId.isWritten(made) && !NodeId.isBuiltIn(made)) {
				const node = graph.idMap?.get(made);
				for(const inner of node === undefined ? [made] : RNode.collectAllIds(node)) {
					ids.add(inner);
				}
			}
		}
	}
	if(callees.size > 0) {
		const functions = opts?.functions ?? ambientAccessOfFunctions(from);
		accesses.push(...callees.values().map(callee => functions.get(callee)).filter(isNotUndefined));
	}
	return Monoid.fold(AmbientAccess.monoid, accesses);
}

/**
 * Propagates every function's escaped side effects (attached packages and `<<-` definitions) to its transitive callers.
 * @useInstead {@link Dataflow.sideEffects.propagateTransitive}
 */
export function propagateTransitiveSideEffects(this: void, graph: DataflowGraph, environment: REnvironmentInformation, ctx: FlowrAnalyzerContext, defined: Set<BrandedIdentifier> = new Set(), open: readonly IdentifierReference[] = []): { environment: REnvironmentInformation, grew: boolean, escapedNames: Set<BrandedIdentifier> } {
	const hidden = hiddenBuiltInWrites(graph, environment, drawingWritesDevice(ctx.config));
	/* both passes ask what escapes each function, and neither changes a body or a call target in between */
	const escapes = computeCallGraphSummaries(graph, escapedDefinitions(graph, hidden));
	propagateTransitiveDefinitions(graph, environment, ctx, escapes);
	const packages = propagateTransitivePackages(graph, environment, ctx);
	const escaped = propagateTransitiveEscapedDefinitions(graph, packages.environment, defined, hidden, escapes, open);
	return { environment: escaped.environment, grew: packages.grew || escaped.grew, escapedNames: escaped.names };
}
