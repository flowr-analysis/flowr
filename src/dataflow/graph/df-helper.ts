import type { ControlDependency } from '../info';
import { closure } from '../../util/fixpoint';
import { isNotUndefined } from '../../util/assert';
import { DataflowGraph, UnknownSideEffect, type CallQualifier } from './graph';
import { AmbientAccess } from './ambient-access';
import { ControlFlowEdgeTypes, DfEdge, EdgeType } from './edge';
import { emptyGraph } from './dataflowgraph-builder';
import { getOriginInDfg, type Origin, OriginType } from '../origin/dfg-get-origin';
import { getAliasesInDfg } from '../origin/dfg-get-aliases';
import { GraphHelper } from './graph-helper';
import { GraphVisualize } from './graph-visualize';
import { ambientAccessOf, ambientAccessOfFunctions, computeCallGraphSummaries, foldCallGraph, propagateTransitiveSideEffects } from '../internal/process/functions/call/built-in/transitive-side-effects';
import { NodeId } from '../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { DfgVertex, VertexType, type DataflowGraphVertexFunctionCall, type DataflowGraphVertexFunctionDefinition, type DataflowGraphVertexInfo } from './vertex';
import { type BrandedIdentifier, type BrandedNamespace, Identifier } from '../environments/identifier';
import { BuiltInProcName } from '../environments/built-in-proc-name';
import { AttachedBasePackageSet, baseRExportOwner, isBaseRPackage } from '../../util/r-base-packages';
import { getCallables, importOrigin } from '../../project/plugins/file-plugins/files/flowr-namespace-file';
import { DefaultMap, memoize } from '../../util/collections/defaultmap';
import { getAllFunctionCallTargets, type LinkedFunctionResolver } from '../internal/linker';
import { getAllRefsToSymbol } from '../origin/dfg-get-symbol-refs';
import type { ReadOnlyFlowrAnalyzerContext } from '../../project/context/flowr-analyzer-context';
import { attachLibrary, type AttachSpec } from '../internal/process/functions/call/built-in/built-in-library';
import { type Environment, EnvType, REnvironment, type REnvironmentInformation } from '../environments/environment';
import { DepType } from '../../project/sigdb/schema';
import { RArgument } from '../../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { RoleInParent } from '../../r-bridge/lang-4.x/ast/model/processing/role';
import { EmptyArgument, RFunctionCall } from '../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { RPipe } from '../../r-bridge/lang-4.x/ast/model/nodes/r-pipe';
import { RExpressionList } from '../../r-bridge/lang-4.x/ast/model/nodes/r-expression-list';
import { uniqueArray } from '../../util/collections/arrays';
import { PipePlaceholder } from '../environments/pipe-placeholder';
import { metaPackageCore } from '../../project/attached-packages';
import { RNode } from '../../r-bridge/lang-4.x/ast/model/model';
import { RBinaryOp } from '../../r-bridge/lang-4.x/ast/model/nodes/r-binary-op';
import { RFunctionDefinition } from '../../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';
import type { AstIdMap, ParentInformation } from '../../r-bridge/lang-4.x/ast/model/processing/decorate';

/** Copies the unknown side effects and ambient accesses of the selected ids of `graph` to `df`. */
function copySelectedMarks(graph: DataflowGraph, df: DataflowGraph, select: ReadonlySet<NodeId>): DataflowGraph {
	for(const u of graph.unknownSideEffects) {
		const id = UnknownSideEffect.id(u);
		if(select.has(id)) {
			df.markIdForUnknownSideEffects(id, UnknownSideEffect.linkTo(u));
		}
	}
	for(const id of graph.ambientAccessIds()) {
		if(select.has(id)) {
			df.recordAmbientAccess(id, AmbientAccess.names(graph.ambientAccessOf(id) as AmbientAccess));
		}
	}
	return df;
}

/** The edges a provenance follows by default, see {@link Dataflow.provenance}. */
export const ProvenanceEdges = EdgeType.Calls | EdgeType.Reads | EdgeType.Returns | EdgeType.Argument | EdgeType.DefinedBy | EdgeType.DefinedByOnCall;

/**
 * This is the root helper object to work with the {@link DataflowGraph}.
 * @helper dataflow This is the root helper object to work with the DataflowGraph.
 */
