import path from 'path';
import { guard, isNotUndefined } from '../../util/assert';
import { arraySum } from '../../util/collections/arrays';
import { summarizeMeasurement } from '../../util/summarizer';

const BenchmarkDataPath = path.resolve(__dirname, '..', '..', '..', 'wiki', 'stats', 'benchmark', 'data.js');

interface BenchmarkData {
	readonly lastUpdate: number
	readonly repoUrl:    string
	readonly entries:    Record<string, [BenchmarkElement]>
}

interface BenchmarkElement {
	readonly commit:  Record<string, unknown>
	readonly date:    number
	readonly tool:    string
	readonly benches: BenchmarkElementBench[]
}

interface BenchmarkElementBench {
	readonly name:  string
	readonly value: number
	readonly unit:  string
	readonly range: number
	readonly extra: string
}

let benchmarkData = null as BenchmarkData | null;

/**
 * Loads the benchmark data from the predefined path.
 * This is the location which is used by the CI to store benchmark results.
 */
export async function loadBenchmarkData(): Promise<BenchmarkData> {
	if(benchmarkData === null) {
		// provide a window object to attach to in the import
		(globalThis as Record<string, unknown>)['window'] = {};
		await import(BenchmarkDataPath);
		// @ts-expect-error -- we know that the data is there
		benchmarkData = window['BENCHMARK_DATA'] as BenchmarkData;
	}
	return benchmarkData;
}

/**
 * Returns the timestamp of the last benchmark update.
 * We can use this to find out when the last (recorded) benchmark run was.
 */
export async function getLastBenchmarkUpdate(): Promise<number> {
	return (await loadBenchmarkData()).lastUpdate;
}

/** How many of the most recent runs of a suite {@link getLatestDfAnalysisTime} takes the median of. */
const RecentRuns = 5;

function benchValue(bench: BenchmarkElement, name: string): number | undefined {
	return bench.benches.find(b => b.name === name)?.value;
}

function dfAnalysisTime(bench: BenchmarkElement): number {
	return arraySum(['Retrieve AST from R code', 'Normalize R AST', 'Produce dataflow information'].map(name => {
		const value = benchValue(bench, name);
		guard(value !== undefined, `No benchmark data for '${name}' found!`);
		return value;
	}));
}

/**
 * Get the time taken for parsing, normalization, and dataflow analysis per file in the given suite.
 * A single CI run depends a lot on the runner it got, and the runners fall into a faster and a slower class.
 * Hence, each run is first scaled by its calibration relative to the lower quartile of all calibrations (the faster class),
 * and then the median of the most recent runs is reported. Runs without a calibration stay unscaled.
 */
export async function getLatestDfAnalysisTime(suite: string): Promise<number> {
	const runs = (await loadBenchmarkData()).entries[suite];
	guard(runs, `No benchmark data for suite '${suite}' found!`);
	const calibrations = runs.map(r => benchValue(r, 'Calibration')).filter(isNotUndefined).sort((a, b) => a - b);
	const reference = calibrations.at(Math.floor(calibrations.length / 4));
	const recent = [...runs].sort((a, b) => b.date - a.date).slice(0, RecentRuns).map(run => {
		const calibration = benchValue(run, 'Calibration');
		const time = dfAnalysisTime(run);
		return reference !== undefined && calibration !== undefined ? time * reference / calibration : time;
	});
	return summarizeMeasurement(recent).median;
}
