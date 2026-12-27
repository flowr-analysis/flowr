import { mayRaise } from './built-in-try-catch';
import {
	type ControlDependency,
	type DataflowCfgInformation,
	type DataflowInformation,
	type ExitPoint,
	type KillReference,
	addNonDefaultExitPoints,
	ExitPointType,
	happensInEveryBranch,
	leaveThrough,
	withCds
} from '../../../../../info';
import { type DataflowProcessorInformation, processDataflowFor } from '../../../../../processor';
import { bindAccessedField, calleeNamesOf, callbacksOfUnseen, type CalledFunctions, errorEscapes, getAllLinkedFunctionDefinitions, linkFunctionCalls, linkFunctionCallWithSingleTarget, linkFreeReads, linkWritesCarriedByLoop } from '../../../../linker';
import { isNotUndefined } from '../../../../../../util/assert';
import { patchFunctionCall } from '../common';
import { type Environment, type REnvironmentInformation, REnvironment } from '../../../../../environments/environment';
import { NodeId } from '../../../../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { dataLoadNodesForNamespace, loadNodesForNamespace } from './built-in-library';
import { BaseDatasets } from '../../../../../../util/r-base-packages';
import { scopeOf } from '../../../../../environments/resolve-by-name';
import { DataflowGraph, FunctionArgument } from '../../../../../graph/graph';
import { handleUnknownSideEffect } from '../../../../../graph/unknown-side-effect';
import { type BrandedIdentifier, hasEnvState, Identifier, type IdentifierDefinition, type InGraphIdentifierDefinition, isInGraphDefinition, type IdentifierReference, ReferenceType, type ClassName } from '../../../../../environments/identifier';
import { EdgeType } from '../../../../../graph/edge';
import { ControlFlow } from '../../../../control-flow';
import {
	type DataflowGraphVertexFunctionDefinition,
	type DataflowGraphVertexFunctionCall,
	type DataflowGraphVertexInfo,
	EnvOpKind,
	VertexType,
	DfgVertex
} from '../../../../../graph/vertex';
import type { AstIdMap, ParentInformation } from '../../../../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import { RForLoop } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-for-loop';
import { type PotentiallyEmptyRArgument, RFunctionCall } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { RFunctionDefinition } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';
import { RSymbol } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import type { Writable } from 'ts-essentials';
import { addEnclosingCds, makeAllMaybe } from '../../../../../environments/reference-to-maybe';
import { readRemovals, cancelRevivedKills, dropKilledWrites, makeKillsMaybe } from '../../../../../environments/apply-kill';
import { BuiltInProcName } from '../../../../../environments/built-in-proc-name';
import { RExpressionList } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-expression-list';
import { valueFromTsValue } from '../../../../../eval/values/general';
import { addEnvironmentWrites, linkClosureFrameReads, writeIntoClosureFrame } from './built-in-envir-utils';
import { handedTo, instantiateEnvOps } from './built-in-deferred-env-ops';
import type { ReadOnlyFlowrAnalyzerContext } from '../../../../../../project/context/flowr-analyzer-context';
import { Resolve } from '../../../../../environments/resolve-helper';
import { RArgument } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { RConstant, RNode } from '../../../../../../r-bridge/lang-4.x/ast/model/model';
import { DefaultMap, getOrSet } from '../../../../../../util/collections/defaultmap';
import { compactRecord } from '../../../../../../util/objects';
import { applyAmbientStateOfCalledBuiltIns, autoPrints, autoPrintsStatementsOf, mayForce, readsOfAutoPrint } from './built-in-ambient-state';
import { hooksUnder } from '../../../../../hooks';
import { AmbientStateName } from '../../../../../environments/ambient-state-name';
import { Dataflow } from '../../../../../graph/df-helper';
import { RBinaryOp } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-binary-op';
import { RValueType } from '../../../../../environments/guard-facts';
import { type ClassFlowInfo, s3Dispatch, s3DispatchClassesOf } from '../../../../../fn/dispatch';
import { internalGenericMethods, linkedFunctionIds } from '../../../../dispatch-linking';
import { isGroupGeneric, s3MethodPrefixesOf } from '../../../../../environments/group-generics';
import { InternalGenerics } from '../../../../../environments/default-builtin-config';
import { CallProp, CallProps } from '../../../../../environments/built-in-props';
import { Record } from '../../../../../../util/record';

/** Whether the definitions of this list among the `targets` of a read cover every branch, alone or together. */
function coveredByListDefinitions(targets: readonly IdentifierDefinition[], listEnvironments: Set<NodeId>, sureWrites: ReadonlySet<NodeId>): boolean {
	const own = targets.filter(t => listEnvironments.has(t.nodeId));
	if(own.some(t => t.cds === undefined || sureWrites.has(t.nodeId))) {
		return true;
	}
	/* a definition under all the conditions of another one adds no path */
	const kept = own.filter(t => !own.some(o => o !== t && (o.cds?.length ?? 0) < (t.cds?.length ?? 0) && (o.cds ?? []).every(c => t.cds?.some(d => d.id === c.id && d.when === c.when))));
	return own.length > 0 && happensInEveryBranch(kept.flatMap(t => t.cds ?? []));
}

/** The functions an active binding (`makeActiveBinding`) bound by `target` runs, the binding itself or the call making it. */
function activeFunctionsOf(target: NodeId, graph: DataflowGraph): NodeId[] {
	const bindings = DfgVertex.isFunctionCall(graph.getVertex(target)) ? Dataflow.sourcesOf(graph, target, EdgeType.DefinedBy) : [target];
	return bindings.flatMap(b => DfgVertex.isVariableDefinition(graph.getVertex(b)) ? Dataflow.targetsOf(graph, b, EdgeType.Calls) : [])
		.filter(fn => DfgVertex.isFunctionDefinition(graph.getVertex(fn)));
}

/** The active bindings of an environment the name `holder` held that the expression assigns to (`e$s <- v`, `e[["s"]] <- v`, `assign("s", v, envir = e)`), with the call assigning and the functions each runs. */
function writtenActiveFields(holder: BrandedIdentifier, before: REnvironmentInformation, after: REnvironmentInformation, graph: DataflowGraph): [NodeId, NodeId, NodeId[]][] {
	const states = (env: REnvironmentInformation) => (Resolve.byName(holder, env) ?? []).map(d => (d as InGraphIdentifierDefinition).envState?.current).filter(isNotUndefined);
	const olds = states(before);
	const fields: [NodeId, NodeId, NodeId[]][] = [];
	for(const now of olds.length === 0 ? [] : states(after).filter(n => !olds.includes(n))) {
		for(const [name, defs] of now.memory) {
			const replaced = olds.flatMap(o => o.lookup(name) ?? []);
			const added = defs.filter(d => !replaced.some(b => b.nodeId === d.nodeId) && !NodeId.isBuiltIn(d.definedAt));
			for(const b of added.length > 0 ? replaced : []) {
				const fns = activeFunctionsOf(b.nodeId, graph);
				for(const d of fns.length > 0 ? added : []) {
					fields.push([d.definedAt, b.nodeId, fns]);
					/* the binding stays active, so the next access runs it again */
					for(const fn of fns) {
						graph.addEdge(d.nodeId, fn, EdgeType.Calls);
					}
				}
			}
		}
	}
	return fields;
}

