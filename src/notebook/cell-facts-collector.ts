import { callFnProps, builtInLookup  } from '../dataflow/environments/query-fn-props';
import { SemanticCallTag } from '../dataflow/environments/built-in-props';
import type { ReadOnlyFlowrAnalyzerContext } from '../project/context/flowr-analyzer-context';
import type { DataflowInformation } from '../dataflow/info';
import type { NormalizedAst, ParentInformation } from '../r-bridge/lang-4.x/ast/model/processing/decorate';
import { RNode } from '../r-bridge/lang-4.x/ast/model/model';
import { NodeId } from '../r-bridge/lang-4.x/ast/model/processing/node-id';
import { type DataflowGraphVertexInfo, DfgVertex, VertexType } from '../dataflow/graph/vertex';
import { Dataflow } from '../dataflow/graph/df-helper';
import { FunctionSemantics } from '../dataflow/fn/function-semantics';
import { NodeValue } from '../dataflow/eval/resolve/node-value';
import { RValue } from '../dataflow/eval/values/r-value';
import { type BrandedIdentifier, Identifier } from '../dataflow/environments/identifier';
import { DotsParameterName, matchArgumentsToParameters } from '../util/arg-matching';
import { BuiltInProcName } from '../dataflow/environments/built-in-proc-name';
import { statedSignatureOf, statedSignatures } from '../dataflow/environments/default-builtin-config';
import { attachesPackage } from '../queries/catalog/dependencies-query/function-info/library-functions';
import { RString } from '../r-bridge/lang-4.x/ast/model/nodes/r-string';
import { RNumber } from '../r-bridge/lang-4.x/ast/model/nodes/r-number';
import { RLogical } from '../r-bridge/lang-4.x/ast/model/nodes/r-logical';
import { EmptyArgument, RFunctionCall } from '../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { RArgument } from '../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { catches } from '../dataflow/fn/exceptions-of-function';
import type { BuiltInLookup } from '../dataflow/fn/frame-reflection';
import { MatchArgs } from '../dataflow/graph/match-args';
import { RIfThenElse } from '../r-bridge/lang-4.x/ast/model/nodes/r-if-then-else';
import { RForLoop } from '../r-bridge/lang-4.x/ast/model/nodes/r-for-loop';
import { Resolve } from '../dataflow/environments/resolve-helper';
import { runsBodyOnce } from '../dataflow/internal/process/functions/call/built-in/built-in-for-loop';
import { RBinaryOp } from '../r-bridge/lang-4.x/ast/model/nodes/r-binary-op';
import { RUnaryOp } from '../r-bridge/lang-4.x/ast/model/nodes/r-unary-op';
import { RFunctionDefinition } from '../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';
import { DefaultMap } from '../util/collections/defaultmap';
import { baseRExportOwner, isBaseRPackage } from '../util/r-base-packages';
import { RValueType } from '../dataflow/environments/guard-facts';
import { guardFactsOf, typeBitsOf } from '../dataflow/fn/guards/guard-knowledge';
import { type DataflowGraph, FunctionArgument } from '../dataflow/graph/graph';
import { EdgeType } from '../dataflow/graph/edge';
import { type CellDependencies, type CellEffect, type CellFactsOptions, type CellIndex, type CellNeed, CellResource, type CellSymbol, type NotebookCell, SymbolKind, column, resource, takes, variable } from './cell-facts-model';
import { isRNull } from '../abstract-interpretation/data-frame/arguments';
import { rootFrame } from './frame-columns';
import { EnvParent, EnvironmentNames, EnvironmentParent } from '../dataflow/environments/environment-parent';
import { CellLocator } from './cell-locator';
import { definedBy } from './dataflow-reads';
import { compactRecord } from '../util/objects';
import type { SourceRange } from '../util/range';
import { Record } from '../util/record';

/** A read of a cell before the reads are resolved to the cells that provide them. */
export interface CellRead extends CellSymbol, Pick<CellNeed, 'absent' | 'unless'> {
	readonly id:        NodeId
	readonly call:      boolean
	readonly soft?:     true
	/** a read of a function body the cell calls, which a binding of the cell itself may satisfy as well */
	readonly deferred?: true
	readonly changes?:  true
	readonly of?:       NodeId
	/** what satisfies the read as well */
	readonly or?:       readonly CellSymbol[]
	/** the data the read takes the name from, if not that around its node (`get("x", envir = e)`) */
	readonly data?:     NodeId
	/** only a column of the data satisfies the read (`d[, "b"]`), never a variable */
	readonly column?:   true
	/** where the read is, if not at its node (a chunk option of the header) */
	readonly range?:    SourceRange
	/** where in the body of a function the call `id` runs the read is */
	readonly inner?:    NodeId
}

