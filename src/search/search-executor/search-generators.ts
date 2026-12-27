import { type FlowrSearchElement, type FlowrSearchGeneratorNodeBase, type FlowrSearchGetFilter, FlowrSearchElements } from '../flowr-search';
import type { AstIdMap, ParentInformation, RNodeWithParent } from '../../r-bridge/lang-4.x/ast/model/processing/decorate';
import { SlicingCriterion, type SlicingCriteria } from '../../slicing/criterion/parse';
import { NodeId } from '../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { guard, isNotUndefined } from '../../util/assert';
import { SourceRange } from '../../util/range';
import { type Query, type QueryResults, type SupportedQuery, executeQueries, SupportedQueries, executeQueriesOfSameType } from '../../queries/query';
import type { BaseQueryResult } from '../../queries/base-query-format';
import type { LintingResultCertainty } from '../../linter/linter-format';
import type { RNode } from '../../r-bridge/lang-4.x/ast/model/model';
import { enrichElements, Enrichment, type QueryDataElementContent } from './search-enrichers';
import type { FlowrAnalysisProvider, ReadonlyFlowrAnalysisProvider } from '../../project/flowr-analyzer';
import type { TreeSitterInfo } from '../../r-bridge/lang-4.x/tree-sitter/tree-sitter-normalize';
import { type FlowrFilterExpression, testFor, vertexTypeOf } from '../flowr-search-filters';
import type { VertexType } from '../../dataflow/graph/vertex';
import type { DataflowGraph } from '../../dataflow/graph/graph';
import { searchLogger } from '../search-logger';
import type TreeSitter from 'web-tree-sitter';
import { RProject } from '../../r-bridge/lang-4.x/ast/model/nodes/r-project';
import { ParserName } from '../../r-bridge/parser';

