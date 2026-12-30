import { guard } from '../../util/assert';
import { type DFControlFlowEdge, DfEdge, EdgeType } from './edge';
import type { DataflowInformation } from '../info';
import {
	type DataflowGraphVertexArgument,
	type DataflowGraphVertexFunctionCall,
	type DataflowGraphVertexInfo,
	type DataflowGraphVertexVariableDefinition,
	type DataflowGraphVertices,
	VertexType,
	DfgVertex
} from './vertex';
import { uniqueArrayMerge } from '../../util/collections/arrays';
import { getOrSet } from '../../util/collections/defaultmap';
import { BuiltInProcName } from '../environments/built-in-proc-name';
import { EmptyArgument } from '../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import type { BrandedIdentifier, Identifier, IdentifierDefinition, IdentifierReference } from '../environments/identifier';
import { NodeId } from '../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { RLoopConstructs } from '../../r-bridge/lang-4.x/ast/model/model';
import { Environment, type EnvType, type REnvironmentInformation, REnvironment } from '../environments/environment';
import type { AstIdMap } from '../../r-bridge/lang-4.x/ast/model/processing/decorate';
import type { LinkTo } from '../../queries/catalog/call-context-query/call-context-query-format';
import type { Writable } from 'ts-essentials';
import { activeDataflowBudget } from '../../gas';
import { AmbientAccess, type AmbientAccessNames } from './ambient-access';
import type { GraphView, GraphViewClass } from './graph-view';

/** Describes the information we store per function body. */
export type DataflowFunctionFlowInformation = Omit<DataflowInformation, 'graph' | 'exitPoints'>  & { graph: Set<NodeId> };

/** A reference with a name, e.g. `a` and `b` in `foo(a = 3, b = 2)`, see {@link PositionalFunctionArgument}. */
export interface NamedFunctionArgument extends IdentifierReference {
	readonly name:    BrandedIdentifier
	readonly valueId: NodeId | undefined
}

/** A reference without a name, e.g. the references to `3` and `2` in `foo(3, 2)`, see {@link NamedFunctionArgument}. */
export interface PositionalFunctionArgument extends Omit<IdentifierReference, 'name'> {
	readonly name?: undefined
}

/** Summarizes either named (`foo(a = 3, b = 2)`), unnamed (`foo(3, 2)`), or empty (`foo(,)`) arguments within a function. */
export type FunctionArgument = NamedFunctionArgument | PositionalFunctionArgument | typeof EmptyArgument;

/**
 * Helper functions to work with {@link FunctionArgument|FunctionArguments}. {@link EmptyArgument} marks an empty argument.
 * @helper dataflow
 */
export const FunctionArgument = {
	name: 'FunctionArgument',
	/** Whether `arg` is positional, e.g. the `2` in `foo(b=3, 2)`. */
	isPositional(this: void, arg: FunctionArgument): arg is PositionalFunctionArgument {
		return arg !== EmptyArgument && arg.name === undefined;
	},
	/** Whether `arg` is named, e.g. the `b=3` in `foo(b=3, 2)`. */
	isNamed(this: void, arg: FunctionArgument): arg is NamedFunctionArgument {
		return arg !== EmptyArgument && arg.name !== undefined;
	},
	/** Whether `arg` is unnamed, i.e. positional or empty, e.g. both arguments of `foo(, 2)` and `foo(3, 2)`. */
	isUnnamed(this: void, arg: FunctionArgument): arg is PositionalFunctionArgument | typeof EmptyArgument {
		return arg === EmptyArgument || arg.name === undefined;
	},
	/** Whether `arg` is the {@link EmptyArgument} marker, e.g. the first argument of `foo(, 2)`. */
	isEmpty(this: void, arg: unknown): arg is typeof EmptyArgument {
		return arg === EmptyArgument;
	},
	/** @see {@link FunctionArgument.isEmpty} */
	isNotEmpty<T>(this: void, arg: T): arg is Exclude<T, typeof EmptyArgument> {
		return arg !== EmptyArgument;
	},
	/** The node id of a non-empty `arg`, e.g. of either `a` or `2` in `foo(a=3, 2)`. */
	getId(this: void, arg: FunctionArgument): NodeId | undefined {
		return arg === EmptyArgument ? undefined : arg.nodeId;
	},
	/** The name of `arg` if named, `undefined` otherwise. */
	getName(this: void, arg: FunctionArgument): BrandedIdentifier | undefined {
		return FunctionArgument.isNamed(arg) ? arg.name : undefined;
	},
	/** The value node id of a non-empty `arg`: its own id if positional, or its value's id (skipping the name) if named. */
	getReference(this: void, arg: FunctionArgument): NodeId | undefined {
		return arg === EmptyArgument ? undefined : arg.name === undefined ? arg.nodeId : arg.valueId;
	},
	/** Whether `arg` is named exactly `name` (textual match only, not R's argument-matching; see {@link FunctionSemantics.call.match.toSpec} for that). */
	hasName(this: void, arg: FunctionArgument, name: BrandedIdentifier | undefined): arg is NamedFunctionArgument {
		return FunctionArgument.isNamed(arg) && arg.name === name;
	}
} as const;

/** Maps the edges target to the edge information */
export type OutgoingEdges<Edge extends DfEdge = DfEdge> = Map<NodeId, Edge>;
/** Similar to {@link OutgoingEdges}, but inverted regarding the edge direction. In other words, it maps the source to the edge information. */
export type IngoingEdges<Edge extends DfEdge = DfEdge> = Map<NodeId, Edge>;
/** {@link IngoingEdges} as handed out by {@link DataflowGraph#edgesTo|edgesTo()}: a vertex without any shares the single {@link NoEdges}, so what a caller gets back is not theirs to write into. */
export type ReadonlyIngoingEdges<Edge extends DfEdge = DfEdge> = ReadonlyMap<NodeId, Edge>;
/** {@link OutgoingEdges} as handed out by {@link DataflowGraph#edgesFrom|edgesFrom()}, with the same do-not-write-into contract as {@link ReadonlyIngoingEdges}. */
export type ReadonlyOutgoingEdges<Edge extends DfEdge = DfEdge> = ReadonlyMap<NodeId, Edge>;

/** The shared answer for a vertex without edges. */
export const NoEdges: ReadonlyMap<NodeId, never> = new Map<NodeId, never>();

/** By vertex and the types asked for, the edges on one side of it that carry any of them; extended by what edges gain, dropped if one there loses a type. */
type EdgesByType<Edge> = Map<NodeId, Map<EdgeType | number, [NodeId, Edge][]>>;

