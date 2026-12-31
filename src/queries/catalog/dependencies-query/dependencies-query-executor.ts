import { SliceDirection } from '../../../util/slice-direction';
import { SlicingCriterion } from '../../../slicing/criterion/parse';
import { Attached, defaultDependencyCategories, type DefaultDependencyCategoryName, type DependenciesQuery, type DependenciesQueryResult, type DependencyCategoryName, type DependencyCategorySettings, type DependencyInfo, getAllCategories } from './dependencies-query-format';
import { ConsoleStreams, Constant, Unknown } from './dependency-values';
import { type CallContextQuery, CallContextQueryDefinition, type CallContextQueryResult } from '../call-context-query/call-context-query-format';
import { DfgVertex, type DataflowGraphVertexFunctionCall } from '../../../dataflow/graph/vertex';
import { Identifier, PkgName, type BrandedIdentifier, type BrandedNamespace } from '../../../dataflow/environments/identifier';
import { Dataflow } from '../../../dataflow/graph/df-helper';
import { type DataflowGraph, FunctionArgument } from '../../../dataflow/graph/graph';
import { NodeId } from '../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { EdgeType } from '../../../dataflow/graph/edge';
import type { BasicQueryData } from '../../base-query-format';
import { metaSince } from '../../query-meta';
import { compactRecord } from '../../../util/objects';
import { type DependencyInfoLinkAttachedInfo, DependencyInfoLinkConstraint, type FunctionInfo, type FunctionArgInfo } from './function-info/function-info';
import { CallTargets } from '../call-context-query/identify-link-to-last-call-relation';
import { getArgumentStringValue, type OpenedResources } from '../../../dataflow/eval/resolve/resolve-argument';
import type { DataflowInformation } from '../../../dataflow/info';
import type { FlowrConfig } from '../../../config';
import { guard, isNotUndefined } from '../../../util/assert';
import type { ReadOnlyFlowrAnalyzerContext } from '../../../project/context/flowr-analyzer-context';
import type { NormalizedAst } from '../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import { RNode } from '../../../r-bridge/lang-4.x/ast/model/model';
import { linkPlotsToDevices } from './link-devices';
import { uniqueArray, uniqueArrayBy } from '../../../util/collections/arrays';
import { memoize } from '../../../util/collections/defaultmap';
import { attachesPackage } from './function-info/library-functions';
import { describePlots } from './plot-description';
import { assignmentOf, type FlowMemo, inputVariablesOf, makeFlowMemo } from './data-flow';
import { MatchArgs } from '../../../dataflow/graph/match-args';
import { RFunctionCall } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { RArgument } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { RFunctionDefinition } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';
import { AttachedBasePackageSet, attachedBasePackages } from '../../../util/r-base-packages';
import type { CallContext } from '../../../dataflow/eval/resolve/alias-tracking';

/** the outputs and the plots are linked, so neither is worked out without the other */
const PlotsAndOutputs: readonly DependencyCategoryName[] = ['write', 'visualize'];

/**
 * Categories worked out together and everything their entries depend on: what the queries state about them and about the
 * libraries, as what is attached decides which package a bare call belongs to. Equal requests share one answer.
 */
interface CategoryRequest {
	readonly categories: readonly DependencyCategoryName[]
	/** per category of {@link categories} and then the libraries, what each query asking for it states */
	readonly stated:     readonly unknown[]
}