/** This is a union of all possible generator node types */
export type FlowrSearchGeneratorNode = {
	[K in GeneratorNames]:
	FlowrSearchGeneratorNodeBase<K,
		Parameters<typeof generators[K]>[1]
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

async function generateAll(
	data: ReadonlyFlowrAnalysisProvider,
	_args?: undefined,
	filters: readonly FlowrFilterExpression[] = []
): Promise<FlowrSearchElements<ParentInformation>> {
	if(filters.length === 0) {
		return new FlowrSearchElements((await getAllNodes(data)).map(node => ({ node })));
	}
	const accepts = await testFor(filters, data);
	const { idMap } = await data.normalize();
	const selection = filters.map(vertexTypeOf).find(isNotUndefined);
	const ofType = selection && elementsOfType((await data.dataflow()).graph, idMap, selection.type);
	if(ofType !== undefined && selection?.exact && filters.length === 1) {
		return new FlowrSearchElements(ofType);
	}
	const candidates = ofType ?? (await getAllNodes(data)).map(node => ({ node }));
	return new FlowrSearchElements(candidates.filter(accepts));
}

/**
 * The elements of the vertices with the given `type`, in the order of {@link getAllNodes} but without iterating all nodes.
 * This relies on two properties of the id map: the numeric ids of {@link decorateAst} are ascending, and only
 * {@link NodeId.argumentOf} holds another node with the same id (e.g., the string `library(x)` turns the symbol `x` into).
 * Ids the dataflow analysis made up have no such order, `undefined` if there are any.
 */
function elementsOfType(graph: DataflowGraph, idMap: AstIdMap, type: VertexType): FlowrSearchElement<ParentInformation>[] | undefined {
	const ids: NodeId<number>[] = [];
	for(const [id] of graph.verticesOfType(type)) {
		if(typeof id === 'number') {
			ids.push(id);
		} else if(idMap.has(id)) {
			return undefined;
		}
	}
	const elements: FlowrSearchElement<ParentInformation>[] = [];
	for(const id of ids.sort((a, b) => a - b)) {
		const node = idMap.get(NodeId.argumentOf(id)) ?? idMap.get(id);
		if(node?.info.id === id) {
			elements.push({ node });
		}
	}
	return elements;
}

async function getAllNodes(data: ReadonlyFlowrAnalysisProvider): Promise<RNodeWithParent[]> {
	const normalize = await data.normalize();
	// the id map holds some nodes under more than one id, so dedup; filled in place to skip the two
	// intermediate arrays a spread plus `map` would build
	const byId = new Map<NodeId, RNodeWithParent>();
	for(const n of normalize.idMap.values()) {
		byId.set(n.info.id, n);
	}
	return [...byId.values()];
}

async function generateGet(input: ReadonlyFlowrAnalysisProvider, { filter: { line, column, id, name, nameIsRegex, filePathRegex, fuzzy, innermostOnly } }: { filter: FlowrSearchGetFilter }): Promise<FlowrSearchElements<ParentInformation>> {
	const normalize = await input.normalize();
	let potentials = (id !== undefined ?
		[normalize.idMap.get(id)].filter(isNotUndefined) :
		await getAllNodes(input)
	);
	if(filePathRegex) {
		const filePathFilter = new RegExp(filePathRegex);
		potentials = potentials.filter(({ info }: RNodeWithParent) => filePathFilter.test(info.file ?? ''));
	}

	if(line && line < 0) {
		guard(normalize.ast.files.length === 1, 'Currently, negative line numbers are only supported for single-file inputs');
		const maxLines = SourceRange.getEndLine(normalize.ast.files[0].root.info.fullRange) ??
			(id !== undefined ? (await getAllNodes(input)) : potentials).reduce(
				(maxLine, { location }) => location && location[2] > maxLine ? location[2] : maxLine,
				0
			);

		line = maxLines + line + 1;
	}

	if(fuzzy) {
		guard(line, 'Fuzzy location matching requires line to be provided');
		potentials = SourceRange.nodesContaining(potentials, line, column);
		if(innermostOnly) {
			potentials = SourceRange.innermostNodes(potentials);
		}
	} else if(line || column) {
		potentials = potentials.filter(({ location }: RNodeWithParent) => (!line || location?.[0] === line) && (!column || location?.[1] === column));
	}
	if(nameIsRegex && name) {
		const nameFilter = new RegExp(name);
		potentials = potentials.filter(({ lexeme }: RNodeWithParent) => lexeme && nameFilter.test(lexeme));
	} else if(name) {
		potentials = potentials.filter(({ lexeme, info }: RNodeWithParent) => lexeme === name || NodeId.recoverBareName(info.id, normalize.idMap) === name);
	}
	return new FlowrSearchElements(potentials.map(node => ({ node })));
}

function generateFrom(_input: ReadonlyFlowrAnalysisProvider, args: { from: FlowrSearchElement<ParentInformation> | FlowrSearchElement<ParentInformation>[] }): FlowrSearchElements<ParentInformation> {
	/* a copy, as later steps sort and extend the elements in place */
	return new FlowrSearchElements(Array.isArray(args.from) ? args.from.slice() : [args.from]);
}

async function generateFromQuery(input: FlowrAnalysisProvider, args: {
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
	const found: FlowrSearchElement<ParentInformation>[] = [];
	const dataOf = new Map<FlowrSearchElement<ParentInformation>, QueryDataElementContent>();
	for(const [query, content] of Object.entries(result)) {
		if(query === '.meta') {
			continue;
		}
		const queryDef = SupportedQueries[query as Query['type']] as SupportedQuery<Query['type']>;
		const entries = queryDef.entriesByNode?.(content as BaseQueryResult);
		for(const id of (queryDef.flattenInvolvedNodes?.(content as BaseQueryResult, args.from, args.certainty) ?? [])) {
			const node = NodeId.nodeOf(id, idMap);
			if(node !== undefined) {
				const element = { node };
				found.push(element);
				dataOf.set(element, { query: query as Query['type'], entries: entries && { [query]: entries.get(node.info.id) } });
			}
		}
	}

	// enrich elements with query data
	const elements = await new FlowrSearchElements(found)
		.enrich(input, Enrichment.QueryData, { queries: result });
	return enrichElements(elements, input, Enrichment.QueryData, e => dataOf.get(e));
}

async function generateSyntax(input: ReadonlyFlowrAnalysisProvider, args: { source: TreeSitter.Query | string, captures: readonly string[] }): Promise<FlowrSearchElements<ParentInformation, FlowrSearchElement<ParentInformation>[]>> {
	// if the user didn't specify a specific capture, we want to capture the outermost item
	let { source, captures: names } = args;
	if(!names?.length) {
		guard(typeof source === 'string',
			`Cannot use default capture name for pre-compiled query ${JSON.stringify(source)}, specify captures explicitly`);
		const defaultCaptureName = 'defaultCapture';
		source += ` @${defaultCaptureName}`;
		names = [defaultCaptureName];
	}
	// allow specifying capture names with or without the @ in front :)
	const captures = new Set<string>(names.map(c => c.startsWith('@') ? c.slice(1) : c));

	const info = input.parserInformation();
	guard(info.name === ParserName.TreeSitter, 'treeSitterQuery can only be used with TreeSitterExecutor parsers!');
	const result = await info.treeSitterQuery(source);
	const relevant = result.filter(c => captures.has(c.name));

	if(!relevant.length) {
		searchLogger.debug(`empty tree-sitter query result for query ${JSON.stringify(args)}`);
		return new FlowrSearchElements([]);
	}

	const captured = new Set<number>(relevant.map(c => c.node.id));
	const nodesByTreeSitterId = new Map<number, RNode<ParentInformation>>();
	RProject.visitAst((await input.normalize()).ast, node => {
		const treeSitterInfo = node.info as unknown as TreeSitterInfo;
		if(treeSitterInfo.tsId && captured.has(treeSitterInfo.tsId)) {
			nodesByTreeSitterId.set(treeSitterInfo.tsId, node);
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
	return new FlowrSearchElements(ret);
}

async function generateCriterion(input: ReadonlyFlowrAnalysisProvider, args: { criterion: SlicingCriteria }): Promise<FlowrSearchElements<ParentInformation>> {
	const idMap = (await input.normalize()).idMap;
	return new FlowrSearchElements(
		args.criterion.map(c => ({ node: idMap.get(SlicingCriterion.parse(c, idMap)) as RNodeWithParent }))
	);
}

/** how {@link runGenerator} calls whichever generator the node names */
type RunnableGenerator = (
	input: ReadonlyFlowrAnalysisProvider,
	args: FlowrSearchGeneratorNode['args'],
	filters?: readonly FlowrFilterExpression[]
) => Promise<FlowrSearchElements<ParentInformation>>;

/** Runs the search generator described by the given node, `filters` are only supported by `all` */
export function runGenerator(
	node: FlowrSearchGeneratorNode,
	input: ReadonlyFlowrAnalysisProvider,
	filters?: readonly FlowrFilterExpression[]
): Promise<FlowrSearchElements<ParentInformation>> {
	if(!generators[node.name]) {
		throw new Error(`Unknown generator: ${node.name}`);
	}
	return (generators[node.name] as RunnableGenerator)(input, node.args, filters);
}
