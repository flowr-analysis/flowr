import { type BasicQueryData, type BaseQueryFormat, type BaseQueryResult, invalidQueryLine } from '../../base-query-format';
import { queryHeader } from '../../query-print';
import type { ParsedQueryLine, SupportedQuery } from '../../query';
import Joi from 'joi';
import type { Origin } from '../../../dataflow/origin/dfg-get-origin';
import type { NodeId } from '../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import type { ReplOutput } from '../../../cli/repl/commands/repl-main';
import type { FlowrConfig } from '../../../config';
import { criteriaQueryCompleter, queryLineCode, sliceCriterionParser, sliceDirectionParser } from '../../../cli/repl/parser/slice-query-parser';
import { log } from '../../../util/log';
import { metaSince } from '../../query-meta';
import { SlicingCriterion } from '../../../slicing/criterion/parse';
import { SliceDirection } from '../../../util/slice-direction';
import { sliceResultKeys } from '../slice-query-options';
import { Dataflow } from '../../../dataflow/graph/df-helper';

/** Execute origin queries, catching duplicates with the same fingerprint */
export async function executeOriginQuery({ analyzer }: BasicQueryData, queries: readonly OriginQuery[]): Promise<OriginQueryResult> {
	const start = Date.now();
	const results: OriginQueryResult['results'] = {};
	const { idMap } = await analyzer.normalize();
	const { graph } = await analyzer.dataflow();
	const keys = sliceResultKeys(queries, ({ criterion }) => criterion);
	for(const [at, { criterion, direction }] of queries.entries()) {
		const key = keys[at];
		if(results[key]) {
			log.warn(`Duplicate Key for origin-query: ${key}, skipping...`);
			continue;
		}
		const id = SlicingCriterion.tryParse(criterion, idMap);
		if(id === undefined) {
			log.warn(`Could not resolve id for ${key}, skipping...`);
			continue;
		}
		results[key] = direction === SliceDirection.Forward ? Dataflow.aliases(graph, id) : Dataflow.origin(graph, id);
	}

	return { ...metaSince(start), results };
}

export interface OriginQuery extends BaseQueryFormat {
	readonly type:       'origin';
	/** The slicing criteria to use */
	readonly criterion:  SlicingCriterion,
	/** `backward` (default) asks where the value comes from, `forward` for its aliases, everything that later holds it. */
	readonly direction?: SliceDirection
}

export interface OriginQueryResult extends BaseQueryResult {
	results: Record<string, Origin[] | undefined>
}

function originQueryLineParser(output: ReplOutput, line: readonly string[], _config: FlowrConfig): ParsedQueryLine<'origin'> {
	const criterion = sliceCriterionParser(line[0]);

	if(!criterion) {
		return invalidQueryLine(output, 'Invalid origin query format, slicing criterion must be given in parentheses, e.g. (2@var), (1:5) or ($10)');
	}

	const direction = sliceDirectionParser(line[0]);
	return { query: { type: 'origin', criterion, ...(direction === SliceDirection.Forward && { direction }) }, rCode: queryLineCode(line) };
}

export const OriginQueryDefinition = {
	title:           'Origin Query',
	executor:        executeOriginQuery,
	perQueryResults: true,
	asciiSummarizer: (formatter, _analyzer, queryResults, result) => {
		const out = queryResults as OriginQueryResult;
		result.push(queryHeader('origin', formatter, out['.meta'].timing));
		for(const [criteria, obj] of Object.entries(out.results)) {
			result.push(`   ╰ Origins for {${criteria}}`);
			result.push(`     ╰ ${obj?.map(o => JSON.stringify(o)).join(', ')}`);
		}
		return true;
	},
	fromLine:  originQueryLineParser,
	completer: criteriaQueryCompleter,
	syntax:    '@origin (<criterion>)[f] <code | file://path>',
	schema:    Joi.object({
		type:      Joi.string().valid('origin').required().description('The type of the query.'),
		criterion: Joi.string().required().description('The slicing criterion of the node whose origin to find.'),
		direction: Joi.string().valid(...Object.values(SliceDirection)).optional().description('`backward` (default) asks where the value comes from, `forward` for its aliases, everything that later holds the same value.')
	}).description('Returns where the value of a node comes from, as the origins it reads from, or forward, where it lives on.'),
	examples: [
		{
			title:       'Where a read comes from',
			description: 'The origin of `x` read on line 2 points at the assignment on line 1.',
			code:        'x <- 1\nprint(x)',
			query:       { type: 'origin', criterion: '2@x' }
		},
		{
			title:       'The origin of a call',
			description: 'For the call `f()`, the origins are the function definition it calls (type 2) and the definition of `f` it reads (type 0).',
			code:        'f <- function() 1\nf()',
			query:       { type: 'origin', criterion: '2@f' }
		},
		{
			title:       'The aliases of a value',
			description: 'Forward, the answer holds what is later bound to the value of `x`: the parameter `a` of the call, its use in the body, and `y`.',
			code:        'f <- function(a) a\nx <- 1\ny <- x\nf(x)',
			query:       { type: 'origin', criterion: '2@x', direction: SliceDirection.Forward }
		}
	],
	flattenInvolvedNodes: (queryResults: BaseQueryResult): NodeId[] => {
		const out = queryResults as OriginQueryResult;
		return Object.entries(out.results).flatMap(([_, obj]) => obj?.map(origin => origin.id) ?? []);
	}
} as const satisfies SupportedQuery<'origin'>;
