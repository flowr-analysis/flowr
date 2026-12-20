import { FlowrAnalyzerPackageVersionsPlugin, type SigDbLoadedInfo } from './flowr-analyzer-package-versions-plugin';
import { compareByCodeUnit } from '../../../util/text/strings';
import { SemVer, minVersion, type Range } from 'semver';
import type { BrandedIdentifier, BrandedNamespace } from '../../../dataflow/environments/identifier';
import path from 'path';
import { Package } from './package';
import type { FlowrAnalyzerContext } from '../../context/flowr-analyzer-context';
import type { NamespaceInfo } from '../file-plugins/files/flowr-namespace-file';
import { availableVersionEntries, SigDatabase, SigDatabaseSet, getSharedSigSource, getSharedSigSourceSync, type PackageSignatureSource, setBlobCacheBudget } from '../../sigdb/reader';
import { SigDbExt, type LibraryExports } from '../../sigdb/schema';
import { defaultSigDbPaths } from '../../sigdb/manifest';
import { resolveSource } from '../../sigdb/decompress';
import { CompressedExtPattern, compressedExtOf } from '../../sigdb/codec';
import { log } from '../../../util/log';
import { FileRole } from '../../context/flowr-file';
import { isSigDbEnabled, resolveAssumedRVersion, VersionSelection, type FlowrConfig } from '../../../config';
import { RRange, RVersion } from '../../../util/r-version';
import { baseRPackages } from '../../../util/r-base-packages';
import { DefaultMap } from '../../../util/collections/defaultmap';
import { BoundedMap } from '../../../util/collections/bounded-map';
import { uniqueArray } from '../../../util/collections/arrays';
import { isNotUndefined } from '../../../util/assert';
import { RReexports } from '../../../data/r-reexports.generated';
import { SecureMode } from '../../../util/secure-mode';
import { Record } from '../../../util/record';
import { SigDbIssues } from '../../sigdb/issues';

const Reexports: Readonly<Record<BrandedNamespace, (typeof RReexports)[string]>> = RReexports;

/** the plugin's instance name (pass to `unregisterPlugins` to disable the default sigdb resolver) */
export const SigDbPluginName = 'flowr-analyzer-package-versions-sigdb-plugin';

/** a resolved source's compressed extension as a codec name for display, a file without one is `plain` */
const CodecNames: Readonly<Record<string, string>> = { '.zst': 'zstd', '.br': 'brotli', '.gz': 'gzip' };

/** the codec name of a manifest's resolved shard + dict sources, or `mixed` when they do not all agree */
function manifestFormat(set: SigDatabaseSet): string {
	const paths = [...set.manifest.shards.map(s => s.path), ...(set.manifest.dicts?.map(d => d.path) ?? [])];
	const codecs = uniqueArray(paths.map(p => CodecNames[compressedExtOf(resolveSource(set.baseDir, p)) ?? ''] ?? 'plain'));
	return codecs.length === 1 ? codecs[0] : 'mixed';
}

/** describe one loaded source for `:version` / diagnostics: a single bundle, a sharded set, or an in-memory source */
function describeLoadedDatabase(src: PackageSignatureSource): SigDbLoadedInfo {
	if(src instanceof SigDatabase) {
		return { scope: 'signatures', version: src.content?.version ?? 0, date: src.content?.date ?? '', hash: src.content?.hash ?? '' };
	}
	if(src instanceof SigDatabaseSet) {
		// the scope (base/current/history) is the leading segment of the manifest's own shard/dict filenames
		const file = src.manifest.dicts?.[0]?.path ?? src.manifest.shards[0]?.path ?? '';
		const scope = file.split('.')[0] || 'signatures';
		return { scope, version: src.manifest.schema, date: src.manifest.date, hash: src.manifest.shards.map(s => s.hash).join(','), format: manifestFormat(src) };
	}
	// an in-memory source carries no bundle version/date
	return { scope: 'signatures', version: 0, date: '', hash: src.packageNames().join(',') };
}

