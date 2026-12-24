/**
 * `FunctionSemantics.call` is the entry point these members are reached through, and it is built on this file, so the backing functions are called directly here; going through `FunctionSemantics` would make `src/dataflow/fn/function-semantics.ts` import its own importers.
 * @lintIgnore use-instead
 */
import { RNode } from '../../../../../r-bridge/lang-4.x/ast/model/model';
import { RFunctionDefinition } from '../../../../../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';
import type { ControlFlowGraph } from '../../../../../control-flow/control-flow-graph';
import { RString } from '../../../../../r-bridge/lang-4.x/ast/model/nodes/r-string';
import { RParameter } from '../../../../../r-bridge/lang-4.x/ast/model/nodes/r-parameter';
import { EmptyArgument, RFunctionCall } from '../../../../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { MatchArgs } from '../../../../graph/match-args';
import type { AstIdMap, ParentInformation } from '../../../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import { NodeId } from '../../../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import {
	type NodesByName,
	type BrandedIdentifier,
	type IdentifierReference,
	hasEnvState,
	Identifier,
	ReferenceType
} from '../../../../environments/identifier';
import { Resolve } from '../../../../environments/resolve-helper';
import { ProgramOrder } from '../../../program-order';
import { RSymbol } from '../../../../../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import { isBuiltInProcName, BuiltInProcName } from '../../../../environments/built-in-proc-name';
import { ControlFlowEdgeTypes, DfEdge, EdgeType } from '../../../../graph/edge';
import { Dataflow } from '../../../../graph/df-helper';
import { type DataflowGraph, FunctionArgument, UnknownSideEffect } from '../../../../graph/graph';
import { type DataflowGraphVertexFunctionCall, DfgVertex, VertexType } from '../../../../graph/vertex';
import { linkCallToDefinitions, linkExpressionIn, linkInputs } from '../../../linker';
import { type MaskingCall, Nse } from './nse';
import { callsRunningClosuresAround, Deferred, type ForceSites, type NameIndex, verticesByName } from './deferred';
import { RArgument } from '../../../../../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { reachableFrom, reachableTo } from '../../../../../control-flow/happens-before';
import type { REnvironmentInformation } from '../../../../environments/environment';
import { callFnProps } from '../../../../environments/query-fn-props';
import { CallProp, CallProps, SemanticCallTag } from '../../../../environments/built-in-props';
import { DefaultMap, getOrSet } from '../../../../../util/collections/defaultmap';
import { closure } from '../../../../../util/fixpoint';
import { PrintWrites } from './built-in/built-in-ambient-state';
import { stackEnvKindOf } from './built-in/built-in-stack-env';
import { StackEnvKind } from '../../../../environments/default-builtin-config';
import { BuiltInOperators } from '../../../../environments/default-builtin-config/base-operators';

type Reach = NonNullable<ForceSites['reach']>;

/** Calls capturing every argument as a language object, unlike `quote` marking the one it captures. */
export const CapturingCalls: ReadonlySet<BrandedIdentifier> = new Set(['expression']);
/** Calls capturing an expression as a promise, forced at some later read of the variable they bind. */
const DelayingCalls: ReadonlySet<BrandedIdentifier> = new Set(['delayedAssign']);
/** How a value reaches its use: `DefinedByOnCall` is the hop from a parameter to its argument, and an argument counts because a call handing back one of them, a container included, must not hide the capture inside. */
const ValueFlow: EdgeType = EdgeType.Reads | EdgeType.DefinedBy | EdgeType.DefinedByOnCall | EdgeType.Returns | EdgeType.Argument;

