import { AbstractInterpreter, type AbsintVisitorConfiguration } from './absint-inference';
import { BranchPathDomain, BranchPaths, type BranchStep, type Paths } from './branch-paths';
import type { MultiValueStateDomain } from './domains/multi-value-state-domain';
import type { NodeId } from '../r-bridge/lang-4.x/ast/model/processing/node-id';
import { RTrue, type RFalse } from '../r-bridge/lang-4.x/convert-values';
import { type DataflowGraphVertexArgument, type DataflowGraphVertexFunctionCall, DfgVertex } from '../dataflow/graph/vertex';
import { BuiltInProcName } from '../dataflow/environments/built-in-proc-name';
import type { ControlFlowInformation } from '../control-flow/control-flow-graph';
import { RNode } from '../r-bridge/lang-4.x/ast/model/model';
import { RFunctionDefinition } from '../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';
import { UniquePriorityQueue } from '../util/collections/priority-queue';

/** The {@link BranchPaths} as an {@link AbstractInterpreter}. */
class BranchPathsInterpreter extends AbstractInterpreter<Paths> implements BranchPaths {
	/** The place of each vertex in a depth-first postorder: loops aside, a vertex has a higher one than all it leads to. */
	private readonly postorder = new Map<NodeId, number>();

	constructor(config: AbsintVisitorConfiguration) {
		super(config, {
			domains:   { paths: BranchPathDomain.start() },
			semantics: { paths: { handleFunctionDefinition: (state, vertex) => {
				/* paths are asked for within a body only, so only the definitions around this one need to be carried on */
				const around = new Set(RNode.iterateParents(config.normalizedAst.idMap.get(vertex.id), config.normalizedAst.idMap).filter(RFunctionDefinition.is).map(d => d.info.id));
				for(const [key] of state.entries()) {
					if(!around.has(key)) {
						state.remove(key);
					}
				}
				state.set(vertex.id, BranchPathDomain.start());
			} } }
		});
	}

	public override start(): void {
		super.start();
		this.interpretUncalledFunctions();
	}

	/**
	 * Visits a vertex after all that lead to it, loops aside: going depth-first, as the narrowing of values does, visits what
	 * follows a branch again for each way through it, so `n` branches in a row took `2^n` visits.
	 */
	protected override startVisitor(start: readonly NodeId[]): void {
		this.number(start);
		const { graph } = this.config.controlFlow;
		const queue = new UniquePriorityQueue<NodeId>();
		const push = (node: NodeId) => queue.push(this.postorder.get(node) ?? -1, node);
		for(const first of start) {
			push(first);
		}
		for(let current = queue.pop(); current !== undefined; current = queue.pop()) {
			if(this.visitNode(current)) {
				for(const next of graph.successors(current)) {
					push(next);
				}
			}
		}
	}

	/** Gives every vertex that can be reached from `start` its place, see {@link postorder}. */
	private number(start: readonly NodeId[]): void {
		const { graph } = this.config.controlFlow;
		const open: { readonly node: NodeId, readonly successors: readonly NodeId[], at: number }[] = [];
		const entered = new Set<NodeId>();
		const enter = (node: NodeId) => {
			if(!entered.has(node) && !this.postorder.has(node)) {
				entered.add(node);
				open.push({ node, successors: [...graph.successors(node)], at: 0 });
			}
		};
		for(const first of start) {
			enter(first);
			for(let top = open.at(-1); top !== undefined; top = open.at(-1)) {
				if(top.at < top.successors.length) {
					enter(top.successors[top.at++]);
				} else {
					this.postorder.set(top.node, this.postorder.size);
					open.pop();
				}
			}
		}
	}

	protected override shouldEnterCall(): boolean {
		return false;
	}

	/** A call changing environments (`eval`, `rm`, ...) changes no branch taken on the way there. */
	protected override isUnsupportedFunctionCall(): boolean {
		return false;
	}

	/**
	 * The step a branch takes is the construct deciding it, as is: unlike the narrowing of values, which looks into the
	 * operands of `&&` and `||`, the right one of which has not run yet when the left decides whether it does.
	 */
	protected override handleConditionBranch(state: MultiValueStateDomain<Partial<Paths>>, conditionVertex: DataflowGraphVertexArgument, branch: typeof RTrue | typeof RFalse, target?: NodeId): MultiValueStateDomain<Partial<Paths>> {
		const step: BranchStep = { cause: conditionVertex.id, when: branch === RTrue, ...(target !== undefined && isSwitch(conditionVertex) ? { target } : {}) };
		const next = state.create(state.value);
		this.applySemantics((_semantics, view) => {
			for(const [key, value] of view.entries()) {
				if(value instanceof BranchPathDomain) {
					view.set(key, value.taking(step));
				}
			}
		}, next);
		return next;
	}

	/** The paths to the node within the body of the definition, `undefined` if they are not known; only branches `mergeable` says nothing hangs on are merged away, see {@link BranchPathDomain#paths}. */
	public pathsTo(definition: NodeId, node: NodeId, mergeable?: (cause: NodeId) => boolean): readonly (readonly BranchStep[])[] | undefined {
		const value = this.getAbstractState(node, 'paths')?.get(definition);
		return value instanceof BranchPathDomain ? value.paths(mergeable) : undefined;
	}

	public get controlFlow(): ControlFlowInformation {
		return this.config.controlFlow;
	}
}

function isSwitch(vertex: DataflowGraphVertexArgument): vertex is DataflowGraphVertexFunctionCall {
	return DfgVertex.hasOrigin(vertex, BuiltInProcName.Switch);
}

BranchPaths.register(config => new BranchPathsInterpreter(config));
