import { assert, describe, test } from 'vitest';
import { withTreeSitter } from '../_helper/shell';
import { label } from '../_helper/label';
import { analyze } from '../_helper/analyzer';

describe('Absint Query', withTreeSitter(parser => {
	test(label('batched with a query without criteria, the criteria keep their values', ['name-normal', 'function-calls'], ['other']), async() => {
		const analyzer = await analyze(parser, 'd <- data.frame(a = 1:3)\nprint(d)');
		const { absint } = await analyzer.query([
			{ type: 'absint', inference: 'df-shape', criteria: ['2@d'] },
			{ type: 'absint', inference: 'df-shape' }
		]);
		assert.instanceOf(absint.result, Map);
		const keys = [...(absint.result as Map<string, unknown>).keys()];
		assert.include(keys, '2@d');
		assert.include(keys, '$0');
	});
}));