/** A language object reads nothing where it is written and everything where it reaches `eval`, with the bindings in effect there. */
export const Quoted = {
	/** The expressions a capturing call holds on to. */
	capturedBy(this: void, graph: DataflowGraph, id: NodeId): readonly NodeId[] {
		const vertex = graph.getVertex(id);
		if(!DfgVertex.isFunctionCall(vertex)) {
			return [];
		}
		const marked = DfgVertex.hasOrigin(vertex, BuiltInProcName.Quote);
		return marked || CapturingCalls.has(Identifier.getName(vertex.name)) ? capturedArgumentsOf(graph, id, marked) : [];
	},

	/** Every expression the value at `id` may hold, with the call that captured it. Several is normal. */
	sourcesOf(this: void, graph: DataflowGraph, id: NodeId): readonly CapturedExpression[] {
		const found = new Map<NodeId, readonly NodeId[]>();
		const todo = [id];
		for(let from = todo.pop(); from !== undefined; from = todo.pop()) {
			Dataflow.reachable(graph, from, { follow: ValueFlow, stopAt: at => {
				const captured = found.get(at) ?? Quoted.capturedBy(graph, at);
				if(captured.length > 0 && !found.has(at)) {
					found.set(at, captured);
					/* what a template evaluates is spliced into the code: `bquote(.(x))`, `substitute(x, list(x = ...))` */
					todo.push(...Dataflow.targetsOf(graph, at, EdgeType.Reads | EdgeType.Argument).filter(target => !captured.includes(target)));
				}
				return captured.length > 0;
			} });
		}
		return [...found].flatMap(([at, captured]) => captured.map(expr => ({ expr, at })));
	},

	/** What `id` within captured code needs to run at all: the capturing call and every call evaluating it (`eval`, `body(f) <- quote(...)`). */
	evaluationDependencies(this: void, graph: DataflowGraph, id: NodeId): NodeId[] {
		const idMap = graph.idMap;
		for(let parent = idMap?.get(id)?.info.parent; parent !== undefined; parent = idMap?.get(parent)?.info.parent) {
			const captured = Quoted.capturedBy(graph, parent);
			if(captured.length > 0) {
				const evaluating = captured.flatMap(expr => Dataflow.sourcesOf(graph, expr, EdgeType.Returns | EdgeType.Reads | EdgeType.Calls));
				return [parent, ...evaluating.filter(from => from !== parent)];
			}
		}
		return [];
	},

	/** The variable a delaying call (`delayedAssign`) binds its promise to. */
	promisedBinding(this: void, graph: DataflowGraph, id: NodeId): NodeId | undefined {
		const vertex = graph.getVertex(id);
		return DfgVertex.isFunctionCall(vertex) && DelayingCalls.has(Identifier.getName(vertex.name))
			? Dataflow.sourcesOf(graph, id, EdgeType.DefinedBy).find(target => DfgVertex.isVariableDefinition(graph.getVertex(target))) : undefined;
	},

	/** The promise a delaying call (`delayedAssign`) captures, with the variable it is bound to. */
	promiseOf(this: void, graph: DataflowGraph, id: NodeId): { readonly binding: NodeId, readonly promise: NodeId } | undefined {
		const binding = Quoted.promisedBinding(graph, id);
		const promise = binding === undefined ? undefined : capturedArgumentsOf(graph, id, true)[0];
		return promise === undefined || binding === undefined ? undefined : { binding, promise };
	},

	/** Links every name in `expr` against `environment` and hands back what stays unresolved. */
	evaluateIn: linkExpressionIn,

	/** The finishing pass over a complete graph: it settles what a call really evaluates, which the call itself could not know. */
	finalize<Info>(this: void, graph: DataflowGraph, environment: REnvironmentInformation, idMap: AstIdMap<Info & ParentInformation>, controlFlow: () => ControlFlowGraph | undefined): void {
		/* lets the forces of a parameter be reused without counting its reads again while nothing touched them (see `forcesOf`) */
		graph.trackIncomingReads(true);
		let names: ReturnType<typeof Deferred.indexOf> | undefined;
		const namesOnce = () => names ??= Deferred.indexOf(graph, idMap);
		let bindings: NodesByName | undefined;
		let cfg: ControlFlowGraph | undefined | null = null;
		const cfgOnce = () => cfg === null ? (cfg = controlFlow()) : cfg;
		const masking: MaskingCall[] = [];
		const evaluated: NodeId[] = [];
		const promises: [binding: NodeId, promise: NodeId][] = [];
		let sideEffects: ReadonlySet<NodeId> | undefined;
		let installers: ReadonlySet<NodeId> | undefined;
		const installersOnce = () => installers ??= languageInstallersOf(graph, environment);
		/* every call of a function forces its parameters at the same sites, so this pass works them out once */
		const forcing = new Map<NodeId, { readonly version: number, readonly reads: number, readonly forces: ForceSites | undefined }>();
		/* evaluations within one function and forces of one parameter share their sites, and with them what reaches them */
		const reaches = new DefaultMap<BrandedIdentifier, Reach>(() => ({}));
		const reachOf = (sites: readonly NodeId[]): Reach => reaches.get(sites.join('\0'));
		let enclosing: ReadonlyMap<NodeId, readonly NodeId[]> | undefined;
		/* every call of a function lists the arguments of all its calls, so each is linked once per forces it meets */
		const linkedWith = new DefaultMap<NodeId, Set<ForceSites>>(() => new Set());
		/* per parameter, the forces all of its arguments were linked with */
		const settled = new Map<NodeId, { readonly forces: ForceSites, readonly edges: number }>();
		for(const [id, vertex] of graph.verticesOfType(VertexType.FunctionCall)) {
			if(BuiltInOperators.get(String(Identifier.getName(vertex.name)))?.capabilities.includes('model-formula')) {
				linkFormulaWhereUsed(graph, id, namesOnce, cfgOnce, idMap);
			}
			const masks = Nse.dropResolvedMask(graph, id, vertex.name);
			if(masks !== undefined) {
				masking.push(masks);
			}
			for(const installed of installedLanguageOf(graph, id, installersOnce)) {
				Deferred.link(graph, installed, namesOnce(), idMap);
				graph.addEdge(id, installed, EdgeType.Returns);
			}
			if(DelayingCalls.has(Identifier.getName(vertex.name))) {
				const promise = capturedArgumentsOf(graph, id, true)[0];
				if(promise === undefined) {
					continue;
				}
				const promised = namesOnce();
				const binding = Quoted.promisedBinding(graph, id);
				const flow = binding === undefined ? undefined : cfgOnce();
				const sites = flow === undefined || binding === undefined ? undefined : Deferred.forcedAt(graph, binding, flow, true);
				/* the promise runs in `eval.env`, so whatever that environment holds may be what it reads */
				const evalEnv = Deferred.evalEnvOf(idMap.get(id));
				const tracked = trackedEnvOf(vertex, evalEnv);
				/* a tracked `eval.env` that binds every name the promise reads leaves no other binding in play, its writes still reach later reads */
				const bound = tracked !== undefined && Quoted.evaluateIn(graph, promise, tracked, idMap).length === 0;
				const candidates = bound ? { definitions: new Map(), uses: promised.uses, held: promised.held, called: promised.called } : promised;
				const forces = flow !== undefined && sites?.length && binding !== undefined ? { cfg: flow, sites, binding } : undefined;
				Deferred.link(graph, promise, candidates, idMap, forces);
				if(binding !== undefined) {
					promises.push([binding, promise]);
				}
				/* a call forcing the promise deep inside sees what was written to `eval.env` until then */
				for(const site of sites ?? []) {
					const forcing = graph.getVertex(site);
					const written = DfgVertex.isFunctionCall(forcing) ? trackedEnvOf(forcing, evalEnv) : undefined;
					if(written !== undefined) {
						Quoted.evaluateIn(graph, promise, written, idMap);
					}
				}
				if(evalEnv !== undefined) {
					graph.addEdge(promise, evalEnv.info.id, EdgeType.Reads);
				}
			} else if(DfgVertex.hasOrigin(vertex, BuiltInProcName.Eval)) {
				bindings ??= verticesByName(graph, VertexType.VariableDefinition, idMap);
				resolveEvaluation(graph, vertex, idMap, namesOnce(), bindings, cfgOnce(), reachOf, enclosing ??= enclosingDefinitions(graph), evaluated);
			} else {
				for(const [escaped, closure] of escapingArguments(graph, id)) {
					Deferred.link(graph, escaped, namesOnce(), idMap);
					readAtForcingCalls(graph, id, escaped, closure, idMap);
				}
				sideEffects ??= new Set(graph.vertices(true).flatMap(([from]) => Dataflow.targetsOf(graph, from, EdgeType.SideEffectOnCall)));
				const flow = sideEffects.has(id) ? cfgOnce() : undefined;
				if(flow === undefined) {
					continue;
				}
				for(const parameter of Dataflow.calleesOf(graph, id).flatMap(Dataflow.parametersOf)) {
					/*
					 * every call of the function comes here with the same parameter and the same arguments, which are done once they all met
					 * these forces; the parameter's edges, which bind its arguments, only grow, so an unchanged count means the same arguments
					 */
					const first = forcesOf(graph, parameter, flow, forcing, reachOf);
					const edges = graph.edgesFrom(parameter).size;
					const done = settled.get(parameter);
					if(first !== undefined && done?.forces === first && done.edges === edges) {
						continue;
					}
					const bound = [...Dataflow.argumentsBoundTo(graph, parameter)];
					let stable = true;
					for(const argument of bound) {
						const index = namesOnce();
						const forces = forcesOf(graph, parameter, flow, forcing, reachOf);
						stable &&= forces === first;
						if(forces !== undefined && !linkedWith.get(argument).has(forces)) {
							linkedWith.get(argument).add(forces);
							Deferred.link(graph, argument, index, idMap, forces, true);
							Deferred.keepEarlierForces(graph, argument, forces, namesOnce(), idMap);
						}
					}
					/* only if linking bound no further argument while it ran, which the loop above would not have seen */
					if(stable && first !== undefined && graph.edgesFrom(parameter).size === edges) {
						settled.set(parameter, { forces: first, edges });
					}
				}
			}
		}
		/* a default is the promise of its parameter, so what it writes is seen by what follows the reads forcing it */
		for(const [parameter, defaultValue] of writingDefaults(graph, idMap)) {
			const flow = cfgOnce();
			const forces = flow === undefined ? undefined : forcesOf(graph, parameter, flow, forcing, reachOf);
			if(forces !== undefined) {
				Deferred.link(graph, defaultValue, namesOnce(), idMap, forces, true);
				Deferred.keepEarlierForces(graph, defaultValue, forces, namesOnce(), idMap);
			}
		}
		/* an evaluation reads a binding only once it is resolved (`eval(quote(v), e)`), so the reads of a promise are complete only now */
		for(const [binding, promise] of promises) {
			const flow = cfgOnce();
			const sites = flow === undefined ? [] : Deferred.forcedAt(graph, binding, flow, true);
			linkForcesToPromise(graph, binding, promise, sites);
			if(flow !== undefined) {
				Deferred.keepEarlierForces(graph, promise, { cfg: flow, sites, binding }, namesOnce(), idMap);
			}
		}
		for(const at of evaluated) {
			Nse.unmark(graph, at);
		}
		forgetAmbientAccessOfUnevaluated(graph);
		graph.trackIncomingReads(false);
		/* only once every mark has settled: the read a column gets makes it look bound from here on */
		Nse.linkMasksToData(graph, masking);
	}
} as const;