export const sigDbLog = log.getSubLogger({ name: SigDbPluginName });

/** an opened signature source, or a local file path (a plain `.sigs.ndjson`, or a `.br`/manifest via {@link FlowrAnalyzerPackageVersionsSigDbPlugin.preload}) */
export type SigDbSource = PackageSignatureSource | string;

/** a manifest or a bundle, in any of the codecs we can read */
const DatabaseFilePattern = new RegExp(`\\.(?:manifest\\.json|sigs\\.ndjson)${CompressedExtPattern}$`);

/** additional sources from `$FLOWR_SIGDB` (path-delimiter separated), consulted after the explicit ones */
function envSources(): string[] {
	const env = typeof process !== 'undefined' ? process.env?.FLOWR_SIGDB : undefined;
	return env ? env.split(path.delimiter).filter(s => s.length > 0) : [];
}

/**
 * The database flattens S3 methods into the export list, so we recover the `generic -> classes` map for
 * dispatch: an export `generic.class` is a method when the `generic` is itself exported (e.g. `print.foo`).
 */
export function reconstructS3Generics(exported: readonly BrandedIdentifier[]): Map<BrandedIdentifier, string[]> {
	const names = new Set(exported);
	const methods = exported.filter(name => name.indexOf('.') > 0 && names.has(name.slice(0, name.indexOf('.'))));
	const generics = Map.groupBy(methods, name => name.slice(0, name.indexOf('.')));
	return new Map(generics.entries().map(([generic, ms]) => [generic, ms.map(name => name.slice(name.indexOf('.') + 1))]));
}

/**
 * `name -> packages of a source exporting it`, filled lazily per name and shared by every analyzer mounting that
 * source; this stays proportional to what a run actually asks about rather than scanning all ~1.1M export names up front.
 */
const exportOwnersBySource = new WeakMap<PackageSignatureSource, DefaultMap<BrandedIdentifier, readonly BrandedNamespace[]>>();
/** bounds the names {@link exportOwnersBySource} keeps per source, which lives as long as the process */
const MaxExportOwnersPerSource = 65_536;

/** The packages of `src` exporting `name`, most downloaded first, scanning only the first time a name is asked. */
function exportOwners(src: PackageSignatureSource, name: BrandedIdentifier): readonly BrandedNamespace[] {
	let byName = exportOwnersBySource.get(src);
	if(byName === undefined) {
		byName = new DefaultMap(n => src.packagesExporting(n), new BoundedMap(MaxExportOwnersPerSource));
		exportOwnersBySource.set(src, byName);
	}
	return byName.get(name);
}

/**
 * Resolves `library(pkg)` / `use(pkg, fn)` from precomputed `flowr-sigdb` databases via the {@link PackageSignatureSource}
 * contract; for an R-core package it picks the version shipped with the assumed R release. Plain-file sources load lazily, a `.br`/manifest source needs {@link preload}; on by default.
 */
export class FlowrAnalyzerPackageVersionsSigDbPlugin extends FlowrAnalyzerPackageVersionsPlugin {
	public readonly name        = SigDbPluginName;
	public readonly description = 'Resolves library exports (and versioned base R) from precomputed flowr-sigdb databases.';
	public readonly version     = new SemVer('0.1.0');

	private readonly extraSources:    SigDbSource[];
	private sources:                  PackageSignatureSource[] | undefined;
	/** the `additionalPaths` the current {@link sources} were assembled with, so a later config resolves a rebuild */
	private sourcesKey:               string | undefined;
	private analyzerCtx:              FlowrAnalyzerContext | undefined;
	/** `packagesExporting` answers, merged across the source set and self-filtered; the per-source half is {@link exportOwners} */
	private exportsByName             = new Map<BrandedIdentifier, readonly BrandedNamespace[]>();
	/** `pkg@assumedR` keys already reported via {@link baseVersionFor}'s fallback, so the info is logged once */
	private readonly baseFallbacksLogged = new Set<string>();
	/** installed package versions for `versionSelection: 'system'`, read once from R (see {@link warmInstalledVersions}) */
	private installedVersions:        ReadonlyMap<BrandedNamespace, string> | undefined;
	/** guards the one-time async warm-up of {@link installedVersions} */
	private installedVersionsPromise: Promise<void> | undefined;

