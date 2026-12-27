import { fnSignature } from '../dataflow/environments/query-fn-props';
import { ControlDependency } from '../dataflow/info';
import { RLoopConstructs, RNode } from '../r-bridge/lang-4.x/ast/model/model';
import type { NodeId } from '../r-bridge/lang-4.x/ast/model/processing/node-id';
import { DfgVertex } from '../dataflow/graph/vertex';
import { Dataflow } from '../dataflow/graph/df-helper';
import { FunctionSemantics } from '../dataflow/fn/function-semantics';
import { type BrandedNamespace, Identifier, PkgName } from '../dataflow/environments/identifier';
import { RString } from '../r-bridge/lang-4.x/ast/model/nodes/r-string';
import { RSymbol } from '../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import { RAccess } from '../r-bridge/lang-4.x/ast/model/nodes/r-access';
import { RFunctionCall } from '../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { RArgument } from '../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { RForLoop } from '../r-bridge/lang-4.x/ast/model/nodes/r-for-loop';
import { RRepeatLoop } from '../r-bridge/lang-4.x/ast/model/nodes/r-repeat-loop';
import { RFunctionDefinition } from '../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';
import { CellRunner } from '../project/plugins/file-plugins/files/cell-runner';
import { SourceRange } from '../util/range';
import { uniqueArray } from '../util/collections/arrays';
import { RPath } from '../util/files';
import { Ternary } from '../util/logic';
import { datasetsOf } from '../util/r-datasets';
import { EdgeType } from '../dataflow/graph/edge';
import { EnvParent } from '../dataflow/environments/environment-parent';
import { ChunkOptions, KnitExitState, KnitOptions, PlotState, type Session, SessionKey, WorkingDirectoryState, startsAfresh } from './cell-states';
import { type CellEffect, type CellFacts, type CellIndex, type CellNeed, CellResource, type CellSymbol, type NotebookCell, SymbolKind, binds, bindsAnyOf, bindsSymbol, clearsName, column, providedByR, provides, resource, variable } from './cell-facts-model';
import { rootFrame } from './frame-columns';
import { checkOrder, doneBefore } from './cell-session';
import { compactRecord } from '../util/objects';
import { DefaultMap, getOrSet } from '../util/collections/defaultmap';
import type { CalledFunctions } from './called-functions';
import type { CellFactsCollector, CellRead } from './cell-facts-collector';
import type { ColumnTracker } from './column-tracker';
import type { AmbientEffects } from './ambient-effects';
import { symbolOrStringName } from '../dataflow/internal/process/functions/call/built-in/built-in-library';

/** the most functions a package may export to count as one that may ship data flowR does not know (`palmerpenguins` exports `path_to_file`) */
const MaxDataPackageExports = 3;

/** The facts of a cell while the needs are resolved: its effects are final, its needs and lacks are collected. */
interface OpenFacts {
	readonly cell: NotebookCell
	effects:       CellEffect[]
	needs:         CellNeed[]
	lacks:         CellNeed[]
	bans?:         readonly CellNeed[]
}

/** A read to resolve with the symbol it reads, what satisfies it, and where it is. */
interface Use {
	readonly read:   CellRead
	readonly symbol: CellSymbol
	readonly anyOf:  readonly CellSymbol[]
	readonly where:  Omit<CellNeed, 'anyOf' | 'providers' | 'soft' | 'changes'>
}

/** Who may provide a read: the cells binding it, the cells binding a column of the same name, and the packages. */
interface Providers {
	readonly providers:       readonly CellIndex[]
	readonly asColumn:        readonly CellSymbol[]
	readonly columnProviders: readonly CellIndex[]
	readonly byR:             boolean
	readonly exporting:       readonly string[]
}

/** What decides a read nobody provides: the package it comes from, and whether it is a call of a function by that name. */
interface Unprovided {
	readonly base:      BrandedNamespace | undefined
	readonly named:     boolean
	readonly unseen:    boolean
	readonly exporting: readonly string[]
	readonly byR:       boolean
}

/** what the read demands of the session, the same for all reads demanding it, whatever place they read it at */
function demandOf({ resource, name, soft, of, column, data }: CellRead): string {
	return JSON.stringify([resource, name, soft, of, column, data]);
}

/**
 * Resolves the reads of the cells to what they need of other cells, what they lack altogether, and what they must not have:
 * the facts of the cells. See {@link CellFacts}.
 */
