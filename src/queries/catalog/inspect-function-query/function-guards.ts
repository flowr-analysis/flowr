import type { SigNativeRoutineInfo } from '../../../project/sigdb/schema';
import type { NodeId } from '../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { type FunctionGuards, type GuardClause, conditionsPerFormal } from '../../../dataflow/fn/guards/function-guards';
import type { StatedGuards } from '../../../dataflow/fn/guards/built-in-guards';
import { claimWords, returnWords, relationsOf } from '../../../dataflow/fn/guards/guard-claims';
import { linkedGroups, mergedRelations } from '../../../dataflow/fn/guards/condition-grouping';
import { escapeRegex } from '../../../util/text/strings';
import { FunctionSemantics } from '../../../dataflow/fn/function-semantics';
import { GuardTerm } from '../../../dataflow/fn/guards/guard-term';
import { Identifier, type BrandedIdentifier } from '../../../dataflow/environments/identifier';
import { defaultGuardFacts } from '../../../dataflow/fn/guards/guard-knowledge';
import type { ReadOnlyFlowrAnalyzerContext } from '../../../project/context/flowr-analyzer-context';
import type { DataflowGraph } from '../../../dataflow/graph/graph';

/** what one may ask of what functions require of their calls */
export interface FunctionGuardsOptions {
	/** keep only the conditions the function checks itself (`explicit`) or those R checks for it (`implicit`) */
	readonly kind?:     GuardClause['kind']
	/** keep only the conditions failing before any side effect */
	readonly onlyPure?: boolean
	/** keep only what is said about these formals */
	readonly formals?:  readonly BrandedIdentifier[]
	/** also state what these functions of R ask for, written `name` or `pkg::name` */
	readonly builtIns?: readonly string[]
	/** the native routines of the analyzed package, which flowR cannot read off its compiled code itself */
	readonly natives?:  readonly SigNativeRoutineInfo[]
}

/** what functions ask of the calls they return from */
export interface RequiredOfCalls {
	/** per function definition with anything to say about it, what it asks for */
	readonly guards:    Record<NodeId, FunctionGuards>
	/** what the functions {@link FunctionGuardsOptions.builtIns} names ask for, those flowR knows nothing of left out */
	readonly builtIns?: Record<string, StatedGuards>
}

/** The part of the answer for one function a query asks for, `undefined` if that is nothing. */
function keep(guards: FunctionGuards, { kind, onlyPure, formals }: FunctionGuardsOptions): FunctionGuards | undefined {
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

/** What the given functions ask of the calls they return from, as far as the options ask for it. */
export function functionGuardsOf(ids: readonly NodeId[], graph: DataflowGraph, ctx: ReadOnlyFlowrAnalyzerContext, options: FunctionGuardsOptions): RequiredOfCalls {
	const guards = FunctionSemantics.guards(ids, graph, { ctx, natives: options.natives });
	return {
		...(options.builtIns === undefined ? {} : { builtIns: statedFor(options.builtIns, ctx) }),
		guards: Object.fromEntries(Object.entries(guards).flatMap(([id, of]) => {
			const kept = keep(of, options);
			return kept === undefined ? [] : [[id, kept]];
		}))
	};
}

/** Adds per formal whether a call has to supply it, what is claimed of it, and the checks reading it, the formals depending on each other together with what relates them, then what a call returns. */
export function pushClaims(result: string[], { required = [], formals = {}, relations: stated = [], conditional = [], returns, passes }: StatedGuards, conditions: Readonly<Record<string, readonly string[]>> = {}): void {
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
