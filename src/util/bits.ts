import type { Monoid } from './monoid';

/**
 * Tests on the bits of a flag mask, like the {@link EdgeType}s of a dataflow edge.
 * @helper values
 */
export const Bits = {
	name: 'Bits',
	/** whether `flags` has at least one bit of `mask` */
	any<Flags extends number>(this: void, flags: number, mask: Flags): boolean {
		return (flags & mask) !== 0;
	},
	/** whether `flags` has every bit of `mask` */
	all<Flags extends number>(this: void, flags: number, mask: Flags): boolean {
		return (flags & mask) === mask;
	},
	/** whether `flags` has no bit of `mask` */
	none<Flags extends number>(this: void, flags: number, mask: Flags): boolean {
		return (flags & mask) === 0;
	}
} as const;

/** A set of small numbers with one bit each. */
export type BitSet = bigint;

/** `a` or `b` itself if it holds the other, so that equal sets are not kept twice. */
function union(this: void, a: BitSet, b: BitSet): BitSet {
	const joined = a | b;
	if(joined === a) {
		return a;
	}
	return joined === b ? b : joined;
}

/**
 * Helper functions for {@link BitSet}s.
 * @helper values
 */
export const BitSet = {
	name: 'BitSet',
	/** the set holding only `member` */
	of(this: void, member: number): BitSet {
		return 1n << BigInt(member);
	},
	has(this: void, set: BitSet, member: number): boolean {
		return (set & BitSet.of(member)) !== 0n;
	},
	union,
	/** joins sets, see {@link Monoid} */
	monoid: { empty: 0n, concat: union } as Monoid<BitSet>
} as const;
