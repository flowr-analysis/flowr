import type { NodeId } from '../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { RNode } from '../../r-bridge/lang-4.x/ast/model/model';
import { DefaultMap, getOrSet, memoize } from '../../util/collections/defaultmap';
import { DfEdge, EdgeType } from './edge';
import type { DataflowGraph } from './graph';
import type { GraphView } from './graph-view';
import { DfgVertex } from './vertex';
import { limits } from '../limits';

/** Tells the function strictly around a vertex, `undefined` at the top. */
type EnclosingFunctionOf = (id: NodeId) => NodeId | undefined;

/** climbing to the function is expensive, so this does it only once per vertex */
function enclosingFunctionIn({ idMap }: DataflowGraph): EnclosingFunctionOf {
	return memoize(id => idMap && RNode.strictlyEnclosingFunction(id, idMap));
}

/** an edge with one of these may make its source hold the value it leads to */
const HoldingEdges = EdgeType.Returns | EdgeType.DefinedBy | EdgeType.Reads | EdgeType.DefinedByOnCall | EdgeType.Argument;
/** those of the {@link HoldingEdges} that count for an edge leaving a call, as a call reading something need not hand it back */
const HoldingEdgesOfCall = EdgeType.Returns | EdgeType.Argument;

/** An edge the graph gained, read as "`by` may hold what `holder` does". */
interface GainedEdge {
	readonly by:     NodeId
	readonly holder: NodeId
}

/** The edges a graph gains, in this order. */
class GainedEdges {
	private readonly inOrder: GainedEdge[] = [];
	/** by the holder, the places of the edges entering it */
	private readonly byHolder = new DefaultMap<NodeId, number[]>(() => []);

	public get count(): number {
		return this.inOrder.length;
	}

	public add(edge: GainedEdge): void {
		this.byHolder.get(edge.holder).push(this.inOrder.length);
		this.inOrder.push(edge);
	}

	public clear(): void {
		this.inOrder.length = 0;
		this.byHolder.clear();
	}

	/** The edges entering one of the holders among those from the place `start` on. */
	public enteringSince(start: number, holders: ReadonlySet<NodeId>): readonly GainedEdge[] {
		if(this.count - start <= holders.size) {
			return this.inOrder.slice(start).filter(({ holder }) => holders.has(holder));
		}
		const entering: number[] = [];
		for(const holder of holders) {
			const places = this.byHolder.has(holder) ? this.byHolder.get(holder) : [];
			for(let i = places.length - 1; i >= 0 && places[i] >= start; i--) {
				entering.push(places[i]);
			}
		}
		return entering.sort((a, b) => a - b).map(place => this.inOrder[place]);
	}
}

/**
 * Whatever holds a value, found by following the edges entering those known to hold it, see {@link Dataflow.usesOfValue}.
 * What it finds does not depend on the order of the edges, so once the graph has gained some, following these is enough.
 */
export class ValueHolders {
	public readonly holders:     Set<NodeId>;
	private readonly graph:      DataflowGraph;
	private readonly functionOf: EnclosingFunctionOf;
	/** the functions having the value whatever they are called with */
	private readonly having:     Set<NodeId | undefined>;
	/** the calls of the other functions, by these, that hand the value back if they are handed it */
	private readonly waiting =     new DefaultMap<NodeId | undefined, NodeId[]>(() => []);
	private readonly everWaiting = new Set<NodeId>();
	/** the holders whose edges {@link ValueHolders#extend} did not follow yet */
	private pending:             NodeId[];

	constructor(graph: DataflowGraph, holders: Set<NodeId>, functionOf = enclosingFunctionIn(graph)) {
		this.graph = graph;
		this.holders = holders;
		this.functionOf = functionOf;
		this.having = new Set(Array.from(holders, functionOf));
		this.pending = Array.from(holders);
	}

	/**
	 * Follows an edge entering a holder, returns whether `by` uses the value in another way than holding it.
	 * Own functions count only if `throughReturns`, and they have or are handed the value.
	 */
	public follow(by: NodeId, holder: NodeId, edge: DfEdge, throughReturns = true): boolean {
		const within = this.functionOf(holder);
		const user = this.functionOf(by);
		const leavesFunction = DfEdge.includesType(edge, EdgeType.Returns) && user !== within;
		if(leavesFunction && !throughReturns) {
			return false;
		} else if(leavesFunction && !this.having.has(within) && !this.isHanded(by)) {
			this.waiting.get(within).push(by);
			this.everWaiting.add(by);
			return false;
		} else if(!this.holdsThrough(by, edge)) {
			return true;
		}
		this.hold(by);
		/* a parameter holds it only in the calls handing it over */
		const isParameter = DfEdge.includesType(edge, EdgeType.DefinedByOnCall) && DfgVertex.isVariableDefinition(this.graph.getVertex(by));
		if(user !== within && !isParameter) {
			this.have(user);
		}
		return false;
	}

	/** Follows the value of `id` as well, from anywhere in the function it is in. */
	public join(id: NodeId): void {
		this.have(this.functionOf(id));
		this.hold(id);
	}

	/** Follows the edges the graph `gained` as well as those entering every holder not looked at yet, returns the holders looked at for the first time, or `undefined` if there are more than `most`. */
	public extend(gained: readonly GainedEdge[] = [], most = Infinity): readonly NodeId[] | undefined {
		for(const { by, holder } of gained) {
			const edge = this.holders.has(holder) ? this.graph.edgesFrom(by).get(holder) : undefined;
			if(edge !== undefined) {
				this.follow(by, holder, edge);
			}
		}
		const added = this.pending;
		for(const holder of added) {
			if(this.holders.size > most) {
				return undefined;
			}
			for(const [by, edge] of this.graph.edgesTo(holder)) {
				if(!this.isSettled(by, holder)) {
					this.follow(by, holder, edge);
				}
			}
		}
		this.pending = [];
		return added;
	}

