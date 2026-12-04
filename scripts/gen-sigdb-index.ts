// Generates the signature browser `wiki/sigdb/index.html`: one self-contained file with the gzipped, base64-encoded
// name table inside, so nothing is fetched. A few MB, so it is not committed but published to `gh-pages`.
import { AmbientWording } from '../src/dataflow/environments/ambient-effect';
import fs from 'fs';
import path from 'path';
import { build } from 'esbuild';
import { wordDocsForPage, ambientWordsForPage, encode, guardsForPage, pack, rawForPage, readSigIndex } from './sigdb-index';
import { template, writePage, committedNote } from './html-page';

/** an iife, as module scripts are CORS-blocked when opened from disk */
async function pageScript(): Promise<string> {
	const bundled = await build({
		entryPoints:   [path.join('scripts', 'sigdb-page', 'main.ts')],
		bundle:        true,
		write:         false,
		minify:        true,
		format:        'iife',
		platform:      'browser',
		target:        'es2022',
		legalComments: 'none',
		logLevel:      'error'
	});
	return bundled.outputFiles[0].text;
}

const SiteUrl = 'https://flowr-analysis.github.io/flowr';
const Target = path.join('wiki', 'sigdb');

const group = (n: number): string => n.toLocaleString('en-US');

const OpenSearchDescription = `<?xml version="1.0" encoding="UTF-8"?>
<OpenSearchDescription xmlns="http://a9.com/-/spec/opensearch/1.1/">
	<ShortName>flowR sigdb</ShortName>
	<Description>Search the R functions flowR knows across base R and CRAN packages.</Description>
	<InputEncoding>UTF-8</InputEncoding>
	<!-- browsers pick the first image they can draw, and most of them will not take an svg for this -->
	<Image height="16" width="16" type="image/png">${SiteUrl}/wiki/img/flowR-mark-red-16.png</Image>
	<Image height="32" width="32" type="image/png">${SiteUrl}/wiki/img/flowR-mark-red-32.png</Image>
	<Image height="16" width="16" type="image/svg+xml">${SiteUrl}/wiki/img/flowR-mark-red.svg</Image>
	<Url type="text/html" method="get" template="${SiteUrl}/wiki/sigdb/?q={searchTerms}"/>
	<Url type="application/opensearchdescription+xml" rel="self" template="${SiteUrl}/wiki/sigdb/opensearch.xml"/>
</OpenSearchDescription>
`;

async function main(): Promise<void> {
	if(process.env.FLOWR_LANDING_ONLY) {
		console.log('  FLOWR_LANDING_ONLY is set, skipping the signature browser');
		return;
	}
	const index = await readSigIndex();
	if(index === undefined) {
		console.log('  no signature database found, skipping the sigdb page');
		return;
	}
	const blobs = encode(index.packages);
	const kinds = JSON.stringify(Object.fromEntries(index.kinds)).replaceAll('</', '<\\/');
	const stated = JSON.stringify(Object.fromEntries([...index.stated].map(([name, entries]) =>
		[name, entries.map(({ pkg, props, args, ambient }) =>
			[pkg, props.join('|'), (args ?? []).map(([arg, roles]) => arg + ':' + roles.join('|')).join(','),
				...ambient === undefined ? [] : [ambient.map(({ family, accesses }) => [family, accesses.map(a => [a.part, a.access, AmbientWording.access(a), AmbientWording.members(a), AmbientWording.conditions(a)])])]])
		]))).replaceAll('</', '<\\/');
	/* a replacement function, as the bundle holds `$` followed by a backtick */
	const script = await pageScript();
	const page = Template
		.replaceAll('<!--UPDATED-->', index.updated)
		.replaceAll('<!--PACKAGES-->', group(index.packages.length))
		.replaceAll('<!--FUNCTIONS-->', group(blobs.count))
		.replace('<!--MAIN-SCRIPT-->', () => script)
		.replace('"<!--KINDS-->"', kinds)
		.replace('"<!--STATED-->"', stated)
		.replace('"<!--FORMALS-->"', JSON.stringify(Object.fromEntries(index.formals)).replaceAll('</', '<\\/'))
		.replace('"<!--TOPICS-->"', JSON.stringify(Object.fromEntries(index.topics)).replaceAll('</', '<\\/'))
		.replace('<!--TOPICS-COMPLETE-->', String(index.topicsComplete))
		.replace('"<!--GUARDS-->"', JSON.stringify(guardsForPage()).replaceAll('</', '<\\/'))
		.replace('"<!--GROUPS-->"', JSON.stringify(Object.fromEntries(index.groups)).replaceAll('</', '<\\/'))
		.replace('"<!--DOCS-->"', JSON.stringify(wordDocsForPage()).replaceAll('</', '<\\/'))
		.replace('"<!--AMBIENT-WORDS-->"', JSON.stringify(ambientWordsForPage()).replaceAll('</', '<\\/'))
		.replace('<!--RAW-->', () => rawForPage(index.stated))
		.replace('"<!--GENERICS-->"', JSON.stringify([...index.generics].sort().join('\n')).replaceAll('</', '<\\/'))
		.replace('<!--DATA-->', pack(blobs.packages, blobs.names));

	const target = path.join(Target, 'index.html');
	writePage(target, page);
	console.log(`  wrote ${target} (${group(index.packages.length)} packages, ${group(blobs.count)} names, ${group(index.stated.size)} flowR signatures, ${group(index.formals.size)} base R signatures, ${(page.length / 1024 / 1024).toFixed(1)} MB${committedNote(target)})`);

	const descriptionTarget = path.join(Target, 'opensearch.xml');
	fs.writeFileSync(descriptionTarget, OpenSearchDescription);
	console.log(`  wrote ${descriptionTarget}`);
}

const Template = template('landing-sigdb-template.html');

void main();
