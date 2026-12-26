import type { BrandedIdentifier } from '../../../../../environments/identifier';
import type { DataflowProcessorInformation } from '../../../../../processor';
import { FunctionSemantics } from '../../../../../fn/function-semantics';
import type { DataflowInformation } from '../../../../../info';
import { processKnownFunctionCall } from '../known-call-handling';
import type { ParentInformation } from '../../../../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import type { RSymbol } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import { EmptyArgument, type PotentiallyEmptyRArgument } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import type { NodeId } from '../../../../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { convertFnArguments } from '../common';
import type { RFunctionDefinition } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';
import { RType } from '../../../../../../r-bridge/lang-4.x/ast/model/type';
import { RNode } from '../../../../../../r-bridge/lang-4.x/ast/model/model';
import { RArgument } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import type { HookInformation, KnownHooks } from '../../../../../hooks';
import { NodeValue } from '../../../../../eval/resolve/node-value';
import { handleUnknownSideEffect } from '../../../../../graph/unknown-side-effect';
import { SourceRange } from '../../../../../../util/range';
import { BuiltInProcName } from '../../../../../environments/built-in-proc-name';
import type { ArgumentSlot } from './built-in-assignment';

export interface RegisterHookConfig {
	/** name of the hook to register, 'fn-exit' if it triggers on exit */
	hook: KnownHooks;
	args: {
		/** the expression to register as hook */
		expr:   ArgumentSlot,
		/** argument to control whether to add or replace the current hook */
		add?:   ArgumentSlot & { default: boolean },
		/** argument to control whether to run the hook before or after other hooks */
		after?: ArgumentSlot & { default: boolean },
	}
}

/** Process a hook such as `on.exit` */
export function processRegisterHook<OtherInfo>(
	name: RSymbol<OtherInfo & ParentInformation>,
	args: readonly PotentiallyEmptyRArgument<OtherInfo & ParentInformation>[],
	rootId: NodeId,
	data: DataflowProcessorInformation<OtherInfo & ParentInformation>,
	config: RegisterHookConfig
): DataflowInformation {
	const params: Record<BrandedIdentifier, string> = { [config.args.expr.name]: 'expr' };
	if(config.args.add) {
		params[config.args.add.name] = 'add';
	}
	if(config.args.after) {
		params[config.args.after.name] = 'after';
	}
	params['...'] = '...';

	const argMaps = FunctionSemantics.call.match.toSpec(convertFnArguments(args), params);
	const exprIds = new Set(argMaps.get('expr'));
	const addIds = config.args.add ? new Set(argMaps.get('add')) : new Set<NodeId>();
	const afterIds = config.args.after ? new Set(argMaps.get('after')) : new Set<NodeId>();

	const wrappedFunctions = new Set<NodeId>();
	// we automatically transform the expr to a function definition that takes no arguments
	const transformed = args.map(arg => {
		if(RArgument.isEmpty(arg))  {
			return EmptyArgument;
		} else if(exprIds.has(arg.info.id) && arg.value) {
			const val = arg.value;
			const wrapId = `${val.info.id}-hook-fn`;
			wrappedFunctions.add(wrapId);
			const wrapped = {
				type:       RType.FunctionDefinition,
				location:   val.location ?? name.location ?? SourceRange.invalid(),
				parameters: [],
				body:       val,
				lexeme:     'function',
				info:       { ...val.info, id: wrapId }
			} satisfies RFunctionDefinition<OtherInfo & ParentInformation>;
			data.completeAst.idMap.set(wrapId, wrapped);
			return { ...arg, value: wrapped } satisfies RArgument;
		} else {
			return arg;
		}
	});

	const res = processKnownFunctionCall({ name, args: transformed, rootId, data, origin: BuiltInProcName.RegisterHook });
	const where = { graph: res.information.graph, environment: res.information.environment };
	/* a flag we do not know may be set */
	const isSet = (ids: ReadonlySet<NodeId>): boolean => {
		const values = Array.from(ids).flatMap(id => NodeValue.setOf(id, data, where)?.elements ?? []);
		return values.length === 0 || values.some(v => v.type !== 'logical' || v.value !== false);
	};
	const shouldAdd = addIds.size === 0 ? config.args.add?.default : isSet(addIds);
	const shouldBeAfter = afterIds.size === 0 ? config.args.after?.default : isSet(afterIds);

	const info = res.information;
	/* `on.exit()` registers nothing, which replaces the hooks registered before unless it adds */
	const hooks: HookInformation[] = Array.from(wrappedFunctions.size === 0 ? [rootId] : wrappedFunctions, id => ({
		type:  config.hook,
		id,
		cds:   data.cds,
		add:   shouldAdd,
		after: shouldBeAfter
	}));

	info.hooks.push(...hooks);
	if(data.environment.level <= 1 || RNode.strictlyEnclosingFunction(rootId, data.completeAst.idMap) === undefined) {
		// if we are at the root level, we need to assume that the hook can cause unknown side-effects
		handleUnknownSideEffect(info.graph, info.environment, rootId);
	}
	return info;
}
