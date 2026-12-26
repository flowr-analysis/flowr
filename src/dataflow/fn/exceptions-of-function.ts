import { NodeId } from '../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { type ControlDependency, ExitPointType } from '../info';
import { BuiltInProcName } from '../environments/built-in-proc-name';
import type { CallGraph } from '../graph/call-graph';
import type { DataflowGraph } from '../graph/graph';
import { type DataflowGraphVertexArgument, DfgVertex } from '../graph/vertex';
import { RNode } from '../../r-bridge/lang-4.x/ast/model/model';
import { RSymbol } from '../../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import { type BrandedIdentifier, Identifier } from '../environments/identifier';
import { RString } from '../../r-bridge/lang-4.x/ast/model/nodes/r-string';
import { RArgument } from '../../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { RFunctionCall } from '../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { RFunctionDefinition } from '../../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';
import { ArgProp, CallProp } from '../environments/built-in-props';
import { builtInLookup } from '../environments/query-fn-props';
import type { BuiltInLookup } from './frame-reflection';
import { namesAnErrorHandler } from './condition-handlers';
import { memoize } from '../../util/collections/defaultmap';
import { ReachSummaries } from '../../util/fixpoint';

export interface ExceptionPoint {
	id:   NodeId;
	cds?: readonly ControlDependency[];
}

/** The exceptions each function may raise, keyed by the id of its definition. */
export type ExceptionsByFunction = Record<NodeId, ExceptionPoint[]>;

/** Whether the vertex catches an error raised below it, which ends the walk. */
export function catches(vertex: DataflowGraphVertexArgument | undefined, graph: Pick<DataflowGraph, 'getVertex' | 'idMap'>, info: BuiltInLookup): boolean {
	if(!DfgVertex.isFunctionCall(vertex) || !DfgVertex.hasOrigin(vertex, BuiltInProcName.Try)) {
		return false;
	}
	const { sig, aborts } = info(vertex.name) ?? {};
	if(aborts === false) {
		return false;
	} else if(sig === undefined || !sig.some(([, props]) => (props & ArgProp.Callee) !== 0)) {
		return true;
	}
	const node = graph.idMap?.get(vertex.id);
	return RFunctionCall.is(node) && namesAnErrorHandler(node.arguments);
}

/** The formal `try`, `tryCatch` and their kin take the code under. */
const Block: BrandedIdentifier = 'expr';

/** Whether the call is written in the block of a construct catching what it raises, which keeps an error its callee raises from reaching the function around it. */
export function guarded(id: NodeId, graph: Pick<DataflowGraph, 'getVertex' | 'idMap'>, info: BuiltInLookup): boolean {
	const idMap = graph.idMap;
	let node = idMap?.get(id);
	while(idMap !== undefined && node !== undefined && !RFunctionDefinition.is(node)) {
		const parent = RNode.directParent(node, idMap);
		if(RArgument.is(node) && (node.name === undefined || node.name.content === Block) && RFunctionCall.is(parent) && catches(graph.getVertex(parent.info.id), graph, info)) {
			return true;
		}
		node = parent;
	}
	return false;
}

/** Whether all the call `id` may be of are built-ins of which one raises, where flowR settled that only by linking its name (`h <- stop; h("a")`) or makes the call for what another is handed (`lapply(x, stop)`). */
function linksToThrower(id: NodeId, graph: CallGraph, info: BuiltInLookup): boolean {
	const call = graph.getVertex(id);
	if(!DfgVertex.isFunctionCall(call) || call.origin === 'unnamed' || call.origin.some(o => o !== BuiltInProcName.Function)) {
		return false;
	}
	const targets = graph.edgesFrom(id).keys().filter(t => NodeId.isBuiltIn(t) || DfgVertex.isFunctionDefinition(graph.getVertex(t))).toArray();
	return targets.every(NodeId.isBuiltIn) && targets.some(t => {
		const [pkg, fn] = NodeId.toPkgFn(t) ?? [];
		return ((info(fn === undefined ? NodeId.fromBuiltIn(t) : Identifier.make(fn, pkg))?.props ?? 0) & CallProp.Throws) !== 0;
	});
}

