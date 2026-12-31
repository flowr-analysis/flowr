import { DefaultMap, getOrSet, memoize } from '../../../../../util/collections/defaultmap';
import { uniqueArray } from '../../../../../util/collections/arrays';
import { RNode } from '../../../../../r-bridge/lang-4.x/ast/model/model';
import { RFunctionCall } from '../../../../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import type { AstIdMap, ParentInformation } from '../../../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import { NodeId } from '../../../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { type BrandedIdentifier, type NodesByName, Identifier } from '../../../../environments/identifier';
import { DfEdge, EdgeType } from '../../../../graph/edge';
import { type DataflowGraph, PendingEdges } from '../../../../graph/graph';
import { type DataflowGraphVertexFunctionDefinition, DfgVertex, VertexType } from '../../../../graph/vertex';
import type { ControlFlowGraph } from '../../../../../control-flow/control-flow-graph';
import { firstOnSomePath, reachableFrom, reachableTo, someAlwaysBefore } from '../../../../../control-flow/happens-before';
import { RSymbol } from '../../../../../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import { RBinaryOp } from '../../../../../r-bridge/lang-4.x/ast/model/nodes/r-binary-op';
import { RUnaryOp } from '../../../../../r-bridge/lang-4.x/ast/model/nodes/r-unary-op';
import { RAccess } from '../../../../../r-bridge/lang-4.x/ast/model/nodes/r-access';
import { RString } from '../../../../../r-bridge/lang-4.x/ast/model/nodes/r-string';
import { getAllLinkedFunctionDefinitions, linkCallToFunctions, memoizeByEdges } from '../../../linker';
import { RFunctionDefinition } from '../../../../../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';
import { BuiltInProcName } from '../../../../environments/built-in-proc-name';
import { MatchArgs } from '../../../../graph/match-args';
import { Dataflow } from '../../../../graph/df-helper';
import { ReachSummaries } from '../../../../../util/fixpoint';
import { BitSet } from '../../../../../util/bits';
import { Monoid } from '../../../../../util/monoid';
import { RoleInParent } from '../../../../../r-bridge/lang-4.x/ast/model/processing/role';

/** The reads that may force the expression, and the control flow deciding what they can see. */
export interface ForceSites {
	readonly cfg:     ControlFlowGraph
	readonly sites:   readonly NodeId[]
	/** the name the deferred expression is bound to, whose binding its own writes replace */
	readonly binding: NodeId
	/** what reaches the sites and what they reach, filled on first use and shared by everyone handed these sites */
	readonly reach?:  {
		before?: ReadonlySet<NodeId>, after?: ReadonlySet<NodeId>, always?: Map<NodeId, boolean>, seen?: WeakMap<NodesByName, Map<BrandedIdentifier, readonly NodeId[]>>, reached?: WeakMap<NodesByName, Map<BrandedIdentifier, readonly NodeId[]>>,
		/** the captures evaluated elsewhere that were linked with these sites already, the same for every call handing one on */
		linked?: Set<NodeId>
		/** the functions run by what these sites force whose free reads are linked already */
		run?:    WeakMap<NodesByName, Set<NodeId>>
		/** the writes linked to the sites already, as many expressions call the functions making them */
		writes?: Set<NodeId>
	}
}

const DelayedAssignFormals = ['x', 'value', 'eval.env', 'assign.env'];

/** Where a name is bound and where it is read, so that a deferred expression can reach either. */
export interface NameIndex {
	readonly definitions: NodesByName
	readonly uses:        NodesByName
	/** the functions each binding may hold, filled on first use by every deferred call meeting it */
	readonly held?:       Map<NodeId, readonly Required<DataflowGraphVertexFunctionDefinition>[]>
	/** what the calls the deferred expressions lead to may run */
	readonly called:      (id: NodeId) => readonly Required<DataflowGraphVertexFunctionDefinition>[]
	readonly bodyOf:      (fn: NodeId) => FunctionBody
}

/** The vertices of `type` by their unquoted name. */
export function verticesByName<Info>(graph: DataflowGraph, type: VertexType, idMap: AstIdMap<Info & ParentInformation>): Map<string, NodeId[]> {
	const named = graph.vertexIdsOfType(type).filter(id => NodeId.recoverName(id, idMap) !== undefined);
	return Map.groupBy(named, id => NodeId.recoverBareName(id, idMap) as string);
}

