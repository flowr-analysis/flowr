/**
 * On-disk (de)compression + the hash-keyed decompress cache: turn a `.br`/`.zst`/`.gz` bundle into a seekable
 * plain `.sigs.ndjson` (materialized once, reused on later startups), read a bundle's header cheaply, and resolve
 * the cache directory. Split out of `../sigdb` so the reader there only consumes plain, seekable files. The codec
 * is detected by extension (see `./codec`), so existing `.br` and new `.zst` bundles read transparently.
 */
import fs from 'fs';
import os from 'os';
import { randomBytes } from 'crypto';
import path from 'path';
import readline from 'readline';
import { pipeline } from 'stream/promises';
import { pipeline as pipelineSync, type Readable } from 'stream';
import { SigDbExt, type SigDbContent } from './schema';
import { encodeIndex, readSigDbIndex, type SigDbIndex } from './index-format';
import { Hash53 } from '../../util/hash';
import { createDecompressFor, decompressSyncFor, isCompressedExt, readableExtsPreferred } from './codec';
import { joinUntrustedSegment } from '../../util/files';
import { nonEmpty } from '../../util/objects';
import { log } from '../../util/log';

/** whether a bundle path is a compressed (`.br`/`.zst`/`.gz`) source that must be decompressed to be seekable */
export const isCompressed = (f: string): boolean => isCompressedExt(f);

/** read and parse the header (line 1) from a buffer/string of NDJSON */
export function parseHeader(text: string): Record<string, unknown> | undefined {
	const nl = text.indexOf('\n');
	try {
		return JSON.parse(nl >= 0 ? text.slice(0, nl) : text) as Record<string, unknown>;
	} catch{
		return undefined;
	}
}

function decompressStream(file: string): Readable {
	/* unlike with `pipe`, the file is closed if it can not be decompressed, the error of which the reader gets */
	return pipelineSync(fs.createReadStream(file), createDecompressFor(file), () => {});
}

/** a readable stream of the bundle's plain NDJSON, transparently decompressing `.gz`/`.br`/`.zst` inputs */
export function sigDbStream(file: string): Readable {
	return isCompressed(file) ? decompressStream(file) : fs.createReadStream(file);
}

/**
 * Resolve a manifest-relative file to the best source this runtime can read: a plain (already seekable) file
 * if present, else the most-preferred compressed variant that exists AND is decompressible here -- `.zst` first
 * when this Node supports zstd, otherwise `.br` (then `.gz`). A `.zst` is never returned on a Node without zstd
 * (it could not be decompressed), so `.br`-only bundles read on any Node. Falls back to the plain path.
 */
export function resolveSource(baseDir: string, relPath: string): string {
	return resolveSources(baseDir, relPath)[0];
}

/** Like {@link resolveSource}, but with every copy this runtime can read, the best one first. */
export function resolveSources(baseDir: string, relPath: string): readonly string[] {
	const plain = path.resolve(baseDir, relPath);
	return nonEmpty([plain, ...readableExtsPreferred().map(ext => `${plain}${ext}`)].filter(f => fs.existsSync(f))) ?? [plain];
}

/**
 * Directory for decompressed, hash-keyed caches. Honours `$FLOWR_SIGDB_CACHE` / `$FLOWR_CACHE_DIR`, then the
 * platform cache home (`$XDG_CACHE_HOME` on Linux, `%LOCALAPPDATA%` on Windows), then `~/.cache/flowr`, falling
 * back to the OS temp dir (so it works in a read-only Docker image where only `/tmp` is writable -- mount a
 * volume at the cache dir to persist it).
 */
export function sigDbCacheDir(override?: string, create = true): string {
	const base = override
		?? process.env.FLOWR_SIGDB_CACHE ?? process.env.FLOWR_CACHE_DIR
		?? (process.env.XDG_CACHE_HOME ? path.join(process.env.XDG_CACHE_HOME, 'flowr') : undefined)
		?? (process.env.LOCALAPPDATA ? path.join(process.env.LOCALAPPDATA, 'flowr', 'cache') : undefined)
		?? path.join(os.homedir?.() || os.tmpdir(), '.cache', 'flowr');
	const dir = path.join(base, 'sigdb');
	const tmp = path.join(os.tmpdir(), `flowr-sigdb-cache-${process.getuid?.() ?? os.userInfo().username}`);
	if(isWritableDir(dir, create) || !(create || fs.existsSync(tmp))) {
		return dir;
	}
	if(create) {
		fs.mkdirSync(tmp, { recursive: true, mode: 0o700 });
	}
	return tmp;
}

