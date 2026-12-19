import { type FlowrSearchElement, type FlowrSearchGeneratorNodeBase, type FlowrSearchGetFilter, FlowrSearchElements } from '../flowr-search';
import type { ParentInformation, RNodeWithParent } from '../../r-bridge/lang-4.x/ast/model/processing/decorate';
import { SlicingCriterion, type SlicingCriteria } from '../../slicing/criterion/parse';
import { NodeId } from '../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { guard, isNotUndefined } from '../../util/assert';
import { SourceRange } from '../../util/range';
import { type Query, type QueryResults, type SupportedQuery, executeQueries, SupportedQueries, executeQueriesOfSameType } from '../../queries/query';
import type { BaseQueryResult } from '../../queries/base-query-format';
import type { LintingResultCertainty } from '../../linter/linter-format';
import type { RNode } from '../../r-bridge/lang-4.x/ast/model/model';
import { enrichElement, Enrichment } from './search-enrichers';
import type { ReadonlyFlowrAnalysisProvider } from '../../project/flowr-analyzer';
import type { TreeSitterInfo } from '../../r-bridge/lang-4.x/tree-sitter/tree-sitter-normalize';
import { searchLogger } from '../search-logger';
import type TreeSitter from 'web-tree-sitter';
import { RProject } from '../../r-bridge/lang-4.x/ast/model/nodes/r-project';
import { ParserName } from '../../r-bridge/parser';
import type { Tail2TypesOrUndefined } from '../../util/collections/arrays';
import type { Sequence } from '../../util/collections/iterables';

const DefaultThreshold = 2500;

export interface FlowrSearchOptions {
	/** minimum requirement of elements to be lazy */
	readonly lazyThreshold?: number;
}

export const DefaultFlowrSearchOptions: Required<FlowrSearchOptions> = {
	lazyThreshold: DefaultThreshold
};

/** This is a union of all possible generator node types */
export type FlowrSearchGeneratorNode = {
	[K in GeneratorNames]:
	FlowrSearchGeneratorNodeBase<K,
		Tail2TypesOrUndefined<Parameters<typeof generators[K]>>
	>
}[GeneratorNames];

export type GeneratorNames = keyof typeof generators;

/** All supported generators! */
export const generators = {
	all:          generateAll,
	get:          generateGet,
	criterion:    generateCriterion,
	from:         generateFrom,
	'from-query': generateFromQuery,
	syntax:       generateSyntax
} as const;

async function generateAll(data: ReadonlyFlowrAnalysisProvider, options: FlowrSearchOptions = DefaultFlowrSearchOptions): Promise<FlowrSearchElements<ParentInformation>> {
	return new FlowrSearchElements((await getAllNodes(data, options)).map(node => ({ node })));
}

async function getAllNodes(data: ReadonlyFlowrAnalysisProvider, options: FlowrSearchOptions = DefaultFlowrSearchOptions): Promise<Sequence<RNodeWithParent>> {
	const normalize = await data.normalize();
	const threshold = options?.lazyThreshold ?? DefaultThreshold;
	// the id map holds some nodes under more than one id, so dedup
	if(normalize.idMap.size > threshold) {
		const seen = new Set<NodeId>();
		return normalize.idMap.values().filter(n => {
			const id = n.info.id;
			if(seen.has(id)) {
				return false;
			}
			seen.add(id);
			return true;
		});
	} else {
		const seen = new Set<NodeId>();
		const result: RNodeWithParent[] = [];
		for(const n of normalize.idMap.values()) {
			const id = n.info.id;
			if(!seen.has(id)) {
				seen.add(id);
				result.push(n);
			}
		}
		return result;
	}
}

