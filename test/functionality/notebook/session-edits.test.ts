import { assert, describe, test } from 'vitest';
import { codeKey, editedCells, placeOfRun } from '../../../src/notebook/session-edits';

describe('Session edits', () => {
	const now = (...texts: string[]) => new Map(texts.map((t, i) => [i, t]));
	test('code that equals what ran is not edited', () => {
		assert.deepStrictEqual([...editedCells([{ at: 0, code: 'x <- 1' }], now('x <- 1'))], []);
	});
	test('a change is an edit, and undoing it takes the edit away again', () => {
		const ran = [{ at: 0, code: 'x <- 1' }];
		assert.deepStrictEqual([...editedCells(ran, now('x <- 2'))], [0]);
		assert.deepStrictEqual([...editedCells(ran, now('x <- 1'))], []);
	});
	test('a comment or the blanks are no edit, a change inside a string is', () => {
		const ran = [{ at: 0, code: 'x <- "a  b"' }];
		assert.deepStrictEqual([...editedCells(ran, now('x   <-   "a  b" # why'))], []);
		assert.strictEqual(codeKey('x <- "#"'), 'x <- "#"');
		assert.deepStrictEqual([...editedCells(ran, now('x <- "a b"'))], [0]);
	});
	test('only the last run of a cell counts, and a cell that vanished is edited', () => {
		assert.deepStrictEqual([...editedCells([{ at: 0, code: 'a' }, { at: 0, code: 'b' }], now('b'))], []);
		assert.deepStrictEqual([...editedCells([{ at: 3, code: 'a' }], now('a'))], [3]);
	});
	test('a run goes to the cell that still holds its code, wherever the cell moved', () => {
		assert.strictEqual(placeOfRun(['a', 'b', 'c'], { cell: 0, code: 'c' }), 2);
		assert.strictEqual(placeOfRun(['b', 'a'], { cell: 0, code: 'a' }), 1);
	});
	test('identical cells keep their own runs, and an edited cell keeps its place', () => {
		assert.strictEqual(placeOfRun(['print(1)', 'print(1)'], { cell: 1, code: 'print(1)' }), 1);
		assert.strictEqual(placeOfRun(['print(1)', 'print(2)'], { cell: 1, code: 'print(1)' }), 0);
		assert.strictEqual(placeOfRun(['a', 'changed'], { cell: 1, code: 'old' }), 1);
		assert.strictEqual(placeOfRun([], { cell: 0, code: 'a' }), undefined);
		assert.strictEqual(placeOfRun(['a'], { cell: 4, code: 'zzz' }), undefined);
	});
});
