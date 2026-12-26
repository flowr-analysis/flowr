import type { BaseQueryFormat, BaseQueryResult } from '../../base-query-format';
import type { SupportedQuery } from '../../query';
import type { DataflowGraphClusters } from '../../../dataflow/cluster';
import { queryAlias } from '../../query-alias';
import { DataflowQueryDefinition } from '../dataflow-query/dataflow-query-format';

/** Alias of the {@link DataflowQuery} with `clusters`, reporting only the clusters. */
export interface DataflowClusterQuery extends BaseQueryFormat {
	readonly type: 'dataflow-cluster';
}

export interface DataflowClusterQueryResult extends BaseQueryResult {
	/** All clusters found in the respective dataflow */
	readonly clusters: DataflowGraphClusters;
}

export const ClusterQueryDefinition = queryAlias<DataflowClusterQuery, DataflowClusterQueryResult, typeof DataflowQueryDefinition>({
	type:     'dataflow-cluster',
	title:    'Dataflow Cluster Query',
	aliasOf:  { type: 'dataflow', clusters: true },
	of:       DataflowQueryDefinition,
	toResult: ({ clusters = [] }) => ({ clusters })
}) satisfies SupportedQuery<'dataflow-cluster'>;