/** Every access of an active binding runs its function, whether through an environment (`e$ab`, `get("ab", e)`, `as.list(e)`) or by assigning to it (`ab <- 2`): a read becomes a call of it, as one of the list does (see `activeReads`), the calls accessing it call it too and are handed back. */
function callActiveBindingsAccessed(processed: DataflowInformation, before: REnvironmentInformation, graph: DataflowGraph, activeReads: IdentifierReference[]): NodeId[] {
	const calls: NodeId[] = [];
	const readIds = new Set(activeReads.map(r => r.nodeId));
	function call(id: NodeId, fns: readonly NodeId[], binding: NodeId) {
		const vertex = graph.getVertex(id);
		if(DfgVertex.isUse(vertex)) {
			const node = graph.idMap?.get(id);
			if(!readIds.has(id) && node !== undefined && RSymbol.is(node)) {
				readIds.add(id);
				activeReads.push({ nodeId: id, name: node.content, cds: vertex.cds, type: ReferenceType.Variable });
			}
		} else if(DfgVertex.isFunctionCall(vertex) && !fns.every(fn => Dataflow.hasEdge(graph, id, fn, EdgeType.Calls))) {
			graph.addEdge(id, binding, EdgeType.Reads);
			for(const fn of fns) {
				const definition = graph.getVertex(fn);
				if(DfgVertex.isFunctionDefinition(definition) && graph.idMap !== undefined) {
					/* an access is no call of its own, so the binding's function sees what is bound where the access is */
					linkFunctionCallWithSingleTarget(graph, definition, { ...vertex, environment: vertex.environment ?? before }, graph.idMap);
				}
			}
			calls.push(id);
		}
	}
	for(const [id] of processed.graph.vertices(true)) {
		for(const target of Dataflow.targetsOf(graph, id, EdgeType.Reads)) {
			const fns = activeFunctionsOf(target, graph);
			if(fns.length > 0) {
				call(id, fns, target);
			}
		}
	}
	for(const written of processed.out) {
		const bound = written.name === undefined || !('definedAt' in written) ? [] : Resolve.byName(written.name, before) ?? [];
		for(const binding of bound) {
			const fns = binding.nodeId === written.nodeId ? [] : activeFunctionsOf(binding.nodeId, graph);
			if(fns.length > 0) {
				call((written as InGraphIdentifierDefinition).definedAt, fns, binding.nodeId);
			}
		}
	}
	/* the environment is named where it is written or read, `assign("s", v, envir = e)` only reads `e` */
	const used = processed.graph.vertexIdsOfType(VertexType.Use).map(id => graph.idMap?.get(id)).filter(RSymbol.is).map(s => s.content);
	const holders = new Set([...processed.out.map(r => r.name).filter(isNotUndefined), ...used].map(Identifier.getName));
	for(const holder of holders) {
		for(const [at, field, fns] of writtenActiveFields(holder, before, processed.environment, graph)) {
			call(at, fns, field);
		}
	}
	return calls;
}

/** A call handing an environment to a function reading it accesses the environment's active bindings, which only linking the call shows: `f <- function(env) env$a; f(e)`, as does a call of a function reading one it sees: `f <- function() ab; f()`. */
function bindingsCalledThroughCallees(processed: DataflowInformation, before: REnvironmentInformation, graph: DataflowGraph, known: readonly NodeId[], linked: readonly CalledFunctions[]): CalledFunctions[] {
	if(!mayForce(before)) {
		return [];
	}
	const read = linked.flatMap(l => [...transitivelyCalledDefinitions(l, graph, before)].flatMap(({ fn }) => activeBindingsReadIn(fn, l.functionCall, before, graph)));
	return read.concat(callActiveBindingsAccessed(processed, before, graph, []).filter(id => !known.includes(id)).map(functionCall => {
		const fns = new Set(Dataflow.targetsOf(graph, functionCall, EdgeType.Reads).flatMap(t => activeFunctionsOf(t, graph)));
		for(const callee of Dataflow.calleeIdsOf(graph, functionCall).filter(c => !fns.has(c))) {
			readAccessesOfParameters(functionCall, graph.getVertex(callee), graph);
		}
		const called = [...fns].map(fn => graph.getVertex(fn)).filter(v => DfgVertex.isFunctionDefinition(v));
		return { functionCall, called, propagateExitPoints: [] };
	}));
}

/** The active bindings the calls `linked` access through the environments their callees read or write once the calls ran those operations (see {@link instantiateEnvOps}): `g <- function(env) assign("s", 3, envir = env); g(e)`. */
function bindingsAccessedByEnvOps(linked: readonly CalledFunctions[], processed: DataflowInformation, before: REnvironmentInformation, after: REnvironmentInformation, graph: DataflowGraph): CalledFunctions[] {
	const found: CalledFunctions[] = [];
	function runs(functionCall: NodeId, binding: NodeId, fns: readonly NodeId[], access?: NodeId) {
		graph.addEdge(functionCall, binding, EdgeType.Reads);
		if(access !== undefined) {
			graph.addEdge(functionCall, access, EdgeType.Reads);
		}
		found.push({ functionCall, called: fns.map(f => graph.getVertex(f)).filter(v => DfgVertex.isFunctionDefinition(v)), propagateExitPoints: [], alternatives: true });
	}
	for(const calls of linked) {
		for(const { fn } of transitivelyCalledDefinitions(calls, graph, before)) {
			for(const op of fn.envOps?.filter(o => o.kind === EnvOpKind.Read) ?? []) {
				for(const binding of Dataflow.targetsOf(graph, op.id, EdgeType.Reads)) {
					const fns = activeFunctionsOf(binding, graph);
					if(fns.length > 0) {
						runs(calls.functionCall, binding, fns, op.id);
					}
				}
			}
		}
	}
	const used = new Set(processed.graph.vertexIdsOfType(VertexType.Use).map(id => graph.idMap?.get(id)).filter(RSymbol.is).map(s => Identifier.getName(s.content)));
	for(const holder of used) {
		for(const [at, field, fns] of writtenActiveFields(holder, before, after, graph)) {
			runs(at, field, fns);
		}
	}
	return found;
}

/** The active bindings the body of `fn` reads, which the call `functionCall` running it runs: those its reads are linked to, and those its free reads see where the call is (`environment`). */
function activeBindingsReadIn(fn: DataflowGraphVertexFunctionDefinition, functionCall: NodeId, environment: REnvironmentInformation, graph: DataflowGraph): CalledFunctions[] {
	const found: CalledFunctions[] = [];
	function read(id: NodeId, binding: NodeId) {
		const called = activeFunctionsOf(binding, graph).map(f => graph.getVertex(f)).filter(v => DfgVertex.isFunctionDefinition(v));
		if(called.length > 0) {
			/* the access runs the binding only as the call does */
			graph.addEdge(functionCall, binding, EdgeType.Reads);
			graph.addEdge(functionCall, id, EdgeType.Reads);
			/* the body may not reach the access */
			found.push({ functionCall, called, propagateExitPoints: [], alternatives: true });
		}
	}
	for(const id of fn.subflow.graph) {
		/* a free read of the body is bound where the function is called */
		const bindings = Dataflow.targetsOf(graph, id, EdgeType.Reads | EdgeType.DefinedByOnCall);
		for(const binding of bindings) {
			read(id, binding);
		}
		/* one the call of a function around the body is left to resolve (see `linkLiftedReads`) is read there, with the field it accesses */
		const name = bindings.length === 0 && DfgVertex.isUse(graph.getVertex(id)) && graph.idMap !== undefined ? NodeId.recoverBareName(id, graph.idMap) : undefined;
		for(const holder of name === undefined ? [] : Resolve.byName(name, environment) ?? []) {
			read(id, holder.nodeId);
			if(hasEnvState(holder) && graph.idMap !== undefined) {
				bindAccessedField(graph, id, holder.envState, graph.idMap, functionCall);
				const node = graph.idMap.get(id);
				const access = node === undefined ? undefined : RNode.directParent(node, graph.idMap)?.info.id;
				for(const field of Dataflow.targetsOf(graph, access ?? id, EdgeType.Reads)) {
					read(id, field);
				}
			}
		}
	}
	for(const ref of fn.subflow.in) {
		for(const binding of ref.name === undefined ? [] : Resolve.byName(ref.name, environment) ?? []) {
			read(ref.nodeId, binding.nodeId);
		}
	}
	return found;
}

