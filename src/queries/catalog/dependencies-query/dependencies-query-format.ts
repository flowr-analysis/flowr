import { filterLineParser, type BaseQueryFormat, type BaseQueryMeta, type BasicQueryData } from '../../base-query-format';
import { criteriaQueryCompleter } from '../../../cli/repl/parser/slice-query-parser';
import type { SlicingCriterion } from '../../../slicing/criterion/parse';
import { DfgVertex, VertexType } from '../../../dataflow/graph/vertex';
import type { DataflowGraph } from '../../../dataflow/graph/graph';
import { Dataflow } from '../../../dataflow/graph/df-helper';
import { OriginType } from '../../../dataflow/origin/dfg-get-origin';
import { EdgeType } from '../../../dataflow/graph/edge';
import { DataFrameFunctions } from '../../../abstract-interpretation/data-frame/dataframe-semantics';
import { BuiltInProcName } from '../../../dataflow/environments/built-in-proc-name';
import { RAccess } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-access';
import type { RArgument } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { EmptyArgument } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import type { ParentInformation } from '../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import type { NodeId } from '../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { queryHeader, summarizeIdsIfTooLong } from '../../query-print';
import type { SupportedQuery } from '../../query';
import { bold, faint, type OutputFormatter } from '../../../util/text/ansi';
import Joi from 'joi';
import { executeDependenciesQuery } from './dependencies-query-executor';
import type { FunctionInfo } from './function-info/function-info';
import { LibraryFunctions } from './function-info/library-functions';
import { SourceFunctions } from './function-info/source-functions';
import { computeRemoteFunctions, installsRemotely, remoteTarget } from './function-info/remote-functions';
import { computeReadFunctions } from './function-info/read-functions';
import { writeFunctionsOf } from './function-info/write-functions';
import { VisualizeFunctions } from './function-info/visualize-functions';
import { transformFunctions } from './function-info/transform-functions';
import { functionsTagged } from './function-info/tagged-functions';
import { SemanticCallTag } from '../../../dataflow/environments/built-in-props';
import type { CallContextQueryResult } from '../call-context-query/call-context-query-format';
import type { Range } from 'semver';
import type { AsyncOrSync, MarkOptional } from 'ts-essentials';
import type { NamespaceInfo } from '../../../project/plugins/file-plugins/files/flowr-namespace-file';
import { TestFunctions } from './function-info/test-functions';
import { type BrandedIdentifier, type BrandedNamespace, Identifier } from '../../../dataflow/environments/identifier';
import { RProject } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-project';
import { RNode } from '../../../r-bridge/lang-4.x/ast/model/model';
import { compactRecord } from '../../../util/objects';
import { RSymbol } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import { collectImplicitEchoes } from './implicit-echo';
import type { ReadOnlyFlowrAnalyzerContext } from '../../../project/context/flowr-analyzer-context';
import type { ReadOnlyFlowrAnalyzerEnvironmentContext } from '../../../project/context/flowr-analyzer-environment-context';
import { uniqueArray, uniqueArrayMerge } from '../../../util/collections/arrays';
import { getOrSet, memoize } from '../../../util/collections/defaultmap';
import { SourceRange } from '../../../util/range';
import { Constant, StdOut, Unknown } from './dependency-values';
export { Constant, Unknown } from './dependency-values';

/** {@link DependencyInfo#functionName} for an assumed base package: nothing in the code names it, so there is no call to report as `functionName`. */
export const Attached = '<attached>';

export interface DependencyCategorySettings {
	queryDisplayName?:   string
	functions:           readonly FunctionInfo[]
	/** this describes the global default value for this category, e.g., 'stdout' for write operations, please be aware, that this can be overwritten by a by-function default value */
	defaultValue?:       string
	/**
	 * An optional additional analysis step that is executed after the main function-based analysis has been performed.
	 * To add or modify dependency info entries, simply modify the `result` array.
	 * @param data          - The analyzer and what the queries share.
	 * @param ignoreDefault - Whether the default functions were ignored.
	 * @param functions     - The functions used for this category.
	 * @param queryResults  - The results of the call context query.
	 * @param result        - The current result array to which additional dependency info can be added.
	 */
	additionalAnalysis?: (data: BasicQueryData, ignoreDefault: boolean, functions: readonly FunctionInfo[], queryResults: CallContextQueryResult, result: DependencyInfo[]) => AsyncOrSync<void>
}

