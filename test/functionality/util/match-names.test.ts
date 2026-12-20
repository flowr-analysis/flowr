import { describe, expect, test } from 'vitest';
import { matchByPrefixOrSubsequence } from '../../../src/util/text/strings';

describe('matchByPrefixOrSubsequence', () => {
	const names = ['@ambient-access', '@inspect-entity', '@config', '@inspect-exceptions'];
	test.each([
		['a prefix wins',                    '@in',      ['@inspect-entity', '@inspect-exceptions']],
		['then the start of a word',         '@ent',     ['@inspect-entity']],
		['then one piece',                   'bien',     ['@ambient-access']],
		['then the letters in order',        '@cfg',     ['@config']],
		['whatever the case',                '@ENT',     ['@inspect-entity']],
		['nothing typed keeps all',          '',         names],
		['only a sigil keeps all',           '@',        names],
		['what is typed in full is left out', '@config', []],
		['special characters are literal',   '@.*',      []]
	] as [string, string, string[]][])('%s', (_, needle, expected) => {
		expect(matchByPrefixOrSubsequence(names, needle)).toEqual(expected);
	});

	test('candidates that are no strings match by their text', () => {
		const graphs = [['cfg', 'control flow'], ['call', 'calls']] as const;
		expect(matchByPrefixOrSubsequence(graphs, 'flow', g => g.join(' '))).toEqual([graphs[0]]);
	});
});
