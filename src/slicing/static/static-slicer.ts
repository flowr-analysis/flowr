import { AmbientStateName } from '../../dataflow/environments/ambient-state-name';
import type { BrandedIdentifier } from '../../dataflow/environments/identifier';
import type { Relation } from '../../util/collections/relation';
import { assertUnreachable, guard, isNotUndefined } from '../../util/assert';
import { slicerLogger } from '../slicer-logger';
import type { NodeToSlice, SliceResult } from './slicer-types';
import type { Fingerprint } from './fingerprint';
import { type NodePlace, placesOf } from './node-place';
import { VisitingQueue } from './visiting-queue';
import { type SeedRun, SliceState } from './slice-state';
import { UnusedDefaults } from './unused-defaults';
import { activeEnvironments, bodiesTakenAsValues, callsDecidingInSlice, callsRuledOutAt, handleReturns, includeCalleesOfDefinition, ruledOutInSlice, ruledOutVia, runContexts, singleEnvironment, sliceForCall, sliceReachesFunctionInterface } from './slice-call';
import { MaxContextDepth, methodOnlyEdges } from '../../dataflow/internal/dispatch-linking';
import type { AstIdMap, NormalizedAst, ParentInformation } from '../../r-bridge/lang-4.x/ast/model/processing/decorate';
import type { REnvironmentInformation } from '../../dataflow/environments/environment';
import { NodeId } from '../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { DfgVertex, type DataflowGraphVertexFunctionCall, type DataflowGraphVertexFunctionDefinition, VertexType } from '../../dataflow/graph/vertex';
import { FunctionSemantics } from '../../dataflow/fn/function-semantics';
import { DfEdge, EdgeType, shouldTraverseEdge, TraverseEdge } from '../../dataflow/graph/edge';
import type { DataflowInformation } from '../../dataflow/info';
import type { DataflowGraph, ReadonlyOutgoingEdges } from '../../dataflow/graph/graph';
import type { ReadOnlyFlowrAnalyzerContext } from '../../project/context/flowr-analyzer-context';
import { Dataflow } from '../../dataflow/graph/df-helper';
import { SliceDirection } from '../../util/slice-direction';
import { RoleInParent, RRole } from '../../r-bridge/lang-4.x/ast/model/processing/role';
import { RNode } from '../../r-bridge/lang-4.x/ast/model/model';
import { RType } from '../../r-bridge/lang-4.x/ast/model/type';
import { RUnaryOp } from '../../r-bridge/lang-4.x/ast/model/nodes/r-unary-op';
import { RParameter } from '../../r-bridge/lang-4.x/ast/model/nodes/r-parameter';
import { RFunctionDefinition } from '../../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';
import type { GasOverrides } from '../../gas';
import { RExpressionList } from '../../r-bridge/lang-4.x/ast/model/nodes/r-expression-list';
import { RArgument } from '../../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { getOrSet, memoize } from '../../util/collections/defaultmap';

/** how often a node is visited unless the {@link StaticSliceOptions.threshold|options} say otherwise */
const DefaultThreshold = 75;

/** Options for {@link staticSlice}. */
export interface StaticSliceOptions {
	/** The analyzer context (environments, configuration). */
	readonly ctx:             ReadOnlyFlowrAnalyzerContext
	/** Dataflow information including the graph to traverse. */
	readonly info:            DataflowInformation
	/** Normalized AST, used for id resolution and nesting info. */
	readonly ast:             NormalizedAst
	/** Seed node ids to start the BFS from. At least one is required. */
	readonly ids:             readonly NodeId[]
	/** Whether to slice forward or backward. Defaults to {@link SliceDirection.Backward}. */
	readonly direction?:      SliceDirection
	/** Maximum BFS visits before the algorithm switches to over-approximation (includes everything). Defaults to 75. */
	readonly threshold?:      number
	/** Memoization cache that can be shared across multiple slices on the same graph. */
	readonly cache?:          Map<Fingerprint, Set<NodeId>>
	/**
	 * Pre-built graph to use for BFS traversal instead of (possibly inverting) `info.graph`.
	 * `info.graph` is still consulted for function-call resolution, so it must remain the non-inverted original.
	 * Used by {@link staticDice} to pass a reduced-and-inverted graph in a single allocation.
	 */
	readonly sliceGraph?:     DataflowGraph
	/**
	 * If set (and slicing backward), continue the slice past a function-definition boundary: whenever the
	 * slice reaches a node that lives inside a function definition, also include the vertex that binds/defines
	 * the function (e.g. `f <- function(...)`) as well as all of its call sites (and their arguments).
	 * Defaults to `false` (slicing stops at the function-definition boundary, the historic behavior).
	 */
	readonly includeCallees?: boolean
	/**
	 * Gas bounds for this slice (see {@link GasOverrides}), on top of the enclosing operation's.
	 * A slice always gets a contingent of its own, so it is never billed for the analysis or the slices before it.
	 */
	readonly gas?:            GasOverrides
	/** Top-level statements the slice is known to reach, which run as late (backward) as the seeds do, see {@link outsideSeedRun}. */
	readonly reached?:        readonly NodeId[]
}

/**
 * Computes the node ids to include in a static slice, starting from the given seed ids.
 * The returned ids can be used with {@link reconstructToCode} to reproduce executable R code.
 */
