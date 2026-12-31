import { handleUnknownSideEffect } from '../../../../graph/unknown-side-effect';
import { RArgument } from '../../../../../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import type { DataflowProcessorInformation } from '../../../../processor';
import { hidesBody, readsAllAmbientState } from './built-in/built-in-ambient-state';
import { FunctionSemantics } from '../../../../fn/function-semantics';
import { DataflowInformation, type ExitPoint, happensInEveryBranch, withCds } from '../../../../info';
import { processKnownFunctionCall } from './known-call-handling';
import { patchFunctionCall } from './common';
import { ControlFlow } from '../../../control-flow';
import { NameBindings } from '../../../name-bindings';
import type { ParentInformation } from '../../../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import { type PotentiallyEmptyRArgument, RFunctionCall } from '../../../../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { RBinaryOp } from '../../../../../r-bridge/lang-4.x/ast/model/nodes/r-binary-op';
import { RSymbol } from '../../../../../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import { RFunctionDefinition } from '../../../../../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';
import { NodeId } from '../../../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import {
	Identifier,
	isReferenceType,
	ReferenceType,
	type IdentifierDefinition,
	type InGraphIdentifierDefinition
} from '../../../../environments/identifier';
import { baseRExportOwner, isBaseRPackage } from '../../../../../util/r-base-packages';
import type { AttachedBuiltIn } from '../../../../environments/built-in';
import { EdgeType } from '../../../../graph/edge';
import { attachExportVertex, loadNodesForNamespace } from './built-in/built-in-library';
import type { DataflowGraph } from '../../../../graph/graph';
import { DfgVertex } from '../../../../graph/vertex';
import { Resolve } from '../../../../environments/resolve-helper';
import { AmbientStateName, KeyedState } from '../../../../environments/ambient-state-name';
import { isNotUndefined } from '../../../../../util/assert';
import { CallProp, CallProps, SemanticCallTag } from '../../../../environments/built-in-props';
import { queryFnProps } from '../../../../environments/query-fn-props';
import { REnvironment } from '../../../../environments/environment';
import { BuiltInProcName } from '../../../../environments/built-in-proc-name';
import { InternalGenerics } from '../../../../environments/default-builtin-config';

function mergeInformation(info: DataflowInformation | undefined, newInfo: DataflowInformation): DataflowInformation {
	if(info === undefined) {
		return newInfo;
	}
	return {
		unknownReferences: info.unknownReferences.concat(newInfo.unknownReferences),
		in:                info.in.concat(newInfo.in),
		out:               info.out.concat(newInfo.out),
		graph:             info.graph.mergeWith(newInfo.graph),
		environment:       REnvironment.append(info.environment, newInfo.environment),
		entryPoint:        newInfo.entryPoint,
		cfgEntry:          newInfo.cfgEntry,
		cfgExit:           newInfo.cfgExit,
		exitPoints:        info.exitPoints.concat(newInfo.exitPoints),
		hooks:             info.hooks.concat(newInfo.hooks)
	};
}

/** `exit`, if the call `rootId` may as well go on. */
function possibleExit(exit: ExitPoint, rootId: NodeId): ExitPoint {
	return { ...exit, cds: withCds(exit.cds, [{ id: rootId, when: true }]) };
}

/** What the call `rootId` does if it goes to one of several callees. */
export function joinAlternatives(alternatives: readonly DataflowInformation[], rootId: NodeId): DataflowInformation | undefined {
	let information: DataflowInformation | undefined;
	for(const alternative of alternatives) {
		information = mergeInformation(information, alternative);
	}
	if(information === undefined || alternatives.length < 2) {
		return information;
	}
	/* an exit only some of the possible callees take is not certain */
	const inAll = (e: ExitPoint) => alternatives.every(a => a.exitPoints.some(o => o.nodeId === e.nodeId && o.type === e.type));
	return { ...information, exitPoints: information.exitPoints.map(e => inAll(e) ? e : possibleExit(e, rootId)) };
}

/**
 * Runs the processor of `builtIn` for a call of it. A construct steering control that is written as a call, like `w(cond, body)` with `w` an
 * alias of `while`, has no syntax holding its parts together, so what it writes depends on the call.
 */