/** the built-in categories; what each searches for is derived per configuration, see {@link defaultDependencyCategories} */
export const DefaultDependencyCategoryNames = ['library', 'remote', 'source', 'read', 'write', 'visualize', 'transform', 'test', 'statistics', 'interactive'] as const;
export type DefaultDependencyCategoryName = typeof DefaultDependencyCategoryNames[number];

/** a definition or call reached again while working it out makes nothing new */
const NothingNew = { answer: false } as const;

/**
 * Tells whether the variable read at an id holds a data frame: it is defined by a call the data frame shape inference
 * knows to return one ({@link DataFrameFunctions}, like `read.csv` or `merge`), by a call handing back what it is
 * given (`(` in `d <- (data.frame(a = 1))`), by a copy of a variable holding one (`k <- d`), or by an assignment
 * into a part of one. What each definition and call
 * makes is only worked out once.
 */
function dataFrameHolders(graph: DataflowGraph): (id: NodeId) => boolean {
	/* all of it starts at a call making a data frame, without one nothing holds one */
	if(!graph.verticesOfType(VertexType.FunctionCall).some(([id]) => callsDataFrameFunction(graph, id))) {
		return () => false;
	}
	const holds = (id: NodeId): boolean => (Dataflow.origin(graph, id) ?? []).some(origin => (origin.type === OriginType.ReadVariableOrigin || origin.type === OriginType.WriteVariableOrigin)
		&& defines(origin.id));
	const defines = memoize((definition: NodeId) => Dataflow.targetsOf(graph, definition, EdgeType.DefinedBy).some(makes), NothingNew);
	const makes = memoize((by: NodeId): boolean => {
		const vertex = graph.getVertex(by);
		if(DfgVertex.isUse(vertex)) {
			/* a copy, `k <- d`, or what a call hands back, `(d)` */
			return holds(by);
		} else if(!DfgVertex.isFunctionCall(vertex)) {
			return false;
		} else if(DfgVertex.hasOrigin(vertex, BuiltInProcName.Replacement)) {
			const target = graph.idMap?.get(by);
			return RAccess.is(target) && holds((target.accessed as RNode<ParentInformation>).info.id);
		}
		return callsDataFrameFunction(graph, by) || Dataflow.targetsOf(graph, by, EdgeType.Returns).some(makes);
	}, NothingNew);
	return holds;
}

/** whether the call is one the data frame shape inference knows to return a data frame, see {@link DataFrameFunctions} */
function callsDataFrameFunction(graph: DataflowGraph, call: NodeId): boolean {
	const qualified = Dataflow.qualify(call, graph);
	const namespace = qualified === undefined ? undefined : Identifier.getNamespace(qualified);
	return qualified !== undefined && namespace !== undefined && DataFrameFunctions.has(`${namespace}::${Identifier.getName(qualified)}`);
}

/** data.table's arguments of `[` that group what `j` computes, `dt[, mean(x), by = g]` */
const GroupingArguments: ReadonlySet<BrandedIdentifier> = new Set(['by', 'keyby']);

/** an entry for a call transforming the data the symbol `target` holds */
function transformOf(nodeId: NodeId, functionName: Identifier, target: RSymbol<ParentInformation>): DependencyInfo {
	const name = Identifier.getName(target.content);
	return { nodeId, functionName, assignedTo: name, inputVariables: [name] };
}

/**
 * What transforms data by its syntax rather than by a function: data.table's update by reference (`dt[, z := x + 1]`)
 * and grouping (`dt[, mean(x), by = g]`), and an assignment into a part of a data frame, like `d$y <- d$x * 2` or
 * `d[d$x > 1, "z"] <- 0`. The last only where the target is a data frame, see {@link dataFrameHolders}, as `x[1] <- 2`
 * on a vector transforms no data.
 */