/** An effect of a cell with the node it is done at, and the node within a called function it comes from, if any. */
export interface PlacedEffect {
	readonly at:     NodeId
	readonly inner?: NodeId
	readonly effect: CellEffect
}

/** The reads and the effects collected for one cell. */
export interface RawCell {
	reads:   CellRead[]
	effects: PlacedEffect[]
}

/** The signatures R's functions are stated with, decoded once. */
export const StatedSignatures = statedSignatures();

/** The reads that are arguments a call takes as plain data (like both sides of `==`), which a function cannot be. */
function valueReads(graph: DataflowGraph, ast: NormalizedAst, qualified: ReadonlyMap<NodeId, Identifier | undefined>): Set<NodeId> {
	const reads = new Set<NodeId>();
	for(const [id, vertex] of graph.vertices(true)) {
		const fn = DfgVertex.isFunctionCall(vertex) ? qualified.get(id) : undefined;
		const formals = fn === undefined ? undefined : statedSignatureOf(StatedSignatures, Identifier.getName(fn), Identifier.getNamespace(fn))?.args;
		if(formals === undefined || !DfgVertex.isFunctionCall(vertex)) {
			continue;
		}
		const bound = matchArgumentsToParameters(vertex.args.map(FunctionArgument.getName), formals.map(([name]) => name));
		for(const [i, arg] of vertex.args.entries()) {
			if(arg === EmptyArgument) {
				continue;
			}
			const formal = bound[i] === undefined ? undefined : formals[bound[i]];
			const node = ast.idMap.get(arg.nodeId);
			if(formal?.[1].includes('atomic') && node !== undefined) {
				reads.add(RArgument.isWithValue(node) ? node.value.info.id : node.info.id);
			}
		}
	}
	return reads;
}

/**
 * The shared state of one extraction of the facts of the cells: the notebook, its dataflow, what the phases collected so far
 * (the reads and effects of each cell, the calls of the cells, ...), and the small questions all phases ask of the code.
 */
export class CellFactsCollector {
	public readonly cells:           readonly NotebookCell[];
	public readonly ast:             NormalizedAst;
	public readonly df:              DataflowInformation;
	public readonly graph:           DataflowGraph;
	public readonly deps:            CellDependencies;
	public readonly ctx:             ReadOnlyFlowrAnalyzerContext;
	/** what flowR states about the built-ins */
	public readonly known:           BuiltInLookup;
	public readonly options:         CellFactsOptions;
	public readonly locate:          CellLocator;
	/** the reads and effects found for each cell */
	public readonly raw:             RawCell[];
	/** the identifiers of what flowR resolved to the qualified function they call */
	public readonly qualified:       ReadonlyMap<NodeId, Identifier | undefined>;
	/** the nodes that are names `rm` removes, which it does not read */
	public readonly removed = new Set<NodeId>();
	/** the nodes within the body of a function (of the same file, or sourced), which run once the function is called */
	public readonly bodies:          ReadonlySet<NodeId>;
	/** the names some cell binds as a variable, so that a call of such a name may call the function of R or the one the cell defines, depending on the order of the cells */
	public readonly shadowed:        ReadonlySet<BrandedIdentifier>;
	/** the effects of function bodies by the function definition they are in, which the cells calling the function do */
	public readonly bodyEffects = new DefaultMap<NodeId, { at: NodeId, effect: CellEffect }[]>(() => []);
	/** the packages some cell attaches (with those they attach in turn) */
	public readonly attachedAnywhere = new Set<string>();
	/** the calls of `local` and `with`, which evaluate their arguments in an environment of their own */
	public readonly scopedCalls:     ReadonlySet<NodeId>;
	/** everything within a call of `local` or `with` */
	public readonly scoped:          ReadonlySet<NodeId>;
	/** the reads that are arguments a call takes as plain data */
	public readonly values:          ReadonlySet<NodeId>;
	/** the function calls of the cells that read or run something, collected as the reads are */
	public readonly calls:           NodeId[] = [];
	public readonly resolveInfo:     ReturnType<typeof Resolve.info> & { readonly idMap: NormalizedAst['idMap'], readonly graph: DataflowGraph };
	/** the data frames named by the environment variables bound in the global environment, which no other environment is known to hold */
	public readonly environments:    ReadonlySet<string>;
	/** the cells with sources flowR cannot see into, with the calls that run them */
	public readonly unseenSources = new Map<CellIndex, NodeId[]>();
	/** the sources and loads to the global environment flowR cannot see into within function bodies, which the cells calling the function run */
	public readonly sourcesInBodies: NodeId[] = [];
	public readonly loadsInBodies:   NodeId[] = [];
	/** the calls of each cell into code flowR cannot see, which read the graphics state without being stated to draw (`quantro::matdensity(x)`), and so may open a plot */
	public readonly opaque:          { at: NodeId, inner: NodeId }[][];
	/** the calls within function bodies of names nothing defines, which the body resolves only once called, and so may draw as well */
	public readonly opaqueInBodies:  readonly NodeId[];
	/** the nodes read as the name a `get` is given */
	public readonly lookedUp:        ReadonlySet<NodeId>;
	private readonly parents = new DefaultMap<string, EnvParent[]>(() => []);
	private readonly promises:       ReadonlyMap<NodeId, NodeId>;
	private readonly forcedAt:       DefaultMap<NodeId, NodeId[]>;
	private readonly guardFacts:     ReturnType<typeof guardFactsOf>;

