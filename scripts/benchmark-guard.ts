/**
 * Reports if a benchmark run regressed against the release before it, which the benchmark action cannot see
 * (it only alerts at double and reads a dropping slice reduction as an improvement):
 * - it fails if a `reduction (...)` drops by more than {@link GuardLimits.reductionDrop},
 * - it fails if more slices hit the slicing threshold ({@link ThresholdHits}), which does not depend on the runner,
 * - it only warns if a timing of {@link GuardedTimings} grows by more than {@link GuardLimits.slowdown}, divided by the
 *   run's `Calibration`, as the timings of shared runners vary more than that for the same code.
 *
 * Usage: `npx ts-node --transpile-only scripts/benchmark-guard.ts <summarized-graph.json> <suite name> [data.js]`
 */
import fs from 'fs';

export interface BenchmarkValue {
	readonly name:  string
	readonly value: number
}

export interface GuardLimits {
	/** the most a reduction may drop, as a share of the input (0.01 is one percentage point) */
	readonly reductionDrop: number
	/** the most a calibrated timing may grow (0.3 is 30%) */
	readonly slowdown:      number
}

export const DefaultGuardLimits: GuardLimits = { reductionDrop: 0.01, slowdown: 0.3 };

export const GuardedTimings: readonly string[] = ['Produce dataflow information', 'Static slicing', 'Linter run', 'Dependencies query', 'Total per-file'];

/** The number of slices which left something out for visiting a node too often */
export const ThresholdHits = 'times hit threshold';

export type GuardVerdict = 'ok' | 'warn' | 'fail';

export interface GuardCheck {
	readonly name:     string
	readonly value:    number
	readonly baseline: number
	readonly verdict:  GuardVerdict
}

const isReduction = (name: string) => name.startsWith('reduction (');
/** Whether the metric is the same on every machine, so that a change is one of the code */
const isDeterministic = (name: string) => isReduction(name) || name === ThresholdHits;

function valueOf(run: readonly BenchmarkValue[], name: string): number | undefined {
	const value = run.find(b => b.name === name)?.value;
	if(value === undefined || isDeterministic(name)) {
		return value;
	}
	const calibration = run.find(b => b.name === 'Calibration')?.value;
	return calibration === undefined || calibration <= 0 ? undefined : value / calibration;
}

function hasRegressed(name: string, value: number, baseline: number, limits: GuardLimits): boolean {
	if(name === ThresholdHits) {
		return value > baseline;
	}
	return isReduction(name) ? value < baseline - limits.reductionDrop : value > baseline * (1 + limits.slowdown);
}

/** Checks the `run` against the `previous` one, see the file comment */
export function guardBenchmark(run: readonly BenchmarkValue[], previous: readonly BenchmarkValue[], limits: GuardLimits = DefaultGuardLimits): GuardCheck[] {
	const checks: GuardCheck[] = [];
	for(const { name } of run.filter(b => isDeterministic(b.name) || GuardedTimings.includes(b.name))) {
		const value = valueOf(run, name);
		const baseline = valueOf(previous, name);
		if(value !== undefined && baseline !== undefined) {
			const verdict = !hasRegressed(name, value, baseline, limits) ? 'ok' : isDeterministic(name) ? 'fail' : 'warn';
			checks.push({ name, value, baseline, verdict });
		}
	}
	return checks;
}

const Prefix = 'window.BENCHMARK_DATA = ';

/** The runs of `suite` in the benchmark history at `path`, oldest first */
export function historyOf(path: string, suite: string): BenchmarkValue[][] {
	const raw = fs.readFileSync(path, 'utf-8');
	const data = JSON.parse(raw.slice(raw.indexOf(Prefix) + Prefix.length).trim().replace(/;$/, '')) as { entries: Record<string, { benches: BenchmarkValue[] }[]> };
	return (data.entries[suite] ?? []).map(e => e.benches);
}

if(require.main === module) {
	const [graph, suite, data = 'wiki/stats/benchmark/data.js'] = process.argv.slice(2);
	if(graph === undefined || suite === undefined) {
		console.error('usage: benchmark-guard.ts <summarized-graph.json> <suite name> [data.js]');
		process.exit(2);
	}
	const previous = historyOf(data, suite).at(-1);
	if(previous === undefined) {
		console.log(`no earlier run of ${suite} to compare with`);
		process.exit(0);
	}
	const checks = guardBenchmark(JSON.parse(fs.readFileSync(graph, 'utf-8')) as BenchmarkValue[], previous);
	for(const c of checks) {
		const line = `${c.name}: ${c.value.toFixed(4)} (previous release ${c.baseline.toFixed(4)})`;
		console.log(`${c.verdict.toUpperCase().padEnd(4)} ${line}`);
		if(c.verdict === 'warn') {
			console.log(`::warning title=${suite.replaceAll('"', '')} may be slower::${line}`);
		}
	}
	const failed = checks.filter(c => c.verdict === 'fail');
	if(failed.length > 0) {
		console.error(`${failed.length} metrics regressed against the previous run of ${suite}, see above.`);
		process.exit(1);
	}
}
