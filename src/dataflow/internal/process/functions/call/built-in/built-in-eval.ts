import { RArgument } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { bindsUnknownNames } from './built-in-expression-list';
import { type DataflowProcessorInformation, processDataflowFor } from '../../../../../processor';
import { RBinaryOp } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-binary-op';
import { FunctionSemantics } from '../../../../../fn/function-semantics';
import { DataflowInformation } from '../../../../../info';
import { processKnownFunctionCall } from '../known-call-handling';
import { requestFromInput } from '../../../../../../r-bridge/retriever';
import { type ParentInformation, sourcedDeterministicCountingIdGenerator } from '../../../../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import {
	type PotentiallyEmptyRArgument,
	RFunctionCall,
	EmptyArgument
} from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { RString } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-string';
import { RForLoop } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-for-loop';
import { RSymbol } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import { NodeId } from '../../../../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { dataflowLogger } from '../../../../../logger';
import { expensiveTrace } from '../../../../../../util/log';
import { expressionsWithin, mergeSourced, sourceRequest } from './built-in-source';
import { EdgeType } from '../../../../../graph/edge';
import { isUndefined } from '../../../../../../util/assert';
import { handleUnknownSideEffect } from '../../../../../graph/unknown-side-effect';
import { NodeValue } from '../../../../../eval/resolve/node-value';
import { uniqueArray } from '../../../../../../util/collections/arrays';
import {
	Identifier,
	ReferenceType,
	type NamedInGraphIdentifierDefinition,
	type BrandedIdentifier
} from '../../../../../environments/identifier';
import { DfgVertex } from '../../../../../graph/vertex';
import { RNode } from '../../../../../../r-bridge/lang-4.x/ast/model/model';
import { Resolve } from '../../../../../environments/resolve-helper';
import { envirOf, pipedCall, resolveArgToEnvirOrAmbiguous, routeWrittenToStackEnv, unknownIfAmbiguous } from './built-in-envir-utils';
import { evaluateInEnvir, keepReturnsInEval, literalFrameOf } from './built-in-local';
import { REnvironment } from '../../../../../environments/environment';
import { isReservedName } from '../../../../../environments/reserved-names';
import { CapturingCalls } from '../quoted';
import { BuiltInProcName } from '../../../../../environments/built-in-proc-name';
import { RValue } from '../../../../../eval/values/r-value';
import { RAccess } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-access';
import { synthesizedTargetId } from './built-in-get';
import { evaluatesCapturedCode } from './built-in-ambient-state';
import { callNamedFunction, resolveFunctionArgument, type ResolvedFunctionArgument } from './built-in-apply';
import type { FunctionArgument } from '../../../../../graph/graph';

const SymbolConstructors: ReadonlySet<BrandedIdentifier> = new Set(['as.name', 'as.symbol']);
const StringParsers: ReadonlySet<BrandedIdentifier> = new Set(['str2lang', 'str2expression']);

/** the formals of `eval(expr, envir, enclos)` */
const EvalParameterNames = ['expr', 'envir', 'enclos'] as const;

