import type { DataflowGraph } from '../graph/graph';
import { DfEdge, EdgeType } from '../graph/edge';
import { DfgVertex } from '../graph/vertex';
import type { NodeId } from '../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { type Origin, OriginType } from './dfg-get-origin';

/** the edges handing a value on as it is */
const BindingEdges: ReadonlySet<EdgeType> = new Set([EdgeType.Reads, EdgeType.DefinedBy, EdgeType.DefinedByOnCall]);

function holdsFunction(graph: DataflowGraph, id: NodeId): boolean {
	const reached = new Set([id]);
	for(const at of reached) {
		if(DfgVertex.isFunctionDefinition(graph.getVertex(at))) {
			return true;
		}
		for(const [target, { types }] of graph.edgesFrom(at)) {
			if(BindingEdges.has(types)) {
				reached.add(target);
			}
		}
	}
	return false;
}

function aliasIdsOf(graph: DataflowGraph, id: NodeId): Set<NodeId> {
	const sourceHoldsFunction = holdsFunction(graph, id);
	const visited = new Set<NodeId>();
	const aliases = new Set<NodeId>();
	/* another mention of the source is no alias, only what is defined by it on the way is */
	const open: { readonly at: NodeId, readonly isAlias: boolean }[] = [{ at: id, isAlias: false }];
	for(let next = open.pop(); next !== undefined; next = open.pop()) {
		const { at, isAlias } = next;
		if(visited.has(at)) {
			continue;
		}
		for(const [reader, edge] of graph.edgesTo(at)) {
			if(!BindingEdges.has(edge.types)) {
				continue;
			}
			const bindsSource = (isAlias || DfEdge.isOnlyType(edge, EdgeType.DefinedBy)) && !visited.has(reader);
			if(!bindsSource) {
				open.push({ at: reader, isAlias });
			} else if(sourceHoldsFunction || !DfgVertex.isFunctionCall(graph.getVertex(reader))) {
				/* a call only hands on the source if it is a function, else the result of the call is a new value */
				open.push({ at: reader, isAlias: true });
				aliases.add(reader);
			}
		}
		for(const [parameter, edge] of graph.edgesFrom(at)) {
			if(DfEdge.isOnlyType(edge, EdgeType.DefinesOnCall)) {
				open.push({ at: parameter, isAlias: true });
				aliases.add(parameter);
			}
		}
		visited.add(at);
	}
	return aliases;
}

/**
 * The aliases of a node, everything that later holds the same value because it was assigned or passed on from it:
 * the opposite direction of {@link getOriginInDfg}, but transitive.
 * @useInstead {@link Dataflow.aliases}
 */
export function getAliasesInDfg(this: void, graph: DataflowGraph, id: NodeId): Origin[] {
	return Array.from(aliasIdsOf(graph, id), alias => {
		const vertex = graph.getVertex(alias);
		return {
			type: DfgVertex.isFunctionCall(vertex) ? OriginType.FunctionCallOrigin
				: DfgVertex.isVariableDefinition(vertex) ? OriginType.WriteVariableOrigin : OriginType.ReadVariableOrigin,
			id: alias
		};
	});
}
