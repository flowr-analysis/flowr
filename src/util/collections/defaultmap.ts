/**
 * A default map allows for a generator producing values automatically if you want to add something to a map that does not have a value associated with a given key.
 * This does not implement the default map interface as return types (and some future methods may) change
 */
export class DefaultMap<K, V = K> {
	/**
	 * @param generator - the generator to produce a default value for a given key
	 * @param internal  - the initial map to start with
	 */
	public constructor(private readonly generator: (k: K) => V, private readonly internal = new Map<K, V>()) {}

	/** Sets a value for a given key. As you provide value, this does not invoke the generator! */
	public set(k: K, v: V): this {
		this.internal.set(k, v);
		return this;
	}

	/**
	 * Return a value for the given key, if the key does not exist within the default map,
	 * this will invoke the generator and assign the produced value.
	 */
	public get(k: K): V {
		const potential = this.internal.get(k);
		if(potential !== undefined) {
			return potential;
		} else {
			const defaultValue = this.generator(k);
			this.internal.set(k, defaultValue);
			return defaultValue;
		}
	}

	/** Iterates over all entries that have been set (explicitly or by the generator) */
	public entries(): MapIterator<[K, V]> {
		return this.internal.entries();
	}

	/** returns only the keys really stored in the map */
	public keys(): MapIterator<K> {
		return this.internal.keys();
	}

	public values(): MapIterator<V> {
		return this.internal.values();
	}

	public delete(k: K): boolean {
		return this.internal.delete(k);
	}

	/** Whether there is a value for the key already, without generating one */
	public has(k: K): boolean {
		return this.internal.has(k);
	}

	public clear(): void {
		this.internal.clear();
	}

	public size(): number {
		return this.internal.size;
	}
}

/**
 * `fn`, answered once per key and remembered from then on -- an answer of `undefined` included, which is
 * what separates this from a {@link DefaultMap} generator.
 * For a recursive `fn`, `reentry` is the answer for a key asked again while its own answer is worked out,
 * like `false` for whether a call `f <- function() f()` returns a data frame.
 */
export function memoize<K, V>(fn: (key: K) => V, reentry?: { readonly answer: V }): (key: K) => V {
	const known = new Map<K, V>();
	return key => {
		let value = known.get(key);
		if(value === undefined && !known.has(key)) {
			if(reentry !== undefined) {
				known.set(key, reentry.answer);
			}
			known.set(key, value = fn(key));
		}
		return value as V;
	};
}

/** `fn`, answered once per object for as long as that object lives, see {@link memoize}. */
export function memoizeWeakly<K extends object, V extends NonNullable<unknown>>(fn: (key: K) => V): (key: K) => V {
	const known = new WeakMap<K, V>();
	return key => getOrSet(known, key, () => fn(key));
}

/** The value of `key` in `map`, created by `create` and stored first if there is none (an `undefined` value counts as none). */
export function getOrSet<K, V>(map: { get(key: K): V | undefined, set(key: K, value: V): unknown }, key: K, create: () => NoInfer<V>): V {
	let value = map.get(key);
	if(value === undefined) {
		value = create();
		map.set(key, value);
	}
	return value;
}