/** Executes a dependencies query. */
export async function executeDependenciesQuery({
	analyzer,
}: BasicQueryData, queries: readonly DependenciesQuery[]): Promise<DependenciesQueryResult> {
	const data = { analyzer };

	await analyzer.normalize();
	const dataflow = await analyzer.dataflow();

	const now = Date.now();
	const ctx = analyzer.inspectContext();
	const categories = Object.keys(getAllCategories(queries, ctx));
	const asked = categories.filter(c => queries.some(q => asksFor(q, c)));
	/* each is its own question, so that a later query for only some of them finds these answered */
	const units = uniqueArray(asked.map(c => PlotsAndOutputs.includes(c) ? PlotsAndOutputs : [c]));
	const requests = units.map(unit => categoryRequest(queries, unit));
	async function analyze(missing: readonly CategoryRequest[]) {
		const found = await analyzeCategories(data, queries, new Set(missing.flatMap(r => r.categories)));
		return missing.map(r => Object.fromEntries(r.categories.map(c => [c, found[c] ?? []])));
	}
	const answers = analyzer.flowrConfig.optimize.shareQueries
		? await ctx.derived.deriveEach(analyzeCategories, requests, analyze)
		: await analyze(requests);

	const found: CategoryEntries = {};
	for(const answer of answers) {
		Object.assign(found, answer);
	}
	/* a category worked out only as the context of another one is not reported */
	const results: CategoryEntries = Object.fromEntries(categories.map(c => [c, asked.includes(c) ? found[c] : []]));

	if(queries.some(q => q.assumedPackages && enables(q, 'library'))) {
		const named = (results.library ?? []).map(r => r.value)
			.filter((v): v is string => v !== undefined && v !== Unknown && v !== Constant);
		const explicit = new Set(named);
		const assumed = assumedBasePackageEntries(dataflow.graph, ctx.resolvedRVersion, explicit);
		if(assumed.length > 0) {
			results.library = (results.library ?? []).concat(assumed);
		}
	}

	const criteria = queries.flatMap(q => q.focus ?? []);
	const focus = criteria.length > 0 ? await focusOf(data, criteria) : undefined;
	const meta = { ...metaSince(now)['.meta'], ...focus === undefined ? {} : { focus } };
	return { '.meta': meta, ...results } as DependenciesQueryResult;
}

function categoryRequest(queries: readonly DependenciesQuery[], unit: readonly DependencyCategoryName[]): CategoryRequest {
	const stated = [...unit, 'library'].map(category => askersOf(queries, category).map(query => [
		query.ignoreDefaultFunctions === true,
		query[`${category as DefaultDependencyCategoryName}Functions`],
		query.additionalCategories?.[category]
	]));
	return { categories: unit, stated };
}

/** The entries by their category. */
type CategoryEntries = { [C in DependencyCategoryName]?: DependencyInfo[] };

/** The entries of the `categories` (and of the libraries, which the others need), all searched for at once. */
async function analyzeCategories(
	data: BasicQueryData,
	queries: readonly DependenciesQuery[],
	categories: ReadonlySet<DependencyCategoryName>
): Promise<CategoryEntries> {
	const { analyzer } = data;
	const normalize = await analyzer.normalize();
	const dataflow = await analyzer.dataflow();
	const config = analyzer.flowrConfig;
	const ctx = analyzer.inspectContext();
	const { functions, keepsDefaults } = functionsToCheck(queries, new Set(categories).add('library'), ctx);

	const anyFunction = functions.values().some(f => f.length > 0);
	const queryResults = !anyFunction ? { kinds: {}, '.meta': { timing: 0 } } :
		/* directly, as the entries are shared already, and thousands of functions make for a key of more than a megabyte */
		await CallContextQueryDefinition.executor(data, functions.entries().flatMap(makeCallContextQuery).toArray());
	const g = getAllCategories(queries, ctx);

	const run: QueryRun = { dataflow, config, normalize, memo: makeFlowMemo(), formals: formalsLookup(dataflow.graph, ctx), revalue: new Map(), opened: new Map() };
	/* the packages the code attaches decide which package a bare call further down belongs to */
	const library = getResults(g, run, queryResults, 'library', functions.get('library') ?? [], data);
	const attaching = library.filter(attachesPackage);
	const entryKey = (e: DependencyInfo) => `${String(e.nodeId)}\0${String(e.argumentId)}\0${e.value ?? ''}`;
	type Searched = [DependencyCategoryName, FunctionInfo[]];
	async function entriesOf([category, searched]: Searched): Promise<[DependencyCategoryName, DependencyInfo[]]> {
		const found = category === 'library' ? library : getResults(g, run, queryResults, category, searched, data, attaching);
		/* a call of an alias of several functions of the category, `if(u) r <- read.csv else r <- read.table`, is one entry */
		const entries = uniqueArrayBy(found, entryKey);
		/* only default categories allow additional analyses */
		if(categories.has(category)) {
			await g[category]?.additionalAnalysis?.(data, !keepsDefaults.has(category), searched, queryResults, entries);
		}
		return [category, entries];
	}
	const results: CategoryEntries = Object.fromEntries(await Promise.all(functions.entries().map(entriesOf)));

	/* also without a device: a plot on screen has no file, but still has the addons drawn onto it */
	if(results.visualize?.length) {
		linkPlotsToDevices(results.write ?? [], results.visualize, dataflow, normalize, ctx);
		describePlots(results.write ?? [], results.visualize, run, ctx);
		inheritPlotInputs(results.visualize);
	}

	for(const [category, found] of Object.entries(results)) {
		if(found !== undefined && !NotPassedOnByCalls.has(category)) {
			results[category] = [...found, ...callSitesOf(found, dataflow.graph, normalize, run.revalue)];
		}
	}

	return results;
}

