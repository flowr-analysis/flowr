import { symbolOrStringName } from './built-in-library';
import { isNotUndefined } from '../../../../../../util/assert';
import type { Writable } from 'ts-essentials';
import type { BuiltInFnInfo } from '../../../../../environments/built-in-props';
import type { DataflowProcessorInformation } from '../../../../../processor';
import type { AstIdMap, ParentInformation } from '../../../../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import { NodeId } from '../../../../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { RFunctionCall, type RNamedFunctionCall } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { RArgument } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { RString } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-string';
import { RSymbol } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import { RNode } from '../../../../../../r-bridge/lang-4.x/ast/model/model';
import { RParameter } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-parameter';
import { RFunctionDefinition } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';
import { RRole } from '../../../../../../r-bridge/lang-4.x/ast/model/processing/role';
import type { LocalFunctionConfiguration } from './built-in-local';
import { type DataflowGraph, FunctionArgument } from '../../../../../graph/graph';
import { type DataflowGraphVertexFunctionDefinition, type DataflowGraphVertexInfo, type DeferredEnvOp, DfgVertex, VertexType, EnvOpKind } from '../../../../../graph/vertex';
import { EdgeType } from '../../../../../graph/edge';
import { Dataflow } from '../../../../../graph/df-helper';
import { FunctionSemantics } from '../../../../../fn/function-semantics';
import { BuiltInProcName } from '../../../../../environments/built-in-proc-name';
import { REnvironment, type REnvironmentInformation } from '../../../../../environments/environment';
import { type EnvHolderDefinition, type BrandedIdentifier, hasEnvState, Identifier, type IdentifierDefinition, type InGraphIdentifierDefinition, type InGraphReferenceType, type NamedInGraphIdentifierDefinition, ReferenceType } from '../../../../../environments/identifier';
import { Resolve } from '../../../../../environments/resolve-helper';
import { applyGlobalKills, applyKills } from '../../../../../environments/apply-kill';
import type { ControlDependency, KillReference } from '../../../../../info';
import { NodeValue } from '../../../../../eval/resolve/node-value';
import type { CallContext } from '../../../../../eval/resolve/alias-tracking';
import { recordFound } from '../../../../linker';
import type { ReadOnlyFlowrAnalyzerContext } from '../../../../../../project/context/flowr-analyzer-context';
import { StackEnvKind } from '../../../../../environments/default-builtin-config/shared-configs';
import { callerGenerationsOf, stackEnvKindOf } from './built-in-stack-env';
import { environmentInField, rootOfField, EnvironmentProducers, holdsValueOf, rebindAliases, rebindHolders, seenFrom } from './built-in-envir-utils';
import { RBinaryOp } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-binary-op';
import { RAccess } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-access';
import { cannotBeFunction, noteOwnMethod } from './built-in-expression-list';
import type { ExtendedAssignmentConfiguration } from './built-in-assignment';
import { DefaultMap, getOrSet, memoize } from '../../../../../../util/collections/defaultmap';
import { type AnswersByVertex, DerivedAnswers } from '../../../../../graph/graph-view';
import { resolveListToEnvState } from './built-in-list';
import { closure } from '../../../../../../util/fixpoint';
import { limits } from '../../../../../limits';
import { AssignmentKind } from '../../../../../environments/default-builtin-config/base-operators';

const OpOfProcessor: Partial<Record<BuiltInProcName, EnvOpKind>> = {
	[BuiltInProcName.Assignment]:     EnvOpKind.Define,
	[BuiltInProcName.AssignmentLike]: EnvOpKind.Define,
	[BuiltInProcName.ListToEnv]:      EnvOpKind.Define,
	[BuiltInProcName.Get]:            EnvOpKind.Read,
	[BuiltInProcName.Rm]:             EnvOpKind.Remove
};

/** The formal of `rm` naming what it removes by value, its `...` names them unevaluated. */
const RemovedByValue = 'list';

/** The calls of a function body `roots` whose environment operation depends on the call of the function: a name not written down, or a read or removal in an environment the body does not bind (what a body defines in such an environment under a name written down already reaches the caller, see {@link InGraphIdentifierDefinition#envWrites}). */
export function deferredEnvOps<OtherInfo>(roots: Iterable<NodeId>, graph: DataflowGraph, data: DataflowProcessorInformation<OtherInfo & ParentInformation>): DeferredEnvOp[] | undefined {
	const ops = [...roots].flatMap(id => envOpsOf(id, graph, data) ?? []);
	return ops.length > 0 ? ops : undefined;
}

/** What the configurations of the calls working on an environment state in common. */
interface EnvOpConfiguration extends BuiltInFnInfo, Partial<ExtendedAssignmentConfiguration> {
	readonly returnsValue?: boolean
}

/** The names `list2env(list(a = 1), envir)` and `env_bind(envir, a = 1)` bind, none if they are not all written down or one of their values is not `plain`. */
function namesListed(node: RNamedFunctionCall<ParentInformation>, bound: ReturnType<typeof FunctionSemantics.call.match.toNames<ParentInformation>>, envir: RNode<ParentInformation>, plain: (value: RNode<ParentInformation>) => boolean): BrandedIdentifier[] {
	const list = RArgument.valueOf(bound.get('x'));
	const elements = bound.has('x') ? RFunctionCall.isNamed(list, 'list') ? list.arguments : [] : node.arguments.filter(a => RArgument.valueOf(a) !== envir);
	const names = elements.map(e => RArgument.isEmpty(e) || e.value === undefined || !plain(e.value) ? undefined : e.name?.content).filter(isNotUndefined);
	return names.length === elements.length ? names : [];
}

