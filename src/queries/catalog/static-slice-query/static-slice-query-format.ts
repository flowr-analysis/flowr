import { SliceDirection } from '../../../util/slice-direction';
import type { BrandedNamespace } from '../../../dataflow/environments/identifier';
import { type BasicQueryData, type BaseQueryFormat, type BaseQueryResult, invalidQueryLine } from '../../base-query-format';
import type { PipelineOutput } from '../../../core/steps/pipeline/pipeline';
import type { DEFAULT_DATAFLOW_PIPELINE, DEFAULT_SLICE_WITHOUT_RECONSTRUCT_PIPELINE, DEFAULT_SLICING_PIPELINE } from '../../../core/steps/pipeline/default-pipelines';
import type { SlicingCriteria } from '../../../slicing/criterion/parse';
import type { ParsedQueryLine, SupportedQuery } from '../../query';
import Joi from 'joi';
import type { NodeId } from '../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import type { ReplOutput } from '../../../cli/repl/commands/repl-main';
import type { FlowrConfig } from '../../../config';
import { StaticSliceFlags, criteriaQueryCompleter, describeSliceFlags, diceCriteriaParser, queryLineCode, sliceCriteriaParser, sliceDirectionParser, sliceQueryOptionsParser, sliceRemovalParser, warnAboutSliceFlags } from '../../../cli/repl/parser/slice-query-parser';
import { summarizeSliceResults, type SliceQueryOptions, SliceQueryOptionsSchema, reconstructSlice, resolveSliceCriteria, sliceResultKey, sliceResultKeys, timedSliceEntry } from '../slice-query-options';
import type { SliceResult } from '../../../slicing/static/slicer-types';
import { staticDice, staticSlice } from '../../../slicing/static/static-slicer';
import { log } from '../../../util/log';
import { metaSince } from '../../query-meta';
import { Dataflow } from '../../../dataflow/graph/df-helper';
import { keptAfterRemoval, staticRemovalSlice } from '../../../slicing/static/removal-slice';
import type { DataflowGraph } from '../../../dataflow/graph/graph';
import type { DataflowInformation } from '../../../dataflow/info';
import type { NormalizedAst } from '../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import type { ReadOnlyFlowrAnalyzerContext } from '../../../project/context/flowr-analyzer-context';
import { RFunctionDefinition } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';
import { RNode } from '../../../r-bridge/lang-4.x/ast/model/model';
import type { DependencyInfo } from '../dependencies-query/dependencies-query-format';

/** what a static slice is of, which is what its result is keyed by when it was given no name */
const slicedBy = ({ from, criteria }: StaticSliceQuery): string => `${from ? `${from.join(',')}->` : ''}${criteria.join(',')}`;

/**
 * The key a static slice query's result is reported under: the {@link SliceQueryOptions#name|name} it was given,
 * else what it slices. Within a request use {@link sliceResultKeys}, which settles two queries wanting one key.
 */
export function fingerPrintOfQuery(query: StaticSliceQuery): string {
	return sliceResultKey(query, slicedBy);
}

/** The nodes the ids are computed from, see {@link StaticSliceQuery#provenance}. */
function provenanceOf(ids: readonly NodeId[], withinFunction: boolean | undefined, graph: DataflowGraph, { idMap }: NormalizedAst): SliceResult {
	const result = new Set(ids.flatMap(id => {
		const fdef = withinFunction ? RFunctionDefinition.wrappingFunctionDefinition(idMap.get(id), idMap) : undefined;
		return [...Dataflow.provenance(id, graph, fdef ? RNode.collectAllIds(fdef) : undefined)];
	}));
	return { timesHitThreshold: 0, result, slicedFor: ids };
}

function sliceOf(query: StaticSliceQuery, ids: readonly NodeId[], ctx: ReadOnlyFlowrAnalyzerContext, info: DataflowInformation, ast: NormalizedAst, threshold: number | undefined): Readonly<SliceResult> {
	const { from, provenance, withinFunction, includeCallees, direction = SliceDirection.Backward } = query;
	if(from) {
		return staticDice(ctx, info, ast, resolveSliceCriteria(from, ast), ids, threshold, includeCallees);
	}
	return provenance ? provenanceOf(ids, withinFunction, info.graph, ast)
		: staticSlice({ ctx, info, ast, ids, direction, threshold, includeCallees });
}

/**
 * Execute static slice queries, catching duplicates with the same fingerprint
 * @param analyzer - The basic query data containing the analyzer
 * @param queries  - The static slice queries to execute
 * @returns        The results of the static slice queries
 */
