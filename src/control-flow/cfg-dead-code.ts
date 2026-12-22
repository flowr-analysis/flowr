/* currently this does not do work on function definitions */
import { type ControlFlowInformation, CfgEdge } from './control-flow-graph';
import { Resolve } from '../dataflow/environments/resolve-helper';
import type { NodeId } from '../r-bridge/lang-4.x/ast/model/processing/node-id';
import { Ternary } from '../util/logic';
import type { CfgPassInfo } from './cfg-simplification';
import { SemanticCfgGuidedVisitor, type OnCall } from './semantic-cfg-guided-visitor';
import { DfgVertex, type DataflowGraphVertexFunctionCall } from '../dataflow/graph/vertex';
import { FunctionArgument } from '../dataflow/graph/graph';
import { NodeValue } from '../dataflow/eval/resolve/node-value';
import { BuiltInProcName } from '../dataflow/environments/built-in-proc-name';
import { log } from '../util/log';
import { FunctionSemantics } from '../dataflow/fn/function-semantics';
import { EmptyArgument } from '../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { isValue } from '../dataflow/eval/values/r-value';
import { RFalse, RTrue } from '../r-bridge/lang-4.x/convert-values';
import { RFunctionDefinition } from '../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';
import { RIfThenElse } from '../r-bridge/lang-4.x/ast/model/nodes/r-if-then-else';
import { RParameter } from '../r-bridge/lang-4.x/ast/model/nodes/r-parameter';
import { RNode } from '../r-bridge/lang-4.x/ast/model/model';

type CachedValues<Val> = Map<NodeId, Val>;

class CfgConditionalDeadCodeRemoval extends SemanticCfgGuidedVisitor {

	private readonly cachedConditions: CachedValues<Ternary> = new Map();
	private readonly cachedStatements: CachedValues<boolean> = new Map();
	private readonly cachedSwitch:     Map<NodeId, { id: NodeId | undefined } | 'unknown'> = new Map();
	private readonly caught:           Map<NodeId, boolean> = new Map();
	private raises:                    ((holder: NodeId, inner: NodeId) => boolean) | undefined;

	private getValue(id: NodeId): Ternary {
		if(!this.cachedConditions.get(id)) {
			this.visitNode(id);
		}
		return this.cachedConditions.get(id) ?? Ternary.Maybe;
	}

	private isUnconditionalJump(id: NodeId): boolean {
		/* a `stop()` in a promise of `delayedAssign("x", stop())` does not run where it is written */
		if(this.isCaught(id) || this.config.dfg.isQuoted(id)) {
			return false;
		}
		if(!this.cachedStatements.get(id)) {
			this.visitNode(id);
		}
		return this.cachedStatements.get(id) === true && !this.inParameterDefault(id);
	}

	/** a parameter default is forced on access if at all, so a jump within it must not cut the function body */
	private inParameterDefault(id: NodeId): boolean {
		for(let node = this.getNormalizedAst(id); node !== undefined; node = this.getNormalizedAst(node.info.parent)) {
			if(RParameter.is(node)) {
				return true;
			} else if(RFunctionDefinition.is(node)) {
				return false;
			}
		}
		return false;
	}

	private unableToCalculateValue(id: NodeId): void {
		this.cachedConditions.set(id, Ternary.Maybe);
	}

	private storeDefiniteValue(id: NodeId, value: boolean): void {
		this.cachedConditions.set(id, value ? Ternary.Always : Ternary.Never);
	}

	protected override startVisitor(): void {
		const cfg = this.config.controlFlow.graph;
		for(const [from, targets] of cfg.edges()) {
			for(const [target, edge] of targets) {
				if(CfgEdge.isControlDependency(edge)) {
					const cause = CfgEdge.unpackCause(edge);
					if(this.switchArmDefinitelyNotTaken(cause, target)) {
						cfg.removeEdge(from, target);
						continue;
					}
					const og = this.getValue(cause);
					const w = CfgEdge.unpackWhen(edge);
					if((og === Ternary.Always && w === RFalse) || (og === Ternary.Never && w === RTrue)) {
						cfg.removeEdge(from, target);
					}
				} else if(CfgEdge.isFlowDependency(edge) && this.isUnconditionalJump(from)) {
					/* what follows an unconditional jump is never reached through it */
					cfg.removeEdge(from, target);
				}
			}
		}
	}

	/** Whether the value depends on what the functions of a package are handed, which its users decide as well. */
	private isUpToCallers(id: NodeId | undefined): boolean {
		const node = this.getNormalizedAst(id);
		return node !== undefined && FunctionSemantics.call.sites.calledFromOutside(this.config.ctx) && FunctionSemantics.call.sites.readsParameter(node, this.config.dfg, this.config.normalizedAst.idMap);
	}

	private handleValuesFor(id: NodeId, valueId: NodeId): void {
		if(this.cachedConditions.has(id)) {
			return;
		}
		const value = this.isUpToCallers(valueId) ? undefined : NodeValue.soleOf(valueId, Resolve.info(this.config.dfg, this.config.ctx), 'logical', { idMap: this.config.normalizedAst.idMap });
		if(value === undefined || !isValue(value.value)) {
			this.unableToCalculateValue(id);
			return;
		}
		/* we should translate this to truthy later */
		this.storeDefiniteValue(id, Boolean(value.value));
	}

	private handleWithCondition(data: OnCall & { condition?: FunctionArgument | NodeId }) {
		const id = data.call.id;
		if(data.condition === undefined || data.condition === EmptyArgument) {
			this.unableToCalculateValue(id);
			return;
		}
		this.handleValuesFor(id, typeof data.condition === 'object' ? data.condition.nodeId : data.condition);
	}

