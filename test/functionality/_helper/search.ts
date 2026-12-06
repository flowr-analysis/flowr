import { type TestLabel, decorateLabelContext } from './label';
import { assert, beforeAll, bench, describe, test } from 'vitest';
import { type NormalizedAst, type ParentInformation, deterministicCountingIdGenerator } from '../../../src/r-bridge/lang-4.x/ast/model/processing/decorate';
import { type FlowrSearchLike, getFlowrSearch } from '../../../src/search/flowr-search-builder';
import type { NodeId } from '../../../src/r-bridge/lang-4.x/ast/model/processing/node-id';
import { arrayEqual } from '../../../src/util/collections/arrays';
import { SlicingCriterion } from '../../../src/slicing/criterion/parse';
import { guard, isNotUndefined } from '../../../src/util/assert';
import { flowrSearchToAscii } from '../../../src/search/flowr-search-printer';
import type { FlowrSearchElement } from '../../../src/search/flowr-search';
import { type Enrichment, type EnrichmentElementContent, enrichmentContent } from '../../../src/search/search-executor/search-enrichers';
import type { KnownParser } from '../../../src/r-bridge/parser';
import type { FlowrAnalyzer } from '../../../src/project/flowr-analyzer';
import type { DataflowInformation } from '../../../src/dataflow/info';
import { Dataflow } from '../../../src/dataflow/graph/df-helper';
import { format } from 'util';
import type { RParseRequest } from '../../../src/r-bridge/retriever';
import { assumedPackagesOf } from './shell';
import { analyze } from './analyzer';
import { runSearch } from '../../../src/search/flowr-search-executor';
import type { FlowrSearchOptions } from '../../../src/search/search-executor/search-generators';

/** defines the lazy thresholds to test for, with undefined resulting in the default */
const SearchLazyThresholds: readonly (number | undefined)[] = [
	Number.POSITIVE_INFINITY, undefined, 10, 0
];

/**
 * Implementation of assertSearch that works with both string code and parse requests
 */
export function assertSearch(
	name: string | TestLabel,
	parser: KnownParser,
	codeOrRequests: string | readonly RParseRequest[],
	expected: readonly (NodeId | SlicingCriterion)[] | ((result: FlowrSearchElement<ParentInformation>[]) => boolean),
	...searches: FlowrSearchLike[]
) {
	const assumed = assumedPackagesOf(undefined);
	describe(decorateLabelContext(name, ['search']), () => {
		let analyzer: FlowrAnalyzer | undefined;
		let dataflow: DataflowInformation | undefined;
		let ast: NormalizedAst | undefined;

		beforeAll(async() => {
			analyzer = await analyze(parser, codeOrRequests, { getId: deterministicCountingIdGenerator(0), assumeLoaded: assumed });
			dataflow = await analyzer.dataflow();
			ast = await analyzer.normalize();
		});

		describe.each([true, false])('optimize %s', optimize => {
			test.each(searches)('%s', async search => {
				guard(isNotUndefined(analyzer), 'Analyzer must be defined');
				guard(isNotUndefined(dataflow), 'Dataflow must be defined');
				guard(isNotUndefined(ast), 'Normalized AST must be defined');
				search = getFlowrSearch(search, optimize);

				try {
					const expectedIds = Array.isArray(expected)
						? expected.map(id => {
							try {
								guard(isNotUndefined(ast), 'Normalized AST must be defined');
								return SlicingCriterion.parse(id as SlicingCriterion, ast.idMap);
							} catch{
								/* just keep it :D */
								return id as NodeId;
							}
						}).sort()
						: undefined;
					let nodeIds: NodeId[] | undefined;
					for(const lazyThreshold of SearchLazyThresholds) {
						const options = lazyThreshold === undefined ? undefined : { lazyThreshold };
						const result = (await runSearch(search, analyzer, options)).getElements();
						const resultIds = result.map(r => r.node.info.id);
						if(nodeIds === undefined) {
							nodeIds = resultIds;
						} else {
							assert.deepStrictEqual(
								resultIds,
								nodeIds,
								'Search results should be equal for different thresholds'
							);
						}
						if(expectedIds !== undefined) {
							assert(
								arrayEqual([...resultIds].sort(), expectedIds),
								`Expected search results to match. Wanted: [${expectedIds.join(', ')}], got: [${result.map(r => r.node.info.id).join(', ')}]`);
						} else {
							const expectedFunc = expected as (result: FlowrSearchElement<ParentInformation>[]) => boolean;
							assert(expectedFunc([...result]), `Expected search results ${JSON.stringify(result)} to match expected function`);
						}
					}
				} /* v8 ignore next 4 */ catch(e: unknown) {
					console.error('Dataflow-Graph', Dataflow.visualize.mermaid.url(dataflow));
					console.error('Search', flowrSearchToAscii(search));
					throw e;
				}
			});
		});
	});
}

/**
 * Modified version of {@link assertSearch} that benchmarks instead of comparing to an expected result.
 */
export function benchmarkSearch(
	name: string | TestLabel,
	parser: KnownParser,
	code: string,
	...searches: FlowrSearchLike[]
) {
	describe(decorateLabelContext(name, ['search']), async() => {
		// beforeAll is not supported when using bench atm :(
		const analyzer = await analyze(parser, code, { getId: deterministicCountingIdGenerator(0) });

		describe.each([true, false])('optimize %s', optimize => {
			for(const search of searches) {
				bench(format('%s', search), async() => {
					await analyzer.runSearch(getFlowrSearch(search, optimize));
				}, { throws: true });
			}
		});
	});
}

/**
 * checks whether the flowR search has the expected enrichments
 */
export function assertSearchEnrichment(
	name: string | TestLabel,
	parser: KnownParser,
	code: string,
	expectedEnrichments: readonly { [E in Enrichment]?: EnrichmentElementContent<E> }[],
	matchType: 'some' | 'every',
	...searches: FlowrSearchLike[]
) {
	assertSearch(name, parser, code, results => {
		for(const expected of expectedEnrichments) {
			for(const [enrichment, content] of Object.entries(expected)) {
				let any = false;
				for(const result of results) {
					try {
						assert.deepEqual(enrichmentContent(result, enrichment as Enrichment), content);
						any = true;
					} catch(e: unknown) {
						if(matchType === 'every') {
							throw e;
						}
					}
				}
				if(!any) {
					return false;
				}
			}
		}
		return true;
	}, ...searches);
}

const EagerOptions: FlowrSearchOptions = { lazyThreshold: Number.POSITIVE_INFINITY };
const LazyOptions: FlowrSearchOptions = { lazyThreshold: 0 };

/**
 * Benchmarks eager vs. lazy evaluation for the same search query.
 */
export function benchmarkLazySearch(
	name: string | TestLabel,
	parser: KnownParser,
	code: string,
	...searches: FlowrSearchLike[]
) {
	describe(decorateLabelContext(name, ['search']), async() => {
		const analyzer = await analyze(parser, code, { getId: deterministicCountingIdGenerator(0) });
		await analyzer.normalize();
		await analyzer.dataflow();

		for(const search of searches) {
			const built = getFlowrSearch(search, true);

			const register = () => {
				bench('eager search', async() => {
					(await runSearch(built, analyzer, EagerOptions)).getElements();
				}, { throws: true });

				bench('lazy search', async() => {
					(await runSearch(built, analyzer, LazyOptions)).getElements();
				}, { throws: true });
			}

			if(searches.length > 1) {
				describe(flowrSearchToAscii(built), register);
			} else {
				register();
			};
		}
	});
}