async function dataFrameParts(data: BasicQueryData): Promise<DependencyInfo[]> {
	const [dataflow, ast] = await Promise.all([data.analyzer.dataflow(), data.analyzer.normalize()]);
	/* an update by reference or a grouping */
	const groups = (a: RArgument<ParentInformation> | typeof EmptyArgument) => a !== EmptyArgument && ((a.name !== undefined && GroupingArguments.has(Identifier.getName(a.name.content)))
		|| (a.value !== undefined && DfgVertex.hasOrigin(dataflow.graph.getVertex(a.value.info.id), BuiltInProcName.TableAssignment)));
	const byTable: DependencyInfo[] = [];
	RProject.visitAst(ast.ast, n => {
		if(RAccess.is(n) && n.operator === '[' && RSymbol.is(n.accessed) && n.access.some(groups)) {
			/* an update by reference changes the table itself, a grouping yields a new one */
			const updates = n.access.some(a => a !== EmptyArgument && a.value !== undefined && DfgVertex.hasOrigin(dataflow.graph.getVertex(a.value.info.id), BuiltInProcName.TableAssignment));
			const name = Identifier.getName(n.accessed.content);
			byTable.push({ nodeId: n.info.id, functionName: '[', inputVariables: [name], ...updates ? { assignedTo: name } : {} });
		}
	});
	const parts = dataflow.graph.verticesOfType(VertexType.FunctionCall)
		.filter(([, call]) => DfgVertex.hasOrigin(call, BuiltInProcName.Replacement))
		.flatMap(([id, call]) => {
			const node = ast.idMap.get(id);
			return RAccess.is(node) && RSymbol.is(node.accessed) ? [{ id, functionName: call.name, target: node.accessed }] : [];
		}).toArray();
	if(parts.length === 0) {
		return byTable;
	}
	const holds = dataFrameHolders(dataflow.graph);
	return [...byTable, ...parts.filter(p => holds(p.target.info.id)).map(p => transformOf(p.id, p.functionName, p.target))];
}

/**
 * The categories flowR searches for by default. The functions of the categories flowR derives from its
 * built-ins follow the ones the analyzer registered, so a configured built-in is searched for and a dropped
 * one is not; the result is shared per configuration.
 */
export const defaultDependencyCategories = (ctx: ReadOnlyFlowrAnalyzerContext): Record<DefaultDependencyCategoryName, DependencyCategorySettings> => ctx.env.derive(dependencyCategoriesOf);

const dependencyCategoriesOf = (env: ReadOnlyFlowrAnalyzerEnvironmentContext): Record<DefaultDependencyCategoryName, DependencyCategorySettings> => ({
	'library': {
		queryDisplayName:   'Libraries',
		functions:          LibraryFunctions,
		defaultValue:       Unknown,
		/* for libraries, we have to additionally track all uses of `::` and `:::`, for this we currently simply traverse all uses */
		additionalAnalysis: async(data, ignoreDefault, _functions, _queryResults, result) => {
			if(!ignoreDefault) {
				RProject.visitAst((await data.analyzer.normalize()).ast, node => {
					let ns: BrandedNamespace | undefined;
					if(RSymbol.is(node) && (ns = Identifier.getNamespace(node.content)) !== undefined) {
						const dep = data.analyzer.inspectContext().deps.getDependency(ns);
						/* we should improve the identification of ':::' */
						result.push({
							nodeId:             node.info.id,
							functionName:       RNode.lexeme(node).includes(':::') ? ':::' : '::',
							value:              String(ns),
							versionConstraints: dep?.versionConstraints,
							derivedRange:       dep?.effectiveRange,
							namespaceInfo:      dep?.namespaceInfo
						});
					}
				});
			}
		}
	},
	'remote': {
		queryDisplayName:   'Remote Installs',
		functions:          env.deriveFromDefinitions(computeRemoteFunctions),
		defaultValue:       Unknown,
		/* the value is the reference as written, which names the package only implicitly; a plain name comes from a configured repository */
		additionalAnalysis: (_data, _ignoreDefault, _functions, _queryResults, result) => {
			const remote = result.filter(info => installsRemotely(info.value)).map(info => ({ ...info, ...remoteTarget(info.value) }));
			result.splice(0, result.length, ...remote);
		}
	},
	'source': { queryDisplayName: 'Sourced Files', functions: SourceFunctions, defaultValue: Unknown },
	'read':   { queryDisplayName: 'Read Data', functions: env.deriveFromDefinitions(computeReadFunctions), defaultValue: Unknown },
	'write':  {
		queryDisplayName:   'Outputs',
		functions:          env.derive(writeFunctionsOf),
		defaultValue:       StdOut,
		/* what the top level prints on its own is an output like any other, marked {@link DependencyInfo#implicit} */
		additionalAnalysis: async(data, ignoreDefault, _functions, queryResults, result) => {
			/* without implicit echo (e.g. in a package, whose top-level code runs at install time) nothing is auto-printed */
			if(ignoreDefault || data.analyzer.flowrConfig.project.assumeImplicitEcho === false) {
				return;
			}
			const [ast, dataflow] = await Promise.all([data.analyzer.normalize(), data.analyzer.dataflow()]);
			/* a call reported as an output already is not repeated, any other still prints a visible result */
			const accountedFor = new Set(Object.values(queryResults?.kinds['write']?.subkinds ?? {}).flat().map(r => r.id));
			const invisible = Object.values(defaultDependencyCategories(data.analyzer.inspectContext())).flatMap(c => c.functions.filter(f => f.invisible));
			collectImplicitEchoes(ast, dataflow, accountedFor, invisible, result);
		}
	},
	'visualize': { queryDisplayName: 'Visualizations', functions: VisualizeFunctions },
	'transform': {
		queryDisplayName:   'Data Transformations',
		functions:          transformFunctions(env.builtInIndex),
		additionalAnalysis: async(data, ignoreDefault, _functions, _queryResults, result) => {
			if(!ignoreDefault) {
				result.push(...await dataFrameParts(data));
			}
		}
	},
	'test':        { queryDisplayName: 'Tests', functions: TestFunctions },
	'statistics':  { queryDisplayName: 'Statistics', functions: functionsTagged(env.builtInIndex, SemanticCallTag.Statistics) },
	'interactive': { queryDisplayName: 'Interactive Use', functions: functionsTagged(env.builtInIndex, SemanticCallTag.Interactive) }
});
export type DependencyCategoryName = DefaultDependencyCategoryName | string;