export class NeedResolver {
	public readonly c:               CellFactsCollector;
	public readonly columns:         ColumnTracker;
	private readonly called:         CalledFunctions;
	private readonly ambient:        AmbientEffects;
	public readonly facts:           OpenFacts[];
	/** the reads that name a column or object state of data that is made by the calls of the cells, and so are no needs */
	public readonly made =   new Set<NodeId>();
	/** the options knitr may set for the cells */
	public readonly settable:        Session;
	/** what the unseen sources of a cell may define, once per cell and symbol, added once every cell knows its needs, so a later call does not take the source for the only provider */
	public readonly mayDefine = new Map<string, [CellIndex, CellSymbol]>();
	/** the packages attached anywhere whose exports flowR does not know, which may export any function it calls (`%>%`) */
	private readonly unseenExports:  readonly CellSymbol[];
	/** the packages attached anywhere that may lazy-load data flowR does not know of: it knows no data sets of them and they export (next to) no functions, as data packages do (`gapminder`, `ISLR`), unlike `knitr` or `here` */
	public readonly unknownAttached: readonly string[];
	private readonly forcing:        ReturnType<typeof FunctionSemantics.promiseForcing>;
	private spelled:                 ReadonlySet<string> | undefined;
	/** asked for every read and every package attached, and each answer decodes the signature of the function, so asked once */
	private readonly packages = new Map<string, BrandedNamespace | undefined>();
	/** the directory of each file a call reads or writes by a path known as a single value */
	private readonly directories:    ReadonlyMap<NodeId, string>;
	private readonly setsWd:         boolean;

	constructor(collector: CellFactsCollector, columns: ColumnTracker, called: CalledFunctions, ambient: AmbientEffects) {
		this.c = collector;
		this.columns = columns;
		this.called = called;
		this.ambient = ambient;
		const { locate } = collector;
		this.facts = collector.cells.map((cell, i) => ({
			cell,
			effects: collector.raw[i].effects.sort((a, b) => {
				const order = locate.before(a.at, b.at);
				if(order !== 0 || a.inner === undefined || b.inner === undefined) {
					return order;
				}
				return locate.before(a.inner, b.inner);
			}).map(e => e.effect),
			needs: [],
			lacks: []
		}));
		this.settable = new Map(Object.values(KnitOptions)
			.filter(({ state }) => this.facts.some(o => provides(o, state)))
			.map(({ state }) => SessionKey.entry(state)));
		this.forcing = FunctionSemantics.promiseForcing(collector.graph, { ctx: collector.ctx });
		this.unseenExports = [...collector.attachedAnywhere]
			.filter(l => collector.ctx.deps.getDependency(l)?.namespaceInfo === undefined)
			.map(l => resource(CellResource.Package, l));
		this.unknownAttached = [...collector.attachedAnywhere].filter(l => datasetsOf(l as BrandedNamespace).length === 0
			&& (collector.ctx.deps.getDependency(l)?.namespaceInfo?.exportedSymbols.length ?? 0) <= MaxDataPackageExports);
		/* with no `setwd` anywhere, a relative path in another directory names another file of the same name */
		this.directories = new Map([...collector.deps.reads, ...collector.deps.writes ?? []].flatMap(d => {
			const isRelative = d.nodeId !== undefined && typeof d.value === 'string' && d.value !== '' && !RPath.normalize(d.value).startsWith('/');
			return isRelative ? [[d.nodeId as NodeId, RPath.dirname(RPath.normalize(d.value as string))] as const] : [];
		}));
		const bindsWd = (e: CellEffect) => 'binds' in e && e.binds.resource === CellResource.State && e.binds.name === WorkingDirectoryState.name;
		this.setsWd = collector.raw.some(r => r.effects.some(e => bindsWd(e.effect)));
	}

	/** resolves the needs of all cells, and drops the needs for columns no order of the cells can satisfy */
	public resolve(): CellFacts[] {
		for(const [i, f] of this.facts.entries()) {
			new CellResolution(this, i, f).resolve();
		}
		for(const [j, symbol] of this.mayDefine.values()) {
			this.facts[j].effects.push({ binds: symbol });
		}
		this.dropMissingColumns();
		return this.facts;
	}

	/** whether the need is for a column or object state no cell makes */
	private isColumn(n: CellNeed): boolean {
		return !this.made.has(n.id) && n.anyOf.length > 0 && n.anyOf.every(s => s.resource === CellResource.Column || s.resource === CellResource.ObjectState);
	}

