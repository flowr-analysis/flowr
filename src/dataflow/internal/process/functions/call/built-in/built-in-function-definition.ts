import type { Writable } from 'ts-essentials';
import { PromiseOrder } from './transitive-side-effects';
import { type DataflowProcessorInformation, processDataflowFor } from '../../../../../processor';
import { FunctionSemantics } from '../../../../../fn/function-semantics';
import { convertFnArguments } from '../common';
import { ControlFlow } from '../../../../control-flow';
import { ControlDependency, type ExitPoint, type DataflowInformation, ExitPointType, happensInEveryBranch, overwriteExitPoints } from '../../../../../info';
import { readEnvironmentContents } from './built-in-envir-utils';
import { accessedFieldName, calleeNamesOf, type FieldAccess, fieldAccessesThrough, functionsRunIn, linkFieldWritesOnCall, LinkedFieldWrites, LinkedFunctionResolver, linkCircularRedefinitionsWithinALoop, linkInputs, linkInstanceReads, produceNameSharedIdMap, readsOfUncalledClosures, surelyBound, type NameIdMap, outermostClosureOf } from '../../../../linker';
import { valueEntryPointOf } from './built-in-assignment';
import { CallerFrameLinks, deferredEnvOps, linkCallerFrameWrites } from './built-in-deferred-env-ops';
import { processAsDefault } from '../known-call-handling';
import { guard, isNotUndefined } from '../../../../../../util/assert';
import type { AstIdMap, ParentInformation } from '../../../../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import { resolveListToEnvState } from './built-in-list';
import { resolveClassMethodsToEnvState } from './built-in-class-generator';
import { RAccess } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-access';
import { RSymbol } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import { EmptyArgument, type PotentiallyEmptyRArgument, RFunctionCall } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { NodeId } from '../../../../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { RConstant, RNode } from '../../../../../../r-bridge/lang-4.x/ast/model/model';
import { ProgramOrder } from '../../../../program-order';
import { AmbientAccessKind } from '../../../../../graph/ambient-access';
import { type DataflowFunctionFlowInformation, DataflowGraph, FunctionArgument } from '../../../../../graph/graph';
import { type BrandedIdentifier, hasEnvState, Identifier, type IdentifierDefinition, type InGraphIdentifierDefinition, type IdentifierReference, isReferenceType, ReferenceType } from '../../../../../environments/identifier';
import { type CallRuledOut, type DataflowGraphVertexFunctionCall, type DataflowGraphVertexFunctionDefinition, DfgVertex, VertexType, FunctionDispatch } from '../../../../../graph/vertex';
import { NodeValue } from '../../../../../eval/resolve/node-value';
import { type ClassFlowInfo, s3DispatchClassesOf } from '../../../../../fn/dispatch';
import { instanceBindingsOfMethod } from '../../../../../fn/class-declaration';
import { type NextMethods, callsNextMethod, type DispatchContext, DispatchNarrower, internalGenericMethodsPerEnvironment, linkedFunctionIds, type NarrowedDispatch, ruledOutPerCall, unlinkExcludedMethods } from '../../../../dispatch-linking';
import { createFreshEnvState } from './built-in-new-env';
import { type Environment, type REnvironmentInformation, EnvType, REnvironment } from '../../../../../environments/environment';
import type { MemoryView } from '../../../../../environments/frame-memory';
import { DfEdge, EdgeType } from '../../../../../graph/edge';
import type { ReadOnlyFlowrAnalyzerContext, FlowrAnalyzerContext } from '../../../../../../project/context/flowr-analyzer-context';
import { attachExportVertex } from './built-in-library';
import { isComputedLookup, linkComputedLookup } from './built-in-get';
import { RNumber } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-number';
import { compactHookStates, getHookInformation, KnownHooks } from '../../../../../hooks';
import { BuiltInProcName } from '../../../../../environments/built-in-proc-name';
import { Resolve } from '../../../../../environments/resolve-helper';
import { AmbientStateName } from '../../../../../environments/ambient-state-name';
import { RArgument } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { RFunctionDefinition } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';
import { RExpressionList } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-expression-list';
import { RBinaryOp } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-binary-op';
import { RParameter } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-parameter';
import { RString } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-string';
import { fnEntry, packageOfFunction, queryFnProps } from '../../../../../environments/query-fn-props';
import { isBaseRPackage } from '../../../../../../util/r-base-packages';
import { RS3Generics } from '../../../../../../data/r-s3-generics.generated';
import { CallProp, CallProps } from '../../../../../environments/built-in-props';
import { uniqueArray } from '../../../../../../util/collections/arrays';
import { addS3GenericsOfMethod, groupGenericOf, s3GroupGenericMembers, S3Groups, s3MethodPrefixesOf, s4GroupGenericsOf } from '../../../../../environments/group-generics';
import { InternalGenerics, RGenerics } from '../../../../../environments/default-builtin-config';
import { RPrimitives } from '../../../../../../data/r-primitives.generated';
import { DotsParameterName } from '../../../../../../util/arg-matching';
import { ReachSummaries } from '../../../../../../util/fixpoint';
import { Monoid } from '../../../../../../util/monoid';
import { DefaultMap, getOrSet, memoize } from '../../../../../../util/collections/defaultmap';
import { Dataflow } from '../../../../../graph/df-helper';
import { readRemovals } from '../../../../../environments/apply-kill';
import { AnalysisPhase } from '../../../../../../project/analysis-progress';

/** Process a function definition, i.e., `function(a, b) { ... }` */
export function processFunctionDefinition<OtherInfo>(name: RSymbol<OtherInfo & ParentInformation>, args: readonly PotentiallyEmptyRArgument<OtherInfo & ParentInformation>[], rootId: NodeId, data: DataflowProcessorInformation<OtherInfo & ParentInformation>): DataflowInformation {
	if(args.length < 1) {
		return processAsDefault({ name, args, rootId, data }, () => `Function Definition ${Identifier.toString(name.content)} does not have an argument, skipping`);
	}

	/* we remove the last argument, as it is the body */
	const parameters = args.slice(0, -1);
	const bodyArg = RArgument.unnamedValueOf(args.at(-1));
	guard(bodyArg !== undefined, () => `Function Definition ${JSON.stringify(args)} has no body! This is bad!`);

	const originalEnvironment = data.environment;
	const idMap = data.completeAst.idMap;
	// within a function def we do not pass on the outer binds as they could be overwritten when called
	data = prepareFunctionEnvironment(ControlFlow.outsidePromises(data), rootId);

	const subgraph = new DataflowGraph(idMap);

	let readInParameters: IdentifierReference[] = [];
	const allParameterReads: IdentifierReference[] = [];
	const paramIds: NodeId[] = [];
	const processedParameters: DataflowInformation[] = [];
	for(const param of parameters) {
		guard(param !== EmptyArgument, () => `Empty param arg in function definition ${Identifier.toString(name.content)}, ${JSON.stringify(args)}`);
		const processed = processDataflowFor(param, data);
		processedParameters.push(processed);
		if(RParameter.is(param.value)) {
			paramIds.push(param.value.name.info.id);
		}
		subgraph.mergeWith(processed.graph, true, true);
		const read = processed.in.concat(processed.unknownReferences);
		allParameterReads.push(...read);
		linkInputs(read, data.environment, readInParameters, subgraph, false);
		(data as Writable<typeof data>).environment = REnvironment.overwrite(data.environment, processed.environment);
	}
	const paramsEnvironments = data.environment;

	const body = processDataflowFor(bodyArg, data);
	for(const [, v] of body.graph.verticesOfType(VertexType.FunctionCall)) {
		const envir = DfgVertex.hasOrigin(v, BuiltInProcName.Rm) ? v.args.find(a => FunctionArgument.hasName(a, 'envir')) : undefined;
		const offset = envir && parseSysFrameOffset(idMap.get(envir.valueId ?? envir.nodeId));
		if(offset === undefined || offset > 0) {
			continue;
		}
		const targetLevel = offset === 0 ? 0 : originalEnvironment.level + 1 + offset;
		let targetEnv = originalEnvironment;
		while(targetEnv.level > targetLevel && targetEnv.level > 0) {
			targetEnv = REnvironment.popLocal(targetEnv);
		}
		if(targetEnv.level !== targetLevel) {
			continue;
		}
		for(const removed of namesRemovedBy(v, idMap)) {
			targetEnv.current.remove(removed);
		}
	}

	// a default read (e.g. `function(x, y = x)`) may also see a later body reassignment, as the default is a promise
	const writesByName = groupBodyWrites(body);
	const unresolvedParamReads = new Set(readInParameters);
	for(const read of allParameterReads) {
		if(!unresolvedParamReads.has(read)) {
			linkParameterReadToBodyWrites(subgraph, read, writesByName);
		}
	}
	readInParameters = findPromiseLinkagesForParameters(subgraph, readInParameters, paramsEnvironments, writesByName);

	const readInBody = body.in.concat(body.unknownReferences);

	// there is no uncertainty regarding the arguments, as if a function header is executed, so is its body
	let remainingRead = linkInputs(readInBody, paramsEnvironments, readInParameters.slice(), body.graph, true /* functions do not have to be called */);

	// functions can be called multiple times, so a global effect must link as if executed in a loop
	if(remainingRead.length > 0) {
		const nameIdShares = produceNameSharedIdMap(remainingRead);
		const definedInLocalEnvironment = new Set(body.environment.current.memory.values().flatMap(defs => defs.map(d => d.nodeId)));

		// everything in body.out but not within the local environment populated for the function scope is a potential escape (global definition)
		const globalBodyOut = body.out.filter(d => !definedInLocalEnvironment.has(d.nodeId));

		linkCircularRedefinitionsWithinALoop(body.graph, nameIdShares, globalBodyOut);
	}

	subgraph.mergeWith(body.graph, true, true);

	/* a default sees nothing outside if the body surely binds the name before it forces the default */
	const order = new PromiseOrder(subgraph, idMap);
	const openInDefaults = new Set(readInParameters.map(r => r.nodeId));
	remainingRead = remainingRead.filter(({ nodeId, name: read }) => {
		const parameter = openInDefaults.has(nodeId) && read !== undefined ? idMap.get(RNode.findEnclosing(nodeId, idMap, RParameter.is) ?? '') : undefined;
		return !RParameter.is(parameter) || order.lastWriteBeforeDefault(rootId, parameter.name.info.id, Identifier.getName(read as Identifier), BuiltInProcName.Assignment, BuiltInProcName.SuperAssignment) < 0;
	});

	for(const param of parameters) {
		const parameter = param !== EmptyArgument && RParameter.is(param.value) ? param.value : undefined;
		if(parameter?.defaultValue === undefined) {
			continue;
		}
		const forcedAt = Dataflow.sourcesOf(subgraph, parameter.name.info.id, EdgeType.Reads);
		RNode.visitAst<OtherInfo & ParentInformation>(parameter.defaultValue, inner => {
			if(RSymbol.is(inner) && DfgVertex.isUse(subgraph.getVertex(inner.info.id))
				&& linkParameterReadToBodyWrites(subgraph, { nodeId: inner.info.id, name: inner.content, cds: undefined, type: ReferenceType.Variable }, writesByName)) {
				for(const reader of forcedAt) {
					subgraph.addEdge(inner.info.id, reader, EdgeType.Reads);
				}
			}
			return false;
		});
	}

	// parameter names are unique, so overwriting their environments here is correct even with non-`=` arguments
	let outEnvironment = REnvironment.overwrite(paramsEnvironments, body.environment);

	for(const read of remainingRead) {
		if(read.name) {
			subgraph.addVertex({ tag: VertexType.Use, id: read.nodeId, environment: undefined, cds: undefined }, data.ctx.env.cleanEnv);
		}
	}

	const compactedHooks = compactHookStates(body.hooks).filter(h => DfgVertex.isFunctionDefinition(subgraph.getVertex(h.id)));
	/* a jump in a default leaves the function from where the parameter is first used */
	const exitPoints = body.exitPoints.concat(processedParameters.flatMap(p => p.exitPoints.filter(e => e.type !== ExitPointType.Default)));
	let afterHookExitPoints = exitPoints.filter(e => e.type === ExitPointType.Return || e.type === ExitPointType.Default || e.type === ExitPointType.Error);
	for(const hook of getHookInformation(compactedHooks, KnownHooks.OnFnExit)) {
		const vert = subgraph.getVertex(hook.id);
		if(!DfgVertex.isFunctionDefinition(vert)) {
			continue;
		}
		/* an on.exit hook's `<<-` escapes like a body `<<-` */
		for(const read of vert.subflow.in) {
			for(const { nodeId } of Resolve.byName(read.name, outEnvironment) ?? []) {
				if(subgraph.hasVertex(nodeId)) {
					subgraph.addEdge(read.nodeId, nodeId, EdgeType.Reads);
				}
			}
			if(AmbientStateName.is(read.name)) {
				remainingRead.push(read);
			}
		}
		let hookEnvironment = vert.subflow.environment;
		while(hookEnvironment.level > outEnvironment.level) {
			hookEnvironment = REnvironment.popLocal(hookEnvironment);
		}
		/* R runs the hook in the frame of the function, so its `<<-` binds outside of that and not in it */
		for(const definition of hookEnvironment.current.memory.values().toArray().flat()) {
			if(definition.name !== undefined && vert.subflow.graph.has(definition.nodeId) && Dataflow.definedBySuperAssignment(subgraph, definition.nodeId)) {
				hookEnvironment = REnvironment.define({ ...definition, name: definition.name }, true, hookEnvironment);
			}
		}
		/* a hook registered under a condition may not run, so its writes join what the body leaves behind */
		outEnvironment = REnvironment.overwrite(outEnvironment, hookEnvironment, happensInEveryBranch(hook.cds) ? undefined : hook.cds);
		/* the jumps and errors of an exit hook overrule the exit points of the body */
		subgraph.addEdge(rootId, hook.id, EdgeType.Calls);
		const hookExitPoints = vert.exitPoints.filter(e => e.type === ExitPointType.Return || e.type === ExitPointType.Error);
		if(hookExitPoints.length > 0) {
			/* R prints the message of an error before the hook runs, so what the hook hands back instead still shows it */
			for(const raised of afterHookExitPoints.filter(e => e.type === ExitPointType.Error)) {
				for(const exit of hookExitPoints) {
					subgraph.addEdge(exit.nodeId, raised.nodeId, EdgeType.Reads);
				}
			}
			afterHookExitPoints = overwriteExitPoints(afterHookExitPoints, hookExitPoints);
		}
	}
	const flowEntry = ControlFlow.inSequence(subgraph, processedParameters, ControlFlow.entryOf(body)) ?? ControlFlow.entryOf(body);

	const flow: DataflowFunctionFlowInformation = {
		unknownReferences: [],
		in:                remainingRead,
		out:               [],
		entryPoint:        body.entryPoint,
		cfgEntry:          flowEntry === body.entryPoint ? undefined : flowEntry,
		graph:             new Set(subgraph.rootIds()),
		environment:       outEnvironment,
		hooks:             compactedHooks
	};

	updateDispatches(subgraph, parameters.map<FunctionArgument>(p => {
		if(RArgument.isEmpty(p)) {
			return EmptyArgument;
		} else if(!p.name && RParameter.is(p.value)) {
			return { type: ReferenceType.Argument, cds: data.cds, nodeId: p.value.name.info.id, name: p.value.name.content, valueId: p.value.defaultValue?.info.id };
		}
		return p.name ? { type: ReferenceType.Argument, valueId: p.value?.info.id, cds: data.cds, nodeId: p.name.info.id, name: p.name.content } : EmptyArgument;
	}), idMap);
	updateNestedFunctionClosures(subgraph, outEnvironment, remainingRead);

	const readParams: Record<NodeId, boolean> = Object.fromEntries(paramIds.map(p => [p, Dataflow.sourcesOf(subgraph, p, EdgeType.Reads).length > 0]));

	const returnEnvState = data.ctx.config.solver.trackEnvironments
		? afterHookExitPoints.values().map(({ nodeId }) => envStateReturnedAt(nodeId, subgraph, outEnvironment)).find(isNotUndefined)
		: undefined;

	const handsBack = data.ctx.config.solver.trackEnvironments ? variableHandedBack(afterHookExitPoints, subgraph, readParams) : undefined;
	const envOps = deferredEnvOps(flow.graph, subgraph, data);
	const graph = new DataflowGraph(idMap).mergeWith(subgraph, false, true);
	graph.addVertex({
		tag:         VertexType.FunctionDefinition,
		id:          name.info.id,
		environment: REnvironment.popLocal(outEnvironment),
		cds:         data.cds,
		params:      readParams,
		subflow:     flow,
		exitPoints:  afterHookExitPoints,
		returnEnvState,
		handsBack,
		...envOps === undefined ? {} : { envOps }
	}, data.ctx.env.cleanEnv);

	return {
		unknownReferences: [],
		in:                [],
		out:               [],
		exitPoints:        [],
		entryPoint:        name.info.id,
		/* evaluating a function definition produces the closure, it does not run the body */
		cfgExit:           name.info.id,
		graph,
		environment:       originalEnvironment,
		hooks:             []
	};
}

