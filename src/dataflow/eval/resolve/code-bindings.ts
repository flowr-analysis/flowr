import type { AstIdMap, ParentInformation, RNodeWithParent } from '../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import type { ReadOnlyFlowrAnalyzerContext } from '../../../project/context/flowr-analyzer-context';
import { RNode } from '../../../r-bridge/lang-4.x/ast/model/model';
import { RBinaryOp } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-binary-op';
import { RUnaryOp } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-unary-op';
import { RSymbol } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import { RString } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-string';
import { RNumber } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-number';
import { RLogical } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-logical';
import { RAccess } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-access';
import { RArgument } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { RExpressionList } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-expression-list';
import { RForLoop } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-for-loop';
import { RFunctionDefinition } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';
import { EmptyArgument, RFunctionCall } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { type BrandedIdentifier, Identifier, ReferenceType } from '../../environments/identifier';
import { BuiltInProcName } from '../../environments/built-in-proc-name';
import { RandomDraws } from './resolve-numbers';
import { BaseDatasets, BaseValues, baseRExportOwner, isBaseRPackage } from '../../../util/r-base-packages';

/**
 * What the code binds, read off its syntax as a whole: a notebook may run its cells in any order, so the value a name
 * has where it is read may come from any binding of it, not just from those before in the file.
 */
interface Bindings {
	/** for each name the code binds, the value of each binding: the assigned expression for a plain assignment at the top level, `undefined` for any other binding */
	readonly bound:    ReadonlyMap<string, readonly (RNodeWithParent | undefined)[]>
	/** the packages the code attaches (or what it hands a call attaching packages, which may name none flowR knows) */
	readonly packages: readonly string[]
	/** the code binds names flowR cannot tell from its syntax (`load`, `eval(parse(...))`, `attach`, an `assign` to a computed name, methods it declares) */
	readonly dynamic:  boolean
}

/** the calls binding names their code does not show, by the processor of their built-in */
const DynamicBinders: ReadonlySet<string> = new Set([BuiltInProcName.Attach, BuiltInProcName.Load, BuiltInProcName.Source, BuiltInProcName.Eval, BuiltInProcName.ListToEnv]);
/** the calls binding the name their first argument gives, which binds a name the code does not show unless it is a string */
const NamedBinders: ReadonlySet<string> = new Set(['assign', 'delayedAssign', 'makeActiveBinding']);
/** the calls declaring methods a function may dispatch to, as `setMethod("mean", "character", ...)` does */
const Dispatchers: ReadonlySet<string> = new Set(['setGeneric', 'setMethod', 'setGroupGeneric', 'setReplaceMethod', 'registerS3method', '.S3method']);
const Assignments: ReadonlySet<string> = new Set(['<-', '=', '<<-', ':=']);
const RightAssignments: ReadonlySet<string> = new Set(['->', '->>']);

/** how a call of the function binds names: by attaching packages, by the name its first argument gives, or in a way flowR cannot tell from the code */
function binderKind(name: string, ctx: ReadOnlyFlowrAnalyzerContext): 'library' | 'named' | 'dynamic' | undefined {
	const processors = ctx.env.builtInDefinitionsOf(Identifier.make(name)).flatMap(d => d.type === ReferenceType.BuiltInFunction && d.processorName !== undefined ? [d.processorName] : []);
	return processors.includes(BuiltInProcName.Library) ? 'library' : NamedBinders.has(name) ? 'named'
		: Dispatchers.has(name) || processors.some(p => DynamicBinders.has(p)) ? 'dynamic' : undefined;
}

/** the bindings per id map, along with its size, as the map grows when more code joins the analysis */
const Cache = new WeakMap<AstIdMap, Bindings & { readonly size: number }>();