export const Dataflow = {
	...GraphHelper,
	name: 'Dataflow',
	/** Maps to the mermaid-centric visualization helper for dataflow graphs and their views */
	get visualize() {
		return GraphVisualize;
	},
	/** Dispatches to helper functions to create new dataflow graphs, e.g. from a pipeline or an empty graph. */
	create: {
		/** Creates an empty dataflow graph with the given id map (or a new one if not provided). */
		empty: emptyGraph
	},
	/** Returns the origin of a vertex in the dataflow graph */
	origin:  getOriginInDfg,
	/** Returns everything that later holds the value of a vertex, see {@link getAliasesInDfg} */
	aliases: getAliasesInDfg,
	/** The qualified identifier of the call with the given id, or `undefined` if it does not resolve to a package export and is not itself already namespaced (with `purrr` loaded, a `map()` call yields `Identifier.make('map', 'purrr')`; an explicit `pkg::fn()` call yields `pkg::fn` unchanged). */
	qualify(this: void, id: NodeId, graph: DataflowGraph, qualifyBaseR = true): Identifier | undefined {
		return graph.qualify(id, qualifyBaseR, resolveQualification);
	},
	/** The qualified name of every call of the graph, `undefined` for the calls that do not qualify. */
	qualifyAll(this: void, graph: DataflowGraph, qualifyBaseR = true): ReadonlyMap<NodeId, Identifier | undefined> {
		return graph.qualifyAll(qualifyBaseR, resolveQualification);
	},
	/** The packages the given nodes call into, as {@link Dataflow.qualify} resolves every call among them. */
	packagesOf(this: void, nodes: Iterable<NodeId>, graph: DataflowGraph, includeBaseR = false): Set<BrandedNamespace> {
		const packages = new Set<BrandedNamespace>();
		for(const id of nodes) {
			if(!DfgVertex.isFunctionCall(graph.getVertex(id))) {
				continue;
			}
			const qualified = Dataflow.qualify(id, graph, includeBaseR);
			const pkg = qualified === undefined ? undefined : Identifier.getNamespace(qualified);
			if(pkg !== undefined && (includeBaseR || !isBaseRPackage(pkg))) {
				packages.add(pkg);
			}
		}
		return packages;
	},
	/**
	 * The function the call `id` calls, found through its origins so shadowing and `pkg::fn` are accounted for:
	 * the built-in it resolves to, or the name it is called by if no code of the analyzed program defines it.
	 * `undefined` if it may reach code of the program.
	 */
	builtInOf(this: void, graph: DataflowGraph, id: NodeId): Identifier | undefined {
		const origins = Dataflow.origin(graph, id) ?? [];
		if(origins.length === 0) {
			const vertex = graph.getVertex(id);
			return DfgVertex.isFunctionCall(vertex) ? vertex.name : undefined;
		}
		const [first] = origins;
		if(first.type !== OriginType.BuiltInFunctionOrigin || !origins.every(o => o.type === OriginType.BuiltInFunctionOrigin && o.fn.name === first.fn.name)) {
			return undefined;
		}
		const name = first.fn.name;
		const pkgFn = typeof name === 'string' ? NodeId.toPkgFn(NodeId.toBuiltIn(name)) : undefined;
		return pkgFn === undefined ? name : Identifier.make(pkgFn[1], pkgFn[0]);
	},
	/** The ids at the far end of the outgoing edges of `node` that carry any of `types` (empty if there are none). */
	targetsOf(this: void, graph: DataflowGraph, node: NodeId, types: EdgeType): NodeId[] {
		const found: NodeId[] = [];
		/* a write escaping into thousands of calls has an edge to each, which only a caller asking for side effects wants to step through */
		for(const [target, edge] of (types & EdgeType.SideEffectOnCall) === 0 ? graph.edgesBeyondSideEffects(node) : graph.edgesFrom(node)) {
			if(DfEdge.includesType(edge, types)) {
				found.push(target);
			}
		}
		return found;
	},
	/** The ids at the near end of the incoming edges of `node` that carry any of `types` (empty if there are none). */
	sourcesOf(this: void, graph: DataflowGraph, node: NodeId, types: EdgeType): NodeId[] {
		const found: NodeId[] = [];
		for(const [source, edge] of graph.edgesTo(node)) {
			if(DfEdge.includesType(edge, types)) {
				found.push(source);
			}
		}
		return found;
	},
	/** Whether there is an edge from `from` to `to` that carries any of `types`. */
	hasEdge(this: void, graph: DataflowGraph, from: NodeId, to: NodeId, types: EdgeType): boolean {
		const edge = graph.edgesFrom(from).get(to);
		return edge !== undefined && DfEdge.includesType(edge, types);
	},
	/** The ids of the function definitions a call is linked to by a {@link EdgeType.Calls} edge (empty if none, e.g. for built-ins). */
	calleeIdsOf(this: void, graph: DataflowGraph, call: NodeId): NodeId[] {
		return Dataflow.targetsOf(graph, call, EdgeType.Calls).filter(t => DfgVertex.isFunctionDefinition(graph.getVertex(t)));
	},
	/** The function definitions (as nodes of the normalized AST) a call is linked to by a {@link EdgeType.Calls} edge, see {@link Dataflow.calleeIdsOf}. */
	calleeDefinitionsOf(this: void, graph: DataflowGraph, call: NodeId): RFunctionDefinition<ParentInformation>[] {
		return Dataflow.calleeIdsOf(graph, call).map(id => graph.idMap?.get(id)).filter(RFunctionDefinition.is);
	},
	/** All known targets of a call, as well as the name sources which define them (empty if there are none). */
	callTargetsOf(this: void, call: NodeId, graph: DataflowGraph, environment?: REnvironmentInformation, resolver?: LinkedFunctionResolver): readonly NodeId[] {
		return getAllFunctionCallTargets(call, graph, environment, resolver);
	},
	/** Whether every function the call may run is a built-in or one the program defines, so that what flowR knows about those functions is all there is to know about the call. */
	callsOnlyKnownFunctions(this: void, call: NodeId, graph: DataflowGraph, environment?: REnvironmentInformation): boolean {
		return Dataflow.callTargetsOf(call, graph, environment).every(t => NodeId.isBuiltIn(t) || DfgVertex.isFunctionDefinition(graph.getVertex(t)));
	},
	/**
	 * The definitions the name of `call` reads, without what else it reads: the methods a built-in runs (`[.cls` for `x[i]`)
	 * and what they return, which say nothing about what the name is bound to.
	 */
	nameReadsOf(this: void, call: NodeId, graph: DataflowGraph, types: EdgeType = EdgeType.Reads): NodeId[] {
		const vertex = graph.getVertex(call);
		const name = DfgVertex.isFunctionCall(vertex) && vertex.name !== undefined ? String(Identifier.getName(vertex.name)) : undefined;
		return Dataflow.targetsOf(graph, call, types).filter(r => name === undefined || NodeId.recoverBareName(r, graph.idMap) === name);
	},
	/** The calls that run the function `definition`, or get it as an argument and may run it, as nothing tells which function they do run. */
	callsThatMayRun(this: void, definition: NodeId, graph: DataflowGraph): ReadonlySet<NodeId> {
		const calls = new Set<NodeId>();
		/* the variables and parameters holding the function, and their uses */
		const holders = new Set([definition]);
		for(const holder of holders) {
			for(const [by, edge] of graph.edgesTo(holder)) {
				const vertex = graph.getVertex(by);
				if(DfgVertex.isFunctionCall(vertex)) {
					if((holder === definition && DfEdge.includesType(edge, EdgeType.Calls)) || (DfEdge.includesType(edge, EdgeType.Argument)
						&& !DfgVertex.hasOrigin(vertex, BuiltInProcName.Assignment) && !DfgVertex.hasOrigin(vertex, BuiltInProcName.Replacement) && Dataflow.calleeIdsOf(graph, by).length === 0)) {
						calls.add(by);
					}
				} else if(DfEdge.includesType(edge, EdgeType.DefinedBy | EdgeType.Reads | EdgeType.DefinedByOnCall) && !DfgVertex.isFunctionDefinition(vertex)) {
					holders.add(by);
				}
			}
		}
		return calls;
	},
	/** The calls within the body of a function definition, id and vertex paired. */
	* callsIn(this: void, definition: DataflowGraphVertexFunctionDefinition, graph: DataflowGraph): Generator<[NodeId, DataflowGraphVertexFunctionCall]> {
		for(const node of definition.subflow.graph) {
			const vertex = graph.getVertex(node);
			if(DfgVertex.isFunctionCall(vertex)) {
				yield [node, vertex];
			}
		}
	},
	/** The value a plain assignment binds to the definition `def`, `undefined` for any other kind of definition (`class(x) <- `, `assign`, a parameter, ...). */
	assignedValueOf(this: void, def: NodeId, graph: DataflowGraph): NodeId | undefined {
		const vertex = graph.getVertex(def);
		/* a parameter may be bound by thousands of calls, so its edges are looked at last */
		return DfgVertex.isVariableDefinition(vertex) && vertex.source?.length === 1
			&& Dataflow.targetsOf(graph, def, EdgeType.DefinedBy).some(t => DfgVertex.hasOrigin(graph.getVertex(t), BuiltInProcName.Assignment)) ? vertex.source[0] : undefined;
	},
	/**
	 * The bindings a read of a variable may take its value from, a replacement (`x[1] <- 2`) followed to the
	 * bindings it changed a copy of. Other vertices a read links to (the calls a `return` or an `if` may tie it to) are none of them.
	 */
	bindingsReadBy(this: void, id: NodeId, graph: DataflowGraph): NodeId[] {
		const bindingsRead = (at: NodeId) => Dataflow.targetsOf(graph, at, EdgeType.Reads).filter(t => DfgVertex.isVariableDefinition(graph.getVertex(t)));
		const isReplacement = (at: NodeId) => graph.idMap?.get(at)?.info.role === RoleInParent.Accessed;
		return [...closure(bindingsRead(id), at => isReplacement(at) ? bindingsRead(at) : [])].filter(at => !isReplacement(at));
	},
	/** The names of the variables the code at `id` reads, in order, each once. */
	variablesReadIn(this: void, id: NodeId, graph: DataflowGraph, idMap: AstIdMap): BrandedIdentifier[] {
		const reads = [...RNode.collectAllIds(idMap.get(id))].filter(u => DfgVertex.isUse(graph.getVertex(u)) && idMap.get(u)?.info.role !== RoleInParent.ArgumentName);
		return uniqueArray(reads.map(u => NodeId.recoverBareName(u, idMap)).filter(isNotUndefined));
	},
	/** The vertices the value at `id` originates from: an argument is followed to its value, a read to the definitions it reads, a definition to what it is defined by (other than the assignment making it) or, for a replacement (`e$f <- v`), to what the variable held before, and with `throughAccess` an access to what it accesses. The vertices looked at are added to `passed`. */
	valueSources(this: void, id: NodeId, graph: DataflowGraph, opts?: { readonly throughAccess?: boolean, readonly budget?: number, readonly stopAt?: (id: NodeId) => boolean, readonly passed?: Set<NodeId> }): NodeId[] | undefined {
		const budget = opts?.budget ?? 256;
		const origins: NodeId[] = [];
		const seen = new Set<NodeId>();
		const todo = [id];
		for(let at = todo.pop(); at !== undefined; at = todo.pop()) {
			if(seen.has(at)) {
				continue;
			} else if(seen.size >= budget) {
				return undefined;
			}
			seen.add(at);
			opts?.passed?.add(at);
			const node = graph.idMap?.get(at);
			const vertex = graph.getVertex(at);
			let next: readonly NodeId[] = [];
			if(opts?.stopAt?.(at)) {
				origins.push(at);
				continue;
			} else if(RArgument.is(node)) {
				next = node.value === undefined ? [] : [node.value.info.id];
			} else if(DfgVertex.isUse(vertex)) {
				next = Dataflow.targetsOf(graph, at, EdgeType.Reads);
			} else if(DfgVertex.isVariableDefinition(vertex) && (vertex.par || node?.info.role === RoleInParent.Accessed)) {
				/* a replacement (`e$f <- v`) rebinds `e` to what it held, changed in part */
				next = Dataflow.targetsOf(graph, at, EdgeType.Reads).filter(t => DfgVertex.isVariableDefinition(graph.getVertex(t)));
			} else if(DfgVertex.isVariableDefinition(vertex)) {
				next = Dataflow.targetsOf(graph, at, EdgeType.DefinedBy).filter(t => !DfgVertex.hasOrigin(graph.getVertex(t), BuiltInProcName.Assignment));
			} else if(opts?.throughAccess && DfgVertex.hasOrigin(vertex, BuiltInProcName.Access) && DfgVertex.isFunctionCall(vertex)) {
				const [accessed] = vertex.args;
				next = accessed === undefined || accessed === EmptyArgument ? [] : [accessed.nodeId];
			}
			if(next.length === 0) {
				origins.push(at);
			} else {
				todo.push(...next);
			}
		}
		return origins;
	},
	/** The uses of the value the `holders` hold, adding new holders but those that do not `pass` it on; own functions count only if `throughReturns` and they have or are handed it. */
	* usesOfValue(this: void, graph: DataflowGraph, holders: Set<NodeId>, throughReturns = true, passes?: (by: NodeId, holder: NodeId) => boolean,
		edgesInto: (holder: NodeId) => Iterable<[NodeId, DfEdge]> = holder => graph.edgesTo(holder)): Generator<[by: NodeId, holder: NodeId, edge: DfEdge]> {
		/* climbing to the function is the expensive part, so it is only asked for where it matters, and once per node */
		const functionOf = memoize((id: NodeId) => graph.idMap && RNode.strictlyEnclosingFunction(id, graph.idMap));
		/* the functions having the value whatever they are called with */
		const having = new Set(Array.from(holders, functionOf));
		/* the calls of the other functions that hand the value back if they are handed it, with the function */
		const waiting = new Map<NodeId, NodeId | undefined>();
		for(const holder of holders) {
			const within = functionOf(holder);
			for(const [by, edge] of edgesInto(holder)) {
				if(passes?.(by, holder) === false) {
					continue;
				}
				const vertex = graph.getVertex(by);
				const returned = DfEdge.includesType(edge, EdgeType.Returns) && functionOf(by) !== within;
				if(returned && !throughReturns) {
					continue;
				} else if(returned && !having.has(within) && !graph.argumentTargetsOf(by).some(a => holders.has(a))) {
					waiting.set(by, within);
					continue;
				}
				if(DfEdge.includesType(edge, DfgVertex.isFunctionCall(vertex) ? EdgeType.Returns : EdgeType.DefinedBy | EdgeType.Reads | EdgeType.DefinedByOnCall)
					|| (DfEdge.includesType(edge, EdgeType.Argument) && (waiting.has(by) || DfgVertex.hasAnyOrigin(vertex, [BuiltInProcName.List, BuiltInProcName.Vector])))) {
					holders.add(by);
					const user = functionOf(by);
					/* a parameter holds it only in the calls handing it over */
					if(user !== within && !having.has(user) && !(DfgVertex.isVariableDefinition(vertex) && DfEdge.includesType(edge, EdgeType.DefinedByOnCall))) {
						having.add(user);
						waiting.entries().filter(([, fn]) => fn === user).forEach(([call]) => holders.add(call));
					}
				} else if(DfEdge.includesType(edge, ~ControlFlowEdgeTypes)) {
					yield [by, holder, edge];
				}
			}
		}
	},
	/** Whatever may hold the value `start` holds, `start` included, see {@link Dataflow.usesOfValue}. */
	holdersOf(this: void, graph: DataflowGraph, start: NodeId): ReadonlySet<NodeId> {
		const holders = new Set([start]);
		/* the uses are of no interest, so the edges which only ever state one are left out */
		Dataflow.usesOfValue(graph, holders, true, undefined, holder => graph.edgesToHolding(holder)).forEach(() => undefined);
		return holders;
	},
	/** Whether the call at `id` binds with `<<-` (or `->>`), be it the assignment itself or a replacement it runs: `x$a <<- v` rebinds `x` in an enclosing frame just like `x <<- v` does. */
	superAssigns(this: void, graph: DataflowGraph, id: NodeId): boolean {
		const vertex = graph.getVertex(id);
		if(DfgVertex.hasOrigin(vertex, BuiltInProcName.SuperAssignment)) {
			return true;
		} else if(!DfgVertex.hasOrigin(vertex, BuiltInProcName.Replacement) || graph.idMap === undefined) {
			return false;
		}
		const assignment = RNode.findEnclosing(id, graph.idMap, RBinaryOp.is);
		const operator = assignment === undefined ? undefined : (graph.idMap.get(assignment) as RBinaryOp | undefined)?.operator;
		return operator === '<<-' || operator === '->>';
	},
	/** Whether only one of the conditions has to hold: past `if(a) if(b) return()` either `a` or `b` was false, although `b` was only asked if `a` was true. */
	needsOnlyOneOf(this: void, conditions: readonly ControlDependency[], graph: DataflowGraph): boolean {
		return conditions.some(({ id }) => graph.getVertex(id)?.cds?.some(around => conditions.some(c => c.id === around.id && c.when !== around.when)));
	},
	/** Whether the definition `def` is made by a super assignment (`v <<- 5`, `v$a <<- 5`), see {@link Dataflow.superAssigns}. */
	definedBySuperAssignment(this: void, graph: DataflowGraph, def: NodeId): boolean {
		return Dataflow.targetsOf(graph, def, EdgeType.DefinedBy).some(t => Dataflow.superAssigns(graph, t));
	},
	/**
	 * Whether the use is the placeholder of a pipe around it, which stands for the value piped in rather than for a variable:
	 * the `.` of magrittr's `ab %>% setdiff(b, .)` or the `_` of `x |> f(y = _)`. The pipe links the placeholder to its left-hand side.
	 */
	isPipePlaceholder(this: void, graph: DataflowGraph, id: NodeId): boolean {
		const idMap = graph.idMap;
		const reads = Dataflow.targetsOf(graph, id, EdgeType.Reads);
		const name = NodeId.recoverBareName(id, idMap);
		if(idMap === undefined || reads.length === 0 || !DfgVertex.isUse(graph.getVertex(id))) {
			return false;
		}
		for(const parent of RNode.iterateParents(idMap.get(id), idMap)) {
			if(RFunctionDefinition.is(parent)) {
				return false;
			} else if(!DfgVertex.hasOrigin(graph.getVertex(parent.info.id), BuiltInProcName.Pipe)) {
				continue;
			}
			/* the placeholder belongs to the first pipe around it */
			const lhs = RFunctionCall.is(parent) ? parent.arguments[0] : RBinaryOp.is(parent) || RPipe.is(parent) ? parent.lhs : undefined;
			const value = RArgument.valueOf(lhs);
			const placeholder = RPipe.is(parent) ? PipePlaceholder.Native : PipePlaceholder.Magrittr;
			return value !== undefined && name === placeholder && reads.includes(value.info.id);
		}
		return false;
	},
	/**
	 * The `source` calls that run the code of the file whose AST root is `root`: flowR links the entry point of sourced code to
	 * the call that sources it, by a reads edge or, if the call may not run, by a control dependency. A file sourced by several
	 * calls has one root per call (its ids carry the place of the call), unless it is a file of the project, which all share.
	 * @example
	 * ```ts
	 * // `source("a.R")` in `main.R`: the root of `a.R` gives the id of that call
	 * Dataflow.sourcingCalls(graph, rootOfA);
	 * ```
	 */
	sourcingCalls(this: void, graph: DataflowGraph, root: RNode<ParentInformation>): NodeId[] {
		const entry = RExpressionList.is(root) ? root.children.find(c => graph.hasVertex(c.info.id)) : undefined;
		const vertex = entry === undefined ? undefined : graph.getVertex(entry.info.id);
		if(entry === undefined || vertex === undefined) {
			return [];
		}
		const candidates = [...Dataflow.targetsOf(graph, entry.info.id, EdgeType.Reads), ...(vertex.cds ?? []).map(cd => cd.id)];
		const outside = (call: NodeId) => graph.idMap === undefined || RNode.findEnclosing(call, graph.idMap, n => n === root) === undefined;
		return uniqueArray(candidates.filter(c => DfgVertex.hasOrigin(graph.getVertex(c), BuiltInProcName.Source) && outside(c)));
	},

	/** Every variable definition of the graph by its unquoted name, in a single pass. */
	definitionsByName(this: void, graph: DataflowGraph): DefaultMap<BrandedIdentifier, NodeId[]> {
		const byName = new DefaultMap<BrandedIdentifier, NodeId[]>(() => []);
		for(const [id] of graph.verticesOfType(VertexType.VariableDefinition)) {
			const name = NodeId.recoverBareName(id, graph.idMap);
			if(name !== undefined) {
				byName.get(name).push(id);
			}
		}
		return byName;
	},
	/** The definitions and references to the symbol with the given id (including itself), or `undefined` if it is no symbol of the graph. */
	refsToSymbol(this: void, graph: DataflowGraph, id: NodeId): NodeId[] | undefined {
		return getAllRefsToSymbol(graph, id);
	},
	/** Interprocedural propagation of escaped side effects (attached packages, `<<-` definitions) to their callers. */
	sideEffects: {
		propagateTransitive:      propagateTransitiveSideEffects,
		callGraphSummaries:       computeCallGraphSummaries,
		foldCallGraph:            foldCallGraph,
		/** What running the given code reads and writes of the global state (pseudo variables like `#option:digits`, see {@link AmbientStateName}), the global variables the functions it calls bind, and its drawing calls (`SemanticCallTag.Graphics`), including what the functions it calls access. */
		ambientAccess:            ambientAccessOf,
		/** {@link Dataflow.sideEffects.ambientAccess} for every function definition when it is called, including what the functions it calls access unless not `transitive`. */
		ambientAccessOfFunctions: ambientAccessOfFunctions,
	},
	/** Only returns the sub-part of the graph that is determined by the given selection. */
	reduceGraph<G extends DataflowGraph>(this: void, graph: G, select: ReadonlySet<NodeId>, includeMissingTargets = false): G {
		const df = new DataflowGraph(graph.idMap);
		const roots = graph.rootIds();
		// if the graph has no root ids all selected vertices are non-root in this case we just break the fdef selection and promote all to root!
		const selectedRoots = roots.intersection(select);
		const forceRoot = selectedRoots.size === 0;
		for(const [id, vtx] of graph.vertices(true)) {
			if(select.has(id)) {
				df.addVertex(
					vtx,
					vtx.environment,
					forceRoot || roots.has(id)
				);
			}
		}

		for(const [from, targets] of graph.edges()) {
			if(!select.has(from)) {
				continue;
			}
			for(const [tar, { types }] of targets.entries()) {
				if(!includeMissingTargets && !select.has(tar)) {
					continue;
				}
				df.addEdge(from, tar, types);
			}
		}
		return copySelectedMarks(graph, df, select) as G;
	},

	/** Equivalent to {@link Dataflow.reduceGraph|`reduceGraph`} followed by {@link DataflowGraph#inverted|inverted()} but in a single pass over the graph, allocating only one intermediate object instead of two. */
	reduceAndInvertGraph<G extends DataflowGraph>(this: void, graph: G, select: ReadonlySet<NodeId>, cleanEnv: REnvironmentInformation): G {
		const df = new DataflowGraph(graph.idMap);
		for(const [id, vtx] of graph.vertices(true)) {
			if(select.has(id)) {
				df.addVertex(vtx, cleanEnv);
			}
		}
		for(const [from, targets] of graph.edges()) {
			if(!select.has(from)) {
				continue;
			}
			for(const [to, { types }] of targets) {
				if(!select.has(to)) {
					continue;
				}
				df.addEdge(to, from, types);
			}
		}
		return copySelectedMarks(graph, df, select) as G;
	},

	/** See {@link DataflowGraph#isQuoted}, which this answers for `graph`. */
	isQuoted(this: void, id: NodeId, graph: DataflowGraph, withOutgoing = false): boolean {
		return graph.isQuoted(id, withOutgoing);
	},
	/** Whether the node or one of its AST ancestors is quoted or evaluated elsewhere (`quote(...)`, a data mask), see {@link DataflowGraph#isQuoted}. */
	isWithinQuoted(this: void, id: NodeId, graph: DataflowGraph): boolean {
		return graph.idMap !== undefined && RNode.findEnclosing(id, graph.idMap, n => graph.isQuoted(n.info.id)) !== undefined;
	},

	/** Given the id of a vertex (usually a variable use), this returns a reachable provenance set by calculating a non-interprocedural and non-context sensitive backward slice, but stopping at the given ids! */
	provenance(this: void, id: NodeId, graph: DataflowGraph, consider?: ReadonlySet<NodeId>, followEdges: number | undefined = ProvenanceEdges): Set<NodeId> {
		return Dataflow.reachable(graph, id, { follow: followEdges, consider, cds: true });
	},
	/** A simple visitor akin to {@link RNode.visitAst} to traverse the dataflow graph starting from the start id and only respecting edge direction. */
	// eslint-disable-next-line @typescript-eslint/no-invalid-void-type -- visitors that only observe return nothing, and we never stop for them
	visitDfg(this: void, graph: DataflowGraph, start: NodeId, onVertex: (vtx: DataflowGraphVertexInfo) => (boolean | void)) {
		Dataflow.reachable(graph, start, { stopAt: id => Boolean(onVertex(graph.getVertex(id) as DataflowGraphVertexInfo)) });
	},
	/** A convenience wrapper for {@link Dataflow.reduceGraph|reducing} the {@link Dataflow.provenance|provenance} of a graph. */
	provenanceGraph(this: void, id: NodeId, graph: DataflowGraph, consider?: ReadonlySet<NodeId>): DataflowGraph {
		return Dataflow.reduceGraph(graph, Dataflow.provenance(id, graph, consider));
	},
	/** What `library(pkg)` does, asked without analyzing any code. */
	library: {
		name:      'library',
		/** The `search()` entries `library(pkg)` adds; see {@link libraryAttachesOf}. */
		attaches:  libraryAttachesOf,
		/** The namespaces `library(pkg)` loads; see {@link libraryLoadsOf}. */
		loads:     libraryLoadsOf,
		/** The environment layers `library(pkg)` adds to the search path; see {@link libraryLayersOf}. */
		layers:    libraryLayersOf,
		/** The exports of `pkg` that re-export another package's function, with that package; see {@link libraryReexportsOf}. */
		reexports: libraryReexportsOf
	}
} as const;

