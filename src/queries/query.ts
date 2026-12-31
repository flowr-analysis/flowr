import { type CallContextQuery, type CallContextQuerySubKindResult, CallContextQueryDefinition } from './catalog/call-context-query/call-context-query-format';
import { printAsMs } from '../util/text/time';
import type { BaseQueryFormat, BaseQueryMeta, BaseQueryResult, BasicQueryData } from './base-query-format';
import { guard } from '../util/assert';
import { SupportedVirtualQueries, type VirtualQueryArgumentsWithType } from './virtual-query/virtual-queries';
import type { VirtualCompoundConstraint } from './virtual-query/compound-query';
import { type DataflowQuery, DataflowQueryDefinition } from './catalog/dataflow-query/dataflow-query-format';
import { type IdMapQuery, IdMapQueryDefinition } from './catalog/id-map-query/id-map-query-format';
import { type NormalizedAstQuery, NormalizedAstQueryDefinition } from './catalog/normalized-ast-query/normalized-ast-query-format';
import { type StaticSliceQuery, StaticSliceQueryDefinition } from './catalog/static-slice-query/static-slice-query-format';
import { ClusterQueryDefinition, type DataflowClusterQuery } from './catalog/cluster-query/cluster-query-format';
import {
	type DependenciesQuery,
	DependenciesQueryDefinition,
	type DependencyEntries
} from './catalog/dependencies-query/dependencies-query-format';
import { type OutputFormatter, bold, italic } from '../util/text/ansi';
import Joi from 'joi';
import { type LocationMapQuery, LocationMapQueryDefinition } from './catalog/location-map-query/location-map-query-format';
import { type ConfigQuery, ConfigQueryDefinition } from './catalog/config-query/config-query-format';
import { type SearchQuery, SearchQueryDefinition } from './catalog/search-query/search-query-format';
import { type HappensBeforeQuery, HappensBeforeQueryDefinition } from './catalog/happens-before-query/happens-before-query-format';
import { type ResolveValueQuery, ResolveValueQueryDefinition } from './catalog/resolve-value-query/resolve-value-query-format';
import { type DataflowLensQuery, DataflowLensQueryDefinition } from './catalog/dataflow-lens-query/dataflow-lens-query-format';
import { type ProjectQuery, ProjectQueryDefinition } from './catalog/project-query/project-query-format';
import { type SignatureQuery, SignatureQueryDefinition } from './catalog/signature-query/signature-query-format';
import { type OriginQuery, OriginQueryDefinition } from './catalog/origin-query/origin-query-format';
import { type LinterQuery, LinterQueryDefinition } from './catalog/linter-query/linter-query-format';
import type { NodeId } from '../r-bridge/lang-4.x/ast/model/processing/node-id';
import { type ControlFlowQuery, ControlFlowQueryDefinition } from './catalog/control-flow-query/control-flow-query-format';
import type { AsyncOrSync } from 'ts-essentials';
import type { FlowrConfig } from '../config';
import { type InspectHigherOrderQuery, InspectHigherOrderQueryDefinition } from './catalog/inspect-higher-order-query/inspect-higher-order-query-format';
import type { ReadonlyFlowrAnalysisProvider } from '../project/flowr-analyzer';
import { log } from '../util/log';
import type { ReplOutput } from '../cli/repl/commands/repl-main';
import { limitBullets } from './query-print';
import type { CommandCompletions } from '../cli/repl/completion';
import { type FilesQuery, FilesQueryDefinition } from './catalog/files-query/files-query-format';
import { type CallGraphQuery, CallGraphQueryDefinition } from './catalog/call-graph-query/call-graph-query-format';
import { type AmbientAccessQuery, AmbientAccessQueryDefinition } from './catalog/ambient-access-query/ambient-access-query-format';
import { type InspectRecursionQuery, InspectRecursionQueryDefinition } from './catalog/inspect-recursion-query/inspect-recursion-query-format';
import { type InspectFnPropsQuery, InspectFnPropsQueryDefinition } from './catalog/inspect-fn-props-query/inspect-fn-props-query-format';
import { type InspectFnGuardsQuery, InspectFnGuardsQueryDefinition } from './catalog/inspect-fn-guards-query/inspect-fn-guards-query-format';
import { type InspectFunctionQuery, InspectFunctionQueryDefinition } from './catalog/inspect-function-query/inspect-function-query-format';
import { type DoesCallQuery, DoesCallQueryDefinition } from './catalog/does-call-query/does-call-query-format';
import { type InspectExceptionQuery, InspectExceptionQueryDefinition } from './catalog/inspect-exceptions-query/inspect-exception-query-format';
import { type InputSourcesQuery, InputSourcesDefinition } from './catalog/input-sources-query/input-sources-query-format';
import { type ProvenanceQuery, ProvenanceQueryDefinition } from './catalog/provenance-query/provenance-query-format';
import { type TaintQuery, TaintQueryDefinition } from './catalog/taint-query/taint-query-format';
import type { LintingResult, LintingResultCertainty } from '../linter/linter-format';
import { type DiceQuery, DiceQueryDefinition } from './catalog/dice-query/dice-query-format';
import { type GuessDepVersionsQuery, GuessDepVersionsQueryDefinition } from './catalog/guess-dep-versions-query/guess-dep-versions-query-format';
import { AbsintQueryDefinition, type AbsintQuery } from './catalog/absint-query/absint-query-format';
import { type FunctionInfoQuery, FunctionInfoQueryDefinition } from './catalog/function-info-query/function-info-query-format';
import { type AliasesQuery, AliasesQueryDefinition } from './catalog/aliases-query/aliases-query-format';
import { type CodeClonesQuery, CodeClonesQueryDefinition } from './catalog/code-clones-query/code-clones-query-format';
import { type DataColumnsQuery, DataColumnsQueryDefinition } from './catalog/data-columns-query/data-columns-query-format';
import { type CellOrderQuery, CellOrderQueryDefinition } from './catalog/cell-order-query/cell-order-query-format';
import { type InspectEntityQuery, InspectEntityQueryDefinition } from './catalog/inspect-entity-query/inspect-entity-query-format';
import { AnalysisPhase } from '../project/analysis-progress';
import type { AliasOf } from './query-alias';
import { lateBound } from '../util/objects';
import { matchByPrefixOrSubsequence } from '../util/text/strings';
import { useLimitsOf } from '../dataflow/limits';

