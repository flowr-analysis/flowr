import { RS3Generics } from '../../../data/r-s3-generics.generated';
import { type LintingRule, LintingRuleCertainty } from '../../linter-format';
import type { MergeableRecord } from '../../../util/objects';
import { Q } from '../../../search/flowr-search-builder';
import { LintingRuleTag } from '../../linter-tags';
import { Identifier, type BrandedIdentifier } from '../../../dataflow/environments/identifier';
import { type BuiltInIndex, fnEntry, fnInfo } from '../../../dataflow/environments/query-fn-props';
import { CallProp } from '../../../dataflow/environments/built-in-props';
import { callsBuiltIn } from '../../linter-util';
import type { DataflowGraph } from '../../../dataflow/graph/graph';
import { RNode } from '../../../r-bridge/lang-4.x/ast/model/model';
import { RBinaryOp } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-binary-op';
import { RUnaryOp } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-unary-op';
import { RFunctionCall } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import type { RFunctionDefinition } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';
import type { AstIdMap, ParentInformation } from '../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import type { NodeId } from '../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { RGroupGenerics, s3GroupGenericMembers } from '../../../dataflow/environments/group-generics';
import { isExportedInInfo } from '../../../project/plugins/file-plugins/files/flowr-namespace-file';
import { at, type CmdCheckResult, printer, packageInfo, topLevelDefinitions, type NamedDefinition } from './cmd-check-util';
import { Record } from '../../../util/record';
import { CallSites } from '../../../dataflow/fn/call-sites';
import type { FlowrSearchElement } from '../../../search/flowr-search';
import { F } from '../../../search/flowr-search-filters';
import { RType } from '../../../r-bridge/lang-4.x/ast/model/type';

const GenericFormals: Readonly<Record<BrandedIdentifier, readonly string[]>> = RS3Generics.genericFormals;

function genericNamesOf(index: BuiltInIndex): ReadonlySet<BrandedIdentifier> {
	return new Set(index.with(CallProp.Generic).map(g => Identifier.getName(g)));
}

/** what is wrong with the function */
export type S3MethodIssue =
	/** the method does not take the arguments of its generic */
	| 'argument-mismatch'
	/** an exported method of an exported generic that is no registered S3 method */
	| 'unregistered-method'
	/** a replacement function without `value` as its last argument */
	| 'replacement-value';

export interface S3MethodConsistencyResult extends CmdCheckResult {
	readonly kind:     S3MethodIssue
	/** the offending function, e.g. `print.foo` or `foo<-` */
	readonly function: BrandedIdentifier
	/** the generic the function is a method of, absent for a replacement function that is no method */
	readonly generic?: BrandedIdentifier
}

export interface S3MethodConsistencyConfig extends MergeableRecord {
	/** check that methods take the arguments of their generic (default `true`) */
	readonly checkMethods:           boolean
	/** also check functions named like a method but not registered in the `NAMESPACE`, which `R CMD check` only does on request (default `true`) */
	readonly checkApparentMethods:   boolean
	/** report apparent methods of an exported generic that the `NAMESPACE` does not register (default `true`) */
	readonly checkUnregistered:      boolean
	/** check that replacement functions end in `value` (default `true`) */
	readonly checkReplacementValues: boolean
}

export interface S3MethodConsistencyMetadata extends MergeableRecord {
	/** the methods compared with their generic */
	readonly consideredMethods:      number
	/** the replacement functions inspected */
	readonly consideredReplacements: number
}

/** the formals of a definition, without the backticks of non-syntactic names */
function formalNames(def: RFunctionDefinition<ParentInformation>): BrandedIdentifier[] {
	return CallSites.formals(def).map(n => n.replace(/^`(.*)`$/, '$1'));
}

/** the subsetting generics dispatch internally on an argument list that varies by method, so a method may take any */
const SubsetGenerics: ReadonlySet<BrandedIdentifier> = new Set(['[', '[[', '$']);

/** the operators for which a method with as many arguments as the generic is fine whatever their names */
const OperatorGenerics: ReadonlySet<BrandedIdentifier> = new Set(RGroupGenerics.Ops);

/** whether a method with the formals `mArgs` is consistent with the generic `gName` of formals `gArgs` (`tools::checkS3methods`) */
function consistent(gName: BrandedIdentifier, gArgs: readonly BrandedIdentifier[], mName: BrandedIdentifier, mArgs: readonly BrandedIdentifier[]): boolean {
	if(gName === 'round' && mArgs[0] === 'x') {
		return true;
	}
	/* the second argument of `plot` is not one the methods have to take */
	const generic = gName === 'plot' ? gArgs.filter((_, i) => i !== 1) : gArgs;
	let g = generic;
	let m = mArgs;
	if(mName.endsWith('.formula')) {
		g = g[0] !== '...' ? g.slice(1) : g;
		m = m[0] !== '...' ? m.slice(1) : m;
	}
	const gDots = g.indexOf('...');
	const mDots = m.indexOf('...');
	/* only the arguments before the dots are matched by position */
	const positional = Math.min(gDots < 0 ? g.length : gDots, mDots < 0 ? Infinity : mDots);
	let positionalOk = true;
	for(let i = 0; i < positional; i++) {
		positionalOk &&= g[i] === m[i];
	}
	const takesAll = g.every(a => m.includes(a)) || mDots >= 0;
	const onlyKnown = m.every(a => a === '...' || g.includes(a)) || generic.includes('...');
	return (positionalOk && takesAll && onlyKnown) || (OperatorGenerics.has(gName) && generic.length === mArgs.length);
}