	constructor(cells: readonly NotebookCell[], ast: NormalizedAst, df: DataflowInformation, deps: CellDependencies, ctx: ReadOnlyFlowrAnalyzerContext, options: CellFactsOptions) {
		this.cells = cells;
		this.ast = ast;
		this.df = df;
		this.graph = df.graph;
		this.deps = deps;
		this.ctx = ctx;
		this.known = builtInLookup(ctx);
		this.options = options;
		this.locate = new CellLocator(cells, ast, this.graph, deps.sources !== undefined);
		this.raw = cells.map(() => ({ reads: [], effects: [] }));
		this.qualified = Dataflow.qualifyAll(this.graph);
		this.bodies = this.bodiesOfFunctions();
		this.shadowed = this.boundNames();
		this.opaque = cells.map(() => []);
		this.opaqueInBodies = this.callsOfUnknownFunctions();
		this.bindLibraries();
		this.scopedCalls = new Set(this.graph.verticesOfType(VertexType.FunctionCall)
			.filter(([, v]) => DfgVertex.hasAnyOrigin(v, [BuiltInProcName.Local, BuiltInProcName.With])).map(([id]) => id));
		this.scoped = new Set([...this.scopedCalls].flatMap(id => this.innerIds(id)));
		this.resolveInfo = { ...Resolve.info(this.graph, ctx), idMap: ast.idMap, graph: this.graph };
		this.values = valueReads(this.graph, ast, this.qualified);
		this.guardFacts = guardFactsOf(ctx);
		this.environments = this.collectEnvironments();
		this.lookedUp = new Set(this.graph.verticesOfType(VertexType.FunctionCall).filter(([, v]) => DfgVertex.hasOrigin(v, BuiltInProcName.Get))
			.flatMap(([, v]) => v.args.filter(a => a !== EmptyArgument).slice(0, 1).map(a => a.nodeId)));
		this.promises = new Map(this.graph.verticesOfType(VertexType.FunctionCall).flatMap(([id]) => {
			const promise = FunctionSemantics.call.quoted.promiseOf(this.graph, id);
			return promise === undefined ? [] : [[promise.promise, promise.binding] as const];
		}));
		this.forcedAt = new DefaultMap<NodeId, NodeId[]>(binding => this.usesForcing(binding));
	}

	/** the nodes of the bodies of the function definitions that run within the file of the function, or in a sourced file */
	private bodiesOfFunctions(): ReadonlySet<NodeId> {
		const fileOf = (id: NodeId) => NodeId.nodeOf(id, this.ast.idMap)?.info.file;
		return new Set(this.graph.verticesOfType(VertexType.FunctionDefinition).flatMap(([fn, f]) => {
			return [...f.subflow.graph].filter(id => fileOf(id) === fileOf(fn) || this.locate.isSourced(id));
		}));
	}

	/** the names the definitions outside of function bodies bind */
	private boundNames(): ReadonlySet<BrandedIdentifier> {
		const defined = this.graph.verticesOfType(VertexType.VariableDefinition).filter(([id]) => !this.bodies.has(id));
		return new Set(defined.map(([id]) => NodeId.recoverBareName(id, this.ast.idMap) ?? ''));
	}

