import type { NodeId } from '../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { EdgeType } from './edge';
import { ReachSummaries, unionOfSets } from '../../util/fixpoint';
import { getOrSet } from '../../util/collections/defaultmap';

/** An answer worked out from some vertices, which `holds` until where one of these takes its value from changes. */
interface DerivedValue<T> {
	readonly value: T
	readonly from:  ReadonlySet<NodeId>
	holds:          boolean
}

/** {@link DerivedValue|Answers} by what they are about, asked for with {@link WalkMemo#derived}. */
export type DerivedValues<T> = Map<NodeId, DerivedValue<T>>;

/** What was worked out from everything that may hold a value. */
export interface FromHolders<T> {
	readonly value:   T
	readonly holders: ReadonlySet<NodeId>
}

/** the edges a value is followed along, see {@link Dataflow.valueSources} */
const ValueEdges = EdgeType.Reads | EdgeType.DefinedBy;

/**
 * What walks over a graph share while the graph changes: whatever they keep of a vertex holds until the vertex or an edge leaving it
 * changes, and what a state (the number of its vertex doubled, plus one if an access led there) reaches until that happens to anything behind it.
 */
export class WalkMemo {
	private readonly numbers = new Map<NodeId, number>();
	private readonly ids: NodeId[] = [];
	/** by the number of a vertex, whatever the walks keep of it alone, see {@link WalkMemo#local} */
	private locals:       (unknown)[] = [];
	private ends?:        ReachSummaries<number, ReadonlySet<NodeId>>;
	/** what each state {@link WalkMemo#ends} looked at leads to, the states leading to each, and those looked at whose vertex changed since */
	private readonly successors = new Map<number, readonly number[]>();
	private readonly predecessors = new Map<number, number[]>();
	private readonly outdated = new Set<number>();
	/** whether a state no longer leads to one it did, which {@link WalkMemo#ends} may still count */
	private removed = false;
	/** the answers worked out from a vertex that still hold */
	private readonly derivedFrom = new Map<NodeId, Set<DerivedValue<unknown>>>();

	/** the ends of the edges changed so far which may make a vertex hold the value of another */
	private readonly holdingChanges: (readonly [from: NodeId, to: NodeId])[] = [];
	/** by the vertex the value is from, with how many of the {@link WalkMemo#holdingChanges} are known not to matter */
	private readonly throughHolders = new Map<NodeId, { readonly answer: FromHolders<unknown>, checked: number }>();

	/** An edge that may make `from` hold the value of `to` was added or removed. */
	public holdingChanged(from: NodeId, to: NodeId): void {
		if(this.throughHolders.size > 0) {
			this.holdingChanges.push([from, to]);
		}
	}

	/** What `make` works out from the holders of the value of `start`, made anew once one of them may hand the value on to another vertex. */
	public fromHolders<T>(start: NodeId, make: () => FromHolders<T>): T {
		const known = this.throughHolders.get(start);
		if(known !== undefined) {
			const { holders, value } = known.answer as FromHolders<T>;
			const { length } = this.holdingChanges;
			/* `start` holds the value in any case */
			while(known.checked < length && (this.holdingChanges[known.checked][0] === start || !holders.has(this.holdingChanges[known.checked][1]))) {
				known.checked++;
			}
			if(known.checked === length) {
				return value;
			}
		}
		const answer = make();
		this.throughHolders.set(start, { answer, checked: this.holdingChanges.length });
		return answer.value;
	}

	/** The vertex, or an edge leaving it that states any of `types`, changed. */
	public changed(id: NodeId, types: EdgeType | number): void {
		if((types & ValueEdges) !== 0) {
			this.derivedFrom.get(id)?.forEach(answer => this.outdate(answer));
		}
		const number = this.numbers.get(id);
		/* no walk visited a vertex without a number */
		if(number !== undefined) {
			this.locals[number] = undefined;
			[number * 2, number * 2 + 1].filter(state => this.successors.has(state)).forEach(state => this.outdated.add(state));
		}
	}

