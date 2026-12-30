import { isNotUndefined, guardNesting  } from '../util/assert';
import { RPath } from '../util/files';
import type { Writable } from 'ts-essentials';
import path from 'path';
import type { DataflowInformation } from './info';
import { appliedArguments } from './graph/applied-arguments';
import { FunctionSemantics } from './fn/function-semantics';
import { type DataflowProcessorInformation, type DataflowProcessors, processDataflowFor } from './processor';
import { processUninterestingLeaf } from './internal/process/process-uninteresting-leaf';
import { processSymbol } from './internal/process/process-symbol';
import { processFunctionCall } from './internal/process/functions/call/default-call-handling';
import { processFunctionParameter } from './internal/process/functions/process-parameter';
import { processFunctionArgument } from './internal/process/functions/process-argument';
import { processAsNamedCall, processChainedCall } from './internal/process/process-named-call';
import { processValue } from './internal/process/process-value';
import { processNamedCall } from './internal/process/functions/call/named-call-handling';
import { wrapArgumentsUnnamed } from './internal/process/functions/call/argument/make-argument';
import type { AstIdMap, NormalizedAst, ParentInformation } from '../r-bridge/lang-4.x/ast/model/processing/decorate';
import { RType } from '../r-bridge/lang-4.x/ast/model/type';
import { standaloneSourceFile } from './internal/process/functions/call/built-in/built-in-source';
import { attachProject } from './internal/process/functions/call/built-in/built-in-library';
import { type DataflowGraph, FunctionArgument, PendingEdges, UnknownSideEffect } from './graph/graph';
import { handleUnknownSideEffect } from './graph/unknown-side-effect';
import { ControlFlowGraph } from '../control-flow/control-flow-graph';
import { DfEdge, EdgeType } from './graph/edge';
import { identifyLinkToLastCallRelationSync } from '../queries/catalog/call-context-query/identify-link-to-last-call-relation';
import type { KnownParserType, Parser } from '../r-bridge/parser';
import { updateNestedFunctionCalls } from './internal/process/functions/call/built-in/built-in-function-definition';
import { reResolveOpenReferences, linkMaterializedExportsToLoaders, linkReadsToRemovals, linkPromisesToWritesOfCall, linkCodeAfterEffectsOfCalls, linkStateWritesOfForcedPromises, linkUsesOfScopedInstances, settleConditionalWritesOfCalls } from './internal/process/functions/call/built-in/transitive-side-effects';
import { linkHandlersToSignalSites, linkLateWarningsAsErrors, orderRaisingBodies, raiseInCallers } from './internal/process/functions/call/built-in/built-in-try-catch';
import { linkInstantiations, separateMethodRegistrations } from './internal/process/functions/call/built-in/built-in-s-four';
import { getAllLinkedFunctionDefinitions, linkCallToFunctions, linkUsesOfHeldEnvironments, separateClosureInstances } from './internal/linker';
import { type REnvironmentInformation, REnvironment } from './environments/environment';
import type { FlowrAnalyzerContext } from '../project/context/flowr-analyzer-context';
import { FlowrFile } from '../project/context/flowr-file';
import { NodeId } from '../r-bridge/lang-4.x/ast/model/processing/node-id';
import { type DataflowGraphVertexFunctionCall, type DataflowGraphVertexFunctionDefinition, VertexType, DfgVertex } from './graph/vertex';
import type { LinkToLastCall } from '../queries/catalog/call-context-query/call-context-query-format';
import { type BrandedIdentifier, hasEnvState, Identifier, type IdentifierReference } from './environments/identifier';
import { RSymbol } from '../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import { RFunctionCall } from '../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { RRole } from '../r-bridge/lang-4.x/ast/model/processing/role';
import { RAccess } from '../r-bridge/lang-4.x/ast/model/nodes/r-access';
import { RString } from '../r-bridge/lang-4.x/ast/model/nodes/r-string';
import { RNode } from '../r-bridge/lang-4.x/ast/model/model';
import { RFunctionDefinition } from '../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';
import { SourceRange } from '../util/range';
import { dataflowLogger } from './logger';
import { type DataflowBudgetTracker, GasFeatureKey, GasLevel, GasWikiRef, withDataflowBudget } from '../gas';
import { DefaultTransitiveSideEffectRounds } from '../config';
import { Dataflow, ProvenanceEdges } from './graph/df-helper';
import { ReachSummaries } from '../util/fixpoint';
import { Monoid } from '../util/monoid';
import { mayForce } from './internal/process/functions/call/built-in/built-in-ambient-state';
import { AmbientStateName, MessageSinks, OutputSinks } from './environments/ambient-state-name';
import { AmbientAccess, AmbientAccessKind } from './graph/ambient-access';
import { UnnamedFunctionCallPrefix } from './internal/process/functions/call/unnamed-call-handling';
import { BuiltInProcName } from './environments/built-in-proc-name';
import { EnvironmentProducers, holdsValueOf } from './internal/process/functions/call/built-in/built-in-envir-utils';
import { isBaseRPackage } from '../util/r-base-packages';
import { StackEnvBuiltins } from './environments/default-builtin-config/shared-configs';
import { applyingCall, elementsOf, parametersHeldBy, replayedAt } from './internal/process/functions/call/built-in/built-in-deferred-env-ops';
import { partitionArray, uniqueArray } from '../util/collections/arrays';
import { DefaultMap, getOrSet, memoize } from '../util/collections/defaultmap';
import { MatchArgs } from './graph/match-args';
import { ArgProp, FnSig, SemanticCallTag, type BuiltInFnInfo } from './environments/built-in-props';
import { type BuiltInIndex, callFnProps, queryFnProps } from './environments/query-fn-props';
import { Resolve } from './environments/resolve-helper';
import { reachableTo } from '../control-flow/happens-before';
import type { CallContext } from './eval/resolve/alias-tracking';
import { NodeValue } from './eval/resolve/node-value';
import { RArgument } from '../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import type { RProjectFile } from '../r-bridge/lang-4.x/ast/model/nodes/r-project';
import { IncrementalDataflow, type DataflowProcessorInformationBase, type IncrementalDataflowResult } from '../project/incremental/incremental-dataflow/incremental-dataflow';
import type { ExpressionListCheckpoints } from './internal/process/functions/call/built-in/built-in-expression-list';
import { ProgramOrder } from './internal/program-order';
import { ProgramNames } from './internal/name-bindings';
import { RValueType } from './environments/guard-facts';
import { Record } from '../util/record';
import { instrumentDataflowProgress } from './instrument/instrument-dataflow-progress';
import { AnalysisPhase } from '../project/analysis-progress';
import { setMaxOverlayDepth } from './environments/frame-memory';
import { limits, useLimitsOf } from './limits';

/** The best friend of {@link produceDataFlowGraph} and {@link processDataflowFor}. Maps every {@link RType} in the normalized AST to a processor. */
export const processors: DataflowProcessors<ParentInformation> = {
	[RType.Number]:             processValue,
	[RType.String]:             processValue,
	[RType.Logical]:            processValue,
	[RType.Comment]:            processUninterestingLeaf,
	[RType.LineDirective]:      processUninterestingLeaf,
	[RType.Symbol]:             processSymbol,
	[RType.Access]:             (n, d) => processAsNamedCall(n, d, n.operator, [n.accessed, ...n.access]),
	[RType.BinaryOp]:           processChainedCall,
	[RType.Pipe]:               processChainedCall,
	[RType.UnaryOp]:            (n, d) => processAsNamedCall(n, d, n.operator, [n.operand]),
	[RType.ForLoop]:            (n, d) => processAsNamedCall(n, d, n.lexeme, [n.variable, n.vector, n.body]),
	[RType.WhileLoop]:          (n, d) => processAsNamedCall(n, d, n.lexeme, [n.condition, n.body]),
	[RType.RepeatLoop]:         (n, d) => processAsNamedCall(n, d, n.lexeme, [n.body]),
	[RType.IfThenElse]:         (n, d) => processAsNamedCall(n, d, n.lexeme, [n.condition, n.then, n.otherwise]),
	[RType.Break]:              (n, d) => processAsNamedCall(n, d, n.lexeme, []),
	[RType.Next]:               (n, d) => processAsNamedCall(n, d, n.lexeme, []),
	[RType.FunctionCall]:       processFunctionCall,
	[RType.FunctionDefinition]: (n, d) => processAsNamedCall(n, d, n.lexeme, [...n.parameters, n.body]),
	[RType.Parameter]:          processFunctionParameter,
	[RType.Argument]:           processFunctionArgument,
	[RType.ExpressionList]:     ({ grouping, info, children, location }, d) => {
		const groupStart = grouping?.[0];
		return processNamedCall({
			type:     RType.Symbol,
			info:     info,
			content:  groupStart?.content ?? '{',
			lexeme:   groupStart?.lexeme ?? '{',
			location: location ?? SourceRange.invalid(),
			ns:       groupStart?.content ? undefined : 'base'
		}, wrapArgumentsUnnamed(children, d.completeAst.idMap), info.id, d);
	}
};

