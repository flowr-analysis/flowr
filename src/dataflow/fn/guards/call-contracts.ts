import { RewritesFunction } from '../rewritten-definitions';
import { valueSetGuard } from '../../eval/values/general';
import { Resolve } from '../../environments/resolve-helper';
import { isValue, type Value } from '../../eval/values/r-value';
import type { WalkedValues } from '../../eval/resolve/alias-tracking';
import { Identifier, type BrandedIdentifier } from '../../environments/identifier';
import { Dataflow } from '../../graph/df-helper';
import { OriginType } from '../../origin/dfg-get-origin';
import { builtInLookup, fnEntry } from '../../environments/query-fn-props';
import type { NodeId } from '../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import type { AstIdMap, RNodeWithParent } from '../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import type { DataflowGraph } from '../../graph/graph';
import type { ReadOnlyFlowrAnalyzerContext } from '../../../project/context/flowr-analyzer-context';
import { GuardFn, GuardTerm, type GuardBinding, type GuardConstant } from './guard-term';
import { parseGuardTerm } from './guard-term-syntax';
import { builtInClauses, builtInGuards, type GuardOrigin, type StatedGuards } from './built-in-guards';
import { atCall, callBinding, guardsOnDemand, readsViaParameter, type CallBinding, type FunctionGuards } from './function-guards';
import { statedGuardsOf } from './stated-guards';
import { guardFactsOf } from './guard-knowledge';
import { readingOf } from './guard-claims';
import type { GuardFactsLookup } from '../../environments/guard-facts';
import { RConstant } from '../../../r-bridge/lang-4.x/ast/model/model';
import { RSymbol } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import { RString } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-string';
import { RFunctionDefinition } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';
import { BuiltInProcName } from '../../environments/built-in-proc-name';
import { DfgVertex, VertexType, type DataflowGraphVertexFunctionCall } from '../../graph/vertex';
import { CallSites } from '../call-sites';
import { MatchArgs } from '../../graph/match-args';
import { isBaseRPackage } from '../../../util/r-base-packages';
import { RS3Generics } from '../../../data/r-s3-generics.generated';
import { uniqueArray } from '../../../util/collections/arrays';
import { getOrSet, memoize } from '../../../util/collections/defaultmap';
import { Record } from '../../../util/record';

/** What a function asks of its calls: the conditions of its guards over its formals, and the formals a call has to give. */
export interface FunctionContract {
	readonly formals:     readonly BrandedIdentifier[]
	readonly required:    readonly BrandedIdentifier[]
	readonly clauses:     readonly GuardTerm[]
	/** `program` if inferred from a definition of the analyzed code, else where the stated guards come from, see {@link GuardOrigin} */
	readonly source:      'program' | GuardOrigin['source']
	/** the definition the contract is inferred from, for a `program` contract */
	readonly definition?: NodeId
	/** the guards inferred for {@link FunctionContract.definition} */
	readonly guards?:     FunctionGuards
	/** the guards stated without a program, for any other contract */
	readonly stated?:     StatedGuards
}

/** What a call breaks of a contract: a formal it does not give, or a condition that fails for every value the arguments may hold. */
export type ContractBreach =
	| { readonly kind: 'missing', readonly formal: BrandedIdentifier }
	| { readonly kind: 'fails', readonly condition: string, readonly values: readonly (readonly [formal: BrandedIdentifier, shown: string])[] };

