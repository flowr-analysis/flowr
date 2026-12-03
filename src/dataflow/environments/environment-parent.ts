import type { AstIdMap, NormalizedAst, ParentInformation } from '../../r-bridge/lang-4.x/ast/model/processing/decorate';
import { RNode } from '../../r-bridge/lang-4.x/ast/model/model';
import { EmptyArgument, RFunctionCall } from '../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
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
import { type BrandedIdentifier, Identifier } from './identifier';
import { CallRole, CallRoleTable, StackEnvKind, stackEnvKindByName } from './default-builtin-config';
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

/** The kind of stack environment the node denotes as flowR resolved it, so a user definition of the same name denotes none. */
function stackEnvKindOf(node: RNode<ParentInformation> | undefined, graph: DataflowGraph): StackEnvKind | undefined {
	let name: BrandedIdentifier | undefined;
	if(RSymbol.is(node)) {
		const constant = Dataflow.origin(graph, node.info.id)?.find(o => o.type === OriginType.ConstantOrigin && NodeId.isBuiltIn(o.id));
		name = constant !== undefined && NodeId.isBuiltIn(constant.id) ? NodeId.fromBuiltIn(constant.id) : undefined;
	} else if(RFunctionCall.is(node)) {
		const fn = Dataflow.qualify(node.info.id, graph);
		name = fn === undefined ? undefined : Identifier.getName(fn);
	}
	return name === undefined ? undefined : stackEnvKindByName(name);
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
	 * EnvironmentParent.named(emptyenvCall, graph); // EnvParent.Empty
	 * ```
	 */
	named(this: void, node: RNode<ParentInformation> | undefined, graph: DataflowGraph): EnvParent {
		const kind = stackEnvKindOf(node, graph);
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
	 * EnvironmentParent.listOf(call, graph);
	 * ```
	 */
	listOf(this: void, node: RNode<ParentInformation> | undefined, graph: DataflowGraph): RFunctionCall<ParentInformation> | undefined {
		const toEnv = DfgVertex.hasOrigin(graph.getVertex(node?.info.id ?? ''), BuiltInProcName.ListToEnv);
		if(!RFunctionCall.is(node) || !toEnv && stackEnvKindOf(node, graph) !== StackEnvKind.Named || node.arguments.length !== 1 && !toEnv) {
			return undefined;
		}
		const list = RArgument.valueOf(node.arguments[0]);
		const given = node.arguments.slice(1).filter(a => a !== EmptyArgument && (a.name === undefined || Identifier.getName(a.name.content) === 'envir'));
		return RFunctionCall.is(list) && DfgVertex.hasOrigin(graph.getVertex(list.info.id), BuiltInProcName.List) && given.length === 0 ? list : undefined;
	},
	/**
	 * The parent of the environment the variable definition `def` binds: what `new.env`, `list2env`, or `as.environment` make it
	 * with, or what `parent.env(e) <- emptyenv()` sets, {@link EnvParent.Other} for any other value, `undefined` if the definition
	 * changes only a part of the value (`e$a <- 1`), which keeps the parent.
	 */
	ofDefinition(this: void, def: NodeId, graph: DataflowGraph, ast: NormalizedAst, ctx: ReadOnlyFlowrAnalyzerContext): EnvParent | undefined {
		const vertex = graph.getVertex(def);
		if(!DfgVertex.isVariableDefinition(vertex)) {
			return undefined;
		}
		const value = vertex.source?.length === 1 ? ast.idMap.get(vertex.source[0]) : undefined;
		const replaces = Dataflow.targetsOf(graph, def, EdgeType.DefinedBy).map(t => graph.getVertex(t)).some(t => DfgVertex.isFunctionCall(t) && CallRoleTable.plays(Dataflow.qualify(t.id, graph), CallRole.SetsParentEnvironment));
		if(!replaces && vertex.par === true) {
			return undefined;
		}
		const made = value === undefined ? undefined : graph.getVertex(value.info.id);
		const args = DfgVertex.isFunctionCall(made) ? made.args : [];
		const formals = RFunctionCall.is(value) ? MatchArgs.formalsOf(value, graph, ctx) : undefined;
		const argument = (names: readonly BrandedIdentifier[], position?: number) => MatchArgs.valueOf(args, ast.idMap, names, position, formals);
		if(replaces) {
			return EnvironmentParent.named(value, graph);
		} else if(DfgVertex.hasOrigin(made, BuiltInProcName.NewEnv)) {
			return EnvironmentParent.named(argument(['parent'], 1), graph);
		} else if(DfgVertex.hasOrigin(made, BuiltInProcName.ListToEnv) && argument(EnvironmentNames, 1) === undefined) {
			return EnvironmentParent.named(argument(['parent']), graph);
		}
		return EnvironmentParent.listOf(value, graph) === undefined ? EnvParent.Other : EnvParent.Empty;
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
	 * EnvironmentParent.namesGlobal(node, ast.idMap, graph); // true for `.GlobalEnv`, false for `environment()` in a function
	 * ```
	 */
	namesGlobal(this: void, node: RNode<ParentInformation>, idMap: AstIdMap<ParentInformation>, graph: DataflowGraph): boolean {
		if(RNumber.is(node)) {
			return node.content.num === 1;
		}
		const kind = stackEnvKindOf(node, graph);
		if(kind === StackEnvKind.Global) {
			return !RFunctionCall.is(node) || node.arguments.length === 0;
		}
		const frame = kind === StackEnvKind.Current || kind === StackEnvKind.CallerFrame;
		return frame && RFunctionCall.is(node) && node.arguments.length === 0 && RNode.strictlyEnclosingFunction(node.info.id, idMap) === undefined;
	},
	/** Whether the call works in the global environment, as its environment argument names it (`rm(x, envir = globalenv())`), `undefined` if it names none. */
	inGlobal(this: void, vertex: DataflowGraphVertexInfo | undefined, ast: NormalizedAst, graph: DataflowGraph): boolean | undefined {
		const value = DfgVertex.isFunctionCall(vertex) ? MatchArgs.valueOf(vertex.args, ast.idMap, EnvironmentNames) : undefined;
		return value === undefined ? undefined : EnvironmentParent.namesGlobal(value, ast.idMap, graph);
	},
	/** Whether the call works in an environment its environment argument names other than the global one (`rm(x, envir = e)`). */
	inOther(this: void, vertex: DataflowGraphVertexInfo | undefined, ast: NormalizedAst, graph: DataflowGraph): boolean {
		return EnvironmentParent.inGlobal(vertex, ast, graph) === false;
	}
} as const;
