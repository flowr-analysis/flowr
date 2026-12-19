import { type BasicQueryData, type BaseQueryFormat, type BaseQueryResult, invalidQueryLine } from '../../base-query-format';
import { bold } from '../../../util/text/ansi';
import Joi from 'joi';
import { queryHeader } from '../../query-print';
import type { ParsedQueryLine, QueryResults, SupportedQuery } from '../../query';
import type { ReplOutput } from '../../../cli/repl/commands/repl-main';
import type { FlowrConfig } from '../../../config';
import { splitAtEscapeSensitive } from '../../../util/text/args';
import { startAndEndsWith } from '../../../util/text/strings';
import { SourceRange } from '../../../util/range';
import { queryLineCode } from '../../../cli/repl/parser/slice-query-parser';
import { metaSince } from '../../query-meta';
import { log } from '../../../util/log';
import { NodeId } from '../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { type BrandedIdentifier, Identifier } from '../../../dataflow/environments/identifier';
import { SlicingCriterion } from '../../../slicing/criterion/parse';
import type { CallGraph } from '../../../dataflow/graph/call-graph';
import type { ReadOnlyFlowrAnalyzerDependenciesContext } from '../../../project/context/flowr-analyzer-dependencies-context';
import { transitiveLibraryCallees } from '../call-graph-query/expand-library-internals';
import type { DataflowGraph } from '../../../dataflow/graph/graph';
import { DfgVertex } from '../../../dataflow/graph/vertex';
import { getAllLinkedFunctionDefinitions } from '../../../dataflow/internal/linker';
import { ForeignRegex } from '../../../util/text/regex';

/** Execute does call queries on the given analyzer. */
export async function executeDoesCallQuery({ analyzer }: BasicQueryData, queries: readonly DoesCallQuery[]): Promise<DoesCallQueryResult> {
	const start = Date.now();
	const cg = await analyzer.callGraph();
	const graph = (await analyzer.dataflow()).graph;
	const idMap = (await analyzer.normalize()).idMap;
	const deps = analyzer.inspectContext().deps;
	const results: Record<string, FindAllCallsResult | false> = {};
	for(const query of queries) {
		const id = query.queryId ?? JSON.stringify(query);
		if(id in results) {
			log.warn(`Duplicate query id '${id}' in does-call queries, SKIP.`);
			continue;
		}
		const nodeId = SlicingCriterion.tryParse(query.call, idMap);
		const starts = nodeId === undefined ? [] : boundFunctionDefinitions(nodeId, graph);
		if(nodeId !== undefined && starts.length === 0) {
			log.warn(`Criterion '${query.call}' of does-call query '${id}' names a variable that is bound to no known function definition.`);
		}
		const call = starts.find(s => holds(query.calls, reachedCalls(cg, s, query.expandLibraryInternals ? deps : undefined)));
		results[id] = call === undefined ? false : { call };
	}
	return { ...metaSince(start), results };
}

/** A variable definition stands for the function definitions bound to it, every other node for itself. */
function boundFunctionDefinitions(id: NodeId, graph: DataflowGraph): readonly NodeId[] {
	if(!DfgVertex.isVariableDefinition(graph.getVertex(id))) {
		return [id];
	}
	return getAllLinkedFunctionDefinitions(new Set([id]), graph)[0].values().map(d => d.id).toArray();
}

interface ReachedCall {
	readonly id:    NodeId;
	readonly name?: Identifier;
}

/** All calls reached from `start` in the call graph, with the internal callees of library/built-in leaf calls if `expandDeps` is given. */
function reachedCalls(cg: CallGraph, start: NodeId, expandDeps?: ReadOnlyFlowrAnalyzerDependenciesContext): readonly ReachedCall[] {
	const reached: ReachedCall[] = [];
	const visited = new Set<NodeId>();
	const toVisit: NodeId[] = [start];
	for(let cur; (cur = toVisit.pop()) !== undefined;) {
		if(visited.has(cur)) {
			continue;
		}
		visited.add(cur);
		if(NodeId.isBuiltIn(cur)) {
			reached.push({ id: cur, name: NodeId.fromBuiltIn(cur) });
			const internals = expandDeps ? transitiveLibraryCallees(cur, expandDeps)?.callees ?? [] : [];
			reached.push(...internals.map(name => ({ id: cur, name })));
			continue;
		}
		const vtx = cg.getVertex(cur);
		if(!vtx) {
			continue;
		}
		reached.push(vtx);
		for(const [to] of cg.edgesFrom(cur)) {
			toVisit.push(to);
		}
	}
	return reached;
}

