import type { FlowrSearchElement, FlowrSearchElements } from '../flowr-search';
import type { NormalizedAst, AstIdMap, ParentInformation, RNodeWithParent } from '../../r-bridge/lang-4.x/ast/model/processing/decorate';
import type { DataflowInformation } from '../../dataflow/info';
import { type MergeableRecord, deepMergeObject } from '../../util/objects';
import { DfgVertex } from '../../dataflow/graph/vertex';
import type { LinkToLastCall } from '../../queries/catalog/call-context-query/call-context-query-format';
import { guard, isNotUndefined } from '../../util/assert';
import { type Origin, OriginType } from '../../dataflow/origin/dfg-get-origin';
import { NodeId } from '../../r-bridge/lang-4.x/ast/model/processing/node-id';
import type { ControlFlowInformation } from '../../control-flow/control-flow-graph';
import type { Query, QueryEntries, QueryResult } from '../../queries/query';
import { type CfgSimplificationPassName, cfgFindAllReachable, DefaultCfgSimplificationOrder } from '../../control-flow/cfg-simplification';
import { RoleInParent } from '../../r-bridge/lang-4.x/ast/model/processing/role';
import type { AsyncOrSync, DeepWritable } from 'ts-essentials';
import type { ReadonlyFlowrAnalysisProvider } from '../../project/flowr-analyzer';
import { promoteCallName } from '../../queries/catalog/call-context-query/call-context-query-executor';
import { identifyLinkToLastCallRelationSync } from '../../queries/catalog/call-context-query/identify-link-to-last-call-relation';
import { Identifier } from '../../dataflow/environments/identifier';
import { Dataflow } from '../../dataflow/graph/df-helper';
import type { KnownRoxygenTags, RoxygenTag } from '../../r-bridge/roxygen2/roxygen-ast';
import { FlowrSearchBuilder } from '../flowr-search-builder';
import { RNode } from '../../r-bridge/lang-4.x/ast/model/model';

/** The search element of the node `id` belongs to (see {@link NodeId.nodeOf}), `undefined` if there is none. */
function elementOf(id: NodeId, idMap: AstIdMap<ParentInformation>): FlowrSearchElement<ParentInformation> | undefined {
	const node = NodeId.nodeOf(id, idMap);
	return node === undefined ? undefined : { node };
}

export interface EnrichmentData<ElementContent extends MergeableRecord, ElementArguments = undefined, SearchContent extends MergeableRecord = never, SearchArguments = ElementArguments> {
	/** A function that is applied to each element of the search to enrich it with additional data. */
	readonly enrichElement?: (element: FlowrSearchElement<ParentInformation>, search: FlowrSearchElements<ParentInformation>, analyzer: ReadonlyFlowrAnalysisProvider, args: ElementArguments | undefined, previousValue: ElementContent | undefined) => AsyncOrSync<ElementContent>
	readonly enrichSearch?:  (search: FlowrSearchElements<ParentInformation>, data: ReadonlyFlowrAnalysisProvider, args: SearchArguments | undefined, previousValue: SearchContent | undefined) => AsyncOrSync<SearchContent>
	/** The mapping function used by the {@link Mapper.Enrichment} mapper. */
	readonly mapper?:        (content: ElementContent) => FlowrSearchElement<ParentInformation>[]
}
export type EnrichmentElementContent<E extends Enrichment> = typeof Enrichments[E] extends EnrichmentData<infer EC, infer _EA, infer _SC, infer _SA> ? EC : never;
export type EnrichmentElementArguments<E extends Enrichment> = typeof Enrichments[E] extends EnrichmentData<infer _EC, infer EA, infer _SC, infer _SA> ? EA : never;
export type EnrichmentSearchContent<E extends Enrichment> = typeof Enrichments[E] extends EnrichmentData<infer _EC, infer _EA, infer SC, infer _SA> ? SC : never;
/** the registered enrichment, typed by what its name stands for */
export function getEnrichment<E extends Enrichment>(enrichment: E): EnrichmentData<EnrichmentElementContent<E>, EnrichmentElementArguments<E>, EnrichmentSearchContent<E>, EnrichmentSearchArguments<E>> {
	return Enrichments[enrichment] as unknown as EnrichmentData<EnrichmentElementContent<E>, EnrichmentElementArguments<E>, EnrichmentSearchContent<E>, EnrichmentSearchArguments<E>>;
}
export type EnrichmentSearchArguments<E extends Enrichment> = typeof Enrichments[E] extends EnrichmentData<infer _EC, infer _EA, infer _SC, infer SA> ? SA : never;

