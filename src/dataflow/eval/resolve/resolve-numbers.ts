import type { RNodeWithParent } from '../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import { RType } from '../../../r-bridge/lang-4.x/ast/model/type';
import { type BrandedIdentifier, Identifier } from '../../environments/identifier';
import { RFunctionCall } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { isRNumberValue, unliftRValue } from '../../../util/r-value';
import type { BuiltInEvalHandlerArgs } from '../../environments/built-in';
import { Top, type Value } from '../values/r-value';
import { intervalFrom } from '../values/intervals/interval-constants';
import { vectorFrom } from '../values/vectors/vector-constants';
import { matchCallArguments } from './match-arguments';
import { Resolve } from '../../environments/resolve-helper';

/** R breaks a tie to the even neighbor, unlike `Math.round`, which always goes up */
function roundHalfEven(x: number, digits = 0): number {
	const scale = 10 ** digits;
	const scaled = x * scale;
	const below = Math.floor(scaled);
	const rounded = scaled - below !== 0.5 ? Math.round(scaled) : below % 2 === 0 ? below : below + 1;
	return rounded / scale;
}

/** R rounds `%%` and `%/%` towards `-Inf`, unlike the JS `%` */
function mod(a: number, b: number): number {
	return a - Math.floor(a / b) * b;
}

/** the largest R integer there is; the smallest one is its negation, as `-.Machine$integer.max` is `NA` */
const IntegerMax = 2147483647;

/** the value as R's `as.integer` sees it, `undefined` for the ones it answers `NA` for */
function asInteger(x: number): number | undefined {
	const truncated = Math.trunc(x);
	return Number.isFinite(truncated) && Math.abs(truncated) <= IntegerMax ? truncated : undefined;
}

/**
 * A `bitw*` fold, which R defines on 32-bit integers: an operand it cannot represent as one and a result that
 * is no integer either (`bitwShiftL(1, 31)`) are `NA` in R, so they fold to nothing here.
 */
function bitwise(fold: (...args: number[]) => number): (...args: number[]) => number | undefined {
	return (...args: number[]) => {
		const ints = args.map(asInteger);
		if(ints.includes(undefined)) {
			return undefined;
		}
		const result = fold(...ints as number[]);
		return Math.abs(result) <= IntegerMax ? result : undefined;
	};
}

/** a shift, which R answers `NA` for whenever the number of places is not one of the 32 it knows */
function bitwiseShift(fold: (a: number, n: number) => number): (a: number, n: number) => number | undefined {
	const shift = bitwise(fold);
	return (a: number, n: number) => n >= 0 && n <= 31 ? shift(a, n) : undefined;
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
	'+':        { params: ['e1', 'e2'], fold: (a: number, b?: number) => b === undefined ? a : a + b },
	'-':        { params: ['e1', 'e2'], fold: (a: number, b?: number) => b === undefined ? -a : a - b },
	'*':        { params: ['e1', 'e2'], fold: (a: number, b: number) => a * b },
	'/':        { params: ['e1', 'e2'], fold: (a: number, b: number) => a / b },
	'^':        { params: ['e1', 'e2'], fold: (a: number, b: number) => a ** b },
	'**':       { params: ['e1', 'e2'], fold: (a: number, b: number) => a ** b },
	'%%':       { params: ['e1', 'e2'], fold: mod },
	'%/%':      { params: ['e1', 'e2'], fold: (a: number, b: number) => Math.floor(a / b) },
	/* rounding, each under the parameter names R documents */
	abs:        { params: ['x'], fold: Math.abs },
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
	log:        { params: ['x', 'base'], fold: (x: number, base?: number) => base === undefined ? Math.log(x) : Math.log(x) / Math.log(base) },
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
	bitwAnd:    { params: ['a', 'b'], fold: bitwise((a: number, b: number) => a & b) },
	bitwOr:     { params: ['a', 'b'], fold: bitwise((a: number, b: number) => a | b) },
	bitwXor:    { params: ['a', 'b'], fold: bitwise((a: number, b: number) => a ^ b) },
	bitwNot:    { params: ['a'], fold: bitwise((a: number) => ~a) },
	bitwShiftL: { params: ['a', 'n'], fold: bitwiseShift((a: number, n: number) => a << n) },
	bitwShiftR: { params: ['a', 'n'], fold: bitwiseShift((a: number, n: number) => a >>> n) }
} as const satisfies Record<string, NumericFn>;

/** an operand as the folds take it: one number, or a vector of them to map over */
type Operand = number | readonly number[];

