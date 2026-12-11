import type { FlowrSearchLike } from '../search/flowr-search-builder';
import type { FlowrSearchElements } from '../search/flowr-search';
import type { MergeableRecord } from '../util/objects';
import type { GeneratorNames } from '../search/search-executor/search-generators';
import type { TransformerNames } from '../search/search-executor/search-transformer';
import type { ParentInformation } from '../r-bridge/lang-4.x/ast/model/processing/decorate';
import type { LintingRuleConfig, LintingRuleMetadata, LintingRuleNames, LintingRuleResult } from './linter-rules';
import type { AsyncOrSync, DeepPartial, DeepReadonly } from 'ts-essentials';
import type { LintingRuleTag } from './linter-tags';
import { SourceLocation } from '../util/range';
import type { FlowrAnalysisProvider } from '../project/flowr-analyzer';
import type { NodeId } from '../r-bridge/lang-4.x/ast/model/processing/node-id';
import { assertUnreachable, isNotUndefined } from '../util/assert';
import type { ReadOnlyFlowrAnalyzerContext } from '../project/context/flowr-analyzer-context';

export interface LinterRuleInformation<Config extends MergeableRecord = never> {
	/** Human-Readable name of the linting rule. */
	readonly name:             string;
	/**
	 * The default config for this linting rule, derived from the analyzer's context so that a rule reading
	 * flowR's built-ins answers for the ones the {@link FlowrConfig} actually registered.
	 * This config is combined with the user config when executing the rule.
	 */
	readonly defaultConfig:    (ctx: ReadOnlyFlowrAnalyzerContext) => NoInfer<DeepReadonly<Config>>;
	/** A short list of tags that describe and categorize the linting rule. */
	readonly tags:             readonly LintingRuleTag[];
	/** The linting rule's certainty in terms of the rule's calculations' precision and recall. */
	readonly certainty:        LintingRuleCertainty;
	/**
	 * A short description of the linting rule.
	 * This is used to display the rule in the UI and to provide a brief overview of what the rule does.
	 */
	readonly description:      string;
	/**
	 * Whether the rule runs when a linter query does not explicitly list any rules.
	 * Defaults to `true` when omitted. Set to `false` for noisy or heuristic rules
	 * that should only run when requested explicitly (an explicit rule list overrides this flag).
	 * @see {@link executeLinterQuery} - reads this flag to pick the default rule set
	 */
	readonly activeByDefault?: boolean;
	/**
	 * The version of the rule. A version lower than 1.0.0 is considered to denote an in-development or unstable rule.
	 * Version numbers should generally be increased according to the SemVer standard, with fixes to its behavior increasing the patch version, small behavior changes or default configuration changes increasing the minor version, and major behavior changes or non-backwards-compatible changes to its configuration object increasing the major version.
	 */
	readonly version:          string;
}

/**
 * The base interface for a linting rule, which contains all of its relevant settings.
 * The registry of valid linting rules is stored in {@link LintingRules}.
 */
export interface LintingRule<Result extends LintingResult, Metadata extends MergeableRecord = never, Config extends MergeableRecord = never, Info = ParentInformation, Elements extends FlowrSearchElements<Info> | never = FlowrSearchElements<Info>> {
	/**
	 * Creates a flowR search that will then be executed and whose results will be passed to {@link processSearchResult}.
	 * The analyzer the rule runs on is handed in as well, so a search built from flowR's built-ins can read the ones
	 * its {@link FlowrConfig} registered rather than the defaults.
	 * In the future, additional optimizations and transformations may be applied to the search between this function and {@link processSearchResult}.
	 * Note that, while the passed {@link FlowrAnalysisProvider} is non-readonly, adding additional files to it should be avoided, and it should be {@link FlowrAnalysisProvider.fork|forked} instead where possible.
	 */
	readonly createSearch:        (config: Config, data: FlowrAnalysisProvider) => FlowrSearchLike<Info, GeneratorNames, TransformerNames[], Elements>
	/**
	 * Processes the search results of the search created through {@link createSearch}.
	 * This function is expected to return the linting results from this rule for the given search, ie usually the given script file.
	 * Note that, while the passed {@link FlowrAnalysisProvider} is non-readonly, adding additional files to it should be avoided, and it should be {@link FlowrAnalysisProvider.fork|forked} instead where possible.
	 */
	readonly processSearchResult: (elements: Elements, config: Config, data: FlowrAnalysisProvider) => AsyncOrSync<{
		results:  Result[],
		'.meta'?: Metadata
	}>
	/**
	 * A set of functions used to pretty-print the given linting result.
	 * By default, the {@link LintingResult#certainty} and whether any {@link LintingResult#quickFix} values are available is automatically printed alongside this information.
	 */
	readonly prettyPrint: { [C in LintingPrettyPrintContext]: (result: Result, metadata: Metadata) => string }
	readonly info:        LinterRuleInformation<NoInfer<Config>>
}

