import type { ParentInformation } from '../r-bridge/lang-4.x/ast/model/processing/decorate';
import { RLoopConstructs, RNode } from '../r-bridge/lang-4.x/ast/model/model';
import { NodeId } from '../r-bridge/lang-4.x/ast/model/processing/node-id';
import { DfgVertex } from '../dataflow/graph/vertex';
import { Dataflow } from '../dataflow/graph/df-helper';
import { OriginType } from '../dataflow/origin/dfg-get-origin';
import { type BrandedNamespace, Identifier, PkgName } from '../dataflow/environments/identifier';
import { builtInLookup } from '../dataflow/environments/query-fn-props';
import { BuiltInProcName } from '../dataflow/environments/built-in-proc-name';
import { RString } from '../r-bridge/lang-4.x/ast/model/nodes/r-string';
import { RSymbol } from '../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import { RAccess } from '../r-bridge/lang-4.x/ast/model/nodes/r-access';
import { EmptyArgument, RFunctionCall } from '../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { RArgument } from '../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { RBinaryOp } from '../r-bridge/lang-4.x/ast/model/nodes/r-binary-op';
import { RPipe } from '../r-bridge/lang-4.x/ast/model/nodes/r-pipe';
import { FunctionArgument } from '../dataflow/graph/graph';
import { DfEdge, EdgeType } from '../dataflow/graph/edge';
import { uniqueArray } from '../util/collections/arrays';
import { getOrSet } from '../util/collections/defaultmap';
import { baseRExportOwner, isBaseRPackage } from '../util/r-base-packages';
import { datasetShape } from '../util/r-datasets';
import { FrameColumnRole, FrameColumns } from '../dataflow/environments/default-builtin-config';
import { type CellEffect, CellResource, type CellSymbol, SymbolKind, column, providedByR, resource, variable } from './cell-facts-model';
import { type ColumnOp, frameColumns, indexedColumns, meetColumns, opColumns, rootData, rootFrame } from './frame-columns';
import type { CellFactsCollector, CellRead } from './cell-facts-collector';

/** What a call does to the columns of the data frame `frame`, where it is done. */
export interface ColumnBinding {
	readonly at:    NodeId
	readonly frame: string
	readonly ops:   readonly ColumnOp[]
	readonly keeps: boolean
}

/** What is known of the columns at a definition, kept while the known bindings stay the same. */
interface KnownColumns {
	readonly bindings: number
	readonly columns:  readonly string[] | undefined
	readonly cutAt:    ReadonlySet<NodeId>
}

/** the names of the arguments that give a call its data (or the environment it works in) */
const DataArguments: readonly string[] = ['data', '.data', 'envir', 'env'];

/**
 * The data frames, data masks, and data tables of a notebook: which names a call evaluates within its data, what columns a
 * frame has when, and the reads and effects on columns (and on the state of fitted models) that follow from these.
 */
export class ColumnTracker {
	private readonly c:       CellFactsCollector;
	/** what is done to the columns of each frame, in the order the calls are found */
	public readonly bindings: ColumnBinding[] = [];
	/** the columns each frame is known to hold or to have held */
	public readonly known = new Map<string, Set<string>>();
	/** the nodes that are data a call takes its names from, or the data of a data mask */
	public readonly data:     ReadonlySet<NodeId | undefined>;
	private readonly dataTableDefs = new Map<NodeId, boolean>();
	private readonly columnMemo = new Map<NodeId, KnownColumns>();
	private cutAt = new Set<NodeId>();
	/** the states a call put the objects of the frames in, by their name (several calls may put a frame in the same one) */
	private readonly objectStates = new Map<string, { readonly frame: string, readonly symbol: CellSymbol }>();

	constructor(collector: CellFactsCollector) {
		this.c = collector;
		this.data = this.collectData();
		this.bindRemovedNames();
	}

