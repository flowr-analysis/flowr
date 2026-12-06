// Bundles the playground into `wiki/playground/` (flowR, CodeMirror, the tree-sitter wasm); not committed, built onto `gh-pages`
import { bakeRoutine, type BakedRoutine } from './playground/native-links';
import { Identifier  } from '../src/dataflow/environments/identifier';
import fs from 'fs';
import path from 'path';
import { build, context, type BuildOptions, type Plugin } from 'esbuild';
import { builtinModules } from 'module';
import { openDatabase } from './sigdb-index';
import { rSourceUrl, helpPageUrl } from '../src/queries/catalog/signature-query/signature-query-executor';
import { template, writePage, committedNote } from './html-page';
import { serveWiki } from './serve-wiki';
import { webRManifest, WebRBase, WebRVersion } from './playground/webr-pin';
import { arraySum } from '../src/util/collections/arrays';
import { FlowrConfig } from '../src/config';
import { DefaultBuiltinConfig } from '../src/dataflow/environments/default-builtin-config';

/* flowR's CLI modules read `process` on import */
const ProcessShim = 'globalThis.process ??= { argv: [], argv0: "browser", env: {}, platform: "browser",'
	+ ' versions: {}, cwd: () => "/", exit: () => undefined,'
	+ ' on: () => undefined, hrtime: Object.assign(() => [0, 0], { bigint: () => 0n }),'
	+ ' stdout: { write: () => true }, stderr: { write: () => true }, nextTick: f => queueMicrotask(f) };';

const Target = path.join('wiki', 'playground');
const empty = path.resolve('scripts', 'playground', 'empty.js');
const pathShim = path.resolve('scripts', 'playground', 'path-shim.js');

// every node built-in becomes an empty module (flowR only needs them on paths the browser never takes), except `path`
const stubNodeBuiltins: Plugin = {
	name: 'stub-node-builtins',
	setup(builder) {
		const known = new Set(builtinModules.flatMap(m => [m, `node:${m}`]));
		builder.onResolve({ filter: /.*/ }, args => {
			const bare = args.path.split('/')[0].replace(/^node:/, '');
			if(bare === 'path') {
				return { path: pathShim };
			}
			return known.has(args.path) || known.has(bare) || known.has(`node:${bare}`)
				? { path: empty } : undefined;
		});
	}
};

/** one line per exported base R function: `name\tpackage\tparameters\tproperties\tfile:line\tsource\tdocs` */
async function baseSignatures(): Promise<string> {
	const db = await openDatabase();
	if(db === undefined) {
		console.log('  no signature database, the playground will not show signatures');
		return '';
	}
	const rows: string[] = [];
	for(const pkg of db.packageNames().filter(name => db.isBaseR(name))) {
		const exported = new Set(db.lookup(pkg)?.exported ?? []);
		const version = db.lookup(pkg)?.version;
		for(const fn of db.functions(pkg) ?? []) {
			if(!exported.has(fn.name)) {
				continue;
			}
			const params = fn.signature.map(p => p.default === undefined ? p.name : `${p.name} = ${p.default}`).join(', ');
			const where = fn.file === undefined ? '' : `${fn.file}:${fn.line}`;
			const source = fn.file === undefined ? '' : rSourceUrl(pkg, version, fn.file, fn.line);
			const docs = fn.props.includes('no-doc') ? '' : helpPageUrl(pkg, fn.topic ?? fn.name, { base: true, cran: false }) ?? '';
			rows.push([fn.name, pkg, params, fn.props.filter(p => p !== 'exported').join(' '), where, source, docs].join('\t'));
		}
	}
	return rows.join('\n');
}

const TopPackages = 150;

function topPackages(): string[] {
	try {
		return fs.readFileSync(path.join('scripts', 'top-r-downloads.txt'), 'utf8')
			.split('\n').map(line => line.split(',')[0].trim()).filter(name => name.length > 0).slice(0, TopPackages);
	} catch{
		return [];
	}
}

