import { CellMoves, type CellRuns, RunsPerCell, mayMove, repeats, runsEvery } from './runs-per-cell';
import { CellRunner } from '../project/plugins/file-plugins/files/cell-runner';
import { AnyName, AnyValue, type CellSet, EntryNumbers, type Session, SessionKey, holdsCell, setOfCells, stateKeyOf } from './cell-states';
import { type CellFacts, type CellIndex, type CellNeed, type CellSymbol, matches, takes } from './cell-facts-model';
import { checkOrder, missingIn, run, wantedSymbols } from './cell-session';

/** the cells that ran and the session after them, the same for two paths that lead to the same state */
function stateKey(numbers: EntryNumbers, order: readonly CellIndex[], session: Session, moves: CellMoves): string {
	/* where the next cell may move to depends on the last one, unless any move is allowed */
	const last = moves === CellMoves.Any ? undefined : order.at(-1);
	return stateKeyOf(numbers, { cells: setOfCells(order), last, session });
}

/** how often an order runs each of the cells, as `runs` says for all of them or for code cells and inline code apart */
export function runsOf(facts: readonly CellFacts[], runs: RunsPerCell | CellRuns): RunsPerCell[] {
	return facts.map(f => typeof runs === 'string' ? runs : f.cell.inline ? runs.inline : runs.code);
}

/**
 * Every order in which the cells run without missing anything, cells not run yet and earlier in the notebook first, each
 * cell running as often as `runs` allows and moving from cell to cell as `moves` allows. An order that cannot go on, as
 * no cell can run (e.g., after an `rm`), ends a path, and so does one that ran every cell. An order may run a cell again
 * only if that leads to a state of the session the path has not been in, and no order runs more than twice as many cells
 * as there are, so no path winds through every state of a large session. Every order along a path
 * that runs the cells that have to run (see {@link completes}) is listed, the longest first.
 * With `withLacks`, a cell that lacks what no order provides (see {@link CellFacts#lacks}) does not run either, so that
 * every order listed runs without an error. Without, the orders are those that run as far as the order of the cells is
 * concerned, as a reordering asks.
 */
export function* workingOrders(facts: readonly CellFacts[], withLacks = false, runs: RunsPerCell | CellRuns = RunsPerCell.Once, moves = CellMoves.Any): Generator<CellIndex[]> {
	const each = runsOf(facts, runs);
	const order: CellIndex[] = [];
	const again = each.some(repeats);
	const numbers = new EntryNumbers();
	const seen = new Set<string | undefined>([stateKey(numbers, [], new Map(), moves)]);
	function* extend(session: Session): Generator<CellIndex[]> {
		let extended = false;
		const ran = new Set(order);
		const complete = ranMust(each, order);
		let cells: Iterable<CellIndex> = facts.keys();
		if(again) {
			const exhausted = ran.size === facts.length || order.length >= facts.length * 2;
			cells = exhausted ? [] : facts.keys().toArray().sort((a, b) => Number(ran.has(a)) - Number(ran.has(b)));
		}
		for(const i of cells) {
			if((repeats(each[i]) || !ran.has(i)) && mayMove(moves, order, i) && missingIn(session, facts[i], withLacks).every(n => n.soft)) {
				const next = new Map(session);
				run(next, facts[i]);
				order.push(i);
				const key = again ? stateKey(numbers, order, next, moves) : undefined;
				if(key === undefined || !seen.has(key)) {
					extended = true;
					seen.add(key);
					yield* extend(next);
					seen.delete(key);
				}
				order.pop();
			}
		}
		if(order.length > 0 ? !extended || complete : !extended && !complete) {
			yield [...order];
		}
	}
	yield* extend(new Map());
}

/** whether the `order` ran every cell that has to run, as `each` says per cell */
export const ranMust = (each: readonly RunsPerCell[], order: readonly CellIndex[]) => each.every((r, i) => !runsEvery(r) || order.includes(i));

/**
 * Whether some order may run every cell that has to run, as `each` says per cell, as far as what the cells bind goes: a cell
 * may run once all it needs (but what it may do without) is bound by a cell that may run, or knitr skips it or goes on after
 * it fails. If a cell that has to run never may (`z <- w + 1` and `w <- z + 1`), no order runs all, which this tells at once,
 * where the search would try every order of the other cells first.
 */
