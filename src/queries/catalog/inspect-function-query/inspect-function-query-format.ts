import Joi from 'joi';
import { filterLineParser, type BasicQueryData, type BaseQueryFormat, type BaseQueryResult } from '../../base-query-format';
import type { SupportedQuery } from '../../query';
import type { ReadonlyFlowrAnalysisProvider } from '../../../project/flowr-analyzer';
import { bold, type OutputFormatter } from '../../../util/text/ansi';
import { functionBullet, queryHeader } from '../../query-print';
import { metaSince } from '../../query-meta';
import { FunctionFilterSchema, QueryFunctionFilter } from '../../query-function-filter';
import { criteriaQueryCompleter } from '../../../cli/repl/parser/slice-query-parser';
import { NodeId } from '../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import type { SlicingCriterion } from '../../../slicing/criterion/parse';
import { SourceLocation } from '../../../util/range';
import { uniqueArray } from '../../../util/collections/arrays';
import { enumMembers } from '../../../util/objects';
import { CallGraph } from '../../../dataflow/graph/call-graph';
import type { DataflowGraph } from '../../../dataflow/graph/graph';
import { happensInEveryBranch } from '../../../dataflow/info';
import { ArgProp, CallProp, SemanticCallTag } from '../../../dataflow/environments/built-in-props';
import { DefaultDepth } from '../../../dataflow/fn/argument-roles';
import type { ExceptionsByFunction } from '../../../dataflow/fn/exceptions-of-function';
import { FunctionSemantics } from '../../../dataflow/fn/function-semantics';
import { type ArgumentFacts, DefinitionsBehind } from '../../../dataflow/fn/higher-order-function';
import { functionPropsOf, rejectEmptyAnswer, type FunctionProps, type FunctionPropsOptions } from './function-props';
import { functionGuardsOf, pushClaims, type FunctionGuardsOptions, type RequiredOfCalls } from './function-guards';

/** What the {@link InspectFunctionQuery} can tell about a function. */
export enum FunctionReport {
	/** whether a call of it may end up calling it again */
	Recursive = 'recursive',
	/** whether it takes or returns a function */
	HigherOrder = 'higher-order',
	/** the points at which it may raise an error */
	Exceptions = 'exceptions',
	/** what the function and its formals do */
	Props = 'props',
	/** what it asks of the calls it returns from */
	Guards = 'guards'
}

/** Returns what flowR knows about the function definitions of the program, for all of them or just those matching the filter. */
export interface InspectFunctionQuery extends BaseQueryFormat, FunctionPropsOptions, Omit<FunctionGuardsOptions, 'formals'> {
	readonly type:    'inspect-function';
	/** what to report, everything if left out */
	readonly report?: readonly FunctionReport[];
	/** if given, only the function definitions at these criteria are considered */
	readonly filter?: readonly SlicingCriterion[];
}

/** Holds one part per {@link FunctionReport} asked for, by the id of the function definitions. */
export interface InspectFunctionQueryResult extends BaseQueryResult, Partial<FunctionProps>, Partial<RequiredOfCalls> {
	readonly recursive?:   Record<NodeId, boolean>;
	readonly higherOrder?: Record<NodeId, boolean>;
	/**
	 * If a function throws exceptions, the ids of the throwing functions (at least the functions flowR knows about).
	 * An empty array means the function does not throw any exceptions.
	 */
	readonly exceptions?:  ExceptionsByFunction;
}

function higherOrderAmong(ids: readonly NodeId[], graph: DataflowGraph, analyzer: ReadonlyFlowrAnalysisProvider): Record<NodeId, boolean> {
	const shared = { ctx: analyzer.inspectContext(), argumentFacts: new Map<NodeId, ArgumentFacts>(), definitionsBehind: new DefinitionsBehind(graph) };
	return Object.fromEntries(ids.map(id => [id, FunctionSemantics.isHigherOrder(id, graph, shared)]));
}

function recursiveAmong(ids: readonly NodeId[], callGraph: CallGraph): Record<NodeId, boolean> {
	const recursive = CallGraph.recursiveAmong(ids, callGraph);
	return Object.fromEntries(ids.map(id => [id, recursive.has(id)]));
}

/* collecting walks whatever the call graph holds, reporting stays with the definitions asked for */
function exceptionsAmong(ids: readonly NodeId[], callGraph: CallGraph): ExceptionsByFunction {
	const exceptions = FunctionSemantics.exceptionsOfAll(ids, callGraph);
	return Object.fromEntries(ids.map(id => [id, exceptions[id]]));
}

