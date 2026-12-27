import { type LintingRule, LintingRuleCertainty, type LintQuickFixReplacement } from '../../linter-format';
import { SourceLocation } from '../../../util/range';
import { RSymbol } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import type { MergeableRecord } from '../../../util/objects';
import { Q } from '../../../search/flowr-search-builder';
import { LintingRuleTag } from '../../linter-tags';
import { type BrandedIdentifier, Identifier } from '../../../dataflow/environments/identifier';
import { DfgVertex, VertexType, type DataflowGraphVertexFunctionCall } from '../../../dataflow/graph/vertex';
import { Dataflow } from '../../../dataflow/graph/df-helper';
import { CallContracts } from '../../../dataflow/fn/guards/call-contracts';
import { OriginType } from '../../../dataflow/origin/dfg-get-origin';
import { fnEntry } from '../../../dataflow/environments/query-fn-props';
import type { NodeId } from '../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import type { AstIdMap, ParentInformation } from '../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import type { DataflowInformation } from '../../../dataflow/info';
import { RArgument } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { RParameter } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-parameter';
import { RNode } from '../../../r-bridge/lang-4.x/ast/model/model';
import { RFunctionDefinition } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';
import { EmptyArgument, RFunctionCall } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import type { ReadOnlyFlowrAnalyzerContext } from '../../../project/context/flowr-analyzer-context';
import { at, boundName, type CmdCheckResult, packageInfo, printer } from './cmd-check-util';
import { getOrSet } from '../../../util/collections/defaultmap';
import { CallSites } from '../../../dataflow/fn/call-sites';
import { F } from '../../../search/flowr-search-filters';
import { RType } from '../../../r-bridge/lang-4.x/ast/model/type';

export type CallArgumentsKind =
	/** a named argument no formal of the called function takes */
	| 'unused-named'
	/** more positional arguments than the called function takes */
	| 'unused-positional'
	/** a named argument that only matches a formal by a prefix of its name */
	| 'partial-match'
	/** a named argument whose name is a prefix of several formals */
	| 'ambiguous-match'
	/** `...` (or `..1`) used in a function that takes no `...` */
	| 'dots-out-of-context'
	/** a local function bound to one name twice, with different formals */
	| 'conflicting-definitions';

export interface CallArgumentsResult extends CmdCheckResult {
	readonly kind:      CallArgumentsKind
	/** the function called or defined */
	readonly function?: BrandedIdentifier
	/** the argument concerned, if any */
	readonly argument?: BrandedIdentifier
}

export interface CallArgumentsConfig extends MergeableRecord {
	/** report arguments that only match a formal by a prefix of its name (default `true`, as `R CMD check` does) */
	readonly reportPartialMatches:  boolean
	/** also check calls of functions from other packages, whose formals the signature database states (default `true`) */
	readonly checkPackageFunctions: boolean
}

export interface CallArgumentsMetadata extends MergeableRecord {
	/** calls whose target(s) flowR knows the formals of */
	readonly checkedCalls: number
}

const Dots = '...';

/** the formals of a package function, if the signature database knows them: flowR's own built-ins merely state the ones they model */
function packageFormals(name: Identifier, ctx: ReadOnlyFlowrAnalyzerContext): BrandedIdentifier[] | undefined {
	const signature = fnEntry(name, ctx).entry?.signature;
	return signature === undefined || signature.length === 0 ? undefined : signature.map(p => p.name);
}

interface Targets {
	readonly formals: readonly (readonly BrandedIdentifier[])[]
	/** whether the formals are those of the function the call binds to, rather than of a source that may be off */
	readonly certain: boolean
}

/**
 * The formals of what a call may reach: the definitions of the code, or a package function the signature database
 * knows (whose formals may belong to another version, so they are uncertain). A definition the call reaches
 * through a function factory may have its formals rewritten (`formals(f) <- ...`), so it is not trusted when the
 * code rewrites formals anywhere.
 */
function targetsOf(id: NodeId, name: Identifier, df: DataflowInformation, idMap: AstIdMap, ctx: ReadOnlyFlowrAnalyzerContext, { packages, rewritesFormals }: { readonly packages: boolean, readonly rewritesFormals: boolean }): Targets | undefined {
	/* a built-in also calls the functions it is handed (`lapply(x, f)`), so only the origins tell what is called */
	const origins = Dataflow.origin(df.graph, id) ?? [];
	if(!origins.some(o => o.type === OriginType.BuiltInFunctionOrigin)) {
		const defs = Dataflow.calleeDefinitionsOf(df.graph, id);
		if(defs.length > 0) {
			const direct = defs.every(d => boundName(d, idMap) === Identifier.getName(name));
			return !direct && rewritesFormals ? undefined : { formals: defs.map(CallSites.formals), certain: direct };
		}
	}
	/* a call reaching nothing of the code binds to what the packages offer, unless it may reach an unknown function */
	if(!packages || origins.some(o => o.type !== OriginType.BuiltInFunctionOrigin)) {
		return undefined;
	}
	const known = packageFormals(origins.length === 1 && origins[0].type === OriginType.BuiltInFunctionOrigin ? origins[0].fn.name : name, ctx);
	return known === undefined ? undefined : { formals: [known], certain: false };
}