/** A call or a symbol of a deferred expression, in the order the expression holds them. */
interface Touched {
	readonly call: boolean
	readonly id:   NodeId
	readonly name: BrandedIdentifier
}

/** Per AST, what each deferred expression holds: the syntax does not change, so every link of the same expression shares one walk. */
const touchedCache = new WeakMap<AstIdMap, Map<NodeId, readonly Touched[]>>();

/** The calls and symbols below `expr`, not descending into function definitions, whose bodies run only when called. */
function touchedWithin<Info>(expr: NodeId, idMap: AstIdMap<Info & ParentInformation>): readonly Touched[] {
	return getOrSet(getOrSet(touchedCache, idMap, () => new Map<NodeId, readonly Touched[]>()), expr, () => {
		const touched: Touched[] = [];
		const callees = new Set<NodeId>();
		RNode.visitAst<Info & ParentInformation>(idMap.get(expr), inner => {
			/* a definition only creates its closure, the body runs when it is called and that call carries its effects */
			if(RFunctionDefinition.is(inner)) {
				return true;
			} else if(RFunctionCall.isNamed(inner)) {
				callees.add(inner.functionName.info.id);
				touched.push({ call: true, id: inner.info.id, name: Identifier.getName(inner.functionName.content) });
			} else if(RFunctionCall.is(inner)) {
				/* `(function() y)()` names nothing, but what it runs reads and writes */
				touched.push({ call: true, id: inner.info.id, name: Identifier.getName(Identifier.make('')) });
			} else if(RBinaryOp.is(inner) || RUnaryOp.is(inner) || RAccess.is(inner)) {
				touched.push({ call: true, id: inner.info.id, name: Identifier.getName(Identifier.make(inner.operator)) });
			} else if(RSymbol.is(inner) && !callees.has(inner.info.id)) {
				touched.push({ call: false, id: inner.info.id, name: Identifier.getName(inner.content) });
			} else if(RString.is(inner)) {
				/* `assign("x", 1)` binds what the string names */
				touched.push({ call: false, id: inner.info.id, name: Identifier.getName(Identifier.make(inner.content.str)) });
			}
			return false;
		});
		return touched;
	});
}

/** The names a deferred expression touches, each with the node touching it and whether it is written. */
function namesWithin<Info>(expr: NodeId, graph: DataflowGraph, idMap: AstIdMap<Info & ParentInformation>): readonly (readonly [NodeId, BrandedIdentifier, boolean])[] {
	const names: (readonly [NodeId, BrandedIdentifier, boolean])[] = [];
	for(const { call, id, name } of touchedWithin(expr, idMap)) {
		const vertex = graph.getVertex(id);
		if(call) {
			/* a call reads the function it names, so `eval(quote(f()))` needs the definition of `f` */
			if(DfgVertex.isFunctionCall(vertex)) {
				names.push([id, name, false]);
				for(const def of Dataflow.sourcesOf(graph, id, EdgeType.SideEffectOnCall)) {
					/* a call changing something else (`plot(x)` the device) binds no name */
					const written = DfgVertex.isVariableDefinition(graph.getVertex(def)) ? NodeId.recoverBareName(def, idMap) : undefined;
					if(written !== undefined) {
						names.push([def, written, true]);
					}
				}
			}
		} else if(DfgVertex.isUse(vertex) || DfgVertex.isVariableDefinition(vertex)) {
			names.push([id, name, DfgVertex.isVariableDefinition(vertex)]);
		}
	}
	return names;
}

function calledBy(graph: DataflowGraph, id: NodeId): readonly Required<DataflowGraphVertexFunctionDefinition>[] {
	if(!DfgVertex.isFunctionCall(graph.getVertex(id))) {
		return [];
	}
	const callees = Dataflow.calleeIdsOf(graph, id);
	return [...getAllLinkedFunctionDefinitions(new Set(callees.length > 0 ? callees : Dataflow.nameReadsOf(id, graph)), graph)[0]];
}

/** The calls and uses in the body of a function, which stay the same however they are linked. */
interface FunctionBody {
	readonly calls: readonly NodeId[]
	/** by the name they read */
	readonly uses:  ReadonlyMap<BrandedIdentifier, readonly NodeId[]>
}

