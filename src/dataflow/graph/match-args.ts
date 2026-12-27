/**
 * `FunctionSemantics.call` is the entry point these members are reached through, and it is built on this file, so the backing functions are called directly here; going through `FunctionSemantics` would make `src/dataflow/fn/function-semantics.ts` import its own importers.
 * @lintIgnore use-instead
 */
import { EmptyArgument, type PotentiallyEmptyRArgument, RFunctionCall } from '../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import type { RParameter } from '../../r-bridge/lang-4.x/ast/model/nodes/r-parameter';
import type { AstIdMap, ParentInformation } from '../../r-bridge/lang-4.x/ast/model/processing/decorate';
import type { NoInfo, RNode } from '../../r-bridge/lang-4.x/ast/model/model';
import { type DataflowGraph, FunctionArgument } from './graph';
import { type DataflowGraphVertexFunctionCall, DfgVertex, VertexType } from './vertex';
import { DfEdge, EdgeType } from './edge';
import { dataflowLogger } from '../logger';
import { DotsParameterName, matchArgumentsToParameters } from '../../util/arg-matching';
import { AttachedBasePackageSet } from '../../util/r-base-packages';
import { RType } from '../../r-bridge/lang-4.x/ast/model/type';
import { SourceRange } from '../../util/range';
import type { SigParameter } from '../../project/sigdb/decode';
import { RFunctionDefinition } from '../../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';
import { RSymbol } from '../../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import { RNumber } from '../../r-bridge/lang-4.x/ast/model/nodes/r-number';
import { RArgument } from '../../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import type { ReadOnlyFlowrAnalyzerContext } from '../../project/context/flowr-analyzer-context';
import { signatureDbOf, type SignatureDb } from '../../project/sigdb/signature-db';
import { OriginType } from '../origin/dfg-get-origin';
import { Dataflow } from './df-helper';
import { CallSites } from '../fn/call-sites';
import { type BrandedIdentifier, Identifier, PkgName } from '../environments/identifier';
import { NodeId } from '../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { isNotUndefined } from '../../util/assert';
import type { ArgProps, FnSig } from '../environments/built-in-props';
import { builtInLookup } from '../environments/query-fn-props';
import type { BuiltInLookup } from '../fn/frame-reflection';
import { getOrSet } from '../../util/collections/defaultmap';

/** The parameter each argument of a call binds. */
export type ParameterOfArgument = ReadonlyMap<NodeId, NodeId>;

/** the argument names in the shape {@link matchArgumentsToParameters} takes, unnamed arguments as `undefined` */
function graphArgumentNames(args: readonly FunctionArgument[]): (BrandedIdentifier | undefined)[] {
	return args.map(a => FunctionArgument.isNamed(a) ? a.name : undefined);
}

