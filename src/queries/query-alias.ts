import Joi from 'joi';
import type { BaseQueryFormat, BaseQueryResult, BasicQueryData } from './base-query-format';
import type { Query, SupportedQuery } from './query';
import type { ReadonlyFlowrAnalysisProvider } from '../project/flowr-analyzer';
import { faint, type OutputFormatter } from '../util/text/ansi';
import { queryHeader } from './query-print';

/** What an alias stands for. */
export interface AliasOf {
	/** the aliased query with the settings the alias fixes */
	readonly query: Readonly<BaseQueryFormat>
	/** what differs beyond the settings, like an option of another name */
	readonly note?: string
}

/** What a definition has to offer to be aliased, its executor is typed by the alias. */
type AliasableDefinition = Pick<SupportedQuery, 'asciiSummarizer' | 'flattenInvolvedNodes' | 'completer' | 'syntax' | 'schema'> & {
	readonly executor: (data: BasicQueryData, queries: never) => Promise<BaseQueryResult>
};

type QueryOf<Of extends AliasableDefinition> = Parameters<Of['executor']>[1][number];
type ResultOf<Of extends AliasableDefinition> = Awaited<ReturnType<Of['executor']>>;

interface QueryAlias<Alias extends BaseQueryFormat, Result extends BaseQueryResult, Of extends AliasableDefinition> {
	readonly type:       Alias['type']
	readonly title:      string
	readonly aliasOf:    Partial<QueryOf<Of>> & BaseQueryFormat
	readonly of:         Of
	/** see {@link AliasOf.note} */
	readonly note?:      string
	/** the options of the alias besides its type, see {@link optionsOf} */
	readonly options?:   Joi.SchemaMap
	/** refuses what the options alone cannot rule out */
	readonly check?:     Joi.CustomValidator
	/** the queries the given ones stand for, without the settings of `aliasOf`; the same options if left out */
	readonly toQueries?: (queries: readonly Alias[]) => readonly object[]
	/** the answer in the format of the alias */
	readonly toResult:   (result: ResultOf<Of>, queries: readonly Alias[], data: BasicQueryData) => Omit<Result, '.meta'> | Promise<Omit<Result, '.meta'>>
	/** the lines of the summary below its header, those of the aliased query if left out */
	readonly summarize?: (formatter: OutputFormatter, result: Result, analyzer: ReadonlyFlowrAnalysisProvider, queries: readonly Alias[]) => readonly string[] | Promise<readonly string[]>
}

/** The given options of a query, for the schema of an alias offering them as well. */
export function optionsOf({ schema }: Pick<SupportedQuery, 'schema'>, ...names: readonly string[]): Joi.SchemaMap {
	return Object.fromEntries(names.map(name => [name, schema.extract(name)]));
}

/** What an alias stands for in one phrase: `@inspect-function with {"report":["recursive"]}` */
export function describeAlias({ query: { type, ...settings }, note }: AliasOf): string {
	return `@${type}${Object.keys(settings).length > 0 ? ` with ${JSON.stringify(settings)}` : ''}${note ? `, ${note}` : ''}`;
}

/**
 * Defines a query that is merely another name for a second one with fixed settings: that query answers it, the alias
 * only picks what it reports. New code should ask the aliased query itself.
 */
export function queryAlias<Alias extends BaseQueryFormat, Result extends BaseQueryResult, Of extends AliasableDefinition>(
	{ type, title, aliasOf, of, note, options, check, toQueries, toResult, summarize }: QueryAlias<Alias, Result, Of>
) {
	const alias: AliasOf = { query: aliasOf, note };
	const schema = Joi.object({
		type: Joi.string().valid(type).required().description('The type of the query.'),
		...options
	}).description(`Alias of ${describeAlias(alias)}.`);
	return {
		title,
		aliasOf:  alias,
		executor: async(data: BasicQueryData, queries: readonly Alias[]): Promise<Result> => {
			const result = await of.executor(data, (toQueries?.(queries) ?? queries).map(q => ({ ...q, ...aliasOf })) as never);
			return { '.meta': result['.meta'], ...await toResult(result as ResultOf<Of>, queries, data) } as Result;
		},
		asciiSummarizer: (async(formatter, analyzer, result, lines, queries) => {
			const header = `${queryHeader(type, formatter, result['.meta'].timing)} ${faint(`alias of ${describeAlias({ query: aliasOf })}`, formatter)}`;
			if(summarize) {
				lines.push(header, ...await summarize(formatter, result as Result, analyzer, queries as readonly BaseQueryFormat[] as readonly Alias[]));
				return true;
			}
			const own: string[] = [];
			const summarized = await of.asciiSummarizer(formatter, analyzer, result, own, queries);
			/* a single slice is printed as its code alone, without a header */
			lines.push(...own[0]?.startsWith('Query: ') ? [header, ...own.slice(1)] : own);
			return summarized;
		}) satisfies SupportedQuery['asciiSummarizer'],
		completer:            of.completer,
		schema:               check ? schema.custom(check) : schema,
		flattenInvolvedNodes: of.flattenInvolvedNodes ?? ((_: BaseQueryResult, __: readonly Query[]) => [])
	};
}
