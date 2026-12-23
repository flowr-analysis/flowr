import type { BaseQueryFormat, BaseQueryResult, BasicQueryData } from '../../base-query-format';
import type { OutputFormatter } from '../../../util/text/ansi';
import Joi from 'joi';
import { summarizeIdsIfTooLong, queryHeader } from '../../query-print';
import type { NodeId } from '../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import type { SourceRange } from '../../../util/range';
import type { ReplOutput } from '../../../cli/repl/commands/repl-main';
import type { FlowrConfig } from '../../../config';
import type { ParsedQueryLine, SupportedQuery } from '../../query';
import { criteriaQueryCompleter, queryLineCode, sliceCriteriaParser } from '../../../cli/repl/parser/slice-query-parser';
import { RNode } from '../../../r-bridge/lang-4.x/ast/model/model';
import { metaSince } from '../../query-meta';
import type { AstIdMap, RNodeWithParent } from '../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import { isNotUndefined } from '../../../util/assert';
import { SlicingCriterion } from '../../../slicing/criterion/parse';

/** the file of the node, the one of the nearest node around it that names one, `@inline` for code of no file */
function fuzzyFindFile(node: RNodeWithParent | undefined, idMap: AstIdMap): string {
	if(node?.info.file) {
		return node.info.file;
	}
	for(const parent of RNode.iterateParents(node, idMap)) {
		if(parent.info.file) {
			return parent.info.file;
		}
	}
	return '@inline';
}

/** The range reported for a node under the requested {@link LocationMapSpan}, falling back to its own location. */
function rangeOf(node: RNodeWithParent, idMap: AstIdMap, span: LocationMapSpan): SourceRange {
	if(span === LocationMapSpan.Token) {
		return node.location as SourceRange;
	}
	const of = span === LocationMapSpan.Statement ? RNode.topLevelStatement(node, idMap) : node;
	return RNode.span(of) ?? node.location as SourceRange;
}

/**
 * Executes a location map query
 * @see {@link LocationMapQuery}
 */
export async function executeLocationMapQuery({ analyzer }: BasicQueryData, queries: readonly LocationMapQuery[]): Promise<LocationMapQueryResult> {
	const ast = await analyzer.normalize();
	const start = Date.now();
	const requested = queries.flatMap(q => q.ids ?? []);
	const all = queries.some(q => !q.ids?.length);
	const criteriaOfInterest = new Set(requested.map(c => SlicingCriterion.tryParse(c, ast.idMap)).filter(isNotUndefined));
	const locationMap: LocationMapQueryResult['map'] = { files: {}, ids: {} };
	let count = 0;
	const inverseMap = new Map<string, number>();
	await analyzer.dataflow(); // ensure all files are considered
	for(const file of analyzer.inspectContext().files.consideredFilesList()) {
		locationMap.files[count] = file;
		inverseMap.set(file, count);
		count++;
	}

	const span = queries.find(q => q.span !== undefined)?.span ?? LocationMapSpan.Token;
	for(const [id, node] of ast.idMap.entries()) {
		/* asking for ids none of which resolve yields nothing, not everything */
		if(node.location && (all || criteriaOfInterest.has(id))) {
			const file = fuzzyFindFile(node, ast.idMap);
			locationMap.ids[id] = [inverseMap.get(file) ?? -1, rangeOf(node, ast.idMap, span)];
		}
	}

	return { ...metaSince(start), map: locationMap };
}

/**
 * How much of the source an entry of the {@link LocationMapQueryResult} covers: the `<-` of a multi-line
 * assignment is a single `token`, while its subtree (`full`) is the whole assignment.
 */
export enum LocationMapSpan {
	/** the location of the node itself, which for an operator or a call name is just that token */
	Token     = 'token',
	/** the range the whole subtree of the node covers, see {@link RNode.span} */
	Full      = 'full',
	/** the {@link Full} range of the top-level statement the node belongs to, see {@link RNode.topLevelStatement} */
	Statement = 'statement'
}

export interface LocationMapQuery extends BaseQueryFormat {
	readonly type:  'location-map';
	/** Optional list of ids to filter the results by. If not provided, all ids will be included. */
	readonly ids?:  readonly SlicingCriterion[];
	/** How much of the source the reported range covers, {@link LocationMapSpan.Token} by default. */
	readonly span?: LocationMapSpan;
}

export type FileId = number & { readonly __fileId?: unique symbol };
export type FilePath = string & { readonly __filePath?: unique symbol };

export interface LocationMapQueryResult extends BaseQueryResult {
	readonly map: {
		files: Record<FileId, FilePath>;
		ids:   Record<NodeId, [FileId, SourceRange]>
	}
}

function locationMapLineParser(_output: ReplOutput, line: readonly string[], _config: FlowrConfig): ParsedQueryLine<'location-map'> {
	const criteria = sliceCriteriaParser(line[0]);
	const rest = criteria ? line.slice(1) : line;
	const span = (Object.values(LocationMapSpan) as string[]).includes(rest[0]) ? rest[0] as LocationMapSpan : undefined;
	return { query: { type: 'location-map', ids: criteria, ...(span ? { span } : {}) }, rCode: queryLineCode(rest, span ? 1 : 0) };
}

export const LocationMapQueryDefinition = {
	title:           'Location Map Query',
	executor:        executeLocationMapQuery,
	asciiSummarizer: (formatter: OutputFormatter, _analyzer: unknown, queryResults: BaseQueryResult, result: string[]) => {
		const out = queryResults as LocationMapQueryResult;
		result.push(queryHeader('location-map', formatter, out['.meta'].timing));
		result.push('   ╰ File List:');
		for(const [id, file] of Object.entries(out.map.files)) {
			result.push(`      ╰ ${id}: \`${file}\``);
		}
		result.push(`   ╰ Id List: {${summarizeIdsIfTooLong(formatter, Object.keys(out.map.ids))}}`);
		return true;
	},
	fromLine:  locationMapLineParser,
	completer: criteriaQueryCompleter,
	syntax:    '@location-map [(<crit>;...)] [token|full|statement] <code | file://path>',
	examples:  [
		{
			title:       'Where the ids live',
			description: 'Without `ids`, the answer maps every node id to its file and range.',
			code:        'x <- 1\ny <- 2',
			query:       { type: 'location-map' }
		},
		{
			title:       'Only some ids',
			description: '`ids` keeps only the ids of the criteria named, here the `y` on line 2.',
			code:        'x <- 1\ny <- 2',
			query:       { type: 'location-map', ids: ['2@y'] }
		},
		{
			title:       'The whole statement',
			description: '`span` reports the statement a node belongs to, so the range of `a` covers the whole function.',
			code:        'f <- function(a) {\n  a\n}',
			query:       { type: 'location-map', ids: ['2@a'], span: LocationMapSpan.Statement }
		}
	],
	schema: Joi.object({
		type: Joi.string().valid('location-map').required().description('The type of the query.'),
		ids:  Joi.array().items(Joi.string()).optional().description('Optional list of ids to filter the results by.'),
		span: Joi.string().valid(...Object.values(LocationMapSpan)).optional().description('How much of the source the reported range covers: the token itself (default), the whole subtree of the node, or the top-level statement it belongs to.')
	}).description('The location map query retrieves the location of every id in the ast.')
} as const satisfies SupportedQuery<'location-map'>;
