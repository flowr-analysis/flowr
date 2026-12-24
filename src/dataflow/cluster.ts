import { closure } from '../util/fixpoint';
import type { DataflowGraph } from './graph/graph';
import type { NodeId } from '../r-bridge/lang-4.x/ast/model/processing/node-id';
import { DfEdge, EdgeType } from './graph/edge';
import { guard } from '../util/assert';
import { DfgVertex } from './graph/vertex';
import { Identifier } from './environments/identifier';

export type DataflowGraphClusters = DataflowGraphCluster[];
export interface DataflowGraphCluster {
	/**
	 * The node which started the cluster,
	 * as this is theoretically picked random, there are just two guarantees you can rely on:
	 *
	 * 1. The node is part of the `members` as well
	 * 2. At one point during the clustering, the node wsa considered as a starting point
	 *
	 * In general, this is more of a debugging aid/representative of the cluster.
	 */
	readonly startNode:             NodeId;
	/** All nodes that are part of this cluster */
	readonly members:               readonly NodeId[];
	/** If the cluster contains unknown side effects */
	readonly hasUnknownSideEffects: boolean;
}

/** Find all clusters in the given dataflow graph. */
export function findAllClusters(graph: DataflowGraph): DataflowGraphClusters {
	const clusters: DataflowGraphClusters = [];
	// we reverse the vertices since dependencies usually point "backwards" from later nodes
	const ids = graph.vertices(true).map(([id]) => id).toArray().reverse();
	/* walking the ids picks the same start nodes in the same order as draining the set did, without re-opening an
	 * iterator over the shrinking set for every cluster */
	const notReached = new Set<NodeId>(ids);
	for(const startNode of ids) {
		if(!notReached.delete(startNode)) {
			continue;
		}
		const members = Array.from(makeCluster(graph, startNode, notReached));
		members.forEach(member => notReached.delete(member));
		clusters.push({ startNode, members, hasUnknownSideEffects: graph.unknownSideEffects.has(startNode) });
	}
	return clusters;
}

/** The nodes of `unclustered` belonging together with `from`: the exit points of a definition and what shares an edge with a member. */
function makeCluster(graph: DataflowGraph, from: NodeId, unclustered: ReadonlySet<NodeId>): Set<NodeId> {
	return closure([from], current => {
		const info = graph.getVertex(current);
		guard(info !== undefined, () => `Vertex ${current} not found in graph`);
		/* the content of a block is only part of the cluster if it is returned */
		const onlyReturned = DfgVertex.isFunctionCall(info) && info.onlyBuiltin && Identifier.getName(info.name) === '{';
		const reached = DfgVertex.isFunctionDefinition(info) ? info.exitPoints.map(e => e.nodeId) : [];
		for(const edges of [graph.edgesFrom(current), graph.edgesTo(current)]) {
			for(const [dest, e] of edges) {
				/* control flow connects every statement of a program, so clustering along it would yield one cluster */
				if(!DfEdge.isOnlyControlFlow(e) && !(onlyReturned && DfEdge.doesNotIncludeType(e, EdgeType.Returns))) {
					reached.push(dest);
				}
			}
		}
		return reached.filter(dest => unclustered.has(dest));
	});
}
