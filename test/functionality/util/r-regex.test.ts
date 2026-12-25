import { parseRRegexPattern, substituteAsR, type RSubstitution } from '../../../src/util/r-regex';
import { assert, describe, test } from 'vitest';

describe('R Regex Pattern Parsing', () => {
	function chk(input: string, expected: string) {
		test(input, () => {
			const rgx = parseRRegexPattern(input);
			assert.strictEqual(rgx.source, expected);
		});
	}
	chk('[[:alpha:]]+', '[A-Za-z]+');
	chk('^[[:digit:]]{3}-[[:digit:]]{2}-[[:digit:]]{4}$', '^[0-9]{3}-[0-9]{2}-[0-9]{4}$');
	chk('file_[[:alnum:]]+\\.txt', 'file_[A-Za-z0-9]+\\.txt');
	chk('data[:space:]*end', 'data\\s*end');
	chk('hex[a[:xdigit:]b]{2}', 'hex[aA-Fa-f0-9b]{2}');
	chk('ascii[[:ascii:]]+', 'ascii[\x00-\x7F]+');
	chk('*.IData', '.*.IData');

	describe('what JavaScript spells differently', () => {
		test('inline flags become flags of their own', () => {
			const rgx = parseRRegexPattern('(?i)^foo');
			assert.strictEqual(rgx.source, '^foo');
			assert.strictEqual(rgx.flags, 'i');
			assert.isTrue(rgx.test('FOO'));
		});
		test('an extended-mode flag has no counterpart and is dropped', () => {
			assert.strictEqual(parseRRegexPattern('(?x)foo').flags, '');
		});
		test('a pattern JavaScript cannot compile matches nothing instead of throwing', () => {
			const rgx = parseRRegexPattern('a(b');
			assert.isFalse(rgx.test('a(b'));
			assert.isFalse(rgx.test(''));
		});
	});

	/* each result as R 4.6 gives it, `undefined` for what R does otherwise than JavaScript */
	describe('substitution', () => {
		test.each<[pattern: string, replacement: string, text: string, expected: string | undefined, how?: Partial<RSubstitution>]>([
			['a', 'b', 'banana', 'bbnbnb'],
			['a', 'b', 'banana', 'bbnana', { all: false }],
			['A', 'x', 'banana', 'bxnxnx', { ignoreCase: true }],
			['.', '_', 'a.b', 'a_b', { fixed: true }],
			['a', '\\1', 'a', '\\1', { fixed: true }],
			['a', '$&', 'banana', 'b$&n$&n$&'],
			['(a)(b)', '\\2\\1', 'abab', 'baba'],
			['(x)?a', '[\\1]', 'a', '[]', { perl: true }],
			['\\s+', ' ', 'a   b', 'a b'],
			['[[:punct:]]', 'x', 'a.b_c$d+e', 'axbxcxdxe'],
			['a.c', '-', 'a\nc', '-'],
			['[\\d]', 'x', 'a\\d1', undefined],
			['a|ab', 'x', 'ab', undefined],
			['a|ab', 'x', 'ab', 'xb', { perl: true }],
			['b*', '-', 'abc', undefined],
			['\\w', '-', 'a_é b', undefined],
			['a', '\\U\\1', 'a', undefined, { perl: true }],
			['[a', 'x', 'a', undefined]
		])('%s by %s in %s', (pattern, replacement, text, expected, how = {}) => {
			assert.strictEqual(substituteAsR(text, pattern, replacement, { all: true, ignoreCase: false, perl: false, fixed: false, ...how }), expected);
		});
	});
});