function formatFormals(name: BrandedIdentifier, formals: readonly BrandedIdentifier[]): string {
	return `${name}:\n  function(${formals.join(', ')})`;
}

/** the node naming the function a definition is bound to, the definition itself when it is anonymous */
function nameNodeOf(def: RFunctionDefinition<ParentInformation>, idMap: AstIdMap): RNode<ParentInformation> {
	const parent = RNode.directParent(def, idMap);
	return parent !== undefined && RBinaryOp.is(parent) && parent.rhs === def ? parent.lhs : def;
}

interface Generic {
	readonly formals: readonly BrandedIdentifier[]
	/** defined by the package itself, as opposed to a function of base R */
	readonly local:   boolean
}

/** the package functions that call `UseMethod` on their own account, i.e. the generics the package defines */
function localGenerics(
	defs: readonly NamedDefinition[],
	elements: readonly FlowrSearchElement<ParentInformation>[],
	idMap: AstIdMap,
	graph: DataflowGraph
): Map<BrandedIdentifier, Generic> {
	const byId = new Map<NodeId, NamedDefinition>(defs.map(d => [d.def.info.id, d]));
	const generics = new Map<BrandedIdentifier, Generic>();
	for(const { node } of elements) {
		if(!RFunctionCall.is(node) || !callsBuiltIn(graph, node.info.id, 'UseMethod')) {
			continue;
		}
		const owner = RNode.strictlyEnclosingFunction(node.info.id, idMap);
		const def = owner === undefined ? undefined : byId.get(owner);
		if(def !== undefined) {
			generics.set(def.name, { formals: formalNames(def.def), local: true });
		}
	}
	return generics;
}

/** the functions and operators the package code calls, by name */
function calledNames(elements: readonly FlowrSearchElement<ParentInformation>[]): Set<BrandedIdentifier> {
	const called = new Set<BrandedIdentifier>();
	for(const { node } of elements) {
		if(RFunctionCall.isNamed(node)) {
			called.add(Identifier.getName(node.functionName.content));
		} else if(RBinaryOp.is(node) || RUnaryOp.is(node)) {
			called.add(node.operator);
		}
	}
	return called;
}

/**
 * Port of the `R CMD check` checks `checking S3 generic/method consistency` (`tools::checkS3methods`) and
 * `checking replacement functions` (`tools::checkReplaceFuns`).
 * A method must take all the arguments of its generic in the same order (and `...` if the generic does); a replacement
 * function must end in `value`. The methods are the `S3method()` registrations of the `NAMESPACE` (certain) and the
 * functions named `generic.class` for a generic (uncertain, `R CMD check` merely lists these on request). The generics are
 * the package's own functions calling `UseMethod`, the group generics, and the functions flowR knows as generic
 * with their formals; a function flowR knows as an ordinary function (`t.test`) is no method of `t`.
 * Additionally, apparent methods that are exported but not registered are reported.
 */