/** Where the value the function hands back at its only exit comes from: one of its `parameters`, or a read of a free variable. */
function variableHandedBack([exit, ...others]: readonly ExitPoint[], graph: DataflowGraph, parameters: Record<NodeId, boolean>): NodeId | undefined {
	const value = exit === undefined || others.length > 0 ? undefined : valueEntryPointOf(graph, exit.nodeId);
	const sources = value === undefined ? undefined : Dataflow.valueSources(value, graph, { stopAt: id => Object.hasOwn(parameters, id) });
	return sources?.length === 1 ? sources[0] : undefined;
}

/** The tracked environment state returned at `nodeId`: a fresh `new.env()`, a list or class generator of methods, or a variable holding one. */
function envStateReturnedAt(nodeId: NodeId, graph: DataflowGraph, outEnvironment: REnvironmentInformation): REnvironmentInformation | undefined {
	const vertex = graph.getVertex(nodeId);
	const environment = { environment: outEnvironment };
	if(DfgVertex.hasOrigin(vertex, BuiltInProcName.NewEnv)) {
		return createFreshEnvState(environment, { graph, entryPoint: nodeId });
	}
	const node = graph.idMap?.get(nodeId);
	if(node === undefined) {
		return undefined;
	}
	if(isOwnFrame(node, graph, outEnvironment)) {
		return outEnvironment;
	}
	return (DfgVertex.hasOrigin(vertex, BuiltInProcName.List) ? resolveListToEnvState(node, environment) : undefined)
		?? (DfgVertex.hasOrigin(vertex, BuiltInProcName.ClassGenerator) ? resolveClassMethodsToEnvState(node, environment) : undefined)
		?? (RSymbol.is(node) ? Resolve.byNameAndType(node.content, outEnvironment, ReferenceType.Variable)?.find(hasEnvState)?.envState : undefined);
}

/** Whether `node` is the frame of the function being defined: a call of `environment()` or a variable of that frame bound to one (`self <- environment()`), the frame then holds everything the body bound by the time it returns. */
function isOwnFrame(node: RNode<ParentInformation>, graph: DataflowGraph, outEnvironment: REnvironmentInformation): boolean {
	const isEnvironmentCall = (n: RNode<ParentInformation> | undefined): boolean => {
		const vertex = n === undefined ? undefined : graph.getVertex(n.info.id);
		return RFunctionCall.isNamed(n, 'environment') && n.arguments.length === 0 && DfgVertex.isFunctionCall(vertex) && vertex.onlyBuiltin;
	};
	if(isEnvironmentCall(node)) {
		return true;
	}
	if(!RSymbol.is(node)) {
		return false;
	}
	const defs = outEnvironment.current.memory.get(Identifier.getName(node.content));
	return defs !== undefined && defs.length > 0 && defs.every(d => (d as InGraphIdentifierDefinition).value?.some(v => isEnvironmentCall(graph.idMap?.get(v))) === true);
}

/** Retrieve the active environment when entering a function definition or call. */
export function retrieveActiveEnvironment(callerEnvironment: REnvironmentInformation | undefined, baseEnvironment: REnvironmentInformation, ctx: ReadOnlyFlowrAnalyzerContext): REnvironmentInformation {
	callerEnvironment ??= ctx.env.makeCleanEnv();
	while(baseEnvironment.level < callerEnvironment.level) {
		baseEnvironment = REnvironment.pushLocal(baseEnvironment);
	}
	while(baseEnvironment.level > callerEnvironment.level) {
		callerEnvironment = REnvironment.pushLocal(callerEnvironment);
	}
	return REnvironment.overwrite(baseEnvironment, callerEnvironment);
}

/** Whether the dispatch takes its object from the first formal, which is what R does unless the call names the object itself (`UseMethod("f", y)`), in which case that argument carries the read already. */
function dispatchesOnFirstParameter<Info>(id: NodeId, idMap: AstIdMap<Info & ParentInformation>): boolean {
	const enclosing = RNode.findEnclosing(id, idMap, RFunctionCall.is);
	const call = enclosing === undefined ? undefined : idMap.get(enclosing);
	return !RFunctionCall.is(call) || call.arguments.length <= 1;
}

function updateDispatches<Info>(graph: DataflowGraph, myArgs: FunctionArgument[], idMap: AstIdMap<Info & ParentInformation>): void {
	for(const [, info] of graph.vertices(false)) {
		const isDispatch = DfgVertex.isFunctionCall(info)
			&& (DfgVertex.hasOrigin(info, BuiltInProcName.S3Dispatch) || DfgVertex.hasOrigin(info, BuiltInProcName.S7Dispatch));
		if(!isDispatch || info.args.length > 0) {
			continue;
		}
		info.args = myArgs;
		/* dispatch evaluates the object to know its class, whatever the method it picks does with it */
		let dispatchesOn = dispatchesOnFirstParameter(info.id, idMap);
		for(const arg of myArgs) {
			if(arg !== EmptyArgument) {
				graph.addEdge(info.id, arg.nodeId, dispatchesOn ? EdgeType.Argument | EdgeType.Reads : EdgeType.Argument);
				dispatchesOn = false;
			}
		}
	}
}

/**
 * {@link Resolve.byNameAndType}, answered once for each environment, as many calls resolve the same names in the same few.
 * No environment may change as long as the function is kept.
 */
function resolveOncePerEnvironment(): typeof Resolve.byNameAndType {
	const known = new DefaultMap((environment: REnvironmentInformation) => new DefaultMap(
		(type: ReferenceType) => Identifier.memoize(name => Resolve.byNameAndType(name, environment, type))
	));
	return (name, environment, type) => name === undefined ? undefined : known.get(environment).get(type)(name);
}

/** Resolves `refs` (open reads of a nested definition or call) against `environment`; `onResolved` handles each resolved reference and says whether it should stay in the returned "still open" list. */
function resolveIngoingRefs(refs: readonly IdentifierReference[], environment: REnvironmentInformation, onResolved: (ingoing: IdentifierReference, resolved: readonly IdentifierReference[]) => boolean, method?: { readonly fn: NodeId, readonly graph: DataflowGraph }, resolve = Resolve.byNameAndType): IdentifierReference[] {
	const instance = refs.length === 0 || method?.graph.idMap === undefined ? undefined : instanceBindingsOfMethod(method.fn, method.graph, method.graph.idMap);
	return refs.filter(ingoing => {
		if(method !== undefined) {
			readRemovals(method.graph, ingoing.nodeId, ingoing.name, environment);
		}
		if(instance !== undefined && ingoing.name !== undefined && instance.includes(Identifier.getName(ingoing.name))) {
			return true;
		}
		const resolved = ingoing.name ? resolve(Identifier.boundAs(ingoing.name), environment, ingoing.type) : undefined;
		return resolved === undefined || onResolved(ingoing, resolved);
	});
}