function isWritableDir(dir: string, create: boolean): boolean {
	try {
		if(create) {
			fs.mkdirSync(dir, { recursive: true });
		}
		fs.accessSync(dir, fs.constants.W_OK);
		return true;
	} catch{
		return false;
	}
}

/** a temp path next to `target`, unique even across containers sharing a volume */
export const uniqueTempPath = (target: string, ext: string): string => `${target}.${process.pid}-${randomBytes(6).toString('hex')}.${ext}`;

/**
 * Moves the finished `tmp` to `target`. Another process writing the same content (the names are keyed by it) may have put it
 * there first, and Windows does not let a rename replace a file that is open, so a target of the same size is taken as it is.
 */
export function moveIntoPlace(tmp: string, target: string): void {
	try {
		fs.renameSync(tmp, target);
	} catch(e) {
		if(!fs.existsSync(target) || fs.statSync(target).size !== fs.statSync(tmp).size) {
			throw e;
		}
		fs.rmSync(tmp, { force: true });
	}
}

/** read the (small) header line of a possibly-compressed bundle without decompressing the whole thing */
export async function readHeaderOf(source: string): Promise<Record<string, unknown> | undefined> {
	if(!isCompressed(source)) {
		const fd = fs.openSync(source, 'r');
		try {
			const buf = Buffer.allocUnsafe(65536);
			const n = fs.readSync(fd, buf, 0, buf.length, 0);
			return parseHeader(buf.toString('utf8', 0, n));
		} finally {
			fs.closeSync(fd);
		}
	}
	const input = decompressStream(source);
	const rl = readline.createInterface({ input, crlfDelay: Infinity });
	try {
		const line = (await rl[Symbol.asyncIterator]().next()).value;   // just the first line (the header)
		return line !== undefined ? JSON.parse(line) as Record<string, unknown> : undefined;
	} finally {
		rl.close();
		input.destroy();
	}
}

/** where an index for a decompressed source comes from -- a caller-supplied one (e.g. a manifest) or the sibling `.idx` */
export interface EnsureOptions {
	cacheDir?:  string;
	hash?:      string;
	index?:     SigDbIndex;
	/** the source is not a seekable bundle (e.g. a shared dictionary file) -- decompress only, write no `.idx` */
	indexless?: boolean;
	/** the expected decompressed size */
	bytes?:     number;
}

/** what the name of every file unpacked into {@link sigDbCacheDir} starts with */
const UnpackedPrefix = 'sigdb-';

/** Whether this is what flowR unpacked itself: a shard or dictionary of a bundle found elsewhere, and no database on its own. */
export function isUnpackedCopy(dir: string, file: string): boolean {
	return file.startsWith(UnpackedPrefix) && path.resolve(dir) === path.resolve(sigDbCacheDir(undefined, false));
}

/** Removes a damaged file if flowR {@link isUnpackedCopy|unpacked it itself}, so it is unpacked again, `false` for any other file. */
export function discardUnpacked(file: string): boolean {
	const own = isUnpackedCopy(path.dirname(file), path.basename(file));
	if(own) {
		fs.rmSync(file, { force: true });
	}
	return own;
}

/** Opens a file of which the size is known, which a truncated one does not have. */
export function openIntact(file: string, bytes: number): number {
	const fd = fs.openSync(file, 'r');
	const { size } = fs.fstatSync(fd);
	if(size !== bytes) {
		fs.closeSync(fd);
		throw new Error(`it has ${size} bytes instead of ${bytes}`);
	}
	return fd;
}

/** the cache paths for a source given its content hash */
interface CachePaths { plain: string; idx: string }
function cachePaths(hash: string, cacheDir?: string): CachePaths {
	// the hash may come from the header of a project-supplied bundle
	const plain = joinUntrustedSegment(sigDbCacheDir(cacheDir), `${UnpackedPrefix}${hash}${SigDbExt}`);
	return { plain, idx: `${plain}.idx` };
}

/** whether a compressed source with the given content hash has already been unpacked into its decompressed cache */
export function isUnpacked(hash: string, cacheDir?: string): boolean {
	return fs.existsSync(cachePaths(hash, cacheDir).plain);
}

