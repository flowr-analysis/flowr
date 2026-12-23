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
import { RIfThenElse } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-if-then-else';
import { RForLoop } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-for-loop';
import { RFunctionDefinition } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';
import { EmptyArgument, RFunctionCall } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { type BrandedIdentifier, Identifier, ReferenceType } from '../../environments/identifier';
import { BuiltInProcName } from '../../environments/built-in-proc-name';
import type { NodeId } from '../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { RandomDraws } from './resolve-numbers';
import { BaseDatasets, BaseValues, baseRExportOwner, isBaseRPackage } from '../../../util/r-base-packages';

/**
 * What the code binds, read off its syntax as a whole (a notebook runs its cells in any order): for each name the values
 * of its bindings (`undefined` but for a plain assignment that runs once), the names with a method (`mean` for `mean.character`),
 * the packages it attaches, and whether it binds names flowR cannot tell from its syntax (`load`, `eval(parse(...))`,
 * `attach`, `assign` to a computed name, methods).
 */
interface Bindings {
	readonly bound:    Map<string, (RNodeWithParent | undefined)[]>
	/** the names bound out of the frame of the code binding them (`x <<- 1`, `assign("x", 1, envir = e)`), as a function may do for its caller */
	readonly escaping: Set<string>
	readonly methods:  Set<string>
	readonly packages: string[]
	dynamic:           boolean
	/** the entries of the id map, past those the bindings cover */
	readonly entries:  MapIterator<[NodeId, RNodeWithParent]>
	/** how many entries of the id map the bindings cover */
	size:              number
	readonly answers:  CodeAnswers
}

/** What an analysis asked of the code as a whole by name, and whether it holds: that a call runs the function of R, and that a name has its value in any order of the code. */
export type CodeAnswers = Readonly<Record<'calls' | 'any' | 'draws', Map<string, boolean>>>;

/** the calls binding names their code does not show, by the processor of their built-in */
const DynamicBinders: ReadonlySet<string> = new Set([BuiltInProcName.Attach, BuiltInProcName.Load, BuiltInProcName.Source, BuiltInProcName.Eval, BuiltInProcName.ListToEnv]);
/** the calls binding the name their first argument gives, which binds a name the code does not show unless it is a string */
const NamedBinders: ReadonlySet<string> = new Set(['assign', 'delayedAssign', 'makeActiveBinding']);
/** the calls declaring methods a function may dispatch to, as `setMethod("mean", "character", ...)` does */
const Dispatchers: ReadonlySet<string> = new Set(['setGeneric', 'setMethod', 'setGroupGeneric', 'setReplaceMethod', 'registerS3method', '.S3method']);
/** the assignment operators, whether they assign to the right */
const Assignments: Readonly<Record<string, boolean>> = { '<-': false, '=': false, '<<-': false, ':=': false, '->': true, '->>': true };

/** how a call of the function binds names: by attaching packages, by the name its first argument gives, or in a way flowR cannot tell from the code */
function binderKind(name: string, ctx: ReadOnlyFlowrAnalyzerContext): 'library' | 'named' | 'dynamic' | undefined {
	const processors = ctx.env.builtInDefinitionsOf(Identifier.make(name)).flatMap(d => d.type === ReferenceType.BuiltInFunction && d.processorName !== undefined ? [d.processorName] : []);
	return processors.includes(BuiltInProcName.Library) ? 'library' : NamedBinders.has(name) ? 'named'
		: Dispatchers.has(name) || processors.some(p => DynamicBinders.has(p)) ? 'dynamic' : undefined;
}

/** the bindings per id map, which grows while the analysis runs (by more code, but mostly by argument ids of nodes it has) */
const Cache = new WeakMap<AstIdMap, Bindings>();

