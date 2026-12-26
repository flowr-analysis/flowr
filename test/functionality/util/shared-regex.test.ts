import { assert, describe, test } from 'vitest';
import { sharedRegex } from '../../../src/util/text/regex';

describe('Shared Regex', () => {
	test('is built once per source and case sensitivity', () => {
		assert.strictEqual(sharedRegex('^a+$'), sharedRegex('^a+$'));
		assert.notStrictEqual(sharedRegex('^a+$'), sharedRegex('^a+$', true));
	});
	test('matches the same on every use', () => {
		for(let use = 0; use < 3; use++) {
			assert.isTrue(sharedRegex('a').test('ba'));
			assert.isFalse(sharedRegex('a').test('BA'));
			assert.isTrue(sharedRegex('a', true).test('BA'));
		}
	});
});