/** both qualifications of a call from a single origin resolution, as the base-R step only adds to what the origins gave */
const resolveQualification: CallQualifier = (graph, id, vertex) => {
	const origins = Dataflow.origin(graph, id);
	const name = DfgVertex.isFunctionCall(vertex) ? vertex.name : undefined;
	const bare = Identifier.toQualified(origins, name, false);
	return [bare, bare ?? Identifier.toQualified(origins, name, true) ?? aliasedBaseR(graph, id, origins)];
};

/** The base-R function an aliased call resolves to when it reaches nothing of the analyzed code, `utils::read.csv` for the `f()` of `f <- read.csv`, which the origins alone cannot tell from a call of the code, as both read the definition of `f`. */
function aliasedBaseR(graph: DataflowGraph, id: NodeId, origins: readonly Origin[] | undefined): Identifier | undefined {
	if(!origins?.some(o => !('proc' in o) && !NodeId.isBuiltIn(o.id)) || Dataflow.targetsOf(graph, id, EdgeType.Calls).some(target => !NodeId.isBuiltIn(target))) {
		return undefined;
	}
	const names = new Set(origins.flatMap(o => 'proc' in o && NodeId.isBuiltIn(o.proc) ? [NodeId.fromBuiltIn(o.proc)] : []));
	const [name] = names;
	const owner = names.size === 1 ? baseRExportOwner(name) : undefined;
	return owner === undefined ? undefined : Identifier.make(name, owner);
}

