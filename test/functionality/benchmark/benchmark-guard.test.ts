import { assert, describe, test } from 'vitest';
import { type BenchmarkValue, type GuardVerdict, guardBenchmark, historyOf } from '../../../scripts/benchmark-guard';

function run(values: Record<string, number>): BenchmarkValue[] {
	return Object.entries(values).map(([name, value]) => ({ name, value }));
}

function having(verdict: GuardVerdict, current: Record<string, number>, previous: Record<string, number>): string[] {
	return guardBenchmark(run(current), run(previous)).filter(c => c.verdict === verdict).map(c => c.name);
}

describe('benchmark guard', () => {
	test('a reduction that drops fails, a small wobble does not', () => {
		assert.deepStrictEqual(having('fail', { 'reduction (characters)': 0.76 }, { 'reduction (characters)': 0.82 }), ['reduction (characters)']);
		assert.deepStrictEqual(having('fail', { 'reduction (characters)': 0.815 }, { 'reduction (characters)': 0.82 }), []);
		assert.deepStrictEqual(having('fail', { 'reduction (characters)': 0.9 }, { 'reduction (characters)': 0.82 }), []);
	});
	test('more slices hitting the threshold fail, whatever the machine', () => {
		const hits = 'times hit threshold';
		assert.deepStrictEqual(having('fail', { [hits]: 864, 'Calibration': 600 }, { [hits]: 0, 'Calibration': 300 }), [hits]);
		assert.deepStrictEqual(having('fail', { [hits]: 1 }, { [hits]: 0 }), [hits]);
		assert.deepStrictEqual(having('fail', { [hits]: 0 }, { [hits]: 0 }), []);
		assert.deepStrictEqual(having('fail', { [hits]: 2 }, { [hits]: 5 }), []);
	});
	test('timings only warn and count by the calibration of their run', () => {
		/* the run got a machine half as fast, so twice the time is no regression */
		assert.deepStrictEqual(having('warn', { 'Linter run': 200, 'Calibration': 600 }, { 'Linter run': 100, 'Calibration': 300 }), []);
		assert.deepStrictEqual(having('warn', { 'Linter run': 200, 'Calibration': 300 }, { 'Linter run': 100, 'Calibration': 300 }), ['Linter run']);
		assert.deepStrictEqual(having('fail', { 'Linter run': 200, 'Calibration': 300 }, { 'Linter run': 100, 'Calibration': 300 }), []);
		assert.deepStrictEqual(having('warn', { 'Linter run': 120, 'Calibration': 300 }, { 'Linter run': 100, 'Calibration': 300 }), []);
	});
	test('a timing without a calibration, or a metric the previous run lacks, is not checked', () => {
		assert.deepStrictEqual(guardBenchmark(run({ 'Linter run': 900 }), run({ 'Linter run': 100 })), []);
		assert.deepStrictEqual(guardBenchmark(run({ 'reduction (lines)': 0.1 }), run({})), []);
	});
	test('other metrics are left alone', () => {
		assert.deepStrictEqual(guardBenchmark(run({ 'memory (df-graph)': 9e9, 'Calibration': 1 }), run({ 'memory (df-graph)': 1, 'Calibration': 1 })), []);
	});
	test('the recorded history reads, with calibrated runs', () => {
		const history = historyOf('wiki/stats/benchmark/data.js', '"real-world" Benchmark Suite (tree-sitter)');
		assert.isAbove(history.length, 1);
		assert.isTrue(history.at(-1)?.some(b => b.name === 'Calibration'));
	});
});