/** the nodes taking part in what the `criteria` name: the nodes themselves, what they depend on, and what depends on them */
async function focusOf(data: BasicQueryData, criteria: readonly SlicingCriterion[]): Promise<NodeId[]> {
	const { 'static-slice': slices } = await data.analyzer.query([SliceDirection.Backward, SliceDirection.Forward].map(direction =>
		({ type: 'static-slice', criteria: [...criteria], direction, noReconstruction: true })));
	const ast = await data.analyzer.normalize();
	const named = criteria.map(c => SlicingCriterion.tryParse(c, ast.idMap)).filter(isNotUndefined);
	return uniqueArray([...named, ...Object.values(slices.results).flatMap(r => [...r.slice.result])]);
}

/** what a call of a function does not do itself: loading a package or a script there is still what the function does */
const NotPassedOnByCalls: ReadonlySet<string> = new Set(['library', 'source', 'remote']);

/**
 * The calls of the program's functions that do what the entries within their bodies do, transitively: a call of `report()`
 * writes what the `cat()` in its body writes, and so does every call of a function that calls `report()`.
 * A call gets the values the entry has for just this call, as `save("a.csv")` writes `a.csv` only, even though the
 * `write.csv(d, n)` in the body of `save` writes whatever any call names. Where the entry cannot be asked again, a call
 * only passes on a sole value, as it cannot tell which of several is its own.
 */