/** What the contracts of one program are worked out against, see {@link CallContracts.of}. */
export interface ContractScope {
	readonly graph:           DataflowGraph
	readonly idMap:           AstIdMap
	readonly ctx:             ReadOnlyFlowrAnalyzerContext
	readonly facts:           GuardFactsLookup
	/** whether code other than the program may bring S3 methods of the given generic */
	readonly mayAddMethods:   (generic: BrandedIdentifier) => boolean
	/** whether the program rewrites a function (`formals(f) <- ...`), after which the contract of its definition no longer holds */
	readonly rewritesFormals: boolean
	readonly guardsOf:        (definition: NodeId) => FunctionGuards | undefined
	readonly definitions:     Map<NodeId, FunctionContract | undefined>
	readonly functions:       Map<string, FunctionContract | undefined>
	readonly conditions:      Map<FunctionContract, ContractConditions>
	/** which expressions may read a parameter, see {@link CallSites.readsParameter} */
	readonly readsParameter:  Map<NodeId, boolean>
	/** the values of variables changed step by step (`d$a <- 1; d$b <- 2`), which many arguments read */
	readonly walked:          WalkedValues
}

/** A condition of a contract as all calls giving the same formals see it. */
interface CallCondition {
	/** the condition as the contract states it */
	readonly clause:   GuardTerm
	/** what is left of it at the call, over the formals the call gives */
	readonly requires: GuardTerm
	readonly formals:  readonly BrandedIdentifier[]
	/** whether it fails, by the text of the literals the {@link formals} hold */
	readonly fails:    Map<string, boolean>
}

/** The conditions of a contract on what a call hands over. */
interface ContractConditions {
	readonly clauses:        readonly GuardTerm[]
	/** by the formals a call gives, see {@link conditionsAt} */
	readonly byGivenFormals: Map<string, readonly CallCondition[]>
}

/** How many combinations of the values the arguments may hold a condition is evaluated for. */
const MaxCombinations = 64;

const LoadingCalls: ReadonlySet<BrandedIdentifier> = new Set(['loadNamespace', 'requireNamespace', 'attachNamespace', 'registerS3method', 'source', 'sys.source', 'attach']);

/** Whether something besides the program may register S3 methods: a package it loads, attaches, or reaches into. */
function loadsPackages(this: void, graph: DataflowGraph, ctx: ReadOnlyFlowrAnalyzerContext): boolean {
	if(ctx.deps.getDependencies().length > 0) {
		return true;
	}
	for(const [, vertex] of graph.vertices(true)) {
		if(!DfgVertex.isFunctionCall(vertex)) {
			continue;
		}
		const namespace = Identifier.getNamespace(vertex.name);
		if(DfgVertex.hasOrigin(vertex, BuiltInProcName.Library) || (namespace !== undefined && !isBaseRPackage(namespace)) || LoadingCalls.has(Identifier.getName(vertex.name))) {
			return true;
		}
	}
	return false;
}

/** The scope to work out the contracts of the calls of the analyzed program in, sharing what they have in common. */
function of(this: void, graph: DataflowGraph, ctx: ReadOnlyFlowrAnalyzerContext, idMap: AstIdMap = graph.idMap as AstIdMap): ContractScope {
	const bindings = Dataflow.definitionsByName(graph);
	let loads: boolean | undefined;
	return {
		graph, idMap, ctx, facts:           guardFactsOf(ctx),
		mayAddMethods:   generic => bindings.keys().some(name => name.startsWith(`${generic}.`)) || (loads ??= loadsPackages(graph, ctx)),
		rewritesFormals: graph.verticesOfType(VertexType.FunctionCall).some(([, v]) => RewritesFunction.has(Identifier.getName(v.name))),
		guardsOf:        guardsOnDemand(graph, { ctx }),
		definitions:     new Map(),
		functions:       new Map(),
		conditions:      new Map(),
		readsParameter:  new Map(),
		walked:          new Map()
	};
}

/** Whether `a` and `b` name the same release of R, as what the closures of R check only changes between those. */
function sameRelease(this: void, a: string, b: string): boolean {
	return a.split('.').slice(0, 2).join('.') === b.split('.').slice(0, 2).join('.');
}