function linkEnvironmentArgumentsWrittenByCallee(graph: DataflowGraph, environment: REnvironmentInformation): void {
	if(!REnvironment.frames(environment.current).some(e => e.memory.values().some(defs => defs.some(hasEnvState)))) {
		return;
	}
	const ownerOf = new Map<NodeId, DataflowGraphVertexFunctionDefinition>();
	for(const [, definition] of graph.verticesOfType(VertexType.FunctionDefinition)) {
		for(const parameter of Dataflow.parametersOf(definition)) {
			ownerOf.set(parameter, definition);
		}
	}
	if(ownerOf.size === 0) {
		return;
	}
	const written = writesOfParameters(graph, ownerOf, environment);
	/* a parameter comes again with every further write of it, only what is new has to be linked then; the edges added below are none these flows follow */
	const flows = new DefaultMap<NodeId, ParameterFlow>(parameter => flowOf(parameter, graph, ownerOf, environment));
	const todo = [...written.keys()];
	for(let parameter = todo.pop(); parameter !== undefined; parameter = todo.pop()) {
		const writes = written.get(parameter);
		const { owner, calls, replayed, passedBy } = flows.get(parameter);
		/* a write every call of its function replays is known wherever it happens */
		for(const write of calls.length === 0 ? [] : writes.slice(replayed.checked)) {
			if(calls.every(c => replayedAt(write, owner, c, graph))) {
				replayed.writes.push(write);
			}
		}
		replayed.checked = writes.length;
		for(const write of replayed.writes) {
			graph.unknownSideEffects.delete(NodeId.normalize(write));
		}
		for(const passed of passedBy) {
			const { call, holds, handedOn } = passed;
			/* a write the call replayed into the environment it hands over is known, see `instantiateEnvOps` */
			passed.unknown ||= holds && !writes.slice(passed.linked).every(w => replayedAt(w, owner, call, graph));
			if(passed.unknown) {
				handleUnknownSideEffect(graph, environment, call);
			}
			for(; passed.linked < writes.length; passed.linked++) {
				graph.addEdge(call, writes[passed.linked], EdgeType.Reads);
			}
			for(const outer of passed.handed ? [] : handedOn.filter(o => !written.get(o).includes(call))) {
				written.get(outer).push(call);
				todo.push(outer);
			}
			passed.handed = true;
		}
	}
}

/** A call passing a parameter its value, see {@link ParameterFlow}. */
interface PassedBy {
	readonly call:     NodeId
	/** whether the argument may hold an environment */
	readonly holds:    boolean
	/** the parameters of the function the call is in that the argument holds, which the call hence writes */
	readonly handedOn: readonly NodeId[]
	/** how many of the writes of the parameter are linked to the call */
	linked:            number
	/** whether the call does not replay one of them */
	unknown:           boolean
	/** whether the call is one of the writes of {@link handedOn} */
	handed:            boolean
}

/** Where the values of a parameter come from, and what of its writes was linked so far. */
interface ParameterFlow {
	readonly owner:    DataflowGraphVertexFunctionDefinition
	/** the calls of the function of the parameter */
	readonly calls:    readonly NodeId[]
	/** the writes all of the calls replay, of the first `checked` ones */
	readonly replayed: { readonly writes: NodeId[], checked: number }
	readonly passedBy: readonly PassedBy[]
}

function flowOf(parameter: NodeId, graph: DataflowGraph, ownerOf: ReadonlyMap<NodeId, DataflowGraphVertexFunctionDefinition>, environment: REnvironmentInformation): ParameterFlow {
	const callsAmong = (ids: readonly NodeId[]) => ids.filter(c => DfgVertex.isFunctionCall(graph.getVertex(c)));
	const owner = ownerOf.get(parameter) as DataflowGraphVertexFunctionDefinition;
	const passedBy = [...Dataflow.argumentsBoundTo(graph, parameter)].flatMap((argument): PassedBy[] => {
		const calls = callsAmong(Dataflow.sourcesOf(graph, argument, EdgeType.Argument));
		const held = holdsEnvironment(graph, argument, environment);
		/* `lapply(list(e), f)` hands `f` the elements themselves */
		const applied = held ? [] : calls.filter(c => applyingCall(c, graph.idMap) !== undefined);
		const holds = held || (applied.length > 0 && elementsOf(argument, graph).some(e => holdsEnvironment(graph, e, environment)));
		/* a parameter handed on to the call is written by that call, so the calls of its own function write what they pass */
		const handedOn = holds ? [] : parametersHeldBy(argument, graph, ownerOf).filter(r => ownerOf.get(r)?.subflow.graph.has(argument) === true);
		return !holds && handedOn.length === 0 ? []
			: (holds && !held ? applied : calls).map(call => ({ call, holds, handedOn, linked: 0, unknown: false, handed: false }));
	});
	return { owner, calls: callsAmong(Dataflow.sourcesOf(graph, owner.id, EdgeType.Calls)), replayed: { writes: [], checked: 0 }, passedBy };
}

/** How deep {@link holdsNoEnvironment} follows values handed through a call returning its argument (`invisible(x)`). */
const NoEnvironmentDepth = 8;

/**
 * Whether every value reaching `id` surely is no environment, read off the complete graph by {@link Dataflow.valueSources}:
 * each is a constant, a function definition, or the result of a call of a built-in whose stated return type ({@link GuardFacts#returns}) has no environment,
 * or of one returning its argument which is such a value. A parameter, a read nothing defines, a replacement of what nothing defines,
 * and a call of a function of the program or of one whose body flowR does not see each may hold an environment.
 */
function holdsNoEnvironment(id: NodeId, graph: DataflowGraph, ctx: FlowrAnalyzerContext, depth = NoEnvironmentDepth): boolean {
	const sources = depth > 0 ? Dataflow.valueSources(id, graph) : undefined;
	return sources !== undefined && sources.length > 0 && sources.every(source => {
		const vertex = graph.getVertex(source);
		if(DfgVertex.isValue(vertex) || DfgVertex.isFunctionDefinition(vertex)) {
			return true;
		} else if(!DfgVertex.isFunctionCall(vertex) || !vertex.onlyBuiltin || EnvironmentProducers.some(o => DfgVertex.hasOrigin(vertex, o))) {
			return false;
		}
		const returns = Record.get(ctx.env.builtInFunctionOf(vertex.name)?.config?.guards, Identifier.getName(vertex.name))?.returns;
		if(returns === 'argument') {
			const passed = vertex.args.length > 0 ? FunctionArgument.getReference(vertex.args[0]) : undefined;
			return passed !== undefined && holdsNoEnvironment(passed, graph, ctx, depth - 1);
		}
		/* a method of a classed value may return anything */
		return typeof returns === 'object' && returns.dispatchesOn === undefined && (returns.types & RValueType.Environment) === 0;
	});
}

/**
 * Drops the unknown side effect of each call marked by {@link DataflowGraph#markUnknownUnlessNoEnvironment} whose environment argument the complete graph shows to hold no environment:
 * `eval(expr, v)`, `local(expr, v)` and `with(v, expr)` then evaluate in a frame of their own built from the list or data frame `v`, which no other binding sees.
 * Another unknown side effect that may run before the call may rebind `v` to anything, so the effect stays then; dropping one may let others go, hence the fixpoint.
 */
