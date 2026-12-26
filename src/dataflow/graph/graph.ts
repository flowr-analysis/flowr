import { guard } from '../../util/assert';
import { type DFControlFlowEdge, DfEdge, EdgeType } from './edge';
import type { DataflowInformation } from '../info';
import {
	type DataflowGraphVertexArgument,
	type DataflowGraphVertexFunctionCall,
	type DataflowGraphVertexFunctionDefinition,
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
import type { LinkedFunctionResolver } from '../internal/linker';
import { WalkMemo } from './walk-memo';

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

/** what the walks for call targets follow or ask of the edges leaving a function call, where they go on to what it hands back and nothing else */
const CallWalkBits = EdgeType.Returns | EdgeType.Argument | EdgeType.Calls;

/** an edge entering a vertex with one of these may make its source hold the value of the vertex, see {@link DataflowGraph#edgesToHolding} */
const HoldingBits = EdgeType.Returns | EdgeType.DefinedBy | EdgeType.Reads | EdgeType.DefinedByOnCall | EdgeType.Argument;
/** those of the {@link HoldingBits} that count for an edge leaving a function call */
const HoldingCallBits = EdgeType.Returns | EdgeType.Argument;

/** from this many edges at a vertex on, {@link DataflowGraph#edgesBeyondSideEffects}, {@link DataflowGraph#edgesToHolding}, and {@link DataflowGraph#argumentTargetsOf} keep those they hand out */
const ManyEdges = 64;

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
	/* per vertex with many edges leaving it, those carrying more than a side effect on a call, see `edgesBeyondSideEffects`; dropped for a vertex whenever its edges change */
	private beyondSideEffects: Map<NodeId, readonly [NodeId, Edge][]> = new Map();
	/* per vertex with many edges entering it, those that may hand its value on, see `edgesToHolding`; dropped for a vertex whenever it gains or loses such an edge */
	private holdingInto:       Map<NodeId, readonly [NodeId, DfEdge][]> = new Map();
	/* per vertex with many edges leaving it, see `argumentTargetsOf`; dropped for a vertex whenever it gains or loses an argument */
	private argumentsFrom:     Map<NodeId, readonly NodeId[]> = new Map();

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
		graph.beyondSideEffects = this.beyondSideEffects;
		graph.holdingInto = this.holdingInto;
		graph.argumentsFrom = this.argumentsFrom;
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
	public get(id: NodeId, includeDefinedFunctions = true): [Vertex, OutgoingEdges] | undefined {
		const vertex: Vertex | undefined = includeDefinedFunctions ? this.getVertex(id) : this.getRootVertex(id);
		return vertex === undefined ? undefined : [vertex, this.outgoingEdges(id) ?? new Map()];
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
		this.beyondSideEffects.delete(id);
		this.argumentsFrom.delete(id);
		return this.edgeInformation.get(id);
	}

	/** The edges leaving `id`, i.e. what it depends on, as a map from target to edge. */
	public edgesFrom(id: NodeId): ReadonlyOutgoingEdges {
		return this.edgeInformation.get(id) ?? NoEdges;
	}

	/**
	 * The edges entering `id` which may make their source hold its value, in the order of {@link DataflowGraph#edgesTo|edgesTo()}:
	 * a definition thousands of calls define has an edge from each, which a walk for its holders steps over every time.
	 */
	public edgesToHolding(id: NodeId): Iterable<[NodeId, DfEdge]> {
		const edges = this.edgesTo(id);
		if(edges.size < ManyEdges) {
			return edges;
		}
		return getOrSet(this.holdingInto, id, () => edges.entries().filter(([from, e]) => this.mayHold(from, e.types)).toArray());
	}

	/** The targets of the {@link EdgeType.Argument} edges leaving `id`: a call may read thousands of writes besides its few arguments. */
	public argumentTargetsOf(id: NodeId): readonly NodeId[] {
		const edges = this.edgesFrom(id);
		const find = () => edges.entries().filter(([, e]) => DfEdge.includesType(e, EdgeType.Argument)).map(([target]) => target).toArray();
		return edges.size < ManyEdges ? find() : getOrSet(this.argumentsFrom, id, find);
	}

	/**
	 * The edges leaving `id` but those that only state a {@link EdgeType.SideEffectOnCall}: a write escaping into thousands of calls
	 * has an edge to each, which a walk along the flow of values steps over every time it passes the write.
	 */
	public edgesBeyondSideEffects(id: NodeId): Iterable<[NodeId, Edge]> {
		const edges = this.edgeInformation.get(id);
		if(edges === undefined || edges.size < ManyEdges) {
			return edges ?? NoEdges;
		}
		return getOrSet(this.beyondSideEffects, id, () => edges.entries().filter(([, e]) => !DfEdge.isOnlyType(e, EdgeType.SideEffectOnCall)).toArray());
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

	/** Whether {@link DataflowGraph#edgesTo|edgesTo()} was asked for before. The order of the edges it states depends on when it first is. */
	public hasIncomingIndex(): boolean {
		return this.incomingIndex !== undefined;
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
	/**
	 * The walks for call targets ({@link Dataflow.callTargetsOf}) done so far, which every later one builds on until the graph
	 * changes (see {@link DataflowGraph#dropQualifications}): resolving the calls one by one would walk the same reads again for each.
	 */
	private targetWalks?: LinkedFunctionResolver;
	/** The walks done on their own within {@link DataflowGraph#withoutSharedTargetWalks} share this. */
	public loneWalks?:    WalkMemo;

	/**
	 * Runs `fn` with each walk for call targets on its own: code that changes the graph after nearly every call it asks about
	 * (as linking calls does) would only start the shared walks anew each time, which costs more than walking alone.
	 */
	public withoutSharedTargetWalks<T>(fn: (walks: WalkMemo) => T): T {
		this.walkLoners++;
		this.loneWalks ??= new WalkMemo();
		try {
			return fn(this.loneWalks);
		} finally {
			this.walkLoners--;
			if(this.walkLoners === 0) {
				this.loneWalks = undefined;
			}
		}
	}

	/** The walks shared until the graph changes, made by `create` on demand, `undefined` within {@link DataflowGraph#withoutSharedTargetWalks}. */
	public sharedTargetWalks(create: (graph: this) => LinkedFunctionResolver): LinkedFunctionResolver | undefined {
		return this.walkLoners > 0 ? undefined : this.targetWalks ??= create(this);
	}

	/** Drops the cached qualifications, as the graph may no longer imply them. Every mutator runs through here, so the guard covers them all. With `changed`, only the `types` of edges leaving this vertex do. */
	private dropQualifications(changed?: NodeId, types: EdgeType | number = ~0): void {
		guard(!this.consumed, 'this graph was consumed by a merge and must not be changed any more');
		if(changed === undefined) {
			/* the vertex an edge leaves decides whether it counts */
			this.holdingInto.clear();
			this.loneWalks?.clear();
		} else if(this.loneWalks !== undefined && ((types & CallWalkBits) !== 0 || !DfgVertex.isFunctionCall(this.vertexInformation.get(changed)))) {
			this.loneWalks.changed(changed, types);
		}
		this.qualifiedNames = undefined;
		this.targetWalks = undefined;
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

	/** while tracked (see {@link trackIncomingReads}), how often a read arriving at a vertex was added or removed */
	private readsInto: Map<NodeId, number> | undefined;
	/** while tracked, how often an edge stating what a call binds or writes was added or removed */
	private bindings = 0;

	/** Starts (or stops) counting the reads added to or removed from each vertex, see {@link incomingReadsVersion}. */
	public trackIncomingReads(on: boolean): void {
		this.readsInto = on ? new Map() : undefined;
	}

	/** How often a read arriving at `id` was added or removed since tracking started; an equal number means the reads are unchanged. */
	public incomingReadsVersion(id: NodeId): number {
		return this.readsInto?.get(id) ?? 0;
	}

	/** How often an edge stating what a call binds or writes was added or removed since tracking started (see {@link trackIncomingReads}); an equal number means none was. */
	public bindingsVersion(): number {
		return this.bindings;
	}

	/** while tracked (see {@link trackChanges}), the vertices added or changed, or with edges added or removed */
	private changes: Set<NodeId> | undefined;

	/** Adds every vertex that is added or changed from now on, or gains or loses an edge leaving it, to `into` (`undefined` stops this). */
	public trackChanges(into: Set<NodeId> | undefined): void {
		this.changes = into;
	}

	/** Whether an edge of this type leaving `from` may make it hold the value the edge leads to; a call that merely reads something does not. */
	private mayHold(from: NodeId, type: EdgeType | number): boolean {
		return (type & HoldingBits) !== 0 && ((type & HoldingCallBits) !== 0 || !DfgVertex.isFunctionCall(this.vertexInformation.get(from)));
	}

	private countChange(from: NodeId, to: NodeId, type: EdgeType | number): void {
		if(this.mayHold(from, type)) {
			this.holdingInto.delete(to);
			this.loneWalks?.holdingChanged(from, to);
		}
		if(this.readsInto === undefined) {
			return;
		} else if((type & EdgeType.Reads) !== 0) {
			this.readsInto.set(to, (this.readsInto.get(to) ?? 0) + 1);
		}
		if((type & (EdgeType.DefinesOnCall | EdgeType.SideEffectOnCall)) !== 0) {
			this.bindings++;
		}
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
		this.changes?.add(from);
		this.countChange(from, to, type);
		this.beyondSideEffects.delete(from);
		this.argumentsFrom.delete(from);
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
			if(DfgVertex.isFunctionCall(previous) && DfgVertex.isFunctionCall(vertex)) {
				const known = previous.origin.length;
				mergeOrigins(previous, vertex);
				if(previous.origin.length !== known) {
					this.loneWalks?.clear();
					this.changes?.add(vid);
				}
			}
			return this;
		}
		this.dropQualifications();
		this.changes?.add(vid);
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
		this.dropQualifications(fromId, type);
		this.changes?.add(fromId);
		this.countChange(fromId, toId, type);
		this.beyondSideEffects.delete(fromId);
		if((type & EdgeType.Argument) !== 0) {
			this.argumentsFrom.delete(fromId);
		}
		if(existing !== undefined) {
			/* the reverse index holds this very object, so a widened type is already visible through it */
			existing.types |= type;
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
		}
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
			this.changesFrom(otherGraph);
			this.mergeVertices(otherGraph, mergeRootVertices);
			this.mergeEdges(otherGraph, consume);
		}
		otherGraph.consumed ||= consume;
		return this;
	}

	/** An empty graph takes over the contents of a graph it consumes rather than copying them entry by entry. */
	private adopt(otherGraph: DataflowGraph<Vertex, Edge>, mergeRootVertices: boolean): void {
		this.dropQualifications();
		this.changesFrom(otherGraph);
		this.vertexInformation = otherGraph.vertexInformation;
		this.edgeInformation = otherGraph.edgeInformation;
		this.beyondSideEffects = otherGraph.beyondSideEffects;
		this.holdingInto = otherGraph.holdingInto;
		this.argumentsFrom = otherGraph.argumentsFrom;
		this.types = otherGraph.types;
		this.forgetNamedDefinitions();
		this.incomingIndex = otherGraph.incomingIndex;
		const takeRoots = mergeRootVertices && this.rootVertices.size === 0;
		if(takeRoots) {
			this.rootVertices = otherGraph.rootVertices;
		}
		this.mergeRootsAndUnknowns(otherGraph, mergeRootVertices && !takeRoots);
	}

	private changesFrom({ vertexInformation, edgeInformation }: DataflowGraph<Vertex, Edge>): void {
		if(this.changes !== undefined) {
			vertexInformation.keys().forEach(id => this.changes?.add(id));
			edgeInformation.keys().forEach(id => this.changes?.add(id));
		}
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
		this.dropQualifications();
		this.mergeRootsAndUnknowns(otherGraph, mergeRootVertices);
		/* the tags of the vertices coming in repeat, so the list each goes on is looked up only when it changes */
		let lastTag: Vertex['tag'] | undefined;
		let lastIds: NodeId[] = [];
		for(const [id, info] of otherGraph.vertexInformation) {
			const currentInfo = this.vertexInformation.get(id);
			if(currentInfo === undefined) {
				this.vertexInformation.set(id, info);
				if(info.tag !== lastTag) {
					lastIds = this.typeList(lastTag = info.tag);
				}
				lastIds.push(id);
			} else if(DfgVertex.isUse(currentInfo) && DfgVertex.isVariableDefinition(info)) {
				/* what a pipe hands to a call binding it (`list(x = 1) |> list2env(e)`) is read where it is written and defined by the call */
				this.vertexInformation.set(id, { ...currentInfo, ...info, environment: undefined });
				this.unindexType(currentInfo.tag, id);
				this.indexType(info.tag, id);
			} else {
				/* a known vertex keeps its tag, and with it its place in the index */
				const merged = mergeNodeInfos(currentInfo, info);
				if(merged !== currentInfo) {
					this.vertexInformation.set(id, merged);
				}
			}
		}
	}

	private mergeEdges(otherGraph: DataflowGraph<Vertex, Edge>, consume = false) {
		this.dropQualifications();
		this.beyondSideEffects.clear();
		this.argumentsFrom.clear();
		for(const [id, edges] of otherGraph.edgeInformation) {
			const existing = this.edgeInformation.get(id);
			if(existing === undefined) {
				this.edgeInformation.set(id, consume ? edges : new Map(edges));
				if(this.incomingIndex) {
					edges.forEach((edge, target) => this.indexIncoming(id, target, edge));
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
		this.changes?.add(reference.nodeId);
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
		this.changes?.add(infoId);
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

function mergeNodeInfos<Vertex extends DataflowGraphVertexInfo>(current: Vertex, next: Vertex): Vertex {
	if(current.tag === next.tag && DfgVertex.isFunctionDefinition(current)) {
		const n = next as DataflowGraphVertexFunctionDefinition;
		current.exitPoints = uniqueArrayMerge(current.exitPoints, n.exitPoints);
		if(n.mode && n.mode.length > 0) {
			current.mode = uniqueArrayMerge(current.mode ?? [], n.mode);
		}
	} else if(DfgVertex.isFunctionCall(current) && DfgVertex.isFunctionCall(next)) {
		mergeOrigins(current, next);
		/* captured code sees nothing until it is evaluated */
		if(current.environment?.level === 0 && current.environment.current.memory.size === 0) {
			current.environment = next.environment ?? current.environment;
		}
	}
	return current;
}

/** a call resolving to several callees is processed once per callee, each adding its origin */
function mergeOrigins(current: DataflowGraphVertexFunctionCall, next: { origin: DataflowGraphVertexFunctionCall['origin'] }): void {
	if(Array.isArray(current.origin) && Array.isArray(next.origin)) {
		current.origin = uniqueArrayMerge(current.origin, next.origin);
	}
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