	/** the calls within function bodies of names nothing defines */
	private callsOfUnknownFunctions(): readonly NodeId[] {
		const { graph } = this;
		return graph.verticesOfType(VertexType.FunctionCall)
			.filter(([id, v]) => this.bodies.has(id)
				&& Array.isArray(v.origin) && v.origin.every(o => o === BuiltInProcName.Function)
				&& Identifier.getNamespace(v.name) === undefined
				&& Dataflow.targetsOf(graph, id, EdgeType.Calls).length === 0
				&& Dataflow.targetsOf(graph, id, EdgeType.Reads).every(t => !NodeId.isBuiltIn(t)))
			.map(([id]) => id)
			.toArray();
	}

	/** the ids of the nodes below the node `id` */
	private innerIds(id: NodeId): readonly NodeId[] {
		const call = this.ast.idMap.get(id);
		return call === undefined ? [] : [...RNode.collectAllIds(call)].filter(inner => inner !== id);
	}

	/** the effects of the packages the cells attach (with those they attach in turn) */
	private bindLibraries(): void {
		for(const lib of this.deps.libraries) {
			if(lib.nodeId !== undefined && lib.value !== undefined && attachesPackage(lib)) {
				for(const pkg of new Set([lib.value, ...Dataflow.library.attaches(this.ctx, lib.value)])) {
					this.attachedAnywhere.add(pkg);
					this.effectOf(lib.nodeId, { binds: resource(CellResource.Package, pkg) });
				}
			}
		}
	}

	/** the uses of the name a promise binds that force it, outside of function bodies */
	private usesForcing(binding: NodeId): NodeId[] {
		const name = NodeId.recoverBareName(binding, this.ast.idMap);
		return this.graph.verticesOfType(VertexType.Use).filter(([id]) => !this.bodies.has(id) && NodeId.recoverBareName(id, this.ast.idMap) === name
			&& (definedBy(this.graph, id).length === 0 || Dataflow.targetsOf(this.graph, id, EdgeType.Reads).includes(binding))).map(([id]) => id).toArray();
	}

	/** the names of the data frames and environments the global environment binds, by what holds them */
	private collectEnvironments(): ReadonlySet<string> {
		for(const [id] of this.graph.verticesOfType(VertexType.VariableDefinition).filter(([id]) => !this.bodies.has(id) && this.bindsGlobally(id))) {
			const parent = EnvironmentParent.ofDefinition(id, this.graph, this.ast, this.ctx, this.shadowed);
			if(parent !== undefined) {
				this.parents.get(NodeId.recoverBareName(id, this.ast.idMap) ?? '').push(parent);
			}
		}
		return new Set(this.parents.entries().filter(([, all]) => !all.includes(EnvParent.Other)).map(([name]) => name));
	}

	/** whether the node is a call with the given origin */
	public isCall(id: NodeId | undefined, proc: BuiltInProcName): boolean {
		return DfgVertex.hasOrigin(this.graph.getVertex(id ?? ''), proc);
	}

	/** whether the function the call calls, as flowR resolved it, carries the tag in its built-in config */
	public tagged(id: NodeId, tag: SemanticCallTag): boolean {
		return this.calledFunction(id) !== undefined && callFnProps(id, this.graph)?.tags?.includes(tag) === true;
	}

	/**
	 * The function a call calls, qualified with its package, `undefined` if flowR does not resolve it to one or if some cell binds its name,
	 * as then the call reaches that binding or the function of R depending on the order the cells run in.
	 */
	public calledFunction(id: NodeId): Identifier | undefined {
		const qualified = this.qualified.get(id);
		return qualified === undefined || this.shadowed.has(Identifier.getName(qualified)) ? undefined : qualified;
	}

	/** the truth value of a flag the node resolves to (`TRUE`, `T` unless a cell binds it), `undefined` if it is not known */
	public flagOf(node: RNode<ParentInformation> | undefined): boolean | undefined {
		const value = node === undefined ? undefined : NodeValue.soleOf(node.info.id, this.resolveInfo);
		return value === undefined ? undefined : RValue.truthOf(value);
	}

	/** the function calls outside of function bodies, with the given origin if any */
	public topCalls(proc?: BuiltInProcName) {
		return this.graph.verticesOfType(VertexType.FunctionCall).filter(([id, v]) => !this.bodies.has(id) && (proc === undefined || DfgVertex.hasOrigin(v, proc)));
	}

	/** the effect `e` as done at the node, with the place it is done at */
	public placed(at: NodeId, e: CellEffect): PlacedEffect {
		const binds = 'binds' in e ? { id: at } : {};
		return { at, effect: { ...e, ...this.locate.placeOf(at, true), ...binds } };
	}

