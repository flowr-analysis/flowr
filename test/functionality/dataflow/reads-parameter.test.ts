import { assert, describe, test } from 'vitest';
import { withTreeSitter } from '../_helper/shell';
import { FlowrAnalyzerBuilder } from '../../../src/project/flowr-analyzer-builder';
import { requestFromInput } from '../../../src/r-bridge/retriever';
import { CallSites } from '../../../src/dataflow/fn/call-sites';
import type { NodeId } from '../../../src/r-bridge/lang-4.x/ast/model/processing/node-id';
import { RNode } from '../../../src/r-bridge/lang-4.x/ast/model/model';

describe('Reads Parameter', withTreeSitter(parser => {
	test.each([
		'f <- function(p) { a <- p; b <- a + 1; c <- 2; d <- c; b; d }',
		'x <- 1\nfor(i in 1:3) { x <- x + y; y <- x }\nprint(x)',
		'g <- function(p, q = p) { while(q > 0) { q <- q - r; r <- q }; r }\nz <- 3\nz'
	])('shared answers are those of asking one by one: %s', async code => {
		const analyzer = await new FlowrAnalyzerBuilder().setParser(parser).build();
		analyzer.addRequest(requestFromInput(code));
		const { graph } = await analyzer.dataflow();
		const { ast, idMap } = await analyzer.normalize();
		const nodes = ast.files.flatMap(file => [...RNode.collectAllIds(file.root)]).map(id => idMap.get(id)).filter(node => node !== undefined);
		const alone = nodes.map(node => CallSites.readsParameter(node, graph, idMap));
		for(const order of [nodes, nodes.toReversed()]) {
			const answers = new Map<NodeId, boolean>();
			const shared = new Map(order.map(node => [node, CallSites.readsParameter(node, graph, idMap, answers)]));
			assert.deepStrictEqual(nodes.map(node => shared.get(node)), alone);
		}
	});
}));