/** These are all queries that can be executed from within flowR */
export type Query = CallContextQuery | ConfigQuery | SearchQuery | DataflowQuery | DoesCallQuery | CallGraphQuery | ControlFlowQuery | DataflowLensQuery | FilesQuery
	| AbsintQuery | NormalizedAstQuery | IdMapQuery | DataflowClusterQuery | StaticSliceQuery | DependenciesQuery | LocationMapQuery | HappensBeforeQuery
	| InspectFunctionQuery | InspectExceptionQuery | InspectHigherOrderQuery | InspectRecursionQuery | InspectFnPropsQuery | InspectFnGuardsQuery | AmbientAccessQuery
	| ResolveValueQuery | ProjectQuery | SignatureQuery | OriginQuery | LinterQuery | ProvenanceQuery | InputSourcesQuery | TaintQuery | DiceQuery
	| GuessDepVersionsQuery | FunctionInfoQuery | CodeClonesQuery | DataColumnsQuery | AliasesQuery | CellOrderQuery | InspectEntityQuery;

export type QueryArgumentsWithType<QueryType extends BaseQueryFormat['type']> = Query & { type: QueryType };

/* Each executor receives all queries of its type in case it wants to avoid repeated traversal */
export type QueryExecutor<Query extends BaseQueryFormat, Result extends Promise<BaseQueryResult>> = (data: BasicQueryData, query: readonly Query[]) => Result;

