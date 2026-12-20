import path from 'path';
import { fileURLToPath } from 'url';
import type { Printable } from './ansi';

/** The text as a regex matches it literally */
export function escapeRegex(text: Printable): string {
	return String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Check if the given string starts and ends with the given letter */
export function startAndEndsWith(str: string, letter: string): boolean {
	return str.startsWith(letter) && str.endsWith(letter);
}

/** Whether every character of `needle` appears in `hay` in order (a subsequence / fuzzy match). */
export function isSubsequence(needle: string, hay: string): boolean {
	if(needle.length === 0) {
		return true;
	}
	let i = 0;
	for(const c of hay) {
		if(c === needle[i] && ++i === needle.length) {
			return true;
		}
	}
	return false;
}

/**
 * The one way flowR matches a typed `needle` against names it offers, so every completion feels the same.
 * The `candidates` that start with `needle`, or -- if none do -- those that contain it as a
 * {@link isSubsequence|subsequence} (case-insensitive). Of these, only the closest are kept: those with a
 * word starting with it, else those with it in one piece, else all. A leading sigil may stand apart, so `@ent`
 * finds `@inspect-entity`, but not `@ambient-access`. `needle` itself is never returned.
 * @param textOf - The text a candidate is matched by, if it is no string itself
 */
export function matchByPrefixOrSubsequence<T = string>(candidates: readonly T[], needle: string, textOf: (candidate: T) => string = String): T[] {
	const others = candidates.map(c => ({ c, text: textOf(c) })).filter(({ text }) => text !== needle);
	const prefixed = others.filter(({ text }) => text.startsWith(needle));
	if(prefixed.length > 0) {
		return prefixed.map(({ c }) => c);
	}
	const lower = needle.toLowerCase();
	const fuzzy = others.map(({ c, text }) => ({ c, text: text.toLowerCase() })).filter(({ text }) => isSubsequence(lower, text));
	const word = lower.replace(/^\W+/, '');
	const startsWord = new RegExp(`(?<![a-z0-9])${escapeRegex(word)}`);
	const closest = [(text: string) => startsWord.test(text), (text: string) => text.includes(word)]
		.map(close => fuzzy.filter(({ text }) => close(text)))
		.find(found => found.length > 0);
	return (closest ?? fuzzy).map(({ c }) => c);
}

/** Removes all whitespace in the given string */
export function withoutWhitespace(output: string): string {
	return output.replace(/\s/g, '');
}

/** Find the longest common prefix in an array of strings */
export function longestCommonPrefix(strings: string[]): string {
	if(strings.length === 0) {
		return '';
	}

	let prefix = strings[0];

	for(const str of strings) {
		if(prefix.length === 0) {
			break;
		}
		let i = 0;
		while(i < prefix.length && prefix[i] === str[i]) {
			i++;
		}
		if(i !== prefix.length) {
			prefix = prefix.slice(0, i);
		}
	}

	return prefix;
}

/**
 * Join a list of strings, but with special handling for the last element/scenarios in which the array contains exactly two elements.
 * The goal is to create (partial) sentences like `a, b, and c` or `a and b`.
 */
export function joinWithLast(strs: readonly string[], { join = ', ', last = ', and ', joinTwo = ' and ' }: { join?: string, last?: string, joinTwo?: string } = {}): string {
	if(strs.length <= 1) {
		return strs.join('');
	} else if(strs.length === 2) {
		return strs.join(joinTwo);
	}
	return strs.slice(0, -1).join(join) + last + strs[strs.length - 1];
}

const UrlPattern = /^(https?|ftps?|s3|gs):\/\//i;

/** Check if the given string looks like a remote URL (http/https/ftp/ftps/s3/gs). */
export function isUrl(p: string): boolean {
	return UrlPattern.test(p);
}

/** If `s` is a `file://` URI, return the local filesystem path it refers to. Returns `undefined` for any other string. */
export function fileUrlToPath(s: string): string | undefined {
	if(!s.startsWith('file://')) {
		return undefined;
	}
	try {
		return fileURLToPath(s);
	} catch{
		return undefined;
	}
}

/** Check if the given path is an absolute path. */
export function isAbsolutePath(p: string, regex: RegExp | undefined): boolean {
	if(regex?.test(p) || p.startsWith('/') || p.startsWith('\\') || /^[a-zA-Z]:[\\/]/.test(p) || p.startsWith('~') || isUrl(p)) {
		return true;   // a UNC path, a Windows one, `~`, which R expands to the user's home, and any URL
	}
	/* where there is no file system there is nothing to resolve against, and a browser is such a place:
	   without the check the stub answers every question with itself, and every path would look absolute */
	const normalized = path.normalize(p + '/');
	return typeof normalized === 'string' && normalized === path.normalize(path.resolve(p) + '/');
}

const CorrespondingClose = { '(': ')', '[': ']', '{': '}' } as const;

/** collect '-' at the start until '[' or '(' is reached, then drop the same from the end if present otherwise return the value as is */
export function dropRawStringSurround(value: string): string {
	const dashCount = value.match(/^-*/)?.[0].length ?? 0;
	const open = value[dashCount];
	if(open === '[' || open === '(' || open === '{') {
		// if the value starts with a dash and then a bracket, we drop the dashes at the end
		const end = value.endsWith(CorrespondingClose[open] + '-'.repeat(dashCount)) ? dashCount : undefined;
		if(end !== undefined) {
			return value.slice(dashCount + 1, -end - 1);
		} else {
			return value;
		}
	}
	return value;
}

/**
 * The `prefix.suffix` readings of a dotted R name, longest prefix first, which is the order S3 dispatch
 * resolves them in (`as.data.frame.matrix` reads as `as.data.frame` before `as.data`).
 */
export function* dottedSplits<S extends string>(name: S): Generator<readonly [prefix: string, suffix: string]> {
	for(let dot = name.lastIndexOf('.'); dot > 0; dot = name.lastIndexOf('.', dot - 1)) {
		yield [name.slice(0, dot), name.slice(dot + 1)];
	}
}

/**
 * Orders two strings by code unit, which every machine agrees on. Use this wherever an order decides an
 * analysis result: `localeCompare` reads the machine's locale and ICU build, so it would make two users
 * analyzing the same code disagree (`da` orders `A` before `a`, `en-US` the other way round).
 */
export function compareByCodeUnit<S extends string>(a: S, b: S): number {
	return a < b ? -1 : a > b ? 1 : 0;
}

export type RQuote = '"' | '\'' | '`';

/** Splits off the matching R quotes (double, single, or backtick) wrapping `str`, escapes are not interpreted. */
export function splitRQuotes<S extends string>(str: S): { readonly quote: RQuote | undefined, readonly content: string } {
	const quote = str[0];
	if(str.length > 1 && (quote === '"' || quote === '\'' || quote === '`') && str[str.length - 1] === quote) {
		return { quote, content: str.slice(1, -1) };
	}
	return { quote: undefined, content: str };
}
