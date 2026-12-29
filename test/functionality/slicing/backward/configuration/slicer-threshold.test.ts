import { assert, describe, test } from 'vitest';
import { withTreeSitter } from '../../../_helper/shell';
import { analyze } from '../../../_helper/analyzer';
import { staticSlice } from '../../../../../src/slicing/static/static-slicer';
import { SlicingCriterion } from '../../../../../src/slicing/criterion/parse';

describe('Slicing threshold', withTreeSitter(ts => {
	const calls = 12;
	test.each([
		{ name: 'what it calls', code: ['h <- function(x) x + 1', 'f <- function() {', '  a <- 0',
			...Array.from({ length: calls }, (_, i) => `  g <- function() ${i}\n  a <- a + h(${i})`), '  a + g()', '}'] },
		{ name: 'the closures it calls', code: ['make <- function(n) { x <- n + 1; function() x }', 'k <- make(1)',
			...Array.from({ length: calls }, (_, i) => `g${i} <- function() { h <- function() ${i}; h() + k() }`),
			`f <- function() ${Array.from({ length: calls }, (_, i) => `g${i}()`).join(' + ')}`] }
	])('the locals of a caller do not multiply the visits of $name', async({ code }) => {
		const analyzer = await analyze(ts, [...code, 'f()'].join('\n'));
		const ast = await analyzer.normalize();
		const criterion = `${code.join('\n').split('\n').length + 1}@f` as const;
		const { timesHitThreshold } = staticSlice({
			ctx:       analyzer.context(),
			info:      await analyzer.dataflow(),
			ast,
			ids:       [SlicingCriterion.parse(criterion, ast.idMap)],
			threshold: calls / 2
		});
		assert.strictEqual(timesHitThreshold, 0);
	});
}));
