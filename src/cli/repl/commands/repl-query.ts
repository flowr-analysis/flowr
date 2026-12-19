import type { ReplCodeCommand, ReplCodeCommandInformation, ReplOutput } from './repl-main';
import { ansiInfo, bold, ColorEffect, Colors, italic, faint } from '../../../util/text/ansi';
import {
	executeQueries,
	type Query,
	queryWikiPage,
	type QueryResults,
	SupportedQueries,
	type SupportedQuery,
	type SupportedQueryTypes,
	VirtualQuerySchema,
	asciiSummaryOfQueryResult,
	errorMessage
} from '../../../queries/query';
import { SupportedVirtualQueries } from '../../../queries/virtual-query/virtual-queries';
import type { ReadonlyFlowrAnalysisProvider } from '../../../project/flowr-analyzer';
import { jsonReplacer } from '../../../util/json';
import type { BaseQueryResult } from '../../../queries/base-query-format';
import { closingQuote, splitAtEscapeSensitive, unescapeArg } from '../../../util/text/args';
import { Record } from '../../../util/record';
import { unescapeRString } from '../../../dataflow/eval/values/string/string-constants';
import { analyzeInput, readQueryFile } from '../repl-input';
import { isPlainObject } from '../../../util/objects';
import { resolveSliceCriteria } from '../../../queries/catalog/slice-query-options';
import type { SlicingCriterion } from '../../../slicing/criterion/parse';

function printQueryHelp(output: ReplOutput) {
	output.stderr(`Format: ${italic(':query <query> <code>', output.formatter)}`);
	output.stdout('Queries starting with \'@<type>\' are interpreted as a query of the given type.');
	output.stdout(`Start with '?<type>' instead to see documentation on a query, e.g. ${bold(':query ?guess-dep-versions', output.formatter)} (a bare ${bold(':query ?', output.formatter)} lists them all).`);
	output.stdout(`With this, ${bold(':query @config', output.formatter)} prints the result of the config query.`);
	output.stdout(`If you want to run the linter on a project use:\n    ${bold(':query @linter file://<path>', output.formatter)} (or ${bold('watch://<path>', output.formatter)} to re-run on changes).`);
	output.stdout(ansiInfo('Otherwise, you can also directly pass the query json. Then, the query is an array of query objects to represent multiple queries.'));
	output.stdout(ansiInfo('The example') + italic(String.raw`:query "[{\"type\": \"call-context\", \"callName\": \"mean\" }]" mean(1:10)`, output.formatter, { color: Colors.White, effect: ColorEffect.Foreground }) + ansiInfo('would return the call context of the mean function.'));
	output.stdout(`Both also work from a json file, which may be a path or an https:// URL: ${bold(':query <queries.json> <code>', output.formatter)} runs all of its queries, ${bold(':query @<type> <queries.json> <code>', output.formatter)} only those of the type.`);
	output.stdout('Please have a look at the wiki for more info: https://github.com/flowr-analysis/flowr/wiki/Query-API');
}

/** one parameter of a query, as returned by Joi's loosely-typed {@link Joi.ObjectSchema.describe} */
interface QueryParamDescription {
	readonly type?:  string;
	readonly flags?: { readonly presence?: string, readonly description?: string };
	readonly allow?: readonly unknown[];
}
/** the described shape of a query's Joi schema (its own description plus its parameters) */
interface QuerySchemaDescription {
	readonly flags?: { readonly description?: string };
	readonly keys?:  Record<string, QueryParamDescription>;
}

/** the single boundary cast for Joi's untyped {@link Joi.Description}, shared by the doc and template renderers */
function describeQuerySchema(schema: SupportedQuery['schema']): QuerySchemaDescription {
	return schema.describe();
}

