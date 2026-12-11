import type { CellFacts, CellIndex, CellNeed } from './cell-facts-model';
import type { Session } from './cell-states';
import { bindingOf, liveNeeds, run, satisfied } from './cell-session';
import { buildsOnItself, reads } from './order-hazards';

/** What the runs of a session mean for a cell that ran, in the order they are checked. */
export enum RunState {
	/** its code changed since it ran, so its run says nothing about the code as it is now */
	Edited = 'edited',
	/** when it last ran, something it needs was missing, see {@link CellRunState#missing} */
	Missing = 'missing',
	/** it used something another cell provides when the notebook runs top to bottom, as what a cell below or above a later provider bound, see {@link CellRunState#below} */
	OutOfOrder = 'out of order',
	/** it builds on its own last result and ran again since a cell it reads first bound it, see {@link CellRunState#because} */
	Repeated = 'repeated',
	/** a cell it reads was edited or ran after it, or is stale itself, so running it again would update its result, see {@link CellRunState#because} */
	Stale = 'stale',
	UpToDate = 'up to date'
}

export interface CellRunState {
	readonly cell:     CellIndex
	readonly state:    RunState
	/** for {@link RunState.Missing}: what the cell lacked when it last ran */
	readonly missing?: readonly CellNeed[]
	/** for {@link RunState.OutOfOrder}: what it used that running the notebook top to bottom gives it otherwise */
	readonly below?:   CellNeed
	/** for {@link RunState.OutOfOrder}: the cell it used {@link CellRunState#below} of */
	readonly from?:    CellIndex
	/** for {@link RunState.OutOfOrder}: the cell it gets {@link CellRunState#below} of running the notebook top to bottom, if any */
	readonly instead?: CellIndex
	/** for {@link RunState.Stale}: the cell it reads that changed, ran again, or is stale, for {@link RunState.Repeated}: the cell to run before it */
	readonly because?: CellIndex
}

/**
 * What the `runs` of a session (the cells in the order they ran, a cell as often as it ran) mean for each cell that ran.
 * `edited` are the cells whose code changed since they last ran.
 */
export function runStates(facts: readonly CellFacts[], runs: readonly CellIndex[], edited: ReadonlySet<CellIndex> = new Set()): CellRunState[] {
	const last = new Map(runs.map((c, k) => [c, k]));
	const replayed = replay(facts, runs);
	const topDown = replay(facts, facts.map((_, i) => i));
	const usedCell = (k: number, need: CellNeed): CellIndex | undefined => runs[replayed[k].used.get(need) ?? -1];
	/* a cell that used what an out-of-order cell bound is not out of order for it as well, the first cell is the one to move, so the runs go first */
	const outOfOrder = new Map<CellIndex, CellNeed>();
	for(const [i, k] of [...last].sort(([, a], [, b]) => a - b)) {
		const below = facts[i]?.needs.find(n => {
			const used = usedCell(k, n);
			return used !== i && used !== topDown[i].used.get(n) && (used === undefined || !outOfOrder.has(used));
		});
		if(below !== undefined) {
			outOfOrder.set(i, below);
		}
	}
	const stale = new Map<CellIndex, CellIndex>();
	for(let grew = true; grew;) {
		grew = false;
		for(const [i, k] of last) {
			const cause = stale.has(i) ? undefined : facts[i]?.needs.flatMap(n => [...n.providers.filter(p => (last.get(p) ?? -1) > k), usedCell(k, n)])
				.find(p => p !== undefined && (edited.has(p) || stale.has(p) || (last.get(p) ?? -1) > k));
			if(cause !== undefined) {
				stale.set(i, cause);
				grew = true;
			}
		}
	}
	return [...last].sort(([a], [b]) => a - b).map(([i, k]): CellRunState => {
		const missing = replayed[k].missing;
		const below = outOfOrder.get(i);
		const again = facts[i].needs
			.filter(n => buildsOnItself(facts[i], n))
			.find(n => runs.slice(Math.max(0, replayed[k].used.get(n) ?? 0), k + 1).filter(c => c === i).length > 1);
		if(edited.has(i)) {
			return { cell: i, state: RunState.Edited };
		}
		if(missing.length > 0) {
			return { cell: i, state: RunState.Missing, missing };
		}
		if(below !== undefined) {
			return { cell: i, state: RunState.OutOfOrder, below, from: usedCell(k, below), instead: topDown[i].used.get(below) };
		}
		if(again !== undefined) {
			return { cell: i, state: RunState.Repeated, because: again.providers.find(p => !reads(facts[p], again)) ?? again.providers[0] };
		}
		if(stale.has(i)) {
			return { cell: i, state: RunState.Stale, because: stale.get(i) };
		}
		return { cell: i, state: RunState.UpToDate };
	});
}

/** Runs the cells of `order` in a fresh session: what each run lacked, and for each need the position in `order` of the run that bound what it used. */
function replay(facts: readonly CellFacts[], order: readonly CellIndex[]): { readonly missing: CellNeed[], readonly used: ReadonlyMap<CellNeed, number> }[] {
	const session: Session = new Map();
	const by = new Map<string, number>();
	return order.map((c, at) => {
		const needs = [...facts[c].needs, ...facts[c].lacks, ...facts[c].bans ?? []];
		const missing = liveNeeds(session, needs).filter(n => !n.soft && !satisfied(session, n));
		const used = new Map(facts[c].needs.flatMap(n => {
			const p = by.get(bindingOf(session, n) ?? '');
			return p === undefined ? [] : [[n, p] as const];
		}));
		run(session, facts[c], at, by);
		return { missing, used };
	});
}
