import type { DataflowGraph } from '../../dataflow/graph/graph';
import type { NodeId } from '../../r-bridge/lang-4.x/ast/model/processing/node-id';
import type { AstIdMap, ParentInformation } from '../../r-bridge/lang-4.x/ast/model/processing/decorate';
import { RNode } from '../../r-bridge/lang-4.x/ast/model/model';
import { RExpressionList } from '../../r-bridge/lang-4.x/ast/model/nodes/r-expression-list';
import { RFunctionDefinition } from '../../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';
import { RWhileLoop } from '../../r-bridge/lang-4.x/ast/model/nodes/r-while-loop';

/** Where a node is written, shared by all nodes written at the same place. */
export interface NodePlace {
	/** the top-level statement the node is part of, see {@link RNode.topLevelStatement} */
	readonly statement?: RNode<ParentInformation>
	/** the function definition around the node, see {@link RNode.strictlyEnclosingFunction} */
	readonly enclosing?: NodeId
	/** the `while` loop of the same function whose condition the node is part of */
	readonly loop?:      NodeId
	/** the innermost `{ ... }` or function body the node is part of, which may be the node itself */
	readonly block?:     RNode<ParentInformation>
}

const Nowhere: NodePlace = {};
const Places = Symbol('the places of nodes');

/** The place of each node, worked out from that of its parent and kept with the `graph` until that changes. */
export function placesOf(graph: DataflowGraph, idMap: AstIdMap): (id: NodeId) => NodePlace {
	return graph.derivedUntilChanged(Places, () => {
		const known = new Map<NodeId, NodePlace>();
		function placeOf(id: NodeId): NodePlace {
			let place = known.get(id);
			if(place === undefined) {
				const node = idMap.get(id);
				const parent = node === undefined ? undefined : RNode.directParent(node, idMap);
				place = node === undefined || parent === undefined ? Nowhere : placeWithin(node, parent, placeOf(parent.info.id));
				known.set(id, place);
			}
			return place;
		}
		return placeOf;
	});
}

/** The place of the `node`, given that of its `parent`. */
function placeWithin(node: RNode<ParentInformation>, parent: RNode<ParentInformation>, outer: NodePlace): NodePlace {
	const isStatement = parent.info.parent === undefined;
	const inFunction = RFunctionDefinition.is(parent);
	const isCondition = RWhileLoop.is(parent) && parent.condition === node;
	const isBlock = RExpressionList.isBlock(node) || (inFunction && parent.body === node);
	if(!isStatement && !inFunction && !isCondition && !isBlock) {
		return outer;
	}
	return {
		statement: isStatement ? node : outer.statement,
		enclosing: inFunction ? parent.info.id : outer.enclosing,
		loop:      isCondition ? parent.info.id : inFunction ? undefined : outer.loop,
		block:     isBlock ? node : outer.block
	};
}
