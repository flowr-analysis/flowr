import type { RNodeWithParent } from '../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import { RType } from '../../../r-bridge/lang-4.x/ast/model/type';
import { type BrandedIdentifier, Identifier } from '../../environments/identifier';
import { RFunctionCall } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { isRNumberValue, unliftRValue } from '../../../util/r-value';
import type { BuiltInEvalHandlerArgs } from '../../environments/built-in';
import { Top, type Value } from '../values/r-value';
import { intervalFromValues } from '../values/intervals/interval-constants';
import { getScalarFromInteger } from '../values/scalar/scalar-constants';
import { vectorFrom } from '../values/vectors/vector-constants';
import { matchCallArguments } from './match-arguments';
import { Resolve } from '../../environments/resolve-helper';
import { Record } from '../../../util/record';

/** R takes the closer of the two neighbors with that many digits, and the even one if they are equally close */
function roundHalfEven(x: number, digits = 0): number {
	const scale = 10 ** Math.abs(digits);
	const [scaled, unscale] = digits < 0 ? [x / scale, (n: number) => n * scale] : [x * scale, (n: number) => n / scale];
	const [below, above] = [unscale(Math.floor(scaled)), unscale(Math.ceil(scaled))];
	const closerToAbove = (x - below) - (above - x);
	return closerToAbove > 0 || (closerToAbove === 0 && Math.floor(scaled) % 2 !== 0) ? above : below;
}

/** R rounds `%%` and `%/%` towards `-Inf`, unlike the JS `%`, and its extended precision is only exact up to a quotient of 2^11, past which the rest of a fraction is unknown */
function mod(a: number, b: number): number {
	const rest = Math.abs(a / b) < 2 ** 11 || (Number.isInteger(a) && Number.isInteger(b)) ? a % b : NaN;
	return rest !== 0 && rest < 0 !== b < 0 ? rest + b : rest;
}

/** the largest R integer there is; the smallest one is its negation, as `-.Machine$integer.max` is `NA` */
export const IntegerMax = 2147483647;

/** the value as R's `as.integer` sees it, `undefined` for the ones it answers `NA` for */
function asInteger(x: number): number | undefined {
	const truncated = Math.trunc(x);
	return Number.isFinite(truncated) && Math.abs(truncated) <= IntegerMax ? truncated : undefined;
}

/**
 * A `bitw*` fold, which R defines on 32-bit integers: an operand it cannot represent as one is `NA` in R, so it folds to nothing here.
 */
function bitwise(fold: (...args: number[]) => number): (...args: number[]) => number | undefined {
	return (...args: number[]) => {
		const ints = args.map(asInteger);
		return ints.includes(undefined) ? undefined : fold(...ints as number[]);
	};
}

/** a shift, which R answers `NA` for whenever the number of places is not one of the 32 it knows */
function bitwiseShift(fold: (a: number, n: number) => number): (a: number, n: number) => number | undefined {
	const shift = bitwise(fold);
	return (a: number, n: number) => n >= 0 && n <= 31 ? shift(a, n) : undefined;
}

/** When a numeric built-in answers with an integer rather than a double */
enum GivesInteger {
	Always = 'always',
	/** for operands which are all integers or logicals */
	ForIntegers = 'for-integers'
}

/**
 * One entry of the {@link NumericFns} registry: the parameters R declares, in order, and how to fold them.
 *
 * A call supplies its arguments positionally or under these names, and `fold` receives them in declaration
 * order, so a parameter R gives a default is simply an optional parameter of `fold`. Whatever `fold` cannot
 * answer (a missing operand it needs, a domain error) it returns `undefined` for, which keeps the call `Top`.
 */
export interface NumericFn {
	/** the parameter names, in the order R declares them; an argument matching none of them stops the fold */
	readonly params: readonly string[];
	/** the fold over the supplied operands, in declaration order */
	readonly fold:   (...args: number[]) => number | undefined;
	/** when the result is an integer, it is a double if left out */
	readonly gives?: GivesInteger;
}