	/** invalidate the assembled source list and derived caches (after a source or config change) */
	private resetAssembled(): void {
		this.sources = undefined;
		this.sourcesKey = undefined;
		this.exportsByName = new Map();
	}

	public constructor(...sources: SigDbSource[]) {
		super();
		this.extraSources = sources;
	}

	/**
	 * Dynamically add signature sources after construction (opened instances, plain `.sigs.ndjson`, or `.br`/
	 * manifest paths). Added sources take precedence over the bundled default, so they can override or extend it.
	 */
	public addSource(...sources: readonly SigDbSource[]): void {
		this.extraSources.push(...sources);
		this.resetAssembled();   // invalidate the caches so the next resolve picks the new sources up
	}

	public process(ctx: FlowrAnalyzerContext): void {
		this.resetAssembled();   // reload on (re)registration so config/source changes take effect (shared bundles are reused)
		this.analyzerCtx = ctx;
		if(isSigDbEnabled(ctx.config)) {
			const budgetMb = ctx.config.solver.sigdb.blobCacheBudgetMb;
			if(budgetMb !== undefined) {
				setBlobCacheBudget(budgetMb * 1024 * 1024);
			}
			ctx.deps.addLazyResolver((name, existing) => this.resolve(name, existing));
			if(ctx.config.solver.sigdb.warmInBackground) {
				this.startBackgroundWarm();
			}
			if(ctx.config.solver.sigdb.autoSync && !SecureMode.isEnabled()) {
				this.startBackgroundSync(ctx);
			}
			if(ctx.config.solver.sigdb.versionSelection === VersionSelection.System) {
				this.warmInstalledVersions();
			}
		}
	}

	private syncPromise: Promise<void> | undefined;

	/**
	 * Opt-in (`solver.sigdb.autoSync`) startup re-sync: if the committed `sigdb.remote.json` link file lists shards
	 * whose cached copies are missing or hash-mismatched, this downloads and mounts them in the background.
	 */
	private startBackgroundSync(ctx: FlowrAnalyzerContext): void {
		if(this.syncPromise !== undefined) {
			return;
		}
		this.syncPromise = (async() => {
			// dynamic import: sigdb-download pulls in node http/https, keep it off the hot load path
			const dl = await import('../../sigdb/sigdb-download');
			if(!dl.sigDbNeedsSync()) {
				return;
			}
			sigDbLog.info('sigdb: the committed link file names shards missing from the cache, syncing them in the background');
			const { tag, files, downloaded, stale } = await dl.downloadFullSigDb({
				repo:       ctx.config.solver.sigdb.downloadRepo,
				onProgress: msg => sigDbLog.info(`sigdb sync: ${msg}`)
			});
			const manifests = files.filter(f => dl.isManifestFile(f));
			for(const manifest of manifests) {
				await ctx.deps.addDatabaseSource(manifest);
			}
			sigDbLog.info(`sigdb sync: ${tag} ready (${downloaded.length} file(s) fetched, ${manifests.length} manifest(s) mounted${stale.length > 0 ? `, ${stale.length} older bundle(s) still cached` : ''})`);
		})().catch((e: unknown) => {
			sigDbLog.warn(`background sigdb sync failed, analyzing with the signatures already cached: ${(e as Error).message}`);
		});
	}

	private warmPromise: Promise<void> | undefined;

