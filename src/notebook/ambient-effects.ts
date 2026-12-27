import { SemanticCallTag } from '../dataflow/environments/built-in-props';
import { RNode } from '../r-bridge/lang-4.x/ast/model/model';
import type { NodeId } from '../r-bridge/lang-4.x/ast/model/processing/node-id';
import { DfgVertex } from '../dataflow/graph/vertex';
import { Dataflow } from '../dataflow/graph/df-helper';
import { OriginType } from '../dataflow/origin/dfg-get-origin';
import { type BrandedNamespace, Identifier } from '../dataflow/environments/identifier';
import { AmbientAccess, AmbientAccessKind } from '../dataflow/graph/ambient-access';
import { type AmbientAccessSummary, AmbientPart, AmbientVerb } from '../dataflow/environments/ambient-effect';
import { holds } from '../dataflow/internal/process/functions/call/built-in/built-in-ambient-state';
import { AmbientStateName } from '../dataflow/environments/ambient-state-name';
import { RGenerics, plotFunctionOwners, statedSignatureOf } from '../dataflow/environments/default-builtin-config';
import { RSymbol } from '../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import { RFunctionCall } from '../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { RArgument } from '../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { RBinaryOp } from '../r-bridge/lang-4.x/ast/model/nodes/r-binary-op';
import { CellRunner } from '../project/plugins/file-plugins/files/cell-runner';
import { CertainWarnings } from '../dataflow/fn/certain-warnings';
import { SourceRange } from '../util/range';
import { RPath } from '../util/files';
import { Ternary } from '../util/logic';
import { isBaseRPackage } from '../util/r-base-packages';
import { BuiltInProcName } from '../dataflow/environments/built-in-proc-name';
import { AnyName, DeviceState, PlotState, type TrackedState, WarnLevelState, WarnsAsErrorsState, WorkingDirectoryState, startsAfresh, trackedState } from './cell-states';
import { type CellEffect, type CellIndex, CellResource, SymbolKind, bindsSymbol, resource, variable } from './cell-facts-model';
import { type CellRead, type CellFactsCollector, type PlacedEffect, StatedSignatures } from './cell-facts-collector';
import type { Target } from './called-functions';

/** the tracked state an ambient state name stands for, if it stands for one */
function trackedOf(state: Identifier): TrackedState | undefined {
	return AmbientStateName.is(state) ? trackedState(state) : undefined;
}

/** the name of the attached package an effect binds, if it binds one */
function attachedNameOf(e: CellEffect): string | undefined {
	if('binds' in e && e.binds.resource === CellResource.Attached) {
		return e.binds.name;
	}
	if('bindsAny' in e && e.bindsAny === CellResource.Attached) {
		return AnyName;
	}
	return undefined;
}

/** the property naming the definition a function is run within, if any */
const ofTag = (of: NodeId | undefined): { of?: NodeId } => of === undefined ? {} : { of };

/**
 * The effects and reads of the state outside of variables: the plot and its device, the files read and written, the options,
 * the search path, and the warnings. Reads the ambient accesses of the dataflow per cell and of the functions the cells call.
 */
export class AmbientEffects {
	private readonly c:            CellFactsCollector;
	private readonly ran:          ReadonlyMap<NodeId, readonly Target[]>;
	/** the files a call reads that are not there */
	private readonly fileReads:    ReadonlyMap<NodeId, boolean>;
	/** the search path entry each `attach` call adds */
	private readonly entries = new Map<NodeId, TrackedState>();
	/** the search path entry each call detaches */
	private readonly detached = new Map<NodeId, TrackedState>();
	private readonly activeCloses: { readonly cell: CellIndex, readonly effect: PlacedEffect }[] = [];
	private functions:             ReadonlyMap<NodeId, AmbientAccess> | undefined;
	/** the reads of the options a cell is given in its header, by their ids */
	public readonly optionReads = new Set<NodeId>();

	constructor(collector: CellFactsCollector, ran: ReadonlyMap<NodeId, readonly Target[]>) {
		this.c = collector;
		this.ran = ran;
		this.fileReads = new Map(collector.deps.reads.flatMap(r => {
			if(r.nodeId === undefined || typeof r.value !== 'string') {
				return [];
			}
			return [[r.nodeId, !this.present(r.value, r.nodeId)] as const];
		}));
	}

	/** whether the file read exists, as given or relative to the file of the node */
	private present(read: string, at: NodeId): boolean {
		const { ctx, ast } = this.c;
		const file = ast.idMap.get(at)?.info.file;
		return ctx.files.hasFile(read) || file !== undefined && ctx.files.hasFile(RPath.join(RPath.dirname(file), read));
	}

