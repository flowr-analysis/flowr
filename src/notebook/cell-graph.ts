import { DataflowGraph } from '../dataflow/graph/graph';
import { EdgeType } from '../dataflow/graph/edge';
import { type DataflowGraphVertexInfo, DfgVertex } from '../dataflow/graph/vertex';
import type { NodeId } from '../r-bridge/lang-4.x/ast/model/processing/node-id';
import { SourceRange } from '../util/range';
import { binds, type CellFacts } from './cell-order';

/**
 * A cell graph is the dataflow graph of what the cells of a notebook read of each other: the vertices that read
 * what another cell provides, the vertices of the other cells that provide it, and a reads edge from each read to them.
 * Like a {@link CallGraph} it is a view of the dataflow graph, so whatever draws one draws the other.
 */
export type CellGraph = DataflowGraph;

/**
 * Helper object for cell graphs, see {@link CellGraph}.
 * @helper dataflow
 */
export const CellGraph = {
	name: 'CellGraph',
	/** The cell graph of the notebook whose cells have the `facts`, out of its whole dataflow `graph`. */
	compute(this: void, graph: DataflowGraph, facts: readonly CellFacts[]): CellGraph {
		const result: CellGraph = new DataflowGraph(graph.idMap);
		const add = (id: NodeId) => {
			const vertex = graph.getVertex(id);
			/* without the environments, which only the analysis needs and which can take gigabytes to serialize */
			if(vertex !== undefined && !result.hasVertex(id)) {
				result.addVertex({ ...vertex, environment: undefined, ...DfgVertex.isFunctionDefinition(vertex) ? { subflow: { ...vertex.subflow, environment: undefined } } : {} } as DataflowGraphVertexInfo, undefined, true);
			}
			return vertex !== undefined;
		};
		for(const f of facts) {
			for(const need of f.needs.filter(n => add(n.id))) {
				for(const e of need.providers.flatMap(p => facts[p].effects)) {
					if('binds' in e && e.id !== undefined && need.anyOf.some(s => binds(e.binds, s)) && add(e.id)) {
						result.addEdge(need.id, e.id, EdgeType.Reads);
					}
				}
			}
		}
		return result;
	},
	/** The vertices of `graph` boxed by the cell (or file) whose lines they stand in, `label` saying what to call each box. */
	groups(this: void, graph: DataflowGraph, facts: readonly CellFacts[], label: (cell: number) => string = i => `cell ${i + 1}`): { readonly label: string, readonly ids: ReadonlySet<NodeId> }[] {
		const ids = facts.map(() => new Set<NodeId>());
		for(const id of graph.rootIds()) {
			const node = graph.idMap?.get(id);
			const line = SourceRange.getStartLine(node?.location);
			/* the cells of a project are whole files, which all start at line 1 */
			const cell = line === undefined ? -1 : facts.findIndex(f => (f.cell.file === undefined || f.cell.file === node?.info.file) && line >= f.cell.from && line <= f.cell.to);
			ids[cell]?.add(id);
		}
		return facts.map((_, i) => ({ label: label(i), ids: ids[i] }));
	}
} as const;
