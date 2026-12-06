import { type CellFacts, type CellIndex, type CellNeed, type CellSymbol, binds, CellResource  } from './cell-facts-model';
import { SessionKey, setOfCells, type Session } from './cell-states';
import { CellMoves, type CellRuns, mayMove, repeats, RunsPerCell } from './runs-per-cell';
import { mayComplete, ranMust, runsOf, searchOnce } from './order-search';
import { missingIn, run } from './cell-session';
import { uniqueArray } from '../util/collections/arrays';

/** What running a cell next means for the rest of a notebook in a live session, see {@link nextSteps}. */
export enum NextStep {
	/** running it next keeps some order that runs the cells left */
	Safe = 'safe',
	/** it runs, but afterwards no order runs the cells left (a dead end) */
	Strands = 'strands',
	/** it cannot run now, as it needs something the session lacks */
	Blocked = 'blocked',
	/** it already ran and neither changed nor may run again */
	Ran = 'ran'
}

/** A name a cell would bind anew that cells not run yet read, so they would see another value than they see now. */
export interface NextStepChange {
	readonly symbol: CellSymbol
	/** the cells not run yet that read it */
	readonly seenBy: readonly CellIndex[]
}

export interface CellNextStep {
	readonly cell:          CellIndex
	readonly mark:          NextStep
	/** for {@link NextStep.Blocked}: what the cell lacks */
	readonly missing?:      readonly CellNeed[]
	/** for {@link NextStep.Blocked}: the cells that provide what it lacks, any of them suffices if there are several (an Or constraint, see {@link CellNextStep#alternatives}) */
	readonly providers?:    readonly CellIndex[]
	/** for a cell that lacks what several cells provide alternatively, and for a cell that reads what several cells provide: these cells */
	readonly alternatives?: readonly CellIndex[]
	/** for {@link NextStep.Strands}: the cells left that need what no cell can provide any more */
	readonly stuck?:        readonly CellNeed[]
	/** for {@link NextStep.Strands}: the cells that no order can run any more */
	readonly stranded?:     readonly CellIndex[]
	/** for {@link NextStep.Safe}: what it binds anew that other cells read */
	readonly changes?:      readonly NextStepChange[]
	/** for {@link NextStep.Ran}: the blocked cells that running this cell again unblocks */
	readonly unblocks?:     readonly CellIndex[]
}

/** The options of {@link nextSteps}. */
export interface NextStepOptions {
	/** how often a cell may run, as `runs` of the query: a cell that may run again counts as not run yet */
	readonly runs?:    RunsPerCell | CellRuns
	readonly moves?:   CellMoves
	/** cells whose code changed since they ran, which count as not run yet */
	readonly edited?:  ReadonlySet<CellIndex>
	/** how long to search for the dead ends of a mark, in seconds */
	readonly seconds?: number
}

/** The session after the cells of `runs` ran in a fresh one. */
function replayed(facts: readonly CellFacts[], runs: readonly CellIndex[]): Session {
	const session: Session = new Map();
	for(const c of runs) {
		run(session, facts[c]);
	}
	return session;
}

const hard = (needs: readonly CellNeed[]) => needs.filter(n => !n.soft);

/**
 * Whether some order still runs every cell that has to run, once `done` ran and left `session`.
 * For cells that run at most once this searches exactly (see {@link searchOnce}), else it asks only whether a cell may
 * still run (see {@link mayComplete}), which can miss a dead end but never invents one.
 */
function finishes(facts: readonly CellFacts[], each: readonly RunsPerCell[], done: readonly CellIndex[], session: Session, moves: CellMoves, seconds: number): boolean {
	if(!mayComplete(facts, each, session, setOfCells(done))) {
		return false;
	}
	if(each.some(repeats)) {
		return true;
	}
	if(ranMust(each, done)) {
		return true;
	}
	const found = searchOnce(facts, each, Date.now() + seconds * 1000, moves, 1, Infinity, { order: done, session });
	/* if the search ran out of time, we have no proof of a dead end */
	return found.count > 0 || found.cut === 'time';
}

