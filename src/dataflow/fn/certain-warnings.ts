import type { NodeId } from '../../r-bridge/lang-4.x/ast/model/processing/node-id';
import type { AstIdMap, ParentInformation, RNodeWithParent } from '../../r-bridge/lang-4.x/ast/model/processing/decorate';
import type { DataflowGraph } from '../graph/graph';
import type { ResolveInfo } from '../eval/resolve/alias-tracking';
import { RNode } from '../../r-bridge/lang-4.x/ast/model/model';
import { RFunctionCall, EmptyArgument } from '../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { RFunctionDefinition } from '../../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';
import { RExpressionList } from '../../r-bridge/lang-4.x/ast/model/nodes/r-expression-list';
import { RArgument } from '../../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { RBinaryOp } from '../../r-bridge/lang-4.x/ast/model/nodes/r-binary-op';
import { Identifier, ReferenceType } from '../environments/identifier';
import { Dataflow } from '../graph/df-helper';
import { OriginType } from '../origin/dfg-get-origin';
import { BuiltInProcName } from '../environments/built-in-proc-name';
import { ArgProp } from '../environments/built-in-props';
import { NodeValue } from '../eval/resolve/node-value';
import { matchCallArguments } from '../eval/resolve/match-arguments';
import { isValue, RValue, type Value } from '../eval/values/r-value';
import { RWarnings, warnsFor, type WarnsWhen } from '../environments/default-builtin-config/warnings';
import { isBaseRPackage } from '../../util/r-base-packages';
import { CodeBindings } from '../eval/resolve/code-bindings';
import { symbolOrStringName } from '../internal/process/functions/call/built-in/built-in-library';
import { isNotUndefined } from '../../util/assert';
import { ExitPointType } from '../info';

/** What {@link CertainWarnings} looks at: the finished graph, and how to resolve the values of arguments. */
export type CertainWarningsInfo = ResolveInfo & { readonly graph: DataflowGraph, readonly idMap: AstIdMap };

/** the processors of built-ins that evaluate their arguments right away (as far as their signature says) */
const Eager: ReadonlySet<string> = new Set([BuiltInProcName.Default, BuiltInProcName.DefaultReadAllArgs]);
/** the processors of built-ins which may stop a body before what follows them, besides those stating so with their `cfg` */
const Leaving: ReadonlySet<BuiltInProcName | undefined> = new Set([
	BuiltInProcName.StopIfNot, BuiltInProcName.S3Dispatch, BuiltInProcName.RegisterHook, BuiltInProcName.Recall
]);

/**
 * The calls that surely signal a warning when they run, as `as.numeric("a")` or a call of a function whose body surely calls one (see {@link RWarnings}). A call may well warn without being reported, as for arguments whose value flowR does not know.
 * @helper dataflow
 */
export const CertainWarnings = {
	name: 'CertainWarnings',
	/** Whether the call `id` surely signals a warning when it runs (a handler around it aside). */
	warns(this: void, id: NodeId, info: CertainWarningsInfo, seen: ReadonlySet<NodeId> = new Set()): boolean {
		const node = info.idMap.get(id);
		if(!RFunctionCall.is(node) || seen.has(id)) {
			return false;
		}
		const builtin = surelyBaseFunctionOf(id, info);
		if(builtin !== undefined) {
			return (RWarnings.get(builtin) ?? []).some(w => holds(w, node, info));
		}
		const callees = Dataflow.calleeIdsOf(info.graph, id).map(c => info.idMap.get(c));
		return callees.length > 0 && callees.every(c => RFunctionDefinition.is(c) && bodyWarns(c, info, new Set(seen).add(id)));
	},
	/** The calls within `root` (a top-level expression, say) that surely run whenever `root` runs and surely warn: none in a branch or loop, in a function definition, in an argument a call may not evaluate (`quote`, a closure's promise), or within a construct handling or muffling warnings (`suppressWarnings`, `tryCatch`, `try`, `withCallingHandlers`). */
	sites(this: void, root: NodeId, info: CertainWarningsInfo, seen: ReadonlySet<NodeId> = new Set()): NodeId[] {
		return eagerCalls(root, info).filter(n => CertainWarnings.warns(n.info.id, info, seen)).map(n => n.info.id);
	},
	/** The calls within `root` that run as {@link CertainWarnings.sites} do and warn where a name they remove is not bound (`rm(x)`), with those names. */
	removals(this: void, root: NodeId, info: CertainWarningsInfo): { readonly id: NodeId, readonly names: readonly string[] }[] {
		return eagerCalls(root, info).flatMap(n => {
			/* a named argument may point the call elsewhere (`envir = e`) or list further names */
			const warnings = RWarnings.get(surelyBaseFunctionOf(n.info.id, info) ?? '');
			const named = n.arguments.some(a => a !== EmptyArgument && a.name !== undefined);
			if(!warnings?.some(w => 'removesUnbound' in w) || named) {
				return [];
			}
			const names = n.arguments.map(a => symbolOrStringName(RArgument.valueOf(a))).filter(isNotUndefined);
			return names.length === 0 ? [] : [{ id: n.info.id, names }];
		});
	}
} as const;

/** the calls within `root` that surely run whenever it does, outside of function definitions (see {@link runsWith}) */
function eagerCalls(root: NodeId, info: CertainWarningsInfo): RFunctionCall<ParentInformation>[] {
	const top = info.idMap.get(root);
	const found: RFunctionCall<ParentInformation>[] = [];
	RNode.visitAst(top, n => {
		if(RFunctionCall.is(n) && top !== undefined && runsWith(n, top, info)) {
			found.push(n);
		}
		return RFunctionDefinition.is(n);
	});
	return found;
}

