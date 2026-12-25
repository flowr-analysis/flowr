import { assert, describe, test, vi } from 'vitest';
import { withTreeSitter } from '../_helper/shell';
import { label } from '../_helper/label';
import { analyze } from '../_helper/analyzer';

describe('Analyzer', withTreeSitter(parser => {
	test(label('asking for several steps at once runs the tape once', ['name-normal', 'numbers'], ['other']), async() => {
		const analyzer = await analyze(parser, 'x <- 1\ny <- x + 1\nprint(y)');
		const [dataflow, normalize, parse] = await Promise.all([analyzer.dataflow(), analyzer.normalize(), analyzer.parse(), analyzer.dataflow(), analyzer.normalize()]);
		assert.isDefined(parse);
		assert.strictEqual(normalize, await analyzer.normalize());
		assert.strictEqual(dataflow, await analyzer.dataflow());
	});

	test(label('programs analyzed one after the other do not wait for idle time together', ['name-normal', 'numbers'], ['other']), async() => {
		vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
		try {
			for(const code of ['x <- 1', 'y <- 2', 'z <- 3']) {
				await (await analyze(parser, code)).dataflow();
			}
			assert.strictEqual(vi.getTimerCount(), 1);
		} finally {
			vi.useRealTimers();
		}
	});
}));