/** Links the free variables of the functions defined in `graph` to their definitions in `outEnvironment`, the scope the functions were defined in. */
export function updateNestedFunctionClosures(graph: DataflowGraph, outEnvironment: REnvironmentInformation, openReads: IdentifierReference[]) {
	const open = new Set(openReads.map(r => r.nodeId));
	const settled = new Set<NodeId>();
	/* reads the scope binds before their closure exists, so they never reach past the scope */
	const bound = new Set<NodeId>();
	const superWrites = new DefaultMap<Identifier, NodeId[]>(() => []);
	/* what the closures read of each other is not linked yet */
	const readsByName = produceNameSharedIdMap(graph.verticesOfType(VertexType.FunctionDefinition).flatMap(([, { subflow }]) => subflow.in).toArray());
	for(const [, { subflow }] of graph.verticesOfType(VertexType.FunctionDefinition)) {
		for(const [target, name] of superAssignedTargets(graph, subflow.graph)) {
			superWrites.get(name).push(target);
		}
	}
	// track *all* function definitions, including those nested within, resolving their 'in' via the lowest scope (popped after this definition)
	for(const [fn, { subflow }] of graph.verticesOfType(VertexType.FunctionDefinition)) {
		const uses = subflow.in.length === 0 ? undefined : usesWithinBody(fn, graph, readsByName);
		const calls = callsWithinBody(fn, uses, graph);
		subflow.in = resolveIngoingRefs(subflow.in, outEnvironment, (ingoing, found) => {
			/* a binding the body makes only after every call of the closure is not one any call sees */
			const resolved = calls === undefined ? found : found.filter(ref => !calls.every(call => ProgramOrder.boundLaterInBody(ref.nodeId, call, graph)));
			if(!AmbientStateName.is(ingoing.name) && (boundInScopeAt(fn, ingoing.name, outEnvironment.level, graph)
				|| (uses !== undefined && surelyBound(found.filter(ref => uses.every(use => runsAtExit(use, graph) || ProgramOrder.boundLaterInBody(use, ref.nodeId, graph))))))) {
				bound.add(ingoing.nodeId);
			}
			if(resolved.length === 0) {
				return !bound.has(ingoing.nodeId);
			}
			const writes = superWrites.get(ingoing.name as Identifier);
			for(const ref of resolved) {
				graph.addEdge(ingoing.nodeId, ref.nodeId, EdgeType.Reads);
			}
			for(const write of writes) {
				if(write !== ingoing.nodeId) {
					graph.addEdge(ingoing.nodeId, write, EdgeType.Reads);
				}
			}
			const allBuiltIn = resolved.every(ref => isReferenceType(ref.type, ReferenceType.BuiltInConstant | ReferenceType.BuiltInFunction));
			const allClosureWrites = resolved.every(ref => writes.includes(ref.nodeId));
			if(allBuiltIn && resolved.length > 0 && !allClosureWrites) {
				settled.add(ingoing.nodeId);
			}
			/* the state of the session (options, files, the working directory) is what it is where the function is called, so it stays open for its calls */
			return allBuiltIn || !bound.has(ingoing.nodeId);
		}, { fn, graph });
		for(const ref of subflow.in) {
			if(ref.name !== undefined && !settled.has(ref.nodeId) && !bound.has(ref.nodeId) && !open.has(ref.nodeId)) {
				open.add(ref.nodeId);
				openReads.push(ref);
			}
		}
		for(const [target, name] of superAssignedTargets(graph, subflow.graph)) {
			for(const { nodeId } of Resolve.byNameAndType(name, outEnvironment, ReferenceType.Variable) ?? []) {
				if(nodeId !== target && !NodeId.isBuiltIn(nodeId)) {
					graph.addEdge(target, nodeId, EdgeType.Reads);
				}
			}
		}
	}
	if(bound.size > 0) {
		const kept = openReads.filter(r => !bound.has(r.nodeId));
		openReads.length = 0;
		openReads.push(...kept);
	}
}

/** What in the body around it runs the closure defined at `fn` first, `undefined` if no statement of that body binds it: what reads the variable bound, or what runs the closure reading it. If there is nothing, it runs only once the body is done. */
function usesWithinBody(fn: NodeId, graph: DataflowGraph, readsByName: NameIdMap, seen = new Set<NodeId>()): NodeId[] | undefined {
	const idMap = graph.idMap;
	const assignment = idMap?.get(idMap.get(fn)?.info.parent ?? '');
	if(idMap === undefined || !RBinaryOp.is(assignment) || assignment.rhs.info.id !== fn || !RSymbol.is(assignment.lhs) || !RExpressionList.is(idMap.get(assignment.info.parent ?? ''))
		|| !DfgVertex.hasOrigin(graph.getVertex(assignment.info.id), BuiltInProcName.Assignment)) {
		return undefined;
	}
	const body = RNode.strictlyEnclosingFunction(fn, idMap);
	seen.add(fn);
	const reads = readsByName.get(assignment.lhs.content).map(r => r.nodeId);
	return uniqueArray(Dataflow.sourcesOf(graph, assignment.lhs.info.id, EdgeType.Reads).concat(reads)).flatMap(read => {
		const reader = body === undefined ? undefined : outermostClosureOf(read, body, idMap);
		return reader === undefined ? [read] : seen.has(reader) ? [] : usesWithinBody(reader, graph, readsByName, seen) ?? [reader];
	});
}

/** The {@link usesWithinBody|uses} of the closure defined at `fn` if each calls it, `undefined` if it may escape or the body may reach it in ways flowR does not see. */
function callsWithinBody(fn: NodeId, uses: NodeId[] | undefined, graph: DataflowGraph): NodeId[] | undefined {
	return graph.unknownSideEffects.size === 0 && uses?.length && uses.every(u => DfgVertex.isFunctionCall(graph.getVertex(u)) && Dataflow.hasEdge(graph, u, fn, EdgeType.Calls)) ? uses : undefined;
}

/** Whether `id` is part of what an exit hook runs. */
function runsAtExit(id: NodeId, graph: DataflowGraph): boolean {
	const idMap = graph.idMap;
	return idMap !== undefined && RNode.iterateParents(idMap.get(id), idMap).some(p => DfgVertex.hasOrigin(graph.getVertex(p.info.id), BuiltInProcName.RegisterHook));
}

/** Whether the frame of the scope at `level` surely binds `name` when the closure defined at `fn` is created. */
function boundInScopeAt(fn: NodeId, name: Identifier | undefined, level: number, graph: DataflowGraph): boolean {
	let environment = graph.getVertex(fn)?.environment;
	while(environment !== undefined && environment.level > level) {
		environment = REnvironment.popLocal(environment);
	}
	return name !== undefined && environment?.level === level && surelyBound(environment.current.boundForSuper(Identifier.getName(name)) ?? []);
}

/** Whether an enclosing scope binds the name of a call within a closure before the closure exists, see {@link boundBeforeClosure}: then the call reaches only what its reads do, and never looks further out, whatever the end of the script binds there. */
export function callBoundInScope(call: NodeId, graph: DataflowGraph): boolean {
	return !graph.isRoot(call) && Dataflow.nameReadsOf(call, graph).some(r => boundBeforeClosure(r, call, graph));
}

/** Whether the local definition `def` is made before the closure holding the read `read` is created, on every way there: `h <- function() 2; g <- function() h()` binds `h` in the scope before `g` exists, so no call of `g` looks past the scope for it. */
function boundBeforeClosure(def: NodeId, read: NodeId, graph: DataflowGraph): boolean {
	const idMap = graph.idMap;
	const node = idMap?.get(def);
	const assignment = node?.info.parent === undefined ? undefined : idMap?.get(node.info.parent);
	const block = assignment?.info.parent === undefined ? undefined : idMap?.get(assignment.info.parent);
	if(idMap === undefined || assignment === undefined || !RExpressionList.is(block)
		|| !DfgVertex.hasOrigin(graph.getVertex(assignment.info.id), BuiltInProcName.Assignment)) {
		return false;
	}
	const statement = [idMap.get(read), ...RNode.iterateParents(idMap.get(read), idMap)].find(p => p?.info.parent === block.info.id);
	return statement !== undefined && statement.info.index > assignment.info.index
		&& RNode.findEnclosing(read, idMap, RFunctionDefinition.is) !== RNode.findEnclosing(statement.info.id, idMap, RFunctionDefinition.is);
}

function* superAssignedTargets(graph: DataflowGraph, nodes: Iterable<NodeId>): Generator<[NodeId, Identifier]> {
	for(const nodeId of nodes) {
		if(!Dataflow.superAssigns(graph, nodeId)) {
			continue;
		}
		for(const target of Dataflow.targetsOf(graph, nodeId, EdgeType.Returns)) {
			const node = graph.idMap?.get(target);
			if(DfgVertex.isVariableDefinition(graph.getVertex(target)) && RSymbol.is(node)) {
				yield [target, node.content];
			}
		}
	}
}

/** What one walk over the environments the analyzed code populates yields, see {@link namesShadowingBuiltIns}. */
interface NamesOfInterest {
	/** the names the code binds itself, so a call within a body may land on one of them */
	readonly shadowing: ReadonlySet<BrandedIdentifier>
	/** the generic halves of every `<generic>.<class>` the code binds, so a dispatch on one may reach a method */
	readonly generics:  ReadonlySet<BrandedIdentifier>
}

/** The names the analyzed code binds that a built-in also goes by, so a call that resolved to only that built-in may still land on one of them: a body looks its callee up when it runs, not when it is written. */
function namesShadowingBuiltIns(environment: REnvironmentInformation, graph: DataflowGraph): NamesOfInterest {
	const shadowing = new Set<BrandedIdentifier>();
	const generics = new Set<BrandedIdentifier>();
	for(const env of REnvironment.frames(environment.current)) {
		/* an attached package may shadow a built-in a function body bound to before it was attached; its keys suffice, building the definitions of every export would be costly */
		if(env.t === EnvType.Namespace) {
			for(const identifier of env.memory.keys()) {
				shadowing.add(Identifier.getName(identifier));
			}
			continue;
		}
		for(const [identifier, definitions] of env.memory) {
			if(!definitions.every(d => NodeId.isBuiltIn(d.nodeId))) {
				shadowing.add(Identifier.getName(identifier));
				addS3GenericsOfMethod(Identifier.getName(identifier), generics);
			}
		}
	}
	/* a method a function binds in its own frame is seen by the dispatches within it */
	for(const [id] of graph.verticesOfType(VertexType.VariableDefinition)) {
		const name = graph.isRoot(id) ? undefined : NodeId.recoverBareName(id, graph.idMap);
		if(name !== undefined) {
			addS3GenericsOfMethod(name, generics);
		}
	}
	return { shadowing, generics };
}

/** What the signature database says about a name, asked once per name for a pass instead of once per call. */
type DatabaseInfoOf = (name: Identifier) => ReturnType<FlowrAnalyzerContext['functionInfo']>;

function fnPropsOf(name: Identifier, environment: REnvironmentInformation, infoOf: DatabaseInfoOf) {
	return queryFnProps(name, { environment }) ?? infoOf(name);
}

/** Whether `name` resolves to a built-in that dispatches, so the methods the code writes for it are reachable. */
function dispatchesOnClass(name: Identifier, environment: REnvironmentInformation, infoOf: DatabaseInfoOf): boolean {
	/* a generic only the signature database knows (`toString`) dispatches as well */
	const props = fnPropsOf(name, environment, infoOf);
	return props === undefined ? Resolve.byNameAndType(name, environment, ReferenceType.Function) === undefined : CallProps.hasAny(props, CallProp.Generic);
}

/** Links `call` to the S3 methods the analyzed code binds as `<name>.<class>`, returning their definition vertices and the dispatched objects. */
function linkOwnS3Methods(call: DataflowGraphVertexFunctionCall, name: Identifier, graph: DataflowGraph, environment: REnvironmentInformation, statement: RNode<ParentInformation> | undefined, ctx: FlowrAnalyzerContext, infoOf: DatabaseInfoOf): { readonly methods: readonly NodeId[], readonly objects?: readonly NodeId[] } {
	const defs = s3MethodPrefixesOf(name).flatMap(prefix => Resolve.byNameAndType(prefix, environment, ReferenceType.S3MethodPrefix) ?? [])
		.filter(d => !NodeId.isBuiltIn(d.nodeId) && !ProgramOrder.definedLater(d.nodeId, statement, graph));
	if(defs.length === 0) {
		return { methods: [] };
	}
	const dispatched = dispatchedS3Methods(call, name, defs, graph, environment, statement, ctx, infoOf);
	const chosen = dispatched?.methods ?? defs;
	for(const def of chosen) {
		/* the dispatch looks the method up by name, just like a call written out would */
		graph.addEdge(call.id, def.nodeId, EdgeType.Reads);
	}
	return { methods: linkedFunctionIds(new Set(chosen.map(d => d.nodeId)), graph), objects: dispatched?.objects };
}

