import { assert, describe, test } from 'vitest';
import { asciiSummaryOfQueryResult } from '../../../src/queries/query';
import { ansiFormatter } from '../../../src/util/text/ansi';
import { HappensBeforeKey } from '../../../src/queries/catalog/happens-before-query/happens-before-query-format';
import { withTreeSitter } from '../_helper/shell';
import { label } from '../_helper/label';
import { analyze } from '../_helper/analyzer';

describe('Happens-Before Query', withTreeSitter(parser => {
	const query = [{ type: 'happens-before', a: '1@x', b: '2@y' }] as const;

	test(label('the answer is keyed by the two criteria', ['name-normal'], ['other']), async() => {
		const analyzer = await analyze(parser, 'x <- 1\ny <- 2');
		const results = await analyzer.query(query as never);
		assert.deepStrictEqual(Object.keys(results['happens-before'].results), [HappensBeforeKey.of('1@x', '2@y')]);
	});

	test(label('an unresolvable criterion is an error, not maybe', ['name-normal'], ['other']), async() => {
		const analyzer = await analyze(parser, 'x <- 1\ny <- 2');
		const results = await analyzer.query([...query, { type: 'happens-before', a: '9@z', b: '2@y' }] as never) as unknown as Record<'happens-before', { results: Record<string, unknown>, error?: string }>;
		assert.deepStrictEqual(Object.keys(results['happens-before'].results), [HappensBeforeKey.of('1@x', '2@y')]);
		assert.isDefined(results['happens-before'].error);
	});

	/* the summary reads the key back, so the two have to spell it the same way */
	test(label('and the summary names them again', ['name-normal'], ['other']), async() => {
		const analyzer = await analyze(parser, 'x <- 1\ny <- 2');
		const results = await analyzer.query(query as never);
		const summary = await asciiSummaryOfQueryResult(ansiFormatter, 0, results, analyzer, query as never);
		assert.include(summary, '1@x');
		assert.include(summary, '2@y');
	});
}));
