import { describe, test, assert } from 'vitest';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { assertLikeFresh, build, fresh, inline, request } from './util';
import type { FlowrAnalyzer } from '../../../../src/project/flowr-analyzer';

/** the normalized AST as text, without the ids (they depend on the analysis history), locations and lexemes kept */
async function astOf(a: FlowrAnalyzer): Promise<string> {
	return JSON.stringify((await a.normalize()).ast, (key, value: unknown) => key === 'parent' || key === 'id' || key === 'tsId' ? undefined : value);
}

async function expectLikeFresh(a: FlowrAnalyzer, files: Record<string, string>, requests: readonly string[]): Promise<void> {
	assert.isTrue(await astOf(a) === await astOf(await fresh(files, requests)), 'normalized AST differs from a fresh analyzer');
	await assertLikeFresh(a, files, requests);
}

async function incremental(files: Record<string, string>, requests: readonly string[]): Promise<FlowrAnalyzer> {
	const a = await build(true);
	a.addFile(...Object.entries(files).map(([p, c]) => inline(p, c)));
	a.addRequest(...requests.map(request));
	return a;
}

describe('incremental parsing answers like a fresh analyzer', () => {
	test('edit that adds an emoji after multi-byte text', async() => {
		const before = 'x <- "héllo"\ny <- 2\n';
		const after = 'x <- "héllo😀😀"\ny <- 2\n';
		const a = await incremental({ 'a.R': before }, ['a.R']);
		await a.normalize();
		a.updateFile('a.R', after);
		await expectLikeFresh(a, { 'a.R': after }, ['a.R']);
	});

	test('edit below an emoji line keeps columns right', async() => {
		const before = 'a <- "😀"; b <- 1\nc <- 3\n';
		const after = 'a <- "😀"; b <- 1\nc <- 33 + 4\n';
		const a = await incremental({ 'a.R': before }, ['a.R']);
		await a.dataflow();
		a.updateFile('a.R', after);
		await expectLikeFresh(a, { 'a.R': after }, ['a.R']);
	});

	test('edit on a CRLF file', async() => {
		const before = 'x <- 1\r\ny <- x\r\n';
		const after = 'x <- 1\r\nz <- 2\r\ny <- x\r\n';
		const a = await incremental({ 'a.R': before }, ['a.R']);
		await a.dataflow();
		a.updateFile('a.R', after);
		await expectLikeFresh(a, { 'a.R': after }, ['a.R']);
	});

	test('file that starts empty', async() => {
		const a = await incremental({ 'a.R': '' }, ['a.R']);
		await a.dataflow();
		a.updateFile('a.R', 'x <- 1\n');
		await expectLikeFresh(a, { 'a.R': 'x <- 1\n' }, ['a.R']);
	});

	test('file that becomes empty', async() => {
		const a = await incremental({ 'a.R': 'x <- 1\n' }, ['a.R']);
		await a.dataflow();
		a.updateFile('a.R', '');
		await expectLikeFresh(a, { 'a.R': '' }, ['a.R']);
	});

	test('syntax error introduced and then fixed', async() => {
		const ok = 'x <- (1)\ny <- x\n';
		const broken = 'x <- (1\ny <- x\n';
		const a = await incremental({ 'a.R': ok }, ['a.R']);
		await a.dataflow();
		a.updateFile('a.R', broken);
		await expectLikeFresh(a, { 'a.R': broken }, ['a.R']);
		a.updateFile('a.R', ok);
		await expectLikeFresh(a, { 'a.R': ok }, ['a.R']);
	});

	test('several edits between two analyses', async() => {
		const a = await incremental({ 'a.R': 'x <- 1\n' }, ['a.R']);
		await a.dataflow();
		a.updateFile('a.R', 'x <- 2\n');
		a.updateFile('a.R', 'x <- 2\ny <- x\n');
		a.updateFile('a.R', 'w <- 0\nx <- 2\ny <- x\n');
		await expectLikeFresh(a, { 'a.R': 'w <- 0\nx <- 2\ny <- x\n' }, ['a.R']);
	});

	test('edit reverted to the analyzed content', async() => {
		const a = await incremental({ 'a.R': 'x <- 1\n' }, ['a.R']);
		await a.dataflow();
		a.updateFile('a.R', 'x <- 2\n');
		await a.dataflow();
		a.updateFile('a.R', 'x <- 1\n');
		await expectLikeFresh(a, { 'a.R': 'x <- 1\n' }, ['a.R']);
	});

	test('addFile replacing an analyzed file', async() => {
		const a = await incremental({ 'a.R': 'x <- 1\ny <- x\n' }, ['a.R']);
		await a.dataflow();
		a.addFile(inline('a.R', 'q <- "😀"\n'));
		await expectLikeFresh(a, { 'a.R': 'q <- "😀"\n' }, ['a.R']);
	});

	test('force re-analysis after an edit', async() => {
		const a = await incremental({ 'a.R': 'x <- 1\n' }, ['a.R']);
		await a.dataflow();
		a.updateFile('a.R', 'x <- 1\nz <- x\n');
		await a.normalize(true);
		await expectLikeFresh(a, { 'a.R': 'x <- 1\nz <- x\n' }, ['a.R']);
	});

	test('edit of one file of two leaves the other intact', async() => {
		const files = { 'a.R': 'x <- 1\n', 'b.R': 'y <- "ä"\n' };
		const a = await incremental(files, ['a.R', 'b.R']);
		await a.dataflow();
		a.updateFile('b.R', 'y <- "ä😀"\nz <- y\n');
		await expectLikeFresh(a, { 'a.R': 'x <- 1\n', 'b.R': 'y <- "ä😀"\nz <- y\n' }, ['a.R', 'b.R']);
	});

	test('edit inside a double bracket with an apart closing bracket', async() => {
		const before = 'x <- a[[1] ]\n';
		const after = 'x <- a[[1] ]\ny <- x[[2] ]\n';
		const a = await incremental({ 'a.R': before }, ['a.R']);
		await a.dataflow();
		a.updateFile('a.R', after);
		await expectLikeFresh(a, { 'a.R': after }, ['a.R']);
	});

	test('edit after an apart closing bracket that was fixed by joining', async() => {
		const before = 'x <- a[[1] ]\n';
		const after = 'x <- a[[1]]\ny <- 3\n';
		const a = await incremental({ 'a.R': before }, ['a.R']);
		await a.dataflow();
		a.updateFile('a.R', after);
		await expectLikeFresh(a, { 'a.R': after }, ['a.R']);
	});

	test('reset then analyze again', async() => {
		const a = await incremental({ 'a.R': 'x <- 1\n' }, ['a.R']);
		await a.dataflow();
		a.reset();
		a.addFile(inline('a.R', 'x <- 2\n'));
		a.addRequest(request('a.R'));
		await expectLikeFresh(a, { 'a.R': 'x <- 2\n' }, ['a.R']);
	});

	test('reset of the original after a fork, then the fork edits the file', async() => {
		const a = await incremental({ 'a.R': 'x <- 1\n' }, ['a.R']);
		await a.dataflow();
		const b = await a.fork();
		a.reset();
		b.updateFile('a.R', 'x <- 2\ny <- x\n');
		await expectLikeFresh(b, { 'a.R': 'x <- 2\ny <- x\n' }, ['a.R']);
	});

	test('fork and original both edit the same file differently', async() => {
		const a = await incremental({ 'a.R': 'x <- 1\ny <- x\n' }, ['a.R']);
		await a.dataflow();
		const b = await a.fork();
		a.updateFile('a.R', 'x <- 1\nz <- 5\ny <- x\n');
		await a.dataflow();
		b.updateFile('a.R', 'x <- 1\nq <- "😀"\ny <- x\n');
		await expectLikeFresh(b, { 'a.R': 'x <- 1\nq <- "😀"\ny <- x\n' }, ['a.R']);
	});

	test('file parsed while incremental parsing was off, then edited again once it is on', async() => {
		const a = await build(false);
		a.updateConfig({ incremental: { alwaysIncremental: false } });
		a.addFile(inline('a.R', 'x <- 1\n'));
		a.addRequest(request('a.R'));
		await a.dataflow();
		a.updateFile('a.R', 'x <- 1\ny <- 2\n');
		await a.dataflow();
		a.updateConfig({ incremental: { alwaysIncremental: true } });
		a.updateFile('a.R', 'x <- 1\ny <- 2\nz <- 3\n');
		await expectLikeFresh(a, { 'a.R': 'x <- 1\ny <- 2\nz <- 3\n' }, ['a.R']);
	});

	test('file parsed without the incremental path, then a file is added that turns the heuristics on', async() => {
		const a = await build(false);
		a.updateConfig({ incremental: { parsing: { activated: true, heuristics: { linesFrom: 0, minFiles: 2 } } } });
		a.addFile(inline('a.R', 'x <- 1\n'));
		a.addRequest(request('a.R'));
		await a.dataflow();
		a.updateFile('a.R', 'x <- 1\ny <- 2\n');
		await a.dataflow();
		a.addFile(inline('b.R', 'z <- 3\n'));
		await expectLikeFresh(a, { 'a.R': 'x <- 1\ny <- 2\n', 'b.R': 'z <- 3\n' }, ['a.R']);
	});

	test('on-disk file rewritten and invalidated by path', async() => {
		const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hunt-parse-'));
		try {
			const file = path.join(dir, 'a.R');
			fs.writeFileSync(file, 'x <- 1\n');
			const a = await build(true);
			a.addFile(file);
			a.addRequest(request(file));
			await a.dataflow();
			fs.writeFileSync(file, 'x <- 1\nw <- x + 1\n');
			a.updateFile(file);
			const expected = await build();
			expected.addFile(file);
			expected.addRequest(request(file));
			assert.isTrue(await astOf(a) === await astOf(expected), 'normalized AST differs from a fresh analyzer');
			await assertLikeFresh(a, { [file]: 'x <- 1\nw <- x + 1\n' }, [file]);
		} finally {
			fs.rmSync(dir, { recursive: true, force: true });
		}
	});

	test('updateConfig between analyses', async() => {
		const a = await incremental({ 'a.R': 'x <- 1\n' }, ['a.R']);
		await a.dataflow();
		a.updateConfig({ incremental: { alwaysIncremental: false } });
		a.updateFile('a.R', 'x <- 2\ny <- x\n');
		await expectLikeFresh(a, { 'a.R': 'x <- 2\ny <- x\n' }, ['a.R']);
	});
});

