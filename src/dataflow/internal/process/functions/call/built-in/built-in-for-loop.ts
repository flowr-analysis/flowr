import type { Writable } from 'ts-essentials';
import { hooksUnder } from '../../../../../hooks';
import { RArgument } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { type DataflowProcessorInformation, processDataflowFor } from '../../../../../processor';
import { DataflowInformation, ExitPointType, filterOutLoopExitPoints } from '../../../../../info';
import { findNonLocalReads, linkCircularRedefinitionsWithinALoop, produceNameSharedIdMap, reapplyLoopExitPoints } from '../../../../linker';
import { processAsDefault } from '../known-call-handling';
import { guard } from '../../../../../../util/assert';
import { patchFunctionCall } from '../common';
import { dataflowLogger } from '../../../../../logger';
import type { AstIdMap, ParentInformation } from '../../../../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import { EmptyArgument, type PotentiallyEmptyRArgument, RFunctionCall } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import type { NodeId } from '../../../../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { EdgeType } from '../../../../../graph/edge';
import { iterating, type ResolveInfo  } from '../../../../../eval/resolve/alias-tracking';
import { ControlFlow } from '../../../../control-flow';
import { RSymbol } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import { type BrandedIdentifier, type EnvHolderDefinition, type IdentifierDefinition, type IdentifierReference, hasEnvState, Identifier, ReferenceType } from '../../../../../environments/identifier';
import { applyCdsToAllInGraphButConstants, applyCdToReferences } from '../../../../../environments/reference-to-maybe';
import { applyKills, makeKillsMaybe } from '../../../../../environments/apply-kill';
import { BuiltInProcName } from '../../../../../environments/built-in-proc-name';
import { linkAmbientStateWithinLoop } from './built-in-ambient-state';
import { NodeValue } from '../../../../../eval/resolve/node-value';
import { CodeBindings } from '../../../../../eval/resolve/code-bindings';
import { isValue, type Value } from '../../../../../eval/values/r-value';
import { RLoopConstructs, RNode } from '../../../../../../r-bridge/lang-4.x/ast/model/model';
import type { DataflowGraph } from '../../../../../graph/graph';
import type { RForLoop } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-for-loop';
import { RBreak } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-break';
import { RNext } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-next';
import { RFunctionDefinition } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';
import { RBinaryOp } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-binary-op';
import { DfgVertex } from '../../../../../graph/vertex';
import { REnvironment, type REnvironmentInformation } from '../../../../../environments/environment';
import { Resolve } from '../../../../../environments/resolve-helper';
import { envirOf, holdersOf, rebindHolders, resolveDefsToEnvirResolution, resolveSymbolToEnvir } from './built-in-envir-utils';
import { resolveListToEnvState } from './built-in-list';
import { uniqueArray } from '../../../../../../util/collections/arrays';

const ScalarTypes: ReadonlySet<Value['type']> = new Set(['interval', 'number', 'string', 'logical']);

/** a value R iterates over at least once, `NULL` and empty vectors are the ones it does not */
function hasElement(value: Value): boolean {
	return value.type === 'vector' ? Array.isArray(value.elements) && value.elements.some(isValue) : ScalarTypes.has(value.type);
}

/** a value R iterates over no round: `NULL` and an empty vector */
const hasNoElement = (value: Value) => value.type === 'null' || value.type === 'vector' && Array.isArray(value.elements) && value.elements.length === 0;

type Against<OtherInfo> = DataflowProcessorInformation<OtherInfo & ParentInformation> | ResolveInfo;

/** whether the node certainly holds a value and every value it may hold satisfies `holds` */
function alwaysHolds<OtherInfo>(node: RNode<OtherInfo & ParentInformation>, against: Against<OtherInfo>, holds: (value: Value) => boolean): boolean {
	const values = NodeValue.setOf(node.info.id, against)?.elements;
	return values !== undefined && values.length > 0 && values.every(holds);
}

