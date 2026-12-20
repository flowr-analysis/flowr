// Reads the bundled signature database into the flat tables the landing page and the signature browser search
import { contextFromInput } from '../src/project/context/flowr-analyzer-context';
import zlib from 'zlib';
import ts from 'typescript';
import { ExportFlag, PropFlags } from './sigdb-page/export-flags';
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { MergedSignatureSource, SigDatabase, SigDatabaseSet, type PackageSignatureSource } from '../src/project/sigdb/reader';
import { defaultSigDbPaths } from '../src/project/sigdb/manifest';
import { FnPropNames } from '../src/project/sigdb/schema';
import { LibraryFunctions } from '../src/queries/catalog/dependencies-query/function-info/library-functions';
import { SourceFunctions } from '../src/queries/catalog/dependencies-query/function-info/source-functions';
import { computeReadFunctions } from '../src/queries/catalog/dependencies-query/function-info/read-functions';
import { computeWriteFunctions } from '../src/queries/catalog/dependencies-query/function-info/write-functions';
import { BuiltInIndex } from '../src/dataflow/environments/query-fn-props';
import { VisualizeFunctions } from '../src/queries/catalog/dependencies-query/function-info/visualize-functions';
import { TestFunctions } from '../src/queries/catalog/dependencies-query/function-info/test-functions';
import { functionsTagged } from '../src/queries/catalog/dependencies-query/function-info/tagged-functions';
import { SemanticCallTag } from '../src/dataflow/environments/built-in-props';
import { BasePrimitiveTopics, DefaultBuiltinConfig, statedSignatures, type StatedSignature } from '../src/dataflow/environments/default-builtin-config';
import { type BrandedIdentifier, type BrandedNamespace, Identifier, PkgName } from '../src/dataflow/environments/identifier';
import { AttachedBasePackageSet, baseRExportOwner } from '../src/util/r-base-packages';
import { RGroupGenerics, S4GroupOfMember } from '../src/dataflow/environments/group-generics';
import { RBasePackageStore } from '../src/data/r-base-packages.generated';
import { builtInGuards, namesWithGuards } from '../src/dataflow/fn/guards/built-in-guards';
import type { AmbientWordsOnPage, Guards } from './sigdb-page/database';
import { AmbientFamilyInfo, AmbientVerbInfo } from '../src/dataflow/environments/ambient-effect';
import { guardsTuple } from './sigdb-page/contract-tuple';

export interface PackageEntry {
	readonly name:      BrandedNamespace;
	readonly version:   string;
	readonly base:      boolean;
	/** monthly CRAN downloads */
	readonly downloads: number;
	readonly releases:  number;
	readonly since:     number;
	/** CRAN no longer ships it */
	readonly archived:  boolean;
	/** timestamp of its newest known release */
	readonly latest:    number;
	/** the source files its exports live in, which exports name by position */
	readonly files:     readonly string[];
	/** the repository of the newest release (`cran`, `bioc`, ...) */
	readonly source?:   string;
	readonly exports:   ReadonlyMap<string, ExportEntry>;
}

export interface SigIndex {
	/** the newest release the database knows (`Aug 2026`) */
	readonly updated:        string;
	/** base R first, then by downloads, so `read.csv` answers `utils` before anything else exporting it */
	readonly packages:       readonly PackageEntry[];
	readonly names:          number;
	/** what flowR treats a name as: `read`, `write`, `visualize`, ... */
	readonly kinds:          ReadonlyMap<string, string[]>;
	readonly stated:         ReadonlyMap<string, StatedSignature[]>;
	/** every name some package records as a generic */
	readonly generics:       ReadonlySet<string>;
	/** the formals of base R, `name -> [package, parameters][]` */
	readonly formals:        ReadonlyMap<string, [pkg: string, params: string][]>;
	/** `package::alias -> topic` for every documented base R name, empty where it is the name itself */
	readonly topics:         ReadonlyMap<string, string>;
	/** false without an R to read the alias tables from, then {@link topics} holds the primitives alone */
	readonly topicsComplete: boolean;
	readonly groups:         ReadonlyMap<BrandedIdentifier, string>;
}

/** The guards of the base packages as `pkg::name ->` {@link Guards} */
export function guardsForPage(): Record<string, Guards> {
	return Object.fromEntries(namesWithGuards().flatMap(([pkg, name]) => {
		const shown = guardsTuple(builtInGuards(name, pkg));
		return shown === undefined ? [] : [[`${pkg}::${name}`, shown]];
	}));
}