	/** Anything may have changed, so nothing remembered holds any more. */
	public clear(): void {
		this.throughHolders.clear();
		this.holdingChanges.length = 0;
		this.locals = [];
		this.forgetEnds();
		this.derivedFrom.values().forEach(answers => answers.forEach(answer => this.outdate(answer)));
	}

	private outdate(answer: DerivedValue<unknown>): void {
		answer.holds = false;
		answer.from.forEach(id => this.derivedFrom.get(id)?.delete(answer));
	}

	/** The answer for `key` in `known`, worked out by `make` unless it still holds. `make` adds every vertex it looks at for the value of something to `passed`. */
	public derived<T>(known: DerivedValues<T>, key: NodeId, make: (passed: Set<NodeId>) => T): T {
		const answer = known.get(key);
		if(answer?.holds) {
			return answer.value;
		}
		const from = new Set<NodeId>();
		const made: DerivedValue<T> = { value: make(from), from, holds: true };
		from.forEach(id => getOrSet(this.derivedFrom, id, () => new Set()).add(made));
		known.set(key, made);
		return made.value;
	}

	private forgetEnds(): void {
		this.ends = undefined;
		this.successors.clear();
		this.predecessors.clear();
		this.outdated.clear();
		this.removed = false;
	}

	/**
	 * Where all walks from `state` end taken together, given the states one leads to and where a walk ends at one. An edge removed since may still count, one added does:
	 * the summaries grow along the states leading to the changed one, which gives what starting over would, unless something was removed as well.
	 */
	public endsFrom(state: number, next: (state: number) => readonly number[], end: (state: number) => NodeId | undefined): ReadonlySet<NodeId> {
		if(this.ends !== undefined && this.outdated.size > 0 && !this.grow(this.ends, next, end)) {
			this.forgetEnds();
		}
		this.outdated.clear();
		this.ends ??= new ReachSummaries<number, ReadonlySet<NodeId>>(at => {
			const to = next(at);
			this.successors.set(at, to);
			this.leadsTo(at, to);
			return to;
		}, at => {
			const own = end(at);
			return own === undefined ? undefined : new Set([own]);
		}, { empty: new Set(), concat: unionOfSets });
		return this.ends.of(state);
	}

	private leadsTo(from: number, to: readonly number[]): void {
		for(const state of to) {
			getOrSet(this.predecessors, state, () => []).push(from);
		}
	}

	/** Takes over what the changed states lead to now and grows the summaries by it, returns `false` if they have to be made anew instead. */
	private grow(ends: ReachSummaries<number, ReadonlySet<NodeId>>, next: (state: number) => readonly number[], end: (state: number) => NodeId | undefined): boolean {
		const pending: [state: number, more: ReadonlySet<NodeId>][] = [];
		for(const at of this.outdated) {
			const to = next(at);
			const before = new Set(this.successors.get(at));
			const added = to.filter(state => !before.delete(state));
			this.removed ||= before.size > 0;
			this.successors.set(at, to);
			this.leadsTo(at, added);
			const own = end(at);
			const known = ends.of(at);
			for(const more of added.map(state => ends.of(state)).concat(own === undefined ? [] : [new Set([own])])) {
				if(!more.isSubsetOf(known)) {
					pending.push([at, more]);
				}
			}
		}
		if(pending.length > 0 && this.removed) {
			return false;
		}
		for(let item = pending.pop(); item !== undefined; item = pending.pop()) {
			const [state, more] = item;
			if(ends.add(state, more)) {
				const grown = ends.of(state);
				this.predecessors.get(state)?.forEach(p => pending.push([p, grown]));
			}
		}
		return true;
	}

	/** What is kept of the vertex with the given number alone, made by `make` on demand and dropped once the vertex or an edge leaving it changes. */
	public local<T>(number: number, make: () => T): T {
		return (this.locals[number] ??= make()) as T;
	}

	public idOf(number: number): NodeId {
		return this.ids[number];
	}

	/** The number of the vertex, which it keeps. */
	public numberOf(id: NodeId): number {
		let number = this.numbers.get(id);
		if(number === undefined) {
			this.numbers.set(id, number = this.ids.push(id) - 1);
		}
		return number;
	}
}
