import { NotebookText } from '../_helper/notebook';
import { assert, describe, test } from 'vitest';
import { withTreeSitter } from '../_helper/shell';
import { analyze } from '../_helper/analyzer';
import { FlowrInlineTextFile } from '../../../src/project/context/flowr-file';
import { applySplit, cellsInCycle, splitForCycle } from '../../../src/notebook/cell-split';
import { analyzeNotebook } from '../../../src/notebook/cell-order';
import { checkOrder } from '../../../src/notebook/cell-session';

const rmd = (cells: readonly string[]) => NotebookText.rmd(cells, '');

describe('Breaking a cycle of cells', withTreeSitter(parser => {
	async function split(cells: readonly string[]) {
		return splitForCycle(await analyze(parser, { request: 'file', content: 'nb.Rmd' }, { files: [new FlowrInlineTextFile('nb.Rmd', rmd(cells))] }));
	}
	test('cells that need each other get one statement moved between them', async() => {
		/* cell 1 reads what cell 2 binds, cell 2 what cell 1 binds: moving `x <- 0` above cell 2 breaks the cycle */
		const found = await split(['means <- tapply(petal, species, mean)\nx <- 0', 'petal <- iris$Petal.Length\nspecies <- iris$Species\nx <- x + 1']);
		assert.isDefined(found);
		assert.strictEqual(found?.cell, 0);
	});
	test('the split as text runs top to bottom', async() => {
		const doc = rmd(['means <- tapply(petal, species, mean)\nx <- 0', 'petal <- iris$Petal.Length\nspecies <- iris$Species\nx <- x + 1']);
		const analyzer = await analyze(parser, { request: 'file', content: 'nb.Rmd' }, { files: [new FlowrInlineTextFile('nb.Rmd', doc)] });
		const found = await splitForCycle(analyzer);
		const rows = doc.split('\n');
		const change = found === undefined ? undefined : applySplit(rows, await analyzeNotebook(analyzer), found);
		assert.isDefined(change);
		const after = [...rows.slice(0, (change?.from ?? 1) - 1), ...change?.text.split('\n') ?? [], ...rows.slice(change?.to ?? 0)].join('\n');
		/* every line stays, and the notebook now runs top to bottom */
		const lines = (t: string) => t.split('\n').filter(l => l.trim() !== '' && !l.startsWith('```')).sort();
		assert.deepStrictEqual(lines(after), lines(doc));
		const facts = await analyzeNotebook(await analyze(parser, { request: 'file', content: 'nb.Rmd' }, { files: [new FlowrInlineTextFile('nb.Rmd', after)] }));
		assert.isTrue(checkOrder(facts, facts.map((_, i) => i)).every(f => f.missing.every(m => m.soft)), after);
	});
	test('the cells in a cycle', async() => {
		const doc = rmd(['means <- tapply(petal, species, mean)\nx <- 0', 'petal <- iris$Petal.Length\nspecies <- iris$Species\nx <- x + 1', 'print(means)']);
		const facts = await analyzeNotebook(await analyze(parser, { request: 'file', content: 'nb.Rmd' }, { files: [new FlowrInlineTextFile('nb.Rmd', doc)] }));
		assert.deepStrictEqual(cellsInCycle(facts), [0, 1]);
	});
	test('a statement moves to the end of the notebook', async() => {
		assert.deepStrictEqual(await split(['x <- y\nz <- 1', 'y <- z']), { cell: 0, from: 2, to: 2, before: undefined });
	});
	test('a statement moves just below its own cell', async() => {
		/* `b <- e + 1` reads the `e` its cell binds after it, so it goes into a cell of its own between the two */
		assert.deepStrictEqual(await split(['b <- e + 1\na <- 1\ne <- 1', 'print(e)\ne <- b + 1\nb <- 1']), { cell: 0, from: 2, to: 2, before: 1 });
	});
	test('a notebook that no order runs for want of what no cell provides needs no split', async() => {
		/* `e` is gone before it is read, wherever the cells run */
		assert.isUndefined(await split(['a <- 1\nb <- a + 1', 'rm(e)\ne <- e + 1', 'd[1] <- 2']));
	});
	test('a cycle next to a cell that removes what it reads needs more than one move', async() => {
		/* checked against R: whatever single statement moves, `e <- e + 1` still fails after its `rm(e)` */
		assert.isUndefined(await split(['x <- y\nz <- 1', 'y <- z', 'rm(e)\ne <- e + 1']));
	});
	test('a notebook some order runs needs no split', async() => {
		assert.isUndefined(await split(['print(y)', 'y <- 1']));
	});
}));
