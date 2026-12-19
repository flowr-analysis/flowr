import { RWarnings } from '../../../dataflow/environments/default-builtin-config/warnings';
import { satisfies as semverSatisfies, validRange } from 'semver';
import { Ambient } from '../../../dataflow/environments/ambient-effect';
import { FunctionSemantics } from '../../../dataflow/fn/function-semantics';
import type { BasicQueryData } from '../../base-query-format';
import {
	type SignatureQuery,
	type SignatureQueryResult,
	type SignaturePackageView,
	type SignatureFunctionView,
	type SignatureDatabaseView,
	type SignatureMatchView,
	type SignaturePackageMatch,
	type SignatureFlowrView,
	DefaultCallGraphMaxNodes
} from './signature-query-format';
import { availableVersionEntries, getSharedSigSourceSync, SigDatabaseSet, type AvailableVersion, type PackageSignatureSource, type ShardStatus } from '../../../project/sigdb/reader';
import { isDateBound, releaseDateBound } from '../../../project/sigdb/sigdb-version';
import { DepType, DepTypeNames, type LibraryExports } from '../../../project/sigdb/schema';
import { attachedAlongside } from '../../../project/attached-packages';
import { defaultSigDbPaths } from '../../../project/sigdb/manifest';
import type { DecodedFunction } from '../../../project/sigdb/decode';
import type { REnvironmentInformation } from '../../../dataflow/environments/environment';
import { type BuiltInIndex, queryFnProps } from '../../../dataflow/environments/query-fn-props';
import { type BuiltInFnInfo, type FnSig, ArgProp } from '../../../dataflow/environments/built-in-props';
import { Identifier, PkgName, ReferenceType, type BrandedIdentifier, type BrandedNamespace } from '../../../dataflow/environments/identifier';
import { globOf, matchArgs, norm, parseSpec } from '../../../project/sigdb/spec-query';
import { RVersion } from '../../../util/r-version';
import { AttachedBasePackageSet, baseRPackages, baseRExportOwner, isBaseRPackage } from '../../../util/r-base-packages';
import { Mermaid } from '../../../util/mermaid/mermaid';
import type { CommandCompletions } from '../../../cli/repl/completion';
import { Resolve } from '../../../dataflow/environments/resolve-helper';
import { groupGenericMembers, groupGenericOf, isGroupGeneric } from '../../../dataflow/environments/group-generics';
import { uniqueArray } from '../../../util/collections/arrays';
import { dottedSplits, matchByPrefixOrSubsequence } from '../../../util/text/strings';
import { compactRecord } from '../../../util/objects';
import { baseManualTopicUrl, cranMirrorRepoUrl, cranMirrorSourceUrl, cranPageUrl, rdrrTopicUrl, rSourceRef, rSourceUrl } from '../../../util/r-package-urls';
import { ForeignRegex } from '../../../util/text/regex';

export { cranMirrorSourceUrl, cranPageUrl, rSourceRef, rSourceUrl };

/** whether a pattern uses glob wildcards (`*`, `?`) */
function hasGlob(pattern: string | undefined): boolean {
	return pattern !== undefined && /[*?]/.test(pattern);
}

/** compile a glob (`*` matches any run, `?` matches one char) into an anchored, case-sensitive RegExp */
function globToRegExp(glob: string): RegExp {
	const escaped = glob.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.');
	return ForeignRegex.compile(`^${escaped}$`);
}

/** a name matcher: exact equality, or a glob test when the pattern uses wildcards (unless it is meant literally) */
function nameMatcher(pattern: string, literal = false): (name: BrandedIdentifier | BrandedNamespace) => boolean {
	if(!literal && hasGlob(pattern)) {
		const re = globToRegExp(pattern);
		return name => re.test(name);
	}
	return name => name === pattern;
}

/** whether a version spec can match more than one release (a glob or a semver range, not a single exact version) */
function isMultiVersion(spec: string): boolean {
	return /[*?xX]/.test(spec) || /[<>~^=]/.test(spec) || spec.includes('||') || spec.includes(' - ');
}

/** a version matcher for a spec: glob (`3.*`), semver range (`>=3.0.0`, `3.x`), or an exact version */
function versionMatcher(spec: string): (v: string) => boolean {
	if(hasGlob(spec)) {
		const re = globToRegExp(spec);
		return v => re.test(v);
	}
	const range = validRange(spec, { loose: true });
	if(range !== null) {
		return v => {
			const parsed = RVersion.parse(v);
			return parsed !== undefined ? semverSatisfies(parsed, range, { loose: true, includePrerelease: true }) : v === spec;
		};
	}
	return v => v === spec;
}

/** whether the query narrows results by parameter shape (parameter names and/or a required-parameter count) */
function hasParameterFilter(q: SignatureQuery): boolean {
	return (q.parameters?.length ?? 0) > 0 || q.requiredParameters !== undefined;
}

/** a predicate over a decoded function for the query's parameter filters, or `undefined` when none are set */
function parameterFilter(q: SignatureQuery): ((fn: DecodedFunction) => boolean) | undefined {
	if(!hasParameterFilter(q)) {
		return undefined;
	}
	const nameMatchers = q.parameters?.map(p => nameMatcher(p));
	const required = q.requiredParameters;
	return fn => {
		if(nameMatchers && !nameMatchers.every(m => fn.signature.some(p => m(p.name)))) {
			return false;
		}
		// required = no default; `...` is never a required parameter to provide
		return required === undefined || fn.signature.filter(p => p.name !== '...' && (p.props & ArgProp.NoDefault) !== 0).length === required;
	};
}

/** the version strings of a package the loaded source can answer (dated releases, base-R core releases, and the latest) */
function availableVersions(src: PackageSignatureSource, pkg: BrandedNamespace): string[] {
	return availableVersionEntries(src, pkg).map(e => e.version);
}

/** a predicate selecting a package release by the `@version` spec: a date bound (`<=2026`, `>=2021.05`) or a version (exact/glob/range) */
function releaseMatcher(spec: string): (entry: AvailableVersion) => boolean {
	const byDate = releaseDateBound(spec);
	if(byDate) {
		return e => byDate(e.date);
	}
	const byVersion = versionMatcher(spec);
	return e => byVersion(e.version);
}

/** function/topic names that map cleanly to a man page (skip operators like `+.gg`, `[.data.frame`; Rd topics allow hyphens, e.g. `dplyr-package`) */
const RdrrTopicName = /^[A-Za-z.][A-Za-z0-9._-]*$/;
/** where a package's documentation and sources live */
type DocOrigin = { readonly base: boolean, readonly cran: boolean };

