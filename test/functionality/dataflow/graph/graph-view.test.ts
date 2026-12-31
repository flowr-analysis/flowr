import { assert, describe, test } from 'vitest';
import { type AnswersByVertex, DerivedAnswers, EdgeChanges, NewCallers } from '../../../../src/dataflow/graph/graph-view';
import { HolderPicks } from '../../../../src/dataflow/graph/value-holders';
import { EdgeType } from '../../../../src/dataflow/graph/edge';
import { emptyGraph } from '../../../../src/dataflow/graph/dataflowgraph-builder';
import { limits } from '../../../../src/dataflow/limits';
import type { NodeId } from '../../../../src/r-bridge/lang-4.x/ast/model/processing/node-id';

class AllHolders extends HolderPicks<NodeId> {
	protected pick(holder: NodeId): NodeId {
		return holder;
	}
}

describe('Graph views', () => {
	test('a view is shared until the graph drops its views', () => {
		const graph = emptyGraph();
		const shared = graph.view(EdgeChanges);
		assert.strictEqual(graph.view(EdgeChanges), shared);
		graph.dropViews();
		assert.notStrictEqual(graph.view(EdgeChanges), shared);
	});

	test('an answer holds until a vertex it was derived from takes its value from elsewhere', () => {
		const answers = new DerivedAnswers();
		const known: AnswersByVertex<number> = new Map();
		let made = 0;
		const ask = () => answers.answer(known, 0, passed => {
			passed.add(1).add(2);
			return ++made;
		});
		assert.strictEqual(ask(), 1);
		answers.changed(3, EdgeType.Reads);
		answers.changed(1, EdgeType.SideEffectOnCall);
		assert.strictEqual(ask(), 1, 'neither another vertex nor a side effect outdates it');
		answers.changed(1, EdgeType.Reads);
		assert.strictEqual(ask(), 2);
		answers.changed(2, EdgeType.DefinedBy | EdgeType.Returns);
		assert.strictEqual(ask(), 3, 'also once it was worked out anew');
		answers.cleared();
		assert.strictEqual(ask(), 4);
	});

	test('what was picked from the holders of a value grows with them', () => {
		const graph = emptyGraph().defineVariable(0, 'x').use(1, 'x').call(2, 'f', []).use(3, 'y').defineVariable(4, 'z').use(5, 'z').reads(1, 0);
		graph.withoutSharedTargetWalks(() => {
			const ask = () => graph.view(AllHolders).of(0);
			const first = ask();
			assert.sameMembers([...first], [0, 1]);
			graph.addEdge(2, 1, EdgeType.Reads);
			graph.addEdge(3, 4, EdgeType.Reads);
			graph.addEdge(0, 1, EdgeType.DefinedBy);
			assert.strictEqual(ask(), first, 'no call reading a holder, edge elsewhere, or edge between holders matters');
			graph.addEdge(2, 1, EdgeType.Returns);
			assert.sameMembers([...ask()], [0, 1, 2], 'a call may return what a holder holds');
			graph.addEdge(4, 2, EdgeType.DefinedBy);
			assert.sameMembers([...ask()], [0, 1, 2, 3, 4], 'what led to the new holder before counts as well');
			graph.removeEdgeType(4, 2, EdgeType.DefinedBy);
			assert.sameMembers([...ask()], [0, 1, 2], 'it starts over once an edge is gone');
		});
	});

	test('values with more holders than one question may look at share what they find', () => {
		const graph = emptyGraph().defineVariable('other', 'y').use('reader', 'y').reads('reader', 'other');
		const [a, b] = ['a', 'b'].map(name => Array.from({ length: limits.steps + 2 }, (_, i) => `${name}${i}`));
		for(const chain of [a, b]) {
			graph.defineVariable(chain[0], 'x');
			for(const [i, id] of chain.slice(1).entries()) {
				graph.use(id, 'x').reads(id, chain[i]);
			}
		}
		graph.withoutSharedTargetWalks(() => {
			const holders = graph.view(AllHolders);
			assert.sameMembers([...holders.of(a[0])], a, 'it misses none');
			assert.includeMembers([...holders.of(b[0])], b);
			assert.strictEqual(holders.of(b[0]), holders.of(a[0]));
			assert.sameMembers([...holders.of('other')], ['other', 'reader'], 'a small one stays apart');
			graph.addEdge('reader', b[b.length - 1], EdgeType.Reads);
			assert.includeMembers([...holders.of(b[0])], ['reader'], 'what is linked later counts as well');
		});
	});

	test('what a merge brings in counts as well', () => {
		const graph = emptyGraph().defineVariable(0, 'x').use(1, 'x').reads(1, 0);
		const more = emptyGraph().defineVariable(2, 'y').use(3, 'y').reads(3, 2);
		more.addEdge(2, 1, EdgeType.DefinedBy);
		graph.withoutSharedTargetWalks(() => {
			graph.edgesTo(0);
			const ask = () => graph.view(AllHolders).of(0);
			assert.sameMembers([...ask()], [0, 1]);
			const reads = graph.view(EdgeChanges).ofReadsInto(2);
			graph.mergeWith(more);
			assert.sameMembers([...ask()], [0, 1, 2, 3]);
			assert.notStrictEqual(graph.view(EdgeChanges).ofReadsInto(2), reads);
		});
	});

	test('only new calls of a function are handed out again', () => {
		const graph = emptyGraph().call(0, 'f', []).call(1, 'f', []).call(2, 'f', []).use(3, 'f');
		graph.addEdge(0, 9, EdgeType.Calls).addEdge(1, 9, EdgeType.Reads);
		graph.withoutSharedTargetWalks(() => {
			const callers = graph.view(NewCallers);
			assert.deepStrictEqual(callers.of(9, 5), [0]);
			assert.deepStrictEqual(callers.of(9, 5), []);
			graph.addEdge(1, 9, EdgeType.Calls);
			graph.addEdge(1, 9, EdgeType.Calls | EdgeType.Returns);
			graph.addEdge(3, 9, EdgeType.Reads);
			assert.deepStrictEqual(callers.of(9, 5), [1], 'once, although it read the function before');
			assert.deepStrictEqual(callers.of(9, 6), [0, 1], 'whoever did not ask before gets all of them');
			graph.removeEdgeType(0, 9, EdgeType.Calls);
			graph.addEdge(2, 9, EdgeType.Calls);
			assert.sameMembers([...callers.of(9, 5)], [1, 2], 'it starts over once a call is gone');
			for(let write = 10; write < limits.steps / 2; write++) {
				callers.of(9, write);
			}
			assert.isUndefined(callers.standInFor(9, 5));
			for(let write = 0; write <= limits.steps; write++) {
				callers.of(9, -write);
			}
			assert.strictEqual(callers.standInFor(9, 5)?.write, 5, 'with too many pairs, the next to ask stands in');
			assert.strictEqual(callers.standInFor(9, 6)?.write, 5);
		});
	});
});