	/** records the effect in the cell running the node */
	public effect(at: NodeId | undefined, e: CellEffect): void {
		if(at !== undefined) {
			this.raw[this.locate.cellOf(at)]?.effects.push(this.placed(at, e));
		}
	}

	/** records the effect in the cell running the node, or with the function definition around it if the node is in a function body */
	public effectOf(at: NodeId, e: CellEffect): void {
		const fn = this.bodies.has(at) ? RNode.findEnclosing(at, this.ast.idMap, RFunctionDefinition.is) : undefined;
		if(fn === undefined) {
			this.effect(at, e);
		} else {
			this.bodyEffects.get(fn).push({ at, effect: e });
		}
	}

	/** records the read in the cell running its node */
	public read(r: CellRead): void {
		this.raw[this.locate.cellOf(r.id)]?.reads.push(r);
	}

	/** records that the cell runs the source call `id`, flowR cannot see into the code of */
	public addSource(id: NodeId): void {
		const cell = this.locate.cellOf(id);
		this.unseenSources.set(cell, [...this.unseenSources.get(cell) ?? [], id]);
	}

	/** whether the node evaluates its arguments in a frame of its own (`local`, `with`, `eval`) */
	public evaluating(n: RNode<ParentInformation>): boolean {
		return this.scopedCalls.has(n.info.id) || this.isCall(n.info.id, BuiltInProcName.Eval);
	}

	/** whether the read is within the `local`, `with`, or `eval` call that evaluates the value (a definition is not) */
	public inFrameOf(value: NodeId, read: NodeId): boolean {
		const frame = DfgVertex.isVariableDefinition(this.graph.getVertex(value)) ? undefined : RNode.findEnclosing(value, this.ast.idMap, n => this.evaluating(n));
		return frame !== undefined && RNode.findEnclosing(read, this.ast.idMap, n => n.info.id === frame) !== undefined;
	}

	/** whether the definition is done before the read starts */
	public boundBefore(definition: NodeId, read: NodeId): boolean {
		const assignment = DfgVertex.isVariableDefinition(this.graph.getVertex(definition))
			? Dataflow.targetsOf(this.graph, definition, EdgeType.DefinedBy).find(t => DfgVertex.isFunctionCall(this.graph.getVertex(t)))
			: undefined;
		return assignment === undefined ? this.locate.before(definition, read) < 0 : this.locate.endsBefore(assignment, read);
	}

	/** whether the node is within a formula (`y ~ x`) */
	public inFormula(id: NodeId): boolean {
		return RNode.findEnclosing(id, this.ast.idMap, n => (RBinaryOp.is(n) || RUnaryOp.is(n)) && n.operator === '~') !== undefined;
	}

	/** whether the loop runs its body exactly once */
	public runsOnce(loop: NodeId): boolean {
		const node = this.ast.idMap.get(loop);
		return RForLoop.is(node) && runsBodyOnce(node, this.resolveInfo);
	}

	/** whether the node is a condition (an `if` or `stopifnot`) that stops the cell if it does not hold */
	public stopsOn(id: NodeId): boolean {
		const isGuard = (n: RNode<ParentInformation>) => RIfThenElse.is(n) || this.isCall(n.info.id, BuiltInProcName.StopIfNot);
		const at = this.ast.idMap.get(RNode.findEnclosing(id, this.ast.idMap, isGuard) ?? '');
		if(!RIfThenElse.is(at)) {
			return at !== undefined;
		}
		const branches = at.otherwise === undefined ? [at.then] : [at.then, at.otherwise];
		return branches.some(b => RNode.collectAllIds(b).values().some(n => this.isCall(n, BuiltInProcName.Stop)));
	}

	/** whether the node is the (first) argument of a `try` that catches the error, or of a `tryCatch` handling errors */
	public caught(id: NodeId): boolean {
		let child = this.ast.idMap.get(id);
		for(const parent of RNode.iterateParents(child, this.ast.idMap)) {
			if(child !== undefined && this.catchesError(parent, child)) {
				return true;
			}
			child = parent;
		}
		return false;
	}

	/** whether `parent` is a call that catches the errors of its expression `child`, wherever the handlers stand */
	private catchesError(parent: RNode<ParentInformation>, child: RNode<ParentInformation>): boolean {
		if(!RFunctionCall.is(parent) || this.locate.wrappers.has(parent.info.id)) {
			return false;
		}
		return catches(this.graph.getVertex(parent.info.id), this.graph, this.known) && (RArgument.findNamed(parent.arguments, 'expr') ?? parent.arguments.find(RArgument.isUnnamed)) === child;
	}

