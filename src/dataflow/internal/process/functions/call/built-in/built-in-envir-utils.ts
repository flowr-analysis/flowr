/** Shared utilities for built-in functions that interact with tracked R environments. */
import type { DataflowProcessorInformation } from '../../../../../processor';
import { RValue } from '../../../../../eval/values/r-value';
import { type DataflowInformation, ControlDependency  } from '../../../../../info';
import type { ParentInformation } from '../../../../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import {
	type PotentiallyEmptyRArgument,
	RFunctionCall,
	EmptyArgument
} from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import {
	type EnvHolderDefinition,
	type BrandedIdentifier,
	Identifier,
	type IdentifierDefinition,
	type InGraphIdentifierDefinition,
	type NamedInGraphIdentifierDefinition,
	type IdentifierReference,
	isInGraphDefinition,
	hasEnvState,
	ReferenceType
} from '../../../../../environments/identifier';
import {
	type Environment,
	type REnvironmentInformation,
	DefaultAttachPosition,
	REnvironment
} from '../../../../../environments/environment';
import { findByPrefixIfUnique } from '../../../../../../util/prefix';
import { isEnclosingFrame, resolveNodeToStackEnv, stackEnvKindOf } from './built-in-stack-env';
import { StackEnvKind } from '../../../../../environments/default-builtin-config/shared-configs';
import { NodeValue } from '../../../../../eval/resolve/node-value';
import { RNode } from '../../../../../../r-bridge/lang-4.x/ast/model/model';
import { dataflowLogger } from '../../../../../logger';
import { Resolve } from '../../../../../environments/resolve-helper';
import { RArgument } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { RSymbol } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import { RAccess } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-access';
import { accessedFieldName } from '../../../../linker';
import { AmbientStateName } from '../../../../../environments/ambient-state-name';
import { RPipe } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-pipe';
import { EdgeType } from '../../../../../graph/edge';
import type { DataflowGraph } from '../../../../../graph/graph';
import { DfgVertex, type DataflowGraphVertexFunctionDefinition } from '../../../../../graph/vertex';
import { Dataflow } from '../../../../../graph/df-helper';
import { ClosureFrames } from '../../../../../graph/closure-frames';
import { NodeId } from '../../../../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { toUnnamedArgument } from '../argument/make-argument';
import { handleUnknownSideEffect } from '../../../../../graph/unknown-side-effect';
import { MatchArgs } from '../../../../../graph/match-args';
import { BuiltInProcName } from '../../../../../environments/built-in-proc-name';
import { FnSig } from '../../../../../environments/built-in-props';
import { noteUnknownMethods, valuesBoundBy } from './built-in-expression-list';
import { RFunctionDefinition } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';

function stackKindOf(envState: REnvironmentInformation): StackEnv | undefined {
	return envState.current.globalEnv === true ? 'global' : envState.current.builtInEnv === true ? 'base' : isEnclosingFrame(envState) ? 'enclosing' : undefined;
}

/** The real stack environments a resolution can name, as opposed to a tracked custom env: `'enclosing'` is the frame of a function around the current one, see {@link isEnclosingFrame}. */
export type StackEnv = 'global' | 'base' | 'enclosing';

/** Result type for a successful envir-argument resolution. */
export interface EnvirResolution<OtherInfo> {
	/** `data` with its `environment` replaced by the resolved `envState` for in-env lookups. */
	readonly envirData:   DataflowProcessorInformation<OtherInfo & ParentInformation>;
	/** The definition of the variable that holds the environment */
	readonly envDef:      EnvHolderDefinition;
	/** Node ID of the USE of the envir variable (e.g. the `e` in `envir=e`). */
	readonly envirNodeId: NodeId;
	/** which real stack env this resolves to, absent for a tracked custom env; `'global'` and `'enclosing'` reach the real frame chain */
	readonly stack?:      StackEnv;
}

/** The environment the definitions `defs` hold, of which a variable has one. */
export function resolveDefsToEnvirResolution<OtherInfo>(defs: readonly IdentifierDefinition[] | undefined, nodeId: NodeId, data: DataflowProcessorInformation<OtherInfo & ParentInformation>): EnvirArgRouting<OtherInfo> {
	const inDefs = defs as readonly (InGraphIdentifierDefinition & { envState: REnvironmentInformation })[] | undefined;
	if(!inDefs?.length || !inDefs.every(hasEnvState)) {
		return undefined;
	}
	const stack = stackKindOf(inDefs[0].envState);
	if(inDefs.some(d => stackKindOf(d.envState) !== stack)) {
		return 'ambiguous';
	}
	/* the variable may hold any of them, so each binding of each joins the others, as a maybe one where only some of them have it */
	const first = inDefs[0].envState;
	const partial = (name: BrandedIdentifier) => inDefs.some(d => !d.envState.current.memory.has(name));
	const own = [...first.current.memory.keys()].filter(partial).map(name => ({ name }));
	let mergedEnvState = own.length === 0 ? first : { ...first, current: first.current.removeAll(own) };
	for(let i = 0; i < inDefs.length; i++) {
		for(const [name, varDefs] of (inDefs[i].envState).current.memory) {
			if(i === 0 && !partial(name)) {
				continue;
			}
			for(const varDef of varDefs) {
				const named = varDef as NamedInGraphIdentifierDefinition;
				if(named.name !== undefined && !mergedEnvState.current.memory.get(name)?.some(d => d.nodeId === named.nodeId)) {
					mergedEnvState = REnvironment.define({ ...named, cds: named.cds ?? [] }, false, mergedEnvState);
				}
			}
		}
	}
	/* the environment sees the frames around it as they are now, not as they were when it was created */
	const environment = stack === undefined ? seenFrom(mergedEnvState, data.environment) : REnvironment.adoptOuter(mergedEnvState, data.environment);
	return { envirData: { ...data, environment }, envDef: { ...inDefs[0] as NamedInGraphIdentifierDefinition, envState: mergedEnvState }, envirNodeId: nodeId, stack };
}