/** R's argument matching, as {@link matchArgumentsToParameters} implements it. */
export const MatchArgs = {
	/** Binds a call's AST `args` to the formal `paramNames`. */
	toNames<Info = NoInfo>(this: void, args: readonly PotentiallyEmptyRArgument<Info>[], paramNames: readonly BrandedIdentifier[]): ReadonlyMap<BrandedIdentifier, RArgument<Info>> {
		return RFunctionCall.matchArgsToParams(args, paramNames);
	},
	/** Binds a call's graph `args` against the formals, reading nothing from the graph, so it also serves a function whose parameters are not in the AST at all. */
	toSpec<Targets extends NodeId | BrandedIdentifier = string>(this: void, args: readonly FunctionArgument[], params: Record<BrandedIdentifier, Targets> | readonly SigParameter[]): Map<Targets, NodeId[]> {
		const spec = Array.isArray(params) ? Object.fromEntries((params as readonly SigParameter[]).map(p => [p.name, p.name as Targets])) : params as Record<BrandedIdentifier, Targets>;
		const paramNames = Object.keys(spec);
		const matched = matchArgumentsToParameters(graphArgumentNames(args), paramNames);
		const maps = new Map<Targets, NodeId[]>();
		for(let i = 0; i < args.length; i++) {
			const arg = args[i], param = matched[i];
			if(arg === EmptyArgument || param === undefined) {
				continue;
			}
			const target = spec[paramNames[param]];
			getOrSet(maps, target, () => []).push(arg.nodeId);
		}
		return maps;
	},
	/** Binds a call's graph `args` to the `params` of the definition it calls **and mutates `graph`**, adding an {@link EdgeType.DefinesOnCall} and a {@link EdgeType.DefinedByOnCall} edge per bound pair. */
	onCallAndLink(this: void, args: readonly FunctionArgument[], params: readonly RParameter<ParentInformation>[], graph: DataflowGraph): Map<NodeId, NodeId> {
		const names = params.map(p => p.name.content);
		const maps = new Map<NodeId, NodeId>();
		const expanded = forwardedArguments(args, graph);
		if(expanded !== undefined) {
			/* what a call linked before the calls handing on the dots were known no longer stands for them */
			for(const arg of handedOnDotsOf(args, graph)) {
				for(const param of params) {
					graph.removeEdgeType(arg, param.name.info.id, EdgeType.DefinesOnCall);
					graph.removeEdgeType(param.name.info.id, arg, EdgeType.DefinedByOnCall);
				}
			}
		}
		for(const alternative of expanded ?? [args]) {
			linkArguments(alternative, params, names, graph, maps);
		}
		return maps;
	},
	/** Leaves unforced what the known calls of a function hand to its dots that no read of the dots sees once they are handed on, as R never evaluates it: with `f <- function(...) g(...)` and `g <- function(a, b) b`, `f(u, v)` forces `v` only. */
	unforceUnreadDots(this: void, graph: DataflowGraph): void {
		for(const [id, vertex] of graph.verticesOfType(VertexType.FunctionDefinition)) {
			const definition = graph.idMap?.get(id);
			const position = RFunctionDefinition.is(definition) ? definition.parameters.findIndex(p => p.special) : -1;
			const dots = position < 0 ? undefined : (definition as RFunctionDefinition<ParentInformation>).parameters[position].name.info.id;
			if(dots === undefined || !vertex.params[String(dots)]) {
				continue;
			}
			const names = CallSites.formals(definition as RFunctionDefinition<ParentInformation>);
			for(const caller of Dataflow.sourcesOf(graph, id, EdgeType.Calls)) {
				const call = graph.getVertex(caller);
				if(!CallSites.handsOwnArguments(call)) {
					continue;
				}
				const matched = matchArgumentsToParameters(graphArgumentNames(call.args), names);
				const toDots = call.args.filter((a, i) => a !== EmptyArgument && matched[i] === position);
				/* dots the call hands on in turn stand for the arguments of the calls around, which it reads as well */
				const lists = handedOnDotsOf(toDots, graph).length === 0 ? [toDots] : forwardedArguments(toDots, graph) ?? [];
				const seen = new Map<NodeId, boolean>();
				for(const list of lists) {
					const inList = seenThroughDots(dots, list, graph, new Set());
					for(const [i, arg] of list.entries()) {
						const aid = FunctionArgument.getId(arg);
						if(aid !== undefined) {
							seen.set(aid, seen.get(aid) === true || inList?.[i] !== false);
						}
					}
				}
				for(const [arg, read] of seen) {
					if(!read) {
						graph.removeEdgeType(caller, arg, EdgeType.Reads);
						graph.removeEdgeType(arg, caller, EdgeType.Reads);
						graph.removeEdgeType(arg, dots, EdgeType.DefinesOnCall);
						graph.removeEdgeType(dots, arg, EdgeType.DefinedByOnCall);
					}
				}
			}
		}
	},
	/**
	 * The value of the argument a call binds to the formal one of the `names` is. With the real `formals` of the callee, this is R's own
	 * matching, so a named argument for another formal takes no position. Without them, the formals before the given `position` are taken
	 * as anonymous (as they are also if none of the `names` is a formal), so the argument at that place among those without a name binds, and an argument written with exactly one of the names binds in any case. The first of the `names` that is bound wins.
	 * @example
	 * ```ts
	 * MatchArgs.valueOf(call.args, ast.idMap, ['parent'], 1); // `parent` of `new.env(TRUE, e)`, or of `new.env(parent = e)`
	 * MatchArgs.valueOf(call.args, ast.idMap, ['parent'], 1, ['hash', 'parent', 'size']); // `e` of `new.env(hash = TRUE, e)`
	 * ```
	 */
	valueOf(this: void, args: readonly FunctionArgument[], idMap: AstIdMap<ParentInformation>, names: readonly BrandedIdentifier[], position?: number, formals?: readonly BrandedIdentifier[]): RNode<ParentInformation> | undefined {
		if(formals?.some(f => names.includes(f)) === true) {
			return valueByFormals(args, idMap, names, formals);
		}
		for(const name of names) {
			const named = args.find(a => a !== EmptyArgument && FunctionArgument.isNamed(a) && FunctionArgument.getName(a) === name);
			if(named !== undefined && named !== EmptyArgument) {
				return RArgument.valueOf(idMap.get(named.nodeId));
			}
		}
		const unnamed = position === undefined ? undefined : args.filter(a => a === EmptyArgument || !FunctionArgument.isNamed(a))[position];
		if(unnamed !== undefined && unnamed !== EmptyArgument) {
			return RArgument.valueOf(idMap.get(unnamed.nodeId));
		}
		return undefined;
	},
	/** Whether the call hands on the dots of the function it is in (`g(...)`), so that what it binds depends on the calls of that function, see {@link MatchArgs.onCallAndLink}. */
	handsOnDots(this: void, args: readonly FunctionArgument[], graph: DataflowGraph): boolean {
		return args.some(a => dotsHandedOnBy(a, graph) !== undefined);
	},
	/** Binds a call's arguments to the formals of whatever it calls, looking the formals up itself. */
	toDefinition<Info extends ParentInformation>(this: void, call: RFunctionCall<Info>, graph: DataflowGraph, ctx: ReadOnlyFlowrAnalyzerContext): ReadonlyMap<BrandedIdentifier, RArgument<Info>> | undefined {
		const names = formalsOf(call, graph, ctx);
		return names === undefined ? undefined : MatchArgs.toNames(callArgumentsOf(call, graph), names);
	},
	/** The formal names a call binds against, whichever of flowR's sources knows them; see {@link formalsOf}. */
	formalsOf,
	/** Find all arguments of a function call that have a given argument property using the function signature. */
	findWithProps(this: void, args: readonly FunctionArgument[], signature: FnSig, props: ArgProps): NodeId[] {
		const bound = matchArgumentsToParameters(args.map(FunctionArgument.getName), signature.map(([param]) => param));
		return args
			.filter((_, index) => bound[index] !== undefined && (signature[bound[index]][1] & props) !== 0)
			.map(FunctionArgument.getReference).filter(isNotUndefined);
	}
} as const;

