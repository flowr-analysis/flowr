import type { FunctionOrigins } from './function-origin';
import type { WarnsWhen } from '../../../dataflow/environments/default-builtin-config/warnings';
import type { BaseQueryFormat, BaseQueryResult } from '../../base-query-format';
import type { ArgProps } from '../../../dataflow/environments/built-in-props';
import { queryHeader } from '../../query-print';
import type { ShardStatus } from '../../../project/sigdb/reader';
import Joi from 'joi';
import type { NodeId } from '../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import type { ParsedQueryLine, QueryResults, SupportedQuery } from '../../query';
import { italic, color, Colors } from '../../../util/text/ansi';
import type { ReplOutput } from '../../../cli/repl/commands/repl-main';
import type { FlowrConfig } from '../../../config';
import { parseSpec, problemsOf } from '../../../project/sigdb/spec-query';
import { executeSignatureQuery, signatureQueryCompleter } from './signature-query-executor';
import type { StatedGuards } from '../../../dataflow/fn/guards/built-in-guards';
import { printSignatureHelp, pushFunction, pushFunctionOrigins, pushPackage, pushMatches, pushPackages, pushSummary } from './signature-query-render';
import type { BrandedIdentifier, BrandedNamespace } from '../../../dataflow/environments/identifier';

/**
 * Default of {@link SignatureQuery.callGraphMaxNodes}: how many nodes a rendered call graph may hold.
 * Cross-package expansion could otherwise run off into base R, and a graph nobody can read is not an answer.
 */
export const DefaultCallGraphMaxNodes = 300;

/**
 * Inspects the loaded signature database(s) (see the {@link https://github.com/flowr-analysis/flowr/wiki/Signature-Database|Signature Database wiki}).
 * The `package` and `function` fields accept glob wildcards (`*`, `?`), and `version` accepts an exact version,
 * a glob (`3.*`), a semver range (`>=3.0.0`, `3.x`), or a release-date bound (`<=2026`, `>=2021.05`, YYYY.MM.DD).
 * With no `package` it summarizes the loaded databases; a single exact package/function yields the full view
 * (signature, definition location, CRAN-mirror source link); a wildcard yields the matching set. `parameters` and `requiredParameters` further filter to
 * functions that have a parameter matching *every* given name (position-independent) or an exact required-parameter
 * count (a parameter filter alone, e.g. `--param fuzz`, searches every package; repeat `--param` or comma-separate
 * to require several, e.g. `--param data --param mapping`).
 *
 * Wherever no loaded database records a name, flowR's own built-in configuration answers instead, so the query
 * still says something with no database mounted at all. Every such answer is marked (`flowrOnly` on a function
 * or a match, {@link SignatureQueryResult.builtInSuggestions} for a suggestion) and states no version, location,
 * or export status, as the configuration records none of those.
 */
export interface SignatureQuery extends BaseQueryFormat {
	readonly type:                'signature';
	/** the package to inspect (glob wildcards allowed); omit for a summary of the loaded databases, or with a function for the attached base package exporting it, else every package */
	readonly package?:            string;
	/** the function/symbol within {@link package} to inspect (glob wildcards allowed) */
	readonly function?:           string;
	/** a version spec: an exact version, a glob (`3.*`), a semver range (`>=3.0.0`, `3.x`), or a release-date bound (`<=2026`, `>=2021.05` in YYYY.MM.DD) */
	readonly version?:            string;
	/** keep only functions that have a parameter matching *every* one of these names (glob wildcards allowed, position-independent, e.g. `fuzz`, `.*data`) */
	readonly parameters?:         readonly string[];
	/** keep only functions with exactly this many required (no-default) parameters, excluding `...` */
	readonly requiredParameters?: number;
	/**
	 * flowR's own view of a function as a spec, `name(arg, [role], name[role], *) [prop]`, like `p*([alias]) [invisible]`:
	 * keeps the functions flowR's built-in configuration states a matching name, argument roles (a `...` formal only
	 * counts when named), and call properties for. The same language as the signature database page.
	 */
	readonly flowr?:              string;
	/** for a single function, also render its transitive call graph as a mermaid.live link (`--cg`) */
	readonly callGraph?:          boolean;
	/**
	 * How many nodes the rendered call graph may hold before the expansion stops (default
	 * {@link DefaultCallGraphMaxNodes}). Cross-package expansion would otherwise run off into base R, and a
	 * graph nobody can read is not an answer. `--cg-max <n>` sets it.
	 */
	readonly callGraphMaxNodes?:  number;
	/**
	 * Answer where the function comes from instead, see {@link FunctionOrigins}: every package exporting the name and the
	 * definitions flowR has built in. Other than the rest of the query, this answers every query of a request.
	 */
	readonly origins?:            boolean;
	/** with {@link origins}, only consider these packages */
	readonly packages?:           readonly BrandedNamespace[];
}

