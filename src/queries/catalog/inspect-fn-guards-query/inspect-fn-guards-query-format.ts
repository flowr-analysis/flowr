import { type BasicQueryData, filterLineParser, type BaseQueryFormat, type BaseQueryResult } from '../../base-query-format';
import type { SigNativeRoutineInfo } from '../../../project/sigdb/schema';
import { bold } from '../../../util/text/ansi';
import Joi from 'joi';
import { functionBullet, queryHeader } from '../../query-print';
import type { QueryResults, SupportedQuery } from '../../query';
import type { NodeId } from '../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import type { SlicingCriterion } from '../../../slicing/criterion/parse';
import { FunctionFilterSchema } from '../../query-function-property';
import { type FunctionGuards, type FunctionGuardsOptions, type GuardClause, conditionsPerFormal } from '../../../dataflow/fn/guards/function-guards';
import type { StatedGuards } from '../../../dataflow/fn/guards/built-in-guards';
import { claimWords, returnWords, relationsOf } from '../../../dataflow/fn/guards/guard-claims';
import { metaSince } from '../../query-meta';
import { linkedGroups, mergedRelations } from '../../../dataflow/fn/guards/condition-grouping';
import { escapeRegex } from '../../../util/text/strings';
import { QueryFunctionFilter } from '../../query-function-filter';
import { FunctionSemantics } from '../../../dataflow/fn/function-semantics';
import { GuardTerm } from '../../../dataflow/fn/guards/guard-term';
import { Identifier, type BrandedIdentifier } from '../../../dataflow/environments/identifier';
import { defaultGuardFacts } from '../../../dataflow/fn/guards/guard-knowledge';
import type { ReadOnlyFlowrAnalyzerContext } from '../../../project/context/flowr-analyzer-context';

/** The part of the answer for one function a query asks for, `undefined` if that is nothing. */
function keep(guards: FunctionGuards, { kind, onlyPure, formals }: InspectFnGuardsQuery): FunctionGuards | undefined {
	const named: ReadonlySet<BrandedIdentifier> | undefined = formals && new Set(formals);
	const wanted = (clause: GuardClause) => (kind === undefined || clause.kind === kind) && (!onlyPure || clause.pure)
		&& (named === undefined || GuardTerm.formalsOf(clause.requires).values().some(f => named.has(f)));
	const onlyNamed = <T>(of: Readonly<Record<BrandedIdentifier, T>>) => named === undefined ? of : Object.fromEntries(Object.entries(of).filter(([name]) => named.has(name)));
	const clauses = guards.clauses.filter(wanted);
	const kept: FunctionGuards = {
		...FunctionSemantics.guardSummary(clauses),
		clauses,
		conditions:  onlyNamed(conditionsPerFormal(clauses)),
		formals:     onlyNamed(guards.formals),
		relations:   relationsOf(clauses.map(c => c.requires), defaultGuardFacts()),
		conditional: guards.conditional.filter(c => named === undefined || named.has(c.formal)),
		required:    guards.required.filter(f => named === undefined || named.has(f)),
		...(guards.returns === undefined ? {} : { returns: guards.returns }),
		...(guards.passes === undefined ? {} : { passes: guards.passes })
	};
	return clauses.length > 0 || kept.required.length > 0 || Object.keys(kept.formals).length > 0 || kept.returns !== undefined ? kept : undefined;
}

/** What R's functions of the given names ask for, the ones flowR knows nothing of left out. */
function statedFor(names: readonly string[], ctx: ReadOnlyFlowrAnalyzerContext): Record<string, StatedGuards> {
	return Object.fromEntries(names.flatMap(name => {
		const stated = FunctionSemantics.contracts.statedOf(Identifier.parse(name), ctx);
		return stated === undefined ? [] : [[name, stated]];
	}));
}

/** Execute function-guard inspection queries on the given analyzer. */
export async function executeFnGuardsQuery({ analyzer }: BasicQueryData, queries: readonly InspectFnGuardsQuery[]): Promise<InspectFnGuardsQueryResult> {
	const start = Date.now();
	const filterFor = await QueryFunctionFilter.criteria(queries, analyzer);
	const [query = { type: 'inspect-fn-guards' }] = queries;
	const graph = (await analyzer.dataflow()).graph;
	const guards = FunctionSemantics.guards(QueryFunctionFilter.definitions(graph, filterFor), graph, { ctx: analyzer.inspectContext(), natives: query.natives });
	return {
		...metaSince(start),
		...(query.builtIns === undefined ? {} : { builtIns: statedFor(query.builtIns, analyzer.inspectContext()) }),
		guards: Object.fromEntries(Object.entries(guards).flatMap(([id, of]) => {
			const kept = keep(of, query);
			return kept === undefined ? [] : [[id, kept]];
		}))
	};
}

/** Returns what function definitions ask of the calls they return from, for all of them or just those matching the filter. */
export interface InspectFnGuardsQuery extends BaseQueryFormat {
	readonly type:      'inspect-fn-guards'
	readonly filter?:   readonly SlicingCriterion[]
	/** keep only the conditions the function checks itself (`explicit`) or those R checks for it (`implicit`) */
	readonly kind?:     GuardClause['kind']
	/** keep only the conditions failing before any side effect */
	readonly onlyPure?: boolean
	/** keep only what is said about these formals */
	readonly formals?:  readonly BrandedIdentifier[]
	/** also state what these functions of R ask for, written `name` or `pkg::name` */
	readonly builtIns?: readonly string[]
	/** the native routines of the analyzed package, which flowR cannot read off its compiled code itself, see {@link FunctionGuardsOptions.natives} */
	readonly natives?:  readonly SigNativeRoutineInfo[]
}