interface BaseQuickFix {
	/** The type of the quick fix. */
	readonly type:        string
	/** A short, human-readable description of the quick fix. */
	readonly description: string
	/** The range of the text that should be replaced. */
	readonly loc:         SourceLocation
}

export interface LintQuickFixReplacement extends BaseQuickFix {
	readonly type:        'replace'
	/** The text that should replace the given range. */
	readonly replacement: string
}

export interface LintQuickFixRemove extends BaseQuickFix {
	readonly type: 'remove'
}

export type LintQuickFix = LintQuickFixReplacement | LintQuickFixRemove;

/**
 * Helper for working with {@link LintQuickFix|quick fixes}.
 * @helper api
 */
export const LintQuickFix = {
	name: 'LintQuickFix',
	/**
	 * Whether the fix names a span that can be changed at all. A rule that cannot locate its finding falls back
	 * to {@link SourceLocation.invalid}, and carrying that out would cut somewhere else entirely. An insertion is
	 * a span of no width, written with its end one column before its start, so only the lines have to be real.
	 */
	isPlaced(this: void, fix: LintQuickFix): boolean {
		const [startLine, startColumn, endLine, endColumn] = SourceLocation.getRange(fix.loc);
		return startLine > 0 && endLine > 0 && startColumn > 0 && endColumn >= 0;
	},
	/**
	 * The text that takes the place of the span the fix covers, which is what carrying it out amounts to.
	 * Every kind of fix is named here, so a new one cannot quietly inherit the behaviour of another.
	 */
	inserted(this: void, fix: LintQuickFix): string {
		switch(fix.type) {
			case 'replace':
				return fix.replacement;
			case 'remove':
				return '';
			default:
				assertUnreachable(fix);
		}
	},
	/** The fixes a finding offers to choose from: its {@link LintingResult#quickFix} first, then its {@link LintingResult#alternatives}, each a list of edits carried out together. */
	choices(this: void, result: Pick<LintingResult, 'quickFix' | 'alternatives'>): readonly (readonly LintQuickFix[])[] {
		return [result.quickFix ?? [], ...result.alternatives ?? []].filter(fix => fix.length > 0);
	}
} as const;

/** A linting result for a single linting rule match. */
export interface LintingResult {
	/** The certainty of the linting result. */
	readonly certainty:     LintingResultCertainty
	/** If available, what to do to fix the linting result: the edits of one fix, which are carried out together. */
	readonly quickFix?:     LintQuickFix[]
	/** Other fixes to choose from instead of the {@link LintingResult#quickFix}, each again the edits carried out together, see {@link LintQuickFix.choices}. */
	readonly alternatives?: readonly (readonly LintQuickFix[])[]
	/** The node ID or IDs involved in this linting result, if applicable. */
	readonly involvedId:    NodeId | NodeId[] | undefined
	/** The source location where this linting result occurs */
	readonly loc:           SourceLocation | undefined;
}

export interface ConfiguredLintingRule<Name extends LintingRuleNames = LintingRuleNames> {
	readonly name:   Name
	readonly config: DeepPartial<LintingRuleConfig<Name>>
}

/** For when a linting rule throws an error during execution */
export interface LintingResultsError {
	/** the error thrown */
	readonly error: unknown
}

export interface LintingResultsSuccess<Name extends LintingRuleNames> {
	results: LintingRuleResult<Name>[];
	'.meta': LintingRuleMetadata<Name> & { readonly searchTimeMs: number; readonly processTimeMs: number; };
}

/**
 * The results of executing a linting rule.
 * @see {@link LintingResults.isError} and {@link LintingResults.isSuccess} to differentiate between success and error results.
 */
export type LintingResults<Name extends LintingRuleNames> = LintingResultsSuccess<Name> | LintingResultsError;

/**
 * Helper functions for working with {@link LintingResults}.
 * @helper api
 */
