import type { FlowrSearchElement, FlowrSearchElements, FlowrSearchTransformerNodeBase } from '../flowr-search';
import type { LastOfArray, TailOfArray, Tail3TypesOrUndefined } from '../../util/collections/arrays';
import { type FlowrFilterExpression, prepareFilter } from '../flowr-search-filters';
import { DefaultFlowrSearchOptions, type FlowrSearchGeneratorNode, type FlowrSearchOptions } from './search-generators';
import { runSearch } from '../flowr-search-executor';
import type { FlowrSearch } from '../flowr-search-builder';
import type { ParentInformation } from '../../r-bridge/lang-4.x/ast/model/processing/decorate';
import { isNotUndefined } from '../../util/assert';
import { type Enrichment, type EnrichmentElementArguments, enrichElement } from './search-enrichers';
import { type Mapper, type MapperArguments, map } from './search-mappers';
import type { ReadonlyFlowrAnalysisProvider } from '../../project/flowr-analyzer';
import type { NodeId } from '../../r-bridge/lang-4.x/ast/model/processing/node-id';

/** This is a union of all possible transformer node types */
export type FlowrSearchTransformerNode = {
	[K in TransformerNames]:
	FlowrSearchTransformerNodeBase<K,
		Tail3TypesOrUndefined<Parameters<typeof transformers[K]>>
	>
}[TransformerNames];

export type TransformerNames = keyof typeof transformers;

export type GetOutputOfTransformer<Name extends TransformerNames> = ReturnType<typeof transformers[Name]>;

/** All supported generators! */
export const transformers = {
	first:  getFirst,
	last:   getLast,
	index:  getIndex,
	tail:   getTail,
	take:   getTake,
	skip:   getSkip,
	filter: getFilter,
	merge:  getMerge,
	unique: getUnique,
	select: getSelect,
	with:   getWith,
	map:    getMap
} as const;

/** Runs the search-api transformer described by the given node */
export function runTransformer(node: FlowrSearchTransformerNode, input: ReadonlyFlowrAnalysisProvider, elements: FlowrSearchElements<ParentInformation>, options: FlowrSearchOptions = DefaultFlowrSearchOptions): FlowrSearchElements<ParentInformation> | Promise<FlowrSearchElements<ParentInformation>> {
	if(!transformers[node.name]) {
		throw new Error(`Unknown transformer: ${node.name}`);
	}
	return (transformers[node.name] as (input: ReadonlyFlowrAnalysisProvider, elements: FlowrSearchElements<ParentInformation>, options: FlowrSearchOptions, args: typeof node.args) => FlowrSearchElements<ParentInformation> | Promise<FlowrSearchElements<ParentInformation>>)(input, elements, options, node.args);
}

function compareByLocation({ node: a }: FlowrSearchElement<ParentInformation>, { node: b }: FlowrSearchElement<ParentInformation>): number {
	if(a.location && b.location) {
		return a.location[0] - b.location[0] || a.location[1] - b.location[1];
	} else if(a.location) {
		return -1;
	}

	return b.location ? 1 : 0;
}

/** The element `keep` prefers over every other, `undefined` for an empty set. */
function pickByLocation(elements: Iterable<FlowrSearchElement<ParentInformation>>, keep: (comparison: number) => boolean): FlowrSearchElement<ParentInformation> | undefined {
	let acc: FlowrSearchElement<ParentInformation> | undefined;
	for(const cur of elements) {
		if(acc === undefined || !keep(compareByLocation(acc, cur))) {
			acc = cur;
		}
	}
	return acc;
}

function takeByLocation(
	elements: Iterable<FlowrSearchElement<ParentInformation>>,
	count: number
): FlowrSearchElement<ParentInformation>[] {
	const top: FlowrSearchElement<ParentInformation>[] = [];
	for(const cur of elements) {
		let l = top.length;
		if(l === count && compareByLocation(cur, top[count - 1]) >= 0) {
			continue;
		}
		while(l > 0 && compareByLocation(cur, top[l - 1]) < 0) {
			l--;
		}
		top.splice(l, 0, cur);
		if(top.length > count) {
			top.pop();
		}
	}
	return top;
}

