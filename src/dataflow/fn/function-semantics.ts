import { inferFunctions } from './function-props';
import { exceptionsOfFunction, exceptionsOfFunctions } from './exceptions-of-function';
import { catchersOf, promiseDependencies, promiseForcing, promiseForcingPoints, promiseRaises, settleDefinitionsInPromises, settleJumpsInPromises, strictnessOfEach } from './strict-function';
import { isHigherOrder } from './higher-order-function';
import { argumentRolesOfFunctions } from './argument-roles';
import { reflectiveRolesOf } from './frame-reflection';
import { guardsOfFunctions, summarizeClauses } from './guards/function-guards';
import { builtInGuards } from './guards/built-in-guards';
import { CallContracts } from './guards/call-contracts';
import { argForImpl, classDeclarationOfImpl, declaredClassesImpl, superClassesOfImpl, toSigClassesImpl } from './class-declaration';
import { DfgVertex, type DataflowGraphVertexInfo } from '../graph/vertex';
import { ArgProps, CallProps, FnSig } from '../environments/built-in-props';
import { MatchArgs } from '../graph/match-args';
import { CallSites } from './call-sites';
import { Nse } from '../internal/process/functions/call/nse';
import { Quoted } from '../internal/process/functions/call/quoted';
import { Deferred } from '../internal/process/functions/call/deferred';
import { UnsupportedFunctions } from '../../abstract-interpretation/unsupported-functions';
import type { DecodedFunction } from '../../project/sigdb/decode';

/**
 * The one helper to ask what a function *does*: what it makes of its arguments, what it may raise, which formals it forces, and what it declares as a class.
 * Imported helper objects are getters: import cycles may load this module before them, and a plain property would keep the `undefined` it saw then.
 * @helper api
 */
export const FunctionSemantics = {
	name:            'FunctionSemantics',
	/** What several definitions and their formals do. */
	props:           inferFunctions,
	/** The exceptions a definition may raise. */
	exceptions:      exceptionsOfFunction,
	/** The exceptions each of several definitions of one call graph may raise, summarized once for all of them. */
	exceptionsOfAll: exceptionsOfFunctions,
	/** The strictness of several definitions, sharing the work between them. */
	strictness:      strictnessOfEach,
	/** Settles what a jump within a promise does, once the calls are linked. */
	settleJumpsInPromises,
	/** Settles what a definition within a promise does, once the calls are linked. */
	settleDefinitionsInPromises,
	/** What a node within promises depends on for running at all. */
	promiseDependencies,
	/** Where the promises bound to variables may be forced. */
	promiseForcingPoints,
	/** The calls catching what is raised at a node before it leaves its function. */
	catchersOf,
	/** How surely the holder of a promise forces it. */
	promiseForcing,
	/** Whether an error within a promise surely leaves its holder. */
	promiseRaises,
	/** Whether one definition is higher-order, i.e. whether it calls what it is handed. */
	isHigherOrder,
	/** The roles of several definitions' formals, sharing the built-in lookups. */
	argumentRoles:   argumentRolesOfFunctions,
	/** What several definitions ask of the calls they return from. */
	guards:          guardsOfFunctions,
	/** The conditions of some clauses of a definition in R syntax. */
	guardSummary:    summarizeClauses,
	/** What a function of the base packages asks for, what the signature database answers as {@link DecodedFunction.guards} as well. */
	builtInGuards,
	/** What a function asks of its calls by name, definition, or call, and what a call breaks of it, see {@link CallContracts}. */
	get contracts() {
		return CallContracts;
	},
	/** The reflective argument bits of one definition. */
	frameReflection: reflectiveRolesOf,
	/** What one *call* of a function means: what flowR states about it, how R binds its arguments, and which of them it does not simply evaluate. */
	call:            {
		/** What flowR states a call does (it reads a file, it asks the user, ...). */
		get props() {
			return CallProps;
		},
		/** The formals a built-in declares. */
		get signature() {
			return FnSig;
		},
		/** The same as {@link FunctionSemantics.call.props}, for one argument. */
		get argument() {
			return ArgProps;
		},
		/** R's argument matching -- exact, then partial, then positional. */
		get match() {
			return MatchArgs;
		},
		/** Who calls a function the program defines and what a call stands for once the parameters it hands on are replaced, see {@link CallSites}. */
		get sites() {
			return CallSites;
		},
		/** The arguments a call does not evaluate. */
		get nse() {
			return Nse;
		},
		/** The expressions it quotes instead. */
		get quoted() {
			return Quoted;
		},
		/** The ones it evaluates at a time flowR cannot pin down. */
		get deferred() {
			return Deferred;
		},
		/** The calls that change the environment in ways flowR cannot follow. */
		get unsupported() {
			return UnsupportedFunctions;
		}
	},
	/** What the project declares as a class, and how those relate. */
	classes: {
		/** The declaration a call states. */
		of:       classDeclarationOfImpl,
		/** Every class the graph declares, keyed by name. */
		declared: declaredClassesImpl,
		/** The transitive superclasses of a declared class. */
		superOf:  superClassesOfImpl,
		/** The signature-database records for a set of declared classes. */
		toSig:    toSigClassesImpl,
		/** The argument a class-declaring built-in's config names. */
		argFor:   argForImpl,
		/** Whether the vertex is a call that declares a class; its `classDecl` is then set. */
		isDeclaring(this: void, vertex: DataflowGraphVertexInfo | undefined): boolean {
			return DfgVertex.isFunctionCall(vertex) && vertex.classDecl !== undefined;
		}
	}
} as const;