export const LintingResults = {
	name: 'LintingResults',
	/**
	 * Checks whether the given linting results represent an error.
	 * @see {@link LintingResultsError}
	 * @see {@link LintingResults.isSuccess}
	 */
	isError<Name extends LintingRuleNames>(this: void, o: LintingResults<Name>): o is LintingResultsError {
		return 'error' in o;
	},
	/**
	 * Checks whether the given linting results represent a successful execution.
	 * @see {@link LintingResultsSuccess}
	 * @see {@link LintingResults.isError}
	 * @see {@link LintingResults.unpackSuccess}
	 */
	isSuccess<Name extends LintingRuleNames>(this: void, o: LintingResults<Name>): o is LintingResultsSuccess<Name> {
		return 'results' in o;
	},
	/** Unpacks the given linting results, throwing an error if they represent an error. */
	unpackSuccess<Name extends LintingRuleNames>(this: void, o: LintingResults<Name>): LintingResultsSuccess<Name> {
		if(LintingResults.isSuccess(o)) {
			return o;
		}
		throw new Error(LintingResults.stringifyError(o));
	},
	/** Gets all involved node IDs from the given linting results. If the results represent an error, an empty set is returned. */
	allInvolvedIds<L extends LintingRuleNames>(this: void, res: LintingResults<L> | undefined): Set<NodeId> {
		if(!res || LintingResults.isError(res)) {
			return new Set();
		}
		return new Set(res.results.flatMap(r => r.involvedId).filter(isNotUndefined));
	},
	/** Gets all locations from the given linting results, i.e. the `loc` property of all results that have a location. */
	allLocations<L extends LintingRuleNames>(this: void, res: LintingResults<L> | undefined): SourceLocation[] {
		if(!res || LintingResults.isError(res)) {
			return [];
		}
		return res.results.filter(LintingResults.hasLocation).map(r => r.loc);
	},
	/** Stringifies the error contained in the given linting results error. */
	stringifyError(this: void, { error }: LintingResultsError): string {
		if(error instanceof Error) {
			return error.message;
		}
		if(typeof error === 'string') {
			return error;
		}
		try {
			return JSON.stringify(error);
		} catch{
			return String(error);
		}
	},
	/** Checks whether the given linting result has a location, i.e. whether it has a `loc` property. */
	hasLocation<R extends LintingResult>(this: void, res: R): res is R & { loc: SourceLocation } {
		return 'loc' in res;
	}
} as const;

export enum LintingResultCertainty {
	/**
	 * The linting rule cannot say for sure whether the result is correct or not.
	 * This linting certainty should be used for linting results whose calculations are based on estimations involving unknown side effects, reflection, etc.
	 */
	Uncertain  = 'uncertain',
	/**
	 * The linting rule is certain that the reported lint is real.
	 * This linting certainty should be used for linting results whose calculations do not involve estimates or other unknown factors.
	 */
	Certain = 'certain'
}

export enum LintingRuleCertainty {
	/** Linting rules that are expected to have both high precision and high recall. */
	Exact = 'exact',
	/**
	 * Linting rules that are expected to have high precision, but not necessarily high recall.
	 * Rules with this certainty generally ensure that the results they return are correct, but may not return all results.
	 */
	BestEffort = 'best-effort',
	/**
	 * Linting rules that are expected to have high recall, but not necessarily high precision.
	 * Rules with this certainty generally return all relevant results, but may also include some incorrect matches.
	 */
	OverApproximative = 'over-approximative'
}

export enum LintingPrettyPrintContext {
	Query = 'query',
	Full  = 'full'
}

/** Builds the pretty printers of a rule stating `what` a result is at its location, the `full` one followed by `why`. */
export function prettyPrintAt<R extends LintingResult>(what: (r: R) => string, why: (r: R) => string) {
	return prettyPrint<R>(r => `${what(r)} at ${SourceLocation.format(r.loc)}`, r => `${what(r)} at ${SourceLocation.format(r.loc)} ${why(r)}`);
}

/** Builds the pretty printers of a rule, the `full` printer defaults to the `query` one. */
export function prettyPrint<R>(query: (r: R) => string, full: (r: R) => string = query): { readonly [C in LintingPrettyPrintContext]: (r: R, metadata: unknown) => string } {
	return { [LintingPrettyPrintContext.Query]: query, [LintingPrettyPrintContext.Full]: full };
}