function callSitesOf(found: readonly DependencyInfo[], graph: DataflowGraph, ast: NormalizedAst, revalue: ReadonlyMap<NodeId, Revalue>): DependencyInfo[] {
	/* the calls a chain runs through to the entry it ends in, the root, whose values are asked for again */
	interface Chain { readonly nodeId: NodeId, readonly entries: readonly DependencyInfo[], readonly root: NodeId, readonly context: CallContext }
	/* a call already found doing this needs no entry for it, but two writes of one file in one body both pass on to the call */
	const named = (value: string | undefined) => value !== undefined && value !== Unknown && value !== Constant && !ConsoleStreams.has(value);
	const key = (id: NodeId | undefined, value: string | undefined, root?: NodeId) => `${String(id)}\0${value ?? ''}\0${named(value) ? String(root) : ''}`;
	const known = new Set(found.map(f => key(f.nodeId, f.value)));
	const byNode = Map.groupBy(found.filter(f => f.nodeId !== undefined), f => f.nodeId as NodeId);
	/* asking again is only sound where it states what the entries say without a context, an analysis after the
	 * values (a plot taking the file of its device) may have changed them; only asked for entries some call reaches */
	const askable = memoize((root: NodeId): boolean => {
		const again = revalue.get(root)?.(new Map());
		return again !== undefined && new Set(again).symmetricDifference(new Set(byNode.get(root)?.map(e => e.value))).size === 0;
	});
	const queue: Chain[] = [...byNode.entries().map(([id, entries]) => ({ nodeId: id, entries, root: id, context: new Map() }))];
	const added: DependencyInfo[] = [];
	for(const chain of queue) {
		const definition = RNode.findEnclosing(chain.nodeId, ast.idMap, RFunctionDefinition.is);
		if(definition === undefined) {
			continue;
		}
		const sole = uniqueArray(chain.entries.map(e => e.value));
		const ask = askable(chain.root) ? revalue.get(chain.root) : undefined;
		for(const call of Dataflow.sourcesOf(graph, definition, EdgeType.Calls)) {
			const vertex = graph.getVertex(call);
			if(!DfgVertex.isFunctionCall(vertex)) {
				continue;
			}
			const context = () => new Map(chain.context).set(definition, call);
			const asked = ask?.(context());
			const values = asked?.length ? asked : sole.length === 1 ? sole : [undefined];
			const sites = uniqueArray(values).filter(v => !known.has(key(call, v)) && !known.has(key(call, v, chain.root))).map((value): DependencyInfo => {
				known.add(key(call, value, chain.root));
				return { functionName: vertex.name ?? chain.entries[0].functionName, nodeId: call, via: chain.nodeId, ...value === undefined ? {} : { value } };
			});
			if(sites.length > 0) {
				added.push(...sites);
				queue.push({ nodeId: call, entries: sites, root: chain.root, context: context() });
			}
		}
	}
	return added;
}

/**
 * What one run of the query computes once and hands to every part: the analysis results, the memo of what is asked
 * about the same calls again and again, and the formals of the calls. Nothing of it outlives the run.
 */
export interface QueryRun {
	readonly dataflow:  DataflowInformation
	readonly config:    FlowrConfig
	readonly normalize: NormalizedAst
	readonly memo:      FlowMemo
	/** the formals of the call, give its qualified name if known already */
	readonly formals:   (vertex: DataflowGraphVertexFunctionCall, qualified?: Identifier) => readonly BrandedIdentifier[] | undefined
	/** how the values of the entries of a call come about, so a call of the function around it can ask again for its own */
	readonly revalue:   Map<NodeId, Revalue>
	/** what the arguments read from, asked for again with every call context */
	readonly opened:    OpenedResources
}

/** the values the entries of a call get when the functions around it are resolved for the calls the context names */
type Revalue = (callContext: CallContext) => readonly string[] | undefined;

/**
 * The formals of a call (see {@link MatchArgs.formalsOf}), looked up once per function the calls reach among the
 * built-ins and the signature database, as decoding the database's entry is what makes this costly. A call that
 * may reach a definition of the code is asked directly, its formals are in the AST.
 */
function formalsLookup(dfg: DataflowGraph, ctx: ReadOnlyFlowrAnalyzerContext): QueryRun['formals'] {
	const byFunction = new Map<string, readonly BrandedIdentifier[] | undefined>();
	return (vertex, qualified) => {
		const call = dfg.idMap?.get(vertex.id);
		if(!RFunctionCall.is(call)) {
			return undefined;
		} else if(Dataflow.targetsOf(dfg, vertex.id, EdgeType.Calls).some(t => !NodeId.isBuiltIn(t))) {
			return MatchArgs.formalsOf(call, dfg, ctx);
		}
		const key = Identifier.toString(qualified ?? Dataflow.qualify(vertex.id, dfg, false) ?? vertex.name);
		if(!byFunction.has(key)) {
			byFunction.set(key, MatchArgs.formalsOf(call, dfg, ctx));
		}
		return byFunction.get(key);
	};
}

