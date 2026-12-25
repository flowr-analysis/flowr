import type { NormalizedAst, ParentInformation } from '../r-bridge/lang-4.x/ast/model/processing/decorate';
import { RNode } from '../r-bridge/lang-4.x/ast/model/model';
import { NodeId } from '../r-bridge/lang-4.x/ast/model/processing/node-id';
import { DfgVertex } from '../dataflow/graph/vertex';
import { Dataflow } from '../dataflow/graph/df-helper';
import { type BrandedIdentifier, type BrandedNamespace, Identifier } from '../dataflow/environments/identifier';
import { RSymbol } from '../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import { RAccess } from '../r-bridge/lang-4.x/ast/model/nodes/r-access';
import { EmptyArgument, RFunctionCall } from '../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { RArgument } from '../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { RBinaryOp } from '../r-bridge/lang-4.x/ast/model/nodes/r-binary-op';
import { RPipe } from '../r-bridge/lang-4.x/ast/model/nodes/r-pipe';
import { RUnaryOp } from '../r-bridge/lang-4.x/ast/model/nodes/r-unary-op';
import { isRNull } from '../abstract-interpretation/data-frame/arguments';
import { MaxDatasetColumns, datasetShape } from '../util/r-datasets';
import { BuiltInProcName } from '../dataflow/environments/built-in-proc-name';
import type { DataflowGraph } from '../dataflow/graph/graph';
import { FrameColumnRole, FrameColumns, FrameMakerOptions } from '../dataflow/environments/default-builtin-config';
import { NodeValue } from '../dataflow/eval/resolve/node-value';
import type { ResolveInfo } from '../dataflow/eval/resolve/alias-tracking';
import { EnvironmentParent } from '../dataflow/environments/environment-parent';
import { symbolOrStringName } from '../dataflow/internal/process/functions/call/built-in/built-in-library';
import { RString } from '../r-bridge/lang-4.x/ast/model/nodes/r-string';

/**
 * What a binding does to the columns of the frame it binds, in the order it does it: add one, drop one, or keep only some (`select(d, a, b)`).
 * @example `{ add: 'b' }` for `d$b <- 1`, `{ keep: ['a', 'b'] }` for `select(d, a, b)`
 */
export type ColumnOp = { readonly add: string } | { readonly drop: string } | { readonly keep: readonly string[] } | { readonly any: true };

/**
 * The columns the operation names.
 * @example
 * ```ts
 * opColumns({ keep: ['a', 'b'] }); // ['a', 'b']
 * ```
 */
export function opColumns(o: ColumnOp): readonly string[] {
	if('add' in o) {
		return [o.add];
	} else if('drop' in o) {
		return [o.drop];
	}
	return 'keep' in o ? o.keep : [];
}

/** whether the symbol is the name a call is made by (`c` in `c(1, 2)`), which reads no column */
function isCalledName(symbol: RNode<ParentInformation>, ast: NormalizedAst): boolean {
	const parent = RNode.directParent(symbol, ast.idMap);
	return RFunctionCall.is(parent) && RFunctionCall.isNamed(parent) && parent.functionName === symbol;
}

/** How the column helpers learn what a node holds and which function a call calls, as flowR resolved them. */
export interface FrameResolution {
	readonly graph:       DataflowGraph
	readonly ast:         NormalizedAst
	readonly resolveInfo: ResolveInfo
	/** the names some cell binds, which a call of that name may or may not reach, depending on the order of the cells */
	readonly shadowed:    ReadonlySet<BrandedIdentifier>
	calledFunction(id: NodeId): Identifier | undefined
}

/**
 * The columns the definition `def` of a frame adds (`d$c <- 1`, `d <- d |> mutate(c = 1)`), leaving out one it reads as well
 * (`d$c <- d$c * 2`), which was there before, and whether the value it binds builds on the frame (so it `keeps` its columns).
 */
