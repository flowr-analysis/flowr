import { assert, describe, test } from 'vitest';
import { UniquePriorityQueue } from '../../../src/util/collections/priority-queue';

describe('UniquePriorityQueue', () => {
	test('hands out the highest priority first, each once', () => {
		const queue = new UniquePriorityQueue<string>();
		for(const priority of [3, 9, 1, 9, 7, 2, 8, 3, 5]) {
			queue.push(priority, `p${priority}`);
		}
		assert.strictEqual(queue.size, 7);
		assert.deepStrictEqual(Array.from({ length: 8 }, () => queue.pop()), ['p9', 'p8', 'p7', 'p5', 'p3', 'p2', 'p1', undefined]);
	});
	test('takes a priority again once it was handed out', () => {
		const queue = new UniquePriorityQueue<string>();
		queue.push(1, 'a');
		assert.strictEqual(queue.pop(), 'a');
		queue.push(1, 'b');
		assert.strictEqual(queue.pop(), 'b');
	});
});
