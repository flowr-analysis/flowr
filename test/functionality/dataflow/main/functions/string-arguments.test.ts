import { assert, describe, test } from 'vitest';
import { FlowrAnalyzerBuilder } from '../../../../../src/project/flowr-analyzer-builder';
import { requestFromInput } from '../../../../../src/r-bridge/retriever';
import { FlowrInlineTextFile } from '../../../../../src/project/context/flowr-file';
import { SlicingCriterion } from '../../../../../src/slicing/criterion/parse';
import { Dataflow } from '../../../../../src/dataflow/graph/df-helper';
import { NodeId } from '../../../../../src/r-bridge/lang-4.x/ast/model/processing/node-id';
import { EdgeType } from '../../../../../src/dataflow/graph/edge';

/* what R does was checked with R 4.6 */
describe('strings naming files and variables', () => {
	async function analyze(code: string) {
		const analyzer = await new FlowrAnalyzerBuilder().setEngine('tree-sitter').build();
		analyzer.addFile(new FlowrInlineTextFile('simple', 'N <- 9'));
		analyzer.addRequest(requestFromInput(code));
		return { graph: (await analyzer.dataflow()).graph, idMap: (await analyzer.normalize()).idMap };
	}

	test.each([
		['source("simple")', true],
		['source(r"(simple)")', true],
		['f <- "simple"\nsource(f)', true],
		['source("\'simple\'")', false],
		['f <- "\'simple\'"\nsource(f)', false]
	])('%s', async(code, reads) => {
		const { graph, idMap } = await analyze(code);
		assert.strictEqual(graph.vertices(true).some(([id]) => NodeId.recoverName(id, idMap) === 'N'), reads);
	});

	test('substitute replaces a name in backticks', async() => {
		const substituted = async(name: string) => {
			const { graph, idMap } = await analyze(`substitute(${name} + 1, list(x = y))`);
			const [use] = [...graph.vertices(true)].filter(([id]) => NodeId.recoverName(id, idMap) === name);
			return Dataflow.targetsOf(graph, use[0], EdgeType.Reads).length;
		};
		assert.strictEqual(await substituted('`x`'), await substituted('x'));
		assert.isAbove(await substituted('`x`'), 0);
	});

	test.each([
		['assign(r"(x)", 1)\nprint(x)', '2@x'],
		['x <- 1\nget(r"(x)")', '2@get']
	])('%s', async(code, criterion) => {
		const { graph, idMap } = await analyze(code);
		const reached = Dataflow.reachable(graph, SlicingCriterion.parse(criterion as SlicingCriterion, idMap), { follow: EdgeType.Reads | EdgeType.Returns | EdgeType.DefinedBy });
		assert.isTrue(reached.values().some(id => NodeId.recoverName(id, idMap) === '1'));
	});
});