function envOpsOf<OtherInfo>(id: NodeId, graph: DataflowGraph, { environment, ctx, completeAst: { idMap } }: DataflowProcessorInformation<OtherInfo & ParentInformation>): readonly DeferredEnvOp[] | DeferredEnvOp | undefined {
	const vertex = graph.getVertex(id);
	const node = idMap.get(id);
	if(DfgVertex.hasOrigin(vertex, BuiltInProcName.TableAssignment)) {
		/* `t[, a := v]` changes the table the parameter `t` holds, which is the caller's */
		return Dataflow.sourcesOf(graph, id, EdgeType.DefinedBy).map(target => changeInPlaceOf(target));
	} else if(DfgVertex.isFunctionDefinition(vertex)) {
		/* a closure may change what a parameter of the function around it holds */
		return vertex.envOps?.filter(o => o.kind === EnvOpKind.ChangeInPlace);
	} else if(DfgVertex.hasOrigin(vertex, BuiltInProcName.Replacement)) {
		return replacementOf(id, node, graph, idMap, environment);
	} else if(DfgVertex.hasOrigin(vertex, BuiltInProcName.Access)) {
		return callerAccessOf(id, node, graph, idMap, environment);
	} else if(!DfgVertex.isFunctionCall(vertex) || !RFunctionCall.isNamed(node)) {
		return undefined;
	}
	/* of the assignments called by name, only one in place (`set(d, ...)`) defines its target in part */
	const changed = DfgVertex.hasOrigin(vertex, BuiltInProcName.Assignment) ? Dataflow.targetsOf(graph, id, EdgeType.Returns).find(t => isPartialDefinition(graph.getVertex(t))) : undefined;
	if(changed !== undefined) {
		return changeInPlaceOf(changed, id);
	}
	const defs = Dataflow.targetsOf(graph, id, EdgeType.Calls).some(t => !NodeId.isBuiltIn(t)) ? undefined : Resolve.byNameAndType(node.functionName.content, environment, ReferenceType.Function);
	const builtIn = defs?.length === 1 && defs[0].type === ReferenceType.BuiltInFunction ? defs[0] : undefined;
	if(builtIn?.processorName === BuiltInProcName.Local || builtIn?.processorName === BuiltInProcName.With) {
		return evaluatedOps(node, builtIn.processorName === BuiltInProcName.Local ? builtIn.config : undefined, graph, idMap, environment);
	}
	const kind = builtIn?.processorName === undefined ? undefined : OpOfProcessor[builtIn.processorName];
	const config: EnvOpConfiguration | undefined = builtIn?.config;
	const listed = builtIn?.processorName === BuiltInProcName.ListToEnv;
	if(kind === undefined || config?.sig === undefined || (kind === EnvOpKind.Define && !listed && (config.targetVariable !== true || config.registers || config.callsSource || config.quoteSource))) {
		return undefined;
	}
	const formals = config.sig.map(([name]) => name);
	const bound = FunctionSemantics.call.match.toNames(node.arguments, formals);
	const named = RArgument.valueOf(bound.get(kind === EnvOpKind.Remove ? RemovedByValue : config.target?.name ?? formals[0]));
	const envir = RArgument.valueOf(bound.get(config.environmentArg ?? 'envir'));
	if(listed) {
		const names = envir !== undefined && isOfCaller(envir, environment, graph, idMap) ? namesListed(node, bound, envir, value => cannotBeFunction(value, environment, graph, ctx)) : [];
		return names.length === 0 || envir === undefined ? undefined : { id, kind, names: [], literals: names, envir: envir.info.id, returns: false };
	}
	/* `rm` takes the names in its `...` as written */
	const literals = kind === EnvOpKind.Remove ? node.arguments.flatMap(a => RArgument.isEmpty(a) || (a.name !== undefined && formals.includes(a.name.content)) ? [] : [symbolOrStringName(a.value)]) : [];
	const computed = named !== undefined && !RString.is(named);
	/* without an environment, the operation works on the frame of the call, which no caller sees */
	if(envir === undefined || (named === undefined && literals.length === 0) || literals.includes(undefined)
		|| (kind === EnvOpKind.Define && !computed && !RAccess.is(envir) && !isOfCaller(envir, environment, graph, idMap))) {
		return undefined;
	}
	return {
		id,
		kind,
		names:    named === undefined ? [] : [named.info.id],
		literals: literals as BrandedIdentifier[],
		envir:    envir.info.id,
		value:    kind === EnvOpKind.Define ? RArgument.valueOf(bound.get(config.source?.name ?? formals[1]))?.info.id : undefined,
		returns:  config.returnsValue !== false
	};
}

function isPartialDefinition(vertex: DataflowGraphVertexInfo | undefined): boolean {
	return DfgVertex.isVariableDefinition(vertex) && vertex.par === true;
}

function changeInPlaceOf(target: NodeId, call?: NodeId): DeferredEnvOp {
	return { id: target, kind: EnvOpKind.ChangeInPlace, names: [], literals: [], envir: target, value: call, returns: false };
}

/** How `with(data, expr)` names what {@link LocalFunctionConfiguration} states for `local(expr, envir)`. */
const WithArguments: LocalFunctionConfiguration = { args: { env: 'data', expr: 'expr' } };

/** What `local`, `evalq`, and `with` define in or read from an environment a parameter or free variable holds, which the body itself cannot know. */
function evaluatedOps(node: RFunctionCall<ParentInformation>, local: LocalFunctionConfiguration | undefined, graph: DataflowGraph, idMap: AstIdMap, environment: REnvironmentInformation): DeferredEnvOp[] {
	const { args } = local ?? WithArguments;
	const bound = FunctionSemantics.call.match.toNames(node.arguments, local === undefined ? [args.env, args.expr] : [args.expr, args.env]);
	const envir = RArgument.valueOf(bound.get(args.env));
	const expr = RArgument.valueOf(bound.get(args.expr));
	const defines = local !== undefined && envir !== undefined && isOfCaller(envir, environment, graph, idMap);
	if(expr === undefined || envir === undefined || !(defines || (RSymbol.is(envir) && readBindings(envir.info.id, graph).length === 0))) {
		return [];
	}
	const ops: DeferredEnvOp[] = [];
	for(const id of RNode.collectAllIdsWithStop(expr, RFunctionDefinition.is)) {
		const name = symbolOrStringName(idMap.get(id));
		const vertex = graph.getVertex(id);
		/* a super assignment defines outside the evaluation */
		if(name !== undefined && (defines ? DfgVertex.isVariableDefinition(vertex) && !Dataflow.definedBySuperAssignment(graph, id) : DfgVertex.isUse(vertex) && readBindings(id, graph).length > 0)) {
			ops.push({ kind: defines ? EnvOpKind.Define : EnvOpKind.Read, id: defines ? node.info.id : id, names: [], literals: [name], envir: envir.info.id, value: defines ? id : undefined, returns: defines });
		}
	}
	return ops;
}

/** `env$x <- value` or `env[["x"]] <- value` (`environment(f)$x <- value` alike) in a body where `env` (`f`) is a parameter: the call decides whether it writes into an environment the caller holds or into a copy of a list, see {@link EnvOpKind.Replace}. */
function replacementOf(id: NodeId, node: RNode<ParentInformation> | undefined, graph: DataflowGraph, idMap: AstIdMap, environment: REnvironmentInformation): DeferredEnvOp | undefined {
	const access: RAccess<ParentInformation> | undefined = RAccess.is(node) ? node : undefined;
	const assigned = RBinaryOp.assignment(access && RNode.directParent(access, idMap));
	/* `<<-` replaces beyond the frame of the body */
	const value = assigned?.target === access && assigned?.kind === AssignmentKind.Local ? assigned.value : undefined;
	const root = rootOf(access?.accessed);
	/* the environment is a variable, an element of one (`l$env$n <- v`), or the frame of the closure one holds (`environment(f)$n <- v`) */
	const target = value !== undefined && (root !== undefined || frameOf(access?.accessed) !== undefined) ? access : undefined;
	const field = target !== undefined && target.access.length === 1 && FieldAccess.has(target.operator) ? RArgument.valueOf(target.access[0]) : undefined;
	const within = target !== undefined && root !== undefined && target.accessed !== root ? target.accessed.info.id : undefined;
	const envir = within === undefined ? target?.accessed.info.id : root?.info.id;
	if(target === undefined || field === undefined || envir === undefined || !(within !== undefined || isOfCaller(target.accessed, environment, graph, idMap))) {
		return undefined;
	}
	return { id, kind: EnvOpKind.Replace, ...namesOfField(target, field), envir, within, value: value?.info.id, returns: true };
}

function namesOfField(access: RAccess<ParentInformation>, field: RNode<ParentInformation>): Pick<DeferredEnvOp, 'names' | 'literals'> {
	const literal = access.operator === '$' || RString.is(field) ? symbolOrStringName(field) : undefined;
	return literal === undefined ? { names: [field.info.id], literals: [] } : { names: [], literals: [literal] };
}

