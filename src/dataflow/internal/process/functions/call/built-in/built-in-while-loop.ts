import { hooksUnder } from '../../../../../hooks';
import type { DataflowProcessorInformation } from '../../../../../processor';
import { type ControlDependency, type DataflowInformation, ExitPointType, filterOutLoopExitPoints } from '../../../../../info';
import {
	findNonLocalReads,
	linkCircularRedefinitionsWithinALoop,
	linkInputs,
	produceNameSharedIdMap,
	reapplyLoopExitPoints
} from '../../../../linker';
import { processKnownFunctionCall, processAsDefault } from '../known-call-handling';
import { guard, isUndefined } from '../../../../../../util/assert';
import type { ParentInformation } from '../../../../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import type { PotentiallyEmptyRArgument } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import type { RSymbol } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import type { NodeId } from '../../../../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { dataflowLogger } from '../../../../../logger';
import type { RNode } from '../../../../../../r-bridge/lang-4.x/ast/model/model';
import { EdgeType } from '../../../../../graph/edge';
import { iterating } from '../../../../../eval/resolve/alias-tracking';
import { ControlFlow } from '../../../../control-flow';
import { Identifier, ReferenceType } from '../../../../../environments/identifier';
import { CodeBindings } from '../../../../../eval/resolve/code-bindings';
import { NodeValue } from '../../../../../eval/resolve/node-value';
import { applyCdsToAllInGraphButConstants, applyCdToReferences } from '../../../../../environments/reference-to-maybe';
import { applyKills, makeKillsMaybe } from '../../../../../environments/apply-kill';
import { BuiltInProcName } from '../../../../../environments/built-in-proc-name';
import { RArgument } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { linkAmbientStateWithinLoop } from './built-in-ambient-state';
import { REnvironment } from '../../../../../environments/environment';

