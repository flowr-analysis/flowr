// Regenerates the committed link file `src/data/sigdb/sigdb.remote.json` (tag, repo, sha256 and size of each shard): `npm run sigdb:remote -- --tag=sigdb-v2.11.2 [--repo=owner/repo]`

import fs from 'fs';
import path from 'path';
import https from 'https';
import { sha256File, SigDbRemoteFileName, type SigDbRemote } from '../src/project/sigdb/sigdb-download';
import { info } from './script-log';

const RepoRoot = path.resolve(__dirname, '..');

async function tagExistsOnGitHub(owner: string, repo: string, tag: string): Promise<boolean> {
	return new Promise((resolve, reject) => {
		const url = `https://api.github.com/repos/${owner}/${repo}/releases/tags/${tag}`;
		https.get(url, { headers: { 'User-Agent': 'flowr-sigdb-remote' } }, (res) => {
			resolve(res.statusCode === 200);
		}).on('error', reject);
	});
}

export interface WriteRemotePointerOptions {
	/** default `<repo>/src/data/sigdb` */
	readonly bundleDir?:        string
	readonly tag?:              string
	/** the GitHub `owner/repo`, default `$GH_REPO` or `flowr-analysis/flowr` */
	readonly repo?:             string
	readonly skipVerification?: boolean
}

export interface WriteRemotePointerResult {
	readonly out:          string
	readonly downloadable: readonly string[]
	readonly totalBytes:   number
	readonly shards:       SigDbRemote['shards']
}

const resolveBundleDir = (opts: WriteRemotePointerOptions): string => opts.bundleDir ?? path.join(RepoRoot, 'src', 'data', 'sigdb');

function resolveTagRepo(opts: WriteRemotePointerOptions): { tag: string, repo: string } {
	if(!opts.tag) {
		throw new Error('tag must be explicitly provided via --tag=<tag> (auto-generation from package.json is disabled for safety)');
	}
	return {
		tag:  opts.tag,
		repo: opts.repo ?? process.env.GH_REPO ?? 'flowr-analysis/flowr'
	};
}

const ShardExts = ['.br', '.zst'] as const;

function downloadableShards(bundleDir: string): string[] {
	return fs.existsSync(bundleDir)
		? fs.readdirSync(bundleDir).filter(f => ShardExts.some(e => f.endsWith(e))).sort()
		: [];
}

/** Cheap check (tag, repo, shard set, sizes, mtimes) so a build can skip re-hashing the large shards. */
function remotePointerUpToDate(opts: WriteRemotePointerOptions = {}): boolean {
	const bundleDir = resolveBundleDir(opts);
	const out = path.join(bundleDir, SigDbRemoteFileName);
	const downloadable = downloadableShards(bundleDir);
	if(downloadable.length === 0 || !fs.existsSync(out)) {
		return false;
	}
	let remote: SigDbRemote;
	try {
		remote = JSON.parse(fs.readFileSync(out, 'utf8')) as SigDbRemote;
	} catch{
		return false;
	}
	const { tag, repo } = resolveTagRepo(opts);
	const recorded = Object.keys(remote.shards ?? {}).sort();
	if(remote.tag !== tag || remote.repo !== repo || recorded.length !== downloadable.length || recorded.some((f, i) => f !== downloadable[i])) {
		return false;
	}
	const pointerMtime = fs.statSync(out).mtimeMs;
	return downloadable.every(f => {
		const st = fs.statSync(path.join(bundleDir, f));
		return remote.shards[f].bytes === st.size && st.mtimeMs <= pointerMtime;
	});
}

/** (Re)writes the link file for the downloadable shards in the bundle dir */
export async function writeRemotePointer(opts: WriteRemotePointerOptions = {}): Promise<WriteRemotePointerResult> {
	const bundleDir = resolveBundleDir(opts);
	const { tag, repo } = resolveTagRepo(opts);

	if(!opts.skipVerification) {
		const [owner, repoName] = repo.split('/');
		if(!await tagExistsOnGitHub(owner, repoName, tag)) {
			throw new Error(`GitHub release tag "${tag}" does not exist in ${repo}`);
		}
	}

	const downloadable = downloadableShards(bundleDir);
	if(downloadable.length === 0) {
		throw new Error(`no downloadable shards in ${bundleDir} (expected current.*.br / current.*.zst etc.) -- copy a bundle in first`);
	}

	const shards: SigDbRemote['shards'] = {};
	let totalBytes = 0;
	for(const f of downloadable) {
		const bytes = fs.statSync(path.join(bundleDir, f)).size;
		totalBytes += bytes;
		shards[f] = { sha256: sha256File(path.join(bundleDir, f)), bytes };
	}

	const remote: SigDbRemote = { format: 'flowr-sigdb-remote', schema: 1, tag, repo, shards };
	const out = path.join(bundleDir, SigDbRemoteFileName);
	fs.writeFileSync(out, JSON.stringify(remote, null, '\t') + '\n');
	return { out, downloadable, totalBytes, shards };
}

function parseArgs(argv: readonly string[]): WriteRemotePointerOptions {
	return {
		tag:  argv.find(a => a.startsWith('--tag='))?.slice('--tag='.length),
		repo: argv.find(a => a.startsWith('--repo='))?.slice('--repo='.length)
	};
}

if(require.main === module) {
	void (async() => {
		try {
			const opts = parseArgs(process.argv.slice(2));
			if(!remotePointerUpToDate(opts)) {
				const { out, downloadable, totalBytes } = await writeRemotePointer(opts);
				info(`sigdb:sync: wrote ${path.relative(RepoRoot, out)} -- ${downloadable.length} shards (${(totalBytes / 1e6).toFixed(1)} MB)`);
			}
		} catch(e) {
			info(`sigdb:sync: skipped -- ${(e as Error).message}`);
		}
	})();
}