/**
 * Best-effort documentation link: R's own manual for a base package, rdrr.io's `/cran/<pkg>/man/<fn>` for CRAN.
 * Base R skips rdrr.io since it serves an older release, so anything R has gained since is a dead link there.
 */
export function helpPageUrl(pkg: BrandedNamespace, fn: BrandedIdentifier, opts: DocOrigin): string | undefined {
	if(!RdrrTopicName.test(fn)) {
		return undefined;
	}
	return opts.base ? baseManualTopicUrl(pkg, fn) : opts.cran ? rdrrTopicUrl(pkg, fn) : undefined;
}

/**
 * The `.Rd` help source of a topic *at the queried version*, on the same mirrors the source links use -- unlike
 * {@link helpPageUrl}, which silently answers for the wrong version since rdrr.io only serves a current release.
 */
function manPageUrl(pkg: BrandedNamespace, topic: string, version: string | undefined, opts: DocOrigin): string | undefined {
	if(!RdrrTopicName.test(topic)) {
		return undefined;
	}
	if(opts.base) {
		return rSourceUrl(pkg, version, `man/${topic}.Rd`);
	}
	return opts.cran ? cranMirrorSourceUrl(pkg, version, `man/${topic}.Rd`) : undefined;
}

/** the doc links for a function: its help topic (else its name), or none when it is proven undocumented (`no-doc`) */
function docUrlsFor(pkg: BrandedNamespace, fn: DecodedFunction, version: string | undefined, opts: DocOrigin) {
	if(fn.props.includes('no-doc')) {
		return {};
	}
	const topic = fn.topic ?? fn.name;
	return compactRecord({ docUrl: helpPageUrl(pkg, topic, opts), manUrl: manPageUrl(pkg, topic, version, opts) });
}

/** the source link of a definition: the CRAN mirror at its version tag, or the R sources mirror for a base package */
function sourceUrlFor(pkg: BrandedNamespace, fn: DecodedFunction, version: string | undefined, opts: DocOrigin): string | undefined {
	if(!fn.file) {
		return undefined;
	}
	if(opts.base) {
		return rSourceUrl(pkg, version, fn.file, fn.line);
	}
	return opts.cran ? cranMirrorSourceUrl(pkg, version, fn.file, fn.line) : undefined;
}

/** the trailing fields shared by every function view: definition location, source link, and documentation links */
function locationFields(pkg: BrandedNamespace, fn: DecodedFunction, version: string | undefined, opts: DocOrigin) {
	return {
		...compactRecord({ file: fn.file, line: fn.line >= 0 ? fn.line : undefined, sourceUrl: sourceUrlFor(pkg, fn, version, opts) }),
		...docUrlsFor(pkg, fn, version, opts)
	};
}

/** the view of one {@link BuiltInFnInfo}: every declared parameter with what it is used for, and what comes back */
function flowrViewOf(info: BuiltInFnInfo, sigParams: readonly BrandedIdentifier[], name?: BrandedIdentifier): SignatureFlowrView {
	/* every declared parameter, even one flowR says nothing about, so the answer is the whole signature */
	const args = (info.sig ?? []).map(([n, p]) => ({ name: n, roles: FunctionSemantics.call.argument.words(p) }));
	const params = args.map(a => a.name);
	const returns = info.sig?.find(([, p]) => (p & ArgProp.Alias) !== 0)?.[0];
	/* flowR usually declares only the parameters it models, which is no disagreement as long as they line up */
	const same = params.every((n, i) => n === sigParams[i]);
	const ambient = uniqueArray(Ambient.list(info.ambient).map(effect => `${effect.family}:${effect.access}`));
	return compactRecord({
		props:      FunctionSemantics.call.props.names([info.props ?? 0, ...info.tags ?? []]).map(name => name.toLowerCase()),
		args:       args.length > 0 ? args : undefined,
		returns,
		parameters: params.length > 0 && !same ? params : undefined,
		ambient:    ambient.length > 0 ? ambient : undefined,
		muffles:    info.muffles?.length ? info.muffles : undefined,
		warns:      name === undefined ? undefined : RWarnings.get(String(name))
	});
}

/**
 * What flowR states about `pkg::name` itself, resolved in `env` so that a configured built-in wins over the
 * default one. The parameter names are only reported when they differ from the ones `sigParams` records.
 */
function flowrView(env: REnvironmentInformation | undefined, pkg: BrandedNamespace, name: BrandedIdentifier, sigParams: readonly BrandedIdentifier[]): SignatureFlowrView | undefined {
	const info = env === undefined ? undefined : queryFnProps(Identifier.make(name, pkg), { environment: env });
	if(info === undefined || (info.props === undefined && info.sig === undefined && info.ambient === undefined && info.muffles === undefined && RWarnings.get(String(name)) === undefined)) {
		return undefined;
	}
	return flowrViewOf(info, sigParams, isBaseRPackage(pkg) ? name : undefined);
}

/**
 * The view of a call flowR models itself but the signature database has no entry for: primitives/operators and
 * anything a flowR configuration adds. `pkg` narrows the lookup when named, else the built-in's own namespace is reported.
 */
function flowrOnlyFunctionInfo(env: REnvironmentInformation | undefined, pkg: BrandedNamespace | undefined, name: BrandedIdentifier): SignatureFunctionView | undefined {
	if(env === undefined) {
		return undefined;
	}
	const resolved = Resolve.byNameAndType(pkg === undefined ? name : Identifier.make(name, pkg), env, ReferenceType.Function);
	const definition = resolved?.find(d => d.type === ReferenceType.BuiltInFunction);
	if(definition === undefined) {
		return undefined;
	}
	/* a definition that states no props and no signature is still a name flowR defines: `if`, `for`, `while`,
	   `repeat` and `function` say nothing about themselves, and answering nothing for them would deny a call
	   flowR very much knows. The view then carries the name alone, with no `flowr` block to state. */
	const info = queryFnProps(definition.name ?? name, { environment: env });
	const group = groupGenericOf(name);
	const namespace = definition.name === undefined ? undefined : Identifier.getNamespace(definition.name);
	if(pkg !== undefined && namespace !== undefined && namespace !== pkg) {
		return undefined;
	}
	return {
		name,
		package:    namespace ?? pkg ?? 'base',
		flowrOnly:  true,
		exported:   true,
		properties: [],
		/* whatever the definition states, `NoDefault` included where the formals were read out of a real R */
		parameters: (info?.sig ?? []).map(([n, p]) => ({ name: n, props: p })),
		callees:    [],
		...(info !== undefined ? { flowr: flowrViewOf(info, []) } : {}),
		...(s4GroupView(name, group, false))
	};
}

