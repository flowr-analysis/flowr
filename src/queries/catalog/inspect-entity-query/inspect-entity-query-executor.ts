import type { BasicQueryData } from '../../base-query-format';
import type { NodeId } from '../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import type { NormalizedAst } from '../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import type { DataflowInformation } from '../../../dataflow/info';
import type { ReadOnlyFlowrAnalyzerContext } from '../../../project/context/flowr-analyzer-context';
import { DfgVertex, VertexType } from '../../../dataflow/graph/vertex';
import { DfEdge, EdgeType } from '../../../dataflow/graph/edge';
import { FunctionArgument } from '../../../dataflow/graph/graph';
import { Dataflow } from '../../../dataflow/graph/df-helper';
import { attachedPackageFnProps, callFnProps } from '../../../dataflow/environments/query-fn-props';
import { CallProp, SemanticCallTag } from '../../../dataflow/environments/built-in-props';
import { EntityFacet, type EntityFacets, SideFacets } from '../../../dataflow/environments/entity-facet';
import { MarkTags, PlotTypeMarks } from '../../../dataflow/environments/default-builtin-config';
import { type BrandedIdentifier, Identifier } from '../../../dataflow/environments/identifier';
import { BuiltInProcName } from '../../../dataflow/environments/built-in-proc-name';
import { Resolve } from '../../../dataflow/environments/resolve-helper';
import type { CallContext } from '../../../dataflow/eval/resolve/alias-tracking';
import { valueSetGuard } from '../../../dataflow/eval/values/general';
import { RValue } from '../../../dataflow/eval/values/r-value';
import { RFunctionDefinition } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';
import { RComment } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-comment';
import { RExpressionList } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-expression-list';
import { RNode } from '../../../r-bridge/lang-4.x/ast/model/model';
import { SlicingCriterion } from '../../../slicing/criterion/parse';
import { SourceRange } from '../../../util/range';
import { isNotUndefined } from '../../../util/assert';
import { uniqueArray } from '../../../util/collections/arrays';
import { compactRecord } from '../../../util/objects';
import { DotsParameterName, matchArgumentsToParameters } from '../../../util/arg-matching';
import { metaSince } from '../../query-meta';
import type { DependencyInfo } from '../dependencies-query/dependencies-query-format';
import { executeDependenciesQuery } from '../dependencies-query/dependencies-query-executor';
import { assignmentOf, makeFlowMemo } from '../dependencies-query/data-flow';
import { rootsReaching } from '../dependencies-query/plot-description';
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
	readonly facets:  [EntityFacet, FacetValue][]
	readonly marks:   SemanticCallTag[]
	readonly labels:  EntityLabel[]
	/** the calls telling something, each before the calls in its arguments */
	readonly calls:   NodeId[]
	readonly data:    BrandedIdentifier[]
	readonly columns: BrandedIdentifier[]
}

/** What flowR states about the call `id`, the export of an attached package flowR has no signature database for included. */
function factsOf(id: NodeId, { dataflow }: Run): ReturnType<typeof callFnProps> {
	const info = callFnProps(id, dataflow);
	return info === undefined || info.entity !== undefined || info.tags !== undefined ? info : { ...attachedPackageFnProps(info.name, dataflow.environment.current), ...info };
}

function functionOf(id: NodeId, { dataflow }: Run): string {
	const call = dataflow.graph.getVertex(id);
	return DfgVertex.isFunctionCall(call) ? String(Identifier.getName(call.name)) : String(id);
}