/**
 * Every numeric built-in the value solver folds, operators included: `-` is an entry like `sqrt` is, and both
 * are reached through {@link resolveAsNumeric}. Teaching flowR one more is a line here plus the matching
 * `evalHandler` in the built-in configuration -- a test checks that the two agree.
 *
 * An operator gets its operands under the names R gives them (`e1`, `e2`), and the ones that also exist as a
 * unary form declare `e2` as optional. Anything the fold hands back that is not a finite number stays `Top`,
 * so `sqrt(-1)` or `1/0` need no special case here.
 */
export const NumericFns = {
	/* the arithmetic operators; `+` and `-` fold their unary form as well, which is why `e2` may be missing */
	'+':        { params: ['e1', 'e2'], fold: (a: number, b?: number) => b === undefined ? a : a + b, gives: GivesInteger.ForIntegers },
	'-':        { params: ['e1', 'e2'], fold: (a: number, b?: number) => b === undefined ? -a : a - b, gives: GivesInteger.ForIntegers },
	'*':        { params: ['e1', 'e2'], fold: (a: number, b: number) => a * b, gives: GivesInteger.ForIntegers },
	'/':        { params: ['e1', 'e2'], fold: (a: number, b: number) => a / b },
	'^':        { params: ['e1', 'e2'], fold: (a: number, b: number) => a ** b },
	'**':       { params: ['e1', 'e2'], fold: (a: number, b: number) => a ** b },
	'%%':       { params: ['e1', 'e2'], fold: mod, gives: GivesInteger.ForIntegers },
	'%/%':      { params: ['e1', 'e2'], fold: (a: number, b: number) => Math.round((a - mod(a, b)) / b), gives: GivesInteger.ForIntegers },
	/* rounding, each under the parameter names R documents */
	abs:        { params: ['x'], fold: Math.abs, gives: GivesInteger.ForIntegers },
	sqrt:       { params: ['x'], fold: Math.sqrt },
	floor:      { params: ['x'], fold: Math.floor },
	ceiling:    { params: ['x'], fold: Math.ceil },
	trunc:      { params: ['x'], fold: Math.trunc },
	sign:       { params: ['x'], fold: Math.sign },
	round:      { params: ['x', 'digits'], fold: roundHalfEven },
	signif:     { params: ['x', 'digits'], fold: (x: number, digits = 6) => digits >= 1 && digits <= 21 ? Number(x.toPrecision(digits)) : undefined },
	/* exponentials and logarithms; `log` takes its base as a second argument, the rest are fixed */
	exp:        { params: ['x'], fold: Math.exp },
	expm1:      { params: ['x'], fold: Math.expm1 },
	log:        { params: ['x', 'base'], fold: (x: number, base?: number) => base === undefined ? Math.log(x) : base === 10 ? Math.log10(x) : base === 2 ? Math.log2(x) : Math.log(x) / Math.log(base) },
	log2:       { params: ['x'], fold: Math.log2 },
	log10:      { params: ['x'], fold: Math.log10 },
	log1p:      { params: ['x'], fold: Math.log1p },
	/* trigonometry and its hyperbolic counterparts */
	sin:        { params: ['x'], fold: Math.sin },
	cos:        { params: ['x'], fold: Math.cos },
	tan:        { params: ['x'], fold: Math.tan },
	asin:       { params: ['x'], fold: Math.asin },
	acos:       { params: ['x'], fold: Math.acos },
	atan:       { params: ['x'], fold: Math.atan },
	atan2:      { params: ['y', 'x'], fold: Math.atan2 },
	sinh:       { params: ['x'], fold: Math.sinh },
	cosh:       { params: ['x'], fold: Math.cosh },
	tanh:       { params: ['x'], fold: Math.tanh },
	asinh:      { params: ['x'], fold: Math.asinh },
	acosh:      { params: ['x'], fold: Math.acosh },
	atanh:      { params: ['x'], fold: Math.atanh },
	/* bit twiddling, which R defines on the 32-bit integers, see `bitwise` for what falls outside of them */
	bitwAnd:    { params: ['a', 'b'], fold: bitwise((a: number, b: number) => a & b), gives: GivesInteger.Always },
	bitwOr:     { params: ['a', 'b'], fold: bitwise((a: number, b: number) => a | b), gives: GivesInteger.Always },
	bitwXor:    { params: ['a', 'b'], fold: bitwise((a: number, b: number) => a ^ b), gives: GivesInteger.Always },
	bitwNot:    { params: ['a'], fold: bitwise((a: number) => ~a), gives: GivesInteger.Always },
	bitwShiftL: { params: ['a', 'n'], fold: bitwiseShift((a: number, n: number) => a << n), gives: GivesInteger.Always },
	bitwShiftR: { params: ['a', 'n'], fold: bitwiseShift((a: number, n: number) => a >>> n), gives: GivesInteger.Always }
} as const satisfies Record<string, NumericFn>;

