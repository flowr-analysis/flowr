import { filterLineParser, type BaseQueryFormat, type BaseQueryResult } from '../../base-query-format';
import type { SupportedQuery } from '../../query';
import type { SlicingCriterion } from '../../../slicing/criterion/parse';
import { optionsOf, queryAlias } from '../../query-alias';
import { FunctionReport, InspectFunctionQueryDefinition } from '../inspect-function-query/inspect-function-query-format';
import type { NodeId } from '../../../r-bridge/lang-4.x/ast/model/processing/node-id';

/** Alias of the {@link InspectFunctionQuery} reporting only whether functions are recursive. */
export interface InspectRecursionQuery extends BaseQueryFormat {
	readonly type:    'inspect-recursion';
	readonly filter?: readonly SlicingCriterion[]
}

export interface InspectRecursionQueryResult extends BaseQueryResult {
	readonly recursive: Record<NodeId, boolean>;
}

export const InspectRecursionQueryDefinition = {
	...queryAlias<InspectRecursionQuery, InspectRecursionQueryResult, typeof InspectFunctionQueryDefinition>({
		type:     'inspect-recursion',
		title:    'Inspect Recursive Functions Query',
		aliasOf:  { type: 'inspect-function', report: [FunctionReport.Recursive] },
		of:       InspectFunctionQueryDefinition,
		options:  optionsOf(InspectFunctionQueryDefinition, 'filter'),
		toResult: ({ recursive = {} }) => ({ recursive })
	}),
	fromLine: filterLineParser('inspect-recursion'),
	syntax:   '@inspect-recursion [(<crit>;...)] <code | file://path>'
} as const satisfies SupportedQuery<'inspect-recursion'>;