/**
 * For every cell the mark of running it next in a live session: the `runs` are the cells in the order they ran, and
 * the search starts from the session they left. Cells that ran and may not run again (see `opts.runs`) are done, all
 * others, as those that changed (`opts.edited`), still have to run. The marks do not prevent any step.
 */
export function nextSteps(facts: readonly CellFacts[], runs: readonly CellIndex[], opts: NextStepOptions = {}): CellNextStep[] {
	const { runs: perCell = RunsPerCell.Once, moves = CellMoves.Any, edited = new Set<CellIndex>(), seconds = 5 } = opts;
	const each = runsOf(facts, perCell);
	const session = replayed(facts, runs);
	const again = (c: CellIndex) => repeats(each[c]) || edited.has(c);
	/* cells that ran and are done, in the order of their first run */
	const done = uniqueArray(runs).filter(c => !again(c));
	/* the cells left, which an order has to run if they must run */
	const pending = (extra: readonly CellIndex[]) => facts.keys().filter(c => !done.includes(c) && !extra.includes(c)).toArray();
	const missingNow = new Map(facts.keys().map(c => [c, hard(missingIn(session, facts[c], true))] as const));
	const blockedNow = (c: CellIndex) => (missingNow.get(c) ?? []).length > 0;
	return facts.map((f, cell): CellNextStep => {
		if(done.includes(cell)) {
			const after: Session = new Map(session);
			run(after, f);
			const unblocks = pending([]).filter(c => blockedNow(c) && hard(missingIn(after, facts[c], true)).length === 0);
			return { cell, mark: NextStep.Ran, ...unblocks.length > 0 ? { unblocks } : {} };
		}
		const missing = missingNow.get(cell) ?? [];
		if(missing.length > 0 || !mayMove(moves, runs, cell)) {
			if(missing.length === 0) {
				return { cell, mark: NextStep.Blocked };
			}
			const providers = uniqueArray(missing.flatMap(n => n.providers));
			const alternatives = uniqueArray(missing.flatMap(n => n.providers.length > 1 ? n.providers : []));
			return { cell, mark: NextStep.Blocked, missing, providers, ...alternatives.length > 0 ? { alternatives } : {} };
		}
		const after: Session = new Map(session);
		run(after, f);
		const ran = [...done, cell];
		if(!finishes(facts, each, ran, after, moves, seconds)) {
			/* the cells left that lack something no cell left provides any more */
			const left = pending([cell]);
			const missed = new Map(left.map(c => [c, hard(missingIn(after, facts[c]))] as const));
			/* a cell is stranded if it lacks what only stranded cells (or none) may still provide */
			const stranded = new Set<CellIndex>();
			const lost = (c: CellIndex) => missed.get(c)?.filter(n => !n.providers.some(p => p !== c && missed.has(p) && !stranded.has(p))) ?? [];
			for(let grew = true; grew;) {
				grew = false;
				for(const c of left) {
					if(!stranded.has(c) && lost(c).length > 0) {
						stranded.add(c);
						grew = true;
					}
				}
			}
			const stuck = uniqueArray([...stranded].flatMap(lost));
			return { cell, mark: NextStep.Strands, stranded: stranded.size > 0 ? [...stranded].sort((a, b) => a - b) : left, stuck };
		}
		/* what it binds anew that a cell not run yet reads */
		const changes: NextStepChange[] = [];
		for(const e of f.effects) {
			if(!('binds' in e) || ![CellResource.Variable, CellResource.Column].includes(e.binds.resource) || !session.has(SessionKey.of(e.binds))) {
				continue;
			}
			const seenBy = pending([cell]).filter(c => facts[c].needs.some(n => !n.soft && n.anyOf.some(w => binds(e.binds, w))));
			if(seenBy.length > 0 && !changes.some(ch => ch.symbol.name === e.binds.name && ch.symbol.resource === e.binds.resource)) {
				changes.push({ symbol: e.binds, seenBy });
			}
		}
		return { cell, mark: NextStep.Safe, ...changes.length > 0 ? { changes } : {} };
	});
}
