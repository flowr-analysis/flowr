import type { DataflowProcessorInformation } from '../../../../../processor';
import { FunctionSemantics } from '../../../../../fn/function-semantics';
import type { DataflowInformation } from '../../../../../info';
import { processKnownFunctionCall } from '../known-call-handling';
import { Unquote } from '../nse';
import { guard } from '../../../../../../util/assert';
import {
	type PotentiallyEmptyRArgument,
	EmptyArgument,
	RFunctionCall,
	type RUnnamedFunctionCall
} from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { DataMaskingFunctionNames } from '../../../../../environments/data-masking-functions';
import type { ParentInformation } from '../../../../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import { RSymbol } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import { RNode } from '../../../../../../r-bridge/lang-4.x/ast/model/model';
import { NodeId } from '../../../../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { Resolve } from '../../../../../environments/resolve-helper';
import { dataflowLogger } from '../../../../../logger';
import { ControlFlow } from '../../../../control-flow';
import { RawRType, RType } from '../../../../../../r-bridge/lang-4.x/ast/model/type';
import { RExpressionList } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-expression-list';
import { SourceRange } from '../../../../../../util/range';
import { DfgVertex } from '../../../../../graph/vertex';
import { EdgeType } from '../../../../../graph/edge';
import { Identifier, ReferenceType, type BrandedIdentifier, type IdentifierReference } from '../../../../../environments/identifier';
import { toUnnamedArgument } from '../argument/make-argument';
import { processAssignment } from './built-in-assignment';
import { BuiltInProcName } from '../../../../../environments/built-in-proc-name';
import { expensiveTrace, log } from '../../../../../../util/log';
import type { DataflowGraph } from '../../../../../graph/graph';
import { RArgument } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { applyKills, cancelRevivedKills } from '../../../../../environments/apply-kill';
import { uniqueArrayBy } from '../../../../../../util/collections/arrays';

/** Configuration options for the basic R pipe */
interface PipeConfiguration {
	pipePlaceholderName: BrandedIdentifier;
	/** this is for a pipe like `%<>%` which assigns its lhs */
	assignLhs:           boolean;
	/** Whether to return the lhs (e.g., with the TPipe) */
	returnLhs:           boolean;
	/** If so, also allow a symbol instead of a function as rhs, if it is the case, this automatically converts the symbol on the rhs to a function call */
	rhsMightBeSymbol?:   boolean;
}

/** Piping the data in shifts the arguments, so the call's own `all-but-first` marking misses them. */
function markPipedDataMask<OtherInfo>(rhs: RFunctionCall<OtherInfo & ParentInformation>, graph: DataflowGraph): void {
	for(const arg of rhs.arguments) {
		if(RArgument.isEmpty(arg)) {
			continue;
		}
		RNode.visitAst<OtherInfo & ParentInformation>(arg, node => {
			if(FunctionSemantics.call.nse.isUnquote(node, Unquote.Rlang)) {
				return true;
			}
			if(RSymbol.is(node) && FunctionSemantics.call.nse.suppliedByMask(graph, node.info.id)) {
				graph.addEdge(rhs.info.id, node.info.id, EdgeType.NonStandardEvaluation);
			}
			return false;
		});
	}
}

/** `own` followed by the references of `other` to further nodes, linear as long chains of pipes grow these lists */
function unionByNodeId(own: readonly IdentifierReference[], other: readonly IdentifierReference[] = []): IdentifierReference[] {
	const known = new Set(own.map(e => e.nodeId));
	return own.concat(uniqueArrayBy(other, e => e.nodeId).filter(e => !known.has(e.nodeId)));
}

/** The call `(f)()` of the parenthesized expression `called`. */
function callOf<OtherInfo>(called: RExpressionList<OtherInfo & ParentInformation>, { completeAst: { idMap } }: DataflowProcessorInformation<OtherInfo & ParentInformation>): RUnnamedFunctionCall<OtherInfo & ParentInformation> {
	const call: RUnnamedFunctionCall<OtherInfo & ParentInformation> = {
		type:           RType.FunctionCall,
		named:          undefined,
		calledFunction: called,
		arguments:      [],
		lexeme:         called.lexeme ?? '',
		location:       called.location ?? SourceRange.invalid(),
		info:           { ...called.info, id: `${called.info.id}-call` }
	};
	idMap.set(call.info.id, call);
	return call;
}