/** One implicit `library` entry per attached base package that the graph uses but that is not loaded explicitly. */
function assumedBasePackageEntries(dfg: DataflowGraph, rVersion: string, explicit: ReadonlySet<BrandedNamespace>): DependencyInfo[] {
	const used: { id: NodeId, pkg: BrandedNamespace }[] = [];
	for(const [id, qualified] of Dataflow.qualifyAll(dfg, true)) {
		const pkg = Identifier.getNamespace(qualified);
		if(pkg !== undefined && !explicit.has(pkg) && AttachedBasePackageSet.has(pkg)) {
			used.push({ id, pkg });
		}
	}
	const usedBy = Map.groupBy(used, u => u.pkg);
	return attachedBasePackages(rVersion).filter(pkg => usedBy.has(pkg)).map(pkg => compactRecord({
		functionName:   Attached,
		value:          String(pkg),
		implicit:       true,
		alwaysAttached: pkg === PkgName.Base ? true : undefined,
		linkedIds:      usedBy.get(pkg)?.map(u => u.id)
	}) as DependencyInfo);
}

function makeCallContextQuery(this: void, [kind, functions]: [DependencyCategoryName, readonly FunctionInfo[]]): CallContextQuery[] {
	return functions.map(f => ({
		type:           'call-context',
		callName:       f.name,
		callTargets:    CallTargets.MustIncludeGlobal,
		includeAliases: true,
		callNameExact:  true,
		subkind:        f.name,
		linkTo:         f.linkTo,
		kind
	}));
}

/** An addon draws the data of the plot it builds (`geom_point()` that of `ggplot(df)`), unless it is given its own. */
function inheritPlotInputs(plots: DependencyInfo[]): void {
	const inputsOf = new Map(plots.flatMap(p => p.nodeId === undefined || p.linkedIds?.length ? [] : [[p.nodeId, p.inputVariables ?? []] as const]));
	for(const [at, plot] of plots.entries()) {
		const inherited = plot.inputVariables === undefined ? uniqueArray(plot.linkedIds?.flatMap(root => inputsOf.get(root) ?? []) ?? []) : [];
		if(inherited.length > 0) {
			plots[at] = { ...plot, inputVariables: inherited };
		}
	}
}

/** the categories whose calls consume data, and the ones that produce it, see {@link DependencyInfo#inputVariables} and {@link DependencyInfo#assignedTo} */
const ConsumingCategories: ReadonlySet<DependencyCategoryName> = new Set(['write', 'visualize', 'transform']);
const ProducingCategories: ReadonlySet<DependencyCategoryName> = new Set(['read', 'visualize', 'transform']);

function dataFlowOf(kind: DependencyCategoryName, call: DataflowGraphVertexFunctionCall, { dataflow, normalize, memo }: QueryRun): Pick<DependencyInfo, 'inputVariables' | 'assignedTo'> {
	const input = ConsumingCategories.has(kind) ? inputVariablesOf(dataflow, normalize, call, memo) : [];
	return {
		inputVariables: input.length > 0 ? input : undefined,
		assignedTo:     ProducingCategories.has(kind) ? assignmentOf(dataflow, normalize, call.id, memo)?.name : undefined
	};
}

/**
 * The package a call belongs to: the one written, else the one it resolves to. A bare call that resolves to nothing is
 * the base package exporting it (`stats` for `filter`), unless the project loads a package the category declares
 * the name for, which then masks the base one as in R.
 */
function namespaceOf(id: NodeId, functionName: Identifier, dfg: DataflowGraph, candidates: readonly FunctionInfo[], isLoaded: (pkg: BrandedNamespace) => boolean): BrandedNamespace | undefined {
	const written = Identifier.getNamespace(functionName);
	if(written !== undefined || candidates.some(c => c.package !== undefined && isLoaded(c.package))) {
		return written;
	}
	const qualified = Dataflow.qualify(id, dfg, true);
	return qualified === undefined ? undefined : Identifier.getNamespace(qualified);
}