/** the {@link SignatureFunctionView.s4group} field for `asked`, answered by the entry `entryName` (`undefined` for none) */
function s4GroupView(asked: BrandedIdentifier, group: BrandedIdentifier | undefined, viaGroup: boolean, entryName: BrandedIdentifier = asked): { s4group?: SignatureFunctionView['s4group'] } {
	const groupEntry = isGroupGeneric(entryName) ? entryName : undefined;
	if(group === undefined && groupEntry === undefined) {
		return {};
	}
	return { s4group: {
		group: group ?? groupEntry as string,
		...(viaGroup ? { viaGroup: true } : {}),
		/* the entry is the group itself, so it answers for every member it covers */
		...(groupEntry ? { members: groupGenericMembers(groupEntry) } : {})
	} };
}

/** the decoded view of one function, adding the CRAN-mirror source link */
function decodedToView(pkg: BrandedNamespace, fn: DecodedFunction, version: string | undefined, opts: DocOrigin): SignatureFunctionView {
	return {
		name:       fn.name,
		package:    pkg,
		...(version !== undefined ? { version } : {}),
		exported:   fn.exported,
		properties: fn.props,
		parameters: fn.signature.map(p => compactRecord({ name: p.name, props: p.props, default: p.default })),
		callees:    fn.callees,
		...(fn.guards === undefined ? {} : { guards: fn.guards }),
		...locationFields(pkg, fn, version, opts)
	};
}

/**
 * The detailed view of a single function within a package: signature, properties, definition location, call
 * graph, and for a CRAN package a deep link into the read-only mirror; `version` defaults to the source's latest.
 */
export function signatureFunctionInfo(src: PackageSignatureSource, pkg: BrandedNamespace, fnName: BrandedIdentifier, version?: string, env?: REnvironmentInformation): SignatureFunctionView | undefined {
	const fns = src.functions(pkg, version) ?? src.functions(pkg);
	const group = groupGenericOf(fnName);
	const own = fns?.find(f => f.name === fnName);
	/* `setMethod('Math', 'cls', ...)` answers every member of the group at once, so the group entry is what a
	   call to a member it has none of its own for dispatches to */
	const fn = own ?? (group === undefined ? undefined : fns?.find(f => f.name === group));
	if(fn === undefined) {
		return undefined;
	}
	const exports = src.lookup(pkg, version) ?? src.lookup(pkg);
	const view = decodedToView(pkg, fn, exports?.version, { cran: exports?.cran ?? false, base: src.isBaseR(pkg) });
	// an S3 generic's methods are the `<generic>.<class>` functions that resolve back to it (see s3MethodParts);
	// the reverse links a method to the generic it dispatches for
	const methods = (fns ?? [])
		.filter(f => f.name !== fn.name && f.name.startsWith(fn.name + '.') && s3MethodParts(src, pkg, fns, f)?.generic === fn.name)
		.map(f => f.name)
		.sort();
	const s3method = s3MethodParts(src, pkg, fns, fn);
	const flowr = flowrView(env, pkg, fnName, view.parameters.map(p => p.name));
	return {
		...view,
		/* the name that was asked for, which is not the entry's own when the group answered for it */
		name: fnName,
		...(flowr ? { flowr } : {}),
		...(methods.length > 0 ? { s3generic: true, s3methods: methods } : {}),
		...(s3method ? { s3method } : {}),
		...(s4GroupView(fnName, group, own === undefined, fn.name))
	};
}

/** whether `fn` is an S3 generic: its body dispatches via `UseMethod`, so `<name>.<class>` functions can be its methods */
function dispatchesGeneric(fn: DecodedFunction): boolean {
	return fn.callees.includes('UseMethod');
}

/** the function named `generic`, resolved in `pkg` first, then base R, with the package it was found in */
function resolveGeneric(src: PackageSignatureSource, pkg: BrandedNamespace, fns: readonly DecodedFunction[] | undefined, generic: BrandedIdentifier): { fn: DecodedFunction, package: BrandedNamespace } | undefined {
	const local = fns?.find(f => f.name === generic);
	if(local) {
		return { fn: local, package: pkg };
	}
	return baseRPackages().values().filter(base => base !== pkg).map(base => ({ fn: src.functionByName(base, generic), package: base })).find((r): r is { fn: DecodedFunction, package: BrandedNamespace } => r.fn !== undefined);
}

/** whether `cls` is a class a loaded package registers S3 methods for (the method's own package, or base R) */
function isKnownS3Class(src: PackageSignatureSource, pkg: BrandedNamespace, cls: string): boolean {
	return [pkg, ...baseRPackages()].some(p => src.lookup(p)?.s3Classes.includes(cls));
}

/**
 * The generic and dispatch class of an S3 method named `generic.class`, or `undefined` when `fn` is not one. The
 * crawled `s3-method` property settles it when present; otherwise the prefix must name a dispatching generic and
 * the suffix a registered class (missing for a base method whose generic lives in another package, e.g. `print.acf`).
 */
function s3MethodParts(src: PackageSignatureSource, pkg: BrandedNamespace, fns: readonly DecodedFunction[] | undefined, fn: DecodedFunction): { generic: BrandedIdentifier, class: string, package: BrandedNamespace } | undefined {
	const flagged = fn.props.includes('s3-method');
	for(const [generic, cls] of dottedSplits(fn.name)) {
		const g = resolveGeneric(src, pkg, fns, generic);
		if(g && (flagged || (dispatchesGeneric(g.fn) && isKnownS3Class(src, pkg, cls)))) {
			return { generic, class: cls, package: g.package };
		}
	}
	return undefined;
}

/**
 * A mermaid.live link for the transitive call graph reachable from `pkg::root`, resolved across package borders: a
 * bare callee is attributed to the first namespace exporting it (the calling package, its attached deps, base R),
 * qualified `owner::fn`, and expanded there (base R stays a leaf). Bounded by `maxNodes` (see {@link SignatureQuery.callGraphMaxNodes}).
 */
