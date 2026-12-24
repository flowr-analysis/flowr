import type { SlicingCriterion, SlicingCriteria } from '../../../slicing/criterion/parse';
import { SliceDirection } from '../../../util/slice-direction';
import { type CommandCompletions, describeCompletion } from '../completion';
import type { FlowrConfig } from '../../../config';
import type { SliceQueryOptions } from '../../../queries/catalog/slice-query-options';
import type { ReplOutput } from '../commands/repl-main';
import { ColorEffect, Colors } from '../../../util/text/ansi';
import { uniqueArray } from '../../../util/collections/arrays';

/**
 * Splits `(criteria)flags` into its two parts, matching the closing bracket by depth: a criterion may well
 * carry brackets of its own (the `(file-regex)` suffix of e.g. `2@x(tmp/.*)`), so the first `)` is not it.
 * Returns `undefined` if the argument does not start with a bracket, or if that bracket is never closed.
 */
function splitCriteriaArgument(argument: string | undefined): { criteria: string, flags: string } | undefined {
	if(!argument?.startsWith('(')) {
		return undefined;
	}
	let depth = 0;
	for(let i = 0; i < argument.length; i++) {
		if(argument[i] === '(') {
			depth++;
		} else if(argument[i] === ')' && --depth === 0) {
			return { criteria: argument.slice(1, i), flags: argument.slice(i + 1) };
		}
	}
	return undefined;
}

function sliceFlagSuffix(argument: string | undefined): string {
	return splitCriteriaArgument(argument)?.flags ?? '';
}

/** A flag that may follow the closing bracket of a criteria argument. */
export interface SliceFlag {
	readonly flag:       string
	/** what the flag does, kept to a few words as it is offered as a completion */
	readonly describe:   string
	/** the flags this one only makes sense with one of, if any */
	readonly requires?:  readonly string[]
	/** the flags this one must not be combined with */
	readonly conflicts?: readonly string[]
}

/** the letter of every flag a criteria argument may end with, the one place they are spelled out */
export const SliceFlagLetter = {
	Forward:        'f',
	Removal:        'r',
	InlineSources:  'i',
	IncludeCallees: 'c',
	InlineFull:     'I',
	Banners:        'B'
} as const;
const { Forward, Removal, InlineSources, IncludeCallees, InlineFull, Banners } = SliceFlagLetter;

/** the flags every slicing query understands, see {@link sliceQueryOptionsParser} */
export const SharedSliceFlags = [
	{ flag: InlineSources, describe: 'inline sources', conflicts: [InlineFull] },
	{ flag: IncludeCallees, describe: 'include callees' },
	{ flag: InlineFull, describe: 'inline all files', conflicts: [InlineSources] },
	{ flag: Banners, describe: 'banners', requires: [InlineSources, InlineFull] }
] as const satisfies readonly SliceFlag[];

/** the flags of the `static-slice` query: a dice fixes both directions, so only it can be told to slice forward */
export const StaticSliceFlags = [
	{ flag: Forward, describe: 'slice forward', conflicts: [Removal] },
	{ flag: Removal, describe: 'removal slice', conflicts: [Forward] },
	...SharedSliceFlags
] as const satisfies readonly SliceFlag[];

/** Checks whether the given argument represents a slicing direction with an `f` suffix (in any flag order). */
export function sliceDirectionParser(argument: string): SliceDirection {
	return sliceFlagSuffix(argument).includes(Forward) ? SliceDirection.Forward : SliceDirection.Backward;
}

/** Whether the flag suffix of `argument` asks for the removal slice (`r`) rather than the slice. */
export function sliceRemovalParser(argument: string): boolean {
	return sliceFlagSuffix(argument).includes(Removal);
}

/**
 * The {@link SliceQueryOptions} the flag suffix of `argument` requests, see {@link SharedSliceFlags}.
 * An absent flag is left out entirely, so the default of the query applies.
 */
export function sliceQueryOptionsParser(argument: string): SliceQueryOptions {
	const flags = sliceFlagSuffix(argument);
	const inlining = flags.includes(Banners) ? 'banner' as const : true;
	return {
		...(flags.includes(InlineSources) ? { inlineSources: inlining } : {}),
		...(flags.includes(InlineFull) ? { inlineFull: inlining } : {}),
		...(flags.includes(IncludeCallees) ? { includeCallees: true } : {})
	};
}

/** the given flags and what they do, e.g. for a help text: `f (slice forward), B (banners, needs i or I)` */
export function describeSliceFlags(flags: readonly SliceFlag[]): string {
	return flags.map(f => `${f.flag} (${f.describe}${f.requires ? `, needs ${f.requires.join(' or ')}` : ''})`).join(', ');
}

function warn(output: ReplOutput, message: string): void {
	output.stderr(output.formatter.format(message, { color: Colors.Yellow, effect: ColorEffect.Foreground }));
}

/**
 * Warns about the flags of `argument` that `flags` does not know (a `f` on a dice, a typo, ...) or that
 * {@link SliceFlag#conflicts|conflict} with each other, as they are applied silently otherwise.
 */
