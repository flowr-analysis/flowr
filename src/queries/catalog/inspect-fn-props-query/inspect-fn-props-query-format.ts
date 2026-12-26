import { filterLineParser, type BaseQueryFormat, type BaseQueryResult } from '../../base-query-format';
import type { SupportedQuery } from '../../query';
import type { SlicingCriterion } from '../../../slicing/criterion/parse';
import { optionsOf, queryAlias } from '../../query-alias';
import { FunctionReport, InspectFunctionQueryDefinition } from '../inspect-function-query/inspect-function-query-format';
import { rejectEmptyAnswer, type FunctionProps, type FunctionPropsOptions } from '../inspect-function-query/function-props';

/** Alias of the {@link InspectFunctionQuery} reporting only what functions and their formals do. */
export interface InspectFnPropsQuery extends BaseQueryFormat, FunctionPropsOptions {
	readonly type:    'inspect-fn-props';
	readonly filter?: readonly SlicingCriterion[]
}

export interface InspectFnPropsQueryResult extends BaseQueryResult, FunctionProps {}

export const InspectFnPropsQueryDefinition = {
	...queryAlias<InspectFnPropsQuery, InspectFnPropsQueryResult, typeof InspectFunctionQueryDefinition>({
		type:     'inspect-fn-props',
		title:    'Inspect Argument Roles Query',
		aliasOf:  { type: 'inspect-function', report: [FunctionReport.Props] },
		of:       InspectFunctionQueryDefinition,
		options:  optionsOf(InspectFunctionQueryDefinition, 'filter', 'natives', 'maxDepth', 'only', 'formals', 'props'),
		check:    rejectEmptyAnswer,
		toResult: ({ roles = {}, props = {} }) => ({ roles, props })
	}),
	fromLine: filterLineParser('inspect-fn-props'),
	syntax:   '@inspect-fn-props [(<crit>;...)] <code | file://path>'
} as const satisfies SupportedQuery<'inspect-fn-props'>;
