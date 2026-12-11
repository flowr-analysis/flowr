import type { NormalizedAst, ParentInformation } from '../r-bridge/lang-4.x/ast/model/processing/decorate';
import { RNode } from '../r-bridge/lang-4.x/ast/model/model';
import { NodeId } from '../r-bridge/lang-4.x/ast/model/processing/node-id';
import { DfgVertex, VertexType } from '../dataflow/graph/vertex';
import { Dataflow } from '../dataflow/graph/df-helper';
import { EdgeType } from '../dataflow/graph/edge';
import type { DataflowGraph } from '../dataflow/graph/graph';
import { BuiltInProcName } from '../dataflow/environments/built-in-proc-name';
import { RFunctionCall } from '../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { RArgument } from '../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { RExpressionList } from '../r-bridge/lang-4.x/ast/model/nodes/r-expression-list';
import { RAccess } from '../r-bridge/lang-4.x/ast/model/nodes/r-access';
import { RBinaryOp } from '../r-bridge/lang-4.x/ast/model/nodes/r-binary-op';
import { RUnaryOp } from '../r-bridge/lang-4.x/ast/model/nodes/r-unary-op';
import { RPipe } from '../r-bridge/lang-4.x/ast/model/nodes/r-pipe';
import { SourceRange } from '../util/range';
import type { CellIndex, EffectPlace, NotebookCell } from './cell-facts-model';
import { doneBefore } from './cell-session';

/** The calls that bind what they are given: an assignment of any kind. */
const Assignments: readonly BuiltInProcName[] = [BuiltInProcName.Assignment, BuiltInProcName.SuperAssignment, BuiltInProcName.Replacement];

/** Whether the node is one of the expressions that can wrap the target of a replacement (`names(x)[1] <- "a"`). */
function wrapsReplacement(n: RNode<ParentInformation>): boolean {
	return RAccess.is(n) || RArgument.is(n) || RFunctionCall.is(n) || RBinaryOp.is(n) || RUnaryOp.is(n) || RPipe.is(n);
}

/**
 * Where the code of a notebook runs: the cell each node belongs to, the place an effect is done at, and which of two nodes
 * runs first. Code another node runs (a sourced file, the text `eval(parse(text = ...))` parses) runs where that node is.
 */
export class CellLocator {
	private readonly cells:         readonly NotebookCell[];
	private readonly ast:           NormalizedAst;
	private readonly graph:         DataflowGraph;
	private readonly followSources: boolean;
	/** the code `eval` returns the value of, by the `eval` call evaluating it */
	public readonly evaluatedBy:    ReadonlyMap<NodeId, NodeId>;
	/** the roots of parsed code, by the `eval` call running it */
	private readonly parsedBy:      ReadonlyMap<NodeId, NodeId>;
	/** the calls wrapping a cell knitr goes on after an error in (`tryCatch`), whose expressions run one by one */
	public readonly wrappers:       ReadonlySet<NodeId>;
	/** each top-level expression by the first of those sharing a line with it, which knitr's `error = TRUE` runs as one */
	public readonly unitOf:         ReadonlyMap<NodeId, NodeId>;

	/** With `followSources`, the code of a sourced file runs in the cell of the `source` call running it, else in its own file. */
	constructor(cells: readonly NotebookCell[], ast: NormalizedAst, graph: DataflowGraph, followSources: boolean) {
		this.cells = cells;
		this.ast = ast;
		this.graph = graph;
		this.followSources = followSources;
		this.evaluatedBy = new Map(graph.verticesOfType(VertexType.FunctionCall).filter(([, v]) => DfgVertex.hasOrigin(v, BuiltInProcName.Eval))
			.flatMap(([id]) => Dataflow.targetsOf(graph, id, EdgeType.Returns).map(t => [t, id] as const)));
		this.parsedBy = new Map(this.evaluatedBy.entries().flatMap(([t, by]) => {
			const root = this.rootOf(t);
			return root === undefined || root === this.rootOf(by) ? [] : [[root, by] as const];
		}));
		const wrappers = new Set<NodeId>();
		const unitOf = new Map<NodeId, NodeId>();
		for(const { root } of ast.ast.files) {
			let unit: NodeId | undefined;
			let end = -Infinity;
			for(const e of root.children.flatMap(c => this.topLevel(c, wrappers))) {
				const [start, , last] = SourceRange.fromNode(e) ?? [Infinity, 0, -Infinity];
				unit = unit === undefined || start > end ? e.info.id : unit;
				end = Math.max(end, last);
				unitOf.set(e.info.id, unit);
			}
		}
		this.wrappers = wrappers;
		this.unitOf = unitOf;
	}