export function staticSlice(options: StaticSliceOptions): Readonly<SliceResult> {
	const { ctx, info, ast: { idMap } } = options;
	guard(options.ids.length > 0, 'must have at least one seed id to calculate slice');
	/* a name of its own (the `print` of `base::print(x)`) stands for the call it names */
	const ids = options.ids.map(id => RRole.of(id, idMap) === RoleInParent.FunctionCallName ? idMap.get(id)?.info.parent ?? id : id);
	const run = runOfSeeds(ids, info.graph, idMap);
	const status = traverse(options, ids, run, reachedByEffects(options, ids, run)).queue.status();
	const result = ctx.config.solver.slicer?.autoExtend ? extendSlices(status.result, idMap) : status.result;
	return { ...status, slicedFor: options.ids, result, freeNames: freeNamesOf(result, info.graph) };
}

/** The unknown side effects every slice keeps, as we are unable to narrow them down. A linked side effect is no vertex of its own, its target is just missing. */
function effectsOf(graph: DataflowGraph): NodeId[] {
	return [...graph.unknownSideEffects].filter((id): id is NodeId => typeof id !== 'object');
}

/** Where and when the seeds `ids` run, and with them the unknown side effects. */
function runOfSeeds(ids: readonly NodeId[], graph: DataflowGraph, idMap: AstIdMap): SeedRun {
	const placeOf = placesOf(graph, idMap);
	const effects = effectsOf(graph);
	const anyTime = [...ids, ...effects].some(id => runsAnyTime(id, idMap, placeOf));
	const filesOf = (nodes: readonly NodeId[]) => nodes.map(id => placeOf(id).statement?.info.parent).filter(isNotUndefined);
	const withEffects = new Set(filesOf(effects));
	return {
		nesting: Math.min(...ids.map(id => idMap.get(id)?.info.nest ?? Number.MAX_SAFE_INTEGER)),
		anyTime,
		files:   new Set(anyTime ? [] : filesOf(ids).filter(file => !withEffects.has(file)))
	};
}

const ReachedByEffects = Symbol('what unknown side effects reach');
/** for how many different runs of seeds what the effects reach is kept, as it may hold most of a program */
const MaxRunsKept = 4;

/**
 * What the unknown side effects of the program reach, which every backward slice holds: it visits them first, so all slices go on from there.
 * `undefined` if this slice cannot, as it starts where it keeps less than a slice of the effects alone does.
 */
function reachedByEffects(options: StaticSliceOptions, ids: readonly NodeId[], run: SeedRun): SliceState | undefined {
	const { info: { graph }, ast: { idMap }, threshold = DefaultThreshold } = options;
	if((options.direction ?? SliceDirection.Backward) !== SliceDirection.Backward || options.sliceGraph !== undefined || options.cache !== undefined || options.includeCallees || graph.unknownSideEffects.size === 0) {
		return undefined;
	}
	const known = getOrSet(graph.derivedUntilChanged(ReachedByEffects, () => new Map<number, SliceState[]>()), threshold, () => []);
	let reached = known.find(state => state.decidesAlikeFor(run));
	if(reached === undefined) {
		reached = traverse(options, [], run);
		if(reached.queue.status().stoppedEarly) {
			return undefined;
		}
		known.push(reached);
		if(known.length > MaxRunsKept) {
			known.shift();
		}
	}
	return ids.some(id => keepsLess(id, reached, graph, idMap)) ? undefined : reached;
}

/**
 * Whether a slice starting at `seed` keeps less than one that only meets the seed, as `state` did: it does not ask for what decides whether the seed runs,
 * nor for what the function around it is handed to.
 */
function keepsLess(seed: NodeId, { controls, heldAsArgument }: SliceState, graph: DataflowGraph, idMap: AstIdMap): boolean {
	return (!graph.isRoot(seed) && graph.getVertex(seed)?.cds?.some(cd => controls.get(cd.id) === seed) === true)
		|| heldAsArgument.has(seed) || RNode.iterateParents(idMap.get(seed), idMap).some(p => heldAsArgument.has(p.info.id));
}

/**
 * Visits what the slice for `ids` holds, going on `from` what the unknown side effects reach, or, without any `ids`, only what these do.
 * @param run - of the seeds, or of those to go on from what the effects reach
 */
