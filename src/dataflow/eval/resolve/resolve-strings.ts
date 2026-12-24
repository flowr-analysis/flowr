import { type RNamedFunctionCall, RFunctionCall } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import type { RNode } from '../../../r-bridge/lang-4.x/ast/model/model';
import type { ParentInformation } from '../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import type { NodeId } from '../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import type { BuiltInEvalHandlerArgs } from '../../environments/built-in';
import { Identifier, PkgName } from '../../environments/identifier';
import { isValue, RValue, Top, type Value } from '../values/r-value';
import { setOf } from '../values/sets/set-constants';
import { stringFrom } from '../values/string/string-constants';
import { vectorFrom } from '../values/vectors/vector-constants';
import { intervalFromValues } from '../values/intervals/interval-constants';
import { getScalarFromInteger } from '../values/scalar/scalar-constants';
import { RArgument } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { RSymbol } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import { isNotUndefined } from '../../../util/assert';
import { matchCallArguments } from './match-arguments';
import { NodeValue } from './node-value';
import { Resolve } from '../../environments/resolve-helper';
import { AmbientStateName } from '../../environments/ambient-state-name';
import { Record } from '../../../util/record';
import { substituteAsR } from '../../../util/r-regex';
import type { RNumberValue } from '../../../r-bridge/lang-4.x/convert-values';

/** everything after the last separator, with trailing separators dropped first (`a/b/` is `b`, `/` is the empty string) */
function basename(path: string): string {
	const trimmed = path.replace(/\/+$/, '');
	return trimmed.slice(trimmed.lastIndexOf('/') + 1);
}

/** everything before the last separator, `.` if there is none and `/` if only the root remains */
function dirname(path: string): string {
	if(path === '') {
		return '';
	}
	const trimmed = path.length > 1 ? path.replace(/(?<=.)\/+$/, '') : path;
	const cut = trimmed.lastIndexOf('/');
	if(cut < 0) {
		return '.';
	}
	const head = trimmed.slice(0, cut).replace(/\/+$/, '');
	return head === '' ? '/' : head;
}

/**
 * One entry of the {@link StringFns} registry: the parameters R declares, in order, and how to fold them.
 *
 * `fold` receives them in that order, so a parameter R gives a default is an optional parameter of `fold`,
 * and a `...` parameter arrives as the array of everything it collected. Whatever `fold` cannot answer it
 * returns `undefined` for, which keeps the call `Top`.
 */
export interface StringFn {
	/** the package declaring it, so another package's function of that name does not fold */
	readonly pkg:       PkgName;
	/** the parameter names, in the order R declares them; `...` collects the arguments naming no other parameter */
	readonly params:    readonly string[];
	/** what a parameter R gives a default stands for, so `paste(a, b)` folds like `paste(a, b, sep = ' ')` */
	readonly defaults?: Readonly<Record<string, string>>;
	/** parameters a call may supply that change nothing for a single string, like `paste`'s `collapse`, see {@link collapseOf} */
	readonly ignored?:  readonly string[];
	/** parameters R takes only the first element of, so a vector handed to one keeps the call unknown */
	readonly single?:   readonly string[]
	/** the fold gets the values themselves instead of their text, as `%.2f` needs the number */
	readonly typed?:    boolean
	/** the fold over the supplied arguments, in declaration order */
	/* a method, so each entry may type its own parameters */
	fold(...args: unknown[]): string | number | undefined;
}

/** a conversion of `sprintf`: its flags, its width, its precision, and its type */
const Conversion = /%([-+ 0]*)(\d*)(?:\.(\d*))?([a-zA-Z%])/g;

/** the number with `digits` decimals, `undefined` for a tie, which C rounds to even, and where JavaScript turns to exponents */
function withDecimals(num: number, digits: number): string | undefined {
	const beyond = Math.abs(num).toFixed(100).split('.')[1]?.slice(digits);
	return beyond === undefined || digits > 15 || /^50*$/.test(beyond) ? undefined : (Object.is(num, -0) ? '-' : '') + num.toFixed(digits);
}

