import { assert, describe, test } from 'vitest';
import { withTreeSitter } from '../_helper/shell';
import { project } from '../_helper/analyzer';
import { analyzeProject, checkOrder, firstWorkingOrder } from '../../../src/notebook/cell-order';

describe('The order of the files of a project', withTreeSitter(parser => {
	test('the files are the units, in the loading order', async() => {
		const analyzer = await project(parser, { 'plot.R': 'print(total)', 'setup.R': 'total <- 1 + 2' });
		const facts = await analyzeProject(analyzer);
		assert.deepStrictEqual(facts.map(f => f.cell.file), ['plot.R', 'setup.R']);
		assert.lengthOf(checkOrder(facts, [0, 1]), 1);
		assert.deepStrictEqual(firstWorkingOrder(facts), [1, 0]);
	});
	test('a file another file sources runs as part of it', async() => {
		const facts = await analyzeProject(await project(parser, { 'a.R': 'x <- 1', 'b.R': 'source("a.R")\nprint(x)', 'c.R': 'print(x)' }));
		assert.deepStrictEqual(facts.map(f => f.cell.file), ['b.R', 'c.R']);
		assert.deepStrictEqual(facts[1].needs.map(n => [n.name, n.providers]), [['x', [0]]]);
	});
}));