/** `env$x` or `env[["x"]]` in a body where `env` is the frame of a caller (`parent.frame()`, also as the default of a parameter). */
function callerAccessOf(id: NodeId, node: RNode<ParentInformation> | undefined, graph: DataflowGraph, idMap: AstIdMap, environment: REnvironmentInformation): DeferredEnvOp | undefined {
	const access: RAccess<ParentInformation> | undefined = RAccess.is(node) && FieldAccess.has(node.operator) ? node : undefined;
	const field = access === undefined ? undefined : RArgument.valueOf(access.access[0]);
	if(access === undefined || field === undefined) {
		return undefined;
	}
	const ofCaller = callerGenerations(access.accessed, environment, graph, idMap) !== undefined
		|| readBindings(access.accessed.info.id, graph).some(b => frameGenerations(defaultOf(b, idMap), environment) !== undefined);
	return ofCaller ? { id, kind: EnvOpKind.Read, ...namesOfField(access, field), envir: access.accessed.info.id, returns: true } : undefined;
}

/** the accesses naming a single variable of an environment */
const FieldAccess: ReadonlySet<BrandedIdentifier> = new Set(['$', '[[']);

/** Whether `id` reads a parameter, which holds what the call hands over (the body cannot know the environment it may hold). */
function heldByParameter(id: NodeId, graph: DataflowGraph, idMap: AstIdMap): boolean {
	const closure = frameOf(idMap.get(id));
	const held = readBindings(closure?.info.id ?? id, graph);
	return held.length === 1 && RRole.isParameterName(held[0], idMap);
}

/** Whether the call decides which environment `node` is: it hands it over, or it is the frame of a caller. */
function isOfCaller(node: RNode<ParentInformation>, environment: REnvironmentInformation, graph: DataflowGraph, idMap: AstIdMap): boolean {
	return heldByParameter(node.info.id, graph, idMap) || callerGenerations(node, environment, graph, idMap) !== undefined;
}

/** What `id` reads, which for a variable changed before (`env$x <- v`) is what it was bound to first, as it still holds the same environment. */
function readBindings(id: NodeId, graph: DataflowGraph, passed?: Set<NodeId>): NodeId[] {
	const isChange = (t: NodeId) => t === id || isPartialDefinition(graph.getVertex(t));
	const bindings = closure([id], at => isChange(at) ? Dataflow.targetsOf(graph, at, EdgeType.Reads).filter(t => !DfgVertex.isFunctionCall(graph.getVertex(t))) : []);
	for(const at of bindings) {
		passed?.add(at);
	}
	return bindings.values().filter(b => !isChange(b)).toArray();
}

/** How many calls up the frame `node` names lies: 1 for the caller (`parent.frame()`, directly or by a variable bound to it only), `n` for `parent.frame(n)` with a constant `n`, `undefined` for any other environment. */
function callerGenerations(node: RNode<ParentInformation> | undefined, environment: REnvironmentInformation, graph: DataflowGraph, idMap: AstIdMap): number | undefined {
	if(!RSymbol.is(node)) {
		return frameGenerations(node, environment);
	}
	const [first, ...others] = readBindings(node.info.id, graph);
	const held = (binding: NodeId) => frameGenerations(idMap.get(Dataflow.assignedValueOf(binding, graph) ?? ''), environment);
	const generations = first === undefined ? undefined : held(first);
	return generations !== undefined && others.every(o => held(o) === generations) ? generations : undefined;
}

/** {@link callerGenerations} of a `parent.frame` call itself. */
function frameGenerations(node: RNode<ParentInformation> | undefined, environment: REnvironmentInformation): number | undefined {
	if(stackEnvKindOf(node, { environment }) === StackEnvKind.CallerFrame) {
		return 1;
	}
	const call = RFunctionCall.isNamed(node, 'parent.frame') || RFunctionCall.isNamed(node, 'sys.frame') ? node : undefined;
	const n = callerGenerationsOf(call);
	return call !== undefined && n !== undefined && n > 1 && Resolve.isBuiltIn(call.functionName.content, environment, ReferenceType.Function) ? n : undefined;
}

/** The closure whose frame `environment(fn)` names, see {@link closureFrameResolution}. */
function frameOf(node: RNode<ParentInformation> | undefined): RSymbol<ParentInformation> | undefined {
	const fn = RFunctionCall.isNamed(node, 'environment') && node.arguments.length === 1 ? RArgument.valueOf(node.arguments[0]) : undefined;
	return RSymbol.is(fn) ? fn : undefined;
}

/** The variable an access path starts at, `l` for `l$a$b`, which is the variable itself without any access. */
function rootOf(node: RNode<ParentInformation> | undefined): RSymbol<ParentInformation> | undefined {
	while(RAccess.is(node) && FieldAccess.has(node.operator)) {
		node = node.accessed;
	}
	return RSymbol.is(node) ? node : undefined;
}

/** Where an operation of a body works once a call runs it: the variables holding the environment there, or a frame of the caller. */
type EnvAtCall = { readonly holders: readonly (EnvHolderDefinition)[] } | StackEnvKind.Global | StackEnvKind.CallerFrame;

/** How the call `via` of the function `fn` runs it, `direct` if `via` is the call being linked rather than one in a function it calls. */
export interface Run {
	readonly fn:       DataflowGraphVertexFunctionDefinition
	readonly via:      NodeId
	readonly direct:   boolean
	/** the run of the function the call `via` is in, if it is not direct */
	readonly outer?:   Run
	readonly graph:    DataflowGraph
	readonly idMap:    AstIdMap
	/** each function on the way to `fn` with the call running it */
	readonly context?: CallContext
}

/** The parameter of the function run that `id` reads, if it reads just that. */
function parameterReadBy(id: NodeId, { fn, graph }: Run, passed?: Set<NodeId>): NodeId | undefined {
	const vertex = graph.getVertex(id);
	const bindings = DfgVertex.isUse(vertex) || (DfgVertex.isVariableDefinition(vertex) && vertex.par) ? readBindings(id, graph, passed) : [];
	return bindings.length === 1 && Object.hasOwn(fn.params, bindings[0]) ? bindings[0] : undefined;
}

type ArgumentsOfRun = Pick<Run, 'fn' | 'via' | 'graph' | 'idMap'>;

function otherArguments(call: NodeId, fn: NodeId, graph: DataflowGraph, passed?: Set<NodeId>): NodeId[] {
	const vertex = graph.getVertex(call);
	const args = DfgVertex.isFunctionCall(vertex) ? vertex.args.map(FunctionArgument.getReference).filter(isNotUndefined) : [];
	return args.filter(a => !Dataflow.valueSources(a, graph, { passed })?.includes(fn));
}

/** What the call hands to `parameter`, matched as R matches arguments, or the elements of it if the call applies the function to each, adding the vertices this depends on to `passed`. */
export function handedTo(parameter: NodeId, run: ArgumentsOfRun, passed?: Set<NodeId>): NodeId[] {
	const handed = argumentsFor(parameter, run, passed);
	return RFunctionCall.is(run.idMap.get(run.via)) ? handed : handed.flatMap(id => elementsOf(id, run.graph, passed));
}