/** From this many edges at a vertex on, it pays off to keep those of each type asked for in a list of their own. */
const WideVertexEdges = 64;

/** Those of the `edges` at `id` that carry any of `types`, kept for the next time if there are many edges, or all if there are few. */
function edgesOfType<Edge extends DfEdge>(kept: EdgesByType<Edge>, id: NodeId, edges: ReadonlyMap<NodeId, Edge> | undefined, types: EdgeType | number): Iterable<[NodeId, Edge]> {
	if(edges === undefined || edges.size < WideVertexEdges) {
		return edges ?? [];
	}
	return getOrSet(getOrSet(kept, id, () => new Map()), types, () => edges.entries().filter(([, e]) => DfEdge.includesType(e, types)).toArray());
}

/** Adds the `edge` between `id` and `other`, which carried only the types `before` until now, to what is kept for `id`. */
function keepEdge<Edge extends DfEdge>(kept: EdgesByType<Edge>, id: NodeId, other: NodeId, edge: Edge, before = 0): void {
	for(const [asked, edges] of kept.get(id) ?? []) {
		if(DfEdge.includesType(edge, asked) && (asked & before) === 0) {
			edges.push([other, edge]);
		}
	}
}

/** what the walks for call targets follow or ask of the edges leaving a function call, where they go on to what it hands back and nothing else */
const CallWalkBits = EdgeType.Returns | EdgeType.Argument | EdgeType.Calls;

/** Resolves the `pkg::fn` name of the call `id`, without and with the base-R qualification. Passed to {@link DataflowGraph#qualify}, which caches what it returns. */
export type CallQualifier =
	(graph: DataflowGraph, id: NodeId, vertex: DataflowGraphVertexInfo | undefined) => readonly [bare: Identifier | undefined, baseR: Identifier | undefined];

/** the cached `pkg::fn` names, `complete` once every call vertex is in there */
interface QualificationCache {
	readonly bare:  Map<NodeId, Identifier | undefined>,
	readonly baseR: Map<NodeId, Identifier | undefined>,
	complete:       boolean
}

/** The structure of the serialized {@link DataflowGraph}. */
export interface DataflowGraphJson {
	readonly rootVertices:        NodeId[],
	readonly vertexInformation:   [NodeId, DataflowGraphVertexInfo][],
	readonly edgeInformation:     [NodeId, [NodeId, DfEdge][]][]
	readonly _unknownSideEffects: UnknownSideEffect[]
	/** the ambient access of the calls touching global state, absent if there is none */
	readonly _ambientAccess?:     [NodeId, AmbientAccessNames][]
}

/** An unknown side effect describes something that we cannot handle correctly (in all cases). */
export type UnknownSideEffect = NodeId | LinkedUnknownSideEffect;

/** A {@link UnknownSideEffect} that carries a {@link LinkTo} target. */
export interface LinkedUnknownSideEffect {
	readonly id:     NodeId,
	readonly linkTo: LinkTo<RegExp>
}

/**
 * Helpers for the {@link UnknownSideEffect} union, which is either a plain {@link NodeId} or a `{ id, linkTo }` object.
 * @helper dataflow
 */
export const UnknownSideEffect = {
	name: 'UnknownSideEffect',
	/** Whether the effect carries a {@link LinkTo} target (i.e., is the object variant). */
	isLinked(this: void, effect: UnknownSideEffect): effect is LinkedUnknownSideEffect {
		return typeof effect === 'object';
	},
	/** The affected node id, regardless of whether the effect is plain or linked. */
	id(this: void, effect: UnknownSideEffect): NodeId {
		return typeof effect === 'object' ? effect.id : effect;
	},
	/** The {@link LinkTo} target of the effect, or `undefined` if it is a plain (unlinked) one. */
	linkTo(this: void, effect: UnknownSideEffect): LinkTo<RegExp> | undefined {
		return typeof effect === 'object' ? effect.linkTo : undefined;
	},
	/** Both {@link id} and {@link linkTo} in one pass (a single discrimination); use when you need both. */
	split(this: void, effect: UnknownSideEffect): { id: NodeId, linkTo: LinkTo<RegExp> | undefined } {
		return typeof effect === 'object' ? effect : { id: effect, linkTo: undefined };
	}
} as const;

/** The dataflow graph holds the dataflow information found within the given AST: directed edges ({@link EdgeType}) are hoisted into a flat adjacency list, while vertices ({@link DataflowGraphVertexArgument}) nest hierarchically (a function-definition vertex contains its subgraph's node ids). */
export class DataflowGraph<
	Vertex extends DataflowGraphVertexInfo = DataflowGraphVertexInfo,
	Edge   extends DfEdge       = DfEdge
