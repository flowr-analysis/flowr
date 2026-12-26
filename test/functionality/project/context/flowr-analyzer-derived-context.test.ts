import { afterEach, assert, describe, expect, test, vi } from 'vitest';
import { FlowrAnalyzerContext } from '../../../../src/project/context/flowr-analyzer-context';
import { FlowrConfig } from '../../../../src/config';
import { InvalidationEventType } from '../../../../src/project/cache/flowr-cache';

/* sequential, as one test replaces the global `WeakRef` */
describe.sequential('Derived context', () => {
	afterEach(() => vi.unstubAllGlobals());

	const key = {};
	const derivedOf = () => new FlowrAnalyzerContext(FlowrConfig.default()).derived;
	const asks = (derived: ReturnType<typeof derivedOf>, asked: unknown) => derived.derive(key, () => Promise.resolve({}), { asked });

	/** as if the garbage collector ran right away */
	function collectAtOnce() {
		vi.stubGlobal('WeakRef', class {
			public deref() {
				return undefined;
			}
		});
	}

	test('a value is computed once per key, also concurrently, until the analysis changes', async() => {
		const derived = derivedOf();
		let computed = 0;
		const compute = () => Promise.resolve(++computed);
		assert.deepStrictEqual(await Promise.all([derived.derive(key, compute), derived.derive(key, compute)]), [1, 1]);
		assert.strictEqual(await derived.derive({}, compute), 2);
		derived.receive({ type: InvalidationEventType.Full });
		assert.strictEqual(await derived.derive(key, compute), 3);
	});

	test('a failure is not kept', async() => {
		const derived = derivedOf();
		await expect(derived.derive(key, () => Promise.reject(new Error('fail')))).rejects.toThrow('fail');
		assert.strictEqual(await derived.derive(key, () => Promise.resolve(3)), 3);
	});

	test('a failed answer is not kept and reaches everyone who asked, but nobody else', async() => {
		const derived = derivedOf();
		const unhandled = vi.fn();
		process.on('unhandledRejection', unhandled);
		try {
			const fails = () => derived.derive(key, () => Promise.reject<object>(new Error('fail')), { asked: 1 });
			await expect(fails()).rejects.toThrow('fail');
			await Promise.all([expect(fails()).rejects.toThrow('fail'), expect(asks(derived, 1)).rejects.toThrow('fail')]);
			assert.deepStrictEqual(await asks(derived, 1), {});
			await new Promise(resolve => setTimeout(resolve, 0));
			expect(unhandled).not.toHaveBeenCalled();
		} finally {
			process.off('unhandledRejection', unhandled);
		}
	});

	test('answers are shared by what is asked', async() => {
		const derived = derivedOf();
		const answer = await asks(derived, { a: [1] });
		assert.strictEqual(await asks(derived, { a: [1] }), answer);
		assert.notStrictEqual(await asks(derived, { a: [2] }), answer);
		assert.notStrictEqual(await derived.derive({}, () => Promise.resolve({}), { asked: { a: [1] } }), answer);
		derived.reset();
		assert.notStrictEqual(await asks(derived, { a: [1] }), answer);
	});

	test('an answer nobody uses any more is worked out again', async() => {
		collectAtOnce();
		const derived = derivedOf();
		assert.notStrictEqual(await asks(derived, 1), await asks(derived, 1));
	});

	test('only so many answers are remembered', async() => {
		const derived = derivedOf();
		const answer = await asks(derived, 'first');
		for(let i = 0; i < 200; i++) {
			await asks(derived, i);
		}
		assert.notStrictEqual(await asks(derived, 'first'), answer);
	});
});