function traverse(options: StaticSliceOptions, ids: readonly NodeId[], run: SeedRun, from?: SliceState): SliceState {
	const { ctx, info, cache, sliceGraph } = options;
	const { idMap } = options.ast;
	const direction = options.direction ?? SliceDirection.Backward;
	// includeCallees only makes sense on the original (non-reduced) graph, backward
	const trackCallees = (options.includeCallees ?? false) && direction === SliceDirection.Backward && sliceGraph === undefined;
	// enclosing function definitions whose callees still need to be considered, mapped to the env to enqueue them in
	const pendingCalleeBoundaries = new Map<NodeId, [REnvironmentInformation, string]>();
	const resolvedCalleeBoundaries = new Set<NodeId>();
	/* a body entered through a call gets its arguments from that call, so only bodies the slice starts in (or, forward, reaches past their parameters) open their callers */
	const openedBodies = new Set<NodeId>();
	function openBodiesAround(from: NodeId): void {
		for(let fn = RNode.findEnclosing(from, idMap, RFunctionDefinition.is); fn !== undefined; fn = enclosingOf(fn)) {
			openedBodies.add(fn);
		}
	}
	const graph = sliceGraph ?? (direction === SliceDirection.Forward ? info.graph.inverted() : info.graph);
	const placeOf = placesOf(graph, idMap);
	const enclosingOf = (id: NodeId) => placeOf(id).enclosing;
	/* a dice hands in an inverted graph, so it slices forward as well */
	const forward = direction === SliceDirection.Forward || sliceGraph !== undefined;
	let controlled: Relation<NodeId, NodeId> | undefined;
	/* what runs under a condition and, for its side effects only, what that changes, with the environments that is visited in already: many nodes decide the same condition */
	const runsUnder = memoize((condition: NodeId) => {
		const under: [id: NodeId, onlyForSideEffects: boolean][] = [];
		const effects = new Set<NodeId>();
		for(const target of (controlled ??= controlledBy(graph)).get(condition) ?? []) {
			under.push([target, false]);
			for(const effect of Dataflow.targetsOf(graph, target, EdgeType.SideEffectOnCall)) {
				if(!effects.has(effect)) {
					effects.add(effect);
					under.push([effect, true]);
				}
			}
		}
		return { under, visitedIn: new Set<Fingerprint>() };
	});
	/* forward, what waits for the body of a function to open: the holders of its definition and the calls its results return to */
	const withheld = new Map<NodeId, NodeId[]>();
	const holders = new Set<NodeId>();
	const emptyEnv = ctx.env.makeCleanEnv();
	const basePrint = ctx.env.getCleanEnvFingerprint();
	const activeIn = forward ? singleEnvironment(ctx) : activeEnvironments(ctx, graph);
	const gas = ctx.gas.scope(options.gas);
	const state = from?.fork(run, gas) ?? new SliceState(new VisitingQueue(options.threshold ?? DefaultThreshold, cache, graph, gas, [emptyEnv, basePrint]),
		direction === SliceDirection.Backward && sliceGraph === undefined ? UnusedDefaults.of(graph, idMap, ctx) : undefined, run);
	const { queue, defaults, blocks, definitions: definitionsMet, dispatchVisits, dispatchesOfCall, leftOut, reached } = state;
	const enclosingHandled = new Set<NodeId | undefined>();
	let definitions: ReturnType<typeof Dataflow.definitionsByName> | undefined;
	/* what a node needs to run where it does, whatever environment it is visited in */
	const contextHandled = new Set<NodeId>();
	const promisedParameters = new Set<NodeId>();
	const contextOf = runContexts(graph, info, idMap, direction === SliceDirection.Backward);
	/* the unknown side effects every slice keeps are seeds as well, so what they reach is not cut off as running too late */
	const effects = effectsOf(graph);
	for(const id of ids.length === 0 ? [] : options.reached ?? []) {
		reached.add(id);
	}
	let missesSeeds = sliceGraph === undefined ? outsideSeedRun([...ids, ...effects], idMap, placeOf, direction, graph, state) : undefined;
	const separatedWrite = (id: NodeId): boolean => info.graph.fileWritesPerCall?.has(id) === true
		&& !openedBodies.has(RNode.findEnclosing(id, idMap, RFunctionDefinition.is) as NodeId);
	/* the calls of which all that write within what they run are in the slice, whatever environment they are visited in */
	const writesFollowed = new Set<NodeId>();
	function enqueue(id: NodeId, env: REnvironmentInformation, print: Fingerprint): void {
		if(!queue.hasId(id)) {
			queue.add(id, env, print, true);
		}
	}

	const sliceSeedIds = new Set<NodeId>();
	for(const startId of ids) {
		queue.addSeed(startId, emptyEnv, basePrint);
		sliceSeedIds.add(startId);
		openBodiesAround(startId);
	}
	repeatLeftOut();
	/* the effect is the whole call, so what its parts read is kept as well (the `<-` of `environment(g)$y <- 10` has no edges of its own to `g`) */
	for(const id of from === undefined ? effects : []) {
		for(const part of RNode.collectAllIds(idMap.get(id))) {
			if(part === id || graph.hasVertex(part)) {
				queue.add(part, emptyEnv, basePrint, true);
			}
		}
	}
	if(ids.length === 0) {
		reachWith(visitQueued);
		return state;
	}
	/* a call asked about does what the functions it runs do, which includes what they print */
	for(const id of writesWithinCallees(ids, graph, PrintedOutput)) {
		queue.add(id, emptyEnv, basePrint, false);
	}

	/* and so do the calls in its arguments, which it evaluates (`suppressWarnings(f())` prints what `f` prints), once the slice knows the calls dispatching to the methods they run */
	let argumentWrites: NodeId[] | undefined = writesWithinCallees(
		ids.flatMap(id => [...RNode.collectAllIdsWithStop(idMap.get(id), RFunctionDefinition.is)].filter(part => part !== id && DfgVertex.isFunctionCall(graph.getVertex(part)))), graph, PrintedOutput);

	/* a drained queue completes the body slice, only then can a boundary decide whether its callers matter */
	reachWith(drain);
	return state;

	/** Visits with `visit` until the slice reaches nothing further: a statement it keeps although that runs after the seeds (the close of a sink the seed opens) needs what runs before it as well. */
	function reachWith(visit: () => void): void {
		visit();
		for(let beyond = beyondSeeds(); beyond.length > 0; beyond = beyondSeeds()) {
			for(const id of beyond) {
				reached.add(id);
			}
			missesSeeds = outsideSeedRun([...ids, ...effects], idMap, placeOf, direction, graph, state);
			repeatLeftOut();
			visit();
		}
	}

	function visitQueued(): void {
		while(queue.nonEmpty()) {
			processNode();
		}
	}

	function repeatLeftOut(): void {
		for(const partial of leftOut.splice(0)) {
			if(partial.missed === undefined || partial.missed.some(m => missesSeeds?.(m) !== true)) {
				processNode(partial.visit);
			} else {
				leftOut.push(partial);
			}
		}
	}

	function globalsNamed(name: BrandedIdentifier): readonly NodeId[] {
		definitions ??= Dataflow.definitionsByName(graph);
		return definitions.get(name).filter(d => graph.isRoot(d) && missesSeeds?.(d) !== true);
	}

	function beyondSeeds(): NodeId[] {
		const misses = missesSeeds;
		return direction === SliceDirection.Backward && misses !== undefined ? [...queue.status().result].filter(misses) : [];
	}

	function drain(): void {
		do{
			visitQueued();
			resolveCalleeBoundaries();
			if(!queue.nonEmpty() && argumentWrites !== undefined) {
				for(const id of argumentWrites) {
					queue.add(id, emptyEnv, basePrint, false);
				}
				argumentWrites = undefined;
			}
			/* what the reconstruction prints as written is in the slice, and so is what it needs, see {@link printedAsWritten} */
			if(!queue.nonEmpty()) {
				for(const id of printedAsWritten(blocks, queue, idMap, graph)) {
					queue.add(id, emptyEnv, basePrint, false);
				}
			}
			if(!queue.nonEmpty() && !forward) {
				for(const id of bodiesTakenAsValues(definitionsMet, info, queue, idMap, globalsNamed)) {
					queue.add(id, emptyEnv, basePrint, false);
				}
			}
			/* last, as only then all calls that may evaluate a default are known */
			if(!queue.nonEmpty()) {
				for(const n of defaults?.release() ?? []) {
					processNode(n);
				}
			}
		} while(queue.nonEmpty());
	}

	function processNode(current: NodeToSlice = queue.next()): void {
		const { baseEnvironment, id, onlyForSideEffects, onlyForControl, envFingerprint: baseEnvFingerprint } = current;
		const currentVertex = graph.getVertex(id);
		if(currentVertex === undefined) {
			slicerLogger.warn(`id: ${id} must be in graph but can not be found, keep in slice to be sure`);
			return;
		}
		const allEdges = graph.edgesFrom(id);
		const { enclosing: strictlyEnclosing, block, loop } = placeOf(id);
		if(block !== undefined) {
			blocks.add(block);
		}
		if(DfgVertex.isFunctionDefinition(currentVertex)) {
			definitionsMet.add(id);
		}
		/* code in a function links to what it meets at all its calls, so also to what cannot meet the seeds; forward,
		   a function links to all its calls, and none running before the seeds can */
		const reachable = missesSeeds !== undefined && (strictlyEnclosing !== undefined || direction === SliceDirection.Forward)
			? withoutMissed(allEdges, missesSeeds) : allEdges;
		if(reachable !== allEdges) {
			leftOut.push({ visit: current, missed: allEdges.keys().filter(t => !reachable.has(t)).toArray() });
		}
		/* a dispatch decided per call of its function runs only what the calls of it in the slice may run */
		const perCall = direction === SliceDirection.Backward && sliceGraph === undefined && DfgVertex.isFunctionCall(currentVertex) ? currentVertex.ruledOutAt : undefined;
		let ruledOut: ReadonlySet<NodeId> | undefined;
		if(perCall !== undefined) {
			if(!dispatchVisits.has(id)) {
				for(const call of callsDecidingInSlice(perCall, strictlyEnclosing, info.graph)) {
					dispatchesOfCall.set(call, [...dispatchesOfCall.get(call) ?? [], id]);
				}
			}
			dispatchVisits.set(id, current);
			ruledOut = ruledOutInSlice(perCall, strictlyEnclosing, info.graph, queue, openedBodies);
			if(ruledOut !== undefined) {
				leftOut.push({ visit: current });
			}
		}
		const dispatched = ruledOut === undefined ? reachable : withoutTypes(reachable, methodOnlyEdges(info.graph, id, ruledOut));
		if(!enclosingHandled.has(strictlyEnclosing)) {
			enclosingHandled.add(strictlyEnclosing);
			const { outer, passed } = definitionWithHolders(strictlyEnclosing, idMap, graph, trackCallees ? undefined : openedBodies);
			if(!outer.every(o => queue.hasId(o))) {
				for(const fn of passed) {
					state.heldAsArgument.add(fn);
				}
			}
			/* forward, nothing follows the holders, so the names they bind come with them */
			const bound = forward ? outer.flatMap(o => Dataflow.targetsOf(info.graph, o, EdgeType.Returns)).filter(t => DfgVertex.isVariableDefinition(graph.getVertex(t))) : [];
			for(const holder of [...outer, ...bound]) {
				if(forward && strictlyEnclosing !== undefined && withhold(strictlyEnclosing, holder)) {
					holders.add(holder);
				}
				enqueue(holder, emptyEnv, basePrint);
			}
		}
		// includeCallees: note the enclosing function definition (if any) so its callees can be considered once the body slice is complete
		if(trackCallees) {
			const enclosingFnDef = RFunctionDefinition.is(idMap.get(id)) ? id : strictlyEnclosing;
			if(enclosingFnDef !== undefined && openedBodies.has(enclosingFnDef) && !resolvedCalleeBoundaries.has(enclosingFnDef) && !pendingCalleeBoundaries.has(enclosingFnDef)) {
				pendingCalleeBoundaries.set(enclosingFnDef, [baseEnvironment, baseEnvFingerprint]);
			}
		}
		/* control dependencies count only in a different call or at least at the nesting of the seeds; a read or a constant
		   is the same value whether or not its promise is forced, only what runs within one depends on its call */
		const topLevel = graph.isRoot(id) || sliceSeedIds.has(id);
		const plain = DfgVertex.isUse(currentVertex) || DfgVertex.isValue(currentVertex);
		for(const cd of currentVertex.cds ?? []) {
			if(plain && cd.byPromise) {
				continue;
			}
			if(!topLevel) {
				state.controlledBy(id, cd.id);
			}
			if(!queue.hasId(cd.id) && (!topLevel || state.isWithin(idMap.get(cd.id)?.info.nest ?? 0))) {
				queue.add(cd.id, baseEnvironment, baseEnvFingerprint, false, !forward && !cd.byPromise);
			}
		}
		if(onlyForSideEffects && holders.has(id)) {
			return;
		}
		const currentEdges = forward ? withinCalls(current, strictlyEnclosing, dispatched)
			: defaults === undefined ? dispatched : withoutTypes(dispatched, defaults.unusedEdges(current, currentVertex));
		const first = !contextHandled.has(id);
		contextHandled.add(id);
		if(first) {
			const { needs, promised } = contextOf(id);
			for(const needed of needs) {
				enqueue(needed, baseEnvironment, baseEnvFingerprint);
			}
			for(const at of FunctionSemantics.promiseForcingPoints(promised, info.graph, promisedParameters)) {
				enqueue(at, baseEnvironment, baseEnvFingerprint);
				for(const catching of FunctionSemantics.catchersOf(at, idMap, info.graph)) {
					enqueue(catching, baseEnvironment, baseEnvFingerprint);
				}
			}
		}
		/* what the condition of a loop changes depends on how often it runs, and so on its value */
		if(loop !== undefined && (onlyForSideEffects || DfgVertex.isVariableDefinition(currentVertex))) {
			enqueue(loop, baseEnvironment, baseEnvFingerprint);
		}
		if(DfgVertex.isFunctionCall(currentVertex)) {
			sliceForCall(current, currentVertex, info, queue, activeIn, ruledOut, defaults);
			/* a built-in dispatching to a method of the program (`print(x)` running `print.foo`) changes the state as the calls within the method do */
			const written = Array.isArray(currentVertex.origin) && !(currentVertex.origin as readonly string[]).includes('function') ? graph.ambientAccessOf(id)?.writes : undefined;
			if(written !== undefined && written.size > 0 && !writesFollowed.has(id)) {
				if(ruledOut === undefined) {
					writesFollowed.add(id);
				}
				for(const inner of writesWithinCallees([id], graph, new Set(written.keys()), ruledOut)) {
					enqueue(inner, emptyEnv, basePrint);
				}
			}
			/* a call of a function joining the slice late lets the dispatches within run what it may run, once, as they may be such calls themselves */
			const waiting = dispatchesOfCall.get(id) ?? [];
			dispatchesOfCall.delete(id);
			for(const dispatch of waiting) {
				const visit = dispatchVisits.get(dispatch);
				if(visit !== undefined) {
					processNode(visit);
				}
			}
		}
		/* forward, what the condition of a branch changes decides whether the code under that branch runs */
		for(const condition of forward ? info.graph.edgesFrom(id).values().filter(DfEdge.isControl).map(e => e.cd.id).toArray() : []) {
			const { under, visitedIn } = runsUnder(condition);
			for(const [target, onlyEffects] of visitedIn.has(baseEnvFingerprint) ? [] : under) {
				queue.add(target, baseEnvironment, baseEnvFingerprint, onlyEffects);
			}
			visitedIn.add(baseEnvFingerprint);
		}
		if(!onlyForSideEffects && handleReturns(id, queue, currentEdges, baseEnvFingerprint, baseEnvironment, onlyForControl ? graph : undefined)) {
			return;
		}
		for(const [target, e] of currentEdges) {
			const t = shouldTraverseEdge(e);
			switch(t) {
				case TraverseEdge.Never:
					continue;
				case TraverseEdge.Always:
					queue.add(target, baseEnvironment, baseEnvFingerprint, false);
					continue;
				case TraverseEdge.OnlyIfBoth:
					/* a call giving the argument does not bind what the default reads, so a default which is needed does not wait for one */
					if(defaults !== undefined && DfEdge.includesType(e, EdgeType.DefinedByOnCall) && UnusedDefaults.isWithinDefault(id, idMap)) {
						queue.add(target, baseEnvironment, baseEnvFingerprint, false);
						continue;
					}
					updatePotentialAddition(queue, id, target, baseEnvironment, baseEnvFingerprint);
					continue;
				case TraverseEdge.SideEffect:
					/* a file write's readers read the calls writing their file, only a slice starting in its body needs them all */
					if(direction === SliceDirection.Backward && separatedWrite(id)) {
						leftOut.push({ visit: current });
						continue;
					}
					queue.add(target, baseEnvironment, baseEnvFingerprint, true);
					continue;
				default:
					assertUnreachable(t);
			}
		}
	}

	/** Keeps `target` until the body of `fn` opens, `false` if it is open already. */
	function withhold(fn: NodeId, target: NodeId): boolean {
		if(openedBodies.has(fn)) {
			return false;
		}
		getOrSet(withheld, fn, () => []).push(target);
		return true;
	}

	/** Opens the functions around `target` (but for those `from` is in), as every call of them meets what changed. */
	function openBodiesFor(target: NodeId, from?: NodeId): void {
		for(let fn = enclosingOf(target); fn !== undefined && (from === undefined || !RNode.isWithin(from, fn, idMap)); fn = enclosingOf(fn)) {
			openedBodies.add(fn);
			for(const waiting of withheld.get(fn) ?? []) {
				queue.add(waiting, emptyEnv, basePrint, false);
			}
			withheld.delete(fn);
		}
	}

	/** Forward, drops returns to calls if the body was only entered via its parameters: only the call handing over the argument sees it. */
	function withinCalls({ id, baseEnvironment, envFingerprint }: NodeToSlice, enclosing: NodeId | undefined, edges: ReadonlyOutgoingEdges): ReadonlyOutgoingEdges {
		const drop = new Map<NodeId, EdgeType>();
		for(const [target, edge] of edges) {
			if(DfEdge.isOnlyType(edge, EdgeType.SideEffectOnCall)) {
				continue;
			}
			const handedOver = DfEdge.includesType(edge, EdgeType.DefinedByOnCall);
			if(handedOver) {
				queue.add(target, baseEnvironment, envFingerprint, false);
			}
			if(enclosingOf(target) === enclosing) {
				/* what outlives the call (`n <<- n + k`) and is read by the function reaches its later calls */
				if(enclosing !== undefined && !openedBodies.has(enclosing) && DfEdge.includesType(edge, EdgeType.Reads) && !DfgVertex.isVariableDefinition(graph.getVertex(target))
					&& info.graph.outgoingEdges(id)?.values().some(e => DfEdge.includesType(e, EdgeType.SideEffectOnCall))) {
					openBodiesFor(target);
				}
			} else if(enclosing !== undefined && DfEdge.includesType(edge, EdgeType.Returns) && withhold(enclosing, target)) {
				drop.set(target, edge.types);
			} else if(handedOver ? !DfgVertex.isVariableDefinition(graph.getVertex(target)) : shouldTraverseEdge(edge) === TraverseEdge.Always) {
				openBodiesFor(target, id);
			}
		}
		return withoutTypes(edges, drop);
	}

	function resolveCalleeBoundaries(): void {
		const boundaries = [...pendingCalleeBoundaries];
		pendingCalleeBoundaries.clear();
		for(const [fnDefId, [env, fingerprint]] of boundaries) {
			resolvedCalleeBoundaries.add(fnDefId);
			// only continue past the boundary if the callers can actually influence the sliced result
			if(sliceReachesFunctionInterface(fnDefId, info.graph, queue, idMap, ctx)) {
				for(const callee of includeCalleesOfDefinition(fnDefId, info.graph, queue, env, fingerprint)) {
					openBodiesAround(callee);
				}
			}
		}
	}
}

