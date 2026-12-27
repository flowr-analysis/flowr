import type { BaseQueryFormat } from '../base-query-format';
/**
 * The options shared by the queries that slice the dataflow graph (`static-slice` and `dice`), so both offer the
 * same knobs without repeating their definition, schema, or reconstruction handling.
 * @module
 */
import Joi from 'joi';
import type { NodeId } from '../../r-bridge/lang-4.x/ast/model/processing/node-id';
import type { NormalizedAst } from '../../r-bridge/lang-4.x/ast/model/processing/decorate';
import { type SlicingCriteria, CriteriaParseError, SlicingCriterion } from '../../slicing/criterion/parse';
import type { DataflowGraph } from '../../dataflow/graph/graph';
import { type InlineFull, type InlineSources, type ReconstructionResult, reconstructToCode } from '../../reconstruct/reconstruct';
import { buildSourceInlineMap } from '../../reconstruct/inline/source-inline-map';
import { doNotAutoSelect } from '../../reconstruct/auto-select/auto-select-defaults';
import { makeMagicCommentHandler } from '../../reconstruct/auto-select/magic-comments';
import type { OutputFormatter } from '../../util/text/ansi';
import { summarizeIdsIfTooLong, queryHeader } from '../query-print';

/** The options every slicing query understands, independent of how it picks the nodes to keep. */
export interface SliceQueryOptions {
	/**
	 * What to call this slice. The results are keyed by it, so a named slice comes back under its name rather
	 * than under the serialized query that produced it. Two slices of one request must not share a name.
	 */
	readonly name?:             string
	/** do not reconstruct the slice into readable code */
	readonly noReconstruction?: boolean
	/** Should the magic comments (force-including lines within the slice) be ignored? */
	readonly noMagicComments?:  boolean
	/**
	 * Inline resolvable `source()` calls into the reconstruction so the result is a single self-contained R text.
	 * Cyclic and unresolvable `source()` calls are kept verbatim and reported via `reconstruct.inlineWarnings`.
	 */
	readonly inlineSources?:    InlineSources
	/**
	 * Inline _every_ file into the reconstruction, in flowR's loading order (which respects implicit sources),
	 * independent of whether it is sourced explicitly; `'banner'` additionally precedes each file with a banner
	 * comment naming it. Overrides {@link inlineSources}.
	 */
	readonly inlineFull?:       InlineFull
	/**
	 * If set (and slicing backward), continue the slice past a function-definition boundary, also including
	 * the definition's binding and call sites. Defaults to `false`.
	 */
	readonly includeCallees?:   boolean
	/**
	 * Reconstruct the slice as the project's files rather than as one program, reported in
	 * {@link ReconstructionResult#files} in loading order with their paths. Without this only the entry file is
	 * reconstructed. Overridden by {@link inlineSources}/{@link inlineFull}, which produce the opposite.
	 */
	readonly perFile?:          boolean
	/** Also report the packages the slice calls into; see {@link Dataflow.packagesOf}. */
	readonly reportPackages?:   boolean
}

/** The Joi keys of {@link SliceQueryOptions}, to be spread into the schema of every slicing query. */
export const SliceQueryOptionsSchema = {
	name:             Joi.string().min(1).optional().description('What to call this slice: the results are keyed by it instead of by the serialized query.'),
	noReconstruction: Joi.boolean().optional().description('Do not reconstruct the slice into readable code.'),
	noMagicComments:  Joi.boolean().optional().description('Should the magic comments (force-including lines within the slice) be ignored?'),
	inlineSources:    Joi.alternatives(Joi.boolean(), Joi.string().valid('banner')).optional().description('Inline resolvable source() calls into the reconstruction so the result is a single self-contained R text; "banner" marks where each spliced file begins and ends with a banner comment naming it.'),
	inlineFull:       Joi.alternatives(Joi.boolean(), Joi.string().valid('banner')).optional().description('Inline all files into the reconstruction, in flowR\'s loading order and independent of whether they are sourced explicitly; "banner" precedes every file with a banner comment naming it.'),
	includeCallees:   Joi.boolean().optional().description('If set (and slicing backward), continue the slice past a function-definition boundary, also including the definition\'s binding and call sites, if the callers can influence what the slice holds or it has a side effect like printing.'),
	perFile:          Joi.boolean().optional().description('Reconstruct the slice as the project\'s files, reported in `reconstruct.files` in loading order with their paths, instead of only the entry file.'),
	reportPackages:   Joi.boolean().optional().description('Also report the packages the slice calls into, i.e. what this selection needs installed rather than what the whole program loads.')
} as const;

/** A query whose result may be asked for by name. */
interface NamableQuery extends BaseQueryFormat, Pick<SliceQueryOptions, 'name'> {}

/**
 * How a slicing query's result is keyed: under the name it was given, else under what it slices (`2@x`), which
 * is what a caller looks the result up by. Use {@link sliceResultKeys} for a whole request, as only there can
 * two queries be seen to want the same key.
 */
export function sliceResultKey<T extends NamableQuery>(query: T, describe: (query: T) => string): string {
	return query.name ?? describe(query);
}

/**
 * The keys a whole request's results are reported under (see {@link sliceResultKey}). Two queries that differ
 * only in their options would want the same key, and only one of them could be reported; those fall back to the
 * serialized query, so nothing is silently merged. Two *identical* queries still share one entry, as they must.
 */
