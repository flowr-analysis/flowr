import { describe, test, assert } from 'vitest';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { FlowrAnalyzerBuilder } from '../../../../src/project/flowr-analyzer-builder';
import { TreeSitterExecutor } from '../../../../src/r-bridge/lang-4.x/tree-sitter/tree-sitter-executor';
import type { FlowrAnalyzer } from '../../../../src/project/flowr-analyzer';
import { inline, request, graphOf } from './util';

/** a fresh analyzer over the final state, with the same mode and sourcing options */
async function freshWith(incremental: boolean, ignoreCapitalization: boolean, files: Record<string, string>, requests: readonly string[]): Promise<FlowrAnalyzer> {
	const a = await buildWith(incremental, ignoreCapitalization);
	a.addFile(...Object.entries(files).map(([p, c]) => inline(p, c)));
	a.addRequest(...requests.map(request));
	return a;
}
async function buildWith(incremental: boolean, ignoreCapitalization: boolean): Promise<FlowrAnalyzer> {
	return new FlowrAnalyzerBuilder().setParser(new TreeSitterExecutor())
		.configure('incremental.alwaysIncremental', incremental)
		.configure('incremental.dataflow.activated', incremental)
		.configure('solver.resolveSource.ignoreCapitalization', ignoreCapitalization)
		.build();
}

