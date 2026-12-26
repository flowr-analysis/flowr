import { assert, describe, test, vi } from 'vitest';
import { withTreeSitter } from '../_helper/shell';
import { FlowrAnalyzerBuilder } from '../../../src/project/flowr-analyzer-builder';
import { requestFromInput } from '../../../src/r-bridge/retriever';
import { FunctionReach } from '../../../src/dataflow/internal/function-reach';
import { SlicingCriterion } from '../../../src/slicing/criterion/parse';
import { DataflowGraph } from '../../../src/dataflow/graph/graph';
import { EdgeType } from '../../../src/dataflow/graph/edge';
import type { AstIdMap } from '../../../src/r-bridge/lang-4.x/ast/model/processing/decorate';

describe('Function Reach', withTreeSitter(ts => {
	async function graphOf(code: string): Promise<DataflowGraph> {
		const analyzer = await new FlowrAnalyzerBuilder().setParser(ts).build();
		analyzer.addRequest(requestFromInput(code));
		return (await analyzer.dataflow()).graph;
	}

	test('what may evaluate to a function', async() => {
		const graph = await graphOf('f <- function(x) x\nl <- list(a = f, b = 2)\nh <- l$a\nn <- "f"\ny <- f(3)\nz <- y + 1\nm <- "z"');
		const reach = new FunctionReach(graph);
		const reaches = (criterion: SlicingCriterion) => reach.hasAny(new Set([SlicingCriterion.parse(criterion, graph.idMap as AstIdMap)]));
		for(const criterion of ['1@f', '2@l', '3@h', '4@n'] as const) {
			assert.isTrue(reaches(criterion), criterion);
		}
		for(const criterion of ['5@y', '6@z', '7@m'] as const) {
			assert.isFalse(reaches(criterion), criterion);
		}
		/* an edge added later counts for whatever leads to it, also for the string naming the definition */
		graph.addEdge(SlicingCriterion.parse('6@z', graph.idMap as AstIdMap), SlicingCriterion.parse('3@h', graph.idMap as AstIdMap), EdgeType.DefinedBy);
		assert.isTrue(reaches('6@z'));
		assert.isTrue(reaches('7@m'));
		assert.isFalse(reaches('5@y'));
		reach.release();
	});

	test('a long pipeline is walked once', async() => {
		const pipeline = (n: number) => `clean <- function(x) x + 1\nd <- read.csv("a.csv")\n${Array.from({ length: n }, (_, i) => `d <- unseen(d, "k${i}")`).join('\n')}`;
		const stepsFor = async(n: number) => {
			const steps = vi.spyOn(DataflowGraph.prototype, 'edgesBeyondSideEffects');
			await graphOf(pipeline(n));
			const taken = steps.mock.calls.length;
			steps.mockRestore();
			return taken;
		};
		const short = await stepsFor(50);
		assert.isBelow(await stepsFor(200), 5 * short, 'four times as long, so about four times the steps');
	});
}));
