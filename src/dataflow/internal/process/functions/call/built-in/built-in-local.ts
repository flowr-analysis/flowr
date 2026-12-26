import { type DataflowProcessorInformation, processDataflowFor } from '../../../../../processor';
import { FunctionSemantics } from '../../../../../fn/function-semantics';
import { updateNestedFunctionClosures } from './built-in-function-definition';
import { DataflowInformation, type ExitPoint, ExitPointType, withCds } from '../../../../../info';
import { DfgVertex } from '../../../../../graph/vertex';
import type { DataflowGraph } from '../../../../../graph/graph';
import { EdgeType } from '../../../../../graph/edge';
import { processKnownFunctionCall } from '../known-call-handling';
import { ControlFlow } from '../../../../control-flow';
import type { ParentInformation } from '../../../../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import type { PotentiallyEmptyRArgument } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import type { RSymbol } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import type { NodeId } from '../../../../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { convertFnArguments, patchFunctionCall } from '../common';
import { Identifier, type IdentifierReference, isInGraphDefinition, ReferenceType } from '../../../../../environments/identifier';
import { RFunctionDefinition } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';
import { RArgument } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { BuiltInProcName } from '../../../../../environments/built-in-proc-name';
import { listFrame, literalListElements } from './built-in-with';
import { bindsForSure, type EnvirResolution, envirOf, resolveArgToEnvirOrAmbiguous, resolveSymbolToEnvir, routeWrittenToEnvir, unknownIfAmbiguous } from './built-in-envir-utils';
import type { RNode } from '../../../../../../r-bridge/lang-4.x/ast/model/model';
import { Resolve } from '../../../../../environments/resolve-helper';
import { linkInputs } from '../../../../linker';
import { REnvironment, type REnvironmentInformation } from '../../../../../environments/environment';

export interface LocalFunctionConfiguration {
	args: {
		/** The expression in `local(expr, env)` */
		expr: string;
		/** The environment in `local(expr, env)` */
		env:  string;
	}
	/** Without `env`, `expr` runs in the calling frame instead of a fresh one, as for `evalq`. */
	readonly inCaller?: boolean
}

/** Processes a built-in 'local' function call. */
export function processLocal<OtherInfo>(
	name: RSymbol<OtherInfo & ParentInformation>,
	args: readonly PotentiallyEmptyRArgument<OtherInfo & ParentInformation>[],
	rootId: NodeId,
	data: DataflowProcessorInformation<OtherInfo & ParentInformation>,
	config: LocalFunctionConfiguration
): DataflowInformation {
	if(args.length === 0) {
		return processKnownFunctionCall({ name, args, rootId, data, origin: 'default' }).information;
	}
	const argMaps = FunctionSemantics.call.match.toSpec(convertFnArguments(args), {
		[config.args.expr]: 'expr',
		[config.args.env]:  'env',
		'...':              '...'
	});
	const envArg = RArgument.getWithId(args, argMaps.get('env')?.[0]);
	const env = RArgument.valueOf(envArg);
	const expr = RArgument.getValue(args, argMaps.get('expr')?.[0]);
	if(!expr) {
		return processKnownFunctionCall({ name, args, rootId, data, origin: 'default' }).information;
	}

	/* when envir resolves to a tracked environment, evaluate expr inside it */
	const envirRouting = envArg ? resolveArgToEnvirOrAmbiguous(envArg, data) : undefined;
	const envirResolution = envirOf(envirRouting);
	const dfEnv = env ? processDataflowFor(env, data) : DataflowInformation.initialize(rootId, data);
	if(ControlFlow.alwaysExits(dfEnv, data.cds)) {
		patchFunctionCall({ nextGraph: dfEnv.graph, rootId, name, data, argumentProcessResult: [dfEnv], origin: BuiltInProcName.Local });
		return dfEnv;
	}

	const dfExpr = config.inCaller && env === undefined ? processDataflowFor(expr, data) : evaluateInEnvir(expr, envirResolution, rootId, data, literalFrameOf(env, envirResolution, dfEnv, data));
	patchFunctionCall({
		nextGraph:             dfEnv.graph,
		rootId,
		name,
		data,
		argumentProcessResult: env ? [dfExpr, dfEnv] : [dfExpr],
		origin:                BuiltInProcName.Local
	});

	const graph = dfEnv.graph.mergeWith(dfExpr.graph);
	graph.addEdge(rootId, expr.info.id, EdgeType.Returns);
	if(env) {
		graph.addEdge(rootId, dfEnv.entryPoint, EdgeType.Reads);
	}
	linkToEvaluation(graph, dfExpr.graph, rootId);
	const cfgEntry = ControlFlow.inSequence(graph, env ? [dfEnv, dfExpr] : [dfExpr], rootId);
	/* `return` only leaves the evaluation that local opens */
	ControlFlow.jumpsTo(graph, dfExpr, ExitPointType.Return, rootId);
	const ingoing = dfEnv.in.concat(dfExpr.in, dfEnv.unknownReferences, dfExpr.unknownReferences);
	ingoing.push({ nodeId: rootId, name: name.content, cds: data.cds, type: ReferenceType.Function });
	const baseResult = {
		hooks:             dfExpr.hooks.concat(dfEnv.hooks),
		environment:       dfExpr.environment,
		exitPoints:        dfEnv.exitPoints.concat(exitsPassingReturn(dfExpr.exitPoints, rootId)),
		graph,
		entryPoint:        rootId,
		cfgEntry,
		cfgExit:           rootId,
		in:                ingoing,
		out:               dfExpr.out.concat(dfEnv.out),
		unknownReferences: []
	};

	unknownIfAmbiguous(envirRouting, baseResult, rootId, env?.info.id);
	return baseResult;
}