	/** whether the condition is a call of `exists` asking for the name */
	private asksFor(condition: RNode<ParentInformation>, name: string): boolean {
		return RFunctionCall.is(condition) && this.tagged(condition.info.id, SemanticCallTag.AsksExistence) && condition.arguments.some(a => {
			const value = RArgument.valueOf(a);
			return RString.is(value) && value.content.str === name;
		});
	}

	/** whether the node is within an `if` whose condition asks whether the name exists */
	public existsGuarded(id: NodeId, name: string): boolean {
		return RNode.findEnclosing(id, this.ast.idMap, n => RIfThenElse.is(n) && this.asksFor(n.condition, name)) !== undefined;
	}

	/** whether the definition is within the `then` of an `if (!exists("name"))` */
	public bindsIfMissing(definition: NodeId, name: string): boolean {
		const asksForMissing = (n: RNode<ParentInformation>) => RIfThenElse.is(n) && RUnaryOp.is(n.condition) && n.condition.operator === '!'
			&& this.asksFor(n.condition.operand, name) && RNode.findEnclosing(definition, this.ast.idMap, t => t === n.then) !== undefined;
		return RNode.findEnclosing(definition, this.ast.idMap, asksForMissing) !== undefined;
	}

	/** the value of the argument of the call given by one of the names or at the position among those without a name */
	public argOf(call: NodeId, names: readonly BrandedIdentifier[], position?: number): RNode<ParentInformation> | undefined {
		const vertex = this.graph.getVertex(call);
		const node = this.ast.idMap.get(call);
		const formals = RFunctionCall.is(node) ? MatchArgs.formalsOf(node, this.graph, this.ctx) : undefined;
		return DfgVertex.isFunctionCall(vertex) ? MatchArgs.valueOf(vertex.args, this.ast.idMap, names, position, formals) : undefined;
	}

	/**
	 * The value of the argument of the call written with exactly one of the names, as R does not take it for a formal the name only starts.
	 * If the formals of the function are known, none if it has none of the names and takes no dots.
	 */
	public namedArgOf(call: NodeId, names: readonly BrandedIdentifier[]): RNode<ParentInformation> | undefined {
		const vertex = this.graph.getVertex(call);
		const node = this.ast.idMap.get(call);
		const formals = RFunctionCall.is(node) ? MatchArgs.formalsOf(node, this.graph, this.ctx) : undefined;
		if(!DfgVertex.isFunctionCall(vertex) || formals !== undefined && !formals.some(f => names.includes(f) || f === DotsParameterName)) {
			return undefined;
		}
		const arg = vertex.args.find(a => a !== EmptyArgument && FunctionArgument.isNamed(a) && names.includes(a.name));
		return arg === undefined || arg === EmptyArgument ? undefined : RArgument.valueOf(this.ast.idMap.get(arg.nodeId));
	}

	/** the environment a call is given (`envir`, `env`, `pos`), none if it is `NULL` */
	public envArgOf(call: NodeId, position?: number): RNode<ParentInformation> | undefined {
		const env = this.argOf(call, EnvironmentNames, position);
		return isRNull(env) ? undefined : env;
	}

	/** the call binding the node (an assignment, a `list2env`, or an evaluation) and the environment it binds in */
	public binderOf(id: NodeId): { call: RFunctionCall<ParentInformation>, env: RNode<ParentInformation> | undefined } | undefined {
		const binds = (n: RNode<ParentInformation>) => RFunctionCall.is(n)
			&& (this.isCall(n.info.id, BuiltInProcName.Assignment) || this.isCall(n.info.id, BuiltInProcName.ListToEnv) || this.evaluating(n));
		const call = this.ast.idMap.get(RNode.findEnclosing(id, this.ast.idMap, binds) ?? '');
		if(!RFunctionCall.is(call)) {
			return undefined;
		}
		const position = this.isCall(call.info.id, BuiltInProcName.Assignment) ? 2 : this.isCall(call.info.id, BuiltInProcName.With) ? 0 : 1;
		return { call, env: this.envArgOf(call.info.id, position) };
	}