/** The tracked environment `envState` with the frames around it as `environment` knows them now, those of the environments it was created in (`new.env(parent = p)`) as the variables holding them track them. */
export function seenFrom(envState: REnvironmentInformation, environment: REnvironmentInformation): REnvironmentInformation {
	const parent = envState.current.parentHolder && holdersOf(environment, envState.current.parentHolder).at(-1);
	const around = parent === undefined ? REnvironment.adoptOuter({ current: envState.current.parent, level: envState.level - 1 }, environment) : seenFrom(parent.envState, environment);
	return { current: REnvironment.withParent(envState.current, around.current), level: around.level + 1 };
}

/**
 * Whether `frame` itself binds what `ref` reads whenever the read happens, so the read is resolved there and the caller
 * of an evaluation in `frame` must not resolve it again in its own scope: `x` in `with(list(x = 2), y <- x)`.
 */
export function bindsForSure(frame: Environment, ref: IdentifierReference): boolean {
	const defs = ref.name === undefined ? undefined : frame.lookup(Identifier.getName(ref.name));
	/* empty cds mark a definition that may or may not have happened */
	return defs?.some(d => isInGraphDefinition(d) && (d.cds === undefined || d.cds.length > 0 && d.cds.every(cd => ref.cds?.some(c => ControlDependency.same(c, cd))))) ?? false;
}

/** The formal parameter names of the qualified call `id` (a `pkg::fn` {@link Identifier}) from the signature database (excluding `...`), or `fallback` when the database is disabled or does not carry the function. */
export function signatureParamNames<OtherInfo>(data: DataflowProcessorInformation<OtherInfo & ParentInformation>, id: Identifier, fallback: readonly string[]): readonly string[] {
	const names = data.ctx.deps.signatures().parametersOf(id) ?? [];
	return names.length > 0 ? names : fallback;
}

/** desugars `lhs |> rhs(...)` one level to `rhs(lhs, ...)`, for literal-shape inspection */
export function pipedCall<OtherInfo>(node: RNode<OtherInfo & ParentInformation>, data: DataflowProcessorInformation<OtherInfo & ParentInformation>): RFunctionCall<OtherInfo & ParentInformation> & { named: true } | undefined {
	if(!RPipe.is(node) || !RFunctionCall.isNamed(node.rhs)) {
		return undefined;
	}
	const lhsArg = RArgument.is(node.lhs) ? node.lhs : toUnnamedArgument(node.lhs, data.completeAst.idMap);
	return { ...node.rhs, arguments: [lhsArg, ...node.rhs.arguments] };
}

/** The constant string a name-position node denotes at construction time (string literal, aliased variable, or a paste-like join of such); `undefined` if any part is dynamic or the fold is user-shadowed. */
export function resolveConstantString<OtherInfo>(node: RNode<OtherInfo & ParentInformation>, data: DataflowProcessorInformation<OtherInfo & ParentInformation>): string | undefined {
	const piped = pipedCall(node, data);
	return NodeValue.singleStringOf(piped ?? node, data);
}

/** The `returnsEnvState` of the first reaching definition that carries one, else `undefined`. */
export function findReturnsEnvState(defs: readonly IdentifierDefinition[] | undefined): REnvironmentInformation | undefined {
	return defs?.find((d): d is InGraphIdentifierDefinition => (d as InGraphIdentifierDefinition).returnsEnvState !== undefined)?.returnsEnvState;
}

/** The environment to route into, if flowR can pin one down; `'ambiguous'` when the argument names a value whose identity is out of reach at this point (e.g. a function parameter), so routing anywhere would be unsound. */
export type EnvirArgRouting<OtherInfo> = EnvirResolution<OtherInfo> | 'ambiguous' | undefined;

/** the environment `routing` pinned down, dropping the ambiguous marker. */
export function envirOf<OtherInfo>(routing: EnvirArgRouting<OtherInfo>): EnvirResolution<OtherInfo> | undefined {
	return routing === 'ambiguous' ? undefined : routing;
}

/** Resolves a single already-found argument (e.g. from {@link RFunctionCall.matchArgsToParams}) to an {@link EnvirArgRouting}. */
export function resolveArgToEnvirOrAmbiguous<OtherInfo>(arg: PotentiallyEmptyRArgument<OtherInfo & ParentInformation>, data: DataflowProcessorInformation<OtherInfo & ParentInformation>): EnvirArgRouting<OtherInfo> {
	if(RArgument.isEmpty(arg)) {
		return undefined;
	}
	const node = RArgument.valueOf(arg);
	// `.GlobalEnv`/`.BaseEnv` or a `globalenv()`/`baseenv()`/`emptyenv()` call resolves to the corresponding stack env
	const stackEnv = resolveNodeToStackEnv(node, data);
	if(stackEnv !== undefined && node !== undefined) {
		return stackEnvirResolution(stackEnv, node.info.id, node.lexeme ?? '', data);
	}
	if(!RSymbol.is(node)) {
		return closureFrameResolution(node, data) ?? fieldEnvirResolution(node, data);
	}
	const defs = Resolve.byNameAndType(node.content, data.environment, ReferenceType.Variable);
	if(!data.ctx.config.solver.trackEnvironments) {
		return resolveDefsToEnvirResolution(defs, node.info.id, data);
	} else if(defs === undefined && data.environment.level > 0) {
		return freeEnvirResolution(node.content, node.info.id, data);
	}
	/* an environment we do not track */
	return resolveDefsToEnvirResolution(defs, node.info.id, data) ?? (defs === undefined ? undefined : 'ambiguous');
}

