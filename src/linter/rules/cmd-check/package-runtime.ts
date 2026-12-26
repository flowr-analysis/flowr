import { RIfThenElse } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-if-then-else';
import path from 'path';
import { escapeRegex } from '../../../util/text/strings';
import { baseRExportOwner } from '../../../util/r-base-packages';
import { LintingResultCertainty, type LintingRule, LintingRuleCertainty } from '../../linter-format';
import type { MergeableRecord } from '../../../util/objects';
import { Q } from '../../../search/flowr-search-builder';
import { LintingRuleTag } from '../../linter-tags';
import { SourceLocation } from '../../../util/range';
import { type BrandedIdentifier, type BrandedNamespace, Identifier } from '../../../dataflow/environments/identifier';
import { namesWith } from '../../linter-util';
import { ArgProp, SemanticCallTag } from '../../../dataflow/environments/built-in-props';
import { FileRole } from '../../../project/context/flowr-file';
import { RString } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-string';
import { RBinaryOp } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-binary-op';
import { RExpressionList } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-expression-list';
import { EmptyArgument, RFunctionCall } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import type { NormalizedAst, ParentInformation } from '../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import { RNode } from '../../../r-bridge/lang-4.x/ast/model/model';
import { RProject } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-project';
import type { ReadonlyFlowrAnalysisProvider } from '../../../project/flowr-analyzer';
import { printer, type CmdCheckResult, type PackageInfo, isStandardPackage, projectNodes, firstErrorRow } from './cmd-check-util';
import type { PackageFiles } from './package-files';
import { onPackageFiles } from './file-checks';
import { packageCode } from './package-code';
import { parseRRegexPatternExactly } from '../../../util/r-regex';
import type { NamespaceInfo } from '../../../project/plugins/file-plugins/files/flowr-namespace-file';
import { unescapeRString } from '../../../dataflow/eval/values/string/string-constants';
import { symbolOrStringName } from '../../../dataflow/internal/process/functions/call/built-in/built-in-library';
import { RArgument } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-argument';

export type PackageRuntimeKind =
	/** `export(x)` of something the package does not define, which fails the installation ("undefined exports") */
	| 'undefined-export'
	/** `S3method(gen, cls)` without a function `gen.cls`, which fails loading the namespace */
	| 'missing-s3-method'
	/** a NAMESPACE import from a package not in Imports or Depends ("Namespace dependency missing from DESCRIPTION Imports/Depends entries") */
	| 'undeclared-namespace-import'
	/** `importFrom(pkg, f)` of a name `pkg` does not export, which fails loading the namespace */
	| 'unexported-import'
	/** `library(pkg)` of the package itself in its own code, which fails when it is not on the library search path */
	| 'self-attach'
	/** test code `R CMD check` never runs, or that runs the tests of another package */
	| 'test-runner'
	/** test or vignette code that does not parse, so running it fails */
	| 'syntax'
	/** a vignette without the metadata R needs to find and build it */
	| 'vignette-metadata'
	/** test or vignette code writing a file into the working directory, which `R CMD check` notes as left behind */
	| 'check-directory-write'
	/** a `tests/*.Rout.save` without the test it is the expected output of */
	| 'orphan-reference-output'
	/** Rust code without the SystemRequirements CRAN asks for */
	| 'rust-requirements'
	/** a package without a NAMESPACE file, which no package may be since R 3.0.0 */
	| 'missing-namespace'
	/** an `exportPattern` that matches nothing the package defines, so it exports nothing */
	| 'empty-export-pattern'
	/** a NAMESPACE that exports nothing at all, so attaching the package gives access to nothing */
	| 'no-exports'
	/** a DESCRIPTION `Type` other than `Package` */
	| 'extension-type'
	/** an installed package (or a build left inside the sources) handed to the check instead of a source package */
	| 'not-source-package';

export interface PackageRuntimeResult extends CmdCheckResult {
	readonly kind: PackageRuntimeKind
}

export interface PackageRuntimeConfig extends MergeableRecord {
	/** report writes of tests and vignettes into the working directory (default `true`) */
	readonly checkWrites:    boolean
	/** report exports of undefined names and export patterns matching nothing (default `true`) */
	readonly checkExports:   boolean
	/** report a NAMESPACE that exports nothing, unless the package ships data (default `true`) */
	readonly requireExports: boolean
}