	/** the nodes that are the data of a call or of a data mask, or the object an access indexes */
	private collectData(): ReadonlySet<NodeId | undefined> {
		const { graph, ast } = this.c;
		const roles = [FrameColumnRole.TakesData, FrameColumnRole.AddsNamed, FrameColumnRole.Joins];
		return new Set(graph.vertices(true).flatMap(([id, vertex]) => {
			const fn = DfgVertex.isFunctionCall(vertex) ? this.c.calledFunction(id) : undefined;
			const first = DfgVertex.isFunctionCall(vertex) && FrameColumns.playsAny(fn, roles) ? vertex.args.find(FunctionArgument.isPositional) : undefined;
			if(first !== undefined) {
				return [first.nodeId];
			}
			const node = ast.idMap.get(id);
			const parent = node === undefined ? undefined : RNode.directParent(node, ast.idMap);
			if(this.masked(id)) {
				return [this.dataOf(id)?.info.id];
			}
			return RAccess.is(parent) && parent.accessed === node ? [id] : [];
		}));
	}

	/** the removal of a name from an environment (`rm(x, envir = e)`) as one that drops a column of the frame */
	private bindRemovedNames(): void {
		for(const [id, vertex] of this.c.topCalls(BuiltInProcName.Rm)) {
			const env = this.c.envArgOf(id);
			if(!RSymbol.is(env)) {
				continue;
			}
			for(const arg of vertex.args.filter(FunctionArgument.isPositional)) {
				const dropped = RString.unquote(NodeId.recoverName(arg.nodeId, this.c.ast.idMap) ?? '');
				this.bindings.push({ at: id, frame: String(Identifier.getName(env.content)), ops: [{ drop: dropped }], keeps: true });
			}
		}
	}

	/** whether the definition binds a data.table: what a function of data.table made, kept through changing part of it (`dt$grp <- 1`) or binding it anew; once per definition, a definition being asked already counting as none */
	private bindsDataTable(def: NodeId): boolean {
		const known = this.dataTableDefs.get(def);
		if(known !== undefined) {
			return known;
		}
		this.dataTableDefs.set(def, false);
		const { ast, graph } = this.c;
		const node = ast.idMap.get(def);
		const assignment = node === undefined ? undefined : RNode.directParent(node, ast.idMap);
		const value = RBinaryOp.is(assignment) && assignment.lhs === node ? assignment.rhs : undefined;
		const fn = RFunctionCall.is(value) ? this.c.calledFunction(value.info.id) : undefined;
		const madeByDataTable = fn !== undefined && Identifier.getNamespace(fn) === 'data.table';
		const result = madeByDataTable || RSymbol.is(value) && this.holdsDataTable(value)
			|| Dataflow.targetsOf(graph, def, EdgeType.Reads).some(t => DfgVertex.isVariableDefinition(graph.getVertex(t)) && this.bindsDataTable(t));
		this.dataTableDefs.set(def, result);
		return result;
	}

	/** whether the symbol reads a data.table */
	private holdsDataTable(symbol: RNode<ParentInformation>): boolean {
		return RSymbol.is(symbol) && (Dataflow.origin(this.c.graph, symbol.info.id) ?? [])
			.some(o => o.type === OriginType.ReadVariableOrigin && this.bindsDataTable(o.id));
	}

	/** whether the node is in the index of `dt[i, j]` of a data.table, which data.table evaluates within the table */
	private inDataTableIndex(id: NodeId): boolean {
		let node = this.c.ast.idMap.get(id);
		for(const parent of RNode.iterateParents(node, this.c.ast.idMap)) {
			if(RAccess.is(parent) && parent.operator === '[' && parent.accessed !== node && this.holdsDataTable(parent.accessed)) {
				return true;
			}
			node = parent;
		}
		return false;
	}

	/** whether a call that is not a loop quotes the node, which a loop does as well (`for (i in x) f(i)`) but runs it in the environment it is in, which is no data mask */
	private quotedByCall(id: NodeId): boolean {
		return this.c.graph.edgesTo(id).entries().some(([from, e]) => DfEdge.includesType(e, EdgeType.NonStandardEvaluation)
			&& DfgVertex.isFunctionCall(this.c.graph.getVertex(from)) && !RLoopConstructs.is(this.c.ast.idMap.get(from)));
	}