/** Whether `call` surely runs a function of the program, which takes its arguments lazily */
function callsOwnFunction<OtherInfo>(call: RNode<OtherInfo & ParentInformation>, { environment }: DataflowProcessorInformation<OtherInfo & ParentInformation>): boolean {
	const found = RFunctionCall.isNamed(call) ? Resolve.byNameAndType(call.functionName.content, environment, ReferenceType.Function) : undefined;
	return found !== undefined && found.length > 0 && found.every(d => !NodeId.isBuiltIn(d.nodeId));
}

/** Support for R's pipe functions like `|>` or magrittr's `%>%` */
export function processPipe<OtherInfo>(
	name: RSymbol<OtherInfo & ParentInformation>,
	args: readonly PotentiallyEmptyRArgument<OtherInfo & ParentInformation>[],
	rootId: NodeId,
	data: DataflowProcessorInformation<OtherInfo & ParentInformation>,
	{ pipePlaceholderName, assignLhs, returnLhs, rhsMightBeSymbol = false }: PipeConfiguration
): DataflowInformation {
	if(args.length !== 2) {
		dataflowLogger.warn(`Pipe ${Identifier.toString(name.content)} has something else than 2 arguments, skipping`);
		return processKnownFunctionCall({ name, args, rootId, data, origin: BuiltInProcName.Pipe }).information;
	}

	const [lhs, written] = args.map(e => RArgument.unnamedValueOf(e));
	/* magrittr calls what a parenthesized rhs evaluates to, `x %>% (f)` is `(f)(x)` */
	const callsValue = rhsMightBeSymbol && RExpressionList.is(written) && RExpressionList.groupStart(written)?.content === RawRType.ParenLeft;
	const rhs = callsValue ? callOf(written, data) : written;
	if(callsValue) {
		args = [args[0], toUnnamedArgument(rhs, data.completeAst.idMap)];
	}

	guard(lhs !== undefined && rhs !== undefined, () => `lhs and rhs must be present, but ${JSON.stringify(lhs)} and ${JSON.stringify(rhs)} were found instead.`);

	const occurrenceIds: NodeId[] = [];
	RNode.visitAst<OtherInfo & ParentInformation>(callsValue ? undefined : rhs, (node) => {
		if(RSymbol.is(node) && node.content === pipePlaceholderName) {
			occurrenceIds.push(node.info.id);
		}
		return false;
	});
	const pipedArgumentForRhs = RFunctionCall.is(rhs) && occurrenceIds.length === 0
		? toUnnamedArgument(lhs, data.completeAst.idMap) : EmptyArgument;
	const pipedArgument = RArgument.isUnnamed(pipedArgumentForRhs) ? { rootId: rhs.info.id, argument: pipedArgumentForRhs } : undefined;

	const fCallInfo = processKnownFunctionCall({
		name,
		args,
		rootId,
		data,
		origin:    BuiltInProcName.Pipe,
		/* the call takes the lhs lazily, as any argument of it */
		patchData: (d, i) => i === 1 && pipedArgument !== undefined ? { ...d, pipedArgument }
			: i === 0 && pipedArgument !== undefined && !assignLhs && !returnLhs && callsOwnFunction(rhs, d) ? ControlFlow.withinPromise(d, rhs.info.id) : d
	});
	const processedArguments = fCallInfo.processedArguments;
	let information = fCallInfo.information;

	// If this is an assigning pipe (e.g., %<>%), perform the assignment writeback using the built-in
	// assignment processor: target <- source where target is the original lhs and source is the rhs call
	if(assignLhs) {
		// create unnamed args for target and source
		const targetArg = toUnnamedArgument(lhs, data.completeAst.idMap);
		const sourceArg = toUnnamedArgument(rhs, data.completeAst.idMap);
		// construct a synthetic symbol for the assignment operator '<-'
		const assignSym = {
			type:     RType.Symbol,
			info:     name.info,
			content:  Identifier.make('<-', 'base'),
			lexeme:   '<-',
			location: name.location
		} as RSymbol<OtherInfo & ParentInformation>;

		const assignData = pipedArgument === undefined ? data : { ...data, pipedArgument };
		information = processAssignment(assignSym, [targetArg, sourceArg], rootId, assignData, { canBeReplacement: true, mayHaveMoreArgs: true });
	}

	let treatedAsFunctionCall = false;
	if(RSymbol.is(rhs) && rhsMightBeSymbol) {
		// convert a plain symbol on the RHS into a function-call vertex so we can treat it like `df %>% head`
		const maybeVertex = information.graph.getVertex(rhs.info.id);
		if(maybeVertex && DfgVertex.isUse(maybeVertex)) {
			information.graph.symbolToCall(rhs.info.id, rhs.content, data.environment, data.cds);
			treatedAsFunctionCall = true;
		}
	}

	const argId = lhs.info.id;
	/* a placeholder stands for the lhs wherever it is, in an argument (`x |> f(y = _)`) or at the head of an extraction (`x |> _$a`) */
	if(occurrenceIds.length > 1) {
		log.warn(`Expected exactly one occurrence of the pipe placeholder '${Identifier.toString(pipePlaceholderName)}' in the rhs of the pipe, but found ${occurrenceIds.length}. Linking all occurrences to the lhs.`);
	}
	for(const occId of occurrenceIds) {
		information.graph.addEdge(occId, argId, EdgeType.Reads);
	}
	if(treatedAsFunctionCall || RFunctionCall.is(rhs)) {
		const functionCallNode = information.graph.getVertex(rhs.info.id);
		guard(DfgVertex.isFunctionCall(functionCallNode), () => `Expected function call node with id ${rhs.info.id} to be a function call node, but got ${functionCallNode?.tag} instead.`);

		// without a placeholder the lhs becomes the first argument of the rhs call
		if(occurrenceIds.length === 0) {
			expensiveTrace(dataflowLogger, () => `Linking pipe arg ${argId} as first argument of ${rhs.info.id}`);
			functionCallNode.args.unshift({ name: undefined, nodeId: argId, cds: data.cds, type: ReferenceType.Function });
			information.graph.addEdge(functionCallNode.id, argId, EdgeType.Argument | EdgeType.Reads);
		}

		if(RFunctionCall.isNamed(rhs, DataMaskingFunctionNames)) {
			markPipedDataMask(rhs, information.graph);
		}

	} else if(occurrenceIds.length === 0) {
		dataflowLogger.warn(`Expected rhs of pipe to be a function call, but got ${rhs.type} instead.`);
	}

	const firstArgument = processedArguments[0];
	const secondArgument = processedArguments[1];

	// If requested, return the lhs value (tee/TPipe semantics): add a Returns edge to the lhs entry
	if(firstArgument && returnLhs) {
		information.graph.addEdge(rootId, firstArgument.entryPoint, EdgeType.Returns);
	} else if(secondArgument && !returnLhs) {
		information.graph.addEdge(rootId, secondArgument.entryPoint, EdgeType.Returns);
	}

	const uniqueIn = unionByNodeId(information.in, firstArgument?.in);
	const uniqueOut = unionByNodeId(information.out, firstArgument?.out);
	const uniqueUnknownReferences = unionByNodeId(information.unknownReferences, firstArgument?.unknownReferences);

	const kill = cancelRevivedKills((firstArgument?.kill ?? []).concat(secondArgument?.kill ?? []), uniqueOut);
	const environment = kill.length > 0 ? applyKills(information.environment, kill) : information.environment;

	return {
		...information,
		in:                uniqueIn,
		out:               uniqueOut,
		unknownReferences: uniqueUnknownReferences,
		environment,
		kill:              kill.length > 0 ? kill : information.kill,
		entryPoint:        rootId,
		cfgEntry:          information.cfgEntry
	};
}
