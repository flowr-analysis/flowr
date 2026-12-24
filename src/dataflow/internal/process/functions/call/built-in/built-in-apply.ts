import { type DataflowProcessorInformation, processDataflowFor } from '../../../../../processor';
import { ControlFlow } from '../../../../control-flow';
import { noteUnknownMethods } from './built-in-expression-list';
import { FunctionSemantics } from '../../../../../fn/function-semantics';
import { type DataflowInformation, ExitPointType, withCds } from '../../../../../info';
import { NameBindings } from '../../../../name-bindings';
import { isNotUndefined } from '../../../../../../util/assert';
import type { AttachedBuiltIn, DefaultBuiltInProcessorConfiguration } from '../../../../../environments/built-in';
import { processKnownFunctionCall } from '../known-call-handling';
import { EmptyArgument, type PotentiallyEmptyRArgument, RFunctionCall } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { RType } from '../../../../../../r-bridge/lang-4.x/ast/model/type';
import { processNamedCall } from '../named-call-handling';
import type { ParentInformation } from '../../../../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import { RSymbol } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import { NodeId } from '../../../../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import type { MergeableRecord } from '../../../../../../util/objects';
import { convertFnArguments } from '../common';
import { dataflowLogger } from '../../../../../logger';
import { lazyLog } from '../../../../../../util/log';
import { VertexType, DfgVertex } from '../../../../../graph/vertex';
import { FunctionArgument } from '../../../../../graph/graph';
import { EdgeType } from '../../../../../graph/edge';
import { handleUnknownSideEffect } from '../../../../../graph/unknown-side-effect';
import { type BrandedIdentifier, Identifier, ReferenceType } from '../../../../../environments/identifier';
import { UnnamedFunctionCallPrefix } from '../unnamed-call-handling';
import { ClosureRefs } from '../../../../linker';
import { NodeValue } from '../../../../../eval/resolve/node-value';
import { RString } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-string';
import { BuiltInProcName } from '../../../../../environments/built-in-proc-name';
import type { RNode } from '../../../../../../r-bridge/lang-4.x/ast/model/model';
import { RArgument } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { evaluateQuotedArguments } from './built-in-eval';
import { RFunctionDefinition } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';
import { applyAmbientStateOfCallee } from './built-in-ambient-state';
import { ArgProp, CallProp, CallProps, FnSig, SemanticCallTag } from '../../../../../environments/built-in-props';
import { Resolve } from '../../../../../environments/resolve-helper';

/** the function reference extracted from an argument passed to a higher-order call */
export interface ResolvedFunctionArgument {
	readonly functionId:   NodeId
	readonly functionName: Identifier
	readonly anonymous:    boolean
	readonly asString:     boolean
	/** the name is computed by the argument (`paste0("f_", k)`), whose own vertex therefore cannot become the call */
	readonly computed?:    boolean
	/** what it calls is unknown here, so the call runs whatever functions the argument holds or names once they are linked */
	readonly unnamed?:     boolean
	/** the functions an `unnamed` one may be, as far as the names the argument computes are known */
	readonly candidates?:  readonly BrandedIdentifier[]
}

/** The call of whatever function the value at `functionId` holds or names, like the `fs[i]` of `do.call(fs[i], l)`. */
function functionHeldBy(functionId: NodeId, candidates?: readonly BrandedIdentifier[]): ResolvedFunctionArgument {
	return { functionId, functionName: `${UnnamedFunctionCallPrefix}${functionId}`, anonymous: false, asString: false, computed: true, unnamed: true, candidates };
}

