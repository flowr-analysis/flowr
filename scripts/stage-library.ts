// Stages the built library in `dist/src` (what publish-library and pack-library pack): the manifest with `main`/`types` relative to that root and without repository-only fields
import fs from 'fs';
import path from 'path';
import { guard } from '../src/util/assert';

const Staged = path.join('dist', 'src');

const Alongside = ['.npmignore', 'README.md', 'LICENSE'];

const RepositoryOnly = new Set(['scripts', 'devDependencies', 'release-it', 'typedocOptions', 'allowScripts']);

function stagedManifest(): string {
	const manifest = JSON.parse(fs.readFileSync('package.json', 'utf-8')) as Record<string, unknown> & { main?: string, types?: string };
	function fromPackageRoot(field: 'main' | 'types') {
		const value = manifest[field];
		if(value === undefined) {
			return;
		}
		const prefix = `${Staged.replaceAll(path.sep, '/')}/`;
		guard(value.startsWith(prefix), `package.json "${field}" has to point into ${prefix}, got "${value}"`);
		manifest[field] = value.slice(prefix.length);
	}
	fromPackageRoot('main');
	fromPackageRoot('types');
	const kept = Object.fromEntries(Object.entries(manifest).filter(([field]) => !RepositoryOnly.has(field)));
	return JSON.stringify(kept, null, 2) + '\n';
}

function main(): void {
	guard(fs.existsSync(path.join(Staged, 'index.js')), `${Staged}/index.js is missing, run \`npm run build\` first`);
	for(const file of Alongside) {
		fs.copyFileSync(file, path.join(Staged, file));
	}
	fs.writeFileSync(path.join(Staged, 'package.json'), stagedManifest());
	console.log(`  staged ${Staged} (${Alongside.join(', ')}, package.json)`);
}

main();
