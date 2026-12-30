import { type NamedGraph, GraphDiff, GraphDifferenceReport, initDiffContext } from '../../util/diff-graph';
import type { GenericDiffConfiguration } from '../../util/diff';
import { diffDataflowGraph } from './diff-dataflow-graph';
import { DataflowGraph, UnknownSideEffect } from './graph';
import { AmbientAccess } from './ambient-access';
import type { ReadOnlyFlowrAnalyzerContext } from '../../project/context/flowr-analyzer-context';
import type { AstIdMap } from '../../r-bridge/lang-4.x/ast/model/processing/decorate';
import { guard } from '../../util/assert';
import { NodeId } from '../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { SlicingCriterion } from '../../slicing/criterion/parse';
import { DfEdge, EdgeType } from './edge';
import { DefaultMap } from '../../util/collections/defaultmap';
import { closure } from '../../util/fixpoint';
import { type DataflowGraphVertexFunctionDefinition, type DataflowGraphVertexInfo, DfgVertex } from './vertex';

/** what {@link GraphHelper.reachable} follows and where it stops */
export interface ReachOptions {
	/** the edge types to follow, for each vertex if it is a function, every edge when left out */
	readonly follow?:   number | ((vertex: DataflowGraphVertexInfo) => number);
	/** the only ids the walk may enter, e.g. the ids of one function definition */
	readonly consider?: ReadonlySet<NodeId>;
	/** whether the control dependencies of a vertex count as edges of their own */
	readonly cds?:      boolean;
	/** an endpoint: it is part of the result, what it leads to is not */
	readonly stopAt?:   (id: NodeId) => boolean;
}

/** The `ids` at an end of edges carrying `types`, with those a call and what it changes meet in replaced by what is `beyond` them, see {@link NodeId.sharedEffects}. */
export function throughSharedEffects(ids: NodeId[], types: EdgeType, beyond: (shared: NodeId) => Iterable<NodeId>): NodeId[] {
	return (types & EdgeType.SideEffectOnCall) === 0 || !ids.some(NodeId.isSharedEffects) ? ids
		: closure(ids, id => NodeId.isSharedEffects(id) ? beyond(id) : []).values().filter(id => !NodeId.isSharedEffects(id)).toArray();
}

/**
 * The underlying functions which work for any graph* like view.
 * @useInstead {@link Dataflow}
 * @helper dataflow
 */
