import { describe, test, assert } from 'vitest';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { build, fresh, inline, request, assertLikeFresh, graphOf } from './util';
import { FlowrAnalyzerBuilder } from '../../../../src/project/flowr-analyzer-builder';
import { FlowrAnalyzerPackageVersionsLibraryPlugin } from '../../../../src/project/plugins/package-version-plugins/flowr-analyzer-package-versions-library-plugin';
import { TreeSitterExecutor } from '../../../../src/r-bridge/lang-4.x/tree-sitter/tree-sitter-executor';
import type { FlowrAnalyzer } from '../../../../src/project/flowr-analyzer';
import type { ControlFlowInformation } from '../../../../src/control-flow/control-flow-graph';
import type { CfgSimplificationPassName } from '../../../../src/control-flow/cfg-simplification';

type Passes = readonly CfgSimplificationPassName[];

function cfgSnap(cfg: ControlFlowInformation): unknown {
	return { graph: cfg.graph.toJSON(), entry: cfg.entryPoints, exit: cfg.exitPoints, returns: cfg.returns, breaks: cfg.breaks, nexts: cfg.nexts };
}

async function cfgOf(a: FlowrAnalyzer, passes: Passes): Promise<unknown> {
	return cfgSnap(await a.controlflow(passes));
}

async function callGraphOf(a: FlowrAnalyzer): Promise<unknown> {
	return (await a.callGraph()).withoutEnvironments().toJSON();
}

/** the installed copy of a package no database knows, so `library()` of it is a dependency the analysis finds */
const libDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hunt-lib-'));
fs.mkdirSync(path.join(libDir, 'maptools'), { recursive: true });
fs.writeFileSync(path.join(libDir, 'maptools', 'DESCRIPTION'), 'Package: maptools\nVersion: 1.1-8\n');
fs.writeFileSync(path.join(libDir, 'maptools', 'NAMESPACE'), 'export(readShapePoly)\n');

async function libAnalyzer(files: Record<string, string>, requests: readonly string[]): Promise<FlowrAnalyzer> {
	const a = await new FlowrAnalyzerBuilder().setParser(new TreeSitterExecutor())
		.registerPlugins(new FlowrAnalyzerPackageVersionsLibraryPlugin({ enabled: true, paths: [libDir] })).build();
	a.addFile(...Object.entries(files).map(([p, c]) => inline(p, c)));
	a.addRequest(...requests.map(request));
	return a;
}

async function depNames(a: FlowrAnalyzer): Promise<string[]> {
	await a.dataflow();
	return a.inspectContext().deps.getDependencies().map(d => String(d.name)).sort();
}

const ifProgram = 'if(TRUE) { x <- 1 } else { x <- 2 }\nx';
const ifProgramFalse = 'if(FALSE) { x <- 1 } else { x <- 2 }\nx';