/** `environment(fn)` names the frame the closure `fn` holds, tracked as the environment state of the variable holding the closure: what is written into the frame is read by the closure once it is called (see {@link linkClosureFrameReads}). */
export function closureFrameResolution<OtherInfo>(node: RNode<OtherInfo & ParentInformation> | undefined, data: DataflowProcessorInformation<OtherInfo & ParentInformation>): EnvirResolution<OtherInfo> | undefined {
	if(!RFunctionCall.isNamed(node, 'environment') || node.arguments.length !== 1 || !Resolve.isBuiltIn(node.functionName.content, data.environment, ReferenceType.Function)) {
		return undefined;
	}
	const fn = RArgument.valueOf(node.arguments[0]);
	const defs = RSymbol.is(fn) ? Resolve.byName(fn.content, data.environment) : undefined;
	const def = defs?.length === 1 ? defs[0] as NamedInGraphIdentifierDefinition : undefined;
	if(def?.name === undefined || NodeId.isBuiltIn(def.definedAt)) {
		return undefined;
	}
	/* a closure written out at the top holds the global frame, which `h <- function() NULL` binds it in */
	const global = REnvironment.findGlobal(data.environment.current);
	if(def.value !== undefined && def.value.length > 0 && def.value.every(v => RFunctionDefinition.is(data.completeAst.idMap.get(v))) && global.memory.get(Identifier.getName(def.name))?.some(d => d.nodeId === def.nodeId)) {
		return stackEnvirResolution({ current: global, level: 0 }, node.info.id, node.lexeme ?? '', data);
	}
	const envDef = { ...def, envState: def.envState ?? REnvironment.pushLocal(data.environment), envId: def.envId ?? def.nodeId, closureFrame: true } as const;
	return { envirData: { ...data, environment: envDef.envState }, envDef, envirNodeId: node.info.id };
}

/** A call of a closure whose frame was written (see {@link closureFrameResolution}) reads those writes wherever its body reads a name it does not bind itself. */
export function linkClosureFrameReads(call: NodeId, called: DataflowGraphVertexFunctionDefinition, environment: REnvironmentInformation, graph: DataflowGraph): void {
	const holders = ClosureFrames.holdersAt(graph, call, called.id, environment);
	if(holders.every(h => h.frame === undefined)) {
		return;
	}
	called.framed = true;
	const body = new Set(called.subflow.graph);
	for(const id of body) {
		const nested = graph.getVertex(id);
		if(DfgVertex.isFunctionDefinition(nested)) {
			for(const inner of nested.subflow.graph) {
				body.add(inner);
			}
		}
	}
	const idMap = graph.idMap;
	for(const id of body) {
		const read = idMap?.get(id);
		/* what the body binds by `<<-` is the frame, which the write into it may replace, so only a local binding hides the frame */
		if(!DfgVertex.isUse(graph.getVertex(id)) || !RSymbol.is(read) || Dataflow.targetsOf(graph, id, EdgeType.Reads).some(t => body.has(t) && !Dataflow.definedBySuperAssignment(graph, t))) {
			continue;
		}
		const written = ClosureFrames.writesOf(holders, environment, Identifier.getName(read.content), called.id, graph);
		/* the write as well, `environment(g)$v <- 5` defines `v` at the value it writes */
		for(const target of [...written.ids, ...written.writers]) {
			graph.addEdge(id, target, EdgeType.Reads);
		}
	}
}

/** What `<<-` in the function `called` binds lands in the frame it was given (`environment(f) <- e`) or created in (`local(f <- function() a <<- 2, envir = e)`) if that binds the name, so it moves there from what the call writes into the scope around the function, `written`. */
export function writeIntoClosureFrame(call: NodeId, called: DataflowGraphVertexFunctionDefinition, written: REnvironmentInformation, environment: REnvironmentInformation, graph: DataflowGraph): [REnvironmentInformation, REnvironmentInformation] {
	/* a closure another function made binds in the frame of that function */
	const holders = graph.idMap === undefined || RNode.strictlyEnclosingFunction(called.id, graph.idMap) !== undefined ? [] : ClosureFrames.holdersAt(graph, call, called.id, environment);
	for(const { def, frame } of holders) {
		if(frame === undefined || def.name === undefined) {
			continue;
		}
		let envState = frame;
		for(const [name, definitions] of REnvironment.findGlobal(written.current).memory) {
			const bound = AmbientStateName.is(name) ? undefined : frame.current.lookup(name);
			if(bound === undefined) {
				continue;
			}
			for(const definition of definitions) {
				envState = REnvironment.define({ ...definition, name, cds: holders.length > 1 ? definition.cds ?? [] : definition.cds }, false, envState);
			}
			if(holders.length === 1 && bound.some(b => b.cds === undefined)) {
				written = { current: written.current.removeAll([{ name }]), level: written.level };
			}
		}
		if(envState !== frame) {
			environment = rebindHolders(environment, { ...def, envState } as EnvHolderDefinition, envState, call);
		}
	}
	return [written, environment];
}

/** A free variable of a function body names an environment bound only once the function is called: what the body writes into it escapes the function like a `<<-` would, and the call adds it to the environment the name holds there. */
function freeEnvirResolution<OtherInfo>(name: Identifier, nodeId: NodeId, data: DataflowProcessorInformation<OtherInfo & ParentInformation>): EnvirResolution<OtherInfo> {
	/* it was made outside, so no frame of the function is around it */
	const envState = REnvironment.pushLocal({ current: REnvironment.findGlobal(data.environment.current), level: 0 });
	const envDef = { name, nodeId, type: ReferenceType.Variable, definedAt: nodeId, cds: data.cds, envState, envWrites: true } as const;
	return { envirData: { ...data, environment: envState }, envDef, envirNodeId: nodeId };
}

/** The global frame `.GlobalEnv` and `globalenv()` name directly, as in `.GlobalEnv$f <- v`, `undefined` for any other node. */
export function globalFrameResolution<OtherInfo>(node: RNode<OtherInfo & ParentInformation>, data: DataflowProcessorInformation<OtherInfo & ParentInformation>): EnvirResolution<OtherInfo> | undefined {
	const envState = stackEnvKindOf(node, data) === StackEnvKind.Global ? resolveNodeToStackEnv(node, data) : undefined;
	return envState === undefined ? undefined : stackEnvirResolution(envState, node.info.id, node.lexeme ?? '', data);
}

