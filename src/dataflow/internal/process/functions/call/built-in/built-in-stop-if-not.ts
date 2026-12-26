import type { DataflowProcessorInformation } from '../../../../../processor';
import { type ControlDependency, type DataflowInformation, type ExitPoint, ExitPointType } from '../../../../../info';
import { processKnownFunctionCall } from '../known-call-handling';
import type { ParentInformation } from '../../../../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import type { PotentiallyEmptyRArgument } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import type { RSymbol } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import type { NodeId } from '../../../../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { dataflowLogger } from '../../../../../logger';
import { NodeValue } from '../../../../../eval/resolve/node-value';
import { isNotUndefined } from '../../../../../../util/assert';
import { Identifier } from '../../../../../environments/identifier';
import { BuiltInProcName } from '../../../../../environments/built-in-proc-name';
import { RArgument } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { RExpressionList } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-expression-list';

/**
 * Processes a built-in 'stopifnot' function call.
 * This is special in that it may take a number of boolean expressions either via `...` or
 * via `exprs` for which each expression is now evaluated individually:
 * @example
 * ```r
 * stopifnot(exprs = {
 *   all.equal(pi, 3.1415927)
 *   2 < 2
 *   all(1:10 < 12)
 *   "a" < "b"
 * })
 * ```
 */
export function processStopIfNot<OtherInfo>(
	name: RSymbol<OtherInfo & ParentInformation>,
	args: readonly PotentiallyEmptyRArgument<OtherInfo & ParentInformation>[],
	rootId: NodeId,
	data: DataflowProcessorInformation<OtherInfo & ParentInformation>,
): DataflowInformation {
	const res = processKnownFunctionCall({ name, args, rootId, data, origin: BuiltInProcName.StopIfNot }).information;
	if(args.length === 0) {
		dataflowLogger.warn(`stopifnot (${Identifier.toString(name.content)}) has no argument, assuming trivially true and skipping`);
		return res;
	}

	// R only allows ... or exprs or exprObject, not all, but we over-approximate and collect all, given that they are after '...'
	// we can safely extract named args by full name
	const named = args.filter(RArgument.isNotEmpty);
	const lastNamed = (n: string) => named.filter(a => a.name?.content === n).at(-1);
	const dots = named.filter(a => !['exprObject', 'exprs', 'local'].includes(a.name?.content as string));
	const localArg = lastNamed('local');
	const isAlways = (id: NodeId | undefined, value: boolean) => NodeValue.setOf(id, data)?.elements.every(d => d.type === 'logical' && d.value === value) ?? false;

	// we collect all control dependencies from: all '...', all expressions in 'exprs', and 'exprObject'
	const ids = collectIdsForControl(dots, lastNamed('exprs'), lastNamed('exprObject'), data);
	if(localArg !== undefined) {
		if(!isAlways(localArg.value?.info.id, true)) {
			dataflowLogger.warn(`stopifnot (${Identifier.toString(name.content)}) with non-true 'local' argument is not yet supported, over-approximate`);
			const cds = (data.cds ?? []).concat(Array.from(ids).map(r => ({ id: r, when: false })));
			(res.exitPoints as ExitPoint[]).push({ type: ExitPointType.Error, nodeId: rootId, cds: cds });
			return res;
		}
	}

	const cds: ControlDependency[] = [];
	for(const id of ids) {
		if(isAlways(id, false)) {
			// we know that this fails *always*
			(res.exitPoints as ExitPoint[]).push(data.cds ? { type: ExitPointType.Error, nodeId: rootId, cds: data.cds } : { type: ExitPointType.Error, nodeId: rootId });
			return res;
		}
		if(!isAlways(id, true)) {
			cds.push({
				id:   id,
				when: false // only trigger if it is false
			});
		}
	}

	if(cds.length === 0) {
		dataflowLogger.warn(`stopifnot (${Identifier.toString(name.content)}) has no unknown expressions to evaluate, assuming trivially true and skipping`);
		return res;
	}

	(res.exitPoints as ExitPoint[]).push({ type: ExitPointType.Error, nodeId: rootId, cds: (data.cds ?? []).concat(cds) });
	return res;
}

/** Generator so we can early exit on first always-false */
function* collectIdsForControl<OtherInfo>(
	dots:       readonly RArgument<OtherInfo & ParentInformation>[],
	exprs:      RArgument<OtherInfo & ParentInformation> | undefined,
	exprObject: RArgument<OtherInfo & ParentInformation> | undefined,
	data:       DataflowProcessorInformation<OtherInfo & ParentInformation>
) {
	yield* dots.map(a => a.value?.info.id).filter(isNotUndefined);
	const exprsId = exprs?.value?.info.id;
	if(exprsId) {
		const elem = data.completeAst.idMap.get(exprsId);
		if(RExpressionList.is(elem)) {
			yield* elem.children.map(c => c.info.id);
		} else {
			yield exprsId;
		}
	}
	if(exprObject?.value?.info.id) {
		yield exprObject.value.info.id;
	}
}
