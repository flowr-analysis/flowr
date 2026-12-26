import type { DataflowGraph } from '../../../dataflow/graph/graph';
import { VertexType } from '../../../dataflow/graph/vertex';
import { escapeRegExp } from '../../../abstract-interpretation/data-frame/arguments';
import { BuiltInOperators } from '../../../dataflow/environments/default-builtin-config/base-operators';
import type { ReadonlyFlowrAnalysisProvider } from '../../../project/flowr-analyzer';
import { reduceDfg } from '../../../util/simple-df/dfg-view';

/** Matches operators (also the native pipe) and control-flow keywords; anchored and escaped, so `identifier` keeps its `if`. */
const HiddenLexemes = `^(${
	[...Object.keys(BuiltInOperators.byName), '|>', 'function', 'repeat', 'if', 'next', 'break']
		.map(name => escapeRegExp(name)).join('|')
})$`;

/** The definitions, uses, and calls of the graph, without values, environments, operators, and keywords. */
export function simplifiedDataflow(graph: DataflowGraph, analyzer: ReadonlyFlowrAnalysisProvider): DataflowGraph {
	return reduceDfg(graph, {
		vertices: {
			keepEnv:           false,
			keepCd:            true,
			tags:              [VertexType.Use, VertexType.VariableDefinition, VertexType.FunctionDefinition, VertexType.FunctionCall],
			nameRegex:         HiddenLexemes,
			blacklistWithName: true
		}
	}, analyzer.inspectContext().env.makeCleanEnv());
}