/** Builds an {@link EnvirResolution} for an environment obtained directly (not via a holder variable), e.g. `globalenv()` / `.GlobalEnv`. */
function stackEnvirResolution<OtherInfo>(envState: REnvironmentInformation, nodeId: NodeId, lexeme: string, data: DataflowProcessorInformation<OtherInfo & ParentInformation>): EnvirResolution<OtherInfo> {
	// no holder variable: envDef is only a carrier for envState/nodeId
	const envDef = { name: lexeme, nodeId, type: ReferenceType.Variable, definedAt: nodeId, envState } as EnvHolderDefinition;
	return { envirData: { ...data, environment: envState }, envDef, envirNodeId: nodeId, stack: stackKindOf(envState) ?? 'base' };
}

/** The slots `envir` falls back to (`envir = as.environment(pos)`), so an environment handed to one of them is the target as well. */
export const EnvirPositionFormals: readonly BrandedIdentifier[] = ['pos', 'where'];

function envirArgOf<OtherInfo>(args: readonly PotentiallyEmptyRArgument<OtherInfo & ParentInformation>[], bound: BoundFormals<OtherInfo> | undefined, formal: BrandedIdentifier): PotentiallyEmptyRArgument<OtherInfo & ParentInformation> | undefined {
	return bound !== undefined ? bound.get(formal) : args.find(arg => arg !== EmptyArgument && arg.name !== undefined && findByPrefixIfUnique(arg.name.content, [formal]) === formal);
}

type BoundFormals<OtherInfo> = ReadonlyMap<BrandedIdentifier, PotentiallyEmptyRArgument<OtherInfo & ParentInformation>>;

function bindFormals<OtherInfo>(args: readonly PotentiallyEmptyRArgument<OtherInfo & ParentInformation>[], sig: FnSig | undefined): BoundFormals<OtherInfo> | undefined {
	return sig === undefined ? undefined : MatchArgs.toNames(args, FnSig.layout(sig).names);
}

/** Resolves the argument bound to `formal` (default `'envir'`) to an {@link EnvirArgRouting}. */
export function resolveEnvirArgOrAmbiguous<OtherInfo>(args: readonly PotentiallyEmptyRArgument<OtherInfo & ParentInformation>[], data: DataflowProcessorInformation<OtherInfo & ParentInformation>, sig: FnSig | undefined, formal = 'envir'): EnvirArgRouting<OtherInfo> {
	const arg = envirArgOf(args, bindFormals(args, sig), formal);
	return arg === undefined ? undefined : resolveArgToEnvirOrAmbiguous(arg, data);
}

/** Whether the call supplies an argument for any of `formals` at all, however it resolves. */
export function suppliesArg<OtherInfo>(args: readonly PotentiallyEmptyRArgument<OtherInfo & ParentInformation>[], sig: FnSig | undefined, formals: readonly BrandedIdentifier[]): boolean {
	const bound = bindFormals(args, sig);
	return formals.some(formal => envirArgOf(args, bound, formal) !== undefined);
}

function globalPositionOf<OtherInfo>(arg: PotentiallyEmptyRArgument<OtherInfo & ParentInformation>, data: DataflowProcessorInformation<OtherInfo & ParentInformation>): EnvirResolution<OtherInfo> | undefined {
	const node = RArgument.valueOf(arg);
	const value = node === undefined ? undefined : NodeValue.soleOf(node.info.id, data);
	if(node === undefined || value === undefined || RValue.numberOf(value) !== 1) {
		return undefined;
	}
	return stackEnvirResolution({ current: REnvironment.findGlobal(data.environment.current), level: 0 }, node.info.id, node.lexeme ?? '', data);
}

/** The environment the argument `arg` given for `formal` names, where a position formal may name the global environment by its number. */
export function resolveEnvirOrPosition<OtherInfo>(arg: PotentiallyEmptyRArgument<OtherInfo & ParentInformation>, formal: BrandedIdentifier, data: DataflowProcessorInformation<OtherInfo & ParentInformation>): EnvirResolution<OtherInfo> | undefined {
	return envirOf(resolveArgToEnvirOrAmbiguous(arg, data)) ?? (EnvirPositionFormals.includes(formal) ? globalPositionOf(arg, data) : undefined);
}

/** The first of `formals` whose argument resolves to a tracked environment; ambiguity is left to the caller. */
export function resolveFirstEnvirArg<OtherInfo>(args: readonly PotentiallyEmptyRArgument<OtherInfo & ParentInformation>[], data: DataflowProcessorInformation<OtherInfo & ParentInformation>, sig: FnSig | undefined, formals: readonly BrandedIdentifier[]): EnvirResolution<OtherInfo> | undefined {
	const bound = bindFormals(args, sig);
	for(const formal of formals) {
		const arg = envirArgOf(args, bound, formal);
		const resolution = arg === undefined ? undefined : resolveEnvirOrPosition(arg, formal, data);
		if(resolution !== undefined) {
			return resolution;
		}
	}
	return undefined;
}

/**
 * Marks `result` as an unknown side effect when the envir argument names a value that cannot be pinned down (e.g. a parameter), so routing the writes anywhere would be a guess (and what they bind may be any method); reports whether it did.
 * With the node `envir` of the argument's value, the effect only holds while that value may be an environment, which the dataflow extractor decides on the complete graph
 * (see {@link DataflowGraph#markUnknownUnlessNoEnvironment}): a list or a data frame gives the evaluation a frame of its own, which no other binding sees.
 */
export function unknownIfAmbiguous<OtherInfo>(routing: EnvirArgRouting<OtherInfo>, result: DataflowInformation, rootId: NodeId, envir?: NodeId): boolean {
	if(routing !== 'ambiguous') {
		return false;
	}
	handleUnknownSideEffect(result.graph, result.environment, rootId);
	if(envir !== undefined) {
		result.graph.markUnknownUnlessNoEnvironment(rootId, envir);
	}
	noteUnknownMethods(result.environment, rootId);
	return true;
}

