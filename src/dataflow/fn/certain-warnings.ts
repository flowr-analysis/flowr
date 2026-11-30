import type { NodeId } from '../../r-bridge/lang-4.x/ast/model/processing/node-id';
import type { AstIdMap, ParentInformation, RNodeWithParent } from '../../r-bridge/lang-4.x/ast/model/processing/decorate';
import type { DataflowGraph } from '../graph/graph';
import type { ReadOnlyFlowrAnalyzerContext } from '../../project/context/flowr-analyzer-context';
import type { ResolveInfo } from '../eval/resolve/alias-tracking';
import { RNode } from '../../r-bridge/lang-4.x/ast/model/model';
import { RFunctionCall, EmptyArgument } from '../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { RFunctionDefinition } from '../../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';
import { RExpressionList } from '../../r-bridge/lang-4.x/ast/model/nodes/r-expression-list';
import { RArgument } from '../../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { RBinaryOp } from '../../r-bridge/lang-4.x/ast/model/nodes/r-binary-op';
import { Identifier, ReferenceType } from '../environments/identifier';
import { RSymbol } from '../../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import { RString } from '../../r-bridge/lang-4.x/ast/model/nodes/r-string';
import { Dataflow } from '../graph/df-helper';
import { OriginType } from '../origin/dfg-get-origin';
import { BuiltInProcName } from '../environments/built-in-proc-name';
import { ArgProp, type FnSig } from '../environments/built-in-props';
import { NodeValue } from '../eval/resolve/node-value';
import { isValue, type Value } from '../eval/values/r-value';
import { intervalBounds } from '../eval/values/intervals/interval-constants';
import { RWarnings, warnsFor, type WarnsWhen } from '../environments/default-builtin-config/warnings';
import { isBaseRPackage } from '../../util/r-base-packages';
import { CodeBindings } from '../eval/resolve/code-bindings';

/** What {@link CertainWarnings} looks at: the finished graph, and where to resolve the values of arguments. */
export interface CertainWarningsInfo {
	readonly graph:   DataflowGraph
	readonly idMap:   AstIdMap
	readonly ctx:     ReadOnlyFlowrAnalyzerContext
	readonly resolve: ResolveInfo
}

/** the processors of built-ins that evaluate the arguments they are handed right away, as far as their signature says so */
const Eager: ReadonlySet<string> = new Set([BuiltInProcName.Default, BuiltInProcName.DefaultReadAllArgs]);

/** the function calls stopping a body before its end, so that a warning after them need not happen */
const Exits: ReadonlySet<string> = new Set(['return', 'invokeRestart', 'q', 'quit', 'stop', 'on.exit', 'Recall']);

/**
 * The calls that surely signal a warning when they run, as `as.numeric("a")` or a call of a function whose body surely
 * calls one (see {@link RWarnings}). What it reports is sure: a call may well warn without being reported, as for
 * arguments whose value flowR does not know. Whether a handler catches the warning (`suppressWarnings`, `tryCatch`)
 * is for {@link CertainWarnings.sites} to say, which only reports what runs eagerly with no handler around it.
 */
