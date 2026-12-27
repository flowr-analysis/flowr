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
import { Q } from '../search/flowr-search-builder';

/**
 * The search of a rule with no nodes to look at, as it is about files of the project (DESCRIPTION, `man/`, data sets, licenses),
 * about what another analysis derives from the whole program (clones, notebook cells, project entry), or about parse errors,
 * which must be reported for code that cannot be normalized. The search generators only yield nodes of the program.
 */
export const NoNodeSearch = () => Q.from([]);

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
	const builtIn = Dataflow.builtInNameOf(graph, id);
	return builtIn !== undefined && (typeof names === 'string' ? names === builtIn : names.has(builtIn));
}

/** The plain names of the built-ins carrying one of the `props`, to filter AST-only code (no dataflow) by what flowR states. */
export function namesWith(index: BuiltInIndex, props: PropSelector): ReadonlySet<BrandedIdentifier> {
	return new Set(index.with(props).map(n => Identifier.getName(n)));
}