export interface InspectFnGuardsQueryResult extends BaseQueryResult {
	/** per function definition with anything to say about it, what it asks for */
	readonly guards:    Record<NodeId, FunctionGuards>
	/** what the functions {@link InspectFnGuardsQuery.builtIns} names ask for, those flowR knows nothing of left out */
	readonly builtIns?: Record<string, StatedGuards>
}

/** Adds per formal whether a call has to supply it, what is claimed of it, and the checks reading it, the formals depending on each other together with what relates them, then what a call returns. */
function pushClaims(result: string[], { required = [], formals = {}, relations: stated = [], conditional = [], returns, passes }: StatedGuards, conditions: Readonly<Record<string, readonly string[]>> = {}): void {
	const relations = mergedRelations(stated);
	const named = [...new Set<string>([...required, ...Object.keys(formals), ...conditional.map(c => c.formal), ...Object.keys(conditions), ...relations.flatMap(r => r.formals)])];
	const mentioned = (text: string) => named.filter(f => new RegExp(`\\b${escapeRegex(f)}\\b`).test(text));
	const groups = linkedGroups(named, [...relations.map(r => r.formals.map(String)), ...conditional.map(c => [String(c.formal), ...mentioned(c.unless)])]);
	/* a plain lookup would find something for a formal called `constructor` */
	const [claimsOf, checksOf] = [new Map(Object.entries(formals)), new Map(Object.entries(conditions))];
	for(const group of groups) {
		for(const formal of group) {
			const [claims, checks] = [claimsOf.get(formal), checksOf.get(formal) ?? []];
			const said = [...claims === undefined ? [] : [claimWords(claims).join(', ')], ...conditional.filter(c => c.formal === formal).map(c => `(${claimWords(c.claim).join(', ')}) unless ${c.unless}`)];
			if(said.length > 0 || required.includes(formal) || checks.length > 0) {
				result.push(`    ${formal}${required.includes(formal) ? ' (required)' : ''}${said.length > 0 ? `: ${said.join('; ')}` : ''}`);
			}
			if(checks.length > 0) {
				result.push(`      checked by: ${checks.join(', ')}`);
			}
		}
		for(const { holds, formals: between, unless } of relations.filter(r => group.includes(String(r.formals[0])))) {
			result.push(`    between ${between.join(' and ')}: ${holds}${unless === undefined ? '' : ` unless ${unless}`}`);
		}
	}
	if(returns !== undefined || passes !== undefined) {
		result.push(`    returns: ${returnWords(returns, passes).join(', ')}`);
	}
}

export const InspectFnGuardsQueryDefinition = {
	title:           'Inspect Function Guards Query',
	executor:        executeFnGuardsQuery,
	asciiSummarizer: async(formatter, processed, queryResults, result) => {
		const out = queryResults as QueryResults<'inspect-fn-guards'>['inspect-fn-guards'];
		result.push(queryHeader('inspect-fn-guards', formatter, out['.meta'].timing, true));
		const idMap = (await processed.normalize()).idMap;
		for(const [id, guards] of Object.entries(out.guards)) {
			result.push(`${functionBullet(id, formatter, idMap)} requires ${guards.requires === '' ? 'nothing' : guards.requires}`);
			if(guards.pure !== '' && guards.pure !== guards.requires) {
				result.push(`    failing cleanly on: ${guards.pure}`);
			}
			pushClaims(result, guards, guards.conditions);
		}
		for(const [name, guards] of Object.entries(out.builtIns ?? {})) {
			result.push(`  - ${bold(name, formatter)} requires ${guards.requires === '' ? 'nothing' : guards.requires}`);
			pushClaims(result, guards);
		}
		return true;
	},
	fromLine: filterLineParser('inspect-fn-guards'),
	syntax:   '@inspect-fn-guards [(<crit>;...)] <code | file://path>',
	schema:   Joi.object({
		type:     Joi.string().valid('inspect-fn-guards').required().description('The type of the query.'),
		filter:   FunctionFilterSchema,
		kind:     Joi.string().valid('explicit', 'implicit').optional().description('Keep only the conditions the function checks itself, or only those R checks for it.'),
		onlyPure: Joi.boolean().optional().description('Keep only the conditions failing before any side effect.'),
		formals:  Joi.array().items(Joi.string()).min(1).optional().description('Keep only what is said about the formals written as one of these names.'),
		builtIns: Joi.array().items(Joi.string()).min(1).optional().description('Also state what these functions of R ask for, written `name` or `pkg::name`.'),
		natives:  Joi.array().items(Joi.object().unknown()).optional().description('The native routines of the analyzed package (as the signature database records them), whose contracts the calls to them inherit.')
	}).description('Returns what function definitions ask of the calls they return from, for all of them or just those matching the filter.'),
	examples: [
		{
			title:       'What a function asks of its calls',
			description: 'The conditions a call has to meet so that the function does not fail. The `requires` line joins the `x >= 0` that `f` checks with what `<` and `sqrt` need of `x`.',
			code:        'f <- function(x) {\n  if(x < 0) stop("negative")\n  sqrt(x)\n}',
			query:       { type: 'inspect-fn-guards' }
		},
		{
			title:       'Only the checks in the body',
			description: 'With `kind: \'explicit\'` only the conditions the function checks itself remain, here `x >= 0`.',
			code:        'f <- function(x) {\n  if(x < 0) stop("negative")\n  sqrt(x)\n}',
			query:       { type: 'inspect-fn-guards', kind: 'explicit' }
		}
	],
	flattenInvolvedNodes: (queryResults: BaseQueryResult): NodeId[] => Object.keys((queryResults as QueryResults<'inspect-fn-guards'>['inspect-fn-guards']).guards)
} as const satisfies SupportedQuery<'inspect-fn-guards'>;
