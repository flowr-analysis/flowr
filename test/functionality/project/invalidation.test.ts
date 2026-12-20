import { assert, describe, test } from 'vitest';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { withTreeSitter } from '../_helper/shell';
import { controlledSigDb } from '../_helper/linter';
import { FlowrAnalyzerBuilder } from '../../../src/project/flowr-analyzer-builder';
import { FlowrInlineTextFile } from '../../../src/project/context/flowr-file';
import { ProjectKind } from '../../../src/project/context/project-kind';
import { NoCodeError } from '../../../src/project/no-code-error';
import { Package } from '../../../src/project/plugins/package-version-plugins/package';
import { FlowrAnalyzerPackageVersionsSigDbPlugin, SigDbPluginName } from '../../../src/project/plugins/package-version-plugins/flowr-analyzer-package-versions-sigdb-plugin';
import { RPath } from '../../../src/util/files';
import { FlowrAnalyzerProjectDiscoveryPlugin } from '../../../src/project/plugins/project-discovery/flowr-analyzer-project-discovery-plugin';
import type { RProjectAnalysisRequest } from '../../../src/project/context/flowr-analyzer-files-context';
import { SemVer } from 'semver';
import type { FlowrAnalyzer } from '../../../src/project/flowr-analyzer';

type Files = Readonly<Record<string, string>>;

const request = (content: string) => ({ request: 'file', content } as const);
const description = (name: string, rest = '') => `Package: ${name}\nVersion: 1.0.0\n${rest}`;
const rmd = (code: string, options = '') => `\`\`\`{r${options}}\n${code}\n\`\`\`\n`;
const parent = (child: string) => rmd('', `, child="${child}"`);
const ipynb = (code: string) => JSON.stringify({ nbformat: 4, nbformat_minor: 5, metadata: {}, cells: [{ cell_type: 'code', execution_count: null, metadata: {}, outputs: [], source: [code] }] });
const rnw = (code: string) => `\\begin{document}\n<<>>=\n${code}\n@\n\\end{document}\n`;
const session = (version: string) => `# R version 4.3.1 (2023-06-16)\n# other attached packages:\n# [1] dplyr_${version}\nlibrary(dplyr)`;
const rig = (pkg: string) => `# /// script\n# [dependencies]\n# ${pkg} = "*"\n# ///\nx <- 1`;
const renv = (version: string) => JSON.stringify({ Packages: { jsonlite: { Version: version } } });

/** Everything a change of the project may leave stale. */
async function stateOf(a: FlowrAnalyzer) {
	const { graph } = await a.dataflow();
	const { idMap } = await a.normalize();
	const { deps, files, meta } = a.inspectContext();
	return {
		graph: graph.withoutEnvironments().toJSON(),
		ast:   [...idMap.values()].map(n => [n.type, n.lexeme, n.location]),
		deps:  deps.getDependencies().map(d => [String(d.name), ...d.versionConstraints.map(c => c.raw)]).sort(),
		name:  meta.getProjectName(),
		kind:  files.projectKind(),
		order: files.loadingOrder.getLoadingOrder().map(r => r.content)
	};
}

async function withDir(run: (dir: string) => Promise<void>): Promise<void> {
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'flowr-invalidation-'));
	try {
		await run(RPath.of(dir));
	} finally {
		fs.rmSync(dir, { recursive: true, force: true });
	}
}