export function processCallOfBuiltIn<OtherInfo>(
	builtIn: AttachedBuiltIn,
	name: RSymbol<OtherInfo & ParentInformation>,
	args: readonly PotentiallyEmptyRArgument<OtherInfo & ParentInformation>[],
	rootId: NodeId,
	data: DataflowProcessorInformation<OtherInfo & ParentInformation>
): DataflowInformation {
	const information = builtIn.processor(name, args, rootId, data);
	if(information.out.length === 0 || !NameBindings.isSteering(builtIn) || !RFunctionCall.is(data.completeAst.idMap.get(rootId))) {
		return information;
	}
	const { graph, out } = information;
	const isVertex = graph.hasVertex(rootId);
	if(!isVertex) {
		const argumentProcessResult = args.map(RArgument.valueOf).map(v => v !== undefined && graph.hasVertex(v.info.id) ? { entryPoint: v.info.id } : undefined);
		patchFunctionCall({ nextGraph: graph, rootId, name, data, argumentProcessResult, origin: builtIn.processorName ?? BuiltInProcName.Default });
		ControlFlow.continuesWith(graph, information, rootId);
	}
	for(const { nodeId } of out) {
		graph.addEdge(nodeId, rootId, EdgeType.DefinedBy);
	}
	return isVertex ? information : { ...information, cfgExit: rootId, in: [{ nodeId: rootId, name: name.content, cds: data.cds, type: ReferenceType.Function }, ...information.in] };
}

/** Marks the given function call node as only calling built-in functions. */
export function markAsOnlyBuiltIn(graph: DataflowGraph, rootId: NodeId, keepEnvironment = false): void {
	const v = graph.getVertex(rootId);
	if(DfgVertex.isFunctionCall(v)) {
		v.onlyBuiltin = true;
		if(!keepEnvironment) {
			v.environment = undefined;
		}
	}
}

const HandedFunction = ReferenceType.Function | ReferenceType.Parameter | ReferenceType.Argument;

/** Whether `arg` hands over a function that may draw: a symbol bound to data (`d <- read.csv(f)`, `NA`) does not, nor does a built-in stating it does not (`mean`) */
function handsOverFunction<OtherInfo>(arg: PotentiallyEmptyRArgument<OtherInfo & ParentInformation>, data: DataflowProcessorInformation<OtherInfo & ParentInformation>): boolean {
	const value = RArgument.valueOf(arg);
	if(!RSymbol.is(value)) {
		return RFunctionDefinition.is(value);
	}
	const defs = Resolve.byNameAndType(value.content, data.environment, ReferenceType.Function) ?? [];
	return defs.some(d => isReferenceType(d.type, HandedFunction)) || (defs.some(d => d.type === ReferenceType.BuiltInFunction)
		&& CallProps.hasAny(queryFnProps(value.content, { environment: data.environment }), [CallProp.Configures, SemanticCallTag.Random]));
}

/** Whether a replacement function rewrote the value of `definition`, like `body(f) <- quote(runif(1))`, so its body is unknown. */
function rewrittenByReplacement<OtherInfo>(definition: IdentifierDefinition, data: DataflowProcessorInformation<OtherInfo & ParentInformation>): boolean {
	const at = (definition as Partial<InGraphIdentifierDefinition>).definedAt;
	const node = definition.type === ReferenceType.Unknown && at !== undefined ? data.completeAst.idMap.get(at) : undefined;
	return RFunctionCall.is(node) || (RBinaryOp.is(node) && RFunctionCall.is(node.lhs));
}