export function sliceResultKeys<T extends NamableQuery>(queries: readonly T[], describe: (query: T) => string): string[] {
	const short = queries.map(q => sliceResultKey(q, describe));
	const claimed = new Map<string, string>();
	const collided = new Set<string>();
	for(const [i, query] of queries.entries()) {
		const serialized = JSON.stringify(query);
		const first = claimed.get(short[i]);
		if(first === undefined) {
			claimed.set(short[i], serialized);
		} else if(first !== serialized) {
			collided.add(short[i]);
		}
	}
	return queries.map((query, i) => query.name === undefined && collided.has(short[i]) ? JSON.stringify(query) : short[i]);
}

/** Whether a result key is a serialized query rather than the name someone gave the slice. */
export function isSerializedQuery(key: string): boolean {
	return key.startsWith('{');
}

/**
 * Resolves the criteria to their node ids, reporting those that match no node: they would slice nothing,
 * as {@link SlicingCriterion.convertAll} keeps them verbatim.
 */
export function resolveSliceCriteria(criteria: SlicingCriteria, ast: NormalizedAst): NodeId[] {
	const ids = SlicingCriterion.convertAll(criteria, ast.idMap);
	const unresolved = criteria.filter((_, i) => !ast.idMap.has(ids[i]));
	if(unresolved.length > 0) {
		throw new CriteriaParseError(`the slicing criteria ${unresolved.map(c => `'${c}'`).join(', ')} match no element of the program`);
	}
	return ids;
}

/** Reconstruct the given `nodes` of `ast`, honoring the inlining, per-file, and magic-comment options. */
export function reconstructSlice(ast: NormalizedAst, graph: DataflowGraph, nodes: ReadonlySet<NodeId>, options: SliceQueryOptions): ReconstructionResult {
	const { inlineSources, inlineFull, perFile, noMagicComments } = options;
	const inlining = inlineSources || inlineFull;
	return reconstructToCode(ast, {
		nodes,
		inlineSources,
		inlineFull,
		reconstructFiles: perFile && !inlining ? 'all' : undefined,
		sourceMap:        inlining ? buildSourceInlineMap(ast, graph) : undefined
	}, noMagicComments ? doNotAutoSelect : makeMagicCommentHandler(doNotAutoSelect));
}

/** A value reported together with how long producing it took. */
type Timed<T> = T & { readonly '.meta': { readonly timing: number } };

/**
 * How a slicing query reports one result: the slice with the time it took, and -- unless the query asked for
 * none -- the reconstruction with its own. `static-slice` and `dice` differ in what they slice, not in how they
 * report it, so both build their entry here; `reconstruct` is only called when one is wanted, and is timed
 * around that call alone.
 */
export function timedSliceEntry<Slice extends object>(
	options: SliceQueryOptions, slice: Slice, sliceTiming: number, reconstruct: () => ReconstructionResult
): { slice: Timed<Slice>, reconstruct?: Timed<ReconstructionResult> } {
	const timedSlice = { ...slice, '.meta': { timing: sliceTiming } };
	if(options.noReconstruction) {
		return { slice: timedSlice };
	}
	const start = Date.now();
	const result = reconstruct();
	return { slice: timedSlice, reconstruct: { ...result, '.meta': { timing: Date.now() - start } } };
}

interface SliceSummaryInput {
	readonly results: Readonly<Record<string, {
		readonly slice:        { readonly result: ReadonlySet<NodeId> },
		readonly reconstruct?: { readonly code: string | readonly string[] }
	}>>
	readonly '.meta': { readonly timing: number }
}

/** The ascii summary shared by the slicing queries; `describe` names what a result key slices, given its options if serialized. */
export function summarizeSliceResults<Q extends SliceQueryOptions>(
	formatter: OutputFormatter, name: string, out: SliceSummaryInput, result: string[],
	describe: (key: string, query: Q | undefined) => string
): boolean {
	const entries = Object.entries(out.results);
	if(entries.length === 1) {
		const code = entries[0][1].reconstruct?.code;
		if(typeof code === 'string' || code?.length === 1) {
			result.push(typeof code === 'string' ? code : code[0]);
			return true;
		}
	}
	result.push(queryHeader(name, formatter, out['.meta'].timing));
	for(const [key, obj] of entries) {
		/* a named slice is keyed by its name, so there is nothing to parse */
		const query = isSerializedQuery(key) ? JSON.parse(key) as Q : undefined;
		const addons = [query?.noReconstruction && 'no reconstruction', query?.noMagicComments && 'no magic comments'].filter(Boolean);
		result.push(`   ╰ ${describe(key, query)} ${addons.join(', ')}`);
		if(obj.reconstruct) {
			const code = typeof obj.reconstruct.code === 'string' ? [obj.reconstruct.code] : obj.reconstruct.code;
			result.push('     ╰ Code (newline as <code>&#92;n</code>): <code>' + code.flatMap(c => c.split('\n')).join('\\n') + '</code>');
		} else {
			result.push(`     ╰ Id List: {${summarizeIdsIfTooLong(formatter, [...obj.slice.result])}}`);
		}
	}
	return true;
}