/** The call `call` runs the accesses of `callee` to what its parameters hold: `env$a` and `get(n, envir = env)` for the parameter `env`. */
function readAccessesOfParameters(call: NodeId, callee: DataflowGraphVertexInfo | undefined, graph: DataflowGraph): void {
	const idMap = graph.idMap;
	if(!DfgVertex.isFunctionDefinition(callee) || idMap === undefined) {
		return;
	}
	for(const param of Object.keys(callee.params)) {
		for(const reader of Dataflow.sourcesOf(graph, NodeId.normalize(param), EdgeType.Reads)) {
			const node = idMap.get(reader);
			let access = node && RNode.directParent(node, idMap);
			if(access !== undefined && RArgument.is(access)) {
				access = RNode.directParent(access, idMap);
			}
			if(access !== undefined && DfgVertex.isFunctionCall(graph.getVertex(access.info.id))) {
				graph.addEdge(call, access.info.id, EdgeType.Reads);
			}
		}
	}
}

/** @returns whether `read` sees a definition */
function linkReadNameToWriteIfPossible(read: IdentifierReference, environments: REnvironmentInformation, listEnvironments: Set<NodeId>, sureWrites: ReadonlySet<NodeId>, remainingRead: DefaultMap<NodeId, IdentifierReference[]>, nextGraph: DataflowGraph, activeReads: IdentifierReference[]): boolean {
	const readName = Identifier.boundAs(read.name);
	const isFunc = read.type === ReferenceType.Function || read.type === ReferenceType.BuiltInFunction;
	const probableTarget = readName ? Resolve.byNameAndType(readName, scopeOf(read, environments), read.type) : undefined;

	/* without a target the read stays ingoing (read-ids are unique within the same fold), a later fold may still resolve it */
	if(probableTarget === undefined || !coveredByListDefinitions(probableTarget, listEnvironments, sureWrites)) {
		const has = remainingRead.get(read.nodeId);
		if(!has.some(h => h.nodeId === read.nodeId && h.name === read.name && h.cds === read.cds)) {
			has.push(read);
		}
	}
	if(probableTarget === undefined) {
		/* a data set of an attached package (`starwars` after `library(dplyr)`) is bound by the load */
		if(readName !== undefined && !isFunc) {
			const loads = dataLoadNodesForNamespace(environments, Identifier.getName(readName));
			for(const load of loads) {
				nextGraph.addEdge(read.nodeId, load, EdgeType.Reads);
			}
			/* R finds the data set only as the binding that hid it is removed (`iris <- 1; rm(iris); iris`), a name found nowhere stays missing either way */
			if(loads.length > 0 || BaseDatasets.has(Identifier.getName(readName))) {
				readRemovals(nextGraph, read.nodeId, readName, environments);
			}
		} else if(environments.level > 0) {
			/* a function may still be found around the body, where the binding hiding or removing a closer one matters */
			readRemovals(nextGraph, read.nodeId, readName, environments);
		}
		return false;
	}

	const rid = read.nodeId;
	readRemovals(nextGraph, rid, readName, environments);
	for(const target of probableTarget) {
		const tid = target.nodeId;
		const owner = NodeId.isBuiltIn(tid) && target.name !== undefined ? Identifier.getNamespace(target.name) : undefined;
		/* a package object is only bound once the load attaching it ran */
		for(const load of owner === undefined ? [] : loadNodesForNamespace(environments, String(owner))) {
			nextGraph.addEdge(rid, load, EdgeType.Reads);
		}
		if(NodeId.isBuiltIn(target.definedAt) && isFunc) {
			nextGraph.addEdge(rid, tid, EdgeType.Reads | EdgeType.Calls);
		} else {
			nextGraph.addEdge(rid, tid, EdgeType.Reads);
			if(!isFunc && read.name !== undefined && DfgVertex.isUse(nextGraph.getVertex(rid)) && DfgVertex.isVariableDefinition(nextGraph.getVertex(tid)) && Dataflow.targetsOf(nextGraph, tid, EdgeType.Calls).length > 0) {
				activeReads.push(read);
			}
		}
		if(target.type === ReferenceType.BuiltInConstant) {
			nextGraph.addVertex({
				tag:   VertexType.Value,
				id:    tid,
				cds:   undefined,
				value: valueFromTsValue(target.value)
			}, environments, false);
		}
	}
	return true;
}

interface TransitiveCallee<Fn = DataflowGraphVertexInfo> {
	readonly fn:      Fn
	/** called by the call itself rather than by one of its callees */
	readonly direct?: boolean
	/** the calls on the way to the function, each in the body of the function the one before calls, unless it is `direct` */
	readonly chain?:  readonly NodeId[]
	readonly cds?:    readonly ControlDependency[]
}

/** Expands the functions a call runs with everything they transitively call, so a `<<-` escaping several call levels still folds into the caller. */
function* transitivelyCalledDefinitions({ functionCall, called }: CalledFunctions, graph: DataflowGraph, resolveEnv: REnvironmentInformation): Generator<TransitiveCallee<DataflowGraphVertexFunctionDefinition>> {
	const { idMap } = graph;
	const seen = new Set<NodeId>();
	const stack: TransitiveCallee[] = called.map(fn => ({ fn, direct: true, cds: applyingCall(functionCall, graph) }));
	for(let next = stack.pop(); next !== undefined; next = stack.pop()) {
		const { fn, direct, chain, cds } = next;
		if(!DfgVertex.isFunctionDefinition(fn) || seen.has(fn.id)) {
			continue;
		}
		seen.add(fn.id);
		yield { fn, direct, chain, cds };
		/* what the call of `fn` hands to a parameter, which other calls may bind as well */
		const heldBy = (local: NodeId) => {
			const handed = idMap === undefined ? [] : handedTo(local, { fn, via: chain?.at(-1) ?? functionCall, graph, idMap });
			return handed.length > 0 ? handed : [local];
		};
		for(const [id, call] of Dataflow.callsIn(fn, graph)) {
			if(call.onlyBuiltin || call.name === undefined) {
				continue;
			}
			/* a parameter or local variable holding the function hides what the name is bound to outside */
			const names = calleeNamesOf(call, graph);
			const local = names.flatMap(n => Dataflow.nameReadsOf(n.nodeId, graph)).filter(r => fn.subflow.graph.has(r) && DfgVertex.isVariableDefinition(graph.getVertex(r)));
			const bound = local.length > 0 ? local.flatMap(heldBy) : names.flatMap(({ name }) => Resolve.byNameAndType(name, resolveEnv, ReferenceType.Function)?.map(r => r.nodeId) ?? []);
			/* a closure made within a function writes into the frame of that function first */
			const targets = [...getAllLinkedFunctionDefinitions(new Set(bound), graph)[0]].filter(t => local.length === 0 || graph.isRoot(t.id));
			/* a callee reached only on some paths, or one of several the variable holds, writes only maybe */
			const maybe = targets.length > 1 ? [{ id }] : applyingCall(id, graph);
			for(const target of targets) {
				stack.push({ fn: target, chain: [...chain ?? [], id], cds: call.cds === undefined && maybe === undefined ? cds : withCds(withCds(cds, call.cds), maybe) });
			}
		}
	}
}

