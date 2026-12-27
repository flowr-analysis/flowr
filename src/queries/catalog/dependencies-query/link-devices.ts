import { Resolve } from '../../../dataflow/environments/resolve-helper';
import { NodeValue } from '../../../dataflow/eval/resolve/node-value';
import { RValue } from '../../../dataflow/eval/values/r-value';
import { FunctionArgument } from '../../../dataflow/graph/graph';
import { isNotUndefined } from '../../../util/assert';
import type { DependencyInfo } from './dependencies-query-format';
import { FunctionSemantics } from '../../../dataflow/fn/function-semantics';
import type { NormalizedAst } from '../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import type { DataflowInformation } from '../../../dataflow/info';
import { callFnProps } from '../../../dataflow/environments/query-fn-props';
import { SemanticCallTag, type PropSelector, ArgProp  } from '../../../dataflow/environments/built-in-props';
import { type DataflowGraphVertexFunctionCall, VertexType, DfgVertex } from '../../../dataflow/graph/vertex';
import { Identifier } from '../../../dataflow/environments/identifier';
import type { ReadOnlyFlowrAnalyzerContext } from '../../../project/context/flowr-analyzer-context';
import { SourceRange } from '../../../util/range';
import type { NodeId } from '../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { isPlot } from './plot-objects';
import { echoedPlots } from './implicit-echo';
import { rootsReaching } from './plot-description';
import { argumentRoles, type FlowMemo, lastPlotRead, makeFlowMemo } from './data-flow';
import { AmbientAccessKind } from '../../../dataflow/graph/ambient-access';
import { AmbientStateName } from '../../../dataflow/environments/ambient-state-name';
import { Dataflow } from '../../../dataflow/graph/df-helper';
import { EdgeType } from '../../../dataflow/graph/edge';
import { getOrSet } from '../../../util/collections/defaultmap';

function callHas(id: NodeId, dataflow: DataflowInformation, props: PropSelector): boolean {
	return FunctionSemantics.call.props.hasAny(callFnProps(id, dataflow), props);
}

/** A plot object shown: at `site` the `value` built from the plot created at `root` is printed or saved. */
export interface PlotShowing {
	readonly site:  NodeId
	readonly value: NodeId
	readonly root:  NodeId
}

/** The plots that are objects, like a ggplot, which draw only when printed, where base graphics draw at once. */
export function plotObjects(plots: readonly DependencyInfo[], dataflow: DataflowInformation, ast: NormalizedAst): Set<NodeId> {
	return new Set(plots.filter(p => p.nodeId !== undefined && !p.linkedIds?.length && isPlot(ast.idMap.get(p.nodeId), dataflow)).map(p => p.nodeId as NodeId));
}

/**
 * Where the plot `objects` are shown, in source order: echoed by the top level, or handed as a value to an output, as `print(p)` or `ggsave("a.png", p)`,
 * or else, as `ggsave("a.png")` does, the last plot.
 */
export function plotShowings(written: readonly DependencyInfo[], objects: ReadonlySet<NodeId>, dataflow: DataflowInformation, ast: NormalizedAst, ctx: ReadOnlyFlowrAnalyzerContext, memo: FlowMemo = makeFlowMemo()): PlotShowing[] {
	const echoed = ctx.config.project.assumeImplicitEcho === false ? [] : echoedPlots(ast, dataflow, objects).map(id => [id, id] as const);
	const handed = written.flatMap(({ nodeId }) => {
		const call = nodeId === undefined ? undefined : dataflow.graph.getVertex(nodeId);
		if(!DfgVertex.isFunctionCall(call)) {
			return [];
		}
		const values = argumentRoles(dataflow, call, memo).filter(([, roles]) => (roles & (ArgProp.Value | ArgProp.Alias)) !== 0).map(([arg]) => arg);
		return (values.length > 0 ? values : lastPlotRead(call.id, dataflow)).map(arg => [call.id, arg] as const);
	});
	return [...echoed, ...handed]
		.flatMap(([site, value]) => rootsReaching({ dataflow, normalize: ast, memo }, value, objects).map(root => ({ site, value, root })))
		.sort((a, b) => SourceRange.compare(ast.idMap.get(a.site)?.location ?? SourceRange.invalid(), ast.idMap.get(b.site)?.location ?? SourceRange.invalid()));
}