export interface DependenciesQuery extends BaseQueryFormat, Partial<Record<`${DefaultDependencyCategoryName}Functions`, readonly FunctionInfo[]>> {
	readonly type:                    'dependencies'
	readonly enabledCategories?:      readonly DependencyCategoryName[]
	readonly ignoreDefaultFunctions?: boolean
	/** Naming a built-in category extends it; use `ignoreDefaultFunctions` to drop the built-in functions. */
	readonly additionalCategories?:   Record<string, MarkOptional<DependencyCategorySettings, 'additionalAnalysis'>>
	/**
	 * Also report the base packages R attaches on startup (see `attachedBasePackages`) that the code calls into
	 * but never asks for via `library()`/`require()`/`::`, as `library` entries marked {@link DependencyInfo#implicit}.
	 * `base` is among them, flagged {@link DependencyInfo#alwaysAttached} because it cannot be detached.
	 * Off by default: for most callers these are noise, not a dependency they need to act on.
	 */
	readonly assumedPackages?:        boolean
	/**
	 * Focus on the dependencies at these criteria, like `2@read.csv`: the answer names every node that takes part in them,
	 * what they depend on and what depends on them, in {@link DependenciesQueryMeta#focus}, so a client can gray out the rest.
	 */
	readonly focus?:                  readonly SlicingCriterion[]
}

export interface DependenciesQueryMeta extends BaseQueryMeta {
	/** the nodes taking part in the dependencies the query {@link DependenciesQuery#focus|focuses} on */
	readonly focus?: readonly NodeId[]
}

export type DependenciesQueryResult = { readonly '.meta': DependenciesQueryMeta } & { [C in DefaultDependencyCategoryName]: DependencyInfo[] } & { [S in string]?: DependencyInfo[] };

/** The dependencies at one node, by category. */
export type DependencyEntries = { readonly [C in DependencyCategoryName]?: readonly DependencyInfo[] };