	/** Whether following an edge from `by` to `holder` tells nothing new, as for most edges between vertices sharing a value. */
	private isSettled(by: NodeId, holder: NodeId): boolean {
		if(!this.holders.has(by)) {
			return false;
		}
		const user = this.functionOf(by);
		return this.having.has(user) || user === this.functionOf(holder);
	}

	private isHanded(call: NodeId): boolean {
		for(const [argument, edge] of this.graph.edgesWith(call, EdgeType.Argument)) {
			if(DfEdge.includesType(edge, EdgeType.Argument) && this.holders.has(argument)) {
				return true;
			}
		}
		return false;
	}

	/** Whether `by` holds whatever the edge leads to. */
	private holdsThrough(by: NodeId, edge: DfEdge): boolean {
		const vertex = this.graph.getVertex(by);
		const holding = DfgVertex.isFunctionCall(vertex) ? EdgeType.Returns : EdgeType.DefinedBy | EdgeType.Reads | EdgeType.DefinedByOnCall;
		if(DfEdge.includesType(edge, holding)) {
			return true;
		}
		return DfEdge.includesType(edge, EdgeType.Argument) && (this.everWaiting.has(by) || DfgVertex.holdsArguments(vertex));
	}

	private hold(id: NodeId): void {
		if(!this.holders.has(id)) {
			this.holders.add(id);
			this.pending.push(id);
		}
	}

	private have(fn: NodeId | undefined): void {
		if(this.having.has(fn)) {
			return;
		}
		this.having.add(fn);
		for(const call of this.waiting.get(fn)) {
			this.hold(call);
			this.have(this.functionOf(call));
		}
		this.waiting.delete(fn);
	}
}

/** The {@link ValueHolders} of a value, and what was picked from its holders so far. */
interface PickedFlow<T> {
	readonly flow:       ValueHolders
	readonly pickedFrom: Set<NodeId>
	picked:              readonly T[]
	/** how many of the edges the graph gained are followed already */
	followed:            number
}

/** What there is to pick from the holders of values, extended by the edges the graph gains since the last question. */
export abstract class HolderPicks<T> implements GraphView {
	protected readonly graph:    DataflowGraph;
	private readonly functionOf: EnclosingFunctionOf;
	private readonly gains =     new GainedEdges();
	/** by the vertex the value is from */
	private readonly flows =     new Map<NodeId, PickedFlow<T>>();
	/** the flow of all values with more than `limits.steps` holders, most of which they share */
	private wide?:               PickedFlow<T>;
	/** by the holders it was picked from, as many values share all of these */
	private readonly picks =     new Map<string, readonly T[]>();

	constructor(graph: DataflowGraph) {
		this.graph = graph;
		this.functionOf = enclosingFunctionIn(graph);
	}

	/** What to pick from a holder, `undefined` for nothing. */
	protected abstract pick(holder: NodeId): T | undefined;

	/** What there is to pick from the holders of the value of `start`. The array stays the same until there is more, and is shared by all values finding the same. */
	public of(start: NodeId): readonly T[] {
		const picked = getOrSet(this.flows, start, () => this.flowOf(start));
		const gained = this.gains.enteringSince(picked.followed, picked.flow.holders);
		picked.followed = this.gains.count;
		const added = picked.flow.extend(gained, picked === this.wide ? undefined : limits.steps);
		if(added === undefined) {
			this.wide ??= this.flowOf(start);
			this.wide.flow.join(start);
			this.flows.set(start, this.wide);
			return this.of(start);
		}

		const found: T[] = [];
		for(const holder of added) {
			const more = this.pick(holder);
			if(more !== undefined) {
				found.push(more);
				picked.pickedFrom.add(holder);
			}
		}
		if(found.length > 0) {
			const sharedBy = Array.from(picked.pickedFrom).sort().join();
			picked.picked = getOrSet(this.picks, sharedBy, () => picked.picked.concat(found));
		}
		return picked.picked;
	}

	private flowOf(start: NodeId): PickedFlow<T> {
		return {
			flow:       new ValueHolders(this.graph, new Set([start]), this.functionOf),
			pickedFrom: new Set<NodeId>(),
			picked:     [],
			followed:   this.gains.count
		};
	}

	public gained(by: NodeId, holder: NodeId, types: EdgeType | number): void {
		if(this.flows.size > 0 && this.mayHold(by, types)) {
			this.gains.add({ by, holder });
		}
	}

	public lost(by: NodeId, holder: NodeId, types: EdgeType | number): void {
		if(!this.mayHold(by, types)) {
			return;
		}
		for(const [start, { flow }] of this.flows) {
			if(flow.holders.has(holder)) {
				this.flows.delete(start);
			}
		}
		if(this.wide?.flow.holders.has(holder)) {
			this.wide = undefined;
		}
	}

	public cleared(): void {
		this.flows.clear();
		this.wide = undefined;
		this.picks.clear();
		this.gains.clear();
	}

	private mayHold(by: NodeId, types: EdgeType | number): boolean {
		const holding = DfgVertex.isFunctionCall(this.graph.getVertex(by)) ? HoldingEdgesOfCall : HoldingEdges;
		return (types & holding) !== 0;
	}
}
