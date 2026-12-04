/** Provides interoperability between Array and IteratorObject */
export interface Filterable<T, Out = unknown> {
	filter(predicate: (value: T) => unknown): Out;
}

export interface Sequence<T> extends Iterable<T>, Filterable<T, Sequence<T>> {
	map<U>(callbackfn: (value: T) => U): Sequence<U>;
	flatMap<U>(callback: (value: T) => readonly U[]): Sequence<U>;
}


/** lazily concats multiple iterables */
export function *concat<T>(...iterables: readonly Iterable<T>[]): Generator<T, void, undefined> {
	for(const iterable of iterables) {
		yield *iterable;
	}
}