export function addedColumns(def: NodeId, c: FrameResolution, keeps: boolean, attached: ReadonlySet<string>): { ops: readonly ColumnOp[], keeps: boolean } {
	const { graph, ast } = c;
	const origin = (n: RNode<ParentInformation>) => DfgVertex.hasAnyOrigin(graph.getVertex(n.info.id), [BuiltInProcName.Assignment, BuiltInProcName.Replacement]);
	const found = ast.idMap.get(RNode.findEnclosing(def, ast.idMap, origin) ?? '');
	const target = RFunctionCall.is(found) ? undefined : found;
	const assignment = RAccess.is(target) ? RNode.directParent(target, ast.idMap) : target;
	if(target !== undefined && (!RBinaryOp.is(assignment) || !RAccess.is(target) && !RNode.collectAllIds(assignment.lhs).has(def))) {
		return { ops: [], keeps };
	}
	if(found !== undefined && FrameColumns.plays(c.calledFunction(found.info.id), FrameColumnRole.NamesColumns)) {
		const outer = RNode.directParent(found, ast.idMap);
		const indexed = RAccess.is(outer) && outer.accessed === found;
		const assigned = indexed ? RNode.directParent(outer, ast.idMap) : outer;
		const names = RBinaryOp.is(assigned) && assigned.lhs === (indexed ? outer : found) ? stringsOf(assigned.rhs, c) : [];
		if(names.length === 0) {
			return { ops: [{ any: true }], keeps: true };
		}
		return { ops: indexed ? names.map(add => ({ add })) : [{ keep: names }], keeps: true };
	}
	const piped = RFunctionCall.is(found) ? found.arguments[1] : undefined;
	let value: RNode<ParentInformation> | undefined;
	if(!RBinaryOp.is(assignment)) {
		value = RArgument.valueOf(piped);
	} else {
		value = assignment.rhs === target ? assignment.lhs : assignment.rhs;
	}
	const within = (node: RNode<ParentInformation> | undefined) => [...RNode.collectAllIds(node)].map(id => ast.idMap.get(id));
	const frame = NodeId.recoverBareName(def, ast.idMap);
	const columnOf = (node: RNode<ParentInformation> | undefined) => {
		const last = RAccess.is(node) && RSymbol.is(node.accessed) && node.accessed.content === frame ? node.access[node.access.length - 1] : undefined;
		const at = RArgument.valueOf(last);
		return RSymbol.is(at) && !RAccess.isNamed(node) ? undefined : symbolOrStringName(at);
	};
	/* in a data mask (`mutate(d, b = b + 1)`) a bare symbol reads the column, but not the name of a call (`c(1, 2)`) */
	const readsColumn = (node: RNode<ParentInformation> | undefined, name: BrandedIdentifier | undefined) => within(node).some(n => columnOf(n) === name);
	const reads = (node: RNode<ParentInformation> | undefined, name: BrandedIdentifier | undefined) => {
		return readsColumn(node, name) || within(node).some(n => RSymbol.is(n) && n.content === name && !isCalledName(n, ast));
	};
	if(RAccess.is(target)) {
		const name = columnOf(target);
		if(name === undefined) {
			return { ops: [{ any: true }], keeps: true };
		}
		/* outside of a data mask, `d$b <- b` reads the variable `b`, only `d$b` reads the column */
		if(readsColumn(value, name)) {
			return { ops: [], keeps: true };
		}
		return { ops: [isRNull(value) ? { drop: String(name) } : { add: String(name) }], keeps: true };
	}
	const adds = (node: RNode<ParentInformation> | undefined, piped = false): ColumnOp[] => {
		if(node !== undefined && DfgVertex.hasOrigin(graph.getVertex(node.info.id), BuiltInProcName.Pipe)) {
			return pipeParts(node).flatMap((n, i) => adds(n, i > 0));
		}
		if(RAccess.is(node) && node.operator === '[') {
			const names = indexedColumns(node, c).names;
			return [...adds(node.accessed), ...names.length > 0 ? [{ keep: names }] : []];
		}
		if(!RFunctionCall.is(node)) {
			return [];
		}
		const fn = c.calledFunction(node.info.id);
		const data = piped ? undefined : node.arguments.find(a => a !== EmptyArgument && a.name === undefined);
		const args = node.arguments.flatMap(a => a === EmptyArgument || a === data ? [] : [a]);
		const before = adds(RArgument.valueOf(data));
		const named = (a: RArgument<ParentInformation>) => a.name === undefined ? undefined : String(Identifier.getName(a.name.content));
		const plays = (role: FrameColumnRole) => FrameColumns.plays(fn, role);
		if(plays(FrameColumnRole.Selects)) {
			/* `select(d, id, month = m)` keeps `m` under the name `month` */
			const renamed = args.flatMap(a => named(a) !== undefined && RSymbol.is(a.value) ? [[named(a) as string, RString.unquote(a.value.lexeme)] as const] : []);
			const plain = selection(args.filter(a => a.name === undefined).map(a => a.value), c);
			const kept = plain.length === 1 && 'keep' in plain[0] ? plain[0].keep : undefined;
			return [...before, ...kept !== undefined ? [{ keep: [...kept, ...renamed.map(([to]) => to)] }]
				: [...plain, ...plain.length === 0 ? [] : renamed.flatMap(([to, from]): ColumnOp[] => [{ drop: from }, { add: to }])]];
		}
		if(plays(FrameColumnRole.SelectsByArgument)) {
			const select = args.find(a => named(a) === 'select');
			return [...before, ...select === undefined ? [] : selection([select.value], c)];
		}
		if(plays(FrameColumnRole.Joins) || plays(FrameColumnRole.BindsNamed)) {
			const binds = plays(FrameColumnRole.BindsNamed);
			return [...before, ...args.map((a): ColumnOp => {
				const name = named(a);
				return name === undefined || !binds ? { any: true } : { add: name };
			})];
		}
		if(plays(FrameColumnRole.SetsNames)) {
			const names = stringsOf(args.find(a => a.name === undefined || named(a) === 'nm'), c);
			return names.length === 0 ? before : [...before, { keep: names }];
		}
		if(plays(FrameColumnRole.Renames)) {
			return [...before, ...args.flatMap(a => RSymbol.is(a.value) && named(a) !== undefined ? [{ drop: String(Identifier.getName(a.value.content)) }, { add: named(a) as string }] : [])];
		}
		if(plays(FrameColumnRole.AssignsWithin)) {
			const assignsNew = (n: RNode<ParentInformation> | undefined): n is RBinaryOp<ParentInformation> & { lhs: RSymbol<ParentInformation> } => {
				return RBinaryOp.is(n) && DfgVertex.hasOrigin(graph.getVertex(n.info.id), BuiltInProcName.Assignment) && RSymbol.is(n.lhs) && !reads(n.rhs, Identifier.getName(n.lhs.content));
			};
			return [...before, ...args.flatMap(a => within(a.value).filter(assignsNew).map(n => ({ add: String(Identifier.getName(n.lhs.content)) })))];
		}
		if(FrameColumns.playsAny(fn, [FrameColumnRole.KeepsColumns, FrameColumnRole.ConvertsFrame], true)) {
			return before;
		} else if(!plays(FrameColumnRole.AddsNamed)) {
			return [...before, { any: true }];
		}
		return [...before, ...args.flatMap(a => {
			const name = named(a);
			return name === undefined || isRNull(a.value) || reads(a.value, name) ? [] : [{ add: name }];
		})];
	};
	const dataset = (node: RNode<ParentInformation> | undefined): readonly string[] | undefined => {
		if(RFunctionCall.is(node) && DfgVertex.hasOrigin(graph.getVertex(node.info.id), BuiltInProcName.NewEnv)) {
			return [];
		}
		const list = EnvironmentParent.listOf(node, graph, c.shadowed);
		if(list !== undefined) {
			const names = list.arguments.map(a => a === EmptyArgument || a.name === undefined ? undefined : String(Identifier.getName(a.name.content)));
			return names.every(n => n !== undefined) ? names : undefined;
		}
		const fn = RFunctionCall.is(node) ? c.calledFunction(node.info.id) : undefined;
		if(RFunctionCall.is(node) && FrameColumns.plays(fn, FrameColumnRole.ConvertsFrame)) {
			return node.arguments.length === 1 ? dataset(RArgument.valueOf(node.arguments[0])) : undefined;
		}
		if(!RSymbol.is(node) || Dataflow.origin(graph, node.info.id)?.some(o => DfgVertex.isVariableDefinition(graph.getVertex(o.id))) === true) {
			return frameColumns(node, fn);
		}
		const shapes = ['datasets', ...attached].flatMap(p => datasetShape(Identifier.getName(node.content), p as BrandedNamespace) ?? []);
		return shapes.length === 1 && shapes[0].columns.length < MaxDatasetColumns ? shapes[0].columns : undefined;
	};
	const columns = dataset(value);
	if(columns !== undefined) {
		return { ops: [{ keep: columns }], keeps: false };
	}
	return {
		ops:   adds(value, piped !== undefined),
		keeps: keeps || within(value).some(n => RSymbol.is(n) && n.content === frame)
	};
}