/** What runs under each control dependency of the `graph`, but for promises, as those run with the call forcing them. */
function controlledBy(graph: DataflowGraph): Relation<NodeId, NodeId> {
	const under = new Map<NodeId, Set<NodeId>>();
	for(const [id, { cds }] of graph.vertices(true)) {
		for(const cd of cds ?? []) {
			if(!cd.byPromise) {
				getOrSet(under, cd.id, () => new Set()).add(id);
			}
		}
	}
	return under;
}

/** The `edges` without those to what `misses` names. */
function withoutMissed(edges: ReadonlyOutgoingEdges, misses: (id: NodeId) => boolean): ReadonlyOutgoingEdges {
	for(const [target] of edges) {
		if(misses(target)) {
			return new Map([...edges].filter(([t]) => !misses(t)));
		}
	}
	return edges;
}

/** The `edges` without the types `drop` names for their targets. */
function withoutTypes(edges: ReadonlyOutgoingEdges, drop: ReadonlyMap<NodeId, EdgeType>): ReadonlyOutgoingEdges {
	if(drop.size === 0) {
		return edges;
	}
	const kept = new Map<NodeId, DfEdge>();
	for(const [target, edge] of edges) {
		const types = drop.get(target);
		const rest = types === undefined ? edge : DfEdge.without(edge, types);
		if(DfEdge.hasAnyType(rest)) {
			kept.set(target, rest);
		}
	}
	return kept;
}

