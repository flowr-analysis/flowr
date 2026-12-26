import { assert, describe, test } from 'vitest';
import { memoize } from '../../../src/util/collections/defaultmap';

describe('memoize', () => {
	test('asks once per key, also if there is no answer', () => {
		const asked: string[] = [];
		const lengthOf = memoize((key: string) => {
			asked.push(key);
			return key.length > 1 ? key.length : undefined;
		});
		assert.deepStrictEqual(['a', 'ab', 'a', 'ab'].map(lengthOf), [undefined, 2, undefined, 2]);
		assert.deepStrictEqual(asked, ['a', 'ab']);
	});

	test('a key asked for while it is computed gets the reentry answer', () => {
		const sum: (n: number) => number = memoize((n: number): number => n === 0 ? sum(0) + 1 : n + sum(n - 1), { answer: 10 });
		assert.strictEqual(sum(2), 14);
		assert.strictEqual(sum(0), 11);
	});
});