/** Whether the calls reached during the walk satisfy the constraint. */
function holds(constraint: CallsConstraint, reached: readonly ReachedCall[]): boolean {
	switch(constraint.type) {
		case 'calls-id':
			return reached.some(c => c.id === constraint.id);
		case 'name': {
			const regex = constraint.nameExact ? undefined : ForeignRegex.compile(constraint.name);
			const matches = (name: BrandedIdentifier) => regex ? regex.test(String(name)) : name === constraint.name;
			return reached.some(c => c.name !== undefined && matches(Identifier.getName(c.name)));
		}
		case 'and':
			return constraint.calls.every(c => holds(c, reached));
		case 'or':
			return constraint.calls.some(c => holds(c, reached));
		case 'one-of':
			return constraint.calls.filter(c => holds(c, reached)).length === 1;
		default:
			throw new Error(`Unhandled constraint type ${JSON.stringify(constraint)}`);
	}
}

interface CallsIdConstraint {
	readonly type: 'calls-id';
	/** The id of the function being called. */
	readonly id:   NodeId;
}
interface CallsWithNameConstraint {
	readonly type:       'name';
	/** The name of the function being called. */
	readonly name:       string;
	/** Should we match the name exactly, or as a regex? */
	readonly nameExact?: boolean;
}

interface CallsConstraints {
	/**
	 * How to combine the given constraints:
	 * `and` requires every constraint to be satisfied by some call reached during the walk,
	 * `or` requires at least one of them to match a reached call,
	 * and `one-of` requires exactly one of them to match a reached call.
	 */
	readonly type:  'and' | 'or' | 'one-of';
	/* The constraints to combine. */
	readonly calls: readonly CallsConstraint[];
}

export type CallsConstraint = CallsIdConstraint | CallsWithNameConstraint | CallsConstraints;

/**
 * Either checks whether a given function calls another function matching the given constraints,
 * or returns all functions that call any function matching the given constraints.
 */
export interface DoesCallQuery extends BaseQueryFormat {
	readonly type:                    'does-call';
	// this should be a unique id if you give multiple queries of this type, to identify them in the output
	readonly queryId?:                string;
	readonly call:                    SlicingCriterion;
	readonly calls:                   CallsConstraint;
	/**
	 * If set, when the walk reaches a library/built-in leaf call, expand it into its internal callees using the
	 * signature database's `transitiveCallees` and match the constraints against those as well (a no-op if no
	 * signature database is loaded). Default false.
	 */
	readonly expandLibraryInternals?: boolean;
}

export interface FindAllCallsResult {
	readonly call: NodeId
}

export interface DoesCallQueryResult extends BaseQueryResult {
	/** Results are either false (does not call) or an object with details on the calls made */
	readonly results: Record<string, FindAllCallsResult | false>;
}

const FormatError = 'Invalid constraint format, expected format "(left:$id/"regex")"';
/** Parses a constraint from a string argument. Returns the constraint or an error message. */
function constraintParser(argument: string | undefined): { call: SlicingCriterion, constraint: CallsWithNameConstraint | CallsIdConstraint } | string {
	if(!argument?.startsWith('(') || !argument.includes(')')) {
		return FormatError + ` (got: "${argument}")`;
	}
	const endBracket = argument.indexOf(')');
	const constrPart = argument.slice(1, endBracket);
	const args = splitAtEscapeSensitive(constrPart, true, ':');
	if(args.length !== 2) {
		return FormatError + ` (got ${args.length} parts: ${args.join(', ')})`;
	}
	const [criteria, ...rhs] = args;
	const rhsStr = rhs.join(' ');
	if(rhsStr.startsWith('$')) {
		return { call: criteria as SlicingCriterion, constraint: { type: 'calls-id', id: rhsStr.slice(1) as SlicingCriterion } };
	} else {
		const isExact = startAndEndsWith(rhsStr, '"');
		const name = isExact ? rhsStr.slice(1, -1) : rhsStr;
		return { call: criteria as SlicingCriterion, constraint: { type: 'name', name: name, nameExact: isExact ? true : undefined } };
	}
}