function bodyOf(graph: DataflowGraph, fn: NodeId): FunctionBody {
	const vertex = graph.getVertex(fn);
	const within = DfgVertex.isFunctionDefinition(vertex) ? [...vertex.subflow.graph] : [];
	return {
		calls: within.filter(id => DfgVertex.isFunctionCall(graph.getVertex(id))),
		uses:  Map.groupBy(within.filter(id => DfgVertex.isUse(graph.getVertex(id))), id => Identifier.getName(Identifier.make(NodeId.recoverBareName(id, graph.idMap) ?? '')))
	};
}

/** Whether the use in the body of `fn` reads what is bound outside of it. */
function readsFromOutside(graph: DataflowGraph, use: NodeId, fn: NodeId): boolean {
	const body = (graph.getVertex(fn) as DataflowGraphVertexFunctionDefinition).subflow.graph;
	/* asked for many uses, some of which read hundreds of bindings, so stop at the first */
	return !graph.edgesFrom(use).entries().some(([target, edge]) => DfEdge.includesType(edge, EdgeType.Reads) && body.has(target));
}

/** The calls running the closures `id` is in within `owner`, which is where `owner` gets to `id`. */
export function callsRunningClosuresAround(id: NodeId, owner: NodeId | undefined, graph: DataflowGraph, idMap: AstIdMap): NodeId[] {
	const calls: NodeId[] = [];
	let closure = RNode.findEnclosing(id, idMap, RFunctionDefinition.is);
	for(; closure !== undefined && closure !== owner; closure = RNode.strictlyEnclosingFunction(closure, idMap)) {
		calls.push(...Dataflow.sourcesOf(graph, closure, EdgeType.Calls));
	}
	return closure === owner ? calls : [];
}