/** the name of the one function of R the call goes to in any order of the code, `undefined` if it may go to a closure, a package, or several */
function surelyBaseFunctionOf(id: NodeId, info: CertainWarningsInfo): string | undefined {
	const origins = Dataflow.origin(info.graph, id) ?? [];
	const names = new Set(origins.map(o => o.type === OriginType.BuiltInFunctionOrigin && isBaseRPackage(String(Identifier.getNamespace(o.fn.name) ?? 'base')) ? String(Identifier.getName(o.fn.name)) : undefined));
	const [name] = names;
	return names.size === 1 && name !== undefined && origins.every(o => o.type === OriginType.BuiltInFunctionOrigin) && CodeBindings.callsBuiltIn(name, info.idMap, info.ctx) ? name : undefined;
}

/** Whether the call may leave the body it is in, as `return` and `stop` do. */
function mayLeave(node: RNode<ParentInformation>, info: CertainWarningsInfo): boolean {
	if(!RFunctionCall.isNamed(node)) {
		return false;
	}
	const name = Identifier.getName(node.functionName.content);
	return info.ctx.env.builtInDefinitionsOf(Identifier.make(name)).some(d => {
		if(d.type !== ReferenceType.BuiltInFunction) {
			return false;
		}
		const cfg = d.config && 'cfg' in d.config ? d.config.cfg : undefined;
		return cfg === ExitPointType.Return || cfg === ExitPointType.Error || Leaving.has(d.processorName);
	});
}

/** Whether the body of the definition surely warns before it may return, with no branch around the warning. */
function bodyWarns(fn: RFunctionDefinition<ParentInformation>, info: CertainWarningsInfo, seen: ReadonlySet<NodeId>): boolean {
	for(const statement of RExpressionList.is(fn.body) ? fn.body.children : [fn.body]) {
		/* a statement that may leave the body may do so before its warning */
		let exits = false;
		RNode.visitAst(statement, n => {
			exits ||= mayLeave(n, info);
			return exits || RFunctionDefinition.is(n);
		});
		if(exits) {
			return false;
		} else if(CertainWarnings.sites(statement.info.id, info, seen).length > 0) {
			return true;
		}
	}
	return false;
}

/** Whether the call runs whenever `top` runs: every node between them evaluates it right away, outside of any branch, loop, or handler. */
function runsWith(call: RNodeWithParent, top: RNodeWithParent, info: CertainWarningsInfo): boolean {
	if((info.graph.getVertex(call.info.id)?.cds?.length ?? 0) > 0) {
		return false;
	}
	let child = call;
	for(const at of RNode.iterateParents(call, info.idMap)) {
		if(child === top) {
			return true;
		} else if(!evaluates(at, child, info)) {
			return false;
		}
		child = at;
	}
	return child === top;
}

/** Whether `parent` evaluates its child `child` as it runs, and lets a warning of it through. */
function evaluates(parent: RNodeWithParent, child: RNodeWithParent, info: CertainWarningsInfo): boolean {
	if(RExpressionList.is(parent) || RArgument.is(parent)) {
		return true;
	} else if(RBinaryOp.is(parent)) {
		/* the value of an assignment */
		return ['<-', '=', '<<-'].includes(parent.operator) ? parent.rhs === child : ['->', '->>'].includes(parent.operator) && parent.lhs === child;
	} else if(!RFunctionCall.is(parent) || parent.functionName === child) {
		return false;
	}
	const called = Identifier.make(surelyBaseFunctionOf(parent.info.id, info) ?? '');
	const defs = info.ctx.env.builtInDefinitionsOf(called).filter(d => d.type === ReferenceType.BuiltInFunction);
	const def = defs.length === 1 && defs[0].type === ReferenceType.BuiltInFunction ? defs[0] : undefined;
	const sig = def?.config?.sig;
	if(sig === undefined || (def?.config?.muffles?.length ?? 0) > 0 || !Eager.has(def?.processorName ?? '')) {
		return false;
	}
	/* the formal R matches the argument to */
	const value = RArgument.is(child) ? child.value : child;
	const props = sig[matchCallArguments(parent, sig.map(([f]) => f))?.findIndex(m => m === value || Array.isArray(m) && m.includes(value)) ?? -1]?.[1];
	return props !== undefined && (props & ArgProp.Forced) !== 0 && (props & (ArgProp.Nse | ArgProp.Lazy)) === 0;
}

/** Whether the condition holds for every value the call's arguments may have, which must be the same in any order of the code. */
function holds(when: WarnsWhen, call: RFunctionCall<ParentInformation>, info: CertainWarningsInfo): boolean {
	const args = call.arguments.filter(a => a !== EmptyArgument);
	if('always' in when || 'removesUnbound' in when) {
		return 'always' in when;
	} else if('noArguments' in when) {
		return call.arguments.length === args.length && args.length === 0;
	}
	const arg = RArgument.findNamed(args, when.formal) ?? args.find(a => a.name === undefined);
	const values = CodeBindings.inAnyOrder(arg?.value, info.idMap, info.ctx) ? NodeValue.setOf(arg?.value?.info.id, info)?.elements : undefined;
	return values !== undefined && values.length > 0 && values.every(v => scalarsOf(v)?.some(s => warnsFor(when, s)) === true);
}

/** the strings and numbers a value holds, `undefined` if any element is not known */
function scalarsOf(value: Value): (string | number)[] | undefined {
	if(value.type === 'vector') {
		const all = isValue(value.elements) ? value.elements.map(scalarsOf) : [undefined];
		return all.every(s => s !== undefined) ? all.flat() : undefined;
	}
	const scalar = isValue(value) ? RValue.numberOf(value) ?? RValue.stringOf(value) : undefined;
	return scalar === undefined ? undefined : [scalar];
}
