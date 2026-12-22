import type { BaseQueryFormat, BaseQueryResult, BasicQueryData } from '../../base-query-format';
import type { ParsedQueryLine, QueryResults, SupportedQuery } from '../../query';
import { missingRootsWithoutRequests, queryHeader } from '../../query-print';
import Joi from 'joi';
import { LintingRuleTag } from '../../../linter/linter-tags';
import { type LintingRuleNames, type LintingRuleResult, LintingRules, getLintingRule } from '../../../linter/linter-rules';
import { type LintingResultsError, type ConfiguredLintingRule, LintingPrettyPrintContext, LintingResultCertainty, LintingResults, LintQuickFix } from '../../../linter/linter-format';
import { bold, italic, ColorEffect, Colors, FontStyles, type OutputFormatter } from '../../../util/text/ansi';
import type { FlowrConfig } from '../../../config';
import type { ReplOutput } from '../../../cli/repl/commands/repl-main';
import { type CommandCompletions, completeCommaList } from '../../../cli/repl/completion';
import { fileProtocol } from '../../../r-bridge/retriever';
import { getGuardIssueUrl, isNotUndefined } from '../../../util/assert';
import { type LintResultsByRule, LinterOutputFormat, formatLints } from '../../../linter/linter-output';
import { metaSince } from '../../query-meta';
import { log } from '../../../util/log';
import { executeLintingRule } from '../../../linter/linter-executor';
import { GasFeatureKey, GasLevel, GasWikiRef } from '../../../gas';
import { flowrVersion } from '../../../util/version';
import { AnalysisPhase } from '../../../project/analysis-progress';
import { nonEmpty } from '../../../util/objects';

/**
 * Executes the given linter queries using the provided analyzer.
 * A query without an explicit rule list runs only the rules that are active by default.
 * @see {@link executeLintingRule}
 * @see {@link LinterRuleInformation#activeByDefault} - opts a rule out of the default rule set
 */
export async function executeLinterQuery({ analyzer }: BasicQueryData, queries: readonly LinterQuery[]): Promise<LinterQueryResult> {
	// no explicit rules: run the rules that opt in via activeByDefault (default true), minus those the (project-kind
	// specialized) config disables by name or tag -- e.g. software-has-license/-tests are off for a lone script or a
	// notebook, and the cmd-check rules for everything but a package
	const disabled = new Set(analyzer.flowrConfig.linter.disabledRules);
	const disabledTags = new Set<string>(analyzer.flowrConfig.linter.disabledTags ?? []);
	const defaultRules = (Object.keys(LintingRules) as LintingRuleNames[])
		.filter((name: LintingRuleNames) => {
			const info = LintingRules[name].info as { activeByDefault?: boolean, tags: readonly string[] };
			return info.activeByDefault !== false && !disabled.has(name) && !info.tags.some(t => disabledTags.has(t));
		});
	const tagged = (tags: readonly LintingRuleTag[]) => (Object.keys(LintingRules) as LintingRuleNames[])
		.filter(name => (LintingRules[name].info.tags as readonly LintingRuleTag[]).some(t => tags.includes(t)));
	const flattened = queries.flatMap(q => q.rules ?? (q.tags ? tagged(q.tags) : defaultRules));
	const distinct = new Set(flattened);
	if(distinct.size !== flattened.length) {
		const pretty = [...distinct].filter(r => flattened.indexOf(r) !== flattened.lastIndexOf(r)).map(r => typeof r === 'string' ? r : r.name).join(', ');
		log.warn(`Linter query collection contains duplicate rules ${pretty}, only linting for each rule once`);
	}

	// typed loosely to avoid a too-complex mapped-union at the indexed writes below; cast back on return
	const results: { results: Record<string, unknown> } = { results: {} };

	const start = Date.now();

	const gas = analyzer.inspectContext().gas;
	let done = 0;
	for(const entry of distinct) {
		const ruleName = typeof entry === 'string' ? entry : entry.name;
		analyzer.context().progress?.(AnalysisPhase.Evaluate, { task: ruleName, done: done++, total: distinct.size });
		if(gas.checkGas(GasFeatureKey.Linter) >= GasLevel.Critical) {
			log.warn(`Skipping linting rule ${ruleName} due to resource pressure (gas: critical). See ${GasWikiRef}`);
			results.results[ruleName] = { error: new Error(`skipped due to resource pressure (gas: critical), see ${GasWikiRef}`) };
			continue;
		}
		const run = (): Promise<unknown> => executeLintingRule<typeof ruleName>(ruleName, analyzer, (entry as ConfiguredLintingRule)?.config);
		results.results[ruleName] = await run();
	}

	/* rendered here, not when printing, so an api client gets it too */
	const format = queries.map(q => q.format).find(isNotUndefined);
	const formatted = format ? formatLints((results as LinterQueryResult).results, format, flowrVersion().toString()) : undefined;
	return { ...results, ...(formatted ? { formatted } : {}), ...metaSince(start) };
}

