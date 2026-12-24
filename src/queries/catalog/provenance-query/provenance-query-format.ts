import { type BasicQueryData, singleCriterionLineParser, type BaseQueryFormat, type BaseQueryResult } from '../../base-query-format';
import { queryHeader } from '../../query-print';
import type { QueryResults, SupportedQuery } from '../../query';
import Joi from 'joi';
import { sliceResultKeys } from '../slice-query-options';
import type { NodeId } from '../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { criteriaQueryCompleter } from '../../../cli/repl/parser/slice-query-parser';
import { Dataflow } from '../../../dataflow/graph/df-helper';
import { log } from '../../../util/log';
import { metaSince } from '../../query-meta';
import { RFunctionDefinition } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';
import { SlicingCriterion } from '../../../slicing/criterion/parse';
import { RNode } from '../../../r-bridge/lang-4.x/ast/model/model';

/** Execute a provenance query collection, {@link Dataflow.provenance} */
export async function executeProvenanceQuery({ analyzer }: BasicQueryData, queries: readonly ProvenanceQuery[]): Promise<ProvenanceQueryResult> {
	const start = Date.now();
	const results: ProvenanceQueryResult['results'] = {};
	const nast = await analyzer.normalize();
	const df = await analyzer.dataflow();
	const keys = sliceResultKeys(queries, ({ criterion }) => criterion);
	for(const [at, query] of queries.entries()) {
		const key = keys[at];
		if(results[key]) {
			log.warn(`Duplicate key for provenance query: ${key}, skipping...`);
			continue;
		}
		const criterionId = SlicingCriterion.tryParse(query.criterion, nast.idMap) ?? query.criterion;

		const fdef = query.restrictFdef ? RFunctionDefinition.wrappingFunctionDefinition(nast.idMap.get(criterionId), nast.idMap) : undefined;
		results[key] = Array.from(Dataflow.provenance(criterionId, df.graph, fdef ? RNode.collectAllIds(fdef) : undefined));
	}
	return { ...metaSince(start), results };
}

/** Calculates the provenance starting from a given criterion */
export interface ProvenanceQuery extends BaseQueryFormat {
	readonly type:          'provenance';
	/** The slicing criterion to use as a start */
	readonly criterion:     SlicingCriterion,
	/** Whether to stop on fdef boundaries */
	readonly restrictFdef?: boolean;
}

export interface ProvenanceQueryResult extends BaseQueryResult {
	/** Maps the requested criteria to the returned ids */
	results: Record<string, NodeId[]>
}
/** Checks whether the given argument represents a fdef boundary with an `f` suffix. */
export function fdefBoundaryParser(argument: string): boolean {
	const endBracket = argument.indexOf(')');
	return argument[endBracket + 1] === 'f';
}

export const ProvenanceQueryDefinition = {
	title:           'Provenance Query',
	executor:        executeProvenanceQuery,
	perQueryResults: true,
	asciiSummarizer: async(formatter, analyzer, queryResults, result) => {
		const out = queryResults as QueryResults<'provenance'>['provenance'];
		const df = await analyzer.dataflow();
		result.push(queryHeader('provenance', formatter, out['.meta'].timing));
		for(const [key, obj] of Object.entries(out.results)) {
			result.push(`   ╰ Provenance for ${key}`);
			const dfg = Dataflow.reduceGraph(df.graph, new Set(obj));
			result.push(`     ╰ [Mermaid Url](${Dataflow.visualize.mermaid.url(dfg)})`);
		}
		return true;
	},
	fromLine:  singleCriterionLineParser('provenance', 'provenance', line => ({ restrictFdef: fdefBoundaryParser(line[0]) })),
	completer: criteriaQueryCompleter,
	syntax:    '@provenance (<criterion>)[f] <code | file://path>',
	schema:    Joi.object({
		type:         Joi.string().valid('provenance').required().description('The type of the query.'),
		criterion:    Joi.string().required().description('The slicing criterion to use.'),
		restrictFdef: Joi.boolean().optional().description('Whether to stop on fdef boundaries.')
	}).description('Provenance query definition'),
	examples: [
		{
			title:       'Dependencies of a value',
			description: 'The provenance of a criterion is the set of nodes its value depends on. Look for the `x` that `y` is computed from.',
			code:        'x <- 1\ny <- x + 1',
			query:       { type: 'provenance', criterion: '2@y', restrictFdef: false }
		},
		{
			title:       'Inside a function',
			description: 'For a criterion inside a function, the provenance stays within that function: here the `b` on line 3 depends on `a + 1` and the parameter `a`, but not on the `2` of the call.',
			code:        'f <- function(a) {\n  b <- a + 1\n  b\n}\nf(2)',
			query:       { type: 'provenance', criterion: '3@b', restrictFdef: true }
		}
	],
	flattenInvolvedNodes: (queryResults: BaseQueryResult) => {
		const flattened: NodeId[] = [];
		const out = queryResults as QueryResults<'provenance'>['provenance'];
		for(const obj of Object.values(out.results)) {
			flattened.push(...obj);
		}
		return flattened;
	}
} as const satisfies SupportedQuery<'provenance'>;
