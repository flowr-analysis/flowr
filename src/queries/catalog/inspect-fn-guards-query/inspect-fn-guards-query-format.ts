import { filterLineParser, type BaseQueryFormat, type BaseQueryResult } from '../../base-query-format';
import type { SupportedQuery } from '../../query';
import type { SlicingCriterion } from '../../../slicing/criterion/parse';
import { optionsOf, queryAlias } from '../../query-alias';
import { FunctionReport, InspectFunctionQueryDefinition } from '../inspect-function-query/inspect-function-query-format';
import type { FunctionGuardsOptions, RequiredOfCalls } from '../inspect-function-query/function-guards';

/** Alias of the {@link InspectFunctionQuery} reporting only what functions ask of their calls. */
export interface InspectFnGuardsQuery extends BaseQueryFormat, FunctionGuardsOptions {
	readonly type:    'inspect-fn-guards';
	readonly filter?: readonly SlicingCriterion[]
}

export interface InspectFnGuardsQueryResult extends BaseQueryResult, RequiredOfCalls {}

export const InspectFnGuardsQueryDefinition = {
	...queryAlias<InspectFnGuardsQuery, InspectFnGuardsQueryResult, typeof InspectFunctionQueryDefinition>({
		type:     'inspect-fn-guards',
		title:    'Inspect Function Guards Query',
		aliasOf:  { type: 'inspect-function', report: [FunctionReport.Guards] },
		of:       InspectFunctionQueryDefinition,
		options:  optionsOf(InspectFunctionQueryDefinition, 'filter', 'kind', 'onlyPure', 'formals', 'builtIns', 'natives'),
		toResult: ({ guards = {}, builtIns }) => ({ guards, ...(builtIns && { builtIns }) })
	}),
	fromLine: filterLineParser('inspect-fn-guards'),
	syntax:   '@inspect-fn-guards [(<crit>;...)] <code | file://path>'
} as const satisfies SupportedQuery<'inspect-fn-guards'>;
