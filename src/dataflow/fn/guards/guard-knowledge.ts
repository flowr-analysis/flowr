import { type BrandedIdentifier, Identifier } from '../../environments/identifier';
import type { BuiltInDefinitions } from '../../environments/built-in-config';
import { DefaultBuiltinConfig } from '../../environments/default-builtin-config';
import { AnyType, RValueType, type GuardFacts, type GuardFactsLookup, type RCondition, type RFailure, type RRecycling, type RValueTypes, type RVersions } from '../../environments/guard-facts';
import { compareRVersions } from '../../../util/r-version-order';
import { RBaseGuardsVersion } from '../../../data/r-base-guards.generated';
import { GuardFn, GuardTerm, type GuardCall } from './guard-term';
import type { ReadOnlyFlowrAnalyzerContext } from '../../../project/context/flowr-analyzer-context';
import { CacheScope, GlobalCaches } from '../../../util/global-caches';

const { Null, Logical, Integer, Double, Complex, Character, Raw, List, Pairlist, Function: Fn, Environment, Symbol, Language, Expression, Other } = RValueType;

/** The names of the types, in the order of their bits, as `typeof` spells them. */
const TypeNames: readonly (readonly [RValueType, string])[] = [
	[Null, 'NULL'], [Logical, 'logical'], [Integer, 'integer'], [Double, 'double'], [Complex, 'complex'], [Character, 'character'],
	[Raw, 'raw'], [List, 'list'], [Pairlist, 'pairlist'], [Fn, 'function'], [Environment, 'environment'], [Symbol, 'symbol'],
	[Language, 'language'], [Expression, 'expression'], [Other, 'other']
];

/** The names of the given types, see {@link TypeNames}. */
export function typeNames(this: void, types: RValueTypes): string[] {
	return TypeNames.filter(([bit]) => (types & bit) !== 0).map(([, name]) => name);
}

/** The types of the given names, see {@link TypeNames}, any for a name that is no type. */
export function typeBitsOf(this: void, names: readonly string[]): RValueTypes {
	return names.reduce((bits, name) => bits | (TypeNames.find(([, n]) => n === name)?.[0] ?? AnyType), 0);
}

/** Whether the R version is one of the given ones. */
export function holdsIn(this: void, { since, until }: RVersions, version: string): boolean {
	return (since === undefined || compareRVersions(version, since) >= 0) && (until === undefined || compareRVersions(version, until) < 0);
}

/** The facts as they hold in the given R version. */
function factsIn(this: void, { changed, ...facts }: GuardFacts, version: string): GuardFacts {
	const merged = (changed ?? []).filter(c => holdsIn(c, version)).reduce<GuardFacts>((acc, c) => ({ ...acc, ...c.facts }), facts);
	const asks = merged.asks === undefined ? undefined : Object.fromEntries(Object.entries(merged.asks).map(([formal, failures]) => [formal, failures.filter(f => holdsIn(f, version))]));
	const recycles = merged.recycles?.filter(r => holdsIn(r, version));
	return { ...merged, ...(asks === undefined ? {} : { asks }), ...(recycles === undefined ? {} : { recycles }) };
}

/** The classes S3 dispatch sees for a value without a class attribute, as `.class2` names them, beyond `default`. */
export const ImplicitClasses: readonly string[] = ['matrix', 'array', 'integer', 'double', 'numeric', 'complex', 'character', 'logical', 'raw', 'list', 'function', 'NULL', 'environment', 'name', 'call', '(', '{', 'if', 'for', 'while', '<-', '=', 'expression', 'pairlist', 'externalptr', 'weakref', 'bytecode'];

/** What the given built-in definitions state of guards in the given R version, by the bare name of a function. */
export function guardFactsIn(this: void, definitions: BuiltInDefinitions, version: string = RBaseGuardsVersion): GuardFactsLookup {
	const known = new Map<BrandedIdentifier, GuardFacts>();
	for(const definition of definitions) {
		if(definition.type !== 'constant') {
			for(const [name, facts] of Object.entries(definition.config?.guards ?? {})) {
				known.set(Identifier.getName(name), factsIn(facts, version));
			}
		}
	}
	return name => known.get(name);
}

/** per R version asked for */
const defaultFacts = GlobalCaches.map<string, GuardFactsLookup>('default-guard-facts', CacheScope.Process, 32);

/** What the default built-in definitions state of guards, by default in the R version the guards of the base packages were read off. */
export function defaultGuardFacts(this: void, version: string = RBaseGuardsVersion): GuardFactsLookup {
	let facts = defaultFacts.get(version);
	if(facts === undefined) {
		facts = guardFactsIn(DefaultBuiltinConfig, version);
		defaultFacts.set(version, facts);
	}
	return facts;
}

/** The facts the built-in definitions of `ctx` state in the R version it analyzes for, else the default ones. */
export function guardFactsOf(this: void, ctx: ReadOnlyFlowrAnalyzerContext | undefined): GuardFactsLookup {
	return ctx === undefined ? defaultGuardFacts() : guardFactsIn(ctx.env.builtInDefinitions, ctx.rVersionKnown ? ctx.resolvedRVersion : undefined);
}