/** Resolves a symbol by name to an {@link EnvirResolution} when it holds a tracked environment. */
export function resolveSymbolToEnvir<OtherInfo>(symbolName: Identifier, nodeId: NodeId, data: DataflowProcessorInformation<OtherInfo & ParentInformation>): EnvirResolution<OtherInfo> | undefined {
	return envirOf(resolveDefsToEnvirResolution(Resolve.byNameAndType(symbolName, data.environment, ReferenceType.Variable) ?? enclosingFrameHolders(symbolName, data.environment), nodeId, data));
}

/** The definitions of the free variable `name` of a body holding the frame of a function around (`e <- parent.env(environment())` in it): the body sees the frames around it emptied, which stand in for them (see {@link Environment#superMemory}). */
function enclosingFrameHolders(name: Identifier, environment: REnvironmentInformation): readonly IdentifierDefinition[] | undefined {
	const defs = environment.level > 0 ? environment.current.lookupLexically(Identifier.getName(name)) : undefined;
	return defs?.length && defs.every(d => hasEnvState(d) && isEnclosingFrame(d.envState)) ? defs : undefined;
}

interface FieldRead {
	readonly container: RNode<ParentInformation> | undefined
	readonly field:     string | undefined
}

const FieldReaders: ReadonlySet<BrandedIdentifier> = new Set(['get', 'get0']);

/** The field `node` reads if it is written as such: `x$f`, `x[["f"]]`, or `get("f", envir = x)`. */
function fieldReadBy(node: RNode<ParentInformation> | undefined, environment: REnvironmentInformation): FieldRead | undefined {
	if(RAccess.is(node)) {
		return node.access.length !== 1 || node.operator === '[' ? undefined
			: { container: node.accessed, field: accessedFieldName(RArgument.valueOf(node.access[0]), RAccess.isNamed(node)) };
	} else if(!RFunctionCall.isNamed(node, FieldReaders) || !Resolve.isBuiltIn(node.functionName.content, environment, ReferenceType.Function)) {
		return undefined;
	}
	const container = RArgument.valueOf(RArgument.findNamed(node.arguments, 'envir') ?? node.arguments[1]);
	return container === undefined ? undefined : { container, field: accessedFieldName(RArgument.valueOf(node.arguments[0]), false) };
}

/** The variable the fields `node` reads start at, `l` for `l$a$b`, `undefined` if it reads none. */
export function rootOfField(node: RNode<ParentInformation> | undefined, environment: REnvironmentInformation): RSymbol<ParentInformation> | undefined {
	const container = fieldReadBy(node, environment)?.container;
	return RSymbol.is(container) ? container : container && rootOfField(container, environment);
}

/** What the field `node` of a tracked list or environment holds, `root` being the state of the variable its accesses start at, for an environment a variable holds as well as that variable tracks it now. */
function fieldHeldAt(node: RNode<ParentInformation>, environment: REnvironmentInformation, root: REnvironmentInformation | undefined): EnvHolderDefinition | undefined {
	const { container, field } = fieldReadBy(node, environment) ?? {};
	const state = container === undefined || RSymbol.is(container) ? root : fieldHeldAt(container, environment, root)?.envState;
	const held = field === undefined ? undefined : state?.current.lookup(field);
	const definition = held?.length === 1 ? held[0] : undefined;
	return definition?.name === undefined || !hasEnvState(definition) ? undefined
		: definition.envId === undefined ? definition as EnvHolderDefinition : holdersOf(environment, definition as EnvHolderDefinition)[1];
}

/** The variable holding the environment of the field `node` (`l$env`), see {@link fieldHeldAt}. */
export function environmentInField(node: RNode<ParentInformation>, environment: REnvironmentInformation, root: REnvironmentInformation | undefined): EnvHolderDefinition | undefined {
	const holder = fieldHeldAt(node, environment, root);
	/* a list within a list is no environment, its elements are copied */
	return holder !== undefined && Resolve.byName(holder.name, environment)?.includes(holder) ? holder : undefined;
}

function stateOfRoot<OtherInfo>(node: RNode<OtherInfo & ParentInformation>, data: DataflowProcessorInformation<OtherInfo & ParentInformation>): REnvironmentInformation | undefined {
	const root = rootOfField(node, data.environment);
	return root && resolveSymbolToEnvir(root.content, root.info.id, data)?.envDef.envState;
}

/** The entries of the list the field `node` of a tracked list or environment holds (`l$i` for `l <- list(i = list(...))`), to read or copy them. */
export function listInField<OtherInfo>(node: RNode<OtherInfo & ParentInformation>, data: DataflowProcessorInformation<OtherInfo & ParentInformation>): REnvironmentInformation | undefined {
	const held = fieldHeldAt(node, data.environment, stateOfRoot(node, data))?.envState;
	return held?.current.list === true ? held : undefined;
}

/** The environment the field `node` of a tracked list or environment holds (`l$env`), as the variables holding it track it now. */
export function fieldEnvirResolution<OtherInfo>(node: RNode<OtherInfo & ParentInformation> | undefined, data: DataflowProcessorInformation<OtherInfo & ParentInformation>): EnvirResolution<OtherInfo> | undefined {
	const holder = node === undefined ? undefined : environmentInField(node, data.environment, stateOfRoot(node, data));
	return node === undefined || holder === undefined ? undefined : envirOf(resolveDefsToEnvirResolution([holder], node.info.id, data));
}

/** The variable a closure is taken from by `node` (`a$g`) if it holds the frame the closure was created in (`a <- f()` with `f` returning its `environment()`), marked as tracking the frame of the closure. */
export function frameOfField<OtherInfo>(node: RAccess<OtherInfo & ParentInformation>, data: DataflowProcessorInformation<OtherInfo & ParentInformation>): EnvHolderDefinition | undefined {
	const field = accessedFieldName(RArgument.valueOf(node.access[0]), RAccess.isNamed(node));
	const holder = RSymbol.is(node.accessed) ? resolveSymbolToEnvir(node.accessed.content, node.accessed.info.id, data)?.envDef : undefined;
	const maker = holder?.envState.current.closure;
	const held = field === undefined || maker === undefined ? undefined : holder?.envState.current.lookup(field) as readonly InGraphIdentifierDefinition[] | undefined;
	return holder !== undefined && held?.length && held.every(d => d.type === ReferenceType.Function && RNode.strictlyEnclosingFunction(d.nodeId, data.completeAst.idMap) === maker)
		? { ...holder, closureFrame: true } : undefined;
}