export interface LinterQuery extends BaseQueryFormat {
	readonly type:    'linter';
	/**
	 * The rules to lint for. If unset, all rules will be included.
	 * Optionally, a {@link ConfiguredLintingRule} can be provided, which additionally includes custom user-supplied values for the linting rules' configurations.
	 */
	readonly rules?:  readonly (LintingRuleNames | ConfiguredLintingRule)[];
	/** Lint for every rule carrying one of these tags (e.g. `cmd-check` for the R CMD check rules), on by default or not. */
	readonly tags?:   readonly LintingRuleTag[];
	/** Print the findings in a machine-readable {@link LinterOutputFormat|format} instead of the human-readable summary. */
	readonly format?: LinterOutputFormat;
}

export interface LinterQueryResult extends BaseQueryResult {
	/** The results of the linter query, which returns a set of linting results for each rule that was executed. */
	readonly results:    LintResultsByRule
	/** The findings rendered in the requested {@link LinterQuery#format|format}, if one was requested. */
	readonly formatted?: string
}

function rulesFromInput(rulesPart: readonly string[]): { valid: (LintingRuleNames | ConfiguredLintingRule)[], invalid: string[] } {
	return rulesPart
		.reduce((acc, ruleName) => {
			if(ruleName in LintingRules) {
				acc.valid.push(ruleName as LintingRuleNames);
			} else {
				acc.invalid.push(ruleName);
			}
			return acc;
		}, { valid: [] as (LintingRuleNames | ConfiguredLintingRule)[], invalid: [] as string[] });
}

/** the non-empty, trimmed items of a comma separated argument */
function commaList(list: string): string[] {
	return list.split(',').map(t => t.trim()).filter(Boolean);
}

const rulesPrefix = 'rules:';
const formatPrefix = 'format:';
const tagsPrefix = 'tags:';

/** the {@link LinterOutputFormat} of a `format:` argument, warning about an unknown one instead of ignoring it */
function formatFromInput(output: ReplOutput, argument: string): LinterOutputFormat | undefined {
	const wanted = argument.slice(formatPrefix.length).trim();
	const format = Object.values(LinterOutputFormat).find(f => f === wanted);
	if(format === undefined) {
		output.stderr(`Invalid linting format ${bold(wanted, output.formatter)}, expected one of `
			+ Object.values(LinterOutputFormat).map(f => bold(f, output.formatter)).join(', '));
	}
	return format;
}

function linterQueryLineParser(output: ReplOutput, line: readonly string[], _config: FlowrConfig): ParsedQueryLine<'linter'> {
	let rules: (LintingRuleNames | ConfiguredLintingRule)[] | undefined = undefined;
	let format: LinterOutputFormat | undefined = undefined;
	let tags: LintingRuleTag[] | undefined = undefined;
	const rest = [...line];
	while(rest.length > 0 && [rulesPrefix, formatPrefix, tagsPrefix].some(p => rest[0].startsWith(p))) {
		const argument = rest[0];
		rest.shift();
		if(argument.startsWith(formatPrefix)) {
			format = formatFromInput(output, argument);
			continue;
		} else if(argument.startsWith(tagsPrefix)) {
			const known = new Set<string>(Object.values(LintingRuleTag));
			const given = commaList(argument.slice(tagsPrefix.length));
			const unknown = given.filter(t => !known.has(t));
			if(unknown.length > 0) {
				output.stderr(`Invalid linting rule tag(s): ${unknown.join(', ')}\nValid tags are: ${[...known].join(', ')}`);
			}
			tags = given.filter(t => known.has(t)) as LintingRuleTag[];
			if(tags.length === 0 && unknown.length > 0) {
				return { query: [] };
			}
			continue;
		}
		const parseResult = rulesFromInput(commaList(argument.slice(rulesPrefix.length)));
		if(parseResult.invalid.length > 0) {
			output.stderr(`Invalid linting rule name(s): ${parseResult.invalid.map(r => bold(r, output.formatter)).join(', ')}`
				+ `\nValid rule names are: ${Object.keys(LintingRules).map(r => bold(r, output.formatter)).join(', ')}`);
		}
		rules = parseResult.valid;
		if(rules.length === 0 && parseResult.invalid.length > 0) {
			return { query: [] };
		}
	}
	/* an absent format must not show up as a key, a query is compared by its fingerprint */
	return { query: [{ type: 'linter', rules, ...(tags ? { tags } : {}), ...(format ? { format } : {}) }], rCode: rest.join(' ').trim() || undefined };
}