/** the packages attached by the loader calls the call `id` resolves its definition through */
function attachingPackagesOf(id: NodeId, dfg: DataflowGraph, attaching: readonly DependencyInfo[]): ReadonlySet<string> {
	if(attaching.length === 0) {
		return new Set();
	}
	const targets = new Set(Dataflow.callTargetsOf(id, dfg));
	return new Set(attaching.flatMap(a => a.nodeId !== undefined && a.value !== undefined && targets.has(a.nodeId) ? [a.value] : []));
}

const readOnlyModes = new Set(['r', 'rt', 'rb']);
const writeOnlyModes = new Set(['w', 'wt', 'wb', 'a', 'at', 'ab']);

/**
 * The entry to use for a call, out of everything the category declares under that name: several packages may
 * export the same function with different arguments, so the entry of the package the call resolves to wins.
 * A call qualified to a package no entry declares is none of them, an unqualified call that cannot be pinned
 * down goes to the entry of a package the project loads, and only then to the first one able to apply.
 */
function pickFunctionInfo(candidates: readonly FunctionInfo[], callNamespace: BrandedNamespace | undefined, isLoaded: (pkg: BrandedNamespace) => boolean): FunctionInfo | undefined {
	if(callNamespace !== undefined) {
		return candidates.find(c => c.package === callNamespace) ?? candidates.find(c => c.package === undefined);
	} else if(candidates.length === 1) {
		return candidates[0];
	}
	return candidates.find(c => c.package !== undefined && isLoaded(c.package)) ?? candidates[0];
}