/** materialize the `.idx` for a freshly decompressed cache file -- from the supplied index or the source's sibling */
function writeCacheIndex(source: string, idx: string, index?: SigDbIndex): void {
	const tmp = uniqueTempPath(idx, 'tmp');
	const srcIdx = source.replace(/\.(br|zst|gz)$/, '') + '.idx';
	if(!index && !fs.existsSync(srcIdx)) {
		throw new Error(`missing sidecar index next to ${source} (expected ${srcIdx}), and none was supplied`);
	}
	try {
		fs.writeFileSync(tmp, index ? JSON.stringify(encodeIndex(index)) : fs.readFileSync(srcIdx));
		moveIntoPlace(tmp, idx);
	} finally {
		fs.rmSync(tmp, { force: true });
	}
}

/** Whether the source is unpacked already, with a damaged copy (as of a process that was stopped) counting as none, so it is replaced. */
function isCachedPlain(plain: string, idx: string, opts: EnsureOptions): boolean {
	if(!fs.existsSync(plain)) {
		return false;
	}
	try {
		const size = fs.statSync(plain).size;
		const expected = opts.bytes ?? (opts.indexless || opts.index ? size : readSigDbIndex(plain).byteCount);
		if(size === expected && (opts.indexless || fs.existsSync(idx))) {
			return true;
		}
	} catch{
		/* the index is missing or cut off */
	}
	log.info(`sigdb: the unpacked ${plain} is damaged or lacks its index, unpacking it again`);
	return false;
}

function commitPlain(source: string, tmp: string, plain: string, idx: string, opts: EnsureOptions): string {
	const size = fs.statSync(tmp).size;
	if(opts.bytes !== undefined && size !== opts.bytes) {
		throw new Error(`decompressing ${source} gave ${size} bytes, expected ${opts.bytes}; the file is corrupt or does not match its manifest`);
	}
	moveIntoPlace(tmp, plain);
	if(!opts.indexless) {
		writeCacheIndex(source, idx, opts.index);
	}
	return plain;
}

/**
 * Ensure a seekable plain `.sigs.ndjson` (+ its `.idx`) exists for `source`, decompressing a `.br`/`.zst`/`.gz`
 * once into a hash-keyed cache the first time and reusing it on every later startup. The index may be
 * supplied by the caller (e.g. embedded in a manifest) so no separate `.idx` file needs to ship.
 */
export async function ensurePlain(source: string, opts: EnsureOptions = {}): Promise<string> {
	if(!isCompressed(source)) {
		return source;
	}
	let hash = opts.hash;
	if(hash === undefined) {
		hash = ((await readHeaderOf(source))?.content as SigDbContent | undefined)?.hash;
		if(hash === undefined) {
			const { size, mtimeMs } = fs.statSync(source);
			hash = new Hash53().update(`${source}\0${size}\0${mtimeMs}`).digest();
		}
	}
	const { plain, idx } = cachePaths(hash, opts.cacheDir);
	if(isCachedPlain(plain, idx, opts)) {
		return plain;
	}
	const tmp = uniqueTempPath(plain, 'tmp');
	try {
		await pipeline(decompressStream(source), fs.createWriteStream(tmp));
		return commitPlain(source, tmp, plain, idx, opts);
	} finally {
		fs.rmSync(tmp, { force: true });
	}
}

/** synchronous {@link ensurePlain} (blocking decompression) -- a `hash` must be supplied to key the cache */
export interface EnsurePlainSyncOptions extends EnsureOptions { hash: string }
/** synchronous {@link ensurePlain} (blocking decompression); the supplied `hash` keys the decompress cache */
export function ensurePlainSync(source: string, opts: EnsurePlainSyncOptions): string {
	if(!isCompressed(source)) {
		return source;
	}
	const { plain, idx } = cachePaths(opts.hash, opts.cacheDir);
	if(isCachedPlain(plain, idx, opts)) {
		return plain;
	}
	const tmp = uniqueTempPath(plain, 'tmp');
	try {
		fs.writeFileSync(tmp, decompressSyncFor(source, fs.readFileSync(source)));
		return commitPlain(source, tmp, plain, idx, opts);
	} finally {
		fs.rmSync(tmp, { force: true });
	}
}