	/**
	 * Warm the hot shards (base + most-downloaded packages) of any sharded source in a background task, so the
	 * first `library()` lookup no longer blocks on decompression. Idempotent.
	 */
	private startBackgroundWarm(): void {
		if(this.warmPromise !== undefined) {
			return;
		}
		this.warmPromise = (async() => {
			for(const src of this.loadSources()) {
				if(src instanceof SigDatabaseSet) {
					await src.preloadShards(s => s.tier === 'current' && s.shard !== 'rest');
				}
			}
		})().catch((e: unknown) => {
			sigDbLog.warn(`background sigdb warm failed: ${(e as Error).message}`);
		});
	}

	/**
	 * Read the system's installed package versions once (for `versionSelection: 'system'`), off the hot path; only an
	 * R-backed parser exposes `installedPackageVersions`, so a tree-sitter parser falls back to `newest` (see {@link resolve}). Idempotent; failures leave the map empty (same fallback).
	 */
	private warmInstalledVersions(): void {
		if(this.installedVersionsPromise !== undefined || this.installedVersions !== undefined) {
			return;
		}
		const info = this.analyzerCtx?.analyzer?.parserInformation();
		if(!info || !('installedPackageVersions' in info) || typeof info.installedPackageVersions !== 'function') {
			return;   // no R available: system selection falls back to newest
		}
		this.installedVersionsPromise = info.installedPackageVersions()
			.then(versions => {
				this.installedVersions = versions;
			})
			.catch((e: unknown) => {
				this.installedVersions = new Map();
				sigDbLog.warn(`sigdb: could not read installed package versions for system version selection, falling back to newest: ${(e as Error).message}`);
			});
	}

	/** Mount the databases up front instead of on the first library load (see `solver.sigdb.eagerlyLoad`). */
	public override preloadDatabasesSync(): void {
		this.loadSources();
	}

	/** whether any loaded source carries a versioned base-R package (so base namespaces can be attached eagerly) */
	public override providesBaseRPackages(): boolean {
		const base = baseRPackages();
		return this.loadSources().some(src => base.some(p => src.has(p) && src.isBaseR(p)));
	}

	public override signatureSources(config?: FlowrConfig): readonly PackageSignatureSource[] {
		return this.loadSources(config);
	}

	public override loadedDatabases(): SigDbLoadedInfo[] {
		return this.loadSources().map(describeLoadedDatabase);
	}

	public override hasLoadedDatabase(): boolean {
		return this.loadSources().length > 0;
	}

	/**
	 * Packages in the loaded sources exporting `name`, self-package excluded, most downloaded first (so picking
	 * the first is the package a script most likely means); backed by the per-source memo in {@link exportOwnersBySource}, filtered here rather than there so the memo stays analyzer-independent.
	 */
	public override packagesExporting(name: BrandedIdentifier): readonly BrandedNamespace[] {
		if(!isSigDbEnabled(this.analyzerCtx?.config)) {
			return [];
		}
		const cached = this.exportsByName.get(name);
		if(cached !== undefined) {
			return cached;
		}
		/* the historical bundle is not asked: a name is hinted so a `library()` can be added for it, and a package
		   only that bundle carries is one nothing can attach today */
		const sources = this.loadSources().filter(s => describeLoadedDatabase(s).scope !== 'history');
		const owners = uniqueArray(sources.flatMap(src => exportOwners(src, name))).filter(pkg => !this.isSelfPackage(pkg));
		// each source's list is already sorted; a merge of several needs one more pass to be globally ordered
		if(owners.length > 1 && sources.length > 1) {
			/* the comparator runs O(n log n) times, so each package is counted once up front */
			const downloads = new Map(owners.map(pkg =>
				[pkg, sources.reduce((m, s) => Math.max(m, s.has(pkg) ? s.downloads(pkg) : 0), 0)]));
			owners.sort((a, b) => (downloads.get(b) as number) - (downloads.get(a) as number) || compareByCodeUnit(a, b));
		}
		this.exportsByName.set(name, owners);
		return owners;
	}