describe('derived state after changes', () => {
	test('controlflow with analyze-dead-code follows an updated file', async() => {
		const a = await fresh({ 'a.R': ifProgram }, ['a.R']);
		await cfgOf(a, ['analyze-dead-code']);
		a.updateFile('a.R', ifProgramFalse);
		assert.deepStrictEqual(await cfgOf(a, ['analyze-dead-code']), await cfgOf(await fresh({ 'a.R': ifProgramFalse }, ['a.R']), ['analyze-dead-code']));
	});

	test('controlflow without passes follows an updated file', async() => {
		const a = await fresh({ 'a.R': ifProgram }, ['a.R']);
		await cfgOf(a, []);
		a.updateFile('a.R', ifProgramFalse);
		assert.deepStrictEqual(await cfgOf(a, []), await cfgOf(await fresh({ 'a.R': ifProgramFalse }, ['a.R']), []));
	});

	test('controlflow peek of every pass set is empty after an update', async() => {
		const a = await fresh({ 'a.R': ifProgram }, ['a.R']);
		await cfgOf(a, []);
		await cfgOf(a, ['analyze-dead-code']);
		a.updateFile('a.R', ifProgramFalse);
		assert.isUndefined(a.peekControlflow([]));
		assert.isUndefined(a.peekControlflow(['analyze-dead-code']));
	});

	test('controlflow after a dead-code pass does not leak into the plain cfg', async() => {
		const a = await fresh({ 'a.R': ifProgram }, ['a.R']);
		const plain = await cfgOf(a, []);
		await cfgOf(a, ['analyze-dead-code', 'remove-dead-code']);
		assert.deepStrictEqual(await cfgOf(a, []), plain);
	});

	test('controlflow with force follows an updated file', async() => {
		const a = await fresh({ 'a.R': ifProgram }, ['a.R']);
		await cfgOf(a, ['analyze-dead-code']);
		a.updateFile('a.R', ifProgramFalse);
		assert.deepStrictEqual(
			cfgSnap(await a.controlflow(['analyze-dead-code'], true)),
			await cfgOf(await fresh({ 'a.R': ifProgramFalse }, ['a.R']), ['analyze-dead-code'])
		);
	});

	test('callGraph follows an updated file', async() => {
		const a = await fresh({ 'a.R': 'f <- function() 1\nf()' }, ['a.R']);
		await callGraphOf(a);
		a.updateFile('a.R', 'g <- function() 2\ng()');
		await assertLikeFresh(a, { 'a.R': 'g <- function() 2\ng()' }, ['a.R']);
		assert.deepStrictEqual(await callGraphOf(a), await callGraphOf(await fresh({ 'a.R': 'g <- function() 2\ng()' }, ['a.R'])));
	});

	test('peekCallGraph is empty after an update', async() => {
		const a = await fresh({ 'a.R': 'f <- function() 1\nf()' }, ['a.R']);
		await callGraphOf(a);
		a.updateFile('a.R', 'f <- function() 1\nf()\nf()');
		assert.isUndefined(a.peekCallGraph());
	});

	test('callGraph follows a file added later that defines the call target', async() => {
		const a = await build();
		a.addFile(inline('a.R', 'f()'));
		a.addRequest(request('a.R'));
		await a.dataflow();
		a.addFile(inline('b.R', 'f <- function() 1'));
		a.addRequest(request('b.R'));
		const expected = await fresh({ 'a.R': 'f()', 'b.R': 'f <- function() 1' }, ['a.R', 'b.R']);
		assert.deepStrictEqual(await callGraphOf(a), await callGraphOf(expected));
	});

	test('derive recomputes for an updated file with the same key', async() => {
		const a = await fresh({ 'a.R': 'x <- 1' }, ['a.R']);
		const key = {};
		const compute = async() => [...(await a.dataflow()).graph.vertices(true)].map(([id]) => String(id)).sort();
		await a.derive(key, compute);
		a.updateFile('a.R', 'x <- 1\ny <- 2');
		const after = await a.derive(key, compute);
		const expected = [...(await (await fresh({ 'a.R': 'x <- 1\ny <- 2' }, ['a.R'])).dataflow()).graph.vertices(true)].map(([id]) => String(id)).sort();
		assert.deepStrictEqual(after, expected);
	});

	test('deps: a library() call removed from the code is no dependency anymore', async() => {
		const a = await libAnalyzer({ 'a.R': 'library(maptools)\nx <- 1' }, ['a.R']);
		assert.deepStrictEqual(await depNames(a), ['maptools']);
		a.updateFile('a.R', 'x <- 1');
		assert.deepStrictEqual(await depNames(a), await depNames(await libAnalyzer({ 'a.R': 'x <- 1' }, ['a.R'])));
	});

	test('deps: a library() call added later becomes a dependency', async() => {
		const a = await libAnalyzer({ 'a.R': 'x <- 1' }, ['a.R']);
		await depNames(a);
		a.updateFile('a.R', 'library(maptools)\nx <- 1');
		assert.deepStrictEqual(await depNames(a), await depNames(await libAnalyzer({ 'a.R': 'library(maptools)\nx <- 1' }, ['a.R'])));
	});

	test('deps: a removed library() does not come back when another file is added', async() => {
		const a = await libAnalyzer({ 'a.R': 'library(maptools)\nx <- 1' }, ['a.R']);
		await depNames(a);
		a.updateFile('a.R', 'x <- 1');
		a.addFile(inline('b.R', 'y <- 2'));
		a.addRequest(request('b.R'));
		assert.deepStrictEqual(await depNames(a), await depNames(await libAnalyzer({ 'a.R': 'x <- 1', 'b.R': 'y <- 2' }, ['a.R', 'b.R'])));
	});

	test('fork with decoupled files does not see the parent update', async() => {
		const a = await fresh({ 'a.R': 'x <- 1' }, ['a.R']);
		await a.dataflow();
		const child = await a.fork({ decoupleFiles: true });
		a.updateFile('a.R', 'y <- 2');
		await assertLikeFresh(child, { 'a.R': 'x <- 1' }, ['a.R']);
	});

	test('fork with shared files answers like the content it holds', async() => {
		const a = await fresh({ 'a.R': 'x <- 1' }, ['a.R']);
		await a.dataflow();
		const child = await a.fork();
		a.updateFile('a.R', 'y <- 2');
		await assertLikeFresh(child, { 'a.R': 'y <- 2' }, ['a.R']);
	});

	test('peekDataflow is empty after an update', async() => {
		const a = await fresh({ 'a.R': 'x <- 1' }, ['a.R']);
		await a.dataflow();
		a.updateFile('a.R', 'y <- 2');
		assert.isUndefined(a.peekDataflow());
	});

	test('graphOf of two analyzers over the same program agree after reset of one', async() => {
		const a = await fresh({ 'a.R': 'library(dplyr)\nx <- 1' }, ['a.R']);
		const b = await fresh({ 'a.R': 'x <- 1' }, ['a.R']);
		const before = await graphOf(b);
		await a.dataflow();
		a.reset();
		assert.deepStrictEqual(await graphOf(b), before);
	});
	test('peekDataflow is empty after a file is added', async() => {
		const a = await fresh({ 'a.R': 'x <- 1' }, ['a.R']);
		await a.dataflow();
		a.addFile(inline('b.R', 'y <- 2'));
		assert.isUndefined(a.peekDataflow());
	});
});