/** The arguments the S3 dispatch of a call of a built-in generic looks at the class of, `undefined` if they are not clear. */
function dispatchedArgumentsOf(call: DataflowGraphVertexFunctionCall, node: RNode<ParentInformation> | undefined, name: Identifier, graph: DataflowGraph, environment: REnvironmentInformation, ctx: FlowrAnalyzerContext, infoOf: DatabaseInfoOf): NodeId[] | undefined {
	const args = call.args.filter(a => a !== EmptyArgument);
	if(groupGenericOf(Identifier.getName(name)) !== undefined && call.args.length > 1) {
		/* a group generic of two operands dispatches on the class of either */
		return call.args.length === 2 && args.length === 2 ? args.map(a => a.nodeId) : undefined;
	}
	const first = args[0];
	if(!RFunctionCall.is(node)) {
		return undefined;
	}
	const formals = FunctionSemantics.call.match.formalsOf(node, graph, ctx);
	const bound = formals === undefined || formals[0] === DotsParameterName ? undefined : FunctionSemantics.call.match.toSpec(call.args, Object.fromEntries(formals.map(f => [f, f]))).get(formals[0]);
	if(call.args.length > 1 && bound?.length !== 1) {
		return undefined;
	}
	/* a closure dispatches on what binds its first formal, a primitive (or anything else) may on the first argument given */
	const props = fnPropsOf(name, environment, infoOf);
	const closure = bound !== undefined && props !== undefined && !CallProps.hasAny(props, CallProp.Primitive);
	return uniqueArray(closure ? bound : [first.nodeId, ...bound ?? []]);
}

/** The `methods` a call dispatches to per known class of its dispatch object (then `default`), stopping for a top-level call at one surely bound before it unless a method may `NextMethod()`, with the objects dispatched on; without methods if a class is unknown, `undefined` if the objects are. */
function dispatchedS3Methods(call: DataflowGraphVertexFunctionCall, name: Identifier, methods: readonly IdentifierDefinition[], graph: DataflowGraph, environment: REnvironmentInformation, statement: RNode<ParentInformation> | undefined, ctx: FlowrAnalyzerContext, infoOf: DatabaseInfoOf): { readonly methods?: IdentifierDefinition[], readonly objects: readonly NodeId[] } | undefined {
	const node = graph.idMap?.get(call.id);
	const first = call.args[0];
	if(graph.idMap === undefined || first === EmptyArgument || first === undefined) {
		return undefined;
	}
	const dispatched = dispatchedArgumentsOf(call, node, name, graph, environment, ctx, infoOf);
	if(dispatched === undefined) {
		return undefined;
	}
	const perArgument = dispatched.map(a => s3DispatchClassesOf(a, { graph, idMap: graph.idMap as AstIdMap, ctx }));
	if(!perArgument.every(isNotUndefined)) {
		return { objects: dispatched };
	}
	const classes = perArgument.flat();
	const prefixes = s3MethodPrefixesOf(name);
	function pick(stopAt: RNode<ParentInformation> | undefined) {
		const picked = new Set<IdentifierDefinition>();
		for(const cls of classes) {
			for(const c of [...cls, 'default']) {
				const found = methods.filter(m => m.name === undefined || prefixes.some(p => Identifier.getName(m.name as Identifier) === `${p}.${c}`));
				for(const m of found) {
					picked.add(m);
				}
				if(stopAt !== undefined && found.some(m => m.name !== undefined && m.cds === undefined && ProgramOrder.offset(m.nodeId, stopAt, graph) < 0)) {
					break;
				}
			}
		}
		return picked;
	}
	const picked = pick(statement);
	const callsNext = linkedFunctionIds(new Set([...picked].map(d => d.nodeId)), graph).some(d => callsNextMethod(d, graph));
	/* a next method continues along the class vector past where the dispatch stops */
	return { methods: [...callsNext ? pick(undefined) : picked], objects: dispatched };
}

/** The definitions `ingoing` resolves to, without those binding only methods the dispatch reading them rules out. */
function withoutExcludedMethods(ingoing: IdentifierReference, resolved: readonly IdentifierReference[], graph: DataflowGraph, methodsOf = (definition: NodeId) => linkedFunctionIds(new Set([definition]), graph)): readonly IdentifierReference[] {
	const excludes = (graph.getVertex(ingoing.nodeId) as Partial<DataflowGraphVertexFunctionCall> | undefined)?.ruledOut;
	if(excludes === undefined) {
		return resolved;
	}
	return resolved.filter(d => {
		const methods = methodsOf(d.nodeId);
		return methods.length === 0 || methods.some(m => !excludes.includes(m));
	});
}

const NextMethodId = NodeId.toBuiltIn('NextMethod');

/** The object an S3 dispatch of a generic's body reads: the one `UseMethod("f", y)` names, else the first argument the generic is handed. */
function dispatchedObjectOf(vertex: DataflowGraphVertexFunctionCall, graph: DataflowGraph): NodeId | undefined {
	const call = graph.idMap === undefined ? undefined : graph.idMap.get(RNode.findEnclosing(vertex.id, graph.idMap, RFunctionCall.is) ?? '');
	/* `UseMethod("f", y)` dispatches on `y`, while `NextMethod` dispatches on the class vector of the method it is in */
	if(RFunctionCall.is(call) && call.arguments.length > 1 && Dataflow.hasEdge(graph, call.info.id, NodeId.toBuiltIn('UseMethod'), EdgeType.Calls)) {
		const object = FunctionSemantics.call.match.toSpec(convertFnArguments(call.arguments), { generic: 'generic', object: 'object' }).get('object');
		return object?.length === 1 ? object[0] : undefined;
	}
	const first = vertex.args[0];
	if(first === undefined || first === EmptyArgument || !Dataflow.hasEdge(graph, vertex.id, first.nodeId, EdgeType.Reads)) {
		return undefined;
	}
	/* the dispatch sees the value the parameter holds then, which a body binding it anew (`class(x) <- "b"`) changes */
	const fn = graph.getVertex(graph.idMap === undefined ? '' : RNode.strictlyEnclosingFunction(vertex.id, graph.idMap) ?? '');
	const name = NodeId.recoverBareName(first.nodeId, graph.idMap);
	const rebound = DfgVertex.isFunctionDefinition(fn) && fn.subflow.graph.values().some(id => id !== first.nodeId && DfgVertex.isVariableDefinition(graph.getVertex(id)) && NodeId.recoverBareName(id, graph.idMap) === name);
	return rebound ? undefined : first.nodeId;
}

/** What the dispatch of `vertex` among `targets` rules out, S3 on the objects `s3Objects` and S4 on the classes of its arguments. */
function narrowedDispatchOf(narrower: DispatchNarrower, vertex: DataflowGraphVertexFunctionCall, s3Objects: readonly NodeId[] | undefined, targets: ReadonlySet<NodeId>, definedLater: (definition: NodeId) => boolean, info?: ClassFlowInfo): NarrowedDispatch | undefined {
	const name = Identifier.getName(vertex.name);
	const s3 = s3Objects === undefined ? undefined : narrower.s3(s3Objects, s3MethodPrefixesOf(vertex.name), targets, info);
	const s4 = narrower.reachesS4Method(targets) ? narrower.s4(vertex, name, targets, definedLater, info) : undefined;
	if(s3 === undefined || s4 === undefined) {
		return s3 ?? s4;
	}
	return { excluded: s3.excluded.union(s4.excluded), next: new Map([...s3.next, ...s4.next]), reads: s4.reads };
}

/** Links each next-method call to what it may run: the methods `next` names for the method it is in, and the methods those run in turn, or else every target of the dispatching call. */
function linkNextMethods(graph: DataflowGraph, collected: ReadonlyMap<NodeId, NodeId>, targets: ReadonlySet<NodeId>, next: NextMethods | undefined): void {
	const todo = [...collected];
	const visited = new Set(collected.values());
	for(let item = todo.pop(); item !== undefined; item = todo.pop()) {
		const [call, owner] = item;
		const runs = next?.get(owner);
		if(runs === undefined) {
			for(const target of targets) {
				const targetVertex = graph.getVertex(target);
				if(DfgVertex.isUse(targetVertex)) {
					graph.addEdge(call, target, EdgeType.Reads);
				} else if(DfgVertex.isFunctionDefinition(targetVertex)) {
					graph.addEdge(call, target, EdgeType.Calls);
				}
			}
			continue;
		}
		for(const method of runs) {
			const vertex = graph.getVertex(method);
			if(!DfgVertex.isFunctionDefinition(vertex)) {
				continue;
			}
			graph.addEdge(call, method, EdgeType.Calls);
			if(!visited.has(method)) {
				visited.add(method);
				for(const [inner, v] of Dataflow.callsIn(vertex, graph)) {
					if(DfgVertex.hasOrigin(v, BuiltInProcName.S3DispatchNext)) {
						todo.push([inner, method]);
					}
				}
			}
		}
	}
}

/** A function called directly rather than by a dispatch has no dispatch to continue, so a `NextMethod("f")` within it dispatches the generic it names on the class of the first argument, running the methods after its own. */
function linkNamedNextMethods(graph: DataflowGraph, fn: NodeId, nextCalls: readonly NodeId[], environment: REnvironmentInformation, narrower: DispatchNarrower, ctx: FlowrAnalyzerContext): void {
	const definition = graph.idMap?.get(fn);
	const first = RFunctionDefinition.is(definition) ? definition.parameters[0]?.name.info.id : undefined;
	for(const next of nextCalls) {
		const node = graph.idMap?.get(next);
		if(!RFunctionCall.is(node)) {
			continue;
		}
		const generic = FunctionSemantics.call.match.toSpec(convertFnArguments(node.arguments), { generic: 'generic', object: 'object', '...': '...' }).get('generic')?.[0];
		const names = generic === undefined ? [] : NodeValue.knownStringsOf(generic, { graph, idMap: graph.idMap, environment, ctx });
		const methods = names.flatMap(n => Resolve.byNameAndType(n, environment, ReferenceType.S3MethodPrefix) ?? []).filter(d => !NodeId.isBuiltIn(d.nodeId));
		const targets = new Set(linkedFunctionIds(new Set(methods.map(m => m.nodeId)), graph));
		const narrowed = first === undefined || targets.size === 0 ? undefined : narrower.s3([first], names, targets);
		linkNextMethods(graph, new Map([[next, fn]]), targets, narrowed?.next);
	}
}

/** Per context of the dispatch `dispatch` running the method `owner`, the methods the next-method call `next` within it reaches that it cannot run there: those not after `owner` in the class vectors of that context. */
function nextMethodsPerCall(next: NodeId, owner: NodeId, dispatch: NodeId, contexts: readonly DispatchContext[], collected: ReadonlyMap<NodeId, NodeId>, graph: DataflowGraph): CallRuledOut[] | undefined {
	const reached = Dataflow.targetsOf(graph, next, EdgeType.Calls).filter(t => DfgVertex.isFunctionDefinition(graph.getVertex(t)));
	const within = ruledOutPerCall(contexts, narrowed => {
		const runs = narrowed?.next.get(owner);
		return runs === undefined ? [] : reached.filter(r => !runs.includes(r));
	});
	const runsOf = (method: NodeId, seen: ReadonlySet<NodeId>): CallRuledOut[] => [{ call: dispatch, methods: [], within },
		...collected.entries().filter(([n, m]) => !seen.has(m) && Dataflow.hasEdge(graph, n, method, EdgeType.Calls))
			.map(([n, m]) => ({ call: n, methods: [], within: runsOf(m, new Set([...seen, m])) }))];
	return within === undefined ? undefined : runsOf(owner, new Set([owner]));
}