/** one parameter of a function signature */
export interface SignatureParameterView {
	readonly name:     BrandedIdentifier;
	/** bitfield of {@link ArgProp}: what the database states about the parameter, `0` when it states nothing */
	readonly props:    ArgProps;
	readonly default?: string;
}

/** the detailed view of a single function within a package */
export interface SignatureFunctionView {
	/** what a call of this function of R has to fulfill, see {@link FunctionSemantics.builtInGuards} */
	readonly guards?:    StatedGuards;
	readonly name:       BrandedIdentifier;
	readonly package:    BrandedNamespace;
	readonly version?:   string;
	readonly exported:   boolean;
	readonly properties: readonly string[];
	readonly parameters: readonly SignatureParameterView[];
	readonly callees:    readonly BrandedIdentifier[];
	readonly file?:      string;
	readonly line?:      number;
	/** deep link to the definition on the read-only GitHub mirror of the sources (CRAN, or R's own for a base package) */
	readonly sourceUrl?: string;
	/** best-effort documentation link (R's own manual for base R, rdrr.io for CRAN), when the name maps to a documentable topic */
	readonly docUrl?:    string;
	/** link to the `.Rd` help source *at the queried version*, which {@link docUrl} cannot offer (it serves the current release alone) */
	readonly manUrl?:    string;
	/** whether the function looks like an S3 generic (has `<generic>.<class>` dispatch targets in the same package) */
	readonly s3generic?: boolean;
	/** the `<generic>.<class>` dispatch targets found in the same package */
	readonly s3methods?: readonly BrandedIdentifier[];
	/** when the function is an S3 method, the generic it dispatches for (`print.rema` is `print` in `base`, class `rema`); lazily computed */
	readonly s3method?:  { readonly generic: BrandedIdentifier, readonly class: string, readonly package: BrandedNamespace };
	/**
	 * The S4 group generic the name belongs to (`sin` is in `Math`, `+` in `Arith`). `viaGroup` says the view was
	 * answered by the package's entry for the group rather than by one for the name itself: a
	 * `setMethod('Math', 'cls', ...)` answers every member of the group at once, and that is what a `sin(x)` call
	 * on such a class dispatches to. A member is often documented only under its `sin,cls-method` Rd alias, which
	 * is why such a name can carry `no-doc` and still have a help page.
	 * `members` lists every name the group entry answers for, present whenever the entry found is the group
	 * itself, with `Ops` flattened to its operators (see {@link groupGenericMembers}).
	 */
	readonly s4group?:   { readonly group: BrandedIdentifier, readonly viaGroup?: boolean, readonly members?: readonly BrandedIdentifier[] };
	/** a mermaid.live link visualizing the transitive call graph from this function (only when requested with `--cg`) */
	readonly callGraph?: string;
	/** what flowR itself states about the function, from the built-in environment of the analysis */
	readonly flowr?:     SignatureFlowrView;
	/**
	 * whether the whole view comes from flowR's built-in definition because the database has no entry: the
	 * primitives and operators (`+`, `[`, `if`) that appear in no package's sources, and anything a flowR
	 * configuration adds.
	 */
	readonly flowrOnly?: boolean;
}

/**
 * What flowR knows about a function on its own, next to what the database records: the properties of the
 * call and what it uses each argument for. Read from the built-in environment of the analysis, so a
 * configured or overwritten built-in is what shows up here.
 */
export interface SignatureFlowrView {
	/** the {@link CallProp}/{@link SemanticCallTag} names the built-in definition carries, like `pure` or `reads` */
	readonly props:       readonly string[];
	/** the {@link ArgProp} names of every parameter flowR declares, in order; a parameter it says nothing about has no roles */
	readonly args?:       readonly { readonly name: BrandedIdentifier, readonly roles: readonly string[] }[];
	/** the parameter handed back as the result ({@link ArgProp.Alias}), which is what draws the `Returns` edge */
	readonly returns?:    BrandedIdentifier;
	/** flowR's own parameter names, only present when they disagree with the ones the database records */
	readonly parameters?: readonly BrandedIdentifier[];
	/** what the call reads or changes of the global state, as `part:access` like `option:reads` */
	readonly ambient?:    readonly string[];
	/** the condition classes the call muffles while its code runs, like `message` for `suppressMessages` */
	readonly muffles?:    readonly string[];
	/** when a call surely warns, by the values of its arguments, see `RWarnings` */
	readonly warns?:      readonly WarnsWhen[];
}

