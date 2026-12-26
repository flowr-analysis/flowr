import type { DataflowProcessorInformation } from '../../../../../processor';
import { FunctionSemantics } from '../../../../../fn/function-semantics';
import { type DataflowInformation, ExitPointType, filterOutLoopExitPoints } from '../../../../../info';
import { findNonLocalReads, linkCircularRedefinitionsWithinALoop, produceNameSharedIdMap, reapplyLoopExitPoints } from '../../../../linker';
import { processKnownFunctionCall, processAsDefault } from '../known-call-handling';
import { guard } from '../../../../../../util/assert';
import type { ParentInformation } from '../../../../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import type { PotentiallyEmptyRArgument } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import type { RSymbol } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import type { NodeId } from '../../../../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { Identifier } from '../../../../../environments/identifier';
import { BuiltInProcName } from '../../../../../environments/built-in-proc-name';
import { iterating } from '../../../../../eval/resolve/alias-tracking';
import { ControlFlow } from '../../../../control-flow';
import { applyKills } from '../../../../../environments/apply-kill';
import { RArgument } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { linkAmbientStateWithinLoop } from './built-in-ambient-state';

/**
 * Process a built-in repeat loop function call like `repeat { ... }`.
 * @param name   - The name of the function being called.
 * @param args   - The arguments passed to the function.
 * @param rootId - The root node ID for the current processing context.
 * @returns      - The resulting dataflow information after processing the repeat loop.
 */
export function processRepeatLoop<OtherInfo>(
	name: RSymbol<OtherInfo & ParentInformation>,
	args: readonly PotentiallyEmptyRArgument<OtherInfo & ParentInformation>[],
	rootId: NodeId,
	data: DataflowProcessorInformation<OtherInfo & ParentInformation>
): DataflowInformation {
	if(args.length !== 1 || RArgument.isEmpty(args[0])) {
		return processAsDefault({ name, args, rootId, data }, () => `Repeat-Loop ${Identifier.toString(name.content)} does not have 1 argument, skipping`);
	}

	const unpacked = RArgument.unnamedValueOf(args[0]);
	const iterations = unpacked && iterating(data.environment, unpacked);
	const { information, processedArguments } = processKnownFunctionCall({
		name,
		args:      unpacked ? [unpacked] : args,
		rootId,
		data:      { ...data, environment: iterations?.within ?? data.environment },
		sig:       FunctionSemantics.call.signature.every,
		patchData: (d, i) => {
			if(i === 0) {
				return { ...d, cds: [...d.cds ?? [], { id: rootId }] };
			}
			return d;
		},
		markAsNSE:         [0],
		customControlFlow: true,
		origin:            BuiltInProcName.RepeatLoop
	});

	const body = processedArguments[0];
	guard(body !== undefined, () => `Repeat-Loop ${Identifier.toString(name.content)} has no body, impossible!`);

	linkCircularRedefinitionsWithinALoop(information.graph, produceNameSharedIdMap(findNonLocalReads(information.graph)), body.out, body.environment);
	linkAmbientStateWithinLoop(information.graph, body.in.concat(body.unknownReferences), body);
	reapplyLoopExitPoints(body.exitPoints, body.in.concat(body.out, body.unknownReferences), information.graph);

	information.exitPoints = filterOutLoopExitPoints(information.exitPoints);

	const graph = information.graph;
	const bodyEntry = ControlFlow.entryOf(body);
	ControlFlow.continuesWith(graph, body, bodyEntry);
	ControlFlow.jumpsTo(graph, body, ExitPointType.Next, bodyEntry);
	ControlFlow.jumpsTo(graph, body, ExitPointType.Break, rootId);

	/* the body is evaluated in the enclosing environment, so its definitions and removals have to bubble up */
	const kill = body.kill?.length ? body.kill : undefined;
	const leftByBreak = body.exitPoints.some(e => e.type === ExitPointType.Break);
	if(!leftByBreak) {
		/* without a `break` the loop never terminates, so nothing ever reaches the repeat vertex */
		information.exitPoints = information.exitPoints.filter(e => e.type !== ExitPointType.Default || e.nodeId !== rootId);
	}
	/* the body always runs at least once, so a removal within it is certain */
	const environment = applyKills(information.environment, kill);
	return {
		...information,
		cfgEntry:    bodyEntry,
		cfgExit:     leftByBreak ? rootId : undefined,
		out:         information.out.concat(body.out),
		environment: iterations?.after(environment) ?? environment,
		kill
	};
}