function argumentsFor(parameter: NodeId, { fn, via, graph, idMap }: ArgumentsOfRun, passed?: Set<NodeId>): NodeId[] {
	const call = graph.getVertex(via);
	if(!DfgVertex.isFunctionCall(call)) {
		return [];
	}
	const formals: Record<BrandedIdentifier, NodeId> = {};
	for(const p of Object.keys(fn.params)) {
		const name = idMap.get(NodeId.normalize(p));
		if(RSymbol.is(name)) {
			formals[Identifier.getName(name.content)] = name.info.id;
		}
	}
	const apply = applyingCall(via, idMap);
	return (FunctionSemantics.call.match.toSpec(call.args, formals).get(parameter) ?? [])
		/* a fold (`Reduce`) hands its own value on, which starts as that of another argument of it */
		.flatMap(a => a === apply ? otherArguments(apply, fn.id, graph, passed) : [a])
		.map(a => RArgument.valueOf(idMap.get(a))?.info.id ?? a);
}

/** The call handing over the function that `id` calls, if it is none of its own: the `lapply` for the `f` in `lapply(l, f)`. */
export function applyingCall(id: NodeId, idMap: AstIdMap | undefined): NodeId | undefined {
	const node = NodeId.nodeOf(id, idMap);
	const argument = idMap === undefined || node === undefined || RFunctionCall.is(node) ? undefined : RNode.directParent(node, idMap);
	const call = idMap !== undefined && RArgument.is(argument) ? RNode.directParent(argument, idMap) : undefined;
	return RFunctionCall.is(call) ? call.info.id : undefined;
}

/** Links the `change` to the `call` making it, which runs only as the call handing over its function runs. */
function linkToCall(change: NodeId, call: NodeId, graph: DataflowGraph, idMap: AstIdMap): void {
	graph.addEdge(change, call, EdgeType.SideEffectOnCall);
	const apply = applyingCall(call, idMap);
	if(apply !== undefined) {
		graph.addEdge(call, apply, EdgeType.Reads);
	}
}

/** What a function applied to `id` (`lapply(list(a, b), f)`) is handed, one element at a time, also if a variable holds the list. */
export function elementsOf(id: NodeId, graph: DataflowGraph, passed?: Set<NodeId>): readonly NodeId[] {
	const elements = (Dataflow.valueSources(id, graph, { passed }) ?? []).flatMap(source => {
		const list = graph.getVertex(source);
		return DfgVertex.isFunctionCall(list) && DfgVertex.hasOrigin(list, BuiltInProcName.List) ? list.args.map(FunctionArgument.getReference).filter(isNotUndefined) : [];
	});
	return elements.length === 0 ? [id] : elements;
}

/** The default of the parameter `id` reads, if it reads just that and the call hands nothing to it: a `parent.frame()` there is evaluated in the frame of the function run. */
function unhandedDefault(id: NodeId, run: Run): RNode<ParentInformation> | undefined {
	const parameter = parameterReadBy(id, run);
	const unhanded = parameter === undefined ? undefined : defaultOf(parameter, run.idMap);
	return parameter === undefined || unhanded === undefined || handedTo(parameter, run).length > 0 ? undefined : unhanded;
}

function defaultOf(parameter: NodeId, idMap: AstIdMap): RNode<ParentInformation> | undefined {
	const name = idMap.get(parameter);
	const formal = name === undefined ? undefined : RNode.directParent(name, idMap);
	return RParameter.isWithDefault(formal) ? formal.defaultValue : undefined;
}

/** What the call hands over for `id`, if that just reads a parameter, else `id` itself. */
function valueAt(id: NodeId, run: Run): NodeId {
	const parameter = parameterReadBy(id, run);
	const handed = parameter === undefined ? [] : handedTo(parameter, run);
	return handed.length === 1 ? handed[0] : id;
}

function envAtCall({ envir, within }: DeferredEnvOp, environment: REnvironmentInformation, run: Run): EnvAtCall | undefined {
	const node = run.idMap.get(envir);
	const stack = stackEnvKindOf(node, { environment });
	/* run by a call of another function, only the global environment is the same for both */
	if(stack === StackEnvKind.Global) {
		return stack;
	} else if(run.direct && (callerGenerations(node, environment, run.graph, run.idMap) ?? frameGenerations(unhandedDefault(envir, run), environment)) === 1) {
		return StackEnvKind.CallerFrame;
	}
	const closure = frameOf(node);
	const symbol = closure ?? node;
	/* a parameter holds what the call hands over, any other binding of the body is its own */
	const parameter = within === undefined && run.direct && symbol !== undefined ? parameterReadBy(symbol.info.id, run) : undefined;
	const elements = parameter === undefined ? [] : handedTo(parameter, run);
	if(elements.length > 1) {
		const holders = elements.flatMap(e => environmentsHanded(run.idMap.get(e), environment, run.graph) ?? []);
		return holders.length > 0 ? { holders } : undefined;
	}
	/* the call may hand over the frame of a closure itself, `put(environment(g))` */
	const handed = elements.length === 0 ? undefined : run.idMap.get(elements[0]);
	const held = frameOf(handed) ?? (closure === undefined ? undefined : handed ?? (seesAsCall(symbol, run, environment) ? closure : undefined));
	if(RSymbol.is(held)) {
		/* the frame of the closure the variable holds, tracked on the variable, see `closureFrameResolution` */
		const defs = Resolve.byName(held.content, environment);
		const def = defs?.length === 1 && !NodeId.isBuiltIn(defs[0].definedAt) ? defs[0] as NamedInGraphIdentifierDefinition : undefined;
		return def === undefined ? undefined : { holders: [{ ...def, envState: def.envState ?? REnvironment.pushLocal(environment), envId: def.envId ?? def.nodeId, closureFrame: true }] };
	}
	const holders = closure === undefined ? environmentsAt(within ?? envir, run, run, environment) : undefined;
	return holders === undefined ? undefined : { holders };
}

/** Whether `node` in the function run is a free variable the call sees as the function does, as one of a function defined at the top is a global one. */
function seesAsCall(node: RNode<ParentInformation> | undefined, run: Run, environment: REnvironmentInformation): boolean {
	return node !== undefined && !readBindings(node.info.id, run.graph).some(b => run.fn.subflow.graph.has(b))
		&& (run.direct || (environment.level === 0 && RNode.strictlyEnclosingFunction(run.fn.id, run.idMap) === undefined));
}

/** An expression in the function `run`, or, without one, where the call being linked is. */
interface ExpressionInRun {
	readonly node: RNode<ParentInformation>
	readonly run?: Run
}

/** What `id` has its value from, following the variables of the functions run and what their calls hand over. */
function sourceIn(id: NodeId, run: Run | undefined, { graph, idMap }: Pick<Run, 'graph' | 'idMap'>, passed = new Set<NodeId>()): ExpressionInRun | undefined {
	const node = idMap.get(id);
	if(node === undefined || passed.has(id)) {
		return undefined;
	}
	passed.add(id);
	if(!RSymbol.is(node)) {
		const returned = RFunctionCall.is(node) || RAccess.is(node) ? [] : Dataflow.targetsOf(graph, id, EdgeType.Returns);
		return returned.length === 1 ? sourceIn(returned[0], run, { graph, idMap }, passed) : { node, run };
	} else if(run === undefined) {
		return { node };
	}
	const parameter = parameterReadBy(id, run);
	const bindings = readBindings(id, graph).filter(b => run.fn.subflow.graph.has(b));
	if(parameter === undefined && bindings.length === 0) {
		return { node, run };
	}
	const from = parameter !== undefined ? handedTo(parameter, run) : bindings.flatMap(b => Dataflow.assignedValueOf(b, graph) ?? []);
	return from.length !== 1 || bindings.length > 1 || (parameter !== undefined && !run.direct && run.outer === undefined) ? undefined
		: sourceIn(from[0], parameter === undefined ? run : run.outer, { graph, idMap }, parameter === undefined ? passed : undefined);
}