function getResults(categories: Record<DependencyCategoryName, DependencyCategorySettings>, run: QueryRun, results: CallContextQueryResult, kind: DependencyCategoryName, functions: FunctionInfo[], data: BasicQueryData, attaching: readonly DependencyInfo[] = []): DependencyInfo[] {
	const { dataflow, config, normalize } = run;
	const defaultValue = categories[kind].defaultValue;
	const vars = config.solver.variables;
	const functionMap = Map.groupBy(functions, f => f.name);
	const kindEntries = Object.entries(results?.kinds[kind]?.subkinds ?? {});
	const finalResults: DependencyInfo[] = [];
	const ictx = data.analyzer.inspectContext();
	const d = ictx.deps;
	/* only asked when a name is declared by more than one package, keeping the resolution it may trigger off the common path */
	let loadedPackages: ReadonlySet<string> | undefined;
	const isLoadedPackage = (pkg: string) => (loadedPackages ??= new Set([...d.getDependencies().map(p => p.name), ...config.solver.assumeAttachedPackages ?? []])).has(pkg);
	const dfg = dataflow.graph;
	for(const [name, results] of kindEntries) {
		for(const { id, linkedIds } of results) {
			const vertex = dfg.getVertex(id) as DataflowGraphVertexFunctionCall;
			const functionName = Dataflow.qualify(id, dfg, false) ?? vertex.name;
			const candidates = functionMap.get(name) as readonly FunctionInfo[];
			/* a package whose attached definition the call resolves to is loaded there, as R resolves the bare name to it;
			 * only asked when a name is declared for a package, which is what makes it worth the call targets */
			let attachedBy: ReadonlySet<string> | undefined;
			const isLoaded = (pkg: string) => (attachedBy ??= attachingPackagesOf(id, dfg, attaching)).has(pkg) || isLoadedPackage(pkg);
			const info = pickFunctionInfo(candidates, namespaceOf(id, functionName, dfg, candidates, isLoaded), isLoaded);
			if(info === undefined) {
				continue;
			}
			const formals = run.formals(vertex, functionName);
			const argsIn = (callContext?: CallContext) => getArgumentStringValue(vars, dfg, vertex, info.argIdx, info.argName, info.resolveValue, ictx, formals, callContext, run.opened);
			const linkedIn = (args: ReturnType<typeof argsIn>, callContext?: CallContext) => collectValuesFromLinks(args, { dataflow, config, ctx: ictx, formals: run.formals, opened: run.opened }, linkedIds as (NodeId | { id: NodeId, info: DependencyInfoLinkAttachedInfo })[] | undefined, callContext);
			const args = argsIn();
			const linkedArgs = linkedIn(args);
			const linked = linkedIds?.map(linkedId => typeof linkedId === 'object' ? linkedId.id : linkedId);
			const valuesOf = (spec: FunctionArgInfo) => getArgumentStringValue(vars, dfg, vertex, spec.argIdx, spec.argName, spec.resolveValue, ictx, formals)
				?.values().flatMap(v => Array.from(v)).toArray() ?? [];
			const ignoreOnArgVal = () => {
				if(info.ignoreIf !== 'arg-true' && info.ignoreIf !== 'arg-false') {
					return false;
				}
				const margs = info.additionalArgs?.val;
				guard(margs, 'Need additional argument val when checking for arg-true');
				const valValues = valuesOf(margs);
				/* ignore only if every value is the one the check asks for */
				const ignoredValue = info.ignoreIf === 'arg-true' ? 'TRUE' : 'FALSE';
				return valValues.length > 0 && valValues.every(v => v === ignoredValue);
			};
			const passesInline = info.inline !== undefined && vertex.args.some(arg => FunctionArgument.isNamed(arg) && arg.name === info.inline?.argName);
			const flow = dataFlowOf(kind, vertex, run);
			const foundValues = linkedArgs ?? args;
			if(!foundValues) {
				if(info.ignoreIf !== 'arg-missing' && !ignoreOnArgVal()) {
					finalResults.push(compactRecord({
						nodeId:           id,
						functionName,
						lexemeOfArgument: undefined,
						linkedIds:        linked?.length ? linked : undefined,
						...flow,
						value:            passesInline ? Constant : info.defaultValue ?? defaultValue
					} as DependencyInfo));
				}
				continue;
			} else if(info.ignoreIf === 'mode-only-read' || info.ignoreIf === 'mode-only-write') {
				const margs = info.additionalArgs?.mode;
				guard(margs, 'Need additional argument mode when checking for mode');
				const modes = info.ignoreIf === 'mode-only-read' ? readOnlyModes : writeOnlyModes;
				/* all modes are read-only (resp. write-only), so we can ignore this */
				if(valuesOf(margs).every(m => m && modes.has(m))) {
					continue;
				}
			} else if(ignoreOnArgVal()) {
				continue;
			}
			const replaced = (value: string | undefined) => value !== undefined && info.stringReplacements && Object.hasOwn(info.stringReplacements, value) ? info.stringReplacements[value] : value;
			run.revalue.set(id, callContext => {
				const args = argsIn(callContext);
				const found = linkedIn(args, callContext) ?? args;
				return found && [...found.values()].flatMap(values => [...values].map(v => replaced(v) ?? info.defaultValue ?? defaultValue)).filter(isNotUndefined);
			});
			for(const [arg, values] of foundValues.entries()) {
				for(const value of values) {
					const resolvedValue = replaced(value);
					const dep = resolvedValue ? d.getDependency(resolvedValue) ?? undefined : undefined;
					const lexeme = unresolvedArgumentCode(value, arg);
					finalResults.push(compactRecord({
						nodeId:             id,
						functionName,
						/* only a value we could not make sense of is worth asking about further */
						argumentId:         lexeme === undefined ? undefined : arg,
						lexemeOfArgument:   lexeme,
						linkedIds:          linked?.length ? linked : undefined,
						...flow,
						value:              resolvedValue ?? info.defaultValue ?? defaultValue,
						versionConstraints: dep?.versionConstraints,
						derivedRange:       dep?.effectiveRange,
						namespaceInfo:      dep?.namespaceInfo
					} as DependencyInfo));
				}
			}
		}
	}

	return finalResults;

	function unresolvedArgumentCode(argument: string | undefined, id: NodeId | undefined) {
		if((argument && argument !== Unknown && argument !== Constant) || !id) {
			return undefined;
		}
		return RNode.lexeme(RArgument.valueOf(normalize.idMap.get(id)));
	}
}