/** The conditions of the guards stated without a program, read back into terms over the formals. */
function statedClauses(this: void, name: BrandedIdentifier, stated: StatedGuards, formals: readonly BrandedIdentifier[], scope: ContractScope): GuardTerm[] {
	const texts = stated.because?.map(b => b.requires) ?? [stated.requires ?? ''];
	const terms = texts.flatMap(text => {
		const term = text === '' ? undefined : parseGuardTerm(text, formals, scope.facts);
		return term === undefined ? [] : GuardTerm.conjuncts(term);
	});
	/* a value without a class attribute may still run a method another package registers for its implicit class */
	const open = (stated.dispatches !== undefined || Record.has(RS3Generics.genericFormals, String(name))) && scope.mayAddMethods(name);
	return terms.filter(t => !open || !GuardTerm.mentions(t, GuardFn.IsObject));
}

/** What is stated of a function by name: what the signature database answers (given a context to ask it in), or else flowR's table of the base packages. */
function statedOf(this: void, name: Identifier, ctx?: ReadOnlyFlowrAnalyzerContext): StatedGuards | undefined {
	return (ctx === undefined ? undefined : fnEntry(name, ctx).entry?.guards) ?? builtInGuards(Identifier.getName(name), Identifier.getNamespace(name));
}

/** The contract of a function by name: what its closure checks as the base table or the signature database states it, or else what R checks of the function written in C. */
function ofFunction(this: void, name: Identifier, scope: ContractScope): FunctionContract | undefined {
	const key = Identifier.toString(name);
	if(!scope.functions.has(key)) {
		scope.functions.set(key, contractOfFunction(name, scope));
	}
	return scope.functions.get(key);
}

function contractOfFunction(this: void, name: Identifier, scope: ContractScope): FunctionContract | undefined {
	const { ctx, facts } = scope;
	const [bare, namespace] = [Identifier.getName(name), Identifier.getNamespace(name)];
	const formals = builtInLookup(ctx)(name)?.sig?.map(([formal]) => formal) ?? fnEntry(name, ctx).entry?.signature.map(p => p.name);
	if(formals === undefined) {
		return undefined;
	}
	const stated = statedOf(name, ctx);
	const version = ctx.rVersionKnown ? ctx.resolvedRVersion : undefined;
	const ofC = namespace === undefined || isBaseRPackage(namespace) ? builtInClauses(bare, facts) : undefined;
	const origin = stated?.origin;
	let clauses: readonly GuardTerm[] = [];
	if(stated !== undefined && origin !== undefined && origin.source !== 'builtin') {
		clauses = origin.source === 'base-table' && version !== undefined && !sameRelease(origin.r, version) ? [] : statedClauses(bare, stated, formals, scope);
	} else if(ofC !== undefined) {
		clauses = ofC.map(c => c.requires);
	} else if(stated !== undefined) {
		clauses = statedClauses(bare, stated, formals, scope);
	}
	const required = stated?.required ?? [];
	return clauses.length === 0 && required.length === 0 ? undefined : { formals, required, clauses, source: origin?.source ?? 'builtin', stated };
}

/** The contract inferred for a definition of the program, none once the program rewrites functions. */
function ofDefinition(this: void, definition: NodeId, scope: ContractScope): FunctionContract | undefined {
	if(scope.rewritesFormals) {
		return undefined;
	}
	if(!scope.definitions.has(definition)) {
		const node = scope.idMap.get(definition);
		const guards = RFunctionDefinition.is(node) ? scope.guardsOf(definition) : undefined;
		/* a definition that asks nothing of its calls has no contract to check them against */
		scope.definitions.set(definition, guards === undefined || !RFunctionDefinition.is(node) || (guards.clauses.length === 0 && guards.required.length === 0) ? undefined : {
			formals:  node.parameters.map(p => p.name.content),
			required: guards.required,
			clauses:  guards.clauses.map(c => c.requires),
			source:   'program',
			definition,
			guards
		});
	}
	return scope.definitions.get(definition);
}

