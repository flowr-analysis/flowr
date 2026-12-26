import { assert, describe, test } from 'vitest';
import { prepareStack } from '../../../src/util/assert';

describe('prepareStack', () => {
	const cleaned = (frame: string) => prepareStack(`Error: x\n    at one\n    at two\n${frame}`);

	test.each([
		['    at guard (/home/me/my flowr/src/util/assert.ts:1:2)', '    at guard (<>/src/util/assert.ts:1:2)'],
		['    at /home/me/flowr/src/r-bridge/retriever.ts:1:2', '    at <>/src/r-bridge/retriever.ts:1:2'],
		['    at async file:///home/me/flowr/src/a.ts:1:2', '    at async <>/src/a.ts:1:2'],
		['    at f (C:\\Users\\me\\flowr\\src\\a.ts:1:2)', '    at f (<>/src\\a.ts:1:2)'],
		['    at g (/home/me/node_modules/x/lib/y.js:1:2)', '    at g (<>/node_modules/x/lib/y.js:1:2)'],
		['    at process.processTicksAndRejections (node:internal/process/task_queues:1:2)', '    at process.processTicksAndRejections (node:internal/process/task_queues:1:2)']
	])('%s', (frame, expected) => {
		assert.strictEqual(cleaned(frame), expected);
	});
});