	/** whether the node reads a name of the data around it */
	private readsDataOf(id: NodeId): boolean {
		const targets = Dataflow.targetsOf(this.c.graph, id, EdgeType.Reads);
		const data = targets.length === 0 ? undefined : this.dataOf(id);
		return data !== undefined && targets.some(t => t === data.info.id || t === data.info.parent);
	}

	/** whether the node is evaluated within data (a data mask, or the index of a data.table) */
	public masked(id: NodeId): boolean {
		return this.inDataTableIndex(id) || this.quotedByCall(id) || this.readsDataOf(id);
	}

	/** whether the call evaluates the node within its data */
	private maskedBy(call: NodeId, id: NodeId): boolean {
		const edge = this.c.graph.edgesTo(id).get(call);
		return edge !== undefined && DfEdge.includesType(edge, EdgeType.NonStandardEvaluation);
	}

	/** the data a node is evaluated within: that given as `data`, or piped in, or the first argument of the call around it */
	public dataOf(id: NodeId): RNode<ParentInformation> | undefined {
		let from = this.c.ast.idMap.get(id);
		for(const at of RNode.iterateParents(from, this.c.ast.idMap)) {
			const found = RFunctionCall.is(at) && from !== undefined ? this.dataOfCall(at, from, id) : undefined;
			if(found !== undefined) {
				return found;
			}
			from = at;
		}
		return undefined;
	}

	/** the data the call gives the node `id` below its argument `from` */
	private dataOfCall(at: RFunctionCall<ParentInformation>, from: RNode<ParentInformation>, id: NodeId): RNode<ParentInformation> | undefined {
		const args = at.arguments.flatMap(a => a === EmptyArgument || a === from ? [] : [a]);
		const named = args.find(a => a.name !== undefined && DataArguments.includes(String(Identifier.getName(a.name.content))));
		if(named !== undefined && !(RSymbol.is(named.value) && named.value.lexeme === '.')) {
			return named.value;
		}
		const piped = this.pipedInto(at);
		if(piped !== undefined) {
			return piped;
		}
		const first = at.arguments[0] === from && !this.c.inFormula(id) ? undefined : args.find(a => a.name === undefined);
		return first?.value !== undefined && !this.maskedBy(at.info.id, first.value.info.id) ? first.value : undefined;
	}

	/** what is piped into the call (`d |> f()`, `d %>% f()`) */
	private pipedInto(call: RFunctionCall<ParentInformation>): RNode<ParentInformation> | undefined {
		const pipe = RNode.directParent(call, this.c.ast.idMap);
		if(!(RPipe.is(pipe) || RBinaryOp.is(pipe) && pipe.operator === '%>%') || pipe.rhs !== call) {
			return undefined;
		}
		return RArgument.is(pipe.lhs) ? pipe.lhs.value : pipe.lhs;
	}

	/** whether the name is a pronoun of a formula (`.`, `.x`, `..1`) */
	public formulaPronoun(name: string, id: NodeId): boolean {
		return /^\.([xy]|\.\d+)?$/.test(name) && this.c.inFormula(id);
	}

	/** whether the name is the variable `curve(sin(x))` evaluates its expression for, which it binds to `x` (or to what `xname` names) itself */
	public curveVariable(name: string, id: NodeId): boolean {
		let node = this.c.ast.idMap.get(id);
		for(const parent of RNode.iterateParents(node, this.c.ast.idMap)) {
			const fn = RFunctionCall.is(parent) ? this.c.calledFunction(parent.info.id) : undefined;
			if(RFunctionCall.is(parent) && fn !== undefined && Identifier.matches(fn, Identifier.make('curve', PkgName.Graphics))) {
				const args = parent.arguments.flatMap(a => a === EmptyArgument ? [] : [a]);
				const named = (formal: string) => args.find(a => a.name !== undefined && Identifier.getName(a.name.content) === formal);
				const expr = named('expr') ?? args.find(a => a.name === undefined);
				const xname = RArgument.valueOf(named('xname'));
				return expr === node && name === (RString.is(xname) ? xname.content.str : 'x');
			}
			node = parent;
		}
		return false;
	}