/** The variables holding the environment `id` names in the function `run`, as `environment` knows them at the call being linked. */
function environmentsAt(id: NodeId, run: Run | undefined, ast: Pick<Run, 'graph' | 'idMap'>, environment: REnvironmentInformation, depth = 0): readonly EnvHolderDefinition[] | undefined {
	const source = depth > limits.depth ? undefined : sourceIn(id, run, ast);
	if(source === undefined) {
		return undefined;
	} else if(RSymbol.is(source.node)) {
		return source.run === undefined ? environmentsHanded(source.node, environment, ast.graph)
			: seesAsCall(source.node, source.run, environment) ? environmentsNamed(source.node, environment) : undefined;
	}
	const root = rootOfField(source.node, environment);
	const container = root === undefined ? undefined : sourceIn(root.info.id, source.run, ast);
	if(container === undefined) {
		return undefined;
	}
	let state = environmentsAt(container.node.info.id, container.run, ast, environment, depth + 1)?.[0].envState;
	if(RFunctionCall.is(container.node)) {
		/* the elements are what their names hold where the list is written */
		let frame = environment;
		for(const element of container.run === undefined ? [] : RNode.collectAllIds(container.node)) {
			const named = ast.idMap.get(element);
			const [held] = RSymbol.is(named) ? environmentsAt(element, container.run, ast, environment, depth + 1) ?? [] : [];
			frame = held === undefined || !RSymbol.is(named) ? frame : REnvironment.define({ ...held, name: named.content }, false, frame === environment ? REnvironment.pushLocal(environment) : frame);
		}
		state = resolveListToEnvState(container.node, { environment: frame });
	}
	const holder = environmentInField(source.node, environment, state);
	return holder === undefined ? undefined : [holder];
}

/** The run of `fn` by the last of `calls`, each of which is in the function the one before runs, unless that hands over the function called. */
function runOf(fn: DataflowGraphVertexFunctionDefinition, calls: readonly NodeId[], graph: DataflowGraph, idMap: AstIdMap): Run {
	let at = calls.length - 1;
	while(at > 0 && applyingCall(calls[at], idMap) === calls[at - 1]) {
		at--;
	}
	const owner = at === 0 ? undefined : graph.getVertex(RNode.strictlyEnclosingFunction(calls[at], idMap) ?? '');
	const outer = DfgVertex.isFunctionDefinition(owner) ? runOf(owner, calls.slice(0, at), graph, idMap) : undefined;
	return { fn, via: calls[calls.length - 1], direct: at === 0, outer, graph, idMap, context: contextOfChain(calls, fn.id, idMap) };
}

/** The {@link environmentsNamed} by the `node` a call hands over, unless the variable was bound to another value since (`l <- list(e); e <- new.env(); lapply(l, f)`). */
function environmentsHanded(node: RNode<ParentInformation> | undefined, environment: REnvironmentInformation, graph: DataflowGraph): readonly EnvHolderDefinition[] | undefined {
	const holders = environmentsNamed(node, environment);
	const handed = node === undefined || holders === undefined ? undefined : Dataflow.valueSources(node.info.id, graph);
	const isRebound = handed !== undefined && holders?.some(h => Dataflow.valueSources(h.nodeId, graph)?.some(s => !handed.includes(s)));
	return isRebound ? undefined : holders;
}

/** The definitions of the variable `node`, if each holds a tracked environment. */
function environmentsNamed(node: RNode<ParentInformation> | undefined, environment: REnvironmentInformation): readonly EnvHolderDefinition[] | undefined {
	const holders = RSymbol.is(node) ? Resolve.byNameAndType(node.content, environment, ReferenceType.Variable) : undefined;
	if(holders === undefined || holders.length === 0 || !holders.every(h => hasEnvState(h) && h.name !== undefined && (h as InGraphIdentifierDefinition).closureFrame !== true)) {
		return undefined;
	}
	return holders as EnvHolderDefinition[];
}

/** Each function the calls `calls` run on the way to `fn`, the last one calling `fn`, with the call running it. */
function contextOfChain(calls: readonly NodeId[], fn: NodeId, idMap: AstIdMap): CallContext {
	const context = new Map<NodeId, NodeId>([[fn, calls[calls.length - 1]]]);
	for(let i = 0; i < calls.length - 1; i++) {
		const runs = RNode.strictlyEnclosingFunction(calls[i + 1], idMap);
		if(runs !== undefined) {
			context.set(runs, calls[i]);
		}
	}
	return context;
}

/** The names `name` computes in the run: a parameter takes what the call hands over, anything else is resolved for the call it runs in. */
function namesAt(name: NodeId, run: Run, ctx: ReadOnlyFlowrAnalyzerContext): readonly BrandedIdentifier[] | undefined {
	const node = run.idMap.get(name);
	if(RString.is(node)) {
		return [node.content.str];
	}
	const info = Resolve.info(run.graph, ctx);
	const parameter = parameterReadBy(name, run);
	if(parameter !== undefined) {
		const handed = handedTo(parameter, run);
		const names = handed.map(a => NodeValue.stringsOf(a, { ...info, callContext: run.context }));
		return handed.length === 0 || names.includes(undefined) ? undefined : names.flat() as BrandedIdentifier[];
	}
	return NodeValue.stringsOf(name, { ...info, callContext: run.context });
}

/** Runs the {@link deferredEnvOps} of `fn` for `call` (through `chain`), resolving names with the arguments handed over; chained calls run under `chainCds`. */
export function instantiateEnvOps(call: NodeId, fn: DataflowGraphVertexFunctionDefinition, chain: readonly NodeId[], chainCds: readonly ControlDependency[], environment: REnvironmentInformation, graph: DataflowGraph, ctx: ReadOnlyFlowrAnalyzerContext): REnvironmentInformation {
	const idMap = graph.idMap;
	if(fn.envOps === undefined || idMap === undefined) {
		return environment;
	}
	const calls = [call, ...chain];
	const run = runOf(fn, calls, graph, idMap);
	const callCds = graph.getVertex(call)?.cds;
	for(const op of fn.envOps) {
		if(op.kind === EnvOpKind.ChangeInPlace) {
			environment = changeInPlaceAt(op, run, calls, environment);
			continue;
		}
		const names = op.names.map(n => namesAt(n, run, ctx));
		const at = envAtCall(op, environment, run);
		if(at === undefined || names.some(n => n === undefined || n.length === 0) || (op.kind === EnvOpKind.Replace && at !== StackEnvKind.CallerFrame && (typeof at !== 'object' || !at.holders.every(h => h.closureFrame === true || holdsValueOf(h, graph, EnvironmentProducers))))) {
			continue;
		}
		const all = [...op.literals, ...names.flat() as BrandedIdentifier[]];
		const holders = typeof at === 'object' ? at.holders : [];
		/* with several names or environments, each is only maybe the one, and an op the body only runs under a condition (`if(flag) assign(...)`) only maybe runs */
		const within = [...chainCds, ...graph.getVertex(op.id)?.cds ?? []];
		const cds = within.length > 0 ? [...callCds ?? [], ...within] : callCds ?? (all.length > 1 || holders.length > 1 ? [] : undefined);
		/* what a call within another function hands over is kept by that call only, which a slice reaches through the value in the body */
		const value = op.value === undefined || !run.direct ? op.value : valueAt(op.value, run);
		/* every call on the way makes the change */
		for(const c of op.kind === EnvOpKind.Read ? [] : calls) {
			linkToCall(value ?? op.id, c, graph, idMap);
		}
		if(op.kind === EnvOpKind.Define || op.kind === EnvOpKind.Replace) {
			for(const name of all) {
				noteOwnMethod(name, environment, ctx);
			}
		}
		environment = applyOp(op, value, all, at, environment, cds, call, graph);
	}
	return environment;
}

