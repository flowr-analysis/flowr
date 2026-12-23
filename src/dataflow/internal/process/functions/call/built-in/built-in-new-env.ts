import { findReturnsEnvState, identifyHeld, resolveSymbolToEnvir  } from './built-in-envir-utils';
import { Resolve } from '../../../../../environments/resolve-helper';
import { ReferenceType, type BrandedIdentifier, type EnvHolderDefinition, Identifier  } from '../../../../../environments/identifier';
import type { DataflowGraph } from '../../../../../graph/graph';
import type { RNode } from '../../../../../../r-bridge/lang-4.x/ast/model/model';
import type { DataflowProcessorInformation } from '../../../../../processor';
import type { DataflowInformation } from '../../../../../info';
import { processKnownFunctionCall } from '../known-call-handling';
import type { ParentInformation } from '../../../../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import { RFunctionCall, type PotentiallyEmptyRArgument } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { RSymbol } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import type { NodeId } from '../../../../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { BuiltInProcName } from '../../../../../environments/built-in-proc-name';
import { Environment, type REnvironmentInformation, REnvironment } from '../../../../../environments/environment';
import { DfgVertex } from '../../../../../graph/vertex';
import { RNull } from '../../../../../../r-bridge/lang-4.x/convert-values';
import { RArgument } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-argument';

const EmptyParentEnvFunctions = new Set<BrandedIdentifier>(['emptyenv', 'baseenv']);

/**
 * Processes `new.env()` and `rlang::new_environment()`.
 *
 * The resulting function-call vertex carries the {@link BuiltInProcName.NewEnv} origin so that
 * `processAssignment` can detect it and attach an `envState` to the assigned variable.
 *
 * When the `parent` argument can be statically resolved (a tracked env variable or an
 * `emptyenv()`-family call), the environment made is stored in the vertex's `newEnv`
 * field so that {@link createFreshEnvState} can use it.
 */
export function processNewEnv<OtherInfo>(
	name: RSymbol<OtherInfo & ParentInformation>,
	args: readonly PotentiallyEmptyRArgument<OtherInfo & ParentInformation>[],
	rootId: NodeId,
	data: DataflowProcessorInformation<OtherInfo & ParentInformation>,
): DataflowInformation {
	const result = processKnownFunctionCall({ name, args, rootId, data, origin: BuiltInProcName.NewEnv }).information;

	const vertex = result.graph.getVertex(rootId);
	if(data.ctx.config.solver.trackEnvironments && DfgVertex.isFunctionCall(vertex)) {
		const parent = resolveNewEnvParentArg(args, data);
		if(parent?.envState !== undefined) {
			const current = new Environment(parent.envState.current);
			vertex.newEnv = { current, level: parent.envState.level + 1 };
			if('nodeId' in parent) {
				/* later writes into `p` are seen through `new.env(parent = p)` */
				result.environment = identifyHeld(result.environment, parent);
				current.parentHolder = { ...parent, envId: parent.envId ?? parent.nodeId };
			}
		}
	}

	return result;
}

/**
 * Scans `args` for the `parent` argument and returns the variable (or else just the {@link REnvironmentInformation})
 * to use as the parent of the newly-created environment, or `undefined` to fall through
 * to the default (current execution environment).
 *
 * Recognised patterns:
 * - `parent = <tracked-env-var>` - returns that variable
 * - `parent = emptyenv()` / `parent = baseenv()` - returns an isolated env (no user scope)
 * - everything else - `undefined` (fall through)
 */
function resolveNewEnvParentArg<OtherInfo>(
	args: readonly PotentiallyEmptyRArgument<OtherInfo & ParentInformation>[],
	data: DataflowProcessorInformation<OtherInfo & ParentInformation>
): EnvHolderDefinition | Pick<EnvHolderDefinition, 'envState'> | undefined {
	for(const arg of args) {
		if(RArgument.isEmpty(arg) || arg.name?.content !== 'parent') {
			continue;
		}
		const node = RArgument.valueOf(arg);
		if(!node) {
			return undefined;
		}
		if(RSymbol.is(node)) {
			if(node.content === RNull) {
				return undefined;
			}
			return resolveSymbolToEnvir(node.content, node.info.id, data)?.envDef;
		}
		if(RFunctionCall.isNamed(node) && RSymbol.is(node.functionName)
				&& EmptyParentEnvFunctions.has(Identifier.getName(node.functionName.content))) {
			return { envState: createIsolatedEnvState(data) };
		}
		return undefined;
	}
	return undefined;
}

function createIsolatedEnvState(data: Pick<DataflowProcessorInformation<never>, 'environment'>): REnvironmentInformation {
	let root = data.environment.current;
	while(!root.builtInEnv) {
		root = root.parent;
	}
	return { current: new Environment(root), level: 0 };
}

/**
 * Creates the initial (empty) environment state for a freshly created `new.env()`.
 *
 * When called from `processAssignmentToSymbol`, pass `sourceInfo` so that a
 * statically-resolved `parent` argument (stored in the vertex's `newEnv` field)
 * is honoured.  Without `sourceInfo` (or when no `newEnv` is present), falls back
 * to the current execution environment as parent.
 */
export function createFreshEnvState(
	data:        Pick<DataflowProcessorInformation<never>, 'environment'>,
	sourceInfo?: Pick<DataflowInformation, 'graph' | 'entryPoint'>
): REnvironmentInformation {
	if(sourceInfo !== undefined) {
		const vertex = sourceInfo.graph.getVertex(sourceInfo.entryPoint);
		if(DfgVertex.isFunctionCall(vertex) && vertex.newEnv !== undefined) {
			return vertex.newEnv;
		}
	}
	return REnvironment.pushLocal(data.environment);
}

/** The environment the call `node` makes: that of `new.env()`, or the one the function of the program it calls returns. */
export function environmentMadeBy(node: RNode<ParentInformation> | undefined, data: Pick<DataflowProcessorInformation<never>, 'environment'>, graph?: DataflowGraph): REnvironmentInformation | undefined {
	if(!RFunctionCall.isNamed(node)) {
		return undefined;
	}
	const called = Resolve.byNameAndType(node.functionName.content, data.environment, ReferenceType.Function);
	return called?.some(d => d.type === ReferenceType.BuiltInFunction && d.processorName === BuiltInProcName.NewEnv)
		? createFreshEnvState(data, graph && { graph, entryPoint: node.info.id }) : findReturnsEnvState(called);
}
