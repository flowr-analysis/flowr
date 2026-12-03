import type { ParentInformation } from '../r-bridge/lang-4.x/ast/model/processing/decorate';
import { RNode } from '../r-bridge/lang-4.x/ast/model/model';
import { NodeId } from '../r-bridge/lang-4.x/ast/model/processing/node-id';
import { type DataflowGraphVertexInfo, DfgVertex } from '../dataflow/graph/vertex';
import { Dataflow } from '../dataflow/graph/df-helper';
import { type Origin, OriginType } from '../dataflow/origin/dfg-get-origin';
import { Identifier } from '../dataflow/environments/identifier';
import { BuiltInProcName } from '../dataflow/environments/built-in-proc-name';
import { RString } from '../r-bridge/lang-4.x/ast/model/nodes/r-string';
import { RSymbol } from '../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import { EmptyArgument, RFunctionCall } from '../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { RArgument } from '../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { RBinaryOp } from '../r-bridge/lang-4.x/ast/model/nodes/r-binary-op';
import type { ControlDependency } from '../dataflow/info';
import { DfEdge, EdgeType } from '../dataflow/graph/edge';
import { CellResource, SymbolKind, variable } from './cell-facts-model';
import { addedColumns } from './frame-columns';
import { boundByCall, boundValue, definedBy, replacedElement } from './dataflow-reads';
import { compactRecord } from '../util/objects';
import type { CellFactsCollector } from './cell-facts-collector';
import type { ColumnTracker } from './column-tracker';

/** A node of the graph that is read or defined, with where the code runs, and the name it reads or defines. */
interface ReadSite {
	readonly id:      NodeId
	readonly vertex:  DataflowGraphVertexInfo
	/** the node the code of the site runs at */
	readonly at:      NodeId
	readonly cell:    number
	readonly name:    string
	readonly node:    RNode<ParentInformation> | undefined
	readonly partial: boolean
	/** whether the definition is of a value a pipe is given (`x |> f() -> y`) */
	readonly piped:   boolean
	readonly call:    boolean
}

/** Whether the definition is an assignment or what one assigns, which flowR knows as a definition of its own. */
function isAssigned(c: CellFactsCollector, id: NodeId): boolean {
	const { graph } = c;
	if(DfgVertex.isVariableDefinition(graph.getVertex(id))) {
		return true;
	}
	return graph.ingoingEdges(id)?.entries().some(([from, e]) => {
		return DfEdge.includesType(e, EdgeType.DefinedBy) && DfgVertex.isVariableDefinition(graph.getVertex(from));
	}) === true;
}

/** Collects the reads of the variables and functions the code of the cells uses, and the effects of the definitions it makes. */
export class ReadCollector {
	private readonly c:       CellFactsCollector;
	private readonly columns: ColumnTracker;

	constructor(collector: CellFactsCollector, columns: ColumnTracker) {
		this.c = collector;
		this.columns = columns;
	}

	/** collects the reads and the definitions of all nodes of the graph, wherever their code runs */
	public collect(): void {
		for(const [id, vertex] of this.c.graph.vertices(true)) {
			for(const at of this.c.runsAt(id)) {
				this.visit(id, vertex, at);
			}
		}
	}

	/** the name a node reads or defines */
	private nameOf(id: NodeId, vertex: DataflowGraphVertexInfo): string | undefined {
		return DfgVertex.isFunctionCall(vertex) ? Identifier.getName(vertex.name) : NodeId.recoverName(id, this.c.ast.idMap);
	}

	/** whether the node reads or defines no name of the code, or one that is not a variable or function the cells could lack */
	private isNoRead(id: NodeId, name: string, node: RNode<ParentInformation> | undefined): boolean {
		return RSymbol.is(node) && Identifier.getNamespace(node.content) !== undefined || this.columns.formulaPronoun(name, id)
			|| Dataflow.isPipePlaceholder(this.c.graph, id) || this.columns.newColumnName(node)
			|| DfgVertex.isUse(this.c.graph.getVertex(id)) && boundByCall(this.c.graph, id);
	}

	/** whether the definition binds a value that is given by a pipe or as an argument (and no replacement) */
	private isPiped(id: NodeId, vertex: DataflowGraphVertexInfo): boolean {
		return DfgVertex.isVariableDefinition(vertex) && this.c.graph.ingoingEdges(id)?.entries().some(([from, e]) => DfEdge.includesType(e, EdgeType.Reads)
			&& DfEdge.includesType(e, EdgeType.Argument) && !this.c.isCall(from, BuiltInProcName.Replacement)) === true;
	}

