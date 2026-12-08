import type { BaseQueryFormat, BaseQueryResult, BasicQueryData } from '../../base-query-format';
import type { NodeId } from '../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import type { SlicingCriterion } from '../../../slicing/criterion/parse';
import type { SupportedQuery } from '../../query';
import { functionPropertyQuery } from '../../query-function-property';
import type { DataflowGraph } from '../../../dataflow/graph/graph';
import { Dataflow } from '../../../dataflow/graph/df-helper';
import { QueryFunctionFilter } from '../../query-function-filter';
import { type ArgumentFacts, DefinitionsBehind } from '../../../dataflow/fn/higher-order-function';
import { FunctionSemantics } from '../../../dataflow/fn/function-semantics';

/** Execute higher-order function inspection queries on the given analyzer. */
export async function executeHigherOrderQuery({ analyzer }: BasicQueryData, queries: readonly InspectHigherOrderQuery[]): Promise<Record<NodeId, boolean>> {
	const filterFor = await QueryFunctionFilter.criteria(queries, analyzer);

	const graph = (await analyzer.dataflow()).graph;

	const fns = QueryFunctionFilter.definitions(graph, filterFor);

	let invertedGraph: DataflowGraph | undefined;
	if(filterFor.size === 0 || filterFor.size > 10) {
		invertedGraph = Dataflow.invertGraph(graph, analyzer.inspectContext().env.makeCleanEnv());
	}

	const argumentFacts = new Map<NodeId, ArgumentFacts>();
	const definitionsBehind = new DefinitionsBehind(graph);
	const result: Record<NodeId, boolean> = {};
	for(const id of fns) {
		result[id] = FunctionSemantics.isHigherOrder(id, graph, { ctx: analyzer.inspectContext(), invertedGraph, argumentFacts, definitionsBehind });
	}

	return result;
}

/** Either returns all function definitions alongside whether they are higher-order functions, or just those matching the filters. */
export interface InspectHigherOrderQuery extends BaseQueryFormat {
	readonly type:    'inspect-higher-order';
	readonly filter?: readonly SlicingCriterion[]
}

export interface InspectHigherOrderQueryResult extends BaseQueryResult {
	readonly higherOrder: Record<NodeId, boolean>;
}

export const InspectHigherOrderQueryDefinition = {
	...functionPropertyQuery({
		type:      'inspect-higher-order',
		title:     'Inspect Higher-Order Functions Query',
		noun:      'higher-order functions',
		resultKey: 'higherOrder',
		phrase:    'a higher-order function',
		compute:   executeHigherOrderQuery
	}),
	examples: [
		{
			title:       'Functions returning functions',
			description: 'A function returning another function is higher-order. Here `f` is.',
			code:        'f <- function() function(x) x\ng <- function(x) x',
			query:       { type: 'inspect-higher-order' }
		},
		{
			title:       'One function by criterion',
			description: 'The `filter` reports only the definition at the criterion, here `f`.',
			code:        'f <- function() function(x) x\ng <- function(x) x',
			query:       { type: 'inspect-higher-order', filter: ['1@function'] }
		}
	]
} satisfies SupportedQuery<'inspect-higher-order'>;
