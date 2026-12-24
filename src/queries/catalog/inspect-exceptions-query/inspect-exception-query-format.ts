import { filterLineParser, type BaseQueryFormat, type BaseQueryResult } from '../../base-query-format';
import type { SupportedQuery } from '../../query';
import type { SlicingCriterion } from '../../../slicing/criterion/parse';
import { optionsOf, queryAlias } from '../../query-alias';
import { FunctionReport, InspectFunctionQueryDefinition } from '../inspect-function-query/inspect-function-query-format';
import type { ExceptionsByFunction } from '../../../dataflow/fn/exceptions-of-function';

/** Alias of the {@link InspectFunctionQuery} reporting only the exceptions of functions. */
export interface InspectExceptionQuery extends BaseQueryFormat {
	readonly type:    'inspect-exception';
	readonly filter?: readonly SlicingCriterion[]
}

export interface InspectExceptionQueryResult extends BaseQueryResult {
	/** see {@link InspectFunctionQueryResult.exceptions} */
	readonly exceptions: ExceptionsByFunction;
}

export const InspectExceptionQueryDefinition = {
	...queryAlias<InspectExceptionQuery, InspectExceptionQueryResult, typeof InspectFunctionQueryDefinition>({
		type:     'inspect-exception',
		title:    'Inspect Exceptions of Functions Query',
		aliasOf:  { type: 'inspect-function', report: [FunctionReport.Exceptions] },
		of:       InspectFunctionQueryDefinition,
		options:  optionsOf(InspectFunctionQueryDefinition, 'filter'),
		toResult: ({ exceptions = {} }) => ({ exceptions })
	}),
	fromLine: filterLineParser('inspect-exception'),
	syntax:   '@inspect-exception [(<crit>;...)] <code | file://path>'
} as const satisfies SupportedQuery<'inspect-exception'>;