export const CertainWarnings = {
	name: 'CertainWarnings',
	/** Whether the call `id` surely signals a warning when it runs (a handler around it aside). */
	warns(this: void, id: NodeId, info: CertainWarningsInfo, seen: ReadonlySet<NodeId> = new Set()): boolean {
		const node = info.idMap.get(id);
		if(!RFunctionCall.is(node) || seen.has(id)) {
			return false;
		}
		const builtin = builtInOf(id, info);
		if(builtin !== undefined) {
			return (RWarnings[builtin] ?? []).some(w => holds(w, node, info));
		}
		const callees = Dataflow.calleeIdsOf(info.graph, id).map(c => info.idMap.get(c));
		const within = new Set(seen).add(id);
		return callees.length > 0 && callees.every(c => RFunctionDefinition.is(c) && bodyWarns(c, info, within));
	},
	/**
	 * The calls within `root` (a top-level expression, say) that surely run whenever `root` runs and surely warn: none in a
	 * branch or loop, in a function definition, in an argument a call may not evaluate (`quote`, a closure's promise), or
	 * within a construct handling or muffling warnings (`suppressWarnings`, `tryCatch`, `try`, `withCallingHandlers`).
	 */
	sites(this: void, root: NodeId, info: CertainWarningsInfo, seen: ReadonlySet<NodeId> = new Set()): NodeId[] {
		return eagerCalls(root, info).filter(n => CertainWarnings.warns(n.info.id, info, seen)).map(n => n.info.id);
	},
	/**
	 * The calls within `root` that run whenever it runs (as for {@link CertainWarnings.sites}) and warn if a name they remove
	 * is not bound where they run, as `rm(x)` does without `x`, with the names they remove.
	 */
	removals(this: void, root: NodeId, info: CertainWarningsInfo): { readonly id: NodeId, readonly names: readonly string[] }[] {
		return eagerCalls(root, info).flatMap(n => {
			const builtin = builtInOf(n.info.id, info);
			/* a named argument may point the call elsewhere (`envir = e`) or list further names */
			if(builtin === undefined || !RWarnings[builtin]?.some(w => 'removesUnbound' in w) || n.arguments.some(a => a !== EmptyArgument && a.name !== undefined)) {
				return [];
			}
			const names = n.arguments.flatMap(a => a !== EmptyArgument && (RSymbol.is(a.value) || RString.is(a.value)) ? [RString.unquote(a.value.lexeme)] : []);
			return names.length === 0 ? [] : [{ id: n.info.id, names }];
		});
	}
} as const;

/** the calls within `root` that surely run whenever it does, outside of function definitions (see {@link runsWith}) */
function eagerCalls(root: NodeId, info: CertainWarningsInfo): RFunctionCall<ParentInformation>[] {
	const top = info.idMap.get(root);
	const found: RFunctionCall<ParentInformation>[] = [];
	if(top !== undefined) {
		RNode.visitAst(top, n => {
			if(RFunctionCall.is(n) && runsWith(n, top, info)) {
				found.push(n);
			}
			return RFunctionDefinition.is(n);
		});
	}
	return found;
}

/** the name of the one built-in the call goes to, `undefined` if it may go to a closure or to several built-ins */
function builtInOf(id: NodeId, info: CertainWarningsInfo): string | undefined {
	const origins = Dataflow.origin(info.graph, id) ?? [];
	/* what a package other than those of R defines under the name is not what the table states */
	const names = new Set(origins.map(o => o.type === OriginType.BuiltInFunctionOrigin && isBaseRPackage(String(Identifier.getNamespace(o.fn.name) ?? 'base')) ? String(Identifier.getName(o.fn.name)) : undefined));
	const [name] = names;
	return names.size === 1 && name !== undefined && origins.every(o => o.type === OriginType.BuiltInFunctionOrigin) && CodeBindings.callsBuiltIn(name, info.idMap, info.ctx) ? name : undefined;
}

/** the signature and processor of the built-in of that name */
function builtInDefinition(name: string, info: CertainWarningsInfo): { readonly sig?: FnSig, readonly processor: string, readonly muffles: boolean } | undefined {
	const defs = info.ctx.env.builtInDefinitionsOf(Identifier.make(name)).filter(d => d.type === ReferenceType.BuiltInFunction);
	const [def] = defs;
	if(defs.length !== 1 || def.type !== ReferenceType.BuiltInFunction) {
		return undefined;
	}
	return { sig: def.config?.sig, processor: def.processorName ?? '', muffles: (def.config?.muffles?.length ?? 0) > 0 };
}

/** Whether the body of the definition surely warns before it may return, with no branch around the warning. */
function bodyWarns(fn: RFunctionDefinition<ParentInformation>, info: CertainWarningsInfo, seen: ReadonlySet<NodeId>): boolean {
	const statements = RExpressionList.is(fn.body) ? fn.body.children : [fn.body];
	for(const statement of statements) {
		/* a statement that may leave the body may do so before its warning */
		if(mayExit(statement)) {
			return false;
		}
		if(CertainWarnings.sites(statement.info.id, info, seen).length > 0) {
			return true;
		}
	}
	return false;
}

