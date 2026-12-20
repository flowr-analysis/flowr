import { DataflowMermaid } from '../../util/mermaid/dfg';
import { df2quads } from './quads';

/**
 * Renders dataflow graphs and their views. This is no part of {@link GraphHelper}, as rendering needs {@link Dataflow}, which builds on it.
 * @useInstead {@link Dataflow.visualize}
 * @helper dataflow
 */
export const GraphVisualize = {
	name: 'GraphVisualize',
	/** Mermaid rendering helper for dataflow graphs - {@link DataflowMermaid.url}, {@link DataflowMermaid.raw} - to render the graph as a mermaid graph (e.g., in markdown or the mermaid live editor) - {@link DataflowMermaid.convert} - for the underlying transformation */
	get mermaid() {
		return DataflowMermaid;
	},
	quads: { convert: df2quads }
} as const;