/** what the semantic tags (`draws-graphics`) and database properties (`can-throw`) mean, read off their JSDoc */
export function wordDocsForPage(): Record<string, string> {
	const docs: Record<string, string> = {};
	function read(file: string, enumName: string, keyOf: (member: ts.EnumMember) => string | undefined) {
		const source = ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
		source.forEachChild(node => {
			if(!ts.isEnumDeclaration(node) || node.name.text !== enumName) {
				return;
			}
			for(const member of node.members) {
				const key = keyOf(member);
				const doc = ts.getJSDocCommentsAndTags(member).map(d => ts.getTextOfJSDocComment((d as ts.JSDoc).comment) ?? '').join(' ');
				if(key !== undefined && doc !== '') {
					docs[key] = doc.replace(/\s*\(see [^)]*\)/g, '').replace(/\{@link\s+(?:[^}|]*\|)?([^}]*)\}/g, (_, shown: string) => shown.split('.').at(-1) ?? shown).replace(/\s+/g, ' ').trim();
				}
			}
		});
	}
	read(path.join('src', 'dataflow', 'environments', 'built-in-props.ts'), 'SemanticCallTag', member => member.initializer && ts.isStringLiteral(member.initializer) ? member.initializer.text : undefined);
	const names = new Set(Object.values(FnPropNames));
	read(path.join('src', 'project', 'sigdb', 'schema.ts'), 'FnProp', member => {
		const kebab = member.name.getText().replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
		return names.has(kebab) ? kebab : undefined;
	});
	return docs;
}

/** The words a page needs for the global state parts and accesses */
export function ambientWordsForPage(): AmbientWordsOnPage {
	return {
		families: Object.fromEntries(Object.entries(AmbientFamilyInfo).map(([family, { label, description, of }]) => [family, [label, description, of ?? '']])),
		verbs:    Object.fromEntries(Object.entries(AmbientVerbInfo).map(([verb, { label, description }]) => [verb, [label, description]]))
	};
}

/** the `inspect-fn-guards` contract and the ambient summary per `pkg::name`, gzipped and base64-encoded as a page shows them on demand */
export function rawForPage(stated: ReadonlyMap<string, readonly StatedSignature[]>): string {
	const contracts = Object.fromEntries(namesWithGuards().flatMap(([pkg, name]) => {
		const guards = builtInGuards(name, pkg);
		return guards === undefined ? [] : [[`${pkg}::${name}`, guards]];
	}));
	const ambient = Object.fromEntries([...stated].flatMap(([name, entries]) =>
		entries.flatMap(({ pkg, ambient }) => ambient === undefined ? [] : [[`${pkg}::${name}`, ambient]])));
	return zlib.gzipSync(Buffer.from(JSON.stringify({ contracts, ambient })), { level: 9 }).toString('base64');
}

export interface ExportEntry {
	/** one letter per recorded property (`t` can-throw, `n` non-deterministic, ...) */
	readonly flags:  string;
	readonly params: number;
	/** the help topic, when it differs from the name */
	readonly topic?: string;
	/** index into the package's files, and the line */
	readonly file?:  number;
	readonly line?:  number;
}

/** Every bundled database at once */
export async function openDatabase(): Promise<PackageSignatureSource | undefined> {
	const sources: PackageSignatureSource[] = [];
	for(const source of defaultSigDbPaths()) {
		sources.push(source.includes('.manifest.json')
			? await SigDatabaseSet.openManifest(source)
			: await SigDatabase.open(source));
	}
	return sources.length === 0 ? undefined : new MergedSignatureSource(sources);
}

/** the packages CRAN currently ships, `undefined` when it cannot be reached */
async function currentOnCran(): Promise<Set<string> | undefined> {
	try {
		const answer = await fetch('https://cran.r-project.org/src/contrib/PACKAGES.gz');
		const listing = zlib.gunzipSync(Buffer.from(await answer.arrayBuffer())).toString();
		return new Set([...listing.matchAll(/^Package:\s*(\S+)/gm)].map(m => m[1]));
	} catch{
		return undefined;
	}
}