export
interface CapturedExpression {
	readonly expr: NodeId
	/** the capturing call, whose scope encloses `expr` */
	readonly at:   NodeId
}

/** Links the names of the `formula` to what they are bound to where a call it is handed to later evaluates them, `fm <- y ~ x; x <- 2; lm(fm)`. */
function linkFormulaWhereUsed<Info>(graph: DataflowGraph, formula: NodeId, names: () => NameIndex, controlFlow: () => ControlFlowGraph | undefined, idMap: AstIdMap<Info & ParentInformation>): void {
	const holders = new Set([formula]);
	const sites = [...Dataflow.usesOfValue(graph, holders)].filter(([by, holder, edge]) => holder !== formula && DfEdge.includesType(edge, EdgeType.Argument) && DfgVertex.isFunctionCall(graph.getVertex(by))).map(([by]) => by);
	/* a call inside a closure runs when the closure is called, and so on outwards to the frame of the formula */
	const owner = RNode.findEnclosing(formula, idMap, RFunctionDefinition.is);
	const runs = new Set(sites);
	for(const site of runs) {
		callsRunningClosuresAround(site, owner, graph, idMap).forEach(call => runs.add(call));
	}
	const uses = sites.length === 0 ? [] : [...RNode.collectAllIds(idMap.get(formula))].filter(id => DfgVertex.isUse(graph.getVertex(id)));
	const candidates = uses.flatMap(id => names().definitions.get(NodeId.recoverBareName(id, idMap) ?? '')?.filter(d => !Dataflow.hasEdge(graph, id, d, EdgeType.Reads)) ?? []);
	const cfg = candidates.length === 0 ? undefined : controlFlow();
	if(cfg !== undefined) {
		const later = reachableFrom(cfg, holders);
		const definitions = Map.groupBy(candidates.filter(d => later.has(d)), d => NodeId.recoverBareName(d, idMap) ?? '');
		Deferred.link(graph, formula, { definitions, uses: new Map(), called: names().called }, idMap, { cfg, sites: [...runs], binding: formula }, true);
	}
}

