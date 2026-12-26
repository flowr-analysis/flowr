import type { BrandedNamespace } from '../../../dataflow/environments/identifier';
import type { BaseQueryFormat, BaseQueryResult } from '../../base-query-format';
import Joi from 'joi';
import type { ParsedQueryLine, SupportedQuery } from '../../query';
import type { ReplOutput } from '../../../cli/repl/commands/repl-main';
import type { FlowrConfig } from '../../../config';
import type { FunctionOrigins } from '../signature-query/function-origin';
import { SignatureQueryDefinition } from '../signature-query/signature-query-format';
import { pushFunctionOrigins } from '../signature-query/signature-query-render';
import { optionsOf, queryAlias } from '../../query-alias';

/** Alias of the {@link SignatureQuery} with `origins`, calling the `function` `name`. */
export interface FunctionInfoQuery extends BaseQueryFormat {
	readonly type:      'function-info';
	/** the bare function/symbol name to look up */
	readonly name:      string;
	/** restrict the package list to these names; every exporting package when omitted */
	readonly packages?: readonly BrandedNamespace[];
}

/** The answer for the last query of the request, ask the {@link SignatureQuery} for several names at once. */
export interface FunctionInfoQueryResult extends BaseQueryResult, FunctionOrigins {}

function functionInfoLineParser(_output: ReplOutput, line: readonly string[], _config: FlowrConfig): ParsedQueryLine<'function-info'> {
	const [name, ...packages] = line.filter(t => t.length > 0);
	return { query: name ? [{ type: 'function-info', name, ...(packages.length > 0 ? { packages } : {}) }] : undefined };
}

export const FunctionInfoQueryDefinition = {
	...queryAlias<FunctionInfoQuery, FunctionInfoQueryResult, typeof SignatureQueryDefinition>({
		type:    'function-info',
		title:   'Function Info Query',
		aliasOf: { type: 'signature', origins: true },
		of:      SignatureQueryDefinition,
		note:    'for one `function`, here called `name`',
		options: {
			name: Joi.string().required().description('The bare function/symbol name to look up.'),
			...optionsOf(SignatureQueryDefinition, 'packages')
		},
		toQueries: queries => queries.slice(-1).map(({ name, packages }) => ({ function: name, packages })),
		toResult:  ({ origins = [] }) => origins[0],
		summarize: (formatter, result, _analyzer, queries) => {
			const lines: string[] = [];
			pushFunctionOrigins(lines, formatter, result, queries.flatMap(q => q.packages ?? []));
			return lines;
		}
	}),
	completer: undefined,
	fromLine:  functionInfoLineParser,
	syntax:    '@function-info <name> [<package>...]'
} as const satisfies SupportedQuery<'function-info'>;