/** what one conversion of `sprintf` makes of the value before it is padded, `undefined` if R refuses it or flowR does not know it */
function convert(type: string, precision: string | undefined, value: Value): string | undefined {
	if(type === 's') {
		const text = valueAsString(value, true);
		/* R counts bytes for the width once it cuts the text */
		return precision === undefined || text === undefined ? text : /^[\0-\x7F]*$/.test(text) ? text.slice(0, Number(precision)) : undefined;
	}
	const num = RValue.numberOf(value) ?? (value.type === 'logical' && typeof value.value === 'boolean' ? Number(value.value) : undefined);
	if(num === undefined || !Number.isFinite(num)) {
		return undefined;
	} else if(type === 'f') {
		return withDecimals(num, Number(precision ?? 6));
	}
	return (type === 'd' || type === 'i') && precision === undefined && Number.isInteger(num) && Math.abs(num) < 2 ** 31 ? num.toFixed(0) : undefined;
}

/** `sprintf` with the conversions {@link convert} knows and one argument for each, `undefined` for anything else (`%e`, `%*d`, `%2$s`) */
function format(fmt: string | undefined, parts: readonly Value[]): string | undefined {
	if(fmt === undefined) {
		return undefined;
	}
	let next = 0;
	let failed = fmt.replaceAll(Conversion, '').includes('%');
	const formatted = fmt.replaceAll(Conversion, (whole: string, flags: string, width: string, precision: string | undefined, type: string) => {
		if(whole === '%%') {
			return '%';
		}
		const part = parts[next++];
		const text = part && convert(type, precision, part);
		if(text === undefined) {
			failed = true;
			return '';
		}
		const isNumber = type !== 's';
		const sign = !isNumber || text.startsWith('-') ? '' : flags.includes('+') ? '+' : flags.includes(' ') ? ' ' : '';
		const missing = Math.max(0, Number(width) - [...text].length - sign.length);
		if(flags.includes('-')) {
			return sign + text + ' '.repeat(missing);
		}
		return isNumber && flags.includes('0') ? (sign + text).replace(/^[-+ ]?/, s => s + '0'.repeat(missing)) : ' '.repeat(missing) + sign + text;
	});
	return failed || next !== parts.length ? undefined : formatted;
}

/** `sub` and `gsub`, see {@link substituteAsR} */
function substitution(all: boolean): StringFn {
	const isTrue = (flag: string) => flag === 'TRUE';
	return {
		pkg:      PkgName.Base,
		params:   ['pattern', 'replacement', 'x', 'ignore.case', 'perl', 'fixed'],
		defaults: { 'ignore.case': 'FALSE', perl: 'FALSE', fixed: 'FALSE' },
		ignored:  ['useBytes'],
		single:   ['pattern', 'replacement', 'ignore.case', 'perl', 'fixed'],
		fold:     (pattern: string, replacement: string, x: string, ignoreCase: string, perl: string, fixed: string) =>
			substituteAsR(x, pattern, replacement, { all, ignoreCase: isTrue(ignoreCase), perl: isTrue(perl), fixed: isTrue(fixed) })
	};
}

/**
 * Every string built-in the value solver folds, the joining ones included: `paste` is an entry like `toupper`
 * is, and both are reached through {@link resolveAsStringFn}. Teaching flowR one more is a line here plus the
 * matching `evalHandler` in the built-in configuration -- a test checks that the two agree.
 *
 * An entry with a `...` parameter joins what it collected, which is why its separator is just another
 * parameter with a default. The rest take a fixed number of arguments under the names R documents.
 */
export const StringFns = {
	/* the joining calls, `paste0` has no separator, so a `sep` is one more part */
	paste:       { pkg: PkgName.Base, params: ['...', 'sep'], defaults: { sep: ' ' }, ignored: ['collapse', 'recycle0'], fold: (parts: string[], sep: string) => parts.join(sep) },
	paste0:      { pkg: PkgName.Base, params: ['...'], ignored: ['collapse', 'recycle0'], fold: (parts: string[]) => parts.join('') },
	'file.path': { pkg: PkgName.Base, params: ['...', 'fsep'], defaults: { fsep: '/' }, fold: (parts: string[], fsep: string) => parts.join(fsep) },
	sprintf:     { pkg: PkgName.Base, params: ['fmt', '...'], typed: true, fold: (fmt: Value, parts: Value[]) => format(RValue.stringOf(fmt), parts) },
	/* the project root stays implicit, so the fold yields the path below it */
	here:        { pkg: PkgName.Here, params: ['...'], fold: (parts: string[]) => parts.length > 0 ? parts.join('/') : '.' },
	/* the path splits, which only ever treat `/` as a separator, so a Windows path keeps its non-`\` parts */
	basename:    { pkg: PkgName.Base, params: ['path'], fold: basename },
	dirname:     { pkg: PkgName.Base, params: ['path'], fold: dirname },
	/* whole-string transformations */
	toupper:     { pkg: PkgName.Base, params: ['x'], fold: (s: string) => s.toUpperCase() },
	tolower:     { pkg: PkgName.Base, params: ['x'], fold: (s: string) => s.toLowerCase() },
	trimws:      { pkg: PkgName.Base, params: ['x'], fold: (s: string) => s.trim() },
	sub:         substitution(false),
	gsub:        substitution(true),
	/** R counts characters, so we count code points rather than UTF-16 units */
	nchar:       { pkg: PkgName.Base, params: ['x'], fold: (s: string) => [...s].length }
} as const satisfies Record<string, StringFn>;