/** Names the object `holder` holds, so that whatever else holds it from now on sees the same writes. */
export function identifyHeld(environment: REnvironmentInformation, holder: IdentifierDefinition | undefined): REnvironmentInformation {
	const name = holder?.name;
	const bound = name === undefined ? undefined : environment.current.lookup(Identifier.getName(name)) as readonly InGraphIdentifierDefinition[] | undefined;
	const unnamed = (d: InGraphIdentifierDefinition) => d.nodeId === holder?.nodeId && d.envId === undefined;
	if(name === undefined || !bound?.some(unnamed)) {
		return environment;
	}
	/* the other definitions stay, a loop or branch may have added some */
	const current = environment.current.clone(false);
	current.writableMemory.set(Identifier.getName(name), bound.map(d => unnamed(d) ? { ...d, envId: d.nodeId } : d));
	return { current, level: environment.level };
}

/** Names the object `element` holds (see {@link identifyHeld}), inventing a name at `at` if no variable holds it (`e$x <- new.env()`). */
export function identifyElement<Def extends IdentifierDefinition>(environment: REnvironmentInformation, element: Def, at: NodeId): [REnvironmentInformation, Def] {
	if(!hasEnvState(element)) {
		return [environment, element];
	} else if(element.envState.current.list === true) {
		const [around, envState] = identifyElements(environment, element.envState, at);
		return [around, { ...element, envState }];
	}
	const holder = holdersOf(environment, element as EnvHolderDefinition)[1];
	if(holder !== undefined) {
		return [identifyHeld(environment, holder), element];
	}
	const envId = `${element.envId ?? element.nodeId}@${at}`;
	const [around, envState] = identifyElements(environment, element.envState, at);
	const named = { ...element, envId, envState };
	return [holdersOf(around, named as EnvHolderDefinition).length > 1 ? around : REnvironment.define({ ...named, name: Identifier.make(`\0${envId}`), definedAt: at }, false, around), named];
}

/** Names every object the elements of the tracked list or environment `state` hold, see {@link identifyElement}. */
export function identifyElements(environment: REnvironmentInformation, state: REnvironmentInformation, at: NodeId): [REnvironmentInformation, REnvironmentInformation] {
	const current = state.current.clone(false);
	for(const [name, elements] of state.current.memory) {
		if(elements.some(hasEnvState)) {
			current.writableMemory.set(name, elements.map(e => {
				const [around, element] = identifyElement(environment, e, at);
				environment = around;
				return element;
			}));
		}
	}
	return [environment, { current, level: state.level }];
}

function writtenDefinitionsOf(result: DataflowInformation, definedAt?: NodeId): readonly NamedInGraphIdentifierDefinition[] {
	return result.out.filter((d): d is NamedInGraphIdentifierDefinition => d.name !== undefined && 'definedAt' in d && (definedAt === undefined || d.definedAt === definedAt));
}

/** The definitions of all variables holding the environment of `envDef`, itself first. */
export function holdersOf(environment: REnvironmentInformation, envDef: EnvHolderDefinition): readonly (EnvHolderDefinition)[] {
	const holders = [envDef];
	for(let env: Environment | undefined = environment.current; env !== undefined && !env.builtInEnv; env = env.globalEnv ? undefined : env.parent) {
		for(const defs of env.memory.values()) {
			for(const def of defs as readonly InGraphIdentifierDefinition[]) {
				/* a copy (`g <- e`) holds the same environment object, even once one of them saw a write, as does the variable it was copied from */
				if((def.envState === envDef.envState || (def.envId !== undefined && def.envId === envDef.envId) || def.nodeId === envDef.envId) && def.name !== undefined && (def.nodeId !== envDef.nodeId || def.name !== envDef.name)) {
					holders.push(def as EnvHolderDefinition);
				}
			}
		}
	}
	return holders;
}

function routeWrittenToCustomEnv(result: DataflowInformation, envDef: EnvHolderDefinition, newDefAt: NodeId, callerEnvironment: REnvironmentInformation, definedAt?: NodeId): DataflowInformation {
	const written = writtenDefinitionsOf(result, definedAt);
	if(written.length === 0) {
		return result;
	}
	let newEnvState = envDef.envState;
	/* the frame of the function itself (`e <- environment()`) is where the write binds anyway */
	const ownFrame = envDef.envState.current.closure !== undefined && envDef.envState.current.closure === callerEnvironment.current.closure;
	/* only a binding the write made here moves into the environment, `local(y <- 2, envir = e)` leaves the caller's `y` alone */
	const namesToRemove = ownFrame ? [] : written.filter(w => result.environment.current.lookup(Identifier.getName(w.name))?.some(d => d.nodeId === w.nodeId)).map(w => ({ name: w.name }));
	for(const w of written) {
		/* a function evaluated in the environment, rather than written into it, has it as its frame */
		newEnvState = REnvironment.define(definedAt === undefined && w.type === ReferenceType.Function ? { ...w, closureFrame: true } : w, false, newEnvState);
	}
	const current = result.environment.current.removeAll(namesToRemove);
	/* what the caller bound before stays bound, `v <- 3; assign("v", 4, envir = e)` keeps `v` at 3 */
	for(const { name } of namesToRemove) {
		const before = callerEnvironment.current.lookup(Identifier.getName(name));
		if(before !== undefined) {
			current.writableMemory.set(Identifier.getName(name), before);
		}
	}
	return { ...result, environment: rebindHolders({ current, level: result.environment.level }, envDef, newEnvState, newDefAt) };
}