/** The layers `library(pkg)` puts on an empty search path, innermost first, built by the {@link attachLibrary} the analysis uses: per attached package its namespace (exports) and imports layer, or for an unresolved one what flowR states about it or a bare {@link EnvType.LoadedNamespace}. */
function libraryLayersOf(this: void, ctx: ReadOnlyFlowrAnalyzerContext, pkg: BrandedNamespace, spec?: AttachSpec): readonly Environment[] {
	return [...REnvironment.searchPath(attachLibrary(pkg, ctx.deps.getDependency(pkg), ctx.env.makeCleanEnv(), ctx, spec).current)];
}

/** The `search()` entries `library(pkg)` adds, in `search()` order: `pkg`, its `Depends` and a meta-package's core set, recursively. */
function libraryAttachesOf(this: void, ctx: ReadOnlyFlowrAnalyzerContext, pkg: BrandedNamespace, spec?: AttachSpec): readonly BrandedNamespace[] {
	if(spec?.namespaceOnly) {
		return []; // loading a namespace puts nothing on the search path
	}
	/* a package R attaches on startup is on the search path already, so a `Depends: methods` adds no entry */
	return libraryLayersOf(ctx, pkg, spec).filter(l => l.t !== EnvType.Imports && l.n !== undefined && l.n !== '' && !AttachedBasePackageSet.has(l.n)).map(l => l.n as string);
}