interface Mismatch {
	readonly kind:      CallArgumentsKind
	readonly argument?: BrandedIdentifier
	readonly message:   string
	/** the full name of the formal a partial match reaches, and where the abbreviated name is written */
	readonly full?:     { readonly name: BrandedIdentifier, readonly loc: SourceLocation | undefined }
}

/** how R would match the arguments of `call` to `formals`, the problems it would run into */
function mismatchesOf(call: RFunctionCall<ParentInformation>, formals: readonly BrandedIdentifier[], partial: boolean): Mismatch[] {
	const dots = formals.indexOf(Dots);
	/* only the formals before `...` match by a prefix of their name */
	const prefixable = dots < 0 ? formals : formals.slice(0, dots);
	const result: Mismatch[] = [];
	/* R binds every exact name before it matches any partially */
	const bound = new Set<BrandedIdentifier>(formals.filter(f => RArgument.findNamed(call.arguments, f) !== undefined));
	let positional = 0;
	let spreads = false;
	for(const arg of call.arguments) {
		if(arg === EmptyArgument) {
			positional++;
			continue;
		}
		const name = arg.name === undefined ? undefined : Identifier.getName(arg.name.content);
		if(name === undefined) {
			if(RSymbol.is(arg.value) && Identifier.getName(arg.value.content) === Dots) {
				spreads = true;
			} else {
				positional++;
			}
			continue;
		}
		if(bound.has(name)) {
			continue;
		}
		const candidates = prefixable.filter(f => f.startsWith(name) && !bound.has(f));
		if(candidates.length === 1) {
			bound.add(candidates[0]);
			if(partial) {
				result.push({ kind: 'partial-match', argument: name, message: `partial argument match of '${name}' to '${candidates[0]}'`, full: { name: candidates[0], loc: SourceLocation.fromNode(arg.name) } });
			}
		} else if(candidates.length > 1) {
			result.push({ kind: 'ambiguous-match', argument: name, message: `argument '${name}' matches multiple formal arguments (${candidates.join(', ')})` });
		} else if(dots < 0) {
			result.push({ kind: 'unused-named', argument: name, message: `unused argument (${name} = ...)` });
		}
	}
	if(dots < 0 && !spreads) {
		const free = formals.filter(f => !bound.has(f)).length;
		if(positional > free) {
			result.push({ kind: 'unused-positional', message: `unused argument${positional - free > 1 ? 's' : ''}: ${positional} positional arguments for ${free} remaining formal${free === 1 ? '' : 's'}` });
		}
	}
	return result;
}

/** the given function definition and all definitions enclosing it */
function enclosingFunctions(fn: RFunctionDefinition<ParentInformation>, idMap: AstIdMap): RFunctionDefinition<ParentInformation>[] {
	return [fn, ...RNode.iterateParents(fn, idMap).filter(RFunctionDefinition.is)];
}

/**
 * Port of the `codetools` checks `R CMD check` runs in `checking R code for possible problems`: "possible error in
 * f(...): unused argument", "partial argument match of 'a' to 'abc'", "... may be used in an incorrect context", and
 * "multiple local function definitions for 'f' with different formal arguments".
 */
