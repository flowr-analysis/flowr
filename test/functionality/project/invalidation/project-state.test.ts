import { assert, describe, test } from 'vitest';
import { build, fresh, freshWithPackages, inline, request } from './util';
import { FlowrAnalyzerBuilder } from '../../../../src/project/flowr-analyzer-builder';
import { TreeSitterExecutor } from '../../../../src/r-bridge/lang-4.x/tree-sitter/tree-sitter-executor';
import { Package } from '../../../../src/project/plugins/package-version-plugins/package';

describe('Project state after changes', () => {
	const order = (a: Awaited<ReturnType<typeof build>>) => a.inspectContext().files.loadingOrder.getLoadingOrder().map(r => r.content);

	test('a dependency registered by hand drops the results and outlives changes', async() => {
		const a = await fresh({ 'a.R': 'x <- 1' }, ['a.R']);
		await a.dataflow();
		a.context().deps.addDependency(new Package({ name: 'byHand' }));
		assert.isUndefined(a.peekDataflow());
		await a.dataflow();
		a.updateFile('a.R', 'y <- 1');
		assert.include(a.inspectContext().deps.getDependencies().map(d => d.name), 'byHand');
	});

	test('a loading order given by hand outlives changes and gains new requests', async() => {
		const a = await fresh({ 'a.R': 'x <- 1', 'b.R': 'x <- 2' }, ['a.R', 'b.R']);
		a.context().files.loadingOrder.addGuess([request('b.R'), request('a.R')], true);
		await a.dataflow();
		a.updateFile('a.R', 'x <- 3');
		assert.deepStrictEqual(order(a), ['b.R', 'a.R']);
		a.addFile(inline('c.R', 'x <- 4')).addRequest(request('c.R'));
		assert.deepStrictEqual(order(a), ['b.R', 'a.R', 'c.R']);
	});

	test('a reused analysis still attaches its packages', async() => {
		const a = await freshWithPackages({ 'a.R': 'library(dplyr)\nx <- 1' }, ['a.R']);
		await a.dataflow();
		const before = a.inspectContext().deps.getDependencies().map(d => d.name);
		assert.include(before, 'dplyr');
		a.updateFile('a.R', 'library(dplyr)\nx <- 1 # comment');
		await a.dataflow();
		assert.isTrue(a.inspectContext().inc.getLastAppliedIncrementalUpdate()?.applied, 'the analysis must be reused for this test');
		assert.deepStrictEqual(a.inspectContext().deps.getDependencies().map(d => d.name), before);
	});

	test('an edited script keeps what was resolved, unless the dependencies differ', async() => {
		const code = 'library(dplyr)\nlibrary(ggplot2)\nx <- filter(y)';
		const a = await freshWithPackages({ 'a.R': code }, ['a.R']);
		const { deps } = a.inspectContext();
		const namespace = () => deps.getDependency('dplyr')?.namespaceInfo;
		await a.dataflow();
		const [info, changed] = [namespace(), deps.dependenciesChanged];
		assert.isDefined(info);
		assert.includeMembers(deps.getDependencies().map(d => d.name), ['dplyr', 'ggplot2']);
		a.updateFile('a.R', `${code}\nz <- 1`);
		await a.dataflow();
		assert.strictEqual(namespace(), info);
		assert.strictEqual(deps.dependenciesChanged, changed);
		a.updateFile('a.R', 'library(dplyr)\nx <- filter(y)');
		await a.dataflow();
		assert.notInclude(deps.getDependencies().map(d => d.name), 'ggplot2');
		assert.notStrictEqual(deps.dependenciesChanged, changed);
	});

	test('resetConfig returns to the configuration the analyzer was built with', async() => {
		const a = await new FlowrAnalyzerBuilder().setParser(new TreeSitterExecutor()).configure('ignoreSourceCalls', true).build();
		a.updateConfig({ ignoreSourceCalls: false });
		a.resetConfig();
		assert.isTrue(a.flowrConfig.ignoreSourceCalls);
	});

	test('changed gas bounds apply', async() => {
		const a = await build();
		const bounds = () => a.inspectContext().gas.checkEvery();
		const every = bounds() + 1;
		a.updateConfig({ gas: { countedCheckEvery: every } });
		assert.strictEqual(bounds(), every);
		a.resetConfig();
		assert.strictEqual(bounds(), every - 1);
	});

	test('a text that changes while incremental parsing is off is the baseline once it is on', async() => {
		const a = await build();
		a.addFile(inline('a.R', 'x <- 1')).addRequest(request('a.R'));
		await a.normalize();
		a.updateFile('a.R', 'a_longer_name <- 1\ny <- 2');
		await a.normalize();
		a.updateConfig({ incremental: { alwaysIncremental: true } });
		await a.normalize();
		a.updateFile('a.R', 'a_longer_name <- 1\nz <- 3');
		const { ast } = await a.normalize();
		const { ast: expected } = await (await fresh({ 'a.R': 'a_longer_name <- 1\nz <- 3' }, ['a.R'])).normalize();
		const shape = (f: typeof ast) => f.files[0].root.children.map(c => [c.location, c.info.fullRange]);
		assert.deepStrictEqual(shape(ast), shape(expected));
	});
});
