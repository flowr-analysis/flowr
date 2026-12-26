import { assert, describe, test } from 'vitest';
import { WalkMemo, type DerivedValues } from '../../../../src/dataflow/graph/walk-memo';
import { EdgeType } from '../../../../src/dataflow/graph/edge';
import { emptyGraph } from '../../../../src/dataflow/graph/dataflowgraph-builder';

describe('Walk memo', () => {
	test('an answer holds until a vertex it was derived from takes its value from elsewhere', () => {
		const walks = new WalkMemo();
		const known: DerivedValues<number> = new Map();
		let made = 0;
		const ask = () => walks.derived(known, 0, passed => {
			passed.add(1).add(2);
			return ++made;
		});
		assert.strictEqual(ask(), 1);
		walks.changed(3, EdgeType.Reads);
		walks.changed(1, EdgeType.SideEffectOnCall);
		assert.strictEqual(ask(), 1, 'neither another vertex nor a side effect outdates it');
		walks.changed(1, EdgeType.Reads);
		assert.strictEqual(ask(), 2);
		walks.changed(2, EdgeType.DefinedBy | EdgeType.Returns);
		assert.strictEqual(ask(), 3, 'also once it was worked out anew');
		walks.clear();
		assert.strictEqual(ask(), 4);
	});

	test('what was worked out from the holders of a value holds until one of them may hand it on', () => {
		const graph = emptyGraph().defineVariable(0, 'x').use(1, 'x').call(2, 'f', []).use(3, 'y').defineVariable(4, 'z');
		graph.withoutSharedTargetWalks(walks => {
			let made = 0;
			const holders = new Set([0, 1]);
			const ask = () => walks.fromHolders(0, () => ({ value: ++made, holders }));
			assert.strictEqual(ask(), 1);
			graph.addEdge(2, 1, EdgeType.Reads);
			graph.addEdge(3, 4, EdgeType.Reads);
			graph.addEdge(0, 1, EdgeType.DefinedBy);
			assert.strictEqual(ask(), 1, 'no call reading a holder, edge elsewhere, or edge from where the value is from matters');
			graph.addEdge(2, 1, EdgeType.Returns);
			assert.strictEqual(ask(), 2, 'a call may return what a holder holds');
			graph.addEdge(3, 0, EdgeType.Reads);
			assert.strictEqual(ask(), 3);
			graph.removeEdgeType(3, 0, EdgeType.Reads);
			assert.strictEqual(ask(), 4, 'also if it no longer does');
			assert.strictEqual(ask(), 4);
		});
	});
});