export function mayComplete(facts: readonly CellFacts[], each: readonly RunsPerCell[], session: Session = new Map(), ran: CellSet = 0n): boolean {
	/* what the session may hold under each key: what it holds now and whatever a cell that may run binds */
	const now = new Map<string, Pick<CellSymbol, 'kind' | 'types' | 'plain'>[]>();
	const held = new Map<string, Pick<CellSymbol, 'kind' | 'types' | 'plain'>[]>();
	for(const [key, entry] of session) {
		now.set(key, [entry]);
		held.set(key, [entry]);
	}
	const hold = (key: string, value: Pick<CellSymbol, 'kind' | 'types' | 'plain'>) => {
		const values = held.get(key);
		if(values === undefined) {
			held.set(key, [value]);
		} else {
			values.push(value);
		}
	};
	const skipped = (f: CellFacts) => f.cell.tolerant === true || f.cell.runner === CellRunner.Knitr && SessionKey.knitSkips.some(k => held.has(k));
	const bound = (need: CellNeed) => {
		if(need.soft === true || need.of !== undefined || need.absent === true || need.unless !== undefined) {
			return true;
		}
		/* what no other cell provides (the plot of a knitted chunk) only the session may hold already */
		const may = need.providers.length === 0 ? now : held;
		return need.anyOf.some(want => wantedSymbols(want).some(symbol => {
			const values = may.get(SessionKey.of(symbol));
			return symbol.name === AnyName ? values !== undefined : values?.some(h => matches(want.kind, h.kind) && takes(want, h));
		}));
	};
	const may = new Set<CellIndex>();
	for(let grew = true; grew;) {
		grew = false;
		for(const [i, f] of facts.entries()) {
			if(!holdsCell(ran, i) && !may.has(i) && (skipped(f) || f.needs.every(bound))) {
				may.add(i);
				grew = true;
				for(const e of f.effects) {
					const key = SessionKey.ofPut(e);
					if(key !== undefined) {
						hold(key, 'binds' in e ? e.binds : AnyValue);
					}
				}
			}
		}
	}
	return each.every((r, i) => !runsEvery(r) || holdsCell(ran, i) || may.has(i));
}

/** Whether the `order` runs every cell that `runs` asks it to run. */
export function completes(facts: readonly CellFacts[], order: readonly CellIndex[], runs: RunsPerCell | CellRuns = RunsPerCell.Once): boolean {
	return ranMust(runsOf(facts, runs), order);
}

/** The cells that may have to run again once the `changed` cells ran again or changed, as they (transitively) read what these provide. */
export function affectedCells(facts: readonly CellFacts[], changed: readonly CellIndex[]): CellIndex[] {
	const affected = new Set(changed);
	for(let grew = true; grew;) {
		grew = false;
		for(const [i, f] of facts.entries()) {
			if(!affected.has(i) && f.needs.some(n => n.providers.some(p => affected.has(p)))) {
				affected.add(i);
				grew = true;
			}
		}
	}
	return [...affected].filter(c => !changed.includes(c)).sort((a, b) => a - b);
}

/**
 * The first order that runs every cell `runs` asks for, moving as `moves` allows, preferring the order of the notebook, if
 * one of the first `tries` orders is one and the search takes no longer than `seconds`.
 */
export function firstWorkingOrder(facts: readonly CellFacts[], tries = 256, runs: RunsPerCell | CellRuns = RunsPerCell.Once, moves = CellMoves.Any, seconds = Infinity): CellIndex[] | undefined {
	const each = runsOf(facts, runs);
	if(!mayComplete(facts, each)) {
		return undefined;
	}
	const end = Date.now() + seconds * 1000;
	if(!each.some(repeats)) {
		return searchOnce(facts, each, end, moves, 1, tries).first;
	}
	let tried = 0;
	for(const order of workingOrders(facts, false, runs, moves)) {
		if(completes(facts, order, runs)) {
			return order;
		}
		if(++tried >= tries || Date.now() > end) {
			return undefined;
		}
	}
	return undefined;
}

