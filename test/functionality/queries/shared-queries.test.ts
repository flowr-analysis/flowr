import { afterEach, assert, describe, expect, test, vi } from 'vitest';
import { withTreeSitter } from '../_helper/shell';
import { testAnalyzerBuilder } from '../_helper/analyzer';
import { SupportedQueries } from '../../../src/queries/query';
import { LintingRules } from '../../../src/linter/linter-rules';
import { Q } from '../../../src/search/flowr-search-builder';
import { CallContextQueryDefinition } from '../../../src/queries/catalog/call-context-query/call-context-query-format';
import type { FlowrAnalyzer } from '../../../src/project/flowr-analyzer';
import { Identifier } from '../../../src/dataflow/environments/identifier';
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
		const [first, second] = await Promise.all([analyzer.query(libraries), analyzer.query({ ...libraries, enabledCategories: ['library'] })]);
		assert.strictEqual(first, second);
		assert.strictEqual((await analyzer.query([libraries])).dependencies, first);
		assert.lengthOf((await analyzer.runSearch(Q.fromQuery(libraries))).getElements(), 1);
		expect(run).toHaveBeenCalledTimes(1);
		await analyzer.query({ type: 'dependencies', enabledCategories: ['library', 'read'] });
		expect(run).toHaveBeenCalledTimes(2);
	});

	test('what depends on more than the analysis is asked anew', async() => {
		const analyzer = await analyzerOf('library(ggplot2)');
		const run = vi.spyOn(SupportedQueries.config, 'executor');
		await analyzer.query({ type: 'config' });
		await analyzer.query({ type: 'config' });
		expect(run).toHaveBeenCalledTimes(2);
	});

	test('without sharing, each query is answered on its own', async() => {
		const analyzer = await analyzerOf('library(ggplot2)', false);
		assert.notStrictEqual(await analyzer.query(libraries), await analyzer.query(libraries));
	});

	test('a change of the project or the configuration is seen', async() => {
		const analyzer = await analyzerOf('library(ggplot2)');
		assert.deepStrictEqual((await analyzer.query(libraries)).library.map(l => l.value), ['ggplot2']);
		analyzer.addRequest('library(dplyr)');
		assert.sameMembers((await analyzer.query(libraries)).library.map(l => l.value), ['ggplot2', 'dplyr']);
		const before = await analyzer.query(libraries);
		analyzer.updateConfig({ ignoreSourceCalls: true });
		assert.notStrictEqual(await analyzer.query(libraries), before);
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
		await expect(analyzer.query(libraries)).rejects.toThrow('once');
		assert.lengthOf((await analyzer.query(libraries)).library, 1);
	});

	test('a result under gas pressure is not kept, and the bounds of the call apply', async() => {
		const analyzer = await analyzerOf('library(ggplot2)');
		const levels: number[] = [];
		vi.spyOn(SupportedQueries.dependencies, 'executor').mockImplementation(({ analyzer }) => {
			levels.push(analyzer.inspectContext().gas.checkGas('linter'));
			return Promise.resolve({ '.meta': { timing: 0 } } as never);
		});
		await analyzer.query(libraries, { gas: { linter: { critical: 0 } } });
		await analyzer.query(libraries);
		await analyzer.query(libraries);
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

	const code = [
		'library(ggplot2)', 'x <- read.csv("a.csv")', 'write.csv(x, "b.csv")', 'ggplot(x) + geom_point()', 'ggsave("p.png")',
		'source("s.R")', 'f <- function(y) read.table(y)', 'f("c.txt")', 'stats::sd(x)', 'Sys.time()'
	].join('\n');
	const clock = { queryDisplayName: 'Clock', functions: [{ name: 'Sys.time' }], defaultValue: 'now' };
	const without = (result: object) => ({ ...result, '.meta': undefined });

	test.each<DependenciesQuery>([
		{ type: 'dependencies', enabledCategories: ['library'] },
		{ type: 'dependencies', enabledCategories: ['read'] },
		{ type: 'dependencies', enabledCategories: ['write'] },
		{ type: 'dependencies', enabledCategories: ['visualize'] },
		{ type: 'dependencies', enabledCategories: [] },
		{ type: 'dependencies', enabledCategories: ['source', 'test'] },
		{ type: 'dependencies', enabledCategories: ['library'], assumedPackages: true }
	])('all categories answer what is asked for some: %j', async query => {
		const analyzer = await analyzerOf(code);
		await analyzer.query({ type: 'dependencies' });
		const search = vi.spyOn(CallContextQueryDefinition, 'executor');
		const shared = await analyzer.query(query);
		expect(search).not.toHaveBeenCalled();
		assert.deepStrictEqual(without(shared), without(await (await analyzerOf(code, false)).query(query)));
	});

	test('only the categories not answered yet are searched for, with the same result', async() => {
		const analyzer = await analyzerOf(code);
		await analyzer.query({ type: 'dependencies', enabledCategories: ['read', 'library'] });
		const search = vi.spyOn(CallContextQueryDefinition, 'executor');
		const all: DependenciesQuery = { type: 'dependencies', additionalCategories: { clock } };
		const shared = await analyzer.query(all);
		expect(search).toHaveBeenCalledTimes(1);
		const searched = new Set(search.mock.calls[0][1].map(q => q.kind));
		assert.notInclude([...searched], 'read');
		assert.include([...searched], 'clock');
		assert.deepStrictEqual(without(shared), without(await (await analyzerOf(code, false)).query(all)));
		assert.lengthOf(shared.clock ?? [], 1);
	});

	test('functions of one\'s own are not mixed up with the default ones', async() => {
		const analyzer = await analyzerOf(code);
		await analyzer.query({ type: 'dependencies' });
		const own = await analyzer.query({
			type:                   'dependencies',
			enabledCategories:      ['read'],
			ignoreDefaultFunctions: true,
			readFunctions:          [{ name: 'Sys.time' }]
		});
		assert.deepStrictEqual(own.read.map(r => Identifier.toString(r.functionName)), ['Sys.time']);
	});
}));