	/** collects what the node reads and defines, as run at `at` */
	private visit(id: NodeId, vertex: DataflowGraphVertexInfo, at: NodeId): void {
		const { locate, removed, bodies, lookedUp, ast } = this.c;
		const cell = locate.cellOf(at);
		if(cell < 0 || removed.has(id) || bodies.has(id) || lookedUp.has(id) || RArgument.is(ast.idMap.get(id)) && !DfgVertex.isVariableDefinition(vertex)) {
			return;
		}
		const name = this.nameOf(id, vertex);
		const node = ast.idMap.get(id);
		if(name === undefined || this.isNoRead(id, name, node)) {
			return;
		}
		const partial = this.c.partly(id);
		const piped = this.isPiped(id, vertex);
		const site: ReadSite = { id, vertex, at, cell, name, node, partial, piped, call: DfgVertex.isFunctionCall(vertex) };
		if(DfgVertex.isVariableDefinition(vertex)) {
			this.define(site);
			if(!piped && !partial) {
				return;
			}
		}
		this.readName(site);
	}

	/** the effect of a definition binding in the global environment, and the columns it adds to a frame, or the column it adds to an environment */
	private define({ id, at, name, partial, piped }: ReadSite): void {
		const { graph, ast } = this.c;
		if(!this.c.bindsGlobally(id)) {
			const env = this.c.binderOf(id)?.env;
			if(RSymbol.is(env)) {
				this.columns.bindings.push({ at, frame: String(Identifier.getName(env.content)), ops: [{ add: RString.unquote(name) }], keeps: true });
			}
			return;
		}
		const element = partial ? replacedElement(id, ast) : undefined;
		const { kind, fns } = partial
			? { kind: SymbolKind.Any, fns: element === undefined ? [] : boundValue(graph, element.value).fns.map(h => ({ fn: h.fn, at: element.at })) }
			: boundValue(graph, id);
		const value = fns.length === 0 || partial ? undefined : Dataflow.assignedValueOf(id, graph);
		const alias = value === undefined || !DfgVertex.isUse(graph.getVertex(value)) ? undefined : ast.idMap.get(value);
		const types = partial ? undefined : this.c.valueTypes(id);
		const aliased = RSymbol.is(alias) && Identifier.getNamespace(alias.content) === undefined;
		this.c.effect(at, {
			binds: { ...variable(RString.unquote(name), kind), ...types },
			...fns.length > 0 ? { fns } : {},
			...partial ? { part: element?.at ?? true } : {},
			...aliased ? { alias: alias.lexeme } : {}
		});
		const added = addedColumns(id, this.c, partial || piped, this.c.attachedAnywhere);
		this.columns.bindings.push({ at, frame: RString.unquote(name), ...added });
	}

	/** where the origin is attached by (`attach(e)`), the attach, else the origin itself */
	private attachedBy(o: Origin): Origin {
		const by = Dataflow.targetsOf(this.c.graph, o.id, EdgeType.Reads).find(t => this.c.isCall(t, BuiltInProcName.Attach));
		return by === undefined ? o : { type: OriginType.ConstantOrigin, id: by };
	}

	/** the definitions a read may take its value from, leaving out R's own */
	private definitionsRead({ id, partial, piped, call }: ReadSite): Origin[] {
		const { graph, ast } = this.c;
		const reads = partial || piped
			? Dataflow.targetsOf(graph, id, EdgeType.Reads).filter(t => DfgVertex.isVariableDefinition(graph.getVertex(t)) || this.c.isCall(t, BuiltInProcName.Library))
				.map((target): Origin => ({ type: OriginType.ReadVariableOrigin, id: target }))
			: definedBy(graph, id);
		return reads.map(o => this.attachedBy(o))
			.filter(o => !this.c.inFormula(id) || !this.c.isCall(o.id, BuiltInProcName.Library))
			.filter(o => !call || RNode.findEnclosing(o.id, ast.idMap, n => n.info.id === id) === undefined);
	}

	/** Whether the definition happens whenever the code around it runs (that is under the conditions `within`): what `load` binds depends only on the load itself, and the body of a loop that `runsOnce` runs as well. */
	private unconditional(id: NodeId, within: readonly ControlDependency[] = []): boolean {
		const { graph } = this.c;
		return graph.getVertex(id)?.cds?.every(cd => {
			return this.c.isCall(cd.id, BuiltInProcName.Load)
				|| within.some(w => w.id === cd.id && w.when === cd.when)
				|| cd.when === true && this.c.runsOnce(cd.id);
		}) ?? true;
	}

