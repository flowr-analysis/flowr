import { type DataflowProcessorInformation, processDataflowFor } from '../../../../../processor';
import { DfgVertex, VertexType } from '../../../../../graph/vertex';
import { FunctionSemantics } from '../../../../../fn/function-semantics';
import { DataflowInformation } from '../../../../../info';
import { processKnownFunctionCall, markArgumentsAsNonStandardEvaluation } from '../known-call-handling';
import { NseArguments, NseKind } from '../nse-kind';
import type { ParentInformation } from '../../../../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import { RFunctionCall, type PotentiallyEmptyRArgument } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { RSymbol } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import type { RNode } from '../../../../../../r-bridge/lang-4.x/ast/model/model';
import { RArgument } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { Resolve } from '../../../../../environments/resolve-helper';
import type { NodeId } from '../../../../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { type BrandedIdentifier, type IdentifierReference, Identifier, PkgName, ReferenceType } from '../../../../../environments/identifier';
import { bindsForSure, envirOf, resolveArgToEnvirOrAmbiguous, routeWrittenToEnvir, signatureParamNames, unknownIfAmbiguous } from './built-in-envir-utils';
import { BuiltInProcName } from '../../../../../environments/built-in-proc-name';
import { isPipedArgument, patchFunctionCall } from '../common';
import { EdgeType } from '../../../../../graph/edge';
import type { DataflowGraph } from '../../../../../graph/graph';
import { ControlFlow } from '../../../../control-flow';
import { linkInputs } from '../../../../linker';
import { REnvironment, type REnvironmentInformation } from '../../../../../environments/environment';
import { keepReturnsInEval } from './built-in-local';
import { getAliases } from '../../../../../eval/resolve/alias-tracking';

/** Fallback formal parameter names for `with(data, expr, ...)` / `within(data, expr, ...)` when the signature database has no `base::with`. */
const withParamsFallback = ['data', 'expr'] as const;

/** Normal call analysis, marking the data-masked arguments (columns of the data) as NSE; `expr` runs in a frame of its own built from the data. */
function markAsMaskedFallback<OtherInfo>(
	name:   RSymbol<OtherInfo & ParentInformation>,
	args:   readonly PotentiallyEmptyRArgument<OtherInfo & ParentInformation>[],
	rootId: NodeId,
	data:   DataflowProcessorInformation<OtherInfo & ParentInformation>,
	expr?:  RNode<OtherInfo & ParentInformation>
): DataflowInformation {
	const patchData = expr === undefined ? undefined : (d: DataflowProcessorInformation<OtherInfo & ParentInformation>, i: number) =>
		RArgument.valueOf(args[i]) === expr ? { ...d, environment: REnvironment.pushLocal(d.environment) } : d;
	const { information, processedArguments } = processKnownFunctionCall({ name, args, rootId, data, origin: BuiltInProcName.With, keepArgumentGraphs: true, patchData });
	markArgumentsAsNonStandardEvaluation(information.graph, rootId, processedArguments, NseArguments.AllButFirst, { kind: NseKind.DataMasked });
	return expr === undefined ? information : { ...information, environment: REnvironment.popLocal(information.environment) };
}

/**
 * Processes `with(data, expr)` and `within(data, expr)`.
 *
 * When `data` is a variable that holds a tracked {@link InGraphIdentifierDefinition#envState},
 * the expression `expr` is evaluated in that environment's scope so that reads of names
 * defined there resolve correctly.
 *
 * - `with`: writes in `expr` are ephemeral (R's `with` uses a temporary scope and discards them).
 * - `within`: writes in `expr` are persisted back into the tracked envState of `data`.
 *
 * Arguments are resolved with {@link RFunctionCall.matchArgsToParams}, so `with(expr=x, data=e)` and
 * `with(dat=e, x)` are handled correctly.
 *
 * Falls back to a normal function-call analysis when the data argument cannot be resolved
 * to a tracked environment.
 */
export function processWithEnv<OtherInfo>(
	name:   RSymbol<OtherInfo & ParentInformation>,
	args:   readonly PotentiallyEmptyRArgument<OtherInfo & ParentInformation>[],
	rootId: NodeId,
	data:   DataflowProcessorInformation<OtherInfo & ParentInformation>,
): DataflowInformation {
	return keepReturnsInEval(evaluateWith(name, args, rootId, data), rootId);
}