	/**
	 * Drops the needs for columns the notebook as written misses although every cell providing them ran before without
	 * failing, until it misses no more: flowR then misjudged the data. A column only a later cell or one that failed
	 * provides is one a different order provides.
	 */
	private dropMissingColumns(): void {
		const missingColumns = () => {
			const failures = checkOrder(this.facts, this.facts.keys().toArray());
			const failed = new Set(failures.map(f => f.cell));
			const ranBefore = (provider: CellIndex, cell: CellIndex) => provider < cell && !failed.has(provider);
			return failures.flatMap(f => f.missing.filter(n => this.isColumn(n) && n.providers.every(p => ranBefore(p, f.cell))));
		};
		for(let missing = missingColumns(); missing.length > 0; missing = missingColumns()) {
			for(const f of this.facts) {
				f.needs = f.needs.filter(n => !this.isColumn(n) || !missing.some(m => m.id === n.id));
			}
		}
	}

	/** whether the read happens only if no condition may skip it */
	public mayBeSkipped(id: NodeId | undefined): boolean {
		return id !== undefined && (this.c.graph.getVertex(id)?.cds ?? []).some(cd => this.skippedBy(cd, id));
	}

	/** whether the control dependency may skip the node */
	private skippedBy(cd: ControlDependency, id: NodeId): boolean {
		const { graph, ast } = this.c;
		if(cd.byPromise) {
			const targets = DfgVertex.isFunctionCall(graph.getVertex(cd.id)) ? Dataflow.calleeIdsOf(graph, cd.id) : [cd.id];
			const onlyDefinitions = targets.every(t => t === cd.id || DfgVertex.isFunctionDefinition(graph.getVertex(t)));
			return targets.length > 0 && onlyDefinitions && this.forcing(cd.id, id) !== Ternary.Always;
		}
		const node = ast.idMap.get(cd.id);
		const escapes = RFunctionCall.is(node)
			|| this.scopeOf(cd.id) !== this.scopeOf(id)
			|| this.scopeOf(id) === undefined && !this.encloses(RNode.findEnclosing(cd.id, ast.idMap, RLoopConstructs.is), id);
		if(!this.encloses(cd.id, id) && escapes) {
			return false;
		}
		const around = [node, node === undefined ? undefined : RNode.directParent(node, ast.idMap)];
		const loop = around.find(RForLoop.is);
		return !around.some(n => RRepeatLoop.is(n)) && (loop === undefined || !this.c.runsOnce(loop.info.id));
	}

	/** the function definition around the node */
	private scopeOf(id: NodeId): NodeId | undefined {
		return RNode.findEnclosing(id, this.c.ast.idMap, RFunctionDefinition.is);
	}

	/** whether the node is within `outer` */
	private encloses(outer: NodeId | undefined, id: NodeId): boolean {
		return outer !== undefined && RNode.findEnclosing(id, this.c.ast.idMap, n => n.info.id === outer) !== undefined;
	}

	/** whether the read of a function body reads the name whenever the function runs */
	public readsAlways({ of, inner, call, soft }: CellRead): boolean {
		const { graph, ast, scoped, lookedUp } = this.c;
		if(of === undefined || inner === undefined || call || soft === true || !RSymbol.is(ast.idMap.get(inner)) || lookedUp.has(inner)) {
			return false;
		}
		const ownCds = graph.getVertex(of)?.cds ?? [];
		return RNode.findEnclosing(inner, ast.idMap, RFunctionDefinition.is) === of && ControlDependency.minus(graph.getVertex(inner)?.cds ?? [], ownCds).length === 0
			&& !this.columns.masked(inner) && (!scoped.has(inner) || this.columns.data.has(inner)) && !this.c.inFormula(inner);
	}

	/** whether the read of a function body may be avoided by calling another function of the same name */
	public avoidable(use: CellRead): boolean {
		return this.readsAlways(use) && this.c.unseenSources.size === 0 && this.called.functionsNamed.values().some(fns => fns.has(use.of as NodeId) && fns.size > 1);
	}

	/** whether the name is spelled as a string, an access, or an argument name anywhere in the code, which a read may name without a variable of it */
	public spells(name: string): boolean {
		this.spelled ??= new Set(this.c.ast.idMap.values().flatMap(n => this.spellings(n)));
		return this.spelled.has(name);
	}