/** Whether `id` is in a function, which may run any time, or in no statement at all. */
function runsAnyTime(id: NodeId, idMap: AstIdMap, placeOf: (id: NodeId) => NodePlace): boolean {
	const { statement, enclosing } = placeOf(id);
	return statement?.info.parent === undefined || enclosing !== undefined || RFunctionDefinition.is(idMap.get(id));
}

/**
 * Whether a node cannot meet the seeds: backward, it runs only after them, as its top-level statement follows
 * theirs; forward, it is a call running only before them, outside of any function. `undefined` if a seed is in a
 * function, which may run any time.
 * @param state - told of the files of the nodes asked for
 */
function outsideSeedRun(ids: readonly NodeId[], idMap: AstIdMap, placeOf: (id: NodeId) => NodePlace, direction: SliceDirection, graph: DataflowGraph, { run, reached, filesAsked }: SliceState): ((id: NodeId) => boolean) | undefined {
	const backward = direction === SliceDirection.Backward;
	if(run.anyTime && backward) {
		return undefined;
	}
	/* seeds to come are taken to run as early as they can, those there are move the bound */
	const bounds = new Map(run.files.values().map(file => [file, backward ? -1 : Number.MAX_SAFE_INTEGER]));
	for(const id of [...ids, ...reached]) {
		const { statement } = placeOf(id);
		if(statement?.info.parent === undefined || (!reached.has(id) && runsAnyTime(id, idMap, placeOf))) {
			return undefined;
		}
		const { parent, index } = statement.info;
		const bound = bounds.get(parent) ?? index;
		bounds.set(parent, backward ? Math.max(bound, index) : Math.min(bound, index));
	}
	return id => {
		const { statement, enclosing } = placeOf(id);
		const file = statement?.info.parent;
		if(file !== undefined) {
			filesAsked.add(file);
		}
		const bound = file === undefined ? undefined : bounds.get(file);
		return statement !== undefined && bound !== undefined && (backward ? statement.info.index > bound
			: statement.info.index < bound && DfgVertex.isFunctionCall(graph.getVertex(id)) && enclosing === undefined);
	};
}