type SupportedQueriesType = {
	[QueryType in Query['type']]: SupportedQuery<QueryType>
};

/** The result of parsing a query line from, e.g., the repl. */
export interface ParsedQueryLine<QueryType extends BaseQueryFormat['type']> {
	/** The parsed query or queries from the line. */
	query:  QueryArgumentsWithType<QueryType> | QueryArgumentsWithType<QueryType>[] | undefined;
	/** Optional R code associated with the query. */
	rCode?: string;
}

/** A worked example of a query: the wiki shows it, with its result, on the page of the query, and a test runs it. */
export interface QueryExample<Q extends BaseQueryFormat = BaseQueryFormat> {
	/** what the example shows, as a heading */
	readonly title:        string
	/** why one asks this, and what to look for in the answer */
	readonly description?: string
	/** the R code to analyze, `file://<name>` analyzes one of the {@link QueryExample#files} */
	readonly code:         string
	readonly query:        Q
	/** further files of the project, for queries that ask about the files */
	readonly files?:       readonly { readonly name: string, readonly content: string }[]
}

/** What a query says about a single node, for each query that tells with {@link SupportedQuery#entriesByNode}. */
export interface QueryEntries {
	/** the dependencies at the node, by category */
	readonly dependencies: DependencyEntries
}

/** What {@link SupportedQuery#entriesByNode} tells about a node, for the queries named in {@link QueryEntries}. */
type NodeEntries<QueryType> = QueryType extends keyof QueryEntries ? QueryEntries[QueryType] : unknown;

export interface SupportedQuery<QueryType extends BaseQueryFormat['type'] = BaseQueryFormat['type']> {
	executor:        QueryExecutor<QueryArgumentsWithType<QueryType>, Promise<BaseQueryResult>>
	/** optional completion in, e.g., the repl */
	completer?:      (splitLine: readonly string[], startingNewArg: boolean, config: FlowrConfig) => CommandCompletions;
	/** optional query construction from an, e.g., repl line */
	fromLine?:       (output: ReplOutput, splitLine: readonly string[], config: FlowrConfig) => ParsedQueryLine<QueryType>
	/** optional one-line usage of the repl `@`-shorthand `fromLine` accepts, shown by `:query ?<type>` */
	syntax?:         string
	/** the human-readable name, e.g. `Call-Context Query`; also names its wiki page, see {@link queryWikiPage} */
	title:           string
	/** set if the query is merely another name for this one, see {@link queryAlias} */
	aliasOf?:        AliasOf
	/**
	 * Generates an ASCII summary of the query result to be printed in, e.g., the REPL.
	 * @returns whether a summary was produced (`true` if so, `false` if not, in this case a default/generic summary will be created)
	 */
	asciiSummarizer:            (
		formatter:     OutputFormatter,
		analyzer:      ReadonlyFlowrAnalysisProvider,
		queryResults:  BaseQueryResult,
		resultStrings: string[],
		query:         readonly Query[]
	) => AsyncOrSync<boolean>
	jsonFormatter?:             (queryResults: BaseQueryResult) => object
	schema:                     Joi.ObjectSchema
	/**
	 * Flattens the involved query nodes to be added to a flowR search when the {@link fromQuery} function is used based on the given result after this query is executed.
	 * If this query does not involve any nodes, this can be omitted.
	 */
	flattenInvolvedNodes?:      (queryResults: BaseQueryResult, query: readonly Query[], certainty?: LintingResultCertainty) => NodeId[]
	/** The entries of the result by the node they are about, which the elements of {@link fromQuery} carry, see {@link QueryEntries}. */
	entriesByNode?:             (queryResults: BaseQueryResult) => ReadonlyMap<NodeId, NodeEntries<QueryType>>
	/** each query of this type reports exactly one entry in the `results` of its result, which {@link Query.one} answers with */
	perQueryResults?:           true
	/**
	 * set if the answer may change while the analysis stays the same (e.g., with the files on disk),
	 * so it is worked out anew each time instead of being shared
	 */
	dependsOnMoreThanAnalysis?: true
	/** worked examples, shown on the wiki page of the query and run by a test */
	examples?:                  readonly QueryExample<QueryArgumentsWithType<QueryType>>[]
}