/** a top-level expression runs once, as no loop, branch, or function encloses it */
function atTopLevel(node: RNodeWithParent, idMap: AstIdMap): boolean {
	for(let at = RNode.directParent(node, idMap); at !== undefined; at = RNode.directParent(at, idMap)) {
		if(!RExpressionList.is(at) || at.grouping !== undefined) {
			return false;
		}
	}
	return true;
}

/** the symbol a replacement (`x$a <- 1`, `names(x) <- n`) changes */
function rootSymbol(node: RNodeWithParent | undefined): RSymbol<ParentInformation> | undefined {
	while(node !== undefined && !RSymbol.is(node)) {
		node = RAccess.is(node) ? node.accessed : RFunctionCall.is(node) ? (node.arguments[0] === EmptyArgument ? undefined : node.arguments[0]?.value) : RArgument.is(node) ? node.value : undefined;
	}
	return node;
}

const nameOf = (node: RNodeWithParent | undefined) => RSymbol.is(node) ? String(Identifier.getName(node.content)) : RString.is(node) ? node.content.str : undefined;

function codeBindings(idMap: AstIdMap, ctx: ReadOnlyFlowrAnalyzerContext): Bindings {
	const cached = Cache.get(idMap);
	if(cached?.size === idMap.size) {
		return cached;
	}
	const bound = new Map<string, (RNodeWithParent | undefined)[]>();
	const bind = (name: string | undefined, value?: RNodeWithParent) => {
		if(name !== undefined) {
			bound.set(name, [...bound.get(name) ?? [], value]);
		}
	};
	const packages: string[] = [];
	let dynamic = false;
	/* the map may hold a node under more than one id */
	for(const node of new Set(idMap.values())) {
		if(RBinaryOp.is(node) && (Assignments.has(node.operator) || RightAssignments.has(node.operator))) {
			const [target, value] = Assignments.has(node.operator) ? [node.lhs, node.rhs] : [node.rhs, node.lhs];
			const name = nameOf(target);
			if(name !== undefined) {
				bind(name, node.operator !== '<<-' && node.operator !== '->>' && atTopLevel(node, idMap) ? value : undefined);
			} else {
				/* a replacement changes its target, and an access may bind the member of an environment (`.GlobalEnv$x <- 1`) */
				bind(nameOf(rootSymbol(target)));
				bind(RAccess.is(target) ? nameOf(target.access[0] === EmptyArgument ? undefined : target.access[0]?.value) : undefined);
			}
		} else if(RFunctionDefinition.is(node)) {
			node.parameters.forEach(p => bind(String(Identifier.getName(p.name.content))));
		} else if(RForLoop.is(node)) {
			bind(String(Identifier.getName(node.variable.content)));
		} else if(RFunctionCall.isNamed(node)) {
			const called = String(Identifier.getName(node.functionName.content));
			const kind = binderKind(called, ctx);
			const args = node.arguments.flatMap(a => a === EmptyArgument || a.value === undefined ? [] : [a]);
			if(kind === 'library') {
				/* every symbol or string it takes may name a package, anything else names one flowR cannot tell */
				const names = args.map(a => nameOf(a.value));
				dynamic ||= names.length === 0;
				packages.push(...names.filter(n => n !== undefined));
			} else if(kind === 'named') {
				const name = RString.is(args[0]?.value) ? args[0].value.content.str : undefined;
				dynamic ||= name === undefined;
				bind(name);
			}
			dynamic ||= kind === 'dynamic';
		} else if(RSymbol.is(node) || RString.is(node)) {
			/* a binder handed on as a value (`lapply(pkgs, library, character.only = TRUE)`, `do.call("assign", args)`) binds what flowR cannot tell */
			const parent = RNode.directParent(node, idMap);
			dynamic ||= !(RFunctionCall.isNamed(parent) && parent.functionName === node) && binderKind(nameOf(node) ?? '', ctx) !== undefined;
		}
	}
	const result = { bound, packages, dynamic, size: idMap.size };
	Cache.set(idMap, result);
	return result;
}

