import { RFunctionCall } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { RSymbol } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import type { RNode } from '../../../../../../r-bridge/lang-4.x/ast/model/model';
import type { ParentInformation } from '../../../../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import type { DataflowProcessorInformation } from '../../../../../processor';
import { hasEnvState, Identifier, ReferenceType, type InGraphReferenceType } from '../../../../../environments/identifier';
import { type REnvironmentInformation, REnvironment } from '../../../../../environments/environment';
import { Resolve } from '../../../../../environments/resolve-helper';
import type { DataflowGraph } from '../../../../../graph/graph';
import { environmentMadeBy } from './built-in-new-env';
import { RArgument } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { RFunctionDefinition } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';

/** Whether `node` denotes a function: a definition written down, or a symbol that resolves to one in `environment`. */
export function holdsFunction<OtherInfo>(
	node:        RNode<OtherInfo & ParentInformation>,
	environment: REnvironmentInformation
): boolean {
	return RFunctionDefinition.is(node)
		|| (RSymbol.is(node) && (Resolve.byNameAndType(node.content, environment, ReferenceType.Function)?.length ?? 0) > 0);
}

/**
 * Records a `list(...)`'s entries as a resolvable pseudo-env, so `d$foo(...)`, `d[["foo"]](...)` and `d[[1]](...)`
 * link to them; `undefined` if none. An entry is reachable under its name and, since R numbers list entries as
 * they are written, under its position as well. By default only the entries holding a function or a tracked environment are recorded,
 * which is what makes a call and a write through the container resolve; `values` records the rest too.
 */
export function resolveListToEnvState<OtherInfo>(
	source: RNode<OtherInfo & ParentInformation>,
	data:   Pick<DataflowProcessorInformation<never>, 'environment'>,
	values  = false,
	graph?: DataflowGraph
): REnvironmentInformation | undefined {
	if(!RFunctionCall.isNamed(source)) {
		return undefined;
	}
	let envState = REnvironment.pushLocal(data.environment);
	let found = false;
	let position = 0;
	for(const arg of source.arguments) {
		position++;
		if(RArgument.isEmpty(arg) || arg.value === undefined) {
			continue;
		}
		const value = arg.value;
		const isFn = holdsFunction(value, data.environment);
		const held = RSymbol.is(value) ? Resolve.byNameAndType(value.content, data.environment, ReferenceType.Variable) : undefined;
		const holder = held?.length === 1 && hasEnvState(held[0]) ? held[0] : undefined;
		const nested = holder === undefined && RFunctionCall.isNamed(value, 'list') && Resolve.isBuiltIn(value.functionName.content, data.environment, ReferenceType.Function) ? resolveListToEnvState(value, data, values, graph) : undefined;
		if(nested !== undefined) {
			nested.current.list = true;
		}
		const made = holder === undefined && nested === undefined && graph !== undefined ? environmentMadeBy(value, data, graph) : undefined;
		if(!isFn && !values && holder === undefined && nested === undefined && made === undefined) {
			continue;
		}
		const definition = {
			type:      isFn ? ReferenceType.Function : ReferenceType.Variable as InGraphReferenceType,
			nodeId:    value.info.id,
			definedAt: value.info.id,
			cds:       undefined,
			...holder !== undefined ? { envState: holder.envState, envId: holder.envId ?? holder.nodeId } : nested === undefined && made === undefined ? {} : { envState: nested ?? made }
		};
		for(const name of [arg.name?.content, Identifier.make(String(position))]) {
			if(name !== undefined) {
				envState = REnvironment.define({ ...definition, name }, false, envState);
			}
		}
		found = true;
	}
	if(!values) {
		envState.current.list = true;
	}
	return found ? envState : undefined;
}