/**
 * The registry of all queries flowR supports, by their type.
 */
export const SupportedQueries = lateBound(() => ({
	'call-context':         CallContextQueryDefinition,
	'config':               ConfigQueryDefinition,
	'control-flow':         ControlFlowQueryDefinition,
	'call-graph':           CallGraphQueryDefinition,
	'dataflow':             DataflowQueryDefinition,
	'does-call':            DoesCallQueryDefinition,
	'dataflow-lens':        DataflowLensQueryDefinition,
	'absint':               AbsintQueryDefinition,
	'taint':                TaintQueryDefinition,
	'files':                FilesQueryDefinition,
	'id-map':               IdMapQueryDefinition,
	'normalized-ast':       NormalizedAstQueryDefinition,
	'dataflow-cluster':     ClusterQueryDefinition,
	'static-slice':         StaticSliceQueryDefinition,
	'provenance':           ProvenanceQueryDefinition,
	'input-sources':        InputSourcesDefinition,
	'dependencies':         DependenciesQueryDefinition,
	'location-map':         LocationMapQueryDefinition,
	'search':               SearchQueryDefinition,
	'happens-before':       HappensBeforeQueryDefinition,
	'inspect-function':     InspectFunctionQueryDefinition,
	'inspect-exception':    InspectExceptionQueryDefinition,
	'inspect-higher-order': InspectHigherOrderQueryDefinition,
	'inspect-recursion':    InspectRecursionQueryDefinition,
	'inspect-fn-props':     InspectFnPropsQueryDefinition,
	'inspect-fn-guards':    InspectFnGuardsQueryDefinition,
	'ambient-access':       AmbientAccessQueryDefinition,
	'resolve-value':        ResolveValueQueryDefinition,
	'project':              ProjectQueryDefinition,
	'signature':            SignatureQueryDefinition,
	'origin':               OriginQueryDefinition,
	'linter':               LinterQueryDefinition,
	'dice':                 DiceQueryDefinition,
	'guess-dep-versions':   GuessDepVersionsQueryDefinition,
	'function-info':        FunctionInfoQueryDefinition,
	'code-clones':          CodeClonesQueryDefinition,
	'data-columns':         DataColumnsQueryDefinition,
	'aliases':              AliasesQueryDefinition,
	'cell-order':           CellOrderQueryDefinition,
	'inspect-entity':       InspectEntityQueryDefinition
} as const satisfies SupportedQueriesType));

export type SupportedQueryTypes = keyof typeof SupportedQueries;

/** The wiki page documenting a query, derived from its {@link SupportedQuery.title}. */
export function queryWikiPage(title: string): string {
	return '[Query] ' + title.replace(/\s*Query$/, '');
}

/** The query that answers the given one, itself unless it is an {@link queryAlias|alias}. */
export function aliasedQueryType(type: SupportedQueryTypes): SupportedQueryTypes {
	return ((SupportedQueries[type] as SupportedQuery).aliasOf?.query.type ?? type) as SupportedQueryTypes;
}

/** All queries that are no alias of another one. */
export function mainQueryTypes(): SupportedQueryTypes[] {
	return (Object.keys(SupportedQueries) as SupportedQueryTypes[]).filter(type => aliasedQueryType(type) === type);
}

/** The aliases, only those of the query `of` if given, each with the query and the settings it stands for. */
export function queryAliases(of?: string): [alias: SupportedQueryTypes, aliasOf: AliasOf][] {
	return (Object.entries(SupportedQueries) as [SupportedQueryTypes, SupportedQuery][])
		.flatMap(([type, { aliasOf }]) => aliasOf !== undefined && (of === undefined || aliasOf.query.type === of) ? [[type, aliasOf]] : []);
}