/** the number an operand folds to, with a logical counting as its `0`/`1` just like R would coerce it */
function numeric(node: RNodeWithParent, args: BuiltInEvalHandlerArgs): Operand | undefined {
	const value = unliftRValue(Resolve.toValue(node, args));
	if(typeof value === 'boolean') {
		return Number(value);
	} else if(isRNumberValue(value)) {
		return value.complexNumber ? undefined : value.num;
	}
	/* a vector folds elementwise, so it only counts when every element is a plain number */
	if(!Array.isArray(value) || value.length === 0) {
		return undefined;
	}
	const nums = value.map(e => isRNumberValue(e) && !e.complexNumber ? e.num : undefined);
	return nums.every(n => n !== undefined) ? nums : undefined;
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
		if(value === undefined || !Number.isFinite(value)) {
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
	const operands: Operand[] = [];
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
	const folded = apply(fn.fold, operands);
	if(typeof folded === 'number') {
		return Number.isFinite(folded) ? intervalFrom(folded, folded) : Top;
	}
	/* a number is an exact interval everywhere else in the solver, so the elements are lifted the same way */
	return folded === undefined ? Top : vectorFrom(folded.map(n => intervalFrom(n, n)));
}


/** A bound of the values a draw takes: a number, or the parameter giving it with the default R uses without it. */
type DrawBound = number | { readonly param: string, readonly default?: number };

/**
 * The values one random draw of a distribution can take, by the parameters R declares for it (see `?Distributions`).
 * Teaching flowR one more is a line here plus the `evalHandler` `eval:random-draw` in the built-in configuration.
 */
export interface RandomDraw {
	/** the parameter names, in the order R declares them, the first being the number of draws */
	readonly params: readonly string[]
	readonly lower:  DrawBound
	readonly upper:  DrawBound
}

/** the distributions whose draws flowR bounds, all of them within closed bounds (a draw of `runif` never is one of its bounds) */
export const RandomDraws = {
	runif:     { params: ['n', 'min', 'max'], lower: { param: 'min', default: 0 }, upper: { param: 'max', default: 1 } },
	rbeta:     { params: ['n', 'shape1', 'shape2', 'ncp'], lower: 0, upper: 1 },
	rbinom:    { params: ['n', 'size', 'prob'], lower: 0, upper: { param: 'size' } },
	rpois:     { params: ['n', 'lambda'], lower: 0, upper: Infinity },
	rexp:      { params: ['n', 'rate'], lower: 0, upper: Infinity },
	rgamma:    { params: ['n', 'shape', 'rate', 'scale'], lower: 0, upper: Infinity },
	rchisq:    { params: ['n', 'df', 'ncp'], lower: 0, upper: Infinity },
	rgeom:     { params: ['n', 'prob'], lower: 0, upper: Infinity },
	rnbinom:   { params: ['n', 'size', 'prob', 'mu'], lower: 0, upper: Infinity },
	rweibull:  { params: ['n', 'shape', 'scale'], lower: 0, upper: Infinity },
	rlnorm:    { params: ['n', 'meanlog', 'sdlog'], lower: 0, upper: Infinity },
	rf:        { params: ['n', 'df1', 'df2', 'ncp'], lower: 0, upper: Infinity },
	rsignrank: { params: ['nn', 'n'], lower: 0, upper: Infinity },
	rwilcox:   { params: ['nn', 'm', 'n'], lower: 0, upper: Infinity }
} as const satisfies Record<string, RandomDraw>;

/**
 * Resolves a single random draw (`runif(1)`, `rbinom(1, 5, 0.5)`) to the interval of the values it can take, so that a
 * comparison no draw passes (`runif(1) > 2`) folds. More than one draw, or a bound that does not resolve, stays `Top`.
 */
export function resolveAsRandomDraw(this: void, args: BuiltInEvalHandlerArgs): Value {
	const name = calledName(args.node);
	const draw = name === undefined ? undefined : RandomDraws[name as keyof typeof RandomDraws] as RandomDraw | undefined;
	const nodes = draw === undefined ? undefined : matchCallArguments(args.node, draw.params as BrandedIdentifier[]) as (RNodeWithParent | undefined)[] | undefined;
	if(draw === undefined || nodes === undefined || nodes[0] === undefined || numeric(nodes[0], args) !== 1) {
		return Top;
	}
	const bound = (b: DrawBound): number | undefined => {
		if(typeof b === 'number') {
			return b;
		}
		const node = nodes[draw.params.indexOf(b.param)];
		const value = node === undefined ? b.default : numeric(node, args);
		return typeof value === 'number' ? value : undefined;
	};
	const [lower, upper] = [bound(draw.lower), bound(draw.upper)];
	return lower === undefined || upper === undefined || Number.isNaN(lower) || Number.isNaN(upper) || lower > upper ? Top : intervalFrom(lower, upper);
}