/** The value of the argument R binds to the first of the `names` among the real `formals`. */
function valueByFormals(args: readonly FunctionArgument[], idMap: AstIdMap<ParentInformation>, names: readonly BrandedIdentifier[], formals: readonly BrandedIdentifier[]): RNode<ParentInformation> | undefined {
	const matched = matchArgumentsToParameters(args.map(FunctionArgument.getName), formals);
	for(const name of names) {
		const formal = formals.indexOf(name);
		const at = formal < 0 ? -1 : matched.indexOf(formal);
		const arg = at < 0 ? undefined : args[at];
		if(arg !== undefined && arg !== EmptyArgument) {
			return RArgument.valueOf(idMap.get(arg.nodeId));
		}
	}
	return undefined;
}

/** The formals a call binds against, taken from the first of flowR's three sources that knows them: 1. */
function formalsOf<Info extends ParentInformation>(this: void, call: RFunctionCall<Info>, graph: DataflowGraph, ctx: ReadOnlyFlowrAnalyzerContext): readonly BrandedIdentifier[] | undefined {
	const origins = Dataflow.origin(graph, call.info.id);
	if(origins === undefined) {
		return undefined;
	}
	const definition = origins.values().map(o => o.type === OriginType.FunctionCallOrigin && !NodeId.isBuiltIn(o.id) ? graph.idMap?.get(o.id) : undefined).find(RFunctionDefinition.is);
	if(definition !== undefined) {
		return CallSites.formals(definition);
	}
	let db: SignatureDb | undefined;
	let stated: BuiltInLookup | undefined;
	for(const position of SearchPath) {
		for(const origin of origins) {
			if(origin.type !== OriginType.BuiltInFunctionOrigin) {
				continue;
			}
			const name = Identifier.toQualified([origin], origin.fn.name) ?? origin.fn.name;
			if(searchPathPosition(name) !== position) {
				continue;
			}
			db ??= signatureDbOf(ctx.deps);
			const found = db.parametersOf(name);
			if(found !== undefined && found.length > 0) {
				return found;
			}
			stated ??= builtInLookup(ctx);
			const declared = stated(name)?.sig;
			if(declared !== undefined && declared.length > 0) {
				return declared.map(([param]) => param);
			}
		}
	}
	return undefined;
}

