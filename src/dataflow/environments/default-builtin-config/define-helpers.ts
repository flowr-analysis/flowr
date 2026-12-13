import type { BuiltInConstantDefinition, BuiltInFunctionDefinition, BuiltInReplacementDefinition } from '../built-in-config';
import type { BuiltInProcessorMapper } from '../built-in';
import type { BrandedIdentifier, BrandedNamespace, Identifier, PkgName } from '../identifier';
import { ArgProp, type ArgProps, CallProp, type FnSig, SemanticCallTag } from '../built-in-props';
import { Forced, sig } from './shared-signatures';

type Processor = keyof typeof BuiltInProcessorMapper;
type FnConfig<P extends Processor> = NonNullable<BuiltInFunctionDefinition<P>['config']>;
type FnMore<P extends Processor> = Partial<Pick<BuiltInFunctionDefinition<P>, 'assumePrimitive' | 'overrides' | 'evalHandler' | 'operators'>>;

/** The definition models a primitive, available even in an empty environment (R's own list decides {@link CallProp.Primitive}). */
export const Primitive = { assumePrimitive: true } as const;
/** The definition replaces an earlier one of the same name, without it a test flags the duplicate. */
export const Overrides = { overrides: true } as const;

/** The `names` exported by `namespace`, e.g. `pkg(PkgName.Haven, 'read_sas')`. */
export function pkg(namespace: PkgName | BrandedNamespace, ...names: BrandedIdentifier[]): Identifier[] {
	return names.map(n => [n, namespace as BrandedNamespace]);
}

/** Marks the given names as exported by the `base` package. */
export const base = (...names: BrandedIdentifier[]): Identifier[] => pkg('base', ...names);
/** Marks the given names as exported by the `utils` package. */
export const utils = (...names: BrandedIdentifier[]): Identifier[] => pkg('utils', ...names);
/** Marks the given names as exported by the `stats` package. */
export const stats = (...names: BrandedIdentifier[]): Identifier[] => pkg('stats', ...names);
/** Marks the given names as exported by the `methods` package. */
export const methods = (...names: BrandedIdentifier[]): Identifier[] => pkg('methods', ...names);

/** A built-in function: its names, the processor handling its calls and that processor's configuration (a function without `sig` reads plain values). */
export function fn<P extends Processor>(names: readonly Identifier[], processor: P, config?: FnConfig<P>, more?: FnMore<P>): BuiltInFunctionDefinition<P> {
	return { type: 'function', names: names as Identifier[], processor, config, ...more };
}

/** A built-in constant like `TRUE`, with the value flowR assumes for it (`Top` if unknown). */
export function constant<T>(names: readonly Identifier[], value: T, more?: Pick<BuiltInConstantDefinition<T>, 'assumePrimitive' | 'overrides'>): BuiltInConstantDefinition<T> {
	return { type: 'constant', names: names as Identifier[], value, ...more };
}

/** Replacement functions like `names(x) <- v`, named by the getter and defined for each assignment suffix. */
export function replacement(names: readonly Identifier[], suffixes: BuiltInReplacementDefinition['suffixes'], config: BuiltInReplacementDefinition['config']): BuiltInReplacementDefinition {
	return { type: 'replacement', names: names as Identifier[], suffixes, config };
}

/** A package function reading the file its `arg` argument names. */
export function readsFile(arg: string): { libFn: true, tags: SemanticCallTag[], sig: FnSig } {
	return { libFn: true, tags: [SemanticCallTag.File, SemanticCallTag.Reads], sig: sig({ [arg]: Forced.Resource, '...': Forced.Value }) };
}

/** A package function invisibly writing `value` to the file its `arg` argument names. */
export function writesFile(arg: string, value = 'x'): { props: CallProp, libFn: true, tags: SemanticCallTag[], sig: FnSig } {
	return { props: CallProp.Invisible, libFn: true, tags: [SemanticCallTag.File, SemanticCallTag.Writes], sig: sig({ [value]: Forced.Value, [arg]: Forced.Resource, '...': Forced.Value }) };
}

/** A deprecated function flowR states nothing else about. */
export const Deprecated = { tags: [SemanticCallTag.Deprecated] };

/**
 * What a function of R states that runs those it is handed as `fns` (the first of them the one it is called for) with values of its own making.
 * @param formals - The formals in the order R declares them, as they tell which argument is which function
 * @param fns     - The formals taking a function
 * @param own     - How many arguments the function is called with before what the `...` hands on
 */
export function runs<const F extends BrandedIdentifier>(formals: readonly F[], [first, ...others]: readonly [F, ...F[]], own = 1) {
	return {
		indexOfFunction:        formals.indexOf(first),
		nameOfFunctionArgument: first,
		otherFunctions:         others,
		ownArguments:           own,
		unquoteFunction:        true,
		props:                  CallProp.MayPure,
		sig:                    formals.map((f): [string, ArgProps] => [String(f), f === first || others.includes(f) ? ArgProp.Callee : ArgProp.Value]) as FnSig
	};
}
