import type { BasicQueryData } from '../../base-query-format';
import type { NodeId } from '../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import type { NormalizedAst } from '../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import type { DataflowInformation } from '../../../dataflow/info';
import type { ReadOnlyFlowrAnalyzerContext } from '../../../project/context/flowr-analyzer-context';
import { DfgVertex, VertexType } from '../../../dataflow/graph/vertex';
import { DfEdge, EdgeType } from '../../../dataflow/graph/edge';
import { FunctionArgument } from '../../../dataflow/graph/graph';
import { attachedPackageFnProps, callFnProps } from '../../../dataflow/environments/query-fn-props';
import { type ArgProps, FnSig, SemanticCallTag, type SemanticCallTags } from '../../../dataflow/environments/built-in-props';
import { EntityFacet, SideFacets } from '../../../dataflow/environments/entity-facet';
import { MarkTags, PlotTypeMarks } from '../../../dataflow/environments/default-builtin-config';
import { type BrandedIdentifier, Identifier } from '../../../dataflow/environments/identifier';
import { Resolve } from '../../../dataflow/environments/resolve-helper';
import { valueSetGuard } from '../../../dataflow/eval/values/general';
import { isValue, RValue, type Value } from '../../../dataflow/eval/values/r-value';
import { RComment } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-comment';
import { RExpressionList } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-expression-list';
import { RNode } from '../../../r-bridge/lang-4.x/ast/model/model';
import { SlicingCriterion } from '../../../slicing/criterion/parse';
import { SourceRange } from '../../../util/range';
import { isNotUndefined } from '../../../util/assert';
import { uniqueArray } from '../../../util/collections/arrays';
import { compactRecord } from '../../../util/objects';
import { metaSince } from '../../query-meta';
import { executeDependenciesQuery } from '../dependencies-query/dependencies-query-executor';
import { assignmentOf, makeFlowMemo } from '../dependencies-query/data-flow';
import { rootsReaching } from '../dependencies-query/plot-description';
import { type Entity, type EntityDevice, type EntityLabel, type FacetValue, type InspectEntityQuery, type InspectEntityQueryResult, EntityKind } from './inspect-entity-query-format';

/** What flowR states about the call `id`, the export of an attached package flowR has no signature database for included. */
function factsOf(id: NodeId, { dataflow }: Run): ReturnType<typeof callFnProps> {
	const info = callFnProps(id, dataflow);
	return info === undefined || info.facets !== undefined || info.tags !== undefined ? info : { ...attachedPackageFnProps(info.name, dataflow.environment.current), ...info };
}

interface Run {
	readonly dataflow:  DataflowInformation
	readonly normalize: NormalizedAst
	readonly ctx:       ReadOnlyFlowrAnalyzerContext
}

/** What a call and the calls in its arguments tell about an entity. */
interface Told {
	readonly facets: [EntityFacet, FacetValue][]
	readonly marks:  SemanticCallTags
	readonly labels: EntityLabel[]
	/** the calls telling something, the outer one first */
	readonly calls:  NodeId[]
}

/** the plain value, `undefined` unless flowR knows it to be exactly one string, number, logical, or vector of them */
function plainOf(value: Value): unknown {
	switch(value.type) {
		case 'string':
			return RValue.stringOf(value);
		case 'number':
		case 'interval':
			return RValue.numberOf(value);
		case 'logical':
			return typeof value.value === 'boolean' ? value.value : undefined;
		case 'set':
		case 'vector': {
			const elements = isValue(value.elements) ? value.elements.map(plainOf) : [undefined];
			if(elements.includes(undefined) || (value.type === 'set' && elements.length !== 1)) {
				return undefined;
			}
			return elements.length === 1 ? elements[0] : elements;
		}
		default:
			return undefined;
	}
}