/** Everything both pages need from the database */
export async function readSigIndex(): Promise<SigIndex | undefined> {
	const db = await openDatabase();
	if(db === undefined) {
		return undefined;
	}
	const onCran = await currentOnCran();
	const all: PackageEntry[] = [];
	/* the names something dispatches on, so `is.datacggm` is not read as a method of `is` */
	const generics = new Set<BrandedIdentifier>([...RBasePackageStore.generics, ...Object.keys(RGroupGenerics)]);
	for(const name of db.packageNames()) {
		const library = db.lookup(name);
		if(library === undefined) {
			continue;
		}
		const exports = new Map<BrandedIdentifier, ExportEntry>();
		const files = new Map<string, number>();
		for(const fn of db.functions(name) ?? []) {
			if(fn.exported) {
				/* no body to point at: a constant, a class object, or a function the extractor could not locate (`setGeneric`, `Vectorize`) */
				const noLocation = fn.file === undefined && fn.line < 0;
				if(fn.file !== undefined && !files.has(fn.file)) {
					files.set(fn.file, files.size);
				}
				if(fn.props.includes('generic')) {
					generics.add(fn.name);
				}
				exports.set(fn.name, {
					flags:  fn.props.map(p => PropFlags[p] ?? '').join('') + (noLocation ? ExportFlag.NoLocation : ''),
					params: fn.signature.length,
					topic:  fn.topic !== fn.name ? fn.topic : undefined,
					file:   fn.file !== undefined ? files.get(fn.file) : undefined,
					line:   fn.file !== undefined && fn.line >= 0 ? fn.line : undefined
				});
			}
		}
		for(const exported of library.exported) {
			if(!exports.has(exported)) {
				exports.set(exported, { flags: ExportFlag.NoLocation, params: 0 });
			}
		}
		const releases = db.releaseDates(name);
		const base = db.isBaseR(name);
		all.push({
			archived:  !base && (onCran ? !onCran.has(name) : (library.cranUrl?.includes('/Archive/') ?? false)),
			source:    db.sourceOf(name, library.version),
			name, exports,
			files:     [...files.keys()],
			version:   library.version,
			base,
			downloads: db.downloads(name),
			releases:  releases.length,
			since:     releases.length > 0 ? releases[0].date.getFullYear() : 0,
			latest:    releases.length > 0 ? releases[releases.length - 1].date.getTime() : 0
		});
	}
	/* only base R is small enough for a page to carry */
	const formals = new Map<BrandedIdentifier, [pkg: string, params: string][]>();
	for(const pkg of db.packageNames().filter(name => db.isBaseR(name))) {
		const exported = new Set(db.lookup(pkg)?.exported ?? []);
		for(const fn of db.functions(pkg) ?? []) {
			if(exported.has(fn.name) && fn.signature.length > 0) {
				formals.set(fn.name, [...(formals.get(fn.name) ?? []), [pkg, fn.signature.map(p => p.name).join(', ')]]);
			}
		}
	}
	const baseNames = db.packageNames().filter(name => db.isBaseR(name));
	const { topics, complete: topicsComplete } = baseTopics(baseNames);
	db.close();
	const stated = statedWithRealPackages(new Set(baseNames), topics, topicsComplete);
	/* internal generics (`c`, `as.character`) come from flowR's labels */
	for(const [name, entries] of stated) {
		if(entries.some(entry => entry.props.includes('generic'))) {
			generics.add(name);
		}
	}
	all.sort((a, b) => Number(b.base) - Number(a.base) || b.downloads - a.downloads);
	const newest = all.reduce((latest, p) => p.latest > latest ? p.latest : latest, 0);
	return {
		packages: all,
		generics,
		names:    new Set(all.flatMap(p => [...p.exports.keys()])).size,
		kinds:    builtInKinds(),
		stated,
		formals,
		topics,
		topicsComplete,
		groups:   S4GroupOfMember,
		updated:  newest > 0 ? new Date(newest).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : 'an unknown date'
	};
}

/**
 * What flowR states, with the package corrected where the built-in configuration defaulted to base R: a base attribution
 * stands if a base package exports the name or R's alias table documents it, moves to the owner (`setNames` is stats'),
 * and otherwise names no package (R has no `sinkplot`). Without an alias table (no R) nothing is corrected.
 */
function statedWithRealPackages(baseNames: ReadonlySet<BrandedNamespace>, topics: ReadonlyMap<string, string>, complete: boolean): ReadonlyMap<BrandedIdentifier, StatedSignature[]> {
	const stated = statedByFunctionInfo();
	if(!complete) {
		return stated;
	}
	function settled(name: BrandedIdentifier, entry: StatedSignature): StatedSignature {
		const owner = baseRExportOwner(name);
		if(owner !== undefined) {
			return owner === entry.pkg ? entry : { ...entry, pkg: owner };
		}
		return topics.has(entry.pkg + '::' + name) ? entry : { ...entry, pkg: '' };
	}
	return new Map([...stated].map(([name, entries]) =>
		[name, entries.map(entry => baseNames.has(entry.pkg) ? settled(name, entry) : entry)]));
}

/** What flowR states about every function it defines */
export function statedByFunctionInfo(): Map<BrandedIdentifier, StatedSignature[]> {
	const ctx = contextFromInput('');
	return statedSignatures(DefaultBuiltinConfig, id => ctx.functionInfo(id));
}