export type PackageRuntimeMetadata = MergeableRecord;

/** calls binding names in ways a scan of the assignments does not see, so an export may be defined after all */
const DynamicDefiners: ReadonlySet<BrandedIdentifier> = new Set(['assign', 'delayedAssign', 'makeActiveBinding', 'eval', 'evalq', 'sys.source', 'list2env', 'source']);

/** calls whose definitions put names into the namespace no scan of the code sees, such as the `.__C__` metadata of a class */
const MetadataDefiners: ReadonlySet<BrandedIdentifier> = new Set(['setClass', 'setClassUnion', 'setRefClass', 'setGeneric', 'setMethod', 'setValidity', 'setOldClass']);

interface Definitions {
	readonly names:    ReadonlySet<BrandedIdentifier>
	/** whether the code may define names that no assignment states */
	readonly dynamic:  boolean
	/**
	 * whether the top level calls a function of another package, which may define what it likes (R.oo's
	 * `setMethodS3("f", "cls", ...)` defines `f.cls`), so nothing can be said about what is undefined
	 */
	readonly opaque:   boolean
	/** whether the code defines classes or generics, whose metadata the namespace holds under names no assignment states */
	readonly metadata: boolean
}

const AssignmentOperators: ReadonlySet<string> = new Set(['<-', '=', '->', '<<-']);

/** the names the top level of the package code binds, including the generics `setGeneric` creates */
function definitionsOf(ast: NormalizedAst, pkg: PackageInfo, data: readonly BrandedIdentifier[], declaring: ReadonlySet<BrandedIdentifier>): Definitions {
	const names = new Set<BrandedIdentifier>(data);
	let dynamic = false;
	let metadata = false;
	const topLevelCalls: BrandedIdentifier[] = [];
	const idMap = ast.idMap;
	for(const node of projectNodes(ast)) {
		if(!pkg.isPackageCode(node.info.file)) {
			continue;
		}
		if(RFunctionCall.isNamed(node)) {
			const fn = Identifier.getName(node.functionName.content);
			const parentNode = RNode.directParent(node, idMap);
			if(RExpressionList.is(parentNode) && parentNode.info.parent === undefined) {
				topLevelCalls.push(fn);
			}
			const first = RArgument.valueOf(node.arguments[0]);
			metadata ||= MetadataDefiners.has(fn);
			if((fn === 'setGeneric' || fn === 'setRefClass' || fn === 'setClass') && RString.is(first)) {
				names.add(first.content.str);
			} else if(fn === 'assign' && RString.is(first)) {
				names.add(first.content.str);
			} else if(DynamicDefiners.has(fn)) {
				dynamic = true;
			}
			continue;
		}
		if(!RBinaryOp.is(node) || !AssignmentOperators.has(node.operator)) {
			continue;
		}
		/* `a <- b <- 1` binds both, and a branch or block of the top level binds there as well */
		if(!RNode.iterateParents(node, idMap).every(p => RExpressionList.is(p) || RIfThenElse.is(p) || RBinaryOp.is(p) && AssignmentOperators.has(p.operator))) {
			continue;
		}
		const name = symbolOrStringName(node.operator === '->' ? node.rhs : node.lhs);
		if(name !== undefined) {
			names.add(name);
		}
	}
	return { names, dynamic, metadata, opaque: topLevelCalls.some(fn => !names.has(fn) && baseRExportOwner(fn) === undefined && !declaring.has(fn) && fn !== 'assign') };
}

/** the names every namespace defines before the package code runs, which an export pattern can match as well */
const NamespaceInternals = ['.packageName', '.__NAMESPACE__.', '.__S3MethodsTable__.'];

/** whether a namespace exports anything: an export, a registered S3 method, or a pattern that `matches` a name */
function exportsAnything(ns: NamespaceInfo, matches: (pattern: string) => boolean): boolean {
	return ns.exportedSymbols.length + ns.exportedS4Methods.length + ns.exportedS4Classes.length + ns.exportS3Generics.size > 0
		|| ns.exportedPatterns.some(matches)
		|| [...ns.conditional?.values() ?? []].some(c => exportsAnything(c, matches));
}