function dropEffectsOnNoEnvironment(graph: DataflowGraph, environment: REnvironmentInformation, ctx: FlowrAnalyzerContext): void {
	const pending = new Map(graph.unknownSideEffectsUnlessNoEnvironment);
	const effects = graph.unknownSideEffects;
	const dropped: NodeId[] = [];
	for(let changed = pending.size > 0; changed;) {
		changed = false;
		for(const [call, envir] of pending) {
			const rebindable = effects.values().some(e => {
				const at = UnknownSideEffect.isLinked(e) ? e.id : e;
				return at !== call && !ProgramOrder.runsBefore(call, at, graph);
			});
			if(!rebindable && holdsNoEnvironment(envir, graph, ctx)) {
				effects.delete(call);
				pending.delete(call);
				dropped.push(call);
				changed = true;
			}
		}
	}
	if(dropped.length > 0) {
		const builtIn = REnvironment.findBuiltIn(environment.current);
		builtIn.unknownMethodsAt = builtIn.unknownMethodsAt?.filter(at => !dropped.includes(at));
	}
}

/** Whether the call goes to a function whose body flowR does not see: one nothing resolves, or one of a package other than base R */
function callsUnseenBody(id: NodeId, graph: DataflowGraph): boolean {
	const call = graph.getVertex(id);
	const targets = Dataflow.targetsOf(graph, id, EdgeType.Calls);
	if(!DfgVertex.isFunctionCall(call) || targets.some(t => !NodeId.isBuiltIn(t) && DfgVertex.isFunctionDefinition(graph.getVertex(t)))) {
		return false;
	}
	if(call.origin === 'unnamed' || (Array.isArray(call.origin) && call.origin.every(o => o === 'function' || o === 'unnamed'))) {
		return true;
	}
	/* what a variable holds may be of a package although its name is not */
	const packages = targets.map(NodeId.toPkgFn).filter(isNotUndefined);
	if(packages.some(([pkg]) => !isBaseRPackage(pkg))) {
		return true;
	}
	/* resolving the name is the expensive part, so it comes last */
	const ns = Identifier.getNamespace(Dataflow.qualify(id, graph, false));
	return ns !== undefined && !isBaseRPackage(ns);
}

/** Whether the node creates or names an environment, as `new.env()`, `globalenv()` or `.GlobalEnv` do, or may return one, as a function whose body flowR does not see (`R6` objects are environments) */
function producesEnvironment(id: NodeId, graph: DataflowGraph, callsUnseen: (id: NodeId) => boolean): boolean {
	return EnvironmentProducers.some(o => DfgVertex.hasOrigin(graph.getVertex(id), o)) || namesStackEnvironment(id, graph) || callsUnseen(id);
}

/** Whether the node names an environment of the search path or the call stack, as `globalenv()` or `.GlobalEnv` do, whose names no variable holds */
function namesStackEnvironment(id: NodeId, graph: DataflowGraph): boolean {
	const node = graph.idMap?.get(id);
	const name = RSymbol.is(node) ? node.content : RFunctionCall.calledName(node);
	return DfgVertex.hasOrigin(graph.getVertex(id), BuiltInProcName.StackEnv) || (name !== undefined && Object.hasOwn(StackEnvBuiltins, Identifier.getName(name)));
}

/** An argument bound to a parameter, with the calls handing it over. */
interface BoundArgument {
	readonly argument: NodeId
	readonly calls:    readonly NodeId[]
}

/**
 * The environments a value may be: the vertices creating them (`producers`), followed through the parameters of the functions
 * of the program to the arguments of their calls, and these calls (`via`), which hand the environment on.
 * Values leading to each other share both sets.
 */
function environmentsIn(graph: DataflowGraph, boundTo: (parameter: NodeId) => readonly BoundArgument[] | undefined, produces: (id: NodeId) => boolean): Record<'producers' | 'via', ReachSummaries<NodeId, ReadonlySet<NodeId>>> {
	const sourcesOf = memoize((id: NodeId) => produces(id) ? [] : Dataflow.valueSources(id, graph) ?? []);
	const boundIn = (id: NodeId) => sourcesOf(id).flatMap(source => produces(source) ? [] : boundTo(source) ?? []);
	const next = (id: NodeId) => sourcesOf(id).filter(produces).concat(boundIn(id).map(b => b.argument));
	return {
		producers: new ReachSummaries(next, id => produces(id) ? new Set([id]) : undefined, Monoid.set()),
		via:       new ReachSummaries(next, id => new Set(boundIn(id).flatMap(b => b.calls)), Monoid.set())
	};
}

/**
 * A function whose body flowR does not see may write into an environment it is handed, as environments are shared by reference.
 * So every read of a variable holding that environment that may run after the call reads it (and the calls of the program's functions handing it on),
 * while an environment of the search path or the call stack, whose names no variable holds, makes the call a side effect of its own.
 */
function linkEnvironmentsHandedToUnseenBodies(graph: DataflowGraph, environment: REnvironmentInformation): void {
	const parameters = new Set(graph.verticesOfType(VertexType.FunctionDefinition).flatMap(([, d]) => Dataflow.parametersOf(d)));
	let holders: DefaultMap<NodeId, NodeId[]> | undefined;
	function holdersOf(producer: NodeId): readonly NodeId[] {
		if(holders === undefined) {
			holders = new DefaultMap(() => []);
			for(const [definition] of graph.verticesOfType(VertexType.VariableDefinition)) {
				for(const source of Dataflow.valueSources(definition, graph) ?? []) {
					holders.get(source).push(definition);
				}
			}
		}
		return holders.get(producer);
	}
	/* a write into the environment changes what the variables holding it give to the code reading them afterwards */
	const readersOf = memoize((holder: NodeId): readonly NodeId[] => Dataflow.sourcesOf(graph, holder, EdgeType.Reads));
	/* both are asked of the same vertices over and over (every value an argument may hold), and the edges added below change neither */
	const callsUnseen = memoize((id: NodeId) => callsUnseenBody(id, graph));
	const produces = memoize((id: NodeId) => producesEnvironment(id, graph, callsUnseen));
	/* every value a parameter may hold leads to its arguments again, and their calls are picked out of all edges into them */
	const boundTo = memoize((parameter: NodeId): readonly BoundArgument[] | undefined => parameters.has(parameter)
		? Dataflow.argumentsBoundTo(graph, parameter).map(argument => ({
			argument,
			calls: Dataflow.sourcesOf(graph, argument, EdgeType.Argument).filter(call => DfgVertex.isFunctionCall(graph.getVertex(call)))
		})).toArray()
		: undefined);
	/*
	 * an unknown side effect forgets every value the environment holds, so a writer only needs it once; the effects and edges
	 * are applied once every call is looked at, as any change to the graph drops what was resolved over it
	 */
	const written = new Set<NodeId>();
	/* by the environment, the calls that may write into it with the argument handing it over, if that is the same whenever they are met */
	const writersOf = new DefaultMap<NodeId, Map<NodeId, NodeId | undefined>>(() => new Map());
	const mayWrite = (writers: Iterable<NodeId>, producers: ReadonlySet<NodeId>, ref: NodeId | undefined) => {
		for(const producer of producers) {
			const known = namesStackEnvironment(producer, graph) ? undefined : writersOf.get(producer);
			for(const writer of writers) {
				if(known === undefined) {
					written.add(writer);
				} else {
					known.set(writer, !known.has(writer) || known.get(writer) === ref ? ref : undefined);
				}
			}
		}
	};
	const environments = environmentsIn(graph, boundTo, produces);
	/* the arguments that may hold the very same environments, handed on by the very same calls */
	const alike = new DefaultMap<ReadonlySet<NodeId>, DefaultMap<ReadonlySet<NodeId>, Set<NodeId>>>(() => new DefaultMap(() => new Set()));
	for(const [id, call] of graph.verticesOfType(VertexType.FunctionCall)) {
		for(const arg of callsUnseen(id) ? call.args : []) {
			const ref = FunctionArgument.getReference(arg);
			if(ref !== undefined) {
				const producers = environments.producers.of(ref);
				mayWrite([id], producers, ref);
				alike.get(producers).get(environments.via.of(ref)).add(ref);
			}
		}
	}
	for(const [producers, handedOn] of alike.entries()) {
		for(const [via, [ref, another]] of handedOn.entries()) {
			mayWrite(via, producers, another === undefined ? ref : undefined);
		}
	}
	const reads = new PendingEdges();
	for(const [producer, writers] of writersOf.entries()) {
		const readers = new Set(holdersOf(producer).flatMap(readersOf));
		/* the argument itself is read before the call writes */
		const seesWrite = (reader: NodeId, writer: NodeId) => reader !== writers.get(writer) && !ProgramOrder.runsBefore(reader, writer, graph);
		if(readers.size * writers.size > limits.alternatives) {
			ProgramOrder.linkInOrder(readers, writers.keys(), seesWrite, graph, reads);
			continue;
		}
		for(const reader of readers) {
			for(const writer of writers.keys().filter(w => seesWrite(reader, w))) {
				reads.add(reader, writer, EdgeType.Reads);
			}
		}
	}
	for(const writer of written) {
		handleUnknownSideEffect(graph, environment, writer);
	}
	reads.applyTo(graph);
}