/** The parameters whose value `from` may hold, through reads and plain copies (`h <- p`), as an environment is shared by reference. */
export function parametersHeldBy(from: NodeId, graph: DataflowGraph, parameters: Pick<ReadonlyMap<NodeId, unknown>, 'has'>, passed?: Set<NodeId>): NodeId[] {
	const stopAt = (id: NodeId) => parameters.has(id);
	return Dataflow.valueSources(from, graph, { stopAt, passed })?.filter(stopAt) ?? [];
}

/** Binds the variable the call hands to the parameter of the {@link EnvOpKind.ChangeInPlace} `op`, and what else holds its object, to the change. */
function changeInPlaceAt(op: DeferredEnvOp, run: Run, calls: readonly NodeId[], environment: REnvironmentInformation): REnvironmentInformation {
	const { graph, idMap } = run;
	const [call] = calls;
	const by = op.value === undefined ? undefined : graph.getVertex(op.value);
	if(DfgVertex.isFunctionCall(by) && callsProgramOnly(by.name, environment)) {
		return environment;
	}
	const changed = new Map<BrandedIdentifier, RNode<ParentInformation>>();
	let held: readonly NodeId[] = [op.envir];
	for(const via of calls.toReversed()) {
		/* a list written into the call hands over its elements */
		held = held.flatMap(h => parametersHeldBy(h, graph, { has: id => RRole.isParameterName(id, idMap) })).flatMap(p => {
			const owner = graph.getVertex(RRole.functionOfParameter(p, idMap) ?? run.fn.id);
			const handed = DfgVertex.isFunctionDefinition(owner) ? argumentsFor(p, { ...run, fn: owner, via }) : [];
			const applies = !RFunctionCall.is(idMap.get(via));
			return handed.flatMap(id => rootOf(idMap.get(id)) === undefined ? elementsOf(id, graph) : applies ? [id, ...elementsOf(id, graph)] : [id]);
		});
		for(const id of held) {
			const node = idMap.get(id);
			const holder = rootOf(node);
			/* what a function on the way hands over may be a variable of the program as well */
			if(node !== undefined && holder !== undefined && (via === call || readBindings(holder.info.id, graph).every(b => RNode.strictlyEnclosingFunction(b, idMap) === undefined))) {
				changed.set(Identifier.getName(holder.content), node);
			}
		}
	}
	for(const c of changed.size === 0 ? [] : calls) {
		/* every call on the way makes the change */
		linkToCall(op.id, c, graph, idMap);
	}
	for(const [name, element] of changed) {
		const [rebound] = rebindAliases(environment, name, op.id, call, graph, element);
		/* the caller's variable may still hold the object as it was, the change joins its binding */
		environment = REnvironment.define({ name, nodeId: op.id, definedAt: call, type: ReferenceType.Variable, cds: [] }, false, rebound);
	}
	return environment;
}

/** Whether `name` only stands for functions the program defines, so a call flowR took for one of a built-in is none. */
function callsProgramOnly(name: Identifier, environment: REnvironmentInformation): boolean {
	const defs = Resolve.byNameAndType(name, environment, ReferenceType.Function) ?? [];
	return defs.length > 0 && defs.every(d => d.type === ReferenceType.Function && !NodeId.isBuiltIn(d.nodeId));
}

function applyOp(op: DeferredEnvOp, value: NodeId | undefined, names: readonly BrandedIdentifier[], at: EnvAtCall, environment: REnvironmentInformation, cds: IdentifierDefinition['cds'], call: NodeId, graph: DataflowGraph): REnvironmentInformation {
	function update(state: REnvironmentInformation, global: boolean, closureFrame = false): REnvironmentInformation {
		switch(op.kind) {
			case EnvOpKind.Define:
			case EnvOpKind.Replace: {
				let next = state;
				const type = referenceTypeOf(value === undefined ? undefined : graph.getVertex(value), graph);
				for(const name of names) {
					next = REnvironment.define({ name, nodeId: value ?? op.id, definedAt: value === undefined ? op.id : call, type, cds }, global && next.level > 0, next);
				}
				return next;
			}
			case EnvOpKind.Remove: {
				const kills: KillReference[] = names.map(name => ({ kind: 'named', reference: { nodeId: op.id, name, cds, type: ReferenceType.Variable }, killedBy: op.id }));
				/* the frame of a closure records the removal, see `removeFromCustomEnv` */
				return global ? applyGlobalKills(state, kills) : applyKills(state, kills, closureFrame);
			}
			case EnvOpKind.Read: {
				const found: NodeId[] = [];
				const seenAt = global || state === environment ? state : seenFrom(state, environment);
				for(const def of names.flatMap(name => Resolve.byName(name, seenAt) ?? [])) {
					if(!NodeId.isBuiltIn(def.nodeId)) {
						graph.addEdge(op.id, def.nodeId, op.returns ? EdgeType.Reads | EdgeType.Returns : EdgeType.Reads);
						found.push(def.nodeId);
					}
				}
				recordFound(graph, op.id, found, call);
				return state;
			}
			case EnvOpKind.ChangeInPlace:
				/* replayed by `changeInPlaceAt`, it names no environment */
				return state;
		}
	}
	if(at === StackEnvKind.Global || at === StackEnvKind.CallerFrame) {
		return update(environment, at === StackEnvKind.Global);
	}
	for(const holder of at.holders) {
		environment = rebindHolders(environment, holder, update(holder.envState, false, holder.closureFrame === true), call);
	}
	return environment;
}

/** Whether the call `call` of `fn` replayed the replacement or assignment `write` of its body (see {@link EnvOpKind.Replace} and {@link EnvOpKind.Define}) into the environment it hands over, so what it writes is known there. */
export function replayedAt(write: NodeId, fn: DataflowGraphVertexFunctionDefinition, call: NodeId, graph: DataflowGraph): boolean {
	const op = fn.envOps?.find(o => o.id === write && (o.kind === EnvOpKind.Replace || o.kind === EnvOpKind.Define));
	if(op === undefined || graph.idMap === undefined) {
		return false;
	}
	const value = op.value === undefined ? op.id : valueAt(op.value, { fn, via: call, direct: true, graph, idMap: graph.idMap });
	return Dataflow.hasEdge(graph, value, call, EdgeType.SideEffectOnCall);
}

