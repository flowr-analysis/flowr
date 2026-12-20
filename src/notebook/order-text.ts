import type { CellIndex } from './cell-facts-model';
import type { CellNamer } from './cell-texts';

const Times = ['', 'once', 'twice', 'three times'];

/** the cells of `order` that stay in place, the longest run of them that rises */
function inPlace(order: readonly CellIndex[]): ReadonlySet<CellIndex> {
	const before = order.map(() => -1);
	const tails: number[] = [];
	for(const [at, cell] of order.entries()) {
		let low = 0, high = tails.length;
		while(low < high) {
			const mid = (low + high) >> 1;
			if(order[tails[mid]] < cell) {
				low = mid + 1;
			} else {
				high = mid;
			}
		}
		before[at] = low > 0 ? tails[low - 1] : -1;
		tails[low] = at;
	}
	const kept = new Set<CellIndex>();
	for(let at = tails.length > 0 ? tails[tails.length - 1] : -1; at >= 0; at = before[at]) {
		kept.add(order[at]);
	}
	return kept;
}

/** how `order`, holding each cell once, differs from the same cells top to bottom, or `undefined` if listing the cells reads easier */
function moves(order: readonly CellIndex[], name: CellNamer, most: number): string[] | undefined {
	const sorted = [...order].sort((a, b) => a - b);
	const off = order.flatMap((c, at) => c === sorted[at] ? [] : [at]);
	if(off.length === 2 && order[off[0]] > order[off[1]]) {
		return [`swapping ${name(order[off[1]])} & ${name(order[off[0]])}`];
	}
	const kept = inPlace(order);
	const moved = order.filter(c => !kept.has(c));
	if(moved.length > most) {
		return undefined;
	}
	return moved.map(c => {
		const at = order.indexOf(c), prev = order[at - 1], next = order[at + 1];
		if(prev !== undefined && prev > c) {
			return `${name(c)} after ${name(prev)}`;
		}
		return next === undefined ? `${name(c)} last` : `${name(c)} before ${name(next)}`;
	});
}

/**
 * The `order` of `count` cells in words, as it differs from running them all top to bottom: `top to bottom` if it does not,
 * else `swapping 3 & 4` or `5 before 2, without 6, 3 twice`. A cell may repeat (a session that ran
 * it again) or be left out. An order that differs in more than `most` moves reads as its cells one after the other.
 */
export function describeOrder(order: readonly CellIndex[], count: number, name: CellNamer = i => String(i + 1), most = 2): string {
	const firsts = order.filter((c, at) => order.indexOf(c) === at);
	const moved = moves(firsts, name, most);
	if(moved === undefined) {
		return order.map(name).join(' ');
	}
	const without = Array.from({ length: count }, (_, i) => i).filter(i => !firsts.includes(i));
	const repeated = firsts.flatMap(c => {
		const times = order.filter(o => o === c).length;
		return times > 1 ? [`${name(c)} ${Times[times] ?? `${times} times`}`] : [];
	});
	const changes = [...moved, ...without.length > 0 ? [`without ${without.map(name).join(', ')}`] : [], ...repeated];
	return changes.length === 0 ? 'top to bottom' : changes.join(', ');
}
