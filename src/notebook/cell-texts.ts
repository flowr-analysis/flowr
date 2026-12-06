import { uniqueArray } from '../util/collections/arrays';
import { type CellFacts, type CellIndex, type CellNeed, CellResource, type CellSymbol } from './cell-facts-model';
import { type CellRunState, RunState, runStates } from './run-states';
import { HazardKind, type OrderHazard, orderHazards } from './order-hazards';
import type { OrderFailure } from './cell-session';
import { affectedCells } from './order-search';
import { describeOrder } from './order-text';
import { type CellNextStep, NextStep } from './next-steps';

/** What to call a cell (or a file of a project) in a message, by its index: `cell 3` by default, `cell 3 / plot` in the playground, `a.R` for a file. */
export type CellNamer = (cell: CellIndex) => string;

/** names a cell by its number, counting from 1 */
export const byNumber: CellNamer = i => `cell ${i + 1}`;

/** the cells by their names, each once, joined by `join` */
export const listed = (cells: readonly CellIndex[], name: CellNamer, join = ' or ') => uniqueArray(cells).map(name).join(join);

/** A run state in words: a short label, the reason behind it, and whether the run went wrong rather than only being out of date. */
export interface RunStateText {
	readonly label:  string
	readonly reason: string
	readonly issue:  boolean
}

/** A cell that reads what others provide: what it reads, in words, and the cells it reads it from. */
export interface CellLink {
	readonly cell:  CellIndex
	readonly reads: readonly string[]
	readonly from:  readonly CellIndex[]
}

/** What a symbol stands for, said in words: `dplyr` as `package dplyr`, the state `option:digits` as `option digits`, or the name itself. */
export function describeSymbol(symbol: Pick<CellSymbol, 'resource' | 'name'>): string {
	switch(symbol.resource) {
		case CellResource.Package: return `package ${symbol.name}`;
		case CellResource.File:    return `file ${symbol.name}`;
		case CellResource.State:   return symbol.name.replace(/:/g, ' ');
		default:                   return symbol.name;
	}
}

/** What a cell needs, said in words: `mutate (package dplyr)`, `file out`, `option digits`, or the name it reads. */
export function describeNeed(need: Pick<CellNeed, 'name' | 'resource' | 'anyOf'>): string {
	switch(need.resource) {
		case CellResource.Package: return `${need.name} (${need.anyOf.map(describeSymbol).join(' or ')})`;
		case CellResource.File:
		case CellResource.State:   return describeSymbol(need);
		default:                   return need.name;
	}
}

/** a need in words with the cells providing it, `x (from cell 1)` */
function needWithProviders(need: CellNeed, name: CellNamer): string {
	return need.providers.length === 0 ? describeNeed(need) : `${describeNeed(need)} (from ${listed(need.providers, name)})`;
}

/** The run state `s` of a cell in words, `undefined` for one that is up to date; `of` holds the states of all cells by cell. */
function describeRunState(facts: readonly CellFacts[], s: CellRunState, of: ReadonlyMap<CellIndex, CellRunState>, name: CellNamer): RunStateText | undefined {
	const cause = s.because ?? s.cell;
	switch(s.state) {
		case RunState.Missing: {
			const missing = s.missing ?? [];
			return {
				label:  `missing ${missing.map(describeNeed).join(', ')}`,
				reason: `when this cell last ran, ${missing.map(m => needWithProviders(m, name)).join(', ')} did not exist yet`,
				issue:  true
			};
		}
		case RunState.OutOfOrder: {
			const used = s.below === undefined ? 'a value' : describeNeed(s.below);
			const ran = s.from === undefined ? `ran without ${used}` : `used ${used} from ${name(s.from)}${s.from > s.cell ? ', which comes after it' : ''}`;
			const instead = s.instead === undefined ? 'it gets something else' : `it gets it from ${name(s.instead)}`;
			return {
				label:  'out of order',
				reason: `this cell ${ran}. Run top to bottom, ${instead}.`,
				issue:  true
			};
		}
		case RunState.Repeated:
			return {
				label:  'repeated',
				reason: `this cell ran again without ${name(cause)} before it, so it built on its own last result. Run ${name(cause)}, then this cell.`,
				issue:  true
			};
		case RunState.Edited: {
			const affected = affectedCells(facts, [s.cell]).filter(a => of.has(a));
			const consequence = affected.length > 0 ? `. The results of ${listed(affected, name, ', ')} may be out of date` : '';
			return { label: 'edited', reason: `changed since it ran${consequence}`, issue: false };
		}
		case RunState.Stale:
		{
			const shared = uniqueArray(facts[s.cell].needs.filter(n => !n.soft && n.providers.includes(cause)).map(describeNeed));
			const provides = shared.length > 0 ? `, which provides ${shared.join(', ')},` : '';
			return { label: 'stale', reason: `${name(cause)}${provides} ${staleBecause(of.get(cause))}. Run this cell again.`, issue: false };
		}
		default:
			return undefined;
	}
}