/** what flowR's dependency query says a name does, the only part of the index not from the database */
export function builtInKinds(): Map<string, string[]> {
	const categories: Record<string, readonly { name: string, package?: string }[]> = {
		library:     LibraryFunctions,
		source:      SourceFunctions,
		read:        computeReadFunctions(DefaultBuiltinConfig),
		write:       computeWriteFunctions(DefaultBuiltinConfig),
		visualize:   VisualizeFunctions,
		test:        TestFunctions,
		statistics:  functionsTagged(BuiltInIndex.default(), SemanticCallTag.Statistics),
		interactive: functionsTagged(BuiltInIndex.default(), SemanticCallTag.Interactive)
	};
	const kinds = new Map<string, string[]>();
	/* built-ins without a package (`:`, `<-`, `TRUE`), which the database does not cover */
	for(const definition of DefaultBuiltinConfig) {
		for(const id of definition.names) {
			kinds.set(String(Identifier.getName(id)), ['builtin']);
		}
	}
	for(const [kind, functions] of Object.entries(categories)) {
		for(const fn of functions) {
			const known = kinds.get(fn.name) ?? ['builtin'];
			kinds.set(fn.name, known);
			/* a kind of one package only is `visualize@maps` */
			const tag = fn.package === undefined ? kind : `${kind}@${fn.package}`;
			if(!known.includes(kind) && !known.includes(tag)) {
				known.push(tag);
			}
		}
	}
	return kinds;
}

/**
 * Which manual page documents a base R name (`sin` under `Trig`, empty for the name itself): the primitives of
 * {@link BasePrimitiveTopics} plus the `alias\ttopic` tables of a local R. A name not in the map has no manual page.
 * @returns the map, and whether an alias table was read at all
 */
function baseTopics(packages: readonly BrandedNamespace[]): { topics: ReadonlyMap<string, string>, complete: boolean } {
	const topics = new Map<string, string>(
		Object.entries(BasePrimitiveTopics).map(([name, topic]) => [`${PkgName.Base}::${name}`, topic]));
	let home: string;
	try {
		home = execFileSync('R', ['RHOME'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
	} catch{
		return { topics, complete: false };
	}
	let read = false;
	for(const pkg of packages) {
		let table: string;
		try {
			table = fs.readFileSync(path.join(home, 'library', pkg, 'help', 'AnIndex'), 'utf8');
		} catch{
			continue;
		}
		read = true;
		for(const row of table.split('\n')) {
			const [alias, topic] = row.split('\t');
			if(alias && topic) {
				topics.set(pkg + '::' + alias, alias === topic ? '' : topic);
			}
		}
	}
	return { topics, complete: read };
}

/** the two blobs a page searches: `name\tversion\tbase...` per package, and `name\towner,owner` per exported name */
export function encode(packages: readonly PackageEntry[], stated: ReadonlyMap<string, unknown> = statedByFunctionInfo()): { packages: string, names: string, count: number } {
	const owners = new Map<string, string[]>();
	for(const [index, pkg] of packages.entries()) {
		for(const [name, entry] of pkg.exports) {
			const list = owners.get(name) ?? [];
			owners.set(name, list);
			/* `12:tn:3:topic:4:88`: package, flags, parameter count, encoded help topic, file and line in base 36; empty trailing parts are dropped */
			const parts = [String(index), entry.flags, entry.params > 0 ? String(entry.params) : '',
				entry.topic ? encodeURIComponent(entry.topic) : '',
				entry.file !== undefined ? entry.file.toString(36) : '',
				entry.line !== undefined ? entry.line.toString(36) : ''];
			while(parts.length > 1 && parts[parts.length - 1] === '') {
				parts.pop();
			}
			list.push(parts.join(':'));
		}
	}
	/* names no package exports (`if`, `NULL`, primitives) get an owner-less row, which the page fills in from what flowR states */
	for(const name of stated.keys()) {
		if(!owners.has(name)) {
			owners.set(name, []);
		}
	}
	owners.delete('');
	return {
		packages: packages.map(p => [p.name, p.version, p.base ? (AttachedBasePackageSet.has(p.name) ? '2' : '1') : '0', p.downloads, p.exports.size,
			p.releases, p.since, p.archived ? '1' : '0', p.files.join('|'), p.source ?? ''].join('\t')).join('\n'),
		/* alphabetical, so gzip folds the shared prefixes */
		names: [...owners.entries()].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
			.map(([name, list]) => `${name}\t${list.join(',')}`).join('\n'),
		count: owners.size
	};
}

/** The two blobs as one gzipped, base64 payload */
export function pack(packages: string, names: string): string {
	return zlib.gzipSync(Buffer.from(`${names}\n\n${packages}`), { level: 9 }).toString('base64');
}