/** Drops the top frame, keeping its definitions in the frame below (they outlive it, see the caller). */
function foldFrameIntoParent({ current, level }: REnvironmentInformation): REnvironmentInformation {
	const parent = current.parent.clone(false);
	for(const [name, definitions] of current.memory) {
		parent.writableMemory.set(name, definitions);
	}
	return { current: parent, level: level - 1 };
}

const PrintName = Identifier.make('print');

/** Printing a visible top-level value (or one `capture.output` captures) dispatches to the `print` methods in scope, so the expression calls them: those for the classes the value may have, and what their `NextMethod()` may run, every one if the classes are not known. */
export function printMethodsOf(id: NodeId, environment: REnvironmentInformation, graph: DataflowGraph, info: ClassFlowInfo): ReturnType<typeof linkFunctionCalls> {
	/* printing runs what `print` dispatches to on its own, like `show` for an S4 object */
	const internal = internalGenericMethods(info.ctx.env.builtInFunctionOf(PrintName)?.config?.dispatches ?? [], environment, graph);
	const all = (Resolve.byNameAndType('print', environment, ReferenceType.S3MethodPrefix)?.filter(d => !NodeId.isBuiltIn(d.nodeId)) ?? []).concat(internal);
	const classes = all.length === 0 ? undefined : s3DispatchClassesOf(id, info);
	const methods = printedBy(classes, all, graph);
	if(methods.length === 0) {
		return [];
	}
	for(const method of methods) {
		graph.addEdge(id, method.nodeId, EdgeType.Reads);
	}
	const called = [...getAllLinkedFunctionDefinitions(new Set(methods.map(m => m.nodeId)), graph)[0]];
	/* a method bound outside the graph at hand (of the code `capture.output` prints) is the closure its binding holds */
	for(const value of methods.flatMap(m => graph.hasVertex(m.nodeId) || !isInGraphDefinition(m) ? [] : m.value ?? [])) {
		graph.addEdge(id, value, EdgeType.Calls);
	}
	/* what an internal generic returns, like `format` for a column, is what is printed */
	const returning = new Set(linkedFunctionIds(new Set(internal.map(m => m.nodeId)), graph));
	for(const method of called) {
		graph.addEdge(id, method.id, EdgeType.Calls);
		for(const exit of returning.has(method.id) ? method.exitPoints : []) {
			graph.addEdge(id, exit.nodeId, EdgeType.Reads);
		}
	}
	for(const ref of called.flatMap(c => c.subflow.in)) {
		for(const def of ref.name === undefined ? [] : Resolve.byNameAndType(ref.name, environment, ref.type) ?? []) {
			if(!NodeId.isBuiltIn(def.nodeId)) {
				graph.addEdge(ref.nodeId, def.nodeId, EdgeType.Reads);
			}
		}
	}
	return [{ functionCall: id, called, propagateExitPoints: [], alternatives: called.length > 1 }];
}

/** A call of a built-in generic (`length(x)`, `x$a`, `x + 1`) may run the `<name>.<class>` methods the code itself binds for it, and `new` the `initialize` methods, so it changes what they change, each only maybe. */
function ownMethodsCalledBy(thisGraph: DataflowGraph, environment: REnvironmentInformation, graph: DataflowGraph, ctx: ReadOnlyFlowrAnalyzerContext): CalledFunctions[] {
	const methods = new Map<NodeId, NodeId[]>();
	/* the calls with a method bound in this very frame, which R finds as it is bound right now */
	const boundHere = new Set<NodeId>();
	const add = (call: NodeId, ids: readonly NodeId[]) => methods.set(call, [...methods.get(call) ?? [], ...ids]);
	/* the calls by each name whose `<name>.<class>` methods they may run */
	const generics = new Map<string, NodeId[]>();
	const methodsBound = REnvironment.findBuiltIn(environment.current).methods === true;
	for(const [id, call] of thisGraph.verticesOfType(VertexType.FunctionCall)) {
		if(!call.onlyBuiltin || call.name === undefined || !thisGraph.isRoot(id)) {
			continue;
		}
		/* a built-in may run generics of its own as well (`nrow(x)` asks `dim(x)`) */
		const prefixes = methodsBound ? [...isBuiltInGeneric(call.name, ctx) ? s3MethodPrefixesOf(call.name) : [], ...ctx.env.builtInFunctionOf(call.name)?.config?.dispatches ?? []] : [];
		for(const prefix of prefixes) {
			getOrSet(generics, prefix, () => []).push(id);
		}
		if(call.initializer !== undefined) {
			add(id, Dataflow.targetsOf(graph, id, EdgeType.Calls).filter(t => !NodeId.isBuiltIn(t)));
		}
	}
	for(const frame of generics.size > 0 ? REnvironment.frames(environment.current) : []) {
		/* the frames of the packages bind their own methods, which the configuration states */
		if(frame.t !== undefined || frame.builtInEnv) {
			break;
		}
		for(const [name, definitions] of frame.memory) {
			for(let dot = name.indexOf('.', 1); dot > 0; dot = name.indexOf('.', dot + 1)) {
				for(const call of generics.get(name.slice(0, dot)) ?? []) {
					add(call, definitions.filter(d => !NodeId.isBuiltIn(d.nodeId)).map(d => d.nodeId));
					if(frame === environment.current) {
						boundHere.add(call);
					}
				}
			}
		}
	}
	const found: CalledFunctions[] = [];
	for(const [functionCall, ids] of methods) {
		/* a method bound actively (`makeActiveBinding`) is the function the binding returns once run */
		const returned = ids.flatMap(i => activeFunctionsOf(i, graph)).flatMap(fn => (graph.getVertex(fn) as DataflowGraphVertexFunctionDefinition).exitPoints.map(e => e.nodeId));
		const called = [...getAllLinkedFunctionDefinitions(new Set([...ids, ...returned]), graph)[0]];
		if(called.length > 0) {
			found.push({ functionCall, called, propagateExitPoints: [], alternatives: true });
			/* so its final linking sees this state, not just what is bound at the end */
			const vertex = graph.getVertex(functionCall) as DataflowGraphVertexFunctionCall;
			if(boundHere.has(functionCall)) {
				vertex.methodsAt ??= environment;
				for(const fn of called) {
					linkFreeReads(graph, fn.subflow, fn.id, { ...vertex, environment }, graph.idMap as AstIdMap);
				}
			}
		}
	}
	return found;
}

/** A call of a function the code does not define may run the functions it is handed, each only maybe: `str_replace(s, p, function(m) { n <<- n + 1; m })`. */
function linkCallbacksOfUnseen(thisGraph: DataflowGraph, graph: DataflowGraph, idMap: AstIdMap): CalledFunctions[] {
	return thisGraph.verticesOfType(VertexType.FunctionCall).filter(([id]) => thisGraph.isRoot(id)).map(([functionCall, call]) => {
		const called = [...callbacksOfUnseen(call, graph)];
		for(const fn of called) {
			linkFreeReads(graph, fn.subflow, fn.id, call, idMap);
		}
		return { functionCall, called, propagateExitPoints: [], alternatives: true };
	}).filter(c => c.called.length > 0).toArray();
}

function isBuiltInGeneric(name: Identifier, ctx: ReadOnlyFlowrAnalyzerContext): boolean {
	return InternalGenerics.has(Identifier.getName(name)) || CallProps.hasAny(ctx.env.builtInFunctionOf(name)?.config, CallProp.Generic);
}

