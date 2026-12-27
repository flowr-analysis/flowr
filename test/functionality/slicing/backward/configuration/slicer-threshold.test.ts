import { assert, describe, test } from 'vitest';
import { withTreeSitter } from '../../../_helper/shell';
import { analyze } from '../../../_helper/analyzer';
import { staticSlice } from '../../../../../src/slicing/static/static-slicer';
import { SlicingCriterion } from '../../../../../src/slicing/criterion/parse';

describe('Slicing threshold', withTreeSitter(ts => {
	test('the locals of a caller do not multiply the visits of what it calls', async() => {
		const rebinds = 12;
		const code = [
			'h <- function(x) x + 1',
			'f <- function() {',
			'  a <- 0',
			...Array.from({ length: rebinds }, (_, i) => `  g <- function() ${i}\n  a <- a + h(${i})`),
			'  a + g()',
			'}',
			'f()'
		].join('\n');
		const analyzer = await analyze(ts, code);
		const ast = await analyzer.normalize();
		const criterion = `${code.split('\n').length}@f` as const;
		const { timesHitThreshold } = staticSlice({
			ctx:       analyzer.context(),
			info:      await analyzer.dataflow(),
			ast,
			ids:       [SlicingCriterion.parse(criterion, ast.idMap)],
			threshold: rebinds / 2
		});
		assert.strictEqual(timesHitThreshold, 0, 'the body of `h` sees none of the bindings of `g`');
	});
}));
