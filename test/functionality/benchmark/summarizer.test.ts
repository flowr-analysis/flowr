import { assert, describe, test } from 'vitest';
import { summarizeDfShapeStats, summarizeSlicerStats } from '../../../src/benchmark/summarizer/first-phase/process';
import { summarizeAllSummarizedStats, summarizeAllUltimateStats } from '../../../src/benchmark/summarizer/second-phase/process';
import { BenchmarkSlicer } from '../../../src/benchmark/slicer';
import { ultimateStats2String } from '../../../src/benchmark/stats/print';
import type { PerNodeStatsDfShape } from '../../../src/benchmark/stats/stats';
import { FlowrConfig } from '../../../src/config';
import { ParserName } from '../../../src/r-bridge/parser';

describe('Benchmark Summarizer', () => {
	test.each<[string, PerNodeStatsDfShape['inferredColNames'], number]>([
		['every dimension at the bottom', 'bottom', 1],
		['column names at the top', 'top', 0]
	])('counts a node as total bottom: %s', (_, inferredColNames, expected) => {
		const stats = summarizeDfShapeStats({
			numberOfDataFrameFiles:    1,
			numberOfNonDataFrameFiles: 0,
			numberOfResultConstraints: 0,
			numberOfResultingValues:   0,
			numberOfResultingBottom:   0,
			numberOfResultingTop:      0,
			numberOfEmptyNodes:        0,
			numberOfOperationNodes:    0,
			numberOfValueNodes:        0,
			sizeOfInfo:                0,
			perNodeStats:              new Map([[0, { numberOfEntries: 1, inferredColNames, inferredColCount: 'bottom', inferredRowCount: 'bottom' }]])
		});
		assert.strictEqual(stats.numberOfTotalBottom, expected);
	});

	test('the ultimate summary keeps the call graph time', { timeout: 60_000 }, async() => {
		const slicer = new BenchmarkSlicer(ParserName.Shell);
		await slicer.init({ request: 'text', content: 'f <- function() 1\nf()' }, FlowrConfig.default());
		slicer.extractCG();
		await slicer.slice('2@f');
		const run = summarizeAllSummarizedStats([await summarizeSlicerStats(slicer.finish().stats)]);
		assert.isDefined(run.callGraphTimePerToken);
		const ultimate = summarizeAllUltimateStats([run, run]);
		assert.isDefined(ultimate.callGraphTimePerToken);
		assert.include(ultimateStats2String(ultimate), 'Call graph extraction');
	});
});
