import { assert, describe, test } from 'vitest';
import { jsonReplacer, superBigJsonStringify } from '../../../src/util/json';

describe('Big JSON', () => {
	function sent(obj: unknown): { lines: string[], error?: unknown } {
		let all = '';
		let error: unknown;
		try {
			superBigJsonStringify(obj, '\n', s => {
				all += s;
			});
		} catch(e) {
			error = e;
		}
		return { lines: all.split('\n').slice(0, -1), error };
	}
	/* only the chunks replace the built-in environment, whose parent is itself */
	const builtIn: Record<string, unknown> = { builtInEnv: true };
	builtIn.parent = builtIn;

	test('an error keeps its message', () => {
		assert.strictEqual(JSON.stringify({ error: new Error('why') }, jsonReplacer), '{"error":"why"}');
	});

	test('what is sent in chunks is valid JSON', () => {
		const shared = { a: 1 };
		const { lines, error } = sent({ builtIn, big: 12n, 'a "key"': /"\d/, map: new Map([['x', undefined]]), twice: [shared, shared], text: 'l\n"' });
		assert.isUndefined(error);
		assert.deepStrictEqual(lines.map(l => JSON.parse(l) as unknown), [{
			builtIn: '<BuiltInEnvironment>', big: '12n', 'a "key"': '/"\\d/', map: [['x', null]], twice: [shared, shared], text: 'l\n"'
		}]);
	});

	test('a failure sends nothing if nothing was sent yet', () => {
		const circular: unknown[] = [];
		circular.push(circular);
		const { lines, error } = sent(circular);
		assert.instanceOf(error, TypeError);
		assert.isEmpty(lines);
	});

	test('a failure within closes the line, so the next message can be read', () => {
		const circular: unknown[] = ['x'.repeat(30_000)];
		circular.push(circular);
		const { lines, error } = sent(circular);
		assert.instanceOf(error, TypeError);
		assert.strictEqual(lines.length, 1);
	});

	test('a failure to send is not answered by sending again', () => {
		let calls = 0;
		assert.throws(() => superBigJsonStringify({ a: 1 }, '\n', () => {
			calls++;
			throw new Error('closed');
		}), 'closed');
		assert.strictEqual(calls, 1);
	});
});