/** the processors of calls that run their R code as it is, handing on what they get */
const RunsPlainCode: ReadonlySet<BuiltInProcName | undefined> = new Set([BuiltInProcName.Default, BuiltInProcName.DefaultReadAllArgs, BuiltInProcName.Apply]);

/** The internal generics and the S3 groups, which R code may dispatch to on whatever it is handed, without naming them as a call the signature database records (`x[i]`). */
const DispatchedInternally: readonly BrandedIdentifier[] = [...InternalGenerics, ...S3Groups];

/** The group generics and members which R code dispatches to only by name, never by an operator. */
const CalledByName: ReadonlySet<BrandedIdentifier> = new Set(['Math', 'Summary', 'Complex'].flatMap(group => [group, ...s3GroupGenericMembers(group) ?? []]));

/** those of {@link CalledByName} that running a function of the base packages may call */
const MembersRun: ReadonlyMap<BrandedIdentifier, readonly BrandedIdentifier[]> = new Map(Object.entries(RS3Generics.runsMembers).flatMap(([members, names]) => {
	const run = members === '' ? [] : members.split(' ').flatMap(s3MethodPrefixesOf);
	return names.map(name => [name, run] as const);
}));

/** every generic {@link genericsRunWithin} may name for a built-in the configuration states nothing for */
const RunWithinUnstated: ReadonlySet<BrandedIdentifier> = new Set([...RGenerics, ...S3Groups]);

/** Whether the `call` may hand on an object a method may get: a constant (`structure(1, class = "a")`) has no class. */
function handsObjects(call: DataflowGraphVertexFunctionCall, idMap: AstIdMap | undefined): boolean {
	return call.args.some(a => a !== EmptyArgument && !RConstant.is(RArgument.valueOf(idMap?.get(a.nodeId))));
}

/**
 * The generics a call of the built-in `name` may run on what it is handed besides its own: those the configuration states
 * (`nrow(x)` asks `dim(x)`), else for a function of R code (`median`, `head`) every internal one as well as those its code
 * calls, also through default methods. Of those {@link CalledByName}, base functions only run {@link MembersRun}.
 */
function genericsRunWithin(name: Identifier, ctx: ReadOnlyFlowrAnalyzerContext, callees: CalleesOf): readonly string[] {
	const builtIn = ctx.env.builtInFunctionOf(name);
	const stated = builtIn?.config?.dispatches;
	/* what the configuration states it dispatches to is all, a processor of its own models what the call does (`setMethod`), and a primitive runs no R code */
	if(stated !== undefined || (builtIn !== undefined && !RunsPlainCode.has(builtIn.processorName)) || RPrimitives.has(String(Identifier.getName(name)))) {
		return stated ?? [];
	}
	const called = callees(name)?.filter(c => RGenerics.has(c));
	const pkg = packageOfFunction(name, ctx);
	const run = pkg !== undefined && isBaseRPackage(pkg) ? MembersRun.get(Identifier.getName(name)) : undefined;
	/* a name flowR knows nothing of is no built-in */
	if(called === undefined && builtIn === undefined && run === undefined) {
		return [];
	}
	const generic = RGenerics.has(Identifier.getName(name)) ? [Identifier.getName(name)] : [];
	const viaDefaults = [...generic, ...called ?? []].flatMap(g => callees(Identifier.make(`${g}.default`))?.filter(c => RGenerics.has(c)) ?? []);
	return uniqueArray([...DispatchedInternally, ...called ?? [], ...viaDefaults].map(String)).filter(g => run === undefined || !CalledByName.has(g) || run.includes(g));
}

/** What the R code of a package function calls, asked once per name for a pass: the default method of a generic is asked for with every function calling the generic. */
type CalleesOf = (name: Identifier) => readonly BrandedIdentifier[] | undefined;

/**
 * Update the closure links of all nested function calls, done once at the end of the script.
 * @lintIgnore vertex-has-origin
 */
export function updateNestedFunctionCalls(graph: DataflowGraph, outEnvironment: REnvironmentInformation, ctx: FlowrAnalyzerContext) {
	/* linking changes the graph after nearly every call it resolves, so the walks are not worth sharing */
	graph.withoutSharedTargetWalks(() => linkNestedFunctionCalls(graph, outEnvironment, ctx));
}