describe('Invalidation', withTreeSitter(parser => {
	const builder = (incremental = false) => new FlowrAnalyzerBuilder().setParser(parser)
		.configure('incremental.alwaysIncremental', incremental)
		.configure('incremental.dataflow.activated', incremental)
		.unregisterPlugins(SigDbPluginName)
		.registerPlugins(new FlowrAnalyzerPackageVersionsSigDbPlugin(controlledSigDb({ dplyr: ['filter'], ggplot2: ['ggplot'] })));

	async function analyzerOf(files: Files, requests: readonly string[], from = builder()): Promise<FlowrAnalyzer> {
		const a = await from.build();
		return a.addFile(...Object.entries(files).map(([p, c]) => new FlowrInlineTextFile(p, c))).addRequest(...requests.map(request));
	}

	/** `after` holds the files that change or are new, the first file is requested unless stated otherwise */
	describe.each<[name: string, before: Files, after: Files, requests?: readonly string[]]>([
		['sourced file added', { 'a.R': 'source("b.R")\nprint(x)' }, { 'b.R': 'x <- 1' }],
		['file sourced by a sourced file added', { 'a.R': 'source("b.R")', 'b.R': 'source("c.R")\nz <- x' }, { 'c.R': 'x <- 1' }],
		['sourced file changed', { 'a.R': 'source("b.R")\nprint(x)', 'b.R': 'x <- 1' }, { 'b.R': 'y <- 2' }],
		['line before split brackets', { 'a.R': '\na[[1] ]\ng <- 1\n' }, { 'a.R': 'y <- f(x)\n\na[[1] ]\ng <- 1\n' }],
		['library call removed', { 'a.R': 'library(dplyr)\nfilter(x)' }, { 'a.R': 'filter(x)' }],
		['library call added', { 'a.R': 'filter(x)' }, { 'a.R': 'library(dplyr)\nfilter(x)' }],
		['description added', { 'a.R': 'x <- 1', 'b.R': 'x <- 2' }, { 'DESCRIPTION': description('p', 'Imports: dplyr (>= 1.0.0)\nCollate: b.R a.R\n') }, ['a.R', 'b.R']],
		['description changed', { 'a.R': 'x <- 1', 'b.R': 'x <- 2', 'DESCRIPTION': description('p', 'Imports: dplyr (>= 1.0.0), tidyr\nCollate: b.R a.R\n') }, { 'DESCRIPTION': description('q', 'Imports: dplyr (>= 2.0.0)\nCollate: a.R b.R\n') }, ['a.R', 'b.R']],
		['script turned into an app', { 'p/app.R': 'x <- 1', 'p/ui.R': '' }, { 'p/app.R': 'library(shiny)' }],
		['session info added', { 'a.R': 'library(dplyr)' }, { 'a.R': session('1.2.0') }],
		['session info changed', { 'a.R': session('1.1.2') }, { 'a.R': session('1.2.0') }],
		['session info removed', { 'a.R': session('1.1.2') }, { 'a.R': 'library(dplyr)' }],
		['script metadata changed', { 'a.R': rig('dplyr') }, { 'a.R': rig('jsonlite') }],
		['lockfile changed', { 'a.R': 'x <- 1', 'renv.lock': renv('1.0.0') }, { 'renv.lock': renv('2.0.0') }],
		['manifest changed', { 'a.R': 'x <- 1', 'rproject.toml': '[project]\nname = "p"\n' }, { 'rproject.toml': '[project]\nname = "q"\n' }],
		['R Markdown changed', { 'a.Rmd': rmd('x <- 1') }, { 'a.Rmd': rmd('y <- 2\nz <- y') }],
		['Jupyter notebook changed', { 'a.ipynb': ipynb('x <- 1') }, { 'a.ipynb': ipynb('y <- 2') }],
		['Sweave document changed', { 'a.Rnw': rnw('x <- 1') }, { 'a.Rnw': rnw('y <- 2') }],
		['child document added', { 'a.Rmd': parent('b.Rmd') }, { 'b.Rmd': rmd('x <- 1') }],
		['child document changed', { 'a.Rmd': parent('b.Rmd'), 'b.Rmd': rmd('x <- 1') }, { 'b.Rmd': rmd('y <- 2') }],
		['document gaining a child', { 'a.Rmd': rmd('x <- 1'), 'b.Rmd': rmd('y <- 2') }, { 'a.Rmd': parent('b.Rmd') }, ['a.Rmd', 'b.Rmd']],
		['document losing a child', { 'a.Rmd': parent('b.Rmd'), 'b.Rmd': rmd('y <- 2') }, { 'a.Rmd': rmd('x <- 1') }, ['a.Rmd', 'b.Rmd']]
	])('%s', (_, before, after, requests = Object.keys(before).slice(0, 1)) => {
		test.each([['addFile', false], ['addFile', true], ['updateFile', false], ['updateFile', true]] as const)('by %s (incremental: %s)', async(by, incremental) => {
			const a = await analyzerOf(before, requests, builder(incremental));
			await stateOf(a);
			for(const [p, content] of Object.entries(after)) {
				if(by === 'addFile') {
					a.addFile(new FlowrInlineTextFile(p, content));
				} else {
					a.updateFile(p, content);
				}
			}
			assert.deepStrictEqual(await stateOf(a), await stateOf(await analyzerOf({ ...before, ...after }, requests)));
		});
	});

	test.each<[name: string, before: Files, after: Files]>([
		['document', { 'a.Rmd': rmd('x <- 1') }, { 'a.Rmd': rmd('y <- 2') }],
		['notebook', { 'a.ipynb': ipynb('x <- 1') }, { 'a.ipynb': ipynb('y <- 2') }],
		['child document', { 'a.Rmd': parent('b.Rmd'), 'b.Rmd': rmd('x <- 1') }, { 'b.Rmd': rmd('y <- 2') }],
		['script turned into an app with a global file', { 'app.R': 'x <- 1', 'global.R': 'y <- 2' }, { 'app.R': 'library(shiny)' }],
		['app turned into a script with a global file', { 'app.R': 'library(shiny)', 'global.R': 'y <- 2' }, { 'app.R': 'x <- 1' }],
		['app turned into a script with a global file naming shiny', { 'app.R': 'library(shiny)', 'global.R': 'library(shiny)' }, { 'app.R': 'x <- 1' }],
		['file sourced in another case', { 'a.R': 'source("B.R")\nprint(x)' }, { 'b.R': 'x <- 1', 'a.R': 'source("B.R")\nprint(x + 1)' }]
	])('%s changed on disk', (_, before, after) => withDir(async dir => {
		const write = (files: Files) => Object.entries(files).map(([p, content]) => {
			fs.writeFileSync(path.join(dir, p), content);
			return `${dir}/${p}`;
		});
		const requests = write(before).slice(0, 1);
		const build = async() => (await builder().build()).addFile(...requests).addRequest(...requests.map(request));
		const a = await build();
		await stateOf(a);
		for(const p of write(after)) {
			(a.context().files.getFileByPath(p) ?? a.context().files.getFileByPath(requests[0]))?.invalidate();
		}
		assert.deepStrictEqual(await stateOf(a), await stateOf(await build()));
	}));

	/** Finds the app under the other spelling of its path, as listing a folder on Windows does. */
	class BackslashDiscovery extends FlowrAnalyzerProjectDiscoveryPlugin {
		public readonly name = 'backslash-discovery';
		public readonly description = 'Spells the path of the app with backslashes.';
		public readonly version = new SemVer('0.1.0');
		public process(_ctx: unknown, { content }: RProjectAnalysisRequest) {
			return [request(`${content}/app.R`.replaceAll('/', '\\')), request(`${content}/global.R`)];
		}
	}

	test.each([
		{ by: 'nobody', requested: [], expected: ['app.R'] },
		{ by: 'a request', requested: ['global.R'], expected: ['app.R', 'global.R'] }
	])('a former app keeps the global file added by $by', ({ requested, expected }) => withDir(async dir => {
		const app = `${dir}/app.R`;
		fs.writeFileSync(app, 'library(shiny)');
		fs.writeFileSync(`${dir}/global.R`, 'y <- 2');
		const a = (await builder(true).registerPlugins(new BackslashDiscovery()).build()).addRequest(request(app), ...requested.map(r => request(`${dir}/${r}`)));
		const names = async(of: FlowrAnalyzer) => (await stateOf(of)).order.map(p => path.basename(p)).sort();
		await names(a);
		const fork = await a.fork();
		for(const [code, files] of [['library(shiny)', ['app.R', 'global.R']], ['x <- 1', expected], ['library(shiny)\nx', ['app.R', 'global.R']]] as const) {
			fs.writeFileSync(app, code);
			a.context().files.getFileByPath(app)?.invalidate();
			assert.deepStrictEqual(await names(a), files);
			assert.deepStrictEqual(await names(fork), files, 'in the fork');
		}
	}));

	test.each<[name: string, configure: (b: FlowrAnalyzerBuilder) => FlowrAnalyzerBuilder]>([
		['ignoreSourceCalls', b => b.configure('ignoreSourceCalls', true)],
		['overwriteBuiltIns', b => b.configure('semantics.environment.overwriteBuiltIns', { loadDefaults: false, definitions: [] })],
		['useProjectType', b => b.configure('project.useProjectType', ProjectKind.Package)],
		['resolveUnknownPathsOnDisk', b => b.configure('project.resolveUnknownPathsOnDisk', false)]
	])('changed configuration of %s applies until it is reset', (_, configure) => withDir(async dir => {
		fs.writeFileSync(path.join(dir, 'b.R'), 'x <- 1');
		const [files, requests] = [{ [`${dir}/a.R`]: 'source("b.R")\nprint(x)' }, [`${dir}/a.R`]];
		const a = await analyzerOf(files, requests);
		const initial = await stateOf(a);
		const configured = await analyzerOf(files, requests, configure(builder()));
		a.updateConfig(configured.flowrConfig);
		const changed = await stateOf(a);
		assert.deepStrictEqual(changed, await stateOf(configured));
		assert.notDeepEqual(changed, initial);
		a.resetConfig();
		assert.deepStrictEqual(await stateOf(a), initial);
	}));

	test('resetting the configuration returns to the one the analyzer was built with', async() => {
		const a = await builder().configure('ignoreSourceCalls', true).configure('gas.countedCheckEvery', 7).build();
		a.updateConfig({ ignoreSourceCalls: false, gas: { countedCheckEvery: 8 } });
		for(const of of [await a.fork(), a]) {
			assert.strictEqual(of.inspectContext().gas.checkEvery(), 8);
			of.resetConfig();
			assert.isTrue(of.flowrConfig.ignoreSourceCalls);
			assert.strictEqual(of.inspectContext().gas.checkEvery(), 7);
		}
	});

	test('forced and reconfigured analyses do not reuse freed trees', async() => {
		const a = await analyzerOf({ 'a.R': 'x <- 1' }, ['a.R'], builder(true));
		const initial = await stateOf(a);
		await a.dataflow(true);
		a.updateConfig({ ignoreSourceCalls: true });
		assert.deepStrictEqual(await stateOf(a), initial);
	});

	test('a call graph requested before a reset does not outlive it', async() => {
		for(let steps = 0; steps < 20; steps++) {
			const a = await analyzerOf({ 'a.R': 'f <- function() 1\nf()' }, ['a.R']);
			const pending = a.callGraph().catch(() => undefined);
			for(let i = 0; i < steps; i++) {
				await Promise.resolve();
			}
			a.reset();
			await pending;
			assert.instanceOf(await a.callGraph().catch((e: unknown) => e), NoCodeError, `reset after ${steps} steps`);
		}
	});

	test('what was added by hand drops the results and outlives later changes', async() => {
		const a = await analyzerOf({ 'a.R': 'x <- 1', 'b.R': 'x <- 2' }, ['a.R', 'b.R']);
		await a.dataflow();
		a.context().deps.addDependency(new Package({ name: 'byHand' }));
		assert.isUndefined(a.peekDataflow());
		a.context().files.loadingOrder.addGuess([request('b.R'), request('a.R')], true);
		await a.dataflow();
		a.updateFile('a.R', 'x <- 3').addFile(new FlowrInlineTextFile('c.R', 'x <- 4')).addRequest(request('c.R'));
		const { deps, order } = await stateOf(a);
		assert.deepStrictEqual(deps, [['byHand']]);
		assert.deepStrictEqual(order, ['b.R', 'a.R', 'c.R']);
	});

	test('an edited script keeps the packages that were resolved', async() => {
		const a = await analyzerOf({ 'a.R': 'library(dplyr)' }, ['a.R']);
		await a.dataflow();
		const { deps } = a.inspectContext();
		const [info, changed] = [deps.getDependency('dplyr')?.namespaceInfo, deps.dependenciesChanged];
		assert.isDefined(info);
		a.updateFile('a.R', 'library(dplyr)\nx <- 1');
		await a.dataflow();
		assert.strictEqual(deps.getDependency('dplyr')?.namespaceInfo, info);
		assert.strictEqual(deps.dependenciesChanged, changed);
	});

	test.each([
		{ collate: 'b.R a.R ba.R', requests: ['R/ba.R', '/pkg/R/a.R', 'R/b.R'], expected: ['R/b.R', '/pkg/R/a.R', 'R/ba.R'] },
		{ collate: 'a.R b.R unix/a.R', requests: ['R/unix/a.R', 'R/b.R', 'R/a.R'], expected: ['R/a.R', 'R/b.R', 'R/unix/a.R'] },
		{ collate: 'a.R', requests: ['R/ba.R', 'R/a.R'], expected: ['R/a.R', 'R/ba.R'] }
	])('Collate $collate orders $requests by whole file names', async({ collate, requests, expected }) => {
		const a = await analyzerOf({ 'DESCRIPTION': description('p', `Collate: ${collate}\n`), ...Object.fromEntries(requests.map(r => [r, ''])) }, requests);
		assert.deepStrictEqual(a.inspectContext().files.loadingOrder.getLoadingOrder().map(r => r.content), expected);
	});
}));