/** The {@link listFrame} of `envir` if it is a `list(...)` written down rather than an environment `resolution` pins down, as in `evalq(expr, list(x = 1))`. */
export function literalFrameOf<OtherInfo>(
	envir:      RNode<OtherInfo & ParentInformation> | undefined,
	resolution: EnvirResolution<OtherInfo> | undefined,
	dfEnvir:    DataflowInformation,
	data:       DataflowProcessorInformation<OtherInfo & ParentInformation>
): REnvironmentInformation | undefined {
	const elements = envir === undefined || resolution !== undefined ? undefined : literalListElements(envir, data);
	return elements === undefined ? undefined : listFrame(elements, dfEnvir, data);
}

/** What is `evaluated` only runs with the `evaluation`; `y` in `local(y <- 1)` gets its value from `1`, so definitions, and unless `withUses` what they use, need no such link. */
export function linkToEvaluation(graph: DataflowGraph, evaluated: DataflowGraph, evaluation: NodeId, withUses = false): void {
	for(const [id, vertex] of evaluated.vertices(false)) {
		if(DfgVertex.isUse(vertex) ? withUses : !DfgVertex.isValue(vertex) && !DfgVertex.isVariableDefinition(vertex)) {
			graph.addEdge(id, evaluation, EdgeType.Reads);
		}
	}
}

