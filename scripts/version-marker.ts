import { execFileSync } from 'child_process';
import { flowrVersion } from '../src/util/version';

const Repository = 'https://github.com/flowr-analysis/flowr';

// what the pages are built from, so a commit that only regenerates documentation keeps a release build a release
const BuildInputs = ['src', 'scripts', 'package.json', 'package-lock.json'];

export interface VersionMarker {
	/** a `*` marks a build that is ahead of its release */
	readonly label:   string;
	/** the release notes, or the commit of the build */
	readonly href:    string;
	readonly title:   string;
	/** the tag of the release the build is based on */
	readonly release: string;
}

/** `undefined` where git cannot answer (no repository, no tags) */
function git(...args: readonly string[]): string | undefined {
	try {
		return execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
	} catch{
		return undefined;
	}
}

// a release is tagged only after its workflow ran, so its `[release:<kind>] <version>` commit must count as released
function pendingRelease(since: string): { readonly version: string, readonly commit: string } | undefined {
	const log = git('log', '-1', '--format=%H %s', '--grep', '^\\[release:', `${since}..HEAD`) ?? '';
	const match = /^(\w+) \[release:\w+] (\d+\.\d+\.\d+)/.exec(log);
	return match ? { commit: match[1], version: match[2] } : undefined;
}

function releaseBuild(version: string): VersionMarker {
	return {
		label:   version,
		href:    `${Repository}/releases/tag/${version}`,
		title:   `the release notes of flowR ${version}`,
		release: version
	};
}

/** a build with commits after its release touching {@link BuildInputs}, or uncommitted changes, is a development build (`*`) */
export function versionMarker(): VersionMarker {
	const tag = `v${flowrVersion().format()}`;
	const commit = git('rev-parse', 'HEAD');

	if(commit === undefined) {
		return releaseBuild(tag);
	}
	const pending = pendingRelease(tag);
	const base = pending?.commit ?? tag;
	const version = pending ? `v${pending.version}` : tag;

	const changed = git('diff', '--name-only', base, 'HEAD', '--', ...BuildInputs);
	const dirty = git('status', '--porcelain', '--', ...BuildInputs) !== '';

	if(changed === '' && !dirty) {
		return releaseBuild(version);
	}
	const commits = changed === undefined ? undefined : Number(git('rev-list', '--count', `${base}..HEAD`, '--', ...BuildInputs) ?? '0');
	const uncommitted = dirty ? ' with uncommitted changes' : '';
	const since = commits === undefined ? `built after ${version}`
		: commits === 0 ? `${version}${uncommitted || ' rebuilt'}`
			: `${commits === 1 ? '1 commit' : `${commits} commits`} after ${version}${uncommitted && `,${uncommitted}`}`;

	return {
		label:   `${version}*`,
		href:    `${Repository}/commit/${commit}`,
		title:   `a development build of flowR, ${since} (${commit.slice(0, 7)})`,
		release: version
	};
}

// fetches the release name and date from GitHub on the first hover, never on load
const VersionScript = `<script>
	(function() {
		const tag = document.getElementById('version');
		if(!tag || !tag.dataset.release) { return; }
		const said = tag.title;
		const ahead = tag.textContent.trim().endsWith('*');
		let asked = false;
		const name = () => {
			if(asked) { return; }
			asked = true;
			fetch('${Repository.replace('github.com', 'api.github.com/repos')}/releases/tags/' + tag.dataset.release)
				.then(r => r.ok ? r.json() : Promise.reject(r.status))
				.then(release => {
					if(release.name) {
						const when = release.published_at
							? new Date(release.published_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
							: '';
						const also = when ? release.name + ', released ' + when : release.name;
						tag.title = ahead ? said + ' \u00b7 ' + also : also;
					}
				})
				.catch(() => { /* keep the title */ });
		};
		tag.addEventListener('pointerenter', name);
		tag.addEventListener('focus', name);
	})();
</script>`;

const VersionLink = '<a class="version" id="version" data-release="<!--VERSION-RELEASE-->" href="<!--VERSION-HREF-->" target="_blank" rel="noopener" title="<!--VERSION-TITLE-->"><!--VERSION-LABEL--></a>';

/** Fills the version placeholders of a page template */
export function fillVersion(page: string, marker: VersionMarker): string {
	return page
		.replaceAll('<!--VERSION-LINK-->', VersionLink)
		.replaceAll('<!--VERSION-HREF-->', marker.href)
		.replaceAll('<!--VERSION-TITLE-->', marker.title)
		.replaceAll('<!--VERSION-RELEASE-->', marker.release)
		.replaceAll('<!--VERSION-LABEL-->', marker.label)
		.replaceAll('<!--VERSION-SCRIPT-->', VersionScript);
}