/** Process a call to `eval()`, trying to resolve the code being evaluated if possible. */
export function processEvalCall<OtherInfo>(
	name: RSymbol<OtherInfo & ParentInformation>,
	args: readonly PotentiallyEmptyRArgument<OtherInfo & ParentInformation>[],
	rootId: NodeId,
	data: DataflowProcessorInformation<OtherInfo & ParentInformation>,
	config: {
		/** should this produce an explicit source function call in the graph? */
		includeFunctionCall?: boolean
		/** if selected processes evalText function call, else processes eval */
		supportFunctionCall?: boolean
		parameterNames?:      readonly string[]
		parentFrame?:         boolean
	}
): DataflowInformation {
	const bound = FunctionSemantics.call.match.toNames(args, config.parameterNames ?? EvalParameterNames);
	/* `evalText` names its formal differently, so a lone argument is the expression whatever it is called */
	const evalArgument = (bound.get('expr') ?? RFunctionCall.soleArgument(args))?.value;
	const envirArg = bound.get('envir');

	if(evalArgument === undefined) {
		dataflowLogger.warn(`Expected an expression argument for eval, but got ${args.length} argument(s), skipping`);
		const bail = processKnownFunctionCall({ name, args, rootId, data, origin: 'default' }).information;
		bindsUnknownNames(bail.graph, bail.environment, rootId);
		return bail;
	}

	const information = config.includeFunctionCall ?
		processKnownFunctionCall({ name, args, rootId, data, sig: FunctionSemantics.call.signature.only(0, 'expr'), origin: BuiltInProcName.Eval }).information
		: DataflowInformation.initialize(rootId, data);

	if(config.includeFunctionCall) {
		information.graph.addEdge(
			rootId,
			evalArgument.info.id,
			EdgeType.Returns
		);
	}

	if(!data.ctx.config.solver.evalStrings) {
		expensiveTrace(dataflowLogger, () => `Skipping eval call ${JSON.stringify(evalArgument)} (disabled in config file)`);
		bindsUnknownNames(information.graph, information.environment, rootId);
		return information;
	}

	if(config.parentFrame || namesParentFrame(envirArg?.value, data)) {
		escapeWritesToParentFrame(evalArgument, rootId, data, information);
	}

	const quoted = config.supportFunctionCall ? undefined : quotedCodeOf(evalArgument, data);
	if(quoted !== undefined) {
		return evaluateQuoted(quoted, config.parentFrame || namesParentFrame(envirArg?.value, data) ? undefined : envirArg, rootId, information, data);
	}

	const constructed = config.supportFunctionCall ? undefined : constructedCallOf(evalArgument, data);
	if(constructed !== undefined) {
		if(envirArg !== undefined) {
			handleUnknownSideEffect(information.graph, information.environment, rootId);
		}
		const [called, callId] = callNamedFunction(information, constructed.fn, constructed.args, rootId, data, undefined, `${rootId}-call`);
		called.graph.addEdge(rootId, callId, EdgeType.Returns);
		return called;
	}

	const code: string[] | undefined = resolveEvalToCode(evalArgument as RNode<never>, config, data);

	if(code) {
		if(envirArg !== undefined) {
			/* the code runs in another environment, so its definitions do not land in the current one and pretending they do would produce wrong edges */
			handleUnknownSideEffect(information.graph, information.environment, rootId);
		}
		const idGenerator = sourcedDeterministicCountingIdGenerator(name.lexeme + '::' + rootId);

		data = { ...data, cds: code.length > 1 ? [...(data.cds ?? []), { id: rootId, when: true }] : data.cds };
		const originalInfo = { ...information };

		const result: DataflowInformation[] = [];
		for(const c of code) {
			const codeRequest = requestFromInput(c);
			const r = sourceRequest(rootId, codeRequest, data, originalInfo, code.length > 1, idGenerator);
			result.push(r);
			// add a returns edge from the eval to the result
			for(const e of r.exitPoints) {
				information.graph.addEdge(rootId, e.nodeId, EdgeType.Returns);
			}
		}
		return mergeSourced({ ...information, entryPoint: rootId }, result.map(r => keepReturnsInEval(r, rootId)));
	}

	expensiveTrace(dataflowLogger, () => `Non-constant argument ${JSON.stringify(args)} for eval is currently not supported, skipping`);
	handleUnknownSideEffect(information.graph, information.environment, rootId);
	information.in = information.in.concat(namesSpelledBy(evalArgument, data).map(spelled => ({ nodeId: rootId, name: spelled, type: ReferenceType.Unknown, cds: data.cds })));
	/* a captured expression is linked once the graph is complete, but the state its calls access has to show now */
	return evaluatesCapturedCode(information, rootId, data);
}