/** Evaluates `expr` in the environment `envir` pins down, or in a fresh `frame` on top of the current one (an empty one by default), as `local` and `eval(expr, envir)` do. */
export function evaluateInEnvir<OtherInfo>(
	expr: RNode<OtherInfo & ParentInformation>,
	envir: EnvirResolution<OtherInfo> | undefined,
	rootId: NodeId,
	data: DataflowProcessorInformation<OtherInfo & ParentInformation>,
	frame?: REnvironmentInformation
): DataflowInformation {
	const dfExpr = processDataflowFor(expr, { ...data, environment: envir?.envirData.environment ?? frame ?? REnvironment.pushLocal(data.environment) });
	/* in `local({ y <- 1; function() y })` the read of `y` is linked now, as the frame of `local` is dropped below */
	updateNestedFunctionClosures(dfExpr.graph, dfExpr.environment, []);
	if(envir !== undefined) {
		const evaluatedIn = envir.envirData.environment;
		const own = evaluatedIn.current;
		/* whatever the expression binds or attaches around the environment stays for the caller */
		const environment = REnvironment.adoptOuter(data.environment, dfExpr.environment, envir.stack === undefined ? 1 : 0);
		const idMap = data.completeAst.idMap;
		/* a function the environment binds itself, as an active binding is, is looked up there: `evalq(a, e)` runs the `a` of `e` */
		function boundInEnvir(ref: IdentifierReference) {
			const defs = (ref.name === undefined ? undefined : own.lookup(Identifier.getName(ref.name)))?.filter(d => isInGraphDefinition(d) && d.value?.some(v => RFunctionDefinition.is(idMap.get(v))));
			for(const def of defs ?? []) {
				dfExpr.graph.addEdge(ref.nodeId, def.nodeId, EdgeType.Reads);
			}
			return defs !== undefined && defs.length > 0 || bindsForSure(own, ref);
		}
		const unknownReferences: IdentifierReference[] = [];
		linkInputs(dfExpr.unknownReferences, evaluatedIn, unknownReferences, dfExpr.graph, false);
		let envDef = envir.envDef;
		let out = dfExpr.out;
		if(envir.stack === undefined) {
			/* what a function called by the expression wrote into the environment meanwhile may come before or after what the expression binds in it */
			envDef = resolveSymbolToEnvir(envDef.name, envir.envirNodeId, { ...data, environment })?.envDef ?? envDef;
			const [before, after] = [envir.envDef.envState.current, envDef.envState.current];
			out = out.flatMap(o => {
				const name = o.name === undefined ? undefined : Identifier.getName(o.name);
				return name === undefined || !dfExpr.environment.current.lookup(name)?.some(d => d.nodeId === o.nodeId) ? []
					: [before.lookup(name) === after.lookup(name) ? o : { ...o, cds: o.cds ?? [] }];
			});
		}
		const linked = { ...dfExpr, environment, out, in: dfExpr.in.filter(r => !boundInEnvir(r)), unknownReferences: unknownReferences.filter(r => !boundInEnvir(r)) };
		return { ...routeWrittenToEnvir(linked, { ...envir, envDef }, rootId, environment), out: dfExpr.out };
	}
	const environment = REnvironment.popLocal(dfExpr.environment);
	/* definitions of the local scope vanish with it, only what escaped it may bubble up */
	const out = dfExpr.out.filter(o => o.name !== undefined && Resolve.byNameAndType(o.name, environment, o.type)?.some(d => d.nodeId === o.nodeId));
	if(frame === undefined) {
		return { ...dfExpr, environment, out };
	}
	/* a name of the frame is read from it alone, the caller must not resolve it again */
	const unknownReferences: IdentifierReference[] = [];
	linkInputs(dfExpr.unknownReferences, frame, unknownReferences, dfExpr.graph, false);
	return { ...dfExpr, environment, out, in: dfExpr.in.filter(r => !bindsForSure(frame.current, r)), unknownReferences: unknownReferences.filter(r => !bindsForSure(frame.current, r)) };
}

/**
 * The exits that leave a construct `return` leaves only itself (`local`, `eval`). If there is such a `return`, it may preempt
 * every other exit, which therefore only happens if the construct is not left that way.
 */
export function exitsPassingReturn(exits: readonly ExitPoint[], rootId: NodeId): ExitPoint[] {
	const returns = exits.some(e => e.type === ExitPointType.Return);
	return exits.filter(e => e.type !== ExitPointType.Return).map(e => returns && e.type !== ExitPointType.Default ? { ...e, cds: withCds(e.cds, [{ id: rootId, when: true }]) } : e);
}

/** `return` only leaves the evaluation `eval` opens (`eval(quote(return(1)))` does not return from the caller), like it does in `local` */
export function keepReturnsInEval(evaluated: DataflowInformation, rootId: NodeId): DataflowInformation {
	if(!evaluated.exitPoints.some(e => e.type === ExitPointType.Return)) {
		return evaluated;
	}
	ControlFlow.jumpsTo(evaluated.graph, evaluated, ExitPointType.Return, rootId);
	return { ...evaluated, exitPoints: exitsPassingReturn(evaluated.exitPoints, rootId) };
}
