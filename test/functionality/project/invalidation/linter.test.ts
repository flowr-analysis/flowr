import { describe, expect, test } from 'vitest';
import { build, fresh, inline, request } from './util';
import type { FlowrAnalyzer } from '../../../../src/project/flowr-analyzer';

/** the linter results without the timing metadata, which differs between runs */
function stripMeta(value: unknown): unknown {
	if(Array.isArray(value)) {
		return value.map(stripMeta);
	} else if(value !== null && typeof value === 'object') {
		return Object.fromEntries(Object.entries(value).filter(([k]) => k !== '.meta').map(([k, v]) => [k, stripMeta(v)]));
	}
	return value;
}

async function lint(a: FlowrAnalyzer): Promise<unknown> {
	return stripMeta(await a.query({ type: 'linter' }));
}

/** lint of the analyzer must equal lint of a fresh analyzer that got the same files and requests in the same order */
async function assertLintLikeFresh(a: FlowrAnalyzer, files: Record<string, string>, requests: readonly string[]): Promise<void> {
	expect(await lint(a)).toEqual(await lint(await fresh(files, requests)));
}

const messy = 'x <- read.csv("/home/user/data.csv")\ny <- read.csv("missing.csv")\nunused <- 1\n';
const clean = 'x <- 1\n';

describe('linter after changes', () => {
	test('updateFile to a clean file removes the findings', async() => {
		const a = await fresh({ 'a.R': messy }, ['a.R']);
		await lint(a);
		a.updateFile('a.R', clean);
		await assertLintLikeFresh(a, { 'a.R': clean }, ['a.R']);
	});
	test('updateFile to a messy file adds the findings', async() => {
		const a = await fresh({ 'a.R': clean }, ['a.R']);
		await lint(a);
		a.updateFile('a.R', messy);
		await assertLintLikeFresh(a, { 'a.R': messy }, ['a.R']);
	});
	test('adding a file after lint is linted', async() => {
		const a = await fresh({ 'a.R': clean }, ['a.R']);
		await lint(a);
		a.addFile(inline('b.R', messy));
		a.addRequest(request('b.R'));
		await assertLintLikeFresh(a, { 'a.R': clean, 'b.R': messy }, ['a.R', 'b.R']);
	});
	test('adding a DESCRIPTION after lint', async() => {
		const a = await fresh({ 'a.R': clean }, ['a.R']);
		await lint(a);
		const desc = 'Package: foo\nVersion: 0.1.0\nLicense: MIT\n';
		a.addFile(inline('DESCRIPTION', desc));
		await assertLintLikeFresh(a, { 'a.R': clean, 'DESCRIPTION': desc }, ['a.R']);
	});
	test('adding a LICENSE after lint', async() => {
		const desc = 'Package: foo\nVersion: 0.1.0\nLicense: MIT\n';
		const a = await fresh({ 'a.R': clean, 'DESCRIPTION': desc }, ['a.R']);
		await lint(a);
		a.addFile(inline('LICENSE', 'YEAR: 2026\n'));
		await assertLintLikeFresh(a, { 'a.R': clean, 'DESCRIPTION': desc, 'LICENSE': 'YEAR: 2026\n' }, ['a.R']);
	});
	test('adding a NAMESPACE after lint', async() => {
		const desc = 'Package: foo\nVersion: 0.1.0\n';
		const a = await fresh({ 'R/a.R': clean, 'DESCRIPTION': desc }, ['R/a.R']);
		await lint(a);
		const ns = 'export(f)\n';
		a.addFile(inline('NAMESPACE', ns));
		await assertLintLikeFresh(a, { 'R/a.R': clean, 'DESCRIPTION': desc, 'NAMESPACE': ns }, ['R/a.R']);
	});
	test('adding a test file after lint', async() => {
		const desc = 'Package: foo\nVersion: 0.1.0\n';
		const a = await fresh({ 'R/a.R': clean, 'DESCRIPTION': desc }, ['R/a.R']);
		await lint(a);
		const t = 'library(testthat)\ntest_that("x", expect_equal(1, 1))\n';
		a.addFile(inline('tests/testthat/test-a.R', t));
		await assertLintLikeFresh(a, { 'R/a.R': clean, 'DESCRIPTION': desc, 'tests/testthat/test-a.R': t }, ['R/a.R']);
	});
	test('adding an .Rprofile after lint', async() => {
		const a = await fresh({ 'a.R': clean }, ['a.R']);
		await lint(a);
		const rp = 'options(warn = 1)\n';
		a.addFile(inline('.Rprofile', rp));
		await assertLintLikeFresh(a, { 'a.R': clean, '.Rprofile': rp }, ['a.R']);
	});
	test('lint then updateFile of a DESCRIPTION', async() => {
		const d1 = 'Package: foo\nVersion: 0.1.0\n';
		const d2 = 'Package: foo\nVersion: 0.1.0\nLicense: MIT\n';
		const a = await fresh({ 'a.R': clean, 'DESCRIPTION': d1 }, ['a.R']);
		await lint(a);
		a.updateFile('DESCRIPTION', d2);
		await assertLintLikeFresh(a, { 'a.R': clean, 'DESCRIPTION': d2 }, ['a.R']);
	});
});

describe('linting is side-effect free', () => {
	test('lint keeps the cached dataflow object', async() => {
		const a = await fresh({ 'a.R': messy }, ['a.R']);
		await a.dataflow();
		const before = a.peekDataflow();
		await lint(a);
		expect(a.peekDataflow()).toBe(before);
	});
	test('lint twice keeps the cached dataflow object', async() => {
		const a = await fresh({ 'a.R': messy }, ['a.R']);
		await lint(a);
		const before = a.peekDataflow();
		await lint(a);
		expect(a.peekDataflow()).toBe(before);
	});
	test('lint does not change the answers of a later updateFile', async() => {
		const a = await fresh({ 'a.R': messy }, ['a.R']);
		await lint(a);
		a.updateFile('a.R', clean);
		await assertLintLikeFresh(a, { 'a.R': clean }, ['a.R']);
	});
	test('lint without prior dataflow then addFile matches fresh', async() => {
		const b = await build();
		b.addFile(inline('a.R', clean));
		b.addRequest(request('a.R'));
		await lint(b);
		b.addFile(inline('c.R', messy));
		b.addRequest(request('c.R'));
		await assertLintLikeFresh(b, { 'a.R': clean, 'c.R': messy }, ['a.R', 'c.R']);
	});
});

describe('sanity of the comparison', () => {
	test('lint reports findings and no rule error on messy code', async() => {
		const a = await fresh({ 'a.R': messy }, ['a.R']);
		const res = (await lint(a) as { results: Record<string, { results?: unknown[], error?: unknown }> }).results;
		const withResults = Object.entries(res).filter(([, r]) => (r.results?.length ?? 0) > 0).map(([k]) => k);
		expect(withResults.length).toBeGreaterThan(0);
		expect(Object.entries(res).filter(([, r]) => r.error !== undefined)).toEqual([]);
	});
	test('adding a DESCRIPTION changes the lint output', async() => {
		const a = await fresh({ 'a.R': clean }, ['a.R']);
		const before = await lint(a);
		a.addFile(inline('DESCRIPTION', 'Package: foo\nVersion: 0.1.0\n'));
		expect(await lint(a)).not.toEqual(before);
	});
});