/** the entry in {@link DataflowProcessorInformation#referenceChain} of evaluating `code`, so code evaluating itself (`q <- quote(eval(q))`) is not unrolled forever */
function evaluationOf(code: NodeId): string {
	return `eval:${String(code)}`;
}

/** The code `eval` runs, if it is written down: what a quoting call captures (`eval(quote(x <- 1))`), or what each binding of a name captures (`q <- quote(x <- 1); eval(q)`). */
function quotedCodeOf<OtherInfo>(node: RNode<OtherInfo & ParentInformation>, data: DataflowProcessorInformation<OtherInfo & ParentInformation>): readonly RNode<OtherInfo & ParentInformation>[] | undefined {
	const val = pipedCall(node, data) ?? node;
	const code = RSymbol.is(val)
		? Resolve.byNameAndType(val.content, data.environment, ReferenceType.Variable)?.map(d => capturedBy(boundValueOf(d.nodeId, data), data))
		: [capturedBy(val, data)];
	return code === undefined || code.length === 0 || code.some(isUndefined) ? undefined : code as RNode<OtherInfo & ParentInformation>[];
}

/** The one expression a call to a built-in capturing code (`quote`, `bquote`, `expression`) holds on to, unless it is being evaluated already; `substitute(expr, env)` replaces names before anything runs. */
function capturedBy<OtherInfo>(node: RNode<OtherInfo & ParentInformation> | undefined, data: DataflowProcessorInformation<OtherInfo & ParentInformation>): RNode<OtherInfo & ParentInformation> | undefined {
	if(!RFunctionCall.isNamed(node)) {
		return undefined;
	}
	const defs = Resolve.byNameAndType(node.functionName.content, data.environment, ReferenceType.Function);
	const target = defs?.length === 1 && defs[0].type === ReferenceType.BuiltInFunction ? defs[0] : undefined;
	const quotes = target?.processorName === BuiltInProcName.Quote ? target.config : undefined;
	const index = quotes !== undefined ? quotes.quoteArgumentsWithIndex
		: target !== undefined && CapturingCalls.has(Identifier.getName(node.functionName.content)) ? 0 : undefined;
	const code = index === undefined || node.arguments.length !== index + 1 ? undefined
		: quotes?.namesSymbol ? data.completeAst.idMap.get(synthesizedTargetId(node.info.id, 0)) : RArgument.valueOf(node.arguments[index]);
	return code === undefined || data.referenceChain.includes(evaluationOf(code.info.id)) ? undefined : code;
}

/** the value a definition binds, `quote(x)` for `q` in `q <- quote(x)` */
function boundValueOf<OtherInfo>(target: NodeId, data: DataflowProcessorInformation<OtherInfo & ParentInformation>): RNode<OtherInfo & ParentInformation> | undefined {
	const assignment = data.completeAst.idMap.get(data.completeAst.idMap.get(target)?.info.parent ?? '');
	return RBinaryOp.is(assignment) ? assignment.lhs.info.id === target ? assignment.rhs : assignment.lhs : undefined;
}

/** Processes the code the quoted values `nodes` hold where the call `rootId` may evaluate it: `do.call(f, list(quote(n <- 5)))` calls `f(n <- 5)`, so the code runs when `f` forces that argument, which is unknown here, hence it runs maybe. */
export function evaluateQuotedArguments<OtherInfo>(
	nodes:       readonly (RNode<OtherInfo & ParentInformation> | undefined)[],
	rootId:      NodeId,
	information: DataflowInformation,
	data:        DataflowProcessorInformation<OtherInfo & ParentInformation>
): DataflowInformation {
	const maybe = { ...data, cds: [...data.cds ?? [], { id: rootId, when: true }] };
	for(const node of nodes) {
		const code = node === undefined ? undefined : quotedCodeOf(node, data);
		if(code !== undefined) {
			information = evaluateQuoted(code, undefined, rootId, information, maybe);
		}
	}
	return information;
}