/**
 * Folds a named {@link StringFns} call to its result, resolving each argument with `resolveArg`. `undefined`
 * when the name is not one of them, an argument does not resolve, or the call does not match what the entry declares.
 */
function foldStringCall(this: void, node: RNamedFunctionCall<ParentInformation>, resolveArg: (arg: RNode<ParentInformation>, single: boolean) => Value | undefined): string | number | undefined {
	const known = Record.get<StringFn>(StringFns, Identifier.getName(node.functionName.content));
	if(known === undefined) {
		return undefined;
	}
	/* `dplyr::paste` is not `base::paste`; a bare call has already been resolved */
	const ns = Identifier.getNamespace(node.functionName.content);
	const matched = ns === undefined || ns === known.pkg ? matchCallArguments(node, known.params, known.ignored) : undefined;
	if(matched === undefined) {
		return undefined;
	}
	const args: unknown[] = [];
	for(const [at, slot] of matched.entries()) {
		const param = known.params[at];
		const given = (arg: RNode<ParentInformation>): Value | string | undefined => {
			const value = resolveArg(arg, known.single?.includes(param) ?? false);
			return known.typed || value === undefined ? value : valueAsString(value, true);
		};
		// an argument that *was* given but does not resolve leaves the result unknown, defaults do not apply
		const arg = Array.isArray(slot) ? (slot as readonly RNode<ParentInformation>[]).map(given) : slot === undefined ? Record.get(known.defaults, param) : given(slot as RNode<ParentInformation>);
		if(arg === undefined && slot === undefined) {
			break;   // the parameters R gives a default are the trailing ones, so the fold sees a shorter prefix
		} else if(arg === undefined || (Array.isArray(arg) && arg.includes(undefined))) {
			return undefined;
		}
		args.push(arg);
	}
	return args.length > 0 ? known.fold(...args) : undefined;
}

/** the string `as.character` turns the number into, of 15 digits and for a double (`1e+05`), but not an integer (`100000`), with an exponent if that is shorter */
function numberAsString(this: void, { num, markedAsInt }: RNumberValue): string | undefined {
	if(!Number.isFinite(num) || markedAsInt) {
		return Number.isFinite(num) ? String(num) : undefined;
	}
	const rounded = Number(num.toPrecision(15));
	const fixed = String(rounded);
	const scientific = rounded.toExponential().replace(/([+-])(\d)$/, '$10$2');
	return fixed.includes('e') || scientific.length < fixed.length ? scientific : fixed;
}

/** the string a single value stands for, coercing a number or logical like `as.character` does if `coerce` is set */
export function valueAsString(this: void, value: Value, coerce: boolean): string | undefined {
	const str = RValue.stringOf(value);
	if(str !== undefined || !coerce) {
		return str;
	}
	const num = RValue.scalarOf(value);
	if(num !== undefined) {
		return numberAsString(num);
	}
	if(value.type === 'logical' && isValue(value.value) && value.value !== 'maybe') {
		return value.value ? 'TRUE' : 'FALSE';
	}
	return undefined;
}

/** the states a call setting `options(scipen = )` writes, or one that may do so */
const SetsScipen: readonly AmbientStateName[] = [AmbientStateName.option('scipen'), AmbientStateName.unknownOption];

/** Whether `value` is a number R writes with an exponent (`1e+05`), unless `options(scipen = )` says otherwise, as it may here. */
export function hasOtherFormat(this: void, value: Value, { environment, graph }: BuiltInEvalHandlerArgs): boolean {
	if(RValue.numberOf(value) === undefined || !valueAsString(value, true)?.includes('e')) {
		return false;
	}
	return environment !== undefined ? SetsScipen.some(o => Resolve.byName(o, environment) !== undefined)
		: graph !== undefined && Array.from(graph.ambientAccessIds()).some(id => SetsScipen.some(o => graph.ambientAccessOf(id)?.writes.has(o)));
}

