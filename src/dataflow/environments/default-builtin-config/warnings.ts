/** When a call of a function R ships surely signals a warning, by the values of its arguments: always (`warning("x")`), without any argument (`max()`), where a name it removes is not bound (`rm(x)`, which only the code running before can tell), or where a value of the formal (one element suffices) is a string R cannot read as a number (`as.numeric("a")`), a string at all (`mean("a")`), a finite number outside of the closed range `[from, to]` (`sqrt(-1)`), or a whole number of at most `wholeAtMost`, a pole (`gamma(0)`). Each entry was checked with R 4.6: a condition only ever holds for values that warn. Under `options(warn = 2)` R turns each of these warnings into an error. */
export type WarnsWhen = { readonly always: true } | { readonly noArguments: true } | { readonly removesUnbound: true }
	| { readonly formal: string } & ({ readonly notANumber: true } | { readonly aString: true } | { readonly outside: readonly [from: number, to: number] } | { readonly wholeAtMost: number });

/** what R does not read as a number: everything but decimal and hexadecimal numbers, `Inf`, `Infinity`, `NaN`, and `NA` (which warns, but is left out to keep this list exact), around them only white space */
const RNumberSyntax = /^\s*(?:[+-]?(?:(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?|0[xX](?:[0-9a-fA-F]+\.?[0-9a-fA-F]*|\.[0-9a-fA-F]+)(?:[pP][+-]?\d+)?|inf(?:inity)?|nan|na))?\s*$/i;

/** Whether R's coercion of the string to a number surely warns: it is no number (an empty string or white space gives `NA` silently). */
export function notANumber(str: string): boolean {
	return !RNumberSyntax.test(str);
}

/** the coercions that warn about strings they cannot read (`NAs introduced by coercion`) */
const Coerces: readonly WarnsWhen[] = [{ formal: 'x', notANumber: true }];
/** beyond it, `as.integer` gives `NA` (a value between it and the largest integer truncates into the range) */
const IntegerBound = 2147483648;

/** The functions of R that surely warn for some values of their arguments, by name. Functions not listed may warn as well (any closure may call `warning`), they are just never sure to. */
export const RWarnings: ReadonlyMap<string, readonly WarnsWhen[]> = new Map(Object.entries({
	'warning':    [{ always: true }],
	'as.numeric': Coerces,
	'as.double':  Coerces,
	/* `as.complex` is left out: it reads complex numbers (`"1+2i"`), which the syntax above does not cover */ /* `as.integer(3e9)`: NAs introduced by coercion to integer range */
	'as.integer': [...Coerces, { formal: 'x', outside: [-IntegerBound, IntegerBound] }],
	/* NaNs produced */
	...Object.fromEntries([['log', 0, Infinity], ['log2', 0, Infinity], ['log10', 0, Infinity], ['sqrt', 0, Infinity], ['log1p', -1, Infinity],
		['asin', -1, 1], ['acos', -1, 1], ['atanh', -1, 1], ['acosh', 1, Infinity]].map(([f, from, to]) => [f, [{ formal: 'x', outside: [from, to] }]])),
	'gamma':     [{ formal: 'x', wholeAtMost: 0 }],
	'factorial': [{ formal: 'x', wholeAtMost: -1 }],
	/* argument is not numeric or logical: returning NA */
	'mean':      [{ formal: 'x', aString: true }],
	/* no non-missing arguments to max; returning -Inf */
	'max':       [{ noArguments: true }], 'min':       [{ noArguments: true }],
	/* object 'x' not found */
	'rm':        [{ removesUnbound: true }]
}));

/** Whether the scalar `value` of an argument makes `when` hold, `undefined` for a condition on no argument. */
export function warnsFor(when: WarnsWhen, value: string | number): boolean | undefined {
	if('always' in when || 'noArguments' in when || 'removesUnbound' in when) {
		return undefined;
	} else if('notANumber' in when) {
		return typeof value === 'string' && notANumber(value);
	} else if('aString' in when) {
		return typeof value === 'string';
	} else if(typeof value !== 'number' || !Number.isFinite(value)) {
		return false;
	} else if('outside' in when) {
		return value < when.outside[0] || value > when.outside[1];
	}
	return value <= when.wholeAtMost && Number.isInteger(value);
}
