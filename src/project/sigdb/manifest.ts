/**
 * The sharded-database manifest format (shard/dictionary descriptors that route a set of shard files as one
 * database), reading/writing it, and discovering the bundled manifests/bundles on flowR's search path. Split
 * out of `../sigdb` as pure format + filesystem discovery, with no dependency on the reader/writer classes.
 */
import fs from 'fs';
import { compareByCodeUnit } from '../../util/text/strings';
import path from 'path';
import { SigDbExt, type SigDbPkgMetaIndex, type SigDbShard, type SigDbTier } from './schema';
import type { ByteRange, SigDbIndexWire, SigShardIndexWire } from './index-format';
import { CompressedExtPattern, compressedExtOf, decompressSyncFor, readableExtsPreferred, stripCompressedExt, writeCodecs } from './codec';
import { isUnpackedCopy, resolveSources, sigDbCacheDir } from './decompress';
import { SigDbIssues } from './issues';
import { CacheScope, GlobalCaches } from '../../util/global-caches';
import { uniqueArrayMerge } from '../../util/collections/arrays';

export const SigDbManifestMagic = 'flowr-sigdb-manifest';
export const SigDbManifestSchema = 2;

/** shared-dictionary descriptor in a {@link SigDbManifest}: where it lives and how to seek/verify it */
export interface SigDbDictRef { id: string; path: string; hash: string; range: ByteRange; byteCount: number; strings: number }

/** one shard within a {@link SigDbManifest} */
export interface SigDbShardRef {
	/** stable id, e.g. `current-top` */
	id:       string;
	tier:     SigDbTier;
	shard?:   SigDbShard;
	topN?:    number;
	/** path to the shard's `.sigs.ndjson` (relative to the manifest); the `.br` alongside is used when only it ships */
	path:     string;
	hash:     string;
	packages: number;
	versions: number;
	/** id of the shared dictionary this shard's blobs reindex into (see {@link SigDbManifest.dicts}) */
	dict?:    string;
	/**
	 * the shard's compact index embedded in the manifest (without its own `meta`/`d` -- those are shared). A
	 * reader routes and seeks from the manifest alone, needing only the `.br` files (no `.idx` sidecars).
	 */
	idx?:     SigDbIndexWire | SigShardIndexWire;
}

/** a set of shard files (and shared dictionaries) plus the routing needed to read them as one database */
export interface SigDbManifest {
	format:    string;
	schema:    number;
	date:      string;
	generated: number;
	cranBase?: string;
	/** package metadata, hoisted here once and shared by every shard (they hold overlapping package sets) */
	meta?:     SigDbPkgMetaIndex;
	/** shared string dictionaries; a shard references one by id (they are stored once, not per shard) */
	dicts?:    SigDbDictRef[];
	shards:    SigDbShardRef[];
}

/** write a {@link SigDbManifest} (compact JSON) plus a compressed copy per available codec (`.br` always, `.zst` when supported) beside it */
export function writeManifest(file: string, manifest: SigDbManifest): void {
	fs.mkdirSync(path.dirname(path.resolve(file)), { recursive: true });
	const json = JSON.stringify(manifest);
	fs.writeFileSync(file, json);
	for(const spec of writeCodecs()) {
		fs.writeFileSync(`${file}${spec.ext}`, spec.compressSync(json, { level: 11, sizeHint: json.length }));
	}
}

/** how cheap a file is to read (lower is better); one we cannot decompress here sorts last */
function codecRank(file: string): number {
	const ext = compressedExtOf(file);
	if(ext === undefined) {
		return -1;
	}
	const preferred = readableExtsPreferred().indexOf(ext);
	return preferred < 0 ? Number.MAX_SAFE_INTEGER : preferred;
}

/** read a manifest file (transparently decompressing a `.br`/`.zst`/`.gz`) */
export function readManifestFile(manifestFile: string): SigDbManifest {
	return readManifest(manifestFile, text => JSON.parse(text) as SigDbManifest);
}

/** What `read` makes of the text of the manifest, or of another copy of it if it is damaged. */
function readManifest<T>(manifestFile: string, read: (text: string) => T): T {
	const given = path.resolve(manifestFile);
	return SigDbIssues.firstIntact(uniqueArrayMerge([given], resolveSources(path.dirname(given), stripCompressedExt(path.basename(given)))), file => {
		const raw = fs.readFileSync(file);
		return read((compressedExtOf(file) ? decompressSyncFor(file, raw) : raw).toString('utf8'));
	});
}

/**
 * The `date` of a manifest without parsing the rest of it, whose `meta` is megabytes of packages.
 * Falls back to a full parse if the date is not where we expect it.
 */
export function readManifestDate(manifestFile: string): string | undefined {
	return readManifest(manifestFile, text => /"date"\s*:\s*"([^"]*)"/.exec(text.slice(0, 4096))?.[1]
		?? (JSON.parse(text) as SigDbManifest).date);
}

