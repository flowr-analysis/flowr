import { MatchArgs } from '../../../../../graph/match-args';
import type { DataflowProcessorInformation } from '../../../../../processor';
import type { DataflowInformation } from '../../../../../info';
import { processKnownFunctionCall } from '../known-call-handling';
import type { ParentInformation } from '../../../../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import {
	type PotentiallyEmptyRArgument,
	RFunctionCall
} from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { RArgument } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { RSymbol } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import type { RNode } from '../../../../../../r-bridge/lang-4.x/ast/model/model';
import type { NodeId } from '../../../../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import {
	type BrandedIdentifier,
	type InGraphIdentifierDefinition,
	type NamedInGraphIdentifierDefinition,
	ReferenceType
} from '../../../../../environments/identifier';
import { BuiltInProcName } from '../../../../../environments/built-in-proc-name';
import { EdgeType } from '../../../../../graph/edge';
import { VertexType } from '../../../../../graph/vertex';
import { handleUnknownSideEffect } from '../../../../../graph/unknown-side-effect';
import { envirOf, resolveEnvirArgOrAmbiguous, resolveFirstEnvirArg, routeWrittenToEnvir, suppliesArg } from './built-in-envir-utils';
import { linkFieldReads } from '../../../../linker';
import type { FnSig } from '../../../../../environments/built-in-props';
import { Resolve } from '../../../../../environments/resolve-helper';
import { REnvironment } from '../../../../../environments/environment';
import { bindsUnknownNames, cannotBeFunction, noteOwnMethod } from './built-in-expression-list';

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

/** Collects in `literals` every `list(...)` call `node` may stand for, and returns whether these are all it may be. */
function collectListLiterals<OtherInfo>(
	node: RNode<OtherInfo & ParentInformation> | undefined,
	data: DataflowProcessorInformation<OtherInfo & ParentInformation>,
	literals: Set<RFunctionCall<OtherInfo & ParentInformation>>,
	seen: Set<NodeId> = new Set()
): boolean {
	if(RFunctionCall.isNamed(node, 'list')
		&& Resolve.isBuiltIn(node.functionName.content, data.environment, ReferenceType.Function)) {
		literals.add(node);
		return true;
	}
	if(!RSymbol.is(node) || seen.has(node.info.id)) {
		return false;
	}
	seen.add(node.info.id);
	const values = (Resolve.byNameAndType(node.content, data.environment, ReferenceType.Variable) ?? []).map(def => (def as InGraphIdentifierDefinition).value ?? []);
	let complete = values.length > 0 && values.every(v => v.length > 0);
	for(const value of values.flat()) {
		complete = collectListLiterals(data.completeAst.idMap.get(value), data, literals, seen) && complete;
	}
	return complete;
}

/**
 * Processes `list2env(x, envir)`, which binds each named element of the list in the target environment, or, with a `...` in its signature,
 * a call like `env_bind(.env, x = 1)` listing the elements itself; an unresolvable list leaves the call with an unknown side effect rather than with no effect at all.
 */
export function processListToEnv<OtherInfo>(
	name:   RSymbol<OtherInfo & ParentInformation>,
	args:   readonly PotentiallyEmptyRArgument<OtherInfo & ParentInformation>[],
	rootId: NodeId,
	data:   DataflowProcessorInformation<OtherInfo & ParentInformation>,
	{ sig, environmentArg = 'envir' }: { sig?: FnSig, environmentArg?: BrandedIdentifier } = {}
): DataflowInformation {
	const result = processKnownFunctionCall({ name, args, rootId, data, origin: BuiltInProcName.ListToEnv }).information;

	const literals = new Set<RFunctionCall<OtherInfo & ParentInformation>>();
	const formals = sig?.map(([formal]) => formal) ?? ['x'];
	const bound = MatchArgs.toNames<OtherInfo & ParentInformation>(args, formals);
	const listed = formals.includes('...') ? args.filter(a => a !== bound.get(environmentArg)) : undefined;
	/* `!!!l` and `!!n := v` bind names not written down */
	const complete = listed?.every(a => !RArgument.isEmpty(a) && a.name !== undefined) ?? collectListLiterals(RArgument.valueOf(bound.get('x')), data, literals);
	const elements = listed ?? literals.values().flatMap(l => l.arguments).toArray();
	const bindsUnknown = () => complete && elements.every(e => cannotBeFunction(RArgument.valueOf(e), data.environment, result.graph, data.ctx))
		? handleUnknownSideEffect(result.graph, result.environment, rootId) : bindsUnknownNames(result.graph, result.environment, rootId);

	const envirRouting = resolveEnvirArgOrAmbiguous(args, data, sig, environmentArg);
	if(envirRouting === 'ambiguous') {
		bindsUnknown();
		return result;
	}
	if(!complete) {
		bindsUnknown();
	}
	if(elements.length === 0) {
		return result;
	}
	/* with several lists it may be, none of the names is surely bound */
	const cds = complete && literals.size <= 1 ? data.cds : [...data.cds ?? [], { id: rootId, when: true }];

	const written: NamedInGraphIdentifierDefinition[] = [];
	for(const arg of elements) {
		if(RArgument.isEmpty(arg) || arg.name === undefined || arg.value === undefined) {
			continue;
		}
		const definition: NamedInGraphIdentifierDefinition = { type: ReferenceType.Variable, name: arg.name.content, nodeId: arg.info.id, definedAt: rootId, cds };
		written.push(definition);
		/* the element is a definition of its name, as the target of `assign` is, also where it is piped in from a graph of its own, which the pipe merges */
		if(result.graph.hasVertex(arg.info.id)) {
			result.graph.setDefinitionOfVertex(definition, [arg.value.info.id]);
		} else {
			result.graph.addVertex({ tag: VertexType.VariableDefinition, id: arg.info.id, cds, source: [arg.value.info.id] }, undefined, false);
		}
		result.graph.addEdge(arg.info.id, arg.value.info.id, EdgeType.DefinedBy);
		result.graph.addEdge(arg.info.id, rootId, EdgeType.DefinedBy);
		result.graph.addEdge(rootId, arg.value.info.id, EdgeType.Reads);
	}
	/* without `envir` the elements go into a new environment, which the call returns */
	if(!suppliesArg(args, sig, [environmentArg])) {
		return result;
	}
	if(written.length === 0) {
		bindsUnknown();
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
