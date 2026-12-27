/** The playground: a CodeMirror editor and flowR's answer to it, all in the browser. */
import { type BakedRoutine, nameArgumentAt, placeOf, routineNamed, routineNames, sourceUrl, unbakeRoutine } from './native-links';
import type { SigNativeRoutineInfo } from '../../src/project/sigdb/schema';
import { SourceLocation, SourceRange } from '../../src/util/range';
import { queryWikiPage, SupportedQueries } from '../../src/queries/query';
import { FlowrWikiBaseRef } from '../../src/documentation/doc-util/doc-files';
import { EditorView, basicSetup } from 'codemirror';
import { closeHoverTooltips, Decoration, gutter, GutterMarker, hoverTooltip, keymap, ViewPlugin, type DecorationSet, type ViewUpdate } from '@codemirror/view';
import { Compartment, EditorState, Prec, RangeSet, StateEffect, StateField, type StateEffectType, type Transaction } from '@codemirror/state';
import { indentWithTab } from '@codemirror/commands';
import { autocompletion, type Completion, type CompletionContext, type CompletionResult } from '@codemirror/autocomplete';
import { HighlightStyle, StreamLanguage, matchBrackets, syntaxHighlighting, syntaxTree } from '@codemirror/language';
import { highlightCode, tags } from '@lezer/highlight';
import { r } from '@codemirror/legacy-modes/mode/r';
import { json } from '@codemirror/legacy-modes/mode/javascript';
import { FlowrConfig } from '../../src/config';
import { TreeSitterExecutor } from '../../src/r-bridge/lang-4.x/tree-sitter/tree-sitter-executor';
import { FlowrAnalyzerBuilder } from '../../src/project/flowr-analyzer-builder';
import type { FlowrAnalyzer } from '../../src/project/flowr-analyzer';
import { stringifyValue } from '../../src/dataflow/eval/values/r-value';
import { LintingRules } from '../../src/linter/linter-rules';
import type { LintQuickFix } from '../../src/linter/linter-format';
import { LintQuickFixes } from '../../src/linter/linter-fix';
import { DefaultBuiltinConfig, statedSignatureOf, statedSignatures } from '../../src/dataflow/environments/default-builtin-config';
import { FlowrAnalyzerPackageVersionsSigDbPlugin, SigDbPluginName } from '../../src/project/plugins/package-version-plugins/flowr-analyzer-package-versions-sigdb-plugin';
import { memorySourceOfPackages } from '../../src/project/sigdb/memory-source';
import { Identifier, type BrandedNamespace } from '../../src/dataflow/environments/identifier';
import { SliceDirection } from '../../src/util/slice-direction';
import { SlicingCriterion } from '../../src/slicing/criterion/parse';
import { rankName } from '../../src/util/text/name-rank';
import { stripAnsi, voidFormatter } from '../../src/util/text/ansi';
import { escapeRegex, compareByCodeUnit, matchByPrefixOrSubsequence } from '../../src/util/text/strings';
import { computeCompletions, replProcessAnswer } from '../../src/cli/repl/core';
import { getCommand } from '../../src/cli/repl/commands/repl-commands';
import { splitAtEscapeSensitive } from '../../src/util/text/args';
import type { ReplOutput } from '../../src/cli/repl/commands/repl-main';
import { packForUrl, unpackFromUrl } from '../../src/util/text/url-encoding';
import { type PlaygroundMark as Mark, Playground, PlaygroundBox } from '../../src/util/text/playground-link';
import type { ProjectQueryResult } from '../../src/queries/catalog/project-query/project-query-format';
import { rAuthorInfoToReadable } from '../../src/util/r-author';
import { stringifyRLicense } from '../../src/util/r-license';
import { AttachedBasePackageSet, baseRExportOwner, baseRPackages, isBaseRPackage } from '../../src/util/r-base-packages';
import { hoveredFunction, type HoveredFunction } from './hover-target';
import { RBasePackageStore } from '../../src/data/r-base-packages.generated';
import { DataflowMermaid } from '../../src/util/mermaid/dfg';
import { cfgToMermaid } from '../../src/util/mermaid/cfg';
import { type CfgSimplificationPassName, DefaultCfgSimplificationOrder } from '../../src/control-flow/cfg-simplification';
import { normalizedAstToMermaid } from '../../src/util/mermaid/ast';
import treeSitterWasm from '../../node_modules/web-tree-sitter/tree-sitter.wasm';
import rWasm from '../../node_modules/@davisvaughan/tree-sitter-r/tree-sitter-r.wasm';
import { Dom } from '../page-lib/dom';
import { counted } from '../page-lib/text';
import { explain } from '../page-lib/lint-text';
import { evalInR, type RunInput, setupRunR } from './run-r';
import { FileRole, FlowrInlineTextFile } from '../../src/project/context/flowr-file';
import { isRSession, parseRSession, sessionAsScript } from './r-session';
import { cellNamer, cellTitles, languageOf, loadNotebook, NotebookRun, notebookCells, onAssumption, rewriteCells, showCellFacts, showProjectStatus, marksCell, writesR } from './notebook';
import { analyzeNotebook, analyzeProject } from '../../src/notebook/cell-order';
import type { CellFacts } from '../../src/notebook/cell-facts-model';
import { projectEntry } from '../../src/notebook/notebook-cells';
import { Mermaid } from '../../src/util/mermaid/mermaid';
import { CellGraph } from '../../src/notebook/cell-graph';
import { splitForCycle } from '../../src/notebook/cell-split';
import { CellOrderMermaid } from '../../src/notebook/cell-order-mermaid';
import { fileBanner, reconstructToCode } from '../../src/reconstruct/reconstruct';
import { keptAfterRemoval } from '../../src/slicing/static/removal-slice';
import { arraySum, uniqueArray, uniqueArrayMerge } from '../../src/util/collections/arrays';
import { cranPageUrl } from '../../src/util/r-package-urls';
import type { DataflowGraph } from '../../src/dataflow/graph/graph';
import { RString } from '../../src/r-bridge/lang-4.x/ast/model/nodes/r-string';
import { VertexType, DfgVertex  } from '../../src/dataflow/graph/vertex';
import { RNode } from '../../src/r-bridge/lang-4.x/ast/model/model';
import { NodeId } from '../../src/r-bridge/lang-4.x/ast/model/processing/node-id';
import { Dataflow } from '../../src/dataflow/graph/df-helper';
import { EdgeType } from '../../src/dataflow/graph/edge';
import { PanelTabs } from './panel-tabs';
import { contractCard, placeIn, programContracts, statedContract, type ProgramContract, type Place } from './contracts';
import { FunctionSemantics } from '../../src/dataflow/fn/function-semantics';
import { contextFromInput, type ReadOnlyFlowrAnalyzerContext } from '../../src/project/context/flowr-analyzer-context';
import type { InspectFunctionQueryResult } from '../../src/queries/catalog/inspect-function-query/inspect-function-query-format';
import { type Entity, type InspectEntityQueryResult, entityLines, showFacetValue } from '../../src/queries/catalog/inspect-entity-query/inspect-entity-query-format';
import { EntityFacet } from '../../src/dataflow/environments/entity-facet';
import { allNodes, categoryInfo, dependencyTree, describeDependency, type DepNode, icon, noFindingsGroup, nodeIds, primaryCategory } from './dependency-view';
import { datasetsOf } from '../../src/util/r-datasets';

/* Written in by the build so the docs link to this same sample. */
const Sample = (document.getElementById('sample')?.textContent ?? '').trim();

const panel = document.getElementById('panel') as HTMLElement;

/* The page may close mid-analysis, with no document left to report to. */
const textInto = (id: string) => (text: string): void => {
	const at = globalThis.document?.getElementById(id);
	if(at) {
		at.textContent = text;
	}
};
const showTook = textInto('took');
const showShared = textInto('sharenote');

const setJumpable = StateEffect.define<{ readonly from: number, readonly to: number } | undefined>();
const jumpableMark = marksFrom(setJumpable, at => at === undefined ? Decoration.none : Decoration.set([Decoration.mark({ class: 'cm-jumpable' }).range(at.from, at.to)]));
let jumpShown = false, jumpAsked = 0;
function showJumpable(at: { readonly from: number, readonly to: number } | undefined): void {
	if(at !== undefined || jumpShown) {
		jumpShown = at !== undefined;
		editor.dispatch({ effects: setJumpable.of(at) });
	}
}
const jumpHover = EditorView.domEventHandlers({
	mousemove(event, view) {
		const asked = ++jumpAsked;
		const pos = event.ctrlKey || event.metaKey ? view.posAtCoords({ x: event.clientX, y: event.clientY }) : null;
		if(pos === null) {
			showJumpable(undefined);
			return;
		}
		void jumpTarget(pos).then(target => asked === jumpAsked && showJumpable(target));
	},
	mouseleave: () => showJumpable(undefined)
});
window.addEventListener('keyup', event => (event.key === 'Control' || event.key === 'Meta') && (jumpAsked++, showJumpable(undefined)));

/* outside the R code of a notebook the cursor keeps its last slice */
let held: { readonly criterion?: string, readonly name?: string } = {};
const holdCursor = EditorView.updateListener.of(update => update.selectionSet && cursorTarget());

/* what the linter found, and which lines a slice keeps: both replaced after every analysis */
const setLints = StateEffect.define<readonly { from: number, to: number, message: string, rule?: string }[]>();
const setSlice = StateEffect.define<readonly number[] | undefined>();
/* pins live as ranges in the state of their file, so they move with every edit */
const togglePin = StateEffect.define<{ readonly from: number, readonly to: number }>();
const clearPins = StateEffect.define<null>();
const pinMark = Decoration.mark({ class: 'cm-pinned' });
const pins = StateField.define<DecorationSet>({
	create: () => Decoration.none,
	update(set, tr) {
		set = set.map(tr.changes);
		for(const effect of tr.effects) {
			if(effect.is(clearPins)) {
				set = Decoration.none;
			} else if(effect.is(togglePin)) {
				const { from, to } = effect.value;
				let held = false;
				set.between(from, to, (start, end) => {
					held ||= start <= from && end >= to;
				});
				set = held ? set.update({ filter: (start, end) => !(start <= from && end >= to) }) : set.update({ add: [pinMark.range(from, to)] });
			}
		}
		return set;
	},
	provide: field => EditorView.decorations.from(field)
});
const setLinked = StateEffect.define<readonly number[] | undefined>();
const setShown = StateEffect.define<{ ranges: readonly ShownRange[], fresh: boolean }>();

interface ShownRange { from: number, to: number, line: boolean }

function marksFrom<T>(effect: StateEffectType<T>, draw: (value: T, tr: Transaction) => DecorationSet): StateField<DecorationSet> {
	return StateField.define<DecorationSet>({
		create: () => Decoration.none,
		update(marks, tr) {
			marks = marks.map(tr.changes);
			for(const change of tr.effects) {
				if(change.is(effect)) {
					marks = draw(change.value, tr);
				}
			}
			return marks;
		},
		provide: field => EditorView.decorations.from(field)
	});
}

const setRelated = StateEffect.define<readonly { readonly from: number, readonly to: number }[]>();
const relatedMarks = marksFrom(setRelated, value => Decoration.set(value.map(r => Decoration.mark({ class: 'cm-related' }).range(r.from, r.to)), true));

const linkMarks = marksFrom(setLinked, (value, tr) => {
	const lines = (value ?? []).filter(l => l >= 1 && l <= tr.state.doc.lines).sort((a, b) => a - b);
	return lines.length === 0 ? Decoration.none : Decoration.set(lines.map(l => {
		const doc = tr.state.doc.line(l);
		return Decoration.line({ class: 'cm-linked' }).range(doc.from);
	}), true);
});

function linkRow(row: HTMLElement, lines: readonly (number | undefined)[]): HTMLElement {
	const at = lines.filter((l): l is number => l !== undefined);
	if(at.length > 0) {
		row.classList.add('linked');
		row.dataset.lines = at.join(',');
		row.addEventListener('mouseenter', () => (row.classList.add('hot'), editor.dispatch({ effects: setLinked.of(at) })));
		row.addEventListener('mouseleave', () => (row.classList.remove('hot'), editor.dispatch({ effects: setLinked.of(undefined) })));
	}
	return row;
}

const lintMarks = marksFrom(setLints, value =>
	Decoration.set(value.map(l => Decoration.mark({ class: 'cm-lint', attributes: { 'data-category': l.rule === undefined ? 'bug' : category(l.rule) } }).range(l.from, l.to)), true));

const shownMarks = marksFrom(setShown, value => {
	const fresh = value.fresh ? ' fresh' : '';
	return Decoration.set(value.ranges.map(at => at.line
		? Decoration.line({ class: `cm-shown-line${fresh}` }).range(at.from)
		: Decoration.mark({ class: `cm-shown${fresh}` }).range(at.from, at.to)), true);
});

const sliceMarks = marksFrom(setSlice, (kept, tr) => kept === undefined ? Decoration.none : Decoration.set(
	Array.from({ length: tr.state.doc.lines }, (_, i) => i + 1)
		.filter(line => !kept.includes(line) && tr.state.doc.line(line).text.trim().length > 0)
		.map(line => Decoration.line({ class: 'cm-outside' }).range(tr.state.doc.line(line).from)),
	true));

const setFlash = StateEffect.define<{ from: number, to: number, color: string } | undefined>();
const flashMarks = marksFrom(setFlash, value => value === undefined || value.to <= value.from ? Decoration.none
	: Decoration.set([Decoration.mark({ class: 'cm-dep-flash', attributes: { style: `--cat: ${value.color}` } }).range(value.from, value.to)]));

class CategoryBar extends GutterMarker {
	constructor(readonly kind: string, readonly joins: string) {
		super();
	}
	eq(other: CategoryBar): boolean {
		return other.kind === this.kind && other.joins === this.joins;
	}
	toDOM(): Node {
		const bar = Dom.element('div', `cm-dep-bar${this.joins}`);
		bar.style.setProperty('--cat', categoryInfo(this.kind).color);
		return bar;
	}
}
const setCategories = StateEffect.define<readonly { line: number, kind: string, joins: string }[]>();
const categoryBars = StateField.define<RangeSet<GutterMarker>>({
	create: () => RangeSet.empty,
	update(bars, tr) {
		bars = bars.map(tr.changes);
		for(const change of tr.effects) {
			if(change.is(setCategories)) {
				bars = RangeSet.of(change.value.filter(v => v.line <= tr.state.doc.lines)
					.map(v => new CategoryBar(v.kind, v.joins).range(tr.state.doc.line(v.line).from)), true);
			}
		}
		return bars;
	}
});
const barTip = Dom.element('div', 'cm-tooltip cm-valuetip bartip');
function showBarTip(view: EditorView, line: { from: number, to: number }, event: Event): boolean {
	const said = depsOver(line.from, line.to);
	const bar = (event.target as HTMLElement).closest('.cm-dep-bar');
	barTip.hidden = said.length === 0 || bar === null;
	if(!barTip.hidden && bar !== null) {
		const at = bar.getBoundingClientRect();
		barTip.replaceChildren(...said);
		Object.assign(barTip.style, { left: `${at.right + 6}px`, top: `${at.top}px` });
		document.body.append(barTip);
	}
	return false;
}
const categoryGutter = [categoryBars, Prec.high(gutter({
	class:            'cm-dep-gutter',
	markers:          view => view.state.field(categoryBars),
	domEventHandlers: { mouseover: showBarTip, mouseleave: () => (barTip.hidden = true, false) }
}))];

/* CodeMirror ships a light theme of its own; these are the page's own colours, so both modes match */
const look = EditorView.theme({
	'&':                                    { color: 'var(--fg)', backgroundColor: 'var(--bg)', height: '100%' },
	'.cm-content':                          { caretColor: 'var(--fg)' },
	'.cm-cursor, .cm-dropCursor':           { borderLeftColor: 'var(--fg)' },
	'.cm-gutters':                          { backgroundColor: 'var(--sunk)', color: 'var(--muted)', border: 'none', borderRight: '1px solid var(--border)' },
	'.cm-activeLine':                       { backgroundColor: 'color-mix(in srgb, var(--accent) 8%, transparent)' },
	'.cm-activeLineGutter':                 { backgroundColor: 'color-mix(in srgb, var(--accent) 14%, transparent)', color: 'var(--fg)' },
	'.cm-selectionBackground, ::selection': { backgroundColor: 'color-mix(in srgb, var(--accent) 25%, transparent)' },
	'&.cm-focused .cm-selectionBackground': { backgroundColor: 'color-mix(in srgb, var(--accent) 30%, transparent)' },
	'.cm-tooltip':                          { border: '1px solid var(--border)', backgroundColor: 'color-mix(in srgb, var(--panel) 88%, transparent)', backdropFilter: 'blur(10px) saturate(1.4)', color: 'var(--fg)', borderRadius: '6px', boxShadow: '0 6px 20px rgb(0 0 0 / .16)' }
});

const highlight = HighlightStyle.define([
	{ tag: tags.keyword, color: '#b07d00' },
	{ tag: [tags.string, tags.special(tags.string)], color: '#0f766e' },
	/* the R mode calls `library`, `data.frame` and the rest standard names, which is what a call is here */
	{ tag: [tags.function(tags.variableName), tags.standard(tags.variableName), tags.labelName], color: 'var(--fg)', fontWeight: '600' },
	{ tag: [tags.number, tags.bool, tags.null, tags.atom], color: '#0072b2' },
	{ tag: tags.comment, color: 'var(--muted)', fontStyle: 'italic' },
	{ tag: [tags.operator, tags.punctuation, tags.bracket], color: 'var(--muted)' },
	{ tag: tags.heading, color: 'var(--fg)', fontWeight: '700' },
	{ tag: tags.strong, fontWeight: '700' },
	{ tag: tags.emphasis, fontStyle: 'italic' },
	{ tag: tags.link, color: 'var(--accent)', textDecoration: 'underline' },
	{ tag: tags.monospace, color: '#0f766e', fontFamily: 'var(--mono)' },
	{ tag: tags.meta, color: 'var(--muted)' }
]);

const rLanguage = StreamLanguage.define(r);