/** why a cell is stale, by the state of the cell it reads that caused it */
function staleBecause(cause: CellRunState | undefined): string {
	switch(cause?.state) {
		case RunState.Edited: return 'changed since this cell ran';
		case RunState.Stale:  return 'is out of date itself. Run it first';
		default:              return 'ran again after this cell';
	}
}

/** The `states` of {@link runStates} in words, for each cell that is not up to date. */
export function describeRunStates(facts: readonly CellFacts[], states: readonly CellRunState[], name: CellNamer = byNumber): Map<CellIndex, RunStateText> {
	const of = new Map(states.map(s => [s.cell, s]));
	const texts = new Map<CellIndex, RunStateText>();
	for(const s of states) {
		const text = describeRunState(facts, s, of, name);
		if(text !== undefined) {
			texts.set(s.cell, text);
		}
	}
	return texts;
}

/** What the next step `s` of {@link nextSteps} means, in words: `needs ggplot2, which cell 1 attaches`, or what it strands. */
export function describeNextStep(s: CellNextStep, name: CellNamer = byNumber): string {
	switch(s.mark) {
		case NextStep.Blocked: {
			if(s.missing === undefined || s.missing.length === 0) {
				return 'cannot run next, as the order of the runs may not move here';
			}
			/* a package is named once, not by each of its functions the cell calls */
			const named = (n: CellNeed) => n.resource === CellResource.Package ? uniqueArray(n.anyOf.map(a => a.name)).join(' or ') : describeNeed(n);
			const parts = s.missing.map(n => {
				const verb = n.resource === CellResource.Package ? 'attaches' : 'provides';
				if(n.providers.length === 0) {
					return `${named(n)}, which no cell provides`;
				}
				/* an Or constraint: any of the cells is enough */
				return n.providers.length > 1 ? `${named(n)}, which either ${listed(n.providers, name)} ${verb} (one suffices)` : `${named(n)}, which ${name(n.providers[0])} ${verb}`;
			});
			return `needs ${uniqueArray(parts).join('; ')}`;
		}
		case NextStep.Strands: {
			const stuck = uniqueArray((s.stuck ?? []).map(describeNeed));
			const cells = s.stranded ?? [];
			return `strands the notebook, as ${listed(cells, name, ' and ')} still need${cells.length === 1 ? 's' : ''} ${stuck.length > 0 ? stuck.join(', ') : 'what no cell provides any more'}`;
		}
		case NextStep.Ran:
			return s.unblocks === undefined ? 'ran' : `ran, running it again unblocks ${listed(s.unblocks, name, ' and ')}`;
		default: {
			const changes = (s.changes ?? []).map(c => `redefines ${describeSymbol(c.symbol)}, so ${listed(c.seenBy, name, ' and ')} would see the changed ${describeSymbol(c.symbol)}`);
			return changes.length === 0 ? 'safe to run next' : changes.join('; ');
		}
	}
}