/** an operand as the folds take it: one number, or a vector of them to map over */
type Operand = number | readonly number[];

/** an {@link Operand} and whether R holds it as integers, as it does a logical in arithmetic */
interface TypedOperand {
	readonly value:    Operand
	readonly integers: boolean
}

/** the number an operand folds to, with a logical counting as its `0`/`1` just like R would coerce it */
function numeric(node: RNodeWithParent, args: BuiltInEvalHandlerArgs): TypedOperand | undefined {
	const value = unliftRValue(Resolve.toValue(node, args));
	if(typeof value === 'boolean') {
		return { value: Number(value), integers: true };
	} else if(isRNumberValue(value)) {
		return value.complexNumber ? undefined : { value: value.num, integers: value.markedAsInt };
	}
	/* a vector folds elementwise, so it only counts when every element is a plain number */
	if(!Array.isArray(value) || value.length === 0) {
		return undefined;
	}
	const nums = value.filter(e => isRNumberValue(e)).filter(e => !e.complexNumber);
	return nums.length === value.length ? { value: nums.map(n => n.num), integers: nums.every(n => n.markedAsInt) } : undefined;
}

/** the name a node calls, whether it is written as an operator or as a plain call of the quoted operator */
function calledName(node: RNodeWithParent): BrandedIdentifier | undefined {
	switch(node.type) {
		case RType.UnaryOp:
		case RType.BinaryOp:
			return node.operator;
		case RType.FunctionCall: {
			const name = RFunctionCall.calledName(node);
			return name === undefined ? undefined : Identifier.getName(name);
		}
		default:
			return undefined;
	}
}

/** apply `fold` to the operands, mapping over the one vector among them (R recycles, we only fold equal lengths) */
function apply(fold: NumericFn['fold'], operands: readonly Operand[]): number | readonly number[] | undefined {
	const lengths = operands.filter(o => Array.isArray(o)).map(o => (o as readonly number[]).length);
	if(lengths.length === 0) {
		return fold(...operands as number[]);
	} else if(lengths.some(l => l !== lengths[0])) {
		return undefined;   // R would recycle the shorter one, which is too easy to get wrong to guess at
	}
	const out: number[] = [];
	for(let i = 0; i < lengths[0]; i++) {
		const value = fold(...operands.map(o => Array.isArray(o) ? o[i] as number : o as number));
		if(value === undefined) {
			return undefined;
		}
		out.push(value);
	}
	return out;
}

/**
 * Resolves any call of a {@link NumericFns} entry to a {@link Value}: the operators in prefix or infix form,
 * the unary `+`/`-`, and the named functions with their arguments in any order R accepts. An operand may be a
 * number, a logical (counting as its `0`/`1`), or a vector of numbers, which folds elementwise. Anything that
 * does not resolve, a result that is not finite, and a vector length mismatch all stay `Top`.
 */
