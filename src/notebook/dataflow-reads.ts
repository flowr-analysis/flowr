import type { NormalizedAst, ParentInformation } from '../r-bridge/lang-4.x/ast/model/processing/decorate';
import { RNode } from '../r-bridge/lang-4.x/ast/model/model';
import { NodeId } from '../r-bridge/lang-4.x/ast/model/processing/node-id';
import { DfgVertex } from '../dataflow/graph/vertex';
import { Dataflow } from '../dataflow/graph/df-helper';
import { type Origin, OriginType } from '../dataflow/origin/dfg-get-origin';
import { BuiltInProcName } from '../dataflow/environments/built-in-proc-name';
import type { DataflowGraph } from '../dataflow/graph/graph';
import { EdgeType } from '../dataflow/graph/edge';
import { EmptyArgument } from '../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { RArgument } from '../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { RAccess } from '../r-bridge/lang-4.x/ast/model/nodes/r-access';
import { RString } from '../r-bridge/lang-4.x/ast/model/nodes/r-string';
import { RBinaryOp } from '../r-bridge/lang-4.x/ast/model/nodes/r-binary-op';
import { type HeldFunction, SymbolKind } from './cell-facts-model';
import { symbolOrStringName } from '../dataflow/internal/process/functions/call/built-in/built-in-library';
import { uniqueArrayBy } from '../util/collections/arrays';

/**
 * Where the code defines what `id` reads or calls, leaving out R's own functions and constants. A read of a value bound
 * without an assignment (`x` once `attach(list(x = 1))` or `list2env(list(x = 1))` ran) has no origin, but reads the value or the argument naming it, and lazy data (`lung` once `library(survival)` ran) the load attaching it.
 */
export function definedBy(graph: DataflowGraph, id: NodeId): Origin[] {
	const origins = Dataflow.origin(graph, id)?.filter(o => o.type !== OriginType.BuiltInFunctionOrigin && o.type !== OriginType.ConstantOrigin);
	if(origins !== undefined) {
		return origins;
	}
	if(!DfgVertex.isUse(graph.getVertex(id))) {
		return [];
	}
	return Dataflow.targetsOf(graph, id, EdgeType.Reads)
		.filter(target => !NodeId.isBuiltIn(target) && isDefinitionLike(graph, target))
		.map((target): Origin => DfgVertex.isVariableDefinition(graph.getVertex(target))
			? { type: OriginType.ReadVariableOrigin, id: target }
			: { type: OriginType.ConstantOrigin, id: target });
}

/** whether the use reads only a variable the call around it binds for its argument, as `curve(sin(x))` binds `x` */
export function boundByCall(graph: DataflowGraph, id: NodeId): boolean {
	const targets = Dataflow.targetsOf(graph, id, EdgeType.Reads);
	return targets.length > 0 && targets.every(t => DfgVertex.hasOrigin(graph.getVertex(t), BuiltInProcName.BindsVariable));
}

/** whether a read target is a value, a definition, an argument, or the load of a library, which something an unassigned read may name */
function isDefinitionLike(graph: DataflowGraph, target: NodeId): boolean {
	const vertex = graph.getVertex(target);
	return DfgVertex.isValue(vertex) || DfgVertex.hasOrigin(vertex, BuiltInProcName.Library)
		|| RArgument.is(graph.idMap?.get(target)) || DfgVertex.isVariableDefinition(vertex);
}

/** a held function with the element it is held as, as the work list of {@link boundValue} carries it */
type ValueTask = readonly [at: NodeId, element: boolean, name: string | undefined];

/**
 * What the definition binds: a function if its value may be one (`f <- function() 1`, or `g <- make()` where `make`
 * returns one), else a value, or either if it comes from a call flowR does not know, and the function definitions the
 * value may be or hold as an element of a list (`list(run = function() 1)`).
 */
export function boundValue(graph: DataflowGraph, id: NodeId): { kind: SymbolKind, fns: HeldFunction[] } {
	let kind = SymbolKind.Value;
	const fns: HeldFunction[] = [];
	const seen = new Set<NodeId>();
	for(const todo: ValueTask[] = [[id, false, undefined]]; todo.length > 0;) {
		const [at, element, name] = todo.pop() as ValueTask;
		for(const source of Dataflow.valueSources(at, graph) ?? []) {
			const vertex = graph.getVertex(source);
			if(DfgVertex.isFunctionDefinition(vertex)) {
				kind = element ? kind : SymbolKind.Function;
				fns.push(name === undefined ? { fn: source } : { fn: source, at: name });
				continue;
			}
			const returned = Dataflow.targetsOf(graph, source, EdgeType.Returns).filter(t => !seen.has(t));
			const isList = DfgVertex.isFunctionCall(vertex) && DfgVertex.hasOrigin(vertex, BuiltInProcName.List);
			const elements = isList ? vertex.args.flatMap(a => a === EmptyArgument || seen.has(a.nodeId) ? [] : [a]) : [];
			for(const t of [...returned, ...elements.map(a => a.nodeId)]) {
				seen.add(t);
			}
			todo.push(
				...returned.map((t): ValueTask => [t, element, name]),
				...elements.map((a): ValueTask => [a.nodeId, true, name ?? a.name])
			);
			if(!element && kind !== SymbolKind.Function && DfgVertex.isFunctionCall(vertex) && Dataflow.origin(graph, source) === undefined) {
				kind = SymbolKind.Any;
			}
		}
	}
	return { kind, fns: uniqueArrayBy(fns, h => JSON.stringify([h.fn, h.at])) };
}

/** the name of the element an access takes (`run` of `ff$run` and `ff[["run"]]`), if it names one */
export function elementName(node: RNode<ParentInformation> | undefined): string | undefined {
	const at = RAccess.is(node) && node.access.length === 1 ? RArgument.valueOf(node.access[0]) : undefined;
	const name = RAccess.isNamed(node) || RString.is(at) && RAccess.is(node) && node.operator === '[[' ? symbolOrStringName(at) : undefined;
	return name === undefined ? undefined : String(name);
}

/** the element a replacement of the variable `def` binds anew (`ff$run <- v`, `ff[["run"]] <- v`) and the value it binds there */
export function replacedElement(def: NodeId, ast: NormalizedAst): { at: string, value: NodeId } | undefined {
	const target = ast.idMap.get(def);
	const access = target === undefined ? undefined : RNode.directParent(target, ast.idMap);
	const assignment = RAccess.is(access) && access.accessed === target ? RNode.directParent(access, ast.idMap) : undefined;
	const at = elementName(access);
	return RBinaryOp.is(assignment) && assignment.lhs === access && at !== undefined ? { at, value: assignment.rhs.info.id } : undefined;
}