export const GraphHelper = {
	name: 'GraphHelper',
	/** The pieces a graph comparison is built from, for a view that brings its own edge shape. */
	diff: GraphDiff,
	/** Compare two dataflow graphs and return a report on the differences. */
	diffGraphs<G extends DataflowGraph>(this: void, left: NamedGraph<G>, right: NamedGraph<G>, config?: Partial<GenericDiffConfiguration>): GraphDifferenceReport {
		if(left.graph === right.graph) {
			return new GraphDifferenceReport();
		}
		const ctx = initDiffContext(left, right, config);
		diffDataflowGraph(ctx);
		return ctx.report;
	},
	/** Resolves the dataflow graph ids from slicing criterion form to ids. */
	resolveGraphCriteria<G extends DataflowGraph>(graph: G, ctx: ReadOnlyFlowrAnalyzerContext, idMap?: AstIdMap): G {
		const resolveMap = idMap ?? graph.idMap;
		guard(resolveMap !== undefined, 'idMap must be provided to resolve the graph');

		const cache = new Map<NodeId, NodeId>();

		const resolve = (id: NodeId): NodeId => {
			const cached = cache.get(id);
			if(cached !== undefined) {
				return cached;
			}
			const resolved = SlicingCriterion.tryParse(id, resolveMap) ?? id;

			cache.set(id, resolved);
			return resolved;
		};

		const resultGraph = new DataflowGraph(resolveMap);
		const roots = graph.rootIds();

		/* recreate vertices */
		for(const [id, vertex] of graph.vertices(true)) {
			resultGraph.addVertex({
				...vertex,
				id:  resolve(id),
				cds: vertex.cds?.map(cd => ({ ...cd, id: resolve(cd.id) })),
				...(vertex.link ? { link: { ...vertex.link, origin: vertex.link.origin.map(resolve) } } : {})
			}, ctx.env.makeCleanEnv(), roots.has(id));
		}
		/* recreate edges */
		for(const [from, targets] of graph.edges()) {
			for(const [to, info] of targets) {
				for(const type of DfEdge.splitTypes(info)) {
					resultGraph.addEdge(
						resolve(from),
						resolve(to),
						type
					);
				}
			}
		}

		for(const unknown of graph.unknownSideEffects) {
			const { id, linkTo } = UnknownSideEffect.split(unknown);
			resultGraph.markIdForUnknownSideEffects(resolve(id), linkTo);
		}
		for(const id of graph.ambientAccessIds()) {
			resultGraph.recordAmbientAccess(resolve(id), AmbientAccess.names(graph.ambientAccessOf(id) as AmbientAccess));
		}

		return resultGraph as G;
	},
	/** The ids of the parameters of a function definition, in order (empty if it has none). */
	parametersOf(this: void, definition: DataflowGraphVertexFunctionDefinition): NodeId[] {
		return Object.keys(definition.params ?? {}).map(NodeId.normalize);
	},
	/** The ids at the far end of the outgoing edges of `node` that carry any of `types` (empty if there are none). */
	targetsOf(this: void, graph: DataflowGraph, node: NodeId, types: EdgeType): NodeId[] {
		const found: NodeId[] = [];
		for(const [target, edge] of graph.edgesWith(node, types)) {
			if(DfEdge.includesType(edge, types)) {
				found.push(target);
			}
		}
		return throughSharedEffects(found, types, shared => graph.edgesFrom(shared).keys());
	},
	/** The ids of the function definitions a call is linked to by a {@link EdgeType.Calls} edge (empty if none, e.g. for built-ins). */
	calleeIdsOf(this: void, graph: DataflowGraph, call: NodeId): NodeId[] {
		return GraphHelper.targetsOf(graph, call, EdgeType.Calls).filter(t => DfgVertex.isFunctionDefinition(graph.getVertex(t)));
	},
	/** The vertices of {@link GraphHelper.calleeIdsOf}. */
	calleesOf(this: void, graph: DataflowGraph, call: NodeId): IteratorObject<DataflowGraphVertexFunctionDefinition> {
		return GraphHelper.calleeIdsOf(graph, call).values().map(id => graph.getVertex(id) as DataflowGraphVertexFunctionDefinition);
	},
	/** The ids of the arguments a parameter of a function definition is bound to on calls ({@link EdgeType.DefinedByOnCall}), empty if there are none. */
	argumentsBoundTo(this: void, graph: DataflowGraph, parameter: NodeId): IteratorObject<NodeId> {
		return GraphHelper.targetsOf(graph, parameter, EdgeType.DefinedByOnCall).values();
	},
	/** The ids reachable from `seed` (itself included) by following outgoing edges in the graph. */
	reachable<G extends DataflowGraph>(this: void, graph: G, seed: NodeId | Iterable<NodeId>, { follow, consider, cds, stopAt }: ReachOptions = {}): Set<NodeId> {
		const pending: NodeId[] = typeof seed === 'object' ? [...seed] : [seed];
		const visited = new Set<NodeId>();
		for(let current = pending.pop(); current !== undefined; current = pending.pop()) {
			if(visited.has(current) || (consider !== undefined && !consider.has(current))) {
				continue;
			}
			visited.add(current);
			const vertex = graph.getVertex(current);
			if(vertex === undefined || stopAt?.(current)) {
				continue;
			}
			const followed = typeof follow === 'function' ? follow(vertex) : follow;
			for(const [to, types] of followed === undefined ? graph.edgesFrom(current) : graph.edgesWith(current, followed)) {
				if(followed === undefined || DfEdge.includesType(types, followed)) {
					pending.push(to);
				}
			}
			for(const cd of cds ? vertex.cds ?? [] : []) {
				pending.push(cd.id);
			}
		}
		return visited;
	},
	/** Determines whether there is a path from `from` to `to` in the given graph (via any edge type, only respecting direction) */
	reaches<G extends DataflowGraph>(this: void, from: NodeId, to: NodeId, graph: G, knownReachability: DefaultMap<NodeId, Set<NodeId>> = new DefaultMap(() => new Set())): boolean {
		const visited: Set<NodeId> = new Set();
		const toVisit: NodeId[] = [from];

		for(let currentId = toVisit.pop(); currentId !== undefined; currentId = toVisit.pop()) {
			if(visited.has(currentId)) {
				continue;
			}
			if(currentId === to || knownReachability.get(currentId).has(to)) {
				knownReachability.get(from).add(to);
				return true;
			}
			visited.add(currentId);
			for(const [tar] of graph.edgesFrom(currentId)) {
				toVisit.push(tar);
			}
		}
		return false;
	},

} as const;