import type { RNodeWithParent } from '../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import { RFunctionCall } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { type BrandedIdentifier, Identifier } from '../../environments/identifier';
import { isRNumberValue, unliftRValue } from '../../../util/r-value';
import type { BuiltInEvalHandlerArgs } from '../../environments/built-in';
import { ValueLogicalFalse, ValueLogicalTrue } from '../values/logical/logical-constants';
import { isValue, Top, type Value } from '../values/r-value';
import { valueSetGuard } from '../values/general';
import { Resolve } from '../../environments/resolve-helper';
import { NodeValue } from './node-value';
import { RArgument } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { RBinaryOp } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-binary-op';
import { RExpressionList } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-expression-list';
import { RUnaryOp } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-unary-op';
import { RNumber } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-number';

/** the scalar an operand folds to, with a logical counting as its `0`/`1` just like R would coerce it */
function operand(node: RNodeWithParent, args: BuiltInEvalHandlerArgs): number | string | undefined {
	const value = unliftRValue(Resolve.toValue(node, args));
	if(typeof value === 'boolean') {
		return Number(value);
	} else if(isRNumberValue(value)) {
		return value.complexNumber ? undefined : value.num;
	}
	return typeof value === 'object' && value !== null && 'str' in value ? value.str : undefined;
}

/** as a condition, R takes any non-zero number for `TRUE`; `NA`, strings, and everything else do not fold */
function asLogical(node: RNodeWithParent, args: BuiltInEvalHandlerArgs): boolean | undefined {
	const value = operand(node, args);
	return typeof value === 'number' && !Number.isNaN(value) ? value !== 0 : undefined;
}

/** the operands of a binary operator and its entry in `ops`, with R presenting the `%.%` ones as an infix call */
function binary<T>(node: RNodeWithParent, ops: Record<BrandedIdentifier, T>): { op: T, lhs: RNodeWithParent, rhs: RNodeWithParent } | undefined {
	let name: BrandedIdentifier, lhs: RNodeWithParent | undefined, rhs: RNodeWithParent | undefined;
	if(RBinaryOp.is(node)) {
		[name, lhs, rhs] = [node.operator, node.lhs, node.rhs];
	} else if(RFunctionCall.isNamed(node) && node.arguments.length === 2) {
		const [l, r] = node.arguments;
		name = Identifier.getName(node.functionName.content);
		/* a named argument may swap the operands, as in `` `-`(e2 = 1, e1 = 5) ``, so we only take positional ones */
		[lhs, rhs] = [RArgument.isEmpty(l) || l.name ? undefined : l.value, RArgument.isEmpty(r) || r.name ? undefined : r.value];
	} else {
		return undefined;
	}
	const op = ops[name] as T | undefined;
	return op === undefined || lhs === undefined || rhs === undefined ? undefined : { op, lhs, rhs };
}

function logicalValue(value: boolean): Value {
	return value ? ValueLogicalTrue : ValueLogicalFalse;
}

/** `strings` marks the operators that also fold for two strings; the ordering ones do not, as R compares them by locale collation */
export const ComparisonOps = {
	'==': { apply: (a: number | string, b: number | string) => a === b, strings: true },
	'!=': { apply: (a: number | string, b: number | string) => a !== b, strings: true },
	'<':  { apply: (a: number | string, b: number | string) => a < b, strings: false },
	'>':  { apply: (a: number | string, b: number | string) => a > b, strings: false },
	'<=': { apply: (a: number | string, b: number | string) => a <= b, strings: false },
	'>=': { apply: (a: number | string, b: number | string) => a >= b, strings: false }
} as const satisfies Record<string, { apply: (a: number | string, b: number | string) => boolean, strings: boolean }>;

/**
 * Resolves a comparison operator on two scalars of the same kind to a {@link Value} logical, with a logical counting as
 * its `0`/`1`. Operands of different kinds stay Top, as R would coerce them to a common type first.
 */
export function resolveAsComparison(args: BuiltInEvalHandlerArgs): Value {
	const bin = binary(args.node, ComparisonOps);
	if(bin === undefined) {
		return Top;
	}
	const ranged = compareRanges(bin.op, rangeOf(bin.lhs, args), rangeOf(bin.rhs, args));
	if(ranged !== undefined) {
		return logicalValue(ranged);
	}
	const lhs = operand(bin.lhs, args);
	const rhs = operand(bin.rhs, args);
	if(lhs === undefined || rhs === undefined || typeof lhs !== typeof rhs || (typeof lhs === 'string' && !bin.op.strings)) {
		return Top;
	}
	return logicalValue(bin.op.apply(lhs, rhs));
}