> {
	private _idMap:           AstIdMap | undefined;
	/** Where the top-level statements of every file start and end running, counted in the order they first do, as a statement sourcing a file runs that file's statements in between. */
	public statementOrder:    ReadonlyMap<NodeId, readonly [start: number, end: number]> | undefined;
	/** The file writes within function bodies whose readers read the calls writing their file as well, so only a slice starting in their body needs every call they have an {@link EdgeType.SideEffectOnCall} on. */
	public fileWritesPerCall: ReadonlySet<NodeId> | undefined;

	/* Set of vertices which have sideEffects that we do not know anything about. */
	private readonly _unknownSideEffects = new Set<UnknownSideEffect>();

	/* sparse: only the calls touching the global state (options, devices, files, ...) have an entry */
	private readonly _ambientAccess = new Map<NodeId, AmbientAccess>();

	/* the unknown side effects a call only has if the value at the node it maps to may be an environment, see {@link markUnknownUnlessNoEnvironment} */
	private readonly _unlessNoEnvironment = new Map<NodeId, NodeId>();

	constructor(idMap: AstIdMap | undefined) {
		this._idMap = idMap;
	}

	/** Contains the vertices of the root level graph (i.e., included those vertices from the complete graph, that are nested within function definitions) */
	protected rootVertices:    Set<NodeId> = new Set<NodeId>();
	/** All vertices in the complete graph (including those nested in function definition) */
	private vertexInformation: DataflowGraphVertices<Vertex> = new Map<NodeId, Vertex>();
	/** All edges in the complete graph (including those nested in function definition) */
	private edgeInformation:   Map<NodeId, OutgoingEdges<Edge>> = new Map<NodeId, OutgoingEdges<Edge>>();
	/* the reverse of `edgeInformation`, built on demand, then kept up to date by `addEdge` and `mergeEdges`, and dropped only by `fromJson`: rebuilding it per lookup made every caller asking for the ingoing edges of many nodes scan the whole graph once per node */
	private incomingIndex?:    Map<NodeId, IngoingEdges<Edge>>;
	/* for the edges leaving vertices with many of them, see `edgesWith` */
	private wideEdges:         EdgesByType<Edge> = new Map();
	/* for those arriving there, see `edgesToWith` */
	private wideIncoming:      EdgesByType<Edge> = new Map();

	/* tag to the ids carrying it; a lookup re-checks the vertex, as another graph may retag an object they share */
	private types: Map<Vertex['tag'], NodeId[]> = new Map<Vertex['tag'], NodeId[]>();

	/** The id list of `tag`, created on first use, so a caller adding many ids looks it up once. */
	private typeList(tag: Vertex['tag']): NodeId[] {
		let ids = this.types.get(tag);
		if(ids === undefined) {
			this.types.set(tag, ids = []);
		}
		return ids;
	}

	private indexType(tag: Vertex['tag'], id: NodeId): void {
		this.typeList(tag).push(id);
	}

	/** Every write above keeps an id listed under one tag at most once, so a lookup never hands the same one out twice. */
	private unindexType(tag: Vertex['tag'], id: NodeId): void {
		const ids = this.types.get(tag) ?? [];
		if(tag === VertexType.VariableDefinition) {
			this.forgetNamedDefinitions();
		}
		for(let idx = ids.lastIndexOf(id); idx >= 0; idx = ids.lastIndexOf(id)) {
			ids.splice(idx, 1);
		}
	}

	/* the variable definitions by their unquoted name, as many of those in `types` as were there when last asked */
	private readonly namedDefinitions = new Map<string, NodeId[]>();
	private namedSoFar = 0;

	/** The variable definitions of the graph with the given unquoted name, in the order of {@link DataflowGraph#verticesOfType|verticesOfType}. */
	public definitionsNamed(name: string): readonly NodeId[] {
		const definitions = this.types.get(VertexType.VariableDefinition) ?? [];
		for(; this.namedSoFar < definitions.length; this.namedSoFar++) {
			const known = NodeId.recoverBareName(definitions[this.namedSoFar], this._idMap);
			if(known !== undefined) {
				getOrSet(this.namedDefinitions, known, () => []).push(definitions[this.namedSoFar]);
			}
		}
		return this.namedDefinitions.get(name) ?? [];
	}

	private forgetNamedDefinitions(): void {
		this.namedDefinitions.clear();
		this.namedSoFar = 0;
	}

	/* the qualified call names, built on demand and dropped on every change, as vertices and edges both decide them */
	private qualifiedNames?: QualificationCache;
	/* what views of the graph derive from it, per key, dropped on every change like the qualified names */
	private derived?:        Map<symbol, unknown>;

	/** What `create` derives from the graph, made once and kept under `key` until the graph changes. */
	public derivedUntilChanged<T>(key: symbol, create: () => T): T {
		this.derived ??= new Map();
		if(!this.derived.has(key)) {
			this.derived.set(key, create());
		}
		return this.derived.get(key) as T;
	}

	toJSON(): DataflowGraphJson {
		return {
			rootVertices:        Array.from(this.rootVertices),
			vertexInformation:   Array.from(this.vertexInformation),
			/* mapping inside `Array.from`, a trailing `.map()` would build the outer array twice */
			edgeInformation:     Array.from(this.edgeInformation, ([id, edges]) => [id, Array.from(edges)] as [NodeId, [NodeId, DfEdge][]]),
			_unknownSideEffects: Array.from(this._unknownSideEffects),
			...this._ambientAccess.size > 0 ? { _ambientAccess: Array.from(this._ambientAccess, ([id, access]): [NodeId, AmbientAccessNames] => [id, AmbientAccess.names(access)]) } : {}
		};
	}

	/** A view of this graph without the environments of its vertices and subflows, sharing everything else. */
	public withoutEnvironments(): DataflowGraph<Vertex, Edge> {
		const graph = new DataflowGraph<Vertex, Edge>(this._idMap);
		graph.rootVertices = this.rootVertices;
		graph.edgeInformation = this.edgeInformation;
		graph.wideEdges = this.wideEdges;
		graph.types = this.types;
		graph.vertexInformation = new Map(Array.from(this.vertexInformation, ([id, vertex]) => [id, (DfgVertex.isFunctionDefinition(vertex)
			? { ...vertex, environment: undefined, subflow: { ...vertex.subflow, environment: undefined } }
			: { ...vertex, environment: undefined }) as Vertex]));
		graph.mergeRootsAndUnknowns(this, false);
		return graph;
	}

	/** A read-only view of this graph with all edges reversed and every vertex at the root, sharing both. */
	public inverted(): DataflowGraph<Vertex, Edge> {
		const graph = new DataflowGraph<Vertex, Edge>(this._idMap);
		graph.rootVertices = new Set(this.vertexInformation.keys());
		graph.vertexInformation = this.vertexInformation;
		graph.types = this.types;
		graph.edgeInformation = reversed(this.edgeInformation);
		graph.incomingIndex = this.edgeInformation;
		graph.consumed = true;
		return graph;
	}

	/** Gets the {@link DataflowGraphVertexInfo} attached to `id` (searching function definitions too if `includeDefinedFunctions`) and its outgoing edges. */
	public get(id: NodeId, includeDefinedFunctions = true): [Vertex, ReadonlyOutgoingEdges] | undefined {
		const vertex: Vertex | undefined = includeDefinedFunctions ? this.getVertex(id) : this.getRootVertex(id);
		return vertex === undefined ? undefined : [vertex, this.edgesFrom(id)];
	}

	/** Gets the {@link DataflowGraphVertexInfo} attached to `id`, see {@link DataflowGraph#getRootVertex}. */
	public getVertex(id: NodeId): Vertex | undefined {
		return this.vertexInformation.get(id);
	}

	/** Gets the {@link DataflowGraphVertexInfo} attached to `id`, but only if it is a root-level vertex, see {@link DataflowGraph#getVertex}. */
	public getRootVertex(id: NodeId): Vertex | undefined {
		return this.rootVertices.has(id) ? this.vertexInformation.get(id) : undefined;
	}

	/**
	 * The edges leaving `id`, the mutable map the graph stores, `undefined` for a vertex that has none.
	 * @useInstead {@link DataflowGraph#edgesFrom|edgesFrom()} - unless you mean to write into what you get back
	 */
	public outgoingEdges(id: NodeId): OutgoingEdges | undefined {
		/* the caller may write into it */
		this.wideEdges.delete(id);
		this.wideIncoming.clear();
		return this.edgeInformation.get(id);
	}

	/** The edges leaving `id`, i.e. what it depends on, as a map from target to edge. */
	public edgesFrom(id: NodeId): ReadonlyOutgoingEdges {
		return this.edgeInformation.get(id) ?? NoEdges;
	}

	/**
	 * The edges leaving `id` that carry any of `types`, with others among them only if there are few: a write escaping into thousands
	 * of calls and a parameter these bind have an edge to each, which whoever asks for another type would step over every time.
	 */
	public edgesWith(id: NodeId, types: EdgeType | number): Iterable<[NodeId, Edge]> {
		return edgesOfType(this.wideEdges, id, this.edgeInformation.get(id), types);
	}

	/** The edges arriving at `id` that carry any of `types`, with others among them only if there are few, see {@link DataflowGraph#edgesWith}. */
	public edgesToWith(id: NodeId, types: EdgeType | number): Iterable<[NodeId, Edge]> {
		return edgesOfType(this.wideIncoming, id, this.ingoingEdges(id) as IngoingEdges<Edge>, types);
	}

	/** Drops what {@link DataflowGraph#edgesWith} and {@link DataflowGraph#edgesToWith} keep for an edge losing `types`. */
	private forgetWideEdges(from: NodeId, to: NodeId, types: EdgeType | number): void {
		for(const kept of [this.wideEdges.get(from), this.wideIncoming.get(to)]) {
			for(const asked of kept?.keys() ?? []) {
				if((asked & types) !== 0) {
					kept?.delete(asked);
				}
			}
		}
	}

	/** The edges arriving at `id`, i.e. what depends on it, as a map from source to edge. */
	public edgesTo(id: NodeId): ReadonlyIngoingEdges {
		return this.ingoingEdges(id) ?? NoEdges;
	}

	/**
	 * The edges arriving at `id`, building the incoming index on first use.
	 * @useInstead {@link DataflowGraph#edgesTo|edgesTo()} - which states in its type that it never answers `undefined`
	 */
	public ingoingEdges(id: NodeId): ReadonlyIngoingEdges | undefined {
		/* the historic contract is an (possibly empty) map for every id, never `undefined`; the miss is the common case in traversal loops, so it answers with the shared empty map rather than a fresh one */
		return (this.incomingIndex ??= reversed(this.edgeInformation)).get(id) ?? NoEdges;
	}


	/** Whether `id` is quoted, i.e. affected by a {@link EdgeType.NonStandardEvaluation} edge that keeps it from being evaluated (a loop's own NSE-marked body still is evaluated, so that does not count). */
	public isQuoted(id: NodeId, withOutgoing = false): boolean {
		for(const [source, e] of this.edgesTo(id)) {
			if(this.quotes(source, e)) {
				return true;
			}
		}
		return withOutgoing && this.edgesFrom(id).values().some(e => this.quotes(id, e));
	}

	/** an nse edge quotes iff it does not originate from a loop marking its body */
	private quotes(source: NodeId, e: DfEdge): boolean {
		return DfEdge.includesType(e, EdgeType.NonStandardEvaluation) && !RLoopConstructs.is(this._idMap?.get(source));
	}

	/**
	 * The cached `pkg::fn` name of the call `id`, asking `resolve` only for a call the cache does not know yet.
	 * @useInstead {@link Dataflow.qualify} - which passes the resolution
	 */
	public qualify(id: NodeId, qualifyBaseR: boolean, resolve: CallQualifier): Identifier | undefined {
		const cache = this.qualifications();
		const wanted = qualifyBaseR ? cache.baseR : cache.bare;
		const hit = wanted.get(id);
		if(hit !== undefined || wanted.has(id)) {
			return hit;
		}
		this.resolveInto(cache, id, this.vertexInformation.get(id), resolve);
		return wanted.get(id);
	}

	/**
	 * The cached `pkg::fn` name of every call, resolving the calls that are still missing.
	 * @useInstead {@link Dataflow.qualifyAll} - which passes the resolution
	 */
	public qualifyAll(qualifyBaseR: boolean, resolve: CallQualifier): ReadonlyMap<NodeId, Identifier | undefined> {
		const cache = this.qualifications();
		const wanted = qualifyBaseR ? cache.baseR : cache.bare;
		if(cache.complete) {
			return wanted;
		}
		for(const id of this.types.get(VertexType.FunctionCall) ?? []) {
			if(!wanted.has(id)) {
				this.resolveInto(cache, id, this.vertexInformation.get(id), resolve);
			}
		}
		cache.complete = true;
		return wanted;
	}

	private qualifications(): QualificationCache {
		return this.qualifiedNames ??= { bare: new Map(), baseR: new Map(), complete: false };
	}

	/** one resolution fills both variants: what costs is resolving the call, not qualifying it */
	private resolveInto(cache: QualificationCache, id: NodeId, vertex: Vertex | undefined, resolve: CallQualifier): void {
		const [bare, baseR] = resolve(this, id, vertex);
		cache.bare.set(id, bare);
		cache.baseR.set(id, baseR);
	}

	/** set by a `consume` merge, see {@link DataflowGraph#mergeWith|mergeWith()}; the graph must not change after that */
	private consumed = false;

	/** how many {@link DataflowGraph#withoutSharedTargetWalks} are running */
	private walkLoners = 0;
	/** The targets of calls ({@link Dataflow.callTargetsOf}) found since the graph last changed. */
	private targets?: Map<NodeId, readonly NodeId[]>;
	/** What keeps up with the graph, by its class. */
	private views?:   Map<GraphViewClass<GraphView>, GraphView>;

	/**
	 * Runs `fn` with each walk for call targets on its own: code that changes the graph after nearly every call it asks about
	 * (as linking calls does) would only start the shared walks anew each time, which costs more than walking alone.
	 */
	public withoutSharedTargetWalks<T>(fn: () => T): T {
		this.walkLoners++;
		try {
			return fn();
		} finally {
			this.walkLoners--;
		}
	}

	/** The view of the given class, the same for everyone until {@link DataflowGraph#dropViews}. */
	public view<View extends GraphView>(kind: GraphViewClass<View>): View {
		return getOrSet(this.views ??= new Map(), kind, () => new kind(this)) as View;
	}

	/** Frees what the views hold, the next one asking for a view gets a new one. */
	public dropViews(): void {
		this.views = undefined;
	}

	/** Tells the views that the vertex, or an edge of the given types leaving it, changes. A call only matters for what it hands back, is handed, and calls. */
	private viewsChanged(id: NodeId, types: EdgeType | number, added?: NodeId): void {
		if(this.views === undefined || ((types & CallWalkBits) === 0 && DfgVertex.isFunctionCall(this.vertexInformation.get(id)))) {
			return;
		}
		for(const view of this.views.values()) {
			view.changed?.(id, types, added);
		}
	}

	/** Tells the views that an edge states `types` from now on. */
	private viewsGained(from: NodeId, to: NodeId, types: EdgeType | number): void {
		for(const view of this.views?.values() ?? []) {
			view.gained?.(from, to, types);
		}
	}

	/** Tells the views of a new vertex. What was worked out along edges leading there already may rest on there being no such vertex. */
	private viewsEntered(id: NodeId): void {
		if(this.views === undefined) {
			return;
		} else if(this.edgesTo(id).size > 0) {
			this.clearViews();
			return;
		}
		for(const view of this.views.values()) {
			view.entered?.(id);
		}
	}

	private clearViews(): void {
		for(const view of this.views?.values() ?? []) {
			view.cleared();
		}
	}

	/** The targets of calls known until the graph changes, `undefined` within {@link DataflowGraph#withoutSharedTargetWalks}. */
	public knownCallTargets(): Map<NodeId, readonly NodeId[]> | undefined {
		return this.walkLoners > 0 ? undefined : this.targets ??= new Map();
	}

	/** Drops the cached qualifications, as the graph may no longer imply them. Every mutator runs through here, so the guard covers them all. With `changed`, only the `types` of edges leaving this vertex do. */
	private dropQualifications(changed?: NodeId, types: EdgeType | number = ~0, added?: NodeId): void {
		if(changed === undefined) {
			this.clearViews();
		} else {
			this.viewsChanged(changed, types, added);
		}
		this.dropDerived();
	}

	/** {@link DataflowGraph#dropQualifications} without telling the views, for who tells them in detail. */
	private dropDerived(): void {
		guard(!this.consumed, 'this graph was consumed by a merge and must not be changed any more');
		this.qualifiedNames = undefined;
		this.targets = undefined;
		this.derived = undefined;
	}

	/** Retrieves the id-map to the normalized AST attached to the dataflow graph */
	public get idMap(): AstIdMap | undefined {
		return this._idMap;
	}

	/** Retrieves the set of vertices which have side effects that we do not know anything about. */
	public get unknownSideEffects(): Set<UnknownSideEffect> {
		return this._unknownSideEffects;
	}

	/** What the call `id` reads and writes of the global state, if it touches any, see {@link AmbientAccess}. */
	public ambientAccessOf(id: NodeId): AmbientAccess | undefined {
		return this._ambientAccess.get(id);
	}

	/** The ids of all calls recorded as touching the global state. The iterator is live, so do not record or forget while you iterate. */
	public ambientAccessIds(): IterableIterator<NodeId> {
		return this._ambientAccess.keys();
	}

	/** Records that the call `id` touches the global state like given, adding to what it is known to touch already. */
	public recordAmbientAccess(id: NodeId, access: AmbientAccessNames): this {
		id = NodeId.normalize(id);
		const known = this._ambientAccess.get(id);
		this._ambientAccess.set(id, known === undefined ? AmbientAccess.ofCall(id, access) : AmbientAccess.ofCall(id, AmbientAccess.names(known), access));
		return this;
	}

	/** Forgets what the call `id` was recorded to touch, for code that never runs, like the calls of an expression that is only quoted. */
	public forgetAmbientAccess(id: NodeId): this {
		this._ambientAccess.delete(NodeId.normalize(id));
		return this;
	}

	/** Allows setting the id-map explicitly (which should only be used when, e.g., you plan to compare two dataflow graphs on the same AST-basis) */
	public setIdMap(idMap: AstIdMap): void {
		this._idMap = idMap;
	}

	/** Ids of all toplevel vertices (or all, including those nested in function definitions, if `includeDefinedFunctions`) with their info, see {@link DataflowGraph#edges}. */
	public* vertices(includeDefinedFunctions: boolean): MapIterator<[NodeId, Vertex]> {
		if(includeDefinedFunctions) {
			yield* this.vertexInformation.entries();
		} else {
			for(const id of this.rootVertices) {
				yield [id, this.vertexInformation.get(id) as Vertex];
			}
		}
	}

	/** Every vertex carrying `type`, in the order the graph learned of them. */
	public* verticesOfType<T extends Vertex['tag']>(type: T): MapIterator<[NodeId, Vertex & { tag: T }]> {
		for(const id of this.types.get(type) ?? []) {
			const vertex = this.vertexInformation.get(id);
			/* a stale entry would hand out a vertex without the fields its tag promises */
			if(vertex?.tag === type) {
				yield [id, vertex as Vertex & { tag: T }];
			}
		}
	}

	/** The ids of {@link DataflowGraph#verticesOfType|verticesOfType}, as a fresh array the caller may keep. */
	public vertexIdsOfType<T extends Vertex['tag']>(type: T): NodeId[] {
		return this.types.get(type)?.filter(id => this.vertexInformation.get(id)?.tag === type) ?? [];
	}

	/** Ids of all edges in the graph together with their edge information, see {@link DataflowGraph#vertices}. */
	public* edges(): MapIterator<[NodeId, OutgoingEdges]> {
		yield* this.edgeInformation.entries();
	}

	/** Whether the graph contains a node with `id` (checking function definitions too if `includeDefinedFunctions`). */
	public hasVertex(id: NodeId, includeDefinedFunctions = true): boolean {
		return includeDefinedFunctions ? this.vertexInformation.has(id) : this.rootVertices.has(id);
	}

	/** Returns true if the root level of the graph contains a node with the given id. */
	public isRoot(id: NodeId): boolean {
		return this.rootVertices.has(id);
	}

	public rootIds(): ReadonlySet<NodeId> {
		return this.rootVertices;
	}

	/** Takes `type` off the edge `fromId -> toId`, dropping the edge itself once it states nothing. */
	public removeEdgeType(fromId: NodeId, toId: NodeId, type: EdgeType | number): this {
		const from = NodeId.normalize(fromId), to = NodeId.normalize(toId);
		const targets = this.edgeInformation.get(from);
		const edge = targets?.get(to);
		if(edge === undefined || targets === undefined) {
			return this;
		}
		this.dropQualifications(from, type);
		for(const view of this.views?.values() ?? []) {
			view.lost?.(from, to, type);
		}
		this.forgetWideEdges(from, to, type);
		edge.types &= ~type;
		if(DfEdge.hasAnyType(edge)) {
			/* the reverse index holds this very object, so a narrowed type is already visible through it */
			return this;
		}
		targets.delete(to);
		if(targets.size === 0) {
			this.edgeInformation.delete(from);
		}
		const into = this.incomingIndex?.get(to);
		into?.delete(from);
		if(into?.size === 0) {
			this.incomingIndex?.delete(to);
		}
		return this;
	}

	/** Adds `vertex` to the graph, filling in `fallbackEnv` if it carries no environment. */
	public addVertex(vertex: DataflowGraphVertexArgument & Omit<Vertex, keyof DataflowGraphVertexArgument>, fallbackEnv: REnvironmentInformation | (() => REnvironmentInformation) | undefined, asRoot = true, overwrite = false): this {
		const vid = vertex.id;
		const previous = this.vertexInformation.get(vid);
		if(previous !== undefined && !overwrite) {
			if(DfgVertex.isFunctionCall(previous) && DfgVertex.isFunctionCall(vertex) && mergeOrigins(previous, vertex)) {
				this.clearViews();
			}
			return this;
		}
		this.dropDerived();
		if(previous === undefined) {
			this.viewsEntered(vid);
		} else {
			this.clearViews();
		}
		const vtag = vertex.tag;
		/* keep a clone of the original environment, isolating the snapshot from later updates */
		let environment: REnvironmentInformation | undefined;
		if(vertex.environment) {
			environment = REnvironment.clone(vertex.environment);
		} else if(vtag === VertexType.FunctionDefinition || (vtag === VertexType.FunctionCall && !vertex.onlyBuiltin)) {
			/* only here is a fallback wanted, so a thunk spares every other vertex one it would discard */
			environment = typeof fallbackEnv === 'function' ? fallbackEnv() : fallbackEnv;
		}
		(vertex as Writable<typeof vertex>).environment = environment;
		this.vertexInformation.set(vid, vertex as Vertex);
		activeDataflowBudget?.vertex();
		/* an overwrite keeping the tag is indexed already */
		if(previous?.tag !== vtag) {
			if(previous !== undefined) {
				this.unindexType(previous.tag, vid);
			}
			this.indexType(vtag, vid);
		}
		if(asRoot) {
			this.rootVertices.add(vid);
		}
		return this;
	}

	public addEdge(fromId: NodeId, toId: NodeId, type: EdgeType.ControlEdge, data: Omit<DFControlFlowEdge, 'types'>): this;
	public addEdge(fromId: NodeId, toId: NodeId, type: Exclude<EdgeType, EdgeType.ControlEdge> | number): this;
	public addEdge(fromId: NodeId, toId: NodeId, type: EdgeType | number, data?: Omit<DFControlFlowEdge, 'types'>): this {
		if(fromId === toId) {
			return this;
		}
		const fromEdges = this.edgeInformation.get(fromId);
		const existing = fromEdges?.get(toId);
		/* an edge the graph already has changes nothing, so what was resolved over the graph still holds */
		if(existing !== undefined && data === undefined && (existing.types & type) === type) {
			guard(!this.consumed, 'this graph was consumed by a merge and must not be changed any more');
			return this;
		}
		this.dropQualifications(fromId, type, existing === undefined ? toId : undefined);
		this.viewsGained(fromId, toId, existing === undefined ? type : type & ~existing.types);
		if(existing !== undefined) {
			const before = existing.types;
			/* the reverse index holds this very object, so a widened type is already visible through it */
			existing.types |= type;
			keepEdge(this.wideEdges, fromId, toId, existing, before);
			keepEdge(this.wideIncoming, toId, fromId, existing, before);
			if(data !== undefined) {
				Object.assign(existing, data);
			}
			return this;
		}
		/* the spread would build the object through a slower path, and this runs for every edge of every graph */
		const added = (data === undefined ? { types: type } : { types: type, cd: data.cd }) as unknown as Edge;
		if(fromEdges === undefined) {
			this.edgeInformation.set(fromId, new Map([[toId, added]]));
		} else {
			fromEdges.set(toId, added);
			keepEdge(this.wideEdges, fromId, toId, added);
		}
		keepEdge(this.wideIncoming, toId, fromId, added);
		/* carry the new edge into the reverse index rather than dropping it: construction interleaves `addEdge` with `ingoingEdges`, and rebuilding costs a pass over every edge in the graph each time */
		this.indexIncoming(fromId, toId, added);
		return this;
	}

	private indexIncoming(fromId: NodeId, toId: NodeId, edge: Edge): void {
		const into = this.incomingIndex?.get(toId);
		if(into !== undefined) {
			into.set(fromId, edge);
		} else {
			this.incomingIndex?.set(toId, new Map([[fromId, edge]]));
		}
	}

	/** Merges `otherGraph` into *this* one in-place (the return value is only for convenience); `mergeRootVertices = false` excludes its root vertices (useful when merging in a function definition). */
	public mergeWith(otherGraph: DataflowGraph<Vertex, Edge> | undefined, mergeRootVertices = true, consume = false): this {
		if(otherGraph === undefined || otherGraph === this) {
			return this;
		}
		guard(!otherGraph.consumed, 'a graph consumed by an earlier merge cannot be merged again');
		if(consume && this.vertexInformation.size === 0 && this.edgeInformation.size === 0) {
			this.adopt(otherGraph, mergeRootVertices);
		} else {
			this.mergeVertices(otherGraph, mergeRootVertices);
			this.mergeEdges(otherGraph, consume);
		}
		otherGraph.consumed ||= consume;
		return this;
	}

	/** An empty graph takes over the contents of a graph it consumes rather than copying them entry by entry. */
	private adopt(otherGraph: DataflowGraph<Vertex, Edge>, mergeRootVertices: boolean): void {
		this.dropQualifications();
		this.vertexInformation = otherGraph.vertexInformation;
		this.edgeInformation = otherGraph.edgeInformation;
		this.wideEdges = otherGraph.wideEdges;
		this.wideIncoming = otherGraph.wideIncoming;
		this.types = otherGraph.types;
		this.forgetNamedDefinitions();
		this.incomingIndex = otherGraph.incomingIndex;
		const takeRoots = mergeRootVertices && this.rootVertices.size === 0;
		if(takeRoots) {
			this.rootVertices = otherGraph.rootVertices;
		}
		this.mergeRootsAndUnknowns(otherGraph, mergeRootVertices && !takeRoots);
	}

	private mergeRootsAndUnknowns(otherGraph: DataflowGraph<Vertex, Edge>, mergeRootVertices: boolean): void {
		if(mergeRootVertices) {
			for(const root of otherGraph.rootVertices) {
				this.rootVertices.add(root);
			}
		}
		for(const unknown of otherGraph.unknownSideEffects) {
			this._unknownSideEffects.add(unknown);
		}
		for(const [id, value] of otherGraph._unlessNoEnvironment) {
			this._unlessNoEnvironment.set(id, value);
		}
		for(const [id, access] of otherGraph._ambientAccess) {
			const known = this._ambientAccess.get(id);
			this._ambientAccess.set(id, known === undefined ? access : AmbientAccess.ofCall(id, AmbientAccess.names(known), AmbientAccess.names(access)));
		}
	}

	public mergeVertices(otherGraph: DataflowGraph<Vertex, Edge>, mergeRootVertices = true) {
		this.dropDerived();
		this.mergeRootsAndUnknowns(otherGraph, mergeRootVertices);
		/* the tags of the vertices coming in repeat, so the list each goes on is looked up only when it changes */
		let lastTag: Vertex['tag'] | undefined;
		let lastIds: NodeId[] = [];
		for(const [id, info] of otherGraph.vertexInformation) {
			const currentInfo = this.vertexInformation.get(id);
			if(currentInfo === undefined) {
				this.viewsEntered(id);
				this.vertexInformation.set(id, info);
				if(info.tag !== lastTag) {
					lastIds = this.typeList(lastTag = info.tag);
				}
				lastIds.push(id);
			} else if(DfgVertex.isUse(currentInfo) && DfgVertex.isVariableDefinition(info)) {
				this.clearViews();
				/* what a pipe hands to a call binding it (`list(x = 1) |> list2env(e)`) is read where it is written and defined by the call */
				this.vertexInformation.set(id, { ...currentInfo, ...info, environment: undefined });
				this.unindexType(currentInfo.tag, id);
				this.indexType(info.tag, id);
			} else if(mergeNodeInfos(currentInfo, info)) {
				/* a known vertex keeps its tag, and with it its place in the index */
				this.clearViews();
			}
		}
	}

	private mergeEdges(otherGraph: DataflowGraph<Vertex, Edge>, consume = false) {
		this.dropDerived();
		this.wideEdges.clear();
		this.wideIncoming.clear();
		if(this.views !== undefined) {
			this.announceEdges(otherGraph);
		}
		for(const [id, edges] of otherGraph.edgeInformation) {
			const existing = this.edgeInformation.get(id);
			if(existing === undefined) {
				this.edgeInformation.set(id, consume ? edges : new Map(edges));
				if(this.incomingIndex) {
					for(const [target, edge] of edges.entries()) {
						this.indexIncoming(id, target, edge);
					}
				}
			} else {
				for(const [target, edge] of edges) {
					const get = existing.get(target);
					if(get === undefined) {
						existing.set(target, edge);
						this.indexIncoming(id, target, edge);
					} else {
						get.types |= edge.types;
					}
				}
			}
		}
	}

	/** Tells the views of the edges of `otherGraph` that this graph is about to take over. */
	private announceEdges(otherGraph: DataflowGraph<Vertex, Edge>): void {
		for(const [from, edges] of otherGraph.edgeInformation) {
			const existing = this.edgeInformation.get(from);
			for(const [to, { types }] of edges) {
				const added = types & ~(existing?.get(to)?.types ?? 0);
				if(added !== 0) {
					this.viewsChanged(from, added);
					this.viewsGained(from, to, added);
				}
			}
		}
	}

	/** Marks the variable definition `id` as a partial one, which keeps the rest of what the variable held (`x$a <- 1`). */
	public markPartialDefinition(id: NodeId | undefined): void {
		const vertex = id === undefined ? undefined : this.getVertex(id);
		if(DfgVertex.isVariableDefinition(vertex)) {
			const definition: Writable<DataflowGraphVertexVariableDefinition> = vertex;
			definition.par = true;
		}
	}

	/** Marks the vertex referenced by `reference` as a definition, with `sourceIds` as the source vertex ids of the def if known. */
	public setDefinitionOfVertex(reference: IdentifierReference, sourceIds: readonly NodeId[] | undefined): void {
		this.dropQualifications();
		const vertex = this.getVertex(reference.nodeId);
		guard(vertex !== undefined, () => `node must be defined for ${JSON.stringify(reference)} to set reference`);
		if(DfgVertex.isFunctionDefinition(vertex) || DfgVertex.isVariableDefinition(vertex)) {
			vertex.cds = reference.cds;
		} else {
			const oldTag = vertex.tag;
			const vid = reference.nodeId;
			(vertex as unknown as Writable<DataflowGraphVertexVariableDefinition>).tag = VertexType.VariableDefinition;
			if(sourceIds) {
				(vertex as unknown as Writable<DataflowGraphVertexVariableDefinition>).source = sourceIds;
			}
			this.unindexType(oldTag, vid);
			this.indexType(VertexType.VariableDefinition, vid);
		}
	}

	/** Turns the vertex of a symbol which is run as a function into a call without arguments. */
	public symbolToCall(id: NodeId, name: Identifier, environment: REnvironmentInformation | undefined, cds: DataflowGraphVertexFunctionCall['cds'], origin: DataflowGraphVertexFunctionCall['origin'] = [BuiltInProcName.Function]): void {
		this.updateToFunctionCall({ tag: VertexType.FunctionCall, id, name, args: [], environment, onlyBuiltin: false, cds, origin });
	}

	/** Marks the vertex `info.id` in the graph to be a function call with the new `info`. */
	public updateToFunctionCall(info: DataflowGraphVertexFunctionCall): void {
		this.dropQualifications();
		const infoId = info.id;
		const vertex = this.getVertex(infoId);
		guard(vertex !== undefined && (DfgVertex.isUse(vertex) || DfgVertex.isValue(vertex)), () => `node must be a use or value node for ${JSON.stringify(info.id)} to update it to a function call but is ${vertex?.tag}`);
		const previousTag = vertex.tag;
		this.vertexInformation.set(infoId, { ...vertex, ...info, tag: VertexType.FunctionCall });
		this.unindexType(previousTag, infoId);
		this.indexType(VertexType.FunctionCall, infoId);
	}

	/** If you do not pass the `to` node, this will just mark the node as maybe */
	public addControlDependency(from: NodeId, to: NodeId, when?: boolean): this {
		to = NodeId.normalize(to);
		const vertex = this.getVertex(from);
		guard(vertex !== undefined, () => `node must be defined for ${from} to add control dependency`);
		if(vertex.cds?.some(c => c.id === to && c.when !== when)) {
			return this;
		}
		vertex.cds = [...vertex.cds ?? [], { id: to, when }];
		return this;
	}

	/** Marks the given node as having unknown side effects */
	public markIdForUnknownSideEffects(id: NodeId, target?: LinkTo<RegExp | string>): this {
		this._unknownSideEffects.add(target ? {
			id:     NodeId.normalize(id),
			linkTo: typeof target.callName === 'string' ? { ...target, callName: new RegExp(target.callName) } : target as LinkTo<RegExp>
		} : NodeId.normalize(id));
		return this;
	}

	/**
	 * Marks `id` as having unknown side effects that it only has if the value at `envir` may be an environment:
	 * `eval(expr, envir = v)` writes into `v` if it is one, which may be any environment of the program, but into a frame of its own if `v` is a list or a data frame.
	 * The dataflow extractor drops the effect once the complete graph shows `v` to be none, see {@link unknownSideEffectsUnlessNoEnvironment}.
	 */
	public markUnknownUnlessNoEnvironment(id: NodeId, envir: NodeId): this {
		this.markIdForUnknownSideEffects(id);
		this._unlessNoEnvironment.set(NodeId.normalize(id), NodeId.normalize(envir));
		return this;
	}

	/** The calls marked by {@link markUnknownUnlessNoEnvironment}, with the node whose value they take as their environment. */
	public get unknownSideEffectsUnlessNoEnvironment(): ReadonlyMap<NodeId, NodeId> {
		return this._unlessNoEnvironment;
	}

	/** Constructs a dataflow graph instance from the given JSON data, e.g. as sent by the flowR server for further analysis. */
	public static fromJson(data: DataflowGraphJson): DataflowGraph {
		const graph = new DataflowGraph(undefined);
		graph.rootVertices = new Set<NodeId>(data.rootVertices);
		graph.vertexInformation = new Map<NodeId, DataflowGraphVertexInfo>(data.vertexInformation);
		for(const [id, vertex] of graph.vertexInformation) {
			if(vertex.environment) {
				(vertex.environment as Writable<REnvironmentInformation>) = renvFromJson(vertex.environment as unknown as REnvironmentInformationJson);
			}
			/* the index is not serialized, without rebuilding it every lookup by tag comes up empty */
			graph.indexType(vertex.tag, id);
		}
		graph.edgeInformation = new Map<NodeId, OutgoingEdges>(data.edgeInformation.map(([id, edges]) => [id, new Map<NodeId, DfEdge>(edges)]));
		graph.incomingIndex = undefined;
		for(const unknown of data._unknownSideEffects) {
			graph._unknownSideEffects.add(unknown);
		}
		for(const [id, access] of data._ambientAccess ?? []) {
			graph._ambientAccess.set(id, AmbientAccess.ofCall(id, access));
		}
		return graph;
	}
}

