/** A queue handing out the item of the highest priority first, as a binary heap; every priority names one item, so adding one again is a no-op while it waits. */
export class UniquePriorityQueue<T> {
	private readonly heap: number[] = [];
	private readonly items = new Map<number, T>();

	public get size(): number {
		return this.heap.length;
	}

	/** Adds the item unless one of the same priority waits already. */
	public push(priority: number, item: T): void {
		if(this.items.has(priority)) {
			return;
		}
		this.items.set(priority, item);
		let at = this.heap.push(priority) - 1;
		for(let up = (at - 1) >> 1; at > 0 && this.heap[up] < this.heap[at]; up = (at - 1) >> 1) {
			this.swap(at, up);
			at = up;
		}
	}

	/** Takes out the item of the highest priority, `undefined` if there is none. */
	public pop(): T | undefined {
		const last = this.heap.pop();
		if(last === undefined) {
			return undefined;
		}
		const top = this.heap[0] ?? last;
		if(this.heap.length > 0) {
			this.heap[0] = last;
			this.sink();
		}
		const item = this.items.get(top);
		this.items.delete(top);
		return item;
	}

	private sink(): void {
		for(let at = 0; ;) {
			const left = 2 * at + 1;
			const larger = left + 1 < this.heap.length && this.heap[left + 1] > this.heap[left] ? left + 1 : left;
			if(larger >= this.heap.length || this.heap[larger] <= this.heap[at]) {
				return;
			}
			this.swap(at, larger);
			at = larger;
		}
	}

	private swap(a: number, b: number): void {
		[this.heap[a], this.heap[b]] = [this.heap[b], this.heap[a]];
	}
}