function collectValuesFromLinks(args: Map<NodeId, Set<string | undefined>> | undefined, data: Pick<QueryRun, 'dataflow' | 'config' | 'formals' | 'opened'> & { ctx: ReadOnlyFlowrAnalyzerContext }, linkedIds: readonly (NodeId | { id: NodeId, info: DependencyInfoLinkAttachedInfo })[] | undefined, callContext?: CallContext): Map<NodeId, Set<string | undefined>> | undefined {
	if(!linkedIds || linkedIds.length === 0) {
		return undefined;
	}
	const hasAtLeastAValue = args !== undefined && args.values().flatMap(x => Array.from(x)).toArray().some(v => v !== Unknown && v !== Constant && v !== undefined);
	const map = new Map<NodeId, Set<string | undefined>>();
	for(const linkedId of linkedIds) {
		if(typeof linkedId !== 'object' || !linkedId.info) {
			continue;
		}
		const info = linkedId.info;
		if(hasAtLeastAValue && info.when !== DependencyInfoLinkConstraint.Always) {
			continue;
		}
		const vertex = data.dataflow.graph.getVertex(linkedId.id);
		if(!DfgVertex.isFunctionCall(vertex)) {
			continue;
		}
		const args = getArgumentStringValue(data.config.solver.variables, data.dataflow.graph, vertex, info.argIdx, info.argName, info.resolveValue, data.ctx, data.formals(vertex), callContext, data.opened);
		for(const [arg, values] of args?.entries() ?? []) {
			map.set(arg, (map.get(arg) ?? new Set()).union(values));
		}
	}
	return map.size ? map : undefined;
}

function enables(query: DependenciesQuery, category: DependencyCategoryName): boolean {
	return query.enabledCategories === undefined || query.enabledCategories.includes(category);
}

/** whether the query states anything about the category, or asks for it */
function asksFor(query: DependenciesQuery, category: DependencyCategoryName): boolean {
	return enables(query, category) || query.additionalCategories?.[category] !== undefined;
}

/** The queries asking for the category, all of them if none does but its entries are needed for another one. */
function askersOf(queries: readonly DependenciesQuery[], category: DependencyCategoryName): readonly DependenciesQuery[] {
	const asking = queries.filter(q => asksFor(q, category));
	return asking.length > 0 ? asking : queries;
}

/** What {@link functionsToCheck} found to search for. */
interface FunctionsToCheck {
	readonly functions:     Map<DependencyCategoryName, FunctionInfo[]>
	/** the categories a query asks for without ignoring the default functions */
	readonly keepsDefaults: ReadonlySet<DependencyCategoryName>
}

/**
 * The functions to check per category, the union of what each of the queries asking for it states,
 * so that the one answer covers every query.
 */
function functionsToCheck(
	queries: readonly DependenciesQuery[],
	categories: ReadonlySet<DependencyCategoryName>,
	ctx: ReadOnlyFlowrAnalyzerContext
): FunctionsToCheck {
	const defaults: Readonly<Record<string, DependencyCategorySettings>> = defaultDependencyCategories(ctx);
	const functions = new Map<DependencyCategoryName, FunctionInfo[]>();
	const keepsDefaults = new Set<DependencyCategoryName>();
	for(const category of Object.keys(getAllCategories(queries, ctx))) {
		if(!categories.has(category)) {
			continue;
		}
		const found: FunctionInfo[] = [];
		for(const query of askersOf(queries, category)) {
			if(!query.ignoreDefaultFunctions) {
				keepsDefaults.add(category);
				found.push(...defaults[category]?.functions ?? []);
			}
			/* custom categories only use their "functions" collection and allow no additional functions in the object itself */
			found.push(
				...query[`${category as DefaultDependencyCategoryName}Functions`] ?? [],
				...query.additionalCategories?.[category]?.functions ?? []
			);
		}
		functions.set(category, uniqueArray(found));
	}
	return { functions, keepsDefaults };
}