function getFirstByLocation(elements: Iterable<FlowrSearchElement<ParentInformation>>): FlowrSearchElement<ParentInformation> | undefined {
	return pickByLocation(elements, comparison => comparison < 0);
}

/* later we can add something like sort partially to get the first k elements */
function sortFully(elements: FlowrSearchElement<ParentInformation>[]): FlowrSearchElement<ParentInformation>[] {
	return elements.sort(compareByLocation);
}

function getLastByLocation(elements: Iterable<FlowrSearchElement<ParentInformation>>): FlowrSearchElement<ParentInformation> | undefined {
	return pickByLocation(elements, comparison => comparison > 0);
}

/** wraps the picked element, dropping it if there is none (e.g., when picking from an empty set) */
function asSingleton(element: FlowrSearchElement<ParentInformation> | undefined): FlowrSearchElement<ParentInformation>[] {
	return element === undefined ? [] : [element];
}

/** If we already have no more elements, cascade will not add any but keep the empty elements, otherwise it will now be NewElements */
type CascadeEmpty<Elements extends FlowrSearchElement<ParentInformation>[], NewElements extends FlowrSearchElement<ParentInformation>[]> =
	Elements extends [] ? FlowrSearchElements<ParentInformation, []> : FlowrSearchElements<ParentInformation, NewElements>;

function getFirst<Elements extends FlowrSearchElement<ParentInformation>[], FSE extends FlowrSearchElements<ParentInformation, Elements>>(
	data: ReadonlyFlowrAnalysisProvider, elements: FSE
): CascadeEmpty<Elements, [Elements[0]]> {
	return elements.reduceToElement(getFirstByLocation) as unknown as CascadeEmpty<Elements, [Elements[0]]>;
}

function getLast<Elements extends FlowrSearchElement<ParentInformation>[], FSE extends FlowrSearchElements<ParentInformation, Elements>>(
	data: ReadonlyFlowrAnalysisProvider, elements: FSE): CascadeEmpty<Elements, [LastOfArray<Elements>]> {
	return elements.reduceToElement(getLastByLocation) as unknown as CascadeEmpty<Elements, [LastOfArray<Elements>]>;
}

function getIndex<Elements extends FlowrSearchElement<ParentInformation>[], FSE extends FlowrSearchElements<ParentInformation, Elements>>(
	data: ReadonlyFlowrAnalysisProvider, elements: FSE, _options: FlowrSearchOptions = DefaultFlowrSearchOptions, { index }: { index: number }): CascadeEmpty<Elements, [Elements[number]]> {
	return elements.mutate(e => asSingleton(sortFully(e)[index]) as Elements) as unknown as CascadeEmpty<Elements, [Elements[number]]>;
}

function getSelect<Elements extends FlowrSearchElement<ParentInformation>[], FSE extends FlowrSearchElements<ParentInformation, Elements>>(
	data: ReadonlyFlowrAnalysisProvider, elements: FSE, _options: FlowrSearchOptions = DefaultFlowrSearchOptions, { select }: { select: number[] }): CascadeEmpty<Elements, Elements> {
	return elements.mutate(e => {
		sortFully(e);
		return select.map(i => e[i]).filter(isNotUndefined) as Elements;
	}) as unknown as CascadeEmpty<Elements, Elements>;
}

function getTail<Elements extends FlowrSearchElement<ParentInformation>[], FSE extends FlowrSearchElements<ParentInformation, Elements>>(
	data: ReadonlyFlowrAnalysisProvider, elements: FSE): CascadeEmpty<Elements, TailOfArray<Elements>> {
	return elements.mutate(e => {
		const first = getFirstByLocation(e);
		return e.filter(el => el !== first) as Elements;
	}) as unknown as CascadeEmpty<Elements, TailOfArray<Elements>>;
}