function linkNestedFunctionCalls(graph: DataflowGraph, outEnvironment: REnvironmentInformation, ctx: FlowrAnalyzerContext): void {
	const { shadowing, generics } = namesShadowingBuiltIns(outEnvironment, graph);
	let rootDefinitions: DefaultMap<BrandedIdentifier, NodeId[]> | undefined;
	/* what is named like a method of the generic, by its name */
	const definitionsOfMethods = Identifier.memoize(generic => {
		const prefixes = s3MethodPrefixesOf(generic).map(p => `${p}.`);
		return (rootDefinitions ??= Dataflow.definitionsByName(graph)).entries().filter(([defined]) => prefixes.some(p => defined.startsWith(p))).map(([, ids]) => new Set(ids)).toArray();
	});
	const calls = graph.verticesOfType(VertexType.FunctionCall).toArray();
	const nested = calls.filter(([id]) => !graph.isRoot(id));
	/* the calls that wait for the parameters they call through to be bound, and whether a call was linked since they began to */
	let waiting: typeof calls = [];
	let linked = false;
	const lifted: [NodeId, IdentifierReference, NodeId][] = [];
	const openReadsOf = new Map<NodeId, readonly IdentifierReference[]>();
	const runIn = functionsRunIn(graph);
	const uncalledOf = new Map<NodeId, ReturnType<typeof readsOfUncalledClosures>>();
	/* the functions the name of a nested call stands for at the calls of the function it is in, as far as the end of the script binds it to others */
	const boundWhereCalled = new Map<NodeId, Set<NodeId>>();
	const handingOnDots: [readonly FunctionArgument[], readonly RParameter<ParentInformation>[]][] = [];
	const enclosingOf = memoize((id: NodeId) => graph.idMap === undefined ? undefined : RNode.strictlyEnclosingFunction(id, graph.idMap));
	const runsOnceAt = memoize((id: NodeId) => ProgramOrder.runsOnceAt(id, graph));
	const callerFrames = new CallerFrameLinks(graph);
	const resolve = resolveOncePerEnvironment();
	const databaseInfoOf = Identifier.memoize(name => ctx.functionInfo(name));
	/* the generics a built-in dispatches to on its own whose methods the code binds */
	const callees = Identifier.memoize(name => fnEntry(name, ctx).entry?.callees);
	const runWithin = Identifier.memoize(name => genericsRunWithin(name, ctx, callees));
	const bound = (g: BrandedIdentifier) => generics.has(g) || shadowing.has(g);
	/* unless the code binds one of the generics a built-in runs on its own, only what the configuration states is left to ask, which spares the signature database */
	const bindsRunWithin = RunWithinUnstated.values().some(bound);
	const internalOf = Identifier.memoize(name => (bindsRunWithin ? runWithin(name) : ctx.env.builtInFunctionOf(name)?.config?.dispatches ?? []).filter(bound));
	const environmentAt = memoize((id: NodeId) => {
		const vertex = graph.getVertex(id) as DataflowGraphVertexFunctionCall;
		if(vertex.environment === undefined && vertex.methodsAt !== undefined && vertex.cds?.some(cd => ControlDependency.isIterated(cd, graph.idMap))) {
			/* a loop may meet a later binding as well */
			return REnvironment.append(outEnvironment, vertex.methodsAt);
		}
		const environment = vertex.environment ?? vertex.methodsAt;
		return environment ? REnvironment.overwrite(outEnvironment, environment) : outEnvironment;
	});
	const frameEnvironmentOf = memoize((fn: NodeId) => {
		const frame = graph.getVertex(fn);
		return DfgVertex.isFunctionDefinition(frame) ? REnvironment.overwrite(outEnvironment, frame.subflow.environment) : undefined;
	});
	const methodsIn = internalGenericMethodsPerEnvironment(graph);
	const narrower = new DispatchNarrower(graph, ctx);
	/* the bindings of names we cannot tell that run, i.e. those at the top or in a function the code calls */
	const unknownMethodsAt = (REnvironment.findBuiltIn(outEnvironment.current).unknownMethodsAt ?? []).filter(at => {
		const fn = enclosingOf(at);
		return fn === undefined || graph.edgesTo(fn).values().some(e => DfEdge.includesType(e, EdgeType.Calls));
	});
	/* the calls that may run a method bound by a name we cannot tell */
	const runsUnknownMethod = new Set<NodeId>();
	/* per function, the `NextMethod` calls of its body */
	const namedNextCalls = new Map<NodeId, NodeId[]>();
	for(const [id, vertex] of calls) {
		const fn = DfgVertex.hasOrigin(vertex, BuiltInProcName.S3DispatchNext) && Dataflow.hasEdge(graph, id, NextMethodId, EdgeType.Calls) ? enclosingOf(id) : undefined;
		if(fn !== undefined) {
			getOrSet(namedNextCalls, fn, () => []).push(id);
		}
	}
	const nextCallsIn = memoize((fn: DataflowGraphVertexFunctionDefinition) => [...Dataflow.callsIn(fn, graph)].filter(([, call]) => DfgVertex.hasOrigin(call, BuiltInProcName.S3DispatchNext)).map(([next]) => next));
	const shadowedLookups = new Set<NodeId>();
	/* the dispatches, decided once the calls they may reach are linked */
	const deferred = new Set<NodeId>();
	let dispatching: typeof calls = [];
	/* per next-method call, what it rules out per context of the dispatches running the method it is in */
	const nextRuledOut = new Map<NodeId, CallRuledOut[]>();
	for(let i = 0; ; i++) {
		if(i === calls.length) {
			/* a call linked since binds parameters, which may be what a waiting call calls, so they try again until nothing changes */
			if(linked && waiting.length > 0) {
				calls.push(...waiting);
				waiting = [];
			} else if(dispatching.length > 0) {
				calls.push(...dispatching);
				dispatching = [];
			} else {
				linkLiftedReads(graph, lifted, topLevelCallsRunning(graph, enclosingOf), outEnvironment, environmentAt, runsOnceAt, resolve);
				/* nothing links while looking for what is missing, so the walks are shared */
				const resolver = new LinkedFunctionResolver(graph);
				for(const call of nested) {
					if(missesTargets(call[0], graph, resolver, boundWhereCalled)) {
						calls.push(call);
					}
				}
				if(i === calls.length) {
					break;
				}
			}
			linked = false;
		}
		ctx.progress?.(AnalysisPhase.Linking, { done: i, total: calls.length });
		const [id, vertex] = calls[i];
		const { onlyBuiltin, name, args, origin } = vertex;
		if(name === undefined) {
			continue;
		}
		if(isComputedLookup(vertex, graph)) {
			/* the parameters the name reads are bound only once the calls handing them down are linked */
			/* a function of the program may shadow the lookup, so link it below as well, once, as that lets the lookups waiting try again */
			const shadowed = origin.includes(BuiltInProcName.Function) && !shadowedLookups.has(id);
			if(!linkComputedLookup(graph, vertex, environmentAt(id), ctx, runsOnceAt(id))) {
				waiting.push(calls[i]);
			} else if(!shadowed) {
				linked = true;
			}
			if(!shadowed) {
				continue;
			}
			shadowedLookups.add(id);
		}
		/* a method the code binds by a name we cannot tell may be one the call dispatches to, a function nothing resolves is just one we cannot see */
		if(unknownMethodsAt.some(at => !ProgramOrder.definedLater(at, ProgramOrder.runsWithin(id, graph), graph)) && ((handsObjects(vertex, graph.idMap) && runWithin(name).length > 0) || CallProps.hasAny(fnPropsOf(name, environmentAt(id), databaseInfoOf), CallProp.Generic))) {
			runsUnknownMethod.add(id);
		}
		/* the code writes a `<name>.<class>`, so a built-in `name` that dispatches may reach it */
		const mayDispatch = vertex.methodsAt !== undefined || s3MethodPrefixesOf(name).some(p => generics.has(p));
		/* a `setMethod("Arith", ...)` claims every member of the S4 group, so a built-in member may reach its methods */
		const s4Groups = s4GroupGenericsOf(Identifier.getName(name)).filter(g => shadowing.has(g));
		const internal = handsObjects(vertex, graph.idMap) ? internalOf(name) : [];
		if(onlyBuiltin && !mayDispatch && s4Groups.length === 0 && internal.length === 0 && !(!graph.isRoot(id) && shadowing.has(Identifier.getName(name)))) {
			continue;
		}

		const effectiveEnvironment = environmentAt(id);
		/* a call the program runs once, at the top and outside any loop, cannot see what is defined after it */
		const definedLater = (definition: NodeId) => ProgramOrder.definedLater(definition, runsOnceAt(id), graph) || ProgramOrder.boundLaterInBody(definition, id, graph);

		/* the dispatch is decided anew, from every method the name may reach */
		delete (vertex as Partial<Writable<typeof vertex>>).ruledOut;
		delete (vertex as Partial<Writable<typeof vertex>>).ruledOutAt;
		const targets = new Set(callBoundInScope(id, graph) ? linkedFunctionIds(new Set(Dataflow.nameReadsOf(id, graph)), graph) : Dataflow.callTargetsOf(id, graph, effectiveEnvironment));
		for(const t of boundWhereCalled.get(id) ?? []) {
			targets.add(t);
		}
		if(!targets.values().some(t => NodeId.isBuiltIn(t) || DfgVertex.isFunctionDefinition(graph.getVertex(t)))) {
			for(const t of functionsHeldByCallee(id, graph, effectiveEnvironment, ctx)) {
				targets.add(t);
			}
		}
		/* a dispatch depends on the classes of its arguments, so it waits for the value flow to be linked */
		const dispatches = origin.includes(BuiltInProcName.S3Dispatch) || narrower.reachesS4Method(targets) || mayDispatch && dispatchesOnClass(name, effectiveEnvironment, databaseInfoOf);
		if(dispatches && !deferred.has(id)) {
			deferred.add(id);
			dispatching.push(calls[i]);
			continue;
		}
		/* a call of a parameter sees what it is bound to only once the calls handing it down are linked */
		if(targets.size > 0 && targets.values().every(t => !NodeId.isBuiltIn(t) && DfgVertex.isVariableDefinition(graph.getVertex(t)))) {
			waiting.push(calls[i]);
			continue;
		}
		/* per next-method call, the method it is in */
		const collectedNextMethods = new Map<NodeId, NodeId>();
		let treatAsS3 = origin.includes(BuiltInProcName.S3Dispatch);
		for(const group of s4Groups) {
			const methods = Resolve.byNameAndType(group, effectiveEnvironment, ReferenceType.Function)?.filter(d => !NodeId.isBuiltIn(d.nodeId) && !definedLater(d.nodeId)) ?? [];
			for(const method of methods) {
				graph.addEdge(id, method.nodeId, EdgeType.Reads);
			}
			for(const t of linkedFunctionIds(new Set(methods.map(m => m.nodeId)), graph)) {
				targets.add(t);
			}
		}
		const object = treatAsS3 ? dispatchedObjectOf(vertex, graph) : undefined;
		let s3Objects: readonly NodeId[] | undefined = object === undefined ? undefined : [object];
		/* a built-in keeps no environment, but the frame of the function it is in may bind methods */
		function methodEnvironment() {
			const fn = (vertex.environment ?? vertex.methodsAt) === undefined ? enclosingOf(id) : undefined;
			return (fn === undefined ? undefined : frameEnvironmentOf(fn)) ?? effectiveEnvironment;
		}
		if(mayDispatch && !treatAsS3 && dispatchesOnClass(name, effectiveEnvironment, databaseInfoOf)) {
			const own = linkOwnS3Methods(vertex, name, graph, methodEnvironment(), runsOnceAt(id), ctx, databaseInfoOf);
			for(const m of own.methods) {
				targets.add(m);
			}
			s3Objects = own.objects;
			treatAsS3 = true;
		}
		if(treatAsS3 && !graph.isRoot(id)) {
			/* a body dispatches where it is called, which may see a method the end of the script has replaced, or one a function calling it defines in its own frame, which only the lookup by name reaches */
			for(const definitions of definitionsOfMethods(name)) {
				for(const t of linkedFunctionIds(definitions, graph)) {
					targets.add(t);
				}
				for(const d of definitions) {
					graph.addEdge(id, d, EdgeType.Reads);
				}
			}
		}
		/* they run within the built-in, so not if the program only calls a function of its own by that name */
		const callsOwn = !treatAsS3 && !onlyBuiltin && targets.size > 0 && !targets.values().some(NodeId.isBuiltIn);
		const runInside = internal.length === 0 || callsOwn ? [] : internal.flatMap(methodsIn(methodEnvironment())).filter(m => !definedLater(m.nodeId));
		/* a call with a method among its targets no longer counts as one of the built-in alone, which works with its arguments still */
		for(const arg of runInside.length === 0 ? [] : args) {
			const reference = FunctionArgument.getReference(arg);
			if(reference !== undefined) {
				graph.addEdge(id, reference, EdgeType.Reads);
			}
		}
		for(const method of runInside) {
			graph.addEdge(id, method.nodeId, EdgeType.Reads);
			for(const target of linkedFunctionIds(new Set([method.nodeId]), graph)) {
				targets.add(target);
				/* the built-in goes on with what the method returns (`message(cnd)` prints what `conditionMessage` gives) */
				const fn = graph.getVertex(target);
				for(const exit of DfgVertex.isFunctionDefinition(fn) ? fn.exitPoints : []) {
					graph.addEdge(id, exit.nodeId, EdgeType.Reads);
				}
			}
		}
		function decide(info?: ClassFlowInfo) {
			const decided = narrowedDispatchOf(narrower, vertex, s3Objects, targets, definedLater, info);
			/* the call depends on the registrations a decision relies on */
			for(const registration of decided?.reads ?? []) {
				graph.addEdge(id, registration, EdgeType.Reads);
			}
			return decided;
		}
		const narrowed = decide();
		/* a dispatch on what the calls of its function hand it is decided per call as well */
		const contexts = narrower.perCall(id, targets, narrowed, decide);
		const perCall = contexts === undefined ? undefined : ruledOutPerCall(contexts, n => [...n?.excluded ?? []], narrowed?.excluded);
		for(const e of narrowed?.excluded ?? []) {
			targets.delete(e);
		}
		const enclosing = graph.isRoot(id) ? undefined : enclosingOf(id);
		/* the methods a call may run mostly share what they may write */
		const linkedFields = new LinkedFieldWrites();
		for(const target of targets) {
			if(NodeId.isBuiltIn(target)) {
				// a package export resolved lazily here (nested), so materialize it and link to its loader
				const loader = (Resolve.byNameAndType(name, effectiveEnvironment, ReferenceType.Function)?.find(r => r.nodeId === target) as InGraphIdentifierDefinition | undefined)?.definedAt;
				if(loader !== undefined && !NodeId.isBuiltIn(loader)) {
					attachExportVertex(graph, target, effectiveEnvironment, ctx);
					graph.addEdge(target, loader, EdgeType.Reads | EdgeType.Calls);
				}
				graph.addEdge(id, target, EdgeType.Calls);
				continue;
			}
			const targetVertex = graph.getVertex(target);
			if(!DfgVertex.isFunctionDefinition(targetVertex)) {
				if(DfgVertex.isUse(targetVertex)) {
					graph.addEdge(id, target, EdgeType.Reads);
				}
				continue;
			}
			graph.addEdge(id, target, EdgeType.Calls);
			/* the call reaches user code, so everything downstream has to stop treating it as built-in only */
			vertex.onlyBuiltin = false;
			linked = true;
			if(enclosing !== undefined) {
				linkCallerFrameWrites(id, targetVertex, graph, ctx, callerFrames);
			}
			for(const exitPoint of targetVertex.exitPoints) {
				graph.addEdge(id, exitPoint.nodeId, EdgeType.Returns);
			}
			const named = treatAsS3 ? undefined : namedNextCalls.get(target);
			if(named !== undefined) {
				linkNamedNextMethods(graph, target, named, effectiveEnvironment, narrower, ctx);
			}
			if(treatAsS3 || targetVertex.mode?.includes(FunctionDispatch.S4)) {
				targetVertex.mode ??= [];
				if(treatAsS3 && !targetVertex.mode.includes(FunctionDispatch.S3)) {
					targetVertex.mode.push(FunctionDispatch.S3);
				}
				for(const next of nextCallsIn(targetVertex)) {
					collectedNextMethods.set(next, target);
				}
			}
			const global = enclosingOf(target) === undefined;
			if(graph.idMap !== undefined) {
				linkInstanceReads(graph, vertex, targetVertex, effectiveEnvironment, graph.idMap, linkedFields);
			}
			const { idMap } = graph;
			const readWhereCalled = idMap === undefined ? undefined : getOrSet(uncalledOf, target, () => readsOfUncalledClosures(target, targetVertex.subflow, graph, idMap, runIn));
			/* every call of a function binds its open reads, not just the first one settling them */
			const openReads = getOrSet(openReadsOf, target, () => targetVertex.subflow.in);
			targetVertex.subflow.in = resolveIngoingRefs(openReads, effectiveEnvironment, (ingoing, found) => {
				if(readWhereCalled?.(ingoing.nodeId)) {
					return false;
				}
				const resolved = withoutExcludedMethods(ingoing, found, graph);
				/* the state of the session (options, files, the working directory) is what it is at this very call, and what it was before the calls of the enclosing function */
				if(AmbientStateName.is(ingoing.name)) {
					for(const { nodeId } of (vertex.environment && Resolve.byNameAndType(ingoing.name, vertex.environment, ingoing.type)) ?? []) {
						if(!NodeId.isBuiltIn(nodeId)) {
							graph.addEdge(ingoing.nodeId, nodeId, EdgeType.DefinedByOnCall);
							graph.addEdge(id, nodeId, EdgeType.DefinesOnCall);
						}
					}
					if(enclosing !== undefined) {
						lifted.push([enclosing, ingoing, target]);
					}
					return false;
				}
				if(enclosing !== undefined && resolved.some(d => !NodeId.isBuiltIn(d.nodeId)) && (global || resolved.every(d => NodeId.isBuiltIn(d.nodeId) || graph.isRoot(d.nodeId)))) {
					lifted.push([enclosing, ingoing, target]);
					return false;
				}
				/* only writes from within functions (`<<-`) are left, and the call may run before them, seeing what they replace; `pkg::name` reads none of them */
				if(ingoing.name !== undefined && Identifier.getNamespace(ingoing.name) === undefined && resolved.every(d => !graph.isRoot(d.nodeId))) {
					rootDefinitions ??= Dataflow.definitionsByName(graph);
					for(const def of rootDefinitions.get(Identifier.getName(ingoing.name)).filter(d => graph.isRoot(d))) {
						graph.addEdge(ingoing.nodeId, def, EdgeType.Reads);
					}
				}
				for(const { nodeId, envState } of resolved as InGraphIdentifierDefinition[]) {
					if(!NodeId.isBuiltIn(nodeId) && !definedLater(nodeId)) {
						graph.addEdge(ingoing.nodeId, nodeId, EdgeType.DefinedByOnCall);
						graph.addEdge(id, nodeId, EdgeType.DefinesOnCall);
						if(envState !== undefined && graph.idMap !== undefined) {
							linkFieldWritesOnCall(graph, id, target, ingoing.nodeId, nodeId, envState, graph.idMap);
						}
					}
				}
				return false;
			}, { fn: target, graph }, resolve);
			const linkedParameters = graph.idMap?.get(target);
			if(RFunctionDefinition.is(linkedParameters)) {
				FunctionSemantics.call.match.onCallAndLink(args, linkedParameters.parameters, graph);
				if(FunctionSemantics.call.match.handsOnDots(args, graph)) {
					handingOnDots.push([args, linkedParameters.parameters]);
				}
			}
		}
		if(narrowed !== undefined && narrowed.excluded.size > 0) {
			unlinkExcludedMethods(graph, vertex, narrowed.excluded);
			vertex.ruledOut = [...narrowed.excluded];
		}
		if(perCall !== undefined) {
			vertex.ruledOutAt = perCall;
		}
		linkNextMethods(graph, collectedNextMethods, targets, narrowed?.next);
		for(const [next, owner] of collectedNextMethods) {
			const ruledOut = contexts === undefined ? undefined : nextMethodsPerCall(next, owner, id, contexts, collectedNextMethods, graph);
			nextRuledOut.set(next, [...nextRuledOut.get(next) ?? [], ...ruledOut ?? []]);
		}
	}
	for(const [next, ruledOut] of nextRuledOut) {
		const vertex = graph.getVertex(next) as DataflowGraphVertexFunctionCall;
		if(ruledOut.length > 0) {
			vertex.ruledOutAt = ruledOut;
		} else {
			delete (vertex as Partial<Writable<typeof vertex>>).ruledOutAt;
		}
	}
	/* the dots a call hands on stand for what the calls of the function around hand over, all of them linked by now */
	for(const [args, parameters] of handingOnDots) {
		FunctionSemantics.call.match.onCallAndLink(args, parameters, graph);
	}
	FunctionSemantics.call.match.unforceUnreadDots(graph);
	const topLevelCallsOf = topLevelCallsRunning(graph, enclosingOf);
	linkStateReadsToUnknownMethods(graph, runsUnknownMethod, unknownMethodsAt, enclosingOf, topLevelCallsOf);
	/* a method only a next-method call reaches is linked by no call that resolves what it reads */
	const called = new Set(graph.verticesOfType(VertexType.FunctionCall).filter(([, v]) => !DfgVertex.hasOrigin(v, BuiltInProcName.S3DispatchNext)).flatMap(([id]) => Dataflow.targetsOf(graph, id, EdgeType.Calls)));
	for(const [id, vertex] of graph.verticesOfType(VertexType.FunctionDefinition)) {
		if(called.has(id)) {
			continue;
		}
		resolveIngoingRefs(vertex.subflow.in, outEnvironment, (ingoing, resolved) => {
			for(const { nodeId } of resolved) {
				if(!NodeId.isBuiltIn(nodeId)) {
					graph.addEdge(ingoing.nodeId, nodeId, EdgeType.Reads);
				}
			}
			return true;
		}, { fn: id, graph });
	}
}