export async function executeStaticSliceQuery({ analyzer }: BasicQueryData, queries: readonly StaticSliceQuery[]): Promise<StaticSliceQueryResult> {
	const start = Date.now();
	const results: StaticSliceQueryResult['results'] = {};
	const keys = sliceResultKeys(queries, slicedBy);
	for(const [at, query] of queries.entries()) {
		const key = keys[at];
		if(results[key]) {
			log.warn(`Duplicate Key for slicing-query: ${key}, skipping...`);
			continue;
		}
		const sliceStart = Date.now();
		const n = await analyzer.normalize();
		const df = await analyzer.dataflow();
		const ids = resolveSliceCriteria(query.criteria, n);
		const threshold = analyzer.flowrConfig.solver.slicer?.threshold;
		const packagesOf = (nodes: Iterable<NodeId>) => query.reportPackages ? [...Dataflow.packagesOf(nodes, df.graph)] : undefined;
		if(query.removal) {
			/* the plots, devices and saves the dependencies state are what a removed plot takes along */
			const dependencies = await analyzer.query({ type: 'dependencies' });
			const removed = staticRemovalSlice(analyzer.inspectContext(), df, n, ids, Object.values(dependencies).filter(Array.isArray).flat() as DependencyInfo[], threshold).result;
			const kept = keptAfterRemoval(n, removed);
			results[key] = { packages: packagesOf(removed), ...timedSliceEntry(query, { timesHitThreshold: 0, result: removed, slicedFor: ids }, Date.now() - sliceStart,
				() => reconstructSlice(n, df.graph, kept, query)) };
			continue;
		}
		const slice = sliceOf(query, ids, analyzer.inspectContext(), df, n, threshold);
		results[key] = { packages: packagesOf(slice.result), ...timedSliceEntry(query, slice, Date.now() - sliceStart,
			() => reconstructSlice(n, df.graph, slice.result, query)) };
	}
	return { ...metaSince(start), results };
}

/** Calculates and returns the static backward or forward slice from the given criteria */
export interface StaticSliceQuery extends BaseQueryFormat, SliceQueryOptions {
	readonly type:            'static-slice';
	/** The slicing criteria to use */
	readonly criteria:        SlicingCriteria,
	/** The direction to slice in. Defaults to backward slicing if unset. */
	readonly direction?:      SliceDirection
	/**
	 * Compute the removal slice instead (see {@link staticRemovalSlice}): the code that only exists for the criteria,
	 * which can go while the rest keeps working. The result holds the removed statements, and the reconstruction is the
	 * program without them. Ignores the {@link StaticSliceQuery#direction|direction}.
	 */
	readonly removal?:        boolean
	/**
	 * Keep only what lies on a path from these criteria to the {@link StaticSliceQuery#criteria|criteria} (a dice),
	 * the intersection of a forward slice from the former and a backward slice from the latter. Fixes the direction.
	 */
	readonly from?:           SlicingCriteria
	/**
	 * Only follow the dataflow back, see {@link Dataflow.provenance}: cheaper and coarser than a slice, as it neither
	 * tells the calls of a function apart nor follows into the functions called.
	 */
	readonly provenance?:     boolean
	/** With {@link StaticSliceQuery#provenance|provenance}, stop at the function definition the criterion is in. */
	readonly withinFunction?: boolean
}

/** One slice: the sliced ids, and the reconstructed code unless the query asked for {@link SliceQueryOptions#noReconstruction}. */
export type StaticSliceResult = Omit<PipelineOutput<typeof DEFAULT_SLICE_WITHOUT_RECONSTRUCT_PIPELINE>, keyof PipelineOutput<typeof DEFAULT_DATAFLOW_PIPELINE>>
	& Partial<Pick<PipelineOutput<typeof DEFAULT_SLICING_PIPELINE>, 'reconstruct'>>
	/** the packages the slice (or the removed code) calls into, only set with {@link SliceQueryOptions#reportPackages} */
	& { packages?: readonly BrandedNamespace[] };

export interface StaticSliceQueryResult extends BaseQueryResult {
	/**
	 * only contains the results of the slice steps to not repeat ourselves, this does not contain the reconstruction
	 * if you set the {@link SliceQueryOptions#noReconstruction|noReconstruction} flag.
	 *
	 * The keys are the {@link SliceQueryOptions#name|name} each query was given, and the serialized query
	 * (i.e., the result of `JSON.stringify`) for the ones given none. Without a name, multiple slice queries
	 * with the same query configuration are therefore _not_ re-executed.
	 */
	results: Record<string, StaticSliceResult>
}

const SliceCriterionHelp = [
	'Each criterion picks one element of the program, separate multiple ones with ";":',
	'  <line>@<name>       <name> in line <line>, preferring a call over the symbol (e.g. 2@x)',
	'  <line>@[<n>]<name>  the n-th occurrence of <name> in line <line> (e.g. 2@[2]x, 2@[-1]x)',
	'  <line>:<col>        the element starting at line <line>, column <col> (e.g. 2:5)',
	'  <line>~<col>        the innermost element containing line <line>, column <col> (e.g. 2~5)',
	'  <line>^             the top-level statement line <line> belongs to (e.g. 2^)',
	'  $<id>               the normalized node with the id <id> (e.g. $42)',
	'A negative <line> counts from the end; a trailing (file-regex) restricts to a file (e.g. 2@x(tmp/.*)).',
	`Append flags after the ")": ${describeSliceFlags(StaticSliceFlags)}.`,
	'Example: :query @static-slice (2@x;3:1)fc'
].join('\n');

