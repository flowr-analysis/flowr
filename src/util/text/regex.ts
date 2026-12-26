/**
 * Regular expressions written by a user, which may not compile. Free of node modules, as the browser pages use it.
 * @module
 */

import { getOrSet } from '../collections/defaultmap';

/** `source` as a regular expression, or the error saying why it is none */
export function tryRegex(source: string, flags?: string): RegExp | SyntaxError {
	try {
		return new RegExp(source, flags);
	} catch(error) {
		return error as SyntaxError;
	}
}

/** `source` as a regular expression, `undefined` where it does not compile */
export function compileRegex(source: string, flags?: string): RegExp | undefined {
	const regex = tryRegex(source, flags);
	return regex instanceof RegExp ? regex : undefined;
}

const MaxSharedRegexes = 1024;
const sharedRegexes = new Map<string, RegExp>();

/**
 * `source` as a regular expression that is built only once, as the patterns of a configuration are the same for every analysis.
 * There is no way to make it global or sticky, as whoever shares it would then share where it matched last.
 */
export function sharedRegex(source: string, ignoreCase = false): RegExp {
	if(sharedRegexes.size > MaxSharedRegexes) {
		sharedRegexes.clear();
	}
	const flags = ignoreCase ? 'i' : '';
	return getOrSet(sharedRegexes, `${flags}/${source}`, () => new RegExp(source, flags));
}

/** the regular expression `text` writes between slashes, like `/^read/`, `undefined` for any other text or one that does not compile */
export function slashedRegex(text: string, flags?: string): RegExp | undefined {
	const slashed = /^\/(.+)\/$/.exec(text.trim());
	return slashed === null ? undefined : compileRegex(slashed[1], flags);
}
