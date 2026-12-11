import type { NodeId } from '../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import type { ParentInformation } from '../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import type { DataflowInformation } from '../../../dataflow/info';
import { FunctionSemantics } from '../../../dataflow/fn/function-semantics';
import { Identifier, type BrandedIdentifier } from '../../../dataflow/environments/identifier';
import type { RNode } from '../../../r-bridge/lang-4.x/ast/model/model';
import { RType } from '../../../r-bridge/lang-4.x/ast/model/type';
import { RFunctionCall } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { RBinaryOp } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-binary-op';
import { DfgVertex } from '../../../dataflow/graph/vertex';
import { Dataflow } from '../../../dataflow/graph/df-helper';
import { EdgeType } from '../../../dataflow/graph/edge';
import { queryFnProps } from '../../../dataflow/environments/query-fn-props';
import { SemanticCallTag } from '../../../dataflow/environments/built-in-props';
import { GgPlotImplicitAddons, PlotObjectCreate } from '../../../dataflow/environments/default-builtin-config';

/** the name the call goes by, with its package when it has one */
export function callIdentifierOf(node: RFunctionCall<ParentInformation>, dataflow: DataflowInformation): Identifier | undefined {
	const vertex = dataflow.graph.getVertex(node.info.id);
	return DfgVertex.isFunctionCall(vertex)
		? Dataflow.qualify(node.info.id, dataflow.graph, false) ?? vertex.name : undefined;
}

const GgPlotComponents: ReadonlySet<BrandedIdentifier> = new Set(GgPlotImplicitAddons);
/** the operators patchwork composes plots with, as `p1 | p2` places them side by side */
const ComposingOperators: ReadonlySet<string> = new Set(['|', '/', '-', '*', '&']);

/**
 * Whether the value is a plot, which printing draws rather than writes: a call returning one, a `+` chain adding
 * to one (as ggplot builds them), plots composed by an operator of patchwork, or a variable bound to either.
 */
export function isPlot(node: RNode<ParentInformation> | undefined, dataflow: DataflowInformation, seen = new Set<NodeId>(), memo?: Map<NodeId, boolean>): boolean {
	if(node === undefined || seen.has(node.info.id)) {
		return false;
	}
	const known = memo?.get(node.info.id);
	if(known !== undefined) {
		return known;
	}
	/* a value cut short by a cycle may answer differently from elsewhere, so only the outermost answer is kept */
	const outermost = seen.size === 0;
	seen.add(node.info.id);
	const plot = isPlotNode(node, dataflow, seen, memo);
	if(outermost) {
		memo?.set(node.info.id, plot);
	}
	return plot;
}

function isPlotNode(node: RNode<ParentInformation>, dataflow: DataflowInformation, seen: Set<NodeId>, memo: Map<NodeId, boolean> | undefined): boolean {
	switch(node.type) {
		case RType.FunctionCall:
			return isPlotCall(node, dataflow, PlotObjectCreate);
		case RType.BinaryOp:
			return (node.operator === '+' && [node.lhs, node.rhs].some(o => isPlot(o, dataflow, seen, memo) || isPlotComponent(o, dataflow)))
				|| (ComposingOperators.has(node.operator) && [node.lhs, node.rhs].some(o => isPlot(o, dataflow, seen, memo)));
		case RType.Symbol:
			return Dataflow.targetsOf(dataflow.graph, node.info.id, EdgeType.Reads).some(def =>
				Dataflow.targetsOf(dataflow.graph, def, EdgeType.DefinedBy).some(value => isPlot(dataflow.graph.idMap?.get(value), dataflow, seen, memo)));
		default:
			return false;
	}
}

/** Whether the node calls a ggplot component, as `theme()`, which is no plot on its own but what is added to one. */
export function isPlotComponent(node: RNode<ParentInformation> | undefined, dataflow: DataflowInformation): boolean {
	return node !== undefined && isPlotCall(node, dataflow, GgPlotComponents);
}

/** Whether the node composes plots by an operator of patchwork, as `p1 | p2` places them side by side. */
export function composesPlots(node: RNode<ParentInformation> | undefined, dataflow: DataflowInformation): boolean {
	return RBinaryOp.is(node) && ComposingOperators.has(node.operator) && isPlot(node, dataflow);
}

/** whether the node calls one of the given graphics functions */
function isPlotCall(node: RNode<ParentInformation>, dataflow: DataflowInformation, among: ReadonlySet<BrandedIdentifier>): boolean {
	const name = RFunctionCall.is(node) ? callIdentifierOf(node, dataflow) : undefined;
	if(name === undefined || !among.has(Identifier.getName(name))) {
		return false;
	}
	/* without its package loaded, flowR knows nothing of `ggplot`, which still draws as its name says, unless the code defines its own */
	const props = queryFnProps(name, { environment: dataflow.environment });
	return props === undefined ? [...Dataflow.calleesOf(dataflow.graph, node.info.id)].length === 0 : FunctionSemantics.call.props.hasAny(props, [SemanticCallTag.Graphics]);
}