/** `a:b` always has an element or fails, unless both sides are factors, which a plain value is not */
function isNonEmptyRange<OtherInfo>(vector: RNode<OtherInfo & ParentInformation>, graph: DataflowGraph, against: Against<OtherInfo>): boolean {
	if(!RBinaryOp.is(vector) || vector.operator !== ':') {
		return false;
	}
	if(!DfgVertex.hasOrigin(graph.getVertex(vector.info.id), BuiltInProcName.Default)) {
		return false;
	}
	return [vector.lhs, vector.rhs].some(side => alwaysHolds(side, against, v => v.type !== 'vector' && hasElement(v)));
}

/**
 * R's `seq(n)` of a number `n` (`1:n`, so never empty: `seq(0)` is `c(1, 0)`) and `seq_along(x)` of an `x` with an
 * element, as the built-in functions of R, not functions the code defines under their names
 */
function isNonEmptySeq<OtherInfo>(vector: RNode<OtherInfo & ParentInformation>, graph: DataflowGraph, against: Against<OtherInfo>): boolean {
	const vertex = graph.getVertex(vector.info.id);
	if(!RFunctionCall.isNamed(vector) || vector.arguments.length !== 1 || !(DfgVertex.hasOrigin(vertex, BuiltInProcName.Default) || DfgVertex.hasOrigin(vertex, BuiltInProcName.DefaultReadAllArgs))) {
		return false;
	}
	const arg = vector.arguments[0];
	if(arg === EmptyArgument || arg.name !== undefined || arg.value === undefined) {
		return false;
	}
	const name = Identifier.getName(vector.functionName.content);
	if(name === 'seq') {
		return alwaysHolds(arg.value, against, v => v.type === 'number' || v.type === 'interval');
	}
	return name === 'seq_along' && alwaysHolds(arg.value, against, hasElement);
}

/** whether the loop iterates over a vector with an element, so it runs its body at least once */
const iterates = <OtherInfo>(vector: RNode<OtherInfo & ParentInformation>, graph: DataflowGraph, against: Against<OtherInfo>) => isNonEmptyRange(vector, graph, against) || isNonEmptySeq(vector, graph, against) || alwaysHolds(vector, against, hasElement);

/**
 * Whether the for loop certainly runs its body to the end once, as {@link processForLoop} defines what the body defines as definitely
 * as the code around the loop: it iterates over a vector with an element, and no `break` or `next` of its own cuts the first iteration short.
 */
export function runsBodyOnce(loop: RForLoop<ParentInformation>, info: ResolveInfo & { readonly idMap: AstIdMap, readonly graph: DataflowGraph }): boolean {
	const cuts = [...RNode.collectAllIds(loop.body)].some(id => {
		const node = info.idMap.get(id);
		return (RBreak.is(node) || RNext.is(node)) && RNode.findEnclosing(id, info.idMap, n => RFunctionDefinition.is(n) || RLoopConstructs.is(n)) === loop.info.id;
	});
	return !cuts && iterates(loop.vector, info.graph, info);
}

/** The variables holding the environments that `vector` is a list of. */
function environmentsIn<OtherInfo>(vector: RNode<OtherInfo & ParentInformation>, graph: DataflowGraph, data: DataflowProcessorInformation<OtherInfo & ParentInformation>): readonly EnvHolderDefinition[] {
	const list = DfgVertex.hasOrigin(graph.getVertex(vector.info.id), BuiltInProcName.List) ? resolveListToEnvState(vector, data)
		: RSymbol.is(vector) ? resolveSymbolToEnvir(vector.content, vector.info.id, data)?.envDef.envState : undefined;
	const held = list?.current.list === true ? [...list.current.memory.values()].flat() : [];
	return uniqueArray(held.flatMap(d => hasEnvState(d) && d.envId !== undefined && d.name !== undefined ? holdersOf(data.environment, { ...d, name: d.name }).slice(1, 2) : []));
}