	/** reads the name of the call or use, with the reads of the function it names when an assignment is called as a function (as in the call of the function `<-`), and the effects of what it attaches */
	private readName(site: ReadSite): void {
		const { id, vertex, at, node, partial, piped, call } = site;
		const callee = DfgVertex.isFunctionCall(vertex) ? vertex.name : undefined;
		const assignment = DfgVertex.hasAnyOrigin(vertex, [BuiltInProcName.Assignment, BuiltInProcName.SuperAssignment]);
		const written = RBinaryOp.is(node) ? Identifier.make(node.operator) : RFunctionCall.isNamed(node) ? Identifier.getName(node.functionName.content) : undefined;
		if(call && assignment && written !== undefined && written !== Identifier.getName(callee)) {
			this.c.read({ ...variable(String(written), SymbolKind.Function), id: at, call: true });
		}
		if(!call && !partial && !piped && !DfgVertex.isUse(vertex) || call && (assignment || Identifier.getNamespace(callee) !== undefined)) {
			return;
		}
		const user = this.definitionsRead(site);
		if(call) {
			this.readLookup(site);
			this.c.calls.push(id);
		}
		this.readUse(site, user);
	}

	/** the read of the name a `get("x")` looks up, if the cell does not bind it before */
	private readLookup({ id, vertex, cell }: ReadSite): void {
		const lookup = this.c.lookupOf(id);
		if(lookup === undefined) {
			return;
		}
		const target = DfgVertex.isFunctionCall(vertex) ? vertex.args.find(a => a !== EmptyArgument) : undefined;
		const resolved = target === undefined ? [] : definedBy(this.c.graph, target.nodeId);
		const outside = (o: { id: NodeId }) => this.c.locate.cellOf(o.id) !== cell || this.c.locate.before(o.id, id) > 0;
		if(resolved.length === 0 || this.c.isolated(this.c.envArgOf(id, 1)) || resolved.some(outside)) {
			this.c.read(lookup);
		}
	}

	/** reads the name unless the cell binds it itself before, in which case the binders may only be something other cells attach */
	private readUse(site: ReadSite, user: readonly Origin[]): void {
		const { id, vertex, at, node, partial, call, name } = site;
		const { bodies, locate } = this.c;
		const kind = call ? SymbolKind.Function : this.c.values.has(id) || this.columns.data.has(id) ? SymbolKind.Value : SymbolKind.Any;
		const ownBefore = (o: { id: NodeId }) => locate.cellOf(o.id) === site.cell && (this.c.boundBefore(o.id, at) || this.c.inFrameOf(o.id, id));
		const local = (o: { id: NodeId }) => ownBefore(o) && (vertex.cds !== undefined || this.unconditional(o.id) || this.c.bindsIfMissing(o.id, name));
		const dominates = (o: { id: NodeId }) => local(o) && !bodies.has(o.id) && (this.unconditional(o.id, vertex.cds) || this.c.bindsIfMissing(o.id, name));
		const own = user.filter(o => ownBefore(o) && !bodies.has(o.id) && (!this.c.existsGuarded(o.id, name) || this.c.bindsIfMissing(o.id, name)));
		const openRead = !user.every(local) && !user.some(dominates) || user.length === 0 || this.c.isolated(this.c.envReadBy(id));
		if(!openRead || node === undefined || RFunctionCall.isUnnamed(node)) {
			return;
		}
		const lazy = this.lazyLoads(user);
		this.c.read(compactRecord({
			...variable(name, kind),
			id:      at,
			call,
			data:    this.c.envReadBy(id)?.info.id,
			soft:    this.c.existsGuarded(id, name) || this.c.caught(id) || own.length > 0 ? true as const : undefined,
			changes: partial ? true as const : undefined,
			or:      lazy.length > 0 ? lazy : undefined
		}));
		const assigned = user.some(o => o.type === OriginType.ReadVariableOrigin);
		const attached = assigned ? [] : user.filter(o => !local(o) && !isAssigned(this.c, o.id) && !this.c.isCall(o.id, BuiltInProcName.Library));
		for(const o of attached) {
			this.c.effect(o.id, { binds: { resource: CellResource.Attached, name, kind }, ...this.c.attachedWhen(o.id, name) });
		}
	}

	/** the packages the loads among the definitions bring in, which load lazily the data read */
	private lazyLoads(user: readonly Origin[]) {
		return this.loadsOf(user.map(o => o.id)).flatMap(l => this.c.raw[this.c.locate.cellOf(l)]?.effects
			.flatMap(e => e.at === l && 'binds' in e.effect && e.effect.binds.resource === CellResource.Package ? [e.effect.binds] : []) ?? []);
	}

	/** the calls of `library` the ids are, or the (partial) definitions read from them */
	private loadsOf(ids: readonly NodeId[], seen = new Set<NodeId>()): NodeId[] {
		return ids.filter(id => !seen.has(id) && seen.add(id)).flatMap(id => {
			if(this.c.isCall(id, BuiltInProcName.Library)) {
				return [id];
			}
			return this.c.partly(id) ? this.loadsOf(Dataflow.targetsOf(this.c.graph, id, EdgeType.Reads), seen) : [];
		});
	}
}