async function generateGet(input: ReadonlyFlowrAnalysisProvider, options: FlowrSearchOptions = DefaultFlowrSearchOptions, { filter: { line, column, id, name, nameIsRegex, filePathRegex, fuzzy, innermostOnly } }: { filter: FlowrSearchGetFilter }): Promise<FlowrSearchElements<ParentInformation>> {
	const normalize = await input.normalize();

	if(line && line < 0) {
		guard(normalize.ast.files.length === 1, 'Currently, negative line numbers are only supported for single-file inputs');
		const maxLines = SourceRange.getEndLine(normalize.ast.files[0].root.info.fullRange) ??
			normalize.idMap.values().reduce(
				(maxLine, { location }) => location && location[2] > maxLine ? location[2] : maxLine,
				0
			);
		line = maxLines + line + 1;

	}

	if(!id && !fuzzy) {
		const threshold = options?.lazyThreshold ?? DefaultThreshold;
		const matches = createNodeMatcher({ line, column, name, nameIsRegex, filePathRegex });
		return new FlowrSearchElements(
			normalize.idMap.size > threshold
				? Iterator.from(filterNodesLazy(normalize.idMap.values(), matches))
				: filterNodesEager(normalize.idMap.values(), matches)
		);
	}

	let potentials: Sequence<RNodeWithParent> = id ?
		[normalize.idMap.get(id)].filter(isNotUndefined) :
		await getAllNodes(input, options);

	if(filePathRegex) {
		const filePathFilter = new RegExp(filePathRegex);
		potentials = potentials.filter(({ info }: RNodeWithParent) => filePathFilter.test(info.file ?? ''));
	}

	if(fuzzy) {
		guard(line, 'Fuzzy location matching requires line to be provided');
		potentials = SourceRange.nodesContaining(potentials, line, column);
		if(innermostOnly) {
			potentials = SourceRange.innermostNodes(Array.from(potentials));
		}
	} else if(line && column) {
		potentials = potentials.filter(({ location }: RNodeWithParent) => location?.[0] === line && location?.[1] === column);
	} else if(line) {
		potentials = potentials.filter(({ location }: RNodeWithParent) => location?.[0] === line);
	} else if(column) {
		potentials = potentials.filter(({ location }: RNodeWithParent) => location?.[1] === column);
	}
	if(nameIsRegex && name) {
		const nameFilter = new RegExp(name);
		potentials = potentials.filter(({ lexeme }: RNodeWithParent) => lexeme && nameFilter.test(lexeme));
	} else if(name) {
		potentials = potentials.filter(({ lexeme }: RNodeWithParent) => lexeme === name);
	}
	return new FlowrSearchElements(potentials.map(node => ({ node })));
}

function generateFrom(_input: ReadonlyFlowrAnalysisProvider, options: FlowrSearchOptions = DefaultFlowrSearchOptions, args: { from: FlowrSearchElement<ParentInformation> | FlowrSearchElement<ParentInformation>[] }): FlowrSearchElements<ParentInformation> {
	if(Array.isArray(args.from)) {
		const threshold = options?.lazyThreshold ?? DefaultThreshold;
		return new FlowrSearchElements(args.from.length > threshold ? Iterator.from(args.from) : args.from);
	}
	return new FlowrSearchElements([args.from]);
}

async function generateFromQuery(input: ReadonlyFlowrAnalysisProvider, _options: FlowrSearchOptions = DefaultFlowrSearchOptions, args: {
	from:       readonly Query[],
	certainty?: LintingResultCertainty
}): Promise<FlowrSearchElements<ParentInformation, FlowrSearchElement<ParentInformation>[]>> {
	/* one (non-virtual) query, the common case, skips the grouping of a batch */
	const [only] = args.from;
	const result = (args.from.length === 1 && only.type in SupportedQueries
		? { [only.type]: await executeQueriesOfSameType({ analyzer: input }, args.from), '.meta': { timing: 0 } }
		: await executeQueries({ analyzer: input }, args.from)) as QueryResults;

	// collect involved nodes
	const { idMap } = await input.normalize();
	const nodesByQuery = new Map<Query['type'], Set<FlowrSearchElement<ParentInformation>>>();
	for(const [query, content] of Object.entries(result)) {
		if(query === '.meta') {
			continue;
		}
		const nodes = new Set<FlowrSearchElement<ParentInformation>>();
		const queryDef = SupportedQueries[query as Query['type']] as SupportedQuery<Query['type']>;
		for(const id of (queryDef.flattenInvolvedNodes?.(content as BaseQueryResult, args.from, args.certainty) ?? [])) {
			const node = NodeId.nodeOf(id, idMap);
			if(node !== undefined) {
				nodes.add({ node });
			}
		}
		nodesByQuery.set(query as Query['type'], nodes);
	}

	// enrich elements with query data

	const nodearr = [...nodesByQuery];
	const elements = await new FlowrSearchElements(nodearr.flatMap(([_, nodes]) => Array.from(nodes)))
		.enrich(input, Enrichment.QueryData, { queries: result });
	return elements.mutate(s => Promise.all(s.map(async e => {
		const [query, _] = nodearr.find(([_, nodes]) => nodes.has(e)) as [Query['type'], Set<FlowrSearchElement<ParentInformation>>];
		return await enrichElement(e, elements, input, Enrichment.QueryData, { query });
	})));
}