/** breadth/temporal scope of a bundled sigdb: base R only, `current` (latest CRAN + base R), or the `full` history */
export type SigDbScope = 'base' | SigDbTier;
/** richest first: a container shipping the full set uses it, else the slim `current`, else the `base` floor */
const SigDbScopeOrder: readonly SigDbScope[] = ['full', 'current', 'base'];
/** layouts a bundled sigdb may sit in, relative to a search root -- the root itself (e.g. a `$FLOWR_SIGDB_DIR` data mount), then the dev `src`, build `dist`, and data-dir layouts */
const SigDbSubDirs = ['', 'data/sigdb', 'src/data/sigdb', 'dist/src/data/sigdb'];

/** a `<scope>.manifest.json`, in any of the codecs we can read */
export const ManifestFilePattern = new RegExp(`\\.manifest\\.json${CompressedExtPattern}$`);
/** a `<name>.sigs.ndjson` bundle, in any of the codecs we can read */
const BundleFilePattern = new RegExp(`${SigDbExt.replace(/\./g, '\\.')}${CompressedExtPattern}$`);

/** the bundle directories in the cache, the most recently synced first (it takes precedence) */
export function sigDbBundleDirs(watched?: [string, number][]): string[] {
	if(typeof fs?.readdirSync !== 'function') {
		return [];
	}
	try {
		const bundles = path.join(sigDbCacheDir(undefined, false), 'bundles');
		const mtimeMs = fs.statSync(bundles).mtimeMs;
		/* a bundle of every release synced so far stays in the cache, and the first one found wins: the most recently
		   synced comes first, or an update to a release that happens to sort before the old one would be ignored */
		const dirs = fs.readdirSync(bundles, { withFileTypes: true })
			.filter(e => e.isDirectory())
			.map(e => {
				const dir = path.join(bundles, e.name);
				return { dir, mtimeMs: fs.statSync(dir).mtimeMs };
			})
			.sort((a, b) => b.mtimeMs - a.mtimeMs)
			.map(e => e.dir);
		watched?.push([bundles, mtimeMs]);   // a bundle directory appearing here has to be picked up too
		return dirs;
	} catch{
		return [];
	}
}

/** roots to search for a bundled sigdb: this module and `$FLOWR_SIGDB_DIR` (path-delimiter separated) */
function sigDbSearchRoots(extra?: readonly string[]): string[] {
	const roots = [...(extra ?? [])];
	const env = typeof process !== 'undefined' ? process.env?.FLOWR_SIGDB_DIR : undefined;
	if(env) {
		roots.push(...env.split(path.delimiter).filter(Boolean));
	}
	if(typeof __dirname !== 'undefined') {
		roots.push(__dirname);
	}
	return roots;
}

/**
 * Location of a bundled sigdb **manifest**, found by walking up from several roots (this module,
 * `$FLOWR_SIGDB_DIR`) across the dev (`src`), build (`dist`), and data-mount
 * layouts. With no `scope` it returns the richest available (`full` &gt; `current` &gt; `base`), so a
 * container that ships the full set uses it automatically while a plain npm install falls back to the
 * bundled `base`. Node only (needs `fs`); pass `searchRoots` to override where it looks.
 */
export function defaultSigDbPath(scope?: SigDbScope, searchRoots?: readonly string[]): string | undefined {
	if(typeof fs?.existsSync !== 'function') {
		return undefined;
	}
	const scopes = scope ? [scope] : SigDbScopeOrder;
	function probe(dir: string): string | undefined {
		for(const sub of SigDbSubDirs) {
			for(const s of scopes) {
				for(const suffix of ['', ...readableExtsPreferred()]) {
					const candidate = path.join(dir, sub, `${s}.manifest.json${suffix}`);
					if(fs.existsSync(candidate)) {
						return candidate;
					}
				}
			}
		}
		return undefined;
	}
	for(const root of sigDbSearchRoots(searchRoots)) {
		for(let dir = root, i = 0; i < 10; i++) {
			const hit = probe(dir);
			if(hit !== undefined) {
				return hit;
			}
			const parent = path.dirname(dir);
			if(parent === dir) {
				break;
			}
			dir = parent;
		}
	}
	for(const bundle of sigDbBundleDirs()) {
		const hit = probe(bundle);
		if(hit !== undefined) {
			return hit;
		}
	}
	return undefined;
}

/**
 * Memo for {@link defaultSigDbPaths}, keyed by the resolved search roots. The scan costs ~70 `readdirSync` calls
 * to answer with a handful of paths and an analyzer asks for it once on construction, so a per-analyzer run
 * repeats it for nothing. Kept honest by remembering the modification time of every directory the scan read: a
 * bundle dropped next to the shipped ones bumps that directory and the next call rescans.
 */
const defaultSigDbPathsMemo = GlobalCaches.map<string, { paths: readonly string[], watched: readonly (readonly [string, number])[] }>('default-sigdb-paths', CacheScope.Process, 64);