	/** the names a node spells */
	private spellings(n: RNode<unknown>): string[] {
		if(RString.is(n)) {
			return [n.content.str];
		} else if(RAccess.isNamed(n)) {
			return [String(symbolOrStringName(n.access[0].value) ?? '')];
		}
		return RArgument.isNamed(n) ? [String(Identifier.getName(n.name.content))] : [];
	}

	/** whether an unseen source may define the name: one of another cell, or one of the cell's own that runs before the read */
	public mayBeSourced(id: NodeId): boolean {
		return this.c.unseenSources.entries().some(([j, ids]) => j !== this.c.locate.cellOf(id) || ids.some(s => this.c.locate.endsBefore(s, id)));
	}

	/** whether reading the name certainly fails: nothing attached, sourced, or defined may bind it */
	public failsToRead(id: NodeId, name: string): boolean {
		const { graph, scoped, deps } = this.c;
		return deps.libraries.length === 0 && !this.mayBeSourced(id) && !scoped.has(id) && graph.getVertex(id)?.cds === undefined
			&& Dataflow.targetsOf(graph, id, EdgeType.Reads).length === 0 && !this.spells(name);
	}

	/** the package a function of the name comes from, if R or an attached package has it */
	public packageOf(name: string, pkg?: string): BrandedNamespace | undefined {
		const key = `${pkg ?? ''}::${name}`;
		if(!this.packages.has(key)) {
			this.packages.set(key, fnSignature(pkg === undefined ? Identifier.parse(name) : Identifier.from([name, pkg]), this.c.ctx)?.package);
		}
		return this.packages.get(key);
	}

	/** whether the file the read names may be the one the provider writes */
	public mayBeSameFile(use: CellRead, provider: CellIndex): boolean {
		const read = this.directories.get(use.inner ?? use.id) ?? this.directories.get(use.id);
		if(this.setsWd || read === undefined) {
			return true;
		}
		return this.c.raw[provider].effects.some(({ at, inner, effect: e }) => 'binds' in e && e.binds.resource === CellResource.File && e.binds.name === use.name
			&& [this.directories.get(inner ?? at), this.directories.get(at)].every(w => w === undefined || w === read));
	}

	/** whether the cell attaches a package whose exports flowR does not know */
	public attachesUnseenExports(f: CellFacts): boolean {
		return this.unseenExports.some(l => provides(f, l));
	}

	/** whether the effects before the node hold any of the symbols */
	public holdsBefore(effects: readonly { at: NodeId, effect: CellEffect }[], symbols: readonly CellSymbol[], id: NodeId): boolean {
		const held = new Set<string>();
		for(const { effect: e } of effects.filter(e => this.c.locate.endsBefore(e.at, id))) {
			if('binds' in e && symbols.some(s => binds(e.binds, s))) {
				held.add(SessionKey.of(e.binds));
			} else if('removes' in e) {
				held.delete(SessionKey.of(e.removes));
			}
		}
		return held.size > 0;
	}

	/** the reads of the options cells are given by their ids */
	public get optionReads(): ReadonlySet<NodeId> {
		return this.ambient.optionReads;
	}
}

/** The resolution of the reads of one cell to its needs, lacks, and bans. */
class CellResolution {
	private readonly r:     NeedResolver;
	private readonly c:     CellFactsCollector;
	private readonly cell:  CellIndex;
	private readonly f:     OpenFacts;
	private readonly needs: CellNeed[] = [];
	private readonly lacks: CellNeed[] = [];

	constructor(resolver: NeedResolver, cell: CellIndex, facts: OpenFacts) {
		this.r = resolver;
		this.c = resolver.c;
		this.cell = cell;
		this.f = facts;
	}

	/** resolves every read of the cell */
	public resolve(): void {
		for(const read of this.distinct(this.readsOfCell())) {
			this.resolveUse(this.useOf(read));
		}
		if(this.f.cell.maybe) {
			for(const [k, n] of this.needs.entries()) {
				this.needs[k] = this.r.optionReads.has(n.id) ? n : { ...n, soft: true };
			}
		}
		if(this.f.cell.duplicate !== undefined && this.f.cell.runner === CellRunner.Knitr) {
			this.needs.push({
				name:      `unique label ${this.f.cell.duplicate}`,
				resource:  CellResource.State,
				id:        `${this.cell}-label`,
				range:     SourceRange.from(this.f.cell.head ?? this.f.cell.from, 1),
				anyOf:     [],
				providers: []
			});
		}
		this.f.bans = this.needs.filter(n => n.absent);
		this.f.needs = this.needs.filter(n => !n.absent);
		this.f.lacks = this.lacks;
	}

