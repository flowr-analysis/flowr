import { describe, test, assert } from 'vitest';
import { build, fresh, inline, request, freshWithPackages } from './util';
import type { FlowrAnalyzer } from '../../../../src/project/flowr-analyzer';

/** the query types to compare, each with the arguments it needs */
const Queries = [
	{ type: 'static-slice', criteria: ['2@x'] },
	{ type: 'dependencies' },
	{ type: 'id-map' },
	{ type: 'call-context', callName: '^print$' },
	{ type: 'control-flow' },
	{ type: 'files' },
	{ type: 'project' },
	{ type: 'resolve-value', criteria: ['2@x'] },
	{ type: 'call-graph' },
	{ type: 'dataflow' },
	{ type: 'input-sources', criterion: ['2@x'] },
	{ type: 'origin', criterion: '2@x' },
	{ type: 'linter' },
] as const;

/** the tree-sitter ids (`tsId`), timings (`.meta`) and environment ids differ between parses, so they are not part of an answer */
function canonical(value: unknown): string {
	return JSON.stringify(value, (key, v: unknown) => {
		if(key === 'tsId' || key === '.meta' || key === 'environment') {
			return undefined;
		} else if(v instanceof Map) {
			return [...v.entries()];
		} else if(v instanceof Set) {
			return [...v] as unknown[];
		}
		return v;
	});
}

/** the answer of each query type as a canonical string, keyed by query type */
async function answers(a: FlowrAnalyzer): Promise<Record<string, string>> {
	const results = await a.query([...Queries]);
	return Object.fromEntries(Object.entries(results).filter(([key]) => key !== '.meta').map(([key, value]) => [key, canonical(value)]));
}

/** the modified analyzer must give the answers of a fresh one over the same final state, names the query types that differ */
async function assertQueriesLikeFresh(a: FlowrAnalyzer, files: Record<string, string>, requests: readonly string[], make = fresh): Promise<void> {
	const got = await answers(a);
	const expected = await answers(await make(files, requests));
	const differing = Object.keys(expected).filter(k => got[k] !== expected[k]);
	const first = differing[0];
	const at = first === undefined ? -1 : [...got[first]].findIndex((c, i) => c !== expected[first][i]);
	const snip = (x: string) => x.slice(Math.max(0, at - 120), at + 120);
	assert.deepEqual(differing, [], first === undefined ? '' : `first diff in ${first} at ${at}: got ${snip(got[first])} || expected ${snip(expected[first])}`);
}