function getTake<Elements extends FlowrSearchElement<ParentInformation>[], FSE extends FlowrSearchElements<ParentInformation, Elements>>(
	data: ReadonlyFlowrAnalysisProvider, elements: FSE, _options: FlowrSearchOptions = DefaultFlowrSearchOptions, { count }: { count: number }): CascadeEmpty<Elements, TailOfArray<Elements>> {
	if(count > 0 && count <= 32) {
		return elements.transform(s => takeByLocation(s, count)) as unknown as CascadeEmpty<Elements, TailOfArray<Elements>>;
	}
	return elements.mutate(e => sortFully(e).slice(0, count) as Elements) as unknown as CascadeEmpty<Elements, TailOfArray<Elements>>;
}

function getSkip<Elements extends FlowrSearchElement<ParentInformation>[], FSE extends FlowrSearchElements<ParentInformation, Elements>>(
	data: ReadonlyFlowrAnalysisProvider, elements: FSE, _options: FlowrSearchOptions = DefaultFlowrSearchOptions, { count }: { count: number }): CascadeEmpty<Elements, TailOfArray<Elements>> {
	return elements.mutate(e => sortFully(e).slice(count) as Elements) as unknown as CascadeEmpty<Elements, TailOfArray<Elements>>;
}

async function getFilter<Elements extends FlowrSearchElement<ParentInformation>[], FSE extends FlowrSearchElements<ParentInformation, Elements>>(
	data: ReadonlyFlowrAnalysisProvider, elements: FSE, _options: FlowrSearchOptions = DefaultFlowrSearchOptions, { filter }: {
		filter: FlowrFilterExpression
	}): Promise<CascadeEmpty<Elements, Elements | []>> {
	const dataflow = await data.dataflow();
	// neither depends on the element, so build them once rather than n times
	const test = prepareFilter(filter);
	const shared = { dataflow };
	return elements.transform(s => s.filter(e => test(e, shared))) as unknown as CascadeEmpty<Elements, Elements | []>;
}

async function getWith<Elements extends FlowrSearchElement<ParentInformation>[], FSE extends FlowrSearchElements<ParentInformation, Elements>>(
	input: ReadonlyFlowrAnalysisProvider, elements: FSE, _options: FlowrSearchOptions = DefaultFlowrSearchOptions, { info, args }: {
		info:  Enrichment,
		args?: EnrichmentElementArguments<Enrichment>
	}): Promise<FlowrSearchElements<ParentInformation, FlowrSearchElement<ParentInformation>[]>> {

	return (await elements.enrich(input, info, args)).mutate(
		async s => await Promise.all(s.map(e => enrichElement(e, elements, input, info, args))) as Elements
	);
}

function getMap<Elements extends FlowrSearchElement<ParentInformation>[], FSE extends FlowrSearchElements<ParentInformation, Elements>>(
	data: ReadonlyFlowrAnalysisProvider, elements: FSE, _options: FlowrSearchOptions = DefaultFlowrSearchOptions, { mapper, args }: { mapper: Mapper, args: MapperArguments<Mapper> }): FlowrSearchElements<ParentInformation, Elements> {
	return elements.transform(s => s.flatMap(e => map(e, data, mapper, args)));
}

async function getMerge<Elements extends FlowrSearchElement<ParentInformation>[], FSE extends FlowrSearchElements<ParentInformation, Elements>>(
	/* search has to be unknown because it is a recursive type */
	data: ReadonlyFlowrAnalysisProvider,
	elements: FSE,
	options: FlowrSearchOptions = DefaultFlowrSearchOptions,
	other: {
		search:    unknown[],
		generator: FlowrSearchGeneratorNode
	}): Promise<FlowrSearchElements<ParentInformation, FlowrSearchElement<ParentInformation>[]>> {
	const resultOther = await runSearch(other as FlowrSearch, data, options);
	return elements.addAll(resultOther.asIterable());
}

function getUnique<Elements extends FlowrSearchElement<ParentInformation>[], FSE extends FlowrSearchElements<ParentInformation, Elements>>(data: ReadonlyFlowrAnalysisProvider, elements: FSE): CascadeEmpty<Elements, Elements> {
	const seen = new Set<NodeId>();
	return elements.transform(s => s.filter(e => {
		const id = e.node.info.id;
		if(seen.has(id)) {
			return false;
		}
		seen.add(id);
		return true;
	})) as unknown as CascadeEmpty<Elements, Elements>;
}