/** the closed range of numbers an operand may hold, a number or a call of a random draw (see `resolveAsRandomDraw`), `undefined` for anything else */
function rangeOf(node: RNodeWithParent, args: BuiltInEvalHandlerArgs): readonly [number, number] | undefined {
	/* only a call draws: a name may hold a range for the rounds of a loop, which differ from one another */
	if(!RFunctionCall.is(node) && !RNumber.is(node)) {
		return undefined;
	}
	if(RNumber.is(node)) {
		return node.content.complexNumber || Number.isNaN(node.content.num) ? undefined : [node.content.num, node.content.num];
	}
	/* resolving a node blocks it for the rest of the fold, which still has to resolve it as an operand */
	const set = valueSetGuard(Resolve.toValue(node, { ...args, blocked: new Set(args.blocked) }));
	const value = set?.elements.length === 1 ? set.elements[0] : undefined;
	if(value === undefined || !isValue(value) || value.type !== 'interval') {
		return undefined;
	}
	const [start, end] = [value.start, value.end];
	if(!isValue(start) || !isValue(end) || !isValue(start.value) || !isValue(end.value) || start.value.complexNumber || end.value.complexNumber) {
		return undefined;
	}
	const [lo, hi] = [start.value.num, end.value.num];
	return Number.isNaN(lo) || Number.isNaN(hi) ? undefined : [lo, hi];
}

/**
 * A comparison of two ranges that holds for every pair of values in them, or for none, as `runif(1) > 2` holds for none.
 * The ranges count as closed, which may only leave a comparison undecided; one of two single numbers is left to the plain fold.
 */
function compareRanges(op: typeof ComparisonOps[keyof typeof ComparisonOps], lhs: readonly [number, number] | undefined, rhs: readonly [number, number] | undefined): boolean | undefined {
	if(lhs === undefined || rhs === undefined || (lhs[0] === lhs[1] && rhs[0] === rhs[1])) {
		return undefined;
	}
	const [always, never] = [op.apply(lhs[1], rhs[0]) && op.apply(lhs[0], rhs[1]), !op.apply(lhs[0], rhs[1]) && !op.apply(lhs[1], rhs[0])];
	if(op === ComparisonOps['=='] || op === ComparisonOps['!=']) {
		const apart = lhs[1] < rhs[0] || rhs[1] < lhs[0];
		return apart ? op === ComparisonOps['!='] : undefined;
	}
	return always ? true : never ? false : undefined;
}

/** `decidedBy` is the lhs that fixes the result of the short-circuiting `&&`/`||` on its own; `&`/`|` vectorize, so they need both sides */
export const LogicalOps = {
	'&&': { apply: (a: boolean, b: boolean) => a && b, decidedBy: false },
	'||': { apply: (a: boolean, b: boolean) => a || b, decidedBy: true },
	'&':  { apply: (a: boolean, b: boolean) => a && b, decidedBy: undefined },
	'|':  { apply: (a: boolean, b: boolean) => a || b, decidedBy: undefined }
} as const satisfies Record<string, { apply: (a: boolean, b: boolean) => boolean, decidedBy: boolean | undefined }>;

/**
 * Resolves the unary `!` and the binary {@link LogicalOps} on scalar logicals to a {@link Value} logical.
 * `NA` and any operand that does not fold keep the result Top, unless the lhs alone already decides it.
 */
export function resolveAsLogical(args: BuiltInEvalHandlerArgs): Value {
	const node = args.node;
	if(RUnaryOp.is(node)) {
		const value = node.operator === '!' ? asLogical(node.operand, args) : undefined;
		return value === undefined ? Top : logicalValue(!value);
	}
	const bin = binary(node, LogicalOps);
	const lhs = bin === undefined ? undefined : asLogical(bin.lhs, args);
	if(bin === undefined || lhs === undefined) {
		return Top;
	} else if(lhs === bin.op.decidedBy) {
		return logicalValue(lhs);
	}
	const rhs = asLogical(bin.rhs, args);
	return rhs === undefined ? Top : logicalValue(bin.op.apply(lhs, rhs));
}

/**
 * Resolves `(x)` and `{ ...; x }` to the {@link Value} of `x`. A grouping has the value of the expression it
 * wraps and a block the value of its last expression, so both fold like that expression itself.
 */
export function resolveAsGroup(args: BuiltInEvalHandlerArgs): Value {
	const node = args.node;
	const last = RExpressionList.is(node) ? node.children.at(-1) : undefined;
	if(last === undefined) {
		return Top;
	}
	/* unwrap the set again, as the caller of a handler wraps the returned value in one */
	return NodeValue.sole(valueSetGuard(Resolve.toValue(last, args))) ?? Top;
}