/** Notes a binding of `name` a call of a built-in generic may dispatch to (`length.foo`, `Ops.foo`), as only then the calls look for such methods (see {@link ownMethodsCalledBy}). */
export function noteOwnMethod(name: Identifier, environment: REnvironmentInformation, ctx: ReadOnlyFlowrAnalyzerContext): void {
	const plain = Identifier.getName(name);
	for(let dot = plain.indexOf('.', 1); dot > 0; dot = plain.indexOf('.', dot + 1)) {
		const prefix = plain.slice(0, dot);
		if(isGroupGeneric(prefix) || isBuiltInGeneric(prefix, ctx)) {
			REnvironment.findBuiltIn(environment.current).methods = true;
			return;
		}
	}
}

/** Notes that the call `id` binds names we cannot tell (`list2env(l)`), which may be a method of any generic, so a call of one running after it runs what we cannot tell (see `updateNestedFunctionCalls`). */
export function noteUnknownMethods(environment: REnvironmentInformation, id: NodeId): void {
	const builtIn = REnvironment.findBuiltIn(environment.current);
	builtIn.methods = true;
	(builtIn.unknownMethodsAt ??= []).push(id);
}

/** Marks `id` as binding names we cannot tell (`assign(nm, v, envir = e)`, `source(file)`), an unknown side effect that may bind a method as well, unless the `value` it binds (with `elements`, each of its elements) cannot be a function, as R only finds functions as methods. */
export function bindsUnknownNames(graph: DataflowGraph, environment: REnvironmentInformation, id: NodeId, value?: RNode<ParentInformation>, ctx?: ReadOnlyFlowrAnalyzerContext, elements = false): void {
	handleUnknownSideEffect(graph, environment, id);
	if(!cannotBeFunction(value, environment, graph, ctx, elements)) {
		noteUnknownMethods(environment, id);
	}
}

/** How deep {@link cannotBeFunction} follows the values a symbol may hold. */
const MaxValueDepth = 8;

/** The values a definition binds: those it records, else the right-hand side of the plain assignment `x <- v` making it. */
export function valuesBoundBy(definition: NodeId, recorded: readonly NodeId[] | undefined, graph: DataflowGraph): RNode<ParentInformation>[] {
	if(recorded !== undefined && recorded.length > 0) {
		return recorded.map(v => graph.idMap?.get(v)).filter(v => v !== undefined);
	}
	const node = graph.idMap?.get(definition);
	const parent = node?.info.parent === undefined ? undefined : graph.idMap?.get(node.info.parent);
	return RBinaryOp.is(parent) && parent.lhs === node && ['<-', '=', '<<-'].includes(parent.operator) ? [parent.rhs] : [];
}

/** The functions written down that `node` is or, as a symbol, may be bound to in `environment`, also by plain copies (`g <- f`). */
export function functionsNamedBy(node: RNode<ParentInformation> | undefined, environment: REnvironmentInformation, graph: DataflowGraph, depth = 0): NodeId[] {
	if(RFunctionDefinition.is(node)) {
		return [node.info.id];
	}
	return node === undefined || !RSymbol.is(node) || depth >= MaxValueDepth ? [] : (Resolve.byNameAndType(node.content, environment, ReferenceType.Function) ?? []).filter(isInGraphDefinition)
		.flatMap(d => valuesBoundBy(d.nodeId, d.value, graph)).flatMap(v => functionsNamedBy(v, environment, graph, depth + 1));
}

/** Whether the value of `node` (or with `elements` each of its elements) surely is no function: a constant, a call of a built-in stated to return no function, or a symbol bound only to such values. */
export function cannotBeFunction(node: RNode<ParentInformation> | undefined, environment: REnvironmentInformation, graph: DataflowGraph, ctx: ReadOnlyFlowrAnalyzerContext | undefined, elements = false, depth = 0): boolean {
	if(RConstant.is(node)) {
		return true;
	} else if(node === undefined || ctx === undefined || depth >= MaxValueDepth) {
		return false;
	} else if(RSymbol.is(node)) {
		const definitions = Resolve.byName(node.content, environment);
		return definitions !== undefined && definitions.length > 0 && definitions.every(d => {
			/* a definition after the read is not what the read saw */
			const values = isInGraphDefinition(d) && !NodeId.isBuiltIn(d.nodeId) && NodeId.compare(d.nodeId, node.info.id) < 0 ? valuesBoundBy(d.nodeId, d.value, graph) : [];
			return values.length > 0 && values.every(v => v !== node && cannotBeFunction(v, environment, graph, ctx, elements, depth + 1));
		});
	} else if(!RFunctionCall.isNamed(node)) {
		return false;
	}
	const name = node.functionName.content;
	const callees = Resolve.byNameAndType(name, environment, ReferenceType.Function);
	if(callees === undefined || callees.length === 0 || callees.some(d => !NodeId.isBuiltIn(d.nodeId))) {
		return false;
	}
	const builtIn = ctx.env.builtInFunctionOf(name);
	if(elements && builtIn?.processorName === BuiltInProcName.List) {
		return node.arguments.every(a => cannotBeFunction(RArgument.valueOf(a), environment, graph, ctx, false, depth + 1));
	}
	const returns = Record.get(builtIn?.config?.guards, Identifier.getName(name))?.returns;
	const types = typeof returns !== 'object' || returns.dispatchesOn !== undefined ? undefined : elements ? returns.elements : returns.types;
	return types !== undefined && (types & RValueType.Function) === 0;
}

/** Of the definitions `found` for `print`, those printing a value of the class vectors `classes` may run (all of them if the classes are not known), with any that is no `print.<class>` method; links the `NextMethod()` calls of each to the methods after it, any other one if the classes are not known. */
function printedBy(classes: readonly (readonly ClassName[])[] | undefined, found: readonly IdentifierDefinition[], graph: DataflowGraph): readonly IdentifierDefinition[] {
	const methodOf = (d: IdentifierDefinition) => d.name === undefined ? undefined : /^print\.(.+)$/.exec(Identifier.getName(d.name))?.[1];
	const { runs, next } = classes === undefined ? { runs: new Set(found), next: new Map(found.map(m => [m, new Set(found.filter(o => o !== m))])) } : s3Dispatch(classes, found, methodOf);
	for(const [method, after] of next) {
		const targets = linkedFunctionIds(new Set([...after].map(m => m.nodeId)), graph);
		for(const fn of getAllLinkedFunctionDefinitions(new Set([method.nodeId]), graph)[0]) {
			for(const [call, vertex] of Dataflow.callsIn(fn, graph)) {
				if(DfgVertex.hasOrigin(vertex, BuiltInProcName.S3DispatchNext)) {
					for(const t of targets) {
						graph.addEdge(call, t, EdgeType.Calls);
					}
				}
			}
		}
	}
	return found.filter(d => runs.has(d) || methodOf(d) === undefined);
}

/** Whether the definition `id` is made only after `call` ran, so that it replaces what the call writes (`x <- f()`, but not `{ x <- 1; f() }`). */
function isMadeAfter(id: NodeId, call: NodeId, graph: DataflowGraph, idMap: AstIdMap): boolean {
	if(NodeId.isBuiltIn(id) || !idMap.has(id) || !idMap.has(call)) {
		return false;
	}
	const definedBy = Dataflow.targetsOf(graph, id, EdgeType.DefinedBy);
	/* any value is computed before it is assigned, only the body of a loop runs after its variable is set */
	return NodeId.compare(id, call) > 0 || RNode.findEnclosing(call, idMap, n => definedBy.includes(n.info.id) && !RForLoop.is(n)) !== undefined;
}

