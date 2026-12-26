import { describe, test } from 'vitest';
import { assert } from 'chai';
import { WalkMemo } from '../../../src/dataflow/graph/walk-memo';
import { EdgeType } from '../../../src/dataflow/graph/edge';
import { DemandSolver, ReachSummaries, StronglyConnected, unionOfSets } from '../../../src/util/fixpoint';

type Graph = Readonly<Record<string, readonly string[]>>;

function componentsOf(graph: Graph, starts: readonly string[]): string[][] {
	const found: string[][] = [];
	const components = new StronglyConnected<string>(n => graph[n] ?? [], members => found.push([...members].sort()));
	for(const s of starts) {
		components.visit(s);
	}
	return found;
}

describe('Fixpoint', () => {
	describe('StronglyConnected', () => {
		test.each([
			['chain', { a: ['b'], b: ['c'] }, ['a'], [['c'], ['b'], ['a']]],
			['self loop', { a: ['a'] }, ['a'], [['a']]],
			['cycle with tail', { a: ['b'], b: ['c'], c: ['a', 'd'] }, ['a'], [['d'], ['a', 'b', 'c']]],
			['two cycles', { a: ['b'], b: ['a', 'c'], c: ['d'], d: ['c'] }, ['a'], [['c', 'd'], ['a', 'b']]],
			['nested cycles', { a: ['b'], b: ['c', 'a'], c: ['b'] }, ['a'], [['a', 'b', 'c']]],
			['shared callee', { a: ['c'], b: ['c'] }, ['a', 'b'], [['c'], ['a'], ['b']]]
		] as const)('%s', (_, graph: Graph, starts, expected) => {
			assert.deepStrictEqual<readonly (readonly string[])[]>(componentsOf(graph, starts), expected);
		});

		test('asks for the successors of each node once', () => {
			const asked: string[] = [];
			const graph: Graph = { a: ['b', 'c'], b: ['c', 'a'], c: ['a'] };
			const components = new StronglyConnected<string>(n => {
				asked.push(n);
				return graph[n] ?? [];
			}, () => {});
			components.visit('a');
			components.visit('b');
			assert.deepStrictEqual(asked.sort(), ['a', 'b', 'c']);
		});

		test('handles deep chains without recursion', () => {
			const n = 100_000;
			let completed = 0;
			new StronglyConnected<number>(i => i < n ? [i + 1] : [], () => completed++).visit(0);
			assert.strictEqual(completed, n + 1);
		});
	});

	describe('ReachSummaries', () => {
		const graph: Graph = { a: ['b'], b: ['c', 'a'], c: ['d'], d: [] };
		const own: Record<string, ReadonlySet<string>> = { a: new Set(['x']), c: new Set(['y']), d: new Set(['z']) };
		test('joins what each node reaches, sharing the value within a cycle', () => {
			const summaries = new ReachSummaries<string, ReadonlySet<string>>(n => graph[n] ?? [], n => own[n], { empty: new Set(), concat: unionOfSets });
			assert.deepStrictEqual([...summaries.of('b')].sort(), ['x', 'y', 'z']);
			assert.strictEqual(summaries.of('a'), summaries.of('b'));
			assert.deepStrictEqual([...summaries.of('c')].sort(), ['y', 'z']);
		});
	});

	describe('DemandSolver', () => {
		/* whether every path from a node ends in `end`, assumed true within a cycle: a greatest fixpoint */
		function allEnd(graph: Graph, rounds = 10) {
			const computed: string[] = [];
			const solver = new DemandSolver<string, boolean>({
				transfer: (n, valueOf) => {
					computed.push(n);
					const next = graph[n] ?? [];
					return n === 'end' || (next.length > 0 && next.map(valueOf).every(Boolean));
				},
				equals:    (a, b) => a === b,
				initial:   () => true,
				rounds,
				exhausted: () => false
			});
			return { solver, computed };
		}

		test('computes acyclic nodes once', () => {
			const { solver, computed } = allEnd({ a: ['b', 'c'], b: ['end'], c: ['end'] });
			assert.isTrue(solver.of('a'));
			assert.isTrue(solver.of('b'));
			assert.deepStrictEqual(computed, ['a', 'b', 'end', 'c']);
		});

		test('settles a cycle the same from every start', () => {
			const graph: Graph = { a: ['b'], b: ['a', 'c'], c: ['b', 'd'], d: [] };
			for(const start of ['a', 'b', 'c']) {
				const { solver } = allEnd(graph);
				assert.isFalse(solver.of(start), start);
				assert.deepStrictEqual(['a', 'b', 'c', 'd'].map(n => solver.of(n)), [false, false, false, false], start);
			}
		});

		test('keeps the assumption for a cycle that never leaves', () => {
			const { solver } = allEnd({ a: ['b'], b: ['a', 'end'] });
			assert.deepStrictEqual([solver.of('a'), solver.of('b')], [true, true]);
		});

		test('grows a cycle by what a later round reaches', () => {
			/* `a` only asks for `c` once `b` reached 2, and `c` leads back to `a` */
			const asked: string[] = [];
			const solver = new DemandSolver<string, number>({
				transfer: (n, valueOf) => {
					asked.push(n);
					if(n === 'a') {
						const b = valueOf('b');
						return b >= 2 ? valueOf('c') : b;
					}
					return Math.min(n === 'b' ? 2 : 3, valueOf('a') + 1);
				},
				equals:    (a, b) => a === b,
				initial:   () => 0,
				rounds:    10,
				exhausted: () => -1
			});
			assert.deepStrictEqual([solver.of('a'), solver.of('b'), solver.of('c')], [3, 2, 3]);
			assert.strictEqual(asked.filter(n => n === 'c').length, 4);
		});

		test.each([
			['chain', 5000, { n4999: ['end'] }, true],
			['cycle', 5000, { n4999: ['n0'] }, false],
			['short cycle at the end of a chain', 5000, { n4999: ['n4900'] }, true]
		] as const)('needs no deep stack for a long %s', (_, length, last: Graph, expected) => {
			const { solver } = allEnd({ ...Object.fromEntries(Array.from({ length }, (_, i) => [`n${i}`, [`n${i + 1}`]])), ...last });
			assert.strictEqual(solver.of('n0'), expected);
		});

		test('gives up once the rounds are spent', () => {
			let n = 0;
			const solver = new DemandSolver<string, number>({
				transfer:  (node, valueOf) => valueOf(node) + ++n,
				equals:    (a, b) => a === b,
				initial:   () => 0,
				rounds:    3,
				exhausted: () => -1
			});
			assert.strictEqual(solver.of('x'), -1);
		});
	});

	describe('WalkMemo', () => {
		const states = 40;
		/* the ends a walk from `start` finds, asked for afresh */
		function reached(successors: ReadonlyMap<number, ReadonlySet<number>>, start: number): number[] {
			const seen = new Set([start]);
			seen.forEach(at => successors.get(at)?.forEach(to => seen.add(to)));
			return [...seen].filter(at => at % 10 === 8).sort((a, b) => a - b);
		}

		test.each([[false], [true]])('grows the summaries as the graph changes (edges removed: %s)', removes => {
			const walks = new WalkMemo();
			const successors = new Map<number, Set<number>>();
			for(let i = 0; i < states / 2; i++) {
				walks.numberOf(i);
				successors.set(2 * i, new Set());
			}
			let seed = 7;
			const random = () => 2 * ((seed = (seed * 48271) % 2147483647) % (states / 2));
			for(let step = 0; step < 300; step++) {
				const from = random();
				const to = successors.get(from) as Set<number>;
				if(removes && to.size > 1) {
					to.delete([...to][0]);
				}
				to.add(random());
				walks.changed(from / 2, EdgeType.Reads);
				const start = random();
				const found = [...walks.endsFrom(start, at => [...successors.get(at) ?? []], at => at % 10 === 8 ? at : undefined)].map(Number).sort((a, b) => a - b);
				if(removes) {
					/* what only removed edges led to may still count */
					assert.includeMembers(found, reached(successors, start), `step ${step}`);
				} else {
					assert.deepStrictEqual(found, reached(successors, start), `step ${step}`);
				}
			}
		});
	});
});