	/** the cells other than this one that satisfy the condition */
	private others(does: (o: CellFacts, j: CellIndex) => boolean): CellIndex[] {
		return this.r.facts.flatMap((o, j) => j !== this.cell && does(o, j) ? [j] : []);
	}

	/** the cells other than this one that bind any of the symbols */
	private providing(symbols: readonly CellSymbol[]): CellIndex[] {
		return this.others(o => symbols.some(s => provides(o, s)));
	}

	/** adds a need for the use satisfied by what the parts say */
	private need(u: Use, parts: { anyOf: readonly CellSymbol[], providers: readonly CellIndex[], soft?: true, changes?: true }): void {
		this.needs.push(compactRecord({ ...u.where, ...parts }));
	}

	/** adds a lack: a read no cell order can satisfy */
	private lack(u: Use): void {
		this.lacks.push({ ...u.where, anyOf: [u.symbol], providers: [] });
	}

	/** the reads of the cell, softened where a condition may skip them, with those of data masks resolved to the package masking them */
	private readsOfCell(): CellRead[] {
		return this.c.raw[this.cell].reads.map(u => this.softenIfSkipped(u)).flatMap(u => this.maskedRead(u));
	}

	/** the read as a soft one if it may not run (`if (cond) print(x)`, in a loop), which need not be satisfied for the cell to run: R may skip it */
	private softenIfSkipped(u: CellRead): CellRead {
		return u.soft !== true && (this.r.mayBeSkipped(u.id) || this.r.mayBeSkipped(u.inner)) ? { ...u, soft: true } : u;
	}

	/** the reads a read stands for: none if a column of its data makes it, that of the package masking the data (`filter(mtcars, mpg > 20)` of dplyr needs that package where R has a function of that name too, `stats::filter`, which evaluates it as is) */
	private maskedRead(u: CellRead): CellRead[] {
		const columns = this.r.columns;
		if(u.resource === CellResource.Variable && !u.call && (columns.madeBefore(u.id, u.name) || this.f.cell.given?.includes(u.name))) {
			return [];
		}
		if(u.resource !== CellResource.Variable || u.call || !columns.inData(u.id, u.name)) {
			return [u];
		}
		const pkg = columns.maskingPackage(u.id);
		return pkg === undefined ? [] : [{ ...u, ...resource(CellResource.Package, pkg), or: [variable(u.name, SymbolKind.Any)] }];
	}

	/** the reads without those that the same read of a more specific kind makes redundant */
	private distinct(reads: readonly CellRead[]): CellRead[] {
		const firstByKind = new DefaultMap<string, Map<SymbolKind | undefined, CellRead>>(() => new Map());
		for(const read of reads) {
			getOrSet(firstByKind.get(demandOf(read)), read.kind, () => read);
		}
		return reads.filter(read => {
			const kinds = firstByKind.get(demandOf(read));
			return kinds.get(read.kind) === read && (read.kind !== SymbolKind.Any || kinds.size === 1);
		});
	}

	/** the read with the symbol it reads, and where it reads it */
	private useOf(read: CellRead): Use {
		const accepted = read.resource === CellResource.Variable && !read.call ? this.c.accepted(read.id) : {};
		const symbol = { resource: read.resource, name: read.name, kind: read.kind, ...accepted };
		const place = this.c.locate.placeOf(read.id);
		const where = compactRecord({
			name:     read.name,
			resource: read.resource,
			id:       read.id,
			...place,
			range:    read.range ?? place.range,
			of:       read.of,
			absent:   read.absent ? true as const : undefined,
			unless:   read.unless
		});
		return { read, symbol, anyOf: [symbol, ...read.or ?? []], where };
	}

	/** whether an effect binds what the read reads, before it */
	private bindsBefore(e: { at: NodeId, inner?: NodeId, effect: CellEffect }, { read, anyOf }: Use): boolean {
		const { locate, bodies } = this.c;
		const reachable = (s: CellSymbol) => s.resource !== CellResource.Variable || read.deferred || e.inner !== undefined && bodies.has(e.inner);
		const binds = anyOf.some(s => reachable(s) && bindsSymbol(e.effect, s));
		if(!binds) {
			return false;
		} else if(read.deferred) {
			return locate.before(e.at, read.id) < 0;
		}
		return locate.endsBefore(e.at, read.id) || e.at === read.id && e.inner !== undefined && read.inner !== undefined && locate.endsBefore(e.inner, read.inner);
	}