export function resolveAsNumeric(this: void, args: BuiltInEvalHandlerArgs): Value {
	const name = calledName(args.node);
	const fn = name === undefined ? undefined : NumericFns[name as keyof typeof NumericFns] as NumericFn | undefined;
	if(fn === undefined) {
		return Top;
	}
	const nodes = matchCallArguments(args.node, fn.params) as (RNodeWithParent | undefined)[] | undefined;
	if(nodes === undefined || nodes[0] === undefined) {
		return Top;
	}
	const operands: TypedOperand[] = [];
	for(const node of nodes) {
		if(node === undefined) {
			break;   // the parameters R gives a default are the trailing ones, so the fold sees a shorter prefix
		}
		const value = numeric(node, args);
		if(value === undefined) {
			return Top;
		}
		operands.push(value);
	}
	const folded = apply(fn.fold, operands.map(o => o.value));
	const integers = fn.gives === GivesInteger.Always || (fn.gives === GivesInteger.ForIntegers && operands.every(o => o.integers));
	/* R answers `NA` for an integer out of range */
	if(folded === undefined || ![folded].flat().every(n => Number.isFinite(n) && (!integers || Math.abs(n) <= IntegerMax))) {
		return Top;
	}
	/* a number is an exact interval everywhere else in the solver, so the elements are lifted the same way */
	const lift = (n: number) => intervalFromValues(getScalarFromInteger(n, integers));
	return typeof folded === 'number' ? lift(folded) : vectorFrom(folded.map(lift));
}


/** A bound of the values a draw takes: a number, or the parameter giving it with the default R uses without it. */
type DrawBound = number | readonly [param: string, fallback?: number];
/** The values one draw of each distribution can take, within closed bounds, by the parameters R declares for it (see `?Distributions`), the first being the number of draws, and whether they count something and so are integers. Teaching flowR one more is a line here plus the `evalHandler` `eval:random-draw` in the built-in configuration. */
export const RandomDraws: Readonly<Record<string, readonly [params: readonly string[], lower: DrawBound, upper: DrawBound, counts?: boolean]>> = {
	runif:  [['n', 'min', 'max'], ['min', 0], ['max', 1]],
	rbeta:  [['n', 'shape1', 'shape2', 'ncp'], 0, 1],
	rbinom: [['n', 'size', 'prob'], 0, ['size'], true],
	/* the distributions on the non-negative numbers, each with its parameters */
	...Object.fromEntries([['rexp', 'n', 'rate'], ['rgamma', 'n', 'shape', 'rate', 'scale'], ['rchisq', 'n', 'df', 'ncp'], ['rweibull', 'n', 'shape', 'scale'], ['rlnorm', 'n', 'meanlog', 'sdlog'], ['rf', 'n', 'df1', 'df2', 'ncp']].map(([f, ...params]) => [f, [params, 0, Infinity] as const])),
	...Object.fromEntries([['rpois', 'n', 'lambda'], ['rgeom', 'n', 'prob'], ['rnbinom', 'n', 'size', 'prob', 'mu'], ['rsignrank', 'nn', 'n'], ['rwilcox', 'nn', 'm', 'n']]
		.map(([f, ...params]) => [f, [params, 0, Infinity, true] as const]))
};

/** Resolves a single random draw (`runif(1)`, `rbinom(1, 5, 0.5)`) to the interval of the values it can take, so that a comparison no draw passes (`runif(1) > 2`) folds. More than one draw, or a bound that does not resolve, stays `Top`. */
export function resolveAsRandomDraw(this: void, args: BuiltInEvalHandlerArgs): Value {
	const name = calledName(args.node);
	const [params, min, max, counts] = (name === undefined ? undefined : Record.get(RandomDraws, name)) ?? [[] as string[]];
	const bounds = min === undefined || max === undefined ? [] : [min, max];
	const nodes = matchCallArguments(args.node, params as BrandedIdentifier[]) as (RNodeWithParent | undefined)[] | undefined;
	if(nodes?.[0] === undefined || bounds.length === 0 || numeric(nodes[0], args)?.value !== 1) {
		return Top;
	}
	const [lower, upper] = bounds.map(b => {
		const node = typeof b === 'number' ? undefined : nodes[params.indexOf(b[0])];
		const value = typeof b === 'number' ? b : node === undefined ? b[1] : numeric(node, args)?.value;
		return typeof value === 'number' && !Number.isNaN(value) ? value : undefined;
	});
	return lower === undefined || upper === undefined || lower > upper ? Top
		: intervalFromValues(getScalarFromInteger(lower, counts), getScalarFromInteger(upper, counts));
}