export interface DependencyInfo extends Record<string, unknown> {
	nodeId?:             NodeId
	alwaysAttached?:     boolean
	/** the called name; an {@link Identifier}, so a namespaced call like `maps::map` keeps its package */
	functionName:        Identifier
	linkedIds?:          readonly NodeId[]
	/**
	 * Set on a call of a function of the program that does what this entry reports, transitively: the call of
	 * `report()` writes what the `cat()` in its body writes. It names the entry within the called function. The
	 * {@link value} is the one of this call, `save("a.csv")` writes `a.csv` even if other calls of `save` name other files.
	 */
	via?:                NodeId
	/**
	 * The other statements that build this output: for a plot, the addons drawn onto it and, when it lands in a
	 * file, the device opener and closer around it. Answers *which statements produce this output* without
	 * rebuilding it from {@link linkedIds}. A part is reported as an entry of its own as well, so to count
	 * plots rather than graphics calls, count the entries no other entry lists in its parts.
	 */
	parts?:              readonly NodeId[]
	/**
	 * the argument the value was read from, under the id the {@link InputSourcesQuery} reports it with: ask that
	 * query about {@link nodeId} and this entry of its answer says whether the value is a glob, a prompt, ...
	 */
	argumentId?:         NodeId
	/** the lexeme is presented whenever the specific info is {@link Unknown} or {@link Constant} */
	lexemeOfArgument?:   string;
	/** The library name, file, source, destination etc. being sourced, read from, or written to. */
	value?:              string
	/**
	 * The variables the result of the call is computed from, resolved through the dataflow graph: `df` for
	 * `df |> filter(x > 1)` (where `x` names a column) and `a`, `b` for `left_join(a, b)`; an addon to a plot draws its
	 * data. Reported for the `write`, `visualize` and `transform` categories.
	 */
	inputVariables?:     readonly BrandedIdentifier[]
	/**
	 * The variable the result of the call is assigned to, following every call that hands it on (a pipe into a call,
	 * `( )`, a `+` adding to a plot) up to `<-`, `=` or `->`.
	 * Reported for the `read`, `visualize` and `transform` categories.
	 */
	assignedTo?:         BrandedIdentifier
	/** for a plot, the title its `ggtitle`, `labs(title = )` or `main =` states */
	title?:              string
	/** for a plot, the file it is written to by `ggsave` or by a graphics device open when it is drawn */
	savedTo?:            string
	/** the output is not written by a call asking for it: R echoes the top-level statement on its own */
	implicit?:           boolean
	versionConstraints?: readonly Range[],
	derivedRange?:       Range,
	namespaceInfo?:      NamespaceInfo,
	/** the package the dependency provides, when the {@link value} names it only implicitly (a `user/repo` slug, a clone url) */
	packageName?:        string
	/** the revision such a reference pins, the `v1.2` of `user/repo@v1.2` */
	revision?:           string
}

/** What we could not resolve, by the code that is in its place */
function unresolvedName(code: string | undefined): string {
	const line = code?.replace(/\s+/g, ' ');
	return line ? `<unresolved: ${line.length > 40 ? line.slice(0, 39) + '…' : line}>` : '<unresolved>';
}

function printResultSection(title: string, infos: DependencyInfo[], result: string[], formatter: OutputFormatter): void {
	if(infos.length <= 0) {
		return;
	}
	/* one line per dependency: the value (package/file) up front, how it is used as a faint suffix, and the same use at several places merged */
	const uses = Map.groupBy(infos, i => {
		/* neither names a resource: inline data is resolved but no path, `unknown` is a path we could not resolve */
		const stands = i.value === Constant ? '<inline data>' : i.value === Unknown || i.value === undefined ? unresolvedName(i.lexemeOfArgument) : undefined;
		const value = stands !== undefined ? faint(stands, formatter) : bold(i.value as string, formatter);
		const version = i.derivedRange !== undefined ? ` ${faint(i.derivedRange.format(), formatter)}` : '';
		/* an output nothing asked for reads like every other one, so it says that it is the top level echoing */
		const how = i.nodeId !== undefined ? `${i.implicit ? 'auto-printed by' : 'via'} ${Identifier.getName(i.functionName)}`
			: i.alwaysAttached ? 'always attached by R' : 'attached by R at startup';
		return `${value}${version} ${faint(how, formatter)}`;
	});
	result.push(`   ${bold(title, formatter)} ${faint(`(${infos.length}${uses.size < infos.length ? `, ${uses.size} distinct` : ''})`, formatter)}`);
	for(const [use, at] of uses) {
		const nodes = at.flatMap(i => i.nodeId ?? []);
		const linked = uniqueArray(at.flatMap(i => i.linkedIds ?? []));
		const where = [
			...nodes.length > 1 ? [`${nodes.length}×`] : [],
			...nodes.length > 0 ? [`node${nodes.length > 1 ? 's' : ''} ${summarizeIdsIfTooLong(formatter, nodes)}`] : [],
			...linked.length > 0 ? [`${nodes.length > 0 ? 'linked' : 'used at'} ${summarizeIdsIfTooLong(formatter, linked)}`] : []
		];
		result.push(`     ${use}${where.length > 0 ? ` ${faint(`(${where.join(', ')})`, formatter)}` : ''}`);
	}
}

