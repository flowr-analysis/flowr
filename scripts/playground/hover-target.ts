import type { DataflowGraph } from '../../src/dataflow/graph/graph';
import { DfgVertex } from '../../src/dataflow/graph/vertex';
import { Dataflow } from '../../src/dataflow/graph/df-helper';
import { type BuiltInFunctionOrigin, OriginType } from '../../src/dataflow/origin/dfg-get-origin';
import { Identifier, type BrandedNamespace } from '../../src/dataflow/environments/identifier';
import type { AstIdMap } from '../../src/r-bridge/lang-4.x/ast/model/processing/decorate';
import type { NodeId } from '../../src/r-bridge/lang-4.x/ast/model/processing/node-id';
import { RoleInParent } from '../../src/r-bridge/lang-4.x/ast/model/processing/role';

/** The function a hovered name stands for, with the package flowR resolves it to. */
export interface HoveredFunction {
	readonly pkg?: BrandedNamespace
}

/**
 * The function `name` at the node stands for: a call target (the `fn` of `pkg::fn()` included) or a read flowR resolves to a built-in function.
 * A variable, an argument name, a data-masked column, or the field of `x$name` is no function, whatever package exports its name.
 */
export function hoveredFunction(graph: DataflowGraph, idMap: AstIdMap, id: NodeId, name: string): HoveredFunction | undefined {
	const node = idMap.get(id);
	const at = node?.info.role === RoleInParent.FunctionCallName ? node.info.parent ?? id : id;
	const vertex = graph.getVertex(at);
	const named = DfgVertex.isFunctionCall(vertex) ? vertex.name
		: Dataflow.origin(graph, at)?.find((o): o is BuiltInFunctionOrigin => o.type === OriginType.BuiltInFunctionOrigin)?.fn.name;
	if(named === undefined || String(Identifier.getName(named)) !== name) {
		return undefined;
	}
	const qualified = Dataflow.qualify(at, graph);
	return { pkg: qualified === undefined ? undefined : Identifier.getNamespace(qualified) };
}