/** The contract of the one definition or R function the call reaches; none for a function handed over (`lapply(x, f)`). */
function ofCall(this: void, call: NodeId, scope: ContractScope): FunctionContract | undefined {
	const { graph } = scope;
	const written = scope.idMap.get(call);
	if(RSymbol.is(written) || RString.is(written)) {
		return undefined;
	}
	const origins = Dataflow.origin(graph, call) ?? [];
	if(origins.length === 1 && origins[0].type === OriginType.BuiltInFunctionOrigin) {
		return ofFunction(origins[0].fn.name, scope);
	}
	const definitions = Dataflow.calleeDefinitionsOf(graph, call);
	return definitions.length !== 1 || readsViaParameter(origins, graph) || origins.some(o => o.type === OriginType.BuiltInFunctionOrigin) ? undefined : ofDefinition(definitions[0].info.id, scope);
}

/** The contract in the form the signature database stores and the browsers show, see {@link StatedGuards}. */
function stated(this: void, contract: FunctionContract, idMap: AstIdMap): StatedGuards | undefined {
	return contract.stated ?? (contract.guards === undefined ? undefined : statedGuardsOf(contract.guards, idMap));
}

/** A number as literals of the types it may have, as the value domain does not tell `1` from `1L`. */
function numberLiterals(this: void, num: number, complex: boolean): GuardConstant[] | undefined {
	if(complex || Number.isNaN(num)) {
		return undefined;
	} else if(!Number.isFinite(num)) {
		return [{ kind: 'constant', lexeme: num > 0 ? 'Inf' : '-Inf', value: num }];
	}
	const double: GuardConstant = { kind: 'constant', lexeme: String(num), value: num };
	return Number.isInteger(num) && Math.abs(num) <= 2147483647 ? [{ kind: 'constant', lexeme: `${num}L`, value: num }, double] : [double];
}

/** The literals a single value may be written as, `undefined` if it is none. */
function scalarLiterals(this: void, value: Value): GuardConstant[] | undefined {
	if(typeof value !== 'object' || value === null) {
		return undefined;
	}
	switch(value.type) {
		case 'string':
			return isValue(value.value) ? [GuardTerm.string(value.value.str)] : undefined;
		case 'logical':
			return typeof value.value === 'boolean' ? [value.value ? GuardTerm.True : GuardTerm.False] : undefined;
		case 'number':
			return isValue(value.value) ? numberLiterals(value.value.num, value.value.complexNumber) : undefined;
		case 'interval': {
			const [start, end] = [scalarLiterals(value.start), scalarLiterals(value.end)];
			return value.startInclusive && value.endInclusive && start !== undefined && start[0]?.value === end?.[0]?.value ? start : undefined;
		}
		default:
			return undefined;
	}
}

/** The terms a value may be written as without attributes: a literal, `NULL`, or a `c(...)` of literals of one type, `undefined` if it is none of those. */
function literalsOf(this: void, value: Value): GuardTerm[] | undefined {
	if(typeof value === 'object' && value !== null && value.type === 'null') {
		return [{ kind: 'constant', lexeme: 'NULL' }];
	} else if(typeof value !== 'object' || value === null || value.type !== 'vector') {
		return scalarLiterals(value);
	} else if(!Array.isArray(value.elements)) {
		return undefined;
	}
	const elements = (value.elements as readonly Value[]).map(scalarLiterals);
	if(elements.length === 0) {
		return [{ kind: 'constant', lexeme: 'NULL' }];
	} else if(elements.includes(undefined) || new Set(elements.map(e => e?.length)).size !== 1 || new Set(elements.map(e => typeof e?.[0].value)).size !== 1) {
		return undefined;
	}
	/* the elements have one type: all integers or all doubles for numbers */
	const variants = (elements as GuardConstant[][])[0].map((_, at) => (elements as GuardConstant[][]).map(e => e[at]));
	return variants.map(v => GuardTerm.knownOf(GuardFn.Combine, v));
}