	/** collects the ambient effects and reads of every cell, and the passes that tidy them */
	public collect(): void {
		this.collectCells();
		this.replayPrinted();
		this.softenPlotReads();
		this.dropReadsOfOpeningCall();
		this.dropConditionalRemovals();
		this.forbidCertainWarnings();
		this.dropActiveCloses();
		this.detach();
		this.readOptions();
	}

	/** the nodes of each cell that run outside of function bodies */
	private scopes(): readonly ReadonlySet<NodeId>[] {
		const scopes = this.c.cells.map(() => new Set<NodeId>());
		for(const [id] of this.c.graph.vertices(true)) {
			if(!this.c.bodies.has(id)) {
				scopes[this.c.locate.cellOf(id)]?.add(id);
			}
		}
		return scopes;
	}

	/** the ambient accesses within each cell, and within the functions its calls run */
	private collectCells(): void {
		for(const [cell, scope] of this.scopes().entries()) {
			this.apply(cell, Dataflow.sideEffects.ambientAccess(this.c.df, scope, { includeCallees: false }));
			for(const id of this.c.calls.filter(id => scope.has(id))) {
				for(const { node: fn, of } of this.ran.get(id) ?? []) {
					this.functions ??= Dataflow.sideEffects.ambientAccessOfFunctions(this.c.df, false);
					this.apply(cell, this.functions.get(fn) ?? AmbientAccess.empty, id, of);
					for(const e of this.c.bodyEffects.get(fn)) {
						this.into(cell, of === undefined ? e.effect : { ...e.effect, of }, id, e.at);
					}
				}
			}
		}
	}

	/** records the effect of the cell at the node, within the node `inner` of a function it calls */
	private into(cell: CellIndex, e: CellEffect, at: NodeId, inner?: NodeId): void {
		this.c.raw[cell].effects.push({ inner, ...this.c.placed(at, e) });
	}

	/** whether printing the node draws a plot `recordPlot()` recorded (`print(p)`) anew with base graphics, which later draws add to */
	private replaysRecorded(id: NodeId): boolean {
		const { ast, graph } = this.c;
		const node = ast.idMap.get(id);
		const prints = RFunctionCall.is(node) && this.c.tagged(node.info.id, SemanticCallTag.ShowsValue);
		const shown = prints ? RArgument.valueOf(node.arguments[0]) : node;
		return RSymbol.is(shown) && (Dataflow.origin(graph, shown.info.id) ?? []).some(o => {
			const def = o.type === OriginType.ReadVariableOrigin ? ast.idMap.get(o.id) : undefined;
			const assignment = def === undefined ? undefined : RNode.directParent(def, ast.idMap);
			const value = RBinaryOp.is(assignment) && assignment.lhs === def ? assignment.rhs : undefined;
			return RFunctionCall.is(value) && this.c.tagged(value.info.id, SemanticCallTag.RecordsPlot);
		});
	}

	/** applies the ambient accesses (of a call of a function with `call` and `of` set) to the cell */
	private apply(cell: CellIndex, ambient: AmbientAccess, call?: NodeId, of?: NodeId): void {
		this.applyWrites(cell, ambient, call, of);
		this.applyOpaqueGraphics(cell, ambient, call);
		this.applyReads(cell, ambient, call, of);
		this.applyKills(cell, ambient, call, of);
		for(const [name, ids] of ambient.variables) {
			for(const id of ids.values().filter(id => !this.c.isCall(id, BuiltInProcName.Rm))) {
				this.into(cell, { binds: variable(String(name), SymbolKind.Any), ...ofTag(of) }, call ?? id, id);
			}
		}
		for(const draw of ambient.draws) {
			this.applyDraw(cell, draw, call, of);
		}
	}

	/** the effects of what the ambient accesses write: the plot, the options, the search path, and files */
	private applyWrites(cell: CellIndex, ambient: AmbientAccess, call: NodeId | undefined, of: NodeId | undefined): void {
		const tag = ofTag(of);
		for(const [state, ids] of ambient[AmbientAccessKind.Write]) {
			if(state === AmbientStateName.plot) {
				for(const id of ids.values().filter(id => this.replaysRecorded(id))) {
					this.into(cell, { binds: PlotState, ...tag }, call ?? id, id);
				}
			}
			if(state === AmbientStateName.unknownOption) {
				for(const id of ids) {
					this.into(cell, { removes: WarnsAsErrorsState, ...tag }, call ?? id, id);
				}
			}
			const tracked = trackedOf(state);
			if(tracked === undefined) {
				continue;
			}
			for(const id of ids) {
				if(tracked.entry !== undefined && this.c.isCall(id, BuiltInProcName.Attach)) {
					this.entries.set(id, tracked);
				}
				if(tracked.entry === undefined || !this.c.isCall(id, BuiltInProcName.Detach)) {
					this.into(cell, { binds: tracked.symbol, ...tag }, call ?? id, id);
				}
			}
		}
	}