function facetValue(id: NodeId, { dataflow, normalize, ctx, callContext }: Run, mapped: boolean): FacetValue {
	const set = valueSetGuard(Resolve.toValue(id, { ...Resolve.info(dataflow.graph, ctx), callContext }));
	const vertex = dataflow.graph.getVertex(id);
	/* the value of `c(" " = 1, "G" = 2)` drops the names, so its code says more */
	const named = DfgVertex.isFunctionCall(vertex) && DfgVertex.hasOrigin(vertex, BuiltInProcName.Vector) && vertex.args.some(FunctionArgument.isNamed);
	return compactRecord({ id, code: RNode.lexeme(normalize.idMap.get(id)) ?? String(id), value: set && !named ? RValue.plainOf(set) : undefined, mapped: mapped || undefined });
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
	const mapped = info.tags?.includes(SemanticCallTag.MapsAesthetics) ?? false;
	const formals = entity?.formals ?? info.sig?.map(([name]) => name) ?? [];
	const names = call.args.map(a => FunctionArgument.isNamed(a) ? a.name : undefined);
	const bound = matchArgumentsToParameters(names, formals);
	const own: [EntityFacet, FacetValue, BrandedIdentifier | undefined][] = [];
	for(const [at, arg] of call.args.entries()) {
		const ref = FunctionArgument.getReference(arg);
		if(ref === undefined || tell(ref, run, out, seen) || entity === undefined) {
			continue;
		}
		(mapped ? out.columns : out.data).push(...Dataflow.variablesReadIn(ref, run.dataflow.graph, run.normalize.idMap));
		const formal = bound[at] === undefined ? undefined : formals[bound[at]];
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
	const valueOf = (facet: EntityFacet) => own.find(([f]) => f === facet)?.[1];
	const side = valueOf(EntityFacet.Side)?.value;
	const sided = own.map(([f, v]): [EntityFacet, FacetValue] => [(typeof side === 'number' ? SideFacets[f]?.[side - 1] : undefined) ?? f, v]);
	const type = valueOf(EntityFacet.PlotType)?.value;
	out.marks.push(...typeof type === 'string' ? PlotTypeMarks[type] ?? [] : (info.tags ?? []).filter(t => MarkTags.has(t)));
	const text = mapped ? undefined : sided.find(([f]) => f === EntityFacet.Label)?.[1];
	const placed = new Set(text ? [EntityFacet.Label, EntityFacet.X, EntityFacet.Y] : []);
	if(text) {
		out.labels.push(compactRecord({ text, x: valueOf(EntityFacet.X), y: valueOf(EntityFacet.Y) }));
	}
	out.facets.push(...sided.filter(([f]) => !placed.has(f)));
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

/** The calls configuring the state the calls draw with, as the `par(col = "red")` a later `plot` reads, those telling something about an entity. */
function settersRead(calls: readonly NodeId[], run: Run): NodeId[] {
	const configures = (id: NodeId) => {
		const info = factsOf(id, run);
		return info?.entity !== undefined && ((info.props ?? 0) & CallProp.Configures) !== 0;
	};
	return calls.flatMap(c => Dataflow.targetsOf(run.dataflow.graph, c, EdgeType.Reads)).filter(configures);
}

/** the comments directly above the statement holding `id`, like `# Figure 1`, without their `#` */
function commentsAbove(id: NodeId, { normalize }: Run): string[] {
	const start = SourceRange.getStartLine(normalize.idMap.get(id)?.location) ?? 0;
	const comments: string[] = [];
	for(let node = normalize.idMap.get(id); node !== undefined && !RExpressionList.is(node); node = node.info.parent === undefined ? undefined : normalize.idMap.get(node.info.parent)) {
		comments.unshift(...(node.info.adToks ?? []).filter(RComment.is).filter(c => (SourceRange.getStartLine(c.location) ?? start) < start).map(c => c.lexeme.replace(/^#+'?\s*/, '')));
	}
	return comments;
}

/** As ggplot2 does, an axis or legend without a label of its own is labeled with the code it maps. */
const LabeledByMapping: readonly [EntityFacet, readonly EntityFacet[]][] = [
	[EntityFacet.LabelX, [EntityFacet.X]],
	[EntityFacet.LabelY, [EntityFacet.Y]],
	[EntityFacet.LegendTitle, [EntityFacet.Color, EntityFacet.Fill, EntityFacet.Size, EntityFacet.Shape, EntityFacet.Alpha, EntityFacet.LineType]]
];

/** Adds the value R uses for each facet no call sets: the label a mapping implies, then the defaults the definitions of the calls state, the first call's first. */
function addDefaults(facets: Partial<Record<EntityFacet, FacetValue[]>>, calls: readonly NodeId[], run: Run): void {
	for(const [label, from] of LabeledByMapping) {
		const mapping = from.flatMap(f => facets[f] ?? []).find(v => v.mapped);
		if(facets[label] === undefined && mapping) {
			facets[label] = [{ id: mapping.id, code: mapping.code, value: mapping.code, default: true }];
		}
	}
	for(const call of calls) {
		for(const [facet, value] of Object.entries(factsOf(call, run)?.entity?.defaults ?? {}) as [EntityFacet, string | number | boolean][]) {
			facets[facet] ??= [{ id: call, code: typeof value === 'string' ? JSON.stringify(value) : String(value).toUpperCase(), value, default: true }];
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
	if(kinds !== undefined && !kinds.includes(entity.kind)) {
		return false;
	} else if(name !== undefined && !matches(name, [entity.name ?? ''])) {
		return false;
	} else if(at !== undefined && !entity.parts.some(p => at.has(p))) {
		return false;
	}
	return Object.entries(match).every(([key, pattern]) => pattern === undefined || matches(pattern, searchedTexts(entity, key)));
}

/** Executes the {@link InspectEntityQuery}: plots come from the visualizations of the dependencies query, tables from the calls tagged as building one. */
export async function executeInspectEntityQuery({ analyzer }: BasicQueryData, queries: readonly InspectEntityQuery[]): Promise<InspectEntityQueryResult> {
	const start = Date.now();
	const run: Run = { dataflow: await analyzer.dataflow(), normalize: await analyzer.normalize(), ctx: analyzer.inspectContext() };
	const memo = makeFlowMemo();
	const tagsOf = (id: NodeId) => factsOf(id, run)?.tags ?? [];
	const deps = await executeDependenciesQuery({ analyzer }, [{ type: 'dependencies', enabledCategories: ['visualize', 'write'] }]);
	const devices = new Map<NodeId, EntityDevice>();
	for(const { nodeId, implicit, functionName, value } of deps.write) {
		if(nodeId !== undefined && !implicit && tagsOf(nodeId).includes(SemanticCallTag.Graphics) && !tagsOf(nodeId).includes(SemanticCallTag.Closes)) {
			devices.set(nodeId, compactRecord({ id: nodeId, function: String(Identifier.getName(functionName)), file: value }));
		}
	}
	const plots = deps.visualize.filter(v => v.nodeId !== undefined && !v.linkedIds?.length);
	const plotIds = new Set(plots.map(p => p.nodeId as NodeId));
	const tables = run.dataflow.graph.verticesOfType(VertexType.FunctionCall).map(([id]) => id).filter(id => tagsOf(id).includes(SemanticCallTag.BuildsTable));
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
	const found = [
		...plots.filter(p => !drawnByCalls.has(p.nodeId)).map(p => ({ id: p.nodeId as NodeId, file: p.savedTo, ...drawn(p) })),
		...tables.map(id => ({ id, root: id, parts: tableParts(id, run), file: undefined, callContext: undefined }))
	];

	const entities = found.map(({ id, root, parts, file, callContext }): Entity => {
		const told: Told = { facets: [], marks: [], labels: [], calls: [], data: [], columns: [] };
		const seen = new Set<NodeId>();
		const drawing = [root, ...parts.filter(p => !devices.has(p))];
		for(const call of [...settersRead(drawing, run), ...drawing]) {
			tell(call, { ...run, callContext }, told, seen);
		}
		const facets: Partial<Record<EntityFacet, FacetValue[]>> = {};
		for(const [facet, value] of told.facets) {
			(facets[facet] ??= []).push(value);
		}
		addDefaults(facets, told.calls, run);
		const rootVertex = run.dataflow.graph.getVertex(root);
		const args = DfgVertex.isFunctionCall(rootVertex) ? rootVertex.args.map(FunctionArgument.getReference).filter(isNotUndefined) : [];
		const arranges = tagsOf(root).includes(SemanticCallTag.ArrangesPlots);
		const scales = told.calls.flatMap(c => {
			const continuous = tagsOf(c).includes(SemanticCallTag.ContinuousScale);
			return continuous || tagsOf(c).includes(SemanticCallTag.DiscreteScale) ? [{ id: c, function: functionOf(c, run), continuous }] : [];
		});
		return compactRecord({
			id,
			kind:     !plotIds.has(id) ? EntityKind.Table : arranges ? EntityKind.Composite : EntityKind.Plot,
			function: functionOf(id, run),
			name:     assignmentOf(run.dataflow, run.normalize, id, memo)?.name,
			layers:   told.calls.map(c => ({ id: c, function: functionOf(c, run) })),
			data:     nonEmpty(uniqueArray(told.data).map(String)),
			columns:  nonEmpty(uniqueArray(told.columns).map(String)),
			marks:    uniqueArray(told.marks),
			facets,
			labels:   nonEmpty(told.labels),
			scales:   nonEmpty(scales),
			panels:   nonEmpty(arranges ? uniqueArray(args.flatMap(a => rootsReaching({ ...run, memo }, a, plotIds))) : []),
			comments: nonEmpty(commentsAbove(id, run)),
			device:   parts.map(p => devices.get(p)).find(isNotUndefined),
			file,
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