/** the variable the data comes from, along its first arguments (`d |> filter(a > 1)`, `subset(d, a > 1)`) */
export function rootData(node: RNode<ParentInformation> | undefined): RSymbol<ParentInformation> | undefined {
	if(RSymbol.is(node)) {
		return node;
	}
	const first = RFunctionCall.is(node) ? node.arguments[0] : RBinaryOp.is(node) || RPipe.is(node) ? node.lhs : undefined;
	return first === undefined ? undefined : rootData(RArgument.valueOf(first));
}

/** The name of the variable the data comes from, see {@link rootData}. */
export function rootFrame(node: RNode<ParentInformation> | undefined): string | undefined {
	const data = rootData(node);
	return data === undefined ? undefined : RString.unquote(data.lexeme);
}

/** the columns all of the given have, unknown if any is */
export function meetColumns(all: readonly (readonly string[] | undefined)[]): readonly string[] | undefined {
	if(all.length === 0 || all.includes(undefined)) {
		return undefined;
	}
	return (all as (readonly string[])[]).reduce((a, b) => a.filter(c => b.includes(c)));
}

/** what a selection of columns (`a, b`, `c(a, b)`, `-a`) does: keep the columns it names or drop those it negates */
export function selection(exprs: readonly (RNode<ParentInformation> | undefined)[], c: FrameResolution): ColumnOp[] {
	const symbols = (node: RNode<ParentInformation> | undefined): string[] | undefined => {
		const args = combined(node, c);
		return args.every(RSymbol.is) ? args.map(a => RString.unquote(a.lexeme)) : undefined;
	};
	const kept = exprs.map(symbols);
	const dropped = exprs.map(e => RUnaryOp.is(e) && e.operator === '-' ? symbols(e.operand) : undefined);
	return kept.every(k => k !== undefined) ? [{ keep: kept.flat() }] : dropped.every(d => d !== undefined) ? dropped.flat().map(drop => ({ drop })) : [];
}