	/** whether the cell binds what the read reads before it (the dataflow links no read to what the body of a called function binds globally, `assign("x", 1, envir = .GlobalEnv)`, the effects of the call do) */
	private isSetBefore(u: Use): boolean {
		const effects = this.c.raw[this.cell].effects;
		return effects.some(e => this.bindsBefore(e, u)) || effects.some(e => bindsAnyOf(e.effect, u.symbol) && this.c.locate.endsBefore(e.at, u.read.id));
	}

	/** resolves the read, which is no need if the cell binds it before, or if the session has it anyway */
	private resolveUse(u: Use): void {
		if(this.isSetBefore(u) || this.resolveIsolated(u) || this.resolveRemoved(u) || this.resolveFresh(u)) {
			return;
		}
		const provided = this.providersOf(u);
		const resolved = this.r.holdsBefore(this.c.raw[this.cell].effects, provided.asColumn, u.read.id)
			|| this.resolveProvided(u, provided)
			|| this.resolveColumnProvided(u, provided);
		if(resolved) {
			return;
		}
		if(u.read.resource === CellResource.Variable && !u.read.column) {
			this.resolveUnprovided(u, provided);
		}
	}

	/** resolves a read of the data of an environment kept apart from the session, to what the cell binds of its own columns */
	private resolveIsolated(u: Use): boolean {
		const { read, where } = u;
		const frame = read.resource === CellResource.Variable && read.data !== undefined ? rootFrame(this.c.ast.idMap.get(read.data)) : undefined;
		const isolatedBy = this.c.isolation(frame);
		if(frame === undefined || isolatedBy === undefined || isolatedBy === EnvParent.Base && providedByR(read.name, read.kind)) {
			return false;
		}
		const changed = this.r.columns.columnRead(read);
		const own = changed.length > 0 ? changed : [column(frame, read.name)];
		const boundBefore = this.c.raw[this.cell].effects.some(e => own.some(s => bindsSymbol(e.effect, s)) && this.c.locate.endsBefore(e.at, read.id));
		if(read.soft !== true && !boundBefore) {
			this.need(u, { anyOf: own, providers: this.providing(own) });
			this.r.made.add(where.id);
		}
		return true;
	}

	/** resolves a read of what the cell removed before, which a data mask may find as a column of its data (`gather(d, k, v, reg1)`) instead */
	private resolveRemoved(u: Use): boolean {
		const { read, symbol } = u;
		const removedBefore = read.resource === CellResource.Variable && this.r.facts.some(o => provides(o, symbol)) && this.removesBefore(read)
			&& !this.r.columns.mayBeColumn(read)
			/* removing the own binding of a name R binds (`mean`) leaves R's */
			&& !(read.call && providedByR(read.name, read.kind));
		if(!removedBefore) {
			return false;
		}
		if(read.soft !== true) {
			this.need(u, { anyOf: [], providers: [] });
		}
		return true;
	}

	/** whether the cell removes the name before the read */
	private removesBefore(read: CellRead): boolean {
		return this.c.raw[this.cell].effects.some(e => this.c.locate.endsBefore(e.at, read.id)
			&& ('removes' in e.effect && e.effect.removes.name === read.name || 'clears' in e.effect && clearsName(e.effect, read.name)));
	}

	/** resolves a read of state a cell of the kind starts afresh, which needs nothing but for the plot */
	private resolveFresh(u: Use): boolean {
		const { read } = u;
		if(read.resource !== CellResource.State || !startsAfresh(this.f.cell.runner, read.name, this.r.settable)) {
			return false;
		}
		if(read.name === PlotState.name && read.soft !== true) {
			this.need(u, { anyOf: [u.symbol], providers: [] });
		}
		return true;
	}

	/** the cells and packages that may provide the read */
	private providersOf({ read, anyOf }: Use): Providers {
		const { attachedAnywhere, ctx } = this.c;
		const providers = read.column ? [] : this.providing(anyOf).filter(j => read.resource !== CellResource.File || this.r.mayBeSameFile(read, j));
		const isVariable = read.resource === CellResource.Variable;
		const asColumn = !isVariable || read.call || read.soft || read.deferred && read.data === undefined ? [] : this.r.columns.columnRead(read);
		const byR = isVariable && !read.column && providedByR(read.name, read.kind);
		const exporting = isVariable
			? [...attachedAnywhere].filter(l => ctx.deps.getDependency(l)?.has(read.name) === true || this.r.packageOf(read.name, l) !== undefined)
			: [];
		return { providers, asColumn, columnProviders: this.providing(asColumn), byR, exporting };
	}