function signatureCallGraphUrl(src: PackageSignatureSource, pkg: BrandedNamespace, version: string | undefined, root: BrandedIdentifier, maxNodes: number): string {
	const bases = new Set(baseRPackages());
	const exportsCache = new Map<string, ReadonlySet<BrandedIdentifier>>();
	function exportsOf(p: BrandedNamespace, v?: string): ReadonlySet<BrandedIdentifier> {
		const key = `${p}\0${v ?? ''}`;
		let s = exportsCache.get(key);
		if(s === undefined) {
			exportsCache.set(key, s = new Set(src.functions(p, v)?.map(f => f.name) ?? src.lookup(p, v)?.exported ?? []));
		}
		return s;
	}
	const attachedDeps = (p: BrandedNamespace, v?: string): BrandedNamespace[] => (src.dependencies(p, v) ?? []).filter(d => d.type === DepType.Depends || d.type === DepType.Imports).map(d => d.name);
	/** resolve a callee named in `p@v` to its owning `{ owner, name }`, or undefined when no loaded namespace exports it */
	function resolve(p: BrandedNamespace, v: string | undefined, callee: BrandedIdentifier): { owner: BrandedNamespace, name: BrandedIdentifier } | undefined {
		const q = /^([A-Za-z][\w.]*):::?(.+)$/.exec(callee);
		if(q) {
			return { owner: q[1], name: q[2] };
		}
		if(exportsOf(p, v).has(callee)) {
			return { owner: p, name: callee };
		}
		for(const dep of attachedDeps(p, v)) {
			if(exportsOf(dep, src.latestVersion(dep)?.str).has(callee)) {
				return { owner: dep, name: callee };
			}
		}
		// base R (incl. C-level primitives absent from the sigdb: `c`, `is.na`, ...) via flowR's base export/primitive store
		const base = baseRExportOwner(callee);
		return base !== undefined ? { owner: base, name: callee } : undefined;
	}

	// each distinct node is keyed by `owner::name`, remembering its owning package (for the subgraph) and short label
	const nodes = new Map<string, { id: string, owner: BrandedNamespace | undefined, short: BrandedIdentifier }>();
	function node(owner: BrandedNamespace | undefined, short: BrandedIdentifier): string {
		const key = owner ? `${owner}::${short}` : short;
		let n = nodes.get(key);
		if(n === undefined) {
			nodes.set(key, n = { id: `n${nodes.size}`, owner, short });
		}
		return n.id;
	}
	const rootId = node(pkg, root);
	const edges: string[] = [];
	const seen = new Set<string>();
	const queue: { owner: BrandedNamespace, ver?: string, name: BrandedIdentifier, id: string }[] = [{ owner: pkg, ver: version, name: root, id: rootId }];
	for(let cur = queue.pop(); cur !== undefined && nodes.size < maxNodes; cur = queue.pop()) {
		const key = `${cur.owner}::${cur.name}`;
		if(seen.has(key)) {
			continue;
		}
		seen.add(key);
		for(const callee of src.functionByName(cur.owner, cur.name, cur.ver)?.callees ?? []) {
			const r = resolve(cur.owner, cur.ver, callee);
			edges.push(`  ${cur.id} --> ${node(r?.owner, r ? r.name : callee)}`);
			// expand into a resolved same/other CRAN package (not base R, whose internals explode the graph), avoiding cycles
			if(r && !bases.has(r.owner) && !seen.has(`${r.owner}::${r.name}`) && nodes.size < maxNodes) {
				queue.push({ owner: r.owner, ver: r.owner === cur.owner ? cur.ver : src.latestVersion(r.owner)?.str, name: r.name, id: node(r.owner, r.name) });
			}
		}
	}
	// group nodes into a `subgraph` per owning package; unqualified/unresolved calls stay ungrouped
	const byOwner = new Map<BrandedNamespace, string[]>();
	const ungrouped: string[] = [];
	for(const { id, owner, short } of nodes.values()) {
		const decl = `${id}["${short.replace(/"/g, '&quot;')}"]`;
		if(owner === undefined) {
			ungrouped.push(`  ${decl}`);
		} else {
			let decls = byOwner.get(owner);
			if(decls === undefined) {
				byOwner.set(owner, decls = []);
			}
			decls.push(`    ${decl}`);
		}
	}
	const subgraphs = [...byOwner].flatMap(([owner, decls]) => [`  subgraph ${owner}`, ...decls, '  end']);
	return Mermaid.codeToUrl(['flowchart LR', ...subgraphs, ...ungrouped, ...edges].join('\n'));
}

/** what `library(pkg)` puts on the search path besides `pkg`: its `Depends` and a meta-package's core set, and theirs in turn */
function attachedClosure(src: PackageSignatureSource, pkg: BrandedNamespace, version: string | undefined): BrandedNamespace[] {
	const attached = new Set([pkg]);
	function visit(p: BrandedNamespace, at: string | undefined) {
		const { depends, onAttach } = attachedAlongside(p, [src], at);
		for(const next of [...depends, ...onAttach].filter(n => !attached.has(n))) {
			attached.add(next);
			visit(next, undefined);
		}
	}
	visit(pkg, version);
	attached.delete(pkg);
	return [...attached];
}

/** the full view of a package: version, kind, export breakdown, dependencies, and every function's view */
export function signaturePackageInfo(src: PackageSignatureSource, pkg: BrandedNamespace, resolved?: string): SignaturePackageView | undefined {
	const exports = src.lookup(pkg, resolved) ?? src.lookup(pkg);
	if(exports === undefined) {
		return undefined;
	}
	const base = src.isBaseR(pkg);
	const fns = src.functions(pkg, resolved) ?? src.functions(pkg) ?? [];
	const fnNames = new Set(fns.map(f => f.name));
	const constants = exports.exported.filter(n => !fnNames.has(n));
	const deps = (src.dependencies(pkg, resolved) ?? src.dependencies(pkg) ?? [])
		.map(d => compactRecord({ type: DepTypeNames[d.type], name: d.name, constraint: d.constraint }));
	const release = src.releaseDate(pkg, resolved);
	const attaches = attachedClosure(src, pkg, resolved);
	return compactRecord({
		name:          pkg,
		version:       exports.version,
		resolved:      resolved && resolved !== exports.version ? resolved : undefined,
		base,
		cran:          exports.cran,
		cranUrl:       exports.cranUrl,
		cranPage:      exports.cran && !base ? cranPageUrl(pkg) : undefined,
		repoUrl:       exports.cran && !base ? cranMirrorRepoUrl(pkg) : undefined,
		releaseDate:   release && !Number.isNaN(release.getTime()) ? release.toISOString().slice(0, 10) : undefined,
		exportsTotal:  exports.exported.length,
		functionCount: exports.exported.length - constants.length,
		constants,
		internalCount: exports.internal.length,
		deprecated:    exports.deprecated,
		coreVersions:  base ? src.coreVersions(pkg)?.map(v => v.str) : undefined,
		dependencies:  deps,
		attaches:      attaches.length > 0 ? attaches : undefined,
		functions:     fns.map(f => decodedToView(pkg, f, exports.version, { cran: exports.cran, base }))
	});
}

