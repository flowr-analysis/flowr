import type { NodeId } from '../../r-bridge/lang-4.x/ast/model/processing/node-id';

/** A walk over the graph that was done before: what it found, and the vertices the answer hangs on. */
interface RememberedWalk<Result> {
	readonly result:  Result;
	/** the numbers of the vertices the walk visited, one bit each */
	readonly visited: Uint32Array;
	/** how many of the {@link WalkMemo#changes} are known not to concern it */
	checked:          number;
}

/** How many words of visited vertices are kept (64 MiB), so a program with many walks over a large graph does not hold all of them. */
const MaxWords = 1 << 24;

/**
 * Remembers what walks over a graph found while the graph changes: a walk only hangs on the vertices it visits and the edges
 * leaving them, so it still holds as long as none of these changed since, whatever else did.
 */
export class WalkMemo<Result> {
	private readonly walks = new Map<string, RememberedWalk<Result>>();
	private readonly numbers = new Map<NodeId, number>();
	/** the vertices that changed, or whose outgoing edges did, as their numbers, in the order they did */
	private changes:      number[] = [];
	private words = 0;
	private readonly ids: NodeId[] = [];
	/** by the number of a vertex, whatever the walks keep of it alone, see {@link WalkMemo#local} */
	private locals:       (unknown)[] = [];

	/** The vertex, or an edge leaving it, changed. */
	public changed(id: NodeId): void {
		const number = this.numbers.get(id);
		/* no walk visited a vertex without a number */
		if(number !== undefined) {
			this.locals[number] = undefined;
			if(this.walks.size > 0) {
				this.changes.push(number);
			}
		}
	}

	/** Anything may have changed, so nothing remembered holds any more. */
	public clear(): void {
		this.walks.clear();
		this.changes = [];
		this.words = 0;
		this.locals = [];
	}

	/** What the walk found, `undefined` if it was not done yet or may find something else by now. */
	public get(walk: string): Result | undefined {
		const known = this.walks.get(walk);
		if(known === undefined) {
			return undefined;
		}
		for(; known.checked < this.changes.length; known.checked++) {
			const number = this.changes[known.checked];
			/* a vertex numbered after the walk was done lies past the words it has */
			if(((known.visited[number >>> 5] ?? 0) & (1 << (number & 31))) !== 0) {
				this.walks.delete(walk);
				this.words -= known.visited.length;
				return undefined;
			}
		}
		return known.result;
	}

	/** Remembers what the walk found by visiting the vertices of the given numbers, the graph being as it is now. */
	public set(walk: string, result: Result, visited: Iterable<number>): void {
		const bits = new Uint32Array((this.numbers.size >>> 5) + 1);
		for(const number of visited) {
			bits[number >>> 5] |= 1 << (number & 31);
		}
		if(this.words + bits.length > MaxWords) {
			this.clear();
		}
		this.words += bits.length - (this.walks.get(walk)?.visited.length ?? 0);
		this.walks.set(walk, { result, visited: bits, checked: this.changes.length });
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