/** the exports of every package the playground may attach, as `package -> [version, release, ...names]`, as a browser opens no database */
async function packageExports(): Promise<{ readonly exports: string, readonly natives: string }> {
	const db = await openDatabase();
	if(db === undefined) {
		return { exports: '', natives: '' };
	}
	const wanted = new Set(db.packageNames().filter(name => db.isBaseR(name)));
	/* base R, what flowR defines, and the most installed packages */
	for(const name of topPackages()) {
		wanted.add(name);
	}
	for(const definition of DefaultBuiltinConfig) {
		for(const id of definition.names) {
			const namespace = Identifier.getNamespace(id);
			if(namespace !== undefined) {
				wanted.add(String(namespace));
			}
		}
	}
	const out: Record<string, readonly string[]> = {};
	const natives: Record<string, readonly BakedRoutine[]> = {};
	for(const pkg of wanted) {
		const known = db.lookup(pkg);
		if(known !== undefined && known.exported.length > 0) {
			out[pkg] = [known.version, db.releaseDate(pkg)?.toISOString().slice(0, 10) ?? '', ...known.exported];
			const routines = db.nativeRoutines?.(pkg, known.version) ?? [];
			if(routines.length > 0) {
				natives[pkg] = routines.map(bakeRoutine);
			}
		}
	}
	return { exports: JSON.stringify(out), natives: JSON.stringify(natives) };
}

// the configuration schema per key as `path -> {type, description, values}`, as Joi's browser build refuses `describe()`
function configDocs(): string {
	const out: Record<string, { t?: string, d?: string, v?: string[] }> = {};
	function walk(node: { type?: string, flags?: { description?: string }, keys?: Record<string, unknown>, allow?: unknown[] }, path: string[]): void {
		if(path.length > 0) {
			const valids = (node.allow ?? []).filter(v => typeof v === 'string' || typeof v === 'number').map(String);
			out[path.join('.')] = {
				...(node.type ? { t: node.type } : {}),
				/* the descriptions come from TSDoc, where a reference reads `{@link name}` */
				...(node.flags?.description ? { d: node.flags.description.replace(/\{@link\s+([^}]+)\}/g, '$1') } : {}),
				...(valids.length > 0 ? { v: valids } : {})
			};
		}
		for(const [key, child] of Object.entries(node.keys ?? {})) {
			walk(child as never, [...path, key]);
		}
	}
	walk(FlowrConfig.Schema.describe() as never, []);
	return JSON.stringify(out);
}

function bundleOptions(outfile?: string) {
	return {
		entryPoints:   [path.join('scripts', 'playground', 'main.ts')],
		...(outfile === undefined ? { write: false, outdir: Target } : { outfile }),
		bundle:        true,
		minify:        process.env.FLOWR_PLAYGROUND_DEBUG ? false : true,
		sourcemap:     process.env.FLOWR_PLAYGROUND_DEBUG ? 'inline' : false,
		format:        'iife',
		mainFields:    ['browser', 'module', 'main'],
		platform:      'browser',
		target:        'es2022',
		legalComments: 'none',
		logLevel:      'error',
		define:        { 'process.env.NODE_ENV': '"production"', '__dirname': '"/"', '__filename': '"/main.js"' },
		banner:        { js: ProcessShim },
		plugins:       [stubNodeBuiltins],
		loader:        { '.wasm': 'dataurl' },
		metafile:      true
	} satisfies BuildOptions;
}

/** Bundles the playground script into `outfile`, or into memory without one */
export function bundlePlayground(outfile?: string) {
	return build(bundleOptions(outfile));
}

/** The playground page with its baked-in data */
export function playgroundPage(signatures: string, exports: string, natives: string, startBytes: number): string {
	const sample = fs.readFileSync(path.join('scripts', 'playground', 'sample.R'), 'utf8').trim();
	const examples = (JSON.parse(fs.readFileSync(path.join('scripts', 'playground', 'examples', 'index.json'), 'utf8')) as { label: string, title: string, files: Record<string, string> }[])
		.map(e => ({ ...e, files: Object.entries(e.files).map(([name, from]) => [name, fs.readFileSync(path.join('scripts', 'playground', from), 'utf8').trim()]) }));
	return template('playground', 'index.html')
		/* a script element ends at `</` */
		.replace('<!--SAMPLE-->', sample.replaceAll('</', '<\\/'))
		.replace('<!--EXAMPLES-->', JSON.stringify(examples).replaceAll('</', '<\\/'))
		.replace('<!--SIGS-->', signatures)
		.replace('<!--PKGS-->', exports)
		.replace('<!--NATIVES-->', natives)
		.replace('<!--CFGDOCS-->', configDocs())
		.replace('<!--WEBR-START-BYTES-->', String(startBytes));
}

