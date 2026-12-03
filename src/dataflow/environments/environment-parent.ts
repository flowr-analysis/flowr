import type { AstIdMap, NormalizedAst, ParentInformation } from '../../r-bridge/lang-4.x/ast/model/processing/decorate';
import { RNode } from '../../r-bridge/lang-4.x/ast/model/model';
import { RFunctionCall } from '../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { RArgument } from '../../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { RSymbol } from '../../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import { RNumber } from '../../r-bridge/lang-4.x/ast/model/nodes/r-number';
import { NodeId } from '../../r-bridge/lang-4.x/ast/model/processing/node-id';
import type { DataflowGraph } from '../graph/graph';
import { type DataflowGraphVertexInfo, DfgVertex } from '../graph/vertex';
import { EdgeType } from '../graph/edge';
import { Dataflow } from '../graph/df-helper';
import { MatchArgs } from '../graph/match-args';
import { BuiltInProcName } from './built-in-proc-name';
import { type BrandedIdentifier, Identifier, PkgName } from './identifier';
import { isRNull } from '../../abstract-interpretation/data-frame/arguments';
import { StackEnvKind, stackEnvKindByName } from './default-builtin-config';
import { callFnProps } from './query-fn-props';
import { SemanticCallTag } from './built-in-props';
import { OriginType } from '../origin/dfg-get-origin';
import type { ReadOnlyFlowrAnalyzerContext } from '../../project/context/flowr-analyzer-context';

/** The parent an environment is made with, which decides what a lookup in it finds beyond its own bindings. */
export enum EnvParent {
	/**
	 * No parent: a lookup finds only what the environment binds.
	 * @example `new.env(parent = emptyenv())`, `list2env(list(a = 1))`
	 */
	Empty = 'empty',
	/**
	 * The base environment: a lookup finds R's own functions, but no global variable.
	 * @example `new.env(parent = baseenv())`
	 */
	Base = 'base',
	/**
	 * The global environment, the default of `new.env()`: a lookup finds every global variable.
	 * @example `new.env()`, `new.env(parent = globalenv())`
	 */
	Global = 'global',
	/**
	 * A value no environment flowR knows the parent of.
	 * @example `e <- f()`
	 */
	Other = 'other'
}

/** An environment as the parents it may be made with, one per definition of the variable holding it. */
export type EnvParents = readonly EnvParent[];

/** the names of the argument naming the environment a call works in */
export const EnvironmentNames: readonly BrandedIdentifier[] = ['envir', 'env', 'pos'];

/**
 * The names some cell of a notebook binds as variables, which a call of that name may or may not reach depending on the order of the cells.
 * What resolves through such a name is left unknown, so that what is found holds in every order.
 */
export type ShadowedNames = ReadonlySet<BrandedIdentifier>;

/** The function the call `id` calls, qualified with its package, unless flowR does not resolve it or its name is one of the `shadowed`. */
function resolvedFunction(id: NodeId, graph: DataflowGraph, shadowed: ShadowedNames): Identifier | undefined {
	const fn = Dataflow.qualify(id, graph);
	return fn === undefined || shadowed.has(Identifier.getName(fn)) ? undefined : fn;
}

/** The kind of stack environment the node denotes as flowR resolved it, so a user definition of the same name denotes none. */
function stackEnvKindOf(node: RNode<ParentInformation> | undefined, graph: DataflowGraph, shadowed: ShadowedNames): StackEnvKind | undefined {
	if(RSymbol.is(node)) {
		const constant = Dataflow.origin(graph, node.info.id)?.find(o => o.type === OriginType.ConstantOrigin && NodeId.isBuiltIn(o.id));
		const name = constant !== undefined && NodeId.isBuiltIn(constant.id) ? NodeId.fromBuiltIn(constant.id) : undefined;
		return name === undefined || shadowed.has(name) ? undefined : stackEnvKindByName(name);
	} else if(RFunctionCall.is(node)) {
		const fn = resolvedFunction(node.info.id, graph, shadowed);
		return fn !== undefined && Identifier.getNamespace(fn) === PkgName.Base ? stackEnvKindByName(Identifier.getName(fn)) : undefined;
	}
	return undefined;
}

