import fs, { type PathLike, promises as fsPromise } from 'fs';
import path from 'path';
import { log } from './log';
import type { RParseRequestFromFile } from '../r-bridge/retriever';

/** Rethrows if the caller asked for it, otherwise reports the directory as skipped. */
function skipUnreadableDir(dir: string, e: unknown, throwOnError: boolean): void {
	if(throwOnError) {
		throw e;
	}
	log.warn(`Skipping '${dir}' during file discovery: ${e instanceof Error ? e.message : String(e)}`);
}

/**
 * Retrieves all files in the given directory recursively
 * @param dir          - Directory path to start the search from
 * @param suffix       - Suffix of the files to be retrieved
 * @param throwOnError - If `true`, a directory that cannot be read aborts the traversal; otherwise it is logged and skipped (the default)
 * Based on {@link https://stackoverflow.com/a/45130990}
 * @see {@link getAllFilesSync} for a synchronous version.
 */
export async function* getAllFiles(dir: string, suffix = /.*/, throwOnError = false): AsyncGenerator<string> {
	let entries: fs.Dirent[];
	try {
		entries = await fsPromise.readdir(dir, { withFileTypes: true, recursive: false });
	} catch(e) {
		skipUnreadableDir(dir, e, throwOnError);
		return;
	}
	for(const subEntries of entries) {
		const res = path.resolve(dir, subEntries.name);
		if(subEntries.isDirectory()) {
			yield* getAllFiles(res, suffix, throwOnError);
		} else if(suffix.test(subEntries.name)) {
			yield res;
		}
	}
}

/**
 * Retrieves all files in the given directory recursively (synchronously)
 * @param dir          - Directory path to start the search from
 * @param suffix       - Suffix of the files to be retrieved, tested against the file name
 * @param ignoreDirs   - Directories to skip, tested against the posix path relative to `dir`
 *                     (e.g. `packrat/lib`), so a pattern can address nested directories
 * @param relativeTo   - The path to which the returned paths are relative (used for `ignoreDirs`), defaults to `dir`
 * @param throwOnError - If `true`, a directory that cannot be read aborts the traversal; otherwise it is logged and skipped (the default)
 * @see {@link getAllFiles} - for an asynchronous version.
 */
export function* getAllFilesSync(dir: string, suffix = /.*/, ignoreDirs: RegExp | undefined = undefined, relativeTo: string = dir, throwOnError = false): Generator<string> {
	let entries: fs.Dirent[];
	try {
		entries = fs.readdirSync(dir, { withFileTypes: true, recursive: false });
	} catch(e) {
		skipUnreadableDir(dir, e, throwOnError);
		return;
	}
	for(const subEntries of entries) {
		const res = path.resolve(dir, subEntries.name);
		if(subEntries.isDirectory()) {
			if(!ignoreDirs?.test(RPath.of(path.relative(relativeTo, res)))) {
				yield* getAllFilesSync(res, suffix, ignoreDirs, relativeTo, throwOnError);
			}
		} else if(suffix.test(subEntries.name)) {
			yield res;
		}
	}
}

const rFileRegex = /\.[rR]$/;

/** The code files directly below a package's `R/` directory: besides `.R` and `.r`, R accepts `.S`, `.s`, and `.q` there (and nowhere else, `src/*.s` is assembler). */
export const rPackageSourceRegex = /(^|[\\/])R[\\/][^\\/]+\.(r|s|q)$/i;

/**
 * Retrieves all R files in a given directory (asynchronously)
 * @param input - directory-path to start the search from, can be a file as well. Will just return the file then.
 * @returns     Number of files processed. Will be `1`, if `input` is an R file (and `0` if it isn't).
 * @see getAllFiles
 */
export async function* allRFiles(input: string): AsyncGenerator<RParseRequestFromFile, number> {
	let count = 0;
	if(fs.statSync(input).isFile()) {
		if(rFileRegex.test(input)) {
			yield { request: 'file', content: input };
			return 1;
		}
		log.warn(`Input ${input} is not an R file`);
		return 0;
	}

	for await (const f of getAllFiles(input, rFileRegex)) {
		++count;
		yield { request: 'file', content: f };
	}
	return count;
}

const LineChunkSize = 64 * 1024;

/** yields the lines of the file as buffers without their `\n` or `\r\n` terminator, reading it chunk by chunk */
function* readBufferLines(filePath: string): Generator<Buffer, void> {
	const fd = fs.openSync(filePath, 'r');
	try {
		const chunk = Buffer.allocUnsafe(LineChunkSize);
		let rest: Buffer = Buffer.alloc(0);
		for(let read = fs.readSync(fd, chunk, 0, LineChunkSize, null); read > 0; read = fs.readSync(fd, chunk, 0, LineChunkSize, null)) {
			let data = rest.length > 0 ? Buffer.concat([rest, chunk.subarray(0, read)]) : Buffer.from(chunk.subarray(0, read));
			let start = 0;
			for(let nl = data.indexOf(10, start); nl >= 0; nl = data.indexOf(10, start)) {
				yield data.subarray(start, nl > start && data[nl - 1] === 13 ? nl - 1 : nl);
				start = nl + 1;
			}
			rest = data = data.subarray(start);
		}
		if(rest.length > 0) {
			yield rest;
		}
	} finally {
		fs.closeSync(fd);
	}
}

