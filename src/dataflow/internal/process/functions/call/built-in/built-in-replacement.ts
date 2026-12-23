import type { Writable } from 'ts-essentials';
import type { DataflowProcessorInformation } from '../../../../../processor';
import { DataflowInformation } from '../../../../../info';
import { processAsDefault } from '../known-call-handling';
import { expensiveTrace } from '../../../../../../util/log';
import { patchFunctionCall, processAllArguments, type ProcessAllArgumentResult } from '../common';
import { ControlFlow } from '../../../../control-flow';
import type { ParentInformation } from '../../../../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import { RSymbol } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import { type PotentiallyEmptyRArgument, EmptyArgument, RFunctionCall } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { NodeId } from '../../../../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { dataflowLogger } from '../../../../../logger';
import { EdgeType } from '../../../../../graph/edge';
import { symbolArgumentsToStrings } from './built-in-access';
import { BuiltInProcessorMapper } from '../../../../../environments/built-in';
import type { AssignmentConfiguration } from './built-in-assignment';
import { Identifier, isInGraphDefinition, ReferenceType } from '../../../../../environments/identifier';
import { handleReplacementOperator } from '../../../../../graph/unknown-replacement';
import { S7DispatchSeparator } from './built-in-s-seven-dispatch';
import { toUnnamedArgument } from '../argument/make-argument';
import { RType } from '../../../../../../r-bridge/lang-4.x/ast/model/type';
import { RAccess } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-access';
import { FunctionArgument } from '../../../../../graph/graph';
import { SourceRange } from '../../../../../../util/range';
import { BuiltInProcName } from '../../../../../environments/built-in-proc-name';
import { DfgVertex, type DataflowGraphVertexInfo } from '../../../../../graph/vertex';
import { RArgument } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { Resolve } from '../../../../../environments/resolve-helper';