/** Runs the quoted `code` where `eval` runs it: right here, or in the environment `envir` names (see {@link evaluateInEnvir}); with several candidates, each may be the one. */
function evaluateQuoted<OtherInfo>(
	code:        readonly RNode<OtherInfo & ParentInformation>[],
	envir:       PotentiallyEmptyRArgument<OtherInfo & ParentInformation> | undefined,
	rootId:      NodeId,
	information: DataflowInformation,
	data:        DataflowProcessorInformation<OtherInfo & ParentInformation>
): DataflowInformation {
	const routing = envir === undefined ? undefined : resolveArgToEnvirOrAmbiguous(envir, data);
	const at = { ...data, environment: information.environment, cds: code.length > 1 ? [...(data.cds ?? []), { id: rootId, when: true }] : data.cds };
	const results = code.map(c => {
		const inner = { ...at, referenceChain: [...at.referenceChain, evaluationOf(c.info.id)] };
		return envir === undefined ? processDataflowFor(c, inner) : evaluateInEnvir(c, envirOf(routing), rootId, inner, literalFrameOf(RArgument.valueOf(envir), envirOf(routing), information, at));
	});
	const result: DataflowInformation = {
		...information,
		graph:       results.reduce((acc, r) => acc.mergeWith(r.graph), information.graph),
		environment: results.map(r => r.environment).reduce((acc, e) => REnvironment.append(acc, e)),
		in:          information.in.concat(results.flatMap(r => r.in), results.flatMap(r => r.unknownReferences)),
		out:         information.out.concat(results.flatMap(r => r.out)),
		exitPoints:  information.exitPoints.concat(results.flatMap(r => keepReturnsInEval(r, rootId).exitPoints)),
		hooks:       information.hooks.concat(results.flatMap(r => r.hooks))
	};
	for(const r of results) {
		result.graph.addEdge(rootId, r.entryPoint, EdgeType.Returns);
	}
	const evaluatedIn = RArgument.valueOf(envir);
	if(evaluatedIn !== undefined) {
		result.graph.addEdge(rootId, evaluatedIn.info.id, EdgeType.Reads);
	}
	unknownIfAmbiguous(routing, result, rootId, envir === undefined ? undefined : RArgument.valueOf(envir)?.info.id);
	return result;
}

function namesParentFrame<OtherInfo>(
	envir: RNode<OtherInfo & ParentInformation> | undefined,
	data:  DataflowProcessorInformation<OtherInfo & ParentInformation>
): boolean {
	return RFunctionCall.isNamed(envir, 'parent.frame')
		&& Resolve.isBuiltIn(envir.functionName.content, data.environment, ReferenceType.Function);
}

function escapeWritesToParentFrame<OtherInfo>(
	expr:        RNode<OtherInfo & ParentInformation>,
	rootId:      NodeId,
	data:        DataflowProcessorInformation<OtherInfo & ParentInformation>,
	information: DataflowInformation
): void {
	const written: (NamedInGraphIdentifierDefinition)[] = [];
	RNode.visitAst<OtherInfo & ParentInformation>(expr, inner => {
		if(!RSymbol.is(inner) || !DfgVertex.isVariableDefinition(information.graph.getVertex(inner.info.id))) {
			return false;
		}
		written.push({ nodeId: inner.info.id, name: inner.content, type: ReferenceType.Variable, definedAt: rootId, cds: data.cds });
		return false;
	});
	if(written.length === 0) {
		return;
	}
	const routed = routeWrittenToStackEnv({ ...information, out: written }, information.environment, rootId);
	information.environment = routed.environment;
	information.out = [...information.out, ...written];
}

