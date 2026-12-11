import type { BaseQueryFormat, BaseQueryResult, BasicQueryData } from '../../base-query-format';
import type { AstIdMap } from '../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import Joi from 'joi';
import type { QueryResults, SupportedQuery } from '../../query';
import { summarizeIdsIfTooLong, queryHeader } from '../../query-print';
import { metaSince, warnUnlessSingleQuery } from '../../query-meta';

/** Executes the given ID map queries using the provided analyzer. */
export async function executeIdMapQuery({ analyzer }: BasicQueryData, queries: readonly IdMapQuery[]): Promise<IdMapQueryResult> {
	warnUnlessSingleQuery('Id-Map', queries);

	const startTime = Date.now();
	const idMap = (await analyzer.normalize()).idMap;
	return { ...metaSince(startTime), idMap };
}

export interface IdMapQuery extends BaseQueryFormat {
	readonly type: 'id-map';
}

export interface IdMapQueryResult extends BaseQueryResult {
	readonly idMap: AstIdMap;
}

export const IdMapQueryDefinition = {
	title:           'Id-Map Query',
	executor:        executeIdMapQuery,
	asciiSummarizer: (formatter, _analyzer, queryResults, result) => {
		const out = queryResults as QueryResults<'id-map'>['id-map'];
		result.push(queryHeader('id-map', formatter, out['.meta'].timing));
		result.push(`   ╰ Id List: {${summarizeIdsIfTooLong(formatter, Array.from(out.idMap.keys()))}}`);
		return true;
	},
	examples: [
		{
			title:       'Ids of a program',
			description: 'The id map links every node id to its node, the ids the other queries refer to. Look for the ids of `x` and `1`.',
			code:        'x <- 1',
			query:       { type: 'id-map' }
		},
		{
			title:       'Ids in a function',
			description: 'Function definitions and their parameters get ids of their own.',
			code:        'f <- function(a) a',
			query:       { type: 'id-map' }
		}
	],
	schema: Joi.object({
		type: Joi.string().valid('id-map').required().description('The type of the query.'),
	}).description('The id map query retrieves the id map from the normalized AST.')
} as const satisfies SupportedQuery<'id-map'>;