/** The calls that look up bindings in an environment they are given, or write into it, see {@link readEnvironmentContents}. */
export const EnvironmentLookups: ReadonlySet<BrandedIdentifier> = new Set([
	BuiltInProcName.Access, BuiltInProcName.Assignment, BuiltInProcName.Attach, BuiltInProcName.EnvContents, BuiltInProcName.Get,
	BuiltInProcName.Local, BuiltInProcName.NewEnv, BuiltInProcName.Replacement, BuiltInProcName.Rm, BuiltInProcName.With
]);

/** An environment is changed in place, so a call given a variable holding a tracked environment reads everything written into the environment so far, through the writes, unless the call only looks up bindings in it (see {@link EnvironmentLookups}). */
export function readEnvironmentContents(graph: DataflowGraph, call: NodeId, holder: IdentifierDefinition): void {
	const envState = (holder as InGraphIdentifierDefinition).envState;
	/* a stack env or the frame of a function (`environment()`) holds variables the scoping links already */
	if(envState === undefined || stackKindOf(envState) !== undefined || envState.current.closure !== undefined || (holder as InGraphIdentifierDefinition).closureFrame === true) {
		return;
	}
	for(const fields of envState.current.memory.values()) {
		for(const field of fields) {
			/* the write reads what it stores, which is data to the call: a function stored there is not what it calls */
			if(!NodeId.isBuiltIn(field.definedAt)) {
				graph.addEdge(call, field.definedAt, EdgeType.Reads);
			}
		}
	}
}

/** What creates an environment rather than another value: `new.env()`, `globalenv()` and its kin, and `list2env()`. */
export const EnvironmentProducers: readonly BuiltInProcName[] = [BuiltInProcName.NewEnv, BuiltInProcName.StackEnv, BuiltInProcName.ListToEnv];

/** Whether the variable definition `holder` surely holds a value one of `origins` created, following plain copies (`e2 <- e`) and replacements (`e$f <- v` keeps what `e` held). */
export function holdsValueOf(holder: Pick<IdentifierDefinition, 'nodeId'>, graph: DataflowGraph, origins: readonly BuiltInProcName[], passed?: Set<NodeId>): boolean {
	const sources = Dataflow.valueSources(holder.nodeId, graph, { passed });
	return sources !== undefined && sources.length > 0 && sources.every(v => origins.some(o => DfgVertex.hasOrigin(graph.getVertex(v), o)));
}

/** Follows the values of variables no deeper than this, `l <- list(l)` holds itself. */
export const MaxObjectDepth = 8;

/** Finds the objects expressions and variables hold as R shares them: `y <- x` and `l$d` of `l <- list(d = x)` are the object of `x`. */
class SharedObjects {
	constructor(private readonly environment: REnvironmentInformation, private readonly graph: DataflowGraph) {}

	public of(node: RNode<ParentInformation> | undefined, depth = 0): NodeId[] {
		if(node === undefined || depth > MaxObjectDepth) {
			return [];
		} else if(RSymbol.is(node)) {
			return this.definitions(node.content).flatMap(d => this.boundTo(d, depth + 1));
		} else if(!RAccess.is(node)) {
			return [node.info.id];
		}
		const field = node.operator === '[' ? undefined : accessedFieldName(RArgument.valueOf(node.access[0]), true);
		if(field === undefined || !RSymbol.is(node.accessed)) {
			return [];
		}
		const elements = this.definitions(node.accessed.content).flatMap(d => this.elementsOf(d))
			.filter((a, i) => String(i + 1) === field || (a.name !== undefined && Identifier.getName(a.name.content) === field));
		/* `l$d <- x` identifies `l` with the object of `x` */
		return elements.length === 0 ? this.of(node.accessed, depth + 1) : elements.flatMap(a => this.of(a.value, depth + 1));
	}

	public heldBy(def: InGraphIdentifierDefinition): NodeId[] {
		return [...this.boundTo(def, 0), ...this.elementsOf(def).flatMap(a => this.of(a.value))];
	}

	private boundTo(def: InGraphIdentifierDefinition, depth: number): NodeId[] {
		return [def.envId ?? def.nodeId, ...valuesBoundBy(def.nodeId, def.value, this.graph).filter(v => RAccess.is(v) || def.iterated).flatMap(v => this.of(v, depth))];
	}

	private definitions(name: Identifier): readonly InGraphIdentifierDefinition[] {
		return (Resolve.byName(name, this.environment) ?? []).filter(isInGraphDefinition).filter(d => !NodeId.isBuiltIn(d.nodeId));
	}

	private elementsOf(def: InGraphIdentifierDefinition, depth = 0): readonly RArgument<ParentInformation>[] {
		return depth > MaxObjectDepth ? [] : valuesBoundBy(def.nodeId, def.value, this.graph)
			.flatMap(v => RSymbol.is(v) ? this.definitions(v.content).flatMap(d => this.elementsOf(d, depth + 1)) : RFunctionCall.isNamed(v, 'list') && Resolve.isBuiltIn(v.functionName.content, this.environment, ReferenceType.Function) ? v.arguments : []).filter(a => a !== EmptyArgument);
	}
}