/** Collects, per parameter, the replacements (`x$f <- v`) and the side-effecting calls in the body of its function that write into it. */
function writesOfParameters(graph: DataflowGraph, ownerOf: ReadonlyMap<NodeId, DataflowGraphVertexFunctionDefinition>, environment: REnvironmentInformation): DefaultMap<NodeId, NodeId[]> {
	const written = new DefaultMap<NodeId, NodeId[]>(() => []);
	const inBodyOf = (parameter: NodeId, node: NodeId) => ownerOf.get(parameter)?.subflow.graph.has(node) === true;
	for(const [node, vertex] of graph.vertices(true)) {
		if(DfgVertex.isVariableDefinition(vertex) && vertex.par) {
			const parameters = Dataflow.targetsOf(graph, node, EdgeType.Reads).flatMap(r => parametersHeldBy(r, graph, ownerOf)).filter(t => inBodyOf(t, node));
			if(parameters.length > 0) {
				const replacements = Dataflow.targetsOf(graph, node, EdgeType.DefinedBy).filter(t => DfgVertex.hasOrigin(graph.getVertex(t), BuiltInProcName.Replacement));
				for(const parameter of parameters) {
					written.get(parameter).push(...replacements);
				}
			}
		} else if(DfgVertex.isFunctionCall(vertex) && graph.unknownSideEffects.has(NodeId.normalize(node))) {
			/* which arguments the callee writes is costly to ask, so only ask if an argument holds a parameter at all */
			const parameters = new Map<NodeId, NodeId[]>();
			for(const target of vertex.args.map(FunctionArgument.getReference)) {
				const reached = target === undefined ? [] : parametersHeldBy(target, graph, ownerOf).filter(r => inBodyOf(r, node));
				if(target !== undefined && reached.length > 0) {
					parameters.set(target, reached);
				}
			}
			if(parameters.size === 0) {
				continue;
			}
			const sig = callFnProps(node, { graph, environment })?.sig;
			for(const target of sig === undefined ? [] : MatchArgs.findWithProps(vertex.args, sig, ArgProp.Written)) {
				for(const reached of parameters.get(target) ?? []) {
					written.get(reached).push(node);
				}
			}
		}
	}
	return written;
}

/** Whether the `argument` may hold an environment, a list is copied by what writes into it */
function holdsEnvironment(graph: DataflowGraph, argument: NodeId, environment: REnvironmentInformation): boolean {
	const node = graph.idMap?.get(argument);
	const held = RSymbol.is(node) ? Resolve.byName(node.content, environment) ?? [] : [];
	return held.some(hasEnvState) && !held.every(h => holdsValueOf(h, graph, [BuiltInProcName.List]));
}

function openReadsOfCalledFunctions(graph: DataflowGraph): IdentifierReference[] {
	const reads = new Map<NodeId, IdentifierReference>();
	for(const [id, definition] of graph.verticesOfType(VertexType.FunctionDefinition)) {
		if(Dataflow.sourcesOf(graph, id, EdgeType.Calls).length > 0) {
			for(const read of definition.subflow.in) {
				if(read.name !== undefined && !AmbientStateName.is(read.name) && !Identifier.getName(read.name).startsWith(UnnamedFunctionCallPrefix)) {
					reads.set(read.nodeId, read);
				}
			}
		}
	}
	return [...reads.values()];
}

/** An active binding (`makeActiveBinding`) runs its function on every assignment to and read of the name, so each becomes a call of it. */
function callActiveBindings(graph: DataflowGraph): void {
	/* the definitions that call something are the bindings, and most scripts have none, so nothing else is walked then */
	const active = new Set<NodeId>();
	const bindings = new Map<NodeId, NodeId[]>();
	for(const [id] of graph.verticesOfType(VertexType.VariableDefinition)) {
		const called = Dataflow.targetsOf(graph, id, EdgeType.Calls);
		if(called.length > 0) {
			active.add(id);
			const fns = called.filter(t => DfgVertex.isFunctionDefinition(graph.getVertex(t)));
			if(fns.length > 0) {
				bindings.set(id, fns);
			}
		}
	}
	if(active.size === 0) {
		return;
	}
	for(const [, ids] of bindings.size === 0 ? [] : Dataflow.definitionsByName(graph).entries()) {
		const fns = ids.flatMap(id => bindings.get(id) ?? []);
		for(const id of fns.length === 0 ? [] : ids.filter(id => !bindings.has(id))) {
			for(const assignment of Dataflow.sourcesOf(graph, id, EdgeType.Returns).filter(a => DfgVertex.isFunctionCall(graph.getVertex(a)))) {
				active.add(id);
				for(const fn of fns) {
					graph.addEdge(assignment, fn, EdgeType.Calls);
					graph.addEdge(id, fn, EdgeType.Calls);
				}
			}
		}
	}
	for(const id of graph.vertexIdsOfType(VertexType.Use)) {
		const node = graph.idMap?.get(id);
		if(RSymbol.is(node) && Dataflow.targetsOf(graph, id, EdgeType.Reads).some(def => active.has(def))) {
			graph.symbolToCall(id, node.content, undefined, graph.getVertex(id)?.cds);
		}
	}
}

/**
 * A variable may hold a function of the program although nothing tells which (`gs <- lapply(1:2, function(i) fs[[i]]); for(g in gs) g(2)`),
 * so a call of it that has no known target may run each function its value is made from, and anything if there is too much to follow.
 */
function linkCallsOfHandedOnFunctions(graph: DataflowGraph, environment: REnvironmentInformation, idMap: AstIdMap): void {
	const isFunction = (id: NodeId) => DfgVertex.isFunctionDefinition(graph.getVertex(id));
	/* the calls share all of the walks */
	const functionsIn = new ReachSummaries<NodeId, ReadonlySet<NodeId>>(
		id => isFunction(id) ? [] : Dataflow.targetsOf(graph, id, EdgeType.Reads | EdgeType.DefinedBy | EdgeType.Returns | EdgeType.Argument).filter(t => !NodeId.isBuiltIn(t)),
		id => isFunction(id) ? new Set([id]) : undefined,
		Monoid.set()
	);
	const found: [call: NodeId, functions: ReadonlySet<NodeId>][] = [];
	for(const [id, call] of graph.verticesOfType(VertexType.FunctionCall)) {
		if(call.onlyBuiltin || !RFunctionCall.isNamed(idMap.get(id)) || Dataflow.targetsOf(graph, id, EdgeType.Calls).length > 0) {
			continue;
		}
		for(const held of Dataflow.targetsOf(graph, id, EdgeType.Reads)) {
			/* what a parameter holds is up to the calls, which bind it */
			if(!DfgVertex.isVariableDefinition(graph.getVertex(held)) || NodeId.recoverBareName(held, idMap) !== Identifier.getName(call.name) || RRole.functionOfParameter(held, idMap) !== undefined) {
				continue;
			}
			found.push([id, functionsIn.of(held)]);
		}
	}
	for(const [id, functions] of found) {
		linkCallToFunctions(graph, id, Array.from(functions, f => graph.getVertex(f) as Required<DataflowGraphVertexFunctionDefinition>), idMap);
	}
}

