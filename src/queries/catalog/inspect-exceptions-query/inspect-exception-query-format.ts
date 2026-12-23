import { type BasicQueryData, filterLineParser, type BaseQueryFormat, type BaseQueryResult } from '../../base-query-format';
import { bold } from '../../../util/text/ansi';
import Joi from 'joi';
import { functionBullet, queryHeader } from '../../query-print';
import { FunctionFilterSchema } from '../../query-function-property';
import type { QueryResults, SupportedQuery } from '../../query';
import { NodeId } from '../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { criteriaQueryCompleter } from '../../../cli/repl/parser/slice-query-parser';
import { SourceLocation } from '../../../util/range';
import type { ExceptionsByFunction } from '../../../dataflow/fn/exceptions-of-function';
import { happensInEveryBranch } from '../../../dataflow/info';
import type { SlicingCriterion } from '../../../slicing/criterion/parse';
import { metaSince } from '../../query-meta';
import { QueryFunctionFilter } from '../../query-function-filter';
import { FunctionSemantics } from '../../../dataflow/fn/function-semantics';

/** Execute exception function inspection queries on the given analyzer. */
export async function executeExceptionQuery({ analyzer }: BasicQueryData, queries: readonly InspectExceptionQuery[]): Promise<InspectExceptionQueryResult> {
	const start = Date.now();
	const { cg, fns } = await QueryFunctionFilter.inCallGraph(queries, analyzer);
	const ids = Array.from(fns, ([id]) => id);
	const asked = new Set(ids.map(String));
	const result: ExceptionsByFunction = FunctionSemantics.exceptionsOfAll(ids, cg);

	return {
		...metaSince(start),
		/* collecting walks whatever the call graph holds, reporting stays with the definitions asked for that someone wrote */
		exceptions: Object.fromEntries(Object.entries(result).filter(([id]) => asked.has(id) && QueryFunctionFilter.written(id)))
	};
}

/** Either returns all function definitions alongside exception information, or just those matching the filters. */
export interface InspectExceptionQuery extends BaseQueryFormat {
	readonly type:    'inspect-exception';
	/** If given, only function definitions that match one of the given slicing criteria are considered. */
	readonly filter?: readonly SlicingCriterion[];
}

export interface InspectExceptionQueryResult extends BaseQueryResult {
	/**
	 * If a function throws exceptions, the Ids of the throwing functions (at least the functions flowr knows about).
	 * An empty array means the function does not throw any exceptions.
	 */
	readonly exceptions: ExceptionsByFunction;
}

export const InspectExceptionQueryDefinition = {
	title:           'Inspect Exceptions of Functions Query',
	executor:        executeExceptionQuery,
	asciiSummarizer: async(formatter, processed, queryResults, result) => {
		const out = queryResults as QueryResults<'inspect-exception'>['inspect-exception'];
		result.push(queryHeader('inspect-exception', formatter, out['.meta'].timing, true));
		const n = await processed.normalize();
		const locationOf = (r: NodeId) => SourceLocation.fromNode(n.idMap.get(NodeId.normalize(r)));
		for(const [r, v] of Object.entries(out.exceptions)) {
			result.push(`${functionBullet(r, formatter, n.idMap)} ${v.length > 0 ? 'throws exceptions:' : 'does not throw exceptions.'}`);
			for(const { id: ex, cds } of v) {
				result.push(`      - Exception ${happensInEveryBranch(cds) ? 'always ' : 'maybe '}thrown at id ${bold(String(ex), formatter)} "${NodeId.recoverName(NodeId.normalize(ex), n.idMap) ?? String(ex)}" (${SourceLocation.format(locationOf(ex))}, cds: ${cds?.map(c => c.when + ':' + SourceLocation.format(locationOf(c.id))).join(', ') ?? 'none'})`);
			}
		}
		return true;
	},
	fromLine:  filterLineParser('inspect-exception'),
	completer: criteriaQueryCompleter,
	syntax:    '@inspect-exception [(<crit>;...)] <code | file://path>',
	schema:    Joi.object({
		type:   Joi.string().valid('inspect-exception').required().description('The type of the query.'),
		filter: FunctionFilterSchema,
	}).description('Query to inspect which functions throw exceptions.'),
	examples: [
		{
			title:       'Functions that throw',
			description: 'Lists every function definition and whether it throws. Here `f` throws and `g` does not.',
			code:        'f <- function(x) stop("no")\ng <- function(x) x',
			query:       { type: 'inspect-exception' }
		},
		{
			title:       'One function by criterion',
			description: 'The `filter` reports only the function definitions at the criteria, here the `function` on line 1, which throws.',
			code:        'f <- function(x) stop("no")\ng <- function(x) x',
			query:       { type: 'inspect-exception', filter: ['1@function'] }
		}
	],
	flattenInvolvedNodes: (queryResults: BaseQueryResult): NodeId[] => {
		const out = queryResults as QueryResults<'inspect-exception'>['inspect-exception'];
		return Object.keys(out.exceptions).filter(id => out.exceptions[id].length > 0);
	}
} as const satisfies SupportedQuery<'inspect-exception'>;