/** whether the node runs exactly once whenever the code runs: only blocks enclose it, or the branch of `if (TRUE)` */
function runsOnce(node: RNodeWithParent, idMap: AstIdMap): boolean {
	let child = node;
	for(const at of RNode.iterateParents(node, idMap)) {
		if(!RExpressionList.is(at) && !(RIfThenElse.is(at) && at.then === child && RLogical.is(at.condition) && at.condition.content)) {
			return false;
		}
		child = at;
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

function codeBindings(idMap: AstIdMap, ctx: ReadOnlyFlowrAnalyzerContext): Readonly<Bindings> {
	let code = Cache.get(idMap);
	if(code === undefined) {
		code = { bound: new Map(), escaping: new Set(), methods: new Set(), packages: [], dynamic: false, entries: idMap.entries(), size: 0, answers: { calls: new Map(), any: new Map(), draws: new Map() } };
		Cache.set(idMap, code);
	}
	if(code.size === idMap.size) {
		return code;
	}
	const { bound, escaping, methods, packages } = code;
	const bind = (name: string | undefined, value?: RNodeWithParent, escapes = false) => {
		if(name === undefined) {
			return;
		} else if(escapes) {
			escaping.add(name);
		}
		const values = bound.get(name);
		if(values === undefined) {
			bound.set(name, [value]);
		} else {
			values.push(value);
		}
		for(let dot = name.indexOf('.', 1); dot > 0; dot = name.indexOf('.', dot + 1)) {
			methods.add(name.slice(0, dot));
		}
	};
	/*
	 * nothing leaves the map, so an iterator that never ran past its last entry yields exactly the entries added since,
	 * and one under an id not its own is a node seen already
	 */
	for(; code.size < idMap.size; code.size++) {
		const [id, node] = code.entries.next().value as [NodeId, RNodeWithParent];
		if(id !== node.info.id) {
			continue;
		}
		if(RBinaryOp.is(node) && Object.hasOwn(Assignments, node.operator)) {
			const [target, value] = Assignments[node.operator] ? [node.rhs, node.lhs] : [node.lhs, node.rhs];
			const name = nameOf(target);
			const escapes = node.operator === '<<-' || node.operator === '->>';
			if(name !== undefined) {
				bind(name, runsOnce(node, idMap) ? value : undefined, escapes);
			} else {
				/* a replacement changes its target, and an access may bind the member of an environment (`.GlobalEnv$x <- 1`) */
				bind(nameOf(rootSymbol(target)), undefined, escapes);
				bind(RAccess.is(target) ? nameOf(target.access[0] === EmptyArgument ? undefined : target.access[0]?.value) : undefined, undefined, true);
			}
		} else if(RFunctionDefinition.is(node) || RForLoop.is(node)) {
			(RForLoop.is(node) ? [node.variable] : node.parameters.map(p => p.name)).forEach(v => bind(nameOf(v)));
		} else if(RFunctionCall.isNamed(node)) {
			const called = String(Identifier.getName(node.functionName.content));
			const kind = binderKind(called, ctx);
			const args = node.arguments.flatMap(a => a === EmptyArgument || a.value === undefined ? [] : [a]);
			if(kind === 'library') {
				/* every symbol or string it takes may name a package, anything else names one flowR cannot tell */
				const names = args.map(a => nameOf(a.value));
				code.dynamic ||= names.length === 0;
				packages.push(...names.filter(n => n !== undefined));
			} else if(kind === 'named') {
				const name = RString.is(args[0]?.value) ? args[0].value.content.str : undefined;
				code.dynamic ||= name === undefined;
				/* `assign("x", v)` with no environment named is `x <- v` */
				const plain = called === 'assign' && args.length === 2 && args[1].name === undefined && runsOnce(node, idMap);
				bind(name, plain ? args[1].value : undefined, !plain);
			}
			code.dynamic ||= kind === 'dynamic';
		} else if(RSymbol.is(node) || RString.is(node)) {
			/* a binder handed on as a value (`lapply(pkgs, library, character.only = TRUE)`, `do.call("assign", args)`) binds what flowR cannot tell */
			const parent = RNode.directParent(node, idMap);
			code.dynamic ||= !(RFunctionCall.isNamed(parent) && parent.functionName === node) && binderKind(nameOf(node) ?? '', ctx) !== undefined;
		}
	}
	return code;
}

/** whether the node is a single random draw, which the value solver folds to the range of values it can take */
const drawn = (node: RNodeWithParent) => RFunctionCall.isNamed(node) && Object.hasOwn(RandomDraws, Identifier.getName(node.functionName.content));
/** what R provides under a name the code does not bind (`pi`, `iris`, `c`) */
export const providedByR = (name: BrandedIdentifier) => baseRExportOwner(name) !== undefined || BaseDatasets.has(name) || BaseValues.has(name);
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

function noted(answers: Map<string, boolean>, name: string, holds: boolean): boolean {
	answers.set(name, holds);
	return holds;
}

/** Whether the name has its value in any order of the code, see {@link CodeBindings.inAnyOrder}. */
function nameInAnyOrder(name: string, idMap: AstIdMap, ctx: ReadOnlyFlowrAnalyzerContext, names: 'any' | 'draws', seen: ReadonlySet<string> = new Set()): boolean {
	const code = codeBindings(idMap, ctx);
	const [value, ...others] = code.bound.get(name) ?? [];
	const holds = others.length === 0 && value !== undefined && !seen.has(name) && !code.dynamic && !providedByR(name) && !attachedMayProvide(name, code, ctx)
		&& (names === 'any' || drawn(value)) && CodeBindings.inAnyOrder(value, idMap, ctx, names, new Set(seen).add(name));
	/* within the value of another name, its answer covers this one, which may differ on its own */
	return seen.size > 0 ? holds : noted(code.answers[names], name, holds);
}

export const CodeBindings = {
	/** The names the assignments, replacements, and `for` loops within `code` bind or change. */
	namesBoundWithin(this: void, code: RNodeWithParent): ReadonlySet<string> {
		const names = new Set<string>();
		RNode.visitAst(code, node => {
			const target = RForLoop.is(node) ? node.variable
				: RBinaryOp.is(node) && Object.hasOwn(Assignments, node.operator) ? (Assignments[node.operator] ? node.rhs : node.lhs) : undefined;
			const name = nameOf(target) ?? nameOf(rootSymbol(target));
			if(name !== undefined) {
				names.add(name);
			}
			return false;
		});
		return names;
	},
	/** Whether a call the code makes may bind a name `node` reads in the frame around the call, see {@link Bindings.escaping}. */
	boundByCalls(this: void, node: RNodeWithParent | undefined, idMap: AstIdMap, ctx: ReadOnlyFlowrAnalyzerContext): boolean {
		const { escaping } = codeBindings(idMap, ctx);
		return escaping.size > 0 && RNode.collectAllIds(node).values().some(id => escaping.has(nameOf(idMap.get(id)) ?? ''));
	},
	/** Whether a call of the function R ships under the name runs it in any order of the code: the code binds neither the name nor a method of it (`mean.character`), declares no methods, binds nothing flowR cannot see, and attaches no package that may provide it. */
	callsBuiltIn(this: void, name: string, idMap: AstIdMap, ctx: ReadOnlyFlowrAnalyzerContext): boolean {
		const code = codeBindings(idMap, ctx);
		return noted(code.answers.calls, name, !code.dynamic && !code.bound.has(name) && !code.methods.has(name) && !attachedMayProvide(name, code, ctx));
	},
	/** Whether the value of the node is the same in any order the top-level expressions of the code may run in (as the cells of a notebook do): it is a literal, an operator or call of a function R ships (see {@link CodeBindings.callsBuiltIn}) on such values (`runif(1) > 2`), or a name the code binds once, at the top level, to such a value, which R does not provide otherwise. With `names` set to `draws`, a name counts only if it holds a single random draw (`u <- runif(1)`). Value resolution may fold such a node while the analysis runs or for code running in another order. */
	inAnyOrder(this: void, node: RNodeWithParent | undefined, idMap: AstIdMap, ctx: ReadOnlyFlowrAnalyzerContext, names: 'any' | 'draws' = 'any', seen: ReadonlySet<string> = new Set()): boolean {
		const inAnyOrder = (n: RNodeWithParent | undefined) => CodeBindings.inAnyOrder(n, idMap, ctx, names, seen);
		const calls = (name: string) => CodeBindings.callsBuiltIn(name, idMap, ctx);
		if(node === undefined || RNumber.is(node) || RString.is(node) || RLogical.is(node)) {
			return node !== undefined;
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
		return nameInAnyOrder(String(Identifier.getName(node.content)), idMap, ctx, names, seen);
	},
	/** What was asked about the code of the id map so far, with the answers. */
	answers(this: void, idMap: AstIdMap): CodeAnswers | undefined {
		const answers = Cache.get(idMap)?.answers;
		return answers && { calls: new Map(answers.calls), any: new Map(answers.any), draws: new Map(answers.draws) };
	},
	/** Whether the code of the id map answers everything the same, so that what an analysis decided by the answers holds for it too. */
	answersAlike(this: void, { calls, any, draws }: CodeAnswers, idMap: AstIdMap, ctx: ReadOnlyFlowrAnalyzerContext): boolean {
		return calls.entries().every(([name, holds]) => CodeBindings.callsBuiltIn(name, idMap, ctx) === holds)
			&& any.entries().every(([name, holds]) => nameInAnyOrder(name, idMap, ctx, 'any') === holds)
			&& draws.entries().every(([name, holds]) => nameInAnyOrder(name, idMap, ctx, 'draws') === holds);
	}
} as const;
