import { mkdtempSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { assert, test } from 'vitest';
import { FlowrAnalyzerBuilder } from '../../../../src/project/flowr-analyzer-builder';
import { TreeSitterExecutor } from '../../../../src/r-bridge/lang-4.x/tree-sitter/tree-sitter-executor';
import { ProjectKind } from '../../../../src/project/context/project-kind';
import type { FlowrAnalyzer } from '../../../../src/project/flowr-analyzer';
import { graphOf, inline, request } from './util';

type Setup = (b: FlowrAnalyzerBuilder) => FlowrAnalyzerBuilder;
const noSetup: Setup = b => b;

/** whether two analyzers answer with the same dataflow graph */
async function sameGraph(a: Promise<FlowrAnalyzer> | FlowrAnalyzer, b: Promise<FlowrAnalyzer> | FlowrAnalyzer): Promise<boolean> {
	return JSON.stringify(await graphOf(await a)) === JSON.stringify(await graphOf(await b));
}

/** a fresh analyzer built with the given configuration from the start, files added in the given order */
async function freshWith(files: readonly [string, string][], requests: readonly string[], setup: Setup = noSetup): Promise<FlowrAnalyzer> {
	const a = await setup(new FlowrAnalyzerBuilder().setParser(new TreeSitterExecutor())).build();
	a.addFile(...files.map(([p, c]) => inline(p, c)));
	a.addRequest(...requests.map(request));
	return a;
}

const sourcing: readonly [string, string][] = [
	['a.R', "source('b.R')\nx <- y\n"],
	['b.R', 'y <- 1\n']
];

test('updateConfig ignoreSourceCalls takes effect after an analysis', async() => {
	const setup: Setup = b => b.configure('ignoreSourceCalls', true);
	const expected = await freshWith(sourcing, ['a.R'], setup);
	assert.isFalse(await sameGraph(await freshWith(sourcing, ['a.R']), expected), 'precondition: ignoreSourceCalls changes the graph');
	const a = await freshWith(sourcing, ['a.R']);
	await a.dataflow();
	a.updateConfig({ ignoreSourceCalls: true });
	assert.isTrue(await sameGraph(a, expected));
});

test('resetConfig after updateConfig ignoreSourceCalls restores the default', async() => {
	const a = await freshWith(sourcing, ['a.R']);
	a.updateConfig({ ignoreSourceCalls: true });
	await a.dataflow();
	a.resetConfig();
	assert.isTrue(await sameGraph(a, await freshWith(sourcing, ['a.R'])));
});

test('updateConfig semantics.environment.overwriteBuiltIns takes effect after an analysis', async() => {
	const code: readonly [string, string][] = [['a.R', 'y <- 1 + 2\n']];
	const setup: Setup = b => b.configure('semantics.environment.overwriteBuiltIns', { loadDefaults: false, definitions: [] });
	const expected = await freshWith(code, ['a.R'], setup);
	assert.isFalse(await sameGraph(await freshWith(code, ['a.R']), expected), 'precondition: overwriteBuiltIns changes the graph');
	const a = await freshWith(code, ['a.R']);
	await a.dataflow();
	a.updateConfig({ semantics: { environment: { overwriteBuiltIns: { loadDefaults: false, definitions: [] } } } });
	assert.isTrue(await sameGraph(a, expected));
});

test('updateConfig project.useProjectType reaches an already cached project kind', async() => {
	const a = await freshWith([['a.R', 'x <- 1\n']], ['a.R']);
	assert.strictEqual(a.inspectContext().files.projectKind(), ProjectKind.Script);
	a.updateConfig({ project: { useProjectType: ProjectKind.Package } });
	assert.strictEqual(a.inspectContext().files.projectKind(), ProjectKind.Package);
});

test('updateConfig project.resolveUnknownPathsOnDisk false drops a file only read from disk', async() => {
	const dir = mkdtempSync(join(tmpdir(), 'hunt-config-'));
	try {
		const req = join(dir, 'a.R');
		const code = "source('b.R')\nx <- y\n";
		writeFileSync(req, code);
		writeFileSync(join(dir, 'b.R'), 'y <- 1\n');
		const off = (b: FlowrAnalyzerBuilder) => b.configure('project.resolveUnknownPathsOnDisk', false);
		const expected = await freshWith([[req, code]], [req], off);
		assert.isFalse(await sameGraph(await freshWith([[req, code]], [req]), expected), 'precondition: the disk lookup changes the graph');
		const a = await freshWith([[req, code]], [req]);
		await a.dataflow();
		a.updateConfig({ project: { resolveUnknownPathsOnDisk: false } });
		assert.isTrue(await sameGraph(a, expected));
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
});

test('solver.assumeAttachedPackages updated after an analysis matches a fresh analyzer', async() => {
	const code: readonly [string, string][] = [['a.R', 'x <- filter(df, a)\n']];
	const setup: Setup = b => b.configure('solver.assumeAttachedPackages', ['dplyr']);
	const expected = await freshWith(code, ['a.R'], setup);
	const a = await freshWith(code, ['a.R']);
	await a.dataflow();
	a.updateConfig({ solver: { assumeAttachedPackages: ['dplyr'] } });
	assert.isTrue(await sameGraph(a, expected));
});

test('solver.evalStrings updated after an analysis matches a fresh analyzer', async() => {
	const code: readonly [string, string][] = [['a.R', "x <- 'y'\nassign(x, 1)\nz <- get(x)\n"]];
	const setup: Setup = b => b.configure('solver.evalStrings', true);
	const expected = await freshWith(code, ['a.R'], setup);
	const a = await freshWith(code, ['a.R']);
	await a.dataflow();
	a.updateConfig({ solver: { evalStrings: true } });
	assert.isTrue(await sameGraph(a, expected));
});

test('a specializeConfig entry applies once added files change the project kind', async() => {
	const files: readonly [string, string][] = [['global.R', 'g <- 1\n'], ['app.R', 'library(shiny)\nx <- g\n']];
	const setup: Setup = b => b.configure('specializeConfig', { 'shiny-app': { project: { implicitSources: ['global.R'] } } });
	/* same order as the modified analyzer: app.R first, global.R added once the analysis ran */
	const expected = await freshWith([files[1], files[0]], ['app.R'], setup);
	assert.strictEqual(expected.inspectContext().files.projectKind(), ProjectKind.ShinyApp);
	const a = await setup(new FlowrAnalyzerBuilder().setParser(new TreeSitterExecutor())).build();
	a.addFile(inline('app.R', files[1][1]));
	a.addRequest(request('app.R'));
	await a.dataflow();
	a.addFile(inline('global.R', files[0][1]));
	assert.isTrue(await sameGraph(a, expected));
});