/** Applies the change in place `change` to every variable sharing the object of `name` or its element `changed`, as `y <- x` shares it. */
export function rebindAliases(environment: REnvironmentInformation, name: Identifier, change: NodeId, definedAt: NodeId, graph: DataflowGraph, element?: RNode<ParentInformation>): [REnvironmentInformation, NodeId | undefined] {
	const changed = Resolve.byName(name, environment) as readonly Partial<InGraphIdentifierDefinition>[] | undefined;
	const identities = new Set(changed?.map(d => d.envId ?? d.nodeId).filter(i => i !== undefined && !NodeId.isBuiltIn(i)));
	if(identities.size === 0) {
		return [environment.level === 0 ? environment : REnvironment.define({ name, nodeId: change, definedAt, type: ReferenceType.Variable, cds: [] }, true, environment), undefined];
	}
	const target = Identifier.getName(name);
	const objects = new SharedObjects(environment, graph);
	const reached = new Set(RAccess.is(element) ? objects.of(element) : (Resolve.byName(name, environment) ?? []).filter(isInGraphDefinition).flatMap(d => objects.heldBy(d)));
	for(let env: Environment | undefined = environment.current; env !== undefined && !env.builtInEnv; env = env.parent) {
		for(const defs of env.memory.values()) {
			for(const def of defs as readonly InGraphIdentifierDefinition[]) {
				if(def.name !== undefined && Identifier.getName(def.name) !== target && objects.heldBy(def).some(o => reached.has(o))) {
					/* the alias may still hold the object as it was, so the change joins its binding */
					environment = REnvironment.define({ ...def, name: def.name, nodeId: change, definedAt, cds: [] }, environment.current.lookup(Identifier.getName(def.name)) === undefined, environment);
				}
			}
		}
	}
	return [environment, identities.size === 1 ? [...identities][0] : undefined];
}

/** Binds every variable holding the environment of `envDef` to its new state, where that variable is bound. */
export function rebindHolders(environment: REnvironmentInformation, envDef: EnvHolderDefinition, envState: REnvironmentInformation, definedAt?: NodeId): REnvironmentInformation {
	for(const holder of holdersOf(environment, envDef)) {
		/* a holder bound in an enclosing frame is updated there, so the write escapes the function like a `<<-` */
		const escapes = environment.current.lookup(Identifier.getName(holder.name)) === undefined;
		const bound = Resolve.byName(holder.name, environment) ?? [];
		environment = REnvironment.define({ ...holder, definedAt: definedAt ?? holder.definedAt, envState, ...envDef.closureFrame ? { closureFrame: true } as const : {} }, escapes, environment);
		/* the write changes what the variable holds, not whether it may hold something else */
		for(const other of holder.cds === undefined && bound.some(d => d.nodeId === holder.nodeId) ? bound.filter(d => d.nodeId !== holder.nodeId) : []) {
			environment = REnvironment.define({ ...other, name: holder.name, cds: other.cds ?? [] }, escapes, environment);
		}
	}
	return environment;
}

/** Adds the `writes` a called function made into environments its free variables name (see {@link InGraphIdentifierDefinition#envWrites}) to the environments the caller binds these names to; a name still free in a calling function body stays with the writes, so its own calls add them. */
export function addEnvironmentWrites(writes: readonly IdentifierDefinition[], callee: REnvironmentInformation, caller: REnvironmentInformation, call: NodeId, graph: DataflowGraph): [REnvironmentInformation, REnvironmentInformation] {
	for(const written of writes) {
		if(!hasEnvState(written) || written.name === undefined) {
			continue;
		}
		const bound = Resolve.byNameAndType(written.name, caller, ReferenceType.Variable);
		if(bound === undefined && caller.level > 0) {
			continue;
		}
		callee = { current: callee.current.removeAll([{ name: written.name }]), level: callee.level };
		for(const holder of bound ?? []) {
			if(!hasEnvState(holder) || holder.name === undefined) {
				handleUnknownSideEffect(graph, caller, call);
				continue;
			}
			let envState = holder.envState;
			for(const fields of written.envState.current.memory.values()) {
				for(const field of fields as readonly InGraphIdentifierDefinition[]) {
					if(field.name !== undefined) {
						envState = REnvironment.define(field as NamedInGraphIdentifierDefinition, false, envState);
						/* the call made the write */
						graph.addEdge(field.nodeId, call, EdgeType.SideEffectOnCall);
					}
				}
			}
			caller = rebindHolders(caller, holder as EnvHolderDefinition, envState, call);
		}
	}
	return [callee, caller];
}

/** Routes writes into a real stack env's frame chain, the same way `<<-` reaches an outer scope. */
export function routeWrittenToStackEnv(result: DataflowInformation, into: REnvironmentInformation, rootId: NodeId, definedAt?: NodeId): DataflowInformation {
	let environment = into;
	for(const w of writtenDefinitionsOf(result, definedAt)) {
		environment = REnvironment.define(w, true, environment);
		result.graph.addEdge(w.nodeId, rootId, EdgeType.Reads);
	}
	return { ...result, environment };
}

/** Routes writes under a resolved `envir=` to the real stack frame or a tracked custom env, and adds the `Reads` edge from `rootId` to the envir argument. */
export function routeWrittenToEnvir<OtherInfo>(result: DataflowInformation, resolution: EnvirResolution<OtherInfo>, rootId: NodeId, callerEnvironment: REnvironmentInformation, definedAt?: NodeId): DataflowInformation {
	const routed = resolution.stack === undefined ? routeWrittenToCustomEnv(result, resolution.envDef, rootId, callerEnvironment, definedAt)
		: resolution.stack === 'base' ? result : routeWrittenToStackEnv(result, callerEnvironment, rootId, definedAt);
	routed.graph.addEdge(rootId, resolution.envirNodeId, EdgeType.Reads);
	return routed;
}

/** The `search()` position the `pos` argument of a `library()` call requests, either given as a number or as the name of an existing entry (`pos = "package:base"`). */
export function resolveAttachPosition<OtherInfo>(posId: NodeId | undefined, data: DataflowProcessorInformation<OtherInfo & ParentInformation>): number | undefined {
	const element = posId === undefined ? undefined : NodeValue.soleOf(posId, data);
	const asNumber = element === undefined ? undefined : RValue.numberOf(element);
	const asString = element === undefined || asNumber !== undefined ? undefined : RValue.stringOf(element);
	const position = asNumber ?? (asString === undefined ? undefined : REnvironment.searchPosition(data.environment.current, asString));
	if(position === undefined && asString !== undefined) {
		dataflowLogger.warn(`search-path entry '${asString}' does not exist, attaching at the default position`);
	}
	/* it must be an integer and may never displace the global environment (R rejects `pos = 1`) */
	return position !== undefined && Number.isFinite(position) ? Math.max(DefaultAttachPosition, Math.trunc(position)) : undefined;
}
