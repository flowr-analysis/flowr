import { SourceLocation } from '../util/range';
import { LintingResultCertainty, type LintingResult } from './linter-format';
import type { NodeId } from '../r-bridge/lang-4.x/ast/model/processing/node-id';
import type { RNode } from '../r-bridge/lang-4.x/ast/model/model';
import type { ParentInformation } from '../r-bridge/lang-4.x/ast/model/processing/decorate';
import type { DataflowGraph } from '../dataflow/graph/graph';
import { Dataflow } from '../dataflow/graph/df-helper';
import { Identifier, type BrandedIdentifier } from '../dataflow/environments/identifier';
import type { BuiltInIndex } from '../dataflow/environments/query-fn-props';
import type { PropSelector } from '../dataflow/environments/built-in-props';
import { FunctionSemantics } from '../dataflow/fn/function-semantics';

/** The certainty, involved node, and location of a finding at a node or location. */
export function at(where: RNode<ParentInformation> | SourceLocation | undefined, certain = true): Pick<LintingResult, 'certainty' | 'involvedId' | 'loc'> {
	const node = SourceLocation.is(where) ? undefined : where;
	return {
		certainty:  certain ? LintingResultCertainty.Certain : LintingResultCertainty.Uncertain,
		involvedId: node?.info.id,
		loc:        (node ? SourceLocation.fromNode(node) : where as SourceLocation | undefined) ?? SourceLocation.invalid()
	};
}

/** Whether the call `id` resolves to a built-in of one of the plain `names`, wherever it was imported from. */
export function callsBuiltIn(graph: DataflowGraph, id: NodeId, names: BrandedIdentifier | ReadonlySet<BrandedIdentifier>): boolean {
	const builtIn = Dataflow.builtInOf(graph, id);
	return builtIn !== undefined && (typeof names === 'string' ? names === Identifier.getName(builtIn) : names.has(Identifier.getName(builtIn)));
}

/** Whether the built-in the call `id` resolves to states one of the `props` (a {@link CallProp} or {@link SemanticCallTag}). */
export function callHas(graph: DataflowGraph, id: NodeId, index: BuiltInIndex, props: PropSelector): boolean {
	const builtIn = Dataflow.builtInOf(graph, id);
	const entry = builtIn === undefined ? undefined : index.get(builtIn);
	return entry !== undefined && FunctionSemantics.call.props.hasAny(entry, props);
}

/** The plain names of the built-ins carrying one of the `props`, to filter AST-only code (no dataflow) by what flowR states. */
export function namesWith(index: BuiltInIndex, props: PropSelector): ReadonlySet<BrandedIdentifier> {
	return new Set(index.with(props).map(n => Identifier.getName(n)));
}
