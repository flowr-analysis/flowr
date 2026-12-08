import type { BasicQueryData } from '../../base-query-format';
import type { NodeId } from '../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import type { NormalizedAst } from '../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import type { DataflowInformation } from '../../../dataflow/info';
import type { ReadOnlyFlowrAnalyzerContext } from '../../../project/context/flowr-analyzer-context';
import { type DataflowGraphVertexFunctionCall, DfgVertex, VertexType } from '../../../dataflow/graph/vertex';
import { DfEdge, EdgeType } from '../../../dataflow/graph/edge';
import { FunctionArgument } from '../../../dataflow/graph/graph';
import { Dataflow } from '../../../dataflow/graph/df-helper';
import { attachedPackageFnProps, callFnProps } from '../../../dataflow/environments/query-fn-props';
import { CallProp, CallProps, type PropSelector, SemanticCallTag } from '../../../dataflow/environments/built-in-props';
import { EntityFacet, type EntityFacets, type FacetDefaults, SideFacets, SingularFacets } from '../../../dataflow/environments/entity-facet';
import { MarkTags, PlotTypeMarks } from '../../../dataflow/environments/default-builtin-config';
import { type BrandedIdentifier, Identifier } from '../../../dataflow/environments/identifier';
import { BuiltInProcName } from '../../../dataflow/environments/built-in-proc-name';
import { Resolve } from '../../../dataflow/environments/resolve-helper';
import type { CallContext } from '../../../dataflow/eval/resolve/alias-tracking';
import { valueSetGuard } from '../../../dataflow/eval/values/general';
import { RValue } from '../../../dataflow/eval/values/r-value';
import { RFunctionDefinition } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';
import { RSymbol } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import { RComment } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-comment';
import { RExpressionList } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-expression-list';
import { RNode } from '../../../r-bridge/lang-4.x/ast/model/model';
import { SlicingCriterion } from '../../../slicing/criterion/parse';
import { SourceRange } from '../../../util/range';
import { isNotUndefined } from '../../../util/assert';
import { arraysGroupBy, uniqueArray } from '../../../util/collections/arrays';
import { compactRecord } from '../../../util/objects';
import { DotsParameterName, matchArgumentsToParameters } from '../../../util/arg-matching';
import { metaSince } from '../../query-meta';
import type { DependencyInfo } from '../dependencies-query/dependencies-query-format';
import { executeDependenciesQuery } from '../dependencies-query/dependencies-query-executor';
import { assignmentOf, makeFlowMemo } from '../dependencies-query/data-flow';
import { rootsReaching } from '../dependencies-query/plot-description';
import { drawsOnDevice, inDevices, type PlotShowing, plotObjects, plotShowings } from '../dependencies-query/link-devices';
import { composesPlots, isPlotComponent } from '../dependencies-query/plot-objects';
import { type Entity, type EntityDevice, type EntityLabel, type FacetValue, type InspectEntityQuery, type InspectEntityQueryResult, EntityKind } from './inspect-entity-query-format';

interface Run {
	readonly dataflow:     DataflowInformation
	readonly normalize:    NormalizedAst
	readonly ctx:          ReadOnlyFlowrAnalyzerContext
	/** the calls of the functions of the program the values are resolved for, see {@link CallContext} */
	readonly callContext?: CallContext
}

/** What the calls building an entity tell about it, gathered call by call. */
interface Told {
	/** each with the call setting it */
	readonly facets:   [EntityFacet, FacetValue, NodeId][]
	/** the values R uses where no argument sets a facet, each call's after those of the calls in its arguments */
	readonly defaults: [EntityFacet, FacetValue][]
	readonly marks:    SemanticCallTag[]
	readonly labels:   EntityLabel[]
	/** the calls telling something, each before the calls in its arguments */
	readonly calls:    NodeId[]
	/** the setters handed settings without a name, as `par(op)` restoring what an earlier `op <- par(col = "red")` changed, which may set any facet */
	readonly restores: NodeId[]
	readonly data:     BrandedIdentifier[]
	readonly columns:  BrandedIdentifier[]
}