/** Process a replacement function call like `<-`, `[[<-`, `$<-`, etc. These are automatically created when doing assignments like `x[y] <- value` or in general `fun(x) <- value` will call `fun<- (x, value)`. */
export function processReplacementFunction<OtherInfo>(
	name: RSymbol<OtherInfo & ParentInformation>,
	/** The last one has to be the value */
	args: readonly PotentiallyEmptyRArgument<OtherInfo & ParentInformation>[],
	rootId: NodeId,
	data: DataflowProcessorInformation<OtherInfo & ParentInformation>,
	config: { makeMaybe?: boolean, constructName?: 's7', assignmentOperator?: '<-' | '<<-', readIndices?: boolean, setsFrame?: boolean, assignRootId?: NodeId, beforeDefine?: AssignmentConfiguration['beforeDefine'] }
): DataflowInformation {
	if(args.length < 2) {
		return processAsDefault({ name, args, rootId, data }, () => `Replacement ${Identifier.getName(name.content)} has less than 2 arguments, skipping`);
	}

	/* we only get here if <-, <<-, ... or whatever is part of the replacement is not overwritten */
	expensiveTrace(dataflowLogger, () => `Replacement ${Identifier.getName(name.content)} with ${JSON.stringify(args)}, processing`);

	let targetArg = args[0];
	if(config.constructName === 's7' && targetArg !== EmptyArgument) {
		let tarName = targetArg.lexeme;
		if(args.length > 2 && args[1] !== EmptyArgument) {
			tarName += S7DispatchSeparator + args[1].lexeme;
		}
		const uArg = RArgument.valueOf(targetArg) ?? targetArg;
		targetArg = toUnnamedArgument({
			content:  tarName,
			type:     RType.Symbol,
			info:     uArg.info,
			lexeme:   tarName,
			location: uArg.location ?? targetArg.location ?? name.location ?? SourceRange.invalid()
		} satisfies RSymbol<ParentInformation>, data.completeAst.idMap);
	}

	const convertedArgs = config.readIndices ? args.slice(1, -1) : symbolArgumentsToStrings(args.slice(1, -1), 0);
	/* R evaluates the value, then the indices, and rebinds the target last */
	let indices: ProcessAllArgumentResult | undefined;
	const firstArg = RArgument.unnamedValueOf(args[0]);
	/* what the value and the indices bind the target to (`x[2] <- { x[1] <- 9; 7 }`) */
	let rebound: readonly NodeId[] = [];
	const processIndices: AssignmentConfiguration['beforeDefine'] = ({ environment, graph }) => {
		const indexData = { ...data, environment };
		indices = processAllArguments({
			functionName:   DataflowInformation.initialize(rootId, indexData),
			args:           convertedArgs,
			data:           indexData,
			functionRootId: rootId,
			finalGraph:     graph,
		});
		if(RSymbol.is(firstArg)) {
			rebound = Resolve.byName(firstArg.content, indices.finalEnv)?.map(d => d.nodeId).filter(d => !NodeId.isBuiltIn(d) && graph.hasVertex(d)) ?? [];
		}
		return config.beforeDefine?.({ environment: indices.finalEnv, graph }) ?? indices.finalEnv;
	};

	/* we assign the first argument by the last for now and maybe mark as maybe!, we can keep the symbol as we now know we have an assignment */
	let res = BuiltInProcessorMapper[BuiltInProcName.Assignment](
		name,
		[targetArg, args.at(-1) as PotentiallyEmptyRArgument<OtherInfo & ParentInformation>],
		rootId,
		data,
		{
			superAssignment:  config.assignmentOperator === '<<-',
			makeMaybe:        config.makeMaybe,
			canBeReplacement: true,
			replacement:      true,
			setsFrame:        config.setsFrame,
			beforeDefine:     processIndices
		}
	);

	const createdVert = res.graph.getVertex(rootId);
	if(DfgVertex.isFunctionCall(createdVert)) {
		createdVert.origin = [BuiltInProcName.Replacement];
	}
	/* the call the assignment made, or for a nested target (`names(x$a) <- v`) the replacement it continued with, takes the value last */
	const assigned = DfgVertex.isFunctionCall(createdVert) ? createdVert : res.graph.getVertex(res.entryPoint);
	const valueArg = DfgVertex.isFunctionCall(assigned) ? assigned.args.at(-1) : undefined;
	res.graph.markPartialDefinition(RArgument.valueOf(args[0])?.info.id);

	/* an assignment that never defines a symbol target does not reach the hook, so the indices are processed here */
	const { callArgs, processedArguments: indexArguments, remainingReadInArgs } = indices ?? processAllArguments({
		functionName:   DataflowInformation.initialize(rootId, data),
		args:           convertedArgs,
		data,
		functionRootId: rootId,
		finalGraph:     res.graph,
	});

	const cfgEntry = ControlFlow.inSequence(res.graph, indexArguments, ControlFlow.entryOf(res));
	const targetNode = RArgument.valueOf(args[0]);
	if(targetNode !== undefined && targetNode.info.id !== rootId) {
		/* `x$a[i] <- v` becomes one replacement call per accessor, each taking what the previous one produced (see the arguments of the call vertices), so the target is what this call continues from. */
		res.graph.addEdge(targetNode.info.id, rootId, EdgeType.FlowEdge);
	}
	res = { ...res, in: res.in.concat(remainingReadInArgs), cfgEntry: cfgEntry ?? res.cfgEntry, cfgExit: rootId };

	patchFunctionCall({
		nextGraph: res.graph,
		data,
		rootId,
		name,
		argumentProcessResult:
			args.map((a, i) => {
				if(RArgument.isEmpty(a)) {
					return undefined;
				} else if(i === args.length - 1 && a.name === undefined && valueArg !== undefined && valueArg !== EmptyArgument) {
					/* the value is where the assignment found it, the vertex of an inner replacement is not its `<-` */
					return { entryPoint: valueArg.nodeId };
				}
				const entry = a.name === undefined ? RArgument.unnamedValueOf(a) : a;
				return entry === undefined ? undefined : { entryPoint: entry.info.id };
			}),
		origin: BuiltInProcName.Replacement,
		link:   config.assignRootId ? { origin: [config.assignRootId] } : undefined
	});
	nameReplacedValue(res.graph.getVertex(rootId));

	handleReplacementOperator({ operator: name.content, target: firstArg?.lexeme, env: res.environment, id: rootId });

	if(firstArg) {
		res.graph.addEdge(
			firstArg.info.id,
			rootId,
			EdgeType.DefinedBy | EdgeType.Reads
		);
	}

	/* a replacement reads all of its call args as well, at least as far as I am aware of */
	for(const arg of callArgs) {
		const ref = FunctionArgument.getReference(arg);
		if(ref !== undefined) {
			res.graph.addEdge(rootId, ref, EdgeType.Reads);
		}
	}

	if(RSymbol.is(firstArg)) {
		for(const definition of rebound) {
			res.graph.addEdge(firstArg.info.id, definition, EdgeType.Reads);
		}
		/* the target may hold anything, `environment(f) <- e` changes a function */
		res = { ...res, in: [...res.in, { name: firstArg.content, type: ReferenceType.Unknown, nodeId: firstArg.info.id, cds: data.cds, outside: config.assignmentOperator === '<<-' ? data.environment.level : undefined }] };
	} else if(firstArg !== undefined && RAccess.is(firstArg)) {
		/* a nested target (e.g. `a$b$c <- 5`) is no variable read, it is read through its own accessor */
		res.graph.addEdge(firstArg.info.id, NodeId.toBuiltIn(firstArg.operator), EdgeType.Reads);
	} else if(RFunctionCall.isNamed(firstArg)) {
		/* R calls the getter as well: `f(x)[i] <- v` runs `f` and `f<-` */
		for(const def of Resolve.byNameAndType(firstArg.functionName.content, data.environment, ReferenceType.Function) ?? []) {
			if(isInGraphDefinition(def) && !NodeId.isBuiltIn(def.nodeId)) {
				res.graph.addEdge(rootId, def.nodeId, EdgeType.Reads);
				for(const value of def.value ?? []) {
					res.graph.addEdge(rootId, value, EdgeType.Calls);
				}
			}
		}
	}

	/* a built-in replacement dispatches to the `<name>.<class>` methods, while one the program defines runs and dispatches itself */
	const own = Resolve.byNameAndType(name.content, data.environment, ReferenceType.Function);
	const fns = own !== undefined && own.length > 0 && own.every(d => !NodeId.isBuiltIn(d.nodeId)) ? [] : res.in.filter(i => i.nodeId === rootId);
	for(const fn of fns) {
		(fn as Writable<typeof fn>).type = ReferenceType.S3MethodPrefix;
	}
	// link the built-in replacement op
	res.graph.addEdge(rootId, NodeId.toBuiltIn(Identifier.getName(name.content)), EdgeType.Calls | EdgeType.Reads);
	return res;
}
/** R hands the value of `f(x) <- v` on by name, as in a call of `f<-` with `value = v`, so the call names its last argument `value`, which is how it binds to the formals of a replacement function. */
function nameReplacedValue(vertex: DataflowGraphVertexInfo | undefined): void {
	if(!DfgVertex.isFunctionCall(vertex)) {
		return;
	}
	const last = vertex.args.at(-1);
	if(last !== undefined && FunctionArgument.isNotEmpty(last) && !FunctionArgument.isNamed(last)) {
		(vertex.args)[vertex.args.length - 1] = { ...last, name: 'value', valueId: last.nodeId };
	}
}
