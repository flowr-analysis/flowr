import type { ParentInformation } from '../r-bridge/lang-4.x/ast/model/processing/decorate';
import { RNode } from '../r-bridge/lang-4.x/ast/model/model';
import { NodeId } from '../r-bridge/lang-4.x/ast/model/processing/node-id';
import { DfgVertex } from '../dataflow/graph/vertex';
import { Dataflow } from '../dataflow/graph/df-helper';
import { OriginType } from '../dataflow/origin/dfg-get-origin';
import { Identifier } from '../dataflow/environments/identifier';
import { BuiltInProcName } from '../dataflow/environments/built-in-proc-name';
import { RString } from '../r-bridge/lang-4.x/ast/model/nodes/r-string';
import { RSymbol } from '../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import { RAccess } from '../r-bridge/lang-4.x/ast/model/nodes/r-access';
import { EmptyArgument, RFunctionCall } from '../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { RFunctionDefinition } from '../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';
import { SourceRange } from '../util/range';
import { uniqueArray } from '../util/collections/arrays';
import { DefaultMap } from '../util/collections/defaultmap';
import type { DataflowGraph } from '../dataflow/graph/graph';
import { DfEdge, EdgeType } from '../dataflow/graph/edge';
import { type CellEffect, type CellIndex, CellResource, type HeldFunction, SymbolKind, variable } from './cell-facts-model';
import { doneBefore } from './cell-session';
import { RArgument } from '../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { boundValue, definedBy, elementName } from './dataflow-reads';
import type { CellFactsCollector } from './cell-facts-collector';
import { compactRecord } from '../util/objects';

/** A node a call runs or leaves open, with the definition whose call it runs within (see `CellNeed.of`). */
export interface Target {
	readonly node: NodeId
	readonly of:   NodeId | undefined
}

/** The effect of a cell binding a variable, with where it binds. */
interface BoundVariable {
	readonly at: NodeId
	readonly e:  Extract<CellEffect, { binds: unknown }>
}

/** Whether the body binds what it reads before the read: a global it binds (`b <<- b + 1`) only once the assignment is done. */
function boundBeforeInBody(graph: DataflowGraph, def: NodeId, read: NodeId): boolean {
	const node = graph.idMap?.get(def);
	const assignment = SourceRange.fromNode(node === undefined || graph.idMap === undefined ? undefined : RNode.directParent(node, graph.idMap));
	const at = SourceRange.fromNode(graph.idMap?.get(read));
	return !Dataflow.definedBySuperAssignment(graph, def) || assignment !== undefined && at !== undefined && doneBefore(assignment, at);
}

/** The node naming the function a call calls: the name of a named call, the accessed function of an unnamed one, else the node itself. */
function calledNode(node: RNode<ParentInformation> | undefined) {
	if(RFunctionCall.isNamed(node)) {
		return node.functionName;
	}
	if(RFunctionCall.isUnnamed(node)) {
		return RAccess.is(node.calledFunction) ? node.calledFunction.accessed : undefined;
	}
	return node;
}

/** Whether `id` is a name `rm` is given, which it does not read. */
function removesNamed(graph: DataflowGraph, id: NodeId): boolean {
	return graph.edgesTo(id).entries().some(([from, e]) => {
		return DfEdge.includesType(e, EdgeType.NonStandardEvaluation) && DfgVertex.hasOrigin(graph.getVertex(from), BuiltInProcName.Rm);
	});
}

/** Whether the read `id` is of a promise default of a parameter that the arguments `given` of the call fill. */
function defaulted(graph: DataflowGraph, id: NodeId, given: ReadonlySet<NodeId>): boolean {
	return graph.getVertex(id)?.cds?.some(cd => {
		return cd.byPromise === true && Dataflow.targetsOf(graph, cd.id, EdgeType.DefinedByOnCall).some(t => given.has(t));
	}) === true;
}