function reversed<Edge extends DfEdge>(edges: ReadonlyMap<NodeId, ReadonlyMap<NodeId, Edge>>): Map<NodeId, Map<NodeId, Edge>> {
	const index = new Map<NodeId, Map<NodeId, Edge>>();
	for(const [source, outgoing] of edges) {
		for(const [target, edge] of outgoing) {
			const into = index.get(target);
			if(into === undefined) {
				index.set(target, new Map([[source, edge]]));
			} else {
				into.set(source, edge);
			}
		}
	}
	return index;
}

/** Adds what `next` states about the vertex to `current`, returns whether the call it is has another origin since. */
function mergeNodeInfos(current: DataflowGraphVertexInfo, next: DataflowGraphVertexInfo): boolean {
	if(DfgVertex.isFunctionDefinition(current) && DfgVertex.isFunctionDefinition(next)) {
		current.exitPoints = uniqueArrayMerge(current.exitPoints, next.exitPoints);
		if(next.mode && next.mode.length > 0) {
			current.mode = uniqueArrayMerge(current.mode ?? [], next.mode);
		}
	} else if(DfgVertex.isFunctionCall(current) && DfgVertex.isFunctionCall(next)) {
		/* captured code sees nothing until it is evaluated */
		if(current.environment?.level === 0 && current.environment.current.memory.size === 0) {
			current.environment = next.environment ?? current.environment;
		}
		return mergeOrigins(current, next);
	}
	return false;
}

