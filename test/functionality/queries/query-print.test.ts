import { assert, describe, test } from 'vitest';
import { limitBullets, summarizeIdsIfTooLong } from '../../../src/queries/query-print';
import { asciiSummaryOfQueryResult, executeQueries, type Query } from '../../../src/queries/query';
import { FlowrAnalyzerBuilder } from '../../../src/project/flowr-analyzer-builder';
import { requestFromInput } from '../../../src/r-bridge/retriever';
import { voidFormatter } from '../../../src/util/text/ansi';
import { CallTargets } from '../../../src/queries/catalog/call-context-query/identify-link-to-last-call-relation';
import { LinterOutputFormat } from '../../../src/linter/linter-output';
import { withTreeSitter } from '../_helper/shell';

describe('Limit bullets', () => {
	const lines = ['Query', '  a', '    1', '      x', '    2', '    3', '  b', '    4', '  c', '    5', 'Done'];

	test.each([undefined, {}, { bullets: 0, subbullets: 0 }, { bullets: 3, subbullets: 3 }])('%j keeps everything', limits => {
		assert.deepStrictEqual(limitBullets(lines, limits), lines);
	});

	test('every list is limited on its own', () => {
		assert.deepStrictEqual(limitBullets(lines, { subbullets: 1 }), ['Query', '  a', '    1', '      x', '    ... 2 more (repl.query.limits.subbullets)', '  b', '    4', '  c', '    5', 'Done']);
	});

	test('what is below a bullet left out is neither shown nor counted', () => {
		assert.deepStrictEqual(limitBullets(lines, { bullets: 1 }), ['Query', '  a', '    1', '      x', '    2', '    3', '  ... 2 more (repl.query.limits.bullets)', 'Done']);
	});
});

describe('Summarize ids', () => {
	test.each([
		[['x'.repeat(25)], 'x'.repeat(25)],
		[['a'.repeat(11), 'b'.repeat(11)], `${'a'.repeat(11)}, ${'b'.repeat(11)}`],
		[['a'.repeat(21), 'b'], `${'a'.repeat(21)}, ... (see JSON)`]
	])('%j', (ids, expected) => {
		assert.strictEqual(summarizeIdsIfTooLong(voidFormatter, ids), expected);
	});
});

describe('Query summaries', withTreeSitter(parser => {
	async function summaryOf(code: string, query: Query, subbullets?: number): Promise<string> {
		const analyzer = await new FlowrAnalyzerBuilder().setParser(parser).configure('repl.query.limits', { subbullets }).build();
		analyzer.addRequest(requestFromInput(code));
		return asciiSummaryOfQueryResult(voidFormatter, 0, await executeQueries({ analyzer }, [query]), analyzer, [query]);
	}

	test('the same dependency is listed once with all of its places', async() => {
		const summary = await summaryOf('library(x)\nlibrary(y)\nlibrary(x)', { type: 'dependencies' });
		assert.match(summary, /Libraries \(3, 2 distinct\)\n\s+x.* via library \(2×, nodes \d+, \d+\)\n\s+y.* via library \(node \d+\)\n/);
	});

	test('calls are listed one per line up to the limit', async() => {
		const summary = await summaryOf('f(\n  1\n)\nf(2)\nf(3)', { type: 'call-context', callName: 'f' }, 2);
		assert.match(summary, /\(3 hits\):\n +╰ `f\( 1 \)` \(L\.1\)\n +╰ `f\(2\)` \(L\.4\)\n +\.\.\. 1 more/);
	});

	test('a call only names the targets its code does not tell', async() => {
		const summary = await summaryOf('library(car)\nAnova(x)\nfoo(y)\nmean(z)', { type: 'call-context', callName: '^(Anova|foo|mean)$', callTargets: CallTargets.MustIncludeGlobal });
		assert.match(summary, /╰ `Anova\(x\)` \(L\.2\)( → car::Anova)?\n +╰ `foo\(y\)` \(L\.3\) → unknown function\n +╰ `mean\(z\)` \(L\.4\)\n/);
	});

	test('the config says itself how to read what it leaves out', async() => {
		const query: Query = { type: 'config', inspect: ['solver'] };
		assert.notInclude(await summaryOf('', query, 1), 'repl.query.limits.subbullets)');
	});

	test('a machine-readable result is never shortened', async() => {
		const query: Query = { type: 'linter', rules: ['deprecated-functions'], format: LinterOutputFormat.Sarif };
		const code = Array.from({ length: 5 }, () => 'dplyr::all_equal(a, b)').join('\n');
		const sarif = async(subbullets: number) => (await summaryOf(code, query, subbullets)).split('\nAll queries')[0];
		const shown = await sarif(1);
		assert.strictEqual(shown, await sarif(0));
		assert.strictEqual((JSON.parse(shown) as { version: string }).version, '2.1.0');
	});
}));