/** Whether the showing draws onto the open device, as printing does, rather than writing a file of its own, as `ggsave` does. */
export function drawsOnDevice({ site, value }: PlotShowing, dataflow: DataflowInformation): boolean {
	return site === value || callHas(site, dataflow, SemanticCallTag.Prints);
}

/** the number of the first device R opens, as `1` is the null device */
const FirstDevice = 2;

/**
 * The device each of the `ids` is drawn on, in source order: the opener of the device current at it, followed by the call closing that device if one does,
 * empty if none is open. `files` names the file each opener writes.
 * Openers are the `write` entries that draw ({@link SemanticCallTag.Graphics}), other than what a call prints, closers the calls that end a device ({@link SemanticCallTag.Closes}).
 * A copy of the active device (`dev.copy`, `dev.print`) holds the plot drawn on it so far as well.
 */
export function inDevices(ids: Iterable<NodeId>, written: readonly DependencyInfo[], dataflow: DataflowInformation, ast: NormalizedAst, ctx: ReadOnlyFlowrAnalyzerContext): { readonly files: ReadonlyMap<NodeId, string>, readonly order: readonly (readonly [NodeId, readonly NodeId[]])[] } {
	/* only a call of a name some built-in closing a device goes by can close one, which spares asking every call */
	const closers = new Set(ctx.env.builtInIndex.with(SemanticCallTag.Closes).map(n => Identifier.getName(n)));
	const files = new Map(written
		.filter(w => w.nodeId !== undefined && w.value !== undefined && !w.implicit && callHas(w.nodeId, dataflow, SemanticCallTag.Graphics))
		.map(w => [w.nodeId as NodeId, w.value as string]));
	const closed = new Set(dataflow.graph.verticesOfType(VertexType.FunctionCall)
		.filter(([id, call]) => closers.has(Identifier.getName(call.name)) && callHas(id, dataflow, SemanticCallTag.Closes) && callHas(id, dataflow, SemanticCallTag.Graphics)).map(([id]) => id));
	const drawn = new Set(ids);
	const bySource = (ids: Iterable<NodeId>) => [...ids].flatMap(id => {
		const at = ast.idMap.get(id)?.location; return at ? [[id, at] as const] : [];
	}).sort(([, a], [, b]) => SourceRange.compare(a, b)).map(([id]) => id);
	/* a new plot, as `plot(1)`, starts the plot without adding to it */
	const startsPlot = (id: NodeId) => {
		const access = dataflow.graph.ambientAccessOf(id);
		return access?.[AmbientAccessKind.Write].has(AmbientStateName.plot) && !access[AmbientAccessKind.Read].has(AmbientStateName.plot);
	};
	const switched = new Set(dataflow.graph.verticesOfType(VertexType.FunctionCall).filter(([, call]) => Identifier.getName(call.name) === 'dev.set').map(([id]) => id));
	const located = bySource(new Set([...files.keys(), ...closed, ...switched, ...drawn]));
	/* each device open by its number, as its opener and, once it is closed, its closer, shared by everything drawn on it */
	const open = new Map<number, NodeId[]>();
	let current = FirstDevice;
	/* the device R goes on with if `from` is not open, the next one, starting over after the last */
	const nextOpen = (from: number) => {
		const numbers = open.keys().toArray().sort((a, b) => a - b);
		return numbers.find(n => n >= from) ?? numbers[0] ?? FirstDevice;
	};
	/* the device `dev.off(which)` or `dev.set(which)` names, the current one if it names none we know */
	const named = (id: NodeId) => {
		const which = (dataflow.graph.getVertex(id) as DataflowGraphVertexFunctionCall).args.map(a => FunctionArgument.getReference(a)).find(isNotUndefined);
		const value = which === undefined ? undefined : NodeValue.soleOf(which, Resolve.info(dataflow.graph, ctx));
		return (value && RValue.numberOf(value)) ?? current;
	};
	const order: [NodeId, readonly NodeId[]][] = [];
	for(const id of located) {
		if(files.has(id)) {
			/* a copy of the active device, as `dev.copy(png, "a.png")`, holds its plot, one put on disk at once, as `dev.print`, opens no device */
			const access = dataflow.graph.ambientAccessOf(id);
			const read = access?.[AmbientAccessKind.Read].has(AmbientStateName.device) && !closed.has(id) ? bySource(Dataflow.targetsOf(dataflow.graph, id, EdgeType.Reads).filter(t => !closed.has(t))) : undefined;
			const copied = read?.slice(Math.max(0, read.findLastIndex(startsPlot))).filter(t => drawn.has(t));
			const device = [id];
			order.push(...(copied ?? []).map(t => [t, device] as [NodeId, NodeId[]]));
			if(copied === undefined || access?.[AmbientAccessKind.Write].has(AmbientStateName.deviceOpener)) {
				/* a new device takes the first free number */
				for(current = FirstDevice; open.has(current);) {
					current++;
				}
				open.set(current, device);
			}
		} else if(closed.has(id)) {
			const closing = Identifier.getName((dataflow.graph.getVertex(id) as DataflowGraphVertexFunctionCall).name) === 'graphics.off' ? open.keys().toArray() : [named(id)];
			for(const device of closing) {
				open.get(device)?.push(id);
				open.delete(device);
			}
			current = nextOpen(current);
		} else if(switched.has(id)) {
			current = nextOpen(named(id));
		} else {
			order.push([id, open.get(current) ?? []]);
		}
	}
	return { files, order };
}

