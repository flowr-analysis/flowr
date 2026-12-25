import type { BaseQueryFormat, BaseQueryResult } from '../../base-query-format';
import type { DataflowGraph } from '../../../dataflow/graph/graph';
import type { SupportedQuery } from '../../query';
import { queryAlias } from '../../query-alias';
import { DataflowQueryDefinition } from '../dataflow-query/dataflow-query-format';

/** Alias of the {@link DataflowQuery} with `simplified`, reporting only the simplified graph. */
export interface DataflowLensQuery extends BaseQueryFormat {
	readonly type: 'dataflow-lens';
}

export interface DataflowLensQueryResult extends BaseQueryResult {
	/** This is the simplified dataflow graph */
	readonly simplifiedGraph: DataflowGraph;
}

export const DataflowLensQueryDefinition = queryAlias<DataflowLensQuery, DataflowLensQueryResult, typeof DataflowQueryDefinition>({
	type:     'dataflow-lens',
	title:    'Dataflow Lens Query',
	aliasOf:  { type: 'dataflow', simplified: true },
	of:       DataflowQueryDefinition,
	toResult: ({ simplifiedGraph }) => ({ simplifiedGraph: simplifiedGraph as DataflowGraph })
}) satisfies SupportedQuery<'dataflow-lens'>;