export type QueryResult<Type extends Query['type']> = Promise<ReturnType<typeof SupportedQueries[Type]['executor']>>;

/**
 * Executes a set of queries that are all of the same type.
 * Only use this function if you are sure all queries are of the same type.
 * Otherwise, use {@link executeQueries}, and {@link Query.one} for a single query.
 */
export async function executeQueriesOfSameType<SpecificQuery extends Query>(data: BasicQueryData, queries: readonly SpecificQuery[]): QueryResult<SpecificQuery['type']> {
	guard(queries.length > 0, 'At least one query must be provided');
	const qzt = queries[0].type;
	guard(queries.every(q => q.type === qzt), 'All queries must have the same type');
	return runExecutor(data, qzt, queries) as QueryResult<SpecificQuery['type']>;
}

function runExecutor(data: BasicQueryData, type: SupportedQueryTypes, queries: readonly Query[]): Promise<BaseQueryResult> {
	const definition = SupportedQueries[type] as SupportedQuery | undefined;
	guard(definition !== undefined, `Unsupported query type: ${type}`);
	useLimitsOf(data.analyzer.flowrConfig);
	const execute = () => definition.executor(data, queries as never);
	const shared = !definition.dependsOnMoreThanAnalysis && data.analyzer.flowrConfig.optimize.shareQueries;
	return shared ? data.analyzer.derive(definition, execute, { asked: queries }) : execute();
}

/** Groups the queries by type in the order the types first occur, unfolding virtual queries into the queries they stand for. */
function groupQueriesByType(queries: Queries): Map<SupportedQueryTypes, Query[]> {
	return Map.groupBy(queries.flatMap((q): readonly Query[] => q.type === 'compound' ? SupportedVirtualQueries[q.type](q) : [q]), q => q.type);
}

/* a record mapping the query type present to its respective result */
export type QueryResults<Base extends SupportedQueryTypes = SupportedQueryTypes> = {
	readonly [QueryType in Base]: Awaited<QueryResult<QueryType>>
} & BaseQueryResult;

type OmitFromValues<T, K extends string | number | symbol> = { [P in keyof T]?: Omit<T[P], K> };

export type QueryResultsWithoutMeta<Queries extends Query> = OmitFromValues<Omit<QueryResults<Queries['type']>, '.meta'>, '.meta'>;

export type Queries<Base extends SupportedQueryTypes = SupportedQueryTypes, VirtualArguments extends VirtualCompoundConstraint<Base> = VirtualCompoundConstraint<Base>> =
	readonly (QueryArgumentsWithType<Base> | VirtualQueryArgumentsWithType<Base, VirtualArguments>)[];

/**
 * This is the main query execution function that takes a set of queries and executes them on the given data.
 * Queries of the same type run as one batch, and a failing batch is retried query by query, so it does not
 * discard the results of other queries.
 * @see {@link Query.one} - to run a single query and get its result directly
 */
export async function executeQueries<Base extends SupportedQueryTypes, VirtualArguments extends VirtualCompoundConstraint<Base> = VirtualCompoundConstraint<Base>>(
	data: BasicQueryData, queries: Queries<Base, VirtualArguments>
): Promise<QueryResults<Base>> {
	const start = Date.now();
	const results: Record<string, BaseQueryResult | BaseQueryMeta> = {};
	const groups = groupQueriesByType(queries);
	let done = 0;
	for(const [type, group] of groups) {
		data.analyzer.context().progress?.(AnalysisPhase.Evaluate, { task: `@${type}`, done: done++, total: groups.size });
		try {
			results[type] = await runExecutor(data, type, group);
		} catch(e) {
			const message = errorMessage(e);
			log.error(`query of type '${type}' failed: ${message.split('\n')[0]}`);
			results[type] = await retryQueriesIndividually(data, group, message);
		}
	}
	results['.meta'] = { timing: Date.now() - start };
	return results as unknown as QueryResults<Base>;
}