/** a small seeded generator, so a failing sequence can be replayed */
function generator(seed: number): () => number {
	let state = seed;
	return () => {
		state = (state * 1103515245 + 12345) & 0x7fffffff;
		return state / 0x7fffffff;
	};
}

const pieces = ['x <- 1', 'y <- f(x)', 'z <- "😀é"', 'if (a) {', '}', 'a[[1] ]', '# comment 😀', '', 'g <- function(p) p + 1', 'x <- (2', 'w <- c(1, 2)'];

describe('random edit sequences', () => {
	test.each([1, 2, 3])('seed %i: every step equals a fresh analyzer', async(seed) => {
		const rnd = generator(seed);
		const pick = <T>(xs: readonly T[]): T => xs[Math.floor(rnd() * xs.length)];
		const lines = ['x <- 1', 'y <- f(x)', 'z <- "é"'];
		const eol = seed === 2 ? '\r\n' : '\n';
		const a = await incremental({ 'a.R': lines.join(eol) + eol }, ['a.R']);
		await a.dataflow();
		for(let step = 0; step < 25; step++) {
			const at = Math.floor(rnd() * (lines.length + 1));
			const op = rnd();
			if(op < 0.4 || lines.length === 0) {
				lines.splice(at, 0, pick(pieces));
			} else if(op < 0.7) {
				lines.splice(Math.min(at, lines.length - 1), 1);
			} else {
				lines[Math.min(at, lines.length - 1)] = pick(pieces);
			}
			const content = lines.join(eol) + eol;
			a.updateFile('a.R', content);
			if(rnd() < 0.6) {
				await a.dataflow();
			}
			const expected = await fresh({ 'a.R': content }, ['a.R']);
			assert.isTrue(await astOf(a) === await astOf(expected), `step ${step}: normalized AST differs for ${JSON.stringify(content)}`);
		}
	});
});

