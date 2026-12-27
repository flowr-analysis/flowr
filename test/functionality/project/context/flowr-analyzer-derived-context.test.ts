import { assert, describe, expect, test, vi } from 'vitest';
import { FlowrAnalyzerContext } from '../../../../src/project/context/flowr-analyzer-context';
import { FlowrConfig } from '../../../../src/config';
import { InvalidationEventType } from '../../../../src/project/cache/flowr-cache';

describe('Derived context', () => {
	const key = {};
	const derivedOf = () => new FlowrAnalyzerContext(FlowrConfig.default()).derived;
	const asks = (derived: ReturnType<typeof derivedOf>, asked: unknown) => derived.derive(key, () => Promise.resolve({}), { asked });
	const invalidate = (derived: ReturnType<typeof derivedOf>) => derived.receive({ type: InvalidationEventType.Full });

	/** a computation which only answers once told to */
	function deferred<T>() {
		let resolve!: (value: T) => void;
		let reject!: (error: Error) => void;
		const promise = new Promise<T>((res, rej) => {
			resolve = res;
			reject = rej;
		});
		return { promise, resolve, reject };
	}

	/** runs `body` and fails if anything rejects without anyone handling it */
	async function handlesEveryRejection(body: () => Promise<void>) {
		const unhandled = vi.fn();
		process.on('unhandledRejection', unhandled);
		try {
			await body();
			await new Promise(resolve => setTimeout(resolve, 0));
			expect(unhandled).not.toHaveBeenCalled();
		} finally {
			process.off('unhandledRejection', unhandled);
		}
	}

	test('a value is computed once per key, also concurrently, until the analysis changes', async() => {
		const derived = derivedOf();
		let computed = 0;
		const compute = () => Promise.resolve(++computed);
		assert.deepStrictEqual(await Promise.all([derived.derive(key, compute), derived.derive(key, compute)]), [1, 1]);
		assert.strictEqual(derived.peek(key), 1);
		assert.strictEqual(await derived.derive({}, compute), 2);
		invalidate(derived);
		assert.isUndefined(derived.peek(key));
		assert.strictEqual(await derived.derive(key, compute), 3);
		assert.strictEqual(await derived.derive(key, compute, { anew: true }), 4);
		assert.strictEqual(await derived.derive(key, compute), 4);
	});

	test('a failure reaches everyone who asked, is not kept, and leaves nothing unhandled', async() => {
		const derived = derivedOf();
		await handlesEveryRejection(async() => {
			for(const asked of [undefined, 1]) {
				const running = deferred<object>();
				const askers = [1, 2].map(() => derived.derive(key, () => running.promise, { asked }));
				running.reject(new Error('fail'));
				await Promise.all(askers.map(a => expect(a).rejects.toThrow('fail')));
				assert.deepStrictEqual(await derived.derive(key, () => Promise.resolve({}), { asked }), {});
			}
			await expect(derived.derive({}, (): Promise<number> => {
				throw new Error('at once');
			})).rejects.toThrow('at once');
			await expect(derived.deriveEach({}, [1, 2], (): Promise<number[]> => {
				throw new Error('at once');
			})).rejects.toThrow('at once');
			await expect(derived.deriveEach({}, [1, 2], () => Promise.reject<number[]>(new Error('later')))).rejects.toThrow('later');
		});
	});

	test('who waits for a computation of someone else which fails tries on their own', async() => {
		const derived = derivedOf();
		await handlesEveryRejection(async() => {
			const running = deferred<number>();
			const first = derived.derive(key, () => running.promise, { asked: 1 });
			const second = derived.derive(key, () => Promise.resolve(2), { asked: 1 });
			running.reject(new Error('first'));
			await expect(first).rejects.toThrow('first');
			assert.strictEqual(await second, 2);
		});
	});

	test('what is asked while the analysis changes still answers its askers, but is not kept', async() => {
		const derived = derivedOf();
		await handlesEveryRejection(async() => {
			const running = deferred<number>();
			const old = derived.derive(key, () => running.promise);
			invalidate(derived);
			assert.strictEqual(await derived.derive(key, () => Promise.resolve(2)), 2);
			running.resolve(1);
			assert.strictEqual(await old, 1);
			assert.strictEqual(derived.peek(key), 2);

			const failing = deferred<number>();
			const stale = derived.derive(key, () => failing.promise, { asked: 1 });
			invalidate(derived);
			const fresh = derived.derive(key, () => Promise.resolve(3), { asked: 1 });
			failing.reject(new Error('old'));
			await expect(stale).rejects.toThrow('old');
			assert.strictEqual(await fresh, 3);
			assert.strictEqual(derived.peek(key, 1), 3);
		});
	});

	test('a result under gas pressure is not kept, and whoever waited for it computes its own', async() => {
		const context = new FlowrAnalyzerContext(FlowrConfig.default());
		const derived = context.derived;
		const running = deferred<undefined>();
		let computed = 0;
		const tight = context.gas.withGas({ x: { critical: 0 } }, () => derived.derive(key, async() => {
			await running.promise;
			context.gas.checkGas('x');
			return ++computed;
		}, { asked: 1 }));
		const other = derived.derive(key, () => Promise.resolve(100), { asked: 1 });
		running.resolve(undefined);
		assert.deepStrictEqual(await Promise.all([tight, other]), [1, 100]);
		assert.isUndefined(derived.peek(key, 1));
	});

	test.each([
		[{ a: /x/g, b: [1, 'a'] }, { b: [1, 'a'], a: /x/g }, true],
		[{ a: /x/g }, { a: /x/ }, false],
		[{ a: /x/ }, { a: /y/ }, false],
		[{ a: '/x/' }, { a: /x/ }, false],
		[['a', undefined], ['a'], false],
		[{ a: undefined }, {}, false],
		[{ a: 1 }, { a: '1' }, false],
		[[], {}, false],
		[NaN, NaN, true],
		[NaN, null, false],
		[new Map([[1, 2]]), new Map([[1, 2]]), false]
	])('%j and %j share an answer: %s', async(a, b, shared) => {
		const derived = derivedOf();
		const first = await asks(derived, a);
		assert.strictEqual(await asks(derived, b) === first, shared);
	});

	test('functions are told apart by identity, and what has a state of its own is never shared', async() => {
		const derived = derivedOf();
		const f = () => 1;
		const answer = await asks(derived, { f });
		assert.strictEqual(await asks(derived, { f }), answer);
		assert.notStrictEqual(await asks(derived, { f: () => 1 }), answer);
		const set = new Set([1]);
		assert.notStrictEqual(await asks(derived, set), await asks(derived, set));
	});

	test('the parts of a question are kept on their own', async() => {
		const derived = derivedOf();
		const computed: number[][] = [];
		const each = (parts: readonly number[]) => derived.deriveEach(key, parts, missing => {
			computed.push([...missing]);
			return Promise.resolve(missing.map(m => m * 10));
		});
		assert.deepStrictEqual(await Promise.all([each([1, 2]), each([2, 3])]), [[10, 20], [20, 30]]);
		assert.deepStrictEqual(await each([3, 1, 4]), [30, 10, 40]);
		assert.deepStrictEqual(computed, [[1, 2], [3], [4]]);
	});

	test('only so many answers are kept per key', async() => {
		const derived = derivedOf();
		const answer = await asks(derived, 'first');
		for(let i = 0; i < 64; i++) {
			await asks(derived, i);
		}
		assert.notStrictEqual(await asks(derived, 'first'), answer);
	});
});
