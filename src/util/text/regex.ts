/**
 * Regular expressions written by a user, which may not compile. Free of node modules, as the browser pages use it.
 * @module
 */

/** `source` as a regular expression, or the error saying why it is none */
export function tryRegex(source: string, flags?: string): RegExp | SyntaxError {
	try {
		return ForeignRegex.compile(source, flags);
	} catch(error) {
		return error as SyntaxError;
	}
}

/** `source` as a regular expression, `undefined` where it does not compile */
export function compileRegex(source: string, flags?: string): RegExp | undefined {
	const regex = tryRegex(source, flags);
	return regex instanceof RegExp ? regex : undefined;
}

/** the regular expression `text` writes between slashes, like `/^read/`, `undefined` for any other text or one that does not compile */
export function slashedRegex(text: string, flags?: string): RegExp | undefined {
	const slashed = /^\/(.+)\/$/.exec(text.trim());
	return slashed === null ? undefined : compileRegex(slashed[1], flags);
}

const compileUnlimited = (source: string, flags?: string): RegExp => new RegExp(source, flags);
let compileForeign = compileUnlimited;

/**
 * Regular expressions flowR did not write itself, as those of a query, a config, or the analyzed project.
 * They may take exponentially long to match, so the server limits them (see `server.regexTimeout`), nothing else does.
 * @helper api
 */
export const ForeignRegex = {
	name: 'ForeignRegex',
	/** Throws a {@link SyntaxError} if `source` does not compile, see {@link tryRegex} and {@link compileRegex} for alternatives. */
	compile(this: void, source: string, flags?: string): RegExp {
		return compileForeign(source, flags);
	},
	/** Makes everything compiled from now on use `compile`, for the whole process, with nothing limited by default. */
	compileWith(this: void, compile = compileUnlimited): void {
		compileForeign = compile;
	}
} as const;