/** Inspects the functions any of the queries asks for, the options besides `filter` and `report` are those of the first query. */
export async function executeInspectFunctionQuery({ analyzer }: BasicQueryData, queries: readonly InspectFunctionQuery[]): Promise<InspectFunctionQueryResult> {
	const start = Date.now();
	const wants = new Set(queries.flatMap(q => q.report ?? Object.values(FunctionReport)));
	const [options] = queries;
	const ctx = analyzer.inspectContext();
	const filter = await QueryFunctionFilter.criteria(queries, analyzer);
	const { graph } = await analyzer.dataflow();
	const ids = QueryFunctionFilter.definitions(graph, filter);
	const needsCalls = wants.has(FunctionReport.Recursive) || wants.has(FunctionReport.Exceptions);
	const callGraph = needsCalls ? await analyzer.callGraph() : undefined;
	const called = callGraph ? QueryFunctionFilter.definitions(callGraph, filter) : [];
	return {
		...(callGraph && wants.has(FunctionReport.Recursive) && { recursive: recursiveAmong(called, callGraph) }),
		...(wants.has(FunctionReport.HigherOrder) && { higherOrder: higherOrderAmong(ids, graph, analyzer) }),
		...(callGraph && wants.has(FunctionReport.Exceptions) && { exceptions: exceptionsAmong(called, callGraph) }),
		...(wants.has(FunctionReport.Props) && functionPropsOf(ids, graph, ctx, options)),
		...(wants.has(FunctionReport.Guards) && functionGuardsOf(ids, graph, ctx, options)),
		...metaSince(start)
	};
}

/** What the result says about one function, each fact as a line and the lines detailing it. */
function factsOf(id: NodeId, { recursive, higherOrder, exceptions, roles, props, guards }: InspectFunctionQueryResult, formatter: OutputFormatter, idMap: Awaited<ReturnType<ReadonlyFlowrAnalysisProvider['normalize']>>['idMap']): string[][] {
	const facts: string[][] = [];
	if(recursive?.[id] !== undefined) {
		facts.push([`is ${recursive[id] ? '' : 'not '}recursive`]);
	}
	if(higherOrder?.[id] !== undefined) {
		facts.push([`is ${higherOrder[id] ? '' : 'not '}a higher-order function`]);
	}
	if(exceptions?.[id] !== undefined) {
		const locationOf = (r: NodeId) => SourceLocation.format(SourceLocation.fromNode(idMap.get(NodeId.normalize(r))));
		facts.push([exceptions[id].length > 0 ? 'throws exceptions:' : 'does not throw exceptions.', ...exceptions[id].map(({ id: ex, cds }) =>
			`      - Exception ${happensInEveryBranch(cds) ? 'always ' : 'maybe '}thrown at id ${bold(String(ex), formatter)} "${NodeId.recoverName(NodeId.normalize(ex), idMap) ?? String(ex)}" (${locationOf(ex)}, cds: ${cds?.map(c => `${c.when}:${locationOf(c.id)}`).join(', ') ?? 'none'})`)]);
	}
	if(roles?.[id] !== undefined || props?.[id] !== undefined) {
		const formals = Object.entries(roles?.[id] ?? {})
			.map(([formal, of]) => `${NodeId.recoverName(NodeId.normalize(formal), idMap) ?? formal}: ${FunctionSemantics.call.argument.words(of).join(', ')}`)
			.join(', ');
		const states = FunctionSemantics.call.props.labels(props?.[id]).join(', ');
		facts.push([`${formals}${states.length > 0 ? ` [${states}]` : ''}`]);
	}
	if(guards?.[id] !== undefined) {
		const { requires, pure, conditions } = guards[id];
		const claims = [`requires ${requires === '' ? 'nothing' : requires}`];
		if(pure !== '' && pure !== requires) {
			claims.push(`    failing cleanly on: ${pure}`);
		}
		pushClaims(claims, guards[id], conditions);
		facts.push(claims);
	}
	return facts;
}