/** Resolve the function an argument stands for: a string (literal or computed), a symbol, or an inline definition; `undefined` if none. */
export function resolveFunctionArgument<OtherInfo>(
	val:  RNode<OtherInfo & ParentInformation>,
	data: DataflowProcessorInformation<OtherInfo & ParentInformation>,
	opts: { readonly unquoteFunction?: boolean, readonly resolveValue?: boolean }
): ResolvedFunctionArgument | undefined {
	if(opts.unquoteFunction && RString.is(val)) {
		return { functionId: val.info.id, functionName: val.content.str, anonymous: false, asString: true };
	}
	if(RFunctionDefinition.is(val)) {
		return { functionId: val.info.id, functionName: `${UnnamedFunctionCallPrefix}${val.info.id}`, anonymous: true, asString: false };
	}
	/* `do.call(paste0("f_", 1 + 2))` and `do.call(name)` with a string in `name` call the function so named */
	const named = opts.unquoteFunction ? NodeValue.singleStringOf(val.info.id, data) : undefined;
	if(named !== undefined) {
		return { functionId: val.info.id, functionName: named, anonymous: false, asString: true, computed: !RSymbol.is(val) };
	}
	if(!RSymbol.is(val)) {
		return undefined;
	}
	const functionName = opts.resolveValue
		? NodeValue.singleStringOf(val.info.id, data)
		: val.content;
	return functionName === undefined ? undefined : { functionId: val.info.id, functionName, anonymous: false, asString: false };
}

export interface BuiltInApplyConfiguration extends MergeableRecord {
	/** the 0-based index of the argument which is the actual function passed, defaults to 1 */
	readonly indexOfFunction?:        number
	/** does the argument have a name that it can be given by as well? */
	readonly nameOfFunctionArgument?: string
	/** the formals of further functions the call runs, as `gr` of `optim(par, fn, gr)` */
	readonly otherFunctions?:         readonly BrandedIdentifier[]
	/** The function is called with this many values the call makes up (`optim` picks the points to evaluate `fn` at) followed by what the `...` of {@link BuiltInApplyConfiguration#sig} takes, rather than with the other arguments. */
	readonly ownArguments?:           number
	/** what the `...` takes is data of the call and not handed on to the function, as the groups of `ave(x, g, FUN = f)` */
	readonly keepsDots?:              boolean
	/** Should we unquote the function if it is given as a string? */
	readonly unquoteFunction?:        boolean
	/** Should the function be resolved in the global environment? */
	readonly resolveInEnvironment?:   'global' | 'local'
	/** Should the value of the function be resolved? */
	readonly resolveValue?:           boolean
	/** the call reaches beyond what we can see even when the callee resolves, like `rlang::exec` */
	readonly hasUnknownSideEffects?:  boolean
	/** Set for `do.call`: it is processed like the call it makes, so `do.call(f, list(1, b = 2))` is processed like `f(1, b = 2)` and returns what `f` returns. */
	readonly isTheCall?:              boolean
	/** The formals of {@link BuiltInApplyConfiguration#sig} the function is folded over (`Reduce`): each of its parameters gets what the call hands back so far, which is one of these or what the function returned. */
	readonly folds?:                  readonly string[]
	/** the formals of the function the call stands for */
	readonly sig?:                    FnSig
}