/** The parameters with a default writing a variable (`function(n = (k <- 3))`), each with that default. */
function writingDefaults<Info>(graph: DataflowGraph, idMap: AstIdMap<Info & ParentInformation>): ReadonlyMap<NodeId, NodeId> {
	const defaults = new Map<NodeId, NodeId>();
	for(const [, { cds }] of graph.verticesOfType(VertexType.VariableDefinition)) {
		for(const { id, byPromise } of cds ?? []) {
			const parameter = byPromise ? idMap.get(idMap.get(id)?.info.parent ?? '') : undefined;
			if(RParameter.is(parameter) && parameter.defaultValue !== undefined) {
				defaults.set(id, parameter.defaultValue.info.id);
			}
		}
	}
	return defaults;
}

/** Where `parameter` is forced, shared by all calls handing it an argument; only reused while its reads are unchanged. */
function forcesOf(graph: DataflowGraph, parameter: NodeId, cfg: ControlFlowGraph, forcing: Map<NodeId, { readonly version: number, readonly reads: number, readonly forces: ForceSites | undefined }>, reachOf: (sites: readonly NodeId[]) => Reach): ForceSites | undefined {
	const version = graph.incomingReadsVersion(parameter);
	const known = forcing.get(parameter);
	if(known?.version === version) {
		return known.forces;
	}
	/* counting is only needed once something touched the reads, and the same count still means the same forces */
	const reads = Dataflow.sourcesOf(graph, parameter, EdgeType.Reads).length;
	if(known?.reads === reads) {
		forcing.set(parameter, { ...known, version });
		return known.forces;
	}
	const sites = Deferred.forcedAt(graph, parameter, cfg);
	/* new reads that leave the forces where they were keep them, and with them what was linked with them */
	const same = known?.forces !== undefined && sites.length === known.forces.sites.length && sites.every((site, i) => site === known.forces?.sites[i]);
	const forces = same ? known.forces : sites.length > 0 ? { cfg, sites, binding: parameter, reach: reachOf(sites) } : undefined;
	forcing.set(parameter, { version, reads, forces });
	return forces;
}

/** Every read of the delayed name takes the promised expression's value, so all of them get the link, not just whichever forces it first. */
function linkForcesToPromise(graph: DataflowGraph, binding: NodeId, promise: NodeId, sites: readonly NodeId[]): void {
	for(const reader of Dataflow.sourcesOf(graph, binding, EdgeType.Reads | EdgeType.DefinedByOnCall)) {
		if(reader !== promise) {
			graph.addEdge(reader, promise, EdgeType.Reads);
		}
		/* a later read gets the value the read forcing the promise computed, with the state at that point */
		for(const site of sites.includes(reader) ? [] : sites) {
			graph.addEdge(reader, site, EdgeType.Reads);
		}
	}
}

/** The tracked custom environment `evalEnv` names, if it is a single one. */
function trackedEnvOf(call: DataflowGraphVertexFunctionCall, evalEnv: RNode<ParentInformation> | undefined): REnvironmentInformation | undefined {
	const defs = RSymbol.is(evalEnv) && call.environment !== undefined ? Resolve.byNameAndType(evalEnv.content, call.environment, ReferenceType.Variable) : undefined;
	const env = defs?.length === 1 && hasEnvState(defs[0]) ? defs[0].envState : undefined;
	return env?.current.globalEnv || env?.current.builtInEnv ? undefined : env;
}

function* installedLanguageOf(graph: DataflowGraph, id: NodeId, installers: () => ReadonlySet<NodeId>): Generator<NodeId> {
	for(const definition of Dataflow.targetsOf(graph, id, EdgeType.Reads)) {
		if(!DfgVertex.isVariableDefinition(graph.getVertex(definition))) {
			continue;
		}
		let installs = false;
		const captured: NodeId[] = [];
		for(const by of Dataflow.targetsOf(graph, definition, EdgeType.DefinedBy)) {
			const captures = capturedArgumentsOf(graph, by, true);
			if(captures.length > 0) {
				captured.push(...captures);
			} else if(DfgVertex.hasOrigin(graph.getVertex(by), BuiltInProcName.Replacement) && installers().has(by)) {
				installs = true;
			}
		}
		if(installs) {
			yield* captured;
		}
	}
}

