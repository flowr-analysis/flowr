import type { FlowrCapability } from '../r-bridge/data/types';
import { unescapeArg } from '../util/text/args';
import { flowrCapabilities } from '../r-bridge/data/data';
import type { KnownParser } from '../r-bridge/parser';
import fs from 'fs';
import { execSync } from 'child_process';
import path from 'path';
import type { SerializedTestLabel, TestLabel, TestLabelContext } from '../../test/functionality/_helper/label';
import { TestSuites } from '../../test/functionality/summary-def';
import { FlowrGithubGroupName, flowrSourceFileUrl } from './doc-util/doc-files';
import { Playground } from '../util/text/playground-link';
import { highlightR, renderRToken, escapeHtml, type KnownNames } from '../util/text/r-highlight';
import { DefaultMap } from '../util/collections/defaultmap';
import { uniqueArray } from '../util/collections/arrays';
import { BuiltInOperators } from '../dataflow/environments/default-builtin-config/base-operators';
import { color, Colors } from '../util/text/ansi';

const testSuites = Object.values(TestSuites);
const maxSignatureTests = 3;
const preferredContext: TestLabelContext = 'dataflow';

interface SignatureTest {
	readonly name:    string;
	readonly file:    string;
	readonly line:    number;
	/** how many capabilities the test claims, as one that claims few of them demonstrates each of them better */
	readonly claimed: number;
	/** the author marked the test with a `// \@signature <id>` comment */
	readonly pinned?: boolean;
}

interface TestSourceIndex {
	readonly byCapability: DefaultMap<string, SignatureTest[]>;
	/** where each string literal of the test sources first appears, which also finds a test a helper labels (`optionCase('name', ...)`) */
	readonly literals:     ReadonlyMap<string, { readonly file: string, readonly line: number }>;
}

interface CapabilityInformation {
	readonly parser:      KnownParser;
	readonly info:        DefaultMap<string, TestLabel[]> | undefined
	readonly tests:       TestSourceIndex
	/** known R names to link in the signature browser; omit or empty links none */
	readonly knownNames?: KnownNames
}