/** A plot, version, composite or table found, see {@link Entity}. */
interface Found {
	readonly id:           NodeId
	/** the call telling about it first */
	readonly root:         NodeId
	readonly parts:        readonly NodeId[]
	readonly file?:        string
	readonly callContext?: CallContext
	readonly name?:        BrandedIdentifier
	readonly shown?:       NodeId
	readonly extends?:     NodeId
	readonly panels?:      readonly NodeId[]
}

/** What flowR states about the call `id`, the export of an attached package flowR has no signature database for included. */
function factsOf(id: NodeId, { dataflow }: Run): ReturnType<typeof callFnProps> {
	const info = callFnProps(id, dataflow);
	return info === undefined || info.entity !== undefined || info.tags !== undefined ? info : { ...attachedPackageFnProps(info.name, dataflow.environment.current), ...info };
}

/** whether flowR states one of the properties or tags of `selector` for the call `id` */
function has(id: NodeId, run: Run, selector: PropSelector): boolean {
	return CallProps.hasAny(factsOf(id, run), selector);
}

const Marks: readonly SemanticCallTag[] = [...MarkTags];
const Scales: readonly SemanticCallTag[] = [SemanticCallTag.ContinuousScale, SemanticCallTag.DiscreteScale];

function functionOf(id: NodeId, { dataflow }: Run): string {
	const call = dataflow.graph.getVertex(id);
	return DfgVertex.isFunctionCall(call) ? String(Identifier.getName(call.name)) : String(id);
}

function facetValue(id: NodeId, { dataflow, normalize, ctx, callContext }: Run, mapped: boolean): FacetValue {
	const set = valueSetGuard(Resolve.toValue(id, { ...Resolve.info(dataflow.graph, ctx), callContext }));
	/* the value of `c(" " = 1, "G" = 2)` drops the names, so its code says more, also when a variable holds it */
	const named = (Dataflow.valueSources(id, dataflow.graph) ?? [id]).map(v => dataflow.graph.getVertex(v))
		.some(v => DfgVertex.isFunctionCall(v) && DfgVertex.hasOrigin(v, BuiltInProcName.Vector) && v.args.some(FunctionArgument.isNamed));
	return compactRecord({ id, code: RNode.lexeme(normalize.idMap.get(id)) ?? String(id), value: set && !named ? RValue.plainOf(set) : undefined, mapped: mapped || undefined });
}

/** Per argument of the call, the formal R matches it to, by the formals its {@link EntityFacts} or else its signature names. */
function formalsMatched(call: DataflowGraphVertexFunctionCall, info: NonNullable<ReturnType<typeof callFnProps>>): (BrandedIdentifier | undefined)[] {
	const formals = info.entity?.formals ?? info.sig?.map(([name]) => name) ?? [];
	const bound = matchArgumentsToParameters(call.args.map(a => FunctionArgument.isNamed(a) ? a.name : undefined), formals);
	return bound.map(at => at === undefined ? undefined : formals[at]);
}

/** The facet an argument sets, by the formal R matches it to, or else, for an argument going to `...` or a formal flowR does not know, by its own name. */
function facetOf(facets: EntityFacets, formal: BrandedIdentifier | undefined, name: BrandedIdentifier | undefined): EntityFacet | undefined {
	if(formal !== undefined && formal !== DotsParameterName) {
		return facets[formal];
	}
	const byName = name === undefined ? undefined : facets[name];
	return byName ?? (formal === undefined ? undefined : facets[DotsParameterName]);
}

/**
 * Adds to `out` what the call `id` and the calls in its arguments tell about the entity, according to the {@link EntityFacts} of their definitions.
 * @returns whether they told something
 */