function facetValue(id: NodeId, { dataflow, normalize, ctx }: Run, mapped: boolean): FacetValue {
	const set = valueSetGuard(Resolve.toValue(id, Resolve.info(dataflow.graph, ctx)));
	return compactRecord({ id, code: RNode.lexeme(normalize.idMap.get(id)) ?? String(id), value: set && plainOf(set), mapped: mapped || undefined });
}

/** the horizontal (0) or vertical (1) axis a side of the plot belongs to */
function axisOf(side: unknown): 0 | 1 | undefined {
	return side === 1 || side === 3 ? 0 : side === 2 || side === 4 ? 1 : undefined;
}

/** What the call `id` and the calls in its arguments tell about the entity, according to the facets of their definitions. */
function told(id: NodeId, run: Run, seen = new Set<NodeId>()): Told {
	const out: Told = { facets: [], marks: [], labels: [], calls: [] };
	const call = run.dataflow.graph.getVertex(id);
	const info = factsOf(id, run);
	if(!DfgVertex.isFunctionCall(call) || info === undefined || seen.has(id)) {
		return out;
	}
	seen.add(id);
	const facets = info.facets ?? {};
	const mapped = info.tags?.includes(SemanticCallTag.MapsAesthetics) ?? false;
	const formals = info.facetFormals?.map((f): [BrandedIdentifier, ArgProps] => [f, 0]) ?? info.sig;
	const layout = formals && FnSig.layout(formals);
	const slots = layout ? FnSig.slots(layout, call.args.map(a => FunctionArgument.isNamed(a) ? a.name : undefined)) : [];
	const own: [EntityFacet, FacetValue][] = [];
	for(const [at, arg] of call.args.entries()) {
		const ref = FunctionArgument.getReference(arg);
		if(ref === undefined) {
			continue;
		}
		const inner = told(ref, run, seen);
		if(inner.calls.length > 0) {
			out.facets.push(...inner.facets);
			out.marks.push(...inner.marks);
			out.labels.push(...inner.labels);
			out.calls.push(...inner.calls);
			continue;
		}
		const formal = FunctionArgument.isNamed(arg) ? arg.name : layout?.names[slots[at]];
		const facet = (formal && facets[formal]) ?? (slots[at] === layout?.rest ? facets['...'] : undefined);
		if(facet !== undefined) {
			own.push([facet, facetValue(ref, run, mapped)]);
		}
	}
	if(info.facets === undefined) {
		return out;
	}
	out.calls.unshift(id);
	const valueOf = (facet: EntityFacet) => own.find(([f]) => f === facet)?.[1];
	const axis = axisOf(valueOf(EntityFacet.Side)?.value);
	const sided = own.map(([f, v]): [EntityFacet, FacetValue] => [axis === undefined ? f : SideFacets[f]?.[axis] ?? f, v]);
	const type = valueOf(EntityFacet.PlotType)?.value;
	out.marks.push(...typeof type === 'string' ? PlotTypeMarks[type] ?? [] : (info.tags ?? []).filter(t => MarkTags.has(t)));
	const text = mapped ? undefined : sided.find(([f]) => f === EntityFacet.Label)?.[1];
	if(text === undefined) {
		out.facets.push(...sided);
	} else {
		out.labels.push(compactRecord({ text, x: valueOf(EntityFacet.X), y: valueOf(EntityFacet.Y) }));
		out.facets.push(...sided.filter(([f]) => f !== EntityFacet.Label && f !== EntityFacet.X && f !== EntityFacet.Y));
	}
	return out;
}