/** A call resolving to several callees is processed once per callee, each adding its origin. Returns whether there is a new one. */
function mergeOrigins(current: DataflowGraphVertexFunctionCall, next: { origin: DataflowGraphVertexFunctionCall['origin'] }): boolean {
	if(!Array.isArray(current.origin) || !Array.isArray(next.origin)) {
		return false;
	}
	const known = current.origin.length;
	current.origin = uniqueArrayMerge(current.origin, next.origin);
	return current.origin.length > known;
}

export interface IEnvironmentJson {
	readonly id: number;
	parent:      IEnvironmentJson;
	memory:      Record<BrandedIdentifier, IdentifierDefinition[]>;
	builtInEnv:  true | undefined;
	n?:          string;
	t?:          EnvType;
	globalEnv?:  true;
}

interface REnvironmentInformationJson {
	readonly current: IEnvironmentJson;
	readonly level:   number;
}

function envFromJson(json: IEnvironmentJson): Environment {
	const parent = json.parent ? envFromJson(json.parent) : undefined;
	const env = new Environment(parent as Environment, json.builtInEnv);
	(env as Writable<typeof env>).id = json.id;
	env.adoptMap(new Map(Object.entries(json.memory)));
	env.n = json.n;
	env.t = json.t;
	env.globalEnv = json.globalEnv;
	return env;
}

function renvFromJson(json: REnvironmentInformationJson): REnvironmentInformation {
	return { current: envFromJson(json.current), level: json.level };
}

/**
 * Edges a pass collects while it still asks questions of the graph, added in one go at its end: every change to the graph drops
 * what was resolved over it (the qualified call names, the shared target walks), so adding them as found would resolve the same
 * calls again after each one. The same edge found twice is kept once.
 */
export class PendingEdges {
	private readonly edges = new Map<NodeId, Map<NodeId, number>>();

	/** Notes the edge `from -> to` of the given type. */
	public add(from: NodeId, to: NodeId, type: EdgeType | number): void {
		const targets = getOrSet(this.edges, from, () => new Map<NodeId, number>());
		targets.set(to, (targets.get(to) ?? 0) | type);
	}

	/** Adds every noted edge to `graph`. */
	public applyTo(graph: DataflowGraph): void {
		for(const [from, targets] of this.edges) {
			for(const [to, type] of targets) {
				graph.addEdge(from, to, type);
			}
		}
	}
}