/** At most this many argument lists the dots handed on through calls stand for, more make the binding unknown. */
const MaxDotsExpansions = 16;

/** The dots parameter the argument hands on (`g(...)`), if it is just that. */
function dotsHandedOnBy(arg: FunctionArgument, graph: DataflowGraph): NodeId | undefined {
	const node = arg === EmptyArgument ? undefined : graph.idMap?.get(arg.nodeId);
	if(arg === EmptyArgument || !RSymbol.is(node) || node.content !== DotsParameterName) {
		return undefined;
	}
	/* an S3 dispatch hands on the parameter itself */
	const [dots = arg.nodeId, other] = Dataflow.targetsOf(graph, arg.nodeId, EdgeType.Reads);
	return other === undefined && definitionOfParameter(dots, graph) !== undefined ? dots : undefined;
}

/** The ids of the arguments handing on dots, see {@link dotsHandedOnBy}. */
function handedOnDotsOf(args: readonly FunctionArgument[], graph: DataflowGraph): NodeId[] {
	return args.flatMap(a => dotsHandedOnBy(a, graph) === undefined ? [] : [FunctionArgument.getId(a)]).filter(isNotUndefined);
}

/** The function definition whose parameter `id` names. */
function definitionOfParameter(id: NodeId, graph: DataflowGraph): RFunctionDefinition<ParentInformation> | undefined {
	return CallSites.parameterAt(id, graph)?.[0];
}

/** The argument lists `args` stands for once the dots it hands on (`g(...)`) are replaced, one per chain of known calls handing them on, each with the arguments these calls hand to the dots in order and by their names. */
function forwardedArguments(args: readonly FunctionArgument[], graph: DataflowGraph, seen: Set<NodeId> = new Set()): FunctionArgument[][] | undefined {
	if(!args.some(a => dotsHandedOnBy(a, graph) !== undefined)) {
		return undefined;
	}
	let lists: FunctionArgument[][] = [[]];
	for(const arg of args) {
		const dots = dotsHandedOnBy(arg, graph);
		const options = dots === undefined ? [[arg]] : handedToDots(dots, graph, seen);
		if(options === undefined) {
			return undefined;
		}
		lists = lists.flatMap(l => options.map(o => [...l, ...o]));
		if(lists.length > MaxDotsExpansions) {
			return undefined;
		}
	}
	return lists;
}

/** Per known call of the function with the dots parameter `dots`, the arguments it hands to them, see {@link forwardedArguments}. */
function handedToDots(dots: NodeId, graph: DataflowGraph, seen: Set<NodeId>): FunctionArgument[][] | undefined {
	const definition = definitionOfParameter(dots, graph);
	if(definition === undefined || seen.has(dots)) {
		return undefined;
	}
	const names = CallSites.formals(definition);
	const position = names.indexOf(DotsParameterName);
	const callers = Dataflow.sourcesOf(graph, definition.info.id, EdgeType.Calls);
	const lists: FunctionArgument[][] = [];
	seen.add(dots);
	try {
		for(const caller of callers) {
			const call = graph.getVertex(caller);
			/* a call that runs the function with arguments of its own making (`lapply(x, f)`) hands on what flowR does not know */
			if(!CallSites.handsOwnArguments(call)) {
				return undefined;
			}
			const matched = matchArgumentsToParameters(graphArgumentNames(call.args), names);
			const toDots = call.args.filter((a, i) => a !== EmptyArgument && matched[i] === position);
			const handed = forwardedArguments(toDots, graph, seen);
			if(handed === undefined && toDots.some(a => dotsHandedOnBy(a, graph) !== undefined)) {
				return undefined;
			}
			lists.push(...handed ?? [toDots]);
		}
	} finally {
		seen.delete(dots);
	}
	return callers.length === 0 || lists.length > MaxDotsExpansions ? undefined : lists;
}

