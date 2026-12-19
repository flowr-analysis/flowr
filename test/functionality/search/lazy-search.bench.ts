import { describe } from 'vitest';
import { withTreeSitter } from '../_helper/shell';
import { benchmarkLazySearch } from '../_helper/search';
import { FlowrSearchGenerator as Q } from '../../../src/search/flowr-search-builder';
import { FlowrFilter } from '../../../src/search/flowr-search-filters';
import { Enrichment } from '../../../src/search/search-executor/search-enrichers';
import { VertexType } from '../../../src';
import { DefaultBuiltinConfig } from '../../../src/dataflow/environments/default-builtin-config';
import { functionFinderUtil } from '../../../src/linter/rules/function-finder-util';
import { computeReadFunctions } from '../../../src/queries/catalog/dependencies-query/function-info/read-functions';
import { computeWriteFunctions } from '../../../src/queries/catalog/dependencies-query/function-info/write-functions';
import { Mapper } from '../../../src/search/search-executor/search-mappers';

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
	const realisticBlock = `
sum <- 0
product <- 1
w <- 7
N <- 10

read.csv("file.csv")

for (i in 1:(N-1)) {
  sum <- sum + i + w
  product <- product * i
}

cat("Sum:", sum, "\\n")
cat("Product:", product, "\\n")

write.table(data.frame(), file="table.txt")
`;

	const fanOutCode = `
if (cond) {
  f <- function(a) a + 1
} else if (other) {
  f <- function(a) a + 2
} else {
  f <- function(a) a + 3
}
` + 'f(1)\ng(2)\n'.repeat(2500);

	describe('real-world complex search', () => {
		const functions = computeReadFunctions(DefaultBuiltinConfig)
			.concat(computeWriteFunctions(DefaultBuiltinConfig))
			.map(f => f.name);

		benchmarkLazySearch(
			'functionFinderUtil (1000x block)',
			parser,
			realisticBlock.repeat(1000),
			functionFinderUtil.createSearch(functions)
		);

		benchmarkLazySearch(
			'fan-out flatMap -> filter -> unique',
			parser,
			fanOutCode,
			Q.var('f')
				.filter(FlowrFilter.DropEmptyArguments)
				.with(Enrichment.CallTargets)
				.map(Mapper.Enrichment, Enrichment.CallTargets)
				.filter(FlowrFilter.DropEmptyArguments)
				.unique()
		);

		benchmarkLazySearch(
			'merge + multi-filter + unique',
			parser,
			realisticBlock.repeat(1500),
			Q.var('sum')
				.merge(Q.var('product'))
				.filter(FlowrFilter.DropEmptyArguments)
				.filter(VertexType.VariableDefinition)
				.unique()
		);
	});
}));