export function warnAboutSliceFlags(output: ReplOutput, argument: string, flags: readonly SliceFlag[]): void {
	const given = uniqueArray(sliceFlagSuffix(argument));
	const known = new Map(flags.map(f => [f.flag, f]));
	const unknown = given.filter(f => !known.has(f));
	if(unknown.length > 0) {
		warn(output, `Ignoring unknown flag${unknown.length > 1 ? 's' : ''} ${unknown.map(f => `'${f}'`).join(', ')}. Known flags: ${describeSliceFlags(flags)}.`);
	}
	for(const [i, f] of given.entries()) {
		const clash = known.get(f)?.conflicts?.filter(c => given.indexOf(c) > i) ?? [];
		if(clash.length > 0) {
			warn(output, `The flag '${f}' cannot be combined with ${clash.map(c => `'${c}'`).join(', ')}, the latter wins.`);
		}
	}
}

/**
 * The R code of a query line, i.e. everything after the argument at `from`. The line is split at whitespace, so
 * unquoted code arrives as several parts and only re-joining them yields all of it.
 */
export function queryLineCode(line: readonly string[], from = 1): string | undefined {
	const code = line.slice(from).join(' ').trim();
	return code.length > 0 ? code : undefined;
}

/** Parses a single slicing criterion from the given argument. */
export function sliceCriterionParser(argument: string | undefined): SlicingCriterion | undefined {
	return splitCriteriaArgument(argument)?.criteria as SlicingCriterion | undefined;
}

/** Parses multiple slicing criteria from the given argument. */
export function sliceCriteriaParser(argument: string | undefined): SlicingCriteria | undefined {
	return splitCriteriaArgument(argument)?.criteria.split(';') as SlicingCriteria | undefined;
}

/** Last partial criterion fragment after the most recent `;` or after `(`. */
export function lastCriterionFragment(arg: string): string {
	return arg.slice(Math.max(arg.indexOf('(') + 1, arg.lastIndexOf(';') + 1));
}

/**
 * The completions for the flag suffix of `arg`: every flag that fits the ones it carries already, plus a
 * trailing space to move on to the code. Returns `undefined` while the criteria are still open.
 */
function sliceFlagCompletions(arg: string, flags: readonly SliceFlag[]): CommandCompletions | undefined {
	const split = splitCriteriaArgument(arg);
	if(!split) {
		return undefined;
	}
	const has = (flag: string) => {
		return split.flags.includes(flag);
	};
	const offered = flags.filter(f =>
		!has(f.flag)
		&& (f.requires === undefined || f.requires.some(has))
		&& !f.conflicts?.some(has)
	);
	return {
		completions: [...offered.map(f => arg + f.flag), arg + ' '],
		labels:      new Map([
			...offered.map(f => [arg + f.flag, describeCompletion(f.flag, f.describe)] as const),
			[arg + ' ', describeCompletion('<space>', 'then the code')] as const
		]),
		argumentPart: arg
	};
}

/**
 * Completes a criteria argument: `(`, then the flags once the bracket is closed (see {@link sliceFlagCompletions}), and within the bracket
 * `@` after the line of the `fragment` being typed, or what `close` offers once that criterion names a variable.
 */
export function completeCriteriaArgument(
	line: readonly string[], startingNewArg: boolean, flags: readonly SliceFlag[],
	fragmentOf: (arg: string) => string, close: (arg: string) => string
): CommandCompletions {
	if(line.length === 0) {
		return { completions: ['('] };
	}
	if(startingNewArg || line.length !== 1) {
		return { completions: [] };
	}
	const arg = line[0];
	const flagged = sliceFlagCompletions(arg, flags);
	if(flagged) {
		return flagged;
	}
	const fragment = fragmentOf(arg);
	if(/^\d+$/.test(fragment)) {
		return { completions: [`${arg}@`], argumentPart: arg };
	}
	if(/^\d+@\w+$/.test(fragment)) {
		return { completions: [close(arg)], argumentPart: arg };
	}
	return { completions: [] };
}

/**
 * Tab-completer for query arguments of the form `(line@var;line@var;...)`.
 * Guides the user step by step: `(` then digits then `@` then variable then `)`, then the flags.
 */
export function criteriaQueryCompleter(line: readonly string[], startingNewArg: boolean, _config: FlowrConfig): CommandCompletions {
	return completeCriteriaArgument(line, startingNewArg, StaticSliceFlags, lastCriterionFragment, arg => `${arg})`);
}

/**
 * Parses a dice argument of the form `(from1;from2->to1;to2)`.
 * Returns `{ from, to }` on success, or `undefined` if the argument is malformed.
 * Each side is a semicolon-separated list of slicing criteria; a single criterion needs no semicolon.
 */
export function diceCriteriaParser(argument: string | undefined): { from: SlicingCriteria; to: SlicingCriteria } | undefined {
	const inner = splitCriteriaArgument(argument)?.criteria;
	if(inner === undefined) {
		return undefined;
	}
	const arrowIdx = inner.indexOf('->');
	if(arrowIdx < 0) {
		return undefined;
	}
	const from = inner.slice(0, arrowIdx).split(';').filter(s => s.length > 0) as SlicingCriteria;
	const to   = inner.slice(arrowIdx + 2).split(';').filter(s => s.length > 0) as SlicingCriteria;
	if(from.length === 0 || to.length === 0) {
		return undefined;
	}
	return { from, to };
}