function linterQueryCompleter(line: readonly string[], startingNewArg: boolean, _config: FlowrConfig): CommandCompletions {
	const current = startingNewArg ? '' : line[line.length - 1] ?? '';

	if(current.startsWith(formatPrefix)) {
		const wanted = current.slice(formatPrefix.length);
		return { completions: Object.values(LinterOutputFormat).filter(f => f !== wanted), argumentPart: wanted };
	} else if(current.startsWith(rulesPrefix)) {
		return completeCommaList(current.slice(rulesPrefix.length), Object.keys(LintingRules));
	}
	/* both are optional and may come in any order, so offer whatever is not given yet */
	const given = startingNewArg ? line : line.slice(0, -1);
	return { completions: [
		...given.some(a => a.startsWith(rulesPrefix)) ? [] : [rulesPrefix],
		...given.some(a => a.startsWith(formatPrefix)) ? [] : [formatPrefix],
		fileProtocol
	] };
}

let linterQuerySchema: Joi.ObjectSchema | undefined;

export const LinterQueryDefinition = {
	title:           'Linter Query',
	executor:        executeLinterQuery,
	asciiSummarizer: (formatter, analyzer, queryResults, result) => {
		const out = queryResults as QueryResults<'linter'>['linter'];
		/* a machine-readable format is the whole output: a consumer must not have to strip a summary around it */
		if(out.formatted !== undefined) {
			result.push(out.formatted);
			return true;
		}
		result.push(queryHeader('linter', formatter, out['.meta'].timing));
		/* without any code, only the rules checking the project's files have something to say */
		const missing = missingRootsWithoutRequests(analyzer);
		if(missing !== undefined && missing.length > 0) {
			result.push(formatter.format(`Path does not exist: ${missing.map(p => `'${p}'`).join(', ')}`, { color: Colors.Red, effect: ColorEffect.Foreground, style: FontStyles.Bold }));
			return true;
		} else if(missing !== undefined) {
			result.push(formatter.format('No R code to lint was found in the analysis.', { color: Colors.Yellow, effect: ColorEffect.Foreground, style: FontStyles.Bold }));
		}
		const allDidFail = nonEmpty(Object.values(out.results))?.every(LintingResults.isError);
		if(allDidFail) {
			result.push('All linting rules failed to execute.');
			if(Object.values(out.results).length === 1) {
				const fst = Object.values(out.results)[0] as LintingResultsError;
				result.push('Error: ' + LintingResults.stringifyError(fst));
				if(fst.error instanceof Error) {
					// print stack
					result.push('Stack Trace:\n' + fst.error.stack);
				}
			}
			result.push(
				'If you consider this an error that should be fixed, please report a bug: ' + getGuardIssueUrl('linting rule threw an error')
			);
			return true;
		}
		const entries = Object.entries(out.results) as [LintingRuleNames, LintingResults<LintingRuleNames>][];
		const withoutFindings = entries.filter(([, results]) => !LintingResults.isError(results) && results.results.length === 0);
		/* with many rules, the ones without findings only bury those with findings, so they collapse to a count */
		const collapse = withoutFindings.length > MaxRulesWithoutFindingsShown;
		for(const [ruleName, results] of entries) {
			if(!collapse || !withoutFindings.some(([name]) => name === ruleName)) {
				addLintingRuleResult(ruleName, results, result, formatter);
			}
		}
		if(collapse) {
			const all = withoutFindings.length === entries.length ? 'all ' : '+';
			result.push(`   ╰ ${italic(`${all}${withoutFindings.length} rules with no findings (:query* to see all)`, formatter)}`);
		}
		return true;
	},
	completer: linterQueryCompleter,
	fromLine:  linterQueryLineParser,
	syntax:    '@linter [rules:<r1>,<r2>,...] [tags:<t1>,...] [format:<fmt>] <code | file://path>',
	/* built on first use, as the rules are not yet known while this module loads */
	get schema(): Joi.ObjectSchema {
		return linterQuerySchema ??= Joi.object({
			type:   Joi.string().valid('linter').required().description('The type of the query.'),
			format: Joi.string().valid(...Object.values(LinterOutputFormat)).optional().description('Print the findings in a machine-readable format instead of the human-readable summary.'),
			rules:  Joi.array().items(
				Joi.string().valid(...Object.keys(LintingRules)),
				Joi.object({ name: Joi.string().valid(...Object.keys(LintingRules)).required(), config: Joi.object() })
			).description('The rules to lint for. If unset, all rules will be included.'),
			tags: Joi.array().items(Joi.string().valid(...Object.values(LintingRuleTag))).optional().description('Lint for every rule carrying one of these tags, e.g. cmd-check for the R CMD check rules.')
		}).description('The linter query lints for the given set of rules and returns the result.');
	},
	examples: [
		{
			title:       'All active rules',
			description: 'Without rules the query runs the rules active by default. Here the file path rule reports the missing file.',
			code:        'read.csv("i_do_not_exist.csv")',
			query:       { type: 'linter' }
		},
		{
			title:       'Selected rules',
			description: 'The `rules` option restricts the run to the named rules, here `unused-definitions`, which reports `y`.',
			code:        'x <- 1\ny <- 2\nprint(x)',
			query:       { type: 'linter', rules: ['unused-definitions'] }
		}
	],
	flattenInvolvedNodes: (queryResults, _queries, certainty) => {
		const out = queryResults as LinterQueryResult;
		return Object.values(out.results).flatMap(v => {
			if(LintingResults.isError(v)) {
				return [];
			}
			const rows = certainty !== undefined ? v.results.filter(r => r.certainty === certainty) : v.results;
			return rows.flatMap(r => r.involvedId);
		}).filter(isNotUndefined);
	}
} as const satisfies SupportedQuery<'linter'>;