	/** the calls that read the graphics state without being stated to draw, which may open a plot */
	private applyOpaqueGraphics(cell: CellIndex, ambient: AmbientAccess, call: NodeId | undefined): void {
		for(const id of ambient[AmbientAccessKind.Read].get(AmbientStateName.graphics) ?? []) {
			const fn = this.c.qualified.get(id);
			if(!ambient.draws.has(id) && (fn === undefined || !this.statesDeviceUse(fn))) {
				this.c.opaque[cell].push({ at: call ?? id, inner: id });
			}
		}
	}

	/** whether the function is stated to use the device */
	private statesDeviceUse(fn: Identifier): boolean {
		return statedSignatureOf(StatedSignatures, Identifier.getName(fn), Identifier.getNamespace(fn))?.ambient?.some(a => a.family === AmbientPart.Device) === true;
	}

	/** whether the read of the state is certain: a read of a file not there needs the file or the directory it is in, other state (the seed, an option) is read either way */
	private readsOptionally(id: NodeId, { symbol }: TrackedState): boolean {
		const isFile = symbol.resource === CellResource.File;
		return this.fileReads.get(id) === true && (symbol.name === WorkingDirectoryState.name || isFile) || isFile && this.c.stopsOn(id);
	}

	/** the reads of the state the ambient accesses read */
	private applyReads(cell: CellIndex, ambient: AmbientAccess, call: NodeId | undefined, of: NodeId | undefined): void {
		for(const [state, ids] of ambient[AmbientAccessKind.Read]) {
			const tracked = trackedOf(state);
			if(tracked === undefined) {
				continue;
			}
			for(const id of ids) {
				this.c.raw[cell].reads.push({
					...tracked.symbol, id:    call ?? id, inner: id, call:  false, ...ofTag(of),
					soft:  this.readsOptionally(id, tracked) ? undefined : true
				});
			}
		}
	}

	/** the effects of what the ambient accesses remove: state, and the packages the search path loses */
	private applyKills(cell: CellIndex, ambient: AmbientAccess, call: NodeId | undefined, of: NodeId | undefined): void {
		for(const [state, ids] of ambient[AmbientAccessKind.Kill]) {
			const tracked = trackedOf(state);
			if(tracked === undefined) {
				continue;
			}
			const { entry } = tracked;
			for(const id of ids) {
				this.into(cell, { removes: entry === undefined ? tracked.symbol : resource(CellResource.Package, entry), ...ofTag(of) }, call ?? id, id);
			}
			if(entry !== undefined) {
				for(const id of ids) {
					this.detached.set(id, tracked);
				}
			}
		}
	}

	/** whether the access may happen for the arguments of the draw */
	private mayHappen(a: AmbientAccessSummary, draw: NodeId): boolean {
		const node = this.c.ast.idMap.get(draw);
		const args = RFunctionCall.is(node) ? node.arguments : [];
		return (a.when === undefined || holds(a.when, args) !== Ternary.Never) && (a.unless === undefined || holds(a.unless, args) !== Ternary.Always);
	}

	/** the function a draw calls and what the device accesses of its stated signature do */
	private drawnBy(draw: NodeId) {
		const vertex = this.c.graph.getVertex(draw);
		/* a draw flowR resolves to no function of R (a generic a method of the notebook extends, `plot` within `plot.smry`) does what R's function of that name states */
		const fn = this.c.qualified.get(draw) ?? (DfgVertex.isFunctionCall(vertex) && Identifier.getNamespace(vertex.name) === undefined ? vertex.name : undefined);
		const signature = fn === undefined ? undefined : statedSignatureOf(StatedSignatures, Identifier.getName(fn), Identifier.getNamespace(fn));
		const accesses = signature?.ambient?.filter(a => a.family === AmbientPart.Device).flatMap(a => a.accesses)
			.filter(a => (a.part === AmbientPart.Plot || a.part === AmbientPart.Device) && this.mayHappen(a, draw)) ?? [];
		return { fn, signature, accesses };
	}

	/** whether a function of a package of the same name (`geojson::polygon`), stated only for another package, may draw nothing, unless it is a method of R's generic (`lines`) */
	private maybeNoDraw(fn: Identifier | undefined, pkg: BrandedNamespace | undefined): boolean {
		const ns = fn === undefined ? undefined : Identifier.getNamespace(fn);
		return fn !== undefined && ns !== undefined && !isBaseRPackage(String(ns)) && pkg !== ns
			&& !plotFunctionOwners(Identifier.getName(fn)).includes(ns) && !RGenerics.has(Identifier.getName(fn));
	}

