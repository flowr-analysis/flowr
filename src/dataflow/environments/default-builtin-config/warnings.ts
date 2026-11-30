/**
 * When a call of a function R ships surely signals a warning, by the values of its arguments. Each entry was checked
 * with R 4.6: a condition here only ever holds for values that warn, a value it does not hold for may warn or not.
 * Under `options(warn = 2)` R turns each of these warnings into an error.
 */
export type WarnsWhen =
	/** every call warns, as `warning("x")` does */
	| { readonly always: true }
	/** a call without any argument warns, as `max()` answers `-Inf` with a warning */
	| { readonly noArguments: true }
	/** a value of the formal (one element of it suffices) is a string R cannot read as a number, as in `as.numeric("a")` */
	| { readonly formal: string, readonly notANumber: true }
	/** a value of the formal is a string at all, as `mean("a")` answers `NA` with a warning */
	| { readonly formal: string, readonly aString: true }
	/** a finite number of the formal lies outside of the closed range `[from, to]`, as `sqrt(-1)` produces `NaN` with a warning */
	| { readonly formal: string, readonly outside: readonly [from: number, to: number] }
	/** a number of the formal is a whole number of at most `wholeAtMost`, where the function has a pole (`gamma(0)`, `factorial(-1)`) */
	| { readonly formal: string, readonly wholeAtMost: number }
	/** a name the call removes (`rm(x)`, `rm("x")`) is not bound where it runs, which only the code running before can tell (see `CertainWarnings.removals`) */
	| { readonly removesUnbound: true };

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

/**
 * The functions of R that surely warn for some values of their arguments, by name. Functions not listed may warn as
 * well (any closure may call `warning`), they are just never sure to.
 */
export const RWarnings: Readonly<Record<string, readonly WarnsWhen[]>> = {
	'warning':    [{ always: true }],
	'as.numeric': Coerces,
	'as.double':  Coerces,
	/* `as.complex` is left out: it reads complex numbers (`"1+2i"`), which the syntax above does not cover */
	/* `as.integer(3e9)`: NAs introduced by coercion to integer range */
	'as.integer': [...Coerces, { formal: 'x', outside: [-IntegerBound, IntegerBound] }],
	/* NaNs produced */
	'log':        [{ formal: 'x', outside: [0, Infinity] }],
	'log2':       [{ formal: 'x', outside: [0, Infinity] }],
	'log10':      [{ formal: 'x', outside: [0, Infinity] }],
	'log1p':      [{ formal: 'x', outside: [-1, Infinity] }],
	'sqrt':       [{ formal: 'x', outside: [0, Infinity] }],
	'asin':       [{ formal: 'x', outside: [-1, 1] }],
	'acos':       [{ formal: 'x', outside: [-1, 1] }],
	'acosh':      [{ formal: 'x', outside: [1, Infinity] }],
	'atanh':      [{ formal: 'x', outside: [-1, 1] }],
	'gamma':      [{ formal: 'x', wholeAtMost: 0 }],
	'factorial':  [{ formal: 'x', wholeAtMost: -1 }],
	/* argument is not numeric or logical: returning NA */
	'mean':       [{ formal: 'x', aString: true }],
	/* no non-missing arguments to max; returning -Inf */
	'max':        [{ noArguments: true }],
	'min':        [{ noArguments: true }],
	/* object 'x' not found */
	'rm':         [{ removesUnbound: true }]
};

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