/** cap on rules without findings listed one by one before they collapse to a `+N rules with no findings` line */
const MaxRulesWithoutFindingsShown = 3;

/** cap on findings shown per certainty before collapsing to a `+N more` line; the full set is in `:query*` JSON */
const MaxFindingsShown = 10;

function addLintingRuleResult<Name extends LintingRuleNames>(ruleName: Name, results: LintingResults<Name>, result: string[], formatter: OutputFormatter) {
	const rule = getLintingRule(ruleName);
	const header = `${bold(rule.info.name, formatter)} (${ruleName})`;

	if(LintingResults.isError(results)) {
		result.push(`   ╰ ${header}:`);
		result.push(`       ╰ Error during execution of rule: ${LintingResults.stringifyError(results)}`);
		return;
	}

	// a rule with no findings collapses to a single line (no per-certainty block, no metadata)
	if(results.results.length === 0) {
		result.push(`   ╰ ${header}: ${italic('no findings', formatter)}`);
		return;
	}

	result.push(`   ╰ ${header}:`);
	for(const certainty of [LintingResultCertainty.Certain, LintingResultCertainty.Uncertain]) {
		const certaintyResults = results.results.filter(r => r.certainty === certainty) as LintingRuleResult<Name>[];
		if(certaintyResults.length) {
			result.push(`       ╰ ${certainty}:`);
			for(const res of certaintyResults.slice(0, MaxFindingsShown)) {
				const pretty = rule.prettyPrint[LintingPrettyPrintContext.Query](res, results['.meta']);
				const fixes = LintQuickFix.choices(res).length;
				result.push(`           ╰ ${hyperlinkLocations(pretty, formatter)}${fixes > 0 ? ` (${fixes} quick fix(es) available)` : ''}`);
			}
			if(certaintyResults.length > MaxFindingsShown) {
				result.push(`           ╰ ${italic(`… +${certaintyResults.length - MaxFindingsShown} more (:query* for the full JSON)`, formatter)}`);
			}
		}
	}
	result.push(`       ╰ ${italic('Metadata', formatter)}: ${renderMetaData(results['.meta'])}`);
}

/**
 * Matches an absolute file path (POSIX `/...` or Windows `X:\...`) with an extension, followed by `:` and a flowR
 * position `<line>(.<col>)?(-<endline>.<endcol>)?`. Used to turn linting finding locations into clickable links.
 */
const locationPattern = /((?:[A-Za-z]:\\|\/)[^\s:]*\.[A-Za-z]+):(\d+(?:\.\d+)?(?:-\d+(?:\.\d+)?)?)/g;

/** Wrap every `path:loc` location in the given pretty string in a `file://path:line:col` hyperlink via the formatter. */
function hyperlinkLocations(pretty: string, formatter: OutputFormatter): string {
	return pretty.replace(locationPattern, (match, path: string, position: string) => {
		const [line, col] = position.split('-')[0].split('.');
		const url = `file://${path}:${line}${col ? `:${col}` : ''}`;
		return formatter.hyperlink(match, url, true);
	});
}

function renderMetaData(metadata: object): string {
	return Object.entries(metadata).map(([k, v]) => `${k}: ${renderMetaValue(v)}`).join(', ');
}

/** Render a metadata value; a nested object (e.g. suppression counts) becomes `(key=value, ...)`, omitting zero counts (`0` if all zero). */
function renderMetaValue(value: unknown): string {
	if(value !== null && typeof value === 'object' && !Array.isArray(value)) {
		const nonZero = Object.entries(value).filter(([, v]) => v !== 0);
		return nonZero.length === 0 ? '0' : `(${nonZero.map(([k, v]) => `${k}=${renderMetaValue(v)}`).join(', ')})`;
	}
	return JSON.stringify(value);
}