/** What a definition of the value `vertex` binds, as an assignment does: a function, a value, or what a read, call, or other definition hands on. */
function referenceTypeOf(vertex: DataflowGraphVertexInfo | undefined, graph: DataflowGraph): InGraphReferenceType {
	if(DfgVertex.isFunctionDefinition(vertex)) {
		return ReferenceType.Function;
	} else if(DfgVertex.isVariableDefinition(vertex)) {
		return Dataflow.targetsOf(graph, vertex.id, EdgeType.DefinedBy).some(t => DfgVertex.isFunctionDefinition(graph.getVertex(t))) ? ReferenceType.Function : ReferenceType.Unknown;
	}
	return DfgVertex.isUse(vertex) || DfgVertex.isFunctionCall(vertex) ? ReferenceType.Unknown : ReferenceType.Variable;
}

/** The nodes in the body of a function itself by the name each stands for. */
export type NamesOfFrame = (frame: RFunctionDefinition<ParentInformation>) => ReadonlyMap<BrandedIdentifier, readonly NodeId[]>;

/** {@link NamesOfFrame}, walking each body once for as long as the returned function is kept. */
export function namesOfFrames(idMap: AstIdMap | undefined): NamesOfFrame {
	return memoize(frame => Map.groupBy(RNode.collectAllIdsWithStop(frame.body, RFunctionDefinition.is), id => NodeId.recoverBareName(id, idMap) ?? ''));
}

/** What a variable handed to a parameter holds, as far as a change of the parameter is concerned. */
enum HeldByVariable {
	/** what a call of the function around hands over */
	Parameter,
	/** an environment, which is shared with the function called */
	Environment,
	/** something the function called gets a copy of */
	Other
}

/**
 * What linking the calls of a program asks for a call and an operation on the frame of its caller. A function hands an operation on once for each
 * parameter it changes, and each of its calls replays them all, so the same is asked very often.
 * Every answer holds until the graph changes where it was taken from, see {@link DerivedAnswers}.
 */
export class CallerFrameLinks {
	public readonly namedIn:    NamesOfFrame;
	private readonly graph:     DataflowGraph;
	private readonly answers:   DerivedAnswers;
	/** by the function, for an expression in it */
	private readonly held = new DefaultMap<NodeId, AnswersByVertex<readonly NodeId[]>>(() => new Map());
	private readonly generations = new DefaultMap<NodeId, AnswersByVertex<number | undefined>>(() => new Map());
	/** by the function, for an expression in it, the parameter with a default it reads */
	private readonly defaults = new DefaultMap<NodeId, AnswersByVertex<NodeId | undefined>>(() => new Map());
	/** by the parameter, for a call */
	private readonly handed = new DefaultMap<NodeId, AnswersByVertex<readonly NodeId[]>>(() => new Map());
	private readonly variables: AnswersByVertex<HeldByVariable> = new Map();
	/** by the change, for a call, whether the change of a variable it hands over was handed on */
	private readonly replayed = new DefaultMap<string, DefaultMap<NodeId, Map<NodeId, boolean>>>(() => new DefaultMap(() => new Map<NodeId, boolean>()));

	/** by the {@link CallerFrameLinks#sharedBy|effects} they share, the changes standing in for others */
	public readonly standIns = new Map<NodeId, NodeId>();
	/** by the function, the operations its calls replay */
	private readonly operations = new Map<NodeId, Set<string>>();

	constructor(graph: DataflowGraph) {
		this.namedIn = namesOfFrames(graph.idMap);
		this.graph = graph;
		this.answers = graph.view(DerivedAnswers);
	}

	/** The parameters of `fn` that `id` may hold, see {@link parametersHeldBy}. */
	public parametersHeldBy(id: NodeId, { id: fn, params }: DataflowGraphVertexFunctionDefinition): readonly NodeId[] {
		return this.answers.answer(this.held.get(fn), id, passed => parametersHeldBy(id, this.graph, { has: p => Object.hasOwn(params, p) }, passed));
	}

	/** See {@link callerGenerations}. */
	public callerGenerations(id: NodeId, { id: fn, subflow: { environment } }: DataflowGraphVertexFunctionDefinition, idMap: AstIdMap): number | undefined {
		return this.answers.answer(this.generations.get(fn), id, passed => {
			readBindings(id, this.graph, passed);
			return callerGenerations(idMap.get(id), environment, this.graph, idMap);
		});
	}

	/** See {@link unhandedDefault}. */
	public unhandedDefault(id: NodeId, run: Run): RNode<ParentInformation> | undefined {
		const parameter = this.answers.answer(this.defaults.get(run.fn.id), id, passed => {
			const read = parameterReadBy(id, run, passed);
			return read === undefined || defaultOf(read, run.idMap) === undefined ? undefined : read;
		});
		return parameter === undefined || this.handedTo(parameter, run).length > 0 ? undefined : defaultOf(parameter, run.idMap);
	}

	/** See {@link handedTo}. */
	public handedTo(parameter: NodeId, run: Run): readonly NodeId[] {
		return this.answers.answer(this.handed.get(parameter), run.via, passed => handedTo(parameter, run, passed));
	}

	public heldBy(variable: NodeId, idMap: AstIdMap): HeldByVariable {
		return this.answers.answer(this.variables, variable, passed => {
			const bindings = readBindings(variable, this.graph, passed);
			return bindings.some(b => RRole.isParameterName(b, idMap)) ? HeldByVariable.Parameter
				: bindings.some(nodeId => holdsValueOf({ nodeId }, this.graph, EnvironmentProducers, passed)) ? HeldByVariable.Environment : HeldByVariable.Other;
		});
	}

	/** Whether the calls of `fn` do not replay `op` yet, they count as doing so from now on. One in-place change stands for all places reading the same bindings, but each write counts, see {@link readArgumentContents}. */
	public handsOnAnew({ id: fn, envOps }: DataflowGraphVertexFunctionDefinition, op: DeferredEnvOp): boolean {
		const keyOf = ({ id, kind, envir, generations }: DeferredEnvOp) => `${id} ${generations} ${(kind === EnvOpKind.ChangeInPlace && readBindings(envir, this.graph).sort().join()) || envir}`;
		const known = getOrSet(this.operations, fn, () => new Set(envOps?.map(keyOf)));
		const size = known.size;
		return known.add(keyOf(op)).size > size;
	}

	/** The {@link NodeId.sharedEffects} of all changes of `fn` that work on what `op` does, `undefined` if they may define names in the frame of a caller handing nothing over. */
	public sharedBy({ id: fn, subflow: { environment } }: DataflowGraphVertexFunctionDefinition, { kind, envir, within }: DeferredEnvOp, idMap: AstIdMap): NodeId | undefined {
		const bindings = readBindings(envir, this.graph);
		return kind === EnvOpKind.Read || kind === EnvOpKind.Remove || bindings.some(b => frameGenerations(defaultOf(b, idMap), environment) !== undefined) ? undefined
			: NodeId.sharedEffects(`${fn}-${kind}-${within !== undefined}-${bindings.sort().join('-') || envir}`);
	}

	/** Whether the `change` was not yet replayed like this for the `variable` the call `via` hands over. Replaying it again adds nothing, as linking the calls removes none of the edges and operations it adds. */
	public replays(change: string, via: NodeId, variable: NodeId, handsOn: boolean): boolean {
		const known = this.replayed.get(change).get(via);
		const isNew = known.get(variable) !== handsOn;
		known.set(variable, handsOn);
		return isNew;
	}
}

