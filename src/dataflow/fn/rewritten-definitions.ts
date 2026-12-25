import { closure } from '../../util/fixpoint';
import type { NodeId } from '../../r-bridge/lang-4.x/ast/model/processing/node-id';
import type { AstIdMap, RNodeWithParent } from '../../r-bridge/lang-4.x/ast/model/processing/decorate';
import { RNode } from '../../r-bridge/lang-4.x/ast/model/model';
import { RFunctionCall } from '../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { RUnaryOp } from '../../r-bridge/lang-4.x/ast/model/nodes/r-unary-op';
import type { DataflowGraph } from '../graph/graph';
import { EdgeType } from '../graph/edge';
import { DfgVertex, VertexType } from '../graph/vertex';
import { Dataflow } from '../graph/df-helper';
import { BuiltInProcName } from '../environments/built-in-proc-name';
import { type BrandedIdentifier, Identifier } from '../environments/identifier';

/** The replacements after which each entry of a list still has its name, any other may give an entry the name of another (`names(l) <- v`). */
export const KeepsEntryNames: ReadonlySet<BrandedIdentifier> = new Set(['$<-', '[[<-', '@<-', 'class<-', 'oldClass<-', 'environment<-', 'parent.env<-']);

/** What gives a function other formals or another body than the ones written. */
export const RewritesFunction: ReadonlySet<BrandedIdentifier> = new Set(['formals<-', 'body<-', 'fn_fmls<-', 'fn_fmls_names<-', 'fn_body<-', 'formalArgs<-', 'args<-']);
/** What hands back code with parts of it filled in, with what marks such a part (`undefined` if any name may be one). */
const Templates: ReadonlyMap<BrandedIdentifier, ((node: RNodeWithParent) => boolean) | undefined> = new Map([
	['bquote', isSplicingCall],
	['substitute', undefined],
	...(['expr', 'quo', 'inject', 'exprs', 'quos'] as const).map(name => [name, isInjection] as const)
]);

function isSplicingCall(node: RNodeWithParent): boolean {
	return RFunctionCall.isNamed(node) && ['.', '..'].includes(Identifier.getName(node.functionName.content));
}

/** `!!x`, which R reads as two negations */
function isInjection(node: RNodeWithParent): boolean {
	return RUnaryOp.is(node) && node.operator === '!' && RUnaryOp.is(node.operand) && node.operand.operator === '!';
}

/** Whether the definition is written in a template whose holes lie within it, as `bquote(function(x) .(body))`. */
export function isTemplate(this: void, definition: NodeId, idMap: AstIdMap): boolean {
	const node = idMap.get(definition);
	for(let around = node; node !== undefined && around !== undefined; around = RNode.directParent(around, idMap)) {
		const name = RFunctionCall.isNamed(around) ? Identifier.getName(around.functionName.content) : undefined;
		if(name === undefined || !Templates.has(name)) {
			continue;
		}
		const isHole = Templates.get(name);
		if(isHole === undefined) {
			return true;
		}
		let found = false;
		RNode.visitAst(node, n => found ||= isHole(n as RNodeWithParent));
		return found;
	}
	return false;
}

/** The definitions of the program given other formals or another body after they are made: `formals(f) <- alist(x = )`, `body(f)[[2]] <- quote(y)`. */
export function rewrittenDefinitions(this: void, graph: DataflowGraph): ReadonlySet<NodeId> {
	const rewriting = graph.verticesOfType(VertexType.FunctionCall)
		.filter(([, v]) => DfgVertex.hasOrigin(v, BuiltInProcName.Replacement) && RewritesFunction.has(Identifier.getName(v.name))).map(([id]) => id);
	const isDefinition = (id: NodeId) => DfgVertex.isFunctionDefinition(graph.getVertex(id));
	const reached = closure(rewriting, id => isDefinition(id) ? [] : Dataflow.targetsOf(graph, id, DfgVertex.isFunctionCall(graph.getVertex(id)) ? EdgeType.Returns : EdgeType.Reads | EdgeType.DefinedBy));
	return new Set(reached.values().filter(isDefinition));
}