/**
 * An enumeration that stores the names of the available enrichments that can be applied to a set of search elements.
 * See {@link FlowrSearchBuilder.with} for more information on how to apply enrichments.
 */
export enum Enrichment {
	CallTargets = 'call-targets',
	LastCall = 'last-call',
	CfgInformation = 'cfg-information',
	Roxygen = 'roxygen',
	QueryData = 'query-data'
}

export interface CallTargetsContent extends MergeableRecord {
	/**
	 * The call targets of the function call.
	 * For identifier call targets, the identifier is the name of the library function being called.
	 * If the `qualifyNames` argument is unset or `true`, the returned call targets will always be stringified fully-qualified identifiers.
	 */
	targets: (FlowrSearchElement<ParentInformation> | string)[];
}

/** Analysis artifacts resolved once for the whole search rather than once per element. */
export interface CallTargetsSearchContent extends MergeableRecord {
	dfg: DataflowInformation
	ast: NormalizedAst
}

export interface LastCallContent extends MergeableRecord {
	linkedIds: FlowrSearchElement<ParentInformation>[]
}

/** @see {@link CallTargetsSearchContent} */
export interface LastCallSearchContent extends CallTargetsSearchContent {
	cfg: ControlFlowInformation
}

export interface CfgInformationElementContent extends MergeableRecord {
	/** Whether the current node is a root node in the CFG, which is a node that is not contained inside of a function definition. */
	isRoot:       boolean
	/**
	 * Whether the current node is reachable from the root of the CFG.
	 * Only has a value if {@link CfgInformationArguments.checkReachable} was true.
	 */
	isReachable?: boolean
}
export interface CfgInformationSearchContent extends MergeableRecord {
	/** The CFG attached to the search, extracted using {@link extractCfg}. */
	cfg:             ControlFlowInformation
	/**
	 * The nodes the control flow reaches, together with the syntax that holds them.
	 * Only has a value if {@link CfgInformationArguments.checkReachable} was true.
	 * @see {@link CfgInformationSearchContent.reachableNodes|reachableNodes} - for the vertices themselves
	 */
	aliveNodes?:     ReadonlySet<NodeId>
	/**
	 * The set of all nodes that are reachable from the root of the CFG, extracted using {@link visitCfgInOrder}.
	 * Only has a value if {@link CfgInformationArguments.checkReachable} was true.
	 */
	reachableNodes?: Set<NodeId>
}
export interface CfgInformationArguments extends MergeableRecord {
	/** Whether to recalculate the CFG information if it already exists on the current search. Defaults to `false`. */
	forceRefresh?:         boolean
	/** The simplification passes that should be run on the extracted CFG. Defaults to the entries of {@link DefaultCfgSimplificationOrder}. */
	simplificationPasses?: readonly CfgSimplificationPassName[]
	/** Whether to check nodes for reachability, and subsequently set {@link CfgInformationSearchContent.reachableNodes} and {@link CfgInformationElementContent.isReachable}. Defaults to `false`. */
	checkReachable?:       boolean
}

export interface RoxygenElementContent extends MergeableRecord {
	documentation: readonly RoxygenTag[]
	tags:          { [T in KnownRoxygenTags]?: readonly (RoxygenTag & { type: T })[] }
}

/** @see {@link CallTargetsSearchContent} */
export interface RoxygenSearchContent extends MergeableRecord {
	ast: NormalizedAst
}

export interface QueryDataElementContent extends MergeableRecord {
	/** The name of the query that this element originated from. To get each query's data, see {@link QueryDataSearchContent}. */
	query:    Query['type']
	/** What the query says about this node, e.g., `entries.dependencies.read` for the files read here (if the query {@link SupportedQuery#entriesByNode|tells}). */
	entries?: Partial<QueryEntries>
}
export interface QueryDataSearchContent extends MergeableRecord {
	queries: { [QueryType in Query['type']]: Awaited<QueryResult<QueryType>> }
}