/** A call of what a closure returned that we could not link (`h2 <- h()` with `h` returning `sys.function()`) may run anything. */
function markCallsOfUnknownValues(graph: DataflowGraph, environment: REnvironmentInformation): void {
	const fromClosure = (def: NodeId) => DfgVertex.isVariableDefinition(graph.getVertex(def))
		&& Dataflow.targetsOf(graph, def, EdgeType.DefinedBy).some(c => Dataflow.calleeIdsOf(graph, c).some(t => !NodeId.isBuiltIn(t)));
	for(const [id, call] of graph.verticesOfType(VertexType.FunctionCall)) {
		if(!call.onlyBuiltin && Dataflow.targetsOf(graph, id, EdgeType.Calls).length === 0 && Dataflow.targetsOf(graph, id, EdgeType.Reads).some(fromClosure)) {
			handleUnknownSideEffect(graph, environment, id);
		}
	}
}

/** `environment()` hands out the function's frame by reference, so the call reads every definition of the frame, a closure's `<<-` included. */
function readFramesThroughEnvironment(graph: DataflowGraph): void {
	const idMap = graph.idMap;
	if(idMap === undefined) {
		return;
	}
	const environmentCall = NodeId.toBuiltIn('environment');
	const callsEnvironment = (id: NodeId) => Dataflow.hasEdge(graph, id, environmentCall, EdgeType.Calls);
	/* `environment(fn)` hands out the frame `fn` was created in */
	const ofClosures = new DefaultMap<NodeId, NodeId[]>(() => []);
	const ofTopLevel: NodeId[] = [];
	for(const [id, call] of graph.verticesOfType(VertexType.FunctionCall)) {
		const fn = call.args.length === 1 && callsEnvironment(id) ? FunctionArgument.getReference(call.args[0]) : undefined;
		for(const closure of fn === undefined ? [] : getAllLinkedFunctionDefinitions(new Set([fn]), graph)[0]) {
			const creator = RNode.strictlyEnclosingFunction(closure.id, idMap);
			(creator === undefined ? ofTopLevel : ofClosures.get(creator)).push(id);
		}
	}
	/* a function defined at the top hands out the global frame, which holds every definition made there, and a field of it (`environment(g)$f`) is what the frame binds to that name */
	if(ofTopLevel.length > 0) {
		const frames = new Set(ofTopLevel);
		/* per name, the accesses (`e$f`, `e[["f"]]`) of a value that is such a frame */
		const fields = new DefaultMap<BrandedIdentifier, NodeId[]>(() => []);
		for(const [id, call] of graph.verticesOfType(VertexType.FunctionCall)) {
			const access = DfgVertex.hasOrigin(call, BuiltInProcName.Access) ? idMap.get(id) : undefined;
			const field = RAccess.is(access) && access.access.length === 1 ? RArgument.valueOf(access.access[0]) : undefined;
			const name = RSymbol.is(field) && access?.operator === '$' ? Identifier.getName(field.content) : RString.is(field) ? field.content.str : undefined;
			if(name !== undefined && RAccess.is(access) && (Dataflow.valueSources(access.accessed.info.id, graph) ?? [access.accessed.info.id]).some(o => frames.has(o))) {
				fields.get(name).push(id);
			}
		}
		for(const [def] of graph.verticesOfType(VertexType.VariableDefinition)) {
			if(RNode.strictlyEnclosingFunction(def, idMap) !== undefined) {
				continue;
			}
			for(const call of ofTopLevel) {
				graph.addEdge(call, def, EdgeType.Reads);
			}
			for(const access of fields.get(NodeId.recoverBareName(def, idMap) ?? '')) {
				graph.addEdge(access, def, EdgeType.Returns);
			}
		}
	}
	for(const [, definition] of graph.verticesOfType(VertexType.FunctionDefinition)) {
		const frameCalls = ofClosures.get(definition.id);
		if(frameCalls.length === 0 && !definition.subflow.graph.values().some(callsEnvironment)) {
			continue;
		}
		/* the nested functions' bodies, too, where a closure may write the frame */
		const within = [...definition.subflow.graph];
		for(const id of within) {
			const vertex = graph.getVertex(id);
			if(DfgVertex.isFunctionDefinition(vertex) && vertex.id !== definition.id) {
				within.push(...vertex.subflow.graph);
			}
		}
		const definitions: { id: NodeId, own: boolean, name: BrandedIdentifier | undefined }[] = [];
		for(const id of new Set(within)) {
			const vertex = graph.getVertex(id);
			const own = RNode.findEnclosing(id, idMap, RFunctionDefinition.is) === definition.id;
			if(own && DfgVertex.isFunctionCall(vertex) && vertex.args.length === 0 && callsEnvironment(id)) {
				frameCalls.push(id);
			} else if(DfgVertex.isVariableDefinition(vertex) && !(id in definition.params)) {
				/* a parameter is what the call binds, which reflecting on the frame already accounts for */
				definitions.push({ id, own, name: NodeId.recoverBareName(id, idMap) });
			}
		}
		const local = new Set(definitions.filter(d => d.own && d.name !== undefined).map(d => d.name));
		/* a nested definition writes this frame only by `<<-` to a name it binds */
		const bySuperAssignment = (id: NodeId) => {
			return Dataflow.superAssigns(graph, idMap.get(id)?.info.parent ?? '');
		};
		for(const d of definitions.filter(d => local.has(d.name ?? '') && (d.own || bySuperAssignment(d.id)))) {
			for(const call of frameCalls) {
				graph.addEdge(call, d.id, EdgeType.Reads);
			}
		}
	}
}

/** the path with `/` separators, without `./` steps or a trailing `/` */
function normalizedPath(p: string): string {
	return RPath.normalize(p).replace(/(?<=.)\/$/, '');
}

/** Whether the paths may name one file, as they do when one of them is a directory holding the other: `unzip(zipfile, exdir = "data")` and `file.copy(from, to = "out")` write into one, `list.files("data")` reads one. */
function sharesFile(a: string, b: string): boolean {
	const [x, y] = [normalizedPath(a), normalizedPath(b)];
	/* a `setwd` in between makes two paths with the same file name the same file (`f.txt`, then `../f.txt` from `sub`) */
	return x === y || holds(x, y) || holds(y, x) || path.posix.basename(x) === path.posix.basename(y);
}

function holds(directory: string, file: string): boolean {
	return directory === '.' ? !path.posix.isAbsolute(file) && file !== '..' && !file.startsWith('../') : file.startsWith(directory.endsWith('/') ? directory : `${directory}/`);
}

/** whether the call tells the files it reads from the ones it writes, see {@link FnSig.resources} */
function splitsResources(info: BuiltInFnInfo | undefined): boolean {
	return info?.sig !== undefined && FnSig.resources(info.sig, true) !== info.sig;
}

/** The {@link ArgProp.Resource} arguments naming what the call writes (`writes`) or reads, see {@link FnSig.resources}. */
function resourceArgs(vertex: DataflowGraphVertexFunctionCall, info: BuiltInFnInfo | undefined, writes: boolean): NodeId[] {
	return info?.sig === undefined ? [] : MatchArgs.findWithProps(vertex.args, FnSig.resources(info.sig, writes), ArgProp.Resource);
}

function fileCallNames(index: BuiltInIndex): ReadonlySet<BrandedIdentifier> {
	return new Set(index.with(SemanticCallTag.File).map(Identifier.getName));
}