function evaluateWith<OtherInfo>(
	name:   RSymbol<OtherInfo & ParentInformation>,
	args:   readonly PotentiallyEmptyRArgument<OtherInfo & ParentInformation>[],
	rootId: NodeId,
	data:   DataflowProcessorInformation<OtherInfo & ParentInformation>,
): DataflowInformation {
	if(args.length < 2) {
		return processKnownFunctionCall({ name, args, rootId, data, origin: BuiltInProcName.With }).information;
	}

	// prefer R's real `base::with` signature from the database, falling back to the known formals when it is absent
	// use the call's own name (`with` or `within`) qualified to base, so each gets its real signature
	const qualifiedName = Identifier.make(Identifier.getName(name.content), PkgName.Base);
	const bound = FunctionSemantics.call.match.toNames(args, signatureParamNames(data, qualifiedName, withParamsFallback));
	const dataArg = bound.get('data');
	const exprArg = bound.get('expr');

	// when we cannot resolve the data to a tracked environment, `expr` is still data-masked: its symbols name
	// columns of `data`, not variables in scope, so mark the non-data arguments as non-standard-evaluated
	if(dataArg?.value === undefined || exprArg?.value === undefined) {
		return markAsMaskedFallback(name, args, rootId, data);
	}

	const literal = literalListElements(dataArg.value, data);
	if(literal !== undefined && !isPipedArgument(dataArg, rootId, data)) {
		return processWithLiteralList(name, rootId, data, dataArg.value, exprArg.value, literal);
	}

	const envirRouting = resolveArgToEnvirOrAmbiguous(dataArg, data);
	const envirResolution = envirOf(envirRouting);
	if(!envirResolution) {
		const fallback = markAsMaskedFallback(name, args, rootId, data, exprArg.value);
		const isWithin = Identifier.getName(name.content) === 'within';
		if(isWithin) {
			/* the copy `within` returns carries every variable `expr` defines, so the call needs all of these definitions, not just the last */
			for(const [defId] of fallback.graph.verticesOfType(VertexType.VariableDefinition)) {
				fallback.graph.addEdge(rootId, defId, EdgeType.Reads);
			}
		}
		/*
		 * `within` only has methods for lists and data frames and works on a copy of them, so what `expr` writes into a value
		 * the program defines (but we cannot track as an environment) never reaches the caller; a parameter is left alone,
		 * as the caller may hand in anything
		 */
		if(isWithin && envirRouting === 'ambiguous' && !mayBeParameter(dataArg.value, data)) {
			return fallback;
		}
		const defines = !fallback.graph.verticesOfType(VertexType.VariableDefinition).next().done;
		/* only a definition or a call we cannot see into (a closure of `data`) can write to a `data` we cannot pin down */
		if(!defines && !callsOpaque(fallback.graph, rootId)) {
			return fallback;
		}
		/*
		 * a definition in `expr` lands in `data` if it is an environment, which may be the global one, so only a definition
		 * makes the call an unknown side effect; a call we cannot see into is no more opaque than the same call outside of `with`,
		 * it can at most change `data`, which `mayWriteInto` covers
		 */
		if(defines && unknownIfAmbiguous(envirRouting, fallback, rootId, dataArg.value.info.id)) {
			return fallback;
		}
		return mayWriteInto(dataArg.value, fallback, rootId, data);
	}

	const pipedData = isPipedArgument(dataArg, rootId, data);
	const dfDataArg = pipedData ? DataflowInformation.initialize(rootId, data) : processDataflowFor(dataArg.value, data);
	/* evaluate expr in the resolved env's scope so variable lookup uses envState */
	const dfExpr = processDataflowFor(exprArg.value, { ...data, environment: envirResolution.envirData.environment });

	/*
	 * processSymbol puts symbol uses in unknownReferences without creating reads edges.
	 * Explicitly link expr's unknown references against the envState so reads edges are
	 * created for names that resolve there (e.g. `x` in `with(e, x)` -> assign).
	 * References that cannot be resolved in envState are kept for the outer scope.
	 */
	const remainingFromExpr: IdentifierReference[] = [];
	linkInputs(dfExpr.unknownReferences, envirResolution.envirData.environment, remainingFromExpr, dfExpr.graph, false);

	patchFunctionCall({
		nextGraph:             dfDataArg.graph,
		rootId,
		name,
		data,
		argumentProcessResult: pipedData ? [dfExpr] : [dfDataArg, dfExpr],
		origin:                BuiltInProcName.With
	});

	const merged = dfDataArg.graph.mergeWith(dfExpr.graph);
	const cfgEntry = ControlFlow.inSequence(merged, pipedData ? [dfExpr] : [dfDataArg, dfExpr], rootId);

	const ingoing = dfDataArg.in.concat(
		/* what the environment binds is read from it alone */
		dfExpr.in.filter(r => !bindsForSure(envirResolution.envirData.environment.current, r)),
		dfDataArg.unknownReferences,
		remainingFromExpr,  /* unresolved expr refs propagate to outer scope */
		[{ nodeId: rootId, name: name.content, cds: data.cds, type: ReferenceType.Function }]
	);

	merged.addEdge(rootId, envirResolution.envirNodeId, EdgeType.Reads);
	let resultEnv = data.environment;
	/* an environment is not copied, so the writes of `with` stay in it just like those of `within` */
	if(dfExpr.out.length > 0) {
		keepCallFor(dfExpr.out, merged, rootId);
		const tempResult = { ...dfExpr, environment: data.environment, graph: merged };
		resultEnv = routeWrittenToEnvir(tempResult, envirResolution, rootId, data.environment).environment;
	}

	const result = withResult(dfDataArg, dfExpr, rootId, { graph: merged, cfgEntry, environment: resultEnv, in: ingoing });
	return callsOpaque(dfExpr.graph, rootId) ? mayWriteInto(dataArg.value, result, rootId, data) : result;
}

