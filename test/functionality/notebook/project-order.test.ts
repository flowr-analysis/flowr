import { assert, describe, test } from 'vitest';
import { withTreeSitter } from '../_helper/shell';
import { project } from '../_helper/analyzer';
import { analyzeProject } from '../../../src/notebook/cell-order';
import { checkOrder } from '../../../src/notebook/cell-session';
import { describeLinks } from '../../../src/notebook/cell-texts';
import { firstWorkingOrder } from '../../../src/notebook/order-search';

describe('The order of the files of a project', withTreeSitter(parser => {
	test('the files are the units, in the loading order', async() => {
		const analyzer = await project(parser, { 'plot.R': 'print(total)', 'setup.R': 'total <- 1 + 2' });
		const facts = await analyzeProject(analyzer);
		assert.deepStrictEqual(facts.map(f => f.cell.file), ['plot.R', 'setup.R']);
		assert.lengthOf(checkOrder(facts, [0, 1]), 1);
		assert.deepStrictEqual(firstWorkingOrder(facts), [1, 0]);
	});
	test('a file sourced through another one runs as part of the first', async() => {
		const facts = await analyzeProject(await project(parser, { 'a.R': 'source("b.R")', 'b.R': 'source("c.R")', 'c.R': 'print(x)', 'd.R': 'x <- 1' }));
		assert.deepStrictEqual(facts.map(f => f.cell.file), ['a.R', 'd.R']);
		assert.deepStrictEqual(facts[0].needs.map(n => [n.name, n.providers]), [['x', [1]]]);
	});
	test('a file a file sources clears what the files before bound, also when it reads it after', async() => {
		const facts = await analyzeProject(await project(parser, { 'f00.R': 'a <- 1', 'f01.R': 'source("f02.R")', 'f02.R': 'rm(list = ls())\na[1] <- 5' }));
		assert.lengthOf(checkOrder(facts, [0, 1]), 1);
		assert.isUndefined(firstWorkingOrder(facts));
	});
	test('every file of a project, also those a main.R sources, with what each reads of the others', async() => {
		const analyzer = await project(parser, { 'main.R': 'source("a.R")\nsource("b.R")', 'a.R': 'x <- 1', 'b.R': 'print(x)' });
		assert.deepStrictEqual((await analyzeProject(analyzer)).map(f => f.cell.file), []);
		const every = await analyzeProject(analyzer, true);
		assert.deepStrictEqual(every.map(f => f.cell.file), ['main.R', 'a.R', 'b.R']);
		assert.deepStrictEqual(every[2].needs.map(n => [n.name, n.providers]), [['x', [1]]]);
	});
	/* found by running the files in R */
	test('a file a function sources locally reads of the others as a file of its own', async() => {
		const analyzer = await project(parser, { 'fa.R': 'v1 <- v0', 'fb.R': 'v0 <- 1', 'load.R': 'load_all <- function() {\n  source("fb.R", local = TRUE)\n  source("fa.R", local = TRUE)\n  v1\n}\nres <- load_all()' });
		const every = await analyzeProject(analyzer, true);
		assert.deepStrictEqual(every.map(f => [f.cell.file, f.needs.filter(n => !n.soft).map(n => [n.name, n.providers])]), [['fa.R', [['v0', [1]]]], ['fb.R', []], ['load.R', []]]);
	});
	test('the query names the files by their names', async() => {
		const analyzer = await project(parser, { 'plot.R': 'print(total)', 'setup.R': 'total <- 1 + 2' });
		const [r] = (await analyzer.query([{ type: 'cell-order', files: true, names: ['plot.R', 'setup.R'] }]))['cell-order'].results;
		assert.deepStrictEqual(r.texts?.links, ['plot.R reads total from setup.R']);
		assert.deepStrictEqual(describeLinks(await analyzeProject(analyzer)), ['cell 1 reads total from cell 2']);
	});
	test('a file another file sources runs as part of it', async() => {
		const facts = await analyzeProject(await project(parser, { 'a.R': 'x <- 1', 'b.R': 'source("a.R")\nprint(x)', 'c.R': 'print(x)' }));
		assert.deepStrictEqual(facts.map(f => f.cell.file), ['b.R', 'c.R']);
		assert.deepStrictEqual(facts[1].needs.map(n => [n.name, n.providers]), [['x', [0]]]);
	});
}));
