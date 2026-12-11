// What every generated page shares: template, spliced parts, version marker and writing
import fs from 'fs';
import { execFileSync } from 'child_process';
import path from 'path';
import { transformSync } from 'esbuild';
import { fillVersion, versionMarker } from './version-marker';

interface Page {
	/** what a template calls the page in `<!--NAV:...-->` */
	readonly id:    string;
	/** relative to the site root */
	readonly dir:   string;
	readonly label: string;
}

const Pages: readonly Page[] = [
	{ id: 'landing', dir: '', label: 'Landing Page' },
	{ id: 'playground', dir: 'wiki/playground', label: 'Playground' },
	{ id: 'sigdb', dir: 'wiki/sigdb', label: 'Signature DB' },
	{ id: 'capabilities', dir: 'wiki/capabilities', label: 'Capabilities' },
	{ id: 'benchmark', dir: 'wiki/stats/benchmark', label: 'Benchmarks' }
];

const Wiki = 'https://github.com/flowr-analysis/flowr/wiki';

const Protected = /<(script|style|pre|textarea)\b[^>]*>[\s\S]*?<\/\1>/gi;

const Inline = /^<(style|script)>([\s\S]*)<\/\1>$/;
const Marker = /\0(\d+)\0/g;

const Palette = /^<!--THEME-(LIGHT|DARK)\n([\s\S]*?)\n-->\n/gm;

const FooterNotes = /^<!--FOOTER-NOTES\n([\s\S]*?)\n-->\n/gm;

function partial(name: string): string {
	return fs.readFileSync(path.join('scripts', 'partials', name), 'utf8').trimEnd();
}

function page(id: string): Page {
	const found = Pages.find(p => p.id === id);
	if(found === undefined) {
		throw new Error(`there is no page named ${id}`);
	}
	return found;
}

function reach(from: Page, to: Page): string {
	return `${path.posix.relative(from.dir, to.dir)}/`;
}

function pageLinks(from: Page): string {
	return Pages.filter(p => p !== from).map(p => `<a href="${reach(from, p)}" target="_blank" rel="noopener">${p.label}</a>`).join('\n');
}

function nav(from: Page): string {
	return `${pageLinks(from)}\n<a href="${Wiki}" target="_blank" rel="noopener">Wiki</a>`;
}

function controls(): string {
	return partial('controls.html')
		.replaceAll('<!--ICON-->', '16');
}

function reachRoot(from: Page): string {
	return from.dir === '' ? '' : `${path.posix.relative(from.dir, '')}/`;
}

function footer(from: Page, notes: string): string {
	return partial('footer.html')
		.replace('<!--FOOTER-ROOT-->', reachRoot(from))
		.replace('<!--FOOTER-PAGES-->', pageLinks(from))
		.replace('<!--FOOTER-NOTES-->', notes ? `<p class="notes">${notes}</p>` : '');
}

/** dark colors are needed twice (explicit theme + media query); a page adds colors via THEME-LIGHT/THEME-DARK, THEME-CSS:own skips the shared palette */
function fillTheme(text: string): string {
	const more: Record<string, string> = { LIGHT: '', DARK: '' };
	return text
		.replace(Palette, (_, half: string, lines: string) => {
			more[half] = `${lines}\n`;
			return '';
		})
		.replace(/<!--THEME-CSS(:own)?-->/, (_, own?: string) => {
			const source = own ? '<!--MORE-->\n<!--DARK-->\n<!--MORE-->\n' : `${partial('theme.css')}\n`;
			const [light, dark] = source.split('<!--DARK-->\n').map((half, at) => half.replace('<!--MORE-->\n', more[at === 0 ? 'LIGHT' : 'DARK']));
			return [
				`:root {\n${light}}`,
				`:root[data-theme="dark"] {\n${dark}}`,
				`@media (prefers-color-scheme: dark) {\n\t:root:not([data-theme="light"]) {\n${dark.replace(/^(?=.)/gm, '\t')}\t}\n}`
			].join('\n');
		});
}

function fillParts(text: string): string {
	/* pulled out first, as the footer may precede the FOOTER-NOTES block */
	let notes = '';
	const stripped = text.replace(FooterNotes, (_, lines: string) => {
		notes = lines;
		return '';
	});
	return fillTheme(stripped)
		.replace('<!--BASE-CSS-->', () => partial('base.css'))
		.replace('<!--BAR-CSS-->', () => partial('bar.css'))
		.replace('<!--FOOTER-CSS-->', () => partial('footer.css'))
		.replace('<!--CHROME-SCRIPT-->', () => partial('chrome.html'))
		.replace(/<!--NAV:([\w-]+)-->/, (_, id: string) => nav(page(id)))
		.replace(/<!--CONTROLS:[\w-]+-->/, () => controls())
		.replace(/<!--FOOTER:([\w-]+)-->/, (_, id: string) => footer(page(id), notes));
}

/** The template `name` from `scripts/` with its parts and version placeholders filled in */
export function template(...name: readonly string[]): string {
	return fillVersion(fillParts(fs.readFileSync(path.join('scripts', ...name), 'utf8')), versionMarker());
}

function minifyInline(block: string): string {
	const match = Inline.exec(block);
	if(match === null) {
		return block;
	}
	const [, tag, code] = match;
	const out = transformSync(code, { loader: tag === 'style' ? 'css' : 'js', minify: true, legalComments: 'none' }).code.trim();
	return `<${tag}>${out}</${tag}>`;
}

/** drops indentation and blank lines and minifies inline css and js; one element per line stays so diffs of committed pages stay small */
export function compact(page: string): string {
	const kept: string[] = [];
	return page
		.replace(Protected, block => `\0${kept.push(minifyInline(block)) - 1}\0`)
		.replace(/^[ \t]+/gm, '')
		.replace(/\n{2,}/g, '\n')
		.trim()
		.replace(Marker, (_, at: string) => kept[Number(at)]);
}

// a page opened from disk has no server answering folder links, so an `index.html` points them at `index.html`
const LocalLinks = `<script>
	(function() {
		if(!/(^|\\/)index\\.html$/.test(location.pathname)) { return; }
		for(const a of document.querySelectorAll('a[href]')) {
			const href = a.getAttribute('href');
			const folder = /^([^?#]*\\/)([?#].*)?$/.exec(href);
			if(folder && !/^[a-z]+:|^\\/\\//i.test(href)) { a.setAttribute('href', folder[1] + 'index.html' + (folder[2] ?? '')); }
		}
	})();
</script>`;

/** Writes `page` compacted to `target`, returns the bytes written */
export function committedNote(target: string): string {
	try {
		execFileSync('git', ['check-ignore', '-q', target], { stdio: 'ignore' });
		return ', not committed';
	} catch(e) {
		/* status 1 is "not ignored" */
		return (e as { status?: number }).status === 1 ? '' : ', commit state unknown';
	}
}

/** returns the bytes written */
export function writePage(target: string, page: string): number {
	const out = compact(page.replace('</body>', `${LocalLinks}\n</body>`)) + '\n';
	fs.mkdirSync(path.dirname(target), { recursive: true });
	fs.writeFileSync(target, out);
	return out.length;
}