async function main(): Promise<void> {
	if(process.env.FLOWR_LANDING_ONLY) {
		console.log('  FLOWR_LANDING_ONLY is set, skipping the playground');
		return;
	}
	fs.mkdirSync(Target, { recursive: true });
	const watching = process.argv.includes('--watch');
	const result = await bundlePlayground(path.join(Target, 'bundle.js'));

	const signatures = await baseSignatures();
	const { exports, natives } = await packageExports();
	const manifest = await webRManifest().catch((e: unknown) => {
		console.warn(`  could not pin webR, the playground cannot run R: ${e instanceof Error ? e.message : String(e)}`);
		return undefined;
	});
	const startBytes = arraySum(Object.entries(manifest ?? {}).filter(([file]) => !file.startsWith('vfs/')).map(([, pinned]) => pinned.size));
	const writeIndex = () => writePage(path.join(Target, 'index.html'), playgroundPage(signatures, exports, natives, startBytes));
	writeIndex();
	const size = Object.values(result.metafile.outputs).reduce((sum, o) => sum + o.bytes, 0);
	console.log(`  wrote ${Target} (${(size / 1024 / 1024).toFixed(1)} MB bundle, `
		+ `${Math.round(signatures.length / 1024)} kB of base R signatures, `
		+ `${Math.round(exports.length / 1024)} kB of package exports, ${Math.round(natives.length / 1024)} kB of native routines${committedNote(Target)})`);
	const guard = path.join(Target, 'webr-guard.js');
	fs.rmSync(guard, { force: true });
	if(manifest !== undefined) {
		fs.writeFileSync(guard, fs.readFileSync(path.join('scripts', 'playground', 'webr-guard.js'), 'utf8')
			.replace('<!--WEBR-BASE-->', WebRBase)
			.replace('<!--WEBR-MANIFEST-->', JSON.stringify(manifest)));
		console.log(`  pinned ${Object.keys(manifest).length} files of webR ${WebRVersion}, verified against its npm signature`);
	}
	if(watching) {
		await watch(writeIndex);
	}
}

/** serves the playground, rebuilding and reloading on every change; a failing build keeps the last working page */
async function watch(writeIndex: () => void): Promise<void> {
	const reload = serveWiki('playground/', 8000, true);
	const rebuilt = { name:  'reload', setup: (b: { onEnd(f: (result: { readonly errors: readonly unknown[] }) => void): void }) => b.onEnd(result => {
		if(result.errors.length === 0) {
			reload();
		} else {
			console.error(`the playground does not build (${result.errors.length} error${result.errors.length === 1 ? '' : 's'}), it reloads once it does`);
		}
	}) };
	const options = bundleOptions(path.join(Target, 'bundle.js'));
	await (await context({ ...options, plugins: [...options.plugins, rebuilt] })).watch();
	let pending: NodeJS.Timeout | undefined;
	/* files may be half written on save, so a failure waits for the next one */
	const rewrite = () => {
		try {
			writeIndex();
			reload();
		} catch(error) {
			console.error(`the playground page does not build, it reloads once it does: ${String(error)}`);
		}
	};
	for(const dir of [path.join('scripts', 'playground'), path.join('scripts', 'partials')]) {
		fs.watch(dir, { recursive: true }, (_event, file) => {
			if(file !== null && !file.endsWith('.ts')) {
				clearTimeout(pending);
				pending = setTimeout(rewrite, 100);
			}
		});
	}
}

if(require.main === module) {
	void main();
}