/**
 * Reads a file line by line and calls the given function for each line.
 * The `lineNumber` starts at `0`.
 * The `maxLines` option limits the maximum number of read lines and is `Infinity` by default.
 * @returns Whether all lines have been successfully read (`false` if `maxLines` was reached)
 *
 * See {@link readLineByLineSync} for a synchronous version.
 */
export async function readLineByLine(filePath: string, onLine: (line: Buffer, lineNumber: number) => Promise<void>, maxLines: number = Infinity): Promise<boolean> {
	if(!(await fs.promises.stat(filePath).catch(() => {}))?.isFile()) {
		log.warn(`File ${filePath} does not exist`);
		return false;
	}

	let counter = 0;
	for(const line of readBufferLines(filePath)) {
		if(counter >= maxLines) {
			return false;
		}
		await onLine(line, counter++);
	}
	return true;
}

/**
 * Reads a file line by line and calls the given function for each line.
 * The `lineNumber` starts at `0`.
 * The `maxLines` option limits the maximum number of read lines and is `Infinity` by default.
 * @returns Whether the file exists and all lines have been successfully read (`false` if `maxLines` was reached)
 *
 * See {@link readLineByLine} for an asynchronous version.
 */
export function readLineByLineSync(filePath: string, onLine: (line: Buffer, lineNumber: number) => void, maxLines: number = Infinity): boolean {
	if(!fs.statSync(filePath, { throwIfNoEntry: false })?.isFile()) {
		log.warn(`File ${filePath} does not exist`);
		return false;
	}

	let counter = 0;
	for(const line of readBufferLines(filePath)) {
		if(counter >= maxLines) {
			return false;
		}
		onLine(line, counter++);
	}
	return true;
}

/**
 * Joins `base` with a single path segment taken from an untrusted source (e.g., a file name, release tag, or hash read
 * from a downloaded or project-supplied file), refusing every segment that could name anything outside `base`.
 * @throws if the segment is empty, `.` or `..`, or contains a path separator or NUL
 */
export function joinUntrustedSegment(base: string, segment: string): string {
	if(segment === '' || segment === '.' || segment === '..' || /[/\\\0]/.test(segment) || path.isAbsolute(segment)) {
		throw new Error(`Refusing the untrusted path segment ${JSON.stringify(segment)}`);
	}
	return path.join(base, segment);
}

/**
 * Chops off the last part of the given directory path after a path separator, essentially returning the path's parent directory.
 * If an absolute path is passed, the returned path is also absolute.
 * @param directory - The directory whose parent to return
 */
export function getParentDirectory(directory: string): string {
	// apparently this is somehow the best way to do it in node, what
	return directory.split(path.sep).slice(0, -1).join(path.sep);
}

/**
 * Paths as R spells them on every OS: forward slashes throughout, which R accepts on Windows as well and which
 * survive interpolation into an R string literal, where a raw `\` would escape.
 * @helper location Paths as R spells them on every OS, with forward slashes throughout.
 */
export const RPath = {
	name: 'RPath',
	/** `p` with every backslash rewritten to a forward slash */
	of(this: void, p: string): string {
		return p.replaceAll('\\', '/');
	},
	join(this: void, ...parts: string[]): string {
		return path.posix.join(...parts.map(RPath.of));
	},
	normalize(this: void, p: string): string {
		return path.posix.normalize(RPath.of(p));
	},
	basename(this: void, p: string): string {
		return path.posix.basename(RPath.of(p));
	},
	dirname(this: void, p: string): string {
		return path.posix.dirname(RPath.of(p));
	},
	/** the path `to` is reached under from `from`, spelled so it reads as relative (`./data/x.csv`) */
	relative(this: void, from: string, to: string): string {
		return `./${RPath.of(path.relative(from, to))}`;
	}
} as const;

/** The directory all given paths share, e.g. `/a` for `/a/b.R` and `/a/c/d.R`; `undefined` if they share none. */
export function commonDirectory(paths: readonly string[]): string | undefined {
	if(paths.length === 0) {
		return undefined;
	}
	const split = paths.map(p => path.resolve(p).split(path.sep));
	const common: string[] = [];
	for(let i = 0; i < split[0].length; i++) {
		if(!split.every(s => s[i] === split[0][i])) {
			break;
		}
		common.push(split[0][i]);
	}
	if(common.length === 0) {
		return undefined;
	}
	return common.length === 1 && common[0] === '' ? path.sep : common.join(path.sep);
}

/** The path of `filePath` seen from `root` (`s.R` instead of `/tmp/s.R`), or unchanged if it lies outside of `root`. */
export function relativeTo(root: string, filePath: string): string {
	const relative = RPath.of(path.relative(root, filePath));
	return relative.length > 0 && !relative.startsWith('..') ? relative : filePath;
}

/** Checks whether the given path-like object is a file that exists on the local filesystem. */
export function isFilePath(p: PathLike) {
	return fs.existsSync(p) && fs.statSync(p).isFile();
}

/** Removes the file or folder at `path`, if there is one, to make room for a new one. */
export function removeIfExists(path: string | undefined): void {
	if(path && fs.existsSync(path)) {
		console.log(`Removing existing ${path}`);
		try {
			fs.rmSync(path, { recursive: true });
		} catch{
			log.error('failure in cleanup');
		}
	}
}
