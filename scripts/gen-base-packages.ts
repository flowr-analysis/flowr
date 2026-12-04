import type { BrandedIdentifier } from '../src/dataflow/environments/identifier';
// Writes `src/data/r-base-packages.generated.ts` from the bundled flowr-sigdb: each base package's core R-version range and exports (run by `build:copy-data`)
import fs from 'fs';
import path from 'path';
import { SigDatabase, SigDatabaseSet, type PackageSignatureSource } from '../src/project/sigdb/reader';
import { defaultSigDbPath } from '../src/project/sigdb/manifest';
import { stripCompressedExt } from '../src/project/sigdb/codec';
import { RVersion } from '../src/util/r-version';
import { AttachedBasePackages } from '../src/util/r-base-packages';
import { DispatchCallees } from '../src/dataflow/environments/built-in-props';
import { info } from './script-log';

async function openDefault(): Promise<PackageSignatureSource | undefined> {
	// FLOWR_SIGDB_BUNDLE generates the store from a richer bundle that is not shipped
	const src = process.env.FLOWR_SIGDB_BUNDLE || defaultSigDbPath();
	if(!src) {
		return undefined;
	}
	return stripCompressedExt(src).endsWith('.manifest.json')
		? SigDatabaseSet.openManifest(src)
		: SigDatabase.open(src);
}

/** bump when the emitted store *format* changes, so a regeneration is forced even if the bundle is unchanged */
const formatVersion = 9;

/** base has no NAMESPACE, so the temporaries its `zzz.R` binds and removes again (`f`, `i`, `env`, ...) count as exports; they have no topic and no file */
function leftOver(db: PackageSignatureSource, pkg: string, name: BrandedIdentifier): boolean {
	const fn = pkg === 'base' ? db.functionByName(pkg, name) : undefined;
	return fn !== undefined && fn.topic === undefined && fn.file === undefined && fn.props.every(p => p === 'exported');
}

function bundleFingerprint(db: PackageSignatureSource): string {
	if(db instanceof SigDatabaseSet) {
		return `${db.manifest.date}|${db.manifest.shards.map(s => s.hash).join(',')}`;
	}
	if(db instanceof SigDatabase) {
		return db.content?.hash ?? db.content?.date ?? '';
	}
	return '';
}

async function main(): Promise<void> {
	const out = path.join(__dirname, '..', 'src', 'data', 'r-base-packages.generated.ts');
	const db = await openDefault();
	if(db === undefined) {
		info('gen-base-packages: no bundled sigdb found; keeping the committed store');
		return;
	}
	const fingerprint = `v${formatVersion}|${bundleFingerprint(db)}`;
	if(fs.existsSync(out)) {
		const existing = fs.readFileSync(out, 'utf8').match(/bundle: (.+)/)?.[1]?.trim();
		if(existing === fingerprint) {
			db.close();
			info('gen-base-packages: bundle unchanged; store is up to date');
			return;
		}
	}
	const packages: Record<string, [string, string]> = {};
	let newest = '0.0.0';
	const base = db.packageNames().filter(pkg => db.isBaseR(pkg)).sort();
	for(const pkg of base) {
		const versions = db.coreVersions(pkg);
		if(versions && versions.length > 0) {
			const last = versions[versions.length - 1].str;
			packages[pkg] = [versions[0].str, last];
		}
	}
	for(const [, last] of Object.values(packages)) {
		newest = RVersion.compare(last, newest) > 0 ? last : newest;
	}
	const current = Object.keys(packages).filter(pkg => packages[pkg][1] === newest).sort();
	// the order a shared export is claimed in: R's search path (`base` loses to every attached package), unattached packages last
	const claimOrder = [
		...AttachedBasePackages.filter(pkg => pkg !== 'base' && current.includes(pkg)),
		...current.filter(pkg => pkg === 'base' || !AttachedBasePackages.includes(pkg))
	];
	// the exports of each current base package, each under its first owner (`sd` -> `stats`)
	const claimed = new Set<BrandedIdentifier>();
	const exportsByPackage: Record<string, string[]> = {};
	const generics = new Set<BrandedIdentifier>();
	let exportCount = 0;
	for(const pkg of claimOrder) {
		const names: BrandedIdentifier[] = [];
		for(const name of db.lookup(pkg)?.exported ?? []) {
			if(!claimed.has(name) && !leftOver(db, pkg, name)) {
				claimed.add(name);
				names.push(name);
			}
		}
		exportsByPackage[pkg] = names.sort();
		exportCount += names.length;
		if(AttachedBasePackages.includes(pkg)) {
			for(const name of db.lookup(pkg)?.exported ?? []) {
				if(db.functionByName(pkg, name)?.callees?.some(c => DispatchCallees.has(c))) {
					generics.add(name);
				}
			}
		}
	}
	db.close();

	const packagesInline = Object.keys(packages).sort()
		.map(pkg => `${JSON.stringify(pkg)}:[${JSON.stringify(packages[pkg][0])},${JSON.stringify(packages[pkg][1])}]`)
		.join(',');
	const exportLines = current
		.map(pkg => `\t\t${JSON.stringify(pkg)}:[${exportsByPackage[pkg].map(n => JSON.stringify(n)).join(',')}],`)
		.join('\n');
	const body = '/*\n'
		+ ` * GENERATED from the flowr-sigdb bundle by scripts/gen-base-packages.ts on ${new Date().toISOString().slice(0, 10)} -- do not edit.\n`
		+ ` * bundle: ${fingerprint}\n`
		+ ' * newestRVersion: newest R release in the database. current: its base packages. packages: [first, last]\n'
		+ ' * core R-version per package. exportsByPackage: each current base package to its exported names\n'
		+ ' * (inverted to an export -> owning-package lookup on first use, so a package name is not repeated).\n'
		+ ' * generics: the exports of the attached base packages whose body dispatches (UseMethod and friends).\n'
		+ ' */\n'
		+ 'export const RBasePackageStore = {\n'
		+ `\tnewestRVersion: ${JSON.stringify(newest)},\n`
		+ `\tcurrent: [${current.map(n => JSON.stringify(n)).join(',')}],\n`
		+ `\tpackages: {${packagesInline}},\n`
		+ '\texportsByPackage: {\n'
		+ exportLines + '\n'
		+ '\t},\n'
		+ `\tgenerics: [${[...generics].sort().map(n => JSON.stringify(n)).join(',')}]\n`
		+ '} as const satisfies {\n'
		+ '\treadonly newestRVersion:   string;\n'
		+ '\treadonly current:          readonly string[];\n'
		+ '\treadonly packages:         Readonly<Record<string, readonly [first: string, last: string]>>;\n'
		+ '\treadonly exportsByPackage: Readonly<Record<string, readonly string[]>>;\n'
		+ '\treadonly generics:         readonly string[];\n'
		+ '};\n';
	fs.writeFileSync(out, body);
	info(`gen-base-packages: wrote ${Object.keys(packages).length} base packages (${current.length} current, ${exportCount} exports, ${generics.size} generics) to ${path.relative(process.cwd(), out)}`);
}

main().catch(e => {
	console.error(`gen-base-packages failed: ${(e as Error).message}`);
	process.exitCode = 1;
});