/** The reads of the dots parameter `dots` per position they read (`..2`, `...elt(2)`), `undefined` unless the body reads the dots by position only. */
function elementReadsOf(dots: NodeId, graph: DataflowGraph): ReadonlyMap<number, readonly NodeId[]> | undefined {
	const byPosition = new Map<number, NodeId[]>();
	/* thousands of calls may bind the dots, while mostly the first read of them already settles this */
	for(const [read, edge] of graph.edgesTo(dots)) {
		if(!DfEdge.includesType(edge, EdgeType.Reads)) {
			continue;
		}
		const position = positionReadBy(graph.idMap?.get(read));
		if(position === undefined) {
			return undefined;
		}
		getOrSet(byPosition, position, () => []).push(read);
	}
	return byPosition.size === 0 ? undefined : byPosition;
}

/** The call whose argument `read` hands on the dots `dots` (`g(...)`), with the position of that argument. */
function callHandingOn(read: NodeId, dots: NodeId, graph: DataflowGraph): [call: DataflowGraphVertexFunctionCall, at: number] | undefined {
	const idMap = graph.idMap;
	const argument = idMap?.get(idMap.get(read)?.info.parent ?? -1);
	const call = graph.getVertex(argument?.info.parent ?? -1);
	const at = DfgVertex.isFunctionCall(call) ? call.args.findIndex(a => a !== EmptyArgument && a.nodeId === read) : -1;
	return at >= 0 && dotsHandedOnBy((call as DataflowGraphVertexFunctionCall).args[at], graph) === dots ? [call as DataflowGraphVertexFunctionCall, at] : undefined;
}

/** Per argument of `args` handed to the dots parameter `dots`, whether a read of the dots sees it: one reading its position (`..2`, `...elt(2)`), or one handing the dots on (`g(...)`) to definitions that read the parameter the argument binds to there, or see it through their own dots. */
function seenThroughDots(dots: NodeId, args: readonly FunctionArgument[], graph: DataflowGraph, visiting: Set<NodeId>): boolean[] | undefined {
	if(visiting.has(dots)) {
		return undefined;
	}
	visiting.add(dots);
	try {
		const seen = args.map(() => false);
		for(const read of Dataflow.sourcesOf(graph, dots, EdgeType.Reads)) {
			const position = positionReadBy(graph.idMap?.get(read));
			if(position !== undefined) {
				if(position <= args.length) {
					seen[position - 1] = true;
				}
				continue;
			}
			const handing = callHandingOn(read, dots, graph);
			const targets = handing === undefined ? [] : Dataflow.targetsOf(graph, handing[0].id, EdgeType.Calls);
			if(handing === undefined || targets.length === 0) {
				return undefined;
			}
			const [call, at] = handing;
			const list = [...call.args.slice(0, at), ...args, ...call.args.slice(at + 1)];
			if(handedOnDotsOf(list, graph).length > 0) {
				return undefined;
			}
			for(const target of targets) {
				const definition = graph.idMap?.get(target);
				const vertex = graph.getVertex(target);
				if(!RFunctionDefinition.is(definition) || !DfgVertex.isFunctionDefinition(vertex)) {
					return undefined;
				}
				const names = CallSites.formals(definition);
				const matched = matchArgumentsToParameters(graphArgumentNames(list), names);
				const inner = names.indexOf(DotsParameterName);
				const toInner = list.flatMap((a, i) => a !== EmptyArgument && matched[i] === inner ? [i] : []);
				const innerSeen = toInner.length === 0 ? [] : seenThroughDots(definition.parameters[inner].name.info.id, toInner.map(i => list[i]), graph, visiting);
				if(innerSeen === undefined) {
					return undefined;
				}
				for(let j = 0; j < args.length; j++) {
					const param = matched[at + j];
					seen[j] ||= param === undefined || (param === inner ? innerSeen[toInner.indexOf(at + j)] : vertex.params[String(definition.parameters[param].name.info.id)] === true);
				}
			}
		}
		return seen;
	} finally {
		visiting.delete(dots);
	}
}

/** The built-in reading an element of the dots by its position. */
const DotsElement = '...elt';

