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
 * Which cell an order may run next, after the cell it ran last: any (a live session), never one above the last
 * (`never-jump-back`), never one more than a single step below it (`never-jump-ahead`), or only the last again or one that did
 * not run yet, so the runs of each cell form one block (`blocks`).
 */
export enum CellMoves {
	Any = 'any',
	NeverJumpBack = 'never-jump-back',
	NeverJumpAhead = 'never-jump-ahead',
	Blocks = 'blocks'
}

/** whether an order that ran the cells of `order` may run `cell` next */
export function mayMove(moves: CellMoves, order: readonly number[], cell: number): boolean {
	const last = order.at(-1) ?? -1;
	switch(moves) {
		case CellMoves.NeverJumpBack:    return cell >= last;
		case CellMoves.NeverJumpAhead: return cell <= last + 1;
		case CellMoves.Blocks:       return cell === last || !order.includes(cell);
		default:                     return true;
	}
}

/**
 * How many orders there are of cells that run as often as `runs` says for each, in document order, and move as `moves`
 * allows, `Infinity` if one may run again. Every order runs each cell that has to run and any of the others, the empty
 * order not counted. Without runs again, an order never going back runs the cells top to bottom, and one never going
 * forward runs the first cells of the notebook.
 */
export function possibleOrders(runs: readonly RunsPerCell[], moves = CellMoves.Any): number {
	if(runs.some(repeats)) {
		return Infinity;
	}
	const must = runs.filter(runsEvery).length, may = runs.length - must, empty = must === 0 ? 1 : 0;
	switch(moves) {
		case CellMoves.NeverJumpBack:    return 2 ** may - empty;
		case CellMoves.NeverJumpAhead: return runs.length - Math.max(runs.findLastIndex(runsEvery), 0);
		default:                     return arraySum(Array.from({ length: may + 1 }, (_, k) => choose(may, k) * factorial(must + k))) - empty;
	}
}