/** one edit at the very start of the file, the analysis before it is the one the edit is computed against */
describe('edit that inserts a line before the analyzed content', () => {
	const cases: readonly [string, string, string][] = [
		['LF with a double bracket that has an apart closing', '\na[[1] ]\ng <- function(p) p + 1\n', 'y <- f(x)\n\na[[1] ]\ng <- function(p) p + 1\n'],
		['CRLF without brackets', '\r\nb\r\ng <- 1\r\n', 'y <- f(x)\r\n\r\nb\r\ng <- 1\r\n'],
		['CRLF with a double bracket that has an apart closing', '\r\na[[1] ]\r\ng <- function(p) p + 1\r\n', 'y <- f(x)\r\n\r\na[[1] ]\r\ng <- function(p) p + 1\r\n'],
		['CRLF with a joined double bracket', '\r\na[[1]]\r\ng <- function(p) p + 1\r\n', 'y <- f(x)\r\n\r\na[[1]]\r\ng <- function(p) p + 1\r\n'],
	];
	test.each(cases)('%s', async(_name, before, after) => {
		const a = await incremental({ 'a.R': before }, ['a.R']);
		await a.dataflow();
		a.updateFile('a.R', after);
		await expectLikeFresh(a, { 'a.R': after }, ['a.R']);
	});
});