function linkResourceReadersToWriters(graph: DataflowGraph, environment: REnvironmentInformation, ctx: FlowrAnalyzerContext): void {
	const readers: { id: NodeId, resource: NodeId }[] = [];
	const writers: { id: NodeId, resource: NodeId }[] = [];
	const stated = new Map<BrandedIdentifier, (BuiltInFnInfo & { name: Identifier }) | undefined>();
	const candidates = ctx.env.deriveFromIndex(fileCallNames);
	for(const [id, vertex] of graph.verticesOfType(VertexType.FunctionCall)) {
		if(vertex.name !== undefined && !candidates.has(Identifier.getName(vertex.name))) {
			continue;
		}
		const name = Dataflow.qualify(id, graph, false) ?? vertex.name;
		const key = vertex.environment === undefined && name !== undefined ?
			`${vertex.onlyBuiltin ? 1 : 0}${Identifier.toString(name)}` : undefined;
		let info: (BuiltInFnInfo & { name: Identifier }) | undefined;
		if(key !== undefined && stated.has(key)) {
			info = stated.get(key);
		} else {
			info = callFnProps(id, { graph, environment });
			if(key !== undefined) {
				stated.set(key, info);
			}
		}
		const reads = FunctionSemantics.call.props.hasAll(info, [SemanticCallTag.File, SemanticCallTag.Reads]);
		const writes = FunctionSemantics.call.props.hasAll(info, [SemanticCallTag.File, SemanticCallTag.Writes]);
		if(!reads && !writes) {
			continue;
		}
		const applied = appliedArguments(graph, vertex);
		/* a call stating both without saying which files it writes (`file(path, open)`) counts as a reader */
		const read = reads ? resourceArgs(applied, info, false)[0] : undefined;
		const written = writes && (!reads || splitsResources(info)) ? resourceArgs(applied, info, true)[0] : undefined;
		/* writing to the console names no file, and neither does a reader we cannot pin down */
		if(read !== undefined) {
			readers.push({ id, resource: read });
		}
		if(written !== undefined) {
			writers.push({ id, resource: written });
		}
	}
	if(readers.length === 0 || writers.length === 0) {
		return;
	}
	/* the variables a resource is made from, and what reads lead there */
	const reachedBy = memoize((id: NodeId): ReadonlySet<NodeId> => Dataflow.reachable(graph, id, { follow: v => DfgVertex.isVariableDefinition(v) ? 0 : EdgeType.Reads }));
	const where = { graph, idMap: graph.idMap, resolve: ctx.config.solver.variables, ctx, environment };
	const pathOf = memoize((id: NodeId) => Resolve.toSingleString(id, where));
	/*
	 * every `tempfile()` call names a file of its own, so paths made from different ones differ; which ones a path is made from is
	 * its provenance, summarized once for all resources (see `Dataflow.provenance` for the edges it follows) rather than walked per resource
	 */
	const isTempFile = memoize((v: NodeId) => {
		const call = graph.getVertex(v);
		return DfgVertex.isFunctionCall(call) && call.name !== undefined && Identifier.getName(call.name) === 'tempfile'
			&& FunctionSemantics.call.props.hasAll(callFnProps(v, { graph, environment }), [SemanticCallTag.TempFile]);
	});
	const tempFilesBehind = new ReachSummaries<NodeId, ReadonlySet<NodeId>>(current => {
		const vertex = graph.get(current);
		if(vertex === undefined) {
			return [];
		}
		const next: NodeId[] = [];
		for(const [to, types] of vertex[1]) {
			if(DfEdge.includesType(types, ProvenanceEdges)) {
				next.push(to);
			}
		}
		for(const cd of vertex[0].cds ?? []) {
			next.push(cd.id);
		}
		return next;
	}, v => isTempFile(v) ? new Set([v]) : undefined, Monoid.set());
	const tempFiles = (id: NodeId) => tempFilesBehind.of(RArgument.valueOf(graph.idMap?.get(id))?.info.id ?? id);
	function sameResource(a: NodeId, b: NodeId): boolean {
		if(a === b) {
			return true;
		}
		const [ta, tb] = [tempFiles(a), tempFiles(b)];
		if(ta.size > 0 && tb.size > 0 && ta.isDisjointFrom(tb)) {
			return false;
		} else if(!reachedBy(b).isDisjointFrom(reachedBy(a))) {
			return true;
		}
		/* a path we cannot resolve may name the other one */
		const path = pathOf(a);
		const other = pathOf(b);
		return path === undefined || other === undefined || sharesFile(path, other);
	}
	/* each added edge clears the graph's cached call names, but none of these edges changes what a call targets */
	const prints = memoize((id: NodeId) => FunctionSemantics.call.props.hasAll(callFnProps(id, { graph, environment }), [SemanticCallTag.Prints]));
	function diverts(id: NodeId): boolean {
		const access = graph.ambientAccessOf(id);
		return access !== undefined && AmbientAccess.names(access)[AmbientAccessKind.Write].some(state => state === OutputSinks.switched || state === MessageSinks.switched);
	}
	let cfg: ControlFlowGraph | undefined;
	for(const reader of readers) {
		let before: ReadonlySet<NodeId> | undefined;
		for(const writer of writers) {
			if(reader.id === writer.id || !sameResource(reader.resource, writer.resource)) {
				continue;
			}
			before ??= reachableTo(cfg ??= new ControlFlowGraph(graph), [reader.id]);
			if(before.has(writer.id)) {
				graph.addEdge(reader.id, writer.id, EdgeType.Reads);
				/* whatever prints into a diverting writer (`print` after `sink(file)`) writes to the resource as well, a writer that diverts nothing (`dir.create`) takes none of it */
				for(const id of diverts(writer.id) ? Dataflow.sourcesOf(graph, writer.id, EdgeType.Reads).filter(prints) : []) {
					graph.addEdge(reader.id, id, EdgeType.Reads);
				}
			}
		}
	}
}

/** The paths the file accessing call `id` writes (`writes`) or reads, `undefined` unless every one resolves to strings. */
function pathsOf(id: NodeId, writes: boolean, graph: DataflowGraph, environment: REnvironmentInformation, ctx: FlowrAnalyzerContext, callContext?: CallContext): ReadonlySet<string> | undefined {
	const vertex = graph.getVertex(id);
	if(!DfgVertex.isFunctionCall(vertex)) {
		return undefined;
	}
	const resources = resourceArgs(appliedArguments(graph, vertex), callFnProps(id, { graph, environment }), writes);
	const paths = new Set<string>();
	for(const resource of resources) {
		const strings = NodeValue.stringsOf(RArgument.valueOf(graph.idMap?.get(resource)) ?? resource, Resolve.info(graph, ctx), { callContext });
		if(strings === undefined || strings.length === 0) {
			return undefined;
		}
		for(const p of strings) {
			paths.add(p);
		}
	}
	return resources.length === 0 ? undefined : paths;
}

/** One level of calls running a file write in a function body: the calls of the function holding `at`, each with the calls that lead to the write. */
interface FileWriteLevel {
	readonly at:         NodeId
	readonly definition: NodeId
	readonly calls:      readonly { readonly call: NodeId, readonly context: CallContext }[]
}

/** The levels of calls that run the file write `writer`: the calls of the function holding it, then the calls of the function holding such a call, and so on. */
function fileWriteLevels(writer: NodeId, graph: DataflowGraph, idMap: AstIdMap, calledBy: (call: NodeId) => readonly NodeId[], recursiveCallsOf: (fn: NodeId) => readonly NodeId[]): FileWriteLevel[] | undefined {
	const first = RNode.findEnclosing(writer, idMap, RFunctionDefinition.is);
	/* the ways into a recursive function never end */
	if(first === undefined || recursiveCallsOf(first).some(call => Dataflow.hasEdge(graph, writer, call, EdgeType.SideEffectOnCall))) {
		return undefined;
	}
	const affected = new Set(Dataflow.targetsOf(graph, writer, EdgeType.SideEffectOnCall));
	if(affected.size === 0) {
		return undefined;
	}
	/* per definition, the affected calls calling it, in the order of `affected`, worked out once rather than per level */
	const callsOf = new Map<NodeId, NodeId[]>();
	for(const call of affected) {
		for(const target of calledBy(call)) {
			getOrSet(callsOf, target, () => []).push(call);
		}
	}
	const levels: FileWriteLevel[] = [];
	const covered = new Set<NodeId>();
	const queue: { at: NodeId, definition: NodeId, context: CallContext }[] = [{ at: writer, definition: first, context: new Map() }];
	for(let item = queue.shift(); item !== undefined; item = queue.shift()) {
		const { at, definition, context } = item;
		const calls = callsOf.get(definition) ?? [];
		if(calls.length === 0 || context.has(definition) || levels.length + queue.length > limits.steps) {
			return undefined;
		}
		levels.push({ at, definition, calls: calls.map(call => {
			covered.add(call);
			const within = new Map(context).set(definition, call);
			const outer = RNode.strictlyEnclosingFunction(call, idMap);
			if(outer !== undefined) {
				queue.push({ at: call, definition: outer, context: within });
			}
			return { call, context: within };
		}) });
	}
	return covered.size === affected.size ? levels : undefined;
}