/** Whether the call raises what no exit point says: it is linked to a built-in that does, or runs one for what it is handed (`lapply(x, stop)`, `tryCatch(x, warning = stop)`). */
function runsThrower(call: DataflowGraphVertexArgument, graph: CallGraph, info: BuiltInLookup): boolean {
	const idMap = graph.idMap;
	if(idMap === undefined || !DfgVertex.isFunctionCall(call)) {
		return false;
	} else if(RFunctionCall.is(idMap.get(call.id)) && linksToThrower(call.id, graph, info)) {
		return true;
	}
	return graph.edgesFrom(call.id).keys().some(id => {
		const name = idMap.get(id);
		if(name !== undefined && !((RSymbol.is(name) || RString.is(name)) && idMap.get(name.info.parent ?? '')?.info.parent === call.id)) {
			return false;
		}
		return id !== call.id && linksToThrower(id, graph, info);
	});
}

/** Whether the call an exit point sits on is one of a function the program binds to the name of one that raises (`stop <- function(...) 1`), known only once the calls are linked. */
function isShadowed(id: NodeId, graph: CallGraph, info: BuiltInLookup): boolean {
	const call = graph.getVertex(id);
	if(!DfgVertex.isFunctionCall(call)) {
		return false;
	} else if(DfgVertex.hasOrigin(call, BuiltInProcName.Apply)) {
		return !runsThrower(call, graph, info);
	}
	/* `rlang::abort` is that of rlang, even within a wrapper of the same name */
	return Identifier.getNamespace(call.name) === undefined && graph.edgesFrom(id).keys().some(t => {
		const target = graph.getVertex(t);
		return NodeId.isWritten(t) && DfgVertex.isFunctionDefinition(target) && (target.cds ?? []).length === 0;
	});
}

type Raised = ReadonlyMap<NodeId, ExceptionPoint>;
const RaisesNothing: Raised = new Map();

function joinRaised(a: Raised, b: Raised): Raised {
	if(b.size === 0 || b.keys().every(k => a.has(k))) {
		return a;
	} else if(a.size === 0) {
		return b;
	}
	const joined = new Map(a);
	for(const [at, point] of b) {
		if(!joined.has(at)) {
			joined.set(at, point);
		}
	}
	return joined;
}

/** What to ask for beyond the definition itself, see {@link exceptionsOfFunction}. */
export interface FunctionExceptionsOptions {
	/** seeds additional throwers, e.g. the result of an earlier call, so their callees are counted too */
	readonly knownThrower?: ExceptionsByFunction
}

/**
 * The `NodeId`s of functions that may throw exceptions when called by `id`, restricted to functions known by flowR.
 * @useInstead {@link FunctionSemantics.exceptions}
 */
export function exceptionsOfFunction(this: void, id: NodeId, graph: CallGraph, { knownThrower = {} }: FunctionExceptionsOptions = {}): ExceptionsByFunction {
	return exceptionsOfFunctions([id], graph, { knownThrower });
}

/**
 * {@link exceptionsOfFunction} for several definitions of one call graph at once: what a call raises is summarized once and
 * shared by every definition reaching it, rather than walked again per definition. Answers for the `ids` and every
 * definition the walk passed.
 * @useInstead {@link FunctionSemantics.exceptionsOfAll}
 */
export function exceptionsOfFunctions(this: void, ids: Iterable<NodeId>, graph: CallGraph, { knownThrower = {} }: FunctionExceptionsOptions = {}): ExceptionsByFunction {
	const info = builtInLookup();
	const isGuarded = memoize((n: NodeId) => guarded(n, graph, info));
	const own = new Map<NodeId, Raised>();
	const defs: NodeId[] = [];
	const raised = new ReachSummaries<NodeId, Raised>(current => {
		const known = knownThrower[current];
		if(known !== undefined) {
			own.set(current, new Map(known.map(e => [e.id, e])));
			return [];
		}
		const vertex = graph.getVertex(current);
		if(vertex === undefined || NodeId.isBuiltIn(current)) {
			return [];
		}
		if(DfgVertex.isFunctionDefinition(vertex)) {
			defs.push(current);
			own.set(current, new Map(vertex.exitPoints.filter(e => e.type === ExitPointType.Error && !isShadowed(e.nodeId, graph, info)).map(e => [e.nodeId, { id: e.nodeId, cds: e.cds }])));
		} else if(runsThrower(vertex, graph, info)) {
			own.set(current, new Map([[current, { id: current, cds: vertex.cds }]]));
		}
		/* a guarded call is only ever reached through the construct guarding it, which ends the walk of its own */
		return graph.edgesFrom(current).keys().filter(n => !isGuarded(n));
	}, n => own.get(n), { empty: RaisesNothing, concat: joinRaised });
	const result: ExceptionsByFunction = {};
	for(const id of ids) {
		result[id] = [...raised.of(id).values()];
	}
	for(const def of defs) {
		result[def] ??= [...raised.of(def).values()];
	}
	return result;
}