/** Print documentation for one query type from its Joi schema (description + each parameter), or list all when no name is given. */
function printQueryDoc(output: ReplOutput, name: string): void {
	if(name.length === 0) {
		output.stdout(`Queries: ${Object.keys(SupportedQueries).sort().map(q => bold('@' + q, output.formatter)).join(', ')}`);
		output.stdout(`Use ${bold(':query ?<type>', output.formatter)} for details on one, e.g. ${bold(':query ?guess-dep-versions', output.formatter)}.`);
		return;
	}
	const def = Object.entries(SupportedQueries).find(([key]) => key === name)?.[1];
	if(def === undefined) {
		output.stderr(`Unknown query ${italic(name, output.formatter)}; use ${bold(':query ?', output.formatter)} to list every query.`);
		return;
	}
	const desc = describeQuerySchema(def.schema);
	output.stdout(`${bold('@' + name, output.formatter)}${desc.flags?.description ? ` ${faint('— ' + desc.flags.description, output.formatter)}` : ''}`);
	const params = Object.entries(desc.keys ?? {}).filter(([key]) => key !== 'type');
	if(params.length === 0) {
		output.stdout(faint('  (no parameters)', output.formatter));
	}
	for(const [key, spec] of params) {
		const presence = spec.flags?.presence === 'required' ? 'required' : 'optional';
		const allowed = Array.isArray(spec.allow) && spec.allow.length > 0 ? ` {${spec.allow.join('|')}}` : '';
		output.stdout(`  ${bold(key, output.formatter)} ${faint(`(${spec.type}${allowed}, ${presence})`, output.formatter)}${spec.flags?.description ? ': ' + spec.flags.description : ''}`);
	}
	const syntax = 'syntax' in def && typeof def.syntax === 'string' ? def.syntax : `@${name} <code | file://path>`;
	output.stdout(`Run: ${bold(':query ' + syntax, output.formatter)}`);
	output.stdout(`JSON: ${italic(queryTemplate(name, def.schema), output.formatter)}`);
	const wiki = `https://github.com/flowr-analysis/flowr/wiki/${encodeURIComponent(queryWikiPage(def.title).replaceAll(' ', '-'))}`;
	output.stdout(`Docs: ${output.formatter.hyperlink(`${name} query`, wiki)}`);
}

/** A copy-pasteable JSON template for a query type: its `type` plus each required field as a placeholder. */
function queryTemplate(type: string, schema: SupportedQuery['schema']): string {
	const keys = describeQuerySchema(schema).keys ?? {};
	const fields = [`\\"type\\": \\"${type}\\"`];
	for(const [key, value] of Object.entries(keys)) {
		if(key !== 'type' && value.flags?.presence === 'required') {
			fields.push(`\\"${key}\\": <${key}>`);
		}
	}
	return `:query "[{ ${fields.join(', ')} }]" <code | file://path>`;
}

/** Validates each query against its own type's schema and, on failure, prints a template for that type. */
export function validateQueries(output: ReplOutput, queries: readonly Query[]): boolean {
	for(const q of queries) {
		const type = q?.type;
		if(typeof type !== 'string' || (!Object.hasOwn(SupportedQueries, type) && !Object.hasOwn(SupportedVirtualQueries, type))) {
			output.stderr(`Unknown query type ${italic(JSON.stringify(type), output.formatter)}, use ${bold(':query help', output.formatter)} for the list of queries.`);
			return false;
		}
		const def = Object.hasOwn(SupportedQueries, type) ? SupportedQueries[type] as SupportedQuery : undefined;
		const { error } = (def?.schema ?? VirtualQuerySchema()).validate(q);
		if(error) {
			output.stderr(`Invalid ${bold('@' + type, output.formatter)} query:`);
			for(const detail of error.details) {
				output.stderr(`  - ${detail.message}`);
			}
			if(def) {
				if(def.syntax !== undefined) {
					output.stderr(`  Short form: ${bold(':query ' + def.syntax, output.formatter)}`);
				}
				output.stderr(`  Template: ${italic(queryTemplate(type, def.schema), output.formatter)}`);
			}
			return false;
		}
	}
	return true;
}

/** A query as a file states it, `query` is what a compound query combines */
type QueryInFile = { readonly type?: string, readonly query?: string };