/** the calls whose named arguments are the variables of the frame they make, a data frame being a list of its columns */
const FrameMakingCalls: ReadonlySet<BrandedIdentifier> = new Set([Identifier.make('list'), Identifier.make('data.frame')].map(Identifier.getName));

/** The named elements of a `list(a = ..., b = ...)` or `data.frame(a = ...)` written as the data, `undefined` if the data is no such call or the names it binds are unknown (a `...`). */
export function literalListElements<OtherInfo>(dataNode: RNode<OtherInfo & ParentInformation>, data: DataflowProcessorInformation<OtherInfo & ParentInformation>): [BrandedIdentifier, RNode<OtherInfo & ParentInformation>][] | undefined {
	if(!RFunctionCall.isNamed(dataNode, FrameMakingCalls) || !Resolve.isBuiltIn(dataNode.functionName.content, data.environment, ReferenceType.Function)) {
		return undefined;
	}
	const elements: [BrandedIdentifier, RNode<OtherInfo & ParentInformation>][] = [];
	for(const arg of dataNode.arguments) {
		if(RArgument.isEmpty(arg) || arg.value === undefined) {
			continue;
		} else if(arg.name === undefined) {
			if(RSymbol.is(arg.value) && arg.value.content === Identifier.dotdotdot()) {
				return undefined;
			}
			continue;
		}
		elements.push([Identifier.getName(arg.name.content), arg.value]);
	}
	return elements;
}

/**
 * The frame `with(list(...), expr)` and `evalq(expr, list(...))` evaluate `expr` in: the named `elements` of the list,
 * whose parent is the calling environment. `dfData` is the dataflow of the list, which tells the kind of each value.
 */
export function listFrame<OtherInfo>(
	elements: readonly [BrandedIdentifier, RNode<OtherInfo & ParentInformation>][],
	dfData:   DataflowInformation,
	data:     DataflowProcessorInformation<OtherInfo & ParentInformation>
): REnvironmentInformation {
	let frame = REnvironment.pushLocal(data.environment);
	for(const [element, value] of elements) {
		const vertex = dfData.graph.getVertex(value.info.id);
		frame = REnvironment.define({
			nodeId:    value.info.id,
			name:      element,
			type:      DfgVertex.isFunctionDefinition(vertex) ? ReferenceType.Function : DfgVertex.isValue(vertex) ? ReferenceType.Variable : ReferenceType.Unknown,
			definedAt: value.info.id,
			cds:       data.cds,
			/* like `f <- system`, the element holds what its value aliases */
			value:     getAliases([value.info.id], dfData.graph, data.environment)
		}, false, frame);
	}
	return frame;
}

/**
 * `with(list(f = system, x = readline()), f(x))` evaluates `expr` in the {@link listFrame} of the list:
 * `f` is `system` there and `x` the value of `readline()`. Neither `with` nor `within` changes a variable of the caller.
 */