/** The `steps` of {@link nextSteps} in words, one line for each cell: its mark and the reason. */
export function describeNextSteps(steps: readonly CellNextStep[], name: CellNamer = byNumber): { readonly cell: CellIndex, readonly mark: NextStep, readonly note: string }[] {
	return steps.map(s => ({ cell: s.cell, mark: s.mark, note: describeNextStep(s, name) }));
}

/** What a cell failing in an order lacks and which cells provide it, `undefined` if it only reads global state another cell sets. */
export function describeFailure(failure: OrderFailure, name: CellNamer = byNumber): string | undefined {
	const cell = name(failure.cell);
	const warnedBy = uniqueArray(failure.missing.filter(m => !m.soft && m.absent).flatMap(m => m.providers));
	if(warnedBy.length > 0) {
		return `${cell} warns, which ${listed(warnedBy, name)} turned into an error with options(warn = 2)`;
	}
	const hard = failure.missing.filter(m => !m.soft);
	if(hard.length === 0) {
		return undefined;
	}
	const needs = uniqueArray(hard.map(describeNeed)).join(', ');
	const from = uniqueArray(hard.flatMap(m => m.providers));
	const after = from.filter(p => p > failure.cell);
	if(from.length === 0) {
		return `${cell} uses ${needs}, which no cell before it provides`;
	} else if(after.length === 0) {
		return `${cell} uses ${needs} from ${listed(from, name)}, which failed or was removed again before`;
	}
	return `${cell} uses ${needs} from ${listed(after, name)}, which comes after it`;
}

/** A hazard of {@link orderHazards} in words: what the cell reads, and what to run before it. */
export function describeHazard(hazard: OrderHazard, name: CellNamer = byNumber): string {
	const [cell, providers] = [name(hazard.cell), listed(hazard.providers, name)];
	switch(hazard.kind) {
		case HazardKind.Accumulates: return `${cell} changes ${describeNeed(hazard.need)} based on its old value, so rerun ${providers} first`;
		case HazardKind.Draws:       return `${cell} adds to the plot of ${providers}, so rerun ${providers} first`;
		default:                     return `${cell} uses ${describeNeed(hazard.need)}, which ${listed(hazard.providers, name, ' and ')} both set, so it gets whichever ran last`;
	}
}

/**
 * For each cell that reads what others provide: what and from which, without the global state it reads.
 * A need no cell provides links no cells, {@link describeFailure} reports it instead.
 */
export function cellLinks(facts: readonly CellFacts[]): CellLink[] {
	return facts.flatMap((f, cell) => {
		const hard = f.needs.filter(n => !n.soft && n.providers.length > 0);
		return hard.length === 0 ? [] : [{ cell, reads: uniqueArray(hard.map(describeNeed)), from: uniqueArray(hard.flatMap(n => n.providers)) }];
	});
}

/** The {@link cellLinks} in words, as `cell 2 reads x from cell 1`, or `b.R reads x from a.R` with a namer for files. */
export function describeLinks(facts: readonly CellFacts[], name: CellNamer = byNumber): string[] {
	return cellLinks(facts).map(l => `${name(l.cell)} reads ${l.reads.join(', ')} from ${listed(l.from, name, ', ')}`);
}

/**
 * Helper object for the facts and orders of the cells of a notebook in words, as the query, the linting rule, and the playground show them.
 * Each takes a {@link CellNamer} saying what to call a cell, `cell 3` if omitted.
 * @helper project
 */
export const CellTexts = {
	name:      'CellTexts',
	symbol:    describeSymbol,
	need:      describeNeed,
	order:     describeOrder,
	failure:   describeFailure,
	hazard:    describeHazard,
	links:     describeLinks,
	runStates: describeRunStates,
	nextStep:  describeNextStep,
	byNumber
} as const;
