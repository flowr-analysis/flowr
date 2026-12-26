import type { BaseQueryFormat, BaseQueryResult, BasicQueryData } from '../../base-query-format';
import type { DataflowGraph } from '../../../dataflow/graph/graph';
import { queryHeader, summarizeIdsIfTooLong } from '../../query-print';
import Joi from 'joi';
import type { SupportedQuery } from '../../query';
import type { NodeId } from '../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { Dataflow } from '../../../dataflow/graph/df-helper';
import { metaSince, warnUnlessSingleQuery } from '../../query-meta';
import { type DataflowGraphClusters, findAllClusters } from '../../../dataflow/cluster';
import { markdownFormatter } from '../../../util/text/ansi';
import { simplifiedDataflow } from './simplified-dataflow';

/** Executes the given dataflow queries. */
export async function executeDataflowQuery({ analyzer }: BasicQueryData, queries: readonly DataflowQuery[]): Promise<DataflowQueryResult> {
	warnUnlessSingleQuery('Dataflow', queries);
	const startTime = Date.now();
	const { graph } = await analyzer.dataflow();
	const simplifiedGraph = queries.some(q => q.simplified) ? simplifiedDataflow(graph, analyzer) : undefined;
	const clusters = queries.some(q => q.clusters) ? findAllClusters(graph) : undefined;
	return {
		...metaSince(startTime),
		graph: queries.every(q => q.environments === false) ? graph.withoutEnvironments() : graph,
		...(simplifiedGraph && { simplifiedGraph }),
		...(clusters && { clusters })
	};
}

/** Above this many characters, the mermaid.live link is dropped from the REPL output (large graphs produce megabyte-sized base64 urls). */
const MaxMermaidUrlLength = 8000;

/** Returns the dataflow graph of the analysis, on request with a simplified view on it and its clusters. */
export interface DataflowQuery extends BaseQueryFormat {
	readonly type:          'dataflow';
	/** Whether to include the environments of the vertices and function definitions (default), see {@link DataflowGraph#withoutEnvironments}. */
	readonly environments?: boolean;
	/** Also return the graph reduced to definitions, uses, and calls, which is easier to read. */
	readonly simplified?:   boolean;
	/** Also return the connected parts of the graph. */
	readonly clusters?:     boolean;
}

export interface DataflowQueryResult extends BaseQueryResult {
	/** Please be aware that this is the graph in its JSON representation, use {@link DataflowGraph#fromJson} if the result is serialized */
	readonly graph:            DataflowGraph;
	/** The graph reduced to definitions, uses, and calls, if the query asked for it */
	readonly simplifiedGraph?: DataflowGraph;
	/** All clusters of the graph, if the query asked for them */
	readonly clusters?:        DataflowGraphClusters;
}

export const DataflowQueryDefinition = {
	title:           'Dataflow Query',
	executor:        executeDataflowQuery,
	asciiSummarizer: async(formatter, analyzer, queryResults, result) => {
		/* an alias reports only some of the parts */
		const { '.meta': meta, graph, simplifiedGraph, clusters } = queryResults as Partial<DataflowQueryResult> & BaseQueryResult;
		result.push(queryHeader('dataflow', formatter, meta.timing));
		if(graph) {
			const url = Dataflow.visualize.mermaid.url(graph);
			result.push(url.length <= MaxMermaidUrlLength ? `   ╰ [Dataflow Graph](${url})`
				: `   ╰ Dataflow Graph too large to link (${graph.vertices(true).toArray().length} vertices, ${Array.from(graph.edges()).length} edges, url would be ${url.length} chars); use ':df#' for more detail.`);
		}
		if(simplifiedGraph) {
			result.push(`   ╰ [Simplified Graph](${Dataflow.visualize.mermaid.url(simplifiedGraph, false, undefined, true)})`);
		}
		if(clusters) {
			const full = (await analyzer.dataflow()).graph;
			result.push(`   ╰ Found ${clusters.length} cluster${clusters.length === 1 ? '' : 's'}`);
			for(const { members, hasUnknownSideEffects } of clusters) {
				const marked = formatter === markdownFormatter ? `([marked](${Dataflow.visualize.mermaid.url(full, false, new Set(members))}))` : '';
				result.push(`      ╰ ${hasUnknownSideEffects ? '(has unknown side effect)' : ''} {${summarizeIdsIfTooLong(formatter, members)}} ${marked}`);
			}
		}
		return true;
	},
	schema: Joi.object({
		type:         Joi.string().valid('dataflow').required().description('The type of the query.'),
		environments: Joi.boolean().optional().description('Whether to include the environments of the vertices and function definitions (default: true). They make up most of the answer, so leave them out if only the graph itself is of interest.'),
		simplified:   Joi.boolean().optional().description('Also return the graph reduced to definitions, uses, and calls, which is easier to read (default: false).'),
		clusters:     Joi.boolean().optional().description('Also return the connected parts of the graph (default: false).')
	}).description('Returns the dataflow graph, on request with a simplified view on it and its clusters. There is no need to pass it multiple times!'),
	examples: [
		{
			title:       'The graph of two statements',
			description: 'The graph links the read of `x` in the second line to its definition in the first.',
			code:        'x <- 1\ny <- x',
			query:       { type: 'dataflow' }
		},
		{
			title:       'Without the environments',
			description: '`environments: false` leaves out the environments that function definitions carry, which keeps the answer short.',
			code:        'f <- function(x) x',
			query:       { type: 'dataflow', environments: false }
		},
		{
			title:       'A simplified view',
			description: 'With `simplified`, the answer also holds a graph without the syntax, like `<-` and `+`. Named functions like `sqrt` are kept.',
			code:        'x <- 1 + 2\ny <- sqrt(x)',
			query:       { type: 'dataflow', simplified: true }
		},
		{
			title:       'Clusters of independent statements',
			description: 'With `clusters`, the vertices that dataflow connects are grouped. Here `a` and its `print` form one cluster, and the unused `b` a second one.',
			code:        'a <- 1\nb <- 2\nprint(a)',
			query:       { type: 'dataflow', clusters: true }
		}
	],
	flattenInvolvedNodes: (queryResults): NodeId[] => {
		const { graph, clusters } = queryResults as Partial<DataflowQueryResult>;
		return clusters?.flatMap(({ members }) => members) ?? [...graph?.idMap?.keys() ?? []];
	}
} as const satisfies SupportedQuery<'dataflow'>;