	/** whether the node is the name of a column a call makes (`gather(d, key = variable)`), which is no read */
	public newColumnName(node: RNode<ParentInformation> | undefined): boolean {
		const { ast, graph } = this.c;
		const arg = RSymbol.is(node) ? RNode.directParent(node, ast.idMap) : undefined;
		const call = RArgument.is(arg) ? RNode.directParent(arg, ast.idMap) : undefined;
		const fn = RFunctionCall.is(call) ? this.c.calledFunction(call.info.id) : undefined;
		const formals = FrameColumns.newColumnFormals(fn);
		if(formals === undefined || !RArgument.is(arg) || !RFunctionCall.is(call)) {
			return false;
		}
		const named = arg.name === undefined ? undefined : String(Identifier.getName(arg.name.content));
		/* the dataflow gives a piped call its data as the first argument */
		const vertex = graph.getVertex(call.info.id);
		const isArg = (a: FunctionArgument & { nodeId: NodeId }) => a.nodeId === arg.info.id || a.nodeId === arg.value?.info.id;
		const at = DfgVertex.isFunctionCall(vertex) ? vertex.args.filter(FunctionArgument.isPositional).findIndex(isArg) : -1;
		return formals.some(f => named === f.name || named === undefined && at === f.position);
	}

	/** the columns of the data the node holds, if known */
	public madeColumns(node: RNode<ParentInformation> | undefined, seen: ReadonlySet<NodeId> = new Set()): readonly string[] | undefined {
		if(RSymbol.is(node)) {
			const origins = Dataflow.origin(this.c.graph, node.info.id) ?? [];
			if(origins.length === 0) {
				return datasetShape(Identifier.getName(node.content))?.columns;
			}
			return meetColumns(origins.map(o => o.type === OriginType.ReadVariableOrigin ? this.columnsAt(o.id, seen) : undefined));
		}
		if(RFunctionCall.is(node) && this.c.isCall(node.info.id, BuiltInProcName.NewEnv)) {
			return [];
		}
		return frameColumns(node, RFunctionCall.is(node) ? this.c.calledFunction(node.info.id) : undefined);
	}

	/**
	 * the columns at a definition, kept while the known bindings stay the same: an answer that cut a cycle short at some
	 * definitions on the path holds wherever those definitions are on the path again (the same on every such path)
	 */
	private columnsAt(def: NodeId, seen: ReadonlySet<NodeId>): readonly string[] | undefined {
		if(seen.has(def)) {
			this.cutAt.add(def);
			return undefined;
		}
		const known = this.columnMemo.get(def);
		if(known !== undefined && known.bindings === this.bindings.length && [...known.cutAt].every(c => seen.has(c))) {
			known.cutAt.forEach(c => this.cutAt.add(c));
			return known.columns;
		}
		const outer = this.cutAt;
		this.cutAt = new Set();
		const columns = this.columnsAtOnce(def, seen);
		this.cutAt.delete(def);
		this.columnMemo.set(def, { bindings: this.bindings.length, columns, cutAt: this.cutAt });
		this.cutAt.forEach(c => outer.add(c));
		this.cutAt = outer;
		return columns;
	}

	/** the columns at a definition, without asking the memo for it */
	private columnsAtOnce(def: NodeId, seen: ReadonlySet<NodeId>): readonly string[] | undefined {
		const { ast, graph } = this.c;
		const path = new Set(seen).add(def);
		const target = ast.idMap.get(def);
		const assignment = target === undefined ? undefined : RNode.directParent(target, ast.idMap);
		const binding = this.bindings.find(b => b.at === def && b.frame === RString.unquote(NodeId.recoverName(def, ast.idMap) ?? ''));
		const assigned = RBinaryOp.is(assignment) && assignment.lhs.info.id === def && this.c.isCall(assignment.info.id, BuiltInProcName.Assignment);
		const from = assigned ? this.madeColumns(binding?.keeps === true ? rootData(assignment.rhs) : assignment.rhs, path)
			: meetColumns(Dataflow.targetsOf(graph, def, EdgeType.Reads)
				.filter(t => DfgVertex.isVariableDefinition(graph.getVertex(t)))
				.map(t => this.columnsAt(t, path)));
		return (binding?.ops ?? []).reduce<readonly string[] | undefined>((have, o) => this.applyOp(have, o), from);
	}

