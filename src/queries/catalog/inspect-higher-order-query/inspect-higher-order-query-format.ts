import { filterLineParser, type BaseQueryFormat, type BaseQueryResult } from '../../base-query-format';
import type { SupportedQuery } from '../../query';
import type { SlicingCriterion } from '../../../slicing/criterion/parse';
import { optionsOf, queryAlias } from '../../query-alias';
import { FunctionReport, InspectFunctionQueryDefinition } from '../inspect-function-query/inspect-function-query-format';
import type { NodeId } from '../../../r-bridge/lang-4.x/ast/model/processing/node-id';

/** Alias of the {@link InspectFunctionQuery} reporting only whether functions are higher-order. */
export interface InspectHigherOrderQuery extends BaseQueryFormat {
	readonly type:    'inspect-higher-order';
	readonly filter?: readonly SlicingCriterion[]
}

export interface InspectHigherOrderQueryResult extends BaseQueryResult {
	readonly higherOrder: Record<NodeId, boolean>;
}

export const InspectHigherOrderQueryDefinition = {
	...queryAlias<InspectHigherOrderQuery, InspectHigherOrderQueryResult, typeof InspectFunctionQueryDefinition>({
		type:     'inspect-higher-order',
		title:    'Inspect Higher-Order Functions Query',
		aliasOf:  { type: 'inspect-function', report: [FunctionReport.HigherOrder] },
		of:       InspectFunctionQueryDefinition,
		options:  optionsOf(InspectFunctionQueryDefinition, 'filter'),
		toResult: ({ higherOrder = {} }) => ({ higherOrder })
	}),
	fromLine: filterLineParser('inspect-higher-order'),
	syntax:   '@inspect-higher-order [(<crit>;...)] <code | file://path>'
} as const satisfies SupportedQuery<'inspect-higher-order'>;