	protected onIfThenElseCall(data: OnCall & { condition?: NodeId }) {
		/*
		 * Only the `if` keyword leaves a branch unevaluated; `ifelse` and its relatives are ordinary functions
		 * whose arguments R evaluates whatever the condition says, so their arms are never dead.
		 */
		if(!RIfThenElse.is(this.getNormalizedAst(data.call.id))) {
			this.unableToCalculateValue(data.call.id);
			return;
		}
		this.handleWithCondition(data);
	}

	protected onWhileLoopCall(data: OnCall & { condition: FunctionArgument }) {
		this.handleWithCondition(data);
	}

	protected onStopCall(data: OnCall): void {
		if(!this.mayStayUnforced(data.call.id)) {
			this.cachedStatements.set(data.call.id, true);
		}
	}

	protected onStopIfNotCall(data: OnCall): void {
		if(this.cachedStatements.has(data.call.id) || this.mayStayUnforced(data.call.id)) {
			return;
		}
		const arg = data.call.args.some(a => this.isUpToCallers(FunctionArgument.getReference(a))) ? undefined : this.getBoolArgValue(data);
		if(arg !== undefined) {
			this.cachedStatements.set(data.call.id, !arg);
		}
	}

	/** whether the call is in an argument that may never be evaluated or is caught where it is forced: `stop("x")` in `f(1, stop("x"))` only runs if `f` uses it */
	private mayStayUnforced(id: NodeId): boolean {
		const promised = this.config.dfg.getVertex(id)?.cds?.filter(cd => cd.byPromise === true) ?? [];
		if(promised.length === 0) {
			return false;
		}
		this.raises ??= FunctionSemantics.promiseRaises(this.config.dfg, { ctx: this.config.ctx });
		return promised.some(cd => this.raises?.(cd.id, id) !== true);
	}

	/**
	 * Whether an error raised here is caught before it can cut the flow, which is what `try` and `tryCatch`
	 * do to a `stop()` nested in them, or not raised here at all, as in `quote(stop())`, whose code an `eval` may
	 * run elsewhere (which links it in place). The enclosing calls come from the AST: in the control flow graph a
	 * construct is where its parts join again, so there is no edge that would delimit it on its own.
	 */
	private isCaught(id: NodeId): boolean {
		const result = this.caught.get(id) ?? RNode.iterateParents(this.getNormalizedAst(id), this.config.normalizedAst.idMap).some(node => {
			const vertex = this.getDataflowGraph(node.info.id);
			return DfgVertex.hasOrigin(vertex, BuiltInProcName.Try) || DfgVertex.hasOrigin(vertex, BuiltInProcName.Quote);
		});
		this.caught.set(id, result);
		return result;
	}

	private switchArmDefinitelyNotTaken(cause: NodeId, from: NodeId): boolean {
		const v = this.config.dfg.getVertex(cause);
		if(!DfgVertex.isFunctionCall(v) || !DfgVertex.hasOrigin(v, BuiltInProcName.Switch)) {
			return false;
		}
		const selected = this.selectedSwitchArm(v);
		if(selected === 'unknown') {
			return false;
		}
		/*
		 * The control flow enters an arm at what it evaluates first, which for a named arm (`a = 1`) is its
		 * value rather than the argument that binds it.
		 */
		const arm = v.args.slice(1).find(a => FunctionArgument.getReference(a) !== undefined
			&& (FunctionArgument.getId(a) === from || FunctionArgument.getReference(a) === from));
		return arm !== undefined && FunctionArgument.getId(arm) !== selected.id;
	}

	private selectedSwitchArm(v: DataflowGraphVertexFunctionCall): { id: NodeId | undefined } | 'unknown' {
		const result = this.cachedSwitch.get(v.id) ?? this.computeSelectedSwitchArm(v);
		this.cachedSwitch.set(v.id, result);
		return result;
	}

	private computeSelectedSwitchArm(v: DataflowGraphVertexFunctionCall): { id: NodeId | undefined } | 'unknown' {
		const selector = FunctionArgument.getReference(v.args[0]);
		const target = this.isUpToCallers(selector) ? undefined : NodeValue.singleStringOf(selector, Resolve.info(this.config.dfg, this.config.ctx), { idMap: this.config.normalizedAst.idMap });
		if(target === undefined) {
			return 'unknown';
		}
		const arms = v.args.slice(1);
		const at = arms.findIndex(a => FunctionArgument.getName(a) === target);
		/* a named arm without a value falls through to the next one that has one */
		const picked = at < 0 ? undefined : arms.slice(at).find(a => FunctionArgument.getReference(a) !== undefined);
		if(at >= 0) {
			return { id: picked === undefined ? undefined : FunctionArgument.getId(picked) };
		}
		const defaults = arms.filter(arm => arm !== EmptyArgument && !FunctionArgument.isNamed(arm) && FunctionArgument.getReference(arm) !== undefined);
		return defaults.length > 1 ? 'unknown' : { id: defaults.length === 0 ? undefined : FunctionArgument.getId(defaults[0]) };
	}

}

/** Breaks unsatisfiable control dependencies */
export function cfgAnalyzeDeadCode(cfg: ControlFlowInformation, info: CfgPassInfo): ControlFlowInformation {
	if(!info.ast || !info.dfg) {
		log.warn('cfgAnalyzeDeadCode called without ast or dfg, skipping dead code analysis');
		return cfg;
	}
	const visitor = new CfgConditionalDeadCodeRemoval({
		controlFlow:          cfg,
		normalizedAst:        info.ast,
		dfg:                  info.dfg,
		ctx:                  info.ctx,
		defaultVisitingOrder: 'backward'
	});
	visitor.start();
	return cfg;
}
