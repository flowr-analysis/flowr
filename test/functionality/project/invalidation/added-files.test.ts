import { assert, describe, test } from 'vitest';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { withTreeSitter } from '../../_helper/shell';
import { FlowrAnalyzerBuilder } from '../../../../src/project/flowr-analyzer-builder';
import { FlowrInlineTextFile } from '../../../../src/project/context/flowr-file';
import { ConfiguredFlowrAnalyzerIncrementalDataflowHeuristicPlugin } from '../../../../src/project/plugins/incremental/incremental-dataflow/flowr-analyzer-incremental-dataflow-heuristic-plugin';
import { Package } from '../../../../src/project/plugins/package-version-plugins/package';
import { RNode } from '../../../../src/r-bridge/lang-4.x/ast/model/model';
import type { FlowrAnalyzer } from '../../../../src/project/flowr-analyzer';

const inline = (path: string, content: string) => new FlowrInlineTextFile(path, content);
const request = (content: string) => ({ request: 'file', content } as const);

async function lexemes(analyzer: FlowrAnalyzer): Promise<string[]> {
	return (await analyzer.normalize()).ast.files.map(f => f.root.children.map(c => RNode.lexeme(c)).join('\n'));
}

describe('Files added after an analysis', withTreeSitter(parser => {
	const build = (alwaysIncremental = false) => new FlowrAnalyzerBuilder().setParser(parser).configure('incremental.alwaysIncremental', alwaysIncremental).build();

	async function analyzed(alwaysIncremental = false): Promise<FlowrAnalyzer> {
		const analyzer = await build(alwaysIncremental);
		analyzer.addFile(inline('a.R', 'source("b.R")\nprint(x)')).addRequest(request('a.R'));
		await analyzer.controlflow();
		await analyzer.callGraph();
		return analyzer;
	}

	async function assertLikeFresh(analyzer: FlowrAnalyzer, files: Record<string, string>, requests: readonly string[]) {
		const fresh = await build();
		fresh.addFile(...Object.entries(files).map(([p, c]) => inline(p, c))).addRequest(...requests.map(request));
		const graphOf = async(a: FlowrAnalyzer) => (await a.dataflow()).graph.withoutEnvironments().toJSON();
		assert.deepStrictEqual(await graphOf(analyzer), await graphOf(fresh));
	}

	test('every result is dropped', async() => {
		const analyzer = await analyzed();
		analyzer.addFile(inline('c.R', 'y <- 1'));
		assert.isUndefined(analyzer.peekParse());
		assert.isUndefined(analyzer.peekNormalize());
		assert.isUndefined(analyzer.peekDataflow());
		assert.isUndefined(analyzer.peekControlflow());
		assert.isUndefined(analyzer.peekCallGraph());
	});

	test('a further request is analyzed', async() => {
		const analyzer = await analyzed();
		analyzer.addRequest('y <- 1');
		assert.deepStrictEqual(await lexemes(analyzer), ['source("b.R")\nprint(x)', 'y <- 1']);
	});

	test.each(['analyzer', 'context'] as const)('a sourced file is found, added by the %s', async(by) => {
		const analyzer = await analyzed();
		(by === 'analyzer' ? analyzer : analyzer.context()).addFile(inline('b.R', 'x <- 2'));
		await assertLikeFresh(analyzer, { 'a.R': 'source("b.R")\nprint(x)', 'b.R': 'x <- 2' }, ['a.R']);
	});

	test('a sourced file is found, added as an update', async() => {
		const analyzer = await analyzed();
		analyzer.updateFile('b.R', 'x <- 2');
		await assertLikeFresh(analyzer, { 'a.R': 'source("b.R")\nprint(x)', 'b.R': 'x <- 2' }, ['a.R']);
	});

	test.each([false, true])('a file replacing the analyzed one counts (incremental parsing: %s)', async(incremental) => {
		const analyzer = await analyzed(incremental);
		analyzer.addFile(inline('a.R', 'z <- 3'));
		assert.deepStrictEqual(await lexemes(analyzer), ['z <- 3']);
		await assertLikeFresh(analyzer, { 'a.R': 'z <- 3' }, ['a.R']);
	});

	test('a requested script an earlier source call missed is found', async() => {
		const analyzer = await new FlowrAnalyzerBuilder().setParser(parser)
			.registerPlugins(new ConfiguredFlowrAnalyzerIncrementalDataflowHeuristicPlugin())
			.configure('incremental.dataflow.activated', true).build();
		const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'flowr-added-files-'));
		try {
			const [a, b, c] = ['a.R', 'b.R', 'c.R'].map(f => path.join(dir, f));
			const contents = { [a]: `source("${c}")\nprint(x)`, [b]: 'y <- 1', [c]: 'x <- 2' };
			fs.writeFileSync(a, contents[a]);
			fs.writeFileSync(b, contents[b]);
			analyzer.addRequest(request(a), request(b));
			await analyzer.dataflow();
			fs.writeFileSync(c, contents[c]);
			analyzer.addRequest(request(c));
			await assertLikeFresh(analyzer, contents, [a, b, c]);
		} finally {
			fs.rmSync(dir, { recursive: true, force: true });
		}
	});

	test('a file written to disk later is found ignoring its case', async() => {
		const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'flowr-added-files-'));
		try {
			const [a, b, other] = ['a.R', 'b.R', 'other.R'].map(f => path.join(dir, f));
			fs.writeFileSync(a, `source("${path.join(dir, 'B.R')}")\nprint(x)`);
			const analyzer = await build();
			analyzer.addRequest(request(a));
			await analyzer.dataflow();
			fs.writeFileSync(b, 'x <- 2');
			analyzer.addFile(inline(other, 'y <- 1'));
			await analyzer.dataflow();
			assert.include(analyzer.inspectContext().files.consideredFilesList(), b);
		} finally {
			fs.rmSync(dir, { recursive: true, force: true });
		}
	});

	test('incremental parsing does not reuse a tree that was freed', async() => {
		const analyzer = await analyzed(true);
		await analyzer.dataflow(true);
		analyzer.updateConfig({ incremental: { alwaysIncremental: true } });
		assert.deepStrictEqual(await lexemes(analyzer), ['source("b.R")\nprint(x)']);
	});

	test('a file added while the analysis runs is part of it', async() => {
		const analyzer = await build();
		analyzer.addRequest('x <- 1');
		const running = analyzer.normalize();
		analyzer.addRequest('y <- 2');
		assert.lengthOf((await running).ast.files, 2);
	});

	test('the project description is read again', async() => {
		const analyzer = await build();
		analyzer.addFile(inline('a.R', 'x <- 1'), inline('b.R', 'x <- 2')).addRequest(request('a.R'), request('b.R'));
		await analyzer.dataflow();
		const { meta, deps } = analyzer.inspectContext();
		assert.isUndefined(meta.getProjectName());

		analyzer.addFile(inline('DESCRIPTION', 'Package: first\nVersion: 1.0.0\nImports: dplyr (>= 1.0.0)\nCollate: b.R a.R\n'));
		assert.strictEqual(meta.getProjectName(), 'first');
		assert.lengthOf(deps.getDependency('dplyr')?.versionConstraints ?? [], 1);
		assert.deepStrictEqual(await lexemes(analyzer), ['x <- 2', 'x <- 1']);

		analyzer.addFile(inline('c.R', 'x <- 3'), inline('DESCRIPTION', 'Package: second\nVersion: 1.0.0\nImports: dplyr (>= 1.0.0)\nCollate: c.R b.R a.R\n'));
		analyzer.addRequest(request('c.R'));
		assert.strictEqual(meta.getProjectName(), 'second');
		assert.lengthOf(deps.getDependency('dplyr')?.versionConstraints ?? [], 1);
		assert.deepStrictEqual(await lexemes(analyzer), ['x <- 3', 'x <- 2', 'x <- 1']);
	});

	test.each(['addFile', 'updateFile'] as const)('a changed project description replaces the one before (%s)', async(by) => {
		const description = (name: string, imports: string, collate: string) => `Package: ${name}\nVersion: 1.0.0\nImports: ${imports}\nCollate: ${collate}\n`;
		const analyzer = await build();
		analyzer.addFile(inline('a.R', 'x <- 1'), inline('b.R', 'x <- 2'), inline('DESCRIPTION', description('first', 'dplyr (>= 1.0.0), tidyr', 'a.R b.R')));
		analyzer.addRequest(request('a.R'), request('b.R'));
		const { meta, deps } = analyzer.inspectContext();
		analyzer.context().deps.addDependency(new Package({ name: 'byHand' }));
		await analyzer.dataflow();
		const constraints = () => deps.getDependency('dplyr')?.versionConstraints.map(c => c.raw);
		const names = () => deps.getDependencies().map(d => d.name);
		assert.deepStrictEqual(constraints(), ['>=1.0.0']);
		assert.includeMembers(names(), ['tidyr', 'byHand']);

		const changed = description('second', 'dplyr (>= 2.0.0)', 'b.R a.R');
		if(by === 'addFile') {
			analyzer.addFile(inline('DESCRIPTION', changed));
		} else {
			analyzer.updateFile('DESCRIPTION', changed);
		}
		assert.strictEqual(meta.getProjectName(), 'second');
		assert.deepStrictEqual(constraints(), ['>=2.0.0']);
		assert.include(names(), 'byHand');
		assert.notInclude(names(), 'tidyr');
		assert.deepStrictEqual(await lexemes(analyzer), ['x <- 2', 'x <- 1']);
	});
}));
