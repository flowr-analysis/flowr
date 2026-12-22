import { log } from './log';

// to get the types within JSON.stringify

const BuiltInEnvironmentPlaceholder = '<BuiltInEnvironment>';

/** Use only if you do not know the object type; otherwise rely on `IEnvironment#builtInEnv`. */
export function isDefaultBuiltInEnvironment(obj: unknown) {
	return typeof obj === 'object' && obj !== null && ((obj as Record<string, unknown>).builtInEnv === true);
}

/**
 * This is flowR's custom JSON replacer, used to stringify flowR-internal structures.
 * @see {@link superBigJsonStringify}
 */
export function jsonReplacer(key: unknown, value: unknown): unknown {
	if(key === 'fullLexeme') {
		return undefined;
	} else if(value instanceof Map || value instanceof Set) {
		return [...value];
	} else if(typeof value === 'bigint') {
		return `${value.toString()}n`;
	} else if(value instanceof Error) {
		return value.message;
	} else {
		return value;
	}
}

/**
 * Stringifies potentially very large objects to JSON, sending chunks to the provided send function.
 * @throws If `obj` cannot be stringified. What was sent until then is closed with `end`, so that the next message starts on its own.
 */
export function superBigJsonStringify(obj: unknown, end: string, send: (s: string) => void): void {
	let whole: string;
	try {
		whole = JSON.stringify(obj, jsonReplacer) + end;
	} catch(e) {
		log.warn(`Cannot stringify the object at once, sending it in chunks: ${String(e)}`);
		sendInChunks(obj, end, send);
		return;
	}
	send(whole);
}

function sendInChunks(obj: unknown, end: string, send: (s: string) => void): void {
	let started = false;
	try {
		const remainder = bigStringify(obj, '', chunk => {
			started = true;
			send(chunk);
		}, new Set());
		send(remainder + end);
	} catch(e) {
		if(started) {
			send(end);
		}
		throw e;
	}
}

/** `around` holds the objects `obj` is nested in */
function bigStringify(obj: unknown, current: string, send: (s: string) => void, around: Set<unknown>): string {
	if(current.length > 20_000) {
		send(current);
		current = '';
	}
	if(obj === undefined || obj === null) {
		return current + 'null';
	} else if(isDefaultBuiltInEnvironment(obj)) {
		return current + JSON.stringify(BuiltInEnvironmentPlaceholder);
	} else if(around.has(obj)) {
		throw new TypeError('Cannot stringify a circular structure');
	} else if(Array.isArray(obj) || obj instanceof Map || obj instanceof Set) {
		around.add(obj);
		let str = current + '[';
		let i = 0;
		for(const value of obj) {
			if(i++ > 0) {
				str += ',';
			}
			str = bigStringify(value, str, send, around);
			if(str.length > 20_000) {
				send(str);
				str = '';
			}
		}
		around.delete(obj);
		return str + ']';
	} else if(typeof obj === 'bigint') {
		return current + `"${obj.toString()}n"`;
	} else if(obj instanceof Date) {
		return current + `"${obj.toISOString()}"`;
	} else if(obj instanceof RegExp) {
		return current + JSON.stringify(obj.toString());
	} else if(typeof obj === 'object') {
		around.add(obj);
		let str = current + '{';
		let i = 0;
		for(const key in obj) {
			if(Object.hasOwn(obj, key)) {
				// @ts-expect-error - We know that obj[key] is not undefined, it its own property
				const value: unknown = obj[key];
				if(value === undefined || typeof value === 'function' || typeof value === 'symbol' || key === 'info') {
					continue;
				}
				if(i++ > 0) {
					str += ',';
				}
				str += `${JSON.stringify(key)}:`;
				str = bigStringify(value, str, send, around);
				if(str.length > 20_000) {
					send(str);
					str = '';
				}
			}
		}
		around.delete(obj);
		return str + '}';
	} else if(typeof obj === 'function' || typeof obj === 'symbol') {
		return current + 'null'; // Optionally skip functions and symbols
	} else {
		return current + JSON.stringify(obj, builtInEnvJsonReplacer);
	}
}

/** Serializes an environment, replacing the built-in environment with a placeholder. */
export function builtInEnvJsonReplacer(k: unknown, v: unknown): unknown {
	return isDefaultBuiltInEnvironment(v) ? BuiltInEnvironmentPlaceholder : jsonReplacer(k, v);
}