/** Whether the name `id` is a parameter of a function around the called one, which the closure finds first (`f` of `threePC <- function(f) function(x) f(x)`). */
function parameterAround(graph: DataflowGraph, id: NodeId, target: NodeId): boolean {
	const idMap = graph.idMap;
	if(idMap === undefined) {
		return false;
	}
	const name = NodeId.recoverBareName(id, idMap);
	for(let around = RNode.strictlyEnclosingFunction(target, idMap); around !== undefined; around = RNode.strictlyEnclosingFunction(around, idMap)) {
		const definition = idMap.get(around);
		if(RFunctionDefinition.is(definition) && definition.parameters.some(p => Identifier.getName(p.name.content) === name)) {
			return true;
		}
	}
	return false;
}

/** Whether the use or call `id` of the body of `fn` reads or calls something the body does not define itself, nor `local` (in `scoped`) the function is made in. */
function leavesOpen(graph: DataflowGraph, scoped: ReadonlySet<NodeId>, id: NodeId, body: { readonly fn: DfgVertexFunction, readonly scope: NodeId, readonly target: NodeId }, given: ReadonlySet<NodeId>): boolean {
	const vertex = graph.getVertex(id);
	const readsName = DfgVertex.isUse(vertex) && !removesNamed(graph, id) && !RArgument.is(graph.idMap?.get(id));
	const callsName = DfgVertex.isFunctionCall(vertex) && Identifier.getNamespace(vertex.name) === undefined;
	if(defaulted(graph, id, given) || !(readsName || callsName) || parameterAround(graph, id, body.target)) {
		return false;
	}
	const inside = (def: NodeId) => body.fn.subflow.graph.has(def)
		|| graph.idMap !== undefined && RNode.findEnclosing(def, graph.idMap, n => n.info.id === body.scope) !== undefined;
	const resolved = definedBy(graph, id);
	return resolved.length === 0 || resolved.some(o => (!inside(o.id) || !boundBeforeInBody(graph, o.id, id)) && !scoped.has(o.id));
}

/** a function definition vertex of the graph */
type DfgVertexFunction = Extract<NonNullable<ReturnType<DataflowGraph['getVertex']>>, { subflow: unknown }>;

/**
 * The reads the functions a call runs leave open, through the functions these call in turn: the reads of their bodies
 * that resolve to nothing of the body itself (which is all a parameter or a local is) nor to what `local` defines (in `scoped`) the function is made in,
 * and the functions it runs, each with the definition whose call it runs within (see `CellNeed.of`).
 */
function openReadsOfCalled(call: NodeId, graph: DataflowGraph, scoped: ReadonlySet<NodeId>, targetsOf: (call: NodeId, of: NodeId | undefined) => readonly Target[]): { reads: Target[], runs: Target[] } {
	const seen = new Set<string>();
	const found: Target[] = [];
	const runs: Target[] = [];
	for(const todo: Target[] = [{ node: call, of: undefined }]; todo.length > 0;) {
		const { node: at, of: from } = todo.pop() as Target;
		const caller = graph.getVertex(at);
		const given = new Set(DfgVertex.isFunctionCall(caller) ? caller.args.flatMap(a => a === EmptyArgument ? [] : [a.nodeId]) : []);
		const hooks = DfgVertex.hasOrigin(caller, BuiltInProcName.RegisterHook) ? [...given].filter(a => DfgVertex.isFunctionDefinition(graph.getVertex(a))) : [];
		for(const { node: target, of } of [...targetsOf(at, from), ...hooks.map((h): Target => ({ node: h, of: from }))]) {
			const fn = graph.getVertex(target);
			if(seen.has(`${target} ${of}`) || !DfgVertex.isFunctionDefinition(fn)) {
				continue;
			}
			seen.add(`${target} ${of}`);
			runs.push({ node: target, of });
			const own = graph.idMap === undefined || graph.idMap.has(target) && !hooks.includes(target);
			const scope = own ? target : RNode.findEnclosing(at, graph.idMap, RFunctionDefinition.is) ?? target;
			for(const id of fn.subflow.graph) {
				if(leavesOpen(graph, scoped, id, { fn, scope, target }, given)) {
					found.push({ node: id, of });
				}
			}
			todo.push(...Dataflow.callsIn(fn, graph).map(([id]): Target => ({ node: id, of })));
		}
	}
	return { reads: found, runs };
}

