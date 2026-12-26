import type { FlowrSearchGeneratorNode, GeneratorNames } from '../search-executor/search-generators';
import type { FlowrSearchTransformerNode, TransformerNames } from '../search-executor/search-transformer';
import type { FlowrSearch } from '../flowr-search-builder';
import type { FlowrSearchElement, FlowrSearchElements } from '../flowr-search';

/** Optimizations are currently not reflected in an update of the search object. */
export function optimize<
	Info,
	Generator extends GeneratorNames,
	Transformers extends TransformerNames[],
	ElementType extends FlowrSearchElements<Info, FlowrSearchElement<Info>[]>
>(generator: FlowrSearchGeneratorNode, search: readonly FlowrSearchTransformerNode[]): FlowrSearch<Info, Generator, Transformers, ElementType> {
	/* no optimization enables another one, so each has to run only once */
	return { generator: dropAnyNameRegex(generator), search: selectWithSingleCanBeIndex(dropDuplicateNoops(search)) };
}

/*
 * Ideas:
 * Replace .tail().last() with .last()
 * Replace .take(1) with '.first()'
 * Remove duplicate indices in a .select
 * Provide unification step after merge (id based)
 * Install caches if sorting is required multiple times (especially for repeated use of generators)
 */
const noopTransformers = new Set(['first', 'last']);
/* yes we could optimize something like first, last, first too, but why bother :D*/
function dropDuplicateNoops(transformers: readonly FlowrSearchTransformerNode[]): FlowrSearchTransformerNode[]  {
	const newTransformers = [];
	let lastTransformer: FlowrSearchTransformerNode | undefined;
	for(const transformer of transformers) {
		if(lastTransformer === undefined || lastTransformer.name !== transformer.name || !noopTransformers.has(transformer.name)) {
			newTransformers.push(transformer);
		}
		lastTransformer = transformer;
	}
	return newTransformers;
}

function selectWithSingleCanBeIndex(transformers: FlowrSearchTransformerNode[]): FlowrSearchTransformerNode[]  {
	return transformers.map(transformer => {
		if(transformer.name === 'select' && transformer.args.select.length === 1) {
			return { ...transformer, name: 'index', args: { index: transformer.args.select[0] } };
		}
		return transformer;
	});
}

function dropAnyNameRegex(generator: FlowrSearchGeneratorNode): FlowrSearchGeneratorNode {
	if(generator.name !== 'get' || !generator.args.filter.nameIsRegex) {
		return generator;
	}
	if(generator.args.filter.name === '.*') {
		return { ...generator, args: { ...generator.args, filter: { ...generator.args.filter, name: undefined, nameIsRegex: undefined } } };
	}
	return generator;
}
