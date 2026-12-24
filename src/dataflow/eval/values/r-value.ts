import type { BrandedIdentifier } from '../../environments/identifier';
import type { RNumberValue, RStringValue } from '../../../r-bridge/lang-4.x/convert-values';
import { contentOf, stringFromLiteral, unescapeRString } from './string/string-constants';
import type { RLogicalValue } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-logical';
import { assertUnreachable, guard } from '../../../util/assert';
import { Top, Bottom } from '../../environments/built-in-kinds';
export { Top, Bottom } from '../../environments/built-in-kinds';

export type Lift<N> = N | typeof Top | typeof Bottom;
export type Unlift<N> = N extends typeof Top ? never : N extends typeof Bottom ? never : N;

export interface ValueInterval<Limit extends ValueNumber = ValueNumber> {
	type:           'interval'
	start:          Limit
	startInclusive: boolean
	end:            Limit
	endInclusive:   boolean
}

/** An R vector with either a known set of elements or a known domain. */
export interface ValueVector<Elements extends Lift<unknown[]> = Lift<Value[]>, Domain extends Lift<Value> = Lift<Value>> {
	type:          'vector'
	elements:      Elements
	/** if we do not know the amount of elements, we can still know the domain */
	elementDomain: Domain
}
/** describes the static case of we do not know which value */
export interface ValueSet<Elements extends Lift<unknown[]> = Lift<Value[]>> {
	type:     'set'
	elements: Elements
}
export interface ValueNumber<Num extends Lift<RNumberValue> = Lift<RNumberValue>> {
	type:  'number'
	value: Num
}
export interface ValueString<Str extends Lift<RStringValue> = Lift<RStringValue>> {
	type:  'string'
	value: Str
}
/** One element of a {@link ValueList}, `name` is `undefined` for an element without one (`list(1)`). */
export interface ValueListElement {
	readonly name:  BrandedIdentifier | undefined
	readonly value: Value
}
/** An R list with known elements in their order, each of which may still be unknown (`list(a = f(), b = 2)`). */
export interface ValueList {
	readonly type:     'list'
	readonly elements: readonly ValueListElement[]
}
export interface ValueNull {
	type: 'null'
}
export interface ValueFunctionDefinition {
	type: 'function-definition'
}
export interface ValueMissing {
	type: 'missing'
}
export type TernaryLogical = RLogicalValue | 'maybe';
export interface ValueLogical {
	type:  'logical'
	value: Lift<TernaryLogical>
}

export type Value = Lift<
        ValueInterval
		| ValueVector
		| ValueList
        | ValueSet
        | ValueNumber
        | ValueString
        | ValueLogical
		| ValueMissing
        | ValueFunctionDefinition
	    | ValueNull
>;
/** Checks whether the given value is the top value */
// @ts-expect-error -- this is a save cast
export function isTop<V extends Lift<unknown>>(value: V): value is typeof Top {
	return value === Top;
}
/** Checks whether the given value is the bottom value */
// @ts-expect-error -- this is a save cast
export function isBottom<V extends Lift<unknown>>(value: V): value is typeof Bottom {
	return value === Bottom;
}

/** Checks whether the given value is a proper value (neither top nor bottom) */
export function isValue<V extends Lift<unknown>>(value: V): value is Unlift<V> {
	return !isTop(value) && !isBottom(value);
}

/** Treat a value as unlifted value, throws if it is top or bottom. */
export function asValue<V extends Lift<unknown>>(value: V): Unlift<V> {
	guard(isValue(value), 'Expected a value, but got a top or bottom value');
	return value;
}

function tryStringifyBoTop<V extends Lift<unknown>>(
	value: V,
	otherwise: (v: Unlift<V>) => string,
	onTop = () => '⊤',
	onBottom = () => '⊥'
): string {
	if(isTop(value)) {
		return onTop();
	} else if(isBottom(value)) {
		return onBottom();
	} else {
		return otherwise(value as Unlift<V>);
	}
}

function stringifyRNumberSuffix(value: RNumberValue): string {
	let suffix = '';
	if(value.markedAsInt) {
		suffix += 'L';
	}
	if(value.complexNumber) {
		suffix += 'i';
	}
	// do something about iL even though it is impossible?
	return suffix;
}

function renderString(value: RStringValue): string {
	const quote = value.quotes;
	const raw = value.flag === 'raw';
	return raw ? `r${quote}(${value.str})${quote}` : `${quote}${JSON.stringify(value.str).slice(1, -1)}${quote}`;
}