/** Whether the function is stated to do nothing but compute a value. */
export function onlyComputesBy(this: void, facts: GuardFacts | undefined): boolean {
	return facts !== undefined && (facts.computes === true || facts.predicate !== undefined || facts.measures !== undefined || facts.check !== undefined);
}

const is = (fn: BrandedIdentifier, of: GuardTerm): GuardTerm => GuardTerm.known(fn, of);

/** The name of a function as a string in R, for `exists`. */
function exists(this: void, of: GuardTerm): GuardTerm {
	return { kind: 'call', fn: GuardFn.Exists, known: true, args: [{ value: of }, { name: 'mode', value: GuardTerm.string('function') }] };
}

/** Whether the term spells out a name at run time, like `paste0("f_", x)`. */
export function composesName(this: void, term: GuardTerm): boolean {
	return GuardTerm.isCall(term) && term.known === true && (term.fn === GuardFn.Paste0 || term.fn === GuardFn.Paste || term.fn === GuardFn.Sprintf);
}

/**
 * What it takes for `of` to be called, or to be handed to something calling it.
 * A name not bound to a function makes R look further for a function of that very name, so a function of the name `FUN` lets anything through.
 * When flowR knows of such a function, there is nothing to claim.
 */
export function callable(this: void, of: GuardTerm, resolves: (name: BrandedIdentifier) => boolean, byName = true): GuardTerm {
	if(composesName(of)) {
		return exists(of);
	} else if(of.kind !== 'formal') {
		return GuardTerm.True;
	} else if(resolves(of.name)) {
		return GuardTerm.True;
	}
	const own = exists(GuardTerm.string(String(of.name)));
	return byName ? GuardTerm.any(is(GuardFn.IsFunction, of), GuardTerm.all(is(GuardFn.IsCharacter, of), exists(of)), is('is.symbol', of), own)
		: GuardTerm.any(is(GuardFn.IsFunction, of), own);
}

/** The term of the value bound to a formal of the same call, `undefined` if flowR cannot state it. */
export type FormalTerms = (formal: BrandedIdentifier) => GuardTerm | undefined;

/** `reader(of)`, for a reader written `pkg::name` a call of the function of that package. */
function readerOf(this: void, reader: BrandedIdentifier, of: GuardTerm): GuardTerm {
	const at = reader.indexOf('::');
	return at < 0 ? is(reader, of) : { kind: 'call', fn: reader.slice(at + 2), pkg: reader.slice(0, at), known: true, args: [{ value: of }] };
}

/** `of` with each of the readers applied, the outermost first. */
function readOff(this: void, readers: readonly BrandedIdentifier[] | undefined, of: GuardTerm): GuardTerm {
	return (readers ?? []).reduceRight((inner, reader) => readerOf(reader, inner), of);
}

const number = (value: number): GuardTerm => ({ kind: 'constant', lexeme: String(value), value });

/**
 * What it takes for the values a call recycles by `recycling` not to make R fail, one condition per pair or per value, see {@link RRecycling}.
 * `values` are all the values the call hands to {@link RRecycling.among} for `divides`, which has to know the largest size, and any of them for the others;
 * `to` is what the call hands to {@link RRecycling.to}, if anything.
 */
export function recyclingConditions(this: void, recycling: RRecycling, values: readonly GuardTerm[], to: GuardTerm | undefined, resolves: (name: BrandedIdentifier) => boolean): GuardTerm[] {
	const { rule, skips } = recycling;
	const size = (of: GuardTerm) => readerOf(recycling.size, of);
	const skipped = (of: GuardTerm) => skips === undefined ? GuardTerm.False : conditionOn(skips, of, resolves, () => undefined);
	const eq = (a: GuardTerm, b: GuardTerm) => GuardTerm.known(GuardFn.Equal, a, b);
	const one = (of: GuardTerm) => eq(size(of), number(1));
	if(rule === 'single') {
		return values.map(v => GuardTerm.any(skipped(v), one(v)));
	} else if(rule === 'one' && to !== undefined) {
		/* R takes the first element of the size it is told, and recycles to no size for `NULL` */
		const [target, unsized] = to.kind === 'constant' ? [to, GuardTerm.False] : [GuardTerm.known(GuardFn.Index, to, number(1)), GuardTerm.known(GuardFn.IsNull, to)];
		return values.map(v => GuardTerm.any(skipped(v), unsized, eq(size(v), target), one(v)));
	} else if(rule === 'one') {
		return values.flatMap((a, at) => values.slice(at + 1).map(b => GuardTerm.any(skipped(a), skipped(b), eq(size(a), size(b)), one(a), one(b))));
	} else if(values.length < 2) {
		return [];
	}
	/* `divides`: a value of a size flowR cannot read leaves the largest size open */
	const open = values.map(skipped);
	const positive = (of: GuardTerm) => GuardTerm.known(GuardFn.Greater, size(of), number(0));
	const divides = (a: GuardTerm, b: GuardTerm) => eq(GuardTerm.known(GuardFn.Modulo, b, a), number(0));
	if(values.length === 2) {
		const [a, b] = values;
		return [GuardTerm.anyOf(open.concat(eq(size(a), size(b)), GuardTerm.all(positive(a), positive(b), GuardTerm.any(divides(size(a), size(b)), divides(size(b), size(a))))))];
	}
	const largest = GuardTerm.knownOf('max', values.map(size));
	return values.map(v => GuardTerm.anyOf(open.concat(eq(size(v), largest), GuardTerm.all(positive(v), divides(size(v), largest)))));
}