	/** the columns after the operation, given those before */
	private applyOp(have: readonly string[] | undefined, o: ColumnOp): readonly string[] | undefined {
		if('any' in o) {
			return undefined;
		} else if('keep' in o) {
			return o.keep;
		} else if(have === undefined) {
			return undefined;
		}
		return 'add' in o ? uniqueArray([...have, o.add]) : have.filter(c => c !== o.drop);
	}

	/** the reads of the columns an index with names reads (`d[, "b"]`) */
	public readIndexedColumns(): void {
		for(const [id] of this.c.topCalls(BuiltInProcName.Access)) {
			const node = this.c.ast.idMap.get(id);
			if(!RAccess.is(node) || node.operator !== '[' || !RSymbol.is(node.accessed)) {
				continue;
			}
			const { names, rows } = indexedColumns(node);
			for(const name of rows && names.length < 2 ? [] : names) {
				this.c.read({ ...variable(name, SymbolKind.Value), id, call: false, data: node.accessed.info.id, column: true });
			}
		}
	}

	/** the reads and effects on the state an object of a function with a stated object state has (`needs`, `sets`), and its removal with the frame */
	public trackObjectStates(): void {
		const builtIns = builtInLookup(this.c.ctx);
		for(const [id, vertex] of this.c.topCalls()) {
			const stated = builtIns(this.c.qualified.get(id) ?? vertex.name)?.objectState
				?? this.c.attachedAnywhere.values()
					.map(p => builtIns(Identifier.make(Identifier.getName(vertex.name), p as BrandedNamespace))?.objectState)
					.find(s => s !== undefined);
			const first = vertex.args.find(a => a !== EmptyArgument);
			const object = stated === undefined || first === undefined ? undefined : RArgument.valueOf(this.c.ast.idMap.get(first.nodeId));
			if(stated === undefined || !RSymbol.is(object)) {
				continue;
			}
			const frame = String(Identifier.getName(object.content));
			const state = (name: string) => {
				const symbol = resource(CellResource.ObjectState, `${frame}#${name}`);
				this.objectStates.set(symbol.name, { frame, symbol });
				return symbol;
			};
			if(stated.needs !== undefined) {
				this.c.read({ ...state(stated.needs), id, call: false });
			}
			if(stated.sets !== undefined) {
				this.c.effect(id, { binds: state(stated.sets) });
			}
		}
		for(const { at, frame } of this.bindings.filter(b => !b.keeps)) {
			this.objectStates.values().filter(s => s.frame === frame)
				.forEach(s => this.c.effect(at, { removes: s.symbol }));
		}
	}

	/** the names of the terms of the formula the model a definition binds is fitted with, if known */
	private termsOf(def: NodeId): readonly string[] | undefined {
		const { ast } = this.c;
		const target = ast.idMap.get(def);
		const assignment = target === undefined ? undefined : RNode.directParent(target, ast.idMap);
		const fit = RBinaryOp.is(assignment) && assignment.lhs.info.id === def ? assignment.rhs : undefined;
		const fn = RFunctionCall.is(fit) ? this.c.calledFunction(fit.info.id) : undefined;
		const formula = FrameColumns.plays(fn, FrameColumnRole.FitsFormula) && RFunctionCall.is(fit)
			? RArgument.valueOf(fit.arguments
				.flatMap(a => a === EmptyArgument ? [] : [a])
				.find(a => a.name === undefined || Identifier.getName(a.name.content) === 'formula'))
			: undefined;
		if(!RBinaryOp.is(formula) || formula.operator !== '~') {
			return undefined;
		}
		const symbols = [...RNode.collectAllIds(formula.rhs)].map(id => ast.idMap.get(id))
			.filter(n => RSymbol.is(n) && !RFunctionCall.isNamed(RNode.directParent(n, ast.idMap)));
		return symbols.some(n => RSymbol.is(n) && n.lexeme === '.') ? undefined : symbols.flatMap(n => RSymbol.is(n) ? [n.lexeme] : []);
	}