	/**
	 * The raw sources in priority order: explicit constructor sources, `$FLOWR_SIGDB`, then every bundled database
	 * discovered in the data dirs (see {@link defaultSigDbPaths}), skipped when `$FLOWR_DISABLE_DEFAULT_SIGDB` is set; explicit sources are always honored.
	 */
	private rawSources(config?: FlowrConfig): SigDbSource[] {
		const sources = [...this.extraSources, ...envSources()];
		const disableBundled = typeof process !== 'undefined' && process.env?.FLOWR_DISABLE_DEFAULT_SIGDB;
		if(!disableBundled) {
			// `additionalPaths` from the config are prioritized
			const extra = (config ?? this.analyzerCtx?.config)?.solver.sigdb.additionalPaths ?? [];
			sources.push(...defaultSigDbPaths(extra));
			sources.push(...extra.filter(p => DatabaseFilePattern.test(p)));
		}
		return sources;
	}

	/** synchronously openable sources (instances + plain `.sigs.ndjson`); `.br`/manifests are added by {@link preload}. */
	private loadSources(config?: FlowrConfig): PackageSignatureSource[] {
		const cfg = config ?? this.analyzerCtx?.config;
		// `solver.sigdb.enabled: false` disables the database for this analyzer only: drop any loaded sources so it
		// frees memory and every consumer (resolve, base-R link, queries) sees nothing; other analyzers are untouched.
		// An absent config is the pre-analysis query path (default enabled), so only an explicit `false` disables.
		if(cfg !== undefined && !isSigDbEnabled(cfg)) {
			if(this.sources !== undefined) {
				this.resetAssembled();
			}
			return [];
		}
		// a query may run before an analysis has set `analyzerCtx`, memoizing sources without the config's
		// `additionalPaths`; re-key on them so the config-aware call rebuilds rather than reusing the stale set
		const key = (cfg?.solver.sigdb.additionalPaths ?? []).join('\0');
		if(this.sources === undefined || this.sourcesKey !== key) {
			this.sourcesKey = key;
			this.sources = this.rawSources(config)
				.map(s => this.loadSync(s))
				.filter((s): s is PackageSignatureSource => s !== undefined);
		}
		return this.sources;
	}

	private loadSync(source: SigDbSource): PackageSignatureSource | undefined {
		if(typeof source !== 'string') {
			return source;
		}
		try {
			const opened = getSharedSigSourceSync(source);
			if(opened === undefined) {
				sigDbLog.warn(`sigdb source ${source} needs preload() (only plain ${SigDbExt} files and manifests open synchronously)`);
			}
			return opened;
		} catch(e) {
			SigDbIssues.report(`can not load ${source}: ${(e as Error).message}`);
		}
		return undefined;
	}

	/**
	 * Open every source, including compressed bundles (`.br`/`.zst`/`.gz`) and manifests (`*.manifest.json`).
	 * Call once at the analyzer boundary so resolution can fall through to them.
	 */
	public async preload(): Promise<void> {
		for(const source of this.rawSources()) {
			if(typeof source !== 'string') {
				continue;
			}
			try {
				await getSharedSigSource(source);
			} catch(e) {
				SigDbIssues.report(`can not load ${source}: ${(e as Error).message}`);
			}
		}
		this.resetAssembled();
	}

	public override async addDatabaseSource(source: string): Promise<void> {
		this.addSource(source);
		await this.preload();
	}

	/** Whether the given name is the analyzed project itself (so we must not shadow its own definitions). */
	private isSelfPackage(name: BrandedNamespace): boolean {
		const desc = this.analyzerCtx?.files.getFilesByRole(FileRole.Description) ?? [];
		return desc.some(d => d.packageName() === name);
	}

