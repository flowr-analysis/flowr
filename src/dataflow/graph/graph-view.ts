import type { NodeId } from '../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { DefaultMap } from '../../util/collections/defaultmap';
import { DfEdge, EdgeType } from './edge';
import type { DataflowGraph } from './graph';
import { limits } from '../limits';

/**
 * Something worked out from a graph which keeps up with it: while a graph {@link DataflowGraph#keepViews|keeps its views}, it tells each of
 * them what changes, so a view only has to look at what is new instead of starting over with every question.
 * Ask the graph for a view with {@link DataflowGraph#view}.
 */
export interface GraphView {
	/** The vertex `id` is new to the graph. */
	entered?(id: NodeId): void
	/** The vertex `id`, or an edge leaving it stating any of `types`, is about to change; if all that changes is a new edge, `added` is what it leads to. */
	changed?(id: NodeId, types: EdgeType | number, added?: NodeId): void
	/** An edge now states `types`, which it did not before. */
	gained?(from: NodeId, to: NodeId, types: EdgeType | number): void
	/** An edge no longer states `types`. */
	lost?(from: NodeId, to: NodeId, types: EdgeType | number): void
	/** Anything may have changed, so nothing worked out before holds any more. */
	cleared(): void
}

/** How to create a {@link GraphView}, which also identifies it: there is at most one of a class per graph. */
export type GraphViewClass<View extends GraphView> = new (graph: DataflowGraph) => View;

/** An answer that holds until an edge leaving one of the vertices it is worked out from changes. */
interface DerivedAnswer<T> {
	readonly value: T
	readonly from:  ReadonlySet<NodeId>
	/** the types of the edges leaving these vertices which matter */
	readonly along: EdgeType | number
	holds:          boolean
}

/** {@link DerivedAnswer|Answers} to one question, by the vertex it is asked for. */
export type AnswersByVertex<T> = Map<NodeId, DerivedAnswer<T>>;

/** The edges a value is followed along, see {@link Dataflow.valueSources}. */
const ValueEdges = EdgeType.Reads | EdgeType.DefinedBy;

/** Answers worked out from few vertices of the graph, each kept until one of these changes. */
export class DerivedAnswers implements GraphView {
	private readonly dependents = new DefaultMap<NodeId, Set<DerivedAnswer<unknown>>>(() => new Set());

	/**
	 * The answer for `key`, taken from `known` if it still holds.
	 * @param known - the answers to this question so far
	 * @param make  - works out the answer and adds every vertex it looks at to `passed`
	 * @param along - the types of the edges leaving these vertices `make` follows
	 */
	public answer<T>(known: AnswersByVertex<T>, key: NodeId, make: (passed: Set<NodeId>) => T, along: EdgeType | number = ValueEdges): T {
		const answer = known.get(key);
		if(answer?.holds) {
			return answer.value;
		}
		const from = new Set<NodeId>();
		const made: DerivedAnswer<T> = { value: make(from), from, along, holds: true };
		for(const id of from) {
			this.dependents.get(id).add(made);
		}
		known.set(key, made);
		return made.value;
	}

	public changed(id: NodeId, types: EdgeType | number): void {
		if(!this.dependents.has(id)) {
			return;
		}
		for(const answer of this.dependents.get(id)) {
			if((types & answer.along) !== 0) {
				this.outdate(answer);
			}
		}
	}

	public cleared(): void {
		for(const answers of this.dependents.values()) {
			for(const answer of answers) {
				this.outdate(answer);
			}
		}
	}

	private outdate(answer: DerivedAnswer<unknown>): void {
		answer.holds = false;
		for(const id of answer.from) {
			this.dependents.get(id).delete(answer);
		}
	}
}

/** A write that reads all calls leading to a function, for the other writes to read in place of these calls. */
export interface StandIn {
	readonly write: NodeId
}

/** Hands out the calls of a function, to each who asks only those that are new to them. */
export class NewCallers implements GraphView {
	private readonly graph: DataflowGraph;
	/** in the order they were found */
	private readonly callers = new Map<NodeId, NodeId[]>();
	/** by the function, how many of its callers whoever asked knows */
	private readonly told =    new DefaultMap<NodeId, Map<unknown, number>>(() => new Map());
	private readonly standIns = new Map<NodeId, StandIn>();

	constructor(graph: DataflowGraph) {
		this.graph = graph;
	}

	/** The calls of `fn` which were not handed out to `asking` (told apart by identity) yet. */
	public of(fn: NodeId, asking: unknown): readonly NodeId[] {
		const callers = this.callersOf(fn);
		const told = this.told.get(fn);
		const known = told.get(asking) ?? 0;
		told.set(asking, callers.length);
		return known === 0 ? callers.slice() : callers.slice(known);
	}

	/** What stands in for the calls of `fn`, which is `write` itself from the first time that all pairs of a call and a write asking for it are more than `limits.pairsOfUses`. */
	public standInFor(fn: NodeId, write: NodeId): StandIn | undefined {
		if(!this.standIns.has(fn) && this.told.get(fn).size * this.callersOf(fn).length > limits.pairsOfUses) {
			this.standIns.set(fn, { write });
		}
		return this.standIns.get(fn);
	}

	public gained(from: NodeId, to: NodeId, types: EdgeType | number): void {
		if((types & EdgeType.Calls) !== 0) {
			this.callers.get(to)?.push(from);
		}
	}

	public lost(_from: NodeId, to: NodeId, types: EdgeType | number): void {
		if((types & EdgeType.Calls) !== 0) {
			this.callers.delete(to);
			this.told.delete(to);
		}
	}

	public cleared(): void {
		this.callers.clear();
		this.told.clear();
		this.standIns.clear();
	}

	private callersOf(fn: NodeId): NodeId[] {
		let callers = this.callers.get(fn);
		if(callers === undefined) {
			callers = [];
			for(const [call, edge] of this.graph.edgesToWith(fn, EdgeType.Calls)) {
				if(DfEdge.includesType(edge, EdgeType.Calls)) {
					callers.push(call);
				}
			}
			this.callers.set(fn, callers);
		}
		return callers;
	}
}

/** Counts how often edges changed: as long as a count stays the same, so does whatever was worked out from these edges. */
export class EdgeChanges implements GraphView {
	private readonly reads = new Map<NodeId, number>();
	private bindings = 0;
	/** how often anything may have changed */
	private clears = 0;

	/** How often a read arriving at `id` was added or removed. */
	public ofReadsInto(id: NodeId): number {
		return this.clears + (this.reads.get(id) ?? 0);
	}

	/** How often an edge stating what a call binds or writes was added or removed. */
	public ofBindings(): number {
		return this.clears + this.bindings;
	}

	public gained(_from: NodeId, to: NodeId, types: EdgeType | number): void {
		if((types & EdgeType.Reads) !== 0) {
			this.reads.set(to, (this.reads.get(to) ?? 0) + 1);
		}
		if((types & (EdgeType.DefinesOnCall | EdgeType.SideEffectOnCall)) !== 0) {
			this.bindings++;
		}
	}

	public lost(from: NodeId, to: NodeId, types: EdgeType | number): void {
		this.gained(from, to, types);
	}

	public cleared(): void {
		this.clears++;
	}
}