/**
 * Export patterns that match none of the names the package defines, and a NAMESPACE that exports nothing at all,
 * which is fine only for a package that `shipsData`, as its data sets are what it offers.
 * A pattern is only judged where the definitions are known (none `hidden` in binary files) and it reads the same in R and JavaScript.
 */
function exportChecks(ns: NamespaceInfo, defs: Definitions, config: PackageRuntimeConfig, { hidden, shipsData }: { readonly hidden: boolean, readonly shipsData: boolean }, at: (name: BrandedIdentifier) => SourceLocation, add: (r: Omit<PackageRuntimeResult, 'involvedId'>) => void): void {
	const certainty = defs.dynamic ? LintingResultCertainty.Uncertain : LintingResultCertainty.Certain;
	const judged = !hidden && !defs.opaque && !defs.metadata;
	const names = [...defs.names, ...NamespaceInternals];
	/* a pattern that JavaScript reads differently from R, or that cannot be checked, is assumed to match */
	const empty = new Set(judged ? ns.exportedPatterns.filter(pattern => {
		const value = unescapeRString(pattern);
		const regex = value === undefined ? undefined : parseRRegexPatternExactly(value);
		return regex !== undefined && !names.some(n => regex.test(n));
	}) : []);
	for(const pattern of config.checkExports ? empty : []) {
		add({ certainty, loc: at(pattern), kind: 'empty-export-pattern', message: `exportPattern("${pattern}") matches nothing the package defines, so it exports nothing` });
	}
	if(config.requireExports && !shipsData && !exportsAnything(ns, pattern => !empty.has(pattern))) {
		add({
			certainty: empty.size > 0 ? certainty : LintingResultCertainty.Certain,
			loc:       at(''),
			kind:      'no-exports',
			message:   'the NAMESPACE exports nothing, so attaching the package gives access to none of its functions'
		});
	}
}

/** the line of the first NAMESPACE directive matching, to point a finding at it */
function lineMatching(text: string | undefined, pattern: RegExp): number | undefined {
	const line = text?.split(/\r?\n/).findIndex(l => !l.trimStart().startsWith('#') && pattern.test(l));
	return line === undefined || line < 0 ? undefined : line + 1;
}

/** the line of the first NAMESPACE directive mentioning `name` */
function lineOf(text: string | undefined, name: BrandedIdentifier | BrandedNamespace): number | undefined {
	return lineMatching(text, new RegExp(`(^|[(,\\s"'\`])${escapeRegex(name)}([)\\s,"'\`]|$)`));
}

/** the first row with a syntax error, `undefined` if the code parses */
function syntaxErrorRow(code: string, data: ReadonlyFlowrAnalysisProvider): number | undefined {
	try {
		const root = data.parseStandalone(code).rootNode;
		return root.hasError ? firstErrorRow(root) ?? 0 : undefined;
	} catch{
		return undefined;
	}
}

/** whether a literal path stays out of the working directory: the temporary directory or an absolute path elsewhere is fine for this */
function writesIntoWorkingDirectory(file: string): boolean {
	return file !== '' && !path.isAbsolute(file) && !file.startsWith('~') && !/^[a-z]+:\/\//i.test(file) && file !== 'stdout' && file !== 'stderr';
}

