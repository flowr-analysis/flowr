import type { DataflowProcessorInformation } from '../../../../../processor';
import type { DataflowInformation } from '../../../../../info';
import { processKnownFunctionCall } from '../known-call-handling';
import type { ParentInformation } from '../../../../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import {
	type PotentiallyEmptyRArgument,
	RFunctionCall,
	EmptyArgument
} from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { RArgument } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { RSymbol } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import type { RNode } from '../../../../../../r-bridge/lang-4.x/ast/model/model';
import type { NodeId } from '../../../../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import {
	type InGraphIdentifierDefinition,
	type NamedInGraphIdentifierDefinition,
	ReferenceType
} from '../../../../../environments/identifier';
import { BuiltInProcName } from '../../../../../environments/built-in-proc-name';
import { EdgeType } from '../../../../../graph/edge';
import { VertexType } from '../../../../../graph/vertex';
import { handleUnknownSideEffect } from '../../../../../graph/unknown-side-effect';
import { envirOf, resolveEnvirArgOrAmbiguous, resolveFirstEnvirArg, routeWrittenToEnvir, suppliesArg, unknownIfAmbiguous } from './built-in-envir-utils';
import { linkFieldReads } from '../../../../linker';
import type { FnSig } from '../../../../../environments/built-in-props';
import { Resolve } from '../../../../../environments/resolve-helper';
import { REnvironment } from '../../../../../environments/environment';
import { noteOwnMethod, noteUnknownMethods } from './built-in-expression-list';

/**
 * Processes a call listing what an environment holds (`ls`, `objects`), which reads every binding in it: the
 * answer changes with each one, so each has to stay.
 */
export function processEnvContents<OtherInfo>(
	name:   RSymbol<OtherInfo & ParentInformation>,
	args:   readonly PotentiallyEmptyRArgument<OtherInfo & ParentInformation>[],
	rootId: NodeId,
	data:   DataflowProcessorInformation<OtherInfo & ParentInformation>,
	{ sig }: { sig?: FnSig } = {}
): DataflowInformation {
	const result = processKnownFunctionCall({ name, args, rootId, data, origin: BuiltInProcName.EnvContents }).information;

	const formals = ['envir', 'name'];
	const resolution = resolveFirstEnvirArg(args, data, sig, formals);
	if(!resolution && suppliesArg(args, sig, formals)) {
		return result;
	}
	for(const defs of (resolution?.envDef.envState ?? data.environment).current.memory.values()) {
		linkFieldReads(result.graph, rootId, defs, false);
	}
	return result;
}

function listLiteralOf<OtherInfo>(
	node: RNode<OtherInfo & ParentInformation> | undefined,
	data: DataflowProcessorInformation<OtherInfo & ParentInformation>
): RFunctionCall<OtherInfo & ParentInformation> | undefined {
	if(RFunctionCall.isNamed(node, 'list')
		&& Resolve.isBuiltIn(node.functionName.content, data.environment, ReferenceType.Function)) {
		return node;
	}
	if(!RSymbol.is(node)) {
		return undefined;
	}
	for(const def of Resolve.byNameAndType(node.content, data.environment, ReferenceType.Variable) ?? []) {
		for(const value of (def as InGraphIdentifierDefinition).value ?? []) {
			const literal = listLiteralOf(data.completeAst.idMap.get(value), data);
			if(literal !== undefined) {
				return literal;
			}
		}
	}
	return undefined;
}

/**
 * Processes `list2env(x, envir)`, which binds each named element of the list in the target environment; an
 * unresolvable list leaves the call with an unknown side effect rather than with no effect at all.
 */
export function processListToEnv<OtherInfo>(
	name:   RSymbol<OtherInfo & ParentInformation>,
	args:   readonly PotentiallyEmptyRArgument<OtherInfo & ParentInformation>[],
	rootId: NodeId,
	data:   DataflowProcessorInformation<OtherInfo & ParentInformation>,
	config: { sig?: FnSig } = {}
): DataflowInformation {
	const result = processKnownFunctionCall({ name, args, rootId, data, origin: BuiltInProcName.ListToEnv }).information;

	const envirRouting = resolveEnvirArgOrAmbiguous(args, data, config.sig);
	if(unknownIfAmbiguous(envirRouting, result, rootId)) {
		return result;
	}

	const first = args.length >= 1 && args[0] !== EmptyArgument ? RArgument.valueOf(args[0]) : undefined;
	const literal = listLiteralOf(first, data);
	if(literal === undefined) {
		handleUnknownSideEffect(result.graph, result.environment, rootId);
		noteUnknownMethods(result.environment, rootId);
		return result;
	}

	const written: NamedInGraphIdentifierDefinition[] = [];
	for(const arg of literal.arguments) {
		if(RArgument.isEmpty(arg) || arg.name === undefined || arg.value === undefined) {
			continue;
		}
		const definition: NamedInGraphIdentifierDefinition = { type: ReferenceType.Variable, name: arg.name.content, nodeId: arg.info.id, definedAt: rootId, cds: data.cds };
		written.push(definition);
		/* the element is a definition of its name, as the target of `assign` is, also where it is piped in from a graph of its own, which the pipe merges */
		if(result.graph.hasVertex(arg.info.id)) {
			result.graph.setDefinitionOfVertex(definition, [arg.value.info.id]);
		} else {
			result.graph.addVertex({ tag: VertexType.VariableDefinition, id: arg.info.id, cds: data.cds, source: [arg.value.info.id] }, undefined, false);
		}
		result.graph.addEdge(arg.info.id, arg.value.info.id, EdgeType.DefinedBy);
		result.graph.addEdge(arg.info.id, rootId, EdgeType.DefinedBy);
		result.graph.addEdge(rootId, arg.value.info.id, EdgeType.Reads);
	}
	/* without `envir` the elements go into a new environment, which the call returns */
	if(!suppliesArg(args, config.sig, ['envir'])) {
		return result;
	}
	if(written.length === 0) {
		handleUnknownSideEffect(result.graph, result.environment, rootId);
		noteUnknownMethods(result.environment, rootId);
		return result;
	}

	let environment = result.environment;
	for(const definition of written) {
		environment = REnvironment.define(definition, false, environment);
		noteOwnMethod(definition.name, environment, data.ctx);
	}
	const defined = { ...result, environment, out: [...result.out, ...written] };

	const envirResolution = envirOf(envirRouting);
	return envirResolution ? routeWrittenToEnvir(defined, envirResolution, rootId, data.environment, rootId) : defined;
}