/** What a closure `written` with `<<-` binds in the `frame` it was made in if that holds the name by the time the closure is called (`h <- function() a <<- 2; a <- 1; h()`). */
function bindSuperWritesIn(frame: Environment, written: REnvironmentInformation, graph: DataflowGraph): REnvironmentInformation {
	for(const [name, definitions] of REnvironment.findGlobal(written.current).memory) {
		const bound = frame.lookup(name);
		const surely = bound?.some(b => b.cds === undefined);
		for(const definition of bound === undefined ? [] : definitions.filter(d => Dataflow.definedBySuperAssignment(graph, d.nodeId))) {
			const own = { ...definition, name, cds: surely ? definition.cds : definition.cds ?? [] };
			if(surely) {
				written = { current: written.current.removeAll([{ name }]), level: written.level };
			}
			written = REnvironment.define(own, false, written);
			/* the binding must stay for the write to land here and not further out */
			for(const b of bound?.filter(b => !NodeId.isBuiltIn(b.nodeId)) ?? []) {
				graph.addEdge(definition.nodeId, b.nodeId, EdgeType.Reads);
			}
		}
	}
	return written;
}

/** That `call` may never run, if a call like `lapply(xs, f)` makes it for each element; `do.call(f, xs)` always does, and returns nothing else. */
function applyingCall(call: NodeId, graph: DataflowGraph): ControlDependency[] | undefined {
	const by = Dataflow.sourcesOf(graph, call, EdgeType.Argument).find(from => {
		const vertex = graph.getVertex(from);
		if(!DfgVertex.isFunctionCall(vertex) || !DfgVertex.hasOrigin(vertex, BuiltInProcName.Apply)) {
			return false;
		}
		const returned = Dataflow.targetsOf(graph, from, EdgeType.Returns);
		return returned.includes(call) ? returned.length > 1 : !vertex.args.map(FunctionArgument.getReference).every(a => a === call || hasElements(a, graph));
	});
	return by === undefined ? undefined : [{ id: by }];
}

/** Whether `argument` is a constant (but for `NULL`) or a range, either of which has an element, or a function. */
function hasElements(argument: NodeId | undefined, graph: DataflowGraph): boolean {
	const vertex = argument === undefined ? undefined : graph.getVertex(argument);
	const node = argument === undefined ? undefined : graph.idMap?.get(argument);
	return DfgVertex.isValue(vertex) && !RSymbol.is(node) || DfgVertex.isFunctionDefinition(vertex) || RBinaryOp.is(node) && node.operator === ':';
}

function updateSideEffectsForCalledFunctions(calledEnvs: ReturnType<typeof linkFunctionCalls>, inputEnvironment: REnvironmentInformation, nextGraph: DataflowGraph, idMap: AstIdMap, listEnvironments: Set<NodeId>, ctx: ReadOnlyFlowrAnalyzerContext) {
	for(const calledEnv of calledEnvs) {
		const { functionCall, alternatives } = calledEnv;
		addEnclosingCds(nextGraph, functionCall);
		const callDependencies = nextGraph.getVertex(functionCall)?.cds;
		for(const { fn: calledFn, direct, chain, cds } of transitivelyCalledDefinitions(calledEnv, nextGraph, inputEnvironment)) {
			if(direct) {
				linkClosureFrameReads(functionCall, calledFn, inputEnvironment, nextGraph);
			}
			inputEnvironment = instantiateEnvOps(functionCall, calledFn, chain ?? [], cds ?? [], inputEnvironment, nextGraph, ctx);
			/* walk the smaller of the two, a script may hold many unknown side effects and a function many vertices */
			const inside = calledFn.subflow.graph;
			const effects = nextGraph.unknownSideEffects;
			for(const effect of inside.size < effects.size ? inside : effects) {
				if(typeof effect !== 'object' && inside.has(effect) && effects.has(effect)) {
					/* every call on the way makes it */
					for(const call of [functionCall, ...chain ?? []]) {
						nextGraph.addEdge(effect, call, EdgeType.SideEffectOnCall);
					}
				}
			}
			// only merge the environments they have in common
			let environment = calledFn.subflow.environment;
			if(environment.level > inputEnvironment.level) {
				/* the callee's own frame dies with the call */
				environment = REnvironment.popLocal(environment);
				/* frames above the caller are ones its closure captured, so fold them back instead of losing their writes */
				while(environment.level > inputEnvironment.level) {
					environment = foldFrameIntoParent(environment);
				}
			}
			if(inputEnvironment.current.closure !== undefined && RNode.strictlyEnclosingFunction(calledFn.id, idMap) === inputEnvironment.current.closure) {
				environment = bindSuperWritesIn(inputEnvironment.current, environment, nextGraph);
			}
			let hasUpdate = false;
			const written: IdentifierDefinition[] = [];
			const envWrites: IdentifierDefinition[] = [];
			/* the bindings of every package layer the caller sees, which the callee shares while nothing writes to them */
			const seenByCaller = new Set(REnvironment.frames(inputEnvironment.current).filter(f => f.t !== undefined).map(f => f.memory));
			for(const current of REnvironment.frames(environment.current)) {
				if(current.t !== undefined) {
					/* the callee sees the caller's packages too, but only one attached inside the body (library()) is its doing, and propagates like R attaching globally */
					if(seenByCaller.has(current.memory)) {
						continue;
					}
					hasUpdate = true;
				}
				for(const definitions of current.memory.values()) {
					for(const def of definitions) {
						if(!NodeId.isBuiltIn(def.definedAt)) {
							hasUpdate = true;
							written.push(def);
							nextGraph.addEdge(def.nodeId, functionCall, EdgeType.SideEffectOnCall);
							/* what a call of the list writes is written by the list, a later read of it looks no further */
							listEnvironments.add(def.nodeId);
							if((def as InGraphIdentifierDefinition).envWrites === true) {
								envWrites.push(def);
							}
						}
					}
				}
			}
			if(!hasUpdate) {
				continue;
			}
			linkWritesCarriedByLoop(nextGraph, functionCall, written, idMap);
			if(envWrites.length > 0) {
				[environment, inputEnvironment] = addEnvironmentWrites(envWrites, environment, inputEnvironment, functionCall, nextGraph);
			}
			[environment, inputEnvironment] = writeIntoClosureFrame(chain?.at(-1) ?? functionCall, calledFn, environment, inputEnvironment, nextGraph);
			const later = [...environment.current.memory.keys()].flatMap(name => (inputEnvironment.current.memory.get(name) ?? []).filter(d => isMadeAfter(d.nodeId, functionCall, nextGraph, idMap)).map(d => ({ name, cds: d.cds })));
			const surelyLater = later.filter(({ cds }) => cds === undefined || cds.every(cd => callDependencies?.some(c => c.id === cd.id && c.when === cd.when)));
			if(surelyLater.length > 0) {
				environment = { current: environment.current.removeAll(surelyLater), level: environment.level };
			}
			const dependencies = cds === undefined ? callDependencies : withCds(callDependencies, cds);
			inputEnvironment = alternatives || surelyLater.length < later.length ? REnvironment.append(inputEnvironment, environment) : REnvironment.overwrite(inputEnvironment, environment, dependencies);
		}
	}
	return inputEnvironment;
}

/** The statements following one that always exits are never analyzed, walks over the AST skip them. */
function markUnreachable<OtherInfo>(dead: readonly PotentiallyEmptyRArgument<OtherInfo & ParentInformation>[], data: DataflowProcessorInformation<OtherInfo & ParentInformation>): void {
	for(const arg of dead) {
		const id = RArgument.unnamedValueOf(arg)?.info.id;
		if(id !== undefined) {
			data.unreachable?.add(id);
		}
	}
}

/**
 * Everything {@link processExpressionList} carries from one top-level statement of a file to the next,
 * so that an incremental analysis can continue the list after the first {@link ExpressionListState#count|count} statements.
 */
