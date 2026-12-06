import { describe } from 'vitest';
import { withTreeSitter } from '../_helper/shell';
import { benchmarkLazySearch } from '../_helper/search';
import { FlowrSearchGenerator as Q } from '../../../src/search/flowr-search-builder';
import { FlowrFilter } from '../../../src/search/flowr-search-filters';
import { Enrichment } from '../../../src/search/search-executor/search-enrichers';

describe('lazy evaluation', withTreeSitter(parser => {
	describe('size sweep', () => { 
		for(const lines of [10, 50, 400, 2500, 10000]) {
			benchmarkLazySearch(
				`${lines} lines`,
				parser,
				'x <- 1\n'.repeat(lines),
				Q.get({ filePathRegex: '^$', name: 'x' })
					.filter(FlowrFilter.DropEmptyArguments)
					.unique()
					.first()
			);
		}
	});

	benchmarkLazySearch(
		'400 lines',
		parser,
		'x <- 1\n'.repeat(400) + 'fin <- 0',
		Q.all().unique(),
		Q.get({ name: 'fin' }).unique(),
		Q.all().filter(FlowrFilter.DropEmptyArguments).first(),
		Q.all().filter(FlowrFilter.DropEmptyArguments).take(10)
	);

	benchmarkLazySearch(
		'100 lines',
		parser,
		'f(1)\n'.repeat(100),
		Q.all().with(Enrichment.CallTargets)
	);
}));