	/** whether some cell binds the name, or R does */
	private boundAnywhere(name: string): boolean {
		const bindsName = (e: CellEffect) => 'bindsAny' in e || 'binds' in e && e.binds.name === name;
		return providedByR(name, SymbolKind.Value) || this.c.raw.some(r => r.effects.some(e => bindsName(e.effect)));
	}

	/** whether the model a definition binds is fitted with terms the new data (the columns) holds */
	private fits(def: NodeId, columns: readonly string[]): boolean {
		return this.termsOf(def)?.every(t => columns.includes(t) || this.boundAnywhere(t)) ?? true;
	}

	/** the reads and effects of the state of a model predicting on new data: its terms must be in the data it was fitted with */
	public trackPredictions(): void {
		for(const [id] of this.c.topCalls()) {
			const fn = this.c.calledFunction(id);
			const node = this.c.ast.idMap.get(id);
			if(!FrameColumns.plays(fn, FrameColumnRole.Predicts) || !RFunctionCall.is(node)) {
				continue;
			}
			const args = node.arguments.flatMap(a => a === EmptyArgument ? [] : [a]);
			const positional = args.filter(a => a.name === undefined);
			const model = RArgument.valueOf(positional[0]);
			const newdata = args.find(a => a.name !== undefined && Identifier.getName(a.name.content) === 'newdata') ?? positional[1];
			const columns = this.madeColumns(RArgument.valueOf(newdata)) ?? [];
			const fitted = RSymbol.is(model) ? this.bindings.filter(b => b.frame === Identifier.getName(model.content) && !b.keeps) : [];
			if(!RSymbol.is(model) || columns.length === 0 || fitted.every(b => this.fits(b.at, columns))) {
				continue;
			}
			const state = resource(CellResource.ObjectState, `${Identifier.getName(model.content)}#fits:${columns.join(',')}`);
			this.c.read({ ...state, id, call: false });
			fitted.forEach(b => this.c.effect(b.at, this.fits(b.at, columns) ? { binds: state } : { removes: state }));
		}
	}

	/** the node the data of a read is: that it names, or that around its node */
	public dataRead(r: Pick<CellRead, 'id' | 'data'>): RNode<ParentInformation> | undefined {
		return r.data === undefined ? this.dataOf(r.id) : this.c.ast.idMap.get(r.data);
	}

	/** the columns known for the frame, or none yet for a frame the node is masked by, if the frame has bindings */
	private knownFor(frame: string, id: NodeId): Set<string> | undefined {
		const known = this.known.get(frame);
		if(known !== undefined) {
			return known;
		}
		return this.masked(id) && this.bindings.some(b => b.frame === frame) ? this.known.set(frame, new Set()).get(frame) : undefined;
	}

	/** whether a call adds the column to the frame */
	private added(frame: string, name: string): boolean {
		return this.bindings.some(b => b.frame === frame && b.ops.some(o => 'add' in o && o.add === name));
	}

	/** the effects of what the calls do to the columns of the frames: the columns they bind, and those they remove */
	public trackColumnEffects(): void {
		this.bindings.forEach(({ frame, ops }) => ops.forEach(o => opColumns(o).forEach(c => getOrSet(this.known, frame, () => new Set()).add(c))));
		this.c.raw.flatMap(r => r.reads).filter(r => !r.call).forEach(r => {
			this.knownFor(rootFrame(this.dataRead(r)) ?? '', r.id)?.add(r.name);
		});
		for(const binding of this.bindings.filter(b => this.known.has(b.frame))) {
			this.bindColumnEffects(binding);
		}
	}

