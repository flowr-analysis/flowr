import { assert, describe, test } from 'vitest';
import { assertLikeFresh, build, fresh, graphOf, inline, request } from './util';
import type { Tree } from 'web-tree-sitter';
import type { ParseStepOutput } from '../../../../src/r-bridge/parser';
import type { FlowrAnalyzer } from '../../../../src/project/flowr-analyzer';

async function rootOf(a: FlowrAnalyzer): Promise<string> {
	const { files } = await a.parse() as unknown as ParseStepOutput<Tree>;
	return files[0].parsed.rootNode.toString();
}

describe('forks', () => {
	test('decoupled inline update in the fork leaves the source unchanged', async() => {
		const src = await fresh({ 'a.R': 'x <- 1' }, ['a.R']);
		await src.dataflow();
		const fork = await src.fork({ decoupleFiles: true });
		fork.updateFile('a.R', 'z <- 3');
		await assertLikeFresh(src, { 'a.R': 'x <- 1' }, ['a.R']);
		await assertLikeFresh(fork, { 'a.R': 'z <- 3' }, ['a.R']);
	});

	test('decoupled inline update in the source does not reach the fork', async() => {
		const src = await fresh({ 'a.R': 'x <- 1' }, ['a.R']);
		await src.dataflow();
		const fork = await src.fork({ decoupleFiles: true });
		src.updateFile('a.R', 'w <- 9');
		await assertLikeFresh(fork, { 'a.R': 'x <- 1' }, ['a.R']);
		await assertLikeFresh(src, { 'a.R': 'w <- 9' }, ['a.R']);
	});

	test('shared inline update in the fork does not change the source answer', async() => {
		const src = await fresh({ 'a.R': 'x <- 1' }, ['a.R']);
		await src.dataflow();
		const fork = await src.fork();
		fork.updateFile('a.R', 'z <- 3');
		await assertLikeFresh(fork, { 'a.R': 'z <- 3' }, ['a.R']);
		await assertLikeFresh(src, { 'a.R': 'x <- 1' }, ['a.R']);
	});

	test('file removed (invalidated) in the decoupled fork keeps the source', async() => {
		const src = await fresh({ 'a.R': 'x <- 1', 'b.R': 'y <- 2' }, ['a.R', 'b.R']);
		await src.dataflow();
		const fork = await src.fork({ decoupleFiles: true });
		fork.updateFile('b.R', undefined);
		await assertLikeFresh(fork, { 'a.R': 'x <- 1', 'b.R': 'y <- 2' }, ['a.R', 'b.R']);
		await assertLikeFresh(src, { 'a.R': 'x <- 1', 'b.R': 'y <- 2' }, ['a.R', 'b.R']);
	});

	test('file added in the fork does not reach the source', async() => {
		const src = await fresh({ 'a.R': 'x <- 1' }, ['a.R']);
		await src.dataflow();
		const fork = await src.fork();
		fork.addFile(inline('b.R', 'y <- 2'));
		fork.addRequest(request('b.R'));
		await assertLikeFresh(fork, { 'a.R': 'x <- 1', 'b.R': 'y <- 2' }, ['a.R', 'b.R']);
		await assertLikeFresh(src, { 'a.R': 'x <- 1' }, ['a.R']);
	});

	test('control: the source still parses without any reset', async() => {
		const src = await fresh({ 'a.R': 'x <- 1' }, ['a.R']);
		await src.parse();
		assert.isString(await rootOf(src));
		await src.fork();
		assert.isString(await rootOf(src));
	});

	test('source reset does not break the parse trees the fork still uses', async() => {
		const src = await fresh({ 'a.R': 'x <- 1' }, ['a.R']);
		await src.parse();
		const fork = await src.fork();
		src.reset();
		assert.strictEqual(await rootOf(fork), await rootOf(await fresh({ 'a.R': 'x <- 1' }, ['a.R'])));
	});

	test('fork reset does not break the parse trees the source still uses', async() => {
		const src = await fresh({ 'a.R': 'x <- 1' }, ['a.R']);
		await src.parse();
		const fork = await src.fork();
		fork.reset();
		assert.strictEqual(await rootOf(src), await rootOf(await fresh({ 'a.R': 'x <- 1' }, ['a.R'])));
	});

	test('fork resetConfig does not break the parse trees the source still uses', async() => {
		const src = await fresh({ 'a.R': 'x <- 1' }, ['a.R']);
		await src.parse();
		const fork = await src.fork();
		fork.resetConfig();
		assert.strictEqual(await rootOf(src), await rootOf(await fresh({ 'a.R': 'x <- 1' }, ['a.R'])));
	});

	test('fork after an update answers like a fresh analyzer', async() => {
		const src = await fresh({ 'a.R': 'x <- 1' }, ['a.R']);
		await src.dataflow();
		src.updateFile('a.R', 'y <- 2');
		await src.dataflow();
		const fork = await src.fork();
		await assertLikeFresh(fork, { 'a.R': 'y <- 2' }, ['a.R']);
	});

	test('fork after a file was added and requested answers like a fresh analyzer', async() => {
		const src = await fresh({ 'a.R': 'x <- 1' }, ['a.R']);
		await src.dataflow();
		src.addFile(inline('b.R', 'g <- function() 1'));
		src.addRequest(request('b.R'));
		await src.dataflow();
		const fork = await src.fork();
		await assertLikeFresh(fork, { 'a.R': 'x <- 1', 'b.R': 'g <- function() 1' }, ['a.R', 'b.R']);
	});

	test('fork with forkDataflow false after an update answers like a fresh analyzer', async() => {
		const src = await fresh({ 'a.R': 'x <- 1' }, ['a.R']);
		await src.dataflow();
		src.updateFile('a.R', 'y <- 2');
		const fork = await src.fork({ forkDataflow: false });
		await assertLikeFresh(fork, { 'a.R': 'y <- 2' }, ['a.R']);
	});

	test('fork of a decoupled fork after an update answers like a fresh analyzer', async() => {
		const src = await fresh({ 'a.R': 'x <- 1' }, ['a.R']);
		await src.dataflow();
		const f1 = await src.fork({ decoupleFiles: true });
		f1.updateFile('a.R', 'z <- 3');
		await f1.dataflow();
		const f2 = await f1.fork({ decoupleFiles: true });
		await assertLikeFresh(f2, { 'a.R': 'z <- 3' }, ['a.R']);
		await assertLikeFresh(src, { 'a.R': 'x <- 1' }, ['a.R']);
	});

	test('fork after a missed source file, then the file is added in the fork', async() => {
		const src = await fresh({ 'a.R': 'source("helper.R")\nx <- h' }, ['a.R']);
		await src.dataflow();
		const fork = await src.fork();
		fork.addFile(inline('helper.R', 'h <- 2'));
		await assertLikeFresh(fork, { 'a.R': 'source("helper.R")\nx <- h', 'helper.R': 'h <- 2' }, ['a.R']);
	});

	test('fork after a missed source file, then a text request is added in the fork', async() => {
		const src = await fresh({ 'a.R': 'source("helper.R")\nx <- 1' }, ['a.R']);
		await src.dataflow();
		const fork = await src.fork();
		fork.addRequest({ request: 'text', content: 'b <- 1' });
		const expected = await build();
		expected.addFile(inline('a.R', 'source("helper.R")\nx <- 1'));
		expected.addRequest(request('a.R'));
		expected.addRequest({ request: 'text', content: 'b <- 1' });
		assert.deepStrictEqual(await graphOf(fork), await graphOf(expected));
	});

	test('fork dataflow graph is the source graph until one of them changes', async() => {
		const src = await fresh({ 'a.R': 'x <- 1' }, ['a.R']);
		const srcGraph = await graphOf(src);
		const fork = await src.fork();
		assert.deepStrictEqual(await graphOf(fork), srcGraph);
		fork.updateFile('a.R', 'q <- 5');
		assert.deepStrictEqual(await graphOf(src), srcGraph);
	});
});