/** Process an apply call like `vapply` or `mapply`. */
export function processApply<OtherInfo>(
	name: RSymbol<OtherInfo & ParentInformation>,
	args: readonly PotentiallyEmptyRArgument<OtherInfo & ParentInformation>[],
	rootId: NodeId,
	data: DataflowProcessorInformation<OtherInfo & ParentInformation>,
	config: BuiltInApplyConfiguration
): DataflowInformation {
	const { indexOfFunction = 1, nameOfFunctionArgument, otherFunctions = [], isTheCall, hasUnknownSideEffects, sig } = config;
	const direct = isTheCall ? directCallOf(args, data) : undefined;
	if(direct !== undefined) {
		/* the name is still evaluated first */
		const named = processDataflowFor(args[0] as RArgument<OtherInfo & ParentInformation>, data);
		const call = processNamedCall(direct.name, direct.args, rootId, { ...data, environment: named.environment });
		call.graph.mergeWith(named.graph);
		return { ...call, in: [...named.in, ...call.in], unknownReferences: [...named.unknownReferences, ...call.unknownReferences], cfgEntry: ControlFlow.inSequence(call.graph, [named, call]) };
	}
	/* the length is one-based and the argument mapping zero-based, so the function sits at `indexOfFunction` */
	const resFn = processKnownFunctionCall({
		name, args, rootId, data, sig: FunctionSemantics.call.signature.only(indexOfFunction, nameOfFunctionArgument ?? 'FUN'), origin: BuiltInProcName.Apply
	});
	let information = resFn.information;
	if(hasUnknownSideEffects) {
		handleUnknownSideEffect(information.graph, information.environment, rootId);
	}
	const index = positionOfFunction(args, indexOfFunction, nameOfFunctionArgument, sig);
	/* validate, that we indeed have so many arguments to fill this one :D */
	if(index >= args.length) {
		dataflowLogger.warn(`Function argument at index ${index} not found, skipping`);
	}
	const positions = [index, ...otherFunctions.map(f => positionOfFunction(args, args.length, f, sig))].filter(i => i < args.length);
	for(const at of positions) {
		information = runHandedFunction(information, at, positions, { args, processedArguments: resFn.processedArguments, rootId, data, config });
	}
	return information;
}

/** What {@link runHandedFunction} needs to know of the call handing the function over. */
interface ApplyingCall<OtherInfo> {
	readonly args:               readonly PotentiallyEmptyRArgument<OtherInfo & ParentInformation>[]
	readonly processedArguments: readonly (DataflowInformation | undefined)[]
	readonly rootId:             NodeId
	readonly data:               DataflowProcessorInformation<OtherInfo & ParentInformation>
	readonly config:             BuiltInApplyConfiguration
}