	/** the effects of one binding on the columns of its frame */
	private bindColumnEffects({ at, frame, ops, keeps }: ColumnBinding): void {
		const all = [...this.known.get(frame) ?? []];
		const removes = (names: readonly string[]) => names.forEach(c => [column(frame, c), column(frame, c, true)].forEach(s => this.c.effect(at, { removes: s })));
		for(const o of keeps ? ops : [{ keep: [] }, { any: true } as const, ...ops]) {
			if('any' in o) {
				all.forEach(c => this.c.effect(at, { binds: column(frame, c, true) }));
				continue;
			}
			removes('add' in o ? [] : 'drop' in o ? [o.drop] : all.filter(c => !o.keep.includes(c)));
			('drop' in o ? [] : opColumns(o)).forEach(c => this.c.effect(at, { binds: column(frame, c) }));
		}
	}

	/** the column symbols a read of a name of the data may be satisfied by, once calls added or dropped columns */
	public columnRead({ name, ...r }: Pick<CellRead, 'id' | 'data' | 'name'>): readonly CellSymbol[] {
		const data = this.dataRead(r);
		const frame = RSymbol.is(data) ? data.lexeme : undefined;
		const changes = (does: (o: ColumnOp) => boolean) => this.bindings.some(b => b.frame === frame && b.ops.some(does));
		const drops = changes(o => 'any' in o || 'drop' in o && o.drop === name || 'keep' in o && !o.keep.includes(name));
		/* the dot within a masked call is the value a function is applied to (`funs(sum(is.na(.)))`, `~ mean(.)`), not a column */
		if(frame === undefined || !this.known.has(frame) || name === '.') {
			return [];
		} else if(this.added(frame, name) && !changes(o => 'any' in o)) {
			return [column(frame, name)];
		}
		return drops ? [column(frame, name), column(frame, name, true)] : [];
	}

	/** the package whose function masks the node as its data mask, where R has a function of that name too (`filter` of dplyr and of stats) */
	public maskingPackage(id: NodeId): string | undefined {
		return this.c.graph.edgesTo(id).entries().flatMap(([from, e]) => {
			const fn = DfEdge.includesType(e, EdgeType.NonStandardEvaluation) ? this.c.qualified.get(from) : undefined;
			const ns = fn === undefined ? undefined : Identifier.getNamespace(fn);
			return fn !== undefined && ns !== undefined && !isBaseRPackage(String(ns)) && baseRExportOwner(Identifier.getName(fn)) !== undefined ? [String(ns)] : [];
		}).toArray()[0];
	}

	/** whether the name is a column of the data the node is evaluated within, which no call added or dropped */
	public inData(id: NodeId, name: string): boolean {
		return this.masked(id) && this.madeColumns(this.dataOf(id))?.includes(name) === true && this.columnRead({ id, name }).length === 0;
	}

	/** whether the read may be of a column of its data */
	public mayBeColumn(r: Pick<CellRead, 'id' | 'data' | 'name'>): boolean {
		const data = this.dataRead(r);
		return (this.masked(r.id) || this.c.inFormula(r.id) && data !== undefined) && this.madeColumns(data)?.includes(r.name) !== false;
	}

	/** whether a call of the frame functions made the column before the node, in an argument before it (`mutate(d, a = 1, b = a)`) */
	public madeBefore(id: NodeId, name: string): boolean {
		let node = this.c.ast.idMap.get(id);
		for(const parent of RNode.iterateParents(node, this.c.ast.idMap)) {
			if(RFunctionCall.is(parent) && node !== undefined) {
				const at = (parent.arguments as readonly unknown[]).indexOf(node);
				const fn = this.c.calledFunction(parent.info.id);
				const named = (a: typeof parent.arguments[number]) => a !== EmptyArgument && a.name !== undefined && Identifier.getName(a.name.content) === name;
				if(at > 0 && FrameColumns.plays(fn, FrameColumnRole.AddsNamed) && parent.arguments.slice(0, at).some(named)) {
					return true;
				}
			}
			node = parent;
		}
		return false;
	}
}