/** The message of whatever was thrown. */
export function errorMessage(e: unknown): string {
	return e instanceof Error ? e.message : String(e);
}

/**
 * Re-runs the queries of a batch that failed as a whole one by one to find those failing, then runs the others
 * together again, so a faulty query neither discards its siblings' results nor has to be merged into them.
 */
async function retryQueriesIndividually(data: BasicQueryData, group: readonly Query[], fallback: string): Promise<BaseQueryResult> {
	if(group.length <= 1) {
		return { '.meta': { timing: 0 }, error: fallback } as BaseQueryResult;
	}
	const errors: string[] = [];
	const working: Query[] = [];
	for(const query of group) {
		try {
			await runExecutor(data, query.type, [query]);
			working.push(query);
		} catch(e) {
			errors.push(errorMessage(e));
		}
	}
	const error = errors.length > 0 ? errors.join('\n') : fallback;
	if(working.length === 0) {
		return { '.meta': { timing: 0 }, error } as BaseQueryResult;
	}
	try {
		return { ...await runExecutor(data, working[0].type, working), error } as BaseQueryResult;
	} catch(e) {
		return { '.meta': { timing: 0 }, error: `${error}\n${errorMessage(e)}` } as BaseQueryResult;
	}
}

/** Produces a Joi schema representing all supported queries. */
export function SupportedQueriesSchema() {
	return Joi.alternatives(Object.values(SupportedQueries).map(q => q.schema)).description('Supported queries');
}

export const CompoundQuerySchema = Joi.object({
	type:            Joi.string().valid('compound').required().description('The type of the query.'),
	query:           Joi.string().required().description('The query to run on the file analysis information.'),
	commonArguments: Joi.object().required().description('Common arguments for all queries.'),
	arguments:       Joi.array().items(Joi.object()).required().description('Arguments for each query.')
}).description('Compound query used to combine queries of the same type');

/** Produces a Joi schema representing all virtual queries. */
export function VirtualQuerySchema() {
	return Joi.alternatives(CompoundQuerySchema).description('Virtual queries (used for structure)');
}

/** Everything wrong with `query` according to the schema of its own type, which says more than that no type matches. */
export function queryErrors(query: unknown): string[] {
	const type = (query as { type?: unknown } | undefined)?.type;
	const schema = type === 'compound' ? CompoundQuerySchema
		: typeof type === 'string' && Object.hasOwn(SupportedQueries, type) ? SupportedQueries[type as SupportedQueryTypes].schema : undefined;
	if(schema === undefined) {
		const near = typeof type === 'string' ? matchByPrefixOrSubsequence(Object.keys(SupportedQueries), type).slice(0, 3) : [];
		return [`Unknown query type ${JSON.stringify(type ?? query)}${near.length > 0 ? `, did you mean ${near.join(', ')}?` : ''}`];
	}
	return schema.validate(query, { abortEarly: false }).error?.details.map(d => d.message) ?? [];
}

/** Produces a Joi schema representing any supported query (including virtual queries). */
export function AnyQuerySchema() {
	return Joi.alternatives(SupportedQueriesSchema(), VirtualQuerySchema()).description('A virtual or an active query!')
		.error(([{ value, path }]) => new Error(`"${path.join('.')}" is no valid query: ${queryErrors(value).join('. ')}`));
}

/** Produces a Joi schema representing an array of supported queries. */
export function QueriesSchema() {
	return Joi.array().items(AnyQuerySchema()).description('Queries to run on the file analysis information (in the form of an array)');
}

/** What a query reports per key, for the queries that report anything per key. */
type ResultsOf<Type extends SupportedQueryTypes> = Awaited<QueryResult<Type>> extends { readonly results: infer R } ? R : never;

/** The keys {@link ResultsOf} is indexed by, e.g. the slicing criterion a slice was taken at. */
type KeyOf<Type extends SupportedQueryTypes> = Extract<keyof ResultsOf<Type>, string>;