/** A file written within a function is written at each of its calls, so whatever reads it reads the write in the body, which in turn depends on every call ({@link EdgeType.SideEffectOnCall}). */
function separateFileWritesPerCall(graph: DataflowGraph, environment: REnvironmentInformation, ctx: FlowrAnalyzerContext): void {
	const idMap = graph.idMap;
	if(idMap === undefined) {
		return;
	}
	const fileAccess = memoize((id: NodeId) => {
		const info = callFnProps(id, { graph, environment });
		const writes = FunctionSemantics.call.props.hasAll(info, [SemanticCallTag.File, SemanticCallTag.Writes]);
		const reads = FunctionSemantics.call.props.hasAll(info, [SemanticCallTag.File, SemanticCallTag.Reads]) && (!writes || splitsResources(info));
		return { reads, writes };
	});
	const readPaths = memoize((id: NodeId) => fileAccess(id).reads ? pathsOf(id, false, graph, environment, ctx) : undefined);
	/* writing to the console (`cat(x)`) names no file, but writes into the diversion of the output, whose end reads every call printing */
	function writesFile(id: NodeId) {
		const vertex = graph.getVertex(id) as DataflowGraphVertexFunctionCall;
		return (fileAccess(id).writes && resourceArgs(appliedArguments(graph, vertex), callFnProps(id, { graph, environment }), true).length > 0)
			|| graph.ambientAccessOf(id)?.writes.has(AmbientStateName.sinkOutput) === true;
	}
	const writers = [...graph.verticesOfType(VertexType.FunctionCall)].map(([id]) => id)
		.filter(id => graph.edgesFrom(id).values().some(e => DfEdge.includesType(e, EdgeType.SideEffectOnCall)) && !graph.unknownSideEffects.has(id) && writesFile(id));
	const calledBy = memoize((call: NodeId) => Dataflow.targetsOf(graph, call, EdgeType.Calls));
	const recursiveCallsOf = memoize((fn: NodeId) => Dataflow.sourcesOf(graph, fn, EdgeType.Calls).filter(call => RNode.strictlyEnclosingFunction(call, idMap) === fn));
	const separated = new Set<NodeId>();
	for(const writer of writers) {
		const levels = fileWriteLevels(writer, graph, idMap, calledBy, recursiveCallsOf);
		if(levels !== undefined) {
			separated.add(writer);
		}
		for(const { at, definition, calls } of levels ?? []) {
			const body = (graph.getVertex(definition) as DataflowGraphVertexFunctionDefinition).subflow.graph;
			/* what holds the definition (`(function(p) ...)`) is no reader of what its body writes */
			const holders = new Set([...RNode.iterateParents(idMap.get(at), idMap)].map(n => n.info.id));
			/* a function reading the file reads it where it is called */
			const readers = Dataflow.sourcesOf(graph, at, EdgeType.Reads | EdgeType.DefinedByOnCall).filter(r => !body.has(r) && !holders.has(r) && !calls.some(c => c.call === r));
			for(const { call, context } of readers.length === 0 ? [] : calls) {
				const paths = pathsOf(writer, true, graph, environment, ctx, context);
				for(const reader of readers) {
					const read = readPaths(reader);
					if(read === undefined || paths === undefined || read.values().some(r => paths.values().some(w => sharesFile(r, w)))) {
						graph.addEdge(reader, call, EdgeType.Reads);
					}
				}
			}
		}
	}
	graph.fileWritesPerCall = separated;
}

/** A variable read linked to a call diverting the output (`sink(con)`, see `AmbientStateName.textConnection`) also reads what that call diverts. */
function linkReadsOfDivertedOutput(graph: DataflowGraph, environment: REnvironmentInformation): void {
	if(!mayForce(environment)) {
		return;
	}
	const printsOf = memoize((id: NodeId) => FunctionSemantics.call.props.hasAll(callFnProps(id, { graph, environment }), [SemanticCallTag.Prints]));
	const printingCall = (writer: NodeId) => DfgVertex.isFunctionCall(graph.getVertex(writer)) && printsOf(writer);
	const writersOf = memoize((target: NodeId) => Dataflow.sourcesOf(graph, target, EdgeType.Reads).filter(printingCall));
	/* added once every read is looked at: any change to the graph drops the call targets resolved over it */
	const reads = new PendingEdges();
	for(const [id] of graph.verticesOfType(VertexType.Use)) {
		for(const target of Dataflow.targetsOf(graph, id, EdgeType.Reads)) {
			const diverting = graph.getVertex(target);
			if(!DfgVertex.isFunctionCall(diverting) || diverting.args.length === 0) {
				continue;
			}
			for(const writer of writersOf(target)) {
				if(writer !== id) {
					reads.add(id, writer, EdgeType.Reads);
				}
			}
		}
	}
	reads.applyTo(graph);
}

function resolveLinkToSideEffects(graph: DataflowGraph, ctx: FlowrAnalyzerContext): void {
	const gasLevel = ctx.gas.checkGas(GasFeatureKey.SideEffectLinking);
	if(gasLevel >= GasLevel.Critical) {
		dataflowLogger.warn('Skipping side-effect link resolution due to resource pressure (gas: critical). See ' + GasWikiRef);
		return;
	} else if(gasLevel >= GasLevel.Problematic) {
		dataflowLogger.warn('Approaching resource limits during side-effect link resolution (gas: problematic). See ' + GasWikiRef);
	}
	let cf: ControlFlowGraph | undefined;
	let knownCalls: Map<NodeId, Required<DataflowGraphVertexFunctionCall>> | undefined;
	let allCallNames: string[] = [];
	const killedRegexes = new Set<string>();
	const handled = new Set<NodeId>();
	for(const s of graph.unknownSideEffects) {
		if(!UnknownSideEffect.isLinked(s)) {
			continue;
		}
		if(cf === undefined) {
			/* the control flow is already in the graph, so this only projects it into the shape the walk expects */
			cf = new ControlFlowGraph(graph);
			if(graph.unknownSideEffects.size > 20) {
				knownCalls = new Map(graph.verticesOfType(VertexType.FunctionCall) as MapIterator<[NodeId, Required<DataflowGraphVertexFunctionCall>]>);
				allCallNames = uniqueArray(knownCalls.values().map(c => Identifier.toString(c.name)));
			}
		} else if(handled.has(s.id)) {
			continue;
		}
		handled.add(s.id);
		const regexKey = s.linkTo.callName.source + '//' + s.linkTo.callName.flags;
		if(killedRegexes.has(regexKey)) {
			continue;
		} else if(allCallNames.length > 0 && !allCallNames.some(name => s.linkTo.callName.test(name))) {
			/* we know no call matches the regex */
			killedRegexes.add(regexKey);
			continue;
		}
		/* this has to change whenever we add a new link to relations because we currently offer no abstraction for the type */
		const potentials = identifyLinkToLastCallRelationSync(s.id, cf, graph, s.linkTo as LinkToLastCall<RegExp>, knownCalls);
		for(const pot of potentials) {
			graph.addEdge(s.id, pot, EdgeType.Reads);
		}
		if(potentials.length > 0) {
			graph.unknownSideEffects.delete(s);
		}
	}
}

/** This is the main function to produce the dataflow graph from a given request and normalized AST. */
export function produceDataFlowGraph<OtherInfo>(
	parser:      Parser<KnownParserType>,
	completeAst: NormalizedAst<OtherInfo & ParentInformation>,
	ctx:         FlowrAnalyzerContext,
	budget:      DataflowBudgetTracker | undefined = ctx.gas.budget(GasFeatureKey.Dataflow)
): DataflowInformation {
	return withDataflowBudget(budget, () => {
		const df = extractDataFlowGraph(parser, completeAst, ctx);
		const cut = budget?.exhausted;
		if(cut !== undefined) {
			dataflowLogger.warn(`Dataflow analysis was cut short after ${cut.reached} ${cut.dimension} (budget ${cut.limit}); the graph is partial.`);
			(df as Writable<typeof df>).cutShort = cut;
		}
		return df;
	});
}

