import type { NodeId } from '../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { ReachSummaries, unionOfSets } from '../../util/fixpoint';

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
	/** the states {@link WalkMemo#ends} looked at, and those of them whose vertex changed since */
	private readonly behindEnds = new Set<number>();
	private readonly outdated = new Set<number>();

	/** The vertex, or an edge leaving it, changed. */
	public changed(id: NodeId): void {
		const number = this.numbers.get(id);
		/* no walk visited a vertex without a number */
		if(number !== undefined) {
			this.locals[number] = undefined;
			[number * 2, number * 2 + 1].filter(state => this.behindEnds.has(state)).forEach(state => this.outdated.add(state));
		}
	}

	/** Anything may have changed, so nothing remembered holds any more. */
	public clear(): void {
		this.locals = [];
		this.forgetEnds();
	}

	private forgetEnds(): void {
		this.ends = undefined;
		this.behindEnds.clear();
		this.outdated.clear();
	}

	/** Where all walks from `state` end taken together, given the states one leads to and where a walk ends at one. An edge removed since may still count, one added does. */
	public endsFrom(state: number, next: (state: number) => readonly number[], end: (state: number) => NodeId | undefined): ReadonlySet<NodeId> {
		const { ends } = this;
		if(ends !== undefined && !this.outdated.values().every(at => {
			const known = ends.of(at);
			const own = end(at);
			return (own === undefined || known.has(own)) && next(at).every(to => ends.of(to).isSubsetOf(known));
		})) {
			this.forgetEnds();
		}
		this.outdated.clear();
		this.ends ??= new ReachSummaries<number, ReadonlySet<NodeId>>(at => {
			this.behindEnds.add(at);
			return next(at);
		}, at => {
			const own = end(at);
			return own === undefined ? undefined : new Set([own]);
		}, { empty: new Set(), concat: unionOfSets });
		return this.ends.of(state);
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
