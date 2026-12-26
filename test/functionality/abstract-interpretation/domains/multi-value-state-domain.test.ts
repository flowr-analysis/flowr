import { assert, describe, test } from 'vitest';
import { IntervalDomain } from '../../../../src/abstract-interpretation/domains/interval-domain';
import { MultiValueStateDomain } from '../../../../src/abstract-interpretation/domains/multi-value-state-domain';

describe('Multi-Value State Domain', () => {
	test('a node that lost its value of one domain is no entry of it', () => {
		const state = new MultiValueStateDomain<{ a?: IntervalDomain, b?: IntervalDomain }>(new Map(), { a: IntervalDomain.top(), b: IntervalDomain.top() });
		state.setValue(1, 'a', IntervalDomain.from(1));
		state.setValue(1, 'b', IntervalDomain.from(2));
		state.setValue(2, 'a', IntervalDomain.from(3));
		state.removeValue(1, 'a');
		assert.deepStrictEqual(state.entries('a').map(([id]) => id), [2]);
		assert.deepStrictEqual(state.entries('b').map(([id]) => id), [1]);
	});
});
