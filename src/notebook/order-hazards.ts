import { type CellFacts, type CellIndex, type CellNeed, CellResource, provides } from './cell-facts-model';
import { DeviceState, PlotState } from './cell-states';

/** What makes the result of a notebook depend on how often and in which order its cells ran, beyond whether they run. */
export enum HazardKind {
	/** the cell reads what it binds itself (`x <- x + 1`), so each time it runs again it builds on its own last result */
	Accumulates = 'accumulates',
	/** several cells bind what the cell reads, each without reading it, so the cell gets the value of whichever ran last */
	Competes = 'competes',
	/** the cell draws on a plot another cell opens, so each time it runs again it draws once more */
	Draws = 'draws'
}

export interface OrderHazard {
	readonly kind:      HazardKind
	readonly cell:      CellIndex
	readonly need:      CellNeed
	/** for {@link HazardKind.Accumulates} the cells that bind the name first, for {@link HazardKind.Competes} those binding it anew */
	readonly providers: readonly CellIndex[]
}

/* closing the device (`dev.off()`), which any open device satisfies, draws nothing */

export const drawsOn = (need: CellNeed) => {
	return need.resource === CellResource.State && need.name === PlotState.name && !need.anyOf.some(s => s.name === DeviceState.name);
};

/** whether the cell binds the variable or state (as `runif` advances the seed) it needs from another cell, after reading it, but not a plot it opens anew after drawing on the old one */
export const rebinds = (facts: CellFacts, need: CellNeed) => {
	const rebindable = need.resource === CellResource.Variable || need.resource === CellResource.State && !drawsOn(need);
	return !need.changes && rebindable && need.anyOf.some(s => provides(facts, s));
};

/** whether running the cell again changes what it did before: it builds on its own result or draws once more */
export const buildsOnItself = (facts: CellFacts, need: CellNeed) => rebinds(facts, need) || drawsOn(need);

export const reads = (facts: CellFacts, need: CellNeed) => facts.needs.some(n => n.resource === need.resource && n.name === need.name);

/**
 * The reads of the cells whose result depends on more than whether the cells run: a cell building on its own last result,
 * which gives another result each time it runs again, and a read of a name several cells bind anew, which gets the value of
 * whichever of them ran last.
 */
export function orderHazards(facts: readonly CellFacts[]): OrderHazard[] {
	return facts.flatMap((f, cell) => f.needs.flatMap((need): OrderHazard[] => {
		if(rebinds(f, need)) {
			return [{ kind: HazardKind.Accumulates, cell, need, providers: need.providers }];
		}
		if(drawsOn(need) && need.providers.length > 0) {
			return [{ kind: HazardKind.Draws, cell, need, providers: need.providers }];
		}
		const anew = need.resource === CellResource.Variable ? need.providers.filter(p => !reads(facts[p], need)) : [];
		return anew.length > 1 ? [{ kind: HazardKind.Competes, cell, need, providers: anew }] : [];
	}));
}
