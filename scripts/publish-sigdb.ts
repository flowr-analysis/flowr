// Publishes the sigdb shards to the GitHub Release `sigdb-v<version>` and/or the GHCR data image and regenerates `sigdb.remote.json`.
// Dry run unless `--confirm`; `--target=release|ghcr` for one, `--tag=` for an existing release. Env: FLOWR_SIGDB_IMAGE, GH_REPO.
import fs from 'fs';
import os from 'os';
import path from 'path';
import { execFileSync } from 'child_process';
import { writeRemotePointer } from './sigdb-remote';

const root = path.resolve(__dirname, '..');
const bundleDir = path.join(root, 'src', 'data', 'sigdb');
const image = process.env.FLOWR_SIGDB_IMAGE ?? 'ghcr.io/flowr-analysis/flowr-sigdb';

const args = new Set(process.argv.slice(2));
const confirm = args.has('--confirm');
const targetArg = [...args].find(a => a.startsWith('--target='))?.slice('--target='.length) ?? 'both';
const targets = targetArg === 'both' ? ['release', 'ghcr'] : [targetArg];

function run(cmd: string, cmdArgs: string[], { dryRunSafe = false } = {}): string {
	const printable = `${cmd} ${cmdArgs.join(' ')}`;
	if(!confirm && !dryRunSafe) {
		console.log(`   [dry-run] ${printable}`);
		return '';
	}
	console.log(`   $ ${printable}`);
	return execFileSync(cmd, cmdArgs, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }).trim();
}

function haveTool(cmd: string): boolean {
	try {
		execFileSync(cmd, ['--version'], { stdio: 'ignore' });
		return true;
	} catch{
		return false;
	}
}

async function bundleAssets(tag: string): Promise<string[]> {
	if(!fs.existsSync(bundleDir)) {
		throw new Error(`no sigdb bundle at ${bundleDir} -- generate it first with the extractor, then copy into src/data/sigdb`);
	}
	const { downloadable } = await writeRemotePointer({ bundleDir, skipVerification: true, tag });
	console.log(`regenerated sigdb.remote.json (${downloadable.length} shards) -- commit it so clients auto-sync`);
	return downloadable.map((f: string) => path.join(bundleDir, f));
}

function publishRelease(tag: string, version: string, assets: string[]): void {
	if(!haveTool('gh')) {
		throw new Error('the GitHub CLI `gh` is required for --target=release (and you must be logged in)');
	}
	const repoFlag = process.env.GH_REPO ? ['--repo', process.env.GH_REPO] : [];
	console.log(`-> GitHub Release ${tag} (${assets.length} assets)`);
	let exists = false;
	if(confirm) {
		try {
			execFileSync('gh', ['release', 'view', tag, ...repoFlag], { cwd: root, stdio: 'ignore' });
			exists = true;
		} catch{ /* no such release yet */ }
	}
	if(!exists) {
		run('gh', ['release', 'create', tag, ...repoFlag, '--title', `flowr-sigdb ${version}`,
			'--notes', `Signature database bundle harmonised with flowR ${version}.`, '--verify-tag']);
	}
	run('gh', ['release', 'upload', tag, ...repoFlag, '--clobber', ...assets]);
}

function publishGhcr(version: string): void {
	if(!haveTool('docker')) {
		throw new Error('docker is required for --target=ghcr (and you must be logged in to ghcr.io)');
	}
	const tags = [`${image}:${version}`, `${image}:latest`];
	console.log(`-> GHCR data image ${tags.join(', ')}`);
	const dockerfile = [
		'FROM busybox:stable',
		'LABEL org.opencontainers.image.source=https://github.com/flowr-analysis/flowr',
		`LABEL org.opencontainers.image.version=${version}`,
		'COPY sigdb/ /data/sigdb/'
	].join('\n');
	const dfPath = path.join(os.tmpdir(), `flowr-sigdb-${version}.Dockerfile`);
	if(confirm) {
		fs.writeFileSync(dfPath, dockerfile + '\n');
	} else {
		console.log('   [dry-run] would write data-image Dockerfile:\n' + dockerfile.replace(/^/gm, '     '));
	}
	try {
		run('docker', ['build', '-f', dfPath, ...tags.flatMap(t => ['-t', t]), path.join(bundleDir, '..')]);
		for(const t of tags) {
			run('docker', ['push', t]);
		}
	} finally {
		if(confirm && fs.existsSync(dfPath)) {
			fs.rmSync(dfPath);
		}
	}
}

async function main(): Promise<void> {
	const version = (JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')) as { version: string }).version;
	const tag = [...args].find(a => a.startsWith('--tag='))?.slice('--tag='.length) ?? `sigdb-v${version}`;
	const assets = await bundleAssets(tag);
	const totalMb = (assets.reduce((n, f) => n + fs.statSync(f).size, 0) / 1e6).toFixed(1);
	console.log(`flowr-sigdb publisher -- version ${version}, ${assets.length} shards (${totalMb} MB)${confirm ? '' : '  [DRY RUN: pass --confirm to publish]'}`);
	console.log(assets.map(a => `   - ${path.basename(a)}`).join('\n'));

	for(const t of targets) {
		if(t === 'release') {
			publishRelease(tag, version, assets);
		} else if(t === 'ghcr') {
			publishGhcr(version);
		} else {
			throw new Error(`unknown --target=${t} (expected release, ghcr, or both)`);
		}
	}
	console.log(confirm ? 'done.' : 'dry run complete -- re-run with --confirm to publish.');
}

void (async() => {
	try {
		await main();
	} catch(e) {
		console.error(`publish-sigdb: ${(e as Error).message}`);
		process.exit(1);
	}
})();