	/** whether the cell reads the name itself (`d$x <- 1`, `d <- d[1, ]`), so that it needs the value it changes */
	private rebuilds(p: CellIndex, name: string): boolean {
		return this.c.raw[p].reads.some(r => r.resource === CellResource.Variable && !r.call && r.name === name);
	}

	/** whether the providers only change part of the value or bind it anew from itself, so that they need it already, as a package attached may lazy-load it */
	private onlyChangesPart({ read, anyOf }: Use, { providers, byR, exporting }: Providers): boolean {
		return read.resource === CellResource.Variable && !read.call && !byR && exporting.length === 0
			&& providers.every(p => {
				const replaces = (e: CellEffect) => 'binds' in e && e.part === undefined && anyOf.some(s => binds(e.binds, s));
				return this.rebuilds(p, read.name) || !this.r.facts[p].effects.some(replaces);
			});
	}

	/** resolves a read other cells provide to a need of them */
	private resolveProvided(u: Use, p: Providers): boolean {
		const { read, anyOf } = u;
		if(p.providers.length === 0) {
			return false;
		}
		const libs = (this.onlyChangesPart(u, p) ? this.r.unknownAttached : p.exporting).map(l => resource(CellResource.Package, l));
		if(libs.some(l => provides(this.f, l))) {
			return true;
		}
		const providers = uniqueArray([...p.providers, ...p.columnProviders, ...this.providing(libs)]).sort((a, b) => a - b);
		const skippable = p.byR && (providedByR(read.name, SymbolKind.Value) || !this.c.takesNoFunction(read.id))
			|| p.asColumn.length === 0 && this.r.columns.mayBeColumn(read);
		this.need(u, { anyOf: [...anyOf, ...p.asColumn, ...libs], providers, soft: read.soft ?? (skippable ? true : undefined), changes: read.changes });
		return true;
	}

	/** resolves a read the cells provide as a column of the data it is read from */
	private resolveColumnProvided(u: Use, p: Providers): boolean {
		const { read, where } = u;
		if(p.columnProviders.length === 0) {
			return false;
		}
		/* without the column, the read finds what R binds under its name, unless it takes no function (a model frame rejects `c` in `lm(c ~ a)`) */
		const takesFunction = !this.c.inFormula(read.id) && !this.c.takesNoFunction(read.id);
		const fallsBackToR = providedByR(read.name, SymbolKind.Value) || providedByR(read.name, SymbolKind.Function) && takesFunction;
		this.need(u, { anyOf: p.asColumn, providers: p.columnProviders, ...fallsBackToR ? { soft: true } : {} });
		const data = this.r.columns.dataRead(read);
		if(!p.byR && (this.r.columns.madeColumns(data) !== undefined || this.c.environments.has(rootFrame(data) ?? ''))) {
			this.r.made.add(where.id);
		}
		return true;
	}

	/** resolves a read of a variable no cell provides: R or a package attached may, a load of unseen names may, or the read fails */
	private resolveUnprovided(u: Use, p: Providers): void {
		const { read } = u;
		const base = p.byR ? PkgName.Base : this.r.packageOf(read.name);
		const node = this.c.ast.idMap.get(read.id);
		const named = RFunctionCall.isNamed(node) && Identifier.getName(node.functionName.content) === read.name;
		const unprovided: Unprovided = { base, named, unseen: base === undefined && named && p.exporting.length === 0, exporting: p.exporting, byR: p.byR };
		/* a function or value the cell's own unseen source, run before the read, may define, before another cell's `load` that may bind anything */
		if(base === undefined && p.exporting.length === 0 && this.c.unseenSources.get(this.cell)?.some(s => this.c.locate.endsBefore(s, read.id))) {
			return;
		}
		if(!this.resolveByAnyBinders(u, unprovided) && !this.resolveLacking(u, unprovided)) {
			this.resolveByPackages(u, unprovided);
		}
	}

