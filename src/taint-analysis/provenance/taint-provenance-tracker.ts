import type { NodeId } from '../../r-bridge/lang-4.x/ast/model/processing/node-id';
import type { AnyAbstractDomain } from '../../abstract-interpretation/domains/abstract-domain';
import type { DataflowGraph } from '../../dataflow/graph/graph';
import type { DataflowGraphVertexFunctionCall } from '../../dataflow/graph/vertex';
import { uniqueArray } from '../../util/collections/arrays';
import { DefaultMap } from '../../util/collections/defaultmap';
import type { ResolvedTaint } from '../taint-resolve';
import { type TaintProvenanceCall, TaintProvenanceGraph } from './taint-provenance-graph';

export interface TaintProvenanceTracker {
	/**
	 * Records a call whose taint was just resolved.
	 * A call may be recorded repeatedly (e.g., in loops), the last record of each component analysis counts.
	 * @param call      - The call the taint was resolved for
	 * @param resolved  - The resolved taint of the call
	 * @param component - The name of the analysis that resolved the taint, a composite analysis records a call once per component
	 */
	record(call: DataflowGraphVertexFunctionCall, resolved: ResolvedTaint, component: string): void
	/**
	 * Builds the provenance graph once the abstract interpretation has finished.
	 * @param dfg     - The dataflow graph of the analysed program
	 * @param valueOf - The taint of a node at the end of the analysis
	 */
	graph(dfg: DataflowGraph, valueOf: (id: NodeId) => AnyAbstractDomain | undefined): TaintProvenanceGraph
}

/** Combines what the components of a composite analysis recorded for a call, leaving out those that state nothing about it. */
function mergeCalls(calls: readonly TaintProvenanceCall[]): TaintProvenanceCall {
	const stating = calls.filter(call => !call.value.isTop());
	const relevant = stating.length > 0 ? stating : calls;
	if(relevant.length === 1) {
		return relevant[0];
	}
	const deciding = relevant.find(call => call.value.isBottom()) ?? relevant[0];
	return {
		value:      deciding.value,
		inputs:     uniqueArray(relevant.flatMap(call => call.inputs)),
		resolution: {
			...deciding.resolution,
			notes:       uniqueArray(relevant.flatMap(call => call.resolution.notes)),
			passthrough: relevant.every(call => call.resolution.passthrough)
		}
	};
}

/**
 * The default {@link TaintProvenanceTracker}. Besides the calls whose taints the analysis resolves, it records the
 * inputs of these calls and the variables they read, so the graph shows where each value stems from.
 */
export class CallProvenanceTracker implements TaintProvenanceTracker {
	private readonly calls = new DefaultMap<NodeId, Map<string, TaintProvenanceCall>>(() => new Map());

	public record(call: DataflowGraphVertexFunctionCall, { value, role, category, record, recorder }: ResolvedTaint, component: string): void {
		const { inputs, ...recorded } = recorder === undefined ? record : recorder(record) ?? { ...record, passthrough: true };
		this.calls.get(call.id).set(component, { value, inputs, resolution: { role, category, ...recorded } });
	}

	public graph(dfg: DataflowGraph, valueOf: (id: NodeId) => AnyAbstractDomain | undefined): TaintProvenanceGraph {
		const calls = new Map(this.calls.entries().map(([id, components]) => [id, mergeCalls([...components.values()])]));
		return TaintProvenanceGraph.compute(dfg, calls, valueOf);
	}
}