function doesCallQueryLineParser(output: ReplOutput, line: readonly string[], _config: FlowrConfig): ParsedQueryLine<'does-call'> {
	const constraint = constraintParser(line[0]);
	if(!constraint || typeof constraint === 'string') {
		return invalidQueryLine(output, `Invalid does-call query format:\n  ${constraint}`);
	}

	return {
		query: [{ type: 'does-call', queryId: constraint.call + ' (shorthand)', call: constraint.call, calls: constraint.constraint }],
		rCode: queryLineCode(line)
	};
}

export const DoesCallQueryDefinition = {
	title:           'Does-Call Query',
	executor:        executeDoesCallQuery,
	perQueryResults: true,
	asciiSummarizer: async(formatter, processed, queryResults, result) => {
		const out = queryResults as QueryResults<'does-call'>['does-call'];
		result.push(queryHeader('does-call', formatter, out['.meta'].timing, true));
		for(const [r, v] of Object.entries(out.results)) {
			const idMap = (await processed.normalize()).idMap;
			result.push(`  - ${bold(r, formatter)} found:`);
			if(v === false) {
				result.push('    - Does not call any matching functions.');
			} else {
				const loc = idMap.get(v.call)?.location ?? undefined;
				result.push(`    - Call with id ${bold(String(v.call), formatter)} (${SourceRange.format(loc)})`);
			}
		}
		return true;
	},
	fromLine: doesCallQueryLineParser,
	syntax:   '@does-call (<criterion>:$<id>|"<name>") <code | file://path>',
	schema:   Joi.object({
		type:                   Joi.string().valid('does-call').required().description('The type of the query.'),
		queryId:                Joi.string().optional().description('An optional unique identifier for this query, to identify it in the output.'),
		call:                   Joi.string().required().description('The function from which calls are being made. This is a slicing criterion that resolves to a function definition node.'),
		calls:                  Joi.object().required().description('The constraints on which functions are being called. This can be a combination of name-based or id-based constraints, combined with logical operators (and, or, one-of).'),
		expandLibraryInternals: Joi.boolean().optional().description('Expand a reached library/built-in leaf call into its internal callees via the signature database and match constraints against those too (default false).')
	}).description('Either returns all function definitions alongside whether they are recursive, or just those matching the filters.'),
	examples: [
		{
			title:       'Calls to eval',
			description: '`call` names the function definition to inspect, here with `1@function`, and `calls` what it has to call. As `f` calls `eval`, the answer names the definition, otherwise it would be `false`.',
			code:        'f <- function(s) eval(parse(text = s))',
			query:       { type: 'does-call', call: '1@function', calls: { type: 'name', name: 'eval', nameExact: true } }
		},
		{
			title:       'One of several functions',
			description: '`or` holds if the function calls at least one of the functions listed. Here `f` calls `cat`.',
			code:        'f <- function(x) cat(x)',
			query:       { type: 'does-call', call: '1@function', calls: { type: 'or', calls: [{ type: 'name', name: 'print', nameExact: true }, { type: 'name', name: 'cat', nameExact: true }] } }
		}
	],
	flattenInvolvedNodes: (queryResults: BaseQueryResult): NodeId[] => {
		const out = queryResults as QueryResults<'does-call'>['does-call'];
		return Object.entries(out.results).flatMap(([, v]) => {
			return v !== false ? v.call : [];
		});
	}
} as const satisfies SupportedQuery<'does-call'>;