/** Roles a node can have without ever being executed on its own, which is why the control flow ignores them. */
const StructuralRoles: ReadonlySet<RoleInParent> = new Set([
	RoleInParent.FunctionCallName, RoleInParent.ArgumentName, RoleInParent.ParameterName
]);

/**
 * The nodes the control flow reaches, including everything that holds one of them.
 *
 * A construct is running as long as anything within it is, even when the construct itself is never completed
 * (an endless loop is not dead code, what follows it is), so reachability is carried from every reached vertex
 * up to the syntax around it. Marking stops at the first node that is already marked, which keeps this linear
 * instead of walking the subtree of every node.
 */
function collectAliveNodes(ast: NormalizedAst, reachable: ReadonlySet<NodeId>): ReadonlySet<NodeId> {
	const alive = new Set<NodeId>();
	for(const id of reachable) {
		for(let node = ast.idMap.get(id); node !== undefined && !alive.has(node.info.id); node = RNode.directParent(node, ast.idMap)) {
			alive.add(node.info.id);
		}
	}
	/* a node the analysis made up for a call (the variables `load` restores) is no code of its own, it runs with the call */
	for(const [id, node] of ast.idMap) {
		const parent = node.info.parent === undefined || !alive.has(node.info.parent) ? undefined : ast.idMap.get(node.info.parent);
		if(parent !== undefined && !alive.has(id) && !RNode.directChildren(parent).includes(node)) {
			alive.add(id);
		}
	}
	return alive;
}

/**
 * Whether the control flow reaches this node.
 *
 * The graph's vertices are the nodes that make up the execution of a program; syntax that only names something
 * (the name of a call or of an argument) is never reached on its own and is judged by what it names instead.
 */
function isReachedByControlFlow(node: RNodeWithParent, alive: ReadonlySet<NodeId>): boolean {
	if(alive.has(node.info.id)) {
		return true;
	}
	return StructuralRoles.has(node.info.role) && node.info.parent !== undefined && alive.has(node.info.parent);
}

/**
 * One entry per distinct call target. A call to a package export is modelled by the built-in flowR states for
 * the very same name, so the export and that built-in reach us as two targets naming one function: the
 * qualified identifier wins, as it is the one that says where the function came from.
 */
function dedupeCallTargets(
	targets: readonly (FlowrSearchElement<ParentInformation> | string)[]
): (FlowrSearchElement<ParentInformation> | string)[] {
	const byName = new Map<string, number>();
	const out: (FlowrSearchElement<ParentInformation> | string)[] = [];
	for(const target of targets) {
		if(typeof target !== 'string') {
			out.push(target);
			continue;
		}
		const id = Identifier.parse(target);
		const bare = String(Identifier.getName(id));
		const at = byName.get(bare);
		if(at === undefined) {
			byName.set(bare, out.length);
			out.push(target);
		} else if(Identifier.getNamespace(id) !== undefined && !out.includes(target)) {
			/* two packages exporting the name are two targets (`if(u) stats::filter else dplyr::filter`) */
			out[out[at] === bare ? at : out.length] = target;
		}
	}
	return out;
}

/**
 * The registry of enrichments that are currently supported by the search.
 * See {@link FlowrSearchBuilder.with} for more information on how to apply enrichments.
 */