export const S3_METHOD_CONSISTENCY = {
	/* the functions which may be methods or generics, and every call and operator which may dispatch to them */
	createSearch:        () => Q.filter(F.or(RType.FunctionDefinition, RType.FunctionCall).or(RType.BinaryOp).or(RType.UnaryOp)),
	processSearchResult: async(elements, config, data) => {
		const ctx = data.inspectContext();
		const { graph } = await data.dataflow();
		const ast = await data.normalize();
		const idMap = ast.idMap;
		const pkg = packageInfo(ctx);
		const ns = pkg.namespace;
		const notMethods = new Set<BrandedIdentifier>(Record.get(RS3Generics.nonS3Methods, pkg.name ?? '') ?? []);
		const defs = topLevelDefinitions(elements.getElements(), idMap, () => true).filter(d => pkg.isPackageCode(d.def.info.file));
		const defined = new Set(defs.map(d => d.name));
		const local = localGenerics(defs, elements.getElements(), idMap, graph);
		const generics = new Map<BrandedIdentifier, Generic>(local);
		/* a function of the package named like a generic of base hides it, unless it is a generic itself */
		const genericNames = ctx.env.deriveFromIndex(genericNamesOf);
		for(const name of genericNames) {
			const formals = Record.get(GenericFormals, name) ?? fnEntry(Identifier.make(name), ctx).entry?.signature.map(p => p.name) ?? [];
			if(!generics.has(name) && !defined.has(name) && !SubsetGenerics.has(name) && formals.length > 0) {
				generics.set(name, { formals, local: false });
			}
		}
		for(const [name, formals] of Object.entries(RS3Generics.groupGenericFormals)) {
			if(!local.has(name) && !defined.has(name)) {
				generics.set(name, { formals, local: false });
			}
		}
		const called = calledNames(elements.getElements());
		/* like `R CMD check`, an unregistered method of a generic from base R only matters if the package calls the generic */
		const dispatched = (generic: BrandedIdentifier) => called.has(generic) || (s3GroupGenericMembers(generic)?.some(m => called.has(m)) ?? false);
		const byLength = [...generics.keys()].sort((a, b) => b.length - a.length);
		const results: S3MethodConsistencyResult[] = [];
		let methods = 0;
		let replacements = 0;
		function report(def: RFunctionDefinition<ParentInformation>, kind: S3MethodIssue, name: BrandedIdentifier, generic: BrandedIdentifier | undefined, certain: boolean, message: string) {
			results.push({
				...at(nameNodeOf(def, idMap), certain),
				kind,
				function: name,
				...(generic === undefined ? {} : { generic }),
				message
			});
		}
		const registered = (generic: BrandedIdentifier, name: BrandedIdentifier) => ns?.exportS3Generics.get(generic)?.includes(name.slice(generic.length + 1)) ?? false;
		/* a function flowR knows as ordinary function of a package (`t.test`) is no method of the generic it starts with */
		function ordinary(name: BrandedIdentifier) {
			const known = fnInfo(Identifier.make(name), ctx);
			return known !== undefined && known.entry?.props.includes('s3-method') !== true;
		}
		function replacementCheck(def: RFunctionDefinition<ParentInformation>, name: BrandedIdentifier, generic: BrandedIdentifier | undefined, certain: boolean) {
			replacements++;
			const formals = formalNames(def);
			if(formals.length > 0 && formals[formals.length - 1] !== 'value') {
				report(def, 'replacement-value', name, generic, certain, `Replacement function ${name} should have 'value' as its last argument`);
			}
		}
		for(const { name, def } of defs) {
			/* the longest generic wins: `t.test.default` is a method of `t.test`, not of `t` */
			const generic = notMethods.has(name) ? undefined : byLength.find(g => name.length > g.length + 1 && name.startsWith(g + '.'));
			const info = generic === undefined ? undefined : generics.get(generic);
			const isRegistered = generic !== undefined && registered(generic, name);
			if(generic !== undefined && info !== undefined && (isRegistered || info.local || !ordinary(name))) {
				if(config.checkMethods && (isRegistered || (config.checkApparentMethods && (info.local || dispatched(generic))))) {
					methods++;
					const formals = formalNames(def);
					if(!consistent(generic, info.formals, name, formals)) {
						report(def, 'argument-mismatch', name, generic, isRegistered,
							`S3 generic/method inconsistency:\n${formatFormals(generic, info.formals)}\n${formatFormals(name, formals)}`);
					}
				}
				if(config.checkUnregistered && ns !== undefined && !isRegistered && isExportedInInfo(info.local ? generic : name, ns) === true) {
					report(def, 'unregistered-method', name, generic, false,
						`Apparent S3 method ${name} for ${info.local ? 'exported generic' : 'generic'} ${generic} is not registered in the NAMESPACE`);
				}
			}
			if(!config.checkReplacementValues) {
				continue;
			}
			if(name.endsWith('<-') && !(name.startsWith('%') && name.endsWith('%'))) {
				replacementCheck(def, name, undefined, true);
				continue;
			}
			/* a method of a replacement generic (`[<-.cls`) is a replacement function as well, even though its name does not end in `<-` */
			const split = name.indexOf('<-.');
			const replacementGeneric = split > 0 ? name.slice(0, split + 2) : undefined;
			if(replacementGeneric !== undefined && (registered(replacementGeneric, name) || local.has(replacementGeneric) || genericNames.has(replacementGeneric.slice(0, -2)))) {
				replacementCheck(def, name, replacementGeneric, registered(replacementGeneric, name));
			}
		}
		return { results, '.meta': { consideredMethods: methods, consideredReplacements: replacements } };
	},
	prettyPrint: printer<S3MethodConsistencyResult>(r => `${r.function}: ${r.kind}`),
	info:        {
		name:          'S3 Method Consistency',
		tags:          [LintingRuleTag.CmdCheck, LintingRuleTag.Bug, LintingRuleTag.Robustness],
		certainty:     LintingRuleCertainty.BestEffort,
		description:   'Finds S3 methods whose formals do not match their generic, methods not registered in the NAMESPACE, and replacement functions whose last formal is not `value`.',
		defaultConfig: () => ({ checkMethods: true, checkApparentMethods: true, checkUnregistered: true, checkReplacementValues: true }),
		version:       '1.0.0'
	}
} as const satisfies LintingRule<S3MethodConsistencyResult, S3MethodConsistencyMetadata, S3MethodConsistencyConfig>;