function namespaceChecks(files: PackageFiles, pkg: PackageInfo, defs: Definitions, data: ReadonlyFlowrAnalysisProvider, config: PackageRuntimeConfig, shipsData: boolean, add: (r: Omit<PackageRuntimeResult, 'involvedId'>) => void): void {
	const ns = pkg.namespace;
	const nsFile = data.inspectContext().files.getFilesByRole(FileRole.Namespace)[0];
	if(ns === undefined || nsFile === undefined) {
		return;
	}
	const text = nsFile.rawText?.();
	const relative = path.relative(files.root, nsFile.path()).split(path.sep).join('/');
	/* the objects of `R/sysdata.rda` live in the namespace as well, under names only the binary file knows */
	exportChecks(ns, defs, config, { hidden: files.entries.some(e => e.relative === 'R/sysdata.rda'), shipsData }, pattern => files.locate(relative, pattern === '' ? undefined : lineOf(text, pattern) ?? lineMatching(text, /^\s*exportPattern\s*\(/)), add);
	if(defs.opaque) {
		return;
	}
	const certainty = defs.dynamic ? LintingResultCertainty.Uncertain : LintingResultCertainty.Certain;
	/* a package may export what it imports (`importFrom(magrittr, "%>%")` and `export("%>%")`) */
	const imported = new Set([...ns.importedPackages.values()].flatMap(v => v === 'all' ? [] : v));
	const importsWhole = [...ns.importedPackages.values()].includes('all');
	for(const name of config.checkExports ? ns.exportedSymbols : []) {
		if(!defs.names.has(name) && !imported.has(name) && !importsWhole) {
			add({ certainty, loc: files.locate(relative, lineOf(text, name)), kind: 'undefined-export', message: `undefined export: '${name}', installing the package fails` });
		}
	}
	for(const [generic, classes] of ns.exportS3Generics) {
		for(const cls of classes) {
			const fun = ns.s3MethodFunctions?.get(`${generic}.${cls}`) ?? `${generic}.${cls}`;
			if(!defs.names.has(fun)) {
				add({ certainty, loc: files.locate(relative, lineMatching(text, new RegExp(`S3method\\(\\s*["'\`]?${escapeRegex(generic)}["'\`]?\\s*,\\s*["'\`]?${escapeRegex(cls)}\\b`))), kind: 'missing-s3-method', message: `S3method(${generic}, ${cls}) registers '${fun}', which the package does not define, so loading its namespace fails` });
			}
		}
	}
	const declared = new Set([...pkg.declared.get('Imports') ?? [], ...pkg.declared.get('Depends') ?? []]);
	const sources = data.inspectContext().deps.signatureSources();
	for(const [imported, names] of ns.importedPackages) {
		if(imported === pkg.name) {
			continue;
		}
		if(!declared.has(imported) && !isStandardPackage(imported)) {
			add({ certainty: LintingResultCertainty.Certain, loc: files.locate(relative, lineOf(text, imported)), kind: 'undeclared-namespace-import', message: `Namespace dependency missing from DESCRIPTION Imports/Depends entries: '${imported}'` });
		}
		const known = sources.find(s => s.has(imported))?.lookup(imported);
		if(names === 'all' || known === undefined) {
			continue;
		}
		for(const name of names) {
			if(!known.exported.includes(name)) {
				add({
					certainty: known.internal.includes(name) ? LintingResultCertainty.Certain : LintingResultCertainty.Uncertain,
					loc:       files.locate(relative, lineOf(text, name)),
					kind:      'unexported-import',
					message:   `'${name}' is not exported by 'namespace:${imported}', so loading the namespace fails`
				});
			}
		}
	}
}

/** functions taking what they write as `...`, so their file is only given by name */
const DotsBeforeFile: ReadonlySet<BrandedIdentifier> = new Set(['cat', 'save']);

function testAndVignetteChecks(files: PackageFiles, pkg: PackageInfo, data: ReadonlyFlowrAnalysisProvider, config: PackageRuntimeConfig, writers: ReadonlyMap<BrandedIdentifier, ReadonlySet<BrandedIdentifier>>, add: (r: Omit<PackageRuntimeResult, 'involvedId'>) => void): void {
	const entries = files.entries.filter(e => !e.isDirectory).map(e => e.relative);
	const testFiles = entries.filter(f => /^tests\/[^/]+\.[rR]$/.test(f));
	const testthatFiles = entries.filter(f => /^tests\/testthat\/test[^/]*\.[rR]$/.test(f));
	if(testthatFiles.length > 0 && testFiles.length === 0) {
		add({ certainty: LintingResultCertainty.Certain, loc: files.locate(testthatFiles[0]), kind: 'test-runner', message: 'tests/testthat/ has tests, but no tests/*.R runs them (e.g. tests/testthat.R calling test_check()), so R CMD check never does' });
	}
	for(const save of entries.filter(f => /^tests\/[^/]+\.Rout\.save$/.test(f))) {
		if(!entries.includes(save.replace(/\.Rout\.save$/, '.R')) && !entries.includes(save.replace(/\.Rout\.save$/, '.r'))) {
			add({ certainty: LintingResultCertainty.Certain, loc: files.locate(save), kind: 'orphan-reference-output', message: `${save} is the expected output of a test that does not exist` });
		}
	}
	for(const code of packageCode(files)) {
		if(code.origin === 'examples') {
			continue;
		}
		const row = syntaxErrorRow(code.code, data);
		if(row !== undefined) {
			add({ certainty: LintingResultCertainty.Certain, loc: files.locate(code.file, row + code.lineOffset), kind: 'syntax', message: `the ${code.origin === 'tests' ? 'test' : 'vignette'} code in ${code.file} does not parse, so running it fails` });
			continue;
		}
		let ast: NormalizedAst;
		try {
			ast = data.normalizeStandalone(code.code);
		} catch{
			continue;
		}
		RProject.visitAst(ast.ast, node => {
			if(!RFunctionCall.isNamed(node)) {
				return false;
			}
			const fn = Identifier.getName(node.functionName.content);
			const at = (n: RNode<ParentInformation>) => files.locate(code.file, (SourceLocation.getRange(SourceLocation.fromNode(n) ?? SourceLocation.invalid())[0]) + code.lineOffset - 1);
			const tested = fn === 'test_check' ? RArgument.valueOf(RArgument.findNamed(node.arguments, 'package') ?? node.arguments.find(RArgument.isUnnamed)) : undefined;
			if(RString.is(tested) && pkg.name !== undefined && tested.content.str !== pkg.name) {
				add({ certainty: LintingResultCertainty.Certain, loc: at(node), kind: 'test-runner', message: `test_check("${tested.content.str}") runs the tests of another package than '${pkg.name}'` });
			} else if(config.checkWrites && writers.has(fn)) {
				const named = node.arguments.find(a => a !== EmptyArgument && a.name !== undefined && writers.get(fn)?.has(Identifier.getName(a.name.content)));
				const file = named === undefined ? DotsBeforeFile.has(fn) ? undefined : RArgument.unnamedValueOf(node.arguments[1]) : RArgument.valueOf(named);
				if(RString.is(file) && writesIntoWorkingDirectory(file.content.str)) {
					add({ certainty: LintingResultCertainty.Uncertain, loc: at(node), kind: 'check-directory-write', message: `${fn}() writes '${file.content.str}' into the working directory, which R CMD check notes as left behind; write to tempdir() instead` });
				}
			}
			return false;
		});
		if(code.origin === 'vignettes' && !/\.R$/i.test(code.file)) {
			const text = files.read(code.file) ?? '';
			if(!/\\VignetteIndexEntry\{/.test(text)) {
				add({ certainty: LintingResultCertainty.Certain, loc: files.locate(code.file), kind: 'vignette-metadata', message: `${code.file} has no %\\VignetteIndexEntry{}, so R does not list it` });
			}
			if(!/\.Rnw$/i.test(code.file) && !/\\VignetteEngine\{/.test(text)) {
				add({ certainty: LintingResultCertainty.Certain, loc: files.locate(code.file), kind: 'vignette-metadata', message: `${code.file} has no %\\VignetteEngine{}, so R does not build it (only Sweave is the default)` });
			}
		}
	}
	const rust = entries.find(f => /^src\/(rust\/)?Cargo\.toml$/.test(f));
	const requirements = (pkg.description?.content().get('SystemRequirements') ?? []).join(' ');
	if(rust !== undefined && !/cargo/i.test(requirements)) {
		add({ certainty: LintingResultCertainty.Certain, loc: files.locate('DESCRIPTION'), kind: 'rust-requirements', message: `the package compiles Rust (${rust}) but SystemRequirements names no Cargo/rustc` });
	}
}

/**
 * The static part of the `R CMD check` steps that build, install, load, or run the package: what makes installing
 * or loading the namespace fail, what keeps tests and vignettes from running, and what they leave behind.
 */
export const PACKAGE_RUNTIME = {
	createSearch:        () => Q.from([]),
	processSearchResult: onPackageFiles({}, async(files, pkg, config, data) => {
		const ctx = data.inspectContext();
		const results: PackageRuntimeResult[] = [];
		const add = (r: Omit<PackageRuntimeResult, 'involvedId'>) => results.push({ ...r, involvedId: undefined });
		const ast = ctx.files.hasRequests() ? await data.normalize() : undefined;
		const dataObjects = files.entries.filter(e => !e.isDirectory && e.relative.startsWith('data/')).map(e => path.posix.basename(e.relative).replace(/\..*$/, ''));
		if(ast !== undefined) {
			namespaceChecks(files, pkg, definitionsOf(ast, pkg, dataObjects, namesWith(ctx.env.builtInIndex, SemanticCallTag.Declares)), data, config, dataObjects.length > 0, add);
			const ownName = pkg.name;
			const attaching = namesWith(ctx.env.builtInIndex, SemanticCallTag.AttachesPackage);
			for(const node of projectNodes(ast)) {
				if(ownName !== undefined && pkg.isPackageCode(node.info.file) && RFunctionCall.isNamed(node, attaching)) {
					const arg = RArgument.valueOf(node.arguments[0]);
					const name = symbolOrStringName(arg);
					const loc = SourceLocation.fromNode(node);
					if(name === ownName && loc !== undefined) {
						add({ certainty: LintingResultCertainty.Certain, loc, kind: 'self-attach', message: `the package attaches itself with ${Identifier.getName(node.functionName.content)}(${ownName}), which fails when it is loaded without being on the library search path` });
					}
				}
			}
		}
		const relativeFiles = new Set(files.entries.map(e => e.relative));
		/* only a listing of the whole folder can tell that a file is missing */
		if(files.onDisk && !relativeFiles.has('NAMESPACE')) {
			add({ certainty: LintingResultCertainty.Certain, loc: files.locate('DESCRIPTION'), kind: 'missing-namespace', message: 'the package has no NAMESPACE file, which all packages need as from R 3.0.0' });
		}
		const type = pkg.description?.content().get('Type')?.[0]?.trim();
		if(type !== undefined && type !== 'Package') {
			add({ certainty: LintingResultCertainty.Certain, loc: files.locate('DESCRIPTION'), kind: 'extension-type', message: `the DESCRIPTION states Type: ${type}, but only packages (Type: Package) can be checked` });
		}
		const installed = ['Meta/package.rds', `R/${pkg.name ?? ''}.rdb`, 'R/all.rda'].find(f => relativeFiles.has(f));
		if(installed !== undefined) {
			add({ certainty: LintingResultCertainty.Certain, loc: files.locate(installed), kind: 'not-source-package', message: `${installed} belongs to an installed package, R CMD check needs the package sources` });
		}
		const index = ctx.env.builtInIndex;
		const writers = new Map<BrandedIdentifier, Set<BrandedIdentifier>>(namesWith(index, SemanticCallTag.Writes).values().map(n => [n, new Set<BrandedIdentifier>()]));
		for(const p of index.params(ArgProp.Resource)) {
			writers.get(Identifier.getName(p.call))?.add(p.name);
		}
		testAndVignetteChecks(files, pkg, data, config, writers, add);
		return { results, '.meta': {} };
	}),
	prettyPrint: printer<PackageRuntimeResult>(r => r.kind),
	info:        {
		name:          'Package Runtime',
		tags:          [LintingRuleTag.CmdCheck, LintingRuleTag.Bug, LintingRuleTag.Robustness],
		certainty:     LintingRuleCertainty.BestEffort,
		description:   'Finds what makes installing, loading, or running the package fail without doing so: undefined exports, export patterns matching nothing, a NAMESPACE exporting nothing, S3 methods without a function, bad NAMESPACE imports, a package attaching itself, tests that never run, test or vignette code that does not parse, missing vignette metadata, and files written into the working directory.',
		defaultConfig: () => ({ checkWrites: true, checkExports: true, requireExports: true }),
		version:       '1.0.0'
	}
} as const satisfies LintingRule<PackageRuntimeResult, PackageRuntimeMetadata, PackageRuntimeConfig>;