/**
 * A method we cannot see may read and change the session state (`options(digits = 3)`), so a read of that state reads each call
 * that may dispatch to such a method and may run before it. The calls stay out of the slices that read no state.
 * To keep this linear, each call reads the one running before it and a read reads only the last call that may run before it.
 * A call in a function runs where the top-level calls running the function do, so these take its place in the order and it reads
 * what runs up to the last of them. A call in a function nothing calls runs, if at all, once the code is done (as does the `<<-` of
 * such a function), and a call we cannot place reads all of them and is read by all of them.
 * A read that runs before every binding we cannot tell sees no such method at all.
 */
function linkStateReadsToUnknownMethods(graph: DataflowGraph, calls: ReadonlySet<NodeId>, unknownMethodsAt: readonly NodeId[], enclosingOf: (id: NodeId) => NodeId | undefined, topLevelCallsOf: (definition: NodeId) => ReadonlySet<NodeId>): void {
	/* quoted code runs only where it is evaluated, which is a call of its own */
	const runs = calls.values().filter(c => !graph.isQuoted(c)).toArray();
	if(runs.length === 0) {
		return;
	}
	/* linking quotes nothing, so where a call runs is asked once */
	const statementOf = memoize((id: NodeId) => ProgramOrder.runsWithin(id, graph));
	const runsAfterStatement = (id: NodeId, statement: RNode<ParentInformation> | undefined) => {
		const own = statementOf(id);
		return own !== undefined && ProgramOrder.definedLater(own.info.id, statement, graph);
	};
	const before = (a: NodeId, b: NodeId) => runsAfterStatement(b, statementOf(a));
	const inOrder = (a: NodeId, b: NodeId) => before(a, b) ? -1 : before(b, a) ? 1 : 0;
	const placed = (c: NodeId) => statementOf(c) !== undefined;
	/* a call the dataflow adds for a function handed to another (`sapply(l, function(x) f(x))`) runs where that one runs; the reads linked here change none of the calls */
	const runsAt = memoize((call: NodeId): readonly NodeId[] => {
		if(graph.idMap?.has(call) !== false) {
			return [call];
		}
		return Dataflow.sourcesOf(graph, call, EdgeType.Calls).flatMap(handing => {
			const outer = graph.isRoot(handing) ? undefined : enclosingOf(handing);
			return outer === undefined ? [handing] : [...topLevelCallsOf(outer)];
		});
	});
	/* the given top-level calls, which functions calling each other share, in program order, `undefined` if we cannot place one of them */
	const inProgramOrder = memoize((calls: ReadonlySet<NodeId>): readonly NodeId[] | undefined => {
		const sites = [...calls].flatMap(runsAt);
		return sites.every(placed) ? sites.sort(inOrder) : undefined;
	});
	/* the top-level calls `id` runs at in program order, `undefined` if we cannot place one of them */
	const sitesOf = (id: NodeId): readonly NodeId[] | undefined => {
		if(placed(id)) {
			return [id];
		}
		const fn = enclosingOf(id);
		return fn === undefined ? undefined : inProgramOrder(topLevelCallsOf(fn));
	};
	/* before every binding we cannot tell, there is no method we cannot see */
	const afterUnknown = (site: NodeId) => unknownMethodsAt.some(at => !before(site, at));
	/* the top-level calls in program order, each running a call that may dispatch or a function holding one */
	const chain = new Set<NodeId>();
	/* the calls that run at the same top-level calls, which functions calling each other do */
	const inFunctions: { readonly calls: readonly NodeId[], readonly sites: readonly NodeId[] }[] = [];
	const floating = runs.filter(id => sitesOf(id) === undefined);
	const atEnd = runs.filter(id => sitesOf(id)?.length === 0);
	for(const [sites, calls] of Map.groupBy(runs, sitesOf)) {
		const later = sites?.filter(afterUnknown) ?? [];
		for(const site of later) {
			chain.add(site);
		}
		if(later.length > 0) {
			inFunctions.push({ calls, sites: later });
		}
	}
	const ordered = [...chain].sort(inOrder);
	/* the last call of the chain that does not run after a site, which is the same for all sites of a statement */
	const lastFor = memoize((statement: RNode<ParentInformation> | undefined) => ordered.findLast(c => !runsAfterStatement(c, statement)));
	const upTo = (site: NodeId) => lastFor(statementOf(site));
	const link = (from: NodeId, to: NodeId | undefined) => {
		if(to !== undefined && from !== to) {
			graph.addEdge(from, to, EdgeType.Reads);
		}
	};
	for(const [i, c] of ordered.entries()) {
		link(c, i === 0 ? floating[0] : ordered[i - 1]);
	}
	/* the call that runs the function runs what it runs, which sees what ran before the last of these calls */
	for(const { calls, sites } of inFunctions) {
		const last = upTo(sites[sites.length - 1]);
		for(const id of calls) {
			/* a call at the top is in the chain itself */
			if(sites[0] === id) {
				continue;
			}
			for(const site of sites) {
				link(site, id);
			}
			link(id, last);
		}
	}
	const end = ordered.at(-1) ?? floating[0];
	for(const [i, c] of floating.entries()) {
		link(c, i + 1 < floating.length ? floating[i + 1] : end);
	}
	for(const [i, c] of atEnd.entries()) {
		link(c, i === 0 ? end : atEnd[i - 1]);
	}
	for(const reader of graph.ambientAccessIds()) {
		if(graph.isQuoted(reader) || (graph.ambientAccessOf(reader)?.[AmbientAccessKind.Read].size ?? 0) === 0) {
			continue;
		}
		const site = sitesOf(reader)?.at(-1);
		if(site === undefined) {
			link(reader, atEnd.at(-1) ?? end);
			continue;
		}
		/* every later call runs only after the read */
		const last = upTo(site);
		if(last !== undefined) {
			link(reader, last);
		} else if(unknownMethodsAt.some(at => at !== site && !before(site, at))) {
			link(reader, floating[0]);
		}
	}
}

/** The top-level calls that run a definition, through the calls of the functions that enclose its calls. */
function topLevelCallsRunning(graph: DataflowGraph, enclosingOf: (id: NodeId) => NodeId | undefined): (definition: NodeId) => ReadonlySet<NodeId> {
	const callerOf = (call: NodeId) => graph.isRoot(call) ? undefined : enclosingOf(call);
	const callsOf = memoize((definition: NodeId) => Dataflow.callsThatMayRun(definition, graph));
	const summaries = new ReachSummaries<NodeId, ReadonlySet<NodeId>>(
		definition => new Set(callsOf(definition).values().map(callerOf).filter(isNotUndefined)),
		definition => new Set(callsOf(definition).values().filter(c => callerOf(c) === undefined)),
		Monoid.set()
	);
	return definition => summaries.of(definition);
}

/** Adds to `found` the functions the name of `call` is bound to where its function is called but which it has no link to yet, and returns whether there are new ones. */
function missesTargets(call: NodeId, graph: DataflowGraph, resolver: LinkedFunctionResolver, found: Map<NodeId, Set<NodeId>>): boolean {
	const vertex = graph.getVertex(call);
	if(!DfgVertex.isFunctionCall(vertex) || DfgVertex.hasOrigin(vertex, BuiltInProcName.S3Dispatch)) {
		return false;
	}
	const bindings = calleeNamesOf(vertex, graph).flatMap(n => Dataflow.nameReadsOf(n.nodeId, graph, EdgeType.Reads | EdgeType.DefinedByOnCall)).filter(d => DfgVertex.isVariableDefinition(graph.getVertex(d)));
	let missed = false;
	for(const { id } of bindings.length === 0 ? [] : resolver.resolve(new Set(bindings))[0]) {
		if(!Dataflow.hasEdge(graph, call, id, EdgeType.Calls) && !vertex.ruledOut?.includes(id) && !found.get(call)?.has(id)) {
			getOrSet(found, call, () => new Set<NodeId>()).add(id);
			missed = true;
		}
	}
	return missed;
}

/** The functions in the value a call accesses for its function (`mk()$h(1)`), any of which it may run if the access does not tell which. */
function functionsHeldByCallee(call: NodeId, graph: DataflowGraph, environment: REnvironmentInformation, ctx: ReadOnlyFlowrAnalyzerContext): NodeId[] {
	const accesses = new Set(DfgVertex.hasOrigin(graph.getVertex(call), BuiltInProcName.Unnamed) ? Dataflow.targetsOf(graph, call, EdgeType.Reads).filter(isAccess) : []);
	const held = new Set<NodeId>();
	/* `do.call(l$f, args)` calls the function a string in `l` names, which is no call written there */
	const byName = accesses.size > 0 && !RFunctionCall.is(graph.idMap?.get(call));
	for(const access of accesses) {
		for(const name of byName ? NodeValue.stringsOf(access, Resolve.info(graph, ctx)) ?? [] : []) {
			for(const d of Resolve.byNameAndType(name, environment, ReferenceType.Function) ?? []) {
				held.add(d.nodeId);
			}
		}
		const node = graph.idMap?.get(access);
		const field = RAccess.is(node) ? accessedFieldName(RArgument.valueOf(node.access[0]), RAccess.isNamed(node)) : undefined;
		for(const from of Dataflow.targetsOf(graph, access, EdgeType.Returns)) {
			if(isAccess(from)) {
				accesses.add(from);
				continue;
			}
			for(const source of Dataflow.valueSources(from, graph) ?? [from]) {
				const list = graph.getVertex(source);
				const entry = field !== undefined && DfgVertex.isFunctionCall(list) && DfgVertex.hasOrigin(list, BuiltInProcName.List) ? list.args.find(a => FunctionArgument.hasName(a, field)) : undefined;
				held.add((entry && FunctionArgument.getReference(entry)) ?? source);
			}
		}
	}
	return held.size === 0 ? [] : linkedFunctionIds(held, graph);

	function isAccess(id: NodeId): boolean {
		return DfgVertex.hasOrigin(graph.getVertex(id), BuiltInProcName.Access);
	}
}