/** The extraction itself, always run inside the {@link withDataflowBudget} scope {@link produceDataFlowGraph} opens. */
function extractDataFlowGraph<OtherInfo>(
	parser:      Parser<KnownParserType>,
	completeAst: NormalizedAst<OtherInfo & ParentInformation>,
	ctx:         FlowrAnalyzerContext
): DataflowInformation {
	setMaxOverlayDepth(ctx.config.solver.maxOverlayDepth);
	useLimitsOf(ctx.config);
	// we freeze the files here to avoid endless modifications during processing
	const files = completeAst.ast.files.slice();
	/* the project kind depends on the files considered, so a repeated analysis must not start from what the last one found */
	ctx.files.forgetConsideredFiles();
	ctx.files.addConsideredFile(files[0].filePath ? files[0].filePath : FlowrFile.INLINE_PATH);

	const instrumented = ctx.instrumented('dataflowExtractors', processors);
	const base: DataflowProcessorInformationBase<OtherInfo & ParentInformation> = {
		parser,
		completeAst,
		processors: ctx.progress === undefined ? instrumented : instrumentDataflowProgress(instrumented, files, ctx.progress),
		names:      new ProgramNames(completeAst.idMap, ctx),
		ctx
	};
	const session = IncrementalDataflow.begin(completeAst, ctx);
	const reused = session?.reuseFinalized();
	if(reused !== undefined) {
		return reused;
	}
	const result = session?.reuse(base) ?? runFullDataflow(files, base, session);
	session?.end(result);
	const df = finalizeDataflow(result.df, result.dfData, completeAst, ctx);
	return session?.finalized(df) ?? df;
}

function runFullDataflow<OtherInfo>(
	files:       readonly RProjectFile<OtherInfo & ParentInformation>[],
	base:        DataflowProcessorInformationBase<OtherInfo & ParentInformation>,
	checkpoints: ExpressionListCheckpoints | undefined
): IncrementalDataflowResult {
	const ctx = base.ctx;
	const env = ctx.env.makeCleanEnv();
	/* what an earlier program noted on the built-in environment all programs share does not hold for this one */
	REnvironment.findBuiltIn(env.current).forgetProgramMarks();
	env.current.n = ctx.meta.getNamespace();
	const environment = attachProject(env, ctx);

	const dfData: DataflowProcessorInformation<OtherInfo & ParentInformation> = {
		...base,
		environment,
		cds:            undefined,
		referenceChain: [files[0].filePath],
		statementOrder: new Map(),
		unreachable:    new Set(),
		checkpoints
	};
	let df = guardNesting('Dataflow analysis', files[0].filePath, () => processDataflowFor<OtherInfo>(files[0].root, dfData));

	for(let i = 1; i < files.length; i++) {
		/* source requests register automatically */
		df = standaloneSourceFile(i, files[i], dfData, df);
	}

	return { df, dfData: dfData as unknown as DataflowProcessorInformation<ParentInformation> };
}

/** Links all calls and folds in what they do beyond their frame, until that has no call do more. Returns the names the calls bind outside of their frame. */
function linkCallsWithTheirEffects(df: DataflowInformation, initialState: readonly IdentifierReference[], ctx: FlowrAnalyzerContext): ReadonlySet<BrandedIdentifier> {
	const escapedNames = new Set<BrandedIdentifier>();
	/* carried across the rounds, so a definition already folded in does not read as growth again */
	const foldedIn = new Set<BrandedIdentifier>();
	const rounds = ctx.config.solver.transitiveSideEffectRounds ?? DefaultTransitiveSideEffectRounds;
	updateNestedFunctionCalls(df.graph, df.environment, ctx);
	for(let round = 0; round < rounds; round++) {
		ctx.progress?.(AnalysisPhase.Effects);
		const { environment, grew, escapedNames: roundNames } = Dataflow.sideEffects.propagateTransitive(df.graph, df.environment, ctx, foldedIn, initialState);
		(df as Writable<typeof df>).environment = environment;
		for(const n of roundNames) {
			escapedNames.add(n);
		}
		if(!grew) {
			break;
		}
		updateNestedFunctionCalls(df.graph, df.environment, ctx);
	}
	return escapedNames;
}

function finalizeDataflow<OtherInfo>(df: DataflowInformation, dfData: DataflowProcessorInformation<ParentInformation>, completeAst: NormalizedAst<OtherInfo & ParentInformation>, ctx: FlowrAnalyzerContext): DataflowInformation {
	ctx.progress?.(AnalysisPhase.Linking);
	// resolve linkages and propagate transitive side effects across calls to a fixpoint
	callActiveBindings(df.graph);
	linkInstantiations(df.graph);
	readFramesThroughEnvironment(df.graph);
	df.graph.statementOrder = dfData.statementOrder;
	dropEffectsOnNoEnvironment(df.graph, df.environment, ctx);
	linkCallsOfHandedOnFunctions(df.graph, df.environment, completeAst.idMap);
	/* a read of the options or graphics state nothing set reads the state R starts with, unless a write escaping a call replaces it */
	const [initialState, open] = partitionArray(df.in, r => AmbientStateName.is(r.name));
	const escapedNames = linkCallsWithTheirEffects(df, initialState, ctx);
	const steps: readonly (() => void)[] = [
		() => separateMethodRegistrations(df.graph),
		() => markCallsOfUnknownValues(df.graph, df.environment),
		() => {
			(df as Writable<typeof df>).in = open.concat(openReadsOfCalledFunctions(df.graph));
		},
		// resolve top-level reads that now see the escaped `<<-` definitions folded in above
		() => {
			if(escapedNames.size > 0) {
				reResolveOpenReferences(df.graph, df.environment, [...df.in, ...df.unknownReferences], escapedNames);
			}
		},
		// link on-demand-materialized package exports back to their `library()` loaders
		() => linkMaterializedExportsToLoaders(df.graph, df.environment, ctx),
		() => linkReadsToRemovals(df.graph),
		() => {
			const cleanEnvironment = ctx.env.makeCleanEnv();
			separateClosureInstances(df.graph, name => queryFnProps(name, { environment: cleanEnvironment }));
		},
		() => df.graph.withoutSharedTargetWalks(() => linkPromisesToWritesOfCall(df.graph, ctx)),
		() => linkCodeAfterEffectsOfCalls(df.graph),
		() => linkStateWritesOfForcedPromises(df.graph),
		() => linkUsesOfScopedInstances(df.graph),
		() => settleConditionalWritesOfCalls(df.graph, ctx),
		() => df.graph.withoutSharedTargetWalks(() => FunctionSemantics.call.quoted.finalize(df.graph, df.environment, completeAst.idMap, () => new ControlFlowGraph(df.graph))),
		() => linkLateWarningsAsErrors(df.graph, df.environment, completeAst.idMap),
		() => raiseInCallers(df.graph, ctx),
		() => linkHandlersToSignalSites(df.graph, df.environment, dfData),
		() => orderRaisingBodies(df.graph, completeAst.idMap, ctx, df.environment),
		() => FunctionSemantics.settleJumpsInPromises(df.graph, df.exitPoints, { ctx }),
		() => FunctionSemantics.settleDefinitionsInPromises(df.graph, { ctx }),
		() => linkEnvironmentArgumentsWrittenByCallee(df.graph, df.environment),
		() => linkEnvironmentsHandedToUnseenBodies(df.graph, df.environment),
		() => linkUsesOfHeldEnvironments(df.graph),
		() => resolveLinkToSideEffects(df.graph, ctx),
		() => linkResourceReadersToWriters(df.graph, df.environment, ctx),
		() => linkReadsOfDivertedOutput(df.graph, df.environment),
		() => separateFileWritesPerCall(df.graph, df.environment, ctx)
	];
	for(let done = 0; done < steps.length; done++) {
		ctx.progress?.(AnalysisPhase.Effects, { done, total: steps.length });
		steps[done]();
	}
	df.graph.dropViews();
	return df;
}