/**
 * The functions each call of the cells runs: which functions the name of a call (or of a cell variable) holds, the functions
 * a call returns, and the reads, sources, loads, and plots the functions called leave open for the cells calling them.
 */
export class CalledFunctions {
	private readonly c:     CellFactsCollector;
	/** the variables each cell binds, in the order of their code */
	private readonly bound: readonly (readonly BoundVariable[])[];
	/** the function definitions each name may hold */
	public readonly functionsNamed = new DefaultMap<string, Set<NodeId>>(() => new Set());
	/** the elements each function definition is held as in a list, `undefined` for the list itself */
	private readonly elementsOf =    new DefaultMap<NodeId, Set<string | undefined>>(() => new Set());
	private readonly anyNamed =      new Set<NodeId>();
	/** the functions each call of the cells runs, with the definition whose call it runs within */
	public readonly ran =            new Map<NodeId, readonly Target[]>();

	constructor(collector: CellFactsCollector) {
		this.c = collector;
		this.bound = collector.raw.map(r => r.effects
			.flatMap(({ at, effect: e }): BoundVariable[] => 'binds' in e && e.binds.resource === CellResource.Variable ? [{ at, e }] : [])
			.sort((a, b) => collector.locate.before(a.at, b.at)));
	}

	/** finds the functions the names hold, and the functions the calls of the cells run, with the reads they leave open */
	public collect(): void {
		this.collectNamed();
		this.collectReturned();
		this.collectNamed();
		this.functionsNamed.values().forEach(fns => fns.forEach(fn => this.anyNamed.add(fn)));
		for(const id of this.c.calls) {
			this.runCall(id);
		}
	}

	/** which function definitions each name holds, until no binding adds one more */
	private collectNamed(): void {
		for(let grew = true; grew;) {
			grew = false;
			for(const { e } of this.bound.flat()) {
				const into = this.functionsNamed.get(e.binds.name);
				const size = into.size;
				e.fns?.forEach(h => this.elementsOf.get(h.fn).add(h.at));
				[...e.fns?.map(h => h.fn) ?? [], ...e.alias === undefined ? [] : this.functionsNamed.get(e.alias)].forEach(fn => into.add(fn));
				grew ||= into.size > size;
			}
		}
	}

	/** the name a call calls, if the call names a function (`f(x)`, `l$f(x)`, `"f"(x)`) */
	private calledName(call: NodeId): string | undefined {
		const node = this.c.ast.idMap.get(call);
		const fn = calledNode(node);
		if(RSymbol.is(fn) && Identifier.getNamespace(fn.content) === undefined) {
			return String(Identifier.getName(fn.content));
		}
		return RString.is(fn) ? fn.content.str : undefined;
	}

	/** the last binding of the name in the cell before the node, followed through the names it is an alias of */
	private ownBinding(cell: CellIndex, name: string, at: NodeId): BoundVariable | undefined {
		const own = this.bound[cell]?.findLast(b => b.e.binds.name === name && this.c.locate.before(b.at, at) < 0);
		return own?.e.alias === undefined ? own : this.ownBinding(cell, own.e.alias, own.at);
	}

	/** the functions a call (that `top` runs) may call, each with the definition whose call it runs within */
	private targetsOf(top: NodeId, call: NodeId, of: NodeId | undefined): Target[] {
		const { graph, locate, ast } = this.c;
		const name = this.calledName(call);
		const node = ast.idMap.get(call);
		const element = RFunctionCall.isUnnamed(node) ? elementName(node.calledFunction) : undefined;
		const named = this.namedFunctions(name, element);
		const builtIn = Dataflow.origin(graph, call)?.some(o => o.type === OriginType.BuiltInFunctionOrigin);
		const found = builtIn ? Dataflow.calleeIdsOf(graph, call) : Dataflow.callTargetsOf(call, graph);
		const own = name === undefined
			? this.bound[locate.cellOf(top)]?.filter(b => locate.before(b.at, top) < 0) ?? []
			: [this.ownBinding(locate.cellOf(top), name, top)].filter(b => b !== undefined);
		return uniqueArray(name === undefined ? found : [...found, ...named]).flatMap((t): Target[] => {
			if(!named.has(t) || own.some(b => b.e.fns?.some(h => h.fn === t))) {
				return [{ node: t, of }];
			}
			return name !== undefined && own.length > 0 ? [] : [{ node: t, of: t }];
		});
	}