	/**
	 * For a base package, the newest core version `<=` the assumed R version (see {@link FlowrAnalyzerContext.resolvedRVersion}).
	 * If the assumed version predates every recorded core release, the closest supported (earliest) one is used and logged once as info.
	 */
	private baseVersionFor(src: PackageSignatureSource, name: BrandedNamespace): string | undefined {
		const versions = src.coreVersions(name);
		if(!versions || versions.length === 0) {
			return undefined;
		}
		const target = this.analyzerCtx?.resolvedRVersion ?? resolveAssumedRVersion(undefined);
		// versions are ascending; keep the newest core release <= target
		let chosen = versions.findLast(v => RVersion.compare(v.str, target) <= 0);
		if(chosen === undefined) {
			// the assumed R version is older than the earliest recorded core release: fall back to the closest one
			chosen = versions[0];
			const key = `${name}@${target}`;
			if(!this.baseFallbacksLogged.has(key)) {
				this.baseFallbacksLogged.add(key);
				sigDbLog.info(`Assumed R version ${target} predates the earliest recorded core release of ${name}; falling back to the closest supported version ${chosen.str}.`);
			}
		}
		return chosen.str;
	}

	private resolve(name: BrandedNamespace, existing?: Package): Package | undefined {
		if(this.isSelfPackage(name)) {
			return undefined;
		}
		const sigdb = this.analyzerCtx?.config.solver.sigdb;
		const override = Record.get(sigdb?.versionOverrides, name);
		const selection = sigdb?.versionSelection ?? VersionSelection.Newest;
		const range = existing?.derivedRange;
		const sources = this.loadSources().filter(s => s.has(name));
		if(override === undefined && sources[0]?.isBaseR(name) === false) {
			const info = this.selectAcross(sources.filter(s => !s.isBaseR(name)), name, range, selection);
			if(info) {
				return this.toResolvedPackage(name, info);
			}
		}
		let fallback: LibraryExports | undefined;
		for(const src of sources) {
			// base R always resolves against the assumed R version, independent of override/selection
			if(src.isBaseR(name)) {
				const info = src.lookup(name, this.baseVersionFor(src, name)) ?? src.lookup(name);
				if(info && (range === undefined || RRange.satisfies(info.version, range))) {
					return this.toResolvedPackage(name, info);
				}
				fallback ??= info;
				continue;
			}
			// a per-package override wins over both the constraint and the newest/oldest/system policy
			if(override !== undefined) {
				// asked for a version it lacks, a source may answer with its newest
				const info = src.hasVersion(name, override) ? src.lookup(name, override) : undefined;
				if(info) {
					return this.toResolvedPackage(name, info);
				}
				fallback ??= src.lookup(name);
				continue;
			}
			const info = this.newestSatisfying(src, name, range);
			if(info) {
				return this.toResolvedPackage(name, info);
			}
			fallback ??= src.lookup(name);   // only a version outside the constraint is stored; keep it as a last resort
		}
		if(fallback !== undefined) {
			const constraint = override !== undefined ? `override ${override}` : (range?.raw ?? 'a version');
			sigDbLog.warn(`project constrains ${name} to ${constraint} but the signature database only has ${fallback.version}; analyzing with ${fallback.version}`);
			return this.toResolvedPackage(name, fallback);
		}
		return undefined;
	}

	/**
	 * The version a {@link VersionSelection} other than `newest` asks for, whichever source has it: the older releases are
	 * usually in another database (`history`) than the current one. `undefined` leaves the choice to {@link newestSatisfying}.
	 */
	private selectAcross(sources: readonly PackageSignatureSource[], name: BrandedNamespace, range: Range | undefined, selection: VersionSelection): LibraryExports | undefined {
		if(selection === VersionSelection.System) {
			// the version that actually runs on this system (even if outside the declared constraint), if it is installed and known
			const installed = this.installedVersions?.get(name);
			return installed === undefined ? undefined : sources.find(s => s.hasVersion(name, installed))?.lookup(name, installed);
		} else if(selection === VersionSelection.Oldest) {
			return sources.map(s => this.oldestSatisfying(s, name, range)).filter(isNotUndefined)
				.reduce<LibraryExports | undefined>((a, b) => a !== undefined && RVersion.compare(a.version, b.version) <= 0 ? a : b, undefined);
		}
		return undefined;
	}

