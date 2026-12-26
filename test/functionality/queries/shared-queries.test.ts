import { afterEach, assert, describe, expect, test, vi } from 'vitest';
import { withTreeSitter } from '../_helper/shell';
import { testAnalyzerBuilder } from '../_helper/analyzer';
import { SupportedQueries } from '../../../src/queries/query';
import { LintingRules } from '../../../src/linter/linter-rules';
import { Q } from '../../../src/search/flowr-search-builder';
import { isSameStructure } from '../../../src/util/objects';
import type { FlowrAnalyzer } from '../../../src/project/flowr-analyzer';
import type { DependenciesQuery } from '../../../src/queries/catalog/dependencies-query/dependencies-query-format';

const libraries: DependenciesQuery = { type: 'dependencies', enabledCategories: ['library'] };

/* sequential, as the tests spy on the executor all analyzers share */
describe.sequential('Shared queries', withTreeSitter(parser => {
	afterEach(() => vi.restoreAllMocks());

	async function analyzerOf(code: string, shareQueries = true): Promise<FlowrAnalyzer> {
		const analyzer = await testAnalyzerBuilder(parser).configure('optimize.shareQueries', shareQueries).build();
		analyzer.addRequest(code);
		return analyzer;
	}

	test('the same queries run once, also concurrently and from a search', async() => {
		const analyzer = await analyzerOf('library(ggplot2)');
		const run = vi.spyOn(SupportedQueries.dependencies, 'executor');
		await analyzer.shareQueries(async() => {
			const [first, second] = await Promise.all([analyzer.query(libraries), analyzer.query({ ...libraries, enabledCategories: ['library'] })]);
			assert.strictEqual(first, second);
			assert.strictEqual((await analyzer.query([libraries])).dependencies, first);
			assert.lengthOf((await analyzer.runSearch(Q.fromQuery(libraries))).getElements(), 1);
			expect(run).toHaveBeenCalledTimes(1);
			await analyzer.query({ type: 'dependencies', enabledCategories: ['library', 'read'] });
			expect(run).toHaveBeenCalledTimes(2);
		});
	});

	test('nothing is kept after the outermost run', async() => {
		const analyzer = await analyzerOf('library(ggplot2)');
		const first = await analyzer.shareQueries(async() => {
			const inner = await analyzer.shareQueries(() => analyzer.query(libraries));
			assert.strictEqual(await analyzer.query(libraries), inner);
			return inner;
		});
		assert.notStrictEqual(await analyzer.query(libraries), first);
		assert.notStrictEqual(await analyzer.shareQueries(() => analyzer.query(libraries)), first);
	});

	test('a change of the project within a run is seen', async() => {
		const analyzer = await analyzerOf('library(ggplot2)');
		await analyzer.shareQueries(async() => {
			assert.deepStrictEqual((await analyzer.query(libraries)).library.map(l => l.value), ['ggplot2']);
			analyzer.addRequest('library(dplyr)');
			assert.sameMembers((await analyzer.query(libraries)).library.map(l => l.value), ['ggplot2', 'dplyr']);
			const before = await analyzer.query(libraries);
			analyzer.updateConfig({ ignoreSourceCalls: true });
			assert.notStrictEqual(await analyzer.query(libraries), before);
		});
	});

	test('the linter shares unless configured not to, with the same findings', async() => {
		const run = vi.spyOn(SupportedQueries.dependencies, 'executor');
		const lint = async(share: boolean) => {
			run.mockClear();
			const analyzer = await analyzerOf('library(ggplot2)\nx <- read.csv("/a.csv")\nsystem(x)', share);
			const { results } = await analyzer.query({ type: 'linter' });
			return { asked: run.mock.calls.length, found: Object.entries(results).map(([rule, r]) => [rule, 'results' in r ? r.results : r]) };
		};
		const [shared, separate] = [await lint(true), await lint(false)];
		assert.deepStrictEqual(shared.found, separate.found);
		assert.isBelow(shared.asked, separate.asked);
	});

	test('a failure is asked again', async() => {
		const analyzer = await analyzerOf('library(ggplot2)');
		vi.spyOn(SupportedQueries.dependencies, 'executor').mockRejectedValueOnce(new Error('once'));
		await analyzer.shareQueries(async() => {
			await expect(analyzer.query(libraries)).rejects.toThrow('once');
			assert.lengthOf((await analyzer.query(libraries)).library, 1);
		});
	});

	test('a result under gas pressure is not kept, and the bounds of the call apply', async() => {
		const analyzer = await analyzerOf('library(ggplot2)');
		const levels: number[] = [];
		vi.spyOn(SupportedQueries.dependencies, 'executor').mockImplementation(({ analyzer }) => {
			levels.push(analyzer.inspectContext().gas.checkGas('linter'));
			return Promise.resolve({ '.meta': { timing: 0 } } as never);
		});
		await analyzer.shareQueries(async() => {
			await analyzer.query(libraries, { gas: { linter: { critical: 0 } } });
			await analyzer.query(libraries);
			await analyzer.query(libraries);
		});
		assert.lengthOf(levels, 2);
		assert.isAbove(levels[0], levels[1]);
	});

	test('the rules of one linter query share theirs, and do not change what they are given', async() => {
		const code = 'library(ggplot2)\nx <- read.csv("a.csv")\nset.seed(1)\nsystem(x)\nwrite.csv(x, "b.csv")\nrunif(1)';
		const rules = Object.keys(LintingRules) as (keyof typeof LintingRules)[];
		const alone: Record<string, unknown> = {};
		const plain = (result: object) => ({ ...result, '.meta': undefined });
		const single = await analyzerOf(code);
		for(const rule of rules) {
			alone[rule] = plain((await single.query({ type: 'linter', rules: [rule] })).results[rule] as object);
		}
		const run = vi.spyOn(SupportedQueries.dependencies, 'executor');
		const analyzer = await analyzerOf(code);
		const { results } = await analyzer.query({ type: 'linter', rules });
		assert.deepStrictEqual(Object.fromEntries(rules.map(r => [r, plain(results[r] as object)])), alone);
		const asked = run.mock.calls.map(([, queries]) => JSON.stringify(queries));
		assert.strictEqual(new Set(asked).size, asked.length, 'a dependencies query ran twice');
	});

	test.each([
		[{ a: /x/g, b: [1, 'a'] }, { b: [1, 'a'], a: /x/g }, true],
		[{ a: /x/g }, { a: /x/ }, false],
		[{ a: /x/ }, { a: /y/ }, false],
		[['a', undefined], ['a'], false],
		[{ a: undefined }, { b: undefined }, false],
		[{ a: undefined }, {}, false],
		[[], {}, false],
		[NaN, NaN, true],
		[new Map([[1, 2]]), new Map([[1, 2]]), false]
	])('%j and %j are the same: %s', (a, b, same) => {
		assert.strictEqual(isSameStructure(a, b), same);
		assert.strictEqual(isSameStructure(b, a), same);
	});
}));
