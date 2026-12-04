import { arraySum } from '../util/collections/arrays';
import { binomial, factorial } from '../util/numbers';

/**
 * How often an order of a notebook runs each cell. Knitting runs every cell exactly once, while a live session may skip a
 * cell or run it again, which turns some notebooks without a working order into ones with one (`p <- 1`, `q <- p; rm(p)`,
 * `print(p + q)` runs only as the first cell, the second, the first again, and the third).
 */
export enum RunsPerCell {
	/**
	 * Every cell runs exactly once, as knitting does.
	 * @example cells `1, 2, 3` run as `1 2 3` or `2 1 3`, never as `1 2` or `1 2 1 3`
	 */
	Once = 'once',
	/**
	 * A cell runs once or not at all.
	 * @example cells `1, 2, 3` run as `1 3` or `2 1`, never as `1 1`
	 */
	AtMostOnce = 'at-most-once',
	/**
	 * Every cell runs, and may run again.
	 * @example cells `1, 2, 3` run as `1 2 1 3`, never as `1 3`
	 */
	AtLeastOnce = 'at-least-once',
	/**
	 * A cell may run any number of times, none included.
	 * @example cells `1, 2, 3` run as `2 2` or `3 1 3`
	 */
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

/** Which cell an order may run next, after the cell it ran last, see {@link mayMove}. */
export enum CellMoves {
	/**
	 * Any cell, as in a live session.
	 * @example after cell `3`, cell `1`, `3`, or `5` may run
	 */
	Any = 'any',
	/**
	 * Never a cell above the last.
	 * @example after cell `3`, cell `3` or `5` may run, but not `1`
	 */
	NeverJumpBack = 'never-jump-back',
	/**
	 * Never a cell more than a single step below the last.
	 * @example after cell `3`, cell `1`, `3`, or `4` may run, but not `5`
	 */
	NeverJumpAhead = 'never-jump-ahead',
	/**
	 * Only the last cell again or one that did not run yet, so the runs of each cell form one block.
	 * @example after `1 2 2`, cell `2` or `3` may run, but not `1`
	 */
	Blocks = 'blocks'
}

/** whether an order that ran the cells of `order` may run `cell` next */
export function mayMove(moves: CellMoves, order: readonly number[], cell: number): boolean {
	const last = order.at(-1) ?? -1;
	switch(moves) {
		case CellMoves.NeverJumpBack:  return cell >= last;
		case CellMoves.NeverJumpAhead: return cell <= last + 1;
		case CellMoves.Blocks:         return cell === last || !order.includes(cell);
		default:                       return true;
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
		case CellMoves.NeverJumpBack:  return 2 ** may - empty;
		case CellMoves.NeverJumpAhead: return runs.length - Math.max(runs.findLastIndex(runsEvery), 0);
		default:                       return arraySum(Array.from({ length: may + 1 }, (_, k) => binomial(may, k) * factorial(must + k))) - empty;
	}
}
