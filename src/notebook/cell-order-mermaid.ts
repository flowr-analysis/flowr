import type { CellFacts } from './cell-facts-model';
import { checkOrder } from './cell-session';
import { workingOrders } from './order-search';
import { CellGraph } from './cell-graph';
import type { DataflowGraph } from '../dataflow/graph/graph';
import { DataflowMermaid } from '../util/mermaid/dfg';
import type { MermaidMarkdownMark } from '../util/mermaid/info';
import { Mermaid } from '../util/mermaid/mermaid';

const MaxShownOrders = 64;
/** a node label in mermaid's markdown strings, the form flowR's other graphs use as well */
const label = (title: string, detail?: string) => `"\`${Mermaid.escape(title)}${detail === undefined ? '' : `\n*${Mermaid.escape(detail)}*`}\`"`;

/**
 * The cells of a notebook as mermaid diagrams, see {@link https://mermaid.js.org}, and `name` says what to call a cell.
 * @helper output
 */
export const CellOrderMermaid = {
	name: 'CellOrderMermaid',
	/**
	 * The {@link CellGraph} of the notebook, its vertices boxed by cell: each read of what another cell provides with a reads edge
	 * to where that cell binds it, the reads failing top to bottom and the self-loops of a cell building on its own result marked.
	 */
	graph(this: void, facts: readonly CellFacts[], dataflow: DataflowGraph, label: (cell: number) => string = i => `cell ${i + 1}`): string {
		const graph = CellGraph.compute(dataflow, facts);
		const loops = CellGraph.selfLoops(facts).flatMap(h => [...graph.edgesFrom(h.need.id)].map(([to]) => to)
			.filter(to => facts[h.cell].effects.some(e => 'binds' in e && e.id === to)).flatMap(to => [h.need.id, `${h.need.id}->${to}`]));
		const missing = checkOrder(facts, facts.map((_, i) => i)).flatMap(f => f.missing.filter(m => !m.soft).map(m => m.id));
		const mark = new Set<MermaidMarkdownMark>([...missing, ...loops]);
		return DataflowMermaid.convert({
			graph,
			prefix:              'flowchart BT',
			includeEnvironments: false,
			simplified:          true,
			mark,
			groups:              CellGraph.groups(graph, facts, label)
		}).string;
	},
	/** the working orders as a tree of the cells they run first, an order that cannot run all cells ends in a stuck leaf */
	orders(this: void, facts: readonly CellFacts[], name: (cell: number) => string = i => `cell ${i + 1}`, limit = MaxShownOrders): string {
		const orders = workingOrders(facts).take(limit + 1).toArray();
		const lines = ['flowchart LR', '    root@{ shape: f-circ }'];
		const known = new Set<string>();
		for(const order of orders.slice(0, limit)) {
			let parent = 'root';
			for(const [depth, cell] of order.entries()) {
				const id = `o${order.slice(0, depth + 1).join('_')}`;
				if(!known.has(id)) {
					known.add(id);
					lines.push(`    ${id}[${label(name(cell))}]`, `    ${parent} --> ${id}`);
				}
				parent = id;
			}
			const left = facts.length - order.length;
			if(left === 0) {
				lines.push(`    style ${parent} stroke:#009e73,stroke-width:3px`);
			} else {
				const stuck = label(`stuck, ${left} cell${left === 1 ? '' : 's'} cannot run`);
				lines.push(`    ${parent} --> ${parent}_stuck([${stuck}])`);
			}
		}
		if(orders.length > limit) {
			lines.push(`    more([${label('and more orders')}])`, '    root -.-> more');
		}
		return lines.join('\n');
	}
} as const;
