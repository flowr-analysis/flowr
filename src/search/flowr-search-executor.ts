import { type FlowrSearch, type FlowrSearchLike, type SearchOutput, getFlowrSearch } from './flowr-search-builder';
import type { FlowrSearchElements } from './flowr-search';
import type { FlowrFilterExpression } from './flowr-search-filters';
import { runGenerator } from './search-executor/search-generators';
import { type FlowrSearchTransformerNode, runTransformer } from './search-executor/search-transformer';
import type { ParentInformation } from '../r-bridge/lang-4.x/ast/model/processing/decorate';
import type { ReadonlyFlowrAnalysisProvider } from '../project/flowr-analyzer';

export type GetSearchElements<S> = S extends FlowrSearch<infer _, infer _, infer _, infer Elements> ? Elements : never;

/** The filters the `steps` start with. */
function leadingFilters(steps: readonly FlowrSearchTransformerNode[]): FlowrFilterExpression[] {
	const filters: FlowrFilterExpression[] = [];
	for(const step of steps) {
		if(step.name !== 'filter') {
			break;
		}
		filters.push(step.args.filter);
	}
	return filters;
}

/** Run a search with the given search query and data. */
export async function runSearch<S extends FlowrSearchLike>(
	search: S,
	input: ReadonlyFlowrAnalysisProvider
): Promise<GetSearchElements<SearchOutput<S>>> {
	const { simplifySearches, filterEarly } = input.flowrConfig.optimize;
	const s = getFlowrSearch(search, simplifySearches);

	if(s.search.some(({ name }) => name === 'filter')) {
		/* calculating the dataflow adds nodes to the AST (e.g., those of sourced files),
		 * so what we find must not depend on whether it is there already */
		await input.dataflow();
	}
	const pushed = filterEarly && s.generator.name === 'all' ? leadingFilters(s.search) : [];
	let acc: FlowrSearchElements<ParentInformation> = await runGenerator(s.generator, input, pushed);

	for(const transformer of s.search.slice(pushed.length)) {
		acc = await runTransformer(transformer, input, acc);
	}

	return acc as GetSearchElements<SearchOutput<S>>;
}
