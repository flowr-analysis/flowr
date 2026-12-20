import { describe, test } from 'vitest';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { build, inline, request } from './util';
import type { FlowrAnalyzer } from '../../../../src/project/flowr-analyzer';

/** compact failure message, the full state diff is too long for the run output */
function same(actual: unknown, expected: unknown): void {
	const a = JSON.stringify(actual), e = JSON.stringify(expected);
	if(a !== e) {
		let i = 0;
		while(i < a.length && a[i] === e[i]) {
			i++;
		}
		throw new Error(`stale at ${i}: actual ...${a.slice(Math.max(0, i - 60), i + 80)} | expected ...${e.slice(Math.max(0, i - 60), i + 80)}`);
	}
}

/** the observable state of an analysis: graph, normalized AST, and package dependencies */
async function stateOf(a: FlowrAnalyzer): Promise<unknown> {
	const df = await a.dataflow();
	const ast = await a.normalize();
	const astInfo = [...ast.idMap.values()].map(n => [n.type, n.lexeme, n.location]);
	await a.dataflow();
	const deps = a.context().deps.getDependencies().map(p => `${p.name}:${JSON.stringify(p.versionConstraints?.map(String))}`).sort();
	return { graph: df.graph.withoutEnvironments().toJSON(), ast: astInfo, deps };
}

/** a fresh analyzer on the same paths/inline files, requests in the same order */
async function freshState(files: Record<string, string>, requests: readonly string[], incremental = false): Promise<unknown> {
	const a = await build(incremental);
	for(const [p, c] of Object.entries(files)) {
		a.addFile(p.startsWith('/') ? p : inline(p, c));
	}
	a.addRequest(...requests.map(r => request(r)));
	return stateOf(a);
}

const rmd = (code: string) => '```{r}\n' + code + '\n```\n';
const notebook = (code: string) => JSON.stringify({ nbformat: 4, nbformat_minor: 5, metadata: {}, cells: [{ cell_type: 'code', execution_count: null, metadata: {}, outputs: [], source: [code] }] });

describe('notebooks: inline updates', () => {
	for(const incremental of [false, true]) {
		const tag = incremental ? 'incremental' : 'non-incremental';
		test(`[${tag}] updateFile of an Rmd after analysis`, async() => {
			const a = await build(incremental);
			a.addFile(inline('a.Rmd', rmd('x <- 1')));
			a.addRequest(request('a.Rmd'));
			await a.dataflow();
			a.updateFile('a.Rmd', rmd('y <- 2\nz <- y'));
			same(await stateOf(a), await freshState({ 'a.Rmd': rmd('y <- 2\nz <- y') }, ['a.Rmd']));
		});
		test(`[${tag}] two Rmd updates after analysis`, async() => {
			const a = await build(incremental);
			a.addFile(inline('a.Rmd', rmd('x <- 1')));
			a.addRequest(request('a.Rmd'));
			await a.dataflow();
			a.updateFile('a.Rmd', rmd('y <- 2'));
			await a.dataflow();
			a.updateFile('a.Rmd', rmd('w <- 3'));
			same(await stateOf(a), await freshState({ 'a.Rmd': rmd('w <- 3') }, ['a.Rmd']));
		});
		test(`[${tag}] updateFile of a Quarto document after analysis`, async() => {
			const a = await build(incremental);
			a.addFile(inline('a.qmd', rmd('x <- 1')));
			a.addRequest(request('a.qmd'));
			await a.dataflow();
			a.updateFile('a.qmd', rmd('q <- 9'));
			same(await stateOf(a), await freshState({ 'a.qmd': rmd('q <- 9') }, ['a.qmd']));
		});
		test(`[${tag}] updateFile of a Jupyter notebook after analysis`, async() => {
			const a = await build(incremental);
			a.addFile(inline('n.ipynb', notebook('x <- 1')));
			a.addRequest(request('n.ipynb'));
			await a.dataflow();
			a.updateFile('n.ipynb', notebook('k <- 5'));
			same(await stateOf(a), await freshState({ 'n.ipynb': notebook('k <- 5') }, ['n.ipynb']));
		});
		test(`[${tag}] updateFile of an Rnw document after analysis`, async() => {
			const a = await build(incremental);
			const doc = (c: string) => `\\documentclass{article}\n\\begin{document}\n<<>>=\n${c}\n@\n\\end{document}\n`;
			a.addFile(inline('s.Rnw', doc('x <- 1')));
			a.addRequest(request('s.Rnw'));
			await a.dataflow();
			a.updateFile('s.Rnw', doc('m <- 2'));
			same(await stateOf(a), await freshState({ 's.Rnw': doc('m <- 2') }, ['s.Rnw']));
		});
	}
});

describe('notebooks: on disk', () => {
	const withDir = async(fn: (dir: string) => Promise<void>) => {
		const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hunt-nb-'));
		try {
			await fn(dir);
		} finally {
			fs.rmSync(dir, { recursive: true, force: true });
		}
	};
	const diskFresh = async(paths: readonly string[], incremental = false): Promise<unknown> => {
		const a = await build(incremental);
		a.addFile(...paths);
		a.addRequest(...paths.map(p => request(p)));
		return stateOf(a);
	};

	for(const incremental of [false, true]) {
		const tag = incremental ? 'incremental' : 'non-incremental';
		test(`[${tag}] on-disk Rmd edited, invalidate() after analysis`, async() => {
			await withDir(async dir => {
				const p = path.join(dir, 'a.Rmd');
				fs.writeFileSync(p, rmd('x <- 1'));
				const a = await build(incremental);
				a.addFile(p);
				a.addRequest(request(p));
				await a.dataflow();
				fs.writeFileSync(p, rmd('y <- 2'));
				a.context().files.getFileByPath(p)?.invalidate();
				same(await stateOf(a), await diskFresh([p]));
			});
		});
		test(`[${tag}] Rmd child edited on disk, invalidate() of the child after analysis`, async() => {
			await withDir(async dir => {
				const parent = path.join(dir, 'parent.Rmd');
				const child = path.join(dir, 'child.Rmd');
				fs.writeFileSync(parent, '```{r, child="child.Rmd"}\n```\n');
				fs.writeFileSync(child, rmd('x <- 1'));
				const a = await build(incremental);
				a.addFile(parent);
				a.addRequest(request(parent));
				await a.dataflow();
				fs.writeFileSync(child, rmd('y <- 2'));
				a.context().files.getFileByPath(child)?.invalidate();
				same(await stateOf(a), await diskFresh([parent]));
			});
		});
		test(`[${tag}] Rmd child changed via updateFile after analysis`, async() => {
			await withDir(async dir => {
				const parent = path.join(dir, 'parent.Rmd');
				const child = path.join(dir, 'child.Rmd');
				fs.writeFileSync(parent, '```{r, child="child.Rmd"}\n```\n');
				fs.writeFileSync(child, rmd('x <- 1'));
				const a = await build(incremental);
				a.addFile(parent);
				a.addRequest(request(parent));
				await a.dataflow();
				a.updateFile(child, rmd('y <- 2'));
				const b = await build(incremental);
				b.addFile(parent, inline(child, rmd('y <- 2')));
				b.addRequest(request(parent));
				same(await stateOf(a), await stateOf(b));
			});
		});
		test(`[${tag}] Rmd child added after the parent was analyzed`, async() => {
			await withDir(async dir => {
				const parent = path.join(dir, 'parent.Rmd');
				const child = path.join(dir, 'child.Rmd');
				fs.writeFileSync(parent, '```{r, child="child.Rmd"}\n```\n');
				const a = await build(incremental);
				a.addFile(parent);
				a.addRequest(request(parent));
				await a.dataflow();
				fs.writeFileSync(child, rmd('y <- 2'));
				a.addFile(child);
				same(await stateOf(a), await diskFresh([parent]));
			});
		});
		test(`[${tag}] Rmd child added via updateFile after the parent was analyzed`, async() => {
			await withDir(async dir => {
				const parent = path.join(dir, 'parent.Rmd');
				const child = path.join(dir, 'child.Rmd');
				fs.writeFileSync(parent, '```{r, child="child.Rmd"}\n```\n');
				const a = await build(incremental);
				a.addFile(parent);
				a.addRequest(request(parent));
				await a.dataflow();
				a.updateFile(child, rmd('y <- 2'));
				const b = await build(incremental);
				b.addFile(parent, inline(child, rmd('y <- 2')));
				b.addRequest(request(parent));
				same(await stateOf(a), await stateOf(b));
			});
		});
		test(`[${tag}] on-disk ipynb edited, invalidate() after analysis`, async() => {
			await withDir(async dir => {
				const p = path.join(dir, 'n.ipynb');
				fs.writeFileSync(p, notebook('x <- 1'));
				const a = await build(incremental);
				a.addFile(p);
				a.addRequest(request(p));
				await a.dataflow();
				fs.writeFileSync(p, notebook('y <- 2'));
				a.context().files.getFileByPath(p)?.invalidate();
				same(await stateOf(a), await diskFresh([p]));
			});
		});
	}
});

describe('comments that state facts', () => {
	const rig = (dep: string) => `# /// script\n# dependencies = [\n#   "${dep}",\n# ]\n# ///\nlibrary(${dep.replace(/\W.*/, '')})\nx <- 1\n`;
	const session = (ver: string) => `# R version 4.3.1 (2023-06-16)\n# other attached packages:\n# [1] dplyr_${ver}\nlibrary(dplyr)\nx <- 1\n`;
	test('[non-incremental] rig script block edited after analysis updates the declared packages', async() => {
		const a = await build();
		a.addFile(inline('s.R', rig('dplyr')));
		a.addRequest(request('s.R'));
		await a.dataflow();
		a.updateFile('s.R', rig('ggplot2'));
		same(await stateOf(a), await freshState({ 's.R': rig('ggplot2') }, ['s.R']));
	});
	test('[non-incremental] sessionInfo block version edited after analysis updates the pinned version', async() => {
		const a = await build();
		a.addFile(inline('s.R', session('1.1.2')));
		a.addRequest(request('s.R'));
		await a.dataflow();
		a.updateFile('s.R', session('1.2.0'));
		same(await stateOf(a), await freshState({ 's.R': session('1.2.0') }, ['s.R']));
	});
	test('[non-incremental] sessionInfo block added to an R script after analysis pins the version', async() => {
		const a = await build();
		a.addFile(inline('s.R', 'library(dplyr)\nx <- 1\n'));
		a.addRequest(request('s.R'));
		await a.dataflow();
		a.updateFile('s.R', session('1.2.0'));
		same(await stateOf(a), await freshState({ 's.R': session('1.2.0') }, ['s.R']));
	});
	test('[non-incremental] sessionInfo block removed from an R script after analysis drops the pin', async() => {
		const a = await build();
		a.addFile(inline('s.R', session('1.1.2')));
		a.addRequest(request('s.R'));
		await a.dataflow();
		a.updateFile('s.R', 'library(dplyr)\nx <- 1\n');
		same(await stateOf(a), await freshState({ 's.R': 'library(dplyr)\nx <- 1\n' }, ['s.R']));
	});
});
