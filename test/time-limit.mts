/** At most this many times longer than on a fast machine, as a test that hangs should still fail. */
const MaxSlowdown = 4;
/** How many milliseconds {@link workload} takes on the faster CI runners. */
const FastWorkload = 30;

/** Sorting, hashing, and allocating, which is what most of the analysis does as well. */
function workload(): number {
	let state = 0x1337;
	const counts = new Map<string, number>();
	for(let round = 0; round < 32; round++) {
		const numbers = Array.from({ length: 4096 }, () => state = (state * 48_271) % 0x7fffffff).sort((a, b) => a - b);
		numbers.map(n => ({ key: `k${n % 512}`, value: n })).forEach(({ key, value }) => counts.set(key, (counts.get(key) ?? 0) + value % 7));
	}
	return counts.size;
}

/** How many times slower than a fast CI runner this machine is right now. The best of several runs, as the first ones are not compiled yet. */
export function estimateSlowdown(): number {
	return Math.min(...Array.from({ length: 10 }, () => {
		const start = performance.now();
		workload();
		return performance.now() - start;
	})) / FastWorkload;
}

/** How long something taking up to `ms` on a fast machine may take on this one. The speed is measured once and handed to the test workers. */
export function timeLimit(ms: number): number {
	process.env.FLOWR_TEST_SLOWDOWN ??= String(estimateSlowdown());
	return Math.round(ms * Math.min(Math.max(Number(process.env.FLOWR_TEST_SLOWDOWN) || 1, 1), MaxSlowdown));
}