const labelCallRegex = /\blabel\(\s*(['"`])((?:\\.|(?!\1)[^])*?)\1\s*,\s*\[((?:[^[\]]|\[[^[\]]*\])*)\]/g;
const quotedStringRegex = /(['"])((?:\\.|(?!\1)[^])*?)\1/g;
const literalRegex = /(['"`])((?:\\.|(?!\1)[^\\\n])*)\1/g;
/* suites about the tooling around the analysis, whose tests rarely show what a capability means */
const toolingSuiteRegex = /\/(project|plugins?|cli|server|repl)\//;
const genericWords: ReadonlySet<string> = new Set(['empty', 'single', 'simple', 'basic', 'test', 'next', 'one', 'two', 'all', 'some', 'multiple', 'other', 'foo', 'bar']);
const operatorSpreadRegex = /\.{3}\s*BuiltInOperators\.byName\[\s*(['"])((?:\\.|(?!\1)[^])*?)\1\s*]\s*\.capabilities/g;

function claimedCapabilities(array: string): string[] {
	const ids = [...array.matchAll(quotedStringRegex)].map(([,, id]) => id).filter(id => capabilityNames.has(id));
	for(const [, , operator] of array.matchAll(operatorSpreadRegex)) {
		ids.push(...BuiltInOperators.byName[operator]?.capabilities ?? []);
	}
	return uniqueArray(ids);
}

/** a test name as the source spells it, with its escapes (`\\name`) resolved and kept on one line */
function unescapeSource(name: string): string {
	return unescapeArg(name).replace(/[\n\r\t]/g, ' ');
}

/** the capabilities a `// \@signature <ids>` comment on the line of `index` or the line above names */
function pinnedCapabilities(content: string, index: number): string[] {
	const from = content.lastIndexOf('\n', content.lastIndexOf('\n', index - 1) - 1) + 1;
	const marker = /@signature\b(.*)/.exec(content.slice(from, index));
	return marker === null ? [] : marker[1].split(/[\s,]+/).filter(id => capabilityNames.has(id));
}

function lineAt(content: string, index: number): number {
	return content.slice(0, index).split('\n').length;
}

function indexTestSources(): TestSourceIndex {
	const byCapability = new DefaultMap<string, SignatureTest[]>(() => []);
	const literals = new Map<string, { file: string, line: number }>();
	for(const { folder: testSourceFolder } of testSuites) {
		if(!fs.existsSync(testSourceFolder)) {
			continue;
		}
		const files = fs.readdirSync(testSourceFolder, { recursive: true, encoding: 'utf-8' }).filter(f => f.endsWith('.ts')).sort();
		for(const file of files) {
			const content = fs.readFileSync(path.join(testSourceFolder, file), 'utf-8');
			const source = `${testSourceFolder}/${file.split(path.sep).join('/')}`;
			let previousLine = 0;
			for(const match of content.matchAll(literalRegex)) {
				const name = unescapeSource(match[2]);
				const line = lineAt(content, match.index);
				if(!literals.has(name)) {
					literals.set(name, { file: source, line });
				}
				/* a marker pins the name of the test, the first literal of its line, never the code after it */
				if(line !== previousLine) {
					for(const id of pinnedCapabilities(content, match.index)) {
						byCapability.get(id).push({ name, file: source, line, claimed: 0, pinned: true });
					}
				}
				previousLine = line;
			}
			for(const match of content.matchAll(labelCallRegex)) {
				const ids = claimedCapabilities(match[3]);
				const test: SignatureTest = { name: unescapeSource(match[2]), file: source, line: lineAt(content, match.index), claimed: ids.length };
				for(const id of ids) {
					byCapability.get(id).push(test);
				}
			}
		}
	}
	return { byCapability, literals };
}

function displayName(name: string): string {
	return name.replace(/\$\{[^}]*}/g, '...').replace(/\s+/g, ' ').trim();
}

/** the words of a test name that say something, so `simple x` says nothing and `a call reads its arguments` a lot */
function telling(name: string): number {
	return displayName(name).toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length > 2 && !genericWords.has(w)).length;
}

/** lower is better: a pinned test wins, then a test that claims little and describes what it shows in words */
function signatureScore(test: SignatureTest, preferred: ReadonlySet<string>): number {
	return (test.pinned ? -1000 : 0) + test.claimed * 2
		+ (preferred.has(test.name.toLowerCase()) ? 0 : 6)
		+ (toolingSuiteRegex.test(test.file) ? 20 : 0)
		+ Math.max(0, 4 - telling(test.name)) * 6;
}

function pickSignatureTests(tests: readonly SignatureTest[], preferred: ReadonlySet<string>): SignatureTest[] {
	const unique = [...new Map(tests.map(t => [`${t.file}:${t.line}`, t])).values()];
	const named = unique.filter(t => /[A-Za-z0-9]/.test(displayName(t.name)));
	const picked = new Map<string, SignatureTest>();
	for(const t of named.sort((a, b) => signatureScore(a, preferred) - signatureScore(b, preferred) || a.name.length - b.name.length || a.file.localeCompare(b.file) || a.line - b.line)) {
		const key = displayName(t.name).toLowerCase();
		if(!picked.has(key)) {
			picked.set(key, t);
		}
	}
	return [...picked.values()].slice(0, maxSignatureTests);
}

function signatureTestsFor(info: CapabilityInformation, capability: FlowrCapability): SignatureTest[] {
	const recorded = info.info?.get(capability.id) ?? [];
	const preferred = new Set(recorded.filter(l => l.context.has(preferredContext)).map(l => l.name));
	/* a test a helper labels is found where its name is written */
	const located = recorded.flatMap(({ name, capabilities }) => {
		const at = info.tests.literals.get(name);
		return at === undefined ? [] : [{ name, claimed: capabilities.size, ...at }];
	});
	return pickSignatureTests([...info.tests.byCapability.get(capability.id), ...located], preferred);
}

function capabilitySearchUrl(id: string): string {
	return `https://github.com/search?q=${encodeURIComponent(`repo:${FlowrGithubGroupName}/flowr "'${id}'"`)}&type=code`;
}

const { capabilityNames, capabilityOfCode }: {
	capabilityNames:  ReadonlyMap<string, string>,
	capabilityOfCode: ReadonlyMap<string, string>
} = (() => {
	const names = new Map<string, string>();
	const codes = new Map<string, string>();
	function walk(capabilities: readonly FlowrCapability[]): void {
		for(const capability of capabilities) {
			names.set(capability.id, capability.name);
			for(const code of capability.code ?? []) {
				const other = codes.get(code);
				if(other !== undefined) {
					throw new Error(`both '${other}' and '${capability.id}' claim the code '${code}'`);
				}
				codes.set(code, capability.id);
			}
			if(capability.capabilities) {
				walk(capability.capabilities);
			}
		}
	}
	walk(flowrCapabilities.capabilities);
	return { capabilityNames: names, capabilityOfCode: codes };
})();

interface Prose {
	readonly knownNames?: KnownNames;
	readonly self?:       string;
	readonly linked:      Set<string>;
}

function proseOf(info: CapabilityInformation, self?: string): Prose {
	return { knownNames: info.knownNames, self, linked: new Set<string>() };
}

function caprefHtml(id: string, label: string): string {
	return `<a class="capref" href="#${escapeHtml(id)}" title="${escapeHtml(id)}">${label}</a>`;
}

function capabilityFor(code: string, prose?: Prose): string | undefined {
	const id = capabilityOfCode.get(code);
	if(prose === undefined || id === undefined || id === prose.self || prose.linked.has(id)) {
		return undefined;
	}
	prose.linked.add(id);
	return id;
}

const proseCodeToken = /\.{3}|%[^%\s]*%|[A-Za-z._][A-Za-z0-9._]*|<<-|->>|<-|->|\|>|=>|&&|\|\||:::|::|:=|:|\\\(|\[\[|\[|\$|@|~/g;

function proseCode(code: string, prose?: Prose): string {
	const out: string[] = [];
	let at = 0;
	for(const match of code.matchAll(proseCodeToken)) {
		if(match.index < at) {
			continue;
		}
		const token = match[0];
		out.push(escapeHtml(code.slice(at, match.index)));
		at = match.index + token.length;
		const rest = code.slice(at);
		if(code[match.index - 1] === '/') {
			out.push(escapeHtml(token));
			continue;
		}
		const isName = /^[A-Za-z.]/.test(token) && token !== '...';
		const replacement = isName && rest.startsWith('<-') ? token + '<-' : undefined;
		const shown = escapeHtml(replacement ?? token);
		const key = token.startsWith('%') ? '%%' : replacement ?? token;
		const id = capabilityFor(key, prose);
		const linkable = replacement !== undefined || !isName || capabilityOfCode.has(key) || /^\s*\(/.test(rest);
		const known = linkable ? prose?.knownNames : undefined;
		if(id !== undefined) {
			out.push(caprefHtml(id, shown));
		} else if(isName && known?.get(replacement ?? token) !== undefined) {
			out.push(renderRToken({ kind: 'call', text: replacement ?? token }, known));
		} else {
			out.push(shown);
		}
		at += replacement === undefined ? 0 : 2;
	}
	out.push(escapeHtml(code.slice(at)));
	return out.join('');
}

function linkHtml(label: string, href: string): string {
	const name = href.startsWith('#') ? capabilityNames.get(href.slice(1)) : undefined;
	if(name === undefined) {
		return `<a href="${escapeHtml(href)}"${/^https?:/.test(href) ? ' target="_blank" rel="noopener"' : ''}>${label}</a>`;
	}
	const id = href.slice(1);
	const shown = label.includes(id) ? label.replace(id, escapeHtml(name)) : label;
	return `<a class="capref" href="${escapeHtml(href)}" title="${id}">${shown}</a>`;
}

/** Drops every anchor from `html`, keeping what they wrap. */
function withoutLinks(html: string): string {
	return html.replace(/<a\b[^>]*>|<\/a>/g, '');
}

function inlineMarkdown(text: string, prose?: Prose): string {
	const spans: string[] = [];
	/* a code span in a link label: its own links would nest inside that link */
	const withinALink = new Set<number>();
	for(const [, id] of text.matchAll(/]\(#([^)]+)\)/g)) {
		prose?.linked.add(id);
	}
	return escapeHtml(text.replace(/(`+)([\s\S]+?)\1/g, (_, __: string, code: string) =>
		`\0${spans.push(`<code>${proseCode(code.replace(/^ (.*) $/s, '$1'), prose)}</code>`) - 1}\0`))
		.replace(/\[([^\]]+)]\(([^)]+)\)/g, (_, label: string, href: string) => {
			for(const [, at] of label.matchAll(/\0(\d+)\0/g)) {
				withinALink.add(Number(at));
			}
			return linkHtml(label, href);
		})
		.replace(/(^|\s)_([^\n]+?)_(?=[\s.,;:)]|$)/g, (_, before: string, italic: string) => `${before}<em>${italic}</em>`)
		.replace(/\0(\d+)\0/g, (_, at: string) => withinALink.has(Number(at)) ? withoutLinks(spans[Number(at)]) : spans[Number(at)]);
}

function inlineText(text: string, prose?: Prose): string {
	return withoutLinks(inlineMarkdown(text, prose));
}

function icon(id: string): string {
	return `<svg class="ico" aria-hidden="true"><use href="#${id}"/></svg>`;
}

const iconDefs = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${
	Object.entries({
		'i-play':  '<circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/>',
		'i-proof': '<path d="M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2"/><path d="M6.453 15h11.094"/><path d="M8.5 2h7"/>',
		'i-demo':  '<path d="m16 18 6-6-6-6"/><path d="m8 6-6 6 6 6"/>'
	}).map(([id, path]) => `<symbol id="${id}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${path}</symbol>`).join('')
}</defs></svg>`;

function fencedHtml(language: string, code: string, knownNames?: KnownNames): string {
	if(language === 'mermaid') {
		return `<figure class="diagram"><pre class="mermaid">${escapeHtml(code)}</pre></figure>`;
	}
	if(language === 'r') {
		return `<figure class="code"><a class="try" href="${Playground.link({ code })}" target="_blank" rel="noopener"`
			+ `${iconLabel('open in the playground')}>${icon('i-play')}</a>`
			+ `<pre><code class="language-r">${highlightR(code, knownNames)}</code></pre></figure>`;
	}
	return `<figure class="code"><pre><code>${escapeHtml(code)}</code></pre></figure>`;
}

function textHtml(text: string, prose?: Prose): string {
	const out: string[] = [];
	for(const block of text.split(/\n[ \t]*\n/)) {
		const lines = block.split('\n').filter(l => l.trim().length > 0);
		if(lines.length === 0) {
			continue;
		}
		if(/^\s*</.test(lines[0])) {
			out.push(lines.join('\n'));
		} else if(/^\s*[-*]\s/.test(lines[0])) {
			const items: string[] = [];
			for(const line of lines) {
				if(/^\s*[-*]\s/.test(line)) {
					items.push(inlineMarkdown(line.replace(/^\s*[-*]\s/, ''), prose));
				} else if(items.length > 0) {
					items[items.length - 1] += ' ' + inlineMarkdown(line.trim(), prose);
				}
			}
			out.push(`<ul>${items.map(i => `<li>${i}</li>`).join('')}</ul>`);
		} else {
			out.push(`<p>${lines.map(l => inlineMarkdown(l.trim(), prose)).join(' ')}</p>`);
		}
	}
	return out.join('\n');
}

function exampleHtml(markdown: string, prose?: Prose): string {
	return markdown.split('```').map((block, at) => {
		const fenced = at % 2 === 1 ? /^(\w*)\n([\s\S]*?)\n?$/.exec(block) : null;
		return fenced === null ? textHtml(block, prose) : fencedHtml(fenced[1], fenced[2], prose?.knownNames);
	}).filter(b => b.length > 0).join('\n');
}

function obtainDetailedInfos(): DefaultMap<string, TestLabel[]> | undefined {
	const out = new DefaultMap<string, TestLabel[]>(() => []);
	let foundAny = false;
	for(const file of testSuites.map(s => s.details).filter(f => fs.existsSync(f))) {
		foundAny = true;
		const base = JSON.parse(fs.readFileSync(file).toString()) as [string, SerializedTestLabel[]][];
		for(const [key, values] of base) {
			const target = out.get(key);
			for(const v of values) {
				target.push({ ...v, capabilities: new Set(v.capabilities), context: new Set(v.context) } satisfies TestLabel);
			}
		}
	}
	return foundAny ? out : undefined;
}

const shownContextCount = 3;

function testDetails(info: CapabilityInformation, capability: FlowrCapability): string {
	const tests = new Map<string, Set<string>>();
	for(const { name, capabilities, context } of info.info?.get(capability.id) ?? []) {
		const key = `${name}\0${[...capabilities].sort().join(',')}`;
		tests.set(key, new Set([...tests.get(key) ?? [], ...context]));
	}
	if(tests.size === 0) {
		return '';
	}
	const grouped = new Map<string, number>();
	for(const context of tests.values()) {
		for(const c of context) {
			grouped.set(c, (grouped.get(c) ?? 0) + 1);
		}
	}
	if(grouped.get('desugar-tree-sitter') !== undefined && grouped.get('desugar-tree-sitter') === grouped.get('desugar-shell')) {
		grouped.set('desugar', grouped.get('desugar-tree-sitter') ?? 0);
		grouped.delete('desugar-shell');
		grouped.delete('desugar-tree-sitter');
	}
	grouped.delete('other');
	const contexts = [...grouped.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([context, count]) => `${count} ${context}`);
	const where = contexts.length === 0 ? 'every test that claims this id' : `where they run: ${contexts.join(', ')}`;
	const rest = contexts.length - shownContextCount;
	const shown = rest <= 0 ? contexts.join(', ') : `${contexts.slice(0, shownContextCount).join(', ')} and ${rest} more`;
	return `<a class="tests" href="${capabilitySearchUrl(capability.id)}" title="${escapeHtml(where)}">${tests.size} test${tests.size === 1 ? '' : 's'}</a>`
		+ (contexts.length === 0 ? '' : `<span class="ctx"${rest > 0 ? ` title="${escapeHtml(where)}"` : ''}>${escapeHtml(shown)}</span>`);
}

function iconLabel(what: string): string {
	return ` title="${escapeHtml(what)}" aria-label="${escapeHtml(what)}"`;
}

function foldHtml(cssClass: string, icon: string, tooltip: string, label: string, content: string, open = false): string {
	return `<details class="${cssClass}"${open ? ' open' : ''}><summary title="${escapeHtml(tooltip)}">${icon}<span>${label}</span></summary>${content}</details>`;
}

let revision: string | undefined;

/** the commit the page is generated from, so a link to a test line keeps pointing at that line */
function currentRevision(): string {
	try {
		revision ??= process.env.GITHUB_SHA ?? execSync('git rev-parse HEAD', { encoding: 'utf-8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
	} catch{
		revision = 'main';
	}
	return revision;
}

function permalinkOf(file: string, line: number): string {
	return `${flowrSourceFileUrl(file).replace('/tree/main/', `/blob/${currentRevision()}/`)}#L${line}`;
}

function signatureTestsHtml(info: CapabilityInformation, capability: FlowrCapability): string {
	const tests = signatureTestsFor(info, capability);
	if(tests.length === 0) {
		return '';
	}
	const links = tests.map(t => {
		const name = displayName(t.name);
		return `<a href="${permalinkOf(t.file, t.line)}">${escapeHtml(name.length > 72 ? name.slice(0, 69) + '...' : name)}</a>`;
	});
	return foldHtml('proof', icon('i-proof'), 'the tests that demonstrate this capability', 'signature tests', `<p>${links.join(', ')}</p>`);
}

const supportStates = ['fully', 'partially', 'not'] as const;

type ChildrenSummary = Record<typeof supportStates[number], number>;

function totalOf(summary: ChildrenSummary): number {
	return summary.fully + summary.partially + summary.not;
}

function summarizeChildren(capabilities: readonly FlowrCapability[]): ChildrenSummary {
	const summary: ChildrenSummary = { fully: 0, partially: 0, not: 0 };
	for(const capability of capabilities) {
		if(capability.capabilities) {
			const child = summarizeChildren(capability.capabilities);
			for(const key of supportStates) {
				summary[key] += child[key];
			}
		}
		if(capability.supported) {
			summary[capability.supported]++;
		}
	}
	return summary;
}

function summaryOf(capability: FlowrCapability): ChildrenSummary {
	return summarizeChildren(capability.capabilities ?? [capability]);
}

function versionHtml(capability: FlowrCapability): string {
	return capability.minRVersion === undefined ? ''
		: `<span class="since" title="R ${escapeHtml(capability.minRVersion)} or newer is needed for this">R ${escapeHtml(capability.minRVersion)}+</span>`;
}

const referenceKinds: readonly { readonly match: RegExp, readonly kind: string }[] = [
	{ match: /adv-r\.hadley\.nz/, kind: 'advr' },
	{ match: /cran\.r-project\.org\/doc\/manuals/, kind: 'rlang' },
	{ match: /github\.com\/[^/]+\/flowr\/(?:blob|tree)\//, kind: 'flowr' },
	{ match: /github\.com/, kind: 'issue' }
];

function referencesHtml(capability: FlowrCapability): string {
	if(capability.url === undefined || capability.url.length === 0) {
		return '';
	}
	const pills = capability.url.map(({ name, href }) => {
		const kind = referenceKinds.find(k => k.match.test(href))?.kind ?? 'link';
		const at = name.indexOf('/');
		const label = at === -1 ? escapeHtml(name)
			: `<span class="src">${escapeHtml(name.slice(0, at))}</span><span class="sec">${escapeHtml(name.slice(at + 1))}</span>`;
		return `<a class="ref ${kind}" href="${escapeHtml(href)}" target="_blank" rel="noopener">${label}</a>`;
	});
	return `<p class="refs">${pills.join('')}</p>`;
}

function summarySentence(summary: ChildrenSummary): string {
	return supportStates.map(state => `${summary[state]} ${state}`).join(', ') + ' supported';
}

function meterHtml(summary: ChildrenSummary): string {
	const total = totalOf(summary);
	const share = (n: number) => total === 0 ? 0 : (n / total * 100).toFixed(1);
	return `<span class="meter" role="img" aria-label="${summarySentence(summary)}">`
		+ supportStates.map(state => `<span class="${state}" style="width:${share(summary[state])}%"></span>`).join('')
		+ '</span>';
}

function summaryPills(summary: ChildrenSummary, variant: 'counts' | 'tally-mini'): string {
	const withLabel = variant === 'counts';
	return `<span class="${variant}"${withLabel ? '' : ` title="${summarySentence(summary)}"`}>`
		+ supportStates.map(state => `<span class="c ${state}">${summary[state]}${withLabel ? ' ' + state : ''}</span>`).join('')
		+ '</span>';
}

async function exampleOf(info: CapabilityInformation, capability: FlowrCapability, prose: Prose): Promise<string> {
	if(!capability.example) {
		return '';
	}
	const example = typeof capability.example === 'string' ? capability.example : await capability.example(info.parser);
	return exampleHtml(example, prose);
}

async function metaHtml(info: CapabilityInformation, capability: FlowrCapability, prose: Prose): Promise<string> {
	const refs = referencesHtml(capability);
	const example = await exampleOf(info, capability, prose);
	if(refs === '' && example === '') {
		return '';
	}
	const shown = `<div class="example">${example}</div>`;
	if(refs === '') {
		return shown;
	}
	const fold = example === '' ? '' : foldHtml('demo', icon('i-demo'), 'an example of this capability', 'example', shown, true);
	return `<div class="meta">${refs}${fold}</div>`;
}

function searchKey(capability: FlowrCapability): string {
	return escapeHtml((capability.name + ' ' + capability.id).toLowerCase());
}

async function capabilityHtml(info: CapabilityInformation, capability: FlowrCapability, extra = false, depth = 0): Promise<string> {
	const support = capability.supported;
	const prose = proseOf(info, capability.id);
	const parts = [
		'<div class="head">',
		support ? `<span class="badge ${support}" title="${support} supported"></span>` : '',
		/* after the badge, so the permalink lies on top of the bullet it replaces on hover */
		`<a class="hash" href="#${capability.id}"${iconLabel('link to this capability')}>#</a>`,
		`<a class="name" id="${capability.id}" href="#${capability.id}" title="${escapeHtml(capability.id)}">${escapeHtml(capability.name)}</a>`,
		versionHtml(capability),
		testDetails(info, capability),
		signatureTestsHtml(info, capability),
		'</div>',
		capability.description ? `<p class="desc">${inlineMarkdown(capability.description, prose)}</p>` : '',
		await metaHtml(info, capability, prose)
	];
	if(capability.capabilities) {
		const summary = summarizeChildren(capability.capabilities);
		const total = totalOf(summary);
		parts.push(`<details${depth < openDepth ? ' open' : ''}><summary>${total} child${total === 1 ? '' : 'ren'}${meterHtml(summary)}${summaryPills(summary, 'tally-mini')}</summary>`);
		parts.push(await capabilitiesHtml(info, capability.capabilities, true, depth + 1));
		parts.push('</details>');
	}
	return `<li class="cap${extra ? ' extra' : ''}" data-supported="${support ?? 'group'}" data-name="${searchKey(capability)}">`
		+ parts.filter(p => p.length > 0).join('') + '</li>';
}

const shownChildren = 8;

const openDepth = 2;

async function capabilitiesHtml(info: CapabilityInformation, capabilities: readonly FlowrCapability[], collapse = true, depth = 0): Promise<string> {
	const items = [];
	for(const capability of capabilities) {
		items.push(await capabilityHtml(info, capability, collapse && items.length >= shownChildren, depth));
	}
	const hidden = collapse ? items.length - shownChildren : 0;
	return `<ul class="caps"${hidden > 0 ? ' data-collapsed="yes"' : ''}>${items.join('\n')}</ul>`
		+ (hidden > 0 ? `<button type="button" class="more">show ${hidden} more</button>` : '');
}

const shownGroups = 7;

function groupsHtml(capability: FlowrCapability): string {
	const groups = (capability.capabilities ?? []).filter(c => c.capabilities !== undefined);
	if(groups.length === 0) {
		return '';
	}
	const shown = groups.slice(0, shownGroups)
		.map(g => `<a href="#${g.id}">${escapeHtml(g.name)}</a>`);
	const rest = groups.length - shown.length;
	return `<p class="subs">${shown.join('')}${rest > 0 ? `<span class="rest">and ${rest} more</span>` : ''}</p>`;
}

function cardHtml(capability: FlowrCapability, prose?: Prose): string {
	const summary = summaryOf(capability);
	const total = totalOf(summary);
	const about = capability.description ? inlineText(capability.description, prose) : '';
	return `<div class="card" data-name="${searchKey(capability)}">`
		+ `<span class="total" title="${total} capabilities in this category">${total}</span>`
		+ `<h3><a href="#${capability.id}">${escapeHtml(capability.name)}</a></h3>`
		+ (about === '' ? '' : `<p class="sum">${about}</p>`)
		+ groupsHtml(capability)
		+ `<span class="foot">${meterHtml(summary)}${summaryPills(summary, 'counts')}</span></div>`;
}

async function categoryHtml(info: CapabilityInformation, capability: FlowrCapability): Promise<string> {
	const summary = summaryOf(capability);
	const prose = proseOf(info, capability.id);
	const parts = [
		'<p class="crumbs"><a href="#" class="back">All categories</a></p>',
		`<h2 id="${capability.id}" title="${escapeHtml(capability.id)}">${escapeHtml(capability.name)}`
			+ versionHtml(capability) + testDetails(info, capability) + '</h2>',
		`<p class="tally">${meterHtml(summary)}${summaryPills(summary, 'counts')}</p>`,
		capability.description ? `<p class="desc">${inlineMarkdown(capability.description, prose)}</p>` : '',
		referencesHtml(capability),
		signatureTestsHtml(info, capability),
		await exampleOf(info, capability, prose)
	];
	if(capability.capabilities) {
		parts.push(await capabilitiesHtml(info, capability.capabilities, false));
	}
	return `<section class="cat" data-id="${capability.id}" data-name="${searchKey(capability)}" hidden>`
		+ parts.filter(p => p.length > 0).join('') + '</section>';
}

/**
 * The content of the capabilities page, dropped into `scripts/landing-capabilities-template.html`.
 * Renders a card per category plus each category's full view, swapped in by id.
 */
export async function capabilitiesAsHtml(parser: KnownParser, knownNames?: KnownNames): Promise<{ body: string, summary: ChildrenSummary & { total: number } }> {
	if(!testSuites.some(s => fs.existsSync(s.details))) {
		console.warn(color('No detailed test data available. Run the full tests (npm run test:full) to generate it.', Colors.Red));
	}
	const info: CapabilityInformation = { parser, info: obtainDetailedInfos(), tests: indexTestSources(), knownNames };
	const categories: readonly FlowrCapability[] = flowrCapabilities.capabilities;
	const cards = categories.map(c => cardHtml(c, proseOf(info, c.id)));
	const sections = [];
	for(const category of categories) {
		sections.push(await categoryHtml(info, category));
	}
	const summary = summarizeChildren(categories);
	return {
		body:    `${iconDefs}<section id="overview"><div class="cards">${cards.join('')}</div></section>\n${sections.join('\n')}`,
		summary: { ...summary, total: totalOf(summary) }
	};
}