	/** resolves a read to the cells whose `load` or `attach` may bind any name */
	private resolveByAnyBinders(u: Use, { base, exporting }: Unprovided): boolean {
		const { read, symbol } = u;
		const anyProviders = base === undefined ? this.others(o => o.effects.some(e => bindsAnyOf(e, symbol))) : [];
		if(anyProviders.length === 0) {
			return false;
		}
		/* a package attached anywhere may export the function (`read_csv` of `library(tidyverse)`) or lazy-load the data as well as a `load` binds it */
		let attaching: readonly string[];
		if(exporting.length > 0) {
			attaching = exporting;
		} else {
			attaching = read.call ? [...this.c.attachedAnywhere] : this.r.unknownAttached;
		}
		const attachers = attaching.map(l => resource(CellResource.Package, l));
		if(attachers.some(l => provides(this.f, l))) {
			return true;
		}
		/* only what an eval may bind is no reason the reader fails */
		const maybe = anyProviders.every(j => this.r.facts[j].effects.every(e => !bindsAnyOf(e, symbol) || 'maybe' in e && e.maybe === true));
		this.need(u, {
			anyOf:     [symbol, ...attachers],
			providers: uniqueArray([...anyProviders, ...this.providing(attachers)]).sort((a, b) => a - b),
			...maybe ? { soft: true } as const : {}
		});
		return true;
	}

	/** resolves a read the cell binds itself only after it to a lack */
	private resolveLacking(u: Use, { byR }: Unprovided): boolean {
		const { read, symbol, where } = u;
		const own = this.c.raw[this.cell].effects.filter(e => bindsSymbol(e.effect, symbol));
		const boundLater = own.some(e => this.c.graph.getVertex(e.at)?.cds === undefined)
			&& !own.some(e => where.range !== undefined && doneBefore(e.effect.range, where.range));
		if(read.soft !== true && !byR && !this.r.columns.mayBeColumn(read) && this.r.unknownAttached.length === 0 && boundLater) {
			this.lack(u);
			return true;
		}
		return false;
	}

	/** resolves a read to the skippers of the cell (an `eval` off, `knit_exit`), the packages exporting it, or the sources that may define it, else a lack or a need of the function itself */
	private resolveByPackages(u: Use, { base, named, unseen, exporting }: Unprovided): boolean {
		const { read, symbol } = u;
		const unbound = !read.call && read.soft !== true
			&& (read.deferred !== true || this.r.readsAlways(read) && Dataflow.targetsOf(this.c.graph, read.inner as NodeId, EdgeType.Reads).length === 0)
			&& base === undefined && !this.c.inFormula(read.id) && !this.r.columns.mayBeColumn(read);
		const skippers = unbound ? this.providing([ChunkOptions.eval.state, KnitExitState]) : [];
		if(skippers.length > 0) {
			this.need(u, { anyOf: [ChunkOptions.eval.state, KnitExitState], providers: skippers });
			return true;
		}
		const lazy = unbound && !this.r.columns.masked(read.id);
		const candidates = exporting.length > 0 || base !== undefined || !named && !lazy ? exporting : [...this.c.attachedAnywhere];
		const noLibs = !read.call && !lazy || base !== undefined && !this.c.attachedAnywhere.has(String(base));
		const libs = noLibs ? [] : candidates.map(l => resource(CellResource.Package, l));
		if(libs.some(l => provides(this.f, l)) || read.call && this.r.attachesUnseenExports(this.f)) {
			return true;
		}
		const sourcing = unseen ? [...this.c.unseenSources.keys()].filter(j => j !== this.cell) : [];
		for(const j of sourcing) {
			this.r.mayDefine.set(`${j} ${JSON.stringify(symbol)}`, [j, symbol]);
		}
		const unreadable = lazy || unseen && read.soft !== true && read.deferred !== true && !this.r.columns.masked(read.id);
		const libProviders = this.others((o, j) => libs.some(l => provides(o, l)) || sourcing.includes(j));
		if(libProviders.length > 0) {
			this.need({ ...u, where: { ...u.where, resource: CellResource.Package } }, {
				anyOf:     sourcing.length > 0 ? [...libs, symbol] : libs,
				providers: libProviders,
				...read.soft ? { soft: true } : {}
			});
		} else if(unreadable && read.of === undefined && !provides(this.f, symbol) && this.r.failsToRead(read.id, read.name)) {
			/* a read in the body of a function fails only as the function is called, so it stays a need of the call (see `of`) */
			this.lack(u);
		} else if(base === undefined && this.r.avoidable(read)) {
			this.need(u, { anyOf: [symbol], providers: [] });
		}
		return true;
	}
}
