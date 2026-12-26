import { RNumberPool, RStringPool } from '../../_helper/provider';
import { contentOf, unescapeRString } from '../../../../src/dataflow/eval/values/string/string-constants';
import {
	boolean2ts,
	isBoolean,
	RNumberValue,
	RStringValue,
	ts2r
} from '../../../../src/r-bridge/lang-4.x/convert-values';
import { describe, assert, test } from 'vitest';

describe('Bidirectional Value Translation', () => {
	describe('TS value to R', () => {
		test('undefined', () => {
			assert.equal(ts2r(undefined), 'NA');
		});
		test('null', () => {
			assert.equal(ts2r(null), 'NULL');
		});
		test('booleans', () => {
			assert.equal(ts2r(true), 'TRUE');
			assert.equal(ts2r(false), 'FALSE');
		});
		test('numbers', () => {
			assert.equal(ts2r(1), '1');
			assert.equal(ts2r(1.1), '1.1');
		});
		test('Infinity and NaN', () => {
			assert.equal(ts2r(Infinity), 'Inf');
			assert.equal(ts2r(10 ** 1000), 'Inf');
			assert.equal(ts2r(NaN), 'NA');
			assert.equal(ts2r(Math.sqrt(-1)), 'NA');
		});
		test('strings', () => {
			assert.equal(ts2r(''), '""', 'empty string');
			assert.equal(ts2r('abc'), '"abc"');
		});
		test('arrays', () => {
			assert.equal(ts2r([]), 'c()', 'empty array');
			assert.equal(ts2r([1, 2, 3]), 'c(1, 2, 3)');
		});
		test('objects', () => {
			assert.equal(ts2r({}), 'list()', 'empty object');
			assert.equal(ts2r({ a: 1, b: 2 }), 'list(a = 1, b = 2)');
			assert.equal(ts2r({ a: 1, b: { c: 2, d: 3 } }), 'list(a = 1, b = list(c = 2, d = 3))');
		});
		test('error for unknown conversions', () => {
			assert.throws(() => ts2r(() => 1), Error, undefined, 'function');
		});
	});
	describe('R value to TS', () => {
		describe('booleans', () => {
			describe('isBoolean', () => {
				test('identify booleans', () => {
					assert.isTrue(isBoolean('TRUE'));
					assert.isTrue(isBoolean('FALSE'));
				});
				test('reject lowercase variants', () => {
					// R is case-sensitive
					assert.isFalse(isBoolean('true'));
					assert.isFalse(isBoolean('false'));
				});
				test('reject numbers', () => {
					// R is case-sensitive
					assert.isFalse(isBoolean('0'));
					assert.isFalse(isBoolean('1'));
				});
				test('reject others', () => {
					// R is case-sensitive
					assert.isFalse(isBoolean('boolean'));
					assert.isFalse(isBoolean('x'));
				});
			});
			describe('boolean2ts', () => {
				test('convert positive', () => {
					assert.isTrue(boolean2ts('TRUE'));
					assert.isFalse(boolean2ts('FALSE'));
				});
				test('throw for others', () => {
					assert.throw(() => boolean2ts('true'), Error);
					assert.throw(() => boolean2ts('false'), Error);
					assert.throw(() => boolean2ts('0'), Error);
					assert.throw(() => boolean2ts('1'), Error);
					assert.throw(() => boolean2ts('boolean'), Error);
					assert.throw(() => boolean2ts('x'), Error);
				});
			});
		});
		describe('numbers', () => {
			for(const number of RNumberPool) {
				test(`${number.str} => ${number.val.num}`, () => {
					assert.deepStrictEqual(RNumberValue.fromRLexeme(number.str), number.val);
				});
			}
			/* as typeof has it */
			test.each([['1L', true], ['1e5L', true], ['0x10L', true], ['2147483647L', true], ['2147483648L', false], ['2.5L', false], ['1e-3L', false]])('%s is an integer: %s', (str, isInt) => {
				assert.strictEqual(RNumberValue.fromRLexeme(str).markedAsInt, isInt);
			});
		});
		describe('strings', () => {
			test('deny string which is too short to have both quotes', () => {
				assert.throws(() => RStringValue.fromRLexeme(''), Error);
				assert.throws(() => RStringValue.fromRLexeme('"'), Error);
			});
			test('deny wrongly quoted strings', () => {
				assert.throws(() => RStringValue.fromRLexeme('abc'), Error);
			});
			for(const string of RStringPool) {
				test(`${string.str} => ${string.val.str}`, () => {
					assert.deepStrictEqual(RStringValue.fromRLexeme(string.str), string.val);
				});
			}
			/* each expectation is what R's parser makes of the literal, undefined where R rejects it or stores a byte */
			test.each([
				[String.raw`^[^\\.]\\.*$`, String.raw`^[^\.]\.*$`],
				[String.raw`a\tb\n`, 'a\tb\n'],
				[String.raw`\a\b\f\v\r`, '\x07\b\f\v\r'],
				[String.raw`q\'s \"d\" \` \ x`, 'q\'s "d" `  x'],
				[String.raw`\x41\101\x4`, 'AA\x04'],
				[String.raw`\u00e9\U0001F600\U{41}\u{e9}`, '\u00e9\u{1F600}A\u00e9'],
				[String.raw`\1234`, 'S4'],
				[String.raw`\u12345`, '\u12345'],
				[String.raw`\x41g`, 'Ag'],
				[String.raw`\x41\u00e9`, 'A\u00e9'],
				[String.raw`\.`, undefined],
				[String.raw`\d`, undefined],
				[String.raw`\x`, undefined],
				[String.raw`\0`, undefined],
				[String.raw`\xff`, undefined],
				[String.raw`\u{1F600}`, undefined],
				[String.raw`\u{D800}`, undefined],
				['\\', undefined]
			])('the value of "%s" is what R makes of it', (str, value) => {
				assert.strictEqual(unescapeRString(str), value);
			});
			test('a raw string keeps its backslashes', () => {
				assert.strictEqual(contentOf({ str: String.raw`\d+`, quotes: '"', flag: 'raw' }), String.raw`\d+`);
			});
		});
	});
});