export interface ExpressionListState {
	readonly count:            number
	readonly environment:      REnvironmentInformation
	readonly listEnvironments: Set<NodeId>
	/** the writes after an exit that happen whenever the list gets there */
	readonly sureWrites:       Set<NodeId>
	readonly remainingRead:    DefaultMap<NodeId, IdentifierReference[]>
	readonly graph:            DataflowGraph
	readonly out:              IdentifierReference[]
	readonly killed:           KillReference[] | undefined
	readonly exitPoints:       ExitPoint[]
	readonly invertExitCds:    ControlDependency[]
	/** what may be bound where an exit so far left the list */
	readonly exitEnvironment:  REnvironmentInformation | undefined
	readonly processed:        (DataflowCfgInformation | undefined)[]
	readonly defaultReturn:    DataflowCfgInformation | undefined
	readonly initialState:     Set<IdentifierReference> | undefined
	readonly hooks:            DataflowInformation['hooks']
	readonly exited:           boolean
}

/** Where {@link processExpressionList} records and resumes the {@link ExpressionListState} of a file's top-level statements. */
export interface ExpressionListCheckpoints {
	/** The state to continue the list of the file at `fileIndex` with, restoring what the state of `data` held at that point. */
	resume<OtherInfo>(fileIndex: number, data: DataflowProcessorInformation<OtherInfo & ParentInformation>): ExpressionListState | undefined
	/** Whether to record the state after `count` of the `total` statements. */
	wants(count: number, total: number): boolean
	/** Records the state of the list of the file at `fileIndex`, which is updated in place afterward. */
	record<OtherInfo>(fileIndex: number, state: ExpressionListState, data: DataflowProcessorInformation<OtherInfo & ParentInformation>): void
}

