import type { DataflowProcessorInformation } from '../../../../../processor';
import type { DataflowInformation } from '../../../../../info';
import { processKnownFunctionCall, processAsDefault, type ProcessKnownFunctionCallResult } from '../known-call-handling';
import type { ParentInformation } from '../../../../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import { type PotentiallyEmptyRArgument, EmptyArgument } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { RSymbol } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import { NodeId } from '../../../../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { RType } from '../../../../../../r-bridge/lang-4.x/ast/model/type';
import { EdgeType } from '../../../../../graph/edge';
import { markInPlaceChange } from './built-in-assignment';
import { type BrandedIdentifier, Identifier, type IdentifierDefinition, PkgName, ReferenceType } from '../../../../../environments/identifier';
import { REnvironment, type REnvironmentInformation } from '../../../../../environments/environment';
import { RArgument } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { makeAllMaybe, makeReferenceMaybe } from '../../../../../environments/reference-to-maybe';
import { BuiltInProcName } from '../../../../../environments/built-in-proc-name';
import { fieldEnvirResolution, resolveSymbolToEnvir } from './built-in-envir-utils';
import { isEnclosingFrame, resolveNodeToStackEnv, stackEnvInheritsFields, stackEnvKindOf } from './built-in-stack-env';
import { accessedFieldName, linkFieldReads } from '../../../../linker';
import { StackEnvKind } from '../../../../../environments/default-builtin-config';
import { Resolve } from '../../../../../environments/resolve-helper';
import { resolveConstructorInstanceEnvState } from './built-in-class-generator';
import { resolveListToEnvState } from './built-in-list';

interface TableAssignmentProcessorMarker {
	definitionRootNodes: NodeId[]
}

function tableAssignmentProcessor<OtherInfo>(
	name: RSymbol<OtherInfo & ParentInformation>,
	args: readonly PotentiallyEmptyRArgument<OtherInfo & ParentInformation>[],
	rootId: NodeId,
	data: DataflowProcessorInformation<OtherInfo & ParentInformation>,
	outInfo: TableAssignmentProcessorMarker
): DataflowInformation {
	outInfo.definitionRootNodes.push(rootId);
	return processKnownFunctionCall({ name, args, rootId, data, origin: BuiltInProcName.TableAssignment }).information;
}

/** Processes different types of access operations. e.g. `a[i] a$foo a[[i]] a@foo`. */
export function processAccess<OtherInfo>(
	name: RSymbol<OtherInfo & ParentInformation>,
	args: readonly PotentiallyEmptyRArgument<OtherInfo & ParentInformation>[],
	rootId: NodeId,
	data: DataflowProcessorInformation<OtherInfo & ParentInformation>,
	config: { treatIndicesAsString: boolean, resolveField?: boolean }
): DataflowInformation {
	if(args.length < 1) {
		return processAsDefault({ name, args, rootId, data }, () => `Access ${Identifier.getName(name.content)} has less than 1 argument, skipping`);
	}
	const head = args[0];

	let fnCall: ProcessKnownFunctionCallResult;
	if(RArgument.isEmpty(head)) {
		// in this case we may be within a pipe
		fnCall = processKnownFunctionCall({ name, args, rootId, data, origin: BuiltInProcName.Access });
	} else if(config.treatIndicesAsString) {
		fnCall = processStringBasedAccess<OtherInfo>(args, data, name, rootId);
	} else {
		/* within an access operation which treats its fields, we redefine the table assignment ':=' as a trigger if this is to be treated as a definition */
		// do we have a local definition that needs to be recovered?
		fnCall = processNumberBasedAccess<OtherInfo>(data, name, args, rootId, head);
	}

	const info = fnCall.information;

	if(head !== EmptyArgument) {
		info.graph.addEdge(name.info.id, fnCall.processedArguments[0]?.entryPoint ?? head.info.id, EdgeType.Returns);
	}

	/* access always reads all of its indices */
	for(const arg of fnCall.processedArguments) {
		if(arg) {
			info.graph.addEdge(name.info.id, arg.entryPoint, EdgeType.Reads);
		}
		/* we include the read edges to the constant arguments as well so that they are included if necessary */
	}

	if(config.resolveField
			&& head !== EmptyArgument && head.value !== undefined
			&& args.length >= 2 && args[1] !== EmptyArgument) {
		const stackEnvState = resolveNodeToStackEnv(head.value, data);
		const envState = stackEnvState
			?? (RSymbol.is(head.value) ? resolveSymbolToEnvir(head.value.content, head.value.info.id, data)?.envDef.envState : resolveConstructorInstanceEnvState(head.value, data) ?? resolveListToEnvState(head.value, data) ?? fieldEnvirResolution(head.value, data)?.envDef.envState);
		if(envState) {
			const fieldName = accessedFieldName(RArgument.valueOf(args[1]), config.treatIndicesAsString);
			const fieldDefs = fieldName
				? (stackEnvInheritsFields(head.value) ? Resolve.byNameAndType(fieldName, envState, ReferenceType.Unknown) : envState.current.memory.get(fieldName))
				: undefined;
			linkFieldReads(info.graph, name.info.id, fieldDefs, stackEnvState === undefined);
			/* the frame of the caller or of a function around is linked once it is known, as a free variable is */
			if(fieldName !== undefined && !fieldDefs?.length && (stackEnvKindOf(head.value, data) === StackEnvKind.CallerFrame || isEnclosingFrame(envState))) {
				info.in = [...info.in, { name: fieldName, nodeId: name.info.id, type: ReferenceType.Variable, cds: data.cds }];
			}
		}
	}

	return {
		...info,
		/* Keep active nodes in case of assignments etc. We make them maybe as a kind of hack. */
		unknownReferences: makeAllMaybe(info.unknownReferences, info.graph, info.environment, false),
		entryPoint:        rootId,
		/** it is, to be precise, the accessed element we want to map to maybe */
		in:                RArgument.isEmpty(head) ? info.in : info.in.map(ref => {
			return ref.nodeId === head.value?.info.id ? makeReferenceMaybe(ref, info.graph, info.environment, false) : ref;
		})
	};
}