	/**
	 * Newest version satisfying the constraint. Fast path: prefer the source's latest (no history decompression for
	 * the common `>=` case); only when that fails to satisfy, enumerate stored versions and pick the highest match (e.g. an upper-bound or exact-old pin).
	 */
	private newestSatisfying(src: PackageSignatureSource, name: BrandedNamespace, range: Range | undefined): LibraryExports | undefined {
		const pinned = range ? minVersion(range)?.version : undefined;
		const info = src.lookup(name, pinned) ?? src.lookup(name);
		if(info && (range === undefined || RRange.satisfies(info.version, range))) {
			return info;
		}
		if(range === undefined) {
			return undefined;
		}
		const satisfying = availableVersionEntries(src, name).findLast(e => RRange.satisfies(e.version, range))?.version;
		return satisfying === undefined ? undefined : src.lookup(name, satisfying);
	}

	/** Lowest stored version satisfying the constraint (using the store's actual R-form version strings). */
	private oldestSatisfying(src: PackageSignatureSource, name: BrandedNamespace, range: Range | undefined): LibraryExports | undefined {
		// versions are ascending, so the first satisfying one is the oldest
		const satisfying = availableVersionEntries(src, name).find(e => range === undefined || RRange.satisfies(e.version, range))?.version;
		return satisfying === undefined ? undefined : src.lookup(name, satisfying);
	}

	/** build the resolved {@link Package} (namespace + version) from a source's export view */
	private toResolvedPackage(name: BrandedNamespace, info: LibraryExports): Package {
		return packageFromExports(name, info, this.analyzerCtx?.env.statedFor(name)?.keys());
	}
}

/**
 * The resolved {@link Package} (namespace and version) of a source's export view. What the configuration states
 * for the package (`stated`) is part of its interface, even where the source misses it.
 */
export function packageFromExports(name: BrandedNamespace, info: Pick<LibraryExports, 'exported' | 's4Classes' | 'version' | 'reexports'>, stated?: Iterable<unknown>): Package {
	/* a source that records no re-exports lacks them altogether, so R's own answer for the package stands in */
	const reexports = info.reexports ?? knownReexports(name);
	const exported = uniqueArray([...info.exported, ...reexports?.keys() ?? [], ...[...stated ?? []].map(String)]);
	const namespaceInfo: NamespaceInfo = {
		exportedSymbols:      exported,
		exportedS4Methods:    [],
		/* the database derives these from the very `exportClasses()` directives the field stands for */
		exportedS4Classes:    info.s4Classes.slice(),
		exportS3Generics:     reconstructS3Generics(exported),
		exportedPatterns:     [],
		/* a re-export is an `importFrom()` of the name the package exports */
		importedPackages:     reexportImports(reexports),
		loadsWithSideEffects: false,
		callable:             exported
	};
	/* a source may know the exports without knowing which release they are from, and then the package
	   carries no version rather than a made-up one */
	return new Package({ name, namespaceInfo, resolvedVersion: info.version || undefined });
}

/** the re-exports R reports for `pkg`, see {@link RReexports} */
function knownReexports(pkg: BrandedNamespace): ReadonlyMap<BrandedIdentifier, BrandedNamespace> | undefined {
	const known = Record.get(Reexports, pkg);
	return known === undefined ? undefined : new Map(Object.entries(known.reexports));
}

/** the `importFrom(origin, names)` directives behind a source's re-exports, grouped by origin */
function reexportImports(reexports: ReadonlyMap<BrandedIdentifier, BrandedNamespace> | undefined): Map<BrandedNamespace, BrandedIdentifier[]> {
	return new Map(Map.groupBy(reexports ?? [], ([, origin]) => origin).entries().map(([origin, fns]) => [origin, fns.map(([fn]) => fn)]));
}