	/** the reads and effects of a call that draws, resets, or closes the plot */
	private applyDraw(cell: CellIndex, draw: NodeId, call: NodeId | undefined, of: NodeId | undefined): void {
		const { fn, signature, accesses } = this.drawnBy(draw);
		const tag = ofTag(of);
		const does = (verb: AmbientVerb) => accesses.some(a => a.access === verb);
		const closesActive = accesses.some(a => a.access === AmbientVerb.Closes && !a.names.includes('every'));
		const adds = does(AmbientVerb.Adds) && !does(AmbientVerb.Resets);
		const runner = this.c.cells[cell].runner;
		if(adds || closesActive && !startsAfresh(runner, PlotState.name)) {
			const startsPlot = (a: typeof accesses[number]) => a.orStarts === 'plot' || a.orStarts === 'device' && (runner ?? CellRunner.Session) === CellRunner.Session;
			const orStarts = adds && accesses.some(startsPlot);
			const soft = orStarts || this.maybeNoDraw(fn, signature?.pkg);
			this.c.raw[cell].reads.push({
				...PlotState,
				id:    call ?? draw,
				inner: draw,
				call:  false,
				...tag,
				...adds ? {} : { or: [DeviceState] },
				...soft ? { soft: true } : {}
			});
		}
		if(does(AmbientVerb.Resets)) {
			this.into(cell, { binds: PlotState, ...tag }, call ?? draw, draw);
		}
		if(does(AmbientVerb.Closes)) {
			this.into(cell, { removes: PlotState, ...tag }, call ?? draw, draw);
			if(closesActive) {
				this.activeCloses.push({ cell, effect: this.c.raw[cell].effects[this.c.raw[cell].effects.length - 1] });
			}
		}
	}

	/** a recorded plot on a line of its own is printed, and so drawn anew (the dataflow notes that print at the symbol, which is no call) */
	private replayPrinted(): void {
		const { locate, ast } = this.c;
		for(const top of locate.unitOf.keys().filter(t => RSymbol.is(ast.idMap.get(t)) && this.replaysRecorded(t))) {
			this.c.effect(top, { binds: PlotState });
		}
	}

	/** whether the read is one of the plot, that nothing softened yet */
	private isHardPlotRead(u: CellRead): boolean {
		return u.resource === CellResource.State && u.name === PlotState.name && u.soft !== true;
	}

	/** a plot a call flowR cannot see may have opened before need not come from another cell */
	private softenPlotReads(): void {
		const { locate } = this.c;
		for(const [cell, r] of this.c.raw.entries()) {
			const opened = (u: CellRead) => this.c.opaque[cell].some(o => {
				if(locate.endsBefore(o.at, u.id)) {
					return true;
				}
				return o.at === u.id && u.inner !== undefined && locate.endsBefore(o.inner, u.inner);
			});
			r.reads = r.reads.map(u => this.isHardPlotRead(u) && opened(u) ? { ...u, soft: true } : u);
		}
	}

	/** a draw within an argument of the call opening the plot (`plot(x, panel.first = abline(h = 2))`) runs once the call opened it */
	private dropReadsOfOpeningCall(): void {
		const { ast } = this.c;
		for(const r of this.c.raw) {
			const opens = r.effects.filter(e => bindsSymbol(e.effect, PlotState)).map(e => e.inner ?? e.at);
			const insideOpening = (u: CellRead) => {
				const where = u.inner ?? u.id;
				return opens.some(at => at !== where && RNode.findEnclosing(where, ast.idMap, n => n.info.id === at) !== undefined);
			};
			r.reads = r.reads.filter(u => u.resource !== CellResource.State || u.name !== PlotState.name || !insideOpening(u));
		}
	}

	/** whether the node only happens under a condition */
	private conditional(id: NodeId | undefined): boolean {
		return id !== undefined && (this.c.graph.getVertex(id)?.cds?.length ?? 0) > 0;
	}

	/** removals under a condition are no removals, and a level of warnings set removes the warnings as errors unless the same call sets that */
	private dropConditionalRemovals(): void {
		for(const r of this.c.raw) {
			r.effects = r.effects.filter(({ at, inner, effect: e }) => {
				const removal = 'removes' in e || 'clears' in e || bindsSymbol(e, WarnsAsErrorsState);
				return !removal || !this.conditional(at) && !this.conditional(inner);
			});
			const sure = new Set(r.effects.filter(({ effect: e }) => bindsSymbol(e, WarnsAsErrorsState)).map(e => e.at));
			r.effects = r.effects.flatMap(e => bindsSymbol(e.effect, WarnLevelState) && !sure.has(e.at) ? [e, this.removesWarningsAsErrors(e)] : [e]);
		}
	}