/** What calls see of a name when they run. */
interface SeenAtCalls {
	readonly definitions: ReadonlySet<NodeId>
	/** the calls seeing an environment, with the definition holding it */
	readonly holding:     readonly (readonly [call: NodeId, holder: NodeId, envState: REnvironmentInformation])[]
	/** whether one of the calls sees no definition */
	readonly isOpen:      boolean
}

/** Resolves each global read of a nested call where the enclosing function is called. */
function linkLiftedReads(graph: DataflowGraph, lifted: [NodeId, IdentifierReference, NodeId][], topLevelCallsOf: (definition: NodeId) => ReadonlySet<NodeId>, outEnvironment: REnvironmentInformation, environmentAt: (call: NodeId) => REnvironmentInformation, runsOnceAt: (call: NodeId) => RNode<ParentInformation> | undefined, resolve: typeof Resolve.byNameAndType): void {
	const globalOf = memoize(({ current }: REnvironmentInformation) => ({ current: REnvironment.findGlobal(current), level: 0 }));
	/* a call reads several states under its own id (`#wd`, `#file:f`), so a read is told apart by its name as well */
	const seen = new DefaultMap<NodeId, DefaultMap<NodeId, Set<string>>>(() => new DefaultMap(() => new Set()));
	/* what a read sees at a call does not depend on the functions between the two */
	const linkedAt = new DefaultMap<NodeId, DefaultMap<string, Set<ReadonlySet<NodeId>>>>(() => new DefaultMap(() => new Set()));
	/* all reads of a name see the same at the same calls */
	const seenAt = new DefaultMap<ReadonlySet<NodeId>, Map<string, SeenAtCalls>>(() => new Map());
	/* every call sees bindings of the same few functions, and the edges added here leave from the read and the calls, which a walk for the functions a binding holds only passes through to what they return */
	const methodsOf = memoize((d: NodeId) => linkedFunctionIds(new Set([d]), graph));
	/* reads of a name with the same accesses link the same */
	const linkedThrough = new DefaultMap<SeenAtCalls['holding'], Set<readonly FieldAccess[]>>(() => new Set());
	const accessesThrough = memoize((read: NodeId) => graph.idMap === undefined ? [] : fieldAccessesThrough(read, graph));
	const superWritesOf = memoize((definition: NodeId) => {
		const fn = graph.getVertex(definition);
		return DfgVertex.isFunctionDefinition(fn) ? [...fn.subflow.graph].filter(w => DfgVertex.isVariableDefinition(graph.getVertex(w)) && Dataflow.definedBySuperAssignment(graph, w)) : [];
	});
	const linkedFields = new LinkedFieldWrites();
	let rootDefinitions: DefaultMap<BrandedIdentifier, NodeId[]> | undefined;
	for(const [definition, read, holder] of lifted) {
		if(read.name === undefined) {
			continue;
		}
		const known = seen.get(definition).get(read.nodeId);
		const name = Identifier.toString(read.name);
		if(known.has(name)) {
			continue;
		}
		known.add(name);
		/* the function the read is lifted to may write the variable itself before its call runs (`k <<- 2; g()`) */
		for(const write of superWritesOf(definition)) {
			if(NodeId.recoverBareName(write, graph.idMap) === Identifier.getName(read.name)) {
				graph.addEdge(read.nodeId, write, EdgeType.Reads);
			}
		}
		const calls = topLevelCallsOf(definition);
		const linked = linkedAt.get(read.nodeId).get(name);
		/* functions calling each other share the calls running them */
		if(linked.has(calls)) {
			continue;
		}
		linked.add(calls);
		/* a dispatch does not see the methods it rules out */
		const { definitions, holding, isOpen } = (graph.getVertex(read.nodeId) as Partial<DataflowGraphVertexFunctionCall> | undefined)?.ruledOut !== undefined ? seenAtCalls(read, calls)
			: getOrSet(seenAt.get(calls), `${read.type} ${name}`, () => seenAtCalls(read, calls));
		const target = graph.getVertex(holder);
		if(isOpen && DfgVertex.isFunctionDefinition(target) && !target.subflow.in.some(r => r.nodeId === read.nodeId)) {
			target.subflow.in = [...target.subflow.in, read];
		}
		for(const nodeId of definitions) {
			graph.addEdge(read.nodeId, nodeId, EdgeType.Reads);
		}
		const accesses = holding.length === 0 ? [] : accessesThrough(read.nodeId);
		if(accesses.length > 0 && graph.idMap !== undefined && !linkedThrough.get(holding).has(accesses)) {
			linkedThrough.get(holding).add(accesses);
			for(const [call, nodeId, envState] of holding) {
				linkFieldWritesOnCall(graph, call, undefined, read.nodeId, nodeId, envState, graph.idMap, accesses, linkedFields);
			}
		}
		/* a function nothing calls runs, if at all, once the code is done */
		for(const { nodeId } of calls.size === 0 ? Resolve.byNameAndType(read.name, outEnvironment, read.type) ?? [] : []) {
			if(!NodeId.isBuiltIn(nodeId)) {
				graph.addEdge(read.nodeId, nodeId, EdgeType.Reads);
			}
		}
	}

	function seenAtCalls(read: IdentifierReference, calls: ReadonlySet<NodeId>): SeenAtCalls {
		const definitions = new Set<NodeId>();
		const holding: [NodeId, NodeId, REnvironmentInformation][] = [];
		let isOpen = false;
		for(const call of calls) {
			const site = graph.getVertex(call);
			const isLater = (definition: NodeId) => ProgramOrder.definedLater(definition, runsOnceAt(call), graph);
			/* a built-in handed the function keeps no environment, so it may see whatever is bound before it */
			if(DfgVertex.isFunctionCall(site) && site.environment === undefined) {
				rootDefinitions ??= Dataflow.definitionsByName(graph);
				for(const definition of rootDefinitions.get(Identifier.getName(read.name as Identifier))) {
					if(!definitions.has(definition) && graph.isRoot(definition) && !isLater(definition)) {
						definitions.add(definition);
					}
				}
				continue;
			}
			const environment = environmentAt(call);
			const seenThere = resolve(read.name, environment, read.type);
			/* a function made outside the frame of the call (`local(f())`) sees none of its bindings */
			const seenOutside = environment.level === 0 ? undefined : resolve(read.name, globalOf(environment), read.type);
			const found = seenThere === undefined ? seenOutside : seenThere.concat(seenOutside ?? []);
			isOpen ||= found === undefined;
			for(const definition of (found === undefined ? [] : withoutExcludedMethods(read, found, graph, methodsOf)) as readonly InGraphIdentifierDefinition[]) {
				if(NodeId.isBuiltIn(definition.nodeId) || isLater(definition.nodeId)) {
					continue;
				}
				definitions.add(definition.nodeId);
				graph.addEdge(call, definition.nodeId, EdgeType.DefinesOnCall);
				/* a list is copied when changed, so nothing writes to it through another name */
				if(hasEnvState(definition) && !definition.envState.current.list && graph.idMap !== undefined) {
					holding.push([call, definition.nodeId, definition.envState]);
					if(linkedFields.readsAnew(call, definition)) {
						readEnvironmentContents(graph, call, definition);
					}
				}
			}
		}
		return { definitions, holding, isOpen };
	}
}

function parseSysFrameOffset(node: RNode<ParentInformation> | undefined): number | undefined {
	if(!RFunctionCall.isNamed(node, 'sys.frame') || node.arguments.length !== 1) {
		return undefined;
	}
	return RNumber.literalValueOf(RArgument.valueOf(node.arguments[0]));
}

function namesRemovedBy(call: DataflowGraphVertexFunctionCall, idMap: AstIdMap<ParentInformation>): Identifier[] {
	const names: Identifier[] = [];
	for(const a of call.args) {
		if(a === EmptyArgument || FunctionArgument.hasName(a, 'envir')) {
			continue;
		}
		const node = idMap.get(FunctionArgument.getReference(a) ?? a.nodeId);
		if(RString.is(node)) {
			names.push(node.content.str);
		} else if(RSymbol.is(node)) {
			names.push(node.content);
		}
	}
	return names;
}

/**
 * What a frame holds for a `<<-` within a function written in it: what it binds itself, and, as the emptied stand-in of a function around it,
 * what the frame it stands in for held, so `<<-` in a function three levels deep still finds the binding of the outermost one.
 */
function lexicalMemoryOf(this: void, frame: Environment): MemoryView {
	const original = frame.superMemory;
	if(original === undefined || original.size === 0) {
		return frame.memory;
	} else if(frame.memory.size === 0) {
		return original;
	}
	return new Map([...original, ...frame.memory]);
}

function prepareFunctionEnvironment<OtherInfo>(data: DataflowProcessorInformation<OtherInfo & ParentInformation>, rootId: NodeId) {
	const level = data.environment.level;
	/* the enclosing frames are emptied, but a `<<-` binds lexically, so each stand-in keeps what its original held */
	const enclosing: Environment[] = [];
	for(let frame = data.environment.current; enclosing.length < level; frame = frame.parent) {
		enclosing.push(frame);
	}
	let env = REnvironment.cleanOf(data.environment);
	/* the global frame is emptied as well, but keeps its old bindings for {@link Environment#lookupLexically} */
	env.current.standsInFor(REnvironment.findGlobal(data.environment.current).memory);
	for(let i = 0; i < level + 1; i++) {
		env = REnvironment.pushLocal(env);
		if(i === level) {
			env.current.setClosureNodeId(rootId);
		} else {
			env.current.standsInFor(lexicalMemoryOf(enclosing[level - 1 - i]));
		}
	}
	return { ...data, environment: env };
}

/** What the body writes by name, also within the arguments of a call (`sum((k <- 7))`), whose writes the call does not hand on. */
function groupBodyWrites({ out, graph }: DataflowInformation): Map<Identifier, IdentifierReference[]> {
	const named = out.filter((o): o is IdentifierReference & { name: Identifier } => o.name !== undefined);
	const byName = Map.groupBy(named, o => o.name);
	const known = new Set(out.map(o => o.nodeId));
	for(const [nodeId, vertex] of graph.vertices(false)) {
		const name = DfgVertex.isVariableDefinition(vertex) && !known.has(nodeId) ? NodeId.recoverBareName(nodeId, graph.idMap) : undefined;
		if(name !== undefined) {
			getOrSet(byName, name, () => []).push({ nodeId, name, cds: vertex.cds, type: ReferenceType.Variable });
		}
	}
	for(const writes of byName.values()) {
		writes.sort((a, b) => NodeId.compare(a.nodeId, b.nodeId));
	}
	return byName;
}

/** Links a parameter default read (e.g. `function(a=b)`) to the body writes of the same name it could see as a promise: the default is evaluated where the parameter is first forced, after any of them. */
function linkParameterReadToBodyWrites(graph: DataflowGraph, read: IdentifierReference, writesByName: ReadonlyMap<Identifier, IdentifierReference[]>): boolean {
	const writes = read.name === undefined ? undefined : writesByName.get(read.name);
	if(writes === undefined) {
		return false;
	}
	for(const { nodeId } of writes) {
		graph.addEdge(read.nodeId, nodeId, EdgeType.Reads);
	}
	return true;
}

/** Binds the parameter reads `readInParameters` within the parameters, else to the writes of the `body` they may see; returns those that may (also) read what is outside of the function. */
function findPromiseLinkagesForParameters(parameters: DataflowGraph, readInParameters: readonly IdentifierReference[], parameterEnvs: REnvironmentInformation, writesByName: ReadonlyMap<Identifier, IdentifierReference[]>): IdentifierReference[] {
	return readInParameters.filter(read => {
		const resolved = read.name ? Resolve.byNameAndType(read.name, parameterEnvs, read.type) : undefined;
		for(const { nodeId } of resolved ?? []) {
			parameters.addEdge(read.nodeId, nodeId, EdgeType.Reads);
		}
		if(resolved === undefined) {
			linkParameterReadToBodyWrites(parameters, read, writesByName);
		}
		/* what only a built-in or a default binds here may be bound outside as well */
		return resolved === undefined || !surelyBound(resolved);
	});
}