/** The exports of `pkg` it re-exports from another package, mapped to that package (`%>%` of dplyr to `magrittr`). */
function libraryReexportsOf(this: void, ctx: ReadOnlyFlowrAnalyzerContext, pkg: BrandedNamespace): ReadonlyMap<BrandedIdentifier, BrandedNamespace> {
	const ns = ctx.deps.getDependency(pkg)?.namespaceInfo;
	const reexports = new Map<BrandedIdentifier, BrandedNamespace>();
	if(ns === undefined) {
		return reexports;
	}
	for(const fn of getCallables(ns)) {
		const origin = importOrigin(fn, ns);
		if(origin !== undefined) {
			reexports.set(fn, origin);
		}
	}
	return reexports;
}

/** The packages loading `pkg` loads directly: its `Depends` and `Imports`, its `NAMESPACE` imports, and a meta-package's core set. */
function directLoadsOf(ctx: ReadOnlyFlowrAnalyzerContext, pkg: BrandedNamespace): BrandedNamespace[] {
	const db = ctx.deps.signatures();
	const dependency = ctx.deps.getDependency(pkg);
	return [
		...(db.sources().dependencies(pkg, db.versionOf(pkg)) ?? [])
			.filter(d => (d.type === DepType.Depends || d.type === DepType.Imports) && d.name !== 'R').map(d => d.name),
		...dependency?.namespaceInfo?.importedPackages.keys() ?? [],
		...dependency?.dependencies?.map(d => d.name) ?? [],
		...metaPackageCore(pkg, db.versionOf(pkg))
	];
}

/** The namespaces `library(pkg)` loads, `pkg` first: the closure over {@link directLoadsOf} at the versions the analysis assumes. */
function libraryLoadsOf(this: void, ctx: ReadOnlyFlowrAnalyzerContext, pkg: BrandedNamespace): readonly BrandedNamespace[] {
	const loaded = new Set([pkg]);
	for(const p of loaded) {
		for(const d of directLoadsOf(ctx, p)) {
			loaded.add(d);
		}
	}
	return [...loaded];
}