/** The call a constructing call builds, the function it names and the arguments it hands over: `call("f", x)`, or `as.call(list(as.name("f"), x))`, written there or bound once to a name. */
function constructedCallOf<OtherInfo>(node: RNode<OtherInfo & ParentInformation>, data: DataflowProcessorInformation<OtherInfo & ParentInformation>): { fn: ResolvedFunctionArgument, args: FunctionArgument[] } | undefined {
	const val = pipedCall(node, data) ?? node;
	if(RSymbol.is(val)) {
		const defs = Resolve.byName(val.content, data.environment);
		const source = defs?.length === 1 ? boundValueOf(defs[0].nodeId, data) : undefined;
		return source === undefined || RSymbol.is(source) ? undefined : constructedCallOf(source, data);
	}
	const parts = RFunctionCall.isNamed(val, 'call') && Resolve.isBuiltIn(val.functionName.content, data.environment, ReferenceType.Function) ? val.arguments
		: RFunctionCall.isNamed(val, 'as.call') && Resolve.isBuiltIn(val.functionName.content, data.environment, ReferenceType.Function) ? listEntriesOf(RFunctionCall.soleArgument(val.arguments)?.value, data)
			: undefined;
	const named = parts === undefined ? undefined : RArgument.valueOf(parts[0]);
	const name = RFunctionCall.isNamed(named, SymbolConstructors) && Resolve.isBuiltIn(named.functionName.content, data.environment, ReferenceType.Function)
		? RFunctionCall.soleArgument(named.arguments)?.value : named;
	const fn = name === undefined ? undefined : resolveFunctionArgument(name, data, { unquoteFunction: true });
	if(fn === undefined || fn.anonymous || parts === undefined) {
		return undefined;
	}
	return { fn: { ...fn, asString: true }, args: parts.slice(1).map(handedOver) };
}

/** The entries of a `list(...)` written out. */
function listEntriesOf<OtherInfo>(node: RNode<OtherInfo & ParentInformation> | undefined, data: DataflowProcessorInformation<OtherInfo & ParentInformation>): readonly PotentiallyEmptyRArgument<OtherInfo & ParentInformation>[] | undefined {
	return RFunctionCall.isNamed(node, 'list') && Resolve.isBuiltIn(node.functionName.content, data.environment, ReferenceType.Function) ? node.arguments : undefined;
}

/** An argument handed over to the constructed call, as the vertex the argument was processed to. */
function handedOver<OtherInfo>(arg: PotentiallyEmptyRArgument<OtherInfo & ParentInformation>): FunctionArgument {
	if(arg === EmptyArgument) {
		return EmptyArgument;
	} else if(arg.name === undefined) {
		return { nodeId: arg.value?.info.id ?? arg.info.id, cds: undefined, type: ReferenceType.Argument };
	}
	return { nodeId: arg.info.id, valueId: arg.value?.info.id, name: arg.name.content, cds: undefined, type: ReferenceType.Argument };
}

/** The strings holding the code `evalArgument` evaluates to; within the value of the definition `boundTo`, a name means what was bound before it (`cl <- cl[1]`). */
function resolveEvalToCode<OtherInfo>(evalArgument: RNode<OtherInfo & ParentInformation>, config: { includeFunctionCall?: boolean, supportFunctionCall?: boolean }, data: DataflowProcessorInformation<OtherInfo & ParentInformation>, boundTo?: NodeId): string[] | undefined {
	const val = pipedCall(evalArgument, data) ?? evalArgument;

	if(config.supportFunctionCall) {
		return stringsOf(val, data);
	} else {
		if(
			RFunctionCall.isNamed(val, 'parse')
		) {
			const arg = RArgument.findNamed(val.arguments, 'text');
			const nArg = RArgument.findNamed(val.arguments, 'n');
			if(nArg !== undefined || arg === undefined) {
				return undefined;
			}
			return stringsOf(arg.value, data);
		} else if(RFunctionCall.isNamed(val, StringParsers)) {
			/* both parse their string, like `parse(text = s)` */
			return stringsOf(RFunctionCall.soleArgument(val.arguments)?.value, data);
		} else if(RAccess.isIndex(val) && val.access.length === 1) {
			const code = resolveEvalToCode(val.accessed, config, data, boundTo)?.map(c => expressionsWithin(c, data));
			const access = RArgument.valueOf(val.access[0]);
			const index = access === undefined ? undefined : NodeValue.soleOf(access.info.id, data);
			const at = index === undefined ? undefined : RValue.numberOf(index);
			/* any of them may be the one if the index is unknown, or the strings are a vector's */
			const selected = code?.length === 1 && at !== undefined && at >= 1 ? code[0].slice(at - 1, at) : code?.flat();
			return selected?.length ? selected : undefined;
		} else if(RSymbol.is(val)) {
			/* `nm <- as.name("w"); eval(nm)`: a name bound once to code we can read is that code */
			const defs = Resolve.byName(val.content, data.environment);
			const def = defs?.length === 1 && (boundTo === undefined || NodeId.compare(defs[0].nodeId, boundTo) < 0) ? defs[0].nodeId : undefined;
			const source = def === undefined ? undefined : boundValueOf(def, data);
			return source === undefined || RSymbol.is(source) ? undefined : resolveEvalToCode(source, config, data, def);
		} else {
			return undefined;
		}
	}
}