/** The queries in the text of a json file. With a `type` only those of this type, which then do not have to state it. */
function parseQueryFile(text: string, type: string | undefined): Query[] {
	const queries = [JSON.parse(text) as QueryInFile | QueryInFile[]].flat();
	if(!queries.every(isPlainObject)) {
		throw new Error('it must hold a query object or an array of them');
	}
	if(type === undefined && queries.some(q => (q).type === undefined)) {
		throw new Error('every query in it needs a "type"');
	}
	const ofType = type === undefined ? queries : queries.map(q => ({ type, ...q })).filter(q => q.type === type || q.query === type);
	if(ofType.length === 0) {
		throw new Error(`it holds no ${type === undefined ? '' : `@${type} `}query`);
	}
	return ofType as Query[];
}

/** The slicing criteria a query names, whatever it calls them. */
function criteriaOf(query: Query): SlicingCriterion[] {
	const { criteria, criterion, filter, focus, ids, call } = query as Partial<Record<'criteria' | 'criterion' | 'filter' | 'focus' | 'ids' | 'call', SlicingCriterion | SlicingCriterion[]>>;
	return [criteria, criterion, filter, focus, ids, call].flatMap(c => c ?? []);
}

async function processQueryArgs({ output, analyzer, remainingArgs, remote }: ReplCodeCommandInformation): Promise<undefined | { parsedQuery: Query[], query: QueryResults, analyzer: ReadonlyFlowrAnalysisProvider }> {
	const query = remainingArgs.shift();

	if(!query) {
		output.stderr('No query provided, use \':query help\' to get more information.');
		return;
	}
	if(query === 'help') {
		printQueryHelp(output);
		return;
	}
	// `?<type>` (or `? <type>`) documents a query instead of running it; a bare `?` lists them all
	if(query.startsWith('?')) {
		printQueryDoc(output, query.slice(1) || (remainingArgs.shift() ?? ''));
		return;
	}

	let parsedQuery: Query[];
	let input: string | undefined;
	const type = query.startsWith('@') ? query.slice(1) : undefined;
	const file = type === undefined ? query : remainingArgs[0] ?? '';
	let queryFile: Query[] | undefined;
	try {
		const text = await readQueryFile(file, type !== undefined, { analyzer, remote });
		queryFile = text === undefined ? undefined : parseQueryFile(text, type);
	} catch(e) {
		output.stderr(`Can not read the queries of ${bold(file, output.formatter)}: ${errorMessage(e)}`);
		return;
	}
	if(queryFile !== undefined) {
		parsedQuery = queryFile;
		if(!validateQueries(output, parsedQuery)) {
			return;
		}
		input = remainingArgs.slice(type === undefined ? 0 : 1).join(' ').trim();
	} else if(query.startsWith('@')) {
		const queryName = query.slice(1);
		const queryObj = SupportedQueries[queryName as keyof typeof SupportedQueries] as SupportedQuery;
		if(queryObj?.fromLine) {
			const parseResult = queryObj.fromLine(output, remainingArgs, analyzer.flowrConfig);
			const q = parseResult.query;
			parsedQuery = q ? (Array.isArray(q) ? q : [q]) : [];
			input = parseResult.rCode;
		} else {
			parsedQuery = [{ type: query.slice(1) as SupportedQueryTypes } as Query];
			input = remainingArgs.join(' ').trim();
		}
		if(!validateQueries(output, parsedQuery)) {
			return;
		}
	} else if(query.startsWith('[')) {
		parsedQuery = JSON.parse(query) as Query[];
		if(!validateQueries(output, parsedQuery)) {
			return;
		}
		input = remainingArgs.join(' ').trim();
	} else {
		parsedQuery = [{ type: 'call-context', callName: query }];
		input = remainingArgs.join(' ').trim();
	}

	if(parsedQuery.length === 0) {
		return;
	}
	if(input) {
		if(!await analyzeInput({ output, analyzer, remote }, unwrapQuotedInput(input))) {
			return;
		}
	}

	const criteria = parsedQuery.flatMap(criteriaOf);
	if(criteria.length > 0) {
		try {
			resolveSliceCriteria(criteria, await analyzer.normalize());
		} catch(e) {
			output.stderr(errorMessage(e));
			return;
		}
	}

	return { query: await executeQueries({ analyzer }, parsedQuery), parsedQuery, analyzer };
}