/** The literals the argument may hold, `undefined` if not all of them are known. */
function argumentLiterals(this: void, node: RNodeWithParent, vertex: DataflowGraphVertexFunctionCall, scope: ContractScope): GuardTerm[] | undefined {
	if(CallSites.readsParameter(node, scope.graph, scope.idMap, scope.readsParameter)) {
		return undefined;
	}
	const values = valueSetGuard(Resolve.toValue(node, { graph: scope.graph, environment: vertex.environment, ctx: scope.ctx, walked: scope.walked }));
	if(values?.type !== 'set' || values.elements.length === 0) {
		return undefined;
	}
	const literals = values.elements.map(literalsOf);
	return literals.includes(undefined) ? undefined : (literals as GuardTerm[][]).flat();
}

/** Every way of choosing one of the literals per formal, `undefined` if there are too many. */
function combinations(this: void, choices: ReadonlyMap<BrandedIdentifier, readonly GuardTerm[]>): GuardBinding[] | undefined {
	let result = [new Map<BrandedIdentifier, GuardTerm>()];
	for(const [name, literals] of choices) {
		result = result.flatMap(binding => literals.map(l => new Map(binding).set(name, l)));
		if(result.length > MaxCombinations) {
			return undefined;
		}
	}
	return result;
}

/** What is left to ask of a call once it is known which formals it gives, shared by all calls giving the same ones, see {@link conditionsAt}. */
function conditionsOf(this: void, clauses: readonly GuardTerm[], { binding, absent, dotsUnnamed }: CallBinding, facts: GuardFactsLookup): CallCondition[] {
	const given = new Map(binding.keys().map(formal => [formal, GuardTerm.formal(formal)]));
	return clauses.flatMap(clause => {
		const { requires } = atCall(clause, { binding: given, absent, dotsUnnamed }, undefined, facts);
		return GuardTerm.isTrue(requires) ? [] : [{ clause, requires, formals: [...GuardTerm.formalsOf(requires)], fails: new Map() }];
	});
}

/** The conditions of the contract for a call with the given binding. */
function conditionsAt(this: void, contract: FunctionContract, call: CallBinding, { conditions, facts }: ContractScope): readonly CallCondition[] {
	const known = getOrSet(conditions, contract, () => ({
		/* a condition on no formal, as the `FALSE` of a function that always stops, is not about what the call hands over */
		clauses:        contract.clauses.filter(c => GuardTerm.formalsOf(c).size > 0),
		byGivenFormals: new Map<string, CallCondition[]>()
	}));
	const givenFormals = contract.formals.map(f => {
		const absent = call.absent?.get(f);
		return `${call.binding.has(f) ? 'given' : ''}${absent === undefined ? '' : GuardTerm.render(absent)}`;
	}).join();
	return getOrSet(known.byGivenFormals, `${call.dotsUnnamed}:${givenFormals}`, () => conditionsOf(known.clauses, call, facts));
}

/** Whether the condition fails for every value the formals may hold, a formal of an unknown value staying open. */
function failsFor(this: void, { requires, formals, fails }: CallCondition, literals: (formal: BrandedIdentifier) => readonly GuardTerm[], facts: GuardFactsLookup): boolean {
	const key = formals.map(f => literals(f).map(l => l.kind === 'free' ? '' : GuardTerm.render(l)).join('\0')).join('\0\0');
	return getOrSet(fails, key, () => combinations(new Map(formals.map(f => [f, literals(f)])))
		?.every(b => GuardTerm.isFalse(GuardTerm.substituteCondition(requires, b, undefined, facts))) ?? false);
}

/** The literals as R prints them, a number once, rather than as each of the types it may have. */
function shown(this: void, literals: readonly GuardTerm[]): string[] {
	const asDouble = (text: string) => text.replace(/(?<=[0-9])L\b/g, '');
	return uniqueArray(literals.map(l => asDouble(GuardTerm.render(l))));
}