function tell(id: NodeId, run: Run, out: Told, seen: Set<NodeId>): boolean {
	const call = run.dataflow.graph.getVertex(id);
	const info = factsOf(id, run);
	if(!DfgVertex.isFunctionCall(call) || info === undefined || seen.has(id)) {
		return false;
	}
	seen.add(id);
	const before = out.calls.length;
	const entity = info.entity;
	const mapped = CallProps.hasAny(info, SemanticCallTag.MapsAesthetics);
	const names = call.args.map(a => FunctionArgument.isNamed(a) ? a.name : undefined);
	const refs = call.args.map(FunctionArgument.getReference);
	const bound = formalsMatched(call, info);
	const own: [EntityFacet, FacetValue, BrandedIdentifier | undefined][] = [];
	for(const [at, ref] of refs.entries()) {
		if(ref === undefined || tell(ref, run, out, seen) || entity === undefined) {
			continue;
		}
		(mapped ? out.columns : out.data).push(...Dataflow.variablesReadIn(ref, run.dataflow.graph, run.normalize.idMap));
		const formal = bound[at];
		const facet = facetOf(entity.facets, formal, names[at]);
		if(facet !== undefined) {
			own.push([facet, facetValue(ref, run, mapped), formal ?? names[at]]);
		}
	}
	if(entity === undefined) {
		return out.calls.length > before;
	}
	const [orFormal, orFacet] = entity.orElse ?? [];
	if(orFacet !== undefined && !own.some(([f]) => f === orFacet)) {
		own.filter(([, , formal]) => formal === orFormal).forEach(o => o[0] = orFacet);
	}
	out.calls.splice(before, 0, id);
	if(has(id, run, CallProp.Configures) && names.some((n, at) => n === undefined && (bound[at] ?? DotsParameterName) === DotsParameterName)) {
		out.restores.push(id);
	}
	const valueOf = (facet: EntityFacet) => own.find(([f]) => f === facet)?.[1];
	const side = valueOf(EntityFacet.Side)?.value;
	const sided = own.map(([f, v]): [EntityFacet, FacetValue] => [(typeof side === 'number' ? SideFacets[f]?.[side - 1] : undefined) ?? f, v]);
	/* a plot of a result whose class has a method of its own, as `plot(density(x))`, draws what that method draws */
	const drawn = (refs[0] === undefined ? undefined : factsOf(refs[0], run)?.entity?.plotted) ?? { tags: info.tags, defaults: entity.defaults };
	const type = valueOf(EntityFacet.PlotType)?.value ?? drawn.defaults?.[EntityFacet.PlotType];
	out.marks.push(...typeof type === 'string' ? PlotTypeMarks[type] ?? [] : CallProps.filter(drawn, Marks).tags ?? []);
	const code = (formal: BrandedIdentifier) => RNode.lexeme(run.normalize.idMap.get(refs[bound.indexOf(formal)] ?? ''));
	for(const [facet, given] of Object.entries(drawn.defaults ?? {}) as [EntityFacet, FacetDefaults[EntityFacet]][]) {
		const text = typeof given === 'object' && (given.with === undefined || code(given.with) !== undefined) ? code(given.codeOf) : undefined;
		const value = typeof given === 'object' ? text && (given.prefix ?? '') + text : given;
		if(value !== undefined) {
			out.defaults.push([facet, { id, code: typeof value === 'string' ? JSON.stringify(value) : String(value).toUpperCase(), value, default: true }]);
		}
	}
	const text = mapped ? undefined : sided.find(([f]) => f === EntityFacet.Label)?.[1];
	const placed = new Set(text ? [EntityFacet.Label, EntityFacet.X, EntityFacet.Y] : []);
	if(text) {
		out.labels.push(compactRecord({ text, x: valueOf(EntityFacet.X), y: valueOf(EntityFacet.Y) }));
	}
	out.facets.push(...sided.filter(([f]) => !placed.has(f)).map(([f, v]): [EntityFacet, FacetValue, NodeId] => [f, v, id]));
	return true;
}