/** a few near matches for a mistyped package/symbol (see {@link matchByPrefixOrSubsequence}), for a friendly hint */
function suggest(candidates: Iterable<BrandedIdentifier | BrandedNamespace>, query: string, limit = 6): string[] {
	return matchByPrefixOrSubsequence([...candidates], query).slice(0, limit).map(String);
}

/** cap on wildcard-search hits, so a `* *` search cannot exhaust memory */
const MaxMatches = 500;

/** how many parameter names a match preview shows before eliding the rest with `…` */
const ParamPreviewCap = 4;

/**
 * A short preview of a function's parameters for a match, when the query filters by parameter, kept in signature
 * order: matched parameters always show, padded for context up to {@link ParamPreviewCap} and elided with `…`;
 * also returns the matched names for highlighting. `undefined` when no parameter filter is set.
 */
function matchedParamPreview(fn: DecodedFunction, q: SignatureQuery): { preview: BrandedIdentifier[], matched: BrandedIdentifier[] } | undefined {
	if(!hasParameterFilter(q)) {
		return undefined;
	}
	const names = fn.signature.map(p => p.name);
	const matched = q.parameters?.length
		? names.filter(n => q.parameters?.some(pat => nameMatcher(pat)(n)))
		: [];
	const show = new Set(matched.length > 0 ? matched : fn.signature.filter(p => p.name !== '...' && (p.props & ArgProp.NoDefault) !== 0).map(p => p.name));
	for(const n of names) {
		if(show.size >= ParamPreviewCap) {
			break;
		}
		show.add(n);
	}
	const preview = names.filter(n => show.has(n));
	if(preview.length < names.length) {
		preview.push('…');
	}
	return { preview, matched };
}

/** a compact view for a wildcard search hit (signature/call-graph omitted; the JSON dump carries those per name) */
function compactMatch(pkg: BrandedNamespace, fn: DecodedFunction, version: string | undefined, opts: DocOrigin, params?: { preview: BrandedIdentifier[], matched: BrandedIdentifier[] }): SignatureMatchView {
	return {
		package:  pkg,
		name:     fn.name,
		exported: fn.exported,
		...(version !== undefined ? { version } : {}),
		...locationFields(pkg, fn, version, opts),
		...(params && params.preview.length > 0 ? { parameters: params.preview } : {}),
		...(params && params.matched.length > 0 ? { matchedParameters: params.matched } : {})
	};
}

/** the versions of a package across every loaded source that holds it (current + history + any mounted extra) */
function allAvailableVersions(sources: readonly PackageSignatureSource[], pkg: BrandedNamespace): string[] {
	const set = new Set<string>();
	for(const s of sources) {
		if(s.has(pkg)) {
			for(const v of availableVersions(s, pkg)) {
				set.add(v);
			}
		}
	}
	return [...set].sort((a, b) => RVersion.compare(a, b));
}

/**
 * The owning source that actually carries `version` (`current` before `history`, so a latest-version query never
 * decompresses the history shard); the first owner when no version was asked, `undefined` if none carries it.
 */
function sourceForVersion(owning: readonly PackageSignatureSource[], pkg: BrandedNamespace, version: string | undefined): PackageSignatureSource | undefined {
	if(version === undefined) {
		return owning[0];
	}
	return owning.find(s => availableVersions(s, pkg).includes(version));
}

/** the message shown when a known package has no release matching the requested version, listing what is available */
function versionNotFoundMessage(lead: string, avail: readonly string[], base: boolean): string {
	// only nudge towards a full-history bundle when one is *not* already mounted (a single known version)
	const hint = !base && avail.length <= 1
		? ' Only the latest CRAN version is loaded; download the full history with `:signature download` (or mount one with `:signature add <path>`).'
		: '';
	return `${lead}${avail.length ? ` Available: ${avail.join(', ')}.` : ''}${hint}`;
}

/**
 * Whether a name that reads like a glob is one a source records verbatim: `*` and `%*%` are functions of `base`,
 * and a name that exists is what was asked for, not a pattern.
 */
function isVerbatimFunction(sources: readonly PackageSignatureSource[], pkg: BrandedNamespace, name: BrandedIdentifier, version: string | undefined): boolean {
	return sources.some(s => s.has(pkg) && ((s.functions(pkg, version) ?? s.functions(pkg))?.some(f => f.name === name) ?? false));
}

/**
 * A built-in read as if it were a database record, so the search filters ({@link parameterFilter},
 * {@link matchedParamPreview}) apply to it unchanged. The required-parameter count is dropped, as only some
 * definitions state it; {@link builtInMatches} keeps the fallback out of that filter for the same reason.
 */
function builtInAsDecoded(name: BrandedIdentifier, sig: FnSig | undefined): DecodedFunction {
	return {
		name,
		line:      -1,
		exported:  true,
		props:     [],
		signature: (sig ?? []).map(([param, props]) => ({ name: param, props: props & ~ArgProp.NoDefault })),
		callees:   []
	};
}

/** the names flowR's own built-in configuration registers under `pkg`, which a lookup falls back to */
function builtInNamesOf(pkg: BrandedNamespace, index: BuiltInIndex): BrandedIdentifier[] {
	return index.entries
		.filter(e => String(Identifier.getNamespace(e.name) ?? PkgName.Base) === pkg)
		.map(e => String(Identifier.getName(e.name)));
}

/**
 * The fallback a wildcard search takes when no loaded database records a name: the entries of flowR's own
 * built-in configuration, which is where the primitives and operators (`+`, `[`, `if`) live and which answers
 * even with no database mounted at all. Only entries the analysis still resolves are reported, so a
 * configuration that drops the defaults drops them here too, and every hit is marked
 * {@link SignatureMatchView.flowrOnly}.
 *
 * `seen` holds the `pkg::name` keys the database already answered, which win over the built-in view.
 */
function builtInMatches(
	env: REnvironmentInformation | undefined, q: SignatureQuery, literalFunction: boolean,
	seen: ReadonlySet<string>, room: number, index: BuiltInIndex
): SignatureMatchView[] {
	/* only the definitions whose formals were read out of a real R state `NoDefault`, so a required-parameter
	   count over the built-ins would be a mix of researched and unstated: the fallback stays out of that filter */
	if(env === undefined || room <= 0 || q.requiredParameters !== undefined) {
		return [];
	}
	const pkgMatch = nameMatcher(q.package as string);
	const fnMatch = q.function ? nameMatcher(q.function, literalFunction) : () => true;
	const paramPred = parameterFilter(q);
	const found: SignatureMatchView[] = [];
	for(const entry of index.entries) {
		if(found.length >= room) {
			break;
		}
		const name = String(Identifier.getName(entry.name));
		const pkg = String(Identifier.getNamespace(entry.name) ?? PkgName.Base);
		if(!fnMatch(name) || !pkgMatch(pkg) || seen.has(`${pkg}::${name}`)) {
			continue;
		}
		const decoded = builtInAsDecoded(name, entry.sig);
		if(paramPred && !paramPred(decoded)) {
			continue;
		}
		/* the same resolution the exact lookup uses, so the search never offers a name the detailed view denies */
		if(flowrOnlyFunctionInfo(env, pkg, name) === undefined) {
			continue;
		}
		const params = matchedParamPreview(decoded, q);
		found.push({
			package:   pkg,
			name,
			exported:  true,
			flowrOnly: true,
			...(params && params.preview.length > 0 ? { parameters: params.preview } : {}),
			...(params && params.matched.length > 0 ? { matchedParameters: params.matched } : {})
		});
	}
	return found;
}