/** What of the contract the call breaks for sure, each condition with the values it fails for. */
function breaches(this: void, call: NodeId, contract: FunctionContract, scope: ContractScope): ContractBreach[] {
	const { graph, facts } = scope;
	const vertex = graph.getVertex(call);
	if(!DfgVertex.isFunctionCall(vertex)) {
		return [];
	}
	const given = MatchArgs.toSpec(vertex.args, Object.fromEntries(contract.formals.map(f => [f, f])));
	const result: ContractBreach[] = MatchArgs.handsOnDots(vertex.args, graph) ? [] : contract.required.filter(f => f !== '...' && (given.get(f)?.length ?? 0) === 0).map(formal => ({ kind: 'missing', formal }));
	const args = new Map<BrandedIdentifier, RNodeWithParent>();
	const bound = callBinding(vertex, contract.formals, graph, {
		value: node => {
			const placeholder: BrandedIdentifier = `#${String(node.info.id)}`;
			args.set(placeholder, node);
			return GuardTerm.formal(placeholder);
		},
		/* a name may be that of a formal the function around the call was not given */
		missing: name => readsViaParameter(Dataflow.origin(graph, name.info.id) ?? [], graph) ? undefined : GuardTerm.False
	});
	const nodeOf = (formal: BrandedIdentifier) => {
		const placeholder = bound.binding.get(formal);
		return placeholder?.kind === 'formal' ? args.get(placeholder.name) : undefined;
	};
	const literalsAt = memoize((formal: BrandedIdentifier): readonly GuardTerm[] => {
		const node = nodeOf(formal);
		/* what no value is known for is still given, so it is no longer missing */
		return node === undefined ? [] : argumentLiterals(node, vertex, scope) ?? [{ kind: 'free', name: `#${String(node.info.id)}` }];
	});
	for(const condition of conditionsAt(contract, bound, scope)) {
		if(!failsFor(condition, literalsAt, facts)) {
			continue;
		}
		const values = contract.formals.filter(f => condition.formals.includes(f)).map(formal => {
			const node = nodeOf(formal);
			return [formal, RConstant.is(node) ? node.lexeme : shown(literalsAt(formal)).join(' or ')] as const;
		});
		result.push({ kind: 'fails', condition: readingOf(condition.clause, facts) ?? GuardTerm.render(condition.clause), values });
	}
	return result;
}

/** The breach in words, as `m >= 0 fails for m = -1`. */
function describe(this: void, breach: ContractBreach): string {
	return breach.kind === 'missing' ? `${breach.formal} is not given` : `${breach.condition} fails for ${breach.values.map(([formal, value]) => `${formal} = ${value}`).join(', ')}`;
}

/** The contract the call reaches and what of it the call breaks for sure, `undefined` if flowR knows no contract of what it calls. */
function check(this: void, call: NodeId, scope: ContractScope): { readonly contract: FunctionContract, readonly breaches: readonly ContractBreach[] } | undefined {
	const contract = ofCall(call, scope);
	return contract === undefined ? undefined : { contract, breaches: breaches(call, contract, scope) };
}

/**
 * The one layer to ask what a function asks of its calls, its *contract*, and whether a call keeps it: stated by the signature database or
 * flowR's tables for a function by name, or inferred from a definition of the program by the guards analysis, see {@link FunctionGuards}.
 * The conditions of the guards of the callee are taken to the call as the guard analysis takes them to a caller, and a call only breaks
 * a condition if it fails for every value the arguments may hold.
 * @helper api
 */
export const CallContracts = {
	name: 'CallContracts',
	/** The scope to ask for the contracts of one analyzed program in. */
	of,
	/** What is stated of a function by name, without a program. */
	statedOf,
	/** The contract of a function by name. */
	ofFunction,
	/** The contract inferred for a definition of the program. */
	ofDefinition,
	/** The contract of what a call reaches. */
	ofCall,
	/** The contract in the form the signature database stores and the browsers show. */
	stated,
	/** What of a contract a call breaks for sure. */
	breaches,
	/** The contract of what a call reaches and what of it the call breaks. */
	check,
	/** A breach in words. */
	describe,
	/** The replacement functions that rewrite a function, after which its contract no longer holds. */
	RewritesFunction
} as const;