/** one declared dependency of a package */
export interface SignatureDependencyView {
	readonly type:        string;
	readonly name:        BrandedNamespace;
	readonly constraint?: string;
}

/** the full view of a package as stored in the signature database */
export interface SignaturePackageView {
	readonly name:          BrandedNamespace;
	readonly version:       string;
	/** the version the analyzer resolved the package to, if it differs from {@link version} */
	readonly resolved?:     string;
	readonly base:          boolean;
	readonly cran:          boolean;
	/** the CRAN source tarball url, when known */
	readonly cranUrl?:      string;
	/** the CRAN package landing page (`cran.r-project.org/package=<pkg>`), for CRAN packages */
	readonly cranPage?:     string;
	/** the package's read-only CRAN GitHub mirror (`github.com/cran/<pkg>`), for CRAN packages */
	readonly repoUrl?:      string;
	readonly releaseDate?:  string;
	readonly exportsTotal:  number;
	readonly functionCount: number;
	readonly constants:     readonly string[];
	readonly internalCount: number;
	readonly deprecated:    readonly string[];
	/** for a base package: the R releases it was part of core, ascending */
	readonly coreVersions?: readonly string[];
	readonly dependencies:  readonly SignatureDependencyView[];
	/**
	 * The packages that end up on the search path together with this one, its `Depends` and a meta-package's core set,
	 * and theirs in turn, so that {@link exportsTotal} is not mistaken for everything `library(<name>)` brings into
	 * scope. Only what the database states; the analysis itself answers with `Dataflow.library.attaches`.
	 */
	readonly attaches?:     readonly BrandedNamespace[];
	readonly functions:     readonly SignatureFunctionView[];
}

/** a compact hit from a wildcard function search */
export interface SignatureMatchView {
	readonly package:            BrandedNamespace;
	readonly name:               BrandedIdentifier;
	readonly exported:           boolean;
	readonly version?:           string;
	readonly file?:              string;
	readonly line?:              number;
	readonly sourceUrl?:         string;
	/** best-effort documentation link, see {@link SignatureFunctionView.docUrl} */
	readonly docUrl?:            string;
	/** link to the `.Rd` help source at the queried version, see {@link SignatureFunctionView.manUrl} */
	readonly manUrl?:            string;
	/** a preview of the function's parameters (the ones a parameter/required filter matched first), when such a filter is active */
	readonly parameters?:        readonly BrandedIdentifier[];
	/** the subset of {@link parameters} that the `--param` filter actually matched, so the renderer can highlight them */
	readonly matchedParameters?: readonly BrandedIdentifier[];
	/**
	 * whether the hit comes from flowR's built-in configuration instead of a signature database, which is what
	 * a search falls back to when no database records the name (see {@link SignatureFunctionView.flowrOnly}).
	 * Such a hit states no version, location, or export status: flowR's configuration records none of those.
	 */
	readonly flowrOnly?:         boolean;
}

/** a hit from a wildcard package search */
export interface SignaturePackageMatch {
	readonly name:      BrandedNamespace;
	readonly base:      boolean;
	readonly cran:      boolean;
	readonly latest?:   string;
	/** the versions matching the version spec (present only for a versioned search) */
	readonly versions?: readonly string[];
	readonly cranPage?: string;
}

/** metadata of one loaded signature database */
export interface SignatureDatabaseView {
	readonly scope:   string;
	readonly version: number;
	readonly date:    string;
}

export interface SignatureQueryResult extends BaseQueryResult {
	/** where the functions come from, one entry per query with {@link SignatureQuery.origins} */
	readonly origins?:            readonly FunctionOrigins[];
	readonly databases:           readonly SignatureDatabaseView[];
	readonly packageCount:        number;
	readonly sourceCount:         number;
	/** per-shard load state of the sharded sources (which shards this session has opened and unpacked); summary only */
	readonly shards?:             readonly ShardStatus[];
	/**
	 * how many names flowR's own built-in configuration states, which every lookup falls back to when no loaded
	 * database records the name (so this stays non-zero even with no database mounted at all); summary only
	 */
	readonly builtInCount?:       number;
	/** set when a single package was requested and found */
	readonly package?:            SignaturePackageView;
	/** set when a single function was requested and found */
	readonly function?:           SignatureFunctionView;
	/** function hits from a wildcard search */
	readonly matches?:            readonly SignatureMatchView[];
	readonly matchCount?:         number;
	/** how many functions the search examined against the filters (only interesting when it exceeds the hit count) */
	readonly searched?:           number;
	/** whether the search covered only the latest version of each package, so historical releases were skipped */
	readonly latestOnly?:         boolean;
	/** package hits from a wildcard package search (no function given) */
	readonly packages?:           readonly SignaturePackageMatch[];
	/** whether the match list was capped */
	readonly truncated?:          boolean;
	/** a not-found / disabled note, with optional near-match suggestions */
	readonly message?:            string;
	readonly suggestions?:        readonly string[];
	/**
	 * near-match suggestions that only flowR's built-in configuration states, kept apart from {@link suggestions}
	 * so a name the database records is never confused with one it does not
	 */
	readonly builtInSuggestions?: readonly string[];
}

