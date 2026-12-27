import { NodeId } from '../../r-bridge/lang-4.x/ast/model/processing/node-id';
import type { AstIdMap } from '../../r-bridge/lang-4.x/ast/model/processing/decorate';
import { RNode } from '../../r-bridge/lang-4.x/ast/model/model';
import { EmptyArgument } from '../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { RSymbol } from '../../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import { RString } from '../../r-bridge/lang-4.x/ast/model/nodes/r-string';
import { RParameter } from '../../r-bridge/lang-4.x/ast/model/nodes/r-parameter';
import type { DataflowGraph } from '../graph/graph';
import { DfgVertex, type DataflowGraphVertexFunctionCall, type DataflowGraphVertexFunctionDefinition } from '../graph/vertex';
import { Dataflow } from '../graph/df-helper';
import { BuiltInProcName } from '../environments/built-in-proc-name';
import { type BrandedIdentifier, Identifier } from '../environments/identifier';

/** What runs code it is handed: `do.call` evaluates the language among its arguments. */
const RunsCode: ReadonlySet<BrandedIdentifier> = new Set(['eval', 'evalq', 'eval.parent', 'eval_tidy', 'eval_bare', 'do.call']);
/** What hands back the code it is written with, so that the names in it are all there are. */
const HandsBackWritten: ReadonlySet<BrandedIdentifier> = new Set(['quote', 'expression', 'expr', '~']);

function runsCode(vertex: DataflowGraphVertexFunctionCall): boolean {
	return RunsCode.has(Identifier.getName(vertex.name)) || DfgVertex.hasOrigin(vertex, BuiltInProcName.StringTemplate);
}

/** Whether all the names the code run by the call may hold are written where it is: `eval(quote(x + 1))`, `glue("{x}")`, `evalq(x)`. */
function isWrittenOut(vertex: DataflowGraphVertexFunctionCall, graph: DataflowGraph, idMap: AstIdMap): boolean {
	const name = Identifier.getName(vertex.name);
	if(name === 'evalq' || name === 'do.call') {
		return true;
	}
	const strings = DfgVertex.hasOrigin(vertex, BuiltInProcName.StringTemplate);
	const [code] = vertex.args;
	if(code === undefined || code === EmptyArgument) {
		return true;
	}
	const given = graph.getVertex(code.nodeId);
	return strings ? RString.is(idMap.get(code.nodeId)) : DfgVertex.isFunctionCall(given) && HandsBackWritten.has(Identifier.getName(given.name));
}

/**
 * Which formals of the definition code put together at run time may read, without any read of them showing in the graph:
 * `eval(parse(text = "y"))`, `eval_tidy(enquo(y))`, `glue("{y}")`. It may read any name, unless all of them are written out.
 */
export function readByEvaluatedCode(this: void, definition: DataflowGraphVertexFunctionDefinition, graph: DataflowGraph): (name: string) => boolean {
	const idMap = graph.idMap;
	const runs = Dataflow.callsIn(definition, graph).map(([, vertex]) => vertex).filter(runsCode).toArray();
	if(idMap === undefined || runs.length === 0) {
		return () => false;
	} else if(!runs.every(call => isWrittenOut(call, graph, idMap))) {
		return () => true;
	}
	const mentioned = new Set<string>();
	RNode.visitAst(idMap.get(definition.id), node => {
		if(RSymbol.is(node) && !RParameter.is(idMap.get(idMap.get(node.info.id)?.info.parent ?? NodeId.normalize('')))) {
			mentioned.add(String(Identifier.getName(node.content)));
		} else if(RString.is(node)) {
			for(const word of node.content.str.match(/[\w.]+/g) ?? []) {
				mentioned.add(word);
			}
		}
		return false;
	});
	return name => mentioned.has(name);
}