for(const incremental of [false, true]) {
	describe(`sourcing (incremental ${incremental})`, () => {
		/** analyze, apply the change, then the modified analyzer must match a fresh one over `finalFiles` */
		async function check(files: Record<string, string>, requests: readonly string[], change: (a: FlowrAnalyzer) => void, finalFiles: Record<string, string>, ignoreCase = false): Promise<void> {
			const a = await buildWith(incremental, ignoreCase);
			a.addFile(...Object.entries(files).map(([p, c]) => inline(p, c)));
			a.addRequest(...requests.map(request));
			await a.dataflow();
			change(a);
			const got = await graphOf(a);
			const expected = await graphOf(await freshWith(incremental, ignoreCase, finalFiles, requests));
			assert.deepStrictEqual(got, expected);
		}

		test('file added after analysis is picked up by source()', async() => {
			await check({ 'a.R': 'source("b.R")\nprint(x)' }, ['a.R'],
				a => a.addFile(inline('b.R', 'x <- 1')),
				{ 'a.R': 'source("b.R")\nprint(x)', 'b.R': 'x <- 1' });
		});
		test('file updated after analysis is picked up by source()', async() => {
			await check({ 'a.R': 'source("b.R")\nprint(x)', 'b.R': 'x <- 1' }, ['a.R'],
				a => a.updateFile('b.R', 'y <- 2'),
				{ 'a.R': 'source("b.R")\nprint(x)', 'b.R': 'y <- 2' });
		});
		test('file added after analysis, sourced by a sourced file (nested)', async() => {
			await check({ 'a.R': 'source("b.R")', 'b.R': 'source("c.R")\nz <- x' }, ['a.R'],
				a => a.addFile(inline('c.R', 'x <- 1')),
				{ 'a.R': 'source("b.R")', 'b.R': 'source("c.R")\nz <- x', 'c.R': 'x <- 1' });
		});
		test('file added after analysis, sourced conditionally', async() => {
			await check({ 'a.R': 'if(TRUE) source("b.R")\nprint(x)' }, ['a.R'],
				a => a.addFile(inline('b.R', 'x <- 1')),
				{ 'a.R': 'if(TRUE) source("b.R")\nprint(x)', 'b.R': 'x <- 1' });
		});
		test('file added after analysis, case-insensitive name', async() => {
			await check({ 'a.R': 'source("B.R")\nprint(x)' }, ['a.R'],
				a => a.addFile(inline('b.R', 'x <- 1')),
				{ 'a.R': 'source("B.R")\nprint(x)', 'b.R': 'x <- 1' }, true);
		});
		test('file added after analysis, relative path in a subfolder', async() => {
			await check({ 'a.R': 'source("sub/b.R")\nprint(x)' }, ['a.R'],
				a => a.addFile(inline('sub/b.R', 'x <- 1')),
				{ 'a.R': 'source("sub/b.R")\nprint(x)', 'sub/b.R': 'x <- 1' });
		});
		test('same file sourced twice, updated after analysis', async() => {
			await check({ 'a.R': 'source("b.R")\nsource("b.R")', 'b.R': 'x <- 1' }, ['a.R'],
				a => a.updateFile('b.R', 'x <- 2'),
				{ 'a.R': 'source("b.R")\nsource("b.R")', 'b.R': 'x <- 2' });
		});
		test('sys.source picks up a file added after analysis', async() => {
			await check({ 'a.R': 'sys.source("b.R")\nprint(x)' }, ['a.R'],
				a => a.addFile(inline('b.R', 'x <- 1')),
				{ 'a.R': 'sys.source("b.R")\nprint(x)', 'b.R': 'x <- 1' });
		});
		test('source inside a function with local=TRUE, file added after analysis', async() => {
			await check({ 'a.R': 'f <- function() source("b.R", local=TRUE)\nf()\nprint(x)' }, ['a.R'],
				a => a.addFile(inline('b.R', 'x <- 1')),
				{ 'a.R': 'f <- function() source("b.R", local=TRUE)\nf()\nprint(x)', 'b.R': 'x <- 1' });
		});
		test('invalidating a sourced file matches a fresh analyzer', async() => {
			await check({ 'a.R': 'source("b.R")\nprint(x)', 'b.R': 'x <- 1' }, ['a.R'],
				a => a.updateFile('b.R'),
				{ 'a.R': 'source("b.R")\nprint(x)', 'b.R': 'x <- 1' });
		});
		test('reset drops a sourced file that is not re-added', async() => {
			const a = await buildWith(incremental, false);
			a.addFile(inline('a.R', 'source("b.R")\nprint(x)'), inline('b.R', 'x <- 1'));
			a.addRequest(request('a.R'));
			await a.dataflow();
			a.reset();
			a.addFile(inline('a.R', 'source("b.R")\nprint(x)'));
			a.addRequest(request('a.R'));
			assert.deepStrictEqual(await graphOf(a), await graphOf(await freshWith(incremental, false, { 'a.R': 'source("b.R")\nprint(x)' }, ['a.R'])));
		});

		/* on disk: the directory listing and existence checks are made against the file system */
		test('on disk: file created after analysis is found (case-insensitive)', async() => {
			const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hunt-src-'));
			try {
				const aPath = path.join(dir, 'a.R');
				fs.writeFileSync(aPath, 'source("B.R")\nprint(x)');
				const a = await buildWith(incremental, true);
				a.addRequest(request(aPath));
				await a.dataflow();
				fs.writeFileSync(path.join(dir, 'b.R'), 'x <- 1');
				a.addFile(inline(path.join(dir, 'z.R'), 'z <- 1'));
				const fresh = await buildWith(incremental, true);
				fresh.addRequest(request(aPath));
				fresh.addFile(inline(path.join(dir, 'z.R'), 'z <- 1'));
				assert.deepStrictEqual(await graphOf(a), await graphOf(fresh));
			} finally {
				fs.rmSync(dir, { recursive: true, force: true });
			}
		});
		test('on disk: file created after analysis is found (exact name)', async() => {
			const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hunt-src-'));
			try {
				const aPath = path.join(dir, 'a.R');
				fs.writeFileSync(aPath, 'source("b.R")\nprint(x)');
				const a = await buildWith(incremental, false);
				a.addRequest(request(aPath));
				await a.dataflow();
				fs.writeFileSync(path.join(dir, 'b.R'), 'x <- 1');
				a.addFile(inline(path.join(dir, 'z.R'), 'z <- 1'));
				const fresh = await buildWith(incremental, false);
				fresh.addRequest(request(aPath));
				fresh.addFile(inline(path.join(dir, 'z.R'), 'z <- 1'));
				assert.deepStrictEqual(await graphOf(a), await graphOf(fresh));
			} finally {
				fs.rmSync(dir, { recursive: true, force: true });
			}
		});
	});
}