/** The position of the dots `node` reads, as `..2` or `...elt(2)` do. */
function positionReadBy(node: RNode<ParentInformation> | undefined): number | undefined {
	if(RSymbol.is(node)) {
		const position = /^\.\.(\d+)$/.exec(Identifier.getName(node.content))?.[1];
		return position === undefined ? undefined : Number(position);
	}
	const first = RFunctionCall.isNamed(node, DotsElement) && node.arguments.length === 1 ? RArgument.valueOf(node.arguments[0]) : undefined;
	const position = RNumber.literalValueOf(first);
	return position !== undefined && Number.isInteger(position) && position > 0 ? position : undefined;
}

/** Binds `args` to `params` named `names`, see {@link MatchArgs.onCallAndLink}. */
function linkArguments(args: readonly FunctionArgument[], params: readonly RParameter<ParentInformation>[], names: readonly (BrandedIdentifier | undefined)[], graph: DataflowGraph, maps: Map<NodeId, NodeId>): void {
	const unknown = handedOnDotsOf(args, graph);
	const known = unknown.length === 0 ? args : args.filter(a => !unknown.includes(FunctionArgument.getId(a) ?? ''));
	const matched = matchArgumentsToParameters(graphArgumentNames(known), names);
	const dots = names.indexOf(DotsParameterName);
	const elements = dots < 0 ? undefined : elementReadsOf(params[dots].name.info.id, graph);
	function link(aid: NodeId, pid: NodeId) {
		graph.addEdge(aid, pid, EdgeType.DefinesOnCall);
		graph.addEdge(pid, aid, EdgeType.DefinedByOnCall);
	}
	let position = 0;
	for(let i = 0; i < known.length; i++) {
		const arg = known[i];
		if(arg === EmptyArgument) {
			continue;
		}
		const param = matched[i];
		const pid = param === undefined ? undefined : params[param].name?.info.id;
		const aid = arg.nodeId;
		if(pid === undefined) {
			dataflowLogger.warn(`skipping argument ${i} (id: ${aid}) as there is no corresponding parameter - R should block that`);
			continue;
		} else if(param === dots && elements !== undefined) {
			/* only the reads of its position see the argument, and the call forces it only if one does */
			const reads = elements.get(++position) ?? [];
			for(const r of reads) {
				link(aid, r);
			}
			if(reads.length > 0) {
				maps.set(aid, pid);
			}
			continue;
		}
		link(aid, pid);
		maps.set(aid, pid);
	}
	const taken = new Set(matched);
	for(const arg of unknown) {
		for(const [param, { name }] of params.entries()) {
			if(taken.has(param) && param !== dots) {
				continue;
			}
			for(const target of param === dots && elements !== undefined ? [...elements.values()].flat() : [name.info.id]) {
				link(arg, target);
			}
			if(!maps.has(arg)) {
				maps.set(arg, name.info.id);
			}
		}
	}
}

/** R's default search path, front to back: whatever the code attaches masks the base packages, `base` last. */
const SearchPath = ['attached-package', 'base-package', 'base', 'unqualified'] as const;

/** Where `name` sits on the {@link SearchPath}. */
function searchPathPosition(name: Identifier): typeof SearchPath[number] {
	const namespace = Identifier.getNamespace(name);
	if(namespace === undefined) {
		return 'unqualified';
	}
	return namespace === PkgName.Base ? 'base' : AttachedBasePackageSet.has(namespace) ? 'base-package' : 'attached-package';
}

/** The arguments the call binds, taken from the graph so that `x |> f(y)` binds `f(x, y)`. */
function callArgumentsOf<Info extends ParentInformation>(call: RFunctionCall<Info>, graph: DataflowGraph): readonly PotentiallyEmptyRArgument<Info>[] {
	const vertex = graph.getVertex(call.info.id);
	if(!DfgVertex.isFunctionCall(vertex) || vertex.args.length !== call.arguments.length + 1) {
		return call.arguments;
	}
	const pipedId = FunctionArgument.getId(vertex.args[0]);
	const piped = pipedId === undefined ? undefined : graph.idMap?.get(pipedId);
	if(piped === undefined) {
		return call.arguments;
	}
	return [{
		type:     RType.Argument,
		lexeme:   piped.lexeme ?? '',
		location: piped.location ?? SourceRange.invalid(),
		info:     { ...piped.info, id: NodeId.argumentOf(piped.info.id) },
		name:     undefined,
		value:    piped
	} as RArgument<Info>, ...call.arguments];
}