function mayExit(node: RNodeWithParent): boolean {
	let exits = false;
	RNode.visitAst(node, n => {
		if(RFunctionDefinition.is(n)) {
			return true;
		}
		exits ||= RFunctionCall.isNamed(n, Exits);
		return exits;
	});
	return exits;
}

/** Whether the call runs whenever `top` runs: every node between them evaluates it right away, outside of any branch, loop, or handler. */
function runsWith(call: RNodeWithParent, top: RNodeWithParent, info: CertainWarningsInfo): boolean {
	if((info.graph.getVertex(call.info.id)?.cds?.length ?? 0) > 0) {
		return false;
	}
	for(let child = call, at = RNode.directParent(call, info.idMap); child !== top; child = at, at = RNode.directParent(at, info.idMap)) {
		if(at === undefined || !evaluates(at, child, info)) {
			return false;
		}
	}
	return true;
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
	const name = builtInOf(parent.info.id, info);
	const def = name === undefined ? undefined : builtInDefinition(name, info);
	if(def === undefined || def.muffles || !Eager.has(def.processor) || def.sig === undefined) {
		return false;
	}
	const props = formalOf(parent, child, def.sig);
	return props !== undefined && (props & ArgProp.Forced) !== 0 && (props & (ArgProp.Nse | ArgProp.Lazy)) === 0;
}

/** what the signature says of the formal the argument `arg` of the call is matched to */
function formalOf(call: RFunctionCall<ParentInformation>, arg: RNodeWithParent, sig: FnSig): number | undefined {
	const named = RArgument.isNamed(arg) ? Identifier.getName(arg.name.content) : undefined;
	if(named !== undefined) {
		return (sig.find(([f]) => f === named) ?? sig.find(([f]) => f === '...'))?.[1];
	}
	const taken = new Set(call.arguments.flatMap(a => a !== EmptyArgument && a.name !== undefined ? [Identifier.getName(a.name.content)] : []));
	const positional = sig.filter(([f]) => !taken.has(f));
	const index = call.arguments.filter(a => a === EmptyArgument || a.name === undefined).indexOf(arg as RArgument<ParentInformation>);
	const dots = positional.findIndex(([f]) => f === '...');
	return index < 0 ? undefined : (dots >= 0 && index >= dots ? positional[dots] : positional[index])?.[1];
}

/** Whether the condition holds for every value the call's arguments may have. */
function holds(when: WarnsWhen, call: RFunctionCall<ParentInformation>, info: CertainWarningsInfo): boolean {
	if('always' in when) {
		return true;
	} else if('removesUnbound' in when) {
		return false;
	}
	const args = call.arguments.filter(a => a !== EmptyArgument);
	if('noArguments' in when) {
		return call.arguments.every(a => a === EmptyArgument) && args.length === 0;
	}
	const arg = args.find(a => a.name !== undefined && Identifier.getName(a.name.content) === when.formal) ?? args.find(a => a.name === undefined);
	/* a value another order of the code may change does not surely warn */
	if(!CodeBindings.inAnyOrder(arg?.value, info.idMap, info.ctx)) {
		return false;
	}
	const values = NodeValue.setOf(arg?.value?.info.id, info.resolve)?.elements;
	return values !== undefined && values.length > 0 && values.every(v => scalarsOf(v)?.some(s => warnsFor(when, s)) === true);
}

/** the strings and numbers a value holds, `undefined` if any element is not known */
function scalarsOf(value: Value): (string | number)[] | undefined {
	if(!isValue(value)) {
		return undefined;
	}
	switch(value.type) {
		case 'string':
			return isValue(value.value) ? [value.value.str] : undefined;
		case 'number':
			return isValue(value.value) && !value.value.complexNumber ? [value.value.num] : undefined;
		case 'interval': {
			const bounds = intervalBounds(value);
			return bounds !== undefined && bounds[0] === bounds[1] ? [bounds[0]] : undefined;
		}
		case 'vector': {
			if(!isValue(value.elements)) {
				return undefined;
			}
			const all = value.elements.map(scalarsOf);
			return all.every(s => s !== undefined) ? all.flat() : undefined;
		}
		default:
			return undefined;
	}
}