	/** the functions the name holds, or if it is the element of a list, those of the list that hold that element */
	private namedFunctions(name: string | undefined, element: string | undefined): ReadonlySet<NodeId> {
		if(name === undefined) {
			return this.anyNamed;
		} else if(element === undefined) {
			return this.functionsNamed.get(name);
		}
		return new Set(this.functionsNamed.get(name).values().filter(fn => this.elementsOf.get(fn).has(undefined) || this.elementsOf.get(fn).has(element)));
	}

	/** the functions a binding holds as the value a function it calls returns (`g <- make()`) */
	private collectReturned(): void {
		const { graph } = this.c;
		for(const { e } of this.bound.flat()) {
			const value = e.id === undefined ? undefined : Dataflow.assignedValueOf(e.id, graph);
			const name = value === undefined || !DfgVertex.isFunctionCall(graph.getVertex(value)) ? undefined : this.calledName(value);
			if(value === undefined || name === undefined || this.functionsNamed.get(name).size === 0) {
				continue;
			}
			const returned = this.targetsOf(value, value, undefined).flatMap(({ node: t, of }) => {
				const fn = graph.getVertex(t);
				if(!DfgVertex.isFunctionDefinition(fn)) {
					return [];
				}
				return fn.exitPoints.flatMap(p => boundValue(graph, p.nodeId).fns.map(h => of === undefined ? h : { ...h, of }));
			});
			if(returned.length > 0) {
				(e as { fns?: readonly HeldFunction[] }).fns = returned;
			}
		}
	}

	/** whether a function of those the call runs encloses one of the nodes */
	private runsAny(id: NodeId, runs: readonly Target[], inner: readonly NodeId[]): boolean {
		return !this.c.bodies.has(id) && inner.some(s => this.runsWithin(runs, s));
	}

	/** whether the node is within a function of those run */
	private runsWithin(runs: readonly Target[], node: NodeId): boolean {
		return runs.some(({ node: fn }) => RNode.findEnclosing(node, this.c.ast.idMap, n => n.info.id === fn) !== undefined);
	}

	/** the functions a call runs, with what they leave open (reads, sources, loads, and calls into unseen code) as the call's */
	private runCall(id: NodeId): void {
		const { graph, ast, bodies, locate } = this.c;
		const called = openReadsOfCalled(id, graph, this.c.scoped, (call, of) => this.targetsOf(id, call, of));
		this.ran.set(id, called.runs);
		if(this.runsAny(id, called.runs, this.c.sourcesInBodies)) {
			this.c.addSource(id);
		}
		if(!bodies.has(id)) {
			this.c.opaqueInBodies.filter(o => this.runsWithin(called.runs, o)).forEach(inner => this.c.opaque[locate.cellOf(id)]?.push({ at: id, inner }));
		}
		if(this.runsAny(id, called.runs, this.c.loadsInBodies)) {
			this.c.effect(id, { bindsAny: CellResource.Variable });
		}
		for(const { node: open, of } of called.reads) {
			const name = NodeId.recoverBareName(open, ast.idMap);
			const call = DfgVertex.isFunctionCall(graph.getVertex(open));
			const lookup = this.c.lookupOf(open);
			if(lookup !== undefined) {
				this.c.read({ ...lookup, id, deferred: true, ...of === undefined ? {} : { of } });
			}
			if(name !== undefined) {
				const kind = call ? SymbolKind.Function : this.c.values.has(open) ? SymbolKind.Value : SymbolKind.Any;
				this.c.read(compactRecord({
					...variable(name, kind), id, inner: open, call, deferred: true as const, data: this.c.envReadBy(open)?.info.id, of
				}));
			}
		}
	}
}