/**
 * Folds the built-in fallback ({@link builtInMatches}) into what the databases found, keeping the databases'
 * answers first and the {@link MaxMatches} cap intact. A package search (no function, no parameter filter)
 * lists packages rather than functions and is handed back untouched.
 */
function withBuiltInFallback(
	found: Partial<SignatureQueryResult>, env: REnvironmentInformation | undefined,
	q: SignatureQuery, literalFunction: boolean, index: BuiltInIndex
): Partial<SignatureQueryResult> {
	if(found.matches === undefined || found.truncated) {
		return found;
	}
	const seen = new Set(found.matches.map(m => `${m.package}::${m.name}`));
	const extra = builtInMatches(env, q, literalFunction, seen, MaxMatches - found.matches.length, index);
	if(extra.length === 0) {
		return found;
	}
	const matches = [...found.matches, ...extra];
	return { ...found, matches, matchCount: matches.length };
}

/**
 * The functions flowR's built-in configuration states a match for, for a spec like `p*([alias]) [invisible]`:
 * the name (glob, `/regex/`, or a part of it), the roles of the arguments in order, and the call properties.
 * The databases record none of the roles or properties, so only the built-ins can answer.
 */
function searchBuiltInSpec(spec: string, index: BuiltInIndex): Partial<SignatureQueryResult> {
	const { rest, nameRegex, args, props } = parseSpec(spec);
	const qualified = /^([\w.]+):::?(.*)$/.exec(rest);
	const named = (qualified?.[2] ?? rest).trim();
	const glob = nameRegex ?? globOf(named);
	const needle = glob === undefined ? named.toLowerCase() : '';
	const matches: SignatureMatchView[] = [];
	let truncated = false;
	for(const entry of index.entries) {
		const name = String(Identifier.getName(entry.name));
		const pkg = String(Identifier.getNamespace(entry.name) ?? PkgName.Base);
		if((qualified && qualified[1] !== pkg) || (glob ? !glob.test(name) : !name.toLowerCase().includes(needle))) {
			continue;
		}
		const have = FunctionSemantics.call.props.names([entry.props ?? 0, ...entry.tags ?? []]).map(norm);
		if(!props.every(p => have.includes(p))) {
			continue;
		}
		const sig = (entry.sig ?? []).map(([n, p]) => [n, FunctionSemantics.call.argument.words(p)] as const);
		if(args !== undefined && (entry.sig === undefined || !matchArgs(args, sig))) {
			continue;
		}
		if(matches.length >= MaxMatches) {
			truncated = true;
			break;
		}
		matches.push({ package: pkg, name, exported: true, flowrOnly: true, ...(sig.length > 0 ? { parameters: sig.map(([n]) => n) } : {}) });
	}
	return { matches, matchCount: matches.length, searched: index.entries.length, truncated };
}

/** run a wildcard search across the loaded sources: matching packages (no function), or matching functions */
function searchSources(sources: readonly PackageSignatureSource[], allNames: ReadonlySet<BrandedNamespace>, q: SignatureQuery, literalFunction = false): Partial<SignatureQueryResult> {
	const cap = MaxMatches;
	const pkgMatch = nameMatcher(q.package as string);
	const matchedPkgs = [...allNames].filter(pkgMatch).sort();
	const relMatch = q.version ? releaseMatcher(q.version) : undefined;
	// every source holding a package (its latest lives in `current`, its older releases in `history`)
	const owningOf = (pkg: BrandedNamespace) => sources.filter(s => s.has(pkg));
	// the versions of `pkg` matching the spec, unioned across all owning sources (so a `3.*`/date filter reaches history)
	const matchingVersions = (owners: readonly PackageSignatureSource[], pkg: BrandedNamespace, m: (e: AvailableVersion) => boolean) => uniqueArray(owners.flatMap(s => availableVersionEntries(s, pkg).filter(m).map(e => e.version)));

	const paramPred = parameterFilter(q);
	// a parameter filter (with no function name) still means "search functions", not "list packages"
	if(!q.function && paramPred === undefined) {
		const packages: SignaturePackageMatch[] = [];
		let truncated = false;
		for(const pkg of matchedPkgs) {
			const owners = owningOf(pkg);
			if(owners.length === 0) {
				continue;
			}
			const base = owners[0].isBaseR(pkg);
			// with a version filter, union the matching versions across all sources (so a `3.*`/date reaches history)
			const versions = relMatch
				? matchingVersions(owners, pkg, relMatch).sort((a, b) => RVersion.compare(a, b))
				: undefined;
			if(versions !== undefined && versions.length === 0) {
				continue;
			}
			if(packages.length >= cap) {
				truncated = true;
				break;
			}
			const cran = (owners[0].lookup(pkg)?.cran ?? false) && !base;
			const latest = owners[0].latestVersion(pkg)?.str;
			packages.push({ name: pkg, base, cran, ...(latest ? { latest } : {}), ...(versions ? { versions } : {}), ...(cran ? { cranPage: cranPageUrl(pkg) } : {}) });
		}
		return { packages, truncated };
	}

	const fnMatch = q.function ? nameMatcher(q.function, literalFunction) : () => true;
	// an exact function name lets us seek that one record (decoding only it) instead of decoding every function of
	// every package, the difference between a fast `* ggplot` and one that decodes the whole database
	const exactName = q.function !== undefined && (literalFunction || !hasGlob(q.function));
	const matches: SignatureMatchView[] = [];
	let searched = 0;
	let truncated = false;
	for(const pkg of matchedPkgs) {
		const owners = owningOf(pkg);
		if(owners.length === 0) {
			continue;
		}
		const base = owners[0].isBaseR(pkg);
		// map each version to the single source that owns it (current before history), computed once per package so a
		// version-filtered function search does not rebuild the release list per candidate version
		const ownerOf = new Map<string, PackageSignatureSource>();
		if(relMatch) {
			for(const o of owners) {
				for(const e of availableVersionEntries(o, pkg)) {
					if(!ownerOf.has(e.version) && relMatch(e)) {
						ownerOf.set(e.version, o);
					}
				}
			}
		}
		// versions to scan: with a filter, each matching release newest-first (scanned in its single owning source, so a
		// release in more than one source is not double-counted, and the truncation cap keeps the newest); else just the latest
		const versionsToScan: (string | undefined)[] = relMatch ? [...ownerOf.keys()].sort((a, b) => RVersion.compare(b, a)) : [undefined];
		for(const v of versionsToScan) {
			const s = v === undefined ? owners[0] : ownerOf.get(v) ?? owners[0];
			const candidates = exactName
				? (fn => fn ? [fn] : [])(s.functionByName(pkg, q.function, v))
				: (s.functions(pkg, v) ?? s.functions(pkg) ?? []);
			// resolve the (heavier) package export view only once a function actually matches, so non-matching
			// packages in a wildcard search cost just the name lookup, not a full export derivation
			let exports: LibraryExports | undefined;
			let looked = false;
			for(const fn of candidates) {
				if(!fnMatch(fn.name)) {
					continue;
				}
				searched++;
				if(paramPred && !paramPred(fn)) {
					continue;
				}
				if(matches.length >= cap) {
					truncated = true;
					break;
				}
				if(!looked) {
					exports = s.lookup(pkg, v) ?? s.lookup(pkg);
					looked = true;
				}
				matches.push(compactMatch(pkg, fn, exports?.version, { base, cran: (exports?.cran ?? false) && !base }, matchedParamPreview(fn, q)));
			}
			if(truncated) {
				break;
			}
		}
		if(truncated) {
			break;
		}
	}
	return { matches, matchCount: matches.length, searched, truncated, latestOnly: relMatch === undefined };
}

