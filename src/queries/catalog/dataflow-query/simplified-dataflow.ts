import type { DataflowGraph } from '../../../dataflow/graph/graph';
import { VertexType } from '../../../dataflow/graph/vertex';
import { escapeRegExp } from '../../../abstract-interpretation/data-frame/arguments';
import { BuiltInOperators } from '../../../dataflow/environments/default-builtin-config/base-operators';
import type { ReadonlyFlowrAnalysisProvider } from '../../../project/flowr-analyzer';
import { reduceDfg } from '../../../util/simple-df/dfg-view';

/**
 * The simplified graph hides syntax: every operator R has, the native pipe (which {@link BuiltInOperators.byName} does not list), and the
 * control-flow keywords. None of them names anything, unlike the built-in *functions* (`print`, `ifelse`) it keeps.
 * Anchored and escaped, as most of these are regex syntax themselves and an unanchored alternative would also drop
 * every lexeme merely *containing* one (`if` in `identifier`).
 */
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