async function generateSyntax(input: ReadonlyFlowrAnalysisProvider, options: FlowrSearchOptions = DefaultFlowrSearchOptions, args: { source: TreeSitter.Query | string, captures: readonly string[] }): Promise<FlowrSearchElements<ParentInformation, FlowrSearchElement<ParentInformation>[]>> {
	// if the user didn't specify a specific capture, we want to capture the outermost item
	if(!args.captures?.length) {
		guard(typeof args.source === 'string', `Cannot use default capture name for pre-compiled query ${JSON.stringify(args.source)}, specify captures explicitly`);
		const defaultCaptureName = 'defaultCapture';
		args.source += ` @${defaultCaptureName}`;
		args.captures = [defaultCaptureName];
	}
	// allow specifying capture names with or without the @ in front :)
	const captures = new Set<string>(args.captures.map(c => c.startsWith('@') ? c.slice(1) : c));

	const info = input.parserInformation();
	guard(info.name === ParserName.TreeSitter, 'treeSitterQuery can only be used with TreeSitterExecutor parsers!');
	const result = await info.treeSitterQuery(args.source);
	const relevant = result.filter(c => captures.has(c.name));

	if(!relevant.length) {
		searchLogger.debug(`empty tree-sitter query result for query ${JSON.stringify(args)}`);
		return new FlowrSearchElements([]);
	}

	const nodesByTreeSitterId = new Map<number, RNode<ParentInformation>>();
	RProject.visitAst((await input.normalize()).ast, node => {
		const treeSitterInfo = node.info as unknown as TreeSitterInfo;
		if(treeSitterInfo.tsId) {
			nodesByTreeSitterId.set(treeSitterInfo.tsId, node);
		} else {
			searchLogger.debug(`normalized ast node ${node.lexeme} with type ${node.type} does not have a tree-sitter id`);
		}
	});

	const ret: FlowrSearchElement<ParentInformation>[] = [];
	for(const capture of relevant) {
		const node = nodesByTreeSitterId.get(capture.node.id);
		if(node) {
			ret.push({ node });
		} else {
			searchLogger.debug(`tree-sitter node ${capture.node.id} with type ${capture.node.type} does not have a corresponding normalized ast node`);
		}
	}
	const threshold = options?.lazyThreshold ?? DefaultThreshold;
	return new FlowrSearchElements(ret.length > threshold ? Iterator.from(ret) : ret);
}

async function generateCriterion(input: ReadonlyFlowrAnalysisProvider, options: FlowrSearchOptions = DefaultFlowrSearchOptions, args: { criterion: SlicingCriteria }): Promise<FlowrSearchElements<ParentInformation>> {
	const threshold = options?.lazyThreshold ?? DefaultThreshold;
	const idMap = (await input.normalize()).idMap;
	const ret = args.criterion.map(c => ({ node: idMap.get(SlicingCriterion.parse(c, idMap)) as RNodeWithParent }));
	return new FlowrSearchElements(ret.length > threshold ? Iterator.from(ret) : ret);
}

/** Runs the search generator described by the given node */
export function runGenerator(node: FlowrSearchGeneratorNode, input: ReadonlyFlowrAnalysisProvider,  options: FlowrSearchOptions = DefaultFlowrSearchOptions): Promise<FlowrSearchElements<ParentInformation>> {
	if(!generators[node.name]) {
		throw new Error(`Unknown generator: ${node.name}`);
	}
	return (generators[node.name] as (input: ReadonlyFlowrAnalysisProvider, options: FlowrSearchOptions, args: typeof node.args) => Promise<FlowrSearchElements<ParentInformation>>)(input, options, node.args);
}



function createNodeMatcher(
	{ line, column, name, nameIsRegex, filePathRegex }: FlowrSearchGetFilter
): (node: RNodeWithParent) => boolean {
	const filePathFilter = filePathRegex ? new RegExp(filePathRegex) : undefined;
	const nameFilter = nameIsRegex && name ? new RegExp(name) : undefined;
	const exactName = !nameIsRegex ? name : undefined;

	return node => {
		if(line && SourceRange.getStartLine(node.location) !== line) {
			return false;
		}
		if(column && SourceRange.getStartColumn(node.location) !== column) {
			return false;
		}
		if(exactName && node.lexeme !== exactName) {
			return false;
		}
		if(filePathFilter && !filePathFilter.test(node.info.file ?? '')) {
			return false;
		}
		if(nameFilter && !(node.lexeme && nameFilter.test(node.lexeme))) {
			return false;
		}
		return true;
	};
}

function* filterNodesLazy(
	nodes: Iterable<RNodeWithParent>,
	matches: (node: RNodeWithParent) => boolean
): Generator<FlowrSearchElement<ParentInformation>> {
	const seen = new Set<NodeId>();
	for(const node of nodes) {
		if(!matches(node)) {
			continue;
		}
		const id = node.info.id;
		if(seen.has(id)) {
			continue;
		}
		seen.add(id);
		yield { node };
	}
}

function filterNodesEager(
	nodes: Iterable<RNodeWithParent>,
	matches: (node: RNodeWithParent) => boolean
): FlowrSearchElement<ParentInformation>[] {
	const seen = new Set<NodeId>();
	const result: FlowrSearchElement<ParentInformation>[] = [];
	for(const node of nodes) {
		if(!matches(node)) {
			continue;
		}
		const id = node.info.id;
		if(seen.has(id)) {
			continue;
		}
		seen.add(id);
		result.push({ node });
	}
	return result;
}