function sliceQueryLineParser(output: ReplOutput, line: readonly string[], _config: FlowrConfig): ParsedQueryLine<'static-slice'> {
	const dice = diceCriteriaParser(line[0]);
	const criteria = dice?.to ?? sliceCriteriaParser(line[0]);
	const direction = sliceDirectionParser(line[0]);
	const options = sliceQueryOptionsParser(line[0]);
	if(!criteria || criteria.length === 0) {
		return invalidQueryLine(output, 'Invalid static-slice query format, slicing criteria must be given in the form "(criterion1;criterion2;...)"', SliceCriterionHelp);
	}
	warnAboutSliceFlags(output, line[0], StaticSliceFlags);

	return { query: [
		{
			type:      'static-slice',
			...dice && { from: dice.from },
			criteria:  criteria,
			direction: direction,
			...options,
			...sliceRemovalParser(line[0]) ? { removal: true } : {}
		}], rCode: queryLineCode(line) };
}

export const StaticSliceQueryDefinition = {
	title:           'Static Slice Query',
	executor:        executeStaticSliceQuery,
	perQueryResults: true,
	asciiSummarizer: (formatter, _analyzer, queryResults, result): boolean => summarizeSliceResults<Partial<StaticSliceQuery>>(
		formatter, 'static-slice', queryResults as StaticSliceQueryResult, result,
		/* the key of an alias holds the query of the alias */
		(key, q) => `Slice ${q?.criteria === undefined ? `"${key}"` : `for {${q.criteria.join(', ')}}`}`
	),
	fromLine:  sliceQueryLineParser,
	completer: criteriaQueryCompleter,
	syntax:    `@static-slice ([<crit>;...->]<crit>;...)[${StaticSliceFlags.map(f => f.flag).join('')}] <code | file://path>`,
	schema:    Joi.object({
		type:           Joi.string().valid('static-slice').required().description('The type of the query.'),
		criteria:       Joi.array().items(Joi.string()).min(1).required().description('The slicing criteria to use.'),
		direction:      Joi.string().valid(...Object.values(SliceDirection)).optional().description('The direction to slice in. Defaults to backward slicing if unset.'),
		from:           Joi.array().items(Joi.string()).min(1).optional().description('Keep only what lies on a path from these criteria to the `criteria` (a dice), which fixes the direction.'),
		provenance:     Joi.boolean().optional().description('Only follow the dataflow back: cheaper and coarser than a slice, as it neither tells the calls of a function apart nor follows into the functions called.'),
		withinFunction: Joi.boolean().optional().description('With `provenance`, stop at the function definition the criterion is in.'),
		removal:        Joi.boolean().optional().description('Compute the removal slice instead: the code that only exists for the criteria, which can go while the rest keeps working. The result holds the removed statements, the reconstruction the program without them.'),
		...SliceQueryOptionsSchema
	}).description('Slice query used to slice the dataflow graph'),
	examples: [
		{
			title:       'Forward slice',
			description: '`direction` slices forward from the criterion, so the answer holds what depends on `x`: its definition and `y`, but not `z`.',
			code:        'x <- 1\ny <- x + 1\nz <- 3',
			query:       { type: 'static-slice', criteria: ['1@x'], direction: SliceDirection.Forward }
		},
		{
			title:       'Removal slice',
			description: 'With `removal`, the slice holds the code that only exists for the criteria, here the line of `z`, and the reconstruction is the program without it.',
			code:        'x <- 1\ny <- x + 1\nz <- 3',
			query:       { type: 'static-slice', criteria: ['3@z'], removal: true }
		},
		{
			title:       'Between two points (dice)',
			description: 'With `from`, only the code carrying information from `x` on line 1 to `z` on line 3 is kept, so neither `y` nor the `print`.',
			code:        'x <- 1\ny <- 2\nz <- x + y\nprint(z)',
			query:       { type: 'static-slice', from: ['1@x'], criteria: ['3@z'] }
		},
		{
			title:       'Provenance within a function',
			description: 'The `b` on line 3 is computed from `a + 1` and the parameter `a`. With `withinFunction`, the `2` of the call is left out.',
			code:        'f <- function(a) {\n  b <- a + 1\n  b\n}\nf(2)',
			query:       { type: 'static-slice', criteria: ['3@b'], provenance: true, withinFunction: true, noReconstruction: true }
		}
	],
	flattenInvolvedNodes: (queryResults: BaseQueryResult) => {
		return Object.values((queryResults as StaticSliceQueryResult).results).flatMap(({ slice }) => [...slice.result]);
	}
} as const satisfies SupportedQuery<'static-slice'>;
