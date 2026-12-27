// @vitest-environment jsdom
import { assert, describe, test } from 'vitest';
import { Dom } from '../../../scripts/page-lib/dom';

describe('Page addresses', () => {
	const page = 'https://flowr-analysis.github.io/flowr/playground/index.html';

	test.each([
		['https://example.org/a?b#c', 'https://example.org/a?b#c'],
		['../sigdb/?q=filter', 'https://flowr-analysis.github.io/flowr/sigdb/?q=filter']
	])('%s is a page', (address, expected) => {
		assert.strictEqual(Dom.pageAddress(address, page)?.href, expected);
	});

	test('a page opened from disk reaches its neighbors', () => {
		assert.strictEqual(Dom.pageAddress('../sigdb/', 'file:///flowr/playground/index.html')?.href, 'file:///flowr/sigdb/');
	});

	const runsCode = [
		'javascript:alert(1)',
		' JavaScript:alert(1)',
		'java\nscript:alert(1)',
		'data:text/html,<script>alert(1)</script>',
		'vbscript:x',
		'http://['
	];

	test.each(runsCode)('%j is none', address => {
		assert.isUndefined(Dom.pageAddress(address, page));
	});

	test.each([...runsCode, '', undefined])('%j never becomes the address of a link', address => {
		assert.isNull(Dom.link(undefined, 'x', address).getAttribute('href'));
	});

	test('only a link to another page opens a new tab', () => {
		for(const [address, target] of [
			['?q=filter', ''],
			['#', ''],
			['#other', '_blank'],
			['../sigdb/', '_blank'],
			['https://example.org', '_blank']
		]) {
			const link = Dom.link(undefined, 'x', address);
			assert.strictEqual(link.target, target, address);
			assert.strictEqual(link.rel, target === '' ? '' : 'noopener', address);
		}
	});
});