	/** the effect removing that warnings are errors, as the effect setting the level of warnings does at the same place */
	private removesWarningsAsErrors(e: PlacedEffect): PlacedEffect {
		return { ...e, effect: { removes: WarnsAsErrorsState, ...ofTag(e.effect.of), range: e.effect.range, unit: e.effect.unit } };
	}

	/** the reads that ban warnings which certainly happen, unless a level of warnings is set before, or the names a removal given by name forbids are bound */
	private forbidCertainWarnings(): void {
		const { locate, resolveInfo, raw } = this.c;
		for(const top of locate.unitOf.keys().filter(t => locate.cellOf(t) >= 0)) {
			const { effects, reads } = raw[locate.cellOf(top)];
			const forbid = (id: NodeId, unless?: string) => {
				if(!effects.some(({ at, effect }) => bindsSymbol(effect, WarnLevelState) && locate.before(at, id) <= 0)) {
					reads.push({ ...WarnsAsErrorsState, id, call: false, absent: true, ...unless === undefined ? {} : { unless: [variable(unless, SymbolKind.Any)] } });
				}
			};
			for(const site of CertainWarnings.sites(top, resolveInfo)) {
				forbid(site);
			}
			for(const { id, names } of CertainWarnings.removals(top, resolveInfo)) {
				for(const n of names
					.filter(n => !effects.some(({ at, effect: e }) => bindsSymbol(e, variable(n, SymbolKind.Any)) && locate.before(at, id) < 0))) {
					forbid(id, n);
				}
			}
		}
	}

	/** a close of the active device in a cell is none if another cell opens one */
	private dropActiveCloses(): void {
		const opensDevice = (cell: CellIndex) => this.c.raw.some((r, j) => j !== cell && r.effects.some(e => bindsSymbol(e.effect, DeviceState)));
		for(const { cell, effect } of this.activeCloses.filter(c => opensDevice(c.cell))) {
			this.c.raw[cell].effects = this.c.raw[cell].effects.filter(e => e !== effect);
		}
	}

	/** the reads of what a `detach` removes from the search path, and the removal of what the detached attach brought */
	private detach(): void {
		const { locate, ast, raw } = this.c;
		const attaches = this.c.topCalls(BuiltInProcName.Attach).map(([id]) => id).toArray().sort((a, b) => locate.before(a, b));
		for(const [id] of this.c.topCalls(BuiltInProcName.Detach)) {
			const entry = this.detached.get(id);
			const by = entry === undefined ? attaches.filter(a => locate.before(a, id) < 0).slice(-1) : attaches.filter(a => this.entries.get(a)?.symbol.name === entry.symbol.name);
			if(entry !== undefined) {
				const detached = by.length > 0 ? entry.symbol : resource(CellResource.Package, entry.entry as string);
				this.c.read({ ...detached, id, call: false });
			}
			for(const { effect: e } of raw.flatMap(r => r.effects).filter(e => by.some(a => RNode.findEnclosing(e.at, ast.idMap, n => n.info.id === a) !== undefined))) {
				const name = attachedNameOf(e);
				if(name !== undefined) {
					this.c.effect(id, { removes: resource(CellResource.Attached, name) });
				}
			}
		}
	}

	/** the reads of the variables the options of a cell name, and those the cell reads once knitr evaluates the options after the cell */
	private readOptions(): void {
		const { cells, raw } = this.c;
		for(const [i, cell] of cells.entries()) {
			for(const name of cell.reads ?? []) {
				this.optionReads.add(`${i}-option-${name}`);
				raw[i].reads.push({ ...variable(name, SymbolKind.Any), id: `${i}-option-${name}`, call: false, range: SourceRange.from(cell.head ?? cell.from, 1) });
			}
		}
		/* what the cell binds itself is there once knitr evaluates these */
		for(const [i, cell] of cells.entries()) {
			for(const name of cell.readsAfter?.filter(name => !raw[i].effects.some(e => bindsSymbol(e.effect, variable(name, SymbolKind.Any)))) ?? []) {
				this.optionReads.add(`${i}-option-after-${name}`);
				raw[i].reads.push({ ...variable(name, SymbolKind.Any), id: `${i}-option-after-${name}`, call: false, range: SourceRange.from(cell.tail ?? cell.to, 1) });
			}
		}
	}
}