const PrintedOutput: ReadonlySet<AmbientStateName> = new Set([AmbientStateName.sinkOutput]);

/** per graph, which does not change while it is sliced: the calls writing each combination of states asked for, and the calls a dispatch is decided for */
const Writes = Symbol('calls writing state');

function writesOf(graph: DataflowGraph): { readonly writers: Map<string, ReadonlySet<NodeId>>, contexts?: ReadonlySet<NodeId> } {
	return graph.derivedUntilChanged(Writes, () => ({ writers: new Map<string, ReadonlySet<NodeId>>() }));
}

/** The calls writing one of the `states` (`cat`, `print`, ...: they print into {@link AmbientStateName.sinkOutput}) within the functions the `seeds` call (a printed value its `print` method), transitively, but for the methods the slice rules out for the seeds (`ruledOutHere`). */
function writesWithinCallees(seeds: Iterable<NodeId>, graph: DataflowGraph, states: ReadonlySet<AmbientStateName>, ruledOutHere?: ReadonlySet<NodeId>): NodeId[] {
	const known = writesOf(graph);
	const key = [...states].sort().join(',');
	const writers = getOrSet(known.writers, key, () => new Set([...graph.ambientAccessIds()].filter(id => graph.ambientAccessOf(id)?.writes.keys().some(state => states.has(state)))));
	if(writers.size === 0) {
		return [];
	}
	const found = new Set<NodeId>();
	/* per function met, the calls in it which depend on the calls it is run by */
	const seen = new Map<NodeId, readonly NodeId[]>();
	/* the functions that print themselves */
	const printsThrough = new Set<NodeId>();
	/* each call with the calls that ran the function holding it, innermost first, which a dispatch decided per call depends on */
	const calls: [NodeId, readonly NodeId[]][] = [...seeds].map(id => [id, []]);
	const decided = new Set<string>();
	/* the calls a dispatch is decided for, which have to be followed again for every other way they are run */
	const contexts = known.contexts ??= new Set(graph.verticesOfType(VertexType.FunctionCall).flatMap(([, v]) => callsRuledOutAt(v.ruledOutAt ?? [])));
	for(let next = calls.pop(); next !== undefined; next = calls.pop()) {
		const [call, via] = next;
		const ruledOut = ruledOutVia((graph.getVertex(call) as Partial<DataflowGraphVertexFunctionCall> | undefined)?.ruledOutAt, via);
		const chain = [call, ...via].slice(0, MaxContextDepth);
		const callees = Dataflow.calleeIdsOf(graph, call).filter(t => !ruledOut.includes(t) && (via.length > 0 || ruledOutHere?.has(t) !== true));
		/* a function runs the exit hooks it keeps (its definition calls them), and prints what they print */
		for(const target of [...callees, ...callees.flatMap(c => Dataflow.targetsOf(graph, c, EdgeType.Calls).filter(h => DfgVertex.isFunctionDefinition(graph.getVertex(h))))]) {
			const deciding = seen.get(target);
			let inner = deciding;
			if(inner === undefined) {
				const callee = graph.getVertex(target) as DataflowGraphVertexFunctionDefinition;
				const within = [...Dataflow.callsIn(callee, graph)];
				inner = within.map(([id]) => id);
				seen.set(target, within.filter(([id, vertex]) => vertex.ruledOutAt !== undefined || contexts.has(id)).map(([id]) => id));
				for(const written of callee.subflow.graph) {
					if(writers.has(written)) {
						found.add(written);
						printsThrough.add(target);
					}
				}
			}
			/* what a callee prints is printed through the calls leading there, which a slice keeps as well: `f(3)` within `g` for `g()` */
			if(printsThrough.has(target)) {
				for(const c of chain) {
					found.add(c);
				}
			}
			for(const innerCall of inner) {
				/* a function run again by other calls decides its dispatches anew */
				const key = JSON.stringify([innerCall, ...chain]);
				if(deciding === undefined || !decided.has(key)) {
					decided.add(key);
					calls.push([innerCall, chain]);
				}
			}
		}
	}
	return [...found];
}

