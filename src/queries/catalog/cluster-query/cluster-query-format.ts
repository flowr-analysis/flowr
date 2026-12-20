import type { BaseQueryFormat, BaseQueryResult, BasicQueryData } from '../../base-query-format';
import { markdownFormatter } from '../../../util/text/ansi';
import Joi from 'joi';
import type { QueryResults, SupportedQuery } from '../../query';
import { type DataflowGraphClusters, findAllClusters } from '../../../dataflow/cluster';
import { queryHeader, summarizeIdsIfTooLong } from '../../query-print';
import type { NodeId } from '../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { Dataflow } from '../../../dataflow/graph/df-helper';
import { metaSince, warnUnlessSingleQuery } from '../../query-meta';

/** Executes the given dataflow cluster queries using the provided analyzer. */
export async function executeDataflowClusterQuery({ analyzer }: BasicQueryData, queries: readonly DataflowClusterQuery[]): Promise<DataflowClusterQueryResult> {
	warnUnlessSingleQuery('The dataflow cluster', queries);

	const start = Date.now();
	const clusters = findAllClusters((await analyzer.dataflow()).graph);
	return { ...metaSince(start), clusters };
}

/** Calculates and returns all clusters encountered in the dataflow graph. */
export interface DataflowClusterQuery extends BaseQueryFormat {
	readonly type: 'dataflow-cluster';
}

export interface DataflowClusterQueryResult extends BaseQueryResult {
	/** All clusters found in the respective dataflow */
	readonly clusters: DataflowGraphClusters;
}

export const ClusterQueryDefinition = {
	title:           'Dataflow Cluster Query',
	executor:        executeDataflowClusterQuery,
	asciiSummarizer: async(formatter, analyzer, queryResults, result) => {
		const out = queryResults as QueryResults<'dataflow-cluster'>['dataflow-cluster'];
		result.push(queryHeader('dataflow-cluster', formatter, out['.meta'].timing, true));
		result.push(`   ╰ Found ${out.clusters.length} cluster${out.clusters.length === 1 ? '' : 's'}`);
		for(const cluster of out.clusters) {
			const unknownSideEffects = cluster.hasUnknownSideEffects ? '(has unknown side effect)' : '';
			let suffix = '';
			if(formatter === markdownFormatter) {
				suffix = `([marked](${
					Dataflow.visualize.mermaid.url((await analyzer.dataflow()).graph, false, new Set(cluster.members))
				}))`;
			}
			result.push(`      ╰ ${unknownSideEffects} {${summarizeIdsIfTooLong(formatter, cluster.members)}} ${suffix}`);
		}
		return true;
	},
	schema: Joi.object({
		type: Joi.string().valid('dataflow-cluster').required().description('The type of the query.'),
	}).description('The cluster query calculates and returns all clusters in the dataflow graph.'),
	examples: [
		{
			title:       'Clusters of independent statements',
			description: 'A cluster groups the vertices that dataflow connects. Here `a` and its `print` form one cluster, and the unused `b` a second one.',
			code:        'a <- 1\nb <- 2\nprint(a)',
			query:       { type: 'dataflow-cluster' }
		},
		{
			title:       'A function and its call',
			description: 'A call joins the cluster of the function it calls, so the definition of `f` and `f(3)` form a single cluster.',
			code:        'f <- function(x) x * 2\nf(3)',
			query:       { type: 'dataflow-cluster' }
		}
	],
	flattenInvolvedNodes: (queryResults: BaseQueryResult): NodeId[] => {
		const out = queryResults as QueryResults<'dataflow-cluster'>['dataflow-cluster'];
		return out.clusters.flatMap(({ members }) => members);
	}
} as const satisfies SupportedQuery<'dataflow-cluster'>;
