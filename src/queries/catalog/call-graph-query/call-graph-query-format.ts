import type { BaseQueryFormat, BaseQueryResult } from '../../base-query-format';
import { executeCallGraphQuery } from './call-graph-query-executor';
import { queryHeader } from '../../query-print';
import Joi from 'joi';
import type { QueryResults, SupportedQuery } from '../../query';
import type { NodeId } from '../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { CallGraph } from '../../../dataflow/graph/call-graph';

/** Computes the Call Graph of the analyzed project. */
export interface CallGraphQuery extends BaseQueryFormat {
	readonly type:                    'call-graph';
	/**
	 * If set, expand library/built-in leaf calls into their internal callees using the signature database's
	 * `transitiveCallees` (a no-op if no signature database is loaded). Default false.
	 */
	readonly expandLibraryInternals?: boolean;
	/** If set, also report the calls top-level execution never reaches. Default false. */
	readonly reportUnreachable?:      boolean;
}

export interface CallGraphQueryResult extends BaseQueryResult {
	/** Please be aware that this is the graph in its JSON representation, use {@link DataflowGraph#fromJson} if the result is serialized */
	readonly graph:        CallGraph;
	/** the calls no top-level execution reaches, only present if {@link CallGraphQuery#reportUnreachable} was set */
	readonly unreachable?: readonly NodeId[];
}

export const CallGraphQueryDefinition = {
	title:           'Call-Graph Query',
	executor:        executeCallGraphQuery,
	asciiSummarizer: (formatter, _analyzer, queryResults, result) => {
		const out = queryResults as QueryResults<'call-graph'>['call-graph'];
		result.push(queryHeader('call-graph', formatter, out['.meta'].timing));
		result.push(`   ╰ [Call Graph](${CallGraph.visualize.mermaid.url(out.graph)})`);
		if(out.unreachable !== undefined) {
			result.push(`   ╰ Unreachable calls: {${out.unreachable.join(', ')}}`);
		}
		return true;
	},
	schema: Joi.object({
		type:                   Joi.string().valid('call-graph').required().description('The type of the query.'),
		expandLibraryInternals: Joi.boolean().optional().description('Expand library/built-in leaf calls into their internal callees via the signature database (default false).'),
		reportUnreachable:      Joi.boolean().optional().description('Also report the calls that top-level execution never reaches (default false).'),
	}).description('A query to compute the Call Graph of the analyzed project.'),
	examples: [
		{
			title:       'Calls between functions',
			description: 'The call graph holds the function definitions and the calls between them. Look for the body of `g` calling `f()`, which leads to the definition of `f`.',
			code:        'f <- function() 1\ng <- function() f()\ng()',
			query:       { type: 'call-graph' }
		},
		{
			title:       'Calls that never run',
			description: '`reportUnreachable` also lists the calls top-level execution never reaches, here the `print` inside `f`.',
			code:        'f <- function() print(1)',
			query:       { type: 'call-graph', reportUnreachable: true }
		}
	],
	flattenInvolvedNodes: queryResults => {
		const flattened: NodeId[] = [];
		const out = queryResults as QueryResults<'call-graph'>['call-graph'];
		for(const id of out.graph.idMap?.keys() ?? []) {
			flattened.push(id);
		}
		return flattened;
	}
} as const satisfies SupportedQuery<'call-graph'>;