/** a piece of code that may be a name or, at the end of a string or if no name starts like it, a part of one */
const NamePiece = /[\p{L}\p{N}._]+/gu;
const FormatConversion = /%[-+ #0-9.*]*[a-zA-Z]/;

/** The names that code flowR does not know may mention, by the strings it is made of: `b` for `paste("a <- b +", x)` and each bound name starting with `v` for `paste0("v", i)`. */
function namesSpelledBy<OtherInfo>(code: RNode<OtherInfo & ParentInformation>, data: DataflowProcessorInformation<OtherInfo & ParentInformation>, seen = new Set<NodeId>()): BrandedIdentifier[] {
	const bound = [...REnvironment.frames(data.environment.current)].flatMap(frame => [...frame.memory.keys()]).filter(b => !isReservedName(b));
	const names = new Set<BrandedIdentifier>();
	RNode.visitAst<OtherInfo & ParentInformation>(code, node => {
		if(RSymbol.is(node) && !seen.has(node.info.id)) {
			seen.add(node.info.id);
			for(const def of Resolve.byName(node.content, data.environment) ?? []) {
				const loop = data.completeAst.idMap.get(data.completeAst.idMap.get(def.nodeId)?.info.parent ?? '');
				const value = RForLoop.is(loop) ? loop.vector : boundValueOf(def.nodeId, data);
				for(const name of value === undefined ? [] : namesSpelledBy(value, data, seen)) {
					names.add(name);
				}
			}
		} else if(RString.is(node)) {
			/* what a conversion of `sprintf` puts in continues the name, as pasting does */
			for(const text of node.content.str.split(FormatConversion)) {
				for(const { 0: piece, index } of text.matchAll(NamePiece)) {
					const goesOn = index + piece.length === text.length;
					const isRest = index === 0 && /^[\p{N}_.]/u.test(piece);
					for(const name of goesOn || isRest ? bound.filter(b => (goesOn && b.startsWith(piece)) || (isRest && b.endsWith(piece))) : []) {
						names.add(name);
					}
					names.add(piece);
				}
			}
		}
		return false;
	});
	return [...names];
}

/** how many strings code may stand for before it counts as unknown, as each of them is analyzed on its own */
const MaxCodeStrings = 64;

/** The strings the node may hold, those of a vector included, `undefined` if they are not known or too many. */
function stringsOf<OtherInfo>(val: RNode<ParentInformation> | undefined, data: DataflowProcessorInformation<OtherInfo & ParentInformation>): string[] | undefined {
	const strings = uniqueArray(val && NodeValue.stringsOf(val.info.id, data) || []);
	return strings.length > 0 && strings.length <= MaxCodeStrings ? strings : undefined;
}