/** An expression R evaluates at a time we cannot pin down: the body a `delayedAssign` binds, forced at some later read of the name, or a promise a closure carries past the call that created it. */
export const Deferred = {
	/** The `eval.env` a `delayedAssign` is handed. */
	evalEnvOf(this: void, call: RNode<ParentInformation> | undefined): RNode<ParentInformation> | undefined {
		return RFunctionCall.is(call) ? MatchArgs.toNames(call.arguments, DelayedAssignFormals).get('eval.env')?.value : undefined;
	},

	/** Where each name is bound and read, built once and shared by every deferred expression in the graph. */
	indexOf<Info>(this: void, graph: DataflowGraph, idMap: AstIdMap<Info & ParentInformation>): NameIndex {
		const called = memoizeByEdges(graph, call => calledBy(graph, call));
		return {
			definitions: verticesByName(graph, VertexType.VariableDefinition, idMap),
			uses:        verticesByName(graph, VertexType.Use, idMap),
			held:        new Map(),
			called,
			bodyOf:      memoize(fn => bodyOf(graph, fn))
		};
	},

	/** The reads that may be the one forcing `binding`: every read of it that no other read always precedes, since an earlier read would already have forced it and cached the value. */
	forcedAt(this: void, graph: DataflowGraph, binding: NodeId, cfg: ControlFlowGraph, viaClosures = false): readonly NodeId[] {
		const reads = Dataflow.sourcesOf(graph, binding, EdgeType.Reads);
		const readSet = new Set(reads);
		/* a closure reading it and the call of that closure may skip the read, so they never rule out a later force */
		const calls = viaClosures
			? Dataflow.sourcesOf(graph, binding, EdgeType.DefinesOnCall | EdgeType.DefinedByOnCall).filter(r => !readSet.has(r))
			: [];
		/* the reads of a parameter all sit in its function, which is where the walk can stay */
		const parameter = graph.idMap?.get(binding)?.info.parent;
		const owner = graph.getVertex(graph.idMap?.get(parameter ?? '')?.info.parent ?? '');
		if(owner !== undefined && graph.idMap !== undefined) {
			for(const read of reads) {
				calls.push(...callsRunningClosuresAround(read, owner.id, graph, graph.idMap));
			}
		}
		if(reads.length < 2) {
			return reads.concat(calls);
		}
		const first = firstOnSomePath(cfg, readSet, DfgVertex.isFunctionDefinition(owner) && NodeId.normalize(binding) in owner.params ? owner.subflow.graph : undefined);
		return reads.filter(r => first.has(r)).concat(calls);
	},

	/**
	 * The variable definitions an expression, and whatever it calls, reads from outside, as sets that functions calling each other share.
	 * Worked out once per expression and function, as long as the graph gains no reads of variables.
	 */
	definitionsReadBy<Info>(this: void, graph: DataflowGraph, { called, bodyOf }: NameIndex, idMap: AstIdMap<Info & ParentInformation>): (expr: NodeId) => ReadonlySet<ReadonlySet<NodeId>> {
		const definitionsOf = (reads: Iterable<NodeId>) => Iterator.from(reads).flatMap(read => Dataflow.targetsOf(graph, read, EdgeType.Reads)).filter(d => DfgVertex.isVariableDefinition(graph.getVertex(d)));
		const summaries = new ReachSummaries<NodeId, ReadonlySet<NodeId>>(
			fn => new Set(bodyOf(fn).calls.flatMap(called).map(f => f.id)),
			fn => new Set(definitionsOf(bodyOf(fn).uses.values().flatMap(uses => uses).filter(use => readsFromOutside(graph, use, fn)))),
			Monoid.set()
		);
		return memoize(expr => {
			const within = namesWithin(expr, graph, idMap);
			const own = new Set(within.map(([id]) => id));
			return new Set([
				new Set(definitionsOf(within.filter(([, , writes]) => !writes).map(([id]) => id)).filter(d => !own.has(d))),
				...within.flatMap(([id]) => called(id)).map(fn => summaries.of(fn.id))
			]);
		});
	},

	/** A force caches the value, so a later read of it needs an earlier one if a write of what any of the `forced` expressions reads may lie between. */
	keepEarlierForces<Info>(this: void, graph: DataflowGraph, forced: ReadonlySet<NodeId>, { cfg, sites, reach = {} }: ForceSites, readBy: (expr: NodeId) => ReadonlySet<ReadonlySet<NodeId>>, idMap: AstIdMap<Info & ParentInformation>): void {
		if(sites.length < 2) {
			return;
		}
		const read = new Set<NodeId>();
		for(const definitions of new Set(forced.values().flatMap(readBy))) {
			for(const d of definitions) {
				read.add(d);
			}
		}
		/* a write within a callee happens at its call, and one no force precedes or none follows cannot lie between two */
		const writes = [...read].flatMap(d => [d].concat(Dataflow.targetsOf(graph, d, EdgeType.SideEffectOnCall)))
			.filter(w => (reach.before ??= reachableTo(cfg, sites)).has(w) && (reach.after ??= reachableFrom(cfg, sites)).has(w));
		if(writes.length === 0) {
			return;
		}
		const numbers = new Map(writes.map((write, i) => [write, i]));
		const own = (id: NodeId) => {
			const number = numbers.get(id);
			return number === undefined ? undefined : BitSet.of(number);
		};
		const writesAfter = new ReachSummaries<NodeId, BitSet>(id => cfg.successors(id), own, BitSet.monoid);
		const writesBefore = new ReachSummaries<NodeId, BitSet>(id => cfg.predecessors(id), own, BitSet.monoid);
		const later = Map.groupBy(sites, site => writesBefore.of(site));
		for(const [after, earlier] of Map.groupBy(sites, site => writesAfter.of(site))) {
			/* what a read after the writes needs, by the sites that need it as well, which often sit under the same conditions */
			const needed = new DefaultMap<NodeId, Set<NodeId>>(() => new Set());
			for(const site of earlier) {
				needed.get(site).add(site);
				/* a read passed to a call (`if(u) print(x)`) does not carry all its conditions, what encloses it does */
				for(const around of [idMap.get(site), ...RNode.iterateParents(idMap.get(site), idMap)]) {
					for(const { id } of graph.getVertex(around?.info.id ?? site)?.cds ?? []) {
						needed.get(id).add(site);
					}
				}
			}
			for(const site of later.entries().filter(([before]) => (after & before) !== 0n).flatMap(([, sites]) => sites)) {
				for(const [target, by] of needed.entries()) {
					if(by.size > 1 || !by.has(site)) {
						graph.addEdge(site, target, EdgeType.Reads);
					}
				}
			}
		}
	},

	/** Links the writes an expression performs to the uses that may observe them, for a call evaluating the expression at a point control flow can pin down (`eval`). */
	publish<Info>(this: void, graph: DataflowGraph, expr: NodeId, index: NameIndex, idMap: AstIdMap<Info & ParentInformation>, at: NodeId, sites: readonly NodeId[], cfg?: ControlFlowGraph): void {
		const within = namesWithin(expr, graph, idMap);
		const own = new Set(within.map(([id]) => id));
		let reachedFromAt: ReadonlySet<NodeId> | undefined;
		let reachedFromSites: ReadonlySet<NodeId> | undefined;
		for(const [node, name] of within.filter(([, , writes]) => writes)) {
			/* a write leaving the evaluating frame lands whenever a call of the closure evaluating it does */
			const escapes = Dataflow.superAssigns(graph, idMap.get(node)?.info.parent ?? '');
			for(const site of escapes ? sites : []) {
				if(site !== at) {
					graph.addEdge(node, site, EdgeType.SideEffectOnCall);
				}
			}
			for(const use of index.uses.get(name) ?? []) {
				/* only a use the evaluation may reach can see what it wrote */
				const reached = cfg === undefined ? undefined : escapes ? reachedFromSites ??= reachableFrom(cfg, [at, ...sites]) : reachedFromAt ??= reachableFrom(cfg, [at]);
				if(!own.has(use) && (reached === undefined || reached.has(use))) {
					graph.addEdge(use, node, EdgeType.Reads);
				}
			}
		}
	},

	/** Links the expression rooted at `expr` to the bindings it may meet when it is evaluated. */
	link<Info>(this: void, graph: DataflowGraph, expr: NodeId, index: NameIndex, idMap: AstIdMap<Info & ParentInformation>, forces?: ForceSites, inCallerFrame = false): void {
		const within = namesWithin(expr, graph, idMap);
		const own = new Set(within.map(([id]) => id));
		/* one walk per direction answers every candidate, so the sets are built once and only when asked for */
		const reach = forces?.reach ?? {};
		/* a binding matters only if some force can see it (a write within a callee happens at its call), and a use only if some force can reach it */
		const seenByAForce = (definition: NodeId) => forces === undefined
			|| (reach.before ??= reachableTo(forces.cfg, forces.sites)).has(definition)
			|| Dataflow.targetsOf(graph, definition, EdgeType.SideEffectOnCall).some(call => reach.before?.has(call));
		/* the forcing read yields the promise's value, so only reads after it observe what the promise wrote */
		const reachedByAForce = (use: NodeId) => forces === undefined
			|| (!forces.sites.includes(use) && (reach.after ??= reachableFrom(forces.cfg, forces.sites)).has(use));
		/* the bindings of a name some force can see, asked again by every expression these forces evaluate (`eval` deep in a function meets thousands of bindings of `x`) */
		function seenByAForceNamed(name: BrandedIdentifier): readonly NodeId[] {
			const byName = getOrSet(reach.seen ??= new WeakMap(), index.definitions, () => new Map<BrandedIdentifier, readonly NodeId[]>());
			return getOrSet(byName, name, () => (index.definitions.get(name) ?? []).filter(seenByAForce));
		}
		/* the uses of a name some force can reach, asked again by every write of it in what these forces evaluate */
		function reachedByAForceNamed(name: BrandedIdentifier): readonly NodeId[] {
			const byName = getOrSet(reach.reached ??= new WeakMap(), index.uses, () => new Map<BrandedIdentifier, readonly NodeId[]>());
			return getOrSet(byName, name, () => (index.uses.get(name) ?? []).filter(reachedByAForce));
		}
		/* whether some force always happens before `use`, asked again by every write of the bound name */
		let sites: ReadonlySet<NodeId> | undefined;
		function alwaysAfterAForce(use: NodeId): boolean {
			const known = (reach.always ??= new Map<NodeId, boolean>()).get(use);
			if(known !== undefined || forces === undefined) {
				return known ?? false;
			}
			/* one walk back from the use answers it for all sites, a use is never a site itself (see `reachedByAForce`) */
			const always = someAlwaysBefore(forces.cfg, sites ??= new Set(forces.sites), use);
			reach.always.set(use, always);
			return always;
		}
		/* the bindings of a name this expression sees, the same for every read of it here */
		const visible = new Map<BrandedIdentifier, readonly NodeId[]>();
		/* `delayedAssign` names its variable with a string literal */
		const bindingName = forces === undefined ? undefined : NodeId.recoverBareName(forces.binding, idMap) ?? '';
		for(const [node, name, writes] of within) {
			if(writes) {
				/* a write of the bound name replaces the binding, so a read it definitely reaches sees only it */
				const shadows = forces !== undefined && name === bindingName && graph.getVertex(node)?.cds === undefined;
				const linked = reach.writes ??= new Set();
				for(const use of reachedByAForceNamed(name)) {
					if(own.has(use)) {
						continue;
					}
					graph.addEdge(use, node, EdgeType.Reads);
					/* the write only happens because a force runs it, which is linked once however many uses see it */
					for(const site of linked.has(node) ? [] : forces?.sites ?? []) {
						graph.addEdge(node, site, EdgeType.Reads);
					}
					linked.add(node);
					if(shadows && alwaysAfterAForce(use)) {
						graph.removeEdgeType(use, forces.binding, EdgeType.Reads);
					}
				}
			} else {
				const seen = inCallerFrame ? getOrSet(visible, name, () => seenByAForceNamed(name).filter(d => visibleFrom(expr, d, graph, idMap))) : seenByAForceNamed(name);
				for(const definition of seen) {
					graph.addEdge(node, definition, EdgeType.Reads);
				}
				if(forces !== undefined && seen.length > 0 && DfgVertex.isFunctionCall(graph.getVertex(node))) {
					/* a deferred call runs what its name holds at the force, which may be defined after the call was written; every call of the name holds the same */
					linkCallToFunctions(graph, node, functionsHeldBy(seen, graph, index.held), idMap);
				}
			}
		}
		/* the callees read where they are forced too, with what is written until then */
		const run = getOrSet(reach.run ??= new WeakMap(), index.definitions, () => new Set<NodeId>());
		const running = new Set(forces === undefined ? [] : within.flatMap(([node, , writes]) => writes ? [] : index.called(node)).map(f => f.id));
		/* added at the end, as a read linked for one function would else count as bound within the functions around it */
		const reads = new PendingEdges();
		for(const fn of running) {
			if(run.has(fn)) {
				continue;
			}
			run.add(fn);
			const { calls, uses } = index.bodyOf(fn);
			for(const f of calls.flatMap(index.called)) {
				running.add(f.id);
			}
			for(const [name, named] of uses) {
				const definitions = seenByAForceNamed(name).filter(d => visibleFrom(fn, d, graph, idMap));
				for(const use of definitions.length === 0 ? [] : named) {
					for(const definition of readsFromOutside(graph, use, fn) ? definitions : []) {
						reads.add(use, definition, EdgeType.Reads);
					}
				}
			}
		}
		reads.applyTo(graph);
	}
} as const;

