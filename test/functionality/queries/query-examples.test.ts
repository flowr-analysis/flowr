import { assert, describe, test } from 'vitest';
import { withTreeSitter } from '../_helper/shell';
import { label } from '../_helper/label';
import { analyze } from '../_helper/analyzer';
import { type Query, type SupportedQuery, SupportedQueries } from '../../../src/queries/query';

/* every worked example a query definition carries is what its wiki page shows, so each has to be valid and run */
describe('Query examples', withTreeSitter(parser => {
	for(const [type, definition] of Object.entries(SupportedQueries) as [string, SupportedQuery][]) {
		for(const { title, code, query } of definition.examples ?? []) {
			test(label(`${type}: ${title}`, ['name-normal'], ['other']), async() => {
				assert.isUndefined(definition.schema.validate(query).error, 'the example fits the schema of the query');
				const result = await (await analyze(parser, code)).query([query as Query]);
				assert.isDefined(result[query.type], 'the example has an answer');
			});
		}
	}
}));