/** Processes a list of expressions joining their dataflow graphs accordingly. */
export function processExpressionList<OtherInfo>(
	name: RSymbol<OtherInfo & ParentInformation>,
	args: readonly PotentiallyEmptyRArgument<OtherInfo & ParentInformation>[],
	rootId: NodeId,
	data: DataflowProcessorInformation<OtherInfo & ParentInformation>
): DataflowInformation {
	const fileIndex = data.completeAst.ast.files.findIndex(f => f.root.info.id === rootId);
	const checkpoints = fileIndex >= 0 ? data.checkpoints : undefined;
	const file = fileIndex >= 0 ? data.ctx.files.getFileByPath(data.completeAst.ast.files[fileIndex].filePath ?? '') : undefined;
	/* evaluated code is a root of its own as well */
	const root = data.completeAst.idMap.get(rootId);
	const isRoot = root !== undefined && root.info.parent === undefined;
	/* an incremental analysis continues the list where an earlier one of the same statements left off */
	const resumed = checkpoints?.resume(fileIndex, data);
	let environment = resumed?.environment ?? data.environment;
	const idMap = data.completeAst.idMap;
	/* the writes of this list, to detect whether a read sees one of them */
	const listEnvironments = resumed?.listEnvironments ?? new Set<NodeId>();
	const sureWrites = resumed?.sureWrites ?? new Set<NodeId>();
	const remainingRead = resumed?.remainingRead ?? new DefaultMap<NodeId, IdentifierReference[]>(() => []);
	const nextGraph = resumed?.graph ?? new DataflowGraph(idMap);
	const out: IdentifierReference[] = resumed?.out ?? [];
	/* lazily created - `rm` is rare, so rm-free lists never allocate this */
	let killed: KillReference[] | undefined = resumed?.killed;
	const exitPoints: ExitPoint[] = resumed?.exitPoints ?? [];
	/* what the list stands under as a whole, copied since the vertices share and extend that array */
	const context = data.cds?.slice();
	const invertExitCds: ControlDependency[] = resumed?.invertExitCds ?? [];
	let exitEnvironment = resumed?.exitEnvironment;

	const processedExpressions: (DataflowCfgInformation | undefined)[] = resumed?.processed ?? [];
	let defaultReturnExpr: DataflowCfgInformation | undefined = resumed?.defaultReturn;
	/* R prints what the top level of the analyzed script leaves visible, but not what a sourced file does */
	const autoPrint = autoPrintsStatementsOf(rootId, data);
	let initialState: Set<IdentifierReference> | undefined = resumed?.initialState;
	const hooks: DataflowInformation['hooks'] = resumed?.hooks ?? [];
	let exited = resumed?.exited ?? false;
	if(exited) {
		markUnreachable(args.slice(resumed?.count), data);
	}

	/* every statement adds to the graph, and linking it asks about what is there already */
	nextGraph.keepViews();
	for(let index = resumed?.count ?? 0; !exited && index < args.length; index++) {
		const arg = args[index];
		const expression = RArgument.unnamedValueOf(arg);
		if(expression === undefined) {
			processedExpressions.push(undefined);
			continue;
		}
		(data as Writable<DataflowProcessorInformation<OtherInfo & ParentInformation>>).environment = environment;
		/* a statement runs first where it is first analyzed, a file sourced again later does not move it */
		const order = isRoot && !data.statementOrder?.has(expression.info.id) ? data.statementOrder : undefined;
		const span: [number, number] | undefined = order === undefined ? undefined : [order.size, Infinity];
		if(span !== undefined) {
			order?.set(expression.info.id, span);
		}
		let processed = processDataflowFor(expression, data);
		if(span !== undefined) {
			span[1] = order?.size ?? Infinity;
		}
		const printed = autoPrint && autoPrints(expression, processed, data, nextGraph);
		if(printed) {
			processed = readsOfAutoPrint(processed, expression, data);
		}
		processedExpressions.push(processed);
		/* the expression's graph dies here, what is kept of it afterward is its entry point and its references */
		nextGraph.mergeWith(processed.graph, true, true);
		defaultReturnExpr = processed;
		/* a prior next/break means we do not know if the rest executes */
		if(exitPoints.length > 0) {
			for(const w of processed.out) {
				if(w.cds === undefined) {
					sureWrites.add(w.nodeId);
				}
			}
			processed.out = makeAllMaybe(processed.out, nextGraph, processed.environment, true, invertExitCds);
			processed.in = makeAllMaybe(processed.in, nextGraph, processed.environment, false, invertExitCds);
			processed.unknownReferences = makeAllMaybe(processed.unknownReferences, nextGraph, processed.environment, false);
		}
		hooks.push(...exitPoints.length > 0 ? hooksUnder(processed.hooks, invertExitCds) : processed.hooks);

		// all inputs that have not been written until now are read!
		const activeReads: IdentifierReference[] = [];
		for(const read of processed.in.concat(processed.unknownReferences)) {
			if(!linkReadNameToWriteIfPossible(read, environment, listEnvironments, sureWrites, remainingRead, nextGraph, activeReads) && autoPrint && AmbientStateName.is(read.name)) {
				(initialState ??= new Set()).add(read);
			}
		}
		const accessing = mayForce(environment) ? callActiveBindingsAccessed(processed, environment, nextGraph, activeReads) : [];
		for(const read of activeReads) {
			nextGraph.symbolToCall(read.nodeId, read.name as Identifier, environment, read.cds);
		}

		const calledEnvs = linkFunctionCalls(nextGraph, idMap, processed.graph, [...activeReads.map(r => r.nodeId), ...accessing]);
		if(accessing.length > 0 || calledEnvs.length > 0) {
			calledEnvs.push(...bindingsCalledThroughCallees(processed, environment, nextGraph, accessing, calledEnvs));
		}
		calledEnvs.push(...ownMethodsCalledBy(processed.graph, environment, nextGraph, data.ctx), ...linkCallbacksOfUnseen(processed.graph, nextGraph, idMap));
		if(printed) {
			calledEnvs.push(...printMethodsOf(processed.entryPoint, environment, nextGraph, { graph: nextGraph, idMap, ctx: data.ctx, environment }));
		}
		for(const c of calledEnvs) {
			/* an error which only may be raised stays with the expression it is written in, as with `x <- f()` */
			(processed.exitPoints as Writable<ExitPoint[]>).push(...c.propagateExitPoints.filter(e => errorEscapes(c.functionCall, expression.info.id, idMap, nextGraph)
				|| (happensInEveryBranch(e.cds) && errorEscapes(c.functionCall, expression.info.id, idMap, nextGraph, true)))
				/* in a promise, it is only raised if the promise is forced */
				.map(e => ({ ...e, cds: withCds(e.cds, nextGraph.getVertex(c.functionCall)?.cds?.filter(cd => cd.byPromise)) })));
		}
		for(const c of calledEnvs) {
			if(c.calledBuiltIns !== undefined) {
				processed = applyAmbientStateOfCalledBuiltIns(processed, c.functionCall, c.calledBuiltIns, environment, nextGraph, data);
			}
		}

		if(processed.exitPoints.some(e => e.type === ExitPointType.Error) && file?.continuesAfterErrorAt?.(RNode.span(expression)?.[0] ?? 0)) {
			/* what the expression binds may not be bound once it failed */
			processed = {
				...processed,
				exitPoints:  processed.exitPoints.map(e => e.type === ExitPointType.Error ? { ...e, type: ExitPointType.Default } : e),
				environment: REnvironment.append(environment, processed.environment)
			};
			processedExpressions[processedExpressions.length - 1] = processed;
		}
		const before = environment;
		const exitsBefore = exitPoints.length;
		addNonDefaultExitPoints(exitPoints, invertExitCds, data.cds, processed.exitPoints);
		environment = processed.environment;
		// if the called function has global redefinitions, we have to keep them within our environment
		const beforeCalls = environment;
		environment = updateSideEffectsForCalledFunctions(calledEnvs, environment, nextGraph, idMap, listEnvironments, data.ctx);
		const viaEnvOps = calledEnvs.length > 0 && mayForce(environment) ? bindingsAccessedByEnvOps(calledEnvs, processed, beforeCalls, environment, nextGraph) : [];
		if(viaEnvOps.length > 0) {
			environment = updateSideEffectsForCalledFunctions(viaEnvOps, environment, nextGraph, idMap, listEnvironments, data.ctx);
		}

		/* the statement may be left at any point, before what it writes itself (a block accounts for its own exits), and an error runs the hooks registered so far */
		if((hooks.length > 0 && mayRaise(processed.graph)) || exitPoints.length > exitsBefore) {
			const atExit = hooks.length === 0 && RExpressionList.is(expression) ? environment : REnvironment.append(before, environment);
			exitEnvironment = exitEnvironment === undefined ? atExit : REnvironment.append(exitEnvironment, atExit);
		}

		// removals are already reflected in the threaded environment; we only bubble them (net of later writes)
		if(killed && processed.out.length > 0) {
			killed = cancelRevivedKills(killed, processed.out);
		}
		if(processed.kill?.length) {
			// if we may have already exited (break/next), the removal only happens maybe
			const kills = exitPoints.length > 0 ? makeKillsMaybe(processed.kill, invertExitCds) : processed.kill;
			(killed ??= []).push(...kills);
		}

		for(const ref of processed.out) {
			out.push(ref);
			listEnvironments.add(ref.nodeId);
		}

		/* if at least one exit point encountered happens unconditionally, we exit here (dead code) */
		if(ControlFlow.alwaysExits(processed, context)) {
			/* if there is an always-exit expression, there is no default return active anymore */
			defaultReturnExpr = undefined;
			markUnreachable(args.slice(index + 1), data);
			exited = true;
		}
		if(checkpoints?.wants(index + 1, args.length)) {
			checkpoints.record(fileIndex, {
				count:         index + 1,
				environment,
				listEnvironments,
				sureWrites,
				remainingRead,
				graph:         nextGraph,
				out,
				killed,
				exitPoints,
				invertExitCds,
				exitEnvironment,
				processed:     processedExpressions,
				defaultReturn: defaultReturnExpr,
				initialState,
				hooks,
				exited
			}, data);
		}
	}
	nextGraph.releaseViews();

	if(exitEnvironment !== undefined) {
		environment = exited ? exitEnvironment : REnvironment.append(exitEnvironment, environment);
	}

	if(defaultReturnExpr) {
		exitPoints.push(compactRecord({ type: ExitPointType.Default, nodeId: defaultReturnExpr.entryPoint, cds: data.cds }));
	}

	const ingoing: IdentifierReference[] = [...remainingRead.values()].flat();
	const self = idMap.get(rootId);
	/* `{` may be written as a call, too */
	const withGroup = self?.grouping !== undefined || RFunctionCall.is(self);

	if(withGroup) {
		ingoing.push({ nodeId: rootId, name: name.content, cds: data.cds, type: ReferenceType.Function });
		patchFunctionCall({
			nextGraph,
			rootId,
			name,
			data,
			argumentProcessResult: processedExpressions,
			origin:                BuiltInProcName.ExpressionList
		});
		nextGraph.addEdge(rootId, NodeId.toBuiltIn('{'), EdgeType.Reads | EdgeType.Calls);
		/* a group which never yields a value yields its jumps, just as an `if` does */
		const yielding = exitPoints.filter(e => e.type === ExitPointType.Return || e.type === ExitPointType.Default);
		for(const exit of yielding.length > 0 ? yielding : exitPoints) {
			nextGraph.addEdge(rootId, exit.nodeId, EdgeType.Returns);
		}
	}

	const meId = withGroup ? rootId : (processedExpressions.find(isNotUndefined)?.entryPoint ?? rootId);
	/* an empty group completes on the spot, otherwise the last expression has to be able to reach the end */
	const reachesEnd = withGroup && (processedExpressions.length === 0 || exitPoints.some(e => e.type === ExitPointType.Default));
	const cfgEntry = ControlFlow.inSequence(nextGraph, processedExpressions, reachesEnd ? rootId : undefined);
	/* `{ break }` is entered and left by the jump within it, so its `{` is where that jump leaves the group: whatever catches the jump continues from there instead of from within the group, which keeps the `{` on the control flow rather than beside it as a vertex nothing leads away from. */
	if(withGroup && !reachesEnd) {
		for(let i = 0; i < exitPoints.length; i++) {
			const exit = exitPoints[i];
			nextGraph.addEdge(exit.nodeId, rootId, EdgeType.FlowEdge);
			/* what a `return` hands back and what a `stop` raises stay with the node that does it */
			if(exit.nodeId !== rootId && (exit.type === ExitPointType.Break || exit.type === ExitPointType.Next)) {
				exitPoints[i] = leaveThrough(exit, rootId);
			}
		}
	}

	return {
		/* no active nodes remain, they are consumed within the remaining read collection */
		unknownReferences: [],
		/* at the top of the script, only a read of the options or graphics state nothing set reads the state R starts with, which a write escaping a higher-order call may still replace, see the extractor */
		in:                autoPrint ? ingoing.filter(r => !AmbientStateName.is(r.name) || initialState?.has(r) === true) : ingoing,
		/* a definition that a still-effective removal undid is no longer visible to the outside */
		out:               dropKilledWrites(out, killed),
		environment,
		graph:             nextGraph,
		/* if we have no group, we take the last evaluated expr */
		entryPoint:        meId,
		cfgEntry:          cfgEntry === meId ? undefined : cfgEntry,
		cfgExit:           reachesEnd ? rootId : undefined,
		exitPoints,
		hooks,
		kill:              killed,
	};
}