/** Whether every directory the memoized scan read still carries the modification time it had back then */
function memoizedScanStillCurrent(watched: readonly (readonly [string, number])[]): boolean {
	for(const [dir, mtimeMs] of watched) {
		try {
			if(fs.statSync(dir).mtimeMs !== mtimeMs) {
				return false;
			}
		} catch{
			return false;   // the directory went away
		}
	}
	return true;
}

/**
 * Every distinct sigdb bundle discoverable in the search dirs (see {@link defaultSigDbPath}) -- not just the
 * richest scope. So dropping an extra bundle next to the shipped default (a downloaded full-history
 * `full.manifest.json.br`, a custom `*.manifest.json`, or a standalone `*.sigs.ndjson`) makes flowR mount it
 * automatically. Manifests come first, those of an earlier search root first (so `$FLOWR_SIGDB_DIR` overrides
 * what ships with flowR), then scope-named leading, richest scope first, then standalone bundles; the
 * shard and dictionary files a manifest already owns are skipped. Deduped by filename, first search location wins.
 */
export function defaultSigDbPaths(searchRoots?: readonly string[]): string[] {
	if(typeof fs?.readdirSync !== 'function') {
		return [];
	}
	const roots = sigDbSearchRoots(searchRoots);
	const memoKey = roots.join('\0');
	const memoized = defaultSigDbPathsMemo.get(memoKey);
	if(memoized !== undefined && memoizedScanStillCurrent(memoized.watched)) {
		return [...memoized.paths];
	}
	/** every directory the scan below read, with its modification time taken _before_ the read so a concurrent write invalidates rather than sticks */
	const watched: [string, number][] = [];
	const manifests = new Map<string, string>();    // `<name>.manifest.json` (ignoring compression ext) -> first-found path
	const standalones = new Map<string, string>();   // `<name>.sigs.ndjson` (ignoring compression ext) -> first-found path
	const foundIn = new Map<string, string>();       // where a key was first found, to only compare codecs within one directory
	/* the search root a key was first found under: a root asked for (`$FLOWR_SIGDB_DIR`) comes before the shipped bundles */
	const rootOf = new Map<string, number>();
	let root = 0;
	/** keeps the first location, but picks the cheapest readable codec among the copies that location offers */
	function keep(into: Map<string, string>, key: string, file: string, dir: string): void {
		const previous = into.get(key);
		if(previous === undefined) {
			into.set(key, file);
			foundIn.set(key, dir);
			rootOf.set(key, root);
		} else if(foundIn.get(key) === dir && codecRank(file) < codecRank(previous)) {
			into.set(key, file);
		}
	}
	function scanDir(base: string): void {
		for(const sub of SigDbSubDirs) {
			const dir = path.join(base, sub);
			let entries: string[];
			try {
				const mtimeMs = fs.statSync(dir).mtimeMs;
				entries = fs.readdirSync(dir);
				watched.push([dir, mtimeMs]);
			} catch{
				continue;   // directory does not exist on this root
			}
			for(const file of entries) {
				if(ManifestFilePattern.test(file)) {
					keep(manifests, stripCompressedExt(file), path.join(dir, file), dir);
				} else if(BundleFilePattern.test(file) && !file.includes('.dict' + SigDbExt) && !isUnpackedCopy(dir, file)) {
					keep(standalones, stripCompressedExt(file), path.join(dir, file), dir);
				}
			}
		}
	}
	for(const start of roots) {
		for(let dir = start, i = 0; i < 10; i++) {
			scanDir(dir);
			const parent = path.dirname(dir);
			if(parent === dir) {
				break;
			}
			dir = parent;
		}
		root++;
	}
	for(const bundle of sigDbBundleDirs(watched)) {
		scanDir(bundle);
	}
	// a standalone bundle is a `.sigs.ndjson` that is not a shard of a discovered manifest (`<manifest>.<shard>...`)
	const prefixes = [...manifests.keys()].map(k => k.replace(/\.manifest\.json$/, ''));
	function isShard(name: string): boolean {
		const base = name.endsWith(SigDbExt) ? name.slice(0, -SigDbExt.length) : name;
		return prefixes.some(p => base === p || base.startsWith(p + '.'));
	}
	function scopeRank(name: string): number {
		const scope = SigDbScopeOrder.indexOf(name.replace(/\.manifest\.json$/, '') as SigDbScope);
		return scope === -1 ? SigDbScopeOrder.length : scope;   // custom bundles sort after the known scopes
	}
	const orderedManifests = [...manifests.entries()]
		.sort((a, b) => (rootOf.get(a[0]) ?? 0) - (rootOf.get(b[0]) ?? 0) || scopeRank(a[0]) - scopeRank(b[0]) || compareByCodeUnit(a[0], b[0])).map(([, p]) => p);
	const bundles = standalones.entries().filter(([name]) => !isShard(name)).map(([, p]) => p);
	const paths = [...orderedManifests, ...bundles];
	defaultSigDbPathsMemo.set(memoKey, { paths, watched });
	return [...paths];
}
