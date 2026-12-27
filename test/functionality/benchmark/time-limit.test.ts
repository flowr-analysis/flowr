import { afterEach, assert, describe, test, vi } from 'vitest';
import { estimateSlowdown, timeLimit } from '../../time-limit.mjs';

describe.sequential('time limits of tests', () => {
	afterEach(() => vi.unstubAllEnvs());

	test.each([['1', 100], ['2.5', 250], ['0.5', 100], ['1000', 400], ['not a number', 100]])('a slowdown of %s', (slowdown, limit) => {
		vi.stubEnv('FLOWR_TEST_SLOWDOWN', slowdown);
		assert.strictEqual(timeLimit(100), limit);
	});
	test('the workers get the speed the main process measured', () => {
		assert.isAbove(Number(process.env.FLOWR_TEST_SLOWDOWN), 0);
	});
	test('the estimate is a usable factor', () => {
		assert.isAbove(estimateSlowdown(), 0);
		assert.isFinite(estimateSlowdown());
	});
});