/** Adds what the loop wrote into the environment `element` tracks for its `variables` (`for(x in list(a, b)) x$v <- 1`) to each environment it may have been. */
function writeIntoEach(elements: readonly EnvHolderDefinition[], element: REnvironmentInformation, body: REnvironmentInformation, variables: readonly IdentifierReference[], environment: REnvironmentInformation, loop: NodeId): REnvironmentInformation {
	const before = new Set([...element.current.memory.values()].flat());
	const written = variables.flatMap(v => v.name === undefined ? [] : Resolve.byName(v.name, body) ?? []).filter(hasEnvState)
		.flatMap(d => [...d.envState.current.memory.values()].flat()).filter(d => !before.has(d));
	for(const holder of written.length === 0 ? [] : elements) {
		const now = holdersOf(environment, holder).at(-1) ?? holder;
		environment = rebindHolders(environment, now, { ...now.envState, current: now.envState.current.defineAll(written.flatMap(d => d.name === undefined ? [] : [{ ...d, name: d.name, cds: d.cds ?? [] }])) }, loop);
	}
	return environment;
}

/** Processes a for-loop call: `for(<variable> in <vector>) <body>` desugared as a call of `for` with the three as arguments. */
export function processForLoop<OtherInfo>(
	name: RSymbol<OtherInfo & ParentInformation>,
	args: readonly PotentiallyEmptyRArgument<OtherInfo & ParentInformation>[],
	rootId: NodeId,
	data: DataflowProcessorInformation<OtherInfo & ParentInformation>
): DataflowInformation {
	if(args.length !== 3) {
		return processAsDefault({ name, args, rootId, data }, () => `For-Loop ${Identifier.toString(name.content)} does not have three arguments, skipping`);
	}

	const [variableArg, vectorArg, bodyArg] = args.map(e => RArgument.unnamedValueOf(e));
	guard(variableArg !== undefined && vectorArg !== undefined && bodyArg !== undefined, () => `For-Loop ${JSON.stringify(args)} has missing arguments! Bad!`);
	const vector = processDataflowFor(vectorArg, data);
	if(ControlFlow.alwaysExits(vector, data.cds)) {
		dataflowLogger.warn(`For-Loop ${rootId} forces exit in vector, skipping rest`);
		return vector;
	}

	/* resolved before the loop variable is bound, as it may share the name of what the vector reads */
	const nonEmpty = iterates(vectorArg, vector.graph, data);
	/* a vector with no element in any order of the code (`seq_len(0)`) never runs the body, so nothing in it happens */
	const empty = CodeBindings.inAnyOrder(vectorArg, data.completeAst.idMap, data.ctx) && alwaysHolds(vectorArg, data, hasNoElement);
	const variable = processDataflowFor(variableArg, { ...data, environment: vector.environment });
	let headEnvironments = variable.environment;
	/* only the vector's references and entry point are read past this, its graph is not */
	const headGraph = variable.graph.mergeWith(vector.graph, true, true);

	const writtenVariable = variable.unknownReferences.concat(variable.in);
	const elements = data.ctx.config.solver.trackEnvironments ? environmentsIn(vectorArg, vector.graph, data) : [];
	const element = envirOf(resolveDefsToEnvirResolution(elements, vectorArg.info.id, data))?.envDef.envState;
	for(const write of writtenVariable) {
		const definition = {
			...write,
			definedAt: rootId,
			type:      ReferenceType.Unknown,
			value:     [vectorArg.info.id],
			iterated:  true,
			...element === undefined ? {} : { envState: element }
		} as IdentifierDefinition & { name: BrandedIdentifier };
		headEnvironments = REnvironment.define(definition, false, headEnvironments);
	}
	const iterations = iterating(headEnvironments, bodyArg);
	(data as Writable<typeof data>).environment = iterations.within;

	const body = empty ? DataflowInformation.initialize(bodyArg.info.id, data) : processDataflowFor(bodyArg, data);
	const cd = [{ id: rootId, when: true }];
	const bodyRefs = body.in.concat(body.unknownReferences);
	applyCdsToAllInGraphButConstants(body.graph, bodyRefs, cd);
	/* likewise the body's, what is taken from it afterwards are its references, exit points and hooks */
	const nextGraph = headGraph.mergeWith(body.graph, true, true);

	/* the reads with a non-local resolve may be affected by a circular redefinition */
	const nameIdShares = produceNameSharedIdMap(findNonLocalReads(nextGraph, new Set(writtenVariable.map(w => w.nodeId))));

	for(const write of writtenVariable) {
		nextGraph.addEdge(write.nodeId, vector.entryPoint, EdgeType.DefinedBy);
		nextGraph.addEdge(write.nodeId, rootId, EdgeType.DefinedBy);
		nextGraph.setDefinitionOfVertex(write, [vector.entryPoint]);
	}

	/* a `break` or `next` may cut the first iteration short */
	const once = nonEmpty && !body.exitPoints.some(e => e.type === ExitPointType.Break || e.type === ExitPointType.Next);
	/* a body that certainly runs defines as definitely as the code around the loop */
	if(!once) {
		applyCdToReferences(body.out, cd);
	}
	const outgoing = vector.out.concat(variable.out, writtenVariable, body.out);

	linkCircularRedefinitionsWithinALoop(nextGraph, nameIdShares, body.out, body.environment);
	const ambientReads = linkAmbientStateWithinLoop(nextGraph, bodyRefs, body);

	/* the loop variable is bound by the head whenever the body runs, so reads of it are not ingoing */
	const loopVariables = new Set(writtenVariable.map(w => w.name));
	const bodyReadsOfOthers = [...nameIdShares.entries()].filter(([n]) => !loopVariables.has(n)).flatMap(([, refs]) => refs);

	reapplyLoopExitPoints(body.exitPoints, body.in.concat(body.out, body.unknownReferences), nextGraph);

	patchFunctionCall({ nextGraph, rootId, name, data, argumentProcessResult: [variable, vector, body], origin: BuiltInProcName.ForLoop });
	if(!empty) {
		nextGraph.addEdge(rootId, body.entryPoint, EdgeType.NonStandardEvaluation);
	}
	nextGraph.addEdge(rootId, vector.entryPoint, EdgeType.Reads);

	const variableEntry = ControlFlow.entryOf(variable);
	ControlFlow.continuesWith(nextGraph, vector, variableEntry);
	ControlFlow.branchesTo(nextGraph, variable, ControlFlow.entryOf(body), cd[0]);
	ControlFlow.branchesTo(nextGraph, variable, rootId, { id: cd[0].id, when: false });
	ControlFlow.continuesWith(nextGraph, body, variableEntry);
	ControlFlow.jumpsTo(nextGraph, body, ExitPointType.Next, variableEntry);
	ControlFlow.jumpsTo(nextGraph, body, ExitPointType.Break, rootId);

	// unless the body certainly runs, a removal within it only happens maybe; apply it as the merge cannot represent it
	const loopKill = body.kill?.length ? (once ? body.kill : makeKillsMaybe(body.kill, cd)) : undefined;
	const loopEnvironment = once ? body.environment : REnvironment.append(vector.environment, REnvironment.append(headEnvironments, body.environment));

	const after = iterations.after(loopKill ? applyKills(loopEnvironment, loopKill) : loopEnvironment);

	return {
		unknownReferences: [],
		/* we only want those not bound by a local variable */
		in:                [{ nodeId: rootId, name: name.content, cds: data.cds, type: ReferenceType.Function }, ...vector.unknownReferences, ...bodyReadsOfOthers, ...bodyRefs.filter(r => r.outside !== undefined), ...ambientReads],
		out:               outgoing,
		graph:             nextGraph,
		entryPoint:        rootId,
		cfgEntry:          ControlFlow.entryOf(vector),
		cfgExit:           rootId,
		/* unless the body certainly runs, it only jumps away when it runs */
		exitPoints:        filterOutLoopExitPoints(once ? body.exitPoints : body.exitPoints.map(e => ({ ...e, cds: [...e.cds ?? data.cds ?? [], cd[0]] }))),
		environment:       element === undefined ? after : writeIntoEach(elements, element, body.environment, writtenVariable, after, rootId),
		hooks:             variable.hooks.concat(vector.hooks, once ? body.hooks : hooksUnder(body.hooks, cd)),
		kill:              loopKill,
	};
}