export const Enrichments = {
	[Enrichment.CallTargets]: {
		enrichSearch:  async(_search, data, _args, prev) => prev ?? { dfg: await data.dataflow(), ast: await data.normalize() },
		enrichElement: (e, s, _analyzer, args, prev) => {
			const content: CallTargetsContent = { targets: [] };
			const { dfg: df, ast: n }: CallTargetsSearchContent = s.enrichmentContent(Enrichment.CallTargets);
			const callVertex = df.graph.getVertex(e.node.info.id);
			if(DfgVertex.isFunctionCall(callVertex)) {
				const origins = Dataflow.origin(df.graph, callVertex.id) ?? [];
				// find call targets in user code (which have ids!)
				const targets = origins.map(targetOf).filter(isNotUndefined);
				if(targets.length > 0) {
					content.targets = targets;
				} else {
					const name = NodeId.recoverBareName(callVertex.id, n.idMap);
					content.targets = [qualifyIdentifier(origins, name)] as (FlowrSearchElement<ParentInformation> | string)[];
				}
			}
			/* a package export and the built-in flowR models it with are one target seen twice, so keep the
			   qualified identifier and drop the bare name for it */
			content.targets = dedupeCallTargets(content.targets);
			// keep only calls whose targets are all built-in; library/package exports arrive as an identifier
			// targets and count as built-in, a target with a `node` is user code and disqualifies the call
			if(args?.onlyBuiltin && content.targets.some(t => typeof t !== 'string')) {
				content.targets = [];
			}

			if(prev) {
				content.targets.push(...prev.targets);
			}
			return content;

			function targetOf(o: Origin): FlowrSearchElement<ParentInformation> | string | undefined {
				switch(o.type) {
					case OriginType.FunctionCallOrigin:
						if(NodeId.isBuiltIn(o.id)) {
							// a built-in target (e.g. a materialized package export from `library()`) has no
							// user-code node, so surface it as a built-in identifier (see `onlyBuiltin` above)
							return qualifyIdentifier([o], NodeId.recoverBareName(o.id, n.idMap)) ?? String(o.id);
						}
						return elementOf(o.id, n.idMap);
					case OriginType.BuiltInFunctionOrigin: {
						/* an alias (`s <- system; s()`) calls the built-in it is linked to rather than its own name */
						const linked = NodeId.isBuiltIn(o.proc) ? NodeId.toPkgFn(o.proc)?.[1] ?? NodeId.fromBuiltIn(o.proc) : undefined;
						return qualifyIdentifier([o], linked === undefined || linked === Identifier.getName(o.fn.name) ? o.fn.name : linked);
					}
					default:
						return undefined;
				}
			}

			function qualifyIdentifier(origins: readonly Origin[] | undefined, name?: Identifier) {
				if(args?.qualifyNames === undefined || args.qualifyNames) {
					const qualified = Identifier.toQualified(origins, name);
					if(qualified !== undefined) {
						return Identifier.toString(qualified);
					}
				}
				return name === undefined ? undefined : Identifier.toString(name);
			}
		},
		// as built-in call target enrichments are not nodes, we don't return them as part of the mapper!
		mapper: ({ targets }) => targets.map(t => t as FlowrSearchElement<ParentInformation>).filter(t => t.node !== undefined)
	} satisfies EnrichmentData<CallTargetsContent, { onlyBuiltin?: boolean, qualifyNames?: boolean }, CallTargetsSearchContent>,
	[Enrichment.LastCall]: {
		enrichSearch: async(_search, data, _args, prev) => prev ?? {
			dfg: await data.dataflow(),
			ast: await data.normalize(),
			cfg: await data.controlflow(undefined)
		},
		enrichElement: (e, s, _analyzer, args, prev) => {
			guard(args && args.length, `${Enrichment.LastCall} enrichment requires at least one argument`);
			const content = prev ?? { linkedIds: [] };
			const { dfg: { graph: df }, ast: n, cfg: { graph: cfg } }: LastCallSearchContent = s.enrichmentContent(Enrichment.LastCall);
			const vertex = df.getVertex(e.node.info.id);
			if(DfgVertex.isFunctionCall(vertex)) {
				for(const arg of args) {
					const lastCalls = identifyLinkToLastCallRelationSync(vertex.id, cfg, df, {
						...arg,
						callName: promoteCallName(arg.callName),
						type:     'link-to-last-call',
					});
					for(const lastCall of lastCalls) {
						const linked = elementOf(lastCall, n.idMap);
						if(linked !== undefined) {
							content.linkedIds.push(linked);
						}
					}
				}
			}
			return content;
		},
		mapper: ({ linkedIds }) => linkedIds
	} satisfies EnrichmentData<LastCallContent, Omit<LinkToLastCall, 'type'>[], LastCallSearchContent>,
	[Enrichment.CfgInformation]: {
		enrichElement: (e, search, _data, _args, prev) => {
			const searchContent: CfgInformationSearchContent = search.enrichmentContent(Enrichment.CfgInformation);
			return {
				...prev,
				isRoot:      searchContent.cfg.graph.rootIds().has(e.node.info.id),
				isReachable: searchContent.reachableNodes === undefined ? undefined
					: isReachedByControlFlow(e.node, searchContent.aliveNodes ?? searchContent.reachableNodes)
			};
		},
		enrichSearch: async(_search, data, args, prev) => {
			args = { forceRefresh: false, checkReachable: false, simplificationPasses: DefaultCfgSimplificationOrder, ...args };

			// short-circuit if we already have a cfg stored (and the reachability info if requested)
			if(!args.forceRefresh && prev?.cfg && (!args.checkReachable || prev.reachableNodes)) {
				return prev;
			}
			const content: CfgInformationSearchContent = { ...prev, cfg: await data.controlflow(args.simplificationPasses) };
			if(args.checkReachable) {
				content.reachableNodes = cfgFindAllReachable(content.cfg);
				content.aliveNodes = collectAliveNodes(await data.normalize(), content.reachableNodes);
			}
			return content;
		}
	} satisfies EnrichmentData<CfgInformationElementContent, CfgInformationArguments, CfgInformationSearchContent>,
	[Enrichment.Roxygen]: {
		enrichSearch:  async(_search, data, _args, prev) => prev ?? { ast: await data.normalize() },
		enrichElement: (e, search, _analyzer, _args, prev) => {
			const content = (prev ?? { documentation: [], tags: {} }) as DeepWritable<RoxygenElementContent>;
			const { ast }: RoxygenSearchContent = search.enrichmentContent(Enrichment.Roxygen);
			const roxygen = RNode.documentation(e.node.info.id, ast.idMap);
			if(roxygen !== undefined) {
				const comments = (Array.isArray(roxygen) ? roxygen : [roxygen]) as RoxygenTag[];
				content.documentation.push(...comments);
				for(const comment of comments) {
					content.tags[comment.type] ??= [];
					(content.tags[comment.type] as RoxygenTag[]).push(comment);
				}
			}
			return content;
		}
	} satisfies EnrichmentData<RoxygenElementContent, undefined, RoxygenSearchContent>,
	[Enrichment.QueryData]: {
		// the query data enrichment is just a "pass-through" that passes the query data to the underlying search
		enrichElement: (_e, _search, _data, args, prev) => (args ?? prev) as QueryDataElementContent,
		enrichSearch:  (_search, _data, args, prev) => deepMergeObject(prev as QueryDataSearchContent, args)
	} satisfies EnrichmentData<QueryDataElementContent, QueryDataElementContent, QueryDataSearchContent, QueryDataSearchContent>
} as const;