/** Whether the reconstruction prints `child` as it is written if it prints its `parent`: arguments (but for blocks, see `reconstructCallOfBlock`), conditions, loop vectors, operands, and defaults. */
function isPrintedAsWritten(child: RNode<ParentInformation> | undefined, parent: RNode<ParentInformation>, queue: VisitingQueue): boolean {
	switch(parent.type) {
		case RType.FunctionCall:
			return queue.hasId(parent.info.id) && (parent.named ? !RExpressionList.isBlock(RArgument.valueOf(child)) : parent.arguments.length > 0);
		case RType.IfThenElse:
			return parent.condition === child && queue.hasId(parent.info.id);
		case RType.WhileLoop:
			return parent.condition === child;
		case RType.ForLoop:
			return parent.vector === child;
		case RType.Access:
			return queue.hasId(parent.info.id);
		default:
			return RUnaryOp.is(parent) || RParameter.is(parent);
	}
}

/** What is printed although unselected, as `lg` in `h(function() { lg <<- c(lg, "r"); 1 })`, needs its definitions in the slice as well. */
function printedAsWritten(blocks: ReadonlySet<RNode<ParentInformation>>, queue: VisitingQueue, idMap: AstIdMap, graph: DataflowGraph): NodeId[] {
	const whole = new Set<RNode<ParentInformation>>();
	for(const block of blocks) {
		let child = block;
		/* the outermost block or function body so far, and the outermost of them printed as a whole */
		let outermost = block;
		let printed: RNode<ParentInformation> | undefined;
		for(const parent of RNode.iterateParents(block, idMap)) {
			if(RExpressionList.isBlock(child) || (RFunctionDefinition.is(parent) && parent.body === child)) {
				outermost = child;
			}
			if(isPrintedAsWritten(child, parent, queue)) {
				printed = outermost;
			}
			child = parent;
		}
		if(printed !== undefined) {
			whole.add(printed);
		}
	}
	return [...whole].flatMap(part => [...RNode.collectAllIds(part)].filter(inner => !queue.hasId(inner) && graph.hasVertex(inner)));
}