/** What one key of {@link ResultsOf} holds, e.g. one slice with its reconstruction. */
type ValueOf<Type extends SupportedQueryTypes> = ResultsOf<Type>[KeyOf<Type>];

/**
 * What {@link Query.one} answers a single query of the given type with: the one entry of its `results` for a
 * query marked {@link SupportedQuery#perQueryResults}, its full result otherwise.
 * Use it as the return type of wrappers that run one query, as the type follows the query type.
 * @example
 * ```ts
 * type Slice = SingleQueryResult<'static-slice'>; // { slice, reconstruct }
 * type Clones = SingleQueryResult<'code-clones'>;  // { pairs, stats, index? } (the full result)
 * ```
 */
export type SingleQueryResult<Type extends SupportedQueryTypes> = Type extends unknown
	? typeof SupportedQueries[Type] extends { readonly perQueryResults: true } ? ValueOf<Type> : Awaited<QueryResult<Type>>
	: never;

/** One call a `call-context` query found, with the kind and subkind it was found under. */
export interface FoundCall extends CallContextQuerySubKindResult {
	readonly kind:    string;
	readonly subkind: string;
}

/** One finding a `linter` query reported, with the rule that reported it. */
export interface FoundLint {
	readonly rule:   string;
	readonly result: LintingResult;
}

/**
 * Running queries and reading what they reported, without `Object.entries` and the casts it forces. Reading
 * changes nothing: the results keep the shape they are serialized in.
 * @helper api
 * @example
 * ```ts
 * const out = await executeQueries({ analyzer }, [{ type: 'static-slice', criteria: ['2@x'] }]);
 * Query.get(out, 'static-slice', '2@x');                       // the slice taken at `2@x`
 * Query.first(out, 'static-slice');                            // the only slice, when one was asked for
 * for(const [criterion, slice] of Query.entries(out, 'static-slice')) { ... }
 * ```
 */
export const Query = {
	name: 'Query',
	/**
	 * Run a single query and answer with what it reported, without grouping, retries, or a {@link QueryResults}
	 * to index into. For a query marked {@link SupportedQuery#perQueryResults}, this is the one entry of its
	 * `results`, e.g. the slice and reconstruction of a `static-slice` query. A failing query throws.
	 * Other than {@link executeQueries}, it does not retry and merges nothing, so give it exactly one query.
	 * Virtual queries (like `compound`) are not supported, as they unfold into several queries, so use {@link executeQueries} for them.
	 * Most callers want `analyzer.query(query)`, which does the same for an analyzer and also applies the gas bounds of the call.
	 * @example
	 * ```ts
	 * const { slice, reconstruct } = await Query.one({ analyzer }, { type: 'static-slice', criteria: ['2@x'] });
	 * ```
	 */
	async one<Type extends SupportedQueryTypes>(this: void, data: BasicQueryData, query: QueryArgumentsWithType<Type>): Promise<SingleQueryResult<Type>> {
		const definition = SupportedQueries[query.type] as SupportedQuery;
		data.analyzer.context().progress?.(AnalysisPhase.Evaluate, { task: `@${query.type}` });
		const result = await runExecutor(data, query.type, [query]);
		if(!definition.perQueryResults) {
			return result as SingleQueryResult<Type>;
		}
		return Object.values((result as BaseQueryResult & { readonly results?: Readonly<Record<string, unknown>> }).results ?? {})[0] as SingleQueryResult<Type>;
	},
	/** Every key and result of one query, typed as that query reports them. */
	entries<Base extends SupportedQueryTypes, Type extends Base>(this: void, results: QueryResults<Base>, type: Type): [KeyOf<Type>, ValueOf<Type>][] {
		const found = results[type] as { results?: Record<string, unknown> } | undefined;
		return Object.entries(found?.results ?? {}) as [KeyOf<Type>, ValueOf<Type>][];
	},
	/** Every result of one query, for when the keys are not what you are after. */
	values<Base extends SupportedQueryTypes, Type extends Base>(this: void, results: QueryResults<Base>, type: Type): ValueOf<Type>[] {
		return Query.entries(results, type).map(([, value]) => value);
	},
	/** The result of one query under one key, `undefined` when it reported none. */
	get<Base extends SupportedQueryTypes, Type extends Base>(this: void, results: QueryResults<Base>, type: Type, key: KeyOf<Type>): ValueOf<Type> | undefined {
		const found = results[type] as { results?: Record<string, unknown> } | undefined;
		return found?.results?.[key] as ValueOf<Type> | undefined;
	},
	/** The one result of a query that was asked for one thing, `undefined` when it reported none. */
	first<Base extends SupportedQueryTypes, Type extends Base>(this: void, results: QueryResults<Base>, type: Type): ValueOf<Type> | undefined {
		return Query.values(results, type)[0];
	},
	/**
	 * Every call a `call-context` query found, flat, each carrying the kind and subkind it was found under
	 * rather than leaving them as the two levels of record the result nests them in.
	 */
	calls(this: void, results: Partial<QueryResults<'call-context'>>): FoundCall[] {
		return Object.entries(results['call-context']?.kinds ?? {}).flatMap(([kind, { subkinds }]) =>
			Object.entries(subkinds).flatMap(([subkind, hits]) => hits.map(hit => ({ ...hit, kind, subkind }))));
	},
	/** Every finding a `linter` query reported, flat, each carrying the rule that reported it. */
	lints(this: void, results: Partial<QueryResults<'linter'>>): FoundLint[] {
		return Object.entries(results['linter']?.results ?? {}).flatMap(([rule, reported]) =>
			((reported as { results?: readonly LintingResult[] }).results ?? []).map(result => ({ rule, result })));
	}
};