/**
 * Returns the content of the given enrichment type from a {@link FlowrSearchElement}.
 * If the search element is not enriched with the given enrichment, `undefined` is returned.
 * @param e          - The search element whose enrichment content should be retrieved.
 * @param enrichment - The enrichment content, if present, else `undefined`.
 */
export function enrichmentContent<E extends Enrichment>(e: FlowrSearchElement<ParentInformation>, enrichment: E): EnrichmentElementContent<E> {
	return e?.enrichments?.[enrichment] as EnrichmentElementContent<E>;
}

/**
 * Enriches every element of the search, for which {@link FlowrSearchElements.enrich|the search itself} has to be enriched already.
 * This only waits if the enrichment of an element does.
 * @param argsOf - The arguments of the enrichment for a given element.
 */
export function enrichElements<E extends Enrichment>(
	search: FlowrSearchElements<ParentInformation>, analyzer: ReadonlyFlowrAnalysisProvider, enrichment: E,
	argsOf: (e: FlowrSearchElement<ParentInformation>) => EnrichmentElementArguments<E> | undefined
): AsyncOrSync<FlowrSearchElements<ParentInformation>> {
	const { enrichElement } = getEnrichment(enrichment);
	const contents: AsyncOrSync<unknown>[] = search.getElements().map(e => enrichElement?.(e, search, analyzer, argsOf(e), e.enrichments?.[enrichment]));
	const attach = (resolved: readonly unknown[]) => search.mutate(elements => elements.map((e, i) =>
		({ ...e, enrichments: { ...e.enrichments, [enrichment]: resolved[i] } })));
	return contents.some(c => c instanceof Promise) ? Promise.all(contents).then(attach) : attach(contents);
}