function languageInstallersOf(graph: DataflowGraph, environment: REnvironmentInformation): ReadonlySet<NodeId> {
	return new Set(graph.verticesOfType(VertexType.FunctionCall).filter(([id, vertex]) => DfgVertex.hasOrigin(vertex, BuiltInProcName.Replacement)
		&& CallProps.hasAny(callFnProps(id, { graph, environment }), CallProp.Lang)).map(([id]) => id));
}

/** The arguments a call captures: the ones it marked as unevaluated, or, for a call that reads its arguments and still hands back the language object they form, all of them. */
function capturedArgumentsOf(graph: DataflowGraph, id: NodeId, marked: boolean): readonly NodeId[] {
	return [...graph.edgesFrom(id)]
		.filter(([, edge]) => DfEdge.includesType(edge, EdgeType.Argument) && (!marked || DfEdge.includesType(edge, EdgeType.NonStandardEvaluation)))
		.map(([target]) => target);
}

/** Where the evaluation happens: the call itself, or, for one inside a closure, every call of that closure (those are the points whose bindings the evaluation sees). */
function evaluationSites(graph: DataflowGraph, id: NodeId, enclosing: ReadonlyMap<NodeId, readonly NodeId[]>): readonly NodeId[] | undefined {
	if((enclosing.get(id) ?? []).length === 0) {
		return [id];
	}
	const callersOf = (at: NodeId) => (enclosing.get(at) ?? []).flatMap(definition => Dataflow.sourcesOf(graph, definition, EdgeType.Calls));
	const sites = closure(callersOf(id), callersOf);
	return sites.size > 0 ? Array.from(sites) : undefined;
}

/** the function definitions each vertex sits in, built once per pass instead of searching them for every evaluation */
function enclosingDefinitions(graph: DataflowGraph): ReadonlyMap<NodeId, readonly NodeId[]> {
	const enclosing = new Map<NodeId, NodeId[]>();
	for(const [definition, vertex] of graph.verticesOfType(VertexType.FunctionDefinition)) {
		for(const id of vertex.subflow.graph) {
			getOrSet(enclosing, id, () => []).push(definition);
		}
	}
	return enclosing;
}

/** Whether some point the evaluation may run at is reached with a definition in effect; the same for every definition, so walked once. */
function mayReachFrom(sites: readonly NodeId[] | undefined, cfg: ControlFlowGraph | undefined, reach: Reach): (definition: NodeId) => boolean {
	if(cfg === undefined || sites === undefined) {
		return () => true;
	}
	return definition => (reach.before ??= reachableTo(cfg, sites)).has(definition);
}

/** The names the frames we know do not bind: a capture forced inside a closure may see bindings the caller made after the closure was written, so every reachable definition of the name stays a candidate. */
function linkAgainstAnyBinding(graph: DataflowGraph, open: readonly IdentifierReference[], bindings: NodesByName, sites: readonly NodeId[] | undefined, cfg: ControlFlowGraph | undefined, reach: Reach): void {
	const mayReach = mayReachFrom(sites, cfg, reach);
	for(const reference of open) {
		if(reference.name === undefined) {
			continue;
		}
		for(const definition of bindings.get(Identifier.getName(reference.name)) ?? []) {
			if(definition !== reference.nodeId && mayReach(definition)) {
				graph.addEdge(reference.nodeId, definition, EdgeType.Reads);
			}
		}
	}
}

