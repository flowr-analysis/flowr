import { assert, describe, test } from 'vitest';
import { pageAddress } from '../../../scripts/page-lib/dom';

describe('Page addresses', () => {
	const page = 'https://flowr-analysis.github.io/flowr/playground/index.html';

	test.each([
		['https://example.org/a?b#c', 'https://example.org/a?b#c'],
		['../sigdb/?q=filter', 'https://flowr-analysis.github.io/flowr/sigdb/?q=filter']
	])('%s is a page', (address, expected) => {
		assert.strictEqual(pageAddress(address, page), expected);
	});

	test('a page opened from disk reaches its neighbors', () => {
		assert.strictEqual(pageAddress('../sigdb/', 'file:///flowr/playground/index.html'), 'file:///flowr/sigdb/');
	});

	test.each(['javascript:alert(1)', ' JavaScript:alert(1)', 'java\nscript:alert(1)', 'data:text/html,<script>alert(1)</script>', 'vbscript:x', 'http://['])('%j is none', address => {
		assert.isUndefined(pageAddress(address, page));
	});
});