function processWithLiteralList<OtherInfo>(
	name:     RSymbol<OtherInfo & ParentInformation>,
	rootId:   NodeId,
	data:     DataflowProcessorInformation<OtherInfo & ParentInformation>,
	dataNode: RNode<OtherInfo & ParentInformation>,
	expr:     RNode<OtherInfo & ParentInformation>,
	elements: readonly [BrandedIdentifier, RNode<OtherInfo & ParentInformation>][]
): DataflowInformation {
	const dfDataArg = processDataflowFor(dataNode, data);
	const frame = listFrame(elements, dfDataArg, data);
	const dfExpr = processDataflowFor(expr, { ...data, environment: frame });
	const remainingFromExpr: IdentifierReference[] = [];
	linkInputs(dfExpr.unknownReferences, frame, remainingFromExpr, dfExpr.graph, false);
	patchFunctionCall({
		nextGraph:             dfDataArg.graph,
		rootId,
		name,
		data,
		argumentProcessResult: [dfDataArg, dfExpr],
		origin:                BuiltInProcName.With
	});
	const merged = dfDataArg.graph.mergeWith(dfExpr.graph);
	const cfgEntry = ControlFlow.inSequence(merged, [dfDataArg, dfExpr], rootId);
	/* the expression only runs because the call evaluates it, and the frame of the data is gone afterwards */
	keepCallFor(dfExpr.out, merged, rootId);
	return withResult(dfDataArg, dfExpr, rootId, {
		graph:       merged,
		cfgEntry,
		/* only what `<<-` writes beyond the frame stays */
		environment: REnvironment.popLocal(dfExpr.environment),
		/* a read of an element is resolved in the frame, the caller must not resolve it again to a variable of the same name: `x` in `with(list(x = 2), y <- x)` */
		in:          dfDataArg.in.concat(dfExpr.in.filter(r => !bindsForSure(frame.current, r)), dfDataArg.unknownReferences, remainingFromExpr, [{ nodeId: rootId, name: name.content, cds: data.cds, type: ReferenceType.Function }])
	});
}

/** the result of a `with`-like call, the writes of the expression are not visible outside */
function withResult(
	dfData: DataflowInformation,
	dfExpr: DataflowInformation,
	rootId: NodeId,
	rest:   Pick<DataflowInformation, 'graph' | 'cfgEntry' | 'environment' | 'in'>
): DataflowInformation {
	return {
		...rest,
		hooks:             dfData.hooks.concat(dfExpr.hooks),
		exitPoints:        dfData.exitPoints.concat(dfExpr.exitPoints),
		entryPoint:        rootId,
		cfgExit:           rootId,
		out:               [],
		unknownReferences: []
	};
}

/** whether `graph` holds a call other than `rootId` that may run a closure of the data, like `with(e, inc())` */
function callsOpaque(graph: DataflowGraph, rootId: NodeId): boolean {
	return graph.verticesOfType(VertexType.FunctionCall).some(([id, vertex]) => id !== rootId && !vertex.onlyBuiltin);
}

/** whether `dataNode` is not a symbol, or a symbol of which some definition is a parameter of the enclosing function */
function mayBeParameter<OtherInfo>(dataNode: RNode<OtherInfo & ParentInformation>, data: DataflowProcessorInformation<OtherInfo & ParentInformation>): boolean {
	if(!RSymbol.is(dataNode)) {
		return true;
	}
	const defs = Resolve.byNameAndType(dataNode.content, data.environment, ReferenceType.Variable);
	return defs === undefined || defs.some(d => (d.type & ReferenceType.Parameter) !== 0);
}

/** `data` may be an untracked environment `expr` writes into, so later reads of its variable see the call as a maybe redefinition. */
function mayWriteInto<OtherInfo>(
	dataNode: RNode<OtherInfo & ParentInformation>,
	result:   DataflowInformation,
	rootId:   NodeId,
	data:     DataflowProcessorInformation<OtherInfo & ParentInformation>
): DataflowInformation {
	keepCallFor(result.out, result.graph, rootId);
	if(!RSymbol.is(dataNode) || Resolve.byNameAndType(dataNode.content, result.environment, ReferenceType.Variable) === undefined) {
		return result;
	}
	return { ...result, environment: REnvironment.define({ name: dataNode.content, nodeId: rootId, definedAt: rootId, type: ReferenceType.Variable, cds: data.cds }, false, result.environment) };
}

/** a write in `expr` only happens because the call evaluates it */
function keepCallFor(written: readonly IdentifierReference[], graph: DataflowGraph, rootId: NodeId): void {
	for(const w of written) {
		graph.addEdge(w.nodeId, rootId, EdgeType.Reads);
	}
}
