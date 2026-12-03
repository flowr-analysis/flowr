/** A set of the members of a {@link UnionFind}, in ascending order. */
export type UnionFindGroup = readonly number[];

/**
 * Disjoint sets of the numbers `0` to `size - 1`, joined one pair at a time, as used to find connected parts of a graph.
 * @example
 * ```ts
 * const sets = new UnionFind(4);
 * sets.join(0, 2);
 * sets.groups(); // [[0, 2], [1], [3]]
 * ```
 */
export class UnionFind {
	private readonly parent: number[];

	constructor(size: number) {
		this.parent = Array.from({ length: size }, (_, i) => i);
	}

	/** the representative of the set holding `i` */
	public find(i: number): number {
		let root = i;
		while(this.parent[root] !== root) {
			root = this.parent[root];
		}
		for(let at = i; this.parent[at] !== root;) {
			const next = this.parent[at];
			this.parent[at] = root;
			at = next;
		}
		return root;
	}

	/** joins the sets holding `a` and `b` */
	public join(a: number, b: number): void {
		this.parent[this.find(a)] = this.find(b);
	}

	/** the sets, each in ascending order, ordered by their smallest member */
	public groups(): UnionFindGroup[] {
		const groups = new Map<number, number[]>();
		for(let i = 0; i < this.parent.length; i++) {
			const root = this.find(i);
			const group = groups.get(root);
			if(group === undefined) {
				groups.set(root, [i]);
			} else {
				group.push(i);
			}
		}
		return [...groups.values()];
	}
}