/** The definitions the function `fn` makes in the frame of its caller (`assign("x", v, envir = parent.frame())`) for the call `call` within another function: the reads of that frame may see them, which the frame does not know of when it is processed, as it learns of the callee later (the top level runs them in {@link instantiateEnvOps}); likewise what it reads there (`get("x", envir = parent.frame())`) may be any definition of the frame. */
export function linkCallerFrameWrites(call: NodeId, fn: DataflowGraphVertexFunctionDefinition, graph: DataflowGraph, ctx: ReadOnlyFlowrAnalyzerContext, links: CallerFrameLinks, ops = fn.envOps): void {
	const idMap = graph.idMap;
	const enclosing = idMap === undefined ? undefined : RNode.strictlyEnclosingFunction(call, idMap);
	const frame = enclosing === undefined ? undefined : idMap?.get(enclosing);
	if(ops === undefined || idMap === undefined || !RFunctionDefinition.is(frame)) {
		return;
	}
	const run: Run = { fn, via: call, direct: true, graph, idMap, context: contextOfChain([call], fn.id, idMap) };
	for(const op of ops) {
		if(op.kind === EnvOpKind.ChangeInPlace) {
			linkChangeInFrame(op, run, frame, ctx, links);
			continue;
		}
		const generations = op.kind === EnvOpKind.Remove ? undefined
			: op.generations ?? links.callerGenerations(op.envir, fn, idMap) ?? callerGenerations(links.unhandedDefault(op.envir, run), fn.subflow.environment, graph, idMap);
		if(generations === undefined) {
			if(op.kind === EnvOpKind.Define || op.kind === EnvOpKind.Replace) {
				linkChangeInFrame(op, run, frame, ctx, links);
			}
			continue;
		} else if(generations > 1) {
			/* `parent.frame(n)` of the callee is `parent.frame(n - 1)` of the function the call is in, which runs it by this call */
			graph.addEdge(op.value ?? op.id, call, EdgeType.SideEffectOnCall);
			handOnToCallers({ ...op, generations: generations - 1 }, frame.info.id, graph, ctx, links);
			continue;
		}
		const names = op.names.map(n => namesAt(n, run, ctx));
		if(names.includes(undefined)) {
			continue;
		}
		const all = new Set([...op.literals, ...names.flat() as BrandedIdentifier[]]);
		if(op.kind === EnvOpKind.Read) {
			for(const id of RNode.collectAllIdsWithStop(frame.body, RFunctionDefinition.is)) {
				if(DfgVertex.isVariableDefinition(graph.getVertex(id)) && all.has(NodeId.recoverBareName(id, idMap) ?? '')) {
					graph.addEdge(op.id, id, EdgeType.Reads);
					graph.addEdge(call, id, EdgeType.Reads);
				}
			}
			continue;
		}
		const value = op.value === undefined ? op.id : valueAt(op.value, run);
		graph.addEdge(value, call, EdgeType.SideEffectOnCall);
		for(const id of readsIn(links.namedIn(frame), all, graph)) {
			graph.addEdge(id, value, EdgeType.Reads);
			graph.addEdge(id, op.id, EdgeType.Reads);
		}
	}
}

function readsIn(frame: ReturnType<NamesOfFrame>, names: ReadonlySet<BrandedIdentifier>, graph: DataflowGraph): NodeId[] {
	return [...names].flatMap(name => frame.get(name) ?? []).filter(id => DfgVertex.isUse(graph.getVertex(id)));
}

/** Links the `op` changing the object of a parameter to the reads of the variable handed to it in the body `frame` the call is in, whose own calls replay it if that variable is a parameter. */
function linkChangeInFrame(op: DeferredEnvOp, run: Run, frame: RFunctionDefinition<ParentInformation>, ctx: ReadOnlyFlowrAnalyzerContext, links: CallerFrameLinks): void {
	const { graph, idMap, via } = run;
	const inPlace = op.kind === EnvOpKind.ChangeInPlace;
	/* a function of the program shadows the built-in changing its argument */
	if(inPlace && op.value !== undefined && Dataflow.targetsOf(graph, op.value, EdgeType.Calls).some(t => !NodeId.isBuiltIn(t))) {
		return;
	}
	const caller = graph.getVertex(frame.info.id);
	for(const parameter of links.parametersHeldBy(op.envir, run.fn)) {
		const handed = links.handedTo(parameter, run);
		/* of a list, it changes the environments in it */
		const changed = op.within === undefined || !DfgVertex.isFunctionDefinition(caller) ? handed : handed.flatMap(id => {
			const list = sourceIn(id, { ...run, fn: caller, direct: false, outer: undefined }, run)?.node;
			return RFunctionCall.is(list) ? [...RNode.collectAllIds(list)] : [id];
		});
		for(const node of changed.map(id => idMap.get(id)).filter(RSymbol.is)) {
			const held = links.heldBy(node.info.id, idMap);
			/* anything but an environment is copied by what writes into it, which only the callers can tell for a parameter */
			if(!inPlace && held === HeldByVariable.Other) {
				continue;
			}
			const handsOn = inPlace || (held === HeldByVariable.Parameter && handed.includes(node.info.id));
			const value = inPlace || op.value === undefined ? op.id : valueAt(op.value, run);
			if(!links.replays(`${op.id} ${value}`, via, node.info.id, handsOn)) {
				continue;
			}
			const reads = readsIn(links.namedIn(frame), new Set([Identifier.getName(node.content)]), graph).filter(id => id !== node.info.id);
			for(const change of new Set([op.id, value])) {
				linkToCall(change, via, graph, idMap);
				for(const id of NodeId.isSharedEffects(change) ? [] : reads) {
					graph.addEdge(id, change, EdgeType.Reads);
				}
			}
			if(handsOn) {
				handOnToCallers({ ...op, envir: node.info.id }, frame.info.id, graph, ctx, links);
			}
		}
	}
}

/** Registers `op` with the function `fn`, so the calls of it, linked already or later, replay it in their frame in turn; a call linked already replayed the others when they were registered, so it replays just this one. */
function handOnToCallers(op: DeferredEnvOp, fn: NodeId, graph: DataflowGraph, ctx: ReadOnlyFlowrAnalyzerContext, links: CallerFrameLinks): void {
	const definition = graph.getVertex(fn);
	if(!DfgVertex.isFunctionDefinition(definition) || !links.handsOnAnew(definition, op)) {
		return;
	}
	const effects = graph.idMap === undefined || (definition.envOps?.length ?? 0) < limits.alternatives ? undefined : links.sharedBy(definition, op, graph.idMap);
	if(effects !== undefined) {
		/* the callers read the stand-in, which leads to all changes, and all of them depend on the calls it does */
		graph.addVertex({ tag: VertexType.Value, id: effects, cds: undefined }, undefined);
		const standIn = getOrSet(links.standIns, effects, () => op.id);
		for(const change of op.value === undefined ? [op.id] : [op.id, op.value]) {
			graph.addEdge(change, effects, EdgeType.SideEffectOnCall);
			if(change !== standIn && !NodeId.isSharedEffects(change)) {
				graph.addEdge(standIn, change, EdgeType.Reads);
			}
		}
		if(op.id !== standIn) {
			return;
		}
		op = { ...op, value: effects };
	}
	(definition as Writable<typeof definition>).envOps = [...definition.envOps ?? [], op];
	for(const caller of Dataflow.sourcesOf(graph, fn, EdgeType.Calls)) {
		linkCallerFrameWrites(caller, definition, graph, ctx, links, [op]);
	}
}