/** the discoverable bundle sources for Tab completion (process-wide cached; opening the manifest reads no shard) */
function completionSources(): PackageSignatureSource[] {
	if(typeof process !== 'undefined' && process.env?.FLOWR_DISABLE_DEFAULT_SIGDB) {
		return [];
	}
	const out: PackageSignatureSource[] = [];
	for(const p of defaultSigDbPaths()) {
		const src = getSharedSigSourceSync(p);
		if(src) {
			out.push(src);
		}
	}
	return out;
}

/** the package part of a spec token, dropping any `@version` and `::function` suffix */
function packageOf(spec: string): string {
	return spec.split('::')[0].split('@')[0];
}

/** cap on offered names, so an empty fragment does not dump the whole 24k-package set at the terminal */
const MaxCompletions = 200;

/**
 * Tab-completer for `:query \@signature` / `:signature query`: package names in the first position, a package's
 * function names in the second (and after `pkg::`). Version specs and flags are left alone. Enumerating functions
 * decompresses the package's shard once (then cached); enumerating packages reads only the manifest.
 */
export function signatureQueryCompleter(line: readonly string[], startingNewArg: boolean): CommandCompletions {
	const sources = completionSources();
	if(sources.length === 0) {
		return { completions: [] };
	}
	/** the `names` matching `typed`, each followed by a space, which also keeps one typed in full on offer */
	function capped(names: readonly (BrandedIdentifier | BrandedNamespace)[], typed: string, qualifier = ''): string[] {
		const all = matchByPrefixOrSubsequence(names.map(n => `${n} `), typed).map(n => qualifier + n);
		if(all.length <= MaxCompletions) {
			return all;
		}
		// too many to show: sample evenly across the sorted set so the offered names span the alphabet, not just
		// its head; index 0 stays first so the ghost hint still previews the true best (alphabetically first) match
		const stride = all.length / MaxCompletions;
		return Array.from({ length: MaxCompletions }, (_, i) => all[Math.floor(i * stride)]);
	}
	const packageNames = (): BrandedNamespace[] => uniqueArray(sources.flatMap(s => s.packageNames())).sort();
	function functionsOf(pkg: BrandedNamespace): BrandedIdentifier[] {
		const src = sources.find(s => s.has(pkg));
		return src ? uniqueArray((src.functions(pkg) ?? []).map(f => f.name)).sort() : [];
	}

	// first token: a package spec (`pkg`, `pkg::fn`, `pkg@ver`)
	if(line.length === 0 || (line.length === 1 && !startingNewArg)) {
		const token = line[0] ?? '';
		const dbl = token.indexOf('::');
		if(dbl >= 0) {
			const qualifier = token.slice(0, dbl + 2);
			return { completions: capped(functionsOf(packageOf(token)), token.slice(dbl + 2), qualifier), argumentPart: token, preFiltered: true };
		}
		if(token.includes('@')) {
			return { completions: [] };   // typing a version, nothing to offer
		}
		return { completions: capped(packageNames(), token), argumentPart: token, preFiltered: true };
	}
	// second token: the function within the first token's package
	if((line.length === 1 && startingNewArg) || (line.length === 2 && !startingNewArg)) {
		const frag = line.length === 2 ? line[1] : '';
		return { completions: capped(functionsOf(packageOf(line[0])), frag), argumentPart: frag, preFiltered: true };
	}
	return { completions: [] };
}

/** the deduped shard load-state across all sharded sources (a shard id mounted by several sources folds into one, accessed/unpacked if any source is) */
function collectShardStatus(sources: readonly PackageSignatureSource[]): ShardStatus[] {
	const byId = new Map<string, ShardStatus>();
	for(const s of sources.flatMap(src => src instanceof SigDatabaseSet ? src.shardStatus() : [])) {
		const prev = byId.get(s.id);
		byId.set(s.id, prev ? { ...prev, accessed: prev.accessed || s.accessed, unpacked: prev.unpacked || s.unpacked } : s);
	}
	return [...byId.values()];
}

/** A function without a package is that of the attached base package exporting it, as in R, otherwise it is searched in every package. */
function withPackage(q: SignatureQuery): SignatureQuery {
	if(q.package !== undefined || q.function === undefined) {
		return q;
	}
	const owner = hasGlob(q.function) ? undefined : baseRExportOwner(q.function);
	return { ...q, package: owner !== undefined && AttachedBasePackageSet.has(owner) ? String(owner) : '*' };
}

/**
 * Executes the signature query. With no `package` it summarizes the loaded databases. A glob in `package`/`function`
 * or a multi-version `version` triggers a wildcard search (matching packages or functions). Otherwise a single
 * exact package (optionally at an exact `version`) yields its full view, or the detailed function view.
 */