/**
 * Names the file each visualization lands in, and the statements that build it.
 *
 * A device opener (`pdf("a.pdf")`) takes every plot until the device is closed (`dev.off()`), so those plots
 * end up in its file instead of on screen; a plot outside any open device keeps the value it had. Every plot
 * that lands in a file also reports the statements it takes to produce that file in
 * {@link DependencyInfo#parts}: the addons drawn onto it, plus the device opener and closer around it (see {@link inDevices}).
 * Closing a device ends the plot, so an addon after it builds whatever device is open then, not this file.
 * A plot object, like a ggplot, is drawn where it is printed (see {@link plotShowings}), and only where it is created if it is never printed.
 */
export function linkPlotsToDevices(written: readonly DependencyInfo[], plots: DependencyInfo[], dataflow: DataflowInformation, ast: NormalizedAst, ctx: ReadOnlyFlowrAnalyzerContext): void {
	const plotAt = new Map<NodeId, number>();
	const linkOf = new Map<NodeId, readonly NodeId[]>();
	for(const [at, { nodeId, linkedIds }] of plots.entries()) {
		if(nodeId !== undefined) {
			plotAt.set(nodeId, at);
			if(linkedIds?.length) {
				linkOf.set(nodeId, linkedIds);
			}
		}
	}
	const drawnAt = new Map(plotShowings(written, plotObjects(plots, dataflow, ast), dataflow, ast, ctx).filter(s => drawsOnDevice(s, dataflow)).map(s => [s.site, s.root]));
	const printed = new Set(drawnAt.values());
	const { files, order } = inDevices([...plotAt.keys().filter(id => !printed.has(id)), ...drawnAt.keys()], written, dataflow, ast, ctx);

	/* the device each plot is drawn on, what each addon draws onto, and the creation each device window is currently showing */
	const around = new Map<NodeId, readonly NodeId[]>();
	const builds = new Map<NodeId, NodeId>();
	const showing = new Map<NodeId | undefined, NodeId>();
	for(const [id, device] of order) {
		const drawn = drawnAt.get(id) ?? id;
		const plot = plotAt.get(drawn) as number;
		const window = device[0];
		if(window !== undefined) {
			around.set(drawn, device);
			plots[plot] = { ...plots[plot], value: files.get(window), savedTo: files.get(window) };
		}
		const linked = linkOf.get(drawn);
		if(linked === undefined) {
			/* a creation: whatever is drawn on this device from here on adds to it, as R keeps it current */
			showing.set(window, drawn);
			continue;
		}
		/*
		 * Prefer what the dataflow linked the addon to, which knows about `p <- ggplot(); p + geom_point()`.
		 * It only tracks position, though, so an addon after a nested device closed still points into that
		 * device; R hands the drawing back to the plot the restored device is showing, so take that instead.
		 */
		const inWindow = linked.find(to => (around.get(to)?.[0]) === window);
		const target = inWindow ?? showing.get(window);
		if(target !== undefined) {
			builds.set(id, target);
		}
	}

	const addonsOf = new Map<NodeId, NodeId[]>();
	for(const [addon, creation] of builds) {
		getOrSet(addonsOf, creation, () => []).push(addon);
	}
	for(const [id, index] of plotAt) {
		const parts = [...addonsOf.get(id) ?? [], ...around.get(id) ?? []];
		if(parts.length > 0) {
			plots[index] = { ...plots[index], parts };
		}
	}
}