/** The calls the table built at `root` flows into that tell something about it, following assignments, variables and calls handing it on. */
function tableParts(root: NodeId, run: Run): NodeId[] {
	const { dataflow } = run;
	const parts: NodeId[] = [];
	const seen = new Set<NodeId>();
	const todo: NodeId[] = [];
	for(let id: NodeId | undefined = root; id !== undefined; id = todo.pop()) {
		for(const [from, edge] of dataflow.graph.edgesTo(id)) {
			if(seen.has(from)) {
				continue;
			}
			seen.add(from);
			const tells = DfEdge.includesType(edge, EdgeType.Argument) && factsOf(from, run)?.facets !== undefined;
			if(tells) {
				parts.push(from);
			}
			if(tells || DfEdge.includesType(edge, EdgeType.Reads | EdgeType.DefinedBy | EdgeType.Returns)) {
				todo.push(from);
			}
		}
	}
	return parts;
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

/** whether the entity passes every filter of the query */
function wanted(entity: Entity, { kinds, name, match }: InspectEntityQuery, at: ReadonlySet<NodeId> | undefined): boolean {
	const matches = (pattern: string, texts: readonly string[]) => texts.some(t => new RegExp(pattern, 'i').test(t));
	const texts = (values: readonly FacetValue[] = []) => values.map(v => typeof v.value === 'string' || typeof v.value === 'number' ? String(v.value) : v.code);
	const textsOf = (key: string) => key === 'comment' ? entity.comments ?? []
		: key === 'any' ? [...Object.values(entity.facets).flatMap(texts), ...texts(entity.labels?.map(l => l.text)), ...entity.comments ?? []]
			: texts(entity.facets[key as EntityFacet]);
	return (kinds === undefined || kinds.includes(entity.kind))
		&& (name === undefined || matches(name, [entity.name ?? '']))
		&& (at === undefined || entity.parts.some(p => at.has(p)))
		&& Object.entries(match ?? {}).every(([key, pattern]) => pattern === undefined || matches(pattern, textsOf(key)));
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
	const found = [
		...plots.map(p => ({ id: p.nodeId as NodeId, parts: p.parts ?? [], file: p.savedTo })),
		...tables.map(id => ({ id, parts: tableParts(id, run), file: undefined }))
	];

	const entities = found.map(({ id, parts, file }): Entity => {
		const all = [id, ...parts.filter(p => !devices.has(p))].map(p => told(p, run));
		const facets: Partial<Record<EntityFacet, FacetValue[]>> = {};
		for(const [facet, value] of all.flatMap(t => t.facets)) {
			(facets[facet] ??= []).push(value);
		}
		const calls = all.flatMap(t => t.calls);
		const vertex = run.dataflow.graph.getVertex(id);
		const args = DfgVertex.isFunctionCall(vertex) ? vertex.args.map(FunctionArgument.getReference).filter(isNotUndefined) : [];
		const arranges = tagsOf(id).includes(SemanticCallTag.ArrangesPlots);
		const scales = calls.flatMap(c => {
			const continuous = tagsOf(c).includes(SemanticCallTag.ContinuousScale);
			const fn = run.dataflow.graph.getVertex(c);
			return (continuous || tagsOf(c).includes(SemanticCallTag.DiscreteScale)) && DfgVertex.isFunctionCall(fn) ? [{ id: c, function: String(Identifier.getName(fn.name)), continuous }] : [];
		});
		const labels = all.flatMap(t => t.labels);
		const comments = commentsAbove(id, run);
		const panels = arranges ? uniqueArray(args.flatMap(a => rootsReaching({ ...run, memo }, a, plotIds))) : [];
		return compactRecord({
			id,
			kind:     !plotIds.has(id) ? EntityKind.Table : arranges ? EntityKind.Composite : EntityKind.Plot,
			function: DfgVertex.isFunctionCall(vertex) ? String(Identifier.getName(vertex.name)) : String(id),
			name:     assignmentOf(run.dataflow, run.normalize, id, memo)?.name,
			marks:    uniqueArray(all.flatMap(t => t.marks)),
			facets,
			labels:   labels.length > 0 ? labels : undefined,
			scales:   scales.length > 0 ? scales : undefined,
			panels:   panels.length > 0 ? panels : undefined,
			comments: comments.length > 0 ? comments : undefined,
			device:   parts.map(p => devices.get(p)).find(isNotUndefined),
			file,
			parts:    uniqueArray([id, ...parts, ...calls])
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