/** The calls the table built at `root` flows into that tell something about it, following assignments, variables and calls handing it on. */
function tableParts(root: NodeId, run: Run): NodeId[] {
	const parts: NodeId[] = [];
	const seen = new Set<NodeId>();
	const todo: NodeId[] = [];
	for(let id: NodeId | undefined = root; id !== undefined; id = todo.pop()) {
		for(const [from, edge] of run.dataflow.graph.edgesTo(id)) {
			const tells = DfEdge.includesType(edge, EdgeType.Argument) && factsOf(from, run)?.entity !== undefined;
			if(seen.has(from) || !(tells || DfEdge.includesType(edge, EdgeType.Reads | EdgeType.DefinedBy | EdgeType.Returns))) {
				continue;
			}
			seen.add(from);
			todo.push(from);
			if(tells) {
				parts.push(from);
			}
		}
	}
	return parts;
}

function bySource(a: NodeId, b: NodeId, { normalize }: Run): number {
	return SourceRange.compare(normalize.idMap.get(a)?.location ?? SourceRange.invalid(), normalize.idMap.get(b)?.location ?? SourceRange.invalid());
}

/** The calls configuring the state the calls draw with, as the `par(col = "red")` a later `plot` reads, those telling something about an entity. */
function settersRead(calls: readonly NodeId[], run: Run): NodeId[] {
	const configures = (id: NodeId) => factsOf(id, run)?.entity !== undefined && has(id, run, CallProp.Configures);
	return uniqueArray(calls.flatMap(c => Dataflow.targetsOf(run.dataflow.graph, c, EdgeType.Reads)).filter(configures)).sort((a, b) => bySource(a, b, run));
}

/**
 * The facets told, those a later call replaces marked: in a plot object, like a ggplot, a later call setting a {@link SingularFacets|singular facet}
 * replaces what an earlier one set, a scale only by a scale as ggplot prefers the name of a scale to `labs`, and a setter like `par` is replaced
 * by a later setter of the same facet or one restoring settings, or for a facet every call drawing a mark sets itself.
 */
function overridden({ facets, calls, restores }: Told, run: Run, object: boolean): [EntityFacet, FacetValue][] {
	const scale = (id: NodeId) => has(id, run, Scales);
	const drawing = calls.filter(c => has(c, run, Marks));
	const configures = (id: NodeId) => has(id, run, CallProp.Configures);
	return facets.map(([facet, value, call], at): [EntityFacet, FacetValue] => {
		const later = facets.slice(at + 1).filter(([f, , c]) => f === facet && c !== call).map(([, , c]) => c);
		const replaced = (object && SingularFacets.has(facet) && later.some(c => scale(c) || !scale(call)))
			|| (configures(call) && (later.some(configures) || restores.some(r => bySource(call, r, run) < 0) || (drawing.length > 0 && drawing.every(d => facets.some(([f, , c]) => f === facet && c === d)))));
		return [facet, replaced ? { ...value, overridden: true } : value];
	});
}

