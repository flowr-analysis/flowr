import { assert, describe, test } from 'vitest';
import { withTreeSitter } from '../_helper/shell';
import { analyze } from '../_helper/analyzer';
import { visitCfgInOrder } from '../../../src/control-flow/simple-visitor';
import { reachabilityFrom } from '../../../src/control-flow/cfg-reachability';
import type { ControlFlowGraph } from '../../../src/control-flow/control-flow-graph';

function assertSameAsWalks(graph: ControlFlowGraph): void {
	const ids = [...graph.vertices(true).keys()];
	const reaches = reachabilityFrom(graph, ids);
	for(const source of ids) {
		const walked = visitCfgInOrder(graph, [source], () => { /* only collect */ });
		assert.sameMembers(ids.filter(target => reaches(source, target)), ids.filter(target => walked.has(target)), `from ${source}`);
	}
}

describe('Control flow reachability', withTreeSitter(parser => {
	describe.each([
		['no control flow', 'x <- 1\nx <- x + 1\nprint(x)'],
		['the head of a loop and its body', 'x <- data.frame(a = 1:3)\nfor(i in 1:nrow(x)) x$a[i] <- 1\nx'],
		['nested loops', 'x <- 0\nfor(i in 1:3) {\n  while(x < i) { x <- x + 1; for(j in x) x <- j }\n  x <- x - 1\n}\nx'],
		['break and next', 'x <- 0\nrepeat {\n  x <- x + 1\n  if(x > 5) break\n  if(x == 2) { x <- 4; next }\n  x <- x * 2\n}\nx'],
		['a loop left at once', 'while(TRUE) { x <- 1; break; x <- 2 }\nx'],
		['if and else', 'if(u) x <- 1 else x <- 2\nif(v) { x <- x + 1 }\nx'],
		['a function called twice', 'f <- function(a) { x <- a; if(a > 1) x <- 2; x }\nx <- f(1)\nx <- f(x)\nx'],
		['a recursive function', 'f <- function(n) { x <- n; if(n > 0) x <- f(n - 1); x }\nf(3)'],
		['functions calling each other', 'x <- 0\nf <- function(n) { x <<- n; if(n > 0) g(n - 1) }\ng <- function(n) { x <<- 2; f(n) }\nfor(i in 1:2) f(i)\nx'],
		['a function that is never called', 'x <- 1\nf <- function() { x <- 2; while(x) x <- 3; x }\nx'],
		['several loops in a row', 'for(i in 1:2) x <- i\nrepeat { x <- 2; if(x) break }\nwhile(x) x <- 3\nx']
	])('%s', (_, code) => {
		test('as the control flow is', async() => assertSameAsWalks((await (await analyze(parser, code)).controlflow()).graph));
		test('in basic blocks', async() => assertSameAsWalks((await (await analyze(parser, code)).controlflow(['to-basic-blocks'])).graph));
	});

	test('more sources than bits in a word, and nodes that are no source', async() => {
		const { graph } = await (await analyze(parser, Array.from({ length: 40 }, (_, i) => `if(u) x <- ${i}`).join('\n'))).controlflow();
		assertSameAsWalks(graph);
		const [first, second] = graph.vertices(true).keys();
		const reaches = reachabilityFrom(graph, [first, 'unknown']);
		assert.isTrue(reaches(first, first));
		assert.isTrue(reaches('unknown', 'unknown'));
		assert.isUndefined(reaches(second, second), 'no source');
		assert.isFalse(reaches(first, 'elsewhere'));
	});
}));
