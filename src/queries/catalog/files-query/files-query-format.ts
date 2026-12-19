import type { BaseQueryFormat, BaseQueryResult, BasicQueryData } from '../../base-query-format';
import { bold, ColorEffect, Colors } from '../../../util/text/ansi';
import Joi from 'joi';
import { queryHeader } from '../../query-print';
import type { ParsedQueryLine, QueryResults, SupportedQuery } from '../../query';
import type { NodeId } from '../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { FileRole } from '../../../project/context/flowr-file';
import { jsonReplacer } from '../../../util/json';
import type { ReplOutput } from '../../../cli/repl/commands/repl-main';
import type { FlowrConfig } from '../../../config';
import { type CommandCompletions, completePrefixedList } from '../../../cli/repl/completion';
import { metaSince } from '../../query-meta';
import { ForeignRegex } from '../../../util/text/regex';

/** Executes the given files queries using the provided analyzer. */
export function executeFileQuery({ analyzer }: BasicQueryData, queries: readonly FilesQuery[]): Promise<FilesQueryResult> {
	const start = Date.now();
	const base = analyzer.inspectContext().files.getAllFiles();

	let files: FileQueryInfo[] = [];
	const foundFingerprints = new Set<string>();
	for(const query of queries) {
		if(query.matchesPathRegex === undefined && query.roles === undefined) {
			files = base.map(l => ({ roles: l.roles, content: l.content(), path: l.path() }));
			break;
		}
		const pathRegex = query.matchesPathRegex ? ForeignRegex.compile(query.matchesPathRegex) : undefined;
		for(const file of base) {
			const fingerprint = `${file.roles?.join(':')}:::${file.path()}`;
			if(foundFingerprints.has(fingerprint)) {
				continue;
			}
			if(pathRegex && !pathRegex.test(file.path())) {
				continue;
			}
			if((query.roles?.length ?? 0) > 0 && !query.roles?.every(r => file.roles?.includes(r))) {
				continue;
			}
			foundFingerprints.add(fingerprint);
			files.push({ roles: file.roles, content: file.content(), path: file.path() });
		}
	}

	return Promise.resolve({ ...metaSince(start), files });
}

/** Returns the content(s) of all files matching the given pattern. */
export interface FilesQuery extends BaseQueryFormat {
	readonly type:              'files';
	/** If you provide roles, only files with all the given roles are returned. Supply multiple queries if you want a union! */
	readonly roles?:            readonly FileRole[],
	readonly matchesPathRegex?: string;
}

export interface FileQueryInfo<T = object> {
	roles?:  readonly FileRole[],
	path:    string,
	content: T
}

export interface FilesQueryResult extends BaseQueryResult {
	files: FileQueryInfo[]
}

function summarizeObjectWithLimit(obj: object | string, limitChars = 500, limitLines = 10): string {
	const str = JSON.stringify(obj, jsonReplacer, 2);
	if(str.split('\n').length > limitLines) {
		const lines = str.split('\n').slice(0, limitLines);
		return lines.join('\n') + '\n... (truncated)';
	} else if(str.length > limitChars) {
		return str.slice(0, limitChars) + '... (truncated)';
	} else {
		return str;
	}
}

function rolesFromInput(rolesPart: readonly string[]): { valid: FileRole[], invalid: string[] } {
	return rolesPart
		.reduce((acc, roleName) => {
			roleName = roleName.trim();
			// check if it is one of the values
			if(Object.values(FileRole).includes(roleName as FileRole)) {
				acc.valid.push(roleName as FileRole);
			} else {
				acc.invalid.push(roleName);
			}
			return acc;
		}, { valid: [] as FileRole[], invalid: [] as string[] });
}

const rolePrefix = 'role:';

function filesQueryLineParser(output: ReplOutput, line: readonly string[], _config: FlowrConfig): ParsedQueryLine<'files'> {
	let roles: FileRole[] | undefined = undefined;
	let input: string | undefined = undefined;
	if(line.length > 0 && line[0].startsWith(rolePrefix)) {
		const rolesPart = line[0].slice(rolePrefix.length).split(',');
		const parseResult = rolesFromInput(rolesPart);
		if(parseResult.invalid.length > 0) {
			output.stderr(`Invalid roles: ${parseResult.invalid.map(r => bold(r, output.formatter)).join(', ')}`
				+ `\nValid roles are: ${Object.values(FileRole).map(r => bold(r, output.formatter)).join(', ')}`);
		}
		roles = parseResult.valid;
		input = line[1];
	} else if(line.length > 0) {
		input = line[0];
	}
	return { query: [{ type: 'files', roles }], rCode: input };
}

function filesQueryCompleter(line: readonly string[], startingNewArg: boolean, _config: FlowrConfig): CommandCompletions {
	return completePrefixedList(line, startingNewArg, rolePrefix, Object.values(FileRole));
}

function guessProto(obj: object): string | undefined {
	if(obj === null || obj === undefined) {
		return undefined;
	} else if(typeof obj !== 'object') {
		return typeof obj;
	} else if('prototype' in obj && obj.prototype && typeof obj.prototype === 'object') {
		const proto = obj.prototype as { constructor: { name: unknown } };
		if(proto.constructor && typeof proto.constructor.name === 'string') {
			return proto.constructor.name;
		}
	}
	return undefined;
}

export const FilesQueryDefinition = {
	title:           'Files Query',
	executor:        executeFileQuery,
	asciiSummarizer: (formatter, _analyzer, queryResults, result) => {
		const out = queryResults as QueryResults<'files'>['files'];
		result.push(queryHeader('files', formatter, out['.meta'].timing, true));
		result.push(`   ╰ Found ${out.files.length} file${out.files.length === 1 ? '' : 's'}`);
		for(const f of out.files) {
			const nam = guessProto(f.content);
			result.push(`      ╰ ${bold(f.path, formatter)}${nam ? ' ' + formatter.format(nam, { effect: ColorEffect.Foreground, color: Colors.White }) : ''}${f.roles ? ` [role: ${f.roles.join(', ')}]` : ''}:`);
			const summary = summarizeObjectWithLimit(f.content, 250);
			for(const line of summary.split('\n')) {
				result.push(`          ${line}`);
			}
		}
		return true;
	},
	completer: filesQueryCompleter,
	fromLine:  filesQueryLineParser,
	syntax:    '@files [role:<r1>,<r2>,...] <code | file://path>',
	schema:    Joi.object({
		type:  Joi.string().valid('files').required().description('The type of the query.'),
		roles: Joi.array().optional().items(
			Joi.string().valid(...Object.values(FileRole))
		).description('Optional roles of the files to query. If not provided, all roles are considered.'),
		matchesPathRegex: Joi.string().optional().description('An optional regular expression to match the file paths against.')
	}).description('The file query finds files in the project based on their roles and path patterns.'),
	examples: [
		{
			title:       'The files of the analysis',
			description: 'Without roles or a path, the answer lists every file of the project with its roles and content, here `analysis.R` and `DESCRIPTION`.',
			code:        'file://analysis.R',
			query:       { type: 'files' },
			files:       [{ name: 'analysis.R', content: 'x <- 1' }, { name: 'DESCRIPTION', content: 'Package: demo\nVersion: 0.1.0' }]
		},
		{
			title:       'Files by path',
			description: '`matchesPathRegex` keeps the files whose path matches the regular expression, here only `analysis.R`.',
			code:        'file://analysis.R',
			query:       { type: 'files', matchesPathRegex: '\\.R$' },
			files:       [{ name: 'analysis.R', content: 'x <- 1' }, { name: 'DESCRIPTION', content: 'Package: demo\nVersion: 0.1.0' }]
		}
	],
	flattenInvolvedNodes: (_: BaseQueryResult): NodeId[] => {
		return [];
	}
} as const satisfies SupportedQuery<'files'>;