/** The functions any of the bindings may hold, each binding walked once per index: deferred calls of one name in many places meet the same bindings. */
export function functionsHeldBy(bindings: readonly NodeId[], graph: DataflowGraph, held: NameIndex['held']): readonly Required<DataflowGraphVertexFunctionDefinition>[] {
	if(held === undefined) {
		return [...getAllLinkedFunctionDefinitions(new Set(bindings), graph)[0]];
	}
	return uniqueArray(bindings.flatMap(binding => getOrSet(held, binding, () => [...getAllLinkedFunctionDefinitions(new Set([binding]), graph)[0]])));
}

/** Whether the binding `definition` lives in a frame `expr` sees: not a parameter or a local binding of a function `expr` is not within. */
function visibleFrom<Info>(expr: NodeId, definition: NodeId, graph: DataflowGraph, idMap: AstIdMap<Info & ParentInformation>): boolean {
	const node = idMap.get(definition);
	const parent = node?.info.parent === undefined ? undefined : idMap.get(node.info.parent);
	const local = node?.info.role === RoleInParent.ParameterName
		|| DfgVertex.hasOrigin(graph.getVertex(parent?.info.id ?? ''), BuiltInProcName.Assignment) && !Dataflow.superAssigns(graph, parent?.info.id ?? '');
	const frame = local ? RNode.findEnclosing(definition, idMap, RFunctionDefinition.is) : undefined;
	return frame === undefined || RNode.findEnclosing(expr, idMap, n => n.info.id === frame) !== undefined;
}