/** Process a while loop like `while(cond) { ... }`. */
export function processWhileLoop<OtherInfo>(
	name: RSymbol<OtherInfo & ParentInformation>,
	args: readonly PotentiallyEmptyRArgument<OtherInfo & ParentInformation>[],
	rootId: NodeId,
	data: DataflowProcessorInformation<OtherInfo & ParentInformation>
): DataflowInformation {
	if(args.length !== 2 || RArgument.isEmpty(args[1])) {
		return processAsDefault({ name, args, rootId, data }, () => `While-Loop ${Identifier.toString(name.content)} does not have 2 arguments, skipping`);
	}
	const unpackedArgs = args.map(e => RArgument.unnamedValueOf(e));
	if(unpackedArgs.some(isUndefined)) {
		return processAsDefault({ name, args, rootId, data }, () => `While-Loop ${Identifier.toString(name.content)} has empty arguments in ${JSON.stringify(args)}, skipping`);
	}

	const origEnv = data.environment;
	const values = NodeValue.setOf(unpackedArgs[0]?.info.id, data);
	/* a call before the loop may bind what the condition reads */
	const settled = !CodeBindings.boundByCalls(unpackedArgs[0], data.completeAst.idMap, data.ctx);
	const conditionIsAlways = (value: boolean) => settled && (values?.elements.every(d => d.type === 'logical' && d.value === value) ?? false);
	const conditionIsAlwaysFalse = conditionIsAlways(false);
	/* the body is left out if it never runs */
	if(conditionIsAlwaysFalse) {
		unpackedArgs.pop();
	}

	const iterations = unpackedArgs[1] && iterating(data.environment, unpackedArgs[1]);
	const { information, processedArguments } = processKnownFunctionCall({
		name,
		args:              unpackedArgs as RNode<ParentInformation & OtherInfo>[],
		rootId,
		data:              { ...data, environment: iterations?.within ?? data.environment },
		markAsNSE:         [1],
		customControlFlow: true,
		origin:            BuiltInProcName.WhileLoop
	});
	const [condition, body] = processedArguments;
	const graph = information.graph;

	if(condition !== undefined && conditionIsAlwaysFalse) {
		graph.addEdge(rootId, condition.entryPoint, EdgeType.Reads);
		/* the body never runs, but the condition is still evaluated before the loop is left */
		ControlFlow.branchesTo(graph, condition, rootId, { id: rootId, when: false });
		return {
			unknownReferences: [],
			in:                [{ nodeId: rootId, name: name.content, cds: data.cds, type: ReferenceType.Function }],
			out:               condition.out,
			entryPoint:        rootId,
			cfgEntry:          ControlFlow.entryOf(condition),
			cfgExit:           rootId,
			exitPoints:        [],
			graph,
			environment:       information.environment,
			hooks:             condition.hooks
		};
	}

	guard(condition !== undefined && body !== undefined, () => `While-Loop ${Identifier.toString(name.content)} has no condition or body, impossible!`);
	if(ControlFlow.alwaysExits(condition, data.cds)) {
		dataflowLogger.warn(`While-Loop ${rootId} forces exit in condition, skipping rest`);
		graph.addEdge(rootId, condition.entryPoint, EdgeType.Reads);
		/* the condition's graph went into `graph` already, which a second merge refuses */
		return { ...condition, graph };
	}

	const whenTrue: ControlDependency = { id: rootId, when: true };
	const cdTrue = [whenTrue];
	const bodyRead = body.in.concat(body.unknownReferences);
	applyCdsToAllInGraphButConstants(body.graph, bodyRead, cdTrue);
	const remainingInputs = linkInputs(bodyRead, condition.environment, condition.in.concat(condition.unknownReferences), graph, true);
	applyCdToReferences(body.out, cdTrue);

	const nonLocalReads = findNonLocalReads(graph);
	linkCircularRedefinitionsWithinALoop(graph, produceNameSharedIdMap(nonLocalReads), body.out, body.environment);
	linkAmbientStateWithinLoop(graph, bodyRead.concat(condition.in, condition.unknownReferences), body);
	reapplyLoopExitPoints(body.exitPoints, body.in.concat(body.out, body.unknownReferences), graph);
	/* a `next` still gets back to the condition, any other exit decides how often it runs */
	reapplyLoopExitPoints(body.exitPoints.filter(e => e.type !== ExitPointType.Next), condition.out.concat(condition.in.filter(r => r.type === ReferenceType.Function)), graph);
	/* as the while-loop always evaluates its condition */
	graph.addEdge(rootId, condition.entryPoint, EdgeType.Reads);

	const conditionEntry = ControlFlow.entryOf(condition);
	ControlFlow.branchesTo(graph, condition, ControlFlow.entryOf(body), whenTrue);
	ControlFlow.branchesTo(graph, condition, rootId, { id: rootId, when: false });
	ControlFlow.continuesWith(graph, body, conditionEntry);
	ControlFlow.jumpsTo(graph, body, ExitPointType.Next, conditionEntry);
	ControlFlow.jumpsTo(graph, body, ExitPointType.Break, rootId);
	/* the body's environment carries its side effects (e.g. a `library()` call), the original one stays unless the body surely runs */
	const conditionIsAlwaysTrue = conditionIsAlways(true);
	const bodyEnvironment = REnvironment.append(information.environment, body.environment);
	const loopEnvironment = conditionIsAlwaysTrue ? bodyEnvironment : REnvironment.append(origEnv, bodyEnvironment);
	/* unless the loop always runs, a body removal only happens maybe; apply it as the merge cannot represent it */
	const loopKill = body.kill?.length ? (conditionIsAlwaysTrue ? body.kill : makeKillsMaybe(body.kill, cdTrue)) : undefined;
	const left = loopKill ? applyKills(loopEnvironment, loopKill) : loopEnvironment;
	return {
		unknownReferences: [],
		in:                [{ nodeId: rootId, name: name.content, cds: data.cds, type: ReferenceType.Function }, ...remainingInputs],
		out:               condition.out.concat(body.out),
		entryPoint:        rootId,
		cfgEntry:          conditionEntry,
		cfgExit:           rootId,
		/* unless the body certainly runs, it only jumps away when it runs */
		exitPoints:        filterOutLoopExitPoints(conditionIsAlwaysTrue ? body.exitPoints : body.exitPoints.map(e => ({ ...e, cds: [...e.cds ?? data.cds ?? [], whenTrue] }))),
		graph,
		environment:       iterations?.after(left) ?? left,
		hooks:             condition.hooks.concat(conditionIsAlwaysTrue ? body.hooks : hooksUnder(body.hooks, cdTrue)),
		kill:              loopKill,
	};
}
