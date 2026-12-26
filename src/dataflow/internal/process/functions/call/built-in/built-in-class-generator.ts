import { MatchArgs } from '../../../../../graph/match-args';
import { isNotUndefined } from '../../../../../../util/assert';
import { type BrandedIdentifier, Identifier, ReferenceType } from '../../../../../environments/identifier';
import {
	RFunctionCall,
	type PotentiallyEmptyRArgument
} from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { RSymbol } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import type { RNode } from '../../../../../../r-bridge/lang-4.x/ast/model/model';
import type { ParentInformation } from '../../../../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import type { NodeId } from '../../../../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import type { DataflowInformation } from '../../../../../info';
import type { DataflowProcessorInformation } from '../../../../../processor';
import { processKnownFunctionCall } from '../known-call-handling';
import { BuiltInProcName } from '../../../../../environments/built-in-proc-name';
import { REnvironment, type REnvironmentInformation } from '../../../../../environments/environment';
import { resolveListToEnvState } from './built-in-list';
import { findReturnsEnvState } from './built-in-envir-utils';
import { Resolve } from '../../../../../environments/resolve-helper';
import { RAccess } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-access';
import { RArgument } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import type { ClassDeclarationConfig } from '../../../../../fn/class-declaration';
import { attachClassDeclaration } from './built-in-s-seven-new-generic';
import { linkS4Declaration } from './built-in-s-four';
import { symbolOrStringName } from './built-in-library';

/** R6's `public` / Reference Class's `methods` argument carrying the class generator's methods. */
const R6ClassFormals: readonly BrandedIdentifier[] = ['classname', 'public', 'private'];
const RefClassFormals: readonly BrandedIdentifier[] = ['Class', 'fields', 'contains', 'methods'];
const MethodListArguments: readonly BrandedIdentifier[] = ['public', 'methods'];
const FieldListArguments: readonly BrandedIdentifier[] = ['fields', 'private'];

/** Processes an `R6Class`/`setRefClass` generator call, tagging it so the assignment layer can record its method list. */
export function processClassGenerator<OtherInfo>(
	name: RSymbol<OtherInfo & ParentInformation>,
	args: readonly PotentiallyEmptyRArgument<OtherInfo & ParentInformation>[],
	rootId: NodeId,
	data: DataflowProcessorInformation<OtherInfo & ParentInformation>,
	config?: { readonly classDecl?: ClassDeclarationConfig }
): DataflowInformation {
	const info = processKnownFunctionCall({ name, args, rootId, data, origin: BuiltInProcName.ClassGenerator }).information;
	attachClassDeclaration(info, rootId, args, config?.classDecl);
	linkS4Declaration(info, rootId, data);
	return info;
}

/** The env an instance of a class generator's class carries: its `public`/`methods` and `fields`/`private` lists (via {@link resolveListToEnvState}), or an empty one, as every R6 or reference class object is an environment, shared by every variable holding it. */
export function resolveClassMethodsToEnvState<OtherInfo>(
	source: RNode<OtherInfo & ParentInformation>,
	data:   Pick<DataflowProcessorInformation<never>, 'environment'>
): REnvironmentInformation | undefined {
	if(!RFunctionCall.isNamed(source)) {
		return undefined;
	}
	const bound = MatchArgs.toNames<OtherInfo & ParentInformation>(source.arguments, Identifier.getName(source.functionName.content) === 'R6Class' ? R6ClassFormals : RefClassFormals);
	let envState: REnvironmentInformation | undefined;
	for(const [names, values] of [[MethodListArguments, false], [FieldListArguments, true]] as const) {
		const list = RArgument.valueOf(names.map(n => bound.get(n)).find(isNotUndefined));
		const resolved = list === undefined ? undefined : resolveListToEnvState(list, envState ? { environment: envState } : data, values);
		envState = resolved ?? envState;
	}
	return envState ?? REnvironment.pushLocal(data.environment);
}

const ConstructorField = 'new';

/** The method env an instance from `<Cls>$new(...)`/`<Cls>[["new"]](...)` carries, from the generator's recorded `returnsEnvState`; `undefined` otherwise. */
export function resolveConstructorInstanceEnvState<OtherInfo>(
	source: RNode<OtherInfo & ParentInformation>,
	data:   Pick<DataflowProcessorInformation<never>, 'environment'>
): REnvironmentInformation | undefined {
	const callee = RFunctionCall.isUnnamed(source) ? source.calledFunction : undefined;
	if(!RAccess.is(callee) || (callee.operator !== '$' && callee.operator !== '[[') || !RSymbol.is(callee.accessed)) {
		return undefined;
	}
	if(symbolOrStringName(RArgument.valueOf(callee.access[0])) !== ConstructorField) {
		return undefined;
	}
	return findReturnsEnvState(Resolve.byNameAndType(callee.accessed.content, data.environment, ReferenceType.Variable));
}
