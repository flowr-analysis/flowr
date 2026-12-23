import type { DataflowGraph } from '../../dataflow/graph/graph';
import { DfEdge, EdgeType } from '../../dataflow/graph/edge';
import { Dataflow } from '../../dataflow/graph/df-helper';
import { NodeId } from '../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { DfgVertex, VertexType } from '../../dataflow/graph/vertex';
import { RType } from '../../r-bridge/lang-4.x/ast/model/type';
import type { AstIdMap } from '../../r-bridge/lang-4.x/ast/model/processing/decorate';
import { RAccess } from '../../r-bridge/lang-4.x/ast/model/nodes/r-access';
import { RFunctionDefinition } from '../../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';
import { RNode } from '../../r-bridge/lang-4.x/ast/model/model';
import type { BrandedIdentifier } from '../../dataflow/environments/identifier';
import { BuiltInProcName } from '../../dataflow/environments/built-in-proc-name';
import { ClassSystem } from '../../dataflow/environments/built-in-kinds';

/**
 * Path heuristic for an R package `inst/` resource (installed verbatim, not namespace source). Fallback for
 * the authoritative `FileRole.Install`, covering requests that bypass the file-role plugins.
 */
export function isInstalledResourceFile(file: string | undefined): boolean {
	return file !== undefined && /(^|[\\/])inst[\\/]/.test(file);
}

const ResolveEdges: number = EdgeType.Reads | EdgeType.DefinedByOnCall;

/** Whether a call around the use `id` binds it to `value`, another of its arguments, as `map(1:3, ~ .x)` does with `.x`. */
function isBoundToArgument(graph: DataflowGraph, id: NodeId, value: NodeId): boolean {
	const around = graph.idMap === undefined ? [] : [...RNode.iterateParents(graph.idMap.get(id), graph.idMap)];
	return around.every(p => p.info.id !== value) && around.some(p => Dataflow.hasEdge(graph, p.info.id, value, EdgeType.Argument));
}

/**
 * Whether the variable use `id` resolves to a local definition, a parameter, or a built-in (function or
 * constant such as `T`, `pi`). Broader than `Dataflow.origin`, which misses built-in constants.
 */
export function useResolvesToDefinitionOrBuiltin(graph: DataflowGraph, id: NodeId, seen: Set<NodeId> = new Set([id])): boolean {
	for(const [target, edge] of graph.edgesFrom(id)) {
		if(DfEdge.doesNotIncludeType(edge, ResolveEdges) || DfEdge.includesType(edge, EdgeType.NonStandardEvaluation)) {
			continue;
		}
		if(NodeId.isBuiltIn(target)) {
			return true;
		}
		const targetVtx = graph.getVertex(target);
		/* a value is what `attach(list(a = 1))` binds the name to */
		if(DfgVertex.isVariableDefinition(targetVtx) || DfgVertex.isFunctionDefinition(targetVtx) || DfgVertex.isValue(targetVtx) || isBoundToArgument(graph, id, target)) {
			return true;
		}
		/* a name written without a definition vertex of its own is defined by its value (`list2env(list(a = 1), globalenv())`), or by the `attach` it names a data set for (`attach(mtcars)`) */
		if(DfgVertex.isUse(targetVtx) && !seen.has(target) && (Dataflow.targetsOf(graph, target, EdgeType.DefinedBy).length > 0 || Dataflow.targetsOf(graph, target, EdgeType.Reads).some(t => DfgVertex.hasOrigin(graph.getVertex(t), BuiltInProcName.Attach)) || useResolvesToDefinitionOrBuiltin(graph, target, seen.add(target)))) {
			return true;
		}
	}
	return false;
}

/**
 * Whether any edge incident to `id` marks it as non-standard-evaluated (quoted), e.g. `quote`/`substitute`.
 * A loop body is marked as non-standard-evaluated too, but it is evaluated, so it does not count here.
 */
export function isNonStandardEvaluated(graph: DataflowGraph, id: NodeId): boolean {
	return Dataflow.isQuoted(id, graph, true);
}

/**
 * Whether the use `id` sits inside a `[`/`[[` subscript (not the accessed object). `data.table`'s
 * `DT[i, j, by]` masks the subscript symbols as columns, but flowR cannot tell this apart from ordinary
 * indexing (`x[i]`), so the rule suppresses subscript symbols by default. Stops at the enclosing function.
 */
