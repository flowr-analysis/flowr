import { describe, assert, test } from 'vitest';
import { DataflowGraph } from '../../../../src/dataflow/graph/graph';
import { EdgeType } from '../../../../src/dataflow/graph/edge';
import type { NodeId } from '../../../../src/r-bridge/lang-4.x/ast/model/processing/node-id';

/**
 * `ingoingEdges` answers from a reverse index that `addEdge` keeps up to date instead of rebuilding.
 * These pin that the index never goes stale, whichever order the two are interleaved in.
 */
describe('DataflowGraph ingoing edges', () => {
	const sources = (graph: DataflowGraph, to: NodeId) => [...graph.ingoingEdges(to)?.keys() ?? []].sort();

	test('sees edges added before the first lookup', () => {
		const graph = new DataflowGraph(undefined);
		graph.addEdge('a', 'target', EdgeType.Reads);
		graph.addEdge('b', 'target', EdgeType.Reads);
		assert.deepEqual(sources(graph, 'target'), ['a', 'b']);
	});

	test('sees edges added after the first lookup', () => {
		const graph = new DataflowGraph(undefined);
		graph.addEdge('a', 'target', EdgeType.Reads);
		assert.deepEqual(sources(graph, 'target'), ['a']);
		graph.addEdge('b', 'target', EdgeType.Reads);
		assert.deepEqual(sources(graph, 'target'), ['a', 'b']);
		// a target the index had never heard of before
		graph.addEdge('a', 'later', EdgeType.Calls);
		assert.deepEqual(sources(graph, 'later'), ['a']);
	});

	test('reports a widened type on an edge that already existed', () => {
		const graph = new DataflowGraph(undefined);
		graph.addEdge('a', 'target', EdgeType.Reads);
		assert.deepEqual(sources(graph, 'target'), ['a']);
		graph.addEdge('a', 'target', EdgeType.Calls);
		assert.strictEqual(graph.ingoingEdges('target')?.get('a')?.types, EdgeType.Reads | EdgeType.Calls);
		assert.deepEqual(sources(graph, 'target'), ['a'], 'the edge must not be duplicated');
	});

	test('sees edges a merge brought in', () => {
		const graph = new DataflowGraph(undefined);
		graph.addEdge('a', 'target', EdgeType.Reads);
		assert.deepEqual(sources(graph, 'target'), ['a']);
		const other = new DataflowGraph(undefined);
		other.addEdge('b', 'target', EdgeType.Reads);
		graph.mergeWith(other);
		assert.deepEqual(sources(graph, 'target'), ['a', 'b']);
	});

	test('sees further targets a merge brought to a known source', () => {
		const graph = new DataflowGraph(undefined);
		graph.addEdge('a', 'target', EdgeType.Reads);
		assert.deepEqual(sources(graph, 'target'), ['a']);
		const other = new DataflowGraph(undefined);
		other.addEdge('a', 'later', EdgeType.Calls);
		graph.mergeWith(other);
		assert.deepEqual(sources(graph, 'later'), ['a']);
	});

	test('a self-edge is dropped, as it always was', () => {
		const graph = new DataflowGraph(undefined);
		graph.addEdge('a', 'a', EdgeType.Reads);
		assert.deepEqual(sources(graph, 'a'), []);
	});
});

/** both keep a filtered list for vertices with many edges, which has to follow the graph */
describe('DataflowGraph filtered edges of vertices with many edges', () => {
	const many = Array.from({ length: 100 }, (_, i) => `n${i}`);

	test('edgesToHolding follows added, widened and removed edges', () => {
		const graph = new DataflowGraph(undefined);
		many.forEach(n => graph.addEdge(n, 'target', EdgeType.DefinesOnCall));
		const sources = () => Array.from(graph.edgesToHolding('target'), ([from]) => from);
		assert.deepEqual(sources(), []);
		graph.addEdge('late', 'target', EdgeType.Reads);
		graph.addEdge('n3', 'target', EdgeType.DefinedBy);
		assert.deepEqual(sources(), ['n3', 'late']);
		graph.removeEdgeType('n3', 'target', EdgeType.DefinedBy | EdgeType.DefinesOnCall);
		assert.deepEqual(sources(), ['late']);
	});

	test('argumentTargetsOf follows added, widened and removed edges', () => {
		const graph = new DataflowGraph(undefined);
		many.forEach(n => graph.addEdge('call', n, EdgeType.Reads));
		assert.deepEqual(graph.argumentTargetsOf('call'), []);
		graph.addEdge('call', 'n3', EdgeType.Argument);
		graph.addEdge('call', 'late', EdgeType.Argument);
		assert.deepEqual(graph.argumentTargetsOf('call'), ['n3', 'late']);
		graph.removeEdgeType('call', 'n3', EdgeType.Argument);
		assert.deepEqual(graph.argumentTargetsOf('call'), ['late']);
	});
});