/** Adds the call of the function handed over as the argument at `index`, `functions` being the positions of all the functions handed over. */
function runHandedFunction<OtherInfo>(information: DataflowInformation, index: number, functions: readonly number[], { args, processedArguments, rootId, data, config }: ApplyingCall<OtherInfo>): DataflowInformation {
	const { unquoteFunction, resolveInEnvironment, resolveValue, isTheCall, folds, sig, ownArguments, keepsDots } = config;
	const arg = args[index];
	if(RArgument.isEmpty(arg) || !arg.value || (!unquoteFunction && !RSymbol.is(arg.value) && !RFunctionDefinition.is(arg.value))) {
		lazyLog(dataflowLogger, 'warn', () => `Expected symbol as argument at index ${index}, but got ${JSON.stringify(arg)} instead.`);
		handleUnknownSideEffect(information.graph, information.environment, rootId);
		return information;
	}

	const resolvedFn = resolveFunctionArgument(arg.value, data, { unquoteFunction, resolveValue }) ?? functionHeldBy(arg.value.info.id, unquoteFunction ? NodeValue.stringsOf(arg.value.info.id, data) : undefined);
	const { functionName, anonymous, computed, unnamed } = resolvedFn;
	if(unnamed) {
		// the called function is dynamic and unresolvable: reached-but-unknown rather than dropped
		handleUnknownSideEffect(information.graph, information.environment, rootId);
	}
	let functionId: NodeId = resolvedFn.functionId;
	if(!anonymous && !computed && !information.graph.hasVertex(functionId)) {
		/* in `f |> Map(1:3)` the function comes from the pipe, which is processed after this call, so the call it makes is unknown */
		dataflowLogger.warn(`Function argument ${Identifier.toString(functionName)} is not processed yet, treating the call as unknown`);
		handleUnknownSideEffect(information.graph, information.environment, rootId);
		return information;
	}

	/* `vapply` keeps its `FUN.VALUE`, `apply` its `MARGIN` */
	const kept: ReadonlySet<NodeId | undefined> = new Set(sig === undefined ? [] : entryPointsIn(sig.filter(([formal, prop]) => formal !== '...' && ((prop & ArgProp.Value) === 0 || isTheCall && formal === 'envir')).map(([formal]) => formal), args, processedArguments, sig));
	const slots = sig === undefined ? [] : slotsOf(args, sig);
	const handedOn: FunctionArgument[] = processedArguments.map((arg, i) => {
		const counterpart = args[i];
		if(!arg || counterpart === EmptyArgument) {
			return EmptyArgument;
		}
		return {
			/* only the names of what `...` takes reach the function, `X` of `lapply(X = x, f)` is handed on by position */
			name:    (sig?.[slots[i]]?.[0] ?? '...') === '...' ? counterpart.name?.content : undefined,
			valueId: counterpart.value?.info.id,
			cds:     data.cds,
			type:    ReferenceType.Argument,
			nodeId:  arg.entryPoint
		};
	}).filter((_, i) => !functions.includes(i) && !kept.has(processedArguments[i]?.entryPoint));
	/* `do.call(f, list(a, b))` passes `a` and `b` to `f` as separate arguments */
	const spread = isTheCall && handedOn.length === 1 ? information.graph.getVertex(FunctionArgument.getReference(handedOn[0]) as NodeId) : undefined;
	const folded = folds === undefined || sig === undefined ? undefined : entryPointsIn(folds, args, processedArguments, sig);
	/* a fold calls `f(sofar, element)` (or the other way round), both being what the call hands back at that point; what the call makes up stems from it as well */
	const sofar: FunctionArgument = { name: undefined, nodeId: rootId, cds: data.cds, type: ReferenceType.Argument };
	const allOtherArguments = folded !== undefined ? [sofar, sofar]
		: ownArguments !== undefined && sig !== undefined ? [...Array<FunctionArgument>(ownArguments).fill(sofar), ...keepsDots ? [] : handedOn.filter(a => argumentsIn('...', args, sig).has(FunctionArgument.getId(a)))]
			: DfgVertex.isFunctionCall(spread) && DfgVertex.hasOrigin(spread, BuiltInProcName.List) ? spread.args : handedOn;

	if(anonymous) {
		information = callAnonymousFunction(information, functionId, functionName, allOtherArguments, rootId, data);
		functionId = NodeId.anonymousCall(functionId);
	} else {
		[information, functionId] = callNamedFunction(information, resolvedFn, allOtherArguments, rootId, data, resolveInEnvironment);
	}

	if(allOtherArguments === handedOn) {
		for(const [i, arg] of processedArguments.entries()) {
			if(arg && !((anonymous || unnamed) && i === index)) {
				information.graph.addEdge(functionId, arg.entryPoint, EdgeType.Argument);
			}
		}
	} else {
		for(const arg of allOtherArguments) {
			const ref = FunctionArgument.getReference(arg);
			if(ref !== undefined) {
				information.graph.addEdge(functionId, ref, EdgeType.Argument);
				if(DfgVertex.isFunctionCall(spread) && allOtherArguments === spread.args) {
					/* `list()` is eager, whether or not the callee forces what it holds */
					information.graph.addEdge(rootId, ref, EdgeType.Reads);
				}
			}
		}
	}

	if(isTheCall || folded !== undefined) {
		information.graph.addEdge(rootId, functionId, EdgeType.Returns);
	}
	/* `do.call(sapply, l)` runs a function the list `l` holds or names */
	const list = isTheCall && allOtherArguments === handedOn ? FunctionArgument.getReference(handedOn[0] ?? EmptyArgument) : undefined;
	if(list !== undefined && Resolve.byNameAndType(functionName, data.environment, ReferenceType.Function)?.some(t => NameBindings.builtInOf(t, data.ctx.env)?.processorName === BuiltInProcName.Apply)) {
		[information] = callNamedFunction(information, functionHeldBy(list), [], functionId, data);
	}
	if(isTheCall && raisesSurely(functionName, data)) {
		/* `do.call(stop, list("a"))` raises as `stop("a")` does */
		information = { ...information, exitPoints: [...information.exitPoints, { type: ExitPointType.Error, nodeId: rootId, cds: data.cds }] };
	} else if(isTheCall) {
		/* `do.call(return, list(3))` returns from the function it is in */
		const { steering, certain } = NameBindings.valuesOf(arg.value, data, true);
		const jumps = steering.map(NameBindings.jumpOf).filter(isNotUndefined);
		const cds = certain && jumps.length === 1 ? data.cds : withCds(data.cds, [{ id: rootId, when: true }]);
		information = { ...information, exitPoints: [...information.exitPoints, ...jumps.map(type => ({ type, nodeId: rootId, cds }))] };
	}
	/* `do.call(f, list(quote(n <- 5)))` hands `f` the quoted code itself, which runs once `f` forces it */
	if(DfgVertex.isFunctionCall(spread) && DfgVertex.hasOrigin(spread, BuiltInProcName.List)) {
		const idMap = data.completeAst.idMap;
		information = evaluateQuotedArguments(spread.args.map(a => RArgument.valueOf(idMap.get(FunctionArgument.getReference(a) ?? ''))), rootId, information, data);
	}
	for(const id of folded ?? []) {
		information.graph.addEdge(rootId, id, EdgeType.Returns);
	}
	if(resolveInEnvironment !== 'global') {
		return information;
	}
	// remove from open ingoing references
	return {
		...information,
		in:                information.in.filter(ref => ref.nodeId !== functionId),
		unknownReferences: information.unknownReferences.filter(ref => ref.nodeId !== functionId)
	};
}