/** the comments directly above the statement holding `id`, like `# Figure 1`, without their `#` */
function commentsAbove(id: NodeId, { normalize }: Run): string[] {
	const node = normalize.idMap.get(id);
	const start = SourceRange.getStartLine(node?.location) ?? 0;
	const statement = [node, ...RNode.iterateParents(node, normalize.idMap)].filter(isNotUndefined);
	return statement.slice(0, statement.findIndex(RExpressionList.is)).reverse().flatMap(n => (n.info.adToks ?? []).filter(RComment.is))
		.filter(c => (SourceRange.getStartLine(c.location) ?? start) < start).map(c => c.lexeme.replace(/^#+'?\s*/, ''));
}

/** As ggplot2 does, an axis or legend without a label of its own is labeled with the code it maps. */
const LabeledByMapping: readonly [EntityFacet, readonly EntityFacet[]][] = [
	[EntityFacet.LabelX, [EntityFacet.X]],
	[EntityFacet.LabelY, [EntityFacet.Y]],
	[EntityFacet.LegendTitle, [EntityFacet.Color, EntityFacet.Fill, EntityFacet.Size, EntityFacet.Shape, EntityFacet.Alpha, EntityFacet.LineType]]
];

/** whether no value of the facet is left in effect */
function unset(values: readonly FacetValue[] | undefined): boolean {
	return values?.every(v => v.overridden) ?? true;
}

/** Adds the value R uses for each facet no call sets or every value set is overridden for: the label a mapping implies, then the defaults the calls state. */
function addDefaults(facets: Partial<Record<EntityFacet, FacetValue[]>>, defaults: readonly (readonly [EntityFacet, FacetValue])[]): void {
	const implied = LabeledByMapping.flatMap(([label, from]) => from.flatMap(f => facets[f] ?? []).filter(v => v.mapped).slice(0, 1)
		.map(({ id, code }): [EntityFacet, FacetValue] => [label, { id, code, value: code, default: true }]));
	for(const [facet, value] of [...implied, ...defaults]) {
		if(unset(facets[facet])) {
			(facets[facet] ??= []).push(value);
		}
	}
}

function nonEmpty<T>(values: readonly T[]): readonly T[] | undefined {
	return values.length > 0 ? values : undefined;
}

/** the texts a facet value matches with: its value if it is a string or number, its code otherwise */
function textsOf(values: readonly FacetValue[] = []): string[] {
	return values.map(v => typeof v.value === 'string' || typeof v.value === 'number' ? String(v.value) : v.code);
}

/** the texts of the entity a key of {@link InspectEntityQuery#match} matches against */
function searchedTexts(entity: Entity, key: string): readonly string[] {
	switch(key) {
		case 'comment':
			return entity.comments ?? [];
		case 'any':
			return [...Object.values(entity.facets).flatMap(textsOf), ...textsOf(entity.labels?.map(l => l.text)), ...entity.comments ?? []];
		default:
			return textsOf(entity.facets[key as EntityFacet]);
	}
}

function matches(pattern: string, texts: readonly string[]): boolean {
	const regex = new RegExp(pattern, 'i');
	return texts.some(t => regex.test(t));
}

/** whether the entity passes every filter of the query */
function wanted(entity: Entity, { kinds, name, match = {} }: InspectEntityQuery, at: ReadonlySet<NodeId> | undefined): boolean {
	return (kinds?.includes(entity.kind) ?? true) && (name === undefined || matches(name, [entity.name ?? ''])) && (at === undefined || entity.parts.some(p => at.has(p)))
		&& Object.entries(match).every(([key, pattern]) => pattern === undefined || matches(pattern, searchedTexts(entity, key)));
}

/** Executes the {@link InspectEntityQuery}: plots come from the visualizations of the dependencies query, tables from the calls tagged as building one. */
export async function executeInspectEntityQuery({ analyzer }: BasicQueryData, queries: readonly InspectEntityQuery[]): Promise<InspectEntityQueryResult> {
	const start = Date.now();
	const run: Run = { dataflow: await analyzer.dataflow(), normalize: await analyzer.normalize(), ctx: analyzer.inspectContext() };
	const memo = makeFlowMemo();
	const deps = await executeDependenciesQuery({ analyzer }, [{ type: 'dependencies', enabledCategories: ['visualize', 'write'] }]);
	const devices = new Map(deps.write.filter(w => w.nodeId !== undefined && !w.implicit && has(w.nodeId, run, SemanticCallTag.Graphics) && !has(w.nodeId, run, SemanticCallTag.Closes))
		.map(({ nodeId, functionName, value }): [NodeId, EntityDevice] => [nodeId as NodeId, compactRecord({ id: nodeId as NodeId, function: String(Identifier.getName(functionName)), file: value })]));
	/* a ggplot component, as `theme()`, is no plot on its own, and a call R makes itself, as `lapply` calling its function, is drawn by the call making it */
	const plots = deps.visualize.filter(v => v.nodeId !== undefined && !v.linkedIds?.length && run.normalize.idMap.has(v.nodeId) && !isPlotComponent(run.normalize.idMap.get(v.nodeId), run.dataflow));
	const plotIds = new Set(plots.map(p => p.nodeId as NodeId));
	const tables = run.dataflow.graph.verticesOfType(VertexType.FunctionCall).map(([id]) => id).filter(id => has(id, run, SemanticCallTag.BuildsTable));
	const byNode = new Map<NodeId | undefined, DependencyInfo>(plots.map(p => [p.nodeId, p]));
	const drawnByCalls = new Set(plots.map(p => p.via));
	/* a plot in the body of a function is drawn by each call of it, with the values of that call */
	const drawn = (p: DependencyInfo) => {
		const callContext = new Map<NodeId, NodeId>();
		for(let next = byNode.get(p.via); next !== undefined; p = next, next = byNode.get(p.via)) {
			callContext.set(RNode.findEnclosing(next.nodeId as NodeId, run.normalize.idMap, RFunctionDefinition.is) as NodeId, p.nodeId as NodeId);
		}
		return { root: p.nodeId as NodeId, parts: p.parts ?? [], callContext };
	};
	/* the plots a call arranges or composes, each as often as it is given */
	const panelsOf = (id: NodeId) => {
		const call = run.dataflow.graph.getVertex(id);
		return DfgVertex.isFunctionCall(call) ? call.args.map(FunctionArgument.getReference).filter(isNotUndefined).flatMap(a => rootsReaching({ ...run, memo }, a, plotIds)) : [];
	};
	/* a call of a function returning a plot object returns one too */
	const objects = plotObjects(deps.visualize, run.dataflow, run.normalize);
	plots.filter(function returns(p): boolean {
		return objects.has(p.nodeId as NodeId) || (byNode.has(p.via) && returns(byNode.get(p.via) as DependencyInfo));
	}).forEach(p => objects.add(p.nodeId as NodeId));
	const showings = plotShowings(deps.write, objects, run.dataflow, run.normalize, run.ctx, memo);
	const { files, order } = inDevices(showings.map(s => s.site), deps.write, run.dataflow, run.normalize, run.ctx);
	const deviceAt = new Map(order);
	/* where a showing places what it shows: on the device open there, or into the file it saves */
	const placed = (s: PlotShowing) => {
		const device = drawsOnDevice(s, run.dataflow) ? deviceAt.get(s.site) ?? [] : undefined;
		const value = run.normalize.idMap.get(s.value);
		return { shown: s.site, name: RSymbol.is(value) ? value.content : undefined, device: device ?? [], file: device === undefined ? deps.write.find(w => w.nodeId === s.site)?.value : files.get(device[0]) };
	};
	/* a showing of several plots at once, or of one composed with itself, as patchwork's `p1 | p2` or `p1 | p1`, shows a composite of them */
	const composed = [...arraysGroupBy(showings, s => s.site).values()].flatMap(([s, ...rest]) => {
		const [source = s.value] = Dataflow.valueSources(s.value, run.dataflow.graph) ?? [];
		const operands = panelsOf(source);
		return rest.length > 0 || composesPlots(run.normalize.idMap.get(source), run.dataflow)
			? [{ s, source, panels: operands.length > 1 ? operands : uniqueArray([s, ...rest].map(r => r.root)).sort((a, b) => bySource(a, b, run)) }] : [];
	});
	const single = showings.filter(s => !composed.some(c => c.s.site === s.site));
	/*
	 * A plot object shown at several places is one version per place, with the parts reaching it, each extending the largest version shown before whose parts it has.
	 * A call of a function returning a plot builds all of it.
	 */
	const versions = <T extends { readonly id: NodeId, readonly root: NodeId, readonly parts: readonly NodeId[] }>(plot: T) => {
		const candidates = new Set([plot.root, ...plot.parts]);
		const reaching = (s: PlotShowing) => plot.id === plot.root ? rootsReaching({ ...run, memo }, s.value, candidates).sort((a, b) => bySource(a, b, run)) : [...candidates];
		const shown = single.filter(s => s.root === plot.id).map(s => ({ ...plot, ...placed(s), reached: reaching(s) }));
		return shown.length === 0 ? [plot] : shown.map(({ reached, device, ...v }, i) => {
			const base = shown.slice(0, i).filter(o => o.reached.every(r => reached.includes(r))).reduce<typeof shown[number] | undefined>((a, o) => a && a.reached.length > o.reached.length ? a : o, undefined);
			return { ...v, parts: [...reached, ...device, v.shown], extends: base?.shown };
		});
	};
	const found: Found[] = [
		...plots.filter(p => !drawnByCalls.has(p.nodeId)).flatMap(p => versions({ id: p.nodeId as NodeId, file: p.savedTo, ...drawn(p) })),
		...composed.map(({ s, source, panels }) => {
			const { device, ...at } = placed(s);
			return { id: source, root: source, ...at, parts: [...device, s.site], panels };
		}),
		...tables.map(id => ({ id, root: id, parts: tableParts(id, run) }))
	];

	const entities = found.map(({ id, root, parts, file, callContext, panels = has(root, run, SemanticCallTag.ArrangesPlots) ? panelsOf(root) : undefined, ...version }): Entity => {
		const told: Told = { facets: [], defaults: [], marks: [], labels: [], calls: [], restores: [], data: [], columns: [] };
		const seen = new Set<NodeId>();
		const drawing = [root, ...parts.filter(p => !devices.has(p))];
		for(const call of [...settersRead(drawing, run), ...drawing]) {
			tell(call, { ...run, callContext }, told, seen);
		}
		const facets: Partial<Record<EntityFacet, FacetValue[]>> = {};
		for(const [facet, value] of overridden(told, run, objects.has(root))) {
			(facets[facet] ??= []).push(value);
		}
		addDefaults(facets, told.defaults);
		return compactRecord({
			id,
			kind:     panels !== undefined ? EntityKind.Composite : plotIds.has(id) ? EntityKind.Plot : EntityKind.Table,
			function: functionOf(id, run),
			name:     version.shown === undefined ? assignmentOf(run.dataflow, run.normalize, id, memo)?.name : version.name,
			layers:   told.calls.map(c => ({ id: c, function: functionOf(c, run) })),
			data:     nonEmpty(uniqueArray(told.data).map(String)),
			columns:  nonEmpty(uniqueArray(told.columns).map(String)),
			marks:    uniqueArray(told.marks),
			facets,
			labels:   nonEmpty(told.labels),
			scales:   nonEmpty(told.calls.filter(c => has(c, run, Scales)).map(c => ({ id: c, function: functionOf(c, run), continuous: has(c, run, SemanticCallTag.ContinuousScale) }))),
			panels:   panels && nonEmpty(panels),
			comments: nonEmpty(commentsAbove(id, run)),
			device:   parts.map(p => devices.get(p)).find(isNotUndefined),
			file,
			shown:    version.shown,
			extends:  version.extends,
			parts:    uniqueArray([id, root, ...parts, ...told.calls])
		});
	});
	const [query] = queries;
	const at = query.filter && new Set(query.filter.map(c => SlicingCriterion.tryParse(c, run.normalize.idMap)).filter(isNotUndefined));
	const keep = query.facets && new Set<string>(query.facets);
	return {
		...metaSince(start),
		entities: entities.filter(e => wanted(e, query, at)).map(e => keep ? { ...e, facets: Object.fromEntries(Object.entries(e.facets).filter(([f]) => keep.has(f))) } : e)
	};
}