/** A value as a human-readable string, dispatching on its type and answering for `Top` and `Bottom` as well. */
export function stringifyValue(value: Lift<Value>): string {
	return tryStringifyBoTop(value, v => {
		const t = v.type;
		switch(t) {
			case 'null':
				return 'NULL';
			case 'interval':
				return `${v.startInclusive ? '[' : '('}${stringifyValue(v.start)}, ${stringifyValue(v.end)}${v.endInclusive ? ']' : ')'}`;
			case 'vector':
				return tryStringifyBoTop(v.elements, e => {
					return `<${stringifyValue(v.elementDomain)}> c(${e.map(stringifyValue).join(',')})`;
				}, () => `⊤ (vector, ${stringifyValue(v.elementDomain)})`, () => `⊥ (vector, ${stringifyValue(v.elementDomain)})`);
			case 'list':
				return `list(${v.elements.map(e => e.name === undefined ? stringifyValue(e.value) : `${e.name} = ${stringifyValue(e.value)}`).join(', ')})`;
			case 'set':
				return tryStringifyBoTop(v.elements, e => {
					return e.length === 1 ? stringifyValue(e[0]) : `{ ${e.map(stringifyValue).join(',')} }`;
				}, () => '⊤ (set)', () => '⊥ (set)');
			case 'number':
				return tryStringifyBoTop(v.value,
					n => `${n.num}${stringifyRNumberSuffix(n)}`,
					() => '⊤ (number)', () => '⊥ (number)'
				);
			case 'string':
				return tryStringifyBoTop(v.value, renderString, () => '⊤ (string)', () => '⊥ (string)');
			case 'logical':
				return tryStringifyBoTop(v.value, l => l === 'maybe' ? 'maybe' : l ? 'TRUE' : 'FALSE',  () => '⊤ (logical)', () => '⊥ (logical)');
			case 'missing':
				return '(missing)';
			case 'function-definition':
				return 'fn-def';
			default:
				assertUnreachable(t);
		}
	});
}
/**
 * Reads the plain TS value a {@link Value} stands for, `undefined` whenever it stands for more than one, for none, or for another kind.
 * @helper values
 */
export const RValue = {
	name:            'RValue',
	/** What the escapes in the content of a string literal stand for; see {@link unescapeRString}. */
	unescapeString:  unescapeRString,
	/** What a string literal stands for, raw or not; see {@link contentOf}. */
	contentOf,
	/** The string a literal stands for, `undefined` when R would not accept it; see {@link stringFromLiteral}. */
	ofStringLiteral: stringFromLiteral,
	/** The number the value stands for, collapsing an interval that admits a single one. */
	numberOf(this: void, value: Value): number | undefined {
		if(value.type === 'number') {
			return isValue(value.value) && !value.value.complexNumber ? value.value.num : undefined;
		} else if(value.type === 'interval' && value.startInclusive && value.endInclusive) {
			const start = RValue.numberOf(value.start);
			return start !== undefined && start === RValue.numberOf(value.end) ? start : undefined;
		}
		return undefined;
	},
	/** The string the value stands for. */
	stringOf(this: void, value: Value): string | undefined {
		return value.type === 'string' && isValue(value.value) ? value.value.str : undefined;
	},
	/** The string `paste` turns the value into, `undefined` for the numbers R may round or write with an exponent (`100000` is `1e+05`). */
	pastedOf(this: void, value: Value): string | undefined {
		if(value.type === 'logical') {
			return typeof value.value === 'boolean' ? value.value ? 'TRUE' : 'FALSE' : undefined;
		}
		const num = RValue.numberOf(value);
		return num === undefined ? RValue.stringOf(value) : Number.isInteger(num) && Math.abs(num) < 1e5 ? String(num) : undefined;
	},
	/** The string, number, logical, or array of them the value stands for, as JSON shows it; `undefined` unless it stands for exactly one. */
	plainOf(this: void, value: Value): unknown {
		switch(value.type) {
			case 'string':
				return RValue.stringOf(value);
			case 'number':
			case 'interval':
				return RValue.numberOf(value);
			case 'logical':
				return typeof value.value === 'boolean' ? value.value : undefined;
			case 'set':
			case 'vector': {
				const elements = isValue(value.elements) ? value.elements.map(RValue.plainOf) : [undefined];
				if(elements.includes(undefined) || (value.type === 'set' && elements.length !== 1)) {
					return undefined;
				}
				return elements.length === 1 ? elements[0] : elements;
			}
			default:
				return undefined;
		}
	},
	/** The logical value R takes the value to be as a condition (`if`), `undefined` if it is none or not known. */
	truthOf(this: void, value: Value): boolean | undefined {
		if(value.type === 'vector') {
			return isValue(value.elements) && value.elements.length === 1 ? RValue.truthOf(value.elements[0]) : undefined;
		} else if(value.type === 'logical') {
			return typeof value.value === 'boolean' ? value.value : undefined;
		}
		const num = RValue.numberOf(value);
		return num === undefined || Number.isNaN(num) ? undefined : num !== 0;
	}
} as const;