/** Whether the node `id` is a call of the replacement function that sets the parent of an environment (`parent.env<-`). */
function setsParentOf(id: NodeId, graph: DataflowGraph, shadowed: ShadowedNames): boolean {
	const vertex = graph.getVertex(id);
	return DfgVertex.isFunctionCall(vertex) && resolvedFunction(id, graph, shadowed) !== undefined && callFnProps(id, graph)?.tags?.includes(SemanticCallTag.SetsParentEnv) === true;
}

/** Whether the argument is not given or is `NULL`, which R takes for the default (`list2env(x, envir = NULL)`). */
function isAbsent(node: RNode<ParentInformation> | undefined): boolean {
	return node === undefined || isRNull(node);
}

/**
 * Helper object for the parents environments are made with and for code naming the global environment, see {@link EnvParent}.
 * @helper dataflow
 */
export const EnvironmentParent = {
	name: 'EnvironmentParent',
	/**
	 * The parent the call `node` gives as an environment: none for `emptyenv()`, the base environment for `baseenv()` or `.BaseEnv`, else the global one.
	 * @example
	 * ```ts
	 * EnvironmentParent.named(emptyenvCall, graph, shadowed); // EnvParent.Empty
	 * ```
	 */
	named(this: void, node: RNode<ParentInformation> | undefined, graph: DataflowGraph, shadowed: ShadowedNames): EnvParent {
		const kind = stackEnvKindOf(node, graph, shadowed);
		if(kind === StackEnvKind.Empty) {
			return EnvParent.Empty;
		}
		return kind === StackEnvKind.Base ? EnvParent.Base : EnvParent.Global;
	},
	/**
	 * The list a call makes a new environment of, whose names it binds.
	 * @example
	 * ```ts
	 * // for `as.environment(list(y = 1))` or `list2env(list(y = 1))`: the `list(y = 1)` call
	 * EnvironmentParent.listOf(call, graph, shadowed);
	 * ```
	 */
	listOf(this: void, node: RNode<ParentInformation> | undefined, graph: DataflowGraph, shadowed: ShadowedNames): RFunctionCall<ParentInformation> | undefined {
		const vertex = graph.getVertex(node?.info.id ?? '');
		const toEnv = DfgVertex.hasOrigin(vertex, BuiltInProcName.ListToEnv);
		if(!RFunctionCall.is(node) || !DfgVertex.isFunctionCall(vertex)) {
			return undefined;
		}
		const asEnvironment = stackEnvKindOf(node, graph, shadowed) === StackEnvKind.Named && node.arguments.length === 1;
		if(!toEnv && !asEnvironment) {
			return undefined;
		}
		const list = RArgument.valueOf(node.arguments[0]);
		const envir = graph.idMap === undefined ? undefined : MatchArgs.valueOf(vertex.args, graph.idMap, ['envir'], 1);
		const makesList = RFunctionCall.is(list) && DfgVertex.hasOrigin(graph.getVertex(list.info.id), BuiltInProcName.List);
		return makesList && isAbsent(envir) ? list : undefined;
	},
	/**
	 * The parent of the environment the variable definition `def` binds: what `new.env`, `list2env`, or `as.environment` make it
	 * with, or what `parent.env(e) <- emptyenv()` sets, {@link EnvParent.Other} for any other value, `undefined` if the definition
	 * changes only a part of the value (`e$a <- 1`), which keeps the parent.
	 */
	ofDefinition(this: void, def: NodeId, graph: DataflowGraph, ast: NormalizedAst, ctx: ReadOnlyFlowrAnalyzerContext, shadowed: ShadowedNames): EnvParent | undefined {
		const vertex = graph.getVertex(def);
		if(!DfgVertex.isVariableDefinition(vertex)) {
			return undefined;
		}
		const value = vertex.source?.length === 1 ? ast.idMap.get(vertex.source[0]) : undefined;
		const replaces = Dataflow.targetsOf(graph, def, EdgeType.DefinedBy).some(t => setsParentOf(t, graph, shadowed));
		if(!replaces && vertex.par === true) {
			return undefined;
		}
		const made = value === undefined ? undefined : graph.getVertex(value.info.id);
		const args = DfgVertex.isFunctionCall(made) ? made.args : [];
		const formals = RFunctionCall.is(value) ? MatchArgs.formalsOf(value, graph, ctx) : undefined;
		const argument = (names: readonly BrandedIdentifier[], position?: number) => MatchArgs.valueOf(args, ast.idMap, names, position, formals);
		if(replaces) {
			return EnvironmentParent.named(value, graph, shadowed);
		} else if(DfgVertex.hasOrigin(made, BuiltInProcName.NewEnv)) {
			return EnvironmentParent.named(argument(['parent'], 1), graph, shadowed);
		} else if(DfgVertex.hasOrigin(made, BuiltInProcName.ListToEnv) && isAbsent(argument(EnvironmentNames, 1))) {
			return EnvironmentParent.named(argument(['parent'], 2), graph, shadowed);
		}
		return EnvironmentParent.listOf(value, graph, shadowed) === undefined ? EnvParent.Other : EnvParent.Empty;
	},
	/**
	 * What a lookup in an environment made with the `parents` finds beyond its bindings: nothing ({@link EnvParent.Empty}),
	 * R's functions ({@link EnvParent.Base}), or, `undefined`, anything, as some definition may give it the global parent or one not known.
	 */
	isolation(this: void, parents: EnvParents): EnvParent.Empty | EnvParent.Base | undefined {
		if(parents.length === 0 || parents.some(p => p === EnvParent.Other || p === EnvParent.Global)) {
			return undefined;
		}
		return parents.includes(EnvParent.Base) ? EnvParent.Base : EnvParent.Empty;
	},
	/**
	 * Whether `node` names the global environment: `globalenv()`, `topenv()`, `.GlobalEnv`, or its position `1`
	 * (`assign("x", 1, pos = 1)`), and at the top level also `environment()` and `parent.frame()`, which in a function
	 * give its own frame or that of its caller.
	 * @example
	 * ```ts
	 * EnvironmentParent.namesGlobal(node, ast.idMap, graph, shadowed); // true for `.GlobalEnv`, false for `environment()` in a function
	 * ```
	 */
	namesGlobal(this: void, node: RNode<ParentInformation>, idMap: AstIdMap<ParentInformation>, graph: DataflowGraph, shadowed: ShadowedNames): boolean {
		if(RNumber.is(node)) {
			return node.content.num === 1;
		}
		const kind = stackEnvKindOf(node, graph, shadowed);
		if(kind === StackEnvKind.Global) {
			return !RFunctionCall.is(node) || node.arguments.length === 0;
		}
		const frame = kind === StackEnvKind.Current || kind === StackEnvKind.CallerFrame;
		return frame && RFunctionCall.is(node) && node.arguments.length === 0 && RNode.strictlyEnclosingFunction(node.info.id, idMap) === undefined;
	},
	/** Whether the call works in the global environment, as its environment argument names it (`rm(x, envir = globalenv())`), `undefined` if it names none. */
	inGlobal(this: void, vertex: DataflowGraphVertexInfo | undefined, ast: NormalizedAst, graph: DataflowGraph, shadowed: ShadowedNames): boolean | undefined {
		const value = DfgVertex.isFunctionCall(vertex) ? MatchArgs.valueOf(vertex.args, ast.idMap, EnvironmentNames) : undefined;
		if(value === undefined || isAbsent(value)) {
			return undefined;
		}
		return EnvironmentParent.namesGlobal(value, ast.idMap, graph, shadowed);
	},
	/** Whether the call works in an environment its environment argument names other than the global one (`rm(x, envir = e)`). */
	inOther(this: void, vertex: DataflowGraphVertexInfo | undefined, ast: NormalizedAst, graph: DataflowGraph, shadowed: ShadowedNames): boolean {
		return EnvironmentParent.inGlobal(vertex, ast, graph, shadowed) === false;
	}
} as const;