	/** the cell whose lines hold the node, `-1` if none does */
	public lineCell(id: NodeId): CellIndex {
		const node = NodeId.nodeOf(id, this.ast.idMap);
		const line = SourceRange.getStartLine(SourceRange.fromNode(node));
		return line === undefined ? -1 : this.cells.findIndex(c => (c.file === undefined || c.file === node?.info.file) && line >= c.from && line <= c.to);
	}

	/** the root of the AST the node is in: of its file, or of the code a call parsed or sourced */
	public rootOf(id: NodeId): NodeId | undefined {
		return RNode.findEnclosing(id, this.ast.idMap, n => n.info.parent === undefined);
	}

	/** the node the code of `id` runs at: the `eval` running the text it was parsed from, if any */
	public hostOf(id: NodeId): NodeId {
		const by = this.parsedBy.size === 0 ? undefined : this.parsedBy.get(this.rootOf(id) as NodeId);
		return by === undefined ? id : this.hostOf(by);
	}

	/** the node of a cell that runs `at`: through every `eval` and `source` running its code */
	public runnerOf(at: NodeId, seen = new Set<NodeId>()): NodeId {
		const id = this.hostOf(at);
		const root = this.followSources ? this.ast.idMap.get(this.rootOf(id) ?? '') : undefined;
		const by = root === undefined ? undefined : Dataflow.sourcingCalls(this.graph, root).find(s => !seen.has(s));
		return by === undefined ? id : this.runnerOf(by, seen.add(by));
	}

	/** whether a `source` call runs the code of the node */
	public isSourced(id: NodeId): boolean {
		const root = this.followSources ? this.ast.idMap.get(this.rootOf(id) ?? '') : undefined;
		return root !== undefined && Dataflow.sourcingCalls(this.graph, root).length > 0;
	}

	/** the cell running the node, `-1` if none does */
	public cellOf(at: NodeId): CellIndex {
		return this.lineCell(this.runnerOf(at));
	}

	/** Where the effect of `id` is done: with `done`, a definition is done once the assignment around it is (`x <- f()`, `names(x)[1] <- "a"`). */
	public placeOf(id: NodeId, done = false): EffectPlace {
		const runner = this.runnerOf(id);
		const node = NodeId.nodeOf(runner === id && done ? this.doneBy(id) : runner, this.ast.idMap);
		const top = RNode.findEnclosing(runner, this.ast.idMap, n => this.unitOf.has(n.info.id));
		return { range: SourceRange.fromNode(node), ...top === undefined ? {} : { unit: this.unitOf.get(top) } };
	}

	/** whether the code of `a` is done before `b` starts */
	public endsBefore(a: NodeId, b: NodeId): boolean {
		return doneBefore(this.rangeOf(a), this.rangeOf(b));
	}

	/** compares where `a` and `b` start, as a sort does */
	public before(a: NodeId, b: NodeId): number {
		const [pa, pb] = [this.rangeOf(a), this.rangeOf(b)];
		return pa[0] - pb[0] || pa[1] - pb[1];
	}

	/** the range of the node where it runs */
	private rangeOf(id: NodeId): SourceRange {
		return SourceRange.fromNode(NodeId.nodeOf(this.hostOf(id), this.ast.idMap)) ?? [0, 0, 0, 0];
	}

	/** the assignment that binds the definition `id`, the expression around a replacement (`names(x)[1] <- "a"`), or `id` itself */
	private doneBy(id: NodeId): NodeId {
		const start = DfgVertex.isVariableDefinition(this.graph.getVertex(id)) ? this.ast.idMap.get(id) : undefined;
		for(let n = start; n !== undefined && (n.info.id === id || wrapsReplacement(n)); n = RNode.directParent(n, this.ast.idMap)) {
			if(DfgVertex.hasAnyOrigin(this.graph.getVertex(n.info.id), Assignments)) {
				const around = RNode.directParent(n, this.ast.idMap);
				return RBinaryOp.is(around) && around.lhs === n ? around.info.id : n.info.id;
			}
		}
		return id;
	}

	/** the expressions of a top-level expression, those of a cell knitr goes on after an error in one by one, noting the wrapper */
	private topLevel(e: RNode<ParentInformation>, wrappers: Set<NodeId>): readonly RNode<ParentInformation>[] {
		const inner = RArgument.valueOf(RFunctionCall.is(e) && this.cells[this.lineCell(e.info.id)]?.tolerant ? e.arguments[0] : undefined);
		if(!RExpressionList.is(inner)) {
			return [e];
		}
		wrappers.add(e.info.id);
		return inner.children;
	}
}
