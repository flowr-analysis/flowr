import { assert, describe, test } from 'vitest';
import { Bits, BitSet } from '../../../src/util/bits';

describe('Bits', () => {
	test.each([
		[0b0110, 0b0100, true, true, false],
		[0b0110, 0b0101, true, false, false],
		[0b0110, 0b1001, false, false, true],
		[0b0110, 0, false, true, true]
	])('%i and the mask %i', (flags, mask, any, all, none) => {
		assert.strictEqual(Bits.any(flags, mask), any);
		assert.strictEqual(Bits.all(flags, mask), all);
		assert.strictEqual(Bits.none(flags, mask), none);
	});
});

describe('BitSet', () => {
	test('holds members beyond the bits of a machine word', () => {
		const set = BitSet.union(BitSet.of(3), BitSet.of(100));
		assert.deepStrictEqual([3, 4, 35, 100].map(member => BitSet.has(set, member)), [true, false, false, true]);
		assert.isFalse(BitSet.has(BitSet.monoid.empty, 0));
	});

	test('a union holding one side is that side', () => {
		const set = BitSet.union(BitSet.of(1), BitSet.of(70));
		assert.strictEqual(BitSet.union(set, BitSet.of(1)), set);
		assert.strictEqual(BitSet.union(BitSet.of(70), set), set);
	});
});