interface DefinitionHolders {
	/** the function and what holds it, innermost first */
	readonly outer:  readonly NodeId[]
	/** the functions that would have stopped the search at an argument, had the slice started in them */
	readonly passed: readonly NodeId[]
}

/**
 * The function `definition` and what holds it, up to its statement, as a body only runs as part of its definition.
 * The `opened` bodies the slice starts in stop at an argument holding them or handed to a call of them: that call is a caller.
 */
function definitionWithHolders(definition: NodeId | undefined, idMap: AstIdMap, graph: DataflowGraph, opened?: ReadonlySet<NodeId>): DefinitionHolders {
	const definitionNode = definition === undefined ? undefined : idMap.get(definition);
	if(definitionNode === undefined) {
		return { outer: [], passed: [] };
	}
	const outer = [definitionNode.info.id];
	const passed: NodeId[] = [];
	for(const node of RNode.iterateParents(definitionNode, idMap)) {
		if(RFunctionDefinition.is(node) || (RExpressionList.is(node) && node.grouping?.[0].lexeme !== '(')) {
			break;
		} else if(opened !== undefined && RArgument.is(node)) {
			const stopping = [definitionNode.info.id, ...Dataflow.targetsOf(graph, node.info.parent ?? '', EdgeType.Calls)];
			if(stopping.some(fn => opened.has(fn))) {
				break;
			}
			passed.push(...stopping);
		}
		if(graph.hasVertex(node.info.id)) {
			outer.push(node.info.id);
		}
	}
	return { outer, passed };
}

/**
 * The names the slice reads without defining them: a use whose definitions all stayed outside meets that name
 * undefined, and so does one that reads nothing at all (a name the program never defines). Reading a built-in
 * is no such case, as those are there whatever the slice contains.
 */
function freeNamesOf(slice: ReadonlySet<NodeId>, graph: DataflowGraph): readonly BrandedIdentifier[] {
	const free = new Set<BrandedIdentifier>();
	for(const id of slice) {
		if(!DfgVertex.isUse(graph.getVertex(id))) {
			continue;
		}
		const defined = Dataflow.targetsOf(graph, id, EdgeType.Reads).some(t => slice.has(t) || NodeId.isBuiltIn(t));
		const name = defined ? undefined : NodeId.recoverBareName(id, graph.idMap);
		if(name !== undefined) {
			free.add(name);
		}
	}
	return [...free].sort();
}

/**
 * Computes a program dice: only those nodes reachable forward from `startIds` that are also in the backward slice of `endIds`.
 * This effectively selects all paths from the given start nodes that lead to the given end nodes.
 *
 * For performance, the backward slice is computed first (typically the smaller set), then the graph is
 * reduced to that set and its edges are inverted in a single pass via {@link Dataflow.reduceAndInvertGraph}.
 * The forward traversal then runs only within that subgraph, avoiding nodes that cannot contribute to the dice.
 */
export function staticDice(
	ctx: ReadOnlyFlowrAnalyzerContext,
	info: DataflowInformation,
	ast: NormalizedAst,
	startIds: readonly NodeId[],
	endIds: readonly NodeId[],
	threshold = 75,
	includeCallees = false,
	gas?: GasOverrides,
): Readonly<SliceResult> {
	guard(startIds.length > 0 && endIds.length > 0, 'must have at least one start and one end id for dicing');
	const backward = staticSlice({ ctx, info, ast, ids: endIds, direction: SliceDirection.Backward, threshold, includeCallees, gas });
	// reduce to backward result and invert edges in one pass; original info kept for sliceForCall
	const sliceGraph = Dataflow.reduceAndInvertGraph(info.graph, backward.result, ctx.env.makeCleanEnv());
	const forward = staticSlice({ ctx, info, ast, ids: startIds, direction: SliceDirection.Backward, threshold, sliceGraph, gas });
	return {
		timesHitThreshold: forward.timesHitThreshold + backward.timesHitThreshold,
		// explicit intersection handles seed nodes that landed outside the reduced graph
		result:            new Set([...forward.result].filter(id => backward.result.has(id))),
		slicedFor:         [...startIds, ...endIds],
		...(forward.stoppedEarly || backward.stoppedEarly ? {
			stoppedEarly: true,
			progress:     {
				visited:  (forward.progress?.visited ?? 0) + (backward.progress?.visited ?? 0),
				frontier: (forward.progress?.frontier ?? 0) + (backward.progress?.frontier ?? 0)
			}
		} : {})
	};
}

function extendSlices(results: ReadonlySet<NodeId>, ast: AstIdMap): Set<NodeId> {
	const res = new Set(results);
	for(const id of results) {
		const statement = RNode.findEnclosing(id, ast, RRole.isStatement);
		for(const inner of statement === undefined ? [] : RNode.collectAllIds(ast.get(statement))) {
			res.add(inner);
		}
	}
	return res;
}

/**
 * Updates the potential addition for the given target node in the visiting queue.
 * This describes vertices that might be added *if* another path reaches them.
 */
export function updatePotentialAddition(queue: VisitingQueue, id: NodeId, target: NodeId, baseEnvironment: REnvironmentInformation, envFingerprint: string): void {
	const first = queue.potentialAdditions.get(target);
	if(first === undefined) {
		queue.potentialAdditions.set(target, [id, { id: target, baseEnvironment, envFingerprint, onlyForSideEffects: false }]);
	} else if(first[0] !== id) {
		queue.add(target, first[1].baseEnvironment, first[1].envFingerprint, false);
		queue.potentialAdditions.delete(target);
	}
}
