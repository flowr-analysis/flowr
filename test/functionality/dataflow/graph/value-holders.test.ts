import { assert, describe, test } from 'vitest';
import { FlowrAnalyzerBuilder } from '../../../../src/project/flowr-analyzer-builder';
import { requestFromInput } from '../../../../src/r-bridge/retriever';
import { DataflowGraph } from '../../../../src/dataflow/graph/graph';
import { HolderPicks, ValueHolders } from '../../../../src/dataflow/graph/value-holders';
import { EdgeType } from '../../../../src/dataflow/graph/edge';
import { emptyGraph } from '../../../../src/dataflow/graph/dataflowgraph-builder';
import type { NodeId } from '../../../../src/r-bridge/lang-4.x/ast/model/processing/node-id';
import { SlicingCriterion } from '../../../../src/slicing/criterion/parse';

function holdersOf(graph: DataflowGraph, start: NodeId): Set<NodeId> {
	const flow = new ValueHolders(graph, new Set([start]));
	flow.extend();
	return flow.holders;
}

async function graphOf(code: string): Promise<DataflowGraph> {
	const analyzer = await new FlowrAnalyzerBuilder().setEngine('tree-sitter').build();
	analyzer.addRequest(requestFromInput(code));
	return (await analyzer.dataflow()).graph;
}

const Instances = `
A <- R6::R6Class("A", public = list(
	n = 0,
	other = NULL,
	add = function(x) { self$n <- self$n + x; invisible(self) },
	link = function(o) { self$other <- o; o$other <- self; self },
	get = function() self$other
))
a <- A$new()
b <- A$new()
a$add(1)$link(b)$get()$add(2)
same <- function(x) x
pick <- function(x) { v <- if(u) x else same(a)
	v }
pick(b)$add(3)
r <- pick(same(b))
r$n <- 4`;

const CallsEither = `f <- if(u) first else second
e1 <- e
e2 <- e1
e3 <- e2
late <- e3
first(e)
second(e)
r <- f(1)
r$a <- 1`;

describe('Holders of a value', () => {
	test.each<{ name: string, code: string, from: SlicingCriterion, to: SlicingCriterion, holds?: boolean }>([
		{ name: 'an alias', code: 'e <- new.env()\ng <- e\ng$a <- 1', from: '1@new.env', to: '3@g' },
		{ name: 'handed on by a second function', code: 'mk <- function() new.env()\nmk2 <- function() mk()\ne <- mk2()\ne$a <- 1', from: '1@new.env', to: '4@e' },
		{ name: 'read from outside the function', code: 'e <- new.env()\nget1 <- function() e\ng <- get1()\ng$a <- 1', from: '1@new.env', to: '4@g' },
		{ name: 'handed through one function twice', code: 'id <- function(x) x\ne <- new.env()\na <- id(e)\nb <- id(a)\nb$a <- 1', from: '2@new.env', to: '5@b' },
		{ name: 'from a parameter or from outside', code: 'e <- new.env()\nget1 <- function() e\nh <- function(x) { v <- if(u) x else get1()\n v }\nr <- h(1)\nh(e)\nr$a <- 1', from: '1@new.env', to: '7@r' },
		{ name: 'from a call that may run two functions', code: `e <- new.env()\nfirst <- function(x) { if(v) x <- late; x }\nsecond <- function(x) x\n${CallsEither}`, from: '1@new.env', to: '12@r' },
		{ name: 'from a call that may run two functions, the other way around', code: `e <- new.env()\nsecond <- function(x) x\nfirst <- function(x) { if(v) x <- late; x }\n${CallsEither}`, from: '1@new.env', to: '12@r' },
		{ name: 'not the call handing over another value', code: 'id <- function(x) x\ne <- new.env()\nid(e)\nb <- id(1)\nb$a <- 1', from: '2@new.env', to: '5@b', holds: false }
	])('$name', async({ code, from, to, holds = true }) => {
		const graph = await graphOf(code);
		const { idMap } = graph;
		assert.isDefined(idMap);
		assert.strictEqual(holdersOf(graph, SlicingCriterion.parse(from, idMap)).has(SlicingCriterion.parse(to, idMap)), holds);
	});

	test.each([1, 2, 3])('following the edges as they are added finds what starting over does, order %i', async seed => {
		const full = await graphOf(Instances);
		const edges = [...full.edges()].flatMap(([from, to]) => [...to].map(([target, { types }]) => ({ from, target, types, at: (Number(from) * 7919 + Number(target) * 104_729) * seed % 1009 }))).sort((a, b) => a.at - b.at);
		const grown = new DataflowGraph(full.idMap);
		full.vertices(true).forEach(([id, vertex]) => grown.addVertex(vertex, vertex.environment, full.isRoot(id)));
		const starts = [...full.vertices(true)].map(([id]) => id);
		const flows = starts.map(start => new ValueHolders(grown, new Set([start])));
		for(let i = 0; i < edges.length; i += 25) {
			const gained = edges.slice(i, i + 25);
			gained.forEach(({ from, target, types }) => grown.addEdge(from, target, types));
			flows.forEach(flow => flow.extend(gained.map(({ from, target }) => ({ by: from, holder: target }))));
		}
		starts.forEach((start, i) => assert.sameMembers([...flows[i].holders], [...holdersOf(full, start)], `from ${start}`));
	});

	test('an edge between known holders costs no walk', () => {
		const size = 60;
		const graph = emptyGraph();
		for(let i = 0; i < size; i++) {
			graph.use(i, 'x');
		}
		let looks = 0;
		class LooksAt extends HolderPicks<NodeId> {
			protected pick(holder: NodeId): NodeId {
				looks++;
				return holder;
			}
		}
		graph.withoutSharedTargetWalks(() => {
			const ask = () => graph.view(LooksAt).of(0);
			ask();
			for(let i = 1; i < size; i++) {
				for(let j = 0; j < i; j++) {
					graph.addEdge(i, j, EdgeType.Reads);
					ask();
				}
			}
			assert.lengthOf(ask(), size);
		});
		assert.strictEqual(looks, size, 'each holder is looked at once');
	});
});
