import { arraySum } from '../util/collections/arrays';

/**
 * How often an order of a notebook runs each cell. Knitting runs every cell exactly once, while a live session may skip a
 * cell or run it again, which turns some notebooks without a working order into ones with one (`p <- 1`, `q <- p; rm(p)`,
 * `print(p + q)` runs only as the first cell, the second, the first again, and the third).
 */
export enum RunsPerCell {
	/** every cell runs exactly once, as knitting does */
	Once = 'once',
	/** a cell runs once or not at all */
	AtMostOnce = 'at-most-once',
	/** every cell runs, and may run again */
	AtLeastOnce = 'at-least-once',
	/** a cell may run any number of times, none included */
	Any = 'any'
}

/** whether an order may run a cell again */
export const repeats = (runs: RunsPerCell) => runs === RunsPerCell.AtLeastOnce || runs === RunsPerCell.Any;
/** whether an order has to run every cell */
export const runsEvery = (runs: RunsPerCell) => runs === RunsPerCell.Once || runs === RunsPerCell.AtLeastOnce;

/** How often an order runs the code cells and the inline code of the text, which knitting runs where it stands. */
export interface CellRuns {
	readonly code:   RunsPerCell
	readonly inline: RunsPerCell
}

/** `n!` */
const factorial = (n: number) => Array.from({ length: n }, (_, i) => i + 1).reduce((a, b) => a * b, 1);
/** `n` choose `k` */
const choose = (n: number, k: number) => factorial(n) / (factorial(k) * factorial(n - k));

/**
 * How many orders there are of cells that run as often as `runs` says for each, `Infinity` if one may run again.
 * Every order runs each cell that has to run and any of the others, the empty order not counted.
 */
export function possibleOrders(runs: readonly RunsPerCell[]): number {
	if(runs.some(repeats)) {
		return Infinity;
	}
	const must = runs.filter(runsEvery).length, may = runs.length - must;
	const all = arraySum(Array.from({ length: may + 1 }, (_, k) => choose(may, k) * factorial(must + k)));
	return must === 0 ? all - 1 : all;
}