/** a piece of code that may be a name or, at the end of a string or if no name starts like it, a part of one */
const NamePiece = /[\p{L}\p{N}._]+/gu;
const FormatConversion = /%[-+ #0-9.*]*[a-zA-Z]/;

/** The names a string that code is made of may spell: each it holds, and those of `bound` that start like its end or end like its start. */
export function namesSpelledIn(code: string, bound: readonly BrandedIdentifier[]): ReadonlySet<BrandedIdentifier> {
	const names = new Set<BrandedIdentifier>();
	/* what a conversion of `sprintf` puts in continues the name, as pasting does */
	for(const text of code.split(FormatConversion)) {
		for(const { 0: piece, index } of text.matchAll(NamePiece)) {
			const goesOn = index + piece.length === text.length;
			const isRest = index === 0 && /^[\p{N}_.]/u.test(piece);
			for(const name of goesOn || isRest ? bound.filter(b => (goesOn && b.startsWith(piece)) || (isRest && b.endsWith(piece))) : []) {
				names.add(name);
			}
			names.add(piece);
		}
	}
	return names;
}

/** The names that code flowR does not know may mention by what the calls of the function around it hand over: `v` for `f <- function(n) eval(parse(text = paste0(n, " + 1"))); f("v")`. */
function namesHandedTo(graph: DataflowGraph, call: DataflowGraphVertexFunctionCall, idMap: AstIdMap, bindings: NodesByName): IdentifierReference[] {
	const within = RNode.strictlyEnclosingFunction(call.id, idMap);
	const argument = call.args.find(a => !FunctionArgument.isEmpty(a));
	const code = argument === undefined ? undefined : FunctionArgument.getReference(argument);
	if(within === undefined || code === undefined) {
		return [];
	}
	const bound = [...bindings.keys()];
	return [...Dataflow.reachable(graph, code, { follow: ValueFlow })].flatMap(id => {
		const node = idMap.get(id);
		return RString.is(node) && RNode.strictlyEnclosingFunction(id, idMap) !== within ? [...namesSpelledIn(node.content.str, bound)] : [];
	}).map(name => ({ nodeId: call.id, name, type: ReferenceType.Unknown, cds: undefined }));
}

const EvalFormals = ['expr', 'envir', 'enclos'] as const;

/** The `uses` of the names `expr` binds with `<<-`, the only writes that leave the frame it is evaluated in. */
function superAssignedUses(graph: DataflowGraph, expr: NodeId, idMap: AstIdMap<ParentInformation>, uses: NodesByName): NodesByName {
	const node = idMap.get(expr);
	const names = new Set<BrandedIdentifier>(node === undefined ? [] : [...RNode.collectAllIds(node)].flatMap(id => {
		const name = DfgVertex.isVariableDefinition(graph.getVertex(id)) && Dataflow.definedBySuperAssignment(graph, id) ? NodeId.recoverBareName(id, idMap) : undefined;
		return name === undefined ? [] : [name];
	}));
	return new Map([...uses].filter(([name]) => names.has(name)));
}

/** The names a `list(a = ..., b = ...)` written as `envir` binds, `undefined` for any other `envir` or one whose names are unknown (a `...`). */
function listNamesOf(envir: RNode<ParentInformation> | undefined): ReadonlySet<BrandedIdentifier> | undefined {
	if(!RFunctionCall.isNamed(envir, Identifier.make('list')) || envir.arguments.some(a => a !== EmptyArgument && RSymbol.is(a.value) && a.value.content === Identifier.dotdotdot())) {
		return undefined;
	}
	return new Set(envir.arguments.flatMap(a => a !== EmptyArgument && a.name !== undefined ? [Identifier.getName(a.name.content)] : []));
}

/** Whether the evaluating call looks names up in the frame of its caller, where the arguments of that caller are resolved already. */
function namesCallerFrame(call: RNode<ParentInformation> | undefined, environment: REnvironmentInformation): boolean {
	const formals = RFunctionCall.is(call) ? MatchArgs.toNames(call.arguments, EvalFormals) : undefined;
	return [formals?.get('envir'), formals?.get('enclos')].some(arg => stackEnvKindOf(arg?.value, { environment }) === StackEnvKind.CallerFrame);
}

/** The arguments a capture of `substitute` holds in place of the parameters it names, evaluating it forces what these parameters stand for. */
function argumentsFilledInto(graph: DataflowGraph, { expr, at }: CapturedExpression, idMap: AstIdMap<ParentInformation>): readonly NodeId[] {
	const call = graph.getVertex(at);
	const environment = DfgVertex.isFunctionCall(call) ? call.environment : undefined;
	if(!DfgVertex.isFunctionCall(call) || environment === undefined || !Resolve.byNameAndType(call.name, environment, ReferenceType.Function)?.some(d =>
		d.type === ReferenceType.BuiltInFunction && d.processorName === BuiltInProcName.Quote && d.config?.envArgIndex !== undefined)) {
		return [];
	}
	const filledIn: NodeId[] = [];
	for(const id of RNode.collectAllIds(idMap.get(expr))) {
		const symbol = idMap.get(id);
		for(const { type, nodeId } of RSymbol.is(symbol) && graph.hasVertex(id) ? Resolve.byNameAndType(symbol.content, environment, ReferenceType.Variable) ?? [] : []) {
			if(type === ReferenceType.Parameter) {
				graph.addEdge(id, nodeId, EdgeType.Reads);
				filledIn.push(...Dataflow.argumentsBoundTo(graph, nodeId));
			}
		}
	}
	return filledIn;
}

/** Links the names of `expr` to what the functions around a call with the given `environment` bind them to. */
function linkInFrame(graph: DataflowGraph, expr: NodeId, environment: REnvironmentInformation, idMap: AstIdMap<ParentInformation>): void {
	RNode.visitAst(idMap.get(expr), node => {
		const called = RFunctionCall.calledName(node);
		const name = RSymbol.is(node) ? node.content : called;
		if(name === undefined || !graph.hasVertex(node.info.id)) {
			return false;
		}
		const bound = Resolve.byNameAndType(name, environment, called === undefined ? ReferenceType.Unknown : ReferenceType.Function) ?? [];
		const local = bound.map(d => d.nodeId).filter(d => !NodeId.isBuiltIn(d) && !graph.isRoot(d));
		for(const definition of local) {
			graph.addEdge(node.info.id, definition, EdgeType.Reads);
		}
		linkCallToDefinitions(graph, node.info.id, local, idMap);
		return false;
	});
}

/** Links a capture handed to an evaluating call, in that call's scope. */
function resolveEvaluation<Info>(graph: DataflowGraph, call: DataflowGraphVertexFunctionCall, idMap: AstIdMap<Info & ParentInformation>, names: ReturnType<typeof Deferred.indexOf>, bindings: NodesByName, cfg: ControlFlowGraph | undefined, reachOf: (sites: readonly NodeId[]) => Reach, enclosing: ReadonlyMap<NodeId, readonly NodeId[]>, evaluated: NodeId[]): void {
	const id = call.id;
	const sources = sourcesHandedTo(graph, call, idMap);
	const environment = call.environment;
	const node = idMap.get(id);
	/* a frame of its own (`eval(expr, envir)` runs in the one it is given) says nothing about the bindings here, so every one of them stays possible */
	const elsewhere = environment === undefined || (RFunctionCall.isNamed(node) && node.arguments.length > 1);
	const handed = sources.length === 0 && graph.unknownSideEffects.has(id) ? namesHandedTo(graph, call, idMap, bindings) : [];
	if(handed.length > 0) {
		/* the code also sees what the function around it binds before */
		const seenFrom = [id, ...evaluationSites(graph, id, enclosing) ?? []];
		linkAgainstAnyBinding(graph, handed, bindings, seenFrom, cfg, reachOf(seenFrom));
	}
	const sites = sources.length > 0 ? evaluationSites(graph, id, enclosing) : undefined;
	const reach = reachOf(sites ?? []);
	/* `eval(expr, list(x = 2))` finds `x` in the list, and what `expr` binds stays in the frame made of it */
	const frame = RFunctionCall.is(node) ? listNamesOf(MatchArgs.toNames(node.arguments, EvalFormals).get('envir')?.value) : undefined;
	const candidates = frame === undefined ? bindings : new Map([...bindings].filter(([name]) => !frame.has(name)));
	for(const argument of new Set(sources.flatMap(source => argumentsFilledInto(graph, source, idMap)))) {
		if(environment !== undefined && !namesCallerFrame(node, environment)) {
			linkInFrame(graph, argument, environment, idMap);
		}
	}
	for(const { expr, at } of sources) {
		if(elsewhere) {
			/* every call evaluating the same capture at the same sites links it to the same bindings, so the first one does */
			const linked = reach.linked ??= new Set();
			if(!linked.has(expr)) {
				linked.add(expr);
				const forces = cfg === undefined || sites === undefined ? undefined : { cfg, sites, binding: id, reach };
				Deferred.link(graph, expr, { definitions: candidates, uses: frame === undefined ? names.uses : superAssignedUses(graph, expr, idMap, names.uses), held: names.held, called: names.called }, idMap, forces);
				if(frame === undefined) {
					Deferred.publish(graph, expr, names, idMap, id, sites ?? []);
				}
			}
		} else {
			const open = linkExpressionIn(graph, expr, environment, idMap);
			/* R falls through to the enclosing scope for names the evaluating frame does not bind */
			const enclosing = open.length > 0 ? graph.getVertex(at)?.environment : undefined;
			const unbound = enclosing === undefined ? open : linkInputs(open, enclosing, [], graph, false);
			linkAgainstAnyBinding(graph, unbound, bindings, sites, cfg, reach);
			Deferred.publish(graph, expr, names, idMap, id, sites ?? [], cfg);
		}
		graph.addEdge(id, expr, EdgeType.Returns);
		/* the captured code only runs because this call evaluates it */
		graph.addEdge(expr, id, EdgeType.Reads);
		if(!elsewhere) {
			/* the capture said "not evaluated here", and being handed to `eval` settles that it is */
			evaluated.push(at);
		}
	}
	if(sources.length > 0 && !elsewhere) {
		forgetUnknownSideEffect(graph, id);
	}
	if(sources.length > 0 && environment !== undefined && !sources.some(({ expr }) => mayConfigure(graph, expr, environment))) {
		/* without the evaluation, a capture elsewhere or of several expressions (`expression(a, b)`) would not run */
		forgetStateWrites(graph, id, new Set(sources.filter(({ at }) => RNode.findEnclosing(at, idMap, n => n.info.id === id) === undefined || Quoted.capturedBy(graph, at).length > 1).map(({ expr }) => expr)));
	}
}

/** Whether evaluating `expr` may change the options, graphics, RNG state, or search path: a call states {@link CallProp.Configures}, {@link SemanticCallTag.Random} or that it changes the search path, or is opaque. */
function mayConfigure(graph: DataflowGraph, expr: NodeId, environment: REnvironmentInformation): boolean {
	let configures = false;
	Dataflow.reachable(graph, expr, {
		follow: vertex => DfgVertex.isUse(vertex) ? EdgeType.Argument | EdgeType.Returns | EdgeType.Reads : EdgeType.Argument | EdgeType.Returns,
		stopAt: id => {
			const vertex = graph.getVertex(id);
			if(DfgVertex.isFunctionCall(vertex)) {
				const builtIn = Array.isArray(vertex.origin) && vertex.origin.every(o => isBuiltInProcName(o) && o !== BuiltInProcName.Function && o !== BuiltInProcName.Eval);
				configures ||= !builtIn || CallProps.hasAny(callFnProps(id, { graph, environment }), [CallProp.Configures, SemanticCallTag.Random, SemanticCallTag.AttachesPackage, SemanticCallTag.DetachesPackage]);
			}
			return configures;
		}
	});
	return configures;
}

/** An evaluation is assumed to write the options and graphics state until we know what it evaluates (see `evaluatesCapturedCode`); a captured call then no longer needs the evaluation either, `eval(quote(x <- 1))` slices to `x <- 1`. */
function forgetStateWrites(graph: DataflowGraph, id: NodeId, evaluatedElsewhere: ReadonlySet<NodeId>): void {
	/* printing the value it hands back at the top level is no assumption */
	const printed = PrintWrites.filter(state => graph.ambientAccessOf(id)?.writes.has(state));
	for(const [from, edge] of graph.edgesTo(id)) {
		if(DfEdge.isOnlyType(edge, EdgeType.Reads) && DfgVertex.isFunctionCall(graph.getVertex(from)) && !evaluatedElsewhere.has(from) && !printed.some(state => graph.ambientAccessOf(from)?.reads.has(state))) {
			graph.removeEdgeType(from, id, EdgeType.Reads);
		}
	}
}

/** The captures the first argument of an evaluating call may carry. */
function sourcesHandedTo<Info>(graph: DataflowGraph, call: DataflowGraphVertexFunctionCall, idMap: AstIdMap<Info & ParentInformation>): readonly CapturedExpression[] {
	const argument = call.args.find(a => !FunctionArgument.isEmpty(a));
	const reference = argument === undefined ? undefined : FunctionArgument.getReference(argument);
	const node = reference === undefined ? undefined : idMap.get(reference);
	const value = RArgument.is(node) ? node.value?.info.id : reference;
	return value === undefined ? [] : Quoted.sourcesOf(graph, value);
}

/** The arguments of `id` whose promise outlives the call: the callee hands back a closure and never reads the parameter outside it, so R forces them wherever that closure is called, not here. */
function* escapingArguments(graph: DataflowGraph, id: NodeId): Generator<readonly [argument: NodeId, closure: NodeId]> {
	for(const callee of Dataflow.calleesOf(graph, id)) {
		for(const exit of callee.exitPoints) {
			const closure = graph.getVertex(exit.nodeId);
			if(!DfgVertex.isFunctionDefinition(closure)) {
				continue;
			}
			for(const parameter of Dataflow.parametersOf(callee)) {
				if(Dataflow.sourcesOf(graph, parameter, EdgeType.Reads).some(reader => !closure.subflow.graph.has(reader))) {
					continue;
				}
				for(const argument of Dataflow.argumentsBoundTo(graph, parameter)) {
					yield [argument, closure.id];
				}
			}
		}
	}
}

/** A promise only `closure` forces sees what is bound where it is called, so if each of its calls runs once, a definition none of them sees does not reach it. */
function readAtForcingCalls<Info>(graph: DataflowGraph, factoryCall: NodeId, argument: NodeId, closure: NodeId, idMap: AstIdMap<Info & ParentInformation>): void {
	const environments: REnvironmentInformation[] = [];
	for(const [binding, edge] of graph.edgesTo(factoryCall)) {
		const via = graph.getVertex(binding);
		if(!DfEdge.includesType(edge, ~ControlFlowEdgeTypes) || DfgVertex.hasOrigin(via, BuiltInProcName.Assignment)) {
			continue;
		} else if(!DfgVertex.isVariableDefinition(via) || !DfEdge.includesType(edge, EdgeType.DefinedBy)) {
			return;
		}
		for(const reader of Dataflow.sourcesOf(graph, binding, EdgeType.Reads)) {
			const call = graph.getVertex(reader);
			if(!DfgVertex.isFunctionCall(call) || !Dataflow.hasEdge(graph, reader, closure, EdgeType.Calls)
				|| call.environment === undefined || ProgramOrder.runsOnceAt(reader, graph) === undefined) {
				return;
			}
			environments.push(call.environment);
		}
	}
	if(environments.length === 0 || ProgramOrder.runsOnceAt(factoryCall, graph) === undefined) {
		return;
	}
	RNode.visitAst(idMap.get(argument), node => {
		/* what a function within the argument reads is read when that function runs, not when the promise is forced */
		if(graph.hasVertex(node.info.id) && !graph.isRoot(node.info.id)) {
			return true;
		}
		if(RSymbol.is(node)) {
			const visible = new Set(environments.flatMap(env => Resolve.byName(node.content, env) ?? []).map(d => d.nodeId));
			for(const target of Dataflow.targetsOf(graph, node.info.id, EdgeType.Reads)) {
				if(DfgVertex.isVariableDefinition(graph.getVertex(target)) && !visible.has(target)) {
					graph.removeEdgeType(node.info.id, target, EdgeType.Reads);
				}
			}
		}
		return false;
	});
}

/** Drops what calls within captured code nothing evaluates (`quote(options(digits = 3))`) were recorded to access, as they never run. */
function forgetAmbientAccessOfUnevaluated(graph: DataflowGraph): void {
	for(const id of graph.ambientAccessIds()) {
		if(Quoted.evaluationDependencies(graph, id).length === 1 && Dataflow.sourcesOf(graph, id, EdgeType.NonStandardEvaluation).length > 0) {
			graph.forgetAmbientAccess(id);
		}
	}
}

/** Drops the marker the call carries while we cannot say what it evaluates. */
function forgetUnknownSideEffect(graph: DataflowGraph, id: NodeId): void {
	for(const unknown of graph.unknownSideEffects) {
		if(UnknownSideEffect.id(unknown) === id) {
			graph.unknownSideEffects.delete(unknown);
		}
	}
}