function paint(code: string, into: HTMLElement): void {
	let at = 0;
	function put(text: string, classes: string): void {
		into.append(Dom.element('span', classes, text));
	}
	const tree = rLanguage.parser.parse(code);
	highlightCode(code, tree, highlight, (text, classes) => {
		/* The R mode hands out whole unstyled runs; call names inside them are marked too. */
		let cursor = 0;
		for(const found of text.matchAll(/[A-Za-z.][\w._]*/g)) {
			const start = found.index;
			if(start === undefined || Keywords.has(found[0]) || !/^\s*\(/.test(code.slice(at + start + found[0].length))
				|| /string|comment/i.test(tree.resolveInner(at + start, 1).name)) {
				continue;
			}
			if(start > cursor) {
				put(text.slice(cursor, start), classes);
			}
			put(found[0], [classes, 'cm-call'].filter(c => c.length > 0).join(' '));
			cursor = start + found[0].length;
		}
		if(cursor < text.length) {
			put(text.slice(cursor), classes);
		}
		at += text.length;
	}, () => {
		into.append('\n');
		at += 1;
	});
}

const Keywords = new Set(['function', 'if', 'else', 'for', 'while', 'repeat', 'return', 'break', 'next', 'in']);
const callMarks = ViewPlugin.fromClass(class {
	decorations: DecorationSet;
	constructor(view: EditorView) {
		this.decorations = this.find(view);
	}
	update(update: ViewUpdate) {
		if(update.docChanged || update.viewportChanged) {
			this.decorations = this.find(update.view);
		}
	}
	find(view: EditorView): DecorationSet {
		const marks = [];
		for(const { from, to } of view.visibleRanges) {
			const text = view.state.doc.sliceString(from, to);
			for(const found of text.matchAll(/[A-Za-z.][\w._]*(?=\s*\()/g)) {
				if(found.index !== undefined && !Keywords.has(found[0]) && !spelledOut(view.state, from + found.index)) {
					marks.push(Decoration.mark({ class: 'cm-call' }).range(from + found.index, from + found.index + found[0].length));
				}
			}
		}
		return Decoration.set(marks, true);
	}
}, { decorations: v => v.decorations });

function nameAt(text: string, at: number): { name: string, from: number, to: number } | undefined {
	const isName = (c: string | undefined): boolean => c !== undefined && /[\w._]/.test(c);
	let i = at;
	if(!isName(text[i]) && isName(text[i - 1])) {
		i--;
	}
	if(!isName(text[i])) {
		return undefined;
	}
	let from = i, to = i;
	while(from > 0 && isName(text[from - 1])) {
		from--;
	}
	while(to + 1 < text.length && isName(text[to + 1])) {
		to++;
	}
	const name = text.slice(from, to + 1);
	return /^[A-Za-z.]/.test(name) ? { name, from, to: to + 1 } : undefined;
}

/* On `clean$scaled` the criterion is the `$`, so the whole access is covered. */
function targetAt(text: string, number: number, at: number): { criterion: string, name: string, from: number, to: number } | undefined {
	const found = nameAt(text, at);
	if(found === undefined) {
		return undefined;
	}
	let start = found.from, operator: number | undefined;
	while(start > 1 && (text[start - 1] === '$' || text[start - 1] === '@')) {
		const before = nameAt(text, start - 2);
		if(before === undefined || before.to !== start - 1) {
			break;
		}
		operator = start - 1;
		start = before.from;
	}
	return operator === undefined
		? { criterion: `${number}@${found.name}`, name: found.name, from: found.from, to: found.to }
		: { criterion: `${number}:${operator + 1}`, name: text.slice(start, found.to), from: start, to: found.to };
}

function lintsOver(from: number, to: number): readonly { rule: string, message: string }[] {
	return shownLints.filter(found => found.from < to && found.to > from);
}

function complaint(found: { rule: string, message: string }, cls: string): HTMLElement {
	const at = Dom.element('div', cls);
	const chip = Dom.element('span', 'rule', found.rule);
	chip.dataset.category = category(found.rule);
	at.append(chip, document.createTextNode(found.message.replace(`${found.rule}: `, '')));
	return at;
}

/* Closing `}` lines carry no code, but a slice without them is not a program. */
function withClosers(lines: readonly number[]): number[] {
	const state = editor.state;
	const all = new Set(lines);
	for(const n of lines) {
		const line = state.doc.line(n);
		for(let at = 0; at < line.length; at++) {
			if('{(['.includes(line.text[at]) && !spelledOut(state, line.from + at)) {
				const match = matchBrackets(state, line.from + at, 1);
				if(match?.matched && match.end !== undefined) {
					all.add(state.doc.lineAt(match.end.from).number);
				}
			}
		}
	}
	return [...all].sort((a, b) => a - b);
}

function spelledOut(state: EditorState, pos: number): boolean {
	return /string|comment/i.test(syntaxTree(state).resolveInner(pos, 1).name);
}

const valueTips = hoverTooltip(async(view, pos) => {
	/* an open menu is what the pointer is on, whatever lies under it */
	if(!menu.hidden) {
		return null;
	}
	const line = view.state.doc.lineAt(pos);
	const found = targetAt(line.text, line.number, pos - line.from);
	function lintOnly() {
		const over = shownLints.filter(l => l.from <= pos && pos <= l.to);
		return over.length === 0 ? null : { pos: Math.min(...over.map(l => l.from)), end: Math.max(...over.map(l => l.to)), above: false, create: () => ({ dom: tip(undefined, undefined, over) }) };
	}
	if(found === undefined || marksCell(view.state, files[active].name, line.number)) {
		return lintOnly();
	}
	const [from, to] = [line.from + found.from, line.from + found.to];
	const card = (dom: HTMLElement) => ({ pos: from, end: to, above: false, create: () => (dom.prepend(...depsOver(from, to)), { dom }) });
	/* A package name resolves to no value, so the card describes the package. */
	if(namesPackage(line.text, found)) {
		const info = packageInfo(found.name);
		return card(packageTip(info, lintsOver(from, to)));
	}
	/* `read.csv` in a string or after `#` is text; the package branch runs first. */
	if(spelledOut(view.state, pos)) {
		return lintOnly();
	}
	const about = await describe(scoped(found.criterion), found.name);
	const said = about.said;
	const known = functionSignature(found.name, about);
	const complaints = lintsOver(from, to);
	const contracted = contractOf(found.name, about, known);
	return said === undefined && known === undefined && contracted === undefined && complaints.length === 0 && depsOver(from, to).length === 0 ? null : card(tip(known, said, complaints, contracted));
});

/* Packages flowR has definitions for; the database alone cannot show their exports. */
const definedIn = new Map<string, string[]>();
for(const definition of DefaultBuiltinConfig) {
	for(const id of definition.names) {
		const namespace = Identifier.getNamespace(id);
		if(namespace !== undefined) {
			const name = String(Identifier.getName(id));
			definedIn.set(name, [...definedIn.get(name) ?? [], String(namespace)]);
		}
	}
}

const stated = (() => {
	const ctx = contextFromInput('');
	return statedSignatures(DefaultBuiltinConfig, id => ctx.functionInfo(id));
})();
function builtinSignature(name: string, pkg?: string): Signature | undefined {
	const own = statedSignatureOf(stated, name, pkg);
	return own === undefined ? undefined
		: { call: `${own.pkg}::${name}${own.params === undefined ? '' : `(${own.params})`}`, props: own.props.map(p => p.replace(/ /g, '-')).join(' '), where: '' };
}

let attached = new Set<string>();

const attachedLines = new Map<string, number[]>();
const qualifiedLines = new Map<string, number[]>();
const versionAsked = new Map<string, string>();

function ownerOf(name: string, resolved: string | undefined): string | undefined {
	return resolved
		?? (definedIn.get(name) ?? []).find(pkg => attached.has(pkg))
		?? [...attached].find(pkg => exportsFrom(bakedPackages[pkg]).includes(name))
		?? attachedBaseOwner(name);
}

function attachedBaseOwner(name: string): string | undefined {
	const owner = baseRExportOwner(name);
	return owner !== undefined && AttachedBasePackageSet.has(owner) ? owner : undefined;
}

/* Only a name flowR knows as a function, of the package it resolves to, gets a signature. */
function functionSignature(name: string, about: Known): Signature | undefined {
	return about.local || about.fn === undefined ? undefined : signatureOf(name, ownerOf(name, about.fn.pkg));
}

/* Parsed from the block the build wrote into the page, on first use. */
let signatures: Map<string, string[]> | undefined;
interface Signature { call: string, props: string, where: string, source?: string, docs?: string, name?: string }
function signatureOf(name: string, pkg?: string): Signature | undefined {
	if(signatures === undefined) {
		signatures = new Map();
		for(const row of (document.getElementById('sigs')?.textContent ?? '').split('\n')) {
			const cells = row.split('\t');
			if(cells.length === 7) {
				signatures.set(`${cells[1]}::${cells[0]}`, cells);
			}
		}
	}
	if(pkg === undefined) {
		return undefined;
	}
	const found = signatures.get(`${pkg}::${name}`);
	if(found === undefined) {
		const own = builtinSignature(name, pkg);
		return own !== undefined && own.call.startsWith(`${pkg}::`) ? own : { call: `${pkg}::${name}`, props: '', where: '' };
	}
	return {
		call:   `${found[1]}::${found[0]}(${found[2]})`,
		props:  found[3],
		where:  found[4],
		source: found[5].length > 0 ? found[5] : undefined,
		docs:   found[6].length > 0 ? found[6] : undefined
	};
}

interface PackageInfo {
	name:        string,
	known:       boolean,
	version?:    string,
	released?:   string,
	exports:     number,
	baseR:       boolean,
	attachedAt:  readonly number[],
	qualifiedAt: readonly number[],
	constraint?: string
}

function namesPackage(text: string, found: { from: number, to: number }): boolean {
	return /^\s*:{2,3}/.test(text.slice(found.to)) || Loading.test(text.slice(0, found.from));
}

function packageInfo(name: string): PackageInfo {
	const entry = bakedPackages[name];
	const [version = '', released = ''] = entry ?? [];
	return {
		name,
		known:       entry !== undefined,
		version:     version.length > 0 ? version : undefined,
		released:    released.length > 0 ? released : undefined,
		exports:     exportsFrom(entry).length,
		baseR:       BaseRPackages.has(name),
		attachedAt:  attachedLines.get(name) ?? [],
		qualifiedAt: qualifiedLines.get(name) ?? [],
		constraint:  versionAsked.get(name)
	};
}

function onLines(what: string, at: readonly number[]): string | undefined {
	return at.length === 0 ? undefined : `${what}${at.length === 1 ? '' : 's'} ${at.join(', ')}`;
}

function packageFacts(info: PackageInfo): string[] {
	return [
		info.known ? info.baseR ? 'ships with R' : 'from CRAN' : 'no version info for it in this build',
		info.released === undefined ? undefined : `released ${info.released}`,
		info.exports > 0 ? counted(info.exports, 'export') : undefined,
		info.constraint === undefined ? undefined : `this project asks for ${info.constraint}`,
		onLines('attached on line', info.attachedAt),
		onLines('reached into with :: on line', info.qualifiedAt)
	].filter((fact): fact is string => fact !== undefined);
}

function packageTip(info: PackageInfo, complaints: readonly { rule: string, message: string }[]): HTMLElement {
	const head = info.version === undefined ? info.name : `${info.name} ${info.version}`;
	return tip({ call: head, props: '', where: packageFacts(info).join(' · '), name: info.name }, undefined, complaints);
}

let shownContracts: readonly ProgramContract[] = [];
let contractContext: ReadOnlyFlowrAnalyzerContext | undefined;

function contractOf(name: string, about: Known, known: Signature | undefined): HTMLElement | undefined {
	const own = shownContracts.find(c => c.ids.some(id => about.defs?.includes(String(id))));
	if(own !== undefined) {
		return contractCard(own.name, own.formals, own.guards, { program: own }, place => reveal(place.file, place.line));
	}
	const [, pkg, bare, params = ''] = /^([\w.]+)::([^(]+)(?:\((.*)\))?$/.exec(known?.call ?? '') ?? [];
	if(about.local || pkg === undefined || bare !== name) {
		return undefined;
	}
	const guardsOf = (id: Identifier) => FunctionSemantics.contracts.statedOf(id, contractContext);
	let id = Identifier.make(name, pkg);
	let shown = statedContract(guardsOf(id), params);
	let note: string | undefined;
	/* A generic asks nothing itself; a value of no class meets the default method. */
	if(shown === undefined && (RBasePackageStore.generics as readonly string[]).includes(name)) {
		id = Identifier.make(`${name}.default`, pkg);
		shown = statedContract(guardsOf(id), params);
		note = `${name} is an S3 generic, a value whose class has no method of its own reaches ${name}.default, which asks this`;
	}
	return shown === undefined ? undefined : contractCard(Identifier.toPreludeString(id), shown.formals, shown.guards, { qualified: Identifier.toString(id), note }, () => undefined);
}

function tip(known: Signature | undefined, said: string | undefined, complaints: readonly { rule: string, message: string }[] = [], contracted?: HTMLElement): HTMLElement {
	const dom = Dom.element('div', 'cm-valuetip');
	function line(text: string, cls: string): void {
		dom.append(Dom.element('div', cls, text));
	}
	if(known !== undefined) {
		line(known.call, 'tcall');
		const about = [known.props.split(' ').filter(p => p.length > 0).map(p => p.replace(/-/g, ' ')).join(' · '), known.where]
			.filter(text => text.length > 0).join(' · ');
		if(about.length > 0) {
			line(about, 'tabout');
		}
	}
	if(said !== undefined) {
		line(said, 'tsaid');
	}
	if(contracted !== undefined) {
		dom.append(contracted);
	}
	for(const found of complaints) {
		dom.append(complaint(found, 'tlint'));
	}
	if(known !== undefined) {
		const row = Dom.element('div', 'tlinks');
		for(const [text, href] of [
			['source', known.source], ['documentation', known.docs],
			['in the signature database', `../sigdb/?q=${encodeURIComponent(known.name ?? known.call.split('(')[0].split('::').pop() ?? known.call)}`]
		] as const) {
			if(href !== undefined) {
				row.append(Dom.link('tlink', text, href));
			}
		}
		dom.append(row);
	}
	return dom;
}

const builtInNames = uniqueArray(DefaultBuiltinConfig.flatMap(d => d.names.map(id => String(Identifier.getName(id)))))
	.filter(n => /^[A-Za-z.][\w._]*$/.test(n));

const bakedPackages: Readonly<Record<string, readonly string[]>> = (() => {
	const baked = document.getElementById('pkgs')?.textContent?.trim();
	try {
		return baked ? JSON.parse(baked) as Record<string, string[]> : {};
	} catch{
		return {};   /* built without a database */
	}
})();

const bakedNatives: Readonly<Record<string, readonly BakedRoutine[]>> = (() => {
	const baked = document.getElementById('natives')?.textContent?.trim();
	try {
		return baked ? JSON.parse(baked) as Record<string, BakedRoutine[]> : {};
	} catch{
		return {};
	}
})();

function routinePackages(named: string | undefined): string[] {
	const description = files.find(f => f.name === 'DESCRIPTION' || f.name.endsWith('/DESCRIPTION'));
	const own = description === undefined ? undefined : /^Package:\s*([\w.]+)/m.exec(textOf(files.indexOf(description)))?.[1];
	return uniqueArray([named, own, ...attached].filter((p): p is string => p !== undefined && bakedNatives[p] !== undefined));
}

function routineAt(text: string, pos: number): { readonly pkg: string, readonly routine: SigNativeRoutineInfo, readonly from: number, readonly to: number } | undefined {
	const end = pos + (/^[\w.]*/.exec(text.slice(pos))?.[0].length ?? 0);
	const asked = nameArgumentAt(text, end);
	if(asked === undefined || asked.written === '') {
		return undefined;
	}
	for(const pkg of routinePackages(asked.pkg)) {
		const routine = routineNamed(bakedNatives[pkg].map(unbakeRoutine), asked.written, asked.quoted);
		if(routine !== undefined) {
			return { pkg, routine, from: asked.from, to: end };
		}
	}
	return undefined;
}

function showStats(steps: Readonly<Record<string, number>>, graph: DataflowGraph): void {
	const vertices = [...graph.vertices(true)];
	const edges = arraySum(vertices.map(([id]) => graph.edgesFrom(id).size));
	const plugins = (settings ?? FlowrConfig.default()).defaultPlugins.length;
	const at = document.getElementById('stats');
	if(at !== null) {
		at.textContent = [...Object.entries(steps).map(([step, ms]) => `${step} ${Math.round(ms)} ms`),
			`${plugins} plugins`, `${vertices.length} vertices, ${edges} edges`].join(' · ');
		at.title = 'how long parsing, normalizing, the dataflow analysis, and the linter took, how many plugins the analysis runs, and how big the dataflow graph is';
	}
}

const exportsFrom = (entry: readonly string[] = []): readonly string[] => entry.slice(2);

const packageNames = Object.keys(bakedPackages).sort(compareByCodeUnit);

/* A set, so membership checks cost nothing per keystroke. */
const exportSets = new Map<string, ReadonlySet<string>>();
function exportsOf(pkg: string): ReadonlySet<string> {
	let known = exportSets.get(pkg);
	if(known === undefined) {
		known = new Set(exportsFrom(bakedPackages[pkg]));
		exportSets.set(pkg, known);
	}
	return known;
}

const Qualified = /^([A-Za-z.][\w.]*)(:{2,3})([\w._]*)$/;
const Loading = /\b(?:library|require|loadNamespace|requireNamespace|attachNamespace|load_all)\(\s*["']?([\w.]*)$/;
const BaseRPackages = new Set(baseRPackages());

function offer(label: string, needle: string, where: { pkg?: string, type: string, detail: string, siblings?: ReadonlySet<string>, local?: boolean }): Completion & { boost: number } {
	const dot = label.indexOf('.');
	const generic = dot > 0 ? label.slice(0, dot) : undefined;
	const points = rankName({
		name:     label,
		needle,
		known:    knownNames.has(label),
		baseR:    where.pkg !== undefined && BaseRPackages.has(where.pkg),
		base:     where.pkg === 'base',
		s3:       generic !== undefined && (knownNames.has(generic) || (where.siblings?.has(generic) ?? false)),
		variable: where.type === 'variable',
		local:    where.local
	});
	return { label, type: where.type, detail: where.detail, boost: points };
}

const knownNames = new Set(builtInNames);

/* CodeMirror boost is -99..99 while ranks run wider, so spread by order, not scale. */
function ranked(options: readonly (Completion & { boost: number })[]): Completion[] {
	const sorted = [...options].sort((a, b) => b.boost - a.boost);
	/* One name can come from several sources; the nearest one ranks first. */
	const seen = new Set<string>();
	const unique = sorted.filter(option => {
		const first = !seen.has(option.label);
		seen.add(option.label);
		return first;
	});
	const last = Math.max(1, unique.length - 1);
	return unique.map((option, at) => ({ ...option, boost: Math.round(99 - at / last * 198) }));
}

const ColumnAccess = /([A-Za-z.][\w.]*)(\$|\[\[\s*["'])([\w. ]*)$/;

let columnsAsked: { code: string, at: string, columns: Promise<string[]> } | undefined;
function columnsAt(code: string, line: number, col: number): Promise<string[]> {
	const at = `${line}:${col}`;
	if(columnsAsked?.code !== code || columnsAsked.at !== at) {
		const columns = (async() => {
			const answers = await (await analyzer(undefined, code)).query([{ type: 'absint', inference: 'df-shape', criteria: [at] }] as never) as unknown as { absint?: { result?: Map<string, unknown> } };
			const shapes = answers.absint?.result instanceof Map ? [...answers.absint.result.values()] : [];
			return uniqueArray(shapes.flatMap(shape => {
				const names = (shape as { colnames?: { must?: Set<string>, may?: Set<string> } }).colnames;
				return [...names?.must ?? [], ...names?.may ?? []];
			}));
		})().catch(() => []);
		columnsAsked = { code, at, columns };
	}
	return columnsAsked.columns;
}

async function completeColumn(context: CompletionContext, access: { from: number, text: string }): Promise<CompletionResult | null> {
	const [, frame, how, written] = ColumnAccess.exec(access.text) ?? [];
	const nameEnd = access.from + frame.length;
	const doc = context.state.doc;
	const line = doc.lineAt(access.from);
	const columns = await columnsAt(doc.sliceString(0, nameEnd) + doc.sliceString(context.pos), line.number, access.from - line.from + 1);
	const quoted = how !== '$';
	return columns.length === 0 ? null : {
		from:    context.pos - written.length,
		options: columns.map(name => ({
			label:  name,
			apply:  quoted || /^[A-Za-z.][\w.]*$/.test(name) ? name : `\`${name}\``,
			type:   'property',
			detail: `column of ${frame}`
		}))
	};
}

/* A placeholder name, so the analysis has a node at the cursor. */
const Placeholder = '.flowr_completion_';

let maskedAsked: { code: string, at: string, columns: Promise<readonly { name: string, frame: string }[]> } | undefined;
function maskedColumnsAt(code: string, line: number, col: number): Promise<readonly { name: string, frame: string }[]> {
	const at = `${line}:${col}`;
	if(maskedAsked?.code !== code || maskedAsked.at !== at) {
		const columns = (async() => {
			const answers = await (await analyzer(undefined, code)).query([{ type: 'data-columns', positions: [at] }]);
			const found = answers['data-columns'].results[at];
			const frames = found?.frames.map(f => f.lexeme ?? 'the data').join(', ') ?? '';
			return found?.columns.map(name => ({ name, frame: frames })) ?? [];
		})().catch(() => []);
		maskedAsked = { code, at, columns };
	}
	return maskedAsked.columns;
}

function callAround(text: string, pos: number): string | undefined {
	let depth = 0;
	for(let at = pos - 1; at >= Math.max(0, pos - 2000); at--) {
		const char = text[at];
		if(char === ')' || char === ']' || char === '}') {
			depth++;
		} else if(char === '(' || char === '[' || char === '{') {
			if(depth === 0) {
				return char === '(' ? /([A-Za-z.][\w.]*(?::{2,3}[A-Za-z.][\w.]*)?)\s*$/.exec(text.slice(Math.max(0, at - 200), at))?.[1] : undefined;
			}
			depth--;
		}
	}
	return undefined;
}

function parametersOf(called: string): string[] {
	const [pkg, name] = called.includes('::') ? called.split(/:{2,3}/) : [undefined, called];
	const call = signatureOf(name, ownerOf(name, pkg))?.call ?? '';
	const params = call.slice(call.indexOf('(') + 1, call.lastIndexOf(')'));
	return call.includes('(') ? [...params.matchAll(/(?:^|,\s*)([A-Za-z.][\w.]*)(?=\s*(?:=|,|$))/g)].map(m => m[1]).filter(p => p !== '...') : [];
}

let flowrDefined: readonly string[] = [];

function complete(context: CompletionContext): CompletionResult | null | Promise<CompletionResult | null> {
	if(!writesR(context.state, files[active].name, context.state.doc.lineAt(context.pos).number)
		|| /comment/i.test(syntaxTree(context.state).resolveInner(context.pos, -1).name)) {
		return null;
	}
	const qualified = Qualified.exec(context.matchBefore(/[A-Za-z.][\w.]*:{2,3}[\w._]*/)?.text ?? '');
	if(qualified !== null) {
		const [, pkg, colons, written] = qualified;
		const exported = bakedPackages[pkg] === undefined ? undefined : exportsFrom(bakedPackages[pkg]);
		return exported === undefined ? null : {
			from:    context.pos - written.length,
			options: ranked(exported.map(label => offer(label, written, { pkg, type: 'function', detail: `${pkg}${colons}`, siblings: exportsOf(pkg) })))
		};
	}
	const access = context.matchBefore(ColumnAccess);
	if(access !== null) {
		return completeColumn(context, access);
	}
	const native = nameArgumentAt(context.state.doc.toString(), context.pos);
	if(native !== undefined) {
		const options = routinePackages(native.pkg).flatMap(pkg => routineNames(bakedNatives[pkg].map(unbakeRoutine), native.quoted)
			.map(({ label, routine }) => offer(label, native.written, { pkg, type: 'function', detail: `${routine.lang ?? 'native'} routine of ${pkg}, ${placeOf(routine)}` })));
		if(options.length > 0) {
			return { from: native.from, options: ranked(options) };
		}
	}
	const loading = Loading.exec(context.matchBefore(Loading)?.text ?? '');
	if(loading !== null) {
		return {
			from:    context.pos - loading[1].length,
			options: ranked(packageNames.map(label => offer(label, loading[1], { pkg: label, type: 'namespace', detail: 'package' })))
		};
	}
	const word = context.matchBefore(/[\w._]+/);
	if(word === null || (word.from === word.to && !context.explicit)) {
		return null;
	}
	/* Only what R finds here; a package name is bound to nothing, so it belongs in library() alone. */
	const needle = word.text;
	const text = context.state.doc.toString();
	const defined = uniqueArray([...text.matchAll(/([A-Za-z.][\w._]*)\s*(?:<-|=(?!=))/g)].map(m => m[1]));
	const called = /[(,]\s*$/.test(text.slice(Math.max(0, word.from - 200), word.from)) ? callAround(text, word.from) : undefined;
	const named = called === undefined ? [] : parametersOf(called).map(p => ({ label: p, apply: `${p} = `, type: 'property', detail: `argument of ${called}`, boost: 99 }));
	const others = ranked([
		...uniqueArray([...defined, ...flowrDefined]).map(label => offer(label, needle, { type: 'variable', detail: 'in this script', local: true })),
		...[...attached].flatMap(pkg => exportsFrom(bakedPackages[pkg]).map(label => offer(label, needle, { pkg, type: 'function', detail: pkg }))),
		...builtInNames.map(label => offer(label, needle, { type: 'function', detail: 'flowR built-in' })),
		...['datasets', ...attached].flatMap(pkg => datasetsOf(pkg as BrandedNamespace).map(label => offer(label, needle, { pkg, type: 'variable', detail: `lazy data of ${pkg}, loaded on first use` })))
	]);
	const line = context.state.doc.lineAt(word.to);
	const typed = word.from === word.to ? Placeholder : '';
	const code = text.slice(0, word.to) + typed + text.slice(word.to);
	return maskedColumnsAt(code, line.number, word.to - line.from + typed.length + 1).then(columns => ({
		from:    word.from,
		options: [
			...columns.map(({ name, frame }) => ({ label: name, apply: /^[A-Za-z.][\w.]*$/.test(name) ? name : `\`${name}\``, type: 'property', detail: `column of ${frame}`, boost: 99 })),
			...named, ...others
		]
	}));
}

/* A scanner, not a parse, so it also works on broken text. */
function keyPaths(text: string): { from: number, to: number, path: string[] }[] {
	const found: { from: number, to: number, path: string[] }[] = [];
	const stack: string[] = [];
	let current: string | undefined;
	for(let at = 0; at < text.length; at++) {
		const char = text[at];
		if(char === '"') {
			const start = at++;
			while(at < text.length && text[at] !== '"') {
				at += text[at] === '\\' ? 2 : 1;
			}
			const name = text.slice(start + 1, at);
			const after = /^\s*:/.test(text.slice(at + 1));
			if(after) {
				current = name;
				found.push({ from: start, to: at + 1, path: [...stack, name] });
			}
		} else if(char === '{' || char === '[') {
			stack.push(current ?? '');
			current = undefined;
		} else if(char === '}' || char === ']') {
			stack.pop();
		}
	}
	return found.map(entry => ({ ...entry, path: entry.path.filter(part => part.length > 0) }));
}

let cfgDocs: Record<string, { t?: string, d?: string, v?: string[] }> | undefined;
function configDocs(): Record<string, { t?: string, d?: string, v?: string[] }> {
	cfgDocs ??= JSON.parse(document.getElementById('cfgdocs')?.textContent || '{}') as Record<string, { t?: string, d?: string, v?: string[] }>;
	return cfgDocs;
}

const configTips = hoverTooltip((view, pos) => {
	const text = view.state.doc.toString();
	const key = keyPaths(text).find(entry => pos >= entry.from && pos <= entry.to);
	if(key === undefined) {
		return null;
	}
	/* Joi's browser build refuses describe(), so the build pre-computes the answers. */
	const info = configDocs()[key.path.join('.')];
	if(info === undefined) {
		return null;
	}
	const said = [info.d, info.v && info.v.length > 0 ? `one of ${info.v.map(v => JSON.stringify(v)).join(', ')}` : undefined]
		.filter(Boolean).join(' · ');
	if(said.length === 0 && info.t === undefined) {
		return null;
	}
	return {
		pos:    key.from,
		end:    key.to,
		above:  true,
		create: () => {
			const dom = Dom.element(
				'div',
				'cm-valuetip',
				Dom.element('div', 'tcall', `${key.path.join('.')}${info.t === undefined ? '' : `: ${info.t}`}`),
				...said.length > 0 ? [Dom.element('div', 'tabout', said)] : []
			);
			return { dom };
		}
	};
});

/* Only what stays within MaxShared is kept: a link nobody can send is worse than none. */
const MaxShared = 4000;
const shared = (() => {
	const params = new URLSearchParams(location.hash.replace(/^#/, ''));
	/* Chat clients cut a link at a sentence end; a cut link opens on the sample and says why. */
	let cut = false;
	function read(key: string) {
		const found = params.get(key);
		if(found === null) {
			return undefined;
		}
		const back = unpackFromUrl(found);
		cut ||= back === undefined;
		return back;
	}
	const changed = Playground.unpackConfig(params.get('k'));
	/* One field, not four `&` names for one thing. */
	const [split = '', repl = '', flags = ''] = (params.get('v') ?? '').split(',');
	const view = Playground.readView(flags);
	/* Links from before spelled the unit out; both still read. */
	const sized = (value: string, unit: string) => value.length === 0 ? undefined : /^[\d.]+$/.test(value) ? value + unit : value;
	const code = read('c');
	const others = (() => {
		try {
			return JSON.parse(read('o') ?? '[]') as [string, string][];
		} catch{
			return [];
		}
	})();
	return {
		code,
		name:       params.get('n') ?? Playground.MainFile,
		others,
		position:   /^\d+$/.test(params.get('p') ?? '') ? Math.min(Number(params.get('p')), others.length) : others.length,
		cut,
		release:    params.get('r') ?? undefined,
		config:     changed.length === 0 ? undefined : JSON.stringify(FlowrConfig.applyPaths(changed), null, 2),
		direction:  view.forward ? SliceDirection.Forward : view.removal ? 'removal' as const : undefined,
		split:      sized(split, '%'),
		repl:       sized(repl, 'px'),
		marks:      Playground.Mark.expand((params.get('h') ?? '').split(',').filter(mark => mark.length > 0)),
		dim:        view.dim,
		replOpen:   view.replOpen,
		wholeSlice: view.wholeSlice,
		/* Files stay apart unless asked to splice what source() pulls in. */
		inline:     view.inline,
		pins:       (params.get('P') ?? '').split(',').map(pin => /^(\d+):(\d+)-(\d+)$/.exec(pin)).filter(m => m !== null)
			.map(([, file, from, to]) => ({ file: Number(file), from: Number(from), to: Number(to) })),
		said:   (read('q') ?? '').split('\n').filter(line => line.trim().startsWith(':')).slice(0, 8),
		tab:    params.get('t') ?? undefined,
		cursor: (() => {
			const [line, column] = (params.get('p') ?? '').split(':').map(Number);
			return Number.isInteger(line) && line > 0
				? { line, column: Number.isInteger(column) && column > 0 ? column : 1 }
				: undefined;
		})()
	};
})();

/* The marks a link carries, written the way flowR names a place. */
const marks: Mark[] = shared.marks;

const GraphsTab = 'graphs', SignaturesTab = 'signatures', OutputTab = 'output';
const tabs = new PanelTabs(panel, [
	{ id: PlaygroundBox.Deps, label: 'Overview' }, { id: OutputTab, label: 'Output' }, { id: PlaygroundBox.Lints, label: 'Lints' }, { id: PlaygroundBox.Contracts, label: 'Contracts' },
	{ id: PlaygroundBox.Entities, label: 'Entities' }, { id: PlaygroundBox.Slice, label: 'Slice' }, { id: GraphsTab, label: 'Graphs' }, { id: SignaturesTab, label: 'Signatures' }, { id: PlaygroundBox.Project, label: 'Project' }
], shared.tab ?? marks.find(m => (Object.values(PlaygroundBox) as string[]).includes(m)) ?? PlaygroundBox.Deps, () => (remember(), void run()), new Set([OutputTab, SignaturesTab]));
/* Run output gets a tab of its own, which the run opens. */
const runCard = document.getElementById('runr');
if(runCard !== null) {
	new MutationObserver(() => {
		if(!runCard.hidden) {
			tabs.pane(OutputTab).append(runCard);
			tabs.select(OutputTab);
		}
	}).observe(runCard, { attributes: true, attributeFilter: ['hidden'] });
}

let shownLints: readonly { rule: string, message: string, line?: number, from: number, to: number }[] = [];
interface ShownDep { readonly kind: string, readonly line?: number, readonly from: number, readonly to: number, readonly said?: { readonly name: string, readonly why: string } }
let shownDeps: readonly ShownDep[] = [];

function depsOver(from: number, to: number): Node[] {
	const over = shownDeps.filter(d => d.said !== undefined && d.from < to && from < d.to);
	return [...new Map(over.map(d => [`${d.kind}\0${d.said?.name}\0${d.said?.why}`, d])).values()].map(d => depMessage(d.kind, d.said as NonNullable<ShownDep['said']>));
}

let shareTimer = 0;

/* Built from live state, not the address bar, which lags behind. */
function shareFields(): [string, string][] {
	const fields: [string, string][] = [];
	const written = editor.state.doc.toString();
	/* the sample is what the page opens with anyway, so a link to it carries nothing */
	if(written !== Sample) {
		fields.push(['c', packForUrl(written)]);
	}
	if(files[active].name !== Playground.MainFile) {
		fields.push(['n', files[active].name]);
	}
	if(files.length > 1) {
		fields.push(['o', packForUrl(JSON.stringify(projectFiles().filter((_, at) => at !== active)))]);
		if(active < files.length - 1) {
			fields.push(['p', String(active)]);
		}
	}
	const configured = config.state.doc.toString();
	const settings = configured.trim() === Defaults.trim() ? undefined : FlowrConfig.parse(configured);
	const changed = settings === undefined ? [] : FlowrConfig.changedPaths(settings);
	if(changed.length > 0) {
		fields.push(['k', Playground.packConfig(changed)]);
	}
	const pinnedAt = files.flatMap((file, at) => {
		const found: string[] = [];
		stateOf(at).field(pins, false)?.between(0, Number.MAX_SAFE_INTEGER, (from, to) => void found.push(`${at}:${from}-${to}`));
		return found;
	});
	if(pinnedAt.length > 0) {
		fields.push(['P', pinnedAt.join(',')]);
	}
	const dragged = (property: string, unit: string) => document.documentElement.style.getPropertyValue(property).replace(unit, '');
	const flags = Playground.viewFlags({
		forward:  direction === SliceDirection.Forward,
		removal:  direction === 'removal',
		dim:      dimOutside,
		replOpen: (document.getElementById('repl') as HTMLDetailsElement | null)?.open,
		wholeSlice,
		inline:   inlineFiles
	});
	const view = [dragged('--split', '%'), dragged('--repl-height', 'px'), flags];
	/* A trailing comma would make chat clients cut the link short. */
	while(view.length > 0 && view[view.length - 1].length === 0) {
		view.pop();
	}
	if(view.length > 0) {
		fields.push(['v', view.join(',')]);
	}
	const here = scoped('');
	const shortened = Playground.Mark.compress(marks.map(mark => here.length > 0 && mark.endsWith(here) ? mark.slice(0, -here.length) as Mark : mark));
	if(shortened.length > 0) {
		fields.push(['h', shortened.join(',')]);
	}
	if(tabs.selected !== PlaygroundBox.Deps) {
		fields.push(['t', tabs.selected]);
	}
	if(replSaid.length > 0) {
		fields.push(['q', packForUrl(replSaid.join('\n'))]);
	}
	if(shared.release !== undefined) {
		fields.push(['r', shared.release]);
	}
	return fields;
}

function remember(): void {
	clearTimeout(shareTimer);
	shareTimer = window.setTimeout(() => {
		const hash = Playground.hash(shareFields());
		const fits = hash.length <= MaxShared;
		try {
			history.replaceState(null, '', fits ? `#${hash}` : location.pathname + location.search);
			showShared(fits ? '' : 'too long for a link, the script stays on this page only');
		} catch{
			/* opened over file://, where some browsers refuse to rewrite the address */
			showShared('this browser keeps the address bar as it is, so the link does not follow along');
		}
	}, 800);
}

let settings: ReturnType<typeof FlowrConfig.parse>;

interface ConfigProblem {
	readonly from:    number
	readonly to:      number
	readonly message: string
}

function jsonStop(text: string, message: string): number {
	const position = /position (\d+)/.exec(message);
	const lineColumn = /line (\d+) column (\d+)/.exec(message);
	if(position !== null) {
		return Number(position[1]);
	} else if(lineColumn !== null) {
		return arraySum(text.split('\n').slice(0, Number(lineColumn[1]) - 1).map(line => line.length + 1)) + Number(lineColumn[2]) - 1;
	}
	return text.length;
}

function configProblems(text: string): ConfigProblem[] {
	function near(at: number, message: string): ConfigProblem {
		const from = Math.max(0, Math.min(at, text.length - 1));
		return { from, to: Math.min(from + 1, text.length), message };
	}
	let parsed: unknown;
	try {
		parsed = JSON.parse(text);
	} catch(e) {
		const message = (e as Error).message;
		return [near(jsonStop(text, message), message.replace(/^JSON\.parse: /, '').replace(/ (in JSON )?at (position|line) .*$/, ''))];
	}
	const keys = keyPaths(text);
	const problems = (FlowrConfig.Schema.validate(parsed, { abortEarly: false }).error?.details ?? []).map(detail => {
		const path = detail.path.filter(part => typeof part === 'string');
		for(let length = path.length; length > 0; length--) {
			const key = keys.find(k => k.path.join('.') === path.slice(0, length).join('.'));
			if(key !== undefined) {
				return { from: key.from, to: key.to, message: detail.message };
			}
		}
		return near(0, detail.message);
	}).filter((problem, at, all) => all.findIndex(other => other.from === problem.from) === at);
	return problems.length > 0 || FlowrConfig.parse(text) !== undefined ? problems : [near(0, 'flowR cannot read this configuration')];
}

const configNote = document.getElementById('confignote') as HTMLElement;
const configReset = document.getElementById('configreset') as HTMLElement;
const configIssues = document.getElementById('configproblems') as HTMLElement;

function showConfigState(text: string, problems: readonly ConfigProblem[]): void {
	configReset.hidden = text === Defaults;
	configNote.classList.toggle('bad', problems.length > 0);
	configNote.textContent = problems.length > 0
		? `${problems.length === 1 ? 'one problem' : `${problems.length} problems`}, flowR keeps analyzing with the last valid configuration`
		: text === Defaults ? 'flowR\'s defaults, with the lax parser' : 'edited, flowR analyzes with this';
	configIssues.replaceChildren(...problems.map(problem => {
		const row = Dom.button(undefined, ` ${problem.message}`, 'jump to it', () => {
			config.dispatch({ selection: { anchor: problem.from, head: problem.to }, scrollIntoView: true });
			config.focus();
		});
		row.prepend(Dom.element('span', 'where', `line ${config.state.doc.lineAt(problem.from).number}`));
		return row;
	}));
	configIssues.hidden = problems.length === 0;
	config.dispatch({ effects: setLints.of(problems) });
}

function readSettings(): void {
	const text = config.state.doc.toString();
	const problems = configProblems(text);
	showConfigState(text, problems);
	const parsed = problems.length === 0 ? FlowrConfig.parse(text) : undefined;
	if(parsed !== undefined) {
		settings = parsed;
		void run();
	}
}

/* Lax tree-sitter parser: a script being typed usually has a syntax error in it. */
const Defaults = JSON.stringify({
	...FlowrConfig.default(),
	engines: [{ type: 'tree-sitter', lax: true }]
}, null, 2);
settings = FlowrConfig.parse(shared.config ?? Defaults);
const config = new EditorView({
	doc:        shared.config ?? Defaults,
	extensions: [
		basicSetup, StreamLanguage.define(json), look, syntaxHighlighting(highlight), configTips, lintMarks,
		EditorView.updateListener.of(update => {
			if(update.docChanged) {
				clearTimeout(configTimer);
				configTimer = window.setTimeout(readSettings, 600);
				remember();
			}
		})
	],
	parent: document.getElementById('config') as HTMLElement
});
let configTimer = 0;
onAssumption(change => {
	try {
		const parsed = JSON.parse(config.state.doc.toString()) as { notebook?: object };
		const text = JSON.stringify({ ...parsed, notebook: { ...parsed.notebook, ...change } }, null, 2);
		config.dispatch({ changes: { from: 0, to: config.state.doc.length, insert: text } });
	} catch{
		return;
	}
});
showConfigState(config.state.doc.toString(), configProblems(config.state.doc.toString()));

configReset.addEventListener('click', () => {
	config.dispatch({ changes: { from: 0, to: config.state.doc.length, insert: Defaults } });
});

const configTab = document.getElementById('configtab') as HTMLElement;
let onConfig = false;
const configClose = Dom.element('span', 'x', 'x');
configClose.title = 'close the configuration';
configClose.addEventListener('click', event => (event.stopPropagation(), configTab.hidden = true, showTab(false)));
configTab.append(configClose);
function showTab(config: boolean): void {
	onConfig = config;
	configTab.hidden &&= !config;
	configTab.setAttribute('aria-selected', String(config));
	for(const id of ['editor', 'config', 'configbar']) {
		document.getElementById(id)?.toggleAttribute('hidden', config === (id === 'editor'));
	}
	showFiles();
}
configTab.addEventListener('click', () => showTab(true));

type Way = SliceDirection | 'removal';
let direction: Way = shared.direction ?? SliceDirection.Backward;
let intersect = false, negative = false, showWide = false;

function pinnedCriteria(): string[] {
	return files.flatMap((file, at) => {
		const state = stateOf(at);
		const found: string[] = [];
		state.field(pins, false)?.between(0, state.doc.length, from => {
			const line = state.doc.lineAt(from);
			const target = targetAt(line.text, line.number, from - line.from);
			if(target !== undefined) {
				found.push(scoped(target.criterion, file.name));
			}
		});
		return found;
	});
}

function unpinAll(): void {
	for(const [at, file] of files.entries()) {
		if(at !== active) {
			file.state = file.state.update({ effects: clearPins.of(null) }).state;
		}
	}
	editor.dispatch({ effects: clearPins.of(null) });
}

function dim(): void {
	const lines = editor.state.doc.lines;
	const bright = negative ? Array.from({ length: lines }, (_, i) => i + 1).filter(l => !lastKept.includes(l)) : lastKept;
	editor.dispatch({ effects: setSlice.of(dimOutside && lastKept.length > 0 ? bright : undefined) });
}

function askSlice(way: Way): void {
	direction = way;
	dimOutside = showWide = true;
	remember();
}

function pinCursor(): void {
	const head = editor.state.selection.main.head;
	const line = editor.state.doc.lineAt(head);
	const target = targetAt(line.text, line.number, head - line.from);
	if(target !== undefined) {
		editor.dispatch({ effects: togglePin.of({ from: line.from + target.from, to: line.from + target.to }) });
		remember();
		void run();
	}
}

const SliceActions: readonly { readonly label: string, readonly key: string, readonly run: () => void }[] = [
	{ label: 'Slice: what this is built from', key: 'Alt-s', run: () => (askSlice(SliceDirection.Backward), void run()) },
	{ label: 'Slice: what this influences', key: 'Alt-f', run: () => (askSlice(SliceDirection.Forward), void run()) },
	{ label: 'Removal slice: what can go with this', key: 'Alt-r', run: () => (askSlice('removal'), void run()) },
	{ label: 'Pin or unpin this position', key: 'Alt-p', run: pinCursor },
	{ label: 'Clear the slice', key:   'Alt-c', run:   () => {
		unpinAll();
		negative = dimOutside = false;
		remember();
		void run();
	} }
];
const sliceKeys = Prec.high(keymap.of(SliceActions.map(action => ({ key: action.key, run: () => (action.run(), true) }))));
function viewableAtCursor(): string | undefined {
	const head = editor.state.selection.main.head;
	const line = editor.state.doc.lineAt(head);
	const name = targetAt(line.text, line.number, head - line.from)?.name;
	if(name === undefined) {
		return undefined;
	}
	return /^(?:[A-Za-z]|\.(?![0-9]))[\w.]*(?:[$@](?:[A-Za-z]|\.(?![0-9]))[\w.]*)*$/.test(name) ? name : `\`${name.replaceAll('`', '\\`')}\``;
}

function viewInR(code: string): void {
	const drawer = document.getElementById('repl') as HTMLDetailsElement | null;
	if(drawer !== null) {
		drawer.open = true;
	}
	runRepl(`View(${code})`);
}

function sliceMenu(): MenuEntry[] {
	const toggle = (flip: () => void) => () => (flip(), remember(), void run());
	const viewable = viewableAtCursor();
	return [
		'flowR', ...SliceActions.map(a => ({ label: `${a.label}  (${a.key.replace('Alt-', 'alt+')})`, run: a.run })), '',
		{ label: 'Intersect the pinned positions', checked: intersect, run: toggle(() => intersect = !intersect) },
		{ label: 'Negative slice: step back the slice', checked: negative, run: toggle(() => negative = !negative) },
		...viewable === undefined ? [] : ['R', {
			label: `View ${viewable} in R`,
			title: `runs View(${viewable}) in the R session, which holds the variables of the last run`,
			run:   () => viewInR(viewable)
		}]
	];
}

const editorExtensions = [
	basicSetup, look, syntaxHighlighting(highlight), callMarks,
	lintMarks, sliceMarks, linkMarks, relatedMarks, shownMarks, flashMarks, categoryGutter, valueTips, sliceKeys, autocompletion({ override: [complete] }),
	keymap.of([indentWithTab]), holdCursor, pins,
	/* ctrl+click jumps to a definition, as in vscode-flowR, rather than adding another cursor */
	EditorView.clickAddsSelectionRange.of(() => false), jumpableMark, jumpHover,
	EditorView.updateListener.of(update => {
		if(update.docChanged) {
			schedule();
			remember();
		} else if(update.selectionSet) {
			showCursor();
		}
	})
];

const fileKind = new Compartment();
const kindOf = (name: string) => [languageOf(name), notebookCells(name, runCell, openMenu)];
const fileState = (name: string, text: string) => EditorState.create({ doc: text, extensions: [editorExtensions, fileKind.of(kindOf(name))] });
let example: { project: readonly [string, string][], open: string } = { project: [...shared.others.slice(0, shared.position), [shared.name, shared.code ?? Sample] as [string, string], ...shared.others.slice(shared.position)], open: shared.name };
const files = example.project.map(([name, text]) => ({ name, state: fileState(name, text) }));
let active = shared.position;
for(const { file, from, to } of shared.pins) {
	const state = files[file]?.state;
	if(state !== undefined && to <= state.doc.length && from < to) {
		files[file].state = state.update({ effects: togglePin.of({ from, to }) }).state;
	}
}
const editor = new EditorView({ state: files[active].state, parent: document.getElementById('editor') as HTMLElement });
const menuPoint = Dom.element('span', 'menupoint');
document.body.append(menuPoint);
editor.contentDOM.addEventListener('contextmenu', event => {
	event.preventDefault();
	const at = editor.posAtCoords({ x: event.clientX, y: event.clientY });
	editor.dispatch({ effects: closeHoverTooltips, ...at === null ? {} : { selection: { anchor: at } } });
	Object.assign(menuPoint.style, { left: `${event.clientX}px`, top: `${event.clientY}px` });
	openMenu(menuPoint, sliceMenu());
});
editor.contentDOM.addEventListener('mousedown', () => focusedKey === undefined || void focusRelated(undefined));
const stateOf = (at: number): EditorState => at === active ? editor.state : files[at].state;
const textOf = (at: number): string => stateOf(at).doc.toString();
const projectFiles = () => files.map((f, at) => [f.name, textOf(at)] as const);

const scrolledTo = new Map<string, number>();
function openFile(at: number | string, change?: () => void): void {
	files[active].state = editor.state;
	scrolledTo.set(files[active].name, editor.scrollDOM.scrollTop);
	change?.();
	active = Math.min(Math.max(0, typeof at === 'string' ? files.findIndex(f => f.name === at) : at), files.length - 1);
	editor.setState(files[active].state);
	editor.scrollDOM.scrollTop = scrolledTo.get(files[active].name) ?? 0;
	held = {};
	showFiles();
	remember();
	schedule(0);
}

function putFile(name: string, text: string): void {
	const known = files.findIndex(f => f.name === name);
	files.splice(known < 0 ? files.length : known, 1, { name, state: fileState(name, text) });
}

function scoped(criterion: string, name = files[active].name): string {
	return files.length < 2 ? criterion : `${criterion}(^${escapeRegex(name)}$)`;
}

marks.splice(0, marks.length, ...marks.map(mark => /^\d/.test(mark) ? scoped(mark) as Mark : mark));

function elsewhere(node: { info: { file?: string } } | undefined): string | undefined {
	const file = node?.info.file;
	return file === files[active].name ? undefined : file;
}

const Analyzed = /\.(r|rmd|rmarkdown|qmd|rnw|ipynb|rout|rsession|rconsole)$/i;
const Wanted = (name: string) => (Analyzed.test(name) || /\.zip$|(^|\/)(DESCRIPTION|LICEN[CS]E(\.md|\.txt)?)$/i.test(name)) && !/(^|\/)(__MACOSX|\.)/.test(name);

async function entryFiles(entry: FileSystemEntry): Promise<[string, Blob][]> {
	if(entry.isFile) {
		return [[entry.fullPath.replace(/^\//, ''), await new Promise<File>((resolve, reject) => (entry as FileSystemFileEntry).file(resolve, reject))]];
	}
	const reader = (entry as FileSystemDirectoryEntry).createReader();
	const found: [string, Blob][] = [];
	for(let batch: FileSystemEntry[]; (batch = await new Promise((resolve, reject) => reader.readEntries(resolve, reject))).length > 0;) {
		found.push(...(await Promise.all(batch.map(entryFiles))).flat());
	}
	return found;
}

async function unzip(blob: Blob): Promise<[string, Blob][]> {
	const bytes = new Uint8Array(await blob.arrayBuffer());
	const view = new DataView(bytes.buffer);
	let end = bytes.length - 22;
	while(end > 0 && view.getUint32(end, true) !== 0x06054b50) {
		end--;
	}
	const found: [string, Blob][] = [];
	for(let at = view.getUint32(end + 16, true), left = end > 0 ? view.getUint16(end + 10, true) : 0; left > 0; left--) {
		const method = view.getUint16(at + 10, true), size = view.getUint32(at + 20, true), length = view.getUint16(at + 28, true);
		const name = new TextDecoder().decode(bytes.subarray(at + 46, at + 46 + length));
		const local = view.getUint32(at + 42, true);
		const start = local + 30 + view.getUint16(local + 26, true) + view.getUint16(local + 28, true);
		const data = new Blob([bytes.subarray(start, start + size)]);
		if(Wanted(name) && (method === 0 || method === 8)) {
			found.push([name, method === 0 ? data : await new Response(data.stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob()]);
		}
		at += 46 + length + view.getUint16(at + 30, true) + view.getUint16(at + 32, true);
	}
	return found;
}

function asProjectFile(name: string, text: string): [string, string] {
	return /\.ipynb$/i.test(name) ? [`${name}.R`, loadNotebook(`${name}.R`, text)] : [name, text];
}
async function readable(found: readonly [string, Blob][], failed: string[]): Promise<[string, string][]> {
	const read: [string, string][] = [];
	for(const [name, blob] of found.filter(([name]) => Wanted(name))) {
		try {
			const clean = name.replace(Leading, '');
			if(nameProblem(clean) !== undefined) {
				failed.push(name);
			} else if(/\.zip$/i.test(clean)) {
				read.push(...await readable(await unzip(blob), failed));
			} else {
				read.push(asProjectFile(clean, await blob.text()));
			}
		} catch{
			failed.push(name);
		}
	}
	return read;
}
function load(found: Promise<[string, Blob][]> | [string, Blob][]): void {
	const failed: string[] = [];
	void Promise.resolve(found).then(f => readable(f, failed)).then(read => {
		if(read.length > 0) {
			const pristine = files.length === 1 && files[0].name === Playground.MainFile && textOf(0) === Sample;
			openFile(read[0][0], () => {
				if(pristine) {
					files.length = 0;
				}
				for(const [name, text] of read) {
					putFile(name, text);
				}
			});
			showTab(false);
		}
		if(failed.length > 0) {
			showTook(`could not open ${failed.join(', ')}`);
		} else if(read.length === 0) {
			showTook('nothing to open: flowR reads R scripts, R console sessions, R Markdown, Quarto, Jupyter notebooks, and zips of them');
		}
	}).catch((e: unknown) => showTook(`could not open that: ${String(e)}`));
}

function nameProblem(name: string, except?: number): string | undefined {
	if(name.length === 0 || name.endsWith('/')) {
		return 'a file needs a name';
	}
	if(name.startsWith('/') || /(^|\/)\.\.?(\/|$)/.test(name)) {
		return `${name} would lie outside the project, name it relative to it instead`;
	}
	return files.some((f, at) => at !== except && f.name === name) ? `there already is a ${name}` : undefined;
}

const Leading = /^(\.?\/)+/;

function nameAccepted(name: string, except?: number): boolean {
	const problem = nameProblem(name, except);
	if(problem !== undefined) {
		alert(problem);
	}
	return problem === undefined;
}

function picker(folder: boolean): HTMLInputElement {
	const input = Object.assign(
		Dom.element('input'),
		{ type: 'file', multiple: true, webkitdirectory: folder, accept: '.R,.r,.Rmd,.Rmarkdown,.qmd,.Rnw,.ipynb,.Rout,.zip' }
	);
	input.addEventListener('change', () => {
		load([...input.files ?? []].map(f => [f.webkitRelativePath || f.name, f]));
		input.value = '';
	});
	return input;
}
const pickers = [picker(false), picker(true)];

const fileBar = document.getElementById('files') as HTMLElement;
const tree = document.getElementById('tree') as HTMLElement;
const treeHead = tree.firstElementChild as HTMLElement;
const treeToggle = document.getElementById('treetoggle') as HTMLElement;
treeToggle.addEventListener('click', () => (treeToggle.setAttribute('aria-expanded', String(tree.toggleAttribute('hidden') === false)), showFiles()));
let openTabs: string[] = [];
function tabAction(cls: string, text: string, title: string, act: () => void): HTMLElement {
	const part = Dom.element('span', cls, text);
	part.title = title;
	part.addEventListener('click', event => (event.stopPropagation(), act()));
	return part;
}
function showFiles(): void {
	openTabs = uniqueArray([...openTabs.filter(name => files.some(f => f.name === name)), files[active].name]);
	fileBar.replaceChildren(...openTabs.map(name => {
		const at = files.findIndex(f => f.name === name);
		const open = !onConfig && at === active;
		const tab = Dom.button(
			'tab file',
			name.split('/').at(-1) ?? name,
			open ? `${name}, right-click for more` : `open ${name}`,
			() => open || (openFile(at), showTab(false))
		);
		tab.setAttribute('role', 'tab');
		tab.setAttribute('aria-selected', String(open));
		tab.addEventListener('contextmenu', event => (event.preventDefault(), openMenu(tab, fileMenu(at))));
		tab.append(tabAction('pen', '\u270E', `rename ${name}`, () => renameFile(at)));
		if(openTabs.length > 1) {
			tab.append(tabAction('x', 'x', `close ${name}, the file stays in the project`, () => {
				const was = openTabs.indexOf(name);
				openTabs = openTabs.filter(n => n !== name);
				if(at === active) {
					openFile(openTabs[Math.min(was, openTabs.length - 1)]);
				} else {
					showFiles();
				}
			}));
		}
		return tab;
	}));
	fileBar.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
	treeToggle.title = `${tree.hidden ? 'show' : 'hide'} the ${files.length === 1 ? 'file' : `${files.length} files`} of the project`;
	const shown = new Set<string>();
	/* Empty folders show too, sorted where a file of them would be. */
	const entries = [...files.map((file, at) => ({ path: file.name, file, at })), ...[...emptyFolders].map(path => ({ path: `${path}/`, file: undefined, at: -1 }))];
	const rows = entries.map(entry => ({ ...entry, folders: entry.path.split('/') }))
		.sort((a, b) => a.path.localeCompare(b.path))
		.flatMap(({ file, at, folders }) => {
			const name = folders.pop() ?? '';
			const heads = folders.map((folder, depth) => [folders.slice(0, depth + 1).join('/'), folder, depth] as const)
				.filter(([path]) => !shown.has(path) && shown.add(path))
				.filter(([path]) => !foldedFolders.has(path.split('/').slice(0, -1).join('/')))
				.map(([path, folder, depth]) => {
					const row = treeRow('folder', folder, depth, false, [['+', `a new file in ${path}/`, () => newFile(`${path}/`)]]);
					row.classList.toggle('folded', foldedFolders.has(path));
					row.addEventListener('click', () => (foldedFolders.has(path) ? foldedFolders.delete(path) : foldedFolders.add(path), showFiles()));
					takesFiles(row, path);
					return row;
				});
			if(file === undefined || folders.some((_, depth) => foldedFolders.has(folders.slice(0, depth + 1).join('/')))) {
				return heads;
			}
			const row = treeRow('file', name, folders.length, !onConfig && at === active, [
				['\u270E', `rename ${file.name}`, () => renameFile(at)],
				...files.length > 1 ? [['\u00D7', `remove ${file.name} from the project`, () => removeFile(at)] as const] : []
			]);
			row.title = file.name;
			row.draggable = true;
			row.addEventListener('dragstart', event => event.dataTransfer?.setData(MovedFile, String(at)));
			row.addEventListener('click', () => (openFile(at), showTab(false)));
			row.addEventListener('contextmenu', event => (event.preventDefault(), openMenu(row, fileMenu(at))));
			return [...heads, row];
		});
	const settingsRow = treeRow('file settings', 'flowR configuration', 0, onConfig);
	settingsRow.addEventListener('click', () => showTab(true));
	const examples = Examples.map(example => {
		const row = treeRow('file example', example.label, 0);
		row.title = `${example.title}, in place of all files`;
		row.addEventListener('click', () => {
			const project = example.files.map(([name, text]) => asProjectFile(name, text));
			if(pristineExample() || confirm(`replace all files with the ${example.label} example?`)) {
				showExample(project, `the ${example.label} example is open`);
				tree.hidden = true;
				treeToggle.setAttribute('aria-expanded', 'false');
				showFiles();
			}
		});
		return row;
	});
	tree.replaceChildren(treeHead, ...rows, settingsRow, Dom.element('div', 'treehead examples', 'Examples'), ...examples);
}

const foldedFolders = new Set<string>();
const emptyFolders = new Set<string>();

const MovedFile = 'application/x-flowr-file';
function takesFiles(row: HTMLElement, folder: string): void {
	row.addEventListener('dragover', event => {
		if(event.dataTransfer?.types.includes(MovedFile)) {
			event.preventDefault();
			row.classList.add('droptarget');
		}
	});
	row.addEventListener('dragleave', () => row.classList.remove('droptarget'));
	row.addEventListener('drop', event => {
		const at = Number(event.dataTransfer?.getData(MovedFile));
		row.classList.remove('droptarget');
		if(event.dataTransfer?.types.includes(MovedFile) && files[at] !== undefined) {
			event.preventDefault();
			event.stopPropagation();
			moveFile(at, folder);
		}
	});
}

function moveFile(at: number, folder: string): void {
	const name = `${folder === '' ? '' : `${folder}/`}${files[at].name.split('/').pop() ?? files[at].name}`;
	if(name !== files[at].name && nameAccepted(name, at)) {
		rename(at, name);
		emptyFolders.delete(folder);
	}
}

function newFolder(): void {
	const name = prompt('name of the new folder, nested ones separated by /', 'R')?.trim().replace(Leading, '').replace(/\/+$/, '');
	if(name === undefined || name === '' || name.split('/').some(part => part === '' || part === '..')) {
		return;
	}
	emptyFolders.add(name);
	foldedFolders.delete(name);
	showFiles();
}

function pristineExample(): boolean {
	return Examples.some(example => example.files.length === files.length
		&& example.files.map(([name, text]) => asProjectFile(name, text)).every(([name, text]) => files.some((f, at) => f.name === name && textOf(at) === text)))
		|| (files.length === 1 && textOf(0) === Sample);
}

function treeRow(kind: string, text: string, depth: number, open = false, actions: readonly (readonly [string, string, () => void])[] = []): HTMLElement {
	const row = Dom.element('div', kind);
	row.setAttribute('role', 'button');
	row.tabIndex = 0;
	row.style.paddingLeft = `${.6 + depth * .8}rem`;
	row.toggleAttribute('aria-current', open);
	row.addEventListener('keydown', event => event.key === 'Enter' && row.click());
	row.append(Dom.element('span', 'tname', text));
	for(const [label, title, act] of actions) {
		row.append(Dom.button('tact', label, title, event => (event.stopPropagation(), act())));
	}
	return row;
}

function removeFile(at: number): void {
	if(files.length > 1 && (textOf(at).trim() === '' || confirm(`remove ${files[at].name}?`))) {
		openFile(at < active ? active - 1 : active, () => files.splice(at, 1));
	}
}

function renameFile(at: number): void {
	const name = prompt('rename to', files[at].name)?.trim().replace(Leading, '');
	if(name === undefined || name === files[at].name || !nameAccepted(name, at)) {
		return;
	}
	rename(at, name);
}

function rename(at: number, name: string): void {
	openFile(active, () => {
		files[at].name = name;
		files[at].state = files[at].state.update({ effects: fileKind.reconfigure(kindOf(name)) }).state;
	});
}

function newFile(folder = ''): void {
	let at = files.length + 1;
	while(files.some(f => f.name === `${folder}script${at}.R`)) {
		at++;
	}
	const name = prompt('name of the new file, folders separated by /', `${folder}script${at}.R`)?.trim().replace(Leading, '');
	const known = files.findIndex(f => f.name === name);
	if(name === undefined || !nameAccepted(name, known) || (known >= 0 && !confirm(`replace ${name} with an empty file?`))) {
		return;
	}
	openFile(name, () => putFile(name, ''));
	showTab(false);
}

const Examples = JSON.parse(document.getElementById('examples')?.textContent ?? '[]') as readonly { label: string, title: string, files: [string, string][] }[];

function fileMenu(at: number): readonly MenuEntry[] {
	return [
		files[at].name,
		{ label: 'Rename...', run: () => renameFile(at) },
		{ label: 'Move to folder...', title: 'empty for the top of the project', run:   () => {
			const folder = prompt('move to the folder, empty for the top of the project', files[at].name.split('/').slice(0, -1).join('/'))?.trim().replace(Leading, '').replace(/\/+$/, '');
			if(folder !== undefined) {
				moveFile(at, folder);
			}
		} },
		...files.length > 1 ? [{ label: 'Remove', run: () => removeFile(at) }] : [],
		'', { label: 'New file next to it...', run: () => newFile(files[at].name.replace(/[^/]*$/, '')) }
	];
}

type MenuEntry = { readonly label: string, readonly title?: string, readonly checked?: boolean, readonly run: () => void } | string;
const menu = document.getElementById('menu') as HTMLElement;
let menuAnchor: HTMLElement | undefined;
function closeMenu(): void {
	menu.hidden = true;
	menuAnchor?.setAttribute('aria-expanded', 'false');
	menuAnchor = undefined;
}
function openMenu(anchor: HTMLElement, entries: readonly MenuEntry[]): void {
	if(menuAnchor === anchor && !menu.hidden) {
		closeMenu();
		return;
	}
	closeMenu();
	menu.replaceChildren(...entries.map(entry => {
		if(typeof entry === 'string') {
			return entry === '' ? Dom.element('hr') : Dom.element('div', 'heading', entry);
		}
		const item = Dom.button(undefined, entry.label, entry.title ?? '', () => (closeMenu(), entry.run()));
		item.setAttribute('role', entry.checked === undefined ? 'menuitem' : 'menuitemradio');
		if(entry.checked !== undefined) {
			item.setAttribute('aria-checked', String(entry.checked));
		}
		return item;
	}));
	menuAnchor = anchor;
	anchor.setAttribute('aria-expanded', 'true');
	menu.hidden = false;
	const at = anchor.getBoundingClientRect();
	menu.style.setProperty('--top', `${at.bottom}px`);
	menu.style.setProperty('--left', `${Math.min(at.left, document.documentElement.clientWidth - menu.offsetWidth)}px`);
	menu.querySelector('button')?.focus();
}
document.addEventListener('click', event => {
	const target = event.target as Node;
	if(!menu.hidden && !menu.contains(target) && menuAnchor?.contains(target) !== true) {
		closeMenu();
	}
});
menu.addEventListener('keydown', event => {
	const items = [...menu.querySelectorAll('button')];
	const at = items.indexOf(document.activeElement as HTMLButtonElement);
	if(event.key === 'Escape' || event.key === 'Tab') {
		event.preventDefault();
		const anchor = menuAnchor;
		closeMenu();
		anchor?.focus();
	} else if(event.key === 'ArrowDown' || event.key === 'ArrowUp') {
		event.preventDefault();
		items[(at + (event.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length]?.focus();
	}
});
window.addEventListener('resize', closeMenu);

const addButton = document.getElementById('addfile') as HTMLElement;
addButton.addEventListener('click', () => openMenu(addButton, [
	{ label: 'New file...', title: 'folders separated by /, as in R/clean.R', run: () => newFile() },
	{ label: 'New folder...', title: 'drag files onto a folder to move them there', run: () => newFolder() },
	{ label: 'Upload files...', title: 'R scripts, R Markdown, Quarto, Jupyter notebooks, or a zip of them', run: () => pickers[0].click() },
	{ label: 'Upload folder...', title: 'every R script and notebook below a folder', run: () => pickers[1].click() }
]));
takesFiles(treeHead, '');
showFiles();

const pane = fileBar.closest('.pane') as HTMLElement;
const carriesFiles = (event: DragEvent) => event.dataTransfer?.types.includes('Files') === true;
pane.addEventListener('dragover', event => {
	if(carriesFiles(event)) {
		event.preventDefault();
		pane.classList.add('dropping');
	}
});
pane.addEventListener('dragleave', () => pane.classList.remove('dropping'));
/* Captured so a dropped file joins the project rather than the editor. */
pane.addEventListener('drop', event => {
	pane.classList.remove('dropping');
	if(carriesFiles(event)) {
		event.preventDefault();
		event.stopPropagation();
		const entries = [...event.dataTransfer?.items ?? []].map(item => item.webkitGetAsEntry()).filter(entry => entry !== null);
		load(Promise.all(entries.map(entryFiles)).then(found => found.flat()));
	}
}, true);
async function packagesOf(code?: string): Promise<readonly string[]> {
	const answer = await (await analyzer(code)).query([{ type: 'dependencies' }] as never) as unknown as { dependencies?: { library?: readonly Dependency[] } };
	const found = (answer.dependencies?.library ?? []).map(d => d.value).filter((v): v is string => v !== undefined && v !== 'unknown');
	return uniqueArray(found).filter(p => !BaseRPackages.has(p));
}
const runnableFiles = () => projectFiles().map(([name, text]) => [name, isRSession(name, text) ? sessionAsScript(text) : text] as const);
async function toRun(): Promise<RunInput> {
	const name = files[active].name;
	const code = isRSession(name, textOf(active))
		? sessionAsScript(textOf(active))
		: Analyzed.test(name) && !/\.r$/i.test(name)
			? (await analyzer()).context().files.resolveRequest({ request: 'file', content: name }).r.content
			: textOf(active);
	return { code, files: runnableFiles(), fresh: runFresh };
}
const RunFreshKey = 'flowr-playground-run-fresh';
let runFresh = (() => {
	try {
		return localStorage.getItem(RunFreshKey) !== 'false';
	} catch{
		return true;
	}
})();
const runMode = document.getElementById('runmode') as HTMLElement;
function setRunFresh(fresh: boolean): void {
	runFresh = fresh;
	runMode.title = fresh ? 'a run starts R in a fresh session, like Rscript' : 'a run uses the same R session as earlier runs, cells, and the repl';
	document.getElementById('runrgo')?.classList.toggle('same', !fresh);
	try {
		localStorage.setItem(RunFreshKey, String(fresh));
	} catch{
		/* private windows refuse storage, the choice then lasts for this page only */
	}
}
setRunFresh(runFresh);
runMode.addEventListener('click', () => openMenu(runMode, [
	'Run the open file',
	{ label: 'in a fresh session', title: 'like Rscript: no variables, attached packages, or options from earlier runs, cells, or the repl', checked: runFresh, run: () => setRunFresh(true) },
	{ label: 'in the same session', title: 'what earlier runs, cells, and the repl left behind stays', checked: !runFresh, run: () => setRunFresh(false) }
]));
const runner = setupRunR(toRun, packagesOf, () => editor.state.facet(NotebookRun)[0]?.(editor, runFresh));
function runCell(code: string, title: string, into?: HTMLElement, fresh = false): Promise<number | undefined> {
	return runner(() => Promise.resolve({ code, files: runnableFiles(), fresh }), title, into);
}

function markRanges(mark: Mark): readonly ShownRange[] {
	const doc = editor.state.doc;
	if((Object.values(PlaygroundBox) as string[]).includes(mark)) {
		return [];
	}
	if(mark.startsWith('lint:') || mark.startsWith('dep:')) {
		const found = mark.startsWith('lint:') ? shownLints : shownDeps;
		const [what, only] = mark.slice(mark.indexOf(':') + 1).split('@');
		return found
			.filter(one => ('rule' in one ? one.rule : one.kind) === what && (only === undefined || String(one.line) === only))
			.map(one => ({
				from: one.from, to: one.to, line: false,
			}));
	}
	const file = /\((.+)\)$/.exec(mark);
	try {
		if(file !== null && !new RegExp(file[1]).test(files[active].name)) {
			return [];
		}
	} catch{
		return [];
	}
	mark = (file === null ? mark : mark.slice(0, file.index)) as Mark;
	const parsed = Playground.parseMark(mark);
	if(parsed === undefined || parsed.line > doc.lines) {
		return [];
	}
	const { line: number, column, name } = parsed;
	const line = doc.line(number);
	if(column !== undefined) {
		const found = Number.isInteger(column) && column > 0 ? targetAt(line.text, number, column - 1) : undefined;
		return found === undefined ? [] : [{ from: line.from + found.from, to: line.from + found.to, line: false }];
	}
	if(name === undefined) {
		return [{ from: line.from, to: line.to, line: true }];
	}
	const at = Playground.nameIndexIn(line.text, name);
	return at === undefined ? [] : [{ from: line.from + at, to: line.from + at + name.length, line: false }];
}

function mergedRanges(ranges: readonly ShownRange[]): ShownRange[] {
	const sorted = [...ranges].sort((a, b) => Number(b.line) - Number(a.line) || a.from - b.from || a.to - b.to);
	const merged: ShownRange[] = [];
	for(const range of sorted) {
		const last = merged[merged.length - 1];
		if(last !== undefined && last.line === range.line && !range.line && range.from <= last.to) {
			last.to = Math.max(last.to, range.to);
		} else {
			merged.push({ ...range });
		}
	}
	return merged;
}

let unseenMarks = true;
const FadeTakes = 1500;
const MarksLinger = 6000;
let fadeTimer = 0;

function showMarks(): void {
	const ranges = mergedRanges(marks.flatMap(markRanges));
	const clear = document.getElementById('clearmarks');
	let marked = ranges.length > 0;
	const fresh = unseenMarks;
	editor.dispatch({ effects: setShown.of({ ranges, fresh }) });
	for(const row of document.querySelectorAll<HTMLElement>('[data-mark]')) {
		const mark = row.dataset.mark ?? '';
		const wanted = marks.some(m => m === mark || mark.startsWith(`${m}@`));
		if(wanted) {
			revealRow(row);
			tabs.select(row.closest<HTMLElement>('.ppane')?.dataset.tab ?? tabs.selected);
		}
		row.classList.toggle('shown', wanted);
		row.classList.toggle('fresh', wanted && fresh);
		marked ||= wanted;
	}
	clearTimeout(fadeTimer);
	editor.dom.classList.remove('faded');
	panel.classList.remove('faded');
	if(marked) {
		fadeTimer = window.setTimeout(() => {
			editor.dom.classList.add('faded');
			panel.classList.add('faded');
			clear?.toggleAttribute('hidden', true);
			window.setTimeout(clearMarks, FadeTakes);
		}, MarksLinger);
	}
	if(marked && fresh) {
		unseenMarks = false;
		/* The animation runs twice, then is removed so later marks can animate. */
		setTimeout(showMarks, 2400);
	}
	const drawer = document.getElementById('repl') as HTMLDetailsElement | null;
	if(drawer !== null && marks.includes(PlaygroundBox.Repl)) {
		drawer.open = true;
	}
	/* Clears what is lit, not what the link asks: an unplaceable mark lights nothing. */
	clear?.toggleAttribute('hidden', !marked);
}

function clearMarks(): void {
	if(marks.length === 0) {
		return;
	}
	marks.length = 0;
	showMarks();
	remember();
}

/* Alt-click toggles a mark; shift-alt-click adds one alongside the others. */
function toggleMark(mark: string | undefined, add = false): void {
	mark = mark !== undefined && /^\d+[:@]?[^(]*$/.test(mark) ? scoped(mark) : mark;
	if(!Playground.Mark.isValid(mark)) {
		return;
	}
	const had = marks.includes(mark);
	const next = had ? marks.filter(other => other !== mark) : add ? [...marks, mark] : [mark];
	marks.length = 0;
	marks.push(...next);
	showMarks();
	remember();
	showShared(had ? `${mark} is no longer highlighted` : `${mark} is highlighted, the link carries it`);
}

function markUnderPointer(event: MouseEvent): string | undefined {
	const at = editor.posAtCoords({ x: event.clientX, y: event.clientY });
	if(at === null) {
		return undefined;
	}
	const line = editor.state.doc.lineAt(at);
	return targetAt(line.text, line.number, at - line.from)?.criterion ?? String(line.number);
}

function cursorTarget(): { readonly criterion?: string, readonly name?: string } {
	const at = editor.state.selection.main.head;
	const line = editor.state.doc.lineAt(at);
	if(!writesR(editor.state, files[active].name, line.number)) {
		return held;
	}
	const found = targetAt(line.text, line.number, at - line.from);
	const first = /[A-Za-z.][\w._]*/.exec(line.text);
	return held = {
		criterion: found !== undefined ? scoped(found.criterion) : first ? scoped(`${line.number}@${first[0]}`) : undefined,
		name:      found === undefined ? undefined : `${line.number}@${found.name}`
	};
}
const cursorCriterion = () => cursorTarget().criterion;
const cursorName = () => cursorTarget().name;

function section(box: string, count?: number, aside?: string, ...end: Node[]): HTMLElement {
	const pane = tabs.pane(box, count);
	if(aside !== undefined || end.length > 0) {
		const bar = Dom.element('div', 'pbar', ...aside === undefined ? [] : [Dom.element('span', 'aside', aside)], ...end);
		pane.append(bar);
	}
	const body = Dom.element('div', 'sbody');
	pane.append(body);
	return body;
}

const IssueTemplate = 'https://github.com/flowr-analysis/flowr/issues/new?template=linting-rule.yaml';
function issueUrl(): string {
	const link = Playground.reportLink(editor.state.doc.toString(), { marks, at: cursorCriterion() });
	return link === undefined ? IssueTemplate
		: `${IssueTemplate}&description=${encodeURIComponent(`The script this is about, in the playground:\n\n${link}\n\n`)}`;
}

function suggestRule(): HTMLElement {
	const link = Dom.link(
		'suggest',
		'Suggest a rule',
		IssueTemplate,
		'suggest a new linting rule, with this script attached to the report'
	);
	/* The script is read again where the link is followed, not before. */
	link.addEventListener('mousedown', () => Dom.setAddress(link, issueUrl()));
	return link;
}

const AutoReveal = 5;
const unfoldedDeps = new Map<string, boolean>();
let shownTree: readonly DepNode[] = [];
let focusedKey: string | undefined;
let related: { readonly code: string, readonly key: string, readonly ids: ReadonlySet<string> } | undefined;
let focusRequest = 0;
let flashTimer = 0;

function isOpen(node: DepNode): boolean {
	return unfoldedDeps.get(node.key) ?? ((node.root && node.key !== 'no-findings' && node.children.length <= AutoReveal) || node.children.length === 1);
}

function setOpen(holder: HTMLElement, open: boolean, remember = true): void {
	holder.classList.toggle('open', open);
	holder.querySelector(':scope > .drow')?.setAttribute('aria-expanded', String(open));
	if(remember && holder.dataset.key !== undefined) {
		unfoldedDeps.set(holder.dataset.key, open);
	}
}

function revealRow(row: HTMLElement): void {
	for(let at = row.parentElement?.closest<HTMLElement>('.dnode'); at; at = at.parentElement?.closest<HTMLElement>('.dnode')) {
		if(at.querySelector(':scope > .drow') !== row && !at.classList.contains('open')) {
			setOpen(at, true);
		}
	}
}

const linesOf = (node: DepNode): number[] => allNodes([node]).flatMap(n => n.target && n.target.file === undefined && n.id !== undefined ? [n.target.span[0]] : []);

function revealDependency(node: DepNode): void {
	const target = node.target;
	if(target === undefined) {
		return;
	}
	if(target.file !== undefined) {
		openFile(target.file);
	}
	const { from, to } = spanRange(target.span) ?? {};
	if(from === undefined || to === undefined) {
		return;
	}
	/* The head goes to the start, so the slice is for the call, not its `)`. */
	editor.dispatch({ selection: { anchor: to, head: from }, scrollIntoView: true, effects: setFlash.of({ from, to, color: categoryInfo(node.kind).color }) });
	clearTimeout(flashTimer);
	flashTimer = window.setTimeout(() => editor.dispatch({ effects: setFlash.of(undefined) }), 2000);
	void run();
}

function spanRange([startLine, startCol, endLine, endCol]: readonly number[]): { readonly from: number, readonly to: number } | undefined {
	const doc = editor.state.doc;
	if(startLine < 1 || startLine > doc.lines) {
		return undefined;
	}
	const from = doc.line(startLine).from + startCol - 1;
	const last = doc.line(Math.min(Math.max(endLine, startLine), doc.lines));
	return { from, to: Math.max(from, Math.min(last.to, last.from + endCol)) };
}

function familyOf(key: string, roots: readonly DepNode[]): DepNode[] | undefined {
	for(const root of roots) {
		if(root.key === key) {
			return allNodes([root]);
		}
		const below = familyOf(key, root.children);
		if(below !== undefined) {
			return [root, ...below];
		}
	}
	return undefined;
}

const DepsAside = '(click to go there)';
function paintRelated(): void {
	const family = focusedKey === undefined ? undefined : familyOf(focusedKey, shownTree);
	const keep = new Set(family?.map(n => n.key));
	const ids = related?.key === focusedKey ? related?.ids : undefined;
	const byKey = new Map(allNodes(shownTree).map(n => [n.key, n]));
	const aside = tabs.pane(PlaygroundBox.Deps).querySelector<HTMLElement>('.aside');
	const focused = ids === undefined || focusedKey === undefined ? undefined : byKey.get(focusedKey)?.label;
	if(aside !== null) {
		aside.textContent = focused === undefined ? DepsAside : `(filtered for ${focused})`;
		aside.title = focused === undefined ? '' : 'the rest does not take part in it; click it again or into the code to show all';
		aside.classList.toggle('focusing', focused !== undefined);
	}
	for(const holder of panel.querySelectorAll<HTMLElement>('.deps .dnode')) {
		const node = byKey.get(holder.dataset.key ?? '');
		const row = holder.querySelector<HTMLElement>(':scope > .drow');
		if(node === undefined || row === null) {
			continue;
		}
		row.classList.toggle('selected', node.key === focusedKey);
		const own = nodeIds(node);
		const unrelated = ids !== undefined && own.length > 0 && !keep.has(node.key) && !own.some(id => ids.has(String(id)));
		row.classList.toggle('unrelated', unrelated);
		if(unrelated && node.children.length > 0 && holder.classList.contains('open')) {
			setOpen(holder, false, false);
			focusFolded.add(holder);
		} else if(!unrelated && focusFolded.delete(holder)) {
			setOpen(holder, true, false);
		}
	}
}
const focusFolded = new Set<HTMLElement>();

async function focusRelated(node: DepNode | undefined): Promise<void> {
	const request = ++focusRequest;
	focusedKey = node?.key;
	const code = JSON.stringify(projectFiles());
	if(node === undefined || (related?.key === node.key && related.code === code)) {
		paintRelated();
		return;
	}
	related = undefined;
	paintRelated();
	const ids = nodeIds(node);
	if(ids.length === 0) {
		return;
	}
	try {
		const built = await analyzer();
		const answer = await built.query({ type: 'dependencies', focus: ids.map(id => SlicingCriterion.fromId(id)) });
		if(request !== focusRequest) {
			return;
		}
		related = { code, key: node.key, ids: new Set([...ids, ...answer['.meta'].focus ?? []].map(String)) };
	} catch{ /* what cannot be sliced grays nothing out */ }
	paintRelated();
}

function depMessage(kind: string, said: { readonly name: string, readonly why: string }): Node {
	const at = Dom.element('span', 'cm-dep-says');
	const square = Dom.element('span', 'cm-dep-square', '\u25A0');
	square.style.color = categoryInfo(kind).color;
	at.append(square, ' ', Dom.element('strong', undefined, said.name), ' (flowR): ', said.why);
	return at;
}

function depEntry(node: DepNode, depth: number): HTMLElement {
	const holder = Dom.element('div', 'dnode');
	holder.dataset.key = node.key;
	const line = Dom.element('div', 'drow');
	line.setAttribute('role', 'treeitem');
	line.setAttribute('aria-level', String(depth + 1));
	line.tabIndex = 0;
	line.style.setProperty('--depth', String(depth));
	if(node.colored) {
		line.style.setProperty('--cat', categoryInfo(node.kind).color);
	}
	line.classList.toggle('grayed', node.root && (node.children.length === 0 || node.key === 'no-findings'));
	const twistie = node.children.length > 0 ? icon('chevron', 'twistie') : Dom.element('span', 'twistie');
	const label = Dom.element('span', node.implicit ? 'dlabel echo' : 'dlabel', node.label);
	if(node.implicit) {
		label.title = 'auto-printed: this result reaches stdout on its own';
	}
	line.append(twistie);
	if(node.icon !== undefined) {
		line.append(icon(node.icon, node.colored ? 'dicon colored' : 'dicon'));
	}
	line.append(label, Dom.element('span', 'ddesc', node.description ?? ''));
	if(node.target !== undefined && node.id !== undefined) {
		const actions = Dom.element('span', 'dactions');
		for(const [way, name, hint] of [
			[SliceDirection.Backward, 'arrow-up', 'show relevant code for the dependency (backward slice)'],
			[SliceDirection.Forward, 'arrow-down', 'show the influence of the dependency (forward slice)'],
			['removal', 'trash', 'show the code that can go with the dependency (removal slice)']
		] as const) {
			const action = Dom.button('daction', '', hint, event => (event.stopPropagation(), askSlice(way), revealDependency(node)));
			action.setAttribute('aria-label', hint);
			action.append(icon(name));
			actions.append(action);
		}
		line.append(actions);
	}
	line.title = node.tooltip ?? node.label;
	const at = node.target?.file === undefined && node.id !== undefined ? node.target?.span[0] : undefined;
	if(node.kind !== '') {
		line.dataset.mark = node.root ? `dep:${node.kind}` : at === undefined ? `dep:${node.kind}` : `dep:${node.kind}@${at}`;
	}
	linkRow(line, linesOf(node));
	const toggle = () => setOpen(holder, !holder.classList.contains('open'));
	twistie.addEventListener('click', event => {
		event.stopPropagation();
		toggle();
	});
	function activate() {
		if(node.target !== undefined) {
			revealDependency(node);
		} else if(node.children.length > 0) {
			toggle();
		}
		void focusRelated(focusedKey === node.key && node.target === undefined ? undefined : node);
	}
	line.addEventListener('click', activate);
	line.addEventListener('keydown', event => {
		if(event.key === 'Enter' || event.key === ' ') {
			event.preventDefault();
			activate();
		} else if((event.key === 'ArrowRight' || event.key === 'ArrowLeft') && node.children.length > 0) {
			event.preventDefault();
			setOpen(holder, event.key === 'ArrowRight');
		}
	});
	holder.append(line);
	if(node.children.length > 0) {
		setOpen(holder, isOpen(node), false);
		const below = Dom.element('div', 'dchildren');
		below.setAttribute('role', 'group');
		below.append(...node.children.map(child => depEntry(child, depth + 1)));
		holder.append(below);
	}
	return holder;
}

/* The exports of every package the page may attach, as a source of their own for the resolver. */
function packageSource(): FlowrAnalyzerPackageVersionsSigDbPlugin | undefined {
	return packageNames.length === 0 ? undefined
		: new FlowrAnalyzerPackageVersionsSigDbPlugin(memorySourceOfPackages(bakedPackages));
}
const packages = packageSource();

let ready: Promise<void> | undefined;

let live: { readonly key: string, readonly analyzer: Promise<FlowrAnalyzer> } | undefined;

async function analyzer(code?: string, open?: string): Promise<FlowrAnalyzer> {
	if(code !== undefined || open !== undefined) {
		return freshAnalyzer(code, open);
	}
	const project = projectFiles().map(([name, text]) => [name, isRSession(name, text) ? sessionAsScript(text) : text, isRSession(name, text)] as const);
	const key = JSON.stringify([settings, project.map(([name, , session]) => [name, session]), files.filter(f => Analyzed.test(f.name)).map(f => f.name)]);
	const restart = () => (live = { key, analyzer: freshAnalyzer(undefined, undefined, true) }).analyzer;
	if(live?.key !== key) {
		return restart();
	}
	const built = await live.analyzer;
	const known = project.map(([name, content]) => [built.inspectContext().files.getFileByPath(name), content] as const);
	if(known.some(([file]) => !(file instanceof FlowrInlineTextFile))) {
		return restart();
	}
	for(const [file, content] of known) {
		if(file instanceof FlowrInlineTextFile && file.content() !== content) {
			file.updateInlineContent(content);
		}
	}
	return built;
}

async function freshAnalyzer(code?: string, open?: string, incremental = false): Promise<FlowrAnalyzer> {
	ready ??= TreeSitterExecutor.initTreeSitter(undefined, rWasm, treeSitterWasm);
	await ready;
	const builder = new FlowrAnalyzerBuilder().setParser(new TreeSitterExecutor());
	if(packages !== undefined) {
		/* The shipped resolver looks for database files, which a browser has none of. */
		builder.unregisterPlugins(SigDbPluginName).registerPlugins(packages);
	}
	if(settings !== undefined) {
		builder.setConfig(settings);
	}
	if(incremental) {
		builder.amendConfig(c => {
			c.incremental.dataflow.activated = true;
		});
	}
	const built = await builder.build();
	if(code !== undefined) {
		built.addRequest({ request: 'text', content: code });
	} else {
		built.addFile(...projectFiles().map(([name, text]) => {
			const content = open !== undefined && name === files[active].name ? open : text;
			const file = new FlowrInlineTextFile(name, isRSession(name, content) ? sessionAsScript(content) : content);
			if(isRSession(name, content)) {
				file.assignRole(FileRole.Source);
			}
			return file;
		}));
		built.addRequest(...files.filter(f => Analyzed.test(f.name)).map(f => ({ request: 'file' as const, content: f.name })));
	}
	return built;
}

interface Dependency {
	value?:              string,
	nodeId?:             string | number,
	functionName?:       string,
	linkedIds?:          readonly (string | number)[],
	implicit?:           boolean,
	/* Semver ranges, which only a project with a DESCRIPTION or lockfile carries. */
	derivedRange?:       { format?: () => string },
	versionConstraints?: readonly { format?: () => string }[]
}

function versionRange(entry: Dependency): string | undefined {
	return [entry.derivedRange, ...entry.versionConstraints ?? []]
		.map(range => typeof range?.format === 'function' ? range.format() : undefined)
		.find((said): said is string => said !== undefined && said.length > 0);
}
interface Finding { loc?: SourceLocation, quickFix?: LintQuickFix[], involvedId?: string | number | (string | number)[] }

let openedLint: string | undefined;
const openedLintGroups = new Set<string>();
const LintGroupFrom = 3;

const SyntaxRule = 'syntactically-valid';
const ErrorCategories: ReadonlySet<string> = new Set(['bug', 'security']);
const isError = (rule: string): boolean => ErrorCategories.has(category(rule));

function ruleChip(rule: string): HTMLElement {
	const chip = Dom.element('span', 'rule', Dom.element('span', 'rulename', rule));
	chip.dataset.category = category(rule);
	return chip;
}

function category(rule: string): string {
	const tags = (LintingRules as unknown as Record<string, { info?: { tags?: string[] } }>)[rule]?.info?.tags ?? [];
	/* A rule states its topic first, so the colour follows that order. */
	const known = ['security', 'bug', 'reproducibility', 'robustness', 'deprecated', 'performance',
		'style', 'smell', 'readability', 'usability', 'documentation'];
	return tags.find(t => known.includes(t)) ?? 'other';
}

function applyFixes(fixes: readonly LintQuickFix[]): void {
	const other = uniqueArray(fixes.map(f => SourceLocation.getFile(f.loc)).filter((f): f is string => f !== undefined && f !== files[active].name));
	if(other.length > 0) {
		const name = other[0];
		const known = files.find(f => f.name === name);
		openFile(name, () => putFile(name, LintQuickFixes.apply(known?.state.doc.toString() ?? '', fixes.filter(f => SourceLocation.getFile(f.loc) === name))));
		return;
	}
	const code = editor.state.doc.toString();
	const fixed = LintQuickFixes.apply(code, fixes);
	if(fixed !== code) {
		editor.dispatch({ changes: { from: 0, to: editor.state.doc.length, insert: fixed } });
	}
}

function ruleDetails(rule: string, fixes: readonly LintQuickFix[], note?: string): HTMLElement {
	const more = Dom.element('div', 'lintmore');
	const about = (LintingRules as unknown as Record<string, { info?: { description?: string } }>)[rule]?.info?.description;
	more.append(Dom.element('p', 'about', about ?? 'flowR has no description of this rule'));
	if(note !== undefined) {
		more.append(Dom.element('p', 'note', note));
	}
	if(fixes.length === 0) {
		return more;
	}
	const code = editor.state.doc.toString();
	const before = code.split('\n'), after = LintQuickFixes.apply(code, fixes).split('\n');
	let head = 0;
	while(head < before.length && head < after.length && before[head] === after[head]) {
		head++;
	}
	let tail = 0;
	while(tail < before.length - head && tail < after.length - head && before[before.length - 1 - tail] === after[after.length - 1 - tail]) {
		tail++;
	}
	const diff = Dom.element('pre', 'diff');
	/* Line numbers: pre-fix on removed lines, post-fix on added ones, as in a patch. */
	const width = String(Math.max(before.length, after.length)).length;
	function show(lines: readonly string[], sign: string) {
		for(const [at, text] of lines.slice(0, 6).entries()) {
			const row = Dom.element('span', sign === '-' ? 'del' : 'ins', `${String(head + at + 1).padStart(width)} ${sign} ${text}`);
			diff.append(row, '\n');
		}
		if(lines.length > 6) {
			diff.append(Dom.element('span', 'more', `${' '.repeat(width)}   … ${lines.length - 6} more`), '\n');
		}
	}
	show(before.slice(head, before.length - tail), '-');
	show(after.slice(head, after.length - tail), '+');
	more.append(diff, fixButton(fixes, uniqueArray(fixes.map(fix => fix.description)).join('; ') || 'apply the fix', `line ${head + 1}: carry the fix out (ctrl+z takes it back)`));
	return more;
}

function fixButton(fixes: readonly LintQuickFix[], label: string, title: string): HTMLElement {
	return Dom.button('fix', label, title, event => (event.stopPropagation(), applyFixes(fixes)));
}

function shapeOf(domain: unknown): string | undefined {
	const d = domain as { colnames?: { must?: Set<string>, may?: Set<string>, isFinite?: () => boolean }, cols?: Bounds, rows?: Bounds };
	if(d?.cols === undefined || d.rows === undefined) {
		return undefined;
	}
	function count(b: Bounds, what: string): string | undefined {
		const { lower, upper } = b;
		if(typeof lower !== 'number' || typeof upper !== 'number') {
			return undefined;
		}
		if(lower === upper) {
			return `${lower} ${lower === 1 ? what : what + 's'}`;
		}
		return Number.isFinite(upper) ? `${lower} to ${upper} ${what}s` : lower > 0 ? `${lower}+ ${what}s` : undefined;
	}
	const named = [...d.colnames?.must ?? []];
	const more = (d.colnames?.may?.size ?? 0) > 0 || d.colnames?.isFinite?.() === false;
	const columns = named.length > 0 ? `${named.join(', ')}${more ? ', …' : ''}` : undefined;
	const size = [count(d.rows, 'row'), count(d.cols, 'column')].filter(Boolean).join(', ');
	const said = [size, columns === undefined ? undefined : `(${columns})`].filter(Boolean).join(' ');
	return said.length > 0 ? `data frame: ${said}` : undefined;
}
interface Bounds { lower?: number, upper?: number }

interface Known { said?: string, fn?: HoveredFunction, local: boolean, defs?: readonly string[] }
const described = new Map<string, Known>();
async function describe(criterion: string, name: string): Promise<Known> {
	const remembered = described.get(criterion);
	if(remembered !== undefined) {
		return remembered;
	}
	let answer: Known = { local: false };
	try {
		const built = await analyzer();
		const answers = await built.query([
			{ type: 'resolve-value', criteria: [criterion] },
			{ type: 'absint', inference: 'df-shape', criteria: [criterion] },
			{ type: 'origin', criterion }
		] as never) as unknown as {
			origin?:          { results?: Record<string, { id: string | number, proc?: string }[] | undefined> },
			'resolve-value'?: { results?: Record<string, { values?: Parameters<typeof stringifyValue>[0][] }> },
			absint?:          { result?: Map<string, unknown> }
		};
		const resolved = Object.values(answers['resolve-value']?.results ?? {})
			.flatMap(found => (found.values ?? []).map(v => stringifyValue(v).replace(/^\[(.*), \1\]$/, '$1').replace(/(\d)L\b/g, '$1')))
			.filter(v => v.length > 0 && !/^(top|⊤|⊥)$/.test(v));
		const shape = answers.absint?.result instanceof Map
			? [...answers.absint.result.values()].map(d => shapeOf(d)).find(d => d !== undefined)
			: undefined;
		const origins = answers.origin?.results?.[criterion] ?? [];
		const from = uniqueArray((await originLines(origins)).filter(o => o.file !== undefined || o.line !== Number.parseInt(criterion)).map(o => o.file === undefined ? String(o.line) : `${o.file}:${o.line}`));
		const [{ idMap }, { graph }] = await Promise.all([built.normalize(), built.dataflow()]);
		const id = SlicingCriterion.tryParse(criterion, idMap);
		answer = {
			said: [shape, resolved.length > 0 ? `value ${resolved.join(' or ')}` : undefined, from.length > 0 ? `defined in line ${from.join(', ')}` : undefined]
				.filter(Boolean).join(' · ') || undefined,
			fn:    id === undefined ? undefined : hoveredFunction(graph, idMap, id, name),
			local: origins.length > 0 && origins.every(o => o.proc === undefined),
			defs:  origins.map(o => String(o.id))
		};
	} catch{ /* a name flowR cannot place */ }
	described.set(criterion, answer);
	return answer;
}

async function originLines(origins: { id: string | number }[] | undefined): Promise<{ line: number, file?: string }[]> {
	if(origins === undefined || origins.length === 0) {
		return [];
	}
	const map = (await (await analyzer()).normalize()).idMap;
	return origins.flatMap(o => {
		const node = map.get(o.id as never);
		const line = SourceRange.getStartLine(node?.location);
		return line === undefined ? [] : [{ line, file: elsewhere(node) }];
	});
}

function reveal(file: string | undefined, line: number | undefined): void {
	if(file !== undefined && files.some(f => f.name === file)) {
		openFile(file);
	}
	if(line !== undefined && (file === undefined || files[active].name === file)) {
		editor.dispatch({ selection: { anchor: editor.state.doc.line(Math.min(line, editor.state.doc.lines)).from }, scrollIntoView: true });
		editor.focus();
	}
}

function fileAt(pos: number): { readonly name: string, readonly from: number, readonly to: number } | undefined {
	const line = editor.state.doc.lineAt(pos);
	const literal = [...line.text.matchAll(/(["'])([^"'\n]+)\1/g)].find(m => (m.index ?? 0) <= pos - line.from && pos - line.from <= (m.index ?? 0) + m[0].length);
	const name = literal === undefined ? undefined : files.find(f => sameFile(f.name, literal[2]))?.name;
	return name === undefined || literal === undefined ? undefined : { name, from: line.from + (literal.index ?? 0), to: line.from + (literal.index ?? 0) + literal[0].length };
}

const definitions = new Map<string, Promise<{ readonly line: number, readonly file?: string } | undefined>>();
function definitionOf(criterion: string): Promise<{ readonly line: number, readonly file?: string } | undefined> {
	let found = definitions.get(criterion);
	if(found === undefined) {
		definitions.set(criterion, found = (async() => {
			const answers = await (await analyzer()).query([{ type: 'origin', criterion }] as never) as unknown as
				{ origin?: { results?: Record<string, { id: string | number }[] | undefined> } };
			const lines = await originLines(answers.origin?.results?.[criterion]);
			return lines.find(l => l.file !== undefined || l.line !== Number(/^\d+/.exec(criterion)?.[0]));
		})().catch(() => undefined));
	}
	return found;
}

async function jumpTarget(pos: number): Promise<{ readonly from: number, readonly to: number, go(): void } | undefined> {
	const file = fileAt(pos);
	if(file !== undefined) {
		return { ...file, go: () => openFile(file.name) };
	}
	const native = routineAt(editor.state.doc.toString(), pos);
	if(native !== undefined) {
		const { routine, pkg } = native;
		const local = routine.file === undefined ? undefined : files.find(f => f.name === routine.file || f.name.endsWith('/' + routine.file))?.name;
		const url = sourceUrl(pkg, bakedPackages[pkg]?.[0], routine);
		const at = { from: native.from, to: native.to };
		if(local !== undefined) {
			return { ...at, go: () => reveal(local, routine.line) };
		}
		return url === undefined ? undefined : { ...at, go: () => Dom.open(url) };
	}
	const line = editor.state.doc.lineAt(pos);
	const found = targetAt(line.text, line.number, pos - line.from);
	if(found === undefined) {
		return undefined;
	}
	const at = { from: line.from + found.from, to: line.from + found.to };
	const away = (url: string | undefined) => url === undefined ? undefined : { ...at, go: () => Dom.open(url) };
	/* Order: a package's CRAN page, a project name's definition, else its implementation. */
	if(namesPackage(line.text, found)) {
		return isBaseRPackage(found.name) ? undefined : away(cranPageUrl(found.name));
	}
	const target = await definitionOf(scoped(found.criterion));
	if(target !== undefined) {
		return { ...at, go: () => reveal(target.file, target.line) };
	}
	const about = await describe(scoped(found.criterion), found.name);
	const known = functionSignature(found.name, about);
	return away(known?.source ?? known?.docs);
}


const cellLabel = () => {
	const name = cellNamer(editor.state, files[active].name);
	return (i: number) => `cell ${name(i)}`;
};
const CfgPasses: Readonly<Record<string, { readonly passes: readonly CfgSimplificationPassName[], readonly what: string }>> = {
	bb:     { passes: ['to-basic-blocks'], what: 'basic blocks: runs of code without branches as one vertex' },
	dead:   { passes: ['analyze-dead-code', 'remove-dead-code'], what: 'without the code that never runs' },
	unique: { passes: ['unique-cf-sets'], what: 'each edge once' }
};
const Views: Record<string, (mark?: ReadonlySet<NodeId>, options?: readonly string[]) => Promise<string>> = {
	dataflow: async mark => {
		const built = await analyzer();
		const [{ graph }, facts] = await Promise.all([built.dataflow(), analyzeNotebook(built)]);
		return DataflowMermaid.convert({ graph, includeEnvironments: false, simplified: true, mark, groups: CellGraph.groups(graph, facts, cellLabel()) }).string;
	},
	cfg: async(mark, options = []) => {
		const built = await analyzer();
		const passes = uniqueArrayMerge(DefaultCfgSimplificationOrder, options.flatMap(o => CfgPasses[o]?.passes ?? []));
		return cfgToMermaid(await built.controlflow(passes), await built.normalize(), { simplify: true, mark });
	},
	call: async mark => {
		const built = await analyzer();
		const answer = await built.query([{ type: 'call-graph' }] as never) as unknown as { 'call-graph'?: { graph?: unknown } };
		return DataflowMermaid.raw(answer['call-graph']?.graph as never, false, mark, true);
	},
	ast:   async mark => normalizedAstToMermaid((await (await analyzer()).normalize()).ast, { mark }),
	cells: async() => {
		const built = await analyzer();
		return CellOrderMermaid.graph(await analyzeNotebook(built), (await built.dataflow()).graph, cellLabel());
	},
	order: async() => CellOrderMermaid.orders(await analyzeNotebook(await analyzer()), cellNamer(editor.state, files[active].name)),
	files: async() => {
		const built = await analyzer();
		const facts = await analyzeProject(built, true);
		return CellOrderMermaid.graph(facts, (await built.dataflow()).graph, i => fileName(facts[i].cell.file));
	},
	'file-orders': async() => {
		const facts = await analyzeProject(await analyzer(), true);
		return CellOrderMermaid.orders(facts, i => fileName(facts[i].cell.file));
	}
};


const GraphKinds: readonly (readonly [keyof typeof Views, string, string])[] = [
	['dataflow', 'dataflow', 'how values flow: definitions, their uses, and calls'],
	['cfg', 'control flow', 'the order the code runs in, with branches and loops (cfg:bb,dead,unique simplifies)'],
	['call', 'calls', 'which function calls which'],
	['ast', 'AST', 'the normalized syntax tree flowR works on'],
	['cells', 'cells', 'what the cells of a notebook read of each other'],
	['order', 'cell orders', 'the orders the cells of a notebook can run in'],
	['files', 'files', 'what the files of a project read of each other'],
	['file-orders', 'file orders', 'the orders the files of a project can run in']
];
const FitIcon = '<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M1.5 5V1.5H5M9 1.5h3.5V5M12.5 9v3.5H9M5 12.5H1.5V9"/></svg>';
const GraphsKey = 'flowr-playground-graphs';
const stored = <T>(key: string, fallback: T): T => {
	try {
		return JSON.parse(sessionStorage.getItem(key) ?? 'null') as T ?? fallback;
	} catch{
		return fallback;
	}
};
const shownGraphs = new Set<keyof typeof Views>(stored(GraphsKey, ['dataflow']));
const graphOptions = new Map<keyof typeof Views, readonly string[]>(stored(`${GraphsKey}-options`, [['cfg', ['bb']]]));
const optionsOf = (kind: keyof typeof Views) => graphOptions.get(kind) ?? [];
/* mermaid is large; the graphs tab loads it from the network on first open. */
const MermaidUrl = 'https://cdn.jsdelivr.net/npm/mermaid@11.4.1/dist/mermaid.esm.min.mjs';
type MermaidLib = { readonly default: { initialize(config: object): void, render(id: string, code: string, container?: Element): Promise<{ readonly svg: string }> } };
let mermaidLib: Promise<MermaidLib> | undefined;
const mermaidTheme = () => document.documentElement.dataset.theme === 'dark' || document.documentElement.dataset.theme !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'default';
let drawnTheme = '';
const MermaidConfig = { startOnLoad: false, securityLevel: 'strict', suppressErrorRendering: true, maxEdges: 20_000, maxTextSize: 2_000_000 };
/* Mermaid caps edges by default and a long notebook exceeds that: say so in the card. */
function initMermaid(lib: MermaidLib): MermaidLib {
	drawnTheme = mermaidTheme();
	lib.default.initialize({ ...MermaidConfig, theme: drawnTheme });
	return lib;
}
const loadMermaid = () => mermaidLib ??= (import(/* the url is no module to bundle */ String(MermaidUrl)) as Promise<MermaidLib>).then(initMermaid, (error: unknown) => {
	/* A failed download is retried on the next draw. */
	mermaidLib = undefined;
	throw error;
});

async function cursorIds(): Promise<Set<NodeId>> {
	const { idMap } = await (await analyzer()).normalize();
	const head = editor.state.selection.main.head, line = editor.state.doc.lineAt(head);
	const here = [...idMap.values()].filter(n => elsewhere(n) === undefined);
	const inside = SourceRange.nodesContaining(here, line.number, head - line.from + 1);
	return new Set(inside.length === 0 ? [] : SourceRange.innermostNodes(inside).map(n => n.info.id));
}

/* A new graph replaces its card only once drawn, keeping where it was moved. */
const graphCards = new Map<keyof typeof Views, { readonly card: HTMLElement, readonly view: HTMLElement, code?: string }>();
const graphsBox = Dom.element('div', 'graphs');
/* Mermaid lays out off-screen, so it neither shows nor shifts the page. */
const layoutBox = Dom.element('div', 'glayout');
const graphPick = Dom.element('div', 'gsearch');
const graphInput = Dom.element<'input'>('input');
graphInput.placeholder = 'add a graph';
graphInput.setAttribute('aria-label', 'add a graph by its name');
const graphSuggest = Dom.element('ul', 'gsuggest');
graphSuggest.setAttribute('role', 'listbox');
graphSuggest.hidden = true;
function setGraphs(change: () => void): void {
	change();
	sessionStorage.setItem(GraphsKey, JSON.stringify([...shownGraphs]));
	sessionStorage.setItem(`${GraphsKey}-options`, JSON.stringify([...graphOptions]));
	showGraphPills();
	void showGraphs(graphPick.parentElement ?? tabs.pane(GraphsTab));
}
const unitsOf = (built: FlowrAnalyzer) => Promise.all([analyzeNotebook(built), analyzeProject(built, true)]);
let missingGraphs = new Map<keyof typeof Views, string>();
async function updateMissingGraphs(): Promise<void> {
	const cells = await analyzeNotebook(await analyzer());
	missingGraphs = new Map(cells.length === 0 ? [['cells', 'notebooks only'], ['order', 'notebooks only']] : []);
}
const GraphOptionsOf: Partial<Record<keyof typeof Views, readonly (readonly [string, string])[]>> = {
	cfg: Object.entries(CfgPasses).map(([name, { what }]) => [name, what] as const)
};
function typedOptions(): { kind: keyof typeof Views, chosen: readonly string[], partial: string } | undefined {
	const [name, options] = graphInput.value.split(':', 2) as [string, string | undefined];
	const kind = options === undefined ? undefined : GraphKinds.find(([k, label]) => [k, label.toLowerCase()].includes(name.trim().toLowerCase()))?.[0];
	if(kind === undefined || options === undefined) {
		return undefined;
	}
	const parts = options.split(',').map(o => o.trim());
	return { kind, chosen: parts.slice(0, -1), partial: parts.at(-1) ?? '' };
}
function optionMatches(): readonly (readonly [string, string])[] {
	const typed = typedOptions();
	return typed === undefined ? [] : matchByPrefixOrSubsequence((GraphOptionsOf[typed.kind] ?? []).filter(([o]) => !typed.chosen.includes(o)), typed.partial, option => option.join(' '));
}
function completeOption(option: string): void {
	const typed = typedOptions();
	if(typed !== undefined) {
		graphInput.value = `${graphInput.value.split(':', 1)[0]}:${[...typed.chosen, option].join(',')},`;
		activePick = 0;
		showGraphSuggestions();
	}
}
const graphMatches = () => matchByPrefixOrSubsequence(GraphKinds.filter(([kind]) => !shownGraphs.has(kind) && !missingGraphs.has(kind)), graphInput.value.split(':')[0].trim(), graph => graph.join(' '));
let picks: { readonly item: HTMLElement, readonly pick: () => void, readonly tab: () => void }[] = [];
let activePick = 0;
let navigated = false;
function suggestion(name: string, what: string, pick: () => void, tab = pick): HTMLElement {
	const item = Dom.element('li', 'gsugg');
	item.setAttribute('role', 'option');
	item.append(Dom.element('b', undefined, name), Dom.element('span', undefined, what));
	/* Chosen on press, before blur closes the list. */
	item.addEventListener('mousedown', event => (event.preventDefault(), pick()));
	picks.push({ item, pick, tab });
	return item;
}
function markActive(): void {
	for(const [i, { item }] of picks.entries()) {
		item.classList.toggle('on', i === activePick);
	}
	picks[activePick]?.item.scrollIntoView({ block: 'nearest' });
}
function editGraph(kind: keyof typeof Views): void {
	graphInput.value = `${kind}:${optionsOf(kind).map(o => `${o},`).join('')}`;
	activePick = 0;
	graphInput.focus();
	showGraphSuggestions();
}
function addGraph(kind: keyof typeof Views): void {
	graphInput.value = '';
	setGraphs(() => shownGraphs.add(kind));
	showGraphSuggestions();
}
function showGraphSuggestions(): void {
	picks = [];
	const items = typedOptions() === undefined
		? graphMatches().map(([kind, label, what]) => suggestion(label, what, () => addGraph(kind), GraphOptionsOf[kind] === undefined ? undefined : () => editGraph(kind)))
		: optionMatches().map(([option, what]) => suggestion(option, what, () => completeOption(option)));
	const unavailable = typedOptions() !== undefined ? [] : GraphKinds.filter(([kind]) => !shownGraphs.has(kind) && missingGraphs.has(kind)).map(([kind, label, what]) =>
		Dom.element(
			'li',
			'gsugg off',
			Dom.element('b', undefined, label),
			Dom.element('span', undefined, what, Dom.element('small', 'gtag', missingGraphs.get(kind) ?? ''))
		));
	graphSuggest.replaceChildren(...items, ...unavailable);
	activePick = Math.min(activePick, Math.max(0, picks.length - 1));
	markActive();
	graphSuggest.hidden = graphSuggest.childElementCount === 0 || document.activeElement !== graphInput;
}
function showGraphPills(): void {
	const pills = GraphKinds.filter(([kind]) => shownGraphs.has(kind)).map(([kind, label, what]) => {
		const pill = Dom.element('span', 'gpill', optionsOf(kind).length === 0 ? label : `${label}: ${optionsOf(kind).join(',')}`);
		pill.title = GraphOptionsOf[kind] === undefined ? what : `${what}\nclick to change its options`;
		if(GraphOptionsOf[kind] !== undefined) {
			pill.classList.add('gpillopt');
			pill.addEventListener('click', event => event.target === pill && editGraph(kind));
		}
		pill.append(Dom.button('gpillx', '\u00d7', `hide the ${label} graph`, () => setGraphs(() => shownGraphs.delete(kind))));
		return pill;
	});
	graphPick.replaceChildren(...pills, graphInput, graphSuggest);
}
graphInput.addEventListener('focus', showGraphSuggestions);
graphInput.addEventListener('input', () => (activePick = 0, navigated = false, showGraphSuggestions()));
graphInput.addEventListener('blur', () => graphSuggest.hidden = true);
graphInput.addEventListener('keydown', event => {
	const options = graphInput.value.split(':', 2)[1] as string | undefined;
	const chosen = picks[activePick];
	if((event.key === 'ArrowDown' || event.key === 'ArrowUp') && picks.length > 0) {
		event.preventDefault();
		activePick = (activePick + (event.key === 'ArrowDown' ? 1 : -1) + picks.length) % picks.length;
		navigated = true;
		markActive();
	} else if(event.key === 'Tab' && chosen !== undefined) {
		event.preventDefault();
		navigated = false;
		chosen.tab();
	} else if(event.key === 'Enter' && options === undefined && chosen !== undefined || event.key === 'Enter' && navigated && chosen !== undefined) {
		navigated = false;
		chosen.pick();
	} else if(event.key === 'Enter' && options !== undefined) {
		const named = typedOptions()?.kind;
		if(named !== undefined) {
			graphInput.value = '';
			setGraphs(() => {
				shownGraphs.add(named);
				graphOptions.set(named, options.split(',').map(o => o.trim()).filter(o => o.length > 0));
			});
			showGraphSuggestions();
		}
	} else if(event.key === 'Backspace' && graphInput.value === '') {
		const last = GraphKinds.filter(([kind]) => shownGraphs.has(kind)).at(-1)?.[0];
		if(last !== undefined) {
			setGraphs(() => shownGraphs.delete(last));
		}
	} else if(event.key === 'Escape') {
		graphInput.blur();
	}
});
showGraphPills();

async function showGraphs(into: HTMLElement): Promise<void> {
	into.append(graphPick, graphsBox);
	await updateMissingGraphs();
	if(drawnTheme !== '' && drawnTheme !== mermaidTheme()) {
		initMermaid(await loadMermaid());
		for(const card of graphCards.values()) {
			card.code = undefined;
		}
	}
	for(const [kind, label] of GraphKinds) {
		let shown = graphCards.get(kind);
		if(!shownGraphs.has(kind)) {
			shown?.card.remove();
			continue;
		}
		if(shown === undefined) {
			const card = Dom.element('figure', 'card gcard'), view = Dom.element('div', 'gview');
			const head = Dom.element('figcaption', undefined, label);
			const fit = Dom.button(
				'glive gicon',
				'',
				'show the whole graph again (or double click it)',
				() => view.dispatchEvent(new Event('dblclick'))
			);
			fit.innerHTML = FitIcon;
			fit.setAttribute('aria-label', 'fit the graph');
			head.append(fit, Dom.button('glive', 'open in mermaid.live', 'the graph in mermaid.live, to edit or export it', () => {
				const code = graphCards.get(kind)?.code;
				if(code !== undefined) {
					Dom.open(Mermaid.codeToUrl(code, true));
				}
			}));
			card.append(head, view);
			panZoom(view);
			graphCards.set(kind, shown = { card, view });
		}
		graphsBox.append(shown.card);
		shown.card.classList.toggle('off', missingGraphs.has(kind));
		if(missingGraphs.has(kind)) {
			shown.code = undefined;
			shown.view.replaceChildren(Dom.element('p', 'empty', `nothing to show: ${missingGraphs.get(kind)}`));
			continue;
		}
		try {
			const code = await Views[kind](undefined, optionsOf(kind));
			if(code !== shown.code) {
				shown.code = code;
				if(!layoutBox.isConnected) {
					document.body.append(layoutBox);
				}
				const { svg } = await (await loadMermaid()).default.render(`g-${kind}`, code, layoutBox);
				const old = shown.view.querySelector('svg');
				shown.view.insertAdjacentHTML('beforeend', svg);
				const fresh = shown.view.lastElementChild as SVGElement;
				/* Mermaid caps width at its layout size; the view box fits the card instead. */
				fresh.style.maxWidth = 'none';
				fresh.style.transform = old?.style.transform ?? '';
				old?.remove();
				shown.view.querySelector(':scope > p')?.remove();
			}
		} catch(error) {
			document.getElementById(`dg-${kind}`)?.remove();
			shown.code = undefined;
			shown.view.replaceChildren(Dom.element('p', 'empty', `no ${label} graph here: ${String(error).slice(0, 120)}`));
		}
	}
	void markCursor();
}

async function markCursor(): Promise<void> {
	const line = editor.state.doc.lineAt(editor.state.selection.main.head).number;
	const [at, related, facts] = await Promise.all([cursorIds(), relatedIds(), analyzer().then(analyzeNotebook)]);
	markGraphs(new Set([...at, ...related]), facts.findIndex(f => line >= (f.cell.head ?? f.cell.from) && line <= (f.cell.tail ?? f.cell.to)));
}

new MutationObserver(() => tabs.selected === GraphsTab && void showGraphs(graphPick.parentElement ?? tabs.pane(GraphsTab)))
	.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

function panZoom(view: HTMLElement): void {
	let scale = 1, x = 0, y = 0;
	const apply = () => {
		const graph = view.querySelector('svg');
		if(graph !== null) {
			graph.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
		}
	};
	view.addEventListener('wheel', event => {
		event.preventDefault();
		const box = view.getBoundingClientRect();
		const by = Math.exp(-event.deltaY * 0.0015);
		const [px, py] = [event.clientX - box.left, event.clientY - box.top];
		x = px - (px - x) * by;
		y = py - (py - y) * by;
		scale *= by;
		apply();
	}, { passive: false });
	view.addEventListener('pointerdown', down => {
		const [sx, sy, ox, oy] = [down.clientX, down.clientY, x, y];
		view.setPointerCapture(down.pointerId);
		const move = (event: PointerEvent) => {
			x = ox + event.clientX - sx;
			y = oy + event.clientY - sy;
			apply();
		};
		view.addEventListener('pointermove', move);
		view.addEventListener('pointerup', () => view.removeEventListener('pointermove', move), { once: true });
	});
	view.addEventListener('dblclick', () => {
		scale = 1;
		x = y = 0;
		apply();
	});
}

function showCursor(): void {
	const line = String(editor.state.doc.lineAt(editor.state.selection.main.head).number);
	for(const row of panel.querySelectorAll<HTMLElement>('[data-lines]')) {
		row.classList.toggle('at-cursor', row.dataset.lines?.split(',').includes(line) === true);
	}
	void relatedRanges().then(ranges => editor.dispatch({ effects: setRelated.of(ranges) }));
	if(tabs.selected === PlaygroundBox.Slice) {
		schedule(400);
	} else if(tabs.selected === GraphsTab) {
		void markCursor();
	} else if(tabs.selected === SignaturesTab) {
		showSignatures();
	}
}

async function relatedIds(): Promise<Set<NodeId>> {
	const [{ graph }, at] = await Promise.all([analyzer().then(a => a.dataflow()), cursorIds()]);
	const definitions = new Set([...at].flatMap(id => DfgVertex.isVariableDefinition(graph.getVertex(id)) ? [id] : (Dataflow.origin(graph, id) ?? []).map(o => o.id)));
	const readers = [...definitions].flatMap(def => Dataflow.sourcesOf(graph, def, EdgeType.Reads));
	return definitions.size === 0 ? new Set() : new Set([...definitions, ...readers, ...at]);
}

async function relatedRanges(): Promise<{ readonly from: number, readonly to: number }[]> {
	const [{ idMap }, ids] = await Promise.all([analyzer().then(a => a.normalize()), relatedIds()]);
	return [...ids].flatMap(id => {
		const node = idMap.get(id);
		const range = elsewhere(node) === undefined && node?.location !== undefined ? spanRange(node.location) : undefined;
		return range === undefined ? [] : [range];
	});
}

function markGraphs(ids: ReadonlySet<NodeId>, cell: number): void {
	for(const node of panel.querySelectorAll<SVGElement>('.gcard g.node')) {
		node.classList.toggle('at-cursor', ids.has(/^flowchart-(.+)-\d+$/.exec(node.id)?.[1] as NodeId));
	}
	for(const box of panel.querySelectorAll<SVGElement>('.gcard g.cluster')) {
		box.classList.toggle('at-cursor', cell >= 0 && box.id.endsWith(`group-${cell}`));
	}
}

const sigdbFrame = Dom.element<'iframe'>('iframe');
sigdbFrame.className = 'sigdb';
sigdbFrame.title = 'the signature database';
function focusSignatures(): void {
	sigdbFrame.contentDocument?.getElementById('q')?.focus({ preventScroll: true });
}
sigdbFrame.addEventListener('load', () => tabs.selected === SignaturesTab && focusSignatures());
function showSignatures(focus = true): void {
	const name = cursorName()?.replace(/^\d+@/, '') ?? '';
	const field = sigdbFrame.contentDocument?.getElementById('q') as HTMLInputElement | null | undefined;
	if(!sigdbFrame.hasAttribute('src')) {
		sigdbFrame.src = `../sigdb/?embed${name === '' ? '' : `&q=${encodeURIComponent(name)}`}`;
	} else if(field && name !== '' && field.value !== name) {
		field.value = name;
		field.dispatchEvent(new Event('input'));
	}
	if(!sigdbFrame.isConnected) {
		tabs.pane(SignaturesTab).append(sigdbFrame);
	}
	if(focus) {
		focusSignatures();
	}
}
/* Unpacks in the background once idle, so the tab opens at once. */
(window.requestIdleCallback ?? ((f: () => void) => setTimeout(f, 3000)))(() => showSignatures(false));

async function showFileOrder(built: FlowrAnalyzer): Promise<void> {
	const host = document.getElementById('projstatus');
	const [cells, facts] = await unitsOf(built);
	if(host === null || cells.length > 0) {
		host?.toggleAttribute('hidden', true);
		return;
	}
	const fix = () => void built.query([{ type: 'linter', rules: ['project-entry-point'] }]).then(answer => {
		const found = (answer.linter.results['project-entry-point'] as { results?: readonly { quickFix?: readonly LintQuickFix[] }[] } | undefined)?.results ?? [];
		applyFixes(found.flatMap(f => f.quickFix ?? []));
	});
	showProjectStatus(host, facts, built.flowrConfig.notebook, projectEntry(built), i => fileName(facts[i].cell.file), file => openFile(files.find(f => file.endsWith(f.name))?.name ?? file), fix);
}

function showExtraTabs(): void {
	const graphs = section(GraphsTab);
	tabs.pane(SignaturesTab);
	if(tabs.selected === GraphsTab) {
		void showGraphs(graphs);
	} else if(tabs.selected === SignaturesTab) {
		showSignatures();
	}
}

/* Opened on the click, else the browser blocks it as a popup. */
function openView(which: keyof typeof Views, label: string): void {
	const tab = window.open('', '_blank');
	showTook(`building the ${label}…`);
	void Views[which](undefined, optionsOf(which)).then(code => {
		if(tab === null) {
			location.href = Mermaid.codeToUrl(code, true);
		} else {
			tab.location.href = Mermaid.codeToUrl(code, true);
		}
		showTook(`opened the ${label} in mermaid.live`);
	}, error => {
		tab?.close();
		showTook(`that did not work: ${String(error)}`);
	});
}
const viewEntries = (views: readonly (readonly [keyof typeof Views, string])[]): MenuEntry[] => views.map(([which, label]) => ({ label, run: () => openView(which, label) }));
const graphEntries = (): MenuEntry[] => ['Open in mermaid.live', ...viewEntries([['dataflow', 'dataflow graph'], ['cfg', 'control flow graph'], ['call', 'call graph'], ['ast', 'normalized AST']])];
const fileName = (path: string | undefined) => path?.split(/[\\/]/).pop() ?? '?';
const notebookEntries = ([cells]: readonly [readonly unknown[], readonly CellFacts[]]): MenuEntry[] => [
	...cells.length === 0 ? [] : ['', 'Notebook cells in mermaid.live', ...viewEntries([['cells', 'cell dependency graph'], ['order', 'orders the cells run in']])],
	'', 'Project files in mermaid.live', ...viewEntries([['files', 'file dependency graph'], ['file-orders', 'orders the files run in']])
];
const graphsButton = document.getElementById('graphs') as HTMLElement;
graphsButton.addEventListener('click', () => void analyzer().then(unitsOf).then(units => openMenu(graphsButton, [...graphEntries(), ...notebookEntries(units)])));
const moreButton = document.getElementById('more') as HTMLElement;
moreButton.addEventListener('click', () => void analyzer().then(unitsOf).then(units => openMenu(moreButton, [
	{ label: 'Reset example', run: () => document.querySelector<HTMLElement>('[data-sample]')?.click() },
	{ label: 'Copy link', run: () => copyLink() }, '', ...graphEntries(),
	...notebookEntries(units)
])));

type Rebuilt = string | readonly { readonly path: string, readonly code: string }[];
const rebuiltText = (code: Rebuilt): string => typeof code === 'string' ? code : code.map(f => `${fileBanner(f.path)}\n${f.code}`).join('\n\n');

function sliceParts(kept: readonly number[], asked: string | undefined, wide: boolean, code?: Rebuilt): HTMLElement[] {
	let lines = code === undefined ? sliceLines(kept, wholeSlice) : Dom.element('div', 'slines rebuilt');
	for(const part of code === undefined ? [] : typeof code === 'string' ? [{ path: undefined, code }] : code) {
		const text = Dom.element('pre', 'scode');
		paint(part.code, text);
		lines.append(...part.path === undefined ? [] : [Dom.element('div', 'scell', part.path)], text);
	}
	const view = ways('how to show the slice', code === undefined
		? ([[false, 'slice', 'only the lines the slice keeps'], [true, 'in context', 'the whole script, with the rest stepped back']] as const).map(([inContext, label, hint]) => [label, hint, () => {
			if(wholeSlice !== inContext) {
				wholeSlice = inContext;
				remember();
				const next = sliceLines(kept, wholeSlice);
				lines.replaceWith(next);
				lines = next;
				for(const b of view.querySelectorAll('.way')) {
					b.setAttribute('aria-pressed', String(b.textContent === label));
				}
			}
		}, inContext === wholeSlice] as const)
		: wide ? [] : [['inline source()', 'splice the files source() pulls in at the call, or keep each file apart', () => (inlineFiles = !inlineFiles, remember(), schedule(0)), inlineFiles] as const]);
	const bar = Dom.element('div', 'sbar');
	const copy = iconButton('swiden', 'copy the lines of the slice', 'M5.5 5.5h8v8h-8zM10.5 5.5v-3h-8v8h3', () => {
		void navigator.clipboard?.writeText(code === undefined ? kept.map(n => editor.state.doc.line(n).text).join('\n') : rebuiltText(code)).then(() => showTook('copied the slice'));
	});
	const widen = wide
		? iconButton('swiden', 'back to the panel (esc)', 'M4 4l8 8M12 4l-8 8', () => widen.closest('dialog')?.close())
		: iconButton('swiden', 'read the slice in a wide window', 'M9.5 2.5h4v4M13.5 2.5 9 7M6.5 13.5h-4v-4M2.5 13.5 7 9', () => showWideSlice(kept, asked, code));
	const adopt = Dom.button('sadopt', 'use as program', 'rewrite the program to what the slice keeps of it (ctrl+z takes it back)',
		() => (widen.closest('dialog')?.close(), void adoptSlice(typeof code === 'string' ? code : undefined)));
	bar.append(
		Dom.element(
			'span',
			'kept',
			code === undefined
				? `${kept.length} of ${codeLines.length} lines of code`
				: `across ${files.filter(f => Analyzed.test(f.name)).length} files`
		),
		view,
		adopt,
		copy,
		widen
	);
	const length = code === undefined ? kept.length : rebuiltText(code).split('\n').length;
	if(!wide && length > FoldedSliceLines) {
		lines.classList.add('folded');
		const unfold = () => (lines.classList.remove('folded'), lines.style.removeProperty('max-height'), more.remove());
		const more = Dom.button('sunfold', `show all ${length} lines`, '', unfold);
		requestAnimationFrame(() => {
			const line = parseFloat(getComputedStyle(lines).lineHeight) || 20;
			const room = panel.getBoundingClientRect().bottom - lines.getBoundingClientRect().top - more.getBoundingClientRect().height - line;
			const fits = Math.max(FoldedSliceLines, Math.floor(room / line));
			if(lines.scrollHeight <= fits * line) {
				unfold();
			} else {
				lines.style.maxHeight = `${fits * line}px`;
			}
		});
		return [bar, lines, more];
	}
	return [bar, lines];
}

function sliceTitle(asked: string | undefined): string {
	const pinned = pinnedCriteria().length;
	return `${direction === 'removal' ? 'Removal slice' : 'Program slice'}${pinned > 0 ? ` · ${pinned} pinned` : asked === undefined ? '' : ` · ${asked}`}`;
}

const iconButton = (cls: string, title: string, path: string, onClick: () => void) =>
	Dom.icon(Dom.button(cls, '', title, onClick), `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="${path}"/></svg>`, title);

function ways(label: string, options: readonly (readonly [string, string, () => void, boolean])[]): HTMLElement {
	const group = Dom.element('span', 'ways');
	group.setAttribute('role', 'group');
	group.setAttribute('aria-label', label);
	for(const [text, hint, pick, pressed] of options) {
		const way = Dom.button('way', text, hint, pick);
		way.setAttribute('aria-pressed', String(pressed));
		group.append(way);
	}
	return group;
}

const FoldedSliceLines = 3;

function showWideSlice(kept: readonly number[], asked: string | undefined, code?: Rebuilt): void {
	Dom.dialog(
		'slicewide',
		Dom.element('h3', undefined, sliceTitle(asked)),
		Dom.element('div', 'card slice-view slice-wide', ...sliceParts(kept, asked, true, code))
	);
}

const CellStart = /^# %%/;

function sliceLines(kept: readonly number[], inContext: boolean): HTMLElement {
	const doc = editor.state.doc;
	const keep = new Set(kept);
	const list = Dom.element('div', inContext ? 'slines context' : 'slines');
	const cellOf = cellTitles(editor.state, files[active].name);
	let cellShown: string | undefined;
	let skipped = 0;
	function gap() {
		if(skipped > 0 && list.childElementCount > 0) {
			list.append(Dom.element('div', 'sgap', `${counted(skipped, 'line')} not in the slice`));
		}
		skipped = 0;
	}
	for(let n = 1; n <= doc.lines; n++) {
		const text = doc.line(n).text;
		if(CellStart.test(text)) {
			continue;
		}
		if(!inContext && !keep.has(n)) {
			skipped++;
			continue;
		}
		gap();
		const cell = cellOf(n);
		if(cell !== undefined && cell !== cellShown) {
			cellShown = cell;
			list.append(Dom.element('div', 'scell', cell));
		}
		const row = Dom.element('div', keep.has(n) ? 'sline' : 'sline out');
		const number = Dom.button('sno', String(n), `go to line ${n}`, () => (list.closest('dialog')?.close(), reveal(undefined, n)));
		const line = Dom.element('code', 'stext');
		paint(text, line);
		row.append(number, line);
		list.append(row);
	}
	return list;
}

function showProject(project: ProjectQueryResult): void {
	const needs = project.dependencies;
	const facts = [
		['package', project.name && `${project.name}${project.version ? ` ${project.version}` : ''}`],
		['kind', project.kind],
		['authors', project.authors?.map(rAuthorInfoToReadable).join(', ')],
		['license', project.licenses?.map(stringifyRLicense).join(', ')],
		['R', needs?.rVersion ?? project.rVersion],
		['needs', needs && needs.runtime + needs.suggests > 0 ? `packages: ${needs.imports} imported, ${needs.depends} attached, ${needs.suggests} suggested` : undefined]
	] as const;
	const list = Dom.element('div', 'facts');
	for(const [name, value] of facts) {
		if(value) {
			list.append(Dom.element('span', 'fname', name), Dom.element('span', 'fvalue', value));
		}
	}
	section(PlaygroundBox.Project, undefined, 'from the DESCRIPTION').append(list);
}

let lastCriteria: readonly string[] = [];

const sameFile = (path: string | undefined, name: string): boolean => path === name || path?.endsWith(`/${name}`) === true;

async function slicedFiles(inlined: string | undefined): Promise<ReadonlyMap<string, string>> {
	if(inlined !== undefined && inlineFiles) {
		return new Map([[files[active].name, inlined]]);
	}
	const built = await analyzer();
	const ast = await built.normalize();
	const answer = await built.query([{
		type: 'static-slice', criteria: lastCriteria, includeCallees: true, noReconstruction: true,
		...direction === 'removal' ? { removal: true } : { direction }
	}] as never) as unknown as { 'static-slice'?: { results?: Record<string, { slice?: { result?: Iterable<NodeId> } }> } };
	const result = new Set(Object.values(answer['static-slice']?.results ?? {})[0]?.slice?.result ?? []);
	const kept = direction === 'removal' ? keptAfterRemoval(ast, result) : result;
	return new Map(files.filter(file => Analyzed.test(file.name)).map(file => {
		const index = ast.ast.files.findIndex(f => sameFile(f.filePath, file.name));
		return [file.name, rewriteCells(stateOf(files.indexOf(file)), file.name, (from, to) => {
			const nodes = new Set([...kept].filter(id => {
				const node = ast.idMap.get(id);
				const line = SourceRange.getStartLine(node?.location);
				return sameFile(node?.info.file, file.name) && line !== undefined && line >= from && line <= to;
			}));
			return nodes.size === 0 || index < 0 ? '' : String(reconstructToCode(ast, { nodes, reconstructFiles: [index] }).code);
		})];
	}));
}

async function adoptSlice(inlined?: string): Promise<void> {
	const sliced = await slicedFiles(inlined);
	for(const [at, file] of files.entries()) {
		const code = Analyzed.test(file.name) ? sliced.get(file.name) ?? '' : undefined;
		if(code === undefined) {
			continue;
		}
		if(at === active) {
			editor.dispatch({ changes: { from: 0, to: editor.state.doc.length, insert: code } });
		} else {
			file.state = file.state.update({ changes: { from: 0, to: file.state.doc.length, insert: code } }).state;
		}
	}
	showTook('the program is now the slice');
	schedule();
	remember();
}

function slicesFor(criteria: readonly string[]): object[] {
	const query = (of: readonly string[]) => ({
		type: 'static-slice', criteria: of, includeCallees: true, inlineSources: files.length > 1 && inlineFiles && 'banner', perFile: files.length > 1 && !inlineFiles,
		...direction === 'removal' ? { removal: true } : { direction }
	});
	return criteria.length === 0 ? [] : intersect && criteria.length > 1 ? criteria.map(c => query([c])) : [query(criteria)];
}

async function analyze(): Promise<number> {
	const started = performance.now();
	/* what the analysis is of: the cells it finds belong to this text and file only */
	const analyzed = { name: files[active].name, text: editor.state.doc.toString() };
	const criterion = cursorCriterion();
	const asked = cursorName();
	const built = await analyzer();
	async function step<T>(run: () => Promise<T>): Promise<[T, number]> {
		const at = performance.now();
		return [await run(), performance.now() - at];
	}
	const [, parsed] = await step(() => built.parse());
	const [normalized, normalizing] = await step(() => built.normalize());
	const [info, dataflow] = await step(() => built.dataflow());
	const idMap = normalized.idMap;
	const answers = await built.query([
		{ type: 'dependencies' },
		{ type: 'linter' }, { type: 'linter', rules: ['syntactically-valid'] },
		/* Computed only while its tab is open. */
		...tabs.selected === PlaygroundBox.Contracts ? [{ type: 'inspect-function', report: ['guards'] }] : [],
		...tabs.selected === PlaygroundBox.Entities ? [{ type: 'inspect-entity' }] : [],
		...files.some(f => /(^|\/)DESCRIPTION$/.test(f.name)) ? [{ type: 'project' }] : [],
		...tabs.selected === PlaygroundBox.Slice ? slicesFor(lastCriteria = pinnedCriteria().length > 0 ? pinnedCriteria() : criterion === undefined ? [] : [criterion]) : []
	] as never) as unknown as {
		dependencies?:       Record<string, readonly Dependency[]>,
		project?:            ProjectQueryResult,
		linter?:             { results?: Record<string, { results?: Finding[], '.meta'?: object }>, '.meta'?: { timing?: number } },
		'inspect-function'?: InspectFunctionQueryResult,
		'inspect-entity'?:   InspectEntityQueryResult,
		'static-slice'?:     { results?: Record<string, { reconstruct?: { code?: string | readonly string[], files?: readonly { path?: string, code: string }[] }, slice?: { result?: Iterable<string | number> } }> }
	};
	const took = performance.now() - started;
	showStats({ parse: parsed, normalize: normalizing, dataflow, lint: answers.linter?.['.meta']?.timing ?? 0 }, info.graph);
	flowrDefined = uniqueArray([...info.graph.verticesOfType(VertexType.VariableDefinition)]
		.map(([id]) => RString.unquote(NodeId.recoverName(id, idMap) ?? ''))
		.filter((name): name is string => name !== undefined && /^[A-Za-z.][\w.]*$/.test(name)));

	tabs.clear();
	panel.classList.add('fresh');
	requestAnimationFrame(() => requestAnimationFrame(() => panel.classList.remove('fresh')));
	if(answers.project !== undefined) {
		showProject(answers.project);
	}

	const sliced = Object.values(answers['static-slice']?.results ?? {});
	const parts = sliced[0]?.reconstruct?.files?.filter(f => f.code.trim() !== '').map(f => ({ path: f.path ?? 'unknown', code: f.code }));
	const reconstructed = sliced[0]?.reconstruct?.code;
	const code: Rebuilt | undefined = parts ?? (typeof reconstructed === 'object' ? reconstructed.join('\n') : reconstructed);
	const linesOf = (result: Iterable<NodeId | number> = []) => uniqueArray([...result]
		.map(id => idMap?.get(id as never)).filter(node => elsewhere(node) === undefined).map(node => SourceRange.getStartLine(node?.location))
		.filter((l): l is number => typeof l === 'number'));
	const sliceLinesOf = sliced.map(r => linesOf(r.slice?.result)).reduce<number[] | undefined>((a, b) => a?.filter(l => b.includes(l)) ?? b, undefined) ?? [];
	const doc = editor.state.doc;
	codeLines = withClosers(linesOf([...idMap?.entries() ?? []].filter(([, node]) => node.info.parent !== undefined).map(([id]) => id)));
	const sliceWithClosers = withClosers(sliceLinesOf);
	const keptLines = direction !== 'removal' || sliced.length === 0 ? sliceWithClosers : codeLines.filter(l => !sliceWithClosers.includes(l));
	lastKept = keptLines;
	dim();

	const dimmer = Dom.checkbox('toggle switch', dimOutside, checked => {
		dimOutside = checked;
		dim();
		remember();
	}, 'dim', Dom.element('span', 'wide', ' the rest'));
	const sliceBody = section(PlaygroundBox.Slice, undefined, sliceTitle(asked), ways('which way to slice', ([
		[SliceDirection.Backward, 'origin', 'what this value is built from'],
		[SliceDirection.Forward, 'impact', 'what depends on this value'],
		['removal', 'removal', 'what can go together with this value, the rest keeps working']
	] as const).map(([value, label, hint]) => [label, hint, () => direction === value || (direction = value, remember(), void run()), value === direction] as const)), dimmer);
	const slice = Dom.element('div', 'card slice-view');
	slice.dataset.mark = PlaygroundBox.Slice;
	if(code === undefined || (direction === 'removal' && sliceLinesOf.length === 0)) {
		slice.append(Dom.element(
			'p',
			'hint',
			code === undefined
				? 'put the cursor on a name to slice for it'
				: 'nothing can go with it: the rest of the script needs all of it'
		));
	} else {
		const rebuilt = keptLines.length === 0 || files.length > 1 ? code : undefined;
		slice.append(...sliceParts(keptLines, asked, false, rebuilt));
		if(showWide) {
			showWideSlice(keptLines, asked, rebuilt);
		}
	}
	showWide = false;
	sliceBody.append(slice);

	const answered = Object.entries(answers.dependencies ?? {}).filter((e): e is [string, readonly Dependency[]] => Array.isArray(e[1]));
	const flat = answered.flatMap(([kind, list]) => list.map(entry => {
		const node = idMap?.get(entry.nodeId as never);
		const value = entry.value === undefined || entry.value === 'unknown' ? undefined : entry.value;
		const call = entry.functionName === undefined ? undefined : String(Identifier.getName(entry.functionName));
		const file = elsewhere(node);
		return { kind, entry, node, value, call, file, line: file === undefined ? SourceRange.getStartLine(node?.location) : undefined };
	}));
	attached = new Set(flat.filter(d => d.kind === 'library' && d.value !== undefined).map(d => d.value as string));
	attachedLines.clear();
	qualifiedLines.clear();
	for(const d of flat) {
		if(d.kind !== 'library' || d.value === undefined || d.line === undefined) {
			continue;
		}
		const where = d.call === '::' || d.call === ':::' ? qualifiedLines : attachedLines;
		const lines = where.get(d.value) ?? [];
		if(!lines.includes(d.line)) {
			lines.push(d.line);
		}
		where.set(d.value, lines);
	}
	versionAsked.clear();
	for(const entry of answers.dependencies?.library ?? []) {
		const asked = entry.value === undefined ? undefined : versionRange(entry);
		if(asked !== undefined) {
			versionAsked.set(entry.value as string, asked);
		}
	}
	shownDeps = flat.flatMap((d): ShownDep[] => {
		const span = RNode.span(d.node) ?? d.node?.location;
		const at = d.file === undefined && span !== undefined ? spanRange(span) : undefined;
		return at === undefined || span === undefined ? [] : [{ kind: d.kind, line: span[0], ...at, said: describeDependency(d.kind, d.entry as never) }];
	});
	const kinds = new Map(uniqueArray(shownDeps.map(d => d.line as number)).map(line => [line, primaryCategory(shownDeps.filter(d => d.line === line).map(d => d.kind))] as const));
	editor.dispatch({ effects: setCategories.of([...kinds].map(([line, kind]) => ({ line, kind, joins: `${kinds.get(line - 1) === kind ? ' up' : ''}${kinds.get(line + 1) === kind ? ' down' : ''}` }))) });

	const tree = dependencyTree((answers.dependencies ?? {}) as never, {
		ast:       normalized,
		fileOf:    elsewhere,
		versionOf: pkg => bakedPackages[pkg]?.[0] || undefined,
		textAt:    span => {
			const at = spanRange(span);
			return at && doc.sliceString(at.from, at.to);
		}
	});
	shownTree = [...tree.roots, ...tree.empty.length > 0 ? [noFindingsGroup(tree.empty)] : []];
	const depBody = section(PlaygroundBox.Deps, undefined, DepsAside);
	const rows = Dom.element('div', 'deps');
	rows.setAttribute('role', 'tree');
	rows.dataset.mark = PlaygroundBox.Deps;
	rows.append(...shownTree.map(node => depEntry(node, 0)));
	depBody.append(rows);
	if(focusedKey !== undefined) {
		void focusRelated(allNodes(shownTree).find(node => node.key === focusedKey));
	}

	const found = Object.entries(answers.linter?.results ?? {}).flatMap(([rule, per]) =>
		(per?.results ?? []).map(f => {
			const named = f.loc?.[4];
			const file = named === undefined ? elsewhere(idMap?.get([f.involvedId ?? []].flat()[0] as never)) : named === files[active].name ? undefined : named;
			/* A project-wide finding has no line; the linter writes a negative one. */
			const at = (f.loc?.[0] ?? 0) > 0 ? f.loc?.[0] : undefined;
			const loc = file === undefined && at !== undefined ? f.loc : undefined;
			return { rule, file, at, line: loc?.[0], loc, quickFix: f.quickFix ?? [], message: explain(rule, f, per?.['.meta']) };
		})).sort((a, b) => Number(b.rule === SyntaxRule) - Number(a.rule === SyntaxRule) || Number(isError(b.rule)) - Number(isError(a.rule)));
	/* flowR skips unparsable code, so later findings may be spurious. */
	const brokenAt = found.filter(f => f.rule === SyntaxRule && f.file === undefined).map(f => f.line).filter((l): l is number => l !== undefined).sort((a, b) => a - b)[0];
	const followUp = (f: { rule: string, file?: string, line?: number }): string | undefined => brokenAt !== undefined && f.rule !== SyntaxRule && f.file === undefined && f.line !== undefined && f.line >= brokenAt
		? `The syntax error in line ${brokenAt} may be the cause: flowR leaves out the code it cannot parse, so what follows can look unused, dead or empty. Fix that first.` : undefined;
	const marked = found.flatMap(f => {
		const [startLine, startCol, endLine, rawEnd] = f.loc ?? [];
		if(startLine === undefined || startCol === undefined || rawEnd === undefined || (startLine !== endLine && f.rule !== SyntaxRule) || startLine < 1 || startLine > editor.state.doc.lines) {
			return [];
		}
		const line = editor.state.doc.line(startLine);
		const endCol = startLine === endLine ? rawEnd : line.length;
		return [{
			rule:    f.rule, line:    startLine,
			from:    line.from + startCol - 1, to:      Math.min(line.to, line.from + endCol),
			message: `${f.rule}: ${f.message}`
		}];
	});
	editor.dispatch({ effects: setLints.of(marked) });
	const transcript = isRSession(files[active].name, textOf(active)) ? parseRSession(textOf(active)).flatMap(c => c.kind === 'input' ? [{ from: c.firstLine, to: c.firstLine + c.lines.length - 1 }] : []) : undefined;
	const cells = await analyzeNotebook(built, transcript);
	const split = transcript === undefined ? await splitForCycle(built) : undefined;
	/* the text or file changed while flowR worked: these cells are no longer those of the editor, the analysis that follows shows them */
	if(files[active].name === analyzed.name && editor.state.doc.toString() === analyzed.text) {
		showCellFacts(editor, cells, files[active].name, built.flowrConfig.notebook, split);
	}
	shownLints = marked;
	const fixable = found.flatMap(f => f.quickFix);
	const acts = Dom.element(
		'span',
		'acts',
		...fixable.length > 0
			? [fixButton(fixable, `fix ${fixable.length}`, uniqueArray(fixable.map(fix => fix.description)).join('\n'))]
			: [],
		suggestRule()
	);
	const errors = found.filter(f => isError(f.rule)).length;
	const lintBody = section(PlaygroundBox.Lints, found.length,
		found.length === 0 ? undefined : [errors > 0 ? counted(errors, 'error') : '', found.length > errors ? counted(found.length - errors, 'warning') : ''].filter(Boolean).join(' · '), acts);
	const lints = Dom.element('div', 'lints');
	lints.dataset.mark = PlaygroundBox.Lints;
	const lintKeyOf = (f: typeof found[number]): string => `${f.rule}@${f.file ?? ''}:${f.at ?? ''}:${f.loc?.[1] ?? ''}:${f.message}`;
	const rowsOf = new Map<string, HTMLElement[]>();
	for(const f of found) {
		const said = Dom.element('span', 'says', f.message);
		const chip = ruleChip(f.rule);
		if(followUp(f) !== undefined) {
			chip.append(Dom.element('span', 'followup', 'follow-up?'));
		}
		if(f.quickFix.length > 0) {
			chip.classList.add('fixable');
			chip.append(Dom.element('span', 'offer', 'fix'));
		}
		chip.title = f.quickFix.length > 0 ? `${f.rule}: ${uniqueArray(f.quickFix.map(fix => fix.description)).join('; ')}` : f.rule;
		if(f.quickFix.length > 0) {
			chip.addEventListener('click', event => (event.stopPropagation(), applyFixes(f.quickFix)));
		}
		const line = Dom.element('div', 'lint');
		line.dataset.category = chip.dataset.category;
		line.dataset.mark = f.line === undefined ? `lint:${f.rule}` : `lint:${f.rule}@${f.line}`;
		line.title = 'a click goes there, alt-click highlights this finding in the link';
		let place = f.line ? `L${f.line}` : 'project';
		if(f.file !== undefined) {
			place = `${f.file}${f.at ? `:${f.at}` : ''}`;
		}
		line.append(chip, said, Dom.element('span', 'at', place));
		const lintKey = lintKeyOf(f);
		line.addEventListener('click', event => {
			if(event.altKey || (event.target as HTMLElement).closest('.lintmore') !== null) {
				return;
			}
			openedLint = openedLint === lintKey ? undefined : lintKey;
			for(const more of lints.querySelectorAll('.lintmore')) {
				more.remove();
			}
			if(openedLint === lintKey) {
				line.append(ruleDetails(f.rule, f.quickFix, followUp(f)));
			}
			reveal(f.file, f.at);
		});
		if(openedLint === lintKey) {
			line.append(ruleDetails(f.rule, f.quickFix, followUp(f)));
		}
		rowsOf.set(f.rule, [...rowsOf.get(f.rule) ?? [], linkRow(line, [f.line])]);
	}
	for(const [rule, rows] of rowsOf) {
		if(rows.length < LintGroupFrom) {
			lints.append(...rows);
			continue;
		}
		const of = found.filter(f => f.rule === rule);
		const names = of.map(f => /`([^`]+)`/.exec(f.message)?.[1]);
		const summary = names.every(n => n !== undefined) ? `${of.length} findings: ${uniqueArray(names).join(', ')}` : `${of.length} findings`;
		const chip = ruleChip(rule);
		const head = Dom.element('div', 'lint lintgroup');
		head.dataset.category = chip.dataset.category;
		head.title = 'a click shows or hides the findings of this rule';
		const lines = of.map(f => f.line);
		const toggle = Dom.element('span', 'toggle');
		head.append(chip, Dom.element('span', 'says', summary), toggle);
		function fold(open: boolean): void {
			for(const row of rows) {
				row.hidden = !open;
			}
			head.classList.toggle('open', open);
			toggle.textContent = open ? 'hide' : 'show';
		}
		head.addEventListener('click', () => {
			const open = !openedLintGroups.delete(rule);
			if(open) {
				openedLintGroups.add(rule);
			}
			fold(open);
		});
		for(const row of rows) {
			row.classList.add('member');
		}
		fold(openedLintGroups.has(rule) || of.some(f => lintKeyOf(f) === openedLint));
		lints.append(linkRow(head, lines), ...rows);
	}
	lintBody.append(found.length === 0 ? Dom.element('p', 'empty', 'no findings') : lints);
	contractContext = built.inspectContext();
	const guards = answers['inspect-function']?.guards;
	shownContracts = guards === undefined ? [] : programContracts(guards, info.graph, idMap, placeIn(idMap, elsewhere));
	showContracts(guards === undefined ? undefined : shownContracts);
	showEntities(answers['inspect-entity']?.entities, placeIn(idMap, elsewhere));
	showExtraTabs();
	void showFileOrder(built);
	showMarks();
	return took;
}

/** The plots and tables of the script, one card each, and a box narrowing them down to those mentioning a text. */
function showEntities(entities: readonly Entity[] | undefined, placeOf: (id: NodeId) => Place): void {
	const body = section(PlaygroundBox.Entities, entities?.length, entities === undefined || entities.length === 0 ? undefined : 'what the plots and tables show');
	if(entities === undefined) {
		return;
	}
	if(entities.length === 0) {
		body.append(Dom.element('p', 'empty', 'the script builds no plot or table flowR knows'));
		return;
	}
	const search = Dom.element<'input'>('input');
	search.type = 'search';
	search.placeholder = 'search titles, labels, columns, comments';
	search.setAttribute('aria-label', 'show only the entities mentioning a text');
	const shownCount = Dom.element('span', 'aside');
	const list = Dom.element('div', 'contracts');
	body.append(Dom.element('div', 'gsearch', search, shownCount));
	for(const e of entities) {
		const card = Dom.element('details', 'card fncontract');
		card.open = entities.length <= OpenContracts;
		const title = (e.facets[EntityFacet.Title] ?? []).map(showFacetValue).join(' ');
		const facts = Dom.element('dl', 'facets');
		const stack = Dom.element('dd', 'layers');
		for(const layer of e.layers) {
			const at = placeOf(layer.id);
			const chip = Dom.element('button', 'layer', layer.function);
			chip.title = at.line === undefined ? '' : `line ${at.line}`;
			chip.addEventListener('click', ev => (ev.stopPropagation(), reveal(at.file, at.line)));
			stack.append(chip);
		}
		facts.append(Dom.element('dt', '', 'layers'), stack);
		for(const [what, text] of entityLines(e, entities, id => `line ${placeOf(id).line ?? '?'}`).filter(([what, t]) => t !== '' && what !== 'layers')) {
			facts.append(Dom.element('dt', '', what), Dom.element('dd', what === 'defaults' ? 'default' : '', text));
		}
		const summary = Dom.element('summary', 'tcall', title || `${e.function}()`);
		summary.prepend(Dom.element('span', 'kind', e.kind));
		if(e.name) {
			summary.append(Dom.element('span', 'faint', ` as ${e.name}`));
		}
		card.append(summary, facts);
		list.append(linkRow(card, [placeOf(e.id).line]));
	}
	search.addEventListener('input', () => {
		const wanted = search.value.trim().toLowerCase();
		let shown = 0;
		for(const card of list.children) {
			const hidden = !card.textContent?.toLowerCase().includes(wanted);
			(card as HTMLElement).hidden = hidden;
			shown += hidden ? 0 : 1;
		}
		shownCount.textContent = wanted === '' ? '' : `${shown} of ${entities.length}`;
	});
	body.append(list);
}

const OpenContracts = 3;
function showContracts(contracts: readonly ProgramContract[] | undefined): void {
	const body = section(PlaygroundBox.Contracts, contracts?.length, contracts === undefined || contracts.length === 0 ? undefined : 'inferred, what a call has to fulfill');
	if(contracts === undefined) {
		return;
	}
	if(contracts.length === 0) {
		body.append(Dom.element('p', 'empty', 'no function of the script checks its arguments'));
		return;
	}
	const list = Dom.element('div', 'contracts');
	list.dataset.mark = PlaygroundBox.Contracts;
	for(const c of contracts) {
		const row = Dom.element('details', 'card fncontract');
		row.open = contracts.length <= OpenContracts;
		row.append(
			Dom.element('summary', 'tcall', `${c.name}(${c.formals.join(', ')})`),
			contractCard(c.name, c.formals, c.guards, { program: c }, place => reveal(place.file, place.line))
		);
		list.append(linkRow(row, [c.file === undefined ? c.line : undefined]));
	}
	body.append(list);
}

let wholeSlice = shared.wholeSlice;
let inlineFiles = shared.inline;

let dimOutside = shared.dim, lastKept: readonly number[] = [], codeLines: readonly number[] = [];
let working = false, again = false;
async function run(): Promise<void> {
	if(working) {
		again = true;
		return;
	}
	working = true;
	described.clear();
	definitions.clear();
	showTook('analyzing…');
	try {
		const took = await analyze();
		showTook(`analyzed in ${Math.round(took)} ms`);
	} catch(e) {
		showTook(`that did not work: ${String(e)}`);
	} finally {
		working = false;
		if(again) {
			again = false;
			void run();
		}
	}
}

let timer = 0;
function schedule(delay = 700): void {
	clearTimeout(timer);
	timer = window.setTimeout(() => void run(), delay);
}

document.getElementById('clearmarks')?.addEventListener('click', () => (clearMarks(), showShared('the highlights are cleared')));

function showExample(project: readonly [string, string][], note: string, open = project.some(([name]) => name === Playground.MainFile) ? Playground.MainFile : project[0][0]): void {
	example = { project, open };
	openTabs = project.map(([name]) => name).filter(name => Analyzed.test(name));
	openFile(open, () => (scrolledTo.clear(), files.splice(0, files.length, ...project.map(([name, text]) => ({ name, state: fileState(name, text) })))));
	showTab(false);
	config.dispatch({ changes: { from: 0, to: config.state.doc.length, insert: Defaults } });
	/* An example is the script plus its link state; pane sizes and the repl are not part of it. */
	marks.length = 0;
	for(const id of ['runrclear', 'runrclose']) {
		document.getElementById(id)?.click();
	}
	negative = false;
	direction = SliceDirection.Backward;
	dimOutside = false;
	wholeSlice = false;
	editor.dispatch({ effects: setSlice.of(undefined) });
	showMarks();
	remember();
	showShared(note);
}
/* The site keeps past releases' playgrounds, which open the same script. */
const siteRoot = location.pathname.replace(/v\/[^/]+\/?$/, '');
const versionTag = document.getElementById('version');
const release = versionTag?.dataset.release?.replace(/^v/, '');
const currentRelease = siteRoot === location.pathname ? Promise.resolve(release)
	: fetch(`${siteRoot}index.html`).then(r => r.ok ? r.text() : '', () => '').then(page => /data-release="v?([^"]+)"/.exec(page)?.[1]);
void Promise.all([fetch(`${siteRoot}v/index.json`).then(r => r.ok ? r.json() as Promise<string[]> : [], () => []), currentRelease]).then(([versions, current]: [readonly string[], string | undefined]) => {
	const go = (to: string) => () => location.assign(`${to}${location.search}${location.hash}`);
	const asked = shared.release;
	if(asked !== undefined && asked !== release) {
		const minor = (v: string) => v.split('.').slice(0, 2).join('.');
		const kept = versions.includes(asked) ? asked : versions.find(v => minor(v) === minor(asked));
		if(kept === undefined || kept === release) {
			showShared(`the link asks for flowR ${asked}, which this site no longer keeps`);
		} else {
			go(`${siteRoot}v/${kept}/`)();
		}
	}
	const pick = iconButton('versions', 'open the playground of an earlier release', 'M4 6l4 4 4-4', () => openMenu(pick, [
		'Playground of', { label: current === undefined ? 'the current release' : `the current release (${current})`, run: go(siteRoot) },
		...versions.length === 0 ? ['no earlier release kept on this site'] : versions.map(v => ({ label: `flowR ${v}`, run: go(`${siteRoot}v/${v}/`) })),
		...release === undefined ? [] : ['', { label: `Copy a link to flowR ${release}`, title: 'the link opens this release of flowR, also once newer ones are out', run: () => copyLink(release) }]
	]));
	pick.setAttribute('aria-haspopup', 'menu');
	versionTag?.after(pick);
});

document.querySelector('[data-sample]')?.addEventListener('click', () => showExample(example.project, 'the example is back', example.open));
/* Class is removed so the next click turns the arrow again. */
for(const button of document.querySelectorAll<HTMLElement>('.spins')) {
	button.addEventListener('click', () => {
		button.classList.remove('spinning');
		void button.offsetWidth;
		button.classList.add('spinning');
	});
	button.addEventListener('animationend', () => button.classList.remove('spinning'));
}

function copyLink(pinned?: string): void {
	const fields = [...shareFields().filter(([key]) => key !== 'r'), ...pinned === undefined ? [] : [['r', pinned] as [string, string]]];
	const head = editor.state.selection.main.head;
	const line = editor.state.doc.lineAt(head);
	if(line.number > 1 || head > line.from) {
		fields.push(['p', `${line.number}:${head - line.from + 1}`]);
	}
	const hash = Playground.hash(fields);
	const link = (pinned === undefined ? location.href.replace(/#.*$/, '') : location.origin + siteRoot) + (hash.length > 0 ? `#${hash}` : '');
	void navigator.clipboard?.writeText(link).then(
		() => showShared('link copied'),
		() => {
			try {
				history.replaceState(null, '', link);
				showShared('could not copy, the link is in the address bar');
			} catch{
				showShared('could not copy, and this browser will not put the link in the address bar');
			}
		}
	);
}

document.getElementById('share')?.addEventListener('click', () => copyLink());

document.addEventListener('keydown', event => {
	if((event.ctrlKey || event.metaKey) && !event.altKey && event.key.toLowerCase() === 's') {
		event.preventDefault();
		copyLink();
	}
});
editor.dom.addEventListener('click', event => {
	if(event.ctrlKey || event.metaKey) {
		void jumpTarget(editor.state.selection.main.head).then(target => target === undefined ? showTook('no definition found here') : target.go());
	} else if(event.altKey) {
		event.preventDefault();
		toggleMark(markUnderPointer(event), event.shiftKey);
	}
});
editor.dom.addEventListener('keydown', event => {
	if(event.altKey && (event.key === 'm' || event.key === 'M')) {
		event.preventDefault();
		const at = editor.state.selection.main.head;
		const line = editor.state.doc.lineAt(at);
		toggleMark(targetAt(line.text, line.number, at - line.from)?.criterion ?? String(line.number), event.shiftKey);
	}
});

/* Runs before the row's own click handler. */
document.addEventListener('click', event => {
	const row = (event.target as HTMLElement | null)?.closest<HTMLElement>('[data-mark]');
	if(event.altKey && row !== null && row !== undefined) {
		event.preventDefault();
		event.stopPropagation();
		toggleMark(row.dataset.mark, event.shiftKey);
	}
}, true);

if(shared.config !== undefined) {
	readSettings();
}

const replOut = document.getElementById('replout');
const replIn = document.getElementById('replin') as HTMLInputElement | null;

const Url = /(https?:\/\/\S+)/g;

function say(text: string, how?: string): void {
	if(replOut === null || text.length === 0) {
		return;
	}
	const line = Dom.element('div', how);
	for(const [at, part] of text.split(Url).entries()) {
		if(at % 2 === 0) {
			line.append(part);
			continue;
		}
		const shown = part.length > 60 ? `${part.slice(0, part.indexOf('#') + 1) || part.slice(0, 40)}…` : part;
		const link = Dom.link(undefined, shown, part, part);
		line.append(link);
	}
	replOut.append(line);
	replOut.scrollTop = replOut.scrollHeight;
}

/* Shell-out commands are refused up front: they need a machine a page is not. */
function refusedScript(line: string): string | undefined {
	for(const statement of splitAtEscapeSensitive(line, false, /^;\s*:/)) {
		const name = /^\s*:(\S+)/.exec(statement)?.[1];
		if(name !== undefined && getCommand(name)?.script === true) {
			return `:${name} runs one of flowR's own scripts, which this page has no machine for`;
		}
	}
	return undefined;
}

const replSink: ReplOutput = {
	formatter: voidFormatter,
	stdout:    text => say(stripAnsi(text)),
	stderr:    text => say(stripAnsi(text), 'bad')
};

const replHistory: string[] = [];
let replAt = 0;

const MaxSharedCommands = 8;

let replSaid: string[] = shared.said;

const replHints = document.getElementById('replhints');
let hints: { insert: string, label: string, says: string, docs?: string }[] = [];
let hintsFrom = '';
let hinted = -1;

function showHints(): void {
	if(replIn === null || replHints === null) {
		return;
	}
	const line = replIn.value;
	const [options, fragment, labels] = line.trim().length === 0 ? [[], ''] : computeCompletions(line, settings ?? FlowrConfig.default());
	hintsFrom = fragment;
	const commandOf = (insert: string) => getCommand(/^:(\S+) $/.exec(insert)?.[1] ?? '');
	hints = options.filter(option => option.trim() !== fragment && !commandOf(option)?.aliases.includes(option.trim().slice(1))).map(insert => {
		const shown = insert.trim();
		const labelled = stripAnsi(labels?.get(insert) ?? '').slice(shown.length).trim();
		const command = commandOf(insert);
		const aliases = command?.aliases.map(alias => `:${alias}`).join(', ');
		const query = (SupportedQueries as Record<string, { title: string, syntax?: string } | undefined>)[shown.replace(/^@/, '')];
		if(query !== undefined) {
			return { insert, label: shown, says: [query.title, query.syntax].filter(Boolean).join(': '), docs: `${FlowrWikiBaseRef}/${encodeURIComponent(queryWikiPage(query.title).replaceAll(' ', '-'))}` };
		}
		return { insert, label: shown, says: labelled || [command?.description, aliases && `(${aliases})`].filter(Boolean).join(' ') };
	});
	hinted = Math.min(hinted, hints.length - 1);
	replHints.replaceChildren(...hints.map((hint, at) => {
		const item = Dom.element('li');
		item.setAttribute('role', 'option');
		item.setAttribute('aria-selected', String(at === hinted));
		item.append(Dom.element('b', undefined, hint.label));
		if(hint.says) {
			item.append(Dom.element('span', undefined, hint.says));
		}
		if(hint.docs !== undefined) {
			const docs = Dom.link('hintdocs', 'docs', hint.docs);
			docs.addEventListener('mousedown', event => event.stopPropagation());
			item.append(docs);
		}
		item.addEventListener('mousedown', event => {
			event.preventDefault();
			takeHint(at);
		});
		return item;
	}));
	replHints.hidden = hints.length === 0;
	replIn.setAttribute('aria-expanded', String(hints.length > 0));
	replHints.children[hinted]?.scrollIntoView({ block: 'nearest' });
}

function takeHint(at: number): void {
	const hint = hints[at];
	if(replIn === null || hint === undefined) {
		return;
	}
	replIn.value = replIn.value.slice(0, replIn.value.length - hintsFrom.length) + hint.insert;
	hinted = -1;
	showHints();
}

function hideHints(): void {
	hints = [];
	hinted = -1;
	replHints?.toggleAttribute('hidden', true);
	replIn?.setAttribute('aria-expanded', 'false');
}

replIn?.addEventListener('input', () => {
	hinted = -1;
	showHints();
});
replIn?.addEventListener('blur', hideHints);

replIn?.addEventListener('keydown', event => {
	const open = hints.length > 0;
	if(event.key === 'Tab') {
		event.preventDefault();
		if(!open) {
			showHints();
		}
		if(hints.length === 1 || hinted >= 0) {
			takeHint(Math.max(hinted, 0));
		}
		return;
	} else if(open && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) {
		event.preventDefault();
		hinted = (hinted + (event.key === 'ArrowUp' ? hints.length - 1 : 1) + (hinted < 0 && event.key === 'ArrowUp' ? 1 : 0)) % hints.length;
		showHints();
		return;
	} else if(open && event.key === 'Escape') {
		event.preventDefault();
		hideHints();
		return;
	} else if(open && event.key === 'Enter' && hinted >= 0) {
		event.preventDefault();
		takeHint(hinted);
		return;
	} else if(event.key === 'ArrowUp' || event.key === 'ArrowDown') {
		event.preventDefault();
		replAt = Math.min(Math.max(0, replAt + (event.key === 'ArrowUp' ? -1 : 1)), replHistory.length);
		replIn.value = replHistory[replAt] ?? '';
		return;
	} else if(event.key !== 'Enter') {
		return;
	}
	const line = replIn.value;
	if(line.trim().length === 0) {
		return;
	}
	replIn.value = '';
	hideHints();
	replHistory.push(line);
	replAt = replHistory.length;
	runRepl(line);
});

function runRepl(line: string): void {
	say(`R> ${line}`, 'said');
	const refused = refusedScript(line);
	if(refused !== undefined) {
		say(refused, 'bad');
		return;
	}
	/* Bare R runs for real in the shared R session, so leftovers can be inspected. */
	if(!line.trimStart().startsWith(':')) {
		if(replOut !== null) {
			void evalInR(line, packagesOf, say, replOut);
		}
		return;
	}
	replSaid = [...replSaid.filter(other => other !== line), line].slice(-MaxSharedCommands);
	remember();
	void analyzer()
		.then(built => replProcessAnswer(built, replSink, line, false))
		.catch((e: unknown) => say(String(e), 'bad'));
}
say('flowR\'s repl, over whatever the editor holds. :help lists what it knows, tab completes.');
say('Plain R runs in your browser with webR, in the active session, so after a run its variables are here.', 'note');
if(replSaid.length > 0) {
	(document.getElementById('repl') as HTMLDetailsElement | null)?.setAttribute('open', '');
	for(const line of replSaid) {
		replHistory.push(line);
		runRepl(line);
	}
	replAt = replHistory.length;
}

/* Drag widths are written into the page, and so into the link. */
function draggable(handle: HTMLElement | null, property: string, begin: () => number, measure: (event: PointerEvent, from: PointerEvent, begun: number) => string): void {
	handle?.addEventListener('pointerdown', start => {
		start.preventDefault();
		handle.setPointerCapture(start.pointerId);
		const begun = begin();
		const drag = (at: PointerEvent) => document.documentElement.style.setProperty(property, measure(at, start, begun));
		const done = () => {
			handle.removeEventListener('pointermove', drag);
			handle.removeEventListener('lostpointercapture', done);
			remember();
		};
		handle.addEventListener('pointermove', drag);
		handle.addEventListener('lostpointercapture', done);
	});
}

const between = (low: number, value: number, high: number): number => Math.min(Math.max(low, value), high);

const rem = () => parseFloat(getComputedStyle(document.documentElement).fontSize);
const replBody = () => document.getElementById('repl')?.querySelector('.body')?.getBoundingClientRect().height ?? 224;

const splitBox = document.querySelector<HTMLElement>('.split');
function fold(split: string): void {
	const at = parseFloat(split);
	if(splitBox === null) {
		return;
	} else if(at <= 0 || at >= 100) {
		splitBox.dataset.fold = at <= 0 ? 'code' : 'panel';
	} else {
		delete splitBox.dataset.fold;
	}
}
let unfolded = '';
draggable(document.getElementById('divider'), '--split', () => 0, at => {
	const box = splitBox?.getBoundingClientRect();
	if(box === undefined) {
		return '50%';
	}
	const x = at.clientX - box.left, least = 14 * rem();
	const split = x < least / 2 ? '0%' : box.width - x < least / 2 ? '100%'
		: `${(between(least, x, box.width - least) / box.width * 100).toFixed(1)}%`;
	if(splitBox?.dataset.fold === undefined) {
		unfolded = document.documentElement.style.getPropertyValue('--split');
	}
	fold(split);
	return split;
});
let foldedOnPress: string | undefined;
document.getElementById('divider')?.addEventListener('pointerdown', () => {
	foldedOnPress = splitBox?.dataset.fold;
});
document.getElementById('divider')?.addEventListener('click', () => {
	if(foldedOnPress !== undefined && splitBox?.dataset.fold === foldedOnPress) {
		document.documentElement.style.setProperty('--split', unfolded);
		fold(unfolded || '50');
		remember();
	}
});

draggable(document.getElementById('treegrip'), '--tree-width', () => tree.getBoundingClientRect().width,
	(at, from, begun) => `${Math.round(between(7 * rem(), begun + at.clientX - from.clientX, 30 * rem()))}px`);

draggable(document.getElementById('replgrip'), '--repl-height', replBody, (at, from, begun) => {
	const least = 6 * rem(), height = begun + (from.clientY - at.clientY);
	if(height < least / 2) {
		(document.getElementById('repl') as HTMLDetailsElement | null)?.removeAttribute('open');
		return `${Math.round(begun)}px`;
	}
	return `${Math.round(between(least, height, window.innerHeight * 0.8))}px`;
});

draggable(document.getElementById('runrgrip'), '--runr-height', () => document.getElementById('runr')?.getBoundingClientRect().height ?? 0, (at, from, begun) => {
	const right = document.querySelector<HTMLElement>('.right');
	const bars = [...right?.children ?? []].filter(child => child.id !== 'runr' && child.id !== 'panel')
		.reduce((sum, child) => sum + child.getBoundingClientRect().height, 0);
	const room = Math.min((right?.getBoundingClientRect().height ?? window.innerHeight) - bars, window.innerHeight * .9);
	const height = between(5 * rem(), begun + (at.clientY - from.clientY), room);
	const folded = height > room - 3 * rem();
	right?.classList.toggle('folded', folded);
	return `${Math.round(folded ? room : height)}px`;
});

for(const [property, value] of [['--split', shared.split], ['--repl-height', shared.repl]] as const) {
	if(value !== undefined && /^[\d.]+(%|px)$/.test(value)) {
		document.documentElement.style.setProperty(property, value);
	}
}
fold(document.documentElement.style.getPropertyValue('--split') || '50');
document.getElementById('repl')?.addEventListener('toggle', () => {
	if((document.getElementById('repl') as HTMLDetailsElement | null)?.open) {
		replIn?.focus();
	}
	remember();
});
if(shared.replOpen) {
	(document.getElementById('repl') as HTMLDetailsElement | null)?.setAttribute('open', '');
}

const start = (() => {
	if(shared.cursor !== undefined) {
		const line = editor.state.doc.line(Math.min(shared.cursor.line, editor.state.doc.lines));
		return Math.min(line.from + shared.cursor.column - 1, line.to);
	}
	const last = editor.state.doc.line(editor.state.doc.lines);
	const first = /[A-Za-z.][\w._]*/.exec(last.text);
	return first?.index === undefined ? undefined : last.from + first.index;
})();
if(start !== undefined) {
	editor.dispatch({ selection: { anchor: start }, scrollIntoView: true });
}
if(marks.length > 0) {
	showMarks();
}
if(shared.cut) {
	showShared('this link was cut short, so what it carried could not be read back');
}

void run();
