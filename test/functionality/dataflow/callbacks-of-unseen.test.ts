import { assert, describe, test, vi } from 'vitest';
import { withTreeSitter } from '../_helper/shell';
import { FlowrAnalyzerBuilder } from '../../../src/project/flowr-analyzer-builder';
import { requestFromInput } from '../../../src/r-bridge/retriever';
import { DataflowGraph } from '../../../src/dataflow/graph/graph';

describe('Callbacks of calls to unknown functions', withTreeSitter(ts => {
	async function graphOf(code: string): Promise<DataflowGraph> {
		const analyzer = await new FlowrAnalyzerBuilder().setParser(ts).build();
		analyzer.addRequest(requestFromInput(code));
		return (await analyzer.dataflow()).graph;
	}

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
