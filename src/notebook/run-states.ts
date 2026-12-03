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
	/** it used what only a cell below provides, which running the notebook top to bottom does not reproduce */
	OutOfOrder = 'out of order',
	/** it builds on its own last result and ran again since a cell it reads first bound it, see {@link CellRunState#because} */
	Repeated = 'repeated',
	/** a cell it reads changed, ran again, or is stale itself since it ran, see {@link CellRunState#because} */
	Stale = 'stale',
	UpToDate = 'up to date'
}

export interface CellRunState {
	readonly cell:     CellIndex
	readonly state:    RunState
	/** for {@link RunState.Missing}: what the cell lacked when it last ran */
	readonly missing?: readonly CellNeed[]
	/** for {@link RunState.OutOfOrder}: what it used of a cell below */
	readonly below?:   CellNeed
	/** for {@link RunState.Stale}: the cell it reads that changed, ran again, or is stale, for {@link RunState.Repeated}: the cell to run before it */
	readonly because?: CellIndex
}

/**
 * What the `runs` of a session (the cells in the order they ran, a cell as often as it ran) mean for each cell that ran.
 * `edited` are the cells whose code changed since they last ran.
 */
export function runStates(facts: readonly CellFacts[], runs: readonly CellIndex[], edited: ReadonlySet<CellIndex> = new Set()): CellRunState[] {
	const last = new Map(runs.map((c, k) => [c, k]));
	const session: Session = new Map();
	const by = new Map<string, number>();
	const replayed = runs.map((c, at) => {
		const needs = [...facts[c].needs, ...facts[c].lacks, ...facts[c].bans ?? []];
		const missing = liveNeeds(session, needs).filter(n => !n.soft && !satisfied(session, n));
		const used = new Map(facts[c].needs.map(n => [n, by.get(bindingOf(session, n) ?? '') ?? -1]));
		run(session, facts[c], at, by);
		return { missing, used };
	});
	const usedCell = (k: number, need: CellNeed): CellIndex | undefined => runs[replayed[k].used.get(need) ?? -1];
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
		const below = facts[i].needs.find(n => (usedCell(k, n) ?? -1) > i);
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
			return { cell: i, state: RunState.OutOfOrder, below };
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