/** whether the node is a single random draw, which the value solver folds to the range of values it can take */
const drawn = (node: RNodeWithParent) => RFunctionCall.isNamed(node) && Object.hasOwn(RandomDraws, Identifier.getName(node.functionName.content));

/** what R provides under a name the code does not bind (`pi`, `iris`, `c`) */
const providedByR = (name: BrandedIdentifier) => baseRExportOwner(name) !== undefined || BaseDatasets.has(name) || BaseValues.has(name);

/** Whether a package the code attaches may provide the name: one flowR does not know, or one that exports it or a method of it. */
function attachedMayProvide(name: string, { packages }: Bindings, ctx: ReadOnlyFlowrAnalyzerContext): boolean {
	return packages.some(p => {
		if(isBaseRPackage(p)) {
			return false;
		}
		const pkg = ctx.deps.getDependency(p);
		return pkg?.namespaceInfo === undefined || pkg.has(name) || pkg.s3For(name).length > 0;
	});
}

export const CodeBindings = {
	/**
	 * Whether a call of the function R ships under the name runs it in any order of the code: the code binds neither the
	 * name nor a method of it (`mean.character`), declares no methods, binds nothing flowR cannot see, and attaches no
	 * package that may provide it.
	 */
	callsBuiltIn(this: void, name: string, idMap: AstIdMap, ctx: ReadOnlyFlowrAnalyzerContext): boolean {
		const code = codeBindings(idMap, ctx);
		return !code.dynamic && !code.bound.has(name) && !code.bound.keys().some(b => b.startsWith(`${name}.`)) && !attachedMayProvide(name, code, ctx);
	},
	/**
	 * Whether the value of the node is the same in any order the top-level expressions of the code may run in (as the
	 * cells of a notebook do): it is a literal, an operator or call of a function R ships (see {@link CodeBindings.callsBuiltIn})
	 * on such values (`runif(1) > 2`), or a name the code binds once, at the top level, to such a value, which R does not
	 * provide otherwise. With `names` set to `draws`, a name counts only if it holds a single random draw (`u <- runif(1)`).
	 * Value resolution may fold such a node while the analysis runs or for code running in another order.
	 */
	inAnyOrder(this: void, node: RNodeWithParent | undefined, idMap: AstIdMap, ctx: ReadOnlyFlowrAnalyzerContext, names: 'any' | 'draws' = 'any', seen: ReadonlySet<string> = new Set()): boolean {
		const inAnyOrder = (n: RNodeWithParent | undefined) => CodeBindings.inAnyOrder(n, idMap, ctx, names, seen);
		const calls = (name: string) => CodeBindings.callsBuiltIn(name, idMap, ctx);
		if(node === undefined) {
			return false;
		} else if(RNumber.is(node) || RString.is(node) || RLogical.is(node)) {
			return true;
		} else if(RExpressionList.is(node)) {
			return node.grouping !== undefined && node.children.length === 1 && inAnyOrder(node.children[0]);
		} else if(RBinaryOp.is(node)) {
			return calls(node.operator) && inAnyOrder(node.lhs) && inAnyOrder(node.rhs);
		} else if(RUnaryOp.is(node)) {
			return calls(node.operator) && inAnyOrder(node.operand);
		} else if(RFunctionCall.isNamed(node)) {
			return calls(String(Identifier.getName(node.functionName.content))) && node.arguments.every(a => a !== EmptyArgument && inAnyOrder(a.value));
		} else if(!RSymbol.is(node)) {
			return false;
		}
		const name = String(Identifier.getName(node.content));
		const code = codeBindings(idMap, ctx);
		const [value, ...others] = code.bound.get(name) ?? [];
		return others.length === 0 && value !== undefined && !seen.has(name) && !code.dynamic && !providedByR(name) && !attachedMayProvide(name, code, ctx)
			&& (names === 'any' || drawn(value)) && CodeBindings.inAnyOrder(value, idMap, ctx, names, new Set(seen).add(name));
	}
} as const;