	/** the environment the evaluation around the node (`eval(x, e)`) reads it from, if the node is not part of that environment itself */
	public envReadBy(id: NodeId): RNode<ParentInformation> | undefined {
		const call = RNode.findEnclosing(id, this.ast.idMap, n => n.info.id !== id && this.evaluating(n));
		const env = call === undefined ? undefined : this.envArgOf(call, this.isCall(call, BuiltInProcName.With) ? 0 : 1);
		return env === undefined || RNode.collectAllIds(env).has(id) ? undefined : env;
	}

	/** whether the definition binds in the global environment */
	public bindsGlobally(id: NodeId): boolean {
		if(Dataflow.definedBySuperAssignment(this.graph, id)) {
			return true;
		}
		const binder = this.binderOf(id);
		if(binder?.env !== undefined) {
			return EnvironmentParent.namesGlobal(binder.env, this.ast.idMap, this.graph, this.shadowed);
		}
		return !this.scoped.has(id) && !this.isCall(binder?.call.info.id, BuiltInProcName.ListToEnv) && !this.definedInOtherEnvironment(id);
	}

	/** whether what the definition is defined by is bound in an environment other than the global one */
	private definedInOtherEnvironment(id: NodeId): boolean {
		return Dataflow.targetsOf(this.graph, id, EdgeType.DefinedBy).some(t => EnvironmentParent.inOther(this.graph.getVertex(t), this.ast, this.graph, this.shadowed));
	}

	/** how the data frame the name holds is kept apart from the rest of the session, if it is */
	public isolation(frame: string | undefined) {
		return frame === undefined ? undefined : EnvironmentParent.isolation(this.parents.get(frame));
	}

	/** whether the environment is kept apart from the rest of the session */
	public isolated(env: RNode<ParentInformation> | undefined): boolean {
		return this.isolation(rootFrame(env)) !== undefined;
	}

	/** what `attach` of a frame binds the name only when the frame holds the column of */
	public attachedWhen(attach: NodeId, name: string): { when?: CellSymbol } {
		const frame = this.isCall(attach, BuiltInProcName.Attach) ? rootFrame(this.argOf(attach, ['what'], 0)) : undefined;
		return frame !== undefined && this.environments.has(frame) ? { when: column(frame, name) } : {};
	}

	/** whether the call reads the function of R of the name as a value (`source` handed to the apply family, `lapply(files, source)`), and so calls it by that */
	public readsBuiltIn(id: NodeId, vertex: DataflowGraphVertexInfo, name: string): boolean {
		return DfgVertex.isFunctionCall(vertex)
			&& Dataflow.targetsOf(this.graph, id, EdgeType.Reads).some(t => NodeId.isBuiltIn(t) && NodeId.fromBuiltIn(t) === name);
	}

	/** whether the call runs a script, called by name or as a value */
	public sources(id: NodeId, vertex: DataflowGraphVertexInfo): boolean {
		return DfgVertex.hasOrigin(vertex, BuiltInProcName.Source) || this.readsBuiltIn(id, vertex, 'source');
	}

	/** whether the call of `load` binds in the global environment: `load` called but by name binds in the frame calling it, unless told the global environment (`lapply(files, load, .GlobalEnv)`) */
	public loadsGlobally(vertex: DataflowGraphVertexInfo): boolean {
		const second = DfgVertex.isFunctionCall(vertex) ? vertex.args.filter(FunctionArgument.isPositional)[1] : undefined;
		const value = second === undefined ? undefined : RArgument.valueOf(this.ast.idMap.get(second.nodeId));
		return EnvironmentParent.inGlobal(vertex, this.ast, this.graph, this.shadowed) ?? (value !== undefined && EnvironmentParent.namesGlobal(value, this.ast.idMap, this.graph, this.shadowed));
	}

	/** the nodes the code of `id` runs at: where a promise is forced, or the evaluation running quoted code, or itself */
	public runsAt(id: NodeId): readonly NodeId[] {
		const promise = this.promises.size === 0 ? undefined : RNode.findEnclosing(id, this.ast.idMap, n => this.promises.has(n.info.id));
		if(promise !== undefined) {
			return this.forcedAt.get(this.promises.get(promise) as NodeId);
		}
		if(RNode.findEnclosing(id, this.ast.idMap, n => this.isCall(n.info.id, BuiltInProcName.Quote)) === undefined) {
			return [id];
		}
		const evaluated = RNode.findEnclosing(id, this.ast.idMap, n => this.locate.evaluatedBy.has(n.info.id));
		return evaluated === undefined ? [] : [this.locate.evaluatedBy.get(evaluated) as NodeId];
	}