export const CALL_ARGUMENTS = {
	/* the calls to match, the uses of `...`, and the local functions defined twice */
	createSearch:        () => Q.filter(F.or(VertexType.FunctionCall, RType.Symbol).or(RType.FunctionDefinition)),
	processSearchResult: async(elements, config, data) => {
		const df = await data.dataflow();
		const ast = await data.normalize();
		const idMap = ast.idMap;
		const ctx = data.inspectContext();
		const pkg = packageInfo(ctx);
		const results: CallArgumentsResult[] = [];
		let checkedCalls = 0;
		const add = (node: RNode<ParentInformation>, r: Omit<CallArgumentsResult, 'loc' | 'involvedId' | 'certainty'>, certain = true) => results.push({ ...at(node, certain), ...r });

		const nodes = elements.getElements().map(e => e.node);
		const calls: [NodeId, DataflowGraphVertexFunctionCall][] = [];
		for(const { info: { id } } of nodes) {
			const vertex = df.graph.getVertex(id);
			if(DfgVertex.isFunctionCall(vertex)) {
				calls.push([id, vertex]);
			}
		}
		const rewritesFormals = calls.some(([, v]) => CallContracts.RewritesFunction.has(Identifier.getName(v.name)));
		for(const [id, vertex] of calls) {
			const node = idMap.get(id);
			/* quoted code is data, as codetools sees it too */
			if(!RFunctionCall.isNamed(node) || !pkg.isPackageCode(node.info.file) || Dataflow.isWithinQuoted(id, df.graph)) {
				continue;
			}
			const targets = targetsOf(id, vertex.name, df, idMap, ctx, { packages: config.checkPackageFunctions, rewritesFormals });
			if(targets === undefined) {
				continue;
			}
			checkedCalls++;
			const perTarget = targets.formals.map(f => mismatchesOf(node, f, config.reportPartialMatches));
			const fn = Identifier.toString(vertex.name);
			/* a mismatch with every possible target is certain, with only some of them it is not */
			const keys = new Map<string, { m: Mismatch, count: number, fulls: Set<BrandedIdentifier | undefined> }>();
			for(const mismatches of perTarget) {
				for(const m of mismatches) {
					const key = `${m.kind}:${m.argument ?? ''}`;
					const entry = keys.get(key);
					keys.set(key, { m, count: (entry?.count ?? 0) + 1, fulls: (entry?.fulls ?? new Set()).add(m.full?.name) });
				}
			}
			for(const { m, count, fulls } of keys.values()) {
				const everywhere = count === targets.formals.length;
				/* the name is spelled out only when every target takes the same formal for it */
				const quickFix: LintQuickFixReplacement[] | undefined = m.full?.loc !== undefined && everywhere && fulls.size === 1
					? [{ type: 'replace', loc: m.full.loc, description: `Spell out \`${m.full.name}\``, replacement: String(m.full.name) }] : undefined;
				add(node, { kind: m.kind, function: fn, ...(m.argument !== undefined ? { argument: m.argument } : {}), message: `possible error in ${fn}(): ${m.message}`, ...(quickFix ? { quickFix } : {}) }, targets.certain && everywhere);
			}
		}

		for(const node of nodes) {
			if(!pkg.isPackageCode(node.info.file)) {
				continue;
			}
			const parent = idMap.get(node.info.parent ?? '');
			/* the formal `...` and an argument named `...` (`switch(x, ... = 1)`, `alist(... = )`) use no dots */
			if(!RSymbol.is(node) || RParameter.is(parent) || (RArgument.is(parent) && parent.name === node) || Dataflow.isWithinQuoted(node.info.id, df.graph)) {
				continue;
			}
			const name = Identifier.getName(node.content);
			if(name !== Dots && !/^\.\.[0-9]+$/.test(name)) {
				continue;
			}
			/* `...` is looked up like any variable, so the closure of a function taking it may use it as well */
			const fn = idMap.get(RNode.findEnclosing(node.info.id, idMap, RFunctionDefinition.is) ?? '');
			if(RFunctionDefinition.is(fn) && !enclosingFunctions(fn, idMap).some(f => CallSites.formals(f).includes(Dots))) {
				const bound = boundName(fn, idMap);
				add(node, { kind: 'dots-out-of-context', ...(bound !== undefined ? { function: bound } : {}), message: `${name} may be used in an incorrect context, ${bound ?? 'the function'} takes no '...'` });
			}
		}

		/* functions bound to the same name twice within one function body, with other formals */
		const scopes = new Map<NodeId | undefined, Map<BrandedIdentifier, RFunctionDefinition<ParentInformation>[]>>();
		for(const node of nodes) {
			if(!RFunctionDefinition.is(node) || !pkg.isPackageCode(node.info.file)) {
				continue;
			}
			const name = boundName(node, idMap);
			const scope = RNode.strictlyEnclosingFunction(node.info.id, idMap);
			if(name === undefined || scope === undefined) {
				continue;
			}
			const perName = getOrSet(scopes, scope, () => new Map<BrandedIdentifier, RFunctionDefinition<ParentInformation>[]>());
			getOrSet(perName, name, () => []).push(node);
		}
		for(const perName of scopes.values()) {
			for(const [name, defs] of perName) {
				const signatures = new Set(defs.map(d => CallSites.formals(d).join(',')));
				if(signatures.size > 1) {
					add(defs[defs.length - 1], { kind: 'conflicting-definitions', function: name, message: `multiple local function definitions for '${name}' with different formal arguments` });
				}
			}
		}
		return { results, '.meta': { checkedCalls } };
	},
	prettyPrint: printer<CallArgumentsResult>(r => `${r.kind}${r.function ? ` in ${r.function}` : ''}${r.argument ? ` (${r.argument})` : ''}`),
	info:        {
		name:          'Call Arguments',
		tags:          [LintingRuleTag.CmdCheck, LintingRuleTag.Bug, LintingRuleTag.Robustness, LintingRuleTag.QuickFix],
		certainty:     LintingRuleCertainty.BestEffort,
		description:   'Finds calls with arguments the called function does not take, names that match a formal only partially or match several formals, `...` used in a function without `...`, and local functions defined twice with different formals. Calls are resolved through the dataflow graph.',
		defaultConfig: () => ({ reportPartialMatches: true, checkPackageFunctions: true }),
		version:       '1.0.0'
	}
} as const satisfies LintingRule<CallArgumentsResult, CallArgumentsMetadata, CallArgumentsConfig>;
