/**
 * Fails if a benchmark run regressed against the release before it, which the benchmark action cannot see
 * (it only alerts at double and reads a dropping slice reduction as an improvement):
 * - no `reduction (...)` may drop by more than {@link GuardLimits.reductionDrop},
 * - no timing of {@link GuardedTimings} may grow by more than {@link GuardLimits.slowdown}, divided by the run's `Calibration`.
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

export interface GuardCheck {
	readonly name:     string
	readonly value:    number
	readonly baseline: number
	readonly failed:   boolean
}

const isReduction = (name: string) => name.startsWith('reduction (');

function valueOf(run: readonly BenchmarkValue[], name: string): number | undefined {
	const value = run.find(b => b.name === name)?.value;
	if(value === undefined || isReduction(name)) {
		return value;
	}
	const calibration = run.find(b => b.name === 'Calibration')?.value;
	return calibration === undefined || calibration <= 0 ? undefined : value / calibration;
}

/** Checks the `run` against the `previous` one, see the file comment */
export function guardBenchmark(run: readonly BenchmarkValue[], previous: readonly BenchmarkValue[], limits: GuardLimits = DefaultGuardLimits): GuardCheck[] {
	const checks: GuardCheck[] = [];
	for(const { name } of run.filter(b => isReduction(b.name) || GuardedTimings.includes(b.name))) {
		const value = valueOf(run, name);
		const baseline = valueOf(previous, name);
		if(value !== undefined && baseline !== undefined) {
			const failed = isReduction(name) ? value < baseline - limits.reductionDrop : value > baseline * (1 + limits.slowdown);
			checks.push({ name, value, baseline, failed });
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
		console.log(`${c.failed ? 'FAIL' : 'ok  '} ${c.name}: ${c.value.toFixed(4)} (previous release ${c.baseline.toFixed(4)})`);
	}
	const failed = checks.filter(c => c.failed);
	if(failed.length > 0) {
		console.error(`${failed.length} of ${checks.length} checks regressed against the previous run of ${suite}, see above.`);
		process.exit(1);
	}
}