	/** whether the definition is a partial one (`d$x <- 1`) */
	public partly(id: NodeId): boolean {
		const v = this.graph.getVertex(id);
		return DfgVertex.isVariableDefinition(v) && v.par === true;
	}

	/** the read a call looking up a name by a string (`get("x")`, `exists("x")`) makes, if the call does */
	public lookupOf(id: NodeId): CellRead | undefined {
		const node = this.ast.idMap.get(id);
		const named = RFunctionCall.is(node) && this.isCall(id, BuiltInProcName.Get) ? RArgument.valueOf(node.arguments.find(a => a !== EmptyArgument)) : undefined;
		if(!RString.is(named)) {
			return undefined;
		}
		const callee = this.graph.getVertex(id);
		const redefined = DfgVertex.isFunctionCall(callee) && this.shadowed.has(Identifier.getName(callee.name));
		const asks = (this.tagged(id, SemanticCallTag.AsksExistence) || this.tagged(id, SemanticCallTag.GetsIfPresent)) && !this.stopsOn(id);
		const ofR = baseRExportOwner(named.content.str) !== undefined;
		return compactRecord({
			...variable(named.content.str, SymbolKind.Any),
			id,
			call: false,
			data: this.envArgOf(id, 1)?.info.id,
			soft: asks || ofR || redefined ? true as const : undefined
		});
	}

	/** the types the formal an argument is given for accepts, as the contract of the function states them */
	public accepted(id: NodeId): Pick<CellSymbol, 'types' | 'plain'> {
		const node = this.ast.idMap.get(id);
		const arg = node === undefined ? undefined : RNode.directParent(node, this.ast.idMap);
		const call = RArgument.is(arg) && arg.info.parent !== undefined ? this.graph.getVertex(arg.info.parent) : undefined;
		const info = DfgVertex.isFunctionCall(call) ? this.ctx.functionInfo(call.name) : undefined;
		const spec = info === undefined || !DfgVertex.isFunctionCall(call)
			? undefined
			: MatchArgs.toSpec(call.args, Object.fromEntries(info.parameters.map(p => [p, p])));
		const formal = spec?.entries().find(([, ids]) => ids.some(a => a === id || a === arg?.info.id))?.[0];
		const claim = formal === undefined ? undefined : Record.get(info?.contract?.formals, formal);
		const plain = claim?.unclassedTypes ?? claim?.types;
		const dispatches = info?.contract?.dispatches === formal;
		return {
			...claim?.types === undefined || dispatches ? {} : { types: typeBitsOf(claim.types) },
			...plain === undefined ? {} : { plain: typeBitsOf(plain) }
		};
	}

	/** whether the argument takes no function, by the contract of the function it is given to */
	public takesNoFunction(id: NodeId): boolean {
		return !takes(this.accepted(id), { types: RValueType.Function, plain: true });
	}

	/** the types of what a definition assigns, read off its own value only: a constant or a function, which have no class, or what a function of R is stated to return */
	public valueTypes(id: NodeId): Pick<CellSymbol, 'types' | 'plain'> | undefined {
		const value = Dataflow.assignedValueOf(id, this.graph);
		const vertex = value === undefined ? undefined : this.graph.getVertex(value);
		const plain = this.constantType(vertex, value === undefined ? undefined : this.ast.idMap.get(value));
		if(plain !== undefined) {
			return { types: plain, plain: true };
		}
		const fn = value === undefined ? undefined : this.calledFunction(value);
		const ofOtherPackage = fn !== undefined && Identifier.getNamespace(fn) !== undefined && !isBaseRPackage(String(Identifier.getNamespace(fn)));
		const facts = fn === undefined || ofOtherPackage ? undefined : this.guardFacts(Identifier.getName(fn));
		const returned = facts?.pkg === undefined ? facts?.returns : undefined;
		return typeof returned === 'object' && returned.dispatchesOn === undefined ? { types: returned.types } : undefined;
	}

	/** the type of a function definition or a constant, which has no class */
	private constantType(vertex: DataflowGraphVertexInfo | undefined, node: RNode<ParentInformation> | undefined): RValueType | undefined {
		if(DfgVertex.isFunctionDefinition(vertex)) {
			return RValueType.Function;
		} else if(RNumber.is(node)) {
			return node.content.complexNumber ? RValueType.Complex : node.content.markedAsInt ? RValueType.Integer : RValueType.Double;
		} else if(RString.is(node)) {
			return RValueType.Character;
		}
		return RLogical.is(node) ? RValueType.Logical : undefined;
	}
}