/** Generates an ASCII summary of the given query results */
export async function asciiSummaryOfQueryResult<S extends SupportedQueryTypes>(formatter: OutputFormatter, totalInMs: number, results: QueryResults<S>, analyzer: ReadonlyFlowrAnalysisProvider, queries: Queries<S>): Promise<string> {
	const result: string[] = [];
	for(const [query, queryResults] of Object.entries(results)) {
		if(query === '.meta') {
			continue;
		}
		if(queryResults === undefined || (typeof queryResults === 'object' && queryResults !== null && 'error' in queryResults)) {
			const message = (queryResults as { error?: string } | undefined)?.error ?? 'unknown error';
			result.push(`Query: ${bold(query, formatter)} ${bold('failed', formatter)}: ${message}`);
			continue;
		}
		const queryType = SupportedQueries[query as SupportedQueryTypes];
		const relevantQueries = queries.filter(q => q.type === query as SupportedQueryTypes) as Query[];
		if(await queryType.asciiSummarizer(formatter, analyzer, queryResults as BaseQueryResult, result, relevantQueries)) {
			continue;
		}

		result.push(`Query: ${bold(query, formatter)}`);
		const { '.meta': meta, ...rest } = queryResults as Awaited<QueryResult<S>> & { '.meta'?: BaseQueryMeta };
		result.push(...Object.entries(rest).map(([key, value]) => ` ╰ ${key}: ${JSON.stringify(value)}`), `  - Took ${printAsMs(meta?.timing ?? -1, 0)}`);
	}
	if(analyzer.flowrConfig.repl.queryStats !== false) {
		result.push(italic(`All queries together required ≈${printAsMs(results['.meta'].timing, 0)} (1ms accuracy, total ${printAsMs(totalInMs, 0)})`, formatter));
	}
	const summary = result.join('\n');
	/* a machine-readable result has to stay complete, and the config shortens itself, saying how to read the rest */
	const isComplete = Object.entries(results).some(([query, r]) => query === 'config' || (r as { formatted?: string }).formatted !== undefined);
	return formatter.format(isComplete ? summary : limitBullets(summary.split('\n'), analyzer.flowrConfig.repl.query?.limits).join('\n'));
}