export const InspectFunctionQueryDefinition = {
	title:           'Inspect Function Query',
	executor:        executeInspectFunctionQuery,
	asciiSummarizer: async(formatter, analyzer, queryResults, result) => {
		const { '.meta': meta, builtIns = {}, ...out } = queryResults as InspectFunctionQueryResult;
		result.push(queryHeader('inspect-function', formatter, meta.timing, true));
		const { idMap } = await analyzer.normalize();
		for(const id of uniqueArray(Object.values(out).flatMap(part => Object.keys(part)))) {
			const bullet = functionBullet(id, formatter, idMap);
			const facts = factsOf(id, queryResults, formatter, idMap);
			if(facts.length === 1) {
				const [[fact, ...details]] = facts;
				result.push(`${bullet} ${fact}`, ...details);
			} else {
				result.push(bullet, ...facts.flatMap(([fact, ...details]) => [`    ${fact}`, ...details.map(d => `  ${d}`)]));
			}
		}
		for(const [name, guards] of Object.entries(builtIns)) {
			result.push(`  - ${bold(name, formatter)} requires ${guards.requires === '' ? 'nothing' : guards.requires}`);
			pushClaims(result, guards);
		}
		return true;
	},
	fromLine:  filterLineParser('inspect-function'),
	completer: criteriaQueryCompleter,
	syntax:    '@inspect-function [(<crit>;...)] <code | file://path>',
	schema:    Joi.object({
		type:     Joi.string().valid('inspect-function').required().description('The type of the query.'),
		report:   Joi.array().items(Joi.string().valid(...Object.values(FunctionReport))).min(1).optional().description('What to report about each function, everything if left out.'),
		filter:   FunctionFilterSchema,
		formals:  Joi.array().items(Joi.string()).min(1).optional().description('For `props` and `guards`, keep only what is said about the formals written as one of these names.'),
		natives:  Joi.array().items(Joi.object().unknown()).optional().description('For `props` and `guards`, the native routines of the analyzed package (as the signature database records them), whose purity, concurrency, and contracts the calls to them inherit.'),
		maxDepth: Joi.number().integer().min(1).optional().description(`For \`props\`, how far a value is followed back through names and calls when deciding what a formal stands for (default ${DefaultDepth}).`),
		only:     Joi.string().valid('arguments', 'function').optional().description('For `props`, infer only what the formals do, or only what the function itself does; both are inferred when this is left out.'),
		props:    Joi.array().items(Joi.string().valid(...[...enumMembers(ArgProp), ...enumMembers(CallProp)].map(([name]) => name), ...Object.keys(SemanticCallTag))).min(1).optional().description('For `props`, keep only these properties, named as the ArgProp/CallProp/SemanticCallTag members they are.'),
		kind:     Joi.string().valid('explicit', 'implicit').optional().description('For `guards`, keep only the conditions the function checks itself, or only those R checks for it.'),
		onlyPure: Joi.boolean().optional().description('For `guards`, keep only the conditions failing before any side effect.'),
		builtIns: Joi.array().items(Joi.string()).min(1).optional().description('For `guards`, also state what these functions of R ask for, written `name` or `pkg::name`.')
	}).custom(rejectEmptyAnswer).description('Returns what flowR knows about the function definitions of the program (recursion, higher-order functions, exceptions, properties, and what they ask of their calls), for all of them or just those matching the filter.'),
	examples: [
		{
			title:       'Everything about a function',
			description: 'Without options, the answer holds all flowR knows about each function. Here `f` always evaluates `x`, may throw, and asks for a non-negative `x`.',
			code:        'f <- function(x) {\n  if(x < 0) stop("negative")\n  sqrt(x)\n}',
			query:       { type: 'inspect-function' }
		},
		{
			title:       'Recursive and higher-order functions',
			description: 'With `report`, the answer holds only what you ask for. Here `fact` calls itself, and `twice` takes a function.',
			code:        'fact <- function(n) if(n <= 1) 1 else n * fact(n - 1)\ntwice <- function(g, x) g(g(x))',
			query:       { type: 'inspect-function', report: [FunctionReport.Recursive, FunctionReport.HigherOrder] }
		},
		{
			title:       'One function by criterion',
			description: 'The `filter` reports only the function definitions at the criteria, here the `function` on line 1, which throws.',
			code:        'f <- function(x) stop("no")\ng <- function(x) x',
			query:       { type: 'inspect-function', report: [FunctionReport.Exceptions], filter: ['1@function'] }
		},
		{
			title:       'Only the checks in the body',
			description: 'With `kind: \'explicit\'` only the conditions the function checks itself remain, here `x >= 0`.',
			code:        'f <- function(x) {\n  if(x < 0) stop("negative")\n  sqrt(x)\n}',
			query:       { type: 'inspect-function', report: [FunctionReport.Guards], kind: 'explicit' }
		}
	],
	flattenInvolvedNodes: (queryResults: BaseQueryResult): NodeId[] => {
		const { recursive = {}, higherOrder = {}, exceptions = {}, roles = {}, props = {}, guards = {} } = queryResults as InspectFunctionQueryResult;
		return uniqueArray([
			...Object.keys(recursive).filter(id => recursive[id]),
			...Object.keys(higherOrder).filter(id => higherOrder[id]),
			...Object.keys(exceptions).filter(id => exceptions[id].length > 0),
			...[roles, props, guards].flatMap(part => Object.keys(part))
		]);
	}
} as const satisfies SupportedQuery<'inspect-function'>;