/**
 * Gets all dependency categories, including user-defined additional categories.
 * A category named like a built-in one extends it instead of replacing it.
 */
export function getAllCategories(queries: readonly DependenciesQuery[], ctx: ReadOnlyFlowrAnalyzerContext): Record<DependencyCategoryName, DependencyCategorySettings> {
	const categories: Record<DependencyCategoryName, DependencyCategorySettings> = { ...defaultDependencyCategories(ctx) };
	for(const query of queries) {
		for(const [name, settings] of Object.entries(query.additionalCategories ?? {})) {
			const known = categories[name];
			categories[name] = known === undefined ? settings : {
				...known,
				...compactRecord(settings),
				functions: [...known.functions, ...settings.functions]
			};
		}
	}
	return categories;
}

/** every category a set of queries reports on, which is what the results are keyed by; no built-in has to be read for that */
export function getAllCategoryNames(queries: readonly DependenciesQuery[]): DependencyCategoryName[] {
	return uniqueArrayMerge(DefaultDependencyCategoryNames, queries.flatMap(query => Object.keys(query.additionalCategories ?? {})));
}

const functionInfoSchema: Joi.ArraySchema = Joi.array().items(Joi.object({
	name:         Joi.string().required().description('The name of the library function.'),
	package:      Joi.string().optional().description('The package name of the library function'),
	argIdx:       Joi.alternatives(Joi.number(), Joi.string().valid('unnamed')).optional().description('The index of the argument that contains the library name, `unnamed` for any argument given without a name.'),
	argName:      Joi.string().optional().description('The name of the argument that contains the library name.'),
	resolveValue: Joi.alternatives(Joi.boolean(), Joi.string().valid('library')).optional().description('Whether to resolve the value of the argument when it is no constant (`library` resolves it as a package name, as `library` does when `character.only` is set).'),
	defaultValue: Joi.string().optional().description('The value to report when the call names none.'),
	ignoreIf:     Joi.string().valid('arg-missing', 'mode-only-read', 'mode-only-write', 'arg-true', 'arg-false').optional().description('When a call of the function is no dependency after all, e.g. `arg-missing` if the argument is not given.')
})).optional();