/** each value an argument may hold (e.g. the variable of a `for` loop) as its elements, several for a vector, `undefined` if it does not resolve */
function elementsOf(this: void, id: NodeId, against: BuiltInEvalHandlerArgs): readonly (readonly Value[])[] | undefined {
	const values = NodeValue.setOf(id, against)?.elements.map(e => e.type === 'vector' && isValue(e.elements) ? e.elements : [e]);
	return values === undefined || values.length === 0 || values.some(v => v.length === 0 || v.some(e => hasOtherFormat(e, against))) ? undefined : values;
}

/** how many strings a fold may yield, as `paste0(i, j)` of two long loops is no value worth listing */
const MaxFoldedStrings = 256;

/** what tells the values of the arguments apart: a name holds the same value wherever the call mentions it */
function pickKey(this: void, arg: RNode<ParentInformation>): NodeId | string {
	return RSymbol.is(arg) ? arg.lexeme : arg.info.id;
}

/** what `collapse` joins the strings of a vector with, `null` if it does not, `undefined` if that is not known */
function collapseOf(this: void, node: RNamedFunctionCall<ParentInformation>, args: BuiltInEvalHandlerArgs): string | null | undefined {
	const collapse = RArgument.findNamed(node.arguments, 'collapse')?.value;
	const value = collapse === undefined ? undefined : NodeValue.soleOf(collapse.info.id, args);
	return collapse === undefined || value?.type === 'null' ? null : value && RValue.stringOf(value);
}

/**
 * Every value a fold may yield for the values its arguments may hold, one for each combination of them, with the vectors among them
 * recycled as R does, `undefined` if an argument does not resolve to strings or there are too many combinations.
 * The values are resolved once, as the solver does not resolve a node again while it is still resolving the call.
 */
function foldAcrossValues(this: void, node: RNamedFunctionCall<ParentInformation>, args: BuiltInEvalHandlerArgs): (string | number)[][] | undefined {
	const options = new Map<NodeId | string, readonly (readonly Value[])[]>();
	const first = foldStringCall(node, (arg, single) => {
		const values = options.get(pickKey(arg)) ?? elementsOf(arg.info.id, args);
		if(values === undefined || (single && values.some(v => v.length > 1))) {
			return undefined;
		}
		options.set(pickKey(arg), values);
		return values[0][0];
	});
	if(first === undefined) {
		return undefined;
	}
	const longest = Math.max(1, ...options.values().map(o => Math.max(...o.map(v => v.length))));
	const collapse = longest === 1 ? null : collapseOf(node, args);
	if(collapse === undefined || options.values().reduce((n, o) => n * o.length, longest) > MaxFoldedStrings) {
		return undefined;
	}
	const keys = [...options.keys()];
	const pick = new Map<NodeId | string, readonly Value[]>();
	const results: (string | number)[][] = [];
	function enumerate(at: number): boolean {
		if(at === keys.length) {
			const length = Math.max(1, ...pick.values().map(v => v.length));
			const folded = Array.from({ length }, (_, i) => foldStringCall(node, arg => {
				const values = pick.get(pickKey(arg));
				return values?.[i % values.length];
			})).filter(isNotUndefined);
			results.push(collapse === null ? folded : [folded.join(collapse)]);
			return folded.length === length;
		}
		return options.get(keys[at])?.every(v => {
			pick.set(keys[at], v);
			return enumerate(at + 1);
		}) ?? false;
	}
	return enumerate(0) ? results : undefined;
}

/**
 * Resolves any call of a {@link StringFns} entry to a {@link Value}, with its arguments in any order R accepts:
 * a join like `paste0("cfg_", k)` or a transformation like `basename(p)` when what it is handed resolves
 * to constants (coercing a number or logical the way `as.character` would). A vector folds element by element, and `collapse` joins the result. Anything that does not resolve stays `Top`.
 */
export function resolveAsStringFn(this: void, args: BuiltInEvalHandlerArgs): Value {
	const node = args.node;
	if(!RFunctionCall.is(node) || !node.named) {
		return Top;
	}
	const folded = foldAcrossValues(node, args);
	if(folded === undefined) {
		return Top;
	}
	const asValue = (f: string | number): Value => typeof f === 'number' ? intervalFromValues(getScalarFromInteger(f, true)) : stringFrom(f);
	const values = folded.map(f => f.length === 1 ? asValue(f[0]) : vectorFrom(f.map(asValue)));
	return values.length === 1 ? values[0] : setOf(values);
}