/** parse a signature-query repl line into a query: `pkg`, `pkg fn`, `pkg::fn`, `pkg@ver`, globs */
function signatureQueryLineParser(output: ReplOutput, line: readonly string[], _config: FlowrConfig): ParsedQueryLine<'signature'> {
	// pull the `--param <name>` (repeatable, comma-separable) / `--required <n>` flags out, leaving the positional tokens
	const parameters: string[] = [];
	let requiredParameters: number | undefined;
	let callGraph = false;
	let callGraphMaxNodes: number | undefined = undefined;
	const positional: string[] = [];
	for(let i = 0; i < line.length; i++) {
		const tok = line[i];
		if(tok.length === 0) {
			continue;
		}
		if(tok === '--param' || tok === '-p') {
			parameters.push(...(line[++i] ?? '').split(',').map(s => s.trim()).filter(s => s.length > 0));
		} else if(tok === '--required' || tok === '--req') {
			requiredParameters = Number(line[++i]);
		} else if(tok === '--cg') {
			callGraph = true;
		} else if(tok === '--cg-max') {
			callGraph = true;
			callGraphMaxNodes = Number(line[++i]);
		} else if(!tok.startsWith('--')) {
			positional.push(tok);
		}
	}
	// help only when it is the leading word or an explicit flag, never for a package/function literally named `help`
	if(positional[0] === 'help' || line.includes('--help') || line.includes('-h')) {
		printSignatureHelp(output);
		return { query: [] };
	}
	if(line.includes('--origins')) {
		const [name, ...packages] = positional;
		return { query: name ? [{ type: 'signature', function: name, origins: true, ...(packages.length > 0 ? { packages } : {}) }] : [] };
	}
	const paramFilters = {
		...(parameters.length > 0 ? { parameters } : {}),
		...(requiredParameters !== undefined && !Number.isNaN(requiredParameters) ? { requiredParameters } : {}),
		...(callGraph ? { callGraph: true } : {}),
		...(callGraphMaxNodes !== undefined && Number.isFinite(callGraphMaxNodes) ? { callGraphMaxNodes } : {})
	};
	// a name with `(args)` and/or `[props]` constraints is the page's spec language, which spaces may split
	const joined = positional.join(' ');
	const spec = parseSpec(joined);
	const specLike = spec.args !== undefined || spec.props.length > 0 || /\(\s*\[|[\w*)]\s*\[[a-z]/i.test(joined);
	const problems = specLike ? problemsOf(joined) : [];
	if(problems.length > 0) {
		problems.forEach(p => output.stderr(`Invalid search: ${p}`));
		return { query: [] };
	}
	if(spec.args !== undefined || spec.props.length > 0) {
		return { query: [{ type: 'signature', package: '*', flowr: joined, ...paramFilters }] };
	}
	const hasParamFilter = parameters.length > 0 || (requiredParameters !== undefined && !Number.isNaN(requiredParameters));
	const [first, second] = positional;
	if(!first) {
		// a bare parameter filter (`--param fuzz`) searches every package; otherwise summarize the databases
		return { query: [{ type: 'signature', ...(hasParamFilter ? { package: '*' } : {}), ...paramFilters }] };
	}
	// `pkg::fn` shorthand, then `pkg@version`
	const dbl = first.indexOf('::');
	const left = dbl >= 0 ? first.slice(0, dbl) : first;
	const fnFromColon = dbl >= 0 ? first.slice(dbl + 2) : undefined;
	const at = left.indexOf('@');
	const pkg = at >= 0 ? left.slice(0, at) : left;
	const version = at >= 0 ? left.slice(at + 1) : undefined;
	const fn = second ?? fnFromColon;
	return {
		query: [{
			type: 'signature',
			...(pkg ? { package: pkg } : {}),
			...(fn ? { function: fn } : {}),
			...(version ? { version } : {}),
			...paramFilters
		}]
	};
}

export const SignatureQueryDefinition = {
	title:           'Signature Query',
	executor:        executeSignatureQuery,
	asciiSummarizer: (formatter, _analyzer, queryResults, result, queries) => {
		const out = queryResults as QueryResults<'signature'>['signature'];
		result.push(queryHeader('signature', formatter, out['.meta'].timing));
		if(out.origins) {
			const asked = (queries as readonly SignatureQuery[]).flatMap(q => q.packages ?? []);
			for(const origins of out.origins) {
				pushFunctionOrigins(result, formatter, origins, asked);
			}
		}
		if(out.function) {
			pushFunction(result, formatter, out.function);
		} else if(out.package) {
			pushPackage(result, formatter, out.package);
		} else if(out.matches) {
			pushMatches(result, formatter, out);
		} else if(out.packages) {
			pushPackages(result, formatter, out);
		} else if(!out.message && !out.origins) {
			pushSummary(result, formatter, out);
		}
		if(out.message) {
			const hint = out.suggestions?.length ? ` ${italic('Did you mean:', formatter)} ${out.suggestions.join(', ')}?` : '';
			result.push(`   ╰ ${color(out.message, Colors.Red, formatter)}${hint}`);
			if(out.builtInSuggestions?.length) {
				// no database records these, so they are offered on their own line rather than mixed into the hint
				result.push(`     ${italic('Only flowR\'s built-in configuration states:', formatter)} ${out.builtInSuggestions.join(', ')}`);
			}
		}
		return true;
	},
	fromLine:  signatureQueryLineParser,
	completer: signatureQueryCompleter,
	syntax:    '@signature [<pkg>[@<version>]] [<pkg>::<fn> | <fn>] [--param <name>[,...]] [--required <n>] [<name>(<arg>, [<role>], *) [<prop>]] [--cg] [--cg-max <n>] [--origins <fn> [<pkg>...]] [--help]',
	schema:    Joi.object({
		type:               Joi.string().valid('signature').required().description('The type of the query.'),
		package:            Joi.string().optional().description('The package to inspect (glob wildcards allowed); omit for a summary of the loaded databases, or, with a function, for the attached base package exporting it, else every package.'),
		function:           Joi.string().optional().description('A function/symbol to inspect (glob wildcards allowed).'),
		version:            Joi.string().optional().description('A version spec: an exact version, a glob (3.*), a semver range (>=3.0.0, 3.x), or a release-date bound (<=2026, >=2021.05 in YYYY.MM.DD).'),
		parameters:         Joi.array().items(Joi.string()).optional().description('Keep only functions that have a parameter matching every one of these names (glob wildcards allowed, position-independent).'),
		requiredParameters: Joi.number().integer().min(0).optional().description('Keep only functions with exactly this many required (no-default) parameters, excluding `...`.'),
		flowr:              Joi.string().optional().description('A spec over flowR\'s own built-in view: name(arg, [role], name[role], *) [prop], e.g. p*([alias]) [invisible].'),
		callGraph:          Joi.boolean().optional().description('For a single function, also render its transitive call graph as a mermaid.live link (`--cg`).'),
		callGraphMaxNodes:  Joi.number().min(1).optional().description(`How many nodes the rendered call graph may hold before the expansion stops (default ${DefaultCallGraphMaxNodes}, \`--cg-max <n>\`).`),
		origins:            Joi.boolean().optional().description('Answer where the function comes from instead: every package exporting the name and the definitions flowR has built in (`--origins`).'),
		packages:           Joi.array().items(Joi.string()).optional().description('With `origins`, only consider these packages, every exporting package when omitted.')
	}).description('Inspects the loaded signature database(s): loaded databases, a package, a function, or wildcard matches (optionally filtered by parameter name or required-parameter count). Names no database records are answered from flowR\'s own built-in configuration instead and marked as such.'),
	examples: [
		{
			title:       'One function',
			description: 'With a package and a function, the answer is what the signature database records for it: here the parameters of `stats::sd`, the functions it calls, and what flowR knows about it.',
			code:        'x <- 1',
			query:       { type: 'signature', package: 'stats', function: 'sd' }
		},
		{
			title:       'Summary of the databases',
			description: 'Without a package or function the answer lists the loaded signature databases.',
			code:        'x <- 1',
			query:       { type: 'signature' }
		},
		{
			title:       'Where a function comes from',
			description: 'With `origins`, the answer holds the packages exporting the name and the definitions flowR has built in. Here `get` comes from `base` and `config`, among others.',
			code:        'x <- 1',
			query:       { type: 'signature', function: 'get', origins: true }
		}
	],
	flattenInvolvedNodes: (): NodeId[] => []
} as const satisfies SupportedQuery<'signature'>;
