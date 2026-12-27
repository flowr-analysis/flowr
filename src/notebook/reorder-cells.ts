import type { Line } from '../util/range';
import type { CellFacts, CellIndex } from './cell-facts-model';
import { checkOrder } from './cell-session';
import { workingOrders } from './order-search';

/** How to move the cells of a notebook so that it runs top to bottom: the lines `from` to `to` become `text`. */
export interface Reordering {
	readonly from:  Line
	readonly to:    Line
	readonly text:  string
	/** the order the cells run in afterwards, top to bottom */
	readonly order: readonly CellIndex[]
}

/**
 * Moves the cells of `rows` so that the notebook runs top to bottom, or `undefined` if it does already or no order of
 * the first `tries` does. Only cells with fences or markers move, as text. With `withText`, the text above a cell (up
 * to the cell before it) moves along with it, inline code in it included, else the text stays where it is. Either
 * way, the inline code of the text must still find what it reads in the cells above it.
 */
export function reorderCells(rows: readonly string[], facts: readonly CellFacts[], withText = false, tries = 256): Reordering | undefined {
	const runs = (order: readonly CellIndex[]) => checkOrder(facts, order).every(f => f.missing.every(m => m.soft));
	const movable = facts.flatMap((f, i) => f.cell.head === undefined ? [] : [i]);
	if(movable.length < 2 || runs(facts.map((_, i) => i))) {
		return undefined;
	}
	const end = (i: CellIndex) => facts[i].cell.tail ?? facts[i].cell.to;
	const blocks = movable.map((c, k) => ({ from: withText && k > 0 ? end(movable[k - 1]) + 1 : facts[c].cell.head as number, to: end(c) }));
	if(rows.length < blocks[blocks.length - 1].to) {
		return undefined;
	}
	const blockOf = (line: Line) => blocks.findIndex(b => line >= b.from && line <= b.to);
	for(const order of workingOrders(facts).take(tries).filter(o => o.length === facts.length)) {
		const wanted = order.flatMap(i => movable.includes(i) ? [movable.indexOf(i)] : []);
		const out: string[] = [];
		const landed = new Map<CellIndex, number>();
		const place = (from: Line, to: Line, keep: (line: Line) => boolean) => {
			for(const [i, { cell }] of facts.entries()) {
				if(cell.from >= from && cell.from <= to && keep(cell.from)) {
					landed.set(i, out.length + cell.from - from);
				}
			}
			out.push(...rows.slice(from - 1, to));
		};
		for(const [k, w] of wanted.entries()) {
			if(k > 0) {
				place(blocks[k - 1].to + 1, blocks[k].from - 1, line => blockOf(line) < 0);
				if(withText && w === 0) {
					out.push('');
				}
			}
			let from: Line = blocks[w].from;
			while(k === 0 && withText && from < blocks[w].to && rows[from - 1].trim() === '') {
				from++;
			}
			place(from, blocks[w].to, line => blockOf(line) === w);
		}
		const key = (i: CellIndex) => landed.get(i) ?? (facts[i].cell.from < blocks[0].from ? facts[i].cell.from - blocks[0].from : out.length + facts[i].cell.from);
		const after = facts.map((_, i) => i).sort((x, y) => key(x) - key(y));
		if(runs(after)) {
			return { from: blocks[0].from, to: blocks[blocks.length - 1].to, text: out.join('\n'), order: after };
		}
	}
	return undefined;
}