// eslint-disable-next-line @typescript-eslint/require-await -- executor contract returns a Promise; the work is synchronous
export async function executeSignatureQuery({ analyzer }: BasicQueryData, queries: readonly SignatureQuery[]): Promise<SignatureQueryResult> {
	const start = Date.now();
	const q = withPackage(queries[queries.length - 1] ?? { type: 'signature' });
	const ctx = analyzer.inspectContext();
	const deps = ctx.deps;
	const builtIns = ctx.env.builtInIndex;
	const databases: SignatureDatabaseView[] = deps.loadedSignatureDatabases()
		.map(d => ({ scope: d.scope, version: d.version, date: d.date }));
	// the plugin's loaded sources (bundled default + $FLOWR_SIGDB + anything added at runtime), so the query
	// reflects dynamically-mounted sources
	const sources = deps.signatureSources();
	const packages = new Set<BrandedNamespace>();
	for(const s of sources) {
		for(const n of s.packageNames()) {
			packages.add(n);
		}
	}
	const meta = (): SignatureQueryResult => ({ '.meta': { timing: Date.now() - start }, databases, packageCount: packages.size, sourceCount: sources.length });
	/* one clean environment for every built-in lookup of this query, as building one is not free */
	let cleanEnv: REnvironmentInformation | undefined;
	const env = () => cleanEnv ??= ctx.env.makeCleanEnv();
	/* the built-in environment answers for the primitives no package's sources contain, see flowrOnlyFunctionInfo */
	const builtIn = (pkg: BrandedNamespace | undefined, name: string) => flowrOnlyFunctionInfo(env(), pkg, name);

	if(q.flowr !== undefined) {
		return { ...meta(), ...searchBuiltInSpec(q.flowr, builtIns) };
	}

	if(!q.package) {
		// shard load-state is only shown in the summary, so it is only worth its filesystem probes here
		return { ...meta(), shards: collectShardStatus(sources), builtInCount: builtIns.entries.length };
	}

	// wildcard search: a glob in the package/function name, a version spec matching more than one release (a range or
	// a date bound), or a parameter filter (which narrows a set of functions and so always goes through the search path)
	// a function name of one exact package that the database or flowR itself knows verbatim (`base::*`, `base::%*%`)
	// names that function, so the exact answer wins over reading the name as a glob
	const literalFunction = q.function !== undefined && hasGlob(q.function) && !hasGlob(q.package)
		&& (isVerbatimFunction(sources, q.package, q.function, q.version) || builtIn(q.package, q.function) !== undefined);
	if(hasGlob(q.package) || (q.function !== undefined && hasGlob(q.function) && !literalFunction) || (q.version !== undefined && (isMultiVersion(q.version) || isDateBound(q.version))) || hasParameterFilter(q)) {
		// what the databases record, then what only flowR's built-in configuration states (marked as such)
		const found = withBuiltInFallback(searchSources(sources, packages, q, literalFunction), env(), q, literalFunction, builtIns);
		// a version glob against a single concrete, known package that matched no release: point at the available versions
		// (the same guidance the exact-version path gives) instead of a bare "0 matched"
		if((found.matchCount === 0 || found.packages?.length === 0) && !hasGlob(q.package) && q.version !== undefined) {
			const owning = sources.filter(s => s.has(q.package as string));
			if(owning.length > 0) {
				const avail = allAvailableVersions(owning, q.package);
				return { ...meta(), message: versionNotFoundMessage(`no release of '${q.package}' matches '${q.version}'.`, avail, owning[0].isBaseR(q.package)) };
			}
		}
		if(found.matchCount === 0 && q.function !== undefined && (literalFunction || !hasGlob(q.function))) {
			return { ...meta(), ...found, message: `No function named exactly '${q.function}'. Try a wildcard like '*${q.function}*'.` };
		}
		return { ...meta(), ...found };
	}

	// every source holding the package: `current` keeps the latest, `history` the older releases, so the resolved
	// version must be looked up in whichever source actually has it (not just the first one found)
	const owning = sources.filter(s => s.has(q.package as string));
	if(owning.length === 0) {
		// `@signature +` names no package but a call flowR models itself, so answer for that instead of not-found
		const own = q.function === undefined ? builtIn(undefined, q.package) : undefined;
		return own ? { ...meta(), function: own }
			: { ...meta(), message: `The signature database does not know the package '${q.package}'.`, suggestions: suggest(packages, q.package) };
	}
	// the version to resolve against: an explicit `@version`, else the version flowR inferred for the script's
	// dependency (which may be an older release that only `history` carries)
	const version = q.version ?? deps.getDependency(q.package)?.resolvedVersion;
	const src = sourceForVersion(owning, q.package, version);
	if(q.version !== undefined && src === undefined) {
		const avail = allAvailableVersions(owning, q.package);
		return { ...meta(), message: versionNotFoundMessage(`'${q.package}@${q.version}' is not in the loaded database.`, avail, owning[0].isBaseR(q.package)) };
	}
	const resolvedSrc = src ?? owning[0];
	if(q.function) {
		const fn = signatureFunctionInfo(resolvedSrc, q.package, q.function, version, env());
		if(fn) {
			const cg = q.callGraph ? signatureCallGraphUrl(resolvedSrc, q.package, version, fn.name, q.callGraphMaxNodes ?? DefaultCallGraphMaxNodes) : undefined;
			return { ...meta(), function: cg ? { ...fn, callGraph: cg } : fn };
		}
		// a primitive like `base::+` has no entry in the package's sources, but flowR models it itself
		const own = builtIn(q.package, q.function);
		if(own) {
			const guards = FunctionSemantics.builtInGuards(own.name, own.package);
			return { ...meta(), function: guards === undefined ? own : { ...own, guards } };
		}
		const exports = resolvedSrc.lookup(q.package, version) ?? resolvedSrc.lookup(q.package);
		const universe = new Set<BrandedIdentifier>([
			...(exports?.exported ?? []),
			...(resolvedSrc.functions(q.package, version) ?? resolvedSrc.functions(q.package) ?? []).map(f => f.name)
		]);
		// what the database cannot offer, flowR's own configuration still can; kept apart so the two are never confused
		const fromBuiltIns = builtInNamesOf(q.package, builtIns).filter(n => !universe.has(n));
		return {
			...meta(),
			package:            signaturePackageInfo(resolvedSrc, q.package, version),
			message:            `'${q.package}' does not define '${q.function}'.`,
			suggestions:        suggest(universe, q.function),
			builtInSuggestions: suggest(fromBuiltIns, q.function)
		};
	}
	return { ...meta(), package: signaturePackageInfo(resolvedSrc, q.package, version) };
}
