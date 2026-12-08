import { assert, describe, test } from 'vitest';
import { withTreeSitter } from '../_helper/shell';
import { label } from '../_helper/label';
import { analyze } from '../_helper/analyzer';
import { type Query, type SupportedQuery, SupportedQueries } from '../../../src/queries/query';
import { FlowrInlineTextFile } from '../../../src/project/context/flowr-file';
import { requestFromInput } from '../../../src/r-bridge/retriever';
import { jsonReplacer } from '../../../src/util/json';

/** whether a part of an answer holds anything beyond empty collections, `false`, and empty strings */
function hasContent(value: unknown): boolean {
	if(Array.isArray(value)) {
		return value.some(hasContent);
	} else if(typeof value === 'object' && value !== null) {
		return Object.values(value).some(hasContent);
	}
	return value !== false && value !== '' && value !== null;
}

/* every worked example a query definition carries is what its wiki page shows, so each has to be valid, run, and show something */
describe('Query examples', withTreeSitter(parser => {
	for(const [type, definition] of Object.entries(SupportedQueries) as [string, SupportedQuery][]) {
		for(const { title, code, query, files } of definition.examples ?? []) {
			test(label(`${type}: ${title}`, ['name-normal'], ['other']), async() => {
				assert.isUndefined(definition.schema.validate(query).error, 'the example fits the schema of the query');
				const analyzer = await analyze(parser, requestFromInput(code), { files: files?.map(f => new FlowrInlineTextFile(f.name, f.content)) });
				const result = (await analyzer.query([query as Query]))[query.type] as object | undefined;
				assert.isDefined(result, 'the example has an answer');
				const { '.meta': _, ...answer } = JSON.parse(JSON.stringify(result, jsonReplacer)) as Record<string, unknown>;
				assert.isTrue(hasContent(answer), `the answer of the example is not empty: ${JSON.stringify(answer)}`);
			});
		}
	}
}));