export function isInSubscript(graph: DataflowGraph, id: NodeId): boolean {
	const idMap = graph.idMap;
	if(idMap === undefined) {
		return false;
	}
	let childId = id;
	for(const parent of RNode.iterateParents(idMap.get(id), idMap)) {
		if(RFunctionDefinition.is(parent)) {
			return false;
		}
		if(RAccess.isIndex(parent) && parent.accessed.info.id !== childId) {
			return true;   // reached from a subscript, not the accessed object
		}
		childId = parent.info.id;
	}
	return false;
}

/** The lexical scope a definition/use belongs to: the id of the enclosing function definition, or the top level. */
export type Scope = NodeId | 'top';
/** Names bound unconditionally within each lexical scope, see {@link collectScopeDefinedNames}. */
export type ScopeDefinedNames = ReadonlyMap<Scope, ReadonlySet<BrandedIdentifier>>;

/** AST nodes that make their children conditionally executed within their scope. */
const ConditionalNodeTypes = new Set<RType>([RType.IfThenElse, RType.ForLoop, RType.WhileLoop, RType.RepeatLoop]);

/**
 * Walk from the parent of `id` up to the nearest enclosing {@link RType.FunctionDefinition} (or the top level),
 * reporting that scope and whether the walk crossed no `if`/loop block - so a binding at the origin is
 * guaranteed to execute whenever its scope runs. (`cds` is unsuitable: guard clauses like `if(...) stop()`
 * add a control dependency to otherwise-unconditional sibling statements.)
 */
function enclosingScope(idMap: AstIdMap, id: NodeId): { scope: Scope, unconditional: boolean } {
	let unconditional = true;
	for(const node of RNode.iterateParents(idMap.get(id), idMap)) {
		if(RFunctionDefinition.is(node)) {
			return { scope: node.info.id, unconditional };
		}
		if(ConditionalNodeTypes.has(node.type)) {
			unconditional = false;
		}
	}
	return { scope: 'top', unconditional };
}

/**
 * Per scope, the names it binds unconditionally. flowR's static resolution does not always link a use in a
 * nested function to a binding introduced later in an enclosing scope; the rule consults this as a fallback.
 * Only unconditional bindings are recorded: one assigned solely inside an `if`/loop is not guaranteed to
 * exist, so suppressing an unresolved use of it would hide a real possibly-undefined access.
 */
export function collectScopeDefinedNames(graph: DataflowGraph): ScopeDefinedNames {
	const idMap = graph.idMap;
	const byScope = new Map<Scope, Set<BrandedIdentifier>>();
	if(idMap === undefined) {
		return byScope;
	}
	/* the methods of a reference class see its members by name, wherever they are given */
	byScope.set('top', new Set(graph.verticesOfType(VertexType.FunctionCall).flatMap(([, { classDecl }]) =>
		classDecl?.system === ClassSystem.RefClass ? classDecl.members.map(m => m.name) : [])));
	/* function bindings/params surface as variable definitions of their name symbol */
	for(const [id] of graph.verticesOfType(VertexType.VariableDefinition)) {
		const name = NodeId.recoverBareName(id, idMap);
		if(name === undefined) {
			continue;
		}
		const { scope, unconditional } = enclosingScope(idMap, id);
		if(!unconditional) {
			continue;
		}
		const names = byScope.get(scope) ?? new Set<BrandedIdentifier>();
		names.add(name);
		byScope.set(scope, names);
	}
	return byScope;
}

/**
 * Whether `name` is bound in a scope strictly enclosing the one of `useId` (up to the top level), per
 * {@link collectScopeDefinedNames}. Suppresses forward-referenced closure variables flowR did not link.
 * The use's own scope does not count: a binding there reaches the use only if the dataflow linked it, as a
 * read before the write in the same frame (`f <- function() { print(v); v <- 1 }`) finds nothing.
 */
export function isDefinedInEnclosingScope(graph: DataflowGraph, defined: ScopeDefinedNames, useId: NodeId, name: BrandedIdentifier): boolean {
	const idMap = graph.idMap;
	if(idMap === undefined) {
		return false;
	}
	const own = enclosingScope(idMap, useId).scope;
	if(own !== 'top' && defined.get('top')?.has(name)) {
		return true;
	}
	for(const node of RNode.iterateParents(idMap.get(useId), idMap)) {
		if(RFunctionDefinition.is(node) && node.info.id !== own && defined.get(node.info.id)?.has(name)) {
			return true;
		}
	}
	return false;
}