/** the most states a search keeps in mind, each a whole session as text, so that a long search does not run out of memory; past it, states are searched again */
export const MaxRememberedStates = 100_000;

/**
 * The search of {@link firstWorkingOrder} and {@link countOrders} for cells that run at most once: what may follow depends
 * only on the cells that ran, the session they left, and with `moves` the last of them, so the orders from such a state
 * are counted once, up to `limit`, and a state from which some cell that has to run never may (see {@link mayComplete})
 * is a dead end at once. The first order counted is the first {@link workingOrders} lists. As there, the search gives up
 * after `tries` orders that get stuck (a dead end counting as one) or once past `end`.
 * With `start`, the search goes on from the cells of `order` that ran and the `session` they left, as in a live session.
 */
export function searchOnce(facts: readonly CellFacts[], each: readonly RunsPerCell[], end: number, moves: CellMoves, limit: number, tries = Infinity, start?: { readonly order: readonly CellIndex[], readonly session: Session }): OrderCount & { readonly first?: CellIndex[] } {
	const order: CellIndex[] = [...start?.order ?? []];
	const known = new Map<string, number>();
	const numbers = new EntryNumbers();
	let steps = 0, tried = 0, late = false;
	let first: CellIndex[] | undefined;
	const count = (session: Session): number => {
		const key = stateKey(numbers, order, session, moves);
		const done = known.get(key) ?? (mayComplete(facts, each, session, setOfCells(order)) ? undefined : 0);
		if(done !== undefined) {
			tried += done === 0 ? 1 : 0;
			if(known.size < MaxRememberedStates) {
				known.set(key, done);
			}
			return done;
		}
		let found = 0, extended = false;
		for(const i of facts.keys()) {
			/* the clock is read now and then only, it costs more than a step */
			late ||= tried >= tries || ++steps % 64 === 0 && Date.now() > end;
			if(found >= limit || late) {
				break;
			}
			if(!order.includes(i) && mayMove(moves, order, i) && missingIn(session, facts[i]).every(n => n.soft)) {
				extended = true;
				const next = new Map(session);
				run(next, facts[i]);
				order.push(i);
				found += count(next);
				order.pop();
			}
		}
		if(order.length > 0 && ranMust(each, order)) {
			found++;
			first ??= [...order];
		} else if(!extended) {
			tried++;
		}
		found = Math.min(found, limit);
		if(!late && known.size < MaxRememberedStates) {
			known.set(key, found);
		}
		return found;
	};
	const total = count(new Map(start?.session));
	return { count: total, first, ...late ? { cut: 'time' } as const : total >= limit ? { cut: 'limit' } as const : {} };
}

/** How many orders a search counted (see {@link countOrders}), and what ended it early, if anything did. */
export interface OrderCount {
	readonly count: number
	/** `limit`: there are at least `count` orders, `time`: the search ran out of time, so there may be more */
	readonly cut?:  'limit' | 'time'
}

/**
 * Counts the orders that run every cell `runs` asks for, moving as `moves` allows, up to `limit` of them and for at most
 * `seconds`. As {@link checkOrder} does, it treats what a cell lacks (see {@link CellFacts#lacks}) as provided, since no
 * order helps with it: so a notebook whose order of the cells is fine counts its orders even if a cell lacks something.
 */
export function countOrders(facts: readonly CellFacts[], limit: number, seconds = Infinity, runs: RunsPerCell | CellRuns = RunsPerCell.Once, moves = CellMoves.Any): OrderCount {
	const each = runsOf(facts, runs);
	if(!mayComplete(facts, each)) {
		return { count: 0 };
	}
	const end = Date.now() + seconds * 1000;
	if(!each.some(repeats)) {
		const { first: _, ...counted } = searchOnce(facts, each, end, moves, limit);
		return counted;
	}
	let count = 0, seen = 0;
	for(const order of workingOrders(facts, false, runs, moves)) {
		if(completes(facts, order, runs) && ++count >= limit) {
			return { count, cut: 'limit' };
		}
		/* the clock is read now and then only, it costs more than an order */
		if(++seen % 64 === 0 && Date.now() > end) {
			return { count, cut: 'time' };
		}
	}
	return { count };
}