/** `dt[, .(x)]` is `dt[, list(x)]` once data.table is there, which exports no `.`; a `.` bound otherwise is left alone */
function listAliasOfDataTable(environment: REnvironmentInformation): IdentifierDefinition[] | undefined {
	return REnvironment.searchPath(environment.current).some(e => e.n === PkgName.DataTable) && Resolve.byNameAndType('.', environment, ReferenceType.Function) === undefined
		? Resolve.byNameAndType('list', environment, ReferenceType.Function)?.slice() : undefined;
}

/** Processes different types of number-based access operations. e.g. `a[i] a[[i]]`. */
function processNumberBasedAccess<OtherInfo>(
	data: DataflowProcessorInformation<OtherInfo & ParentInformation>,
	name: RSymbol<OtherInfo & ParentInformation>,
	args: readonly PotentiallyEmptyRArgument<OtherInfo & ParentInformation>[],
	rootId: NodeId,
	head: RArgument<OtherInfo & ParentInformation>,
) {
	const outInfo = { definitionRootNodes: [] };
	const tableAssignId = NodeId.toBuiltIn(':=-table');
	const bound = new Map<BrandedIdentifier, IdentifierDefinition[]>([[':=', [{
		type:      ReferenceType.BuiltInFunction,
		definedAt: tableAssignId,
		cds:       undefined,
		processor: (name, args, rootId, data) => tableAssignmentProcessor(name, args, rootId, data, outInfo),
		name:      ':=',
		nodeId:    tableAssignId
	}]]]);
	const dot = listAliasOfDataTable(data.environment);
	if(dot !== undefined) {
		bound.set('.', dot);
	}
	const existing = bound.keys().map(n => [n, data.environment.current.memory.get(n)] as const).toArray();
	for(const [n, defs] of bound) {
		data.environment.current.writableMemory.set(n, defs);
	}

	const fnCall = processKnownFunctionCall({ name, args, rootId, data, origin: BuiltInProcName.Access });

	/* recover the environment, the arguments may have led to a new one */
	for(const { current } of [data.environment, fnCall.information.environment]) {
		for(const [n, defs] of existing) {
			if(defs !== undefined) {
				current.writableMemory.set(n, defs);
			} else {
				current.writableMemory.delete(n);
			}
		}
	}
	const table = head.value;
	if(table && outInfo.definitionRootNodes.length > 0) {
		markInPlaceChange(fnCall.information, table, outInfo.definitionRootNodes, rootId, data);
	}

	return fnCall;
}

/** Converts symbol arguments to string arguments within the specified range. */
export function symbolArgumentsToStrings<OtherInfo>(args: readonly PotentiallyEmptyRArgument<OtherInfo & ParentInformation>[], firstIndexInclusive = 1, lastIndexInclusive = args.length - 1) {
	const newArgs = args.slice();
	// if the argument is a symbol, we convert it to a string for this perspective
	for(let i = firstIndexInclusive; i <= lastIndexInclusive; i++) {
		const arg = newArgs[i];
		if(arg !== EmptyArgument && RSymbol.is(arg.value)) {
			newArgs[i] = {
				...arg,
				value: {
					type:     RType.String,
					info:     arg.value.info,
					lexeme:   arg.value.lexeme,
					location: arg.value.location,
					content:  { quotes: 'none', str: arg.value.lexeme }
				}
			};
		}
	}
	return newArgs;
}

/** Processes different types of string-based access operations. e.g. `a$foo a@foo`. */
function processStringBasedAccess<OtherInfo>(
	args: readonly PotentiallyEmptyRArgument<OtherInfo & ParentInformation>[],
	data: DataflowProcessorInformation<OtherInfo & ParentInformation>,
	name: RSymbol<OtherInfo & ParentInformation>,
	rootId: NodeId
) {
	return processKnownFunctionCall({ name, args: symbolArgumentsToStrings(args), rootId, data, origin: BuiltInProcName.Access });
}