/** the columns a call making a data frame (`data.frame(a = 1)`) gives it, if it names them all */
export function frameColumns(node: RNode<ParentInformation> | undefined, fn: Identifier | undefined): readonly string[] | undefined {
	if(!RFunctionCall.is(node) || !FrameColumns.plays(fn, FrameColumnRole.MakesFrame)) {
		return undefined;
	}
	const names = node.arguments
		.map(a => a === EmptyArgument || a.name === undefined ? undefined : String(Identifier.getName(a.name.content)))
		.filter(n => n === undefined || !FrameMakerOptions.has(n));
	return names.every(n => n !== undefined) ? names : undefined;
}

/** the columns `d[, c("a", "b")]` or `d["a"]` names, and whether it picks rows as well */
export function indexedColumns(node: RAccess<ParentInformation>, c: FrameResolution): { names: readonly string[], rows: boolean } {
	const indices = node.access.filter(a => a === EmptyArgument || a.name === undefined);
	return {
		names: indices.length === 1 || indices.length === 2 ? stringsOf(indices[indices.length - 1], c) : [],
		rows:  indices.length === 2 && indices[0] !== EmptyArgument
	};
}

/** whether the node calls a function by a name some cell binds, so that what the call gives depends on the order of the cells */
function callsShadowed(node: RNode<ParentInformation>, c: FrameResolution): boolean {
	return RNode.collectAllIds(node).values().some(id => {
		return RFunctionCall.isNamed(c.ast.idMap.get(id), c.shadowed);
	});
}

/**
 * The strings the argument holds as flowR resolves its value, as `"b"`, `c("a", "b")`, or a variable bound to them, none if not known
 * or if the value is made by a call of a function some cell redefines.
 * @example
 * ```ts
 * stringsOf(callOfC, collector); // ['a', 'b'] for `c("a", "b")`, unless a cell defines `c`
 * ```
 */
export function stringsOf(node: RNode<ParentInformation> | typeof EmptyArgument | undefined, c: FrameResolution): readonly string[] {
	const value = RArgument.valueOf(node);
	if(value === undefined || callsShadowed(value, c)) {
		return [];
	}
	return NodeValue.stringsOf(value.info.id, c.resolveInfo) ?? [];
}

/** the values a call of `c` combines (`c(a, b)`), or the node itself */
export function combined(node: RNode<ParentInformation> | undefined, c: FrameResolution): readonly (RNode<ParentInformation> | undefined)[] {
	if(RFunctionCall.is(node) && c.calledFunction(node.info.id) !== undefined && DfgVertex.hasOrigin(c.graph.getVertex(node.info.id), BuiltInProcName.Vector)) {
		return node.arguments.map(a => RArgument.valueOf(a));
	}
	return [node];
}

/** the operands of a pipe or the arguments of a call, nothing for other nodes */
function pipeParts(node: RNode<ParentInformation>): (RNode<ParentInformation> | undefined)[] {
	if(RBinaryOp.is(node) || RPipe.is(node)) {
		return [node.lhs, node.rhs].map(RArgument.valueOf);
	}
	return RFunctionCall.is(node) ? node.arguments.map(a => RArgument.valueOf(a)) : [];
}

/** the value of an argument, or the node itself if it is none, nothing for an empty argument */