const ConfigLineRegex = /^(@config)(?:\s+([\s\S]*))?$/;

/**
 * Function for splitting the input line.
 * All input is treated as arguments, no R code is separated so that the individual queries can handle it.
 * `@config` is passed its rest-of-line untouched, since its own `fromLine` reads a single raw token and the
 * generic tokenizer would otherwise strip quotes out of a `+path=["a"]` value.
 */
function parseQueryArgs(line: string) {
	const configMatch = ConfigLineRegex.exec(line);
	if(configMatch) {
		const [, name, rest] = configMatch;
		return { rCode: undefined, remaining: rest === undefined ? [name] : [name, rest] };
	}
	const [query, rest] = splitQueryFromRest(line);
	return {
		rCode:     undefined,
		/* the rest keeps its quotes: they belong to the R code, where dropping them turns a string into a symbol */
		remaining: [query, ...splitAtEscapeSensitive(rest, false)]
	};
}

/**
 * Undoes a wrapping of the whole code in quotes, as `:query \@dependencies "library(x)"` writes it. Double quotes
 * undo their escapes as R does, so `\n` separates statements; an escape R rejects, e.g. in a Windows path, is kept as written.
 */
function unwrapQuotedInput(code: string): string {
	const quote = code[0];
	if((quote !== '"' && quote !== '\'') || closingQuote(code) !== code.length - 1) {
		return code;
	}
	const inner = code.slice(1, -1);
	return quote === '"' ? unescapeRString(inner) ?? inner : inner;
}

/**
 * Separates the query from everything after it. The query is either a bare token (`@static-slice`) or the
 * quoted JSON form (`"[{\"type\": ...}]"`), whose escapes are undone; the rest is handed on verbatim.
 */
function splitQueryFromRest(line: string): readonly [query: string, rest: string] {
	const trimmed = line.trimStart();
	const [query = ''] = splitAtEscapeSensitive(trimmed, false);
	const isQuoted = (query[0] === '"' || query[0] === '\'') && (closingQuote(query) ?? query.length - 1) === query.length - 1;
	return [isQuoted ? unescapeArg(query.slice(1, closingQuote(query))) : query, trimmed.slice(query.length).trimStart()];
}

export const queryCommand: ReplCodeCommand = {
	description:   'Query the given R code (use \'help\' for more information)',
	isCodeCommand: true,
	usageExample:  ':query "<query>" <code>',
	aliases:       [],
	script:        false,
	argsParser:    parseQueryArgs,
	fn:            async(information) => {
		const { output } = information;
		const totalStart = Date.now();
		const results = await processQueryArgs(information);
		const totalEnd = Date.now();
		if(results) {
			output.stdout(await asciiSummaryOfQueryResult(output.formatter, totalEnd - totalStart, results.query, results.analyzer, results.parsedQuery));
		}
	}
};

export const queryStarCommand: ReplCodeCommand = {
	description:   'Similar to query, but returns the output in json format.',
	isCodeCommand: true,
	usageExample:  ':query* <query> <code>',
	aliases:       [],
	script:        false,
	argsParser:    parseQueryArgs,
	fn:            async(information) => {
		const { output } = information;
		const results = await processQueryArgs(information);
		if(results) {
			const json = Record.map(results.query, ([query, queryResults]: [SupportedQueryTypes, BaseQueryResult]) =>
				[query, (SupportedQueries[query] as SupportedQuery)?.jsonFormatter?.(queryResults) ?? queryResults]
			);
			output.stdout(JSON.stringify(json, jsonReplacer));
		}
	}
};
