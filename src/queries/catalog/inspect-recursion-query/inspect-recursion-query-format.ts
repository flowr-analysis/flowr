import type { BaseQueryFormat, BaseQueryResult, BasicQueryData } from '../../base-query-format';
import type { NodeId } from '../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import type { SlicingCriterion } from '../../../slicing/criterion/parse';
import type { SupportedQuery } from '../../query';
import { functionPropertyQuery } from '../../query-function-property';
import { CallGraph } from '../../../dataflow/graph/call-graph';
import { QueryFunctionFilter } from '../../query-function-filter';

/** Execute recursion function inspection queries on the given analyzer. */
export async function executeRecursionQuery({ analyzer }: BasicQueryData, queries: readonly InspectRecursionQuery[]): Promise<Record<NodeId, boolean>> {
	const { cg, fns } = await QueryFunctionFilter.inCallGraph(queries, analyzer);

	const ids = [...fns].map(([id]) => id);
	const recursive = CallGraph.recursiveAmong(ids, cg);
	const result: Record<NodeId, boolean> = {};
	for(const id of ids) {
		result[id] = recursive.has(id);
	}

	return result;
}

/** Either returns all function definitions alongside whether they are recursive, or just those matching the filters. */
export interface InspectRecursionQuery extends BaseQueryFormat {
	readonly type:    'inspect-recursion';
	readonly filter?: readonly SlicingCriterion[]
}

export interface InspectRecursionQueryResult extends BaseQueryResult {
	readonly recursive: Record<NodeId, boolean>;
}

export const InspectRecursionQueryDefinition = {
	...functionPropertyQuery({
		type:      'inspect-recursion',
		title:     'Inspect Recursive Functions Query',
		noun:      'recursive',
		resultKey: 'recursive',
		phrase:    'recursive',
		compute:   executeRecursionQuery
	}),
	examples: [
		{
			title:       'A function calling itself',
			description: 'A function whose body calls it again is recursive. Here `fact` is and `sq` is not.',
			code:        'fact <- function(n) if(n <= 1) 1 else n * fact(n - 1)\nsq <- function(x) x * x',
			query:       { type: 'inspect-recursion' }
		},
		{
			title:       'One function by criterion',
			description: 'The `filter` reports only the definition at the criterion, here `fact` on line 1.',
			code:        'fact <- function(n) if(n <= 1) 1 else n * fact(n - 1)\nsq <- function(x) x * x',
			query:       { type: 'inspect-recursion', filter: ['1@function'] }
		}
	]
} satisfies SupportedQuery<'inspect-recursion'>;