/**
 * The condition in terms of the value `of`, with `resolves` telling whether a function of the name is around, see {@link callable}, and `formals` the values of the other formals.
 * What speaks of a value flowR cannot state lets everything through, which `positive` tells apart from what a negation turns into the opposite.
 */
function conditionOn(this: void, condition: RCondition, of: GuardTerm, resolves: (name: BrandedIdentifier) => boolean, formals: FormalTerms, positive = true): GuardTerm {
	const unknown = positive ? GuardTerm.True : GuardTerm.False;
	if('is' in condition) {
		return readerOf(condition.is, condition.of === undefined ? of : readerOf(condition.of, of));
	} else if('not' in condition) {
		const inner = conditionOn(condition.not, of, resolves, formals, !positive);
		return GuardTerm.isTrue(inner) ? GuardTerm.False : GuardTerm.isFalse(inner) ? GuardTerm.True : GuardTerm.known(GuardFn.Not, inner);
	} else if('any' in condition) {
		return GuardTerm.anyOf(condition.any.map(c => conditionOn(c, of, resolves, formals, positive)));
	} else if('all' in condition) {
		return GuardTerm.allOf(condition.all.map(c => conditionOn(c, of, resolves, formals, positive)));
	} else if('length' in condition) {
		return GuardTerm.known(condition.length, is(GuardFn.Length, of), { kind: 'constant', lexeme: String(condition.to), value: condition.to });
	} else if('on' in condition) {
		const other = formals(condition.on);
		return other === undefined ? unknown : conditionOn(condition.holds, other, resolves, formals, positive);
	} else if('compare' in condition) {
		const { to } = condition;
		const right = typeof to === 'number' ? { kind: 'constant', lexeme: String(to), value: to } as const
			: 'call' in to ? { kind: 'call', fn: to.call, known: true, args: [] } as const
				: formals(to.on);
		return right === undefined ? unknown : GuardTerm.known(condition.compare, readOff(condition.of, of), typeof to !== 'number' && 'on' in to ? readOff(to.of, right) : right);
	}
	return callable(of, resolves);
}

/** Whether the failure is about what can be applied, which also speaks of what is no formal, like a name spelled out at run time. */
export function asksCallable(this: void, { requires }: RFailure): boolean {
	return 'callable' in requires;
}

/** Whether the function applies what one of its formals holds. */
export function appliesFormal(this: void, facts: GuardFacts | undefined): boolean {
	return Object.values(facts?.asks ?? {}).some(failures => failures.some(asksCallable));
}

/** What it takes for `of` not to make R raise the failure, `other` being the second operand of an operator, which may bring a method of its own as well, and `formals` the values of the other formals of the call. */
export function passes(this: void, failure: RFailure, of: GuardTerm, resolves: (name: BrandedIdentifier) => boolean, other?: GuardTerm, formals: FormalTerms = () => undefined): GuardTerm {
	const condition = conditionOn(failure.requires, of, resolves, formals);
	const { when } = failure;
	const looked = when === undefined ? undefined : formals(when.of);
	/* what R does not look at then cannot fail, and without knowing whether it looks, nothing is asked */
	if(when !== undefined && looked === undefined) {
		return GuardTerm.True;
	}
	const unchecked = when === undefined || looked === undefined ? GuardTerm.False : conditionOn({ not: when.holds }, looked, resolves, formals);
	const classed = failure.dispatches ? [of].concat(other === undefined || other.kind === 'constant' ? [] : [other]) : [];
	return GuardTerm.anyOf([unchecked, condition].concat(classed.map(c => is(GuardFn.IsObject, c))));
}

/** What R says on the failure for the value `of`. */
export function messageFor(this: void, { message }: RFailure, of: GuardTerm): string {
	return message.replace('%s', GuardTerm.render(of));
}

/** `succeeds(call)`, see {@link GuardTerm}. */
export function succeeds(this: void, call: GuardCall): GuardTerm {
	return GuardTerm.known(GuardFn.Succeeds, call);
}

/** Whether `get(x)` for the name `x` is the same as `exists(x)`, to state it as such: only as long as it looks in the same place. */
export function getAsExists(this: void, call: GuardCall): GuardTerm {
	const others = call.args.slice(1);
	if(others.length === 0 || (others.length === 1 && others[0].name === 'mode')) {
		return { ...call, fn: GuardFn.Exists };
	}
	return succeeds(call);
}