export const DependenciesQueryDefinition = {
	title:           'Dependencies Query',
	executor:        executeDependenciesQuery,
	asciiSummarizer: async(formatter, analyzer, queryResults, result, queries) => {
		const out = queryResults as DependenciesQueryResult;
		result.push(queryHeader('dependencies', formatter, out['.meta'].timing));
		for(const [category, value] of Object.entries(getAllCategories(queries as DependenciesQuery[], analyzer.inspectContext()))) {
			printResultSection(value.queryDisplayName ?? category, out[category] ?? [], result, formatter);
		}
		const focus = out['.meta'].focus;
		if(focus !== undefined) {
			const { idMap } = await analyzer.normalize();
			const lines = uniqueArray(focus.flatMap(id => SourceRange.getStartLine(idMap.get(id)?.location) ?? [])).sort((a, b) => a - b);
			result.push(`   ${bold('focus', formatter)} ${faint('the lines taking part:', formatter)} ${lines.join(', ')}`);
		}
		return true;
	},
	fromLine:  filterLineParser('dependencies', 'focus'),
	completer: criteriaQueryCompleter,
	syntax:    '@dependencies (<crit>;...) <code | file://path>',
	schema:    Joi.object({
		type:                   Joi.string().valid('dependencies').required().description('The type of the query.'),
		ignoreDefaultFunctions: Joi.boolean().optional().description('Should the set of functions that are detected by default be ignored/skipped? Defaults to false.'),
		...Object.fromEntries(DefaultDependencyCategoryNames.map(c => [`${c}Functions`, functionInfoSchema.description(`The set of ${c} functions to search for.`)])),
		enabledCategories:      Joi.array().optional().items(Joi.string()).description('A set of flags that determines what types of dependencies are searched for. If unset, all dependency types are searched for.'),
		focus:                  Joi.array().items(Joi.string()).optional().description('Focus on the dependencies at these slicing criteria: the result names every node taking part in them in `.meta.focus`.'),
		assumedPackages:        Joi.boolean().optional().description('Also report the base packages R attaches on startup (e.g. `stats` for a bare `sd()`) that the code uses but never asks for explicitly, as `library` entries marked `implicit`. `base` is reported too, additionally marked `alwaysAttached`. Defaults to false.'),
		additionalCategories:   Joi.object().allow(Joi.object({
			queryDisplayName: Joi.string().description('The display name in the query result.'),
			functions:        functionInfoSchema.description('The functions that this additional category should search for.'),
			defaultValue:     Joi.string().description('The default value to return when there is no value to gather from the function information.').optional()
		})).description('A set of additional, user-supplied dependency categories, whose results will be included in the query return value. Using the name of a built-in category extends it instead of replacing it.').optional()
	}).description('The dependencies query retrieves and returns the set of all dependencies in the dataflow graph, which includes libraries, sourced files, read data, and written data.'),
	examples: [
		{
			title:       'Only some categories',
			description: '`enabledCategories` restricts the answer to the categories named, here the libraries and the files read.',
			code:        'library(dplyr)\nread.csv("data.csv")',
			query:       { type: 'dependencies', enabledCategories: ['library', 'read'] }
		},
		{
			title:       'Teaching it a reader of your own',
			description: 'A `<category>Functions` entry adds functions to the defaults of a category: `load_data` reads the file its first argument names.',
			code:        'load_data("lab.csv")',
			query:       { type: 'dependencies', enabledCategories: ['read'], readFunctions: [{ name: 'load_data', argIdx: 0 }] }
		},
		{
			title:       'Replacing the defaults',
			description: 'With `ignoreDefaultFunctions`, only the functions given count: here `load_pkg` loads a library, but `library` does not. `resolveValue` resolves the argument through the variable `pkg`.',
			code:        'pkg <- "dplyr"\nload_pkg(pkg)\nlibrary(ggplot2)',
			query:       { type: 'dependencies', ignoreDefaultFunctions: true, enabledCategories: ['library'], libraryFunctions: [{ name: 'load_pkg', argIdx: 0, resolveValue: true }] }
		},
		{
			title:       'A category of your own',
			description: '`additionalCategories` adds categories next to the built-in ones, here every call of `Sys.time` as a `clock` dependency. Naming a built-in category extends it instead.',
			code:        'Sys.time()',
			query:       { type: 'dependencies', enabledCategories: ['clock'], additionalCategories: { clock: { queryDisplayName: 'Clock', functions: [{ name: 'Sys.time' }], defaultValue: 'now' } } }
		},
		{
			title:       'What R attaches on its own',
			description: 'With `assumedPackages`, a bare `sd` reports the `stats` package R attaches on start, as an `implicit` library entry.',
			code:        'sd(1:3)',
			query:       { type: 'dependencies', assumedPackages: true, enabledCategories: ['library'] }
		},
		{
			title:       'The lines behind a dependency',
			description: '`focus` names, in `.meta.focus`, every node taking part in the dependencies at the given criteria, here the file written in line 2 and the read flowing into it.',
			code:        'd <- read.csv("in.csv")\nwrite.csv(d, "out.csv")',
			query:       { type: 'dependencies', focus: ['2@write.csv'] }
		}
	],
	flattenInvolvedNodes: (queryResults, query): NodeId[] => {
		const out = queryResults as DependenciesQueryResult;
		return getAllCategoryNames(query as DependenciesQuery[]).flatMap(c => out[c] ?? []).map(o => o.nodeId).filter((id): id is NodeId => id !== undefined);
	},
	entriesByNode: (queryResults): ReadonlyMap<NodeId, DependencyEntries> => {
		const { '.meta': _, ...categories } = queryResults as DependenciesQueryResult;
		const entries = new Map<NodeId, Record<DependencyCategoryName, DependencyInfo[]>>();
		for(const [category, infos] of Object.entries(categories)) {
			for(const info of infos ?? []) {
				if(info.nodeId !== undefined) {
					(getOrSet(entries, info.nodeId, () => ({}))[category] ??= []).push(info);
				}
			}
		}
		return entries;
	}
} as const satisfies SupportedQuery<'dependencies'>;