/** Whether a call of the function `name` stands for leaves with an error whatever it is handed, as one of `stop` does. */
export function raisesSurely(name: Identifier, { environment }: Pick<DataflowProcessorInformation<unknown>, 'environment'>): boolean {
	const targets = Resolve.byNameAndType(name, environment, ReferenceType.Function) ?? [];
	return targets.length > 0 && targets.every(t => {
		const config = t.type === ReferenceType.BuiltInFunction ? t.config as DefaultBuiltInProcessorConfiguration | undefined : undefined;
		return config?.cfg === ExitPointType.Error && config.cfgUnless === undefined;
	});
}

/** Whether the built-in binds, changes, or removes what its arguments name; loading a package is handled on its own. */
function bindsByArguments(builtIn: AttachedBuiltIn | undefined): boolean {
	return CallProps.hasAny(builtIn?.config, CallProp.Scope) && !CallProps.hasAny(builtIn?.config, SemanticCallTag.LoadsPackage);
}

/**
 * The call `do.call(what, args)` makes, when `what` is a literal naming built-ins only that bind or remove names (`"assign"`) or run a function (`"sapply"`) and `args` a literal `list(...)`:
 * processed as that call (`assign("x", 1)`), its processor sees the arguments it needs to know which names it binds or which function it runs.
 */
function directCallOf<OtherInfo>(args: readonly PotentiallyEmptyRArgument<OtherInfo & ParentInformation>[], data: DataflowProcessorInformation<OtherInfo & ParentInformation>): { name: RSymbol<OtherInfo & ParentInformation>, args: readonly PotentiallyEmptyRArgument<OtherInfo & ParentInformation>[] } | undefined {
	const [what, list] = args.map(RArgument.valueOf);
	if(args.length !== 2 || args.some(a => a === EmptyArgument || (a.name !== undefined && a.name.content !== (a === args[0] ? 'what' : 'args')))
		|| !(RString.is(what) || RSymbol.is(what)) || !RFunctionCall.isNamed(list, Identifier.make('list'))) {
		return undefined;
	}
	const content = RString.is(what) ? Identifier.make(what.content.str) : what.content;
	const builtIn = (name: Identifier, needsArguments: boolean) => {
		const targets = Resolve.byNameAndType(name, data.environment, ReferenceType.Function) ?? [];
		return targets.length > 0 && targets.map(t => NameBindings.builtInOf(t, data.ctx.env)).every(t => t !== undefined && (!needsArguments || t.processorName === BuiltInProcName.Apply || bindsByArguments(t)));
	};
	return builtIn(content, true) && builtIn(list.functionName.content, false) ? { name: { ...what, type: RType.Symbol, content, lexeme: Identifier.toString(content) }, args: list.arguments } : undefined;
}

