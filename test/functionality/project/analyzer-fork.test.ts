import { assert, describe, test } from 'vitest';
import { withTreeSitter } from '../_helper/shell';
import { FlowrAnalyzerBuilder } from '../../../src/project/flowr-analyzer-builder';
import { FlowrInlineTextFile } from '../../../src/project/context/flowr-file';
import type { Tree } from 'web-tree-sitter';
import type { ParseStepOutput } from '../../../src/r-bridge/parser';
import type { FlowrAnalyzer } from '../../../src/project/flowr-analyzer';

async function graph(analyzer: FlowrAnalyzer, force = true) {
	return (await analyzer.dataflow(force)).graph.withoutEnvironments().toJSON();
}

async function analyze(...requests: string[]) {
	const analyzer = await new FlowrAnalyzerBuilder()
		.setEngine('tree-sitter')
		.build();
	analyzer.addRequest(...requests);
	return graph(analyzer);
}

describe('Analyzer', withTreeSitter(parser => {
	test('forked analyzers produce independent results as files and config change', async() => {
		const a = await new FlowrAnalyzerBuilder()
			.setParser(parser)
			.configure('project.implicitSources', ['setup.R', 'main.R'])
			.build();

		a.addFile(
			new FlowrInlineTextFile('virtual-analyzer-fork/a.R', 'x <- 40'),
			new FlowrInlineTextFile('virtual-analyzer-fork/b.R', 'y <- x + 2')
		);
		a.addRequest(
			{ request: 'file', content: 'virtual-analyzer-fork/a.R' },
			{ request: 'file', content: 'virtual-analyzer-fork/b.R' }
		);
		const resultA = await graph(a);
		const b = await a.fork();
		assert.deepStrictEqual(resultA, await graph(b));

		b.updateConfig({ project: { implicitSources: ['setup.R', 'branch.R', 'main.R'] } });
		b.addFile(new FlowrInlineTextFile('virtual-analyzer-fork/branch.R', 'branch <- answer + 5'));
		b.addRequest({ request: 'file', content: 'virtual-analyzer-fork/branch.R' });
		const resultB = await graph(b);
		assert.notDeepEqual(resultA, resultB);
		assert.deepStrictEqual(resultA, await graph(a));

		a.updateConfig({ project: { implicitSources: ['setup.R', 'branch.R', 'main.R'] } });
		a.addFile(new FlowrInlineTextFile('virtual-analyzer-fork/branch.R', 'branch <- answer + 5'));
		a.addRequest({ request: 'file', content: 'virtual-analyzer-fork/branch.R' });
		const c = await a.fork();
		assert.deepStrictEqual(await graph(c), resultB);
	});

	test('forked analyzers can run in parallel without interfering with each other', async() => {
		const a = await new FlowrAnalyzerBuilder()
			.setParser(parser)
			.build();

		const initial = 'x <- 1';
		a.addRequest(initial);
		const b = await a.fork();
		assert.deepStrictEqual(await graph(a), await graph(b));

		const requestA = 'y <- x + 2';
		const requestB = 'y <- x + 3';

		a.addRequest(requestA);
		b.addRequest(requestB);

		assert.deepStrictEqual(await (graph(a)), await analyze(initial, requestA));
		assert.deepStrictEqual(await (graph(b)), await analyze(initial, requestB));
	});

	test('resetting and closing an analyzer does not interfere with its forks', async() => {
		const a = await new FlowrAnalyzerBuilder()
			.setParser(parser)
			.setEngine('tree-sitter')
			.build();

		const aFile = 'x <- 1';
		a.addRequest(aFile);

		const a2 = await a.fork();
		const b = await a2.fork();
		const bFile = 'y <- x + 2';
		b.addRequest(bFile);
		const graphB = await graph(b);

		a2.reset();
		assert.deepStrictEqual(await graph(b), graphB);

		a2.close();
		assert.deepStrictEqual(await graph(b), graphB);

		b.addRequest('y <- x + 2');
		assert.deepStrictEqual(await graph(b), await analyze(aFile, bFile));
	});

	test.each(['source', 'fork'] as const)('resetting the %s keeps the parse trees of the other', async(which) => {
		const source = await new FlowrAnalyzerBuilder().setParser(parser).build();
		source.addRequest('x <- 1');
		await source.parse();
		const fork = await source.fork();
		const [reset, other] = which === 'source' ? [source, fork] : [fork, source];
		reset.reset();
		const { files } = await other.parse() as unknown as ParseStepOutput<Tree>;
		assert.strictEqual(files[0].parsed.rootNode.text, 'x <- 1');
	});

	test('incremental parsing in a fork leaves the trees of its source be', async() => {
		const source = await new FlowrAnalyzerBuilder().setParser(parser).configure('incremental.alwaysIncremental', true).build();
		source.addFile(new FlowrInlineTextFile('a.R', 'x <- 1'));
		source.addRequest({ request: 'file', content: 'a.R' });
		await source.parse();
		const fork = await source.fork({ decoupleFiles: true });
		fork.updateFile('a.R', 'longer <- 1');
		assert.strictEqual((await fork.normalize()).ast.files[0].root.children[0].lexeme, '<-');
		const { files } = await source.parse() as unknown as ParseStepOutput<Tree>;
		assert.strictEqual(files[0].parsed.rootNode.endIndex, 'x <- 1'.length);
	});

	test('forks reuse the dataflow by default', async() => {
		const a = await new FlowrAnalyzerBuilder()
			.setParser(parser)
			.setEngine('tree-sitter')
			.build();

		a.addRequest('x <- 1');

		const graphA = await graph(a);

		const b = await a.fork();
		assert.deepStrictEqual(await graph(b), graphA);

		b.addRequest('y <- x * 2');
		assert.notDeepEqual(await graph(b), graphA);
		assert.deepStrictEqual(await graph(a), graphA);

		const c = await a.fork({ forkDataflow: false });
		assert.deepStrictEqual(c.peekDataflow(), undefined);
	});

	test('using the "decouple files" option to share mutable inline files', async() => {
		const a = await new FlowrAnalyzerBuilder()
			.setParser(parser)
			.setEngine('tree-sitter')
			.build();
		a.addRequest('x <- 1');
		const inline = new FlowrInlineTextFile('example.R', 'y <- x + 5');
		a.addFile(inline);
		a.addRequest({ request: 'file', content: 'example.R' });

		const baseGraph = await graph(a);

		const b = await a.fork({ decoupleFiles: true });
		const c = await a.fork();
		assert.deepStrictEqual(await graph(b), baseGraph);
		inline.updateInlineContent('y <- 2');

		const graphA = await graph(a);
		const graphB = await graph(b);
		const graphC = await graph(c);

		assert.deepStrictEqual(graphB, baseGraph);
		assert.notDeepEqual(graphC, baseGraph);
		assert.notDeepEqual(graphA, baseGraph);
		assert.deepStrictEqual(graphC, graphA);
	});

	test('mutating the configs and files does not interfere between forks', async() => {
		const a = await new FlowrAnalyzerBuilder()
			.setParser(parser)
			.setEngine('tree-sitter')
			.build();

		a.addFile(new FlowrInlineTextFile('inline.R', 'x <- 1'));
		a.addRequest({ request: 'file', content: 'inline.R' });
		await a.normalize();

		const b = await a.fork();

		b.updateConfig({ ignoreSourceCalls: true });
		b.addFile(new FlowrInlineTextFile('foo.R', 'y <- x + 1'));
		b.addRequest({ request: 'file', content: 'foo.R' });
		a.addFile(new FlowrInlineTextFile('bar.R', 'z <- x + 2'));
		a.addRequest({ request: 'file', content: 'bar.R' });

		const dfA = await a.dataflow();
		const dfB = await b.dataflow();

		const forkedFiles = b.inspectContext().files.getAllFiles().map(f => f.path()).sort();
		assert.deepEqual(forkedFiles, ['foo.R', 'inline.R']);

		const baseFiles = a.inspectContext().files.getAllFiles().map(f => f.path()).sort();
		assert.deepEqual(baseFiles, ['bar.R', 'inline.R']);

		assert.isTrue(b.inspectContext().config.ignoreSourceCalls);
		assert.isFalse(a.inspectContext().config.ignoreSourceCalls);
		assert.notStrictEqual(a.inspectContext().config, b.inspectContext().config);
		assert.notDeepEqual(dfA.graph, dfB.graph);

		const deepFork = await b.fork({ forkDataflow: true });
		const dfDeep = deepFork.peekDataflow();
		assert.isDefined(dfDeep);
		assert.strictEqual(dfDeep?.graph, dfB.graph, 'Graph references should match prior to any new invalidation');
	});

}));