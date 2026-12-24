import { type RNamedFunctionCall, RFunctionCall } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import type { RNode } from '../../../r-bridge/lang-4.x/ast/model/model';
import type { ParentInformation } from '../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import type { NodeId } from '../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import type { BuiltInEvalHandlerArgs } from '../../environments/built-in';
import { type BrandedIdentifier, Identifier, PkgName } from '../../environments/identifier';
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
import { Record } from '../../../util/record';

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
	/** the fold over the supplied arguments, in declaration order */
	/* a method, so each entry may type its own parameters */
	fold(...args: unknown[]): string | number | undefined;
}

/** `sprintf` with only `%s`, `%d` (or `%i`) and `%%` in its format and one argument for each, `undefined` for anything else (a width, a precision, another conversion) */
function format(fmt: string, parts: readonly string[]): string | undefined {
	let next = 0;
	let failed = false;
	const formatted = fmt.replace(/%(.)/g, (_, conversion: string) => {
		if(conversion === '%') {
			return '%';
		}
		const part = parts[next++];
		failed ||= part === undefined || (conversion !== 's' && !(/[di]/.test(conversion) && /^-?\d+$/.test(part)));
		return part ?? '';
	});
	return failed || next !== parts.length || fmt.replaceAll('%%', '').endsWith('%') ? undefined : formatted;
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
	sprintf:     { pkg: PkgName.Base, params: ['fmt', '...'], fold: (fmt: string, parts: string[] = []) => format(fmt, parts) },
	/* the project root stays implicit, so the fold yields the path below it */
	here:        { pkg: PkgName.Here, params: ['...'], fold: (parts: string[]) => parts.length > 0 ? parts.join('/') : '.' },
	/* the path splits, which only ever treat `/` as a separator, so a Windows path keeps its non-`\` parts */
	basename:    { pkg: PkgName.Base, params: ['path'], fold: basename },
	dirname:     { pkg: PkgName.Base, params: ['path'], fold: dirname },
	/* whole-string transformations */
	toupper:     { pkg: PkgName.Base, params: ['x'], fold: (s: string) => s.toUpperCase() },
	tolower:     { pkg: PkgName.Base, params: ['x'], fold: (s: string) => s.toLowerCase() },
	trimws:      { pkg: PkgName.Base, params: ['x'], fold: (s: string) => s.trim() },
	/** R counts characters, so we count code points rather than UTF-16 units */
	nchar:       { pkg: PkgName.Base, params: ['x'], fold: (s: string) => [...s].length }
} as const satisfies Record<string, StringFn>;

/** the entries that join what they are handed, the ones a name at construction time may be built from */
export const PasteLikeCalls: ReadonlySet<BrandedIdentifier> =
	new Set(Object.entries(StringFns as Record<string, StringFn>).filter(([, fn]) => fn.params.includes('...')).map(([name]) => name));

/**
 * Folds a named {@link StringFns} call to its result, resolving each argument with `resolveArg`. `undefined`
 * when the name is not one of them, an argument does not resolve, or the call does not match what the entry
 * declares. Shared by the value solver ({@link resolveAsStringFn}) and construction-time name resolution.
 */
function foldStringCall<Info>(this: void, node: RNamedFunctionCall<Info>, resolveArg: (arg: RNode<Info>) => string | undefined): string | number | undefined {
	const known = StringFns[Identifier.getName(node.functionName.content) as keyof typeof StringFns] as StringFn | undefined;
	if(known === undefined) {
		return undefined;
	}
	/* `dplyr::paste` is not `base::paste`; a bare call has already been resolved */
	const ns = Identifier.getNamespace(node.functionName.content);
	if(ns !== undefined && ns !== known.pkg) {
		return undefined;
	}
	const matched = matchCallArguments(node, known.params, known.ignored);
	if(matched === undefined) {
		return undefined;
	}
	const args: (string | string[])[] = [];
	for(const [at, slot] of matched.entries()) {
		if(Array.isArray(slot)) {
			const parts = (slot as readonly RNode<Info>[]).map(resolveArg);
			if(parts.includes(undefined)) {
				return undefined;
			}
			args.push(parts as string[]);
			continue;
		}
		if(slot === undefined) {
			const fallback = Record.get(known.defaults, known.params[at]);
			if(fallback === undefined) {
				break;   // the parameters R gives a default are the trailing ones, so the fold sees a shorter prefix
			}
			args.push(fallback);
			continue;
		}
		// the argument *was* given, so failing to resolve it means we do not know the result, defaults do not apply
		const value = resolveArg(slot as RNode<Info>);
		if(value === undefined) {
			return undefined;
		}
		args.push(value);
	}
	return args.length > 0 ? known.fold(...args) : undefined;
}