/** Adds the call `rootId` makes of the function literal `fn` it is handed, with `args`, as {@link NodeId.anonymousCall}. */
export function callAnonymousFunction<OtherInfo>(
	information: DataflowInformation,
	fn: NodeId,
	name: Identifier,
	args: FunctionArgument[],
	rootId: NodeId,
	data: DataflowProcessorInformation<OtherInfo & ParentInformation>
): DataflowInformation {
	const { graph } = information;
	const id = NodeId.anonymousCall(fn);
	graph.addVertex({
		tag:         VertexType.FunctionCall,
		id,
		environment: data.environment,
		name,
		/* can never be a direct built-in-call */
		onlyBuiltin: false,
		cds:         data.cds,
		args,
		origin:      [BuiltInProcName.Function]
	}, data.ctx.env.cleanEnv);
	graph.addEdge(rootId, fn, EdgeType.Calls | EdgeType.Reads);
	graph.addEdge(rootId, id, EdgeType.Calls | EdgeType.Argument);
	graph.addEdge(id, fn, EdgeType.Calls | EdgeType.Reads);
	const called = graph.getVertex(fn);
	if(DfgVertex.isFunctionDefinition(called)) {
		ClosureRefs.resolveOpenIngoing(graph, id, called, data.environment);
	}
	return { ...information, in: [...information.in, { type: ReferenceType.Function, name, cds: data.cds, nodeId: id }] };
}

/** Makes the node naming a function (`resolved`) the call of that function with `args`, as `do.call` does or evaluating a constructed call (`eval(call("f", x))`); a computed name gets a call of its own (`functionId`) that reads it. */
export function callNamedFunction<OtherInfo>(
	information: DataflowInformation,
	resolved: ResolvedFunctionArgument,
	args: readonly FunctionArgument[],
	rootId: NodeId,
	data: DataflowProcessorInformation<OtherInfo & ParentInformation>,
	resolveInEnvironment?: 'global' | 'local',
	functionId: NodeId = resolved.computed ? `${resolved.functionId}-call` : resolved.functionId
): [DataflowInformation, NodeId] {
	const { functionName, asString, candidates = asString ? [functionName] : [] } = resolved;
	if(functionId !== resolved.functionId) {
		/* a use for now, made the call below like any other function handed over */
		information.graph.addVertex({ tag: VertexType.Use, id: functionId, cds: data.cds }, data.ctx.env.cleanEnv);
		information.graph.addEdge(rootId, functionId, EdgeType.Calls | EdgeType.Argument);
		information.graph.addEdge(functionId, resolved.functionId, EdgeType.Reads);
		/* it runs only as the call making it runs */
		information.graph.addEdge(functionId, rootId, EdgeType.Reads);
	}
	if(candidates.length > 0) {
		information = { ...information, in: [...information.in, ...candidates.map(name => ({ type: ReferenceType.Function as const, name, cds: data.cds, nodeId: functionId }))] };
	}
	/* a callee binding names (`do.call("assign", ...)`) does so with arguments we cannot see here */
	const targets = Resolve.byNameAndType(functionName, data.environment, ReferenceType.Function);
	if(targets?.some(t => bindsByArguments(NameBindings.builtInOf(t, data.ctx.env)))) {
		information.graph.markIdForUnknownSideEffects(rootId);
		noteUnknownMethods(information.environment, rootId);
	}
	const isLookup = targets?.some(t => t.type === ReferenceType.BuiltInFunction && t.processorName === BuiltInProcName.Get);
	information.graph.updateToFunctionCall({
		tag:         VertexType.FunctionCall,
		id:          functionId,
		name:        functionName,
		args:        args as FunctionArgument[],
		environment: resolveInEnvironment === 'global' ? undefined : data.environment,
		/* a name only built-ins bind (`do.call(format, ...)`) is a call of one, which may dispatch to the methods of the code */
		onlyBuiltin: resolveInEnvironment === 'global' || (targets !== undefined && targets.length > 0 && targets.every(t => t.type === ReferenceType.BuiltInFunction)),
		cds:         data.cds,
		/* `sapply(c("a", "b"), get)` looks up the names it hands on, as a `get(n)` in a function body does */
		origin:      [resolved.unnamed ? BuiltInProcName.Unnamed : BuiltInProcName.Function, ...isLookup ? [BuiltInProcName.Get] : []]
	});
	/* once the call has its arguments, which may name the files it accesses */
	information = applyAmbientStateOfCallee(information, functionId, functionName, data);
	/* `do.call(new.env, list())` returns a new environment, so both calls get the origin `new.env()` has */
	if(targets?.some(t => t.type === ReferenceType.BuiltInFunction && t.processorName === BuiltInProcName.NewEnv)) {
		for(const call of [information.graph.getVertex(rootId), information.graph.getVertex(functionId)]) {
			if(DfgVertex.isFunctionCall(call)) {
				call.origin = [...Array.isArray(call.origin) ? call.origin : [], BuiltInProcName.NewEnv];
			}
		}
	}
	return [information, functionId];
}

