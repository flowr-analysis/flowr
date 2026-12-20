import { assert, describe, test } from 'vitest';
import { withTreeSitter } from '../_helper/shell';
import { runQuery } from '../_helper/query';
import { label } from '../_helper/label';
import { SupportedQueries } from '../../../src/queries/query';

describe('Provenance Query', withTreeSitter(parser => {
	const code = 'x <- 1\nf <- function() {\n  x + 1\n}';
	test(label('restrictFdef is optional', ['function-definitions', 'name-normal'], ['other']), () => {
		assert.isUndefined(SupportedQueries.provenance.schema.validate({ type: 'provenance', criterion: '1@x' }).error);
	});
	for(const restrictFdef of [true, false]) {
		test(label(`restrictFdef ${restrictFdef}`, ['function-definitions', 'name-normal', 'lexicographic-scope'], ['other']), async() => {
			const { result } = await runQuery(parser, code, { type: 'provenance', criterion: '3@x', restrictFdef });
			assert.strictEqual(result.results['3@x'].includes(0), !restrictFdef, JSON.stringify(result.results));
		});
	}
}));