/** the string `as.character` turns the number into, of 15 digits and with an exponent if that is shorter; `undefined` from `1e5` on, where a double (`1e+05`) and an integer (`100000`) differ */
function numberAsString(this: void, num: number): string | undefined {
	if(!Number.isFinite(num) || Math.abs(num) >= 1e5) {
		return undefined;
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
	const num = RValue.numberOf(value);
	if(num !== undefined) {
		return numberAsString(num);
	}
	if(value.type === 'logical' && isValue(value.value) && value.value !== 'maybe') {
		return value.value ? 'TRUE' : 'FALSE';
	}
	return undefined;
}

/** the strings of each value an argument may hold (e.g. the variable of a `for` loop), several for a vector, `undefined` if any of them is none */
function argAsStrings(this: void, id: NodeId, against: BuiltInEvalHandlerArgs, coerce: boolean): string[][] | undefined {
	const values = NodeValue.setOf(id, against)?.elements
		.map(e => (e.type === 'vector' && isValue(e.elements) ? e.elements : [e]).map(v => valueAsString(v, coerce)));
	return values === undefined || values.length === 0 || values.some(v => v.length === 0 || v.includes(undefined)) ? undefined : values as string[][];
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
function foldAcrossValues(this: void, node: RNamedFunctionCall<ParentInformation>, args: BuiltInEvalHandlerArgs, coerce: boolean): (string | number)[][] | undefined {
	const options = new Map<NodeId | string, string[][]>();
	let unresolved = false;
	const first = foldStringCall(node, arg => {
		const strings = options.get(pickKey(arg)) ?? argAsStrings(arg.info.id, args, coerce);
		if(strings === undefined) {
			unresolved = true;
			return undefined;
		}
		options.set(pickKey(arg), strings);
		return strings[0][0];
	});
	if(unresolved || first === undefined) {
		return undefined;
	}
	const longest = Math.max(1, ...options.values().map(o => Math.max(...o.map(v => v.length))));
	const collapse = longest === 1 ? null : collapseOf(node, args);
	if(collapse === undefined || options.values().reduce((n, o) => n * o.length, longest) > MaxFoldedStrings) {
		return undefined;
	}
	const keys = [...options.keys()];
	const pick = new Map<NodeId | string, string[]>();
	const results: (string | number)[][] = [];
	function enumerate(at: number): boolean {
		if(at === keys.length) {
			const length = Math.max(1, ...pick.values().map(v => v.length));
			const folded = Array.from({ length }, (_, i) => foldStringCall(node, arg => {
				const strings = pick.get(pickKey(arg));
				return strings?.[i % strings.length];
			})).filter(isNotUndefined);
			results.push(collapse === null ? folded : [folded.join(collapse)]);
			return folded.length === length;
		}
		return options.get(keys[at])?.every(s => {
			pick.set(keys[at], s);
			return enumerate(at + 1);
		}) ?? false;
	}
	return enumerate(0) ? results : undefined;
}

/**
 * Resolves any call of a {@link StringFns} entry to a {@link Value}, with its arguments in any order R accepts:
 * a join like `paste0("cfg_", k)` when every part resolves to a single string constant (coercing a joined
 * number or logical the way `as.character` would), and a transformation like `basename(p)` when its argument
 * does. A vector folds element by element, and `collapse` joins the result. Anything that does not resolve stays `Top`.
 */
export function resolveAsStringFn(this: void, args: BuiltInEvalHandlerArgs): Value {
	const node = args.node;
	if(!RFunctionCall.is(node) || !node.named) {
		return Top;
	}
	const joined = PasteLikeCalls.has(Identifier.getName(node.functionName.content));
	const folded = foldAcrossValues(node, args, joined);
	if(folded === undefined) {
		return Top;
	}
	const asValue = (f: string | number): Value => typeof f === 'number' ? intervalFromValues(getScalarFromInteger(f, true)) : stringFrom(f);
	const values = folded.map(f => f.length === 1 ? asValue(f[0]) : vectorFrom(f.map(asValue)));
	return values.length === 1 ? values[0] : setOf(values);
}