/** The parameter of `sig` each argument fills. */
function slotsOf<OtherInfo>(args: readonly PotentiallyEmptyRArgument<OtherInfo>[], sig: FnSig): number[] {
	return FnSig.slots(FnSig.layout(sig), args.map(a => RArgument.isEmpty(a) || a.name === undefined ? undefined : Identifier.getName(a.name.content)));
}

/** The entry points of the arguments that fill the `formals` of `sig`. */
function entryPointsIn<OtherInfo>(formals: readonly BrandedIdentifier[], args: readonly PotentiallyEmptyRArgument<OtherInfo>[], processed: readonly (DataflowInformation | undefined)[], sig: FnSig): NodeId[] {
	return slotsOf(args, sig).flatMap((slot, i) => formals.includes(sig[slot]?.[0]) && processed[i] !== undefined ? [processed[i].entryPoint] : []);
}

/** The ids of the arguments bound to the `formal` of `sig`. */
function argumentsIn<OtherInfo>(formal: BrandedIdentifier, args: readonly PotentiallyEmptyRArgument<OtherInfo & ParentInformation>[], sig: FnSig): ReadonlySet<NodeId | undefined> {
	return new Set(FunctionSemantics.call.match.toSpec(convertFnArguments(args), Object.fromEntries(sig.map(([name]) => [name, name]))).get(formal));
}

/** The position in `args` of the one R binds to the function to run, the length of `args` if there is none. */
function positionOfFunction<OtherInfo>(args: readonly PotentiallyEmptyRArgument<OtherInfo & ParentInformation>[], index: number, name: BrandedIdentifier | undefined, sig: FnSig | undefined): number {
	if(name !== undefined && sig?.some(([formal]) => formal === name)) {
		const [bound] = argumentsIn(name, args, sig);
		return bound === undefined ? args.length : args.findIndex(a => a !== EmptyArgument && a.info.id === bound);
	}
	const named = name === undefined ? -1 : args.findIndex(arg => arg !== EmptyArgument && arg.name?.content === name);
	return named >= 0 ? named : positionOfUnnamed(args, index);
}

/** The position in `args` of the `n`-th unnamed argument (counting empty ones), `n` itself if there are fewer. */
function positionOfUnnamed<OtherInfo>(args: readonly PotentiallyEmptyRArgument<OtherInfo>[], n: number): number {
	return args.flatMap((arg, i) => arg !== EmptyArgument && arg.name ? [] : [i])[n] ?? n;
}