describe('queries after changes', () => {
	test('the compared queries answer without errors, so the comparisons are not vacuous', async() => {
		const results = await (await fresh({ 'a.R': 'x <- 1\nprint(x)' }, ['a.R'])).query([...Queries]);
		const failing = Object.entries(results).filter(([, v]) => typeof v === 'object' && v !== null && 'error' in v).map(([k]) => k);
		assert.deepEqual(failing, [], 'query types that fail');
	});

	test('updateFile changes the answers of all query types', async() => {
		const a = await fresh({ 'a.R': 'x <- 1\nprint(x)' }, ['a.R']);
		await answers(a);
		a.updateFile('a.R', 'y <- 2\nprint(y + 1)');
		await assertQueriesLikeFresh(a, { 'a.R': 'y <- 2\nprint(y + 1)' }, ['a.R']);
	});

	test('addFile of a sourced file after the queries ran', async() => {
		const a = await build();
		a.addFile(inline('a.R', 'source("b.R")\nprint(z)'));
		a.addRequest(request('a.R'));
		await answers(a);
		a.addFile(inline('b.R', 'z <- 3'));
		await assertQueriesLikeFresh(a, { 'a.R': 'source("b.R")\nprint(z)', 'b.R': 'z <- 3' }, ['a.R']);
	});

	test('addRequest after the queries ran', async() => {
		const a = await build();
		a.addFile(inline('a.R', 'x <- 1\nprint(x)'), inline('b.R', 'q <- 2\nprint(q)'));
		a.addRequest(request('a.R'));
		await answers(a);
		a.addRequest(request('b.R'));
		await assertQueriesLikeFresh(a, { 'a.R': 'x <- 1\nprint(x)', 'b.R': 'q <- 2\nprint(q)' }, ['a.R', 'b.R']);
	});

	test('updateFile of a sourced file after the queries ran', async() => {
		const a = await fresh({ 'a.R': 'source("b.R")\nprint(z)', 'b.R': 'z <- 3' }, ['a.R']);
		await answers(a);
		a.updateFile('b.R', 'w <- 4');
		await assertQueriesLikeFresh(a, { 'a.R': 'source("b.R")\nprint(z)', 'b.R': 'w <- 4' }, ['a.R']);
	});

	test('addFile of a DESCRIPTION after the queries ran changes the project query', async() => {
		const a = await fresh({ 'a.R': 'library(dplyr)\nx <- 1' }, ['a.R']);
		await answers(a);
		a.addFile(inline('DESCRIPTION', 'Package: pkg\nVersion: 0.1\nImports: dplyr\n'));
		await assertQueriesLikeFresh(a, { 'a.R': 'library(dplyr)\nx <- 1', 'DESCRIPTION': 'Package: pkg\nVersion: 0.1\nImports: dplyr\n' }, ['a.R']);
	});

	test('a change, queries, and a change back gives the answers of the original state', async() => {
		const original = 'x <- 1\nprint(x)';
		const a = await fresh({ 'a.R': original }, ['a.R']);
		await answers(a);
		a.updateFile('a.R', 'x <- 1\nprint(x)\nsource("b.R")');
		await answers(a);
		a.addFile(inline('b.R', 'x <- 5'));
		await answers(a);
		a.updateFile('a.R', original);
		await assertQueriesLikeFresh(a, { 'a.R': original, 'b.R': 'x <- 5' }, ['a.R']);
	});

	test('a file added after the queries ran is seen by the call graph and the files query', async() => {
		const a = await fresh({ 'a.R': 'f <- function() 1\nf()' }, ['a.R']);
		await a.callGraph();
		await answers(a);
		a.addFile(inline('c.R', 'g <- function() 2\ng()'));
		a.addRequest(request('c.R'));
		await assertQueriesLikeFresh(a, { 'a.R': 'f <- function() 1\nf()', 'c.R': 'g <- function() 2\ng()' }, ['a.R', 'c.R']);
	});

	test('updateFile removing a library() call after the queries ran drops the dependency', async() => {
		const a = await freshWithPackages({ 'a.R': 'library(dplyr)\nx <- 1' }, ['a.R']);
		await answers(a);
		a.updateFile('a.R', 'x <- 1');
		await assertQueriesLikeFresh(a, { 'a.R': 'x <- 1' }, ['a.R'], freshWithPackages);
	});

	test('updateFile of a DESCRIPTION changing the Imports after the queries ran', async() => {
		const a = await freshWithPackages({ 'DESCRIPTION': 'Package: pkg\nVersion: 0.1\nImports: dplyr\n', 'a.R': 'x <- 1' }, ['a.R']);
		await answers(a);
		a.updateFile('DESCRIPTION', 'Package: pkg\nVersion: 0.1\nImports: ggplot2\n');
		await assertQueriesLikeFresh(a, { 'DESCRIPTION': 'Package: pkg\nVersion: 0.1\nImports: ggplot2\n', 'a.R': 'x <- 1' }, ['a.R'], freshWithPackages);
	});

	test('updateFile removing a library() call changes what an unqualified function resolves to', async() => {
		const a = await freshWithPackages({ 'a.R': 'library(dplyr)\nx <- 1' }, ['a.R']);
		a.functionInfo('filter');
		a.updateFile('a.R', 'x <- 1');
		const other = await freshWithPackages({ 'a.R': 'x <- 1' }, ['a.R']);
		assert.strictEqual(canonical(a.functionInfo('filter')), canonical(other.functionInfo('filter')));
	});
});
