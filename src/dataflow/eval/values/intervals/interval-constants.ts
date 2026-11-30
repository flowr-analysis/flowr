import type { RNumberValue } from '../../../../r-bridge/lang-4.x/convert-values';
import { type Lift, type Value, type ValueInterval, type ValueNumber, isBottom, isTop, isValue } from '../r-value';
import { getScalarFromInteger, liftScalar } from '../scalar/scalar-constants';

/**
 * An interval from `start` to `end`, both given as plain numbers or as R numbers.
 * @param start          - where the interval begins, and where it ends too if `end` is left out
 * @param startInclusive - whether `start` itself belongs to the interval
 * @param endInclusive   - whether `end` itself belongs to the interval
 */
export function intervalFrom(start: RNumberValue | number, end = start, startInclusive = true, endInclusive = true): ValueInterval {
	return intervalFromValues(
		typeof start === 'number' ? getScalarFromInteger(start) : liftScalar(start),
		typeof end === 'number' ? getScalarFromInteger(end) : liftScalar(end),
		startInclusive,
		endInclusive
	);
}

function shiftNum(v: Lift<ValueNumber>): ValueNumber {
	return isBottom(v) || isTop(v) ? liftScalar(v) : v;
}

/**
 * The same as {@link intervalFrom}, but from bounds that are already lifted values.
 * @param start          - where the interval begins, and where it ends too if `end` is left out
 * @param startInclusive - whether `start` itself belongs to the interval
 * @param endInclusive   - whether `end` itself belongs to the interval
 */
export function intervalFromValues(start: Lift<ValueNumber>, end = start, startInclusive = true, endInclusive = true): ValueInterval {
	return { type: 'interval', start: shiftNum(start), end: shiftNum(end), startInclusive, endInclusive };
}

/** The real bounds of an interval value (counting it as closed), `undefined` for any other value and for an unknown, complex, or `NaN` bound. */
export function intervalBounds(value: Value | undefined): readonly [number, number] | undefined {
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
