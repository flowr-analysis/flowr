import { unionOfAllSets, unionOfSets } from './fixpoint';

/** Values that combine: `concat` is associative and `empty` changes nothing. */
export interface Monoid<T> {
	readonly empty:      T
	readonly concat:     (a: T, b: T) => T
	/** combines many values at once, where that is cheaper than combining them one by one */
	readonly concatAll?: (values: readonly T[]) => T
}

/**
 * Helper functions for {@link Monoid}s.
 * @helper values
 * @example
 * ```ts
 * Monoid.fold(Monoid.any, [false, true]); // true
 * ```
 */
export const Monoid = {
	name: 'Monoid',
	/** Combines all values, `empty` if there are none. */
	fold<T>(this: void, monoid: Monoid<T>, values: Iterable<T>): T {
		const all: readonly T[] = Array.isArray(values) ? values : [...values];
		return monoid.concatAll?.(all) ?? all.reduce((a, b) => monoid.concat(a, b), monoid.empty);
	},
	/** Whether any value holds. */
	any: { empty: false, concat: (a: boolean, b: boolean) => a || b } as Monoid<boolean>,
	/** The union of sets, which shares a set wherever it holds the other, see {@link unionOfSets}. */
	set<T>(this: void): Monoid<ReadonlySet<T>> {
		return { empty: new Set<T>(), concat: unionOfSets, concatAll: unionOfAllSets };
	}
} as const;