/** Processes a named function call within the dataflow analysis. For example, `myFunction(arg1, arg2)`, resolves against the environment. */
export function processNamedCall<OtherInfo>(
	name: RSymbol<OtherInfo & ParentInformation>,
	callArguments: readonly PotentiallyEmptyRArgument<OtherInfo & ParentInformation>[],
	rootId: NodeId,
	data: DataflowProcessorInformation<OtherInfo & ParentInformation>
): DataflowInformation {
	const args = data.pipedArgument?.rootId === rootId ? [data.pipedArgument.argument, ...callArguments] : callArguments;
	const isShadowed = data.environment.level > 0 && Identifier.getNamespace(name.content) === undefined && NameBindings.isShadowed(Identifier.getName(name.content), rootId, data);
	const visible = (Resolve.byNameAndType(name.content, data.environment, ReferenceType.Function) ?? []).filter(r => !isShadowed || r.type !== ReferenceType.BuiltInFunction);
	const later = visible.length === 0 && data.environment.level > 0 ? NameBindings.attachedLater(name.content, data) : [];
	const isLater = later.length > 0;
	const resolved = isLater ? later : visible;
	/* a function body sees its enclosing frames only where it is called, so a built-in there may be shadowed by the program */
	const shadowable = resolved.length > 0 && data.environment.level > 0 && resolved.every(r => r.type === ReferenceType.BuiltInFunction || NameBindings.builtInOf(r, data.ctx.env) !== undefined)
		&& NameBindings.mayBeShadowed(Identifier.getName(name.content), rootId, data);
	/* the body sees no binding of an enclosing frame, so an alias bound there is only found by name */
	const outer = data.environment.level > 0 && (resolved.length === 0 || shadowable) ? NameBindings.valuesOf(name, data) : undefined;
	const mayBeUnbound = !happensInEveryBranch(resolved.some(r => r.cds === undefined) ? undefined : resolved.flatMap(r => r.cds ?? []));
	let defaultProcessor = (resolved.length === 0 && outer?.certain !== true) || shadowable;

	/* a call whose meaning a later pass looks up in its environment has to keep it */
	const keepEnvironment = resolved.some(r => r.type === ReferenceType.BuiltInFunction && r.config?.keepEnvironment === true);

	/* a call marked as built-in only (see below) needs no environment snapshot */
	if(resolved.length > 0 && !isLater && !keepEnvironment
		&& resolved.every(r => r.type === ReferenceType.BuiltInFunction && typeof r.processor === 'function')
		&& resolved.some(r => r.type === ReferenceType.BuiltInFunction && r.config?.libFn !== true)) {
		data = { ...data, builtInNoEnv: rootId };
	}

	let information: DataflowInformation | undefined;
	let builtIn = false;
	/* a set, because an export and the built-in behind it are two ways to the same definition */
	const toRun = new Set<AttachedBuiltIn>(outer?.steering);
	/* within a function, a call may still resolve to a user function where the function is called, so only the top level knows an unresolved call goes to a function we cannot see */
	let unknownBody = resolved.length === 0 && data.environment.level === 0;
	/* a search for what the name holds that gave up may have missed any function */
	let anyFunction = false;
	for(const resolvedFunction of resolved) {
		const isBuiltIn = resolvedFunction.type === ReferenceType.BuiltInFunction && typeof resolvedFunction.processor === 'function';
		/* a call through an attached export is not built-in only, but flowR's definition of it processes it */
		const own = NameBindings.builtInOf(resolvedFunction, data.ctx.env);
		if(own === undefined) {
			const { steering, certain, cutShort } = NameBindings.heldBy(resolvedFunction.definedAt, data);
			for(const j of steering) {
				toRun.add(j);
			}
			if(certain && !mayBeUnbound) {
				continue;
			}
			defaultProcessor = true;
			anyFunction ||= cutShort;
			/* a user function's body states what it reads itself */
			unknownBody ||= hidesBody(resolvedFunction) || rewrittenByReplacement(resolvedFunction, data);
			continue;
		}
		builtIn ||= isBuiltIn && own.config?.libFn !== true;
		toRun.add(own);
	}
	/* flowR models what a package function does with its arguments, but not which of its options it reads */
	let packageFn = false;
	const alternatives: DataflowInformation[] = [];
	function processDefault() {
		/* if we do not know where we land, we force! reuse `resolved`, data.environment did not change above */
		const sig = resolved.length > 0 ? undefined : FunctionSemantics.call.signature.every;
		alternatives.push(processKnownFunctionCall({ name, args, rootId, data, sig, origin: 'default' }).information);
	}
	/* first, so the arguments keep the promise the shadowing function makes of them, which holds for a forcing built-in, too */
	if(shadowable) {
		processDefault();
	}
	for(const own of toRun) {
		alternatives.push(processCallOfBuiltIn(own, name, args, rootId, data));
		const pkg = own.name === undefined ? undefined : Identifier.getNamespace(own.name);
		/* unless flowR states how it accesses the state, as for `withr::with_options`, or the export is a method the primitive dispatches to (lubridate's `rep`) */
		packageFn ||= pkg !== undefined && own.config?.ambient === undefined && own.config?.scope === undefined && !isBaseRPackage(pkg)
			&& !(own.name !== undefined && InternalGenerics.has(Identifier.getName(own.name)));
	}
	if(defaultProcessor && !shadowable) {
		processDefault();
	}
	information = joinAlternatives(alternatives, rootId);
	if(isLater && information !== undefined) {
		/* the package may not be attached yet when the function runs */
		information = { ...information, exitPoints: information.exitPoints.map(e => possibleExit(e, rootId)) };
	}
	if(!defaultProcessor && !isLater && information && builtIn) {
		markAsOnlyBuiltIn(information.graph, rootId, keepEnvironment);
	}
	/* a function whose body we do not see may read any option or draw on the device */
	if(anyFunction && information !== undefined) {
		handleUnknownSideEffect(information.graph, information.environment, rootId);
	}
	if(information !== undefined && (unknownBody || packageFn)) {
		/* a function handed in as a parameter may be anything, `runif` included, and a function handed a function may call it; otherwise a package function draws only if flowR states it does */
		const draws = resolved.some(r => isReferenceType(r.type, ReferenceType.Parameter | ReferenceType.Argument) || rewrittenByReplacement(r, data)) || args.some(a => handsOverFunction(a, data));
		information = readsAllAmbientState(information, rootId, data, unknownBody, draws);
	}

	/* on demand: materialize the built-in vertex for any package export this call resolves to and, when we already know the loading call here, link to it (a function-local export is invisible to the later top-level linkMaterializedExportsToLoaders pass, so we must catch it at the call site) */
	if(information) {
		const sigdb = data.ctx.config.solver.sigdb;
		for(const r of resolved) {
			if(r.type === ReferenceType.Function && r.nodeId !== undefined && NodeId.isBuiltIn(r.nodeId)) {
				attachExportVertex(information.graph, r.nodeId, data.environment, data.ctx, data.cds);
				const definedAt = (r as Partial<InGraphIdentifierDefinition>).definedAt;
				if(definedAt !== undefined && !NodeId.isBuiltIn(definedAt)) {
					information.graph.addEdge(r.nodeId, definedAt, EdgeType.Reads | EdgeType.Calls);
					/* the call itself reads the library() load that made this export resolvable */
					information.graph.addEdge(rootId, definedAt, EdgeType.Reads);
				}
				/* opt-in: a lightweight ref edge from the call to its sigdb-backed package function vertex */
				if(sigdb.linkPackageCalls && NodeId.toPkgFn(r.nodeId) !== undefined) {
					information.graph.addEdge(rootId, r.nodeId, EdgeType.Reads);
				}
			}
		}
		const ns = Identifier.getNamespace(name.content);
		/* a call links to a database-unresolved `library(pkg)` recorded below the global env: `pkg::fn` names its package, a bare call takes it from what flowR resolved it to, which is what ties `filter(df, id > 2)` to the `library(dplyr)` that made it dplyr's */
		const owners = ns !== undefined ? [ns] : resolved
			.map(r => r.type === ReferenceType.BuiltInFunction && r.name !== undefined ? Identifier.getNamespace(r.name) : undefined)
			.filter(isNotUndefined);
		/* a call nothing resolves may call into whatever was attached in ways we cannot see (a package we could not resolve, code that is evaluated), so it reads the search path */
		const loads = resolved.length === 0 && ns === undefined
			? (Resolve.byName(AmbientStateName.allOf(KeyedState.SearchPath), data.environment) ?? []).map(d => d.nodeId)
			: owners.flatMap(owner => isLater ? data.names.loadsOf(String(owner)) : loadNodesForNamespace(data.environment, String(owner)));
		for(const loadNode of loads) {
			information.graph.addEdge(rootId, loadNode, EdgeType.Reads);
		}
		/* opt-in: link a bare base-R call to its sigdb function vertex (base-R qualification is edge-free otherwise); same guards as Identifier.toQualified: not namespaced, not resolving to a user definition */
		if(sigdb.linkBaseRCalls && ns === undefined && !resolved.some(r => r.nodeId !== undefined && !NodeId.isBuiltIn(r.nodeId))) {
			const bare = Identifier.getName(name.content);
			const owner = baseRExportOwner(bare);
			if(owner !== undefined) {
				const builtInId = NodeId.fromPkgFn(owner, bare);
				attachExportVertex(information.graph, builtInId, data.environment, data.ctx, data.cds);
				information.graph.addEdge(rootId, builtInId, EdgeType.Reads);
			}
		}
	}

	return information ?? DataflowInformation.initialize(rootId, data);
}
