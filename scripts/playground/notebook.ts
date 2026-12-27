/** Parses R Markdown, Quarto, Jupyter, Sweave and console transcripts into code cells. */
import { applySplit, cellsInCycle, type CellSplit } from '../../src/notebook/cell-split';
import { Decoration, EditorView, ViewPlugin, WidgetType, keymap, type DecorationSet, type ViewUpdate } from '@codemirror/view';
import { Facet, Prec, StateEffect, StateField, type EditorState, type Extension, type Range } from '@codemirror/state';
import { foldedRanges, foldEffect, foldService, StreamLanguage, type StreamParser, type StringStream, unfoldEffect } from '@codemirror/language';
import { r } from '@codemirror/legacy-modes/mode/r';
import { yaml } from '@codemirror/legacy-modes/mode/yaml';
import { stex } from '@codemirror/legacy-modes/mode/stex';
import type { INotebookContent } from '@jupyterlab/nbformat';
import { cellOptionLines, globalChunkOptions, type InlineCode, isExecutableCell, parseRMarkdownFile, RTagRegex } from '../../src/project/plugins/file-plugins/files/flowr-rmarkdown-file';
import { Dom } from '../page-lib/dom';
import { counted } from '../page-lib/text';
import { codeOfInput, isRSession, parseRSession, PromptWidth } from './r-session';
import { jupyterRecordedRuns } from '../../src/project/plugins/file-plugins/files/flowr-jupyter-file';
import { parseSweave } from '../../src/project/plugins/file-plugins/files/flowr-sweave-file';
import type { SourceRange } from '../../src/util/range';
import { FlowrConfig, type NotebookConfig } from '../../src/config';
import { describeOrder } from '../../src/notebook/order-text';
import { affectedCells, workingOrders, completes, firstWorkingOrder, runsOf } from '../../src/notebook/order-search';
import type { CellFacts } from '../../src/notebook/cell-facts-model';
import { cellLinks, describeFailure, describeHazard, describeNextSteps, describeRunStates } from '../../src/notebook/cell-texts';
import { checkOrder } from '../../src/notebook/cell-session';
import { orderHazards } from '../../src/notebook/order-hazards';
import { reorderCells } from '../../src/notebook/reorder-cells';
import { runStates, RunState } from '../../src/notebook/run-states';
import { nextSteps, NextStep } from '../../src/notebook/next-steps';
import { SessionReset } from './session-reset';
import { type CellRuns as AssumedRuns, CellMoves, mayMove, possibleOrders, repeats, RunsPerCell } from '../../src/notebook/runs-per-cell';
import { uniqueArray } from '../../src/util/collections/arrays';

const isMarkdownDocument = (name: string): boolean => /\.(rmd|rmarkdown|qmd)$/i.test(name);
const isSweave = (name: string): boolean => /\.rnw$/i.test(name);

const CellMarker = /^#\s?%%/;
const MarkdownCellMarker = /^#\s?%%.*\[markdown\]/i;
const Fence = /^\s*(`{3,}|~{3,})/;
const LineBreak = /\r\n|\r|\n/;

const InlineOpen = /^`(?:r|\{r\})[ \t]+(?=[^`]*`)/;

function prose(stream: StringStream, opens: boolean): string | null {
	if(opens && stream.match(/^#{1,6}\s.*/)) {
		return 'heading';
	}
	if(stream.match(/^`[^`]*`/)) {
		return 'monospace';
	}
	if(stream.match(/^(\*\*|__)(?=\S)[^*_]*?\S\1/)) {
		return 'strong';
	}
	if(stream.match(/^([*_])(?=\S)[^*_]*?\S\1/)) {
		return 'emphasis';
	}
	if(stream.match(/^\[[^\]]*\]\([^)]*\)/)) {
		return 'link';
	}
	stream.next();
	stream.eatWhile(/[^`*_[]/);
	return null;
}

interface MarkdownState {
	zone:    'start' | 'frontmatter' | 'prose' | 'chunk' | 'foreign'
	fence:   string
	inner:   unknown
	inline?: unknown
}

const rParser: StreamParser<unknown> = r;
const yamlParser: StreamParser<unknown> = yaml;
const startOf = (parser: StreamParser<unknown>) => parser.startState?.(2) ?? {};
/* A parser without a copy of its own gets the shallow one; sharing state corrupts cached lines. */
const copyOf = (parser: StreamParser<unknown>, state: unknown) => parser.copyState?.(state) ?? (typeof state === 'object' && state !== null ? { ...state } : state);

const markdownDocument: StreamParser<MarkdownState> = {
	name:       'rmarkdown',
	startState: () => ({ zone: 'start', fence: '', inner: undefined }),
	copyState:  state => ({ ...state, inner: state.zone === 'chunk' ? copyOf(rParser, state.inner) : state.zone === 'frontmatter' ? copyOf(yamlParser, state.inner) : state.inner, inline: state.inline === undefined ? undefined : copyOf(rParser, state.inline) }),
	token(stream, state) {
		if(stream.sol()) {
			const line = stream.string;
			if(state.zone === 'start') {
				state.zone = 'prose';
				if(/^---\s*$/.test(line)) {
					state.zone = 'frontmatter';
					state.inner = startOf(yamlParser);
					stream.skipToEnd();
					return 'meta';
				}
			}
			if(state.zone === 'frontmatter' && /^(---|\.\.\.)\s*$/.test(line)) {
				state.zone = 'prose';
				stream.skipToEnd();
				return 'meta';
			}
			const fence = Fence.exec(line)?.[1];
			if(fence !== undefined && state.zone === 'prose') {
				/* The pattern matches the info string after the fence, not the whole line. */
				state.zone = RTagRegex.test(line.slice(line.indexOf(fence) + fence.length).trim()) ? 'chunk' : 'foreign';
				state.fence = fence;
				state.inner = startOf(rParser);
				stream.skipToEnd();
				return 'meta';
			}
			if(fence !== undefined && (state.zone === 'chunk' || state.zone === 'foreign') && fence[0] === state.fence[0] && fence.length >= state.fence.length && line.trim() === fence) {
				state.zone = 'prose';
				stream.skipToEnd();
				return 'meta';
			}
		}
		switch(state.zone) {
			case 'frontmatter':
				return yamlParser.token(stream, state.inner);
			case 'chunk':
				return rParser.token(stream, state.inner);
			case 'foreign':
				stream.skipToEnd();
				return 'monospace';
			default:
				return inlineR(stream, state);
		}
	},
	languageData: { commentTokens: { line: '#' } }
};

function inlineR(stream: StringStream, state: MarkdownState): string | null {
	if(state.inline !== undefined && stream.sol()) {
		state.inline = undefined;
	}
	if(state.inline === undefined) {
		if(stream.match(InlineOpen)) {
			state.inline = startOf(rParser);
			return 'meta';
		}
		return prose(stream, stream.sol());
	}
	if(stream.eat('`')) {
		state.inline = undefined;
		return 'meta';
	}
	return rParser.token(stream, state.inline);
}

interface ScriptState {
	text:  boolean
	opens: boolean
	inner: unknown
}

const percentScript: StreamParser<ScriptState> = {
	name:       'r',
	startState: () => ({ text: false, opens: false, inner: startOf(rParser) }),
	copyState:  state => ({ ...state, inner: copyOf(rParser, state.inner) }),
	token(stream, state) {
		if(stream.sol() && CellMarker.test(stream.string)) {
			state.text = MarkdownCellMarker.test(stream.string);
			stream.skipToEnd();
			return 'meta';
		}
		if(state.text) {
			if(stream.sol() && stream.match(/^#\s?/)) {
				state.opens = true;
				return 'meta';
			}
			const opens = state.opens;
			state.opens = false;
			return prose(stream, opens);
		}
		return rParser.token(stream, state.inner);
	},
	indent:       (state, textAfter, context) => rParser.indent?.(state.inner, textAfter, context) ?? null,
	languageData: { commentTokens: { line: '#' } }
};

interface SessionState {
	input: boolean
	inner: unknown
}

const sessionTranscript: StreamParser<SessionState> = {
	name:       'r',
	startState: () => ({ input: false, inner: startOf(rParser) }),
	copyState:  state => ({ ...state, inner: copyOf(rParser, state.inner) }),
	token(stream, state) {
		if(stream.sol()) {
			const prompt = /^>(?: |$)/.test(stream.string) || state.input && /^\+(?: |$)/.test(stream.string);
			state.input = prompt;
			if(prompt) {
				stream.pos = Math.min(PromptWidth, stream.string.length);
				return 'meta';
			}
		}
		if(state.input) {
			return rParser.token(stream, state.inner);
		}
		stream.skipToEnd();
		return 'comment';
	},
	languageData: { commentTokens: { line: '#' } }
};

const SweaveOpen = /^\s*<<[^>]*>>=/;
const SweaveClose = /^\s*@/;
const texParser: StreamParser<unknown> = stex;

const sweaveDocument: StreamParser<{ chunk: boolean, inner: unknown }> = {
	name:       'sweave',
	startState: () => ({ chunk: false, inner: startOf(texParser) }),
	copyState:  state => ({ ...state, inner: copyOf(state.chunk ? rParser : texParser, state.inner) }),
	token(stream, state) {
		if(stream.sol() && (state.chunk ? SweaveClose : SweaveOpen).test(stream.string)) {
			state.chunk = !state.chunk;
			state.inner = startOf(state.chunk ? rParser : texParser);
			stream.skipToEnd();
			return 'meta';
		}
		return (state.chunk ? rParser : texParser).token(stream, state.inner);
	},
	languageData: { commentTokens: { line: '%' } }
};

const markdownLanguage = StreamLanguage.define(markdownDocument);
const sweaveLanguage = StreamLanguage.define(sweaveDocument);
const sessionLanguage = StreamLanguage.define(sessionTranscript);
const scriptLanguage = StreamLanguage.define(percentScript);

/** How a file of this name reads in the editor. */
export function languageOf(name: string): Extension {
	return isMarkdownDocument(name) ? markdownLanguage : isSweave(name) ? sweaveLanguage : isRSession(name, '') ? sessionLanguage : scriptLanguage;
}

interface Cell {
	readonly kind:     'code' | 'text' | 'meta'
	readonly head?:    number
	readonly from:     number
	readonly to:       number
	readonly tail?:    number
	readonly runs:     boolean
	readonly label:    string
	readonly options?: number
	readonly prompt?:  boolean
	readonly output?:  boolean
}

/* knitr names a chunk by its first, unnamed header option. */
const chunkName = (header: string) => /^\{r[\s,]+([^\s,=}]+)\s*(?:[,}]|$)/i.exec(header)?.[1] ?? '';

function documentCells(text: string, rows: readonly string[]): Cell[] {
	const cells: Cell[] = [];
	if(/^---\s*$/.test(rows[0] ?? '')) {
		const close = rows.findIndex((row, at) => at > 0 && /^(---|\.\.\.)\s*$/.test(row));
		if(close > 0) {
			cells.push({ kind: 'meta', head: 1, from: 2, to: close, tail: close + 1, runs: true, label: 'front matter' });
		}
	}
	const info = parseRMarkdownFile(text);
	const defaults = globalChunkOptions(info.options);
	for(const block of info.blocks) {
		if(block.header === '') {
			continue;
		}
		const from = block.startpos.line;
		const to = from + block.code.split(LineBreak).length - 2;
		cells.push({ kind: 'code', head: from - 1, from, to, tail: Fence.test(rows[to] ?? '') ? to + 1 : undefined, runs: isExecutableCell(block, defaults), label: block.options.get('label') ?? chunkName(block.header), options: cellOptionLines(block.code).length });
	}
	return cells;
}

function scriptCells(rows: readonly string[]): Cell[] {
	const heads = rows.flatMap((row, at) => CellMarker.test(row) ? [at + 1] : []);
	return heads.map((head, i) => ({
		kind:  MarkdownCellMarker.test(rows[head - 1]) ? 'text' : 'code',
		head,
		from:  head + 1,
		to:    (heads[i + 1] ?? rows.length + 1) - 1,
		runs:  true,
		label: ''
	}));
}

function sessionCells(text: string): Cell[] {
	return parseRSession(text).map(({ kind, lines, firstLine }) => ({
		kind:   kind === 'input' && lines.some(l => l.trim() !== '') ? 'code' : 'meta',
		from:   firstLine,
		to:     firstLine + lines.length - 1,
		runs:   true,
		label:  '',
		prompt: kind === 'input',
		output: kind === 'output'
	}));
}

function sweaveCells(text: string, rows: readonly string[]): Cell[] {
	return parseSweave(text).blocks.flatMap(block => {
		if(block.type !== 'content') {
			return [];
		}
		const head = block.startLine, to = head + (block.content === '' ? 0 : block.content.split('\n').length);
		return [{ kind: 'code', head, from: head + 1, to, tail: SweaveClose.test(rows[to] ?? '') ? to + 1 : undefined, runs: block.options.eval !== false, label: block.options.name ?? '' }];
	});
}

const SessionFile = Facet.define<boolean, boolean>({ combine: values => values.some(Boolean) });
const SweaveFile = Facet.define<boolean, boolean>({ combine: values => values.some(Boolean) });

const lineDeco = (classes: string, note?: string) => Decoration.line({ class: classes, attributes: note === undefined ? undefined : { 'data-note': note } });

function cellsOf(state: EditorState, markdown: boolean): Cell[] {
	const text = state.doc.toString();
	const rows = text.split(LineBreak);
	return state.facet(SessionFile) ? sessionCells(text) : state.facet(SweaveFile) ? sweaveCells(text, rows) : markdown ? documentCells(text, rows) : scriptCells(rows);
}

const headedAt = (state: EditorState, markdown: boolean, head: number | undefined) => cellsOf(state, markdown).find(c => c.head === head);
const codeCells = (cells: readonly Cell[]) => cells.filter(c => c.kind === 'code');
const lastLine = (doc: EditorState['doc'], cell: Cell) => doc.line(Math.min(doc.lines, cell.tail ?? cell.to));
function replaceLines(view: EditorView, { from, to, text }: { readonly from: number, readonly to: number, readonly text: string }, userEvent: string): void {
	const doc = view.state.doc;
	view.dispatch({ changes: { from: doc.line(from).from, to: doc.line(to).to, insert: text }, userEvent });
}

export type CellRunner = (code: string, title: string, into?: HTMLElement, fresh?: boolean) => Promise<number | undefined>;
type CellRuns = (view: EditorView, picked: readonly Cell[], cells: readonly Cell[], fresh?: boolean) => Promise<void>;
export type CellMenu = (anchor: HTMLElement, entries: readonly (string | { readonly label: string, readonly checked?: boolean, readonly run: () => void })[]) => void;

function insertCell(view: EditorView, markdown: boolean, at: number, kind: 'code' | 'text'): void {
	const [text, cursor] = newCell(markdown, kind);
	view.dispatch({ changes: { from: at, insert: text }, selection: { anchor: at + cursor } });
	view.focus();
}

function removeCell(view: EditorView, markdown: boolean, head: number | undefined): void {
	const cell = headedAt(view.state, markdown, head);
	if(cell === undefined) {
		return;
	}
	const doc = view.state.doc;
	const first = doc.line(cell.head ?? cell.from), last = lastLine(doc, cell);
	/* Takes the line break before the cell along, or the one after for the first cell. */
	view.dispatch({ changes: first.number > 1 ? { from: first.from - 1, to: last.to } : { from: first.from, to: Math.min(doc.length, last.to + 1) } });
	view.focus();
}

const TrashIcon = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 1h4l1 1h3v1.5H2V2h3zM3.2 5h9.6l-.8 10H4zM6 7v6h1V7zm3 0v6h1V7z"/></svg>';

function dropTargetAt(state: EditorState, markdown: boolean, line: number): { readonly cell: Cell, readonly above: boolean } | undefined {
	const cell = cellsOf(state, markdown).find(c => c.head !== undefined && line >= c.head && line <= (c.tail ?? c.to));
	return cell === undefined ? undefined : { cell, above: line <= ((cell.head as number) + (cell.tail ?? cell.to)) / 2 };
}

function dropCell(view: EditorView, markdown: boolean, head: number, line: number): void {
	const cell = headedAt(view.state, markdown, head);
	const target = dropTargetAt(view.state, markdown, line);
	if(cell === undefined || target === undefined || target.cell.head === head) {
		return;
	}
	const doc = view.state.doc;
	const start = (c: Cell) => doc.line(c.head ?? c.from).from, end = (c: Cell) => lastLine(doc, c).to;
	const text = view.state.sliceDoc(start(cell), end(cell));
	/* Moving takes the line break before the cell along, or the one after if it is first. */
	const from = start(cell) > 0 ? start(cell) - 1 : start(cell), to = start(cell) > 0 ? end(cell) : Math.min(doc.length, end(cell) + 1);
	const insert = target.above ? { from: start(target.cell), insert: `${text}\n` } : { from: end(target.cell), insert: `\n${text}` };
	view.dispatch({ changes: [{ from, to }, insert], userEvent: 'move.cell' });
	view.focus();
}

const ShownLinks = 5;
const DragType = 'application/x-flowr-cell';
const dropAt = StateEffect.define<{ readonly line: number, readonly above: boolean } | null>();
const dropMark = StateField.define<DecorationSet>({
	create: () => Decoration.none,
	update: (deco, tr) => tr.effects.reduce((d, e) => !e.is(dropAt) ? d : e.value === null || e.value.line > tr.state.doc.lines ? Decoration.none
		: Decoration.set(Decoration.line({ class: e.value.above ? 'cm-cell-drop-above' : 'cm-cell-drop-below' }).range(tr.state.doc.line(e.value.line).from)), deco.map(tr.changes)),
	provide: field => EditorView.decorations.from(field)
});
const dragged = StateEffect.define<{ readonly from: number, readonly to: number } | null>();
const draggedMark = StateField.define<DecorationSet>({
	create: () => Decoration.none,
	update: (deco, tr) => tr.effects.reduce((d, e) => !e.is(dragged) ? d : e.value === null ? Decoration.none
		: Decoration.set(lineRange(e.value.from, Math.min(e.value.to, tr.state.doc.lines)).map(l => Decoration.line({ class: 'cm-cell-dragged' }).range(tr.state.doc.line(l).from))), deco.map(tr.changes)),
	provide: field => EditorView.decorations.from(field)
});
const lineRange = (from: number, to: number) => Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);
const GhostLines = 4;
/* Text between cells may belong to the cell below; a dialog asks when a move changes that. */
function reorderDialog(view: EditorView, facts: readonly CellFacts[], stuck: HTMLElement): void {
	const rows = view.state.doc.toString().split('\n');
	const [alone, withText] = [false, true].map(text => reorderCells(rows, facts, text));
	stuck.textContent = 'no order of the cells runs top to bottom as the text stands';
	stuck.hidden = alone !== undefined || withText !== undefined;
	if(alone === undefined || withText === undefined || alone.text === withText.text) {
		const change = alone ?? withText;
		if(change !== undefined) {
			replaceLines(view, change, 'input.reorder');
		}
		return;
	}
	const take = (change: typeof alone) => () => {
		dialog.close();
		replaceLines(view, change, 'input.reorder');
	};
	const dialog = Dom.dialog('reorder', Dom.element('h3', undefined, 'Reorder the cells'),
		Dom.element('p', undefined, 'The text above a cell often describes it. Should it move along with its cell?'),
		Dom.element('div', 'reorder-ways',
			Dom.button('nbact', 'Only the cells', 'move the cells, the text stays where it is (ctrl+z takes it back)', take(alone)),
			Dom.button(
				'nbact',
				'Cells with their text',
				'move each cell together with the text above it (ctrl+z takes it back)',
				take(withText)
			)));
}
function cellGhost(state: EditorState, cell: Cell, cells: readonly Cell[]): HTMLElement {
	const first = cell.from + (cell.options ?? 0);
	const lines = lineRange(first, Math.min(cell.to, first + GhostLines - 1)).map(l => state.doc.line(l).text);
	const more = cell.to - first + 1 - lines.length;
	const rest = more > 0 ? `\n\u2026 ${counted(more, 'more line')}` : '';
	return Dom.element('div', 'cell-ghost',
		Dom.element('div', 'cell-ghost-head', cell.kind === 'code' ? titleOf(cell, cells) || 'cell' : 'text'),
		Dom.element('pre', undefined, lines.join('\n') + rest));
}
const cellDragging = (markdown: boolean) => [dropMark, draggedMark, EditorView.domEventHandlers({
	dragover(event, view) {
		if(!event.dataTransfer?.types.includes(DragType)) {
			return false;
		}
		event.preventDefault();
		const pos = view.posAtCoords({ x: event.clientX, y: event.clientY });
		const target = pos === null ? undefined : dropTargetAt(view.state, markdown, view.state.doc.lineAt(pos).number);
		const mark = target === undefined ? null : { line: target.above ? target.cell.head as number : lastLine(view.state.doc, target.cell).number, above: target.above };
		view.dispatch({ effects: dropAt.of(mark) });
		return true;
	},
	dragleave(_event, view) {
		view.dispatch({ effects: dropAt.of(null) });
		return false;
	},
	dragend(_event, view) {
		view.dispatch({ effects: [dropAt.of(null), dragged.of(null)] });
		return false;
	},
	drop(event, view) {
		const head = Number(event.dataTransfer?.getData(DragType));
		const pos = view.posAtCoords({ x: event.clientX, y: event.clientY });
		view.dispatch({ effects: [dropAt.of(null), dragged.of(null)] });
		if(!Number.isInteger(head) || head <= 0 || pos === null) {
			return false;
		}
		event.preventDefault();
		dropCell(view, markdown, head, view.state.doc.lineAt(pos).number);
		return true;
	}
})];

function cellFold(state: EditorState, cell: Cell): { from: number, to: number } | undefined {
	if(cell.head === undefined || cell.head > state.doc.lines) {
		return undefined;
	}
	const from = state.doc.line(cell.head).to, to = lastLine(state.doc, cell).to;
	return from < to ? { from, to } : undefined;
}

const cellFolding = (markdown: boolean) => foldService.of((state, from) => {
	const line = state.doc.lineAt(from).number;
	const cell = cellsOf(state, markdown).find(c => c.head === line);
	return cell === undefined ? null : cellFold(state, cell) ?? null;
});

function toggleCell(view: EditorView, markdown: boolean, head: number | undefined): void {
	const cell = headedAt(view.state, markdown, head);
	const range = cell === undefined ? undefined : cellFold(view.state, cell);
	if(range === undefined) {
		return;
	}
	let folded = false;
	foldedRanges(view.state).between(range.from, range.to, (from, to) => {
		folded ||= from === range.from && to === range.to;
	});
	view.dispatch({ effects: (folded ? unfoldEffect : foldEffect).of(range) });
}

const GripIcon = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3h2v2H5zm4 0h2v2H9zM5 7h2v2H5zm4 0h2v2H9zm-4 4h2v2H5zm4 0h2v2H9z"/></svg>';
const FoldIcon = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 1.5 8 4.5l3-3M5 14.5l3-3 3 3M2.5 8h11" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function keepFocus<T extends HTMLElement>(node: T): T {
	node.addEventListener('mousedown', event => event.preventDefault());
	return node;
}

function cellTool(svg: string, title: string, act: () => void): HTMLElement {
	return keepFocus(Dom.icon(Dom.button('cm-cell-remove', '', title, act), svg, title));
}

function cellGrip(markdown: boolean, head: number | undefined): HTMLElement {
	/* no cell tool but this one may keep its mousedown, which starts the drag */
	const grip = iconOf('cm-cell-remove cm-cell-grip', GripIcon, 'drag this cell to another place in the file (ctrl+z moves it back)');
	grip.draggable = head !== undefined;
	/* Firefox drags nothing out of an editable text, and the cells live in one */
	grip.contentEditable = 'false';
	grip.addEventListener('dragstart', event => {
		const editor = grip.closest<HTMLElement>('.cm-editor');
		const view = editor === null ? null : EditorView.findFromDOM(editor);
		const cells = view === null ? [] : cellsOf(view.state, markdown);
		const cell = cells.find(c => c.head === head);
		if(event.dataTransfer === null || view === null || cell === undefined) {
			return;
		}
		event.dataTransfer.setData(DragType, String(head));
		event.dataTransfer.effectAllowed = 'move';
		const ghost = cellGhost(view.state, cell, cells);
		document.body.append(ghost);
		event.dataTransfer.setDragImage(ghost, 14, 14);
		/* The browser takes its picture of the copy at once; redrawing the grip now would cancel the drag. */
		setTimeout(() => {
			ghost.remove();
			view.dispatch({ effects: dragged.of({ from: cell.head ?? cell.from, to: cell.tail ?? cell.to }) });
		});
	});
	return grip;
}

function cellEdits(view: EditorView, markdown: boolean, head: number | undefined): HTMLElement {
	return Dom.element('span', 'cm-cell-edit',
		cellGrip(markdown, head),
		cellTool(FoldIcon, 'fold the code of this cell away, or show it again', () => toggleCell(view, markdown, head)),
		cellTool(TrashIcon, 'remove this cell (ctrl+z brings it back)', () => removeCell(view, markdown, head))
	);
}

class Inserter extends WidgetType {
	constructor(readonly at: number, readonly markdown: boolean) {
		super();
	}
	eq(other: Inserter): boolean {
		return other.at === this.at;
	}
	toDOM(view: EditorView): HTMLElement {
		const buttons = (['code', 'text'] as const).map(kind => {
			const insert = () => insertCell(view, this.markdown, this.at, kind);
			return keepFocus(Dom.button('cm-cell-add', `+ ${kind}`, `add a ${kind} cell here`, insert));
		});
		return Dom.element('div', 'cm-cell-insert', Dom.element('div', 'cm-cell-insert-hit', ...buttons));
	}
	ignoreEvent(): boolean {
		return true;
	}
}

function inserters(markdown: boolean): Extension {
	function build(state: EditorState) {
		const ends = new Set([...cellsOf(state, markdown).map(c => lastLine(state.doc, c).to), state.doc.length]);
		return Decoration.set([...ends].map(at => Decoration.widget({ widget: new Inserter(at, markdown), block: true, side: 1 }).range(at)), true);
	}
	return StateField.define<DecorationSet>({
		create:  build,
		update:  (found, tr) => tr.docChanged ? build(tr.state) : found,
		provide: field => EditorView.decorations.from(field)
	});
}

class EditTools extends WidgetType {
	constructor(readonly head: number, readonly markdown: boolean) {
		super();
	}
	eq(other: EditTools): boolean {
		return other.head === this.head;
	}
	toDOM(view: EditorView): HTMLElement {
		return Dom.element('span', 'cm-cell-tools', cellEdits(view, this.markdown, this.head));
	}
	ignoreEvent(): boolean {
		return true;
	}
}

function newCell(markdown: boolean, kind: 'code' | 'text'): [text: string, cursor: number] {
	const text = markdown ? kind === 'code' ? '\n\n```{r}\n\n```' : '\n\n' : kind === 'code' ? '\n# %%\n' : '\n# %% [markdown]\n# ';
	return [text, markdown && kind === 'code' ? text.length - 4 : text.length];
}

export const NotebookRun = Facet.define<(view: EditorView, fresh: boolean) => Promise<void> | undefined>();

const codeIndex = (cell: Cell, cells: readonly Cell[]) => codeCells(cells).indexOf(cell);
const titleOf = (cell: Cell, cells: readonly Cell[]) => {
	const at = cells.filter(c => c.kind === 'code' && c.runs).indexOf(cell);
	return [at < 0 ? '' : String(at + 1), cell.label].filter(Boolean).join(' / ');
};

const runTitle = (file: string, cell: Cell, cells: readonly Cell[]) => `${file} \u00b7 run ${codeIndex(cell, cells) + 1}${cell.label ? ` \u00b7 ${cell.label}` : ''}`;

const cellAt = (cells: readonly Cell[], line: number) => cells.find(c => line >= c.from && line <= c.to);

/** The name of the code cell holding a line. */
export function cellTitles(state: EditorState, name: string): (line: number) => string | undefined {
	const cells = cellsOf(state, isMarkdownDocument(name));
	return line => {
		const cell = cellAt(cells, line);
		return cell?.kind === 'code' ? titleOf(cell, cells) : undefined;
	};
}

/** The document with each code cell's code replaced by `codeOf`. */
export function rewriteCells(state: EditorState, name: string, codeOf: (from: number, to: number) => string): string {
	const rows = state.doc.toString().split(LineBreak);
	const cells = cellsOf(state, isMarkdownDocument(name));
	if(cells.length === 0) {
		return codeOf(1, rows.length);
	}
	const out: string[] = [];
	let text: string[] = [];
	for(let line = 1; line <= rows.length;) {
		const cell = cells.find(c => (c.head ?? c.from) === line);
		if(cell?.kind === 'code') {
			const body = cell.from + (cell.options ?? 0);
			const code = body > cell.to ? '' : codeOf(body, cell.to);
			if(code.trim() !== '') {
				const lines = code.split('\n');
				out.push(...text, ...rows.slice((cell.head ?? cell.from) - 1, body - 1), ...cell.prompt ? lines.map((line, at) => `${at === 0 ? '>' : '+'} ${line}`) : lines, ...cell.tail === undefined ? [] : [rows[cell.tail - 1]]);
			}
			text = [];
			line = (cell.tail ?? cell.to) + 1;
		} else if(cell?.kind === 'meta') {
			out.push(...text, ...rows.slice(line - 1, cell.tail ?? cell.to));
			text = [];
			line = (cell.tail ?? cell.to) + 1;
		} else {
			text.push(rows[line - 1]);
			line++;
		}
	}
	return [...out, ...text].join('\n');
}

/** Whether a line is the `# %%` marker of a script cell. */
export function marksCell(state: EditorState, name: string, line: number): boolean {
	return !isMarkdownDocument(name) && !state.facet(SessionFile) && !state.facet(SweaveFile) && cellsOf(state, false).some(c => c.head === line);
}

/** Whether a line is R code. */
export function writesR(state: EditorState, name: string, line: number): boolean {
	const markdown = isMarkdownDocument(name);
	if(marksCell(state, name, line)) {
		return false;
	}
	const kind = cellAt(cellsOf(state, markdown), line)?.kind;
	return markdown || state.facet(SessionFile) || state.facet(SweaveFile) ? kind === 'code' : kind !== 'text';
}

function codeOf(state: EditorState, cell: Cell) {
	const code = cell.from > cell.to ? '' : state.sliceDoc(state.doc.line(cell.from).from, state.doc.line(cell.to).to);
	return cell.prompt ? code.split(LineBreak).map(codeOfInput).join('\n') : code;
}

const outputLines = (text: string): string[] => text.split(LineBreak).map(l => l.trimEnd());
const sameOutput = (a: string, b: string) => outputLines(a).join('\n').trim() === outputLines(b).join('\n').trim();

const recordedNotebooks = new Map<string, readonly Recorded[]>();

interface Recorded {
	readonly output:  string
	readonly code?:   string
	readonly count?:  number
	readonly plots?:  number
	readonly images?: readonly string[]
}

/** The script of a Jupyter notebook, remembering what its cells printed. */
export function loadNotebook(script: string, json: string): string {
	const outputs = jupyterRecordedRuns(json);
	if(outputs.some(o => o.output !== '' || o.plots || o.count !== undefined)) {
		recordedNotebooks.set(script, outputs);
	} else {
		recordedNotebooks.delete(script);
	}
	return notebookAsScript(json);
}

function recordedOutput(state: EditorState, file: string, cells: readonly Cell[], cell: Cell): Recorded | undefined {
	const notebook = recordedNotebooks.get(file);
	if(notebook !== undefined) {
		return notebook[codeIndex(cell, cells)] ?? { output: '' };
	}
	if(!cell.prompt) {
		return undefined;
	}
	const next = cells[cells.indexOf(cell) + 1];
	return { output: next?.output ? codeOf(state, next) : '' };
}

function compareWithRecorded(body: HTMLElement, recorded: Recorded): void {
	const isPlot = (c: Element) => c.nodeName === 'CANVAS' || c.querySelector('canvas') !== null;
	const printed = [...body.children].filter(c => !isPlot(c));
	const got = printed.map(c => c.textContent ?? '').join('\n');
	const plots = body.querySelectorAll('canvas').length;
	const matches = sameOutput(got, recorded.output) && (recorded.plots === undefined || recorded.plots === plots);
	for(const c of printed) {
		c.remove();
	}
	if(matches) {
		if(recorded.output.trim() !== '' || plots > 0) {
			body.prepend(Dom.element(
				'div',
				'cm-output-verified',
				`\u2713 matches the recorded output${recorded.plots ? ` and ${counted(recorded.plots, 'plot')}` : ''}`
			));
		}
		return;
	}
	function side(label: string, text: string, count: number | undefined, images: readonly string[] = []) {
		const shown = [text.trim() === '' ? '(nothing)' : text.trimEnd(), ...count === undefined ? [] : [counted(count, 'plot')]];
		return Dom.element(
			'div',
			'cm-output-side',
			Dom.element('div', 'cm-output-label', label),
			Dom.element('div', undefined, shown.join('\n')),
			...images.map(src => Object.assign(Dom.element('img', 'cm-output-recorded'), { src, alt: 'recorded plot' }))
		);
	}
	body.classList.add('differs');
	body.prepend(
		Dom.element('div', 'cm-output-differs', 'Differs from the recorded output'),
		side('recorded', recorded.output, recorded.plots, recorded.images),
		side('now', got, recorded.plots === undefined ? undefined : plots)
	);
}

class CellOutput extends WidgetType {
	constructor(readonly box: HTMLElement) {
		super();
	}
	eq(other: CellOutput): boolean {
		return other.box === this.box;
	}
	toDOM(): HTMLElement {
		return this.box;
	}
	ignoreEvent(): boolean {
		return true;
	}
}

const outputsChanged = StateEffect.define<null>();

let cellFacts: readonly CellFacts[] = [];
/* Facts only apply to the file they were found in, so another file does not show them. */
let cellFactsOf: string | undefined;
let notebookConfig: NotebookConfig = FlowrConfig.default().notebook;
let assume: (change: Partial<NotebookConfig>) => void = () => undefined;

/** Lets the status panels change the assumptions on how cells run. */
export function onAssumption(change: (notebook: Partial<NotebookConfig>) => void): void {
	assume = change;
}

type ChoiceTexts<T extends string> = Readonly<Record<T, readonly [short: string, long: string]>>;
const RunsPerCellText: ChoiceTexts<RunsPerCell> = {
	[RunsPerCell.Once]:        ['once', 'exactly once'],
	[RunsPerCell.AtMostOnce]:  ['\u2264 once', 'at most once'],
	[RunsPerCell.AtLeastOnce]: ['\u2265 once', 'at least once'],
	[RunsPerCell.Any]:         ['any times', 'any number of times']
};
const CellMovesText: ChoiceTexts<CellMoves> = {
	[CellMoves.Any]:            ['in any order', 'in any order'],
	[CellMoves.NeverJumpBack]:  ['never jumping back', 'never jumping back to a cell above'],
	[CellMoves.NeverJumpAhead]: ['never jumping ahead', 'never jumping ahead over a cell'],
	[CellMoves.Blocks]:         ['in blocks', 'in blocks, never back to a cell once left']
};

function choice<T extends string>(texts: ChoiceTexts<T>, current: T, title: string, pick: (value: T) => void): HTMLSelectElement {
	const select = Dom.element('select', 'nbpanel-select');
	select.title = title;
	const options = Object.entries<readonly [string, string]>(texts).map(([value, [short]]) => {
		const option = Dom.element('option', undefined, short);
		option.value = value;
		option.selected = value === current;
		return option;
	});
	const say = (long: boolean) => {
		select.style.width = long ? `${select.offsetWidth}px` : '';
		for(const o of options) {
			o.textContent = texts[o.value as T][long ? 1 : 0];
		}
	};
	select.append(...options);
	select.addEventListener('mousedown', () => say(true));
	select.addEventListener('focus', () => say(true));
	select.addEventListener('blur', () => say(false));
	select.addEventListener('change', () => {
		say(false);
		pick(select.value as T);
	});
	return select;
}

const runsChoice = (kind: keyof AssumedRuns) => choice(RunsPerCellText, notebookConfig.runsPerCell[kind], `how often an order runs each ${kind === 'code' ? 'cell' : 'inline code'} (notebook.runsPerCell.${kind} of the configuration)`,
	runs => assume({ runsPerCell: { ...notebookConfig.runsPerCell, [kind]: runs } }));
const movesChoice = () => choice(CellMovesText, notebookConfig.moves, 'which cell an order may run next after the last one (notebook.moves of the configuration)', moves => assume({ moves }));

function assumption(unit: string, inline: boolean): HTMLElement[] {
	return [
		Dom.element(
			'div',
			'nbpanel-line nbpanel-muted nbpanel-choices',
			`assuming ${unit} run `,
			runsChoice('code'),
			...inline ? [' \u00b7 inline ', runsChoice('inline')] : []
		),
		Dom.element('div', 'nbpanel-line nbpanel-muted nbpanel-choices', 'running them ', movesChoice())
	];
}

/** Shows what the last analysis found the cells to need and provide. */
export function showCellFacts(view: EditorView, facts: readonly CellFacts[], name: string, config: NotebookConfig, split?: CellSplit): void {
	cellFacts = facts;
	notebookConfig = config;
	cellSplit = split;
	cellFactsOf = name;
	view.dispatch({ effects: outputsChanged.of(null) });
}

interface CellRun {
	readonly cell: number
	readonly code: string
	readonly ms?:  number
}

/* Comments, blanks and indentation do not change what code does, so they are ignored. */
function codeKey(code: string): string {
	return code.split('\n').map(line => {
		let quote: string | undefined;
		for(let i = 0; i < line.length; i++) {
			const c = line[i];
			if(quote !== undefined) {
				i += c === '\\' ? 1 : 0;
				quote = c === quote ? undefined : quote;
			} else if(c === '"' || c === '\'' || c === '`') {
				quote = c;
			} else if(c === '#') {
				return line.slice(0, i).trim();
			}
		}
		return line.trim();
	}).filter(line => line !== '').join('\n').replace(/[ \t]+/g, ' ');
}

/** The cell of a run: its own place if the code still matches, else where its code moved. */
function cellOfRun(state: EditorState, code: readonly Cell[], run: CellRun): Cell | undefined {
	const key = codeKey(run.code);
	if(code[run.cell] !== undefined && codeKey(codeOf(state, code[run.cell])) === key) {
		return code[run.cell];
	}
	const moved = code.findIndex(c => codeKey(codeOf(state, c)) === key);
	return code[moved < 0 ? run.cell : moved];
}

/** the runs so far as flowR's cells, and the cells whose code changed since their last run, an undone change being none */
function sessionOf(state: EditorState, code: readonly Cell[], runs: readonly CellRun[]): { readonly order: number[], readonly edited: Set<number> } {
	const history = runs.flatMap(r => {
		const cell = cellOfRun(state, code, r);
		return cell === undefined || factOf(cell) < 0 ? [] : [{ at: factOf(cell), code: r.code }];
	});
	const now = new Map(code.map(c => [factOf(c), codeOf(state, c)]));
	const last = new Map(history.map(h => [h.at, h.code]));
	return { order: history.map(h => h.at), edited: new Set([...last].filter(([i, c]) => codeKey(c) !== codeKey(now.get(i) ?? '')).map(([i]) => i)) };
}

/**
 * Whether the facts of the last analysis are those of the cells as they stand: each code cell that runs has a fact starting at its first line and ending within its
 * lines. After a cell was added, removed, or moved, or lines were typed into one, they are not until the analysis that follows the
 * change is in, so the states and marks wait for it instead of telling about another cell.
 */
function factsFit(code: readonly Cell[]): boolean {
	const running = code.filter(c => c.runs);
	return running.length === cellFacts.length && running.every(c => cellFacts.some(f => f.cell.from === c.from && f.cell.to >= c.from && f.cell.to <= c.to));
}

const factOf = (cell: Cell) => cellFacts.findIndex(f => f.cell.from <= cell.to && f.cell.to >= cell.from);
const cellOfFact = (cells: readonly Cell[], i: number) => cells.find(c => c.kind === 'code' && factOf(c) === i);
const NeedsRun = /^(stale|edited|missing|repeated)/, Outdated = /^(stale|edited)/;

const CheckIcon = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6.2 11.6 2.8 8.2l1.1-1.1 2.3 2.3 5.9-5.9 1.1 1.1z"/></svg>';
const RerunIcon = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2.5a5.5 5.5 0 1 0 5.4 6.5h-1.6A4 4 0 1 1 8 4c1.1 0 2.1.5 2.8 1.2L9 7h4.5V2.5l-1.6 1.6A5.5 5.5 0 0 0 8 2.5z"/></svg>';
const WarnIcon = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5 15 14H1zM7.3 6v4h1.4V6zm0 5v1.5h1.4V11z"/></svg>';

const iconOf = (cls: string, svg: string, title: string) => Dom.icon(Dom.element('span', cls), svg, title);
const okIcon = (ok: boolean, title = '') => ok ? iconOf('cm-cell-ok', CheckIcon, title) : iconOf('cm-cell-warn', WarnIcon, title);

const hoverCell = StateEffect.define<number | undefined>();
const pinCell = StateEffect.define<number | undefined>();
const focusedCell = StateField.define<{ readonly hover?: number, readonly pins: readonly number[] }>({
	create: () => ({ pins: [] }),
	update: (at, tr) => tr.effects.reduce((now, e) => e.is(hoverCell) ? { ...now, hover: e.value }
		: e.is(pinCell) ? { ...now, pins: e.value === undefined ? [] : now.pins.includes(e.value) ? now.pins.filter(p => p !== e.value) : [...now.pins, e.value] } : now, at)
});

function positionsOf(doc: EditorState['doc'], range: SourceRange | undefined): [from: number, to: number] | undefined {
	if(range === undefined || range[0] > doc.lines || range[2] > doc.lines) {
		return undefined;
	}
	const from = doc.line(range[0]).from + range[1] - 1, to = doc.line(range[2]).from + range[3];
	return from < to && to <= doc.length ? [from, to] : undefined;
}

function usedNames(doc: EditorState['doc'], cell: number): Range<Decoration>[] {
	const marks: Range<Decoration>[] = [];
	/* Each name gets its own colour; the kind of mark says the role. */
	const colors = new Map<string, string>();
	const mark = (cls: string, name: string, range: SourceRange | undefined) => {
		const at = positionsOf(doc, range);
		if(at !== undefined) {
			colors.set(name, colors.get(name) ?? NameColors[colors.size % NameColors.length]);
			marks.push(Decoration.mark({ class: cls, attributes: { style: `--name-color: ${colors.get(name)}`, title: name } }).range(at[0], at[1]));
		}
	};
	const needs = cellFacts[cell]?.needs ?? [];
	for(const need of needs) {
		mark('cm-name-read', need.name, need.range);
		for(const p of need.providers) {
			for(const e of cellFacts[p]?.effects ?? []) {
				if('binds' in e && e.binds.name === need.anyOf[0]?.name) {
					mark('cm-name-bound', need.name, e.range);
				}
			}
		}
	}
	const readByOthers = new Set<string>();
	for(const other of cellFacts) {
		for(const n of other.needs.filter(n => n.providers.includes(cell))) {
			mark('cm-name-affected', n.name, n.range);
			readByOthers.add(n.anyOf[0]?.name ?? n.name);
		}
	}
	for(const e of cellFacts[cell]?.effects ?? []) {
		if('binds' in e && readByOthers.has(e.binds.name)) {
			mark('cm-name-provided', e.binds.name, e.range);
		}
	}
	return marks;
}

/* Okabe-Ito, distinguishable for colour-blind readers. */
const NameColors = ['#0072b2', '#e69f00', '#009e73', '#cc79a7', '#56b4e9', '#d55e00', '#f0e442'];

function readsFrom(cell: number): Set<number> {
	const found = new Set<number>();
	for(const todo = [cell]; todo.length > 0;) {
		for(const p of cellFacts[todo.pop() as number]?.needs.flatMap(n => n.providers) ?? []) {
			if(!found.has(p)) {
				found.add(p);
				todo.push(p);
			}
		}
	}
	return found;
}

function nameOfFact(cells: readonly Cell[], i: number): string {
	const cell = cellOfFact(cells, i);
	return cell === undefined ? `inline L${cellFacts[i]?.cell.from ?? i + 1}` : titleOf(cell, cells);
}

function numberOfFact(cells: readonly Cell[], i: number): string {
	const cell = cellOfFact(cells, i);
	return cell === undefined ? `L${cellFacts[i]?.cell.from ?? i + 1}` : String(cells.filter(c => c.kind === 'code' && c.runs).indexOf(cell) + 1);
}

function ordersRun(orders: number, endless: boolean): string {
	const more = orders >= notebookConfig.countedOrders ? '+' : '';
	const all = possibleOrders(runsOf(cellFacts, notebookConfig.runsPerCell), notebookConfig.moves);
	if(!Number.isFinite(all)) {
		return endless ? `\u221e orders run \u00b7 ${orders}${more} distinct` : `${orders}${more} orders run`;
	}
	const share = orders / Math.max(all, 1) * 100;
	return `${orders}${more}/${all < 1e9 ? all.toLocaleString('en') : all.toExponential(1)} orders run (${more ? '\u2265' : ''}${share < 1 ? '<1' : Math.round(share)}%)`;
}

function downloadOrders(cells: readonly Cell[]): void {
	const { runsPerCell: runs, moves, downloadedOrders, orderSearchSeconds } = notebookConfig;
	const until = performance.now() + orderSearchSeconds * 1000;
	const found: number[][] = [];
	for(const o of workingOrders(cellFacts, false, runs, moves).filter(o => completes(cellFacts, o, runs)).take(downloadedOrders)) {
		found.push(o);
		if(performance.now() >= until) {
			break;
		}
	}
	const cut = found.length < downloadedOrders && performance.now() >= until ? [`# the first ${found.length} orders, the search stopped after ${orderSearchSeconds} s`] : [];
	const lines = [...cut, ...found.map(o => o.map(i => nameOfFact(cells, i)).join(', '))];
	Dom.download('orders.txt', lines.join('\n') + '\n');
}

/** What the notebook in `state` calls the cells flowR sees, by index. */
export function cellNamer(state: EditorState, name: string): (i: number) => string {
	const cells = cellsOf(state, isMarkdownDocument(name));
	return i => nameOfFact(cells, i);
}

function topToBottomFailures(cells: readonly Cell[]): Map<number, string> {
	return new Map(checkOrder(cellFacts, cellFacts.map((_, i) => i)).flatMap(f => {
		const text = describeFailure(f, i => `cell ${nameOfFact(cells, i)}`);
		return text === undefined ? [] : [[f.cell, text] as const];
	}));
}

const linesOf = (split: CellSplit) => split.from === split.to ? `line ${split.from}` : `lines ${split.from} to ${split.to}`;
let cellSplit: CellSplit | undefined;
interface WorkingOrders {
	readonly facts:   readonly CellFacts[]
	readonly first:   readonly number[] | undefined
	readonly shown:   readonly (readonly number[])[]
	readonly count:   number
	readonly endless: boolean
}
let ordersOf: WorkingOrders | undefined;
function ordersOfFacts(): WorkingOrders {
	if(ordersOf?.facts !== cellFacts) {
		const { runsPerCell: runs, moves, countedOrders } = notebookConfig;
		const orders = workingOrders(cellFacts, false, runs, moves).take(countedOrders).filter(o => completes(cellFacts, o, runs)).toArray();
		const reruns = (o: readonly number[]) => o.some(c => repeats(runsOf(cellFacts, runs)[c]) && mayMove(moves, o, c) && checkOrder(cellFacts, [...o, c]).every(f => f.missing.every(m => m.soft)));
		const longest = orders.map((o, at) => ({ o, at, cells: uniqueArray(o).length })).sort((a, b) => b.cells - a.cells || a.at - b.at).map(({ o }) => o);
		ordersOf = { facts: cellFacts, first: orders[0], shown: longest.slice(0, notebookConfig.shownOrders), count: orders.length, endless: runsOf(cellFacts, runs).some(repeats) && orders[0] !== undefined && reruns(orders[0]) };
	}
	return ordersOf;
}
const workingOrder = (): readonly number[] | undefined => ordersOfFacts().first;

const codeCellsOf = (cells: readonly Cell[], facts: readonly number[]) => facts.flatMap(i => cells.filter(c => c.kind === 'code' && factOf(c) === i));

function inRunnableOrder(cells: readonly Cell[], picked: readonly Cell[]): Cell[] {
	const order = workingOrder();
	const rank = (c: Cell) => order === undefined ? cells.indexOf(c) : order.indexOf(factOf(c));
	return [...picked].sort((a, b) => rank(a) - rank(b));
}

/** Keeps the pane width in `--cm-pane` for the cell tools. */
const paneWidth = ViewPlugin.define(view => {
	const set = () => view.dom.style.setProperty('--cm-pane', `${view.scrollDOM.clientWidth}px`);
	set();
	const watch = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(set);
	watch?.observe(view.scrollDOM);
	return { destroy: () => watch?.disconnect() };
});

/** A next-step mark and its reason. */
type NextMark = readonly [mark: NextStep, note: string];

/* Per code cell, by its start line: stale, edited, out of order, or missing something. */
function runStatus(state: EditorState, cells: readonly Cell[], runs: readonly CellRun[]): Map<number, readonly [label: string, title: string, issue: boolean]> {
	const code = codeCells(cells);
	if(!factsFit(code)) {
		return new Map();
	}
	const { order, edited } = sessionOf(state, code, runs);
	const said = describeRunStates(cellFacts, runStates(cellFacts, order, edited), i => `cell ${nameOfFact(cells, i)}`);
	const status = new Map<number, readonly [string, string, boolean]>();
	for(const cell of code) {
		const text = said.get(factOf(cell));
		if(text !== undefined) {
			status.set(cell.from, [text.label, text.reason, text.issue]);
		}
	}
	return status;
}

/* Per code cell, by its start line: the mark of running it next and why. */
function nextStatus(state: EditorState, cells: readonly Cell[], runs: readonly CellRun[]): Map<number, NextMark> {
	const code = codeCells(cells);
	const marks = new Map<number, NextMark>();
	if(runs.length === 0 || !factsFit(code)) {
		return marks;
	}
	const { order, edited } = sessionOf(state, code, runs);
	const steps = nextSteps(cellFacts, order, { edited, seconds: 1 });
	const said = describeNextSteps(steps, i => `cell ${nameOfFact(cells, i)}`);
	for(const cell of code) {
		const at = factOf(cell);
		if(at >= 0 && said[at] !== undefined) {
			marks.set(cell.from, [said[at].mark, said[at].note]);
		}
	}
	return marks;
}

/* Keyed by expression and occurrence, so edits elsewhere keep a value. */
interface Inline extends InlineCode {
	readonly key: string
}

function inlineOf(state: EditorState, markdown: boolean): Inline[] {
	if(!markdown) {
		return [];
	}
	const seen = new Map<string, number>();
	return parseRMarkdownFile(state.doc.toString()).inline.map(i => {
		const n = seen.get(i.code) ?? 0;
		seen.set(i.code, n + 1);
		return { ...i, key: `${i.code}\u0000${n}` };
	});
}

function inlineAfter(state: EditorState, markdown: boolean, cells: readonly Cell[], cell: Cell | undefined): Inline[] {
	const code = codeCells(cells).filter(c => c.runs);
	const from = cell === undefined ? 0 : cell.tail ?? cell.to;
	const next = code.find(c => c.from > from);
	const to = next === undefined ? Infinity : next.head ?? next.from;
	return inlineOf(state, markdown).filter(i => i.line > from && i.line < to);
}

const inlineValueCode = (expr: string) => `invisible(local({
	v <- eval(quote({
${expr}
	}), globalenv())
	shown <- if(is.numeric(v)) format(v, digits = getOption("digits")) else tryCatch(as.character(v), error = function(e) format(v))
	cat(class(v)[1L], "\\x1f", paste(shown, collapse = ", "), sep = "")
}))`;

interface InlineValue {
	readonly value:    string
	readonly type:     string
	readonly error:    boolean
	readonly warnings: readonly string[]
}

function inlineValueOf(out: HTMLElement): InlineValue {
	const lines = [...out.children].filter(c => c.nodeName === 'DIV' && !c.classList.contains('runr-meter'));
	const text = (c: Element) => c.textContent ?? '';
	const failed = lines.find(c => c.classList.contains('bad'));
	const warnings = lines.filter(c => c.classList.contains('note')).map(text);
	if(failed !== undefined) {
		return { value: text(failed).replace(/^Error:\s*/, ''), type: 'error', error: true, warnings };
	}
	const printed = lines.filter(c => c.classList.length === 0).map(text).join('');
	const split = printed.lastIndexOf('\u001f');
	return split < 0
		? { value: printed, type: '', error: false, warnings }
		: { value: printed.slice(split + 1), type: printed.slice(0, split).trim(), error: false, warnings };
}

const InlineLooks: Readonly<Record<string, string>> = { numeric: 'num', integer: 'num', complex: 'num', difftime: 'num', character: 'str', factor: 'str', Date: 'str', POSIXct: 'str', logical: 'lgl', NULL: 'null' };
const MaxInlineValue = 48;

class InlineChip extends WidgetType {
	constructor(readonly shown: InlineValue) {
		super();
	}
	eq(other: InlineChip): boolean {
		return other.shown === this.shown;
	}
	toDOM(): HTMLElement {
		const { value, type, error, warnings } = this.shown;
		const look = error ? 'error' : value === '' ? 'null' : InlineLooks[type] ?? 'other';
		const cut = value.length > MaxInlineValue ? `${value.slice(0, MaxInlineValue - 1)}\u2026` : value;
		const emptyValue = type === '' ? 'nothing' : `empty ${type}`;
		let text = look === 'null' ? emptyValue : cut;
		if(error) {
			text = `error: ${cut}`;
		}
		const chip = Dom.element('span', `cm-inline-value cm-inline-${look}${warnings.length > 0 ? ' cm-inline-warned' : ''}`, text);
		const kind = type === '' ? 'value' : type;
		const about = error ? `the inline code failed: ${value}` : `${kind}, as knitr writes it into the text: ${value}`;
		chip.title = [about, ...warnings].join('\n');
		return chip;
	}
	ignoreEvent(): boolean {
		return false;
	}
}

function inlineChips(state: EditorState, markdown: boolean, values: ReadonlyMap<string, InlineValue>): Range<Decoration>[] {
	return values.size === 0 ? [] : inlineOf(state, markdown).flatMap(i => {
		const shown = values.get(i.key);
		if(shown === undefined || i.line > state.doc.lines) {
			return [];
		}
		const line = state.doc.line(i.line);
		const close = line.text.indexOf('`', i.col - 1 + i.code.length);
		return close < 0 ? [] : [Decoration.widget({ widget: new InlineChip(shown), side: 1 }).range(line.from + close + 1)];
	});
}

function cellRunning(file: string, markdown: boolean, run: CellRunner): { readonly runs: CellRuns, readonly shown: Extension, readonly took: ReadonlyMap<number, number>, readonly ran: (state: EditorState) => readonly CellRun[], readonly fixpoint: (view: EditorView) => Promise<void> } {
	const took = new Map<number, number>();
	const inlineValues = new Map<string, InlineValue>();
	const history: CellRun[] = [];
	/* Before any run here, show what the notebook recorded: cells by execution count. */
	/* A transcript ran its commands top to bottom, as they read when opened. */
	let transcript: readonly CellRun[] | undefined;
	const ran = (state: EditorState) => history.length > 0 ? history : state.facet(SessionFile)
		? transcript ??= codeCells(cellsOf(state, markdown)).map((c, cell) => ({ cell, code: codeOf(state, c) }))
		: (recordedNotebooks.get(file) ?? [])
			.flatMap((r, cell) => r.count === undefined ? [] : [{ cell, count: r.count, code: r.code ?? '' }])
			.sort((a, b) => a.count - b.count).map(({ cell, code }) => ({ cell, code: code.replace(/\n$/, '') || codeOf(state, codeCells(cellsOf(state, markdown))[cell]) }));
	const outputs = new Map<number, HTMLElement>();
	function outputOf(view: EditorView, index: number): HTMLElement {
		let box = outputs.get(index);
		if(box === undefined) {
			const shown = Dom.element(
				'div',
				'cm-cell-output',
				Dom.button(
					'cm-cell-output-x',
					'x',
					'close the output',
					() => (outputs.delete(index), view.dispatch({ effects: outputsChanged.of(null) }))
				),
				Dom.element('div', 'cm-cell-output-body')
			);
			outputs.set(index, box = shown);
			view.dispatch({ effects: outputsChanged.of(null) });
		}
		return box.lastElementChild as HTMLElement;
	}
	const runs: CellRuns = (view, picked, cells, fresh = false) => {
		let startOver = fresh;
		const exec = async(code: string, title: string, into: HTMLElement) => {
			const clean = startOver;
			startOver = false;
			const ran = await run(code, title, into, clean);
			if(clean) {
				history.length = 0;
				inlineValues.clear();
			}
			return ran;
		};
		const runInline = async(inline: readonly Inline[]) => {
			for(const i of inline) {
				const out = Dom.element('div');
				if(await exec(inlineValueCode(i.code), `inline L${i.line}`, out) !== undefined) {
					inlineValues.set(i.key, inlineValueOf(out));
					view.dispatch({ effects: outputsChanged.of(null) });
				}
			}
		};
		const first = codeCells(cells).find(c => c.runs);
		const steps = picked.filter(c => c.kind === 'code' && c.runs);
		const start = first === undefined || steps[0] === first ? runInline(inlineAfter(view.state, markdown, cells, undefined)) : Promise.resolve();
		return steps.reduce((before, cell) => before.then(async() => {
			const body = outputOf(view, codeIndex(cell, cells));
			const code = codeOf(view.state, cell);
			const ran = await exec(code, runTitle(file, cell, cells), body);
			if(ran !== undefined) {
				history.push({ cell: codeIndex(cell, cells), code, ms: ran });
				const times = history.filter(h => h.cell === codeIndex(cell, cells)).length;
				if(times > 1) {
					body.parentElement?.setAttribute('data-runs', String(times));
				} else {
					body.parentElement?.removeAttribute('data-runs');
				}
				const recorded = recordedOutput(view.state, file, cells, cell);
				if(recorded !== undefined) {
					compareWithRecorded(body, recorded);
				}
				took.set(codeIndex(cell, cells), ran);
				view.dispatch({ effects: outputsChanged.of(null) });
				await runInline(inlineAfter(view.state, markdown, cellsOf(view.state, markdown), headedAt(view.state, markdown, cell.head) ?? cell));
			}
		}), start);
	};
	function blocks(state: EditorState): DecorationSet {
		const code = codeCells(cellsOf(state, markdown));
		const notes = [...nextStatus(state, cellsOf(state, markdown), ran(state))].flatMap(([from, [mark, note]]) => {
			const cell = code.find(c => c.from === from);
			return note === '' || cell === undefined ? [] : [Decoration.widget({ widget: new NextNote(mark, note), block: true, side: 1 }).range(state.doc.line(Math.min(cell.head ?? cell.from, state.doc.lines)).to)];
		});
		return Decoration.set([...[...outputs].filter(([index]) => code[index] !== undefined).map(([index, box]) => {
			return Decoration.widget({ widget: new CellOutput(box), block: true, side: 1 }).range(lastLine(state.doc, code[index]).to);
		}), ...notes, ...inlineChips(state, markdown, inlineValues)], true);
	}
	const shown = StateField.define<DecorationSet>({
		create:  blocks,
		update:  (deco, tr) => tr.docChanged || tr.effects.some(e => e.is(outputsChanged)) ? blocks(tr.state) : deco,
		provide: field => EditorView.decorations.from(field)
	});
	/* Re-runs stale or missing cells with what they read, until nothing changes. */
	async function fixpoint(view: EditorView): Promise<void> {
		for(let round = 0, before = ''; round <= cellFacts.length; round++) {
			const cells = cellsOf(view.state, markdown);
			const code = codeCells(cells);
			const status = runStatus(view.state, cells, history);
			const todo = new Set(code.filter(c => c.runs && NeedsRun.test(status.get(c.from)?.[0] ?? 'ok')).map(factOf));
			/* a cell that built on its own result again needs what it builds on bound anew first */
			const ranCells = history.flatMap(h => {
				const cell = cellOfRun(view.state, code, h);
				const i = cell === undefined ? -1 : factOf(cell);
				return i < 0 ? [] : [i];
			});
			const states = runStates(cellFacts, ranCells);
			for(const r of states.filter(r => r.state === RunState.Repeated && r.because !== undefined)) {
				todo.add(r.because as number);
			}
			const inSession = new Set(ranCells);
			for(const i of todo) {
				for(const p of cellFacts[i]?.needs.flatMap(n => n.providers).filter(p => !inSession.has(p)) ?? []) {
					todo.add(p);
				}
			}
			if(history.length === 0) {
				for(const [i, _] of cellFacts.entries()) {
					todo.add(i);
				}
			}
			const key = [...todo].sort().join();
			if(todo.size === 0 || key === before) {
				return;
			}
			before = key;
			await runs(view, inRunnableOrder(cells, codeCellsOf(cells, [...todo])), cells);
		}
	}
	/* a cleared or stopped R session has forgotten every run, so the states and marks of the cells go with them */
	const forgets = ViewPlugin.define(view => {
		const reset = () => {
			history.length = 0;
			inlineValues.clear();
			took.clear();
			view.dispatch({ effects: outputsChanged.of(null) });
		};
		window.addEventListener(SessionReset, reset);
		return { destroy: () => window.removeEventListener(SessionReset, reset) };
	});
	return { runs, shown: [shown, forgets], took, ran, fixpoint };
}

const RunChoices: readonly (readonly [string, string, (cells: readonly Cell[], at: number) => readonly Cell[]])[] = [
	['Run this cell', 'Run', (cells, at) => [cells[at]]],
	['Run all cells above', 'Run above', (cells, at) => cells.slice(0, at)],
	['Run this cell and all below', 'Run below', (cells, at) => cells.slice(at)],
	['Run this cell and the cells it affects', 'Run affected', (cells, at) => {
		const affected = new Set(affectedCells(cellFacts, [factOf(cells[at])]));
		return [cells[at], ...inRunnableOrder(cells, codeCells(cells).filter(c => affected.has(factOf(c))))];
	}],
	['Run all cells', 'Run all', cells => cells]
];
let runChoice = 0;

class CellLabel extends WidgetType {
	constructor(readonly text: string) {
		super();
	}
	eq(other: CellLabel): boolean {
		return other.text === this.text;
	}
	toDOM(): HTMLElement {
		return Dom.element('span', 'cm-cell-label', this.text);
	}
}

/** the icon of each next-step mark, drawn as in the paper: an arrow in a circle, a check, a bar in a circle, a warning triangle */
const NextIcons: Record<NextStep, string> = {
	[NextStep.Safe]:    '<circle cx="8" cy="8" r="7" fill="currentColor"/><path d="M4.2 8h7M8.6 5l3 3-3 3" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
	[NextStep.Ran]:     '<path d="M3 8.5l3.3 3.3L13 4.8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
	[NextStep.Blocked]: '<circle cx="8" cy="8" r="7" fill="currentColor"/><path d="M4.4 8h7.2" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>',
	[NextStep.Strands]: '<path d="M8 1.3l7.2 12.4H.8z" fill="currentColor" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/><path d="M8 6v3.6" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/><circle cx="8" cy="11.8" r=".9" fill="#fff"/>'
};

/** the badge of a next step, an icon and a word (so not color alone) with the reason as its tooltip; the reason itself is the block below the header */
function nextBadge([mark, note]: NextMark): HTMLElement {
	const badge = Dom.element('span', `cm-cell-next cm-cell-next-${mark}`);
	const label = note === '' ? mark : `${mark}: ${note}`;
	badge.title = label;
	badge.setAttribute('role', 'note');
	badge.setAttribute('aria-label', label);
	const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
	svg.setAttribute('viewBox', '0 0 16 16');
	svg.setAttribute('aria-hidden', 'true');
	svg.innerHTML = NextIcons[mark];
	badge.append(svg, Dom.element('span', 'cm-cell-next-label', mark));
	return badge;
}

/** the reason of a next step in its own block below the cell header, so it never covers code */
class NextNote extends WidgetType {
	constructor(readonly mark: NextStep, readonly note: string) {
		super();
	}
	eq(other: NextNote): boolean {
		return other.mark === this.mark && other.note === this.note;
	}
	toDOM(): HTMLElement {
		return Dom.element('div', `cm-cell-next-note cm-cell-next-${this.mark}`, this.note);
	}
	ignoreEvent(): boolean {
		return true;
	}
}

class RunButton extends WidgetType {
	constructor(readonly cell: Cell, readonly note: string, readonly markdown: boolean, readonly editable: boolean, readonly runs: CellRuns, readonly menu: CellMenu, readonly took?: number, readonly status?: readonly [label: string, title: string, issue: boolean], readonly check?: string, readonly pinned = false, readonly rerun: readonly string[] = [], readonly next?: NextMark) {
		super();
	}
	eq(other: RunButton): boolean {
		return other.cell.from === this.cell.from && other.cell.to === this.cell.to && other.note === this.note && other.cell.runs === this.cell.runs && other.took === this.took && other.status?.join() === this.status?.join() && other.check === this.check && other.pinned === this.pinned && other.rerun.join() === this.rerun.join() && other.next?.join() === this.next?.join();
	}
	toDOM(view: EditorView): HTMLElement {
		const tools = Dom.element('span', 'cm-cell-tools');
		if(this.editable) {
			tools.append(cellEdits(view, this.markdown, this.cell.head));
		}
		if(this.note !== '') {
			tools.append(Dom.element('span', 'cm-cell-note', this.note));
		}
		if(!this.cell.runs) {
			const skipped = Dom.element('span', 'cm-cell-skipped', 'skipped');
			skipped.title = 'the document says not to run this cell (eval: false)';
			tools.append(skipped);
		}
		if(this.rerun.length > 0) {
			tools.append(iconOf('cm-cell-rerun', RerunIcon, this.rerun.join('\n')));
		}
		if(this.check !== undefined) {
			const shown = okIcon(this.check === '', this.check === '' ? 'runs top to bottom; the cells it reads from light up blue, those it affects orange' : `does not run top to bottom: ${this.check}`);
			const at = factOf(this.cell);
			shown.classList.toggle('cm-cell-pinned', this.pinned);
			shown.title += this.pinned ? ' (click to let go)' : ' (click to keep them lit)';
			shown.addEventListener('mouseenter', () => view.dispatch({ effects: hoverCell.of(at) }));
			shown.addEventListener('mouseleave', () => view.dispatch({ effects: hoverCell.of(undefined) }));
			keepFocus(shown);
			shown.addEventListener('click', () => view.dispatch({ effects: this.pinned ? [pinCell.of(at), hoverCell.of(undefined)] : pinCell.of(at) }));
			tools.append(shown);
		}
		if(this.next !== undefined) {
			tools.append(nextBadge(this.next));
		}
		if(this.status !== undefined) {
			const stale = Outdated.test(this.status[0]) ? ' cm-cell-stale' : '';
			const badge = Dom.element('span', `cm-cell-status${this.status[2] ? ' cm-cell-issue' : stale}`, this.status[0]);
			badge.title = this.status[1];
			tools.append(badge);
		}
		if(this.took !== undefined) {
			const took = Dom.element(
				'span',
				'cm-cell-took',
				this.took < 1000 ? `${Math.round(this.took)} ms` : `${(this.took / 1000).toFixed(1)} s`
			);
			took.title = 'how long the cell took the last time it ran';
			tools.append(took);
		}
		const current = () => {
			const cells = cellsOf(view.state, this.markdown);
			return { cells, at: Math.max(0, cells.findIndex(c => (c.head ?? c.from) === (this.cell.head ?? this.cell.from))) };
		};
		const run = Dom.button('cm-cell-run', '', 'run in the same R session as runs and the repl (shift+enter runs this cell)', () => {
			const { cells, at } = current();
			void this.runs(view, RunChoices[runChoice][2](cells, at), cells);
		});
		const icon = document.querySelector('#runrgo .runicon')?.cloneNode(true);
		run.append(...icon ? [icon] : [], Dom.element('span', 'label', RunChoices[runChoice][1]));
		const choices = () => RunChoices.map(([text, short], at) => ({
			label:   text,
			checked: at === runChoice,
			run:     () => {
				runChoice = at;
				for(const l of view.dom.querySelectorAll('.cm-cell-run .label')) {
					l.textContent = short;
				}
			}
		}));
		const openChoices = () => this.menu(more, ['Run with this button', ...choices()]);
		const more = Dom.button('cm-cell-more', '', 'choose what the button runs', openChoices);
		more.setAttribute('aria-haspopup', 'menu');
		more.setAttribute('aria-expanded', 'false');
		more.setAttribute('aria-label', more.title);
		tools.append(Dom.element('span', 'cm-cell-split', keepFocus(run), keepFocus(more)));
		return tools;
	}
	ignoreEvent(): boolean {
		return true;
	}
}

function decorate(view: EditorView, markdown: boolean, editable: boolean, runs: CellRuns, menu: CellMenu, took: ReadonlyMap<number, number>, ran: (state: EditorState) => readonly CellRun[]): DecorationSet {
	const doc = view.state.doc;
	const cells = cellsOf(view.state, markdown);
	const status = runStatus(view.state, cells, ran(view.state));
	const next = nextStatus(view.state, cells, ran(view.state));
	const failures = topToBottomFailures(cells);
	const checkOf = (cell: Cell) => factOf(cell) < 0 ? undefined : failures.get(factOf(cell)) ?? '';
	const hazards = orderHazards(cellFacts);
	const rerunOf = (cell: Cell) => hazards.filter(h => h.cell === factOf(cell)).map(h => describeHazard(h, i => `cell ${nameOfFact(cells, i)}`));
	const focus = view.state.field(focusedCell, false);
	const lit = new Set([...focus?.pins ?? [], ...focus?.hover === undefined ? [] : [focus.hover]]);
	const reads = new Set([...lit].flatMap(c => [...readsFrom(c)]));
	const affects = new Set(affectedCells(cellFacts, [...lit]));
	const related = (cell: Cell) => cell.kind !== 'code' ? '' : lit.has(factOf(cell)) ? ' cm-cell-hovered' : reads.has(factOf(cell)) ? ' cm-cell-reads' : affects.has(factOf(cell)) ? ' cm-cell-affects' : '';
	const found: Range<Decoration>[] = [...lit].flatMap(c => usedNames(doc, c));
	for(const [i, f] of cellFacts.entries()) {
		const cls = reads.has(i) ? 'cm-cell-reads' : affects.has(i) ? 'cm-cell-affects' : undefined;
		if(cls !== undefined && f.cell.head === undefined && cellOfFact(cells, i) === undefined && f.cell.from <= doc.lines) {
			found.push(Decoration.line({ class: cls }).range(doc.line(f.cell.from).from));
		}
	}
	function at(line: number, deco: Decoration) {
		if(line >= 1 && line <= doc.lines) {
			found.push(deco.range(doc.line(line).from));
		}
	}
	const inCell = new Set<number>();
	/* A chunk header stays as written; a `# %%` marker gives way to the cell name. */
	const fenced = markdown || view.state.facet(SweaveFile);
	for(const cell of cells) {
		const kind = `cm-cell cm-cell-${cell.kind}${cell.runs ? '' : ' cm-cell-off'}${cell.output ? ' cm-session-out' : ''}${related(cell)}`;
		/* A stale cell's code fades until it runs again. */
		const outdated = Outdated.test(status.get(cell.from)?.[0] ?? '') ? ' cm-cell-outdated' : '';
		const note = cell.kind === 'meta' ? cell.label : cell.kind === 'text' && markdown ? 'markdown' : undefined;
		if(cell.head !== undefined) {
			at(cell.head, lineDeco(`${kind} cm-cell-head`, note));
			if(!fenced && cell.head <= doc.lines) {
				const head = doc.line(cell.head);
				found.push(Decoration.replace({ widget: new CellLabel(cell.kind === 'text' ? 'markdown' : titleOf(cell, cells)) }).range(head.from, head.to));
			}
			inCell.add(cell.head);
			if(cell.kind === 'code' && cell.head <= doc.lines) {
				const note = fenced ? titleOf(cell, cells) : cell.label;
				found.push(Decoration.widget({ widget: new RunButton(cell, note, markdown, editable, runs, menu, took.get(codeIndex(cell, cells)), status.get(cell.from), checkOf(cell), focus?.pins.includes(factOf(cell)) === true, rerunOf(cell), next.get(cell.from)), side: 1 }).range(doc.line(cell.head).to));
			} else if(editable && cell.kind === 'text' && cell.head <= doc.lines) {
				found.push(Decoration.widget({ widget: new EditTools(cell.head, markdown), side: 1 }).range(doc.line(cell.head).to));
			}
		}
		if(cell.prompt && cell.from <= doc.lines) {
			found.push(Decoration.widget({ widget: new RunButton(cell, '', markdown, editable, runs, menu, took.get(codeIndex(cell, cells)), status.get(cell.from), checkOf(cell), focus?.pins.includes(factOf(cell)) === true, rerunOf(cell), next.get(cell.from)), side: 1 }).range(doc.line(cell.from).to));
		}
		for(let line = cell.from; line <= cell.to; line++) {
			at(line, lineDeco(`${kind}${outdated}${line === cell.to && cell.tail === undefined ? ' cm-cell-end' : ''}`));
			inCell.add(line);
			const prefix = !markdown && cell.kind === 'text' && line <= doc.lines ? /^#\s?/.exec(doc.line(line).text)?.[0] : undefined;
			if(prefix !== undefined) {
				found.push(Decoration.replace({}).range(doc.line(line).from, doc.line(line).from + prefix.length));
			}
		}
		if(cell.tail !== undefined) {
			at(cell.tail, lineDeco(`${kind} cm-cell-tail cm-cell-end`));
			inCell.add(cell.tail);
		}
	}
	if(markdown) {
		for(let line = 1; line <= doc.lines; line++) {
			if(!inCell.has(line)) {
				at(line, lineDeco('cm-prose'));
			}
		}
	}
	return Decoration.set(found, true);
}

type CellLink = { readonly cell: CellChip, readonly names: readonly string[], readonly from: readonly CellChip[] };
function linksOf(facts: readonly CellFacts[], chip: (i: number) => CellChip): CellLink[] {
	return cellLinks(facts).map(l => ({ cell: chip(l.cell), names: l.reads, from: l.from.map(chip) }));
}

function folded<T>(items: readonly T[], build: (shown: readonly T[], first: boolean) => HTMLElement): HTMLElement[] {
	const rest = items.slice(ShownLinks);
	return [
		build(items.slice(0, ShownLinks), true),
		...rest.length === 0
			? []
			: [Dom.element('details', 'nbpanel-more', Dom.element('summary', 'nbpanel-muted', `${rest.length} more`), build(rest, false))]
	];
}

const muted = (text: string) => Dom.element('span', 'nbpanel-muted', text);
function stepsLine(chips: readonly HTMLElement[], lead?: string, continues = false): HTMLElement {
	return Dom.element(
		'div',
		'nbpanel-line nbpanel-trace',
		...lead === undefined ? [] : [muted(lead)],
		...chips.flatMap((c, at) => at > 0 || continues ? [muted('\u2192'), c] : [c])
	);
}

const headed = (head: string, repro: boolean, ...lines: readonly (string | readonly (Node | string)[])[]) =>
	[
		Dom.element('div', `nbpanel-head${repro ? ' nbpanel-repro' : ''}`, head),
		...lines.map(l => typeof l === 'string' ? Dom.element('div', 'nbpanel-line', l) : Dom.element('div', 'nbpanel-line', ...l))
	];

function statusChip(issue: boolean, ok: boolean, title: string, label: string, onClick: () => void): HTMLButtonElement {
	const chip = Dom.button(`nbchip${issue ? ' nbchip-issue' : ''}`, '', title, onClick);
	chip.append(okIcon(ok), Dom.element('span', 'label', label));
	return chip;
}

function detailRows(head: string, links: readonly CellLink[], chipOf: (c: CellChip) => HTMLElement): HTMLElement[] {
	if(links.length === 0) {
		return [];
	}
	const rowsOf = (link: CellLink) => [
		chipOf(link.cell),
		muted('reads'),
		Dom.element('span', 'nbpanel-names', ...link.names.map(n => Dom.element('code', '', n))),
		muted('from'),
		Dom.element('span', 'nbpanel-from', ...link.from.map(c => chipOf(c)))
	];
	return [
		Dom.element('div', 'nbpanel-head', head),
		...folded(links, shown => Dom.element('div', 'nbpanel-links', ...shown.flatMap(rowsOf)))
	];
}

interface CellChip {
	readonly name:  string
	readonly line?: number
}

interface TraceStep {
	readonly name:  string
	readonly wrong: boolean
	readonly ms?:   number
	readonly line?: number
}
interface NotebookStatus {
	readonly failing:  readonly string[]
	readonly order?:   readonly string[]
	readonly issues:   readonly { readonly cell: CellChip, readonly why: string }[]
	readonly stale:    number
	readonly hazards:  readonly string[]
	readonly links:    readonly CellLink[]
	readonly cells:    number
	readonly orders:   number
	readonly shown:    readonly string[]
	readonly cycle:    readonly string[]
	readonly trace:    readonly TraceStep[]
	readonly ranAs:    string
	readonly recorded: boolean
}

let statusOpen = false;
let statusSeen = '';

document.addEventListener('mousedown', event => {
	const into = document.getElementById('nbstatus');
	if(statusOpen && into !== null && !into.contains(event.target as Node)) {
		statusOpen = false;
		into.querySelector('.nbpanel')?.toggleAttribute('hidden', true);
		into.querySelector('.nbchip')?.setAttribute('aria-expanded', 'false');
	}
});

/* Status chip over the editor buttons; details open on click, or by itself when something is wrong. */
function notebookStatus(markdown: boolean, runs: CellRuns, ran: (state: EditorState) => readonly CellRun[], fixpoint: (view: EditorView) => Promise<void>, recorded: () => boolean): Extension {
	const host = () => document.getElementById('nbstatus');
	const statusOf = (state: EditorState): NotebookStatus | undefined => {
		const cells = cellsOf(state, markdown);
		const code = codeCells(cells);
		if(cellFacts.length === 0 || code.length === 0) {
			return undefined;
		}
		const status = runStatus(state, cells, ran(state));
		const failures = topToBottomFailures(cells);
		return {
			failing: [...failures.values()],
			order:   failures.size === 0 ? undefined : workingOrder()?.map(i => nameOfFact(cells, i)),
			issues:  code.flatMap(c => status.get(c.from)?.[2] === true ? [{ cell: { name: titleOf(c, cells), line: c.from }, why: status.get(c.from)?.[1] ?? '' }] : []),
			stale:   [...status.values()].filter(s => NeedsRun.test(s[0])).length,
			hazards: orderHazards(cellFacts).map(h => describeHazard(h, i => `cell ${nameOfFact(cells, i)}`)),
			links:   linksOf(cellFacts, c => ({ name: nameOfFact(cells, c), line: cellFacts[c]?.cell.from })),
			cells:   cellFacts.length,
			orders:  ordersOfFacts().count,
			shown:   ordersOfFacts().shown.map(o => describeOrder(o, cellFacts.length, i => numberOfFact(cells, i))),
			cycle:   ordersOfFacts().first === undefined ? cellsInCycle(cellFacts).map(i => nameOfFact(cells, i)) : [],
			trace:   ran(state).map(r => {
				const cell = cellOfRun(state, code, r);
				return { name: cell === undefined ? `${r.cell + 1}` : titleOf(cell, cells), wrong: cell !== undefined && status.get(cell.from)?.[2] === true, ms: r.ms, line: cell?.from };
			}),
			ranAs: describeOrder(ran(state).flatMap(r => {
				const cell = cellOfRun(state, code, r);
				return cell === undefined || factOf(cell) < 0 ? [] : [factOf(cell)];
			}), cellFacts.length, i => numberOfFact(cells, i)),
			recorded: recorded()
		};
	};
	function draw(view: EditorView, shown: NotebookStatus): void {
		const into = host();
		if(into === null) {
			return;
		}
		const { failing, order, issues, stale, trace, hazards, links, orders } = shown;
		const jump = (line: number | undefined) => {
			if(line !== undefined && line <= view.state.doc.lines) {
				const pos = view.state.doc.line(line).from;
				view.dispatch({ selection: { anchor: pos }, effects: EditorView.scrollIntoView(pos, { y: 'center' }) });
				view.focus();
			}
		};
		const chipOf = (c: CellChip, cls = '') => Dom.button(`nbstep${cls}`, c.name, 'go to the cell', () => jump(c.line));
		const wrong = failing.length > 0 || issues.length > 0;
		const key = JSON.stringify([failing, issues]);
		if(wrong && key !== statusSeen) {
			statusOpen = true;
		}
		statusSeen = key;
		const chip = statusChip(wrong, failing.length === 0, wrong ? 'what keeps the notebook from running top to bottom, the runs so far, and what to run' : 'the runs so far, and what to run',
			[failing.length === 0 ? 'runs top to bottom' : shown.cycle.length > 0 ? 'no order runs' : 'cells in the wrong order', ...issues.length > 0 ? [`${counted(issues.length, 'run')} not reproducible`] : hazards.length > 0 ? [counted(hazards.length, 'note')] : []].join(', '), () => {
				statusOpen = !statusOpen;
				draw(view, shown);
			});
		chip.setAttribute('aria-expanded', String(statusOpen));
		const panel = Dom.element('div', 'nbpanel');
		panel.hidden = !statusOpen;
		if(failing.length > 0) {
			panel.append(...headed('Wrong order', true, ...failing));
		}
		if(shown.cycle.length > 0) {
			panel.append(...headed('No order runs all cells', true, `cells ${shown.cycle.join(', ')} need each other${cellSplit === undefined ? '' : `: moving ${linesOf(cellSplit)} into a cell of their own mends it`}`));
		} else {
			const download = orders > shown.shown.length
				? [
					muted(' \u00b7 '),
					Dom.button(
						'nbpanel-link',
						'all orders',
						'save every order that runs all cells as a text file',
						() => downloadOrders(cellsOf(view.state, markdown))
					)
				]
				: [];
			const head = Dom.element('div', 'nbpanel-head', ordersRun(orders, ordersOfFacts().endless));
			head.title = ordersOfFacts().endless ? 'cells can run again and again, the distinct orders count a rerun only if it changes what flowR tracks' : '';
			panel.append(head, ...assumption('cells', cellFacts.some(f => f.cell.inline)),
				Dom.element('div', 'nbpanel-line', shown.shown.join(' \u00b7 '), ...download));
		}
		panel.append(...detailRows('Cell details', links, chipOf));
		if(hazards.length > 0) {
			panel.append(...headed('Reruns change results', false, ...hazards));
		}
		if(issues.length > 0) {
			panel.append(...headed('Runs that are not reproducible', true, ...issues.map(i => [chipOf(i.cell), ` ${i.why}`])));
		}
		if(trace.length > 0) {
			panel.append(
				Dom.element('div', 'nbpanel-head', shown.recorded ? 'Recorded runs' : 'Runs'),
				Dom.element('div', 'nbpanel-line', shown.ranAs),
				stepsLine(trace.map((step, at) => {
					const took = step.ms === undefined ? '' : `, took ${Math.round(step.ms)} ms`;
					const about = `run ${at + 1}${took}${step.wrong ? ', went wrong' : ''}: go to the cell`;
					return Dom.button(`nbstep${step.wrong ? ' nbstep-wrong' : ''}`, step.name, about, () => jump(step.line));
				}))
			);
		}
		const cells = () => cellsOf(view.state, markdown);
		const acts = Dom.element('div', 'nbpanel-acts');
		const topToBottomAbout = 'run every cell in a fresh session, in the order of the notebook';
		const topToBottom = Dom.button('nbact', 'Run top to bottom', topToBottomAbout, () => {
			const all = cells();
			void runs(view, all, all, true);
		});
		/* a reordering that finds no order says so, rather than doing nothing */
		const stuck = Dom.element('div', 'nbpanel-line nbpanel-repro');
		stuck.hidden = true;
		/* A cycle no order mends is listed first, with the move that does. */
		const split = cellSplit === undefined ? undefined : applySplit(view.state.doc.toString().split('\n'), cellFacts, cellSplit);
		if(shown.cycle.length > 0 && split !== undefined) {
			acts.append(Dom.button(
				'nbact',
				`Move ${cellSplit === undefined ? '' : linesOf(cellSplit)} into a cell`,
				'move these lines out of their cell into a cell of their own, so the notebook runs (ctrl+z takes it back)',
				() => replaceLines(view, split, 'input.split')
			));
		}
		if(order === undefined) {
			acts.append(topToBottom);
		} else {
			acts.append(Dom.button(
				'nbact',
				'Reorder the cells',
				'move the cells so that the notebook runs top to bottom (ctrl+z takes it back)',
				() => reorderDialog(view, cellFacts, stuck)
			));
			acts.append(Dom.button('nbact', 'Run in working order', `run every cell in a fresh session as ${order.join(', ')}`, () => {
				const working = workingOrder();
				const all = cells();
				if(working !== undefined) {
					void runs(view, codeCellsOf(all, working), all, true);
				}
			}), topToBottom);
		}
		if(stale > 0) {
			acts.append(Dom.button(
				'nbact',
				'Rerun until up to date',
				'run what is stale, edited, or lacked something, and what it needs, until nothing is left',
				() => void fixpoint(view)
			));
		}
		panel.append(acts, stuck);
		into.replaceChildren(chip, panel);
		into.hidden = false;
	}
	return ViewPlugin.fromClass(class {
		private last = '';
		constructor(readonly view: EditorView) {
			this.render();
		}
		update(update: ViewUpdate) {
			if(update.docChanged || update.transactions.some(tr => tr.effects.some(e => e.is(outputsChanged)))) {
				this.render();
			}
		}
		render() {
			const shown = statusOf(this.view.state);
			const key = JSON.stringify(shown);
			if(key === this.last) {
				return;
			}
			this.last = key;
			if(shown === undefined) {
				this.destroy();
			} else {
				draw(this.view, shown);
			}
		}
		destroy() {
			const into = host();
			into?.replaceChildren();
			if(into !== null) {
				into.hidden = true;
			}
		}
	});
}

/** Status of a multi-script project, shown like the notebook status. */
export function showProjectStatus(host: HTMLElement, facts: readonly CellFacts[], config: NotebookConfig, entry: string | undefined, name: (i: number) => string, open: (file: string) => void, fix: () => void): void {
	const chip = (i: number): CellChip => ({ name: name(i), line: i });
	const links = linksOf(facts, chip);
	if(links.length === 0) {
		host.hidden = true;
		return;
	}
	const order = firstWorkingOrder(facts, config.countedOrders, config.runsPerCell, config.moves);
	const wrong = entry === undefined;
	const toggle = statusChip(wrong, !wrong, 'how the files of the project run together', !wrong ? `runs via ${entry}` : order === undefined ? 'files in a cycle' : `${facts.length} files, no main.R`, () => panel.toggleAttribute('hidden'));
	const goTo = (c: CellChip) => Dom.button('nbstep', c.name, `open ${c.name}`, () => open(facts[c.line ?? 0]?.cell.file ?? c.name));
	const panel = Dom.element('div', 'nbpanel');
	panel.hidden = true;
	notebookConfig = config;
	panel.append(
		Dom.element('div', `nbpanel-head${wrong ? ' nbpanel-repro' : ' nbpanel-ok'}`, wrong ? 'Unclear file order' : `Runs via ${entry}`),
		...assumption('files', false)
	);
	if(wrong && order !== undefined) {
		panel.append(...folded(order, (shown, first) => stepsLine(shown.map(i => goTo(chip(i))), first ? 'works as' : undefined, !first)));
	}
	panel.append(...detailRows('File details', links, goTo));
	if(wrong && order !== undefined) {
		panel.append(Dom.element(
			'div',
			'nbpanel-acts',
			Dom.button('nbact', 'Add a main.R', 'add a main.R that sources the files in this order (ctrl+z takes it back)', fix)
		));
	}
	host.replaceChildren(toggle, panel);
	host.hidden = false;
}

/** The cell decorations of a notebook, each code cell runnable with `run`. */
export function notebookCells(name: string, run: CellRunner, menu: CellMenu): Extension {
	const markdown = isMarkdownDocument(name);
	/* A script keeps its `# %%` marks as written; notebooks add and remove cells. */
	const editable = markdown || /\.ipynb\.r$/i.test(name);
	const { runs, shown, took, ran, fixpoint } = cellRunning(name, markdown, run);

	return [
		ViewPlugin.define(() => {
			if(cellFactsOf !== name) {
				cellFacts = [];
			}
			return {};
		}),
		shown,
		paneWidth,
		focusedCell,
		cellFolding(markdown),
		editable ? cellDragging(markdown) : [],
		notebookStatus(markdown, runs, ran, fixpoint, () => recordedNotebooks.has(name) && !took.size),
		SessionFile.of(isRSession(name, '')),
		SweaveFile.of(isSweave(name)),
		editable ? inserters(markdown) : [],
		NotebookRun.of((view, fresh) => {
			const cells = cellsOf(view.state, markdown);
			return cells.some(c => c.kind === 'code') || inlineOf(view.state, markdown).length > 0 ? runs(view, cells, cells, fresh) : undefined;
		}),
		ViewPlugin.fromClass(class {
			decorations: DecorationSet;
			constructor(view: EditorView) {
				this.decorations = decorate(view, markdown, editable, runs, menu, took, ran);
			}
			update(update: ViewUpdate) {
				if(update.docChanged || update.transactions.some(tr => tr.effects.some(e => e.is(outputsChanged) || e.is(hoverCell) || e.is(pinCell)))) {
					this.decorations = decorate(update.view, markdown, editable, runs, menu, took, ran);
				}
			}
		}, { decorations: plugin => plugin.decorations }),
		Prec.high(keymap.of([{
			key: 'Shift-Enter',
			run(view) {
				const line = view.state.doc.lineAt(view.state.selection.main.head).number;
				const cells = cellsOf(view.state, markdown);
				const cell = cells.find(c => c.kind === 'code' && (c.head ?? c.from) <= line && line <= (c.tail ?? c.to));
				if(cell === undefined) {
					return markdown || cells.length > 0;
				}
				void runs(view, [cell], cells);
				return true;
			}
		}])),
		cellLook
	];
}

const cellLook = EditorView.theme({
	/* see-through, or the selection drawn beneath the lines would vanish */
	'.cm-cell': {
		backgroundColor: 'color-mix(in srgb, var(--accent) 5%, transparent)',
		boxShadow:       'inset 3px 0 0 color-mix(in srgb, var(--accent) 55%, transparent)'
	},
	'.cm-cell-text': {
		backgroundColor: 'color-mix(in srgb, var(--panel) 70%, transparent)',
		boxShadow:       'inset 3px 0 0 color-mix(in srgb, var(--muted) 40%, transparent)',
		lineHeight:      '1.65',
		/* indented, not padded: the selection would draw every line with the padding of one */
		textIndent:      '.5rem'
	},
	'.cm-cell-text.cm-cell-head':                                    { opacity: '.55', lineHeight: '1.4' },
	'.cm-cell-text.cm-cell-end':                                     { paddingBottom: '.35rem' },
	'.cm-cell-meta':                                                 { backgroundColor: 'color-mix(in srgb, var(--sunk) 85%, transparent)', boxShadow: 'inset 3px 0 0 var(--border)' },
	'.cm-session-out':                                               { backgroundColor: 'transparent', boxShadow: 'inset 3px 0 0 transparent', color: 'var(--muted)', fontStyle: 'italic' },
	'.cm-cell-off':                                                  { backgroundColor: 'transparent', boxShadow: 'inset 3px 0 0 var(--border)', opacity: '.6' },
	'.cm-cell-head':                                                 { borderTop: '1px solid var(--border)', fontSize: '.85em' },
	'.cm-cell-tail':                                                 { fontSize: '.85em' },
	'.cm-cell-end':                                                  { borderBottom: '1px solid var(--border)' },
	'.cm-cell-tools':                                                { float: 'right', display: 'inline-flex', alignItems: 'center', gap: '.5rem', margin: '.1rem .5rem 0 .75rem', position: 'sticky', right: '.5rem', flexWrap: 'wrap', justifyContent: 'flex-end', maxWidth: 'calc(var(--cm-pane, 100vw) - 3.5rem)' },
	'.cm-foldGutter .cm-gutterElement':                              { display: 'flex', alignItems: 'center', justifyContent: 'center' },
	'.cm-foldGutter .cm-gutterElement span':                         { fontSize: 0, display: 'inline-block', width: '.26rem', height: '.26rem', borderRight: '1.2px solid var(--muted)', borderBottom: '1.2px solid var(--muted)', transform: 'translateY(-1px) rotate(45deg)', opacity: 0, transition: 'opacity .12s', cursor: 'pointer' },
	'.cm-foldGutter .cm-gutterElement span[title^="Unfold"]':        { transform: 'rotate(-45deg)', opacity: 1 },
	'.cm-gutters:hover .cm-foldGutter .cm-gutterElement span':       { opacity: .8 },
	'.cm-foldPlaceholder':                                           { border: '1px solid var(--border)', background: 'var(--sunk)', color: 'var(--muted)', borderRadius: '3px', padding: '0 .35rem', margin: '0 .3rem' },
	'.cm-cell-grip':                                                 { cursor: 'grab', padding: '0 .2rem', userSelect: 'none' },
	'.cm-cell-drop-above':                                           { boxShadow: 'inset 0 3px 0 #0072b2' },
	'.cm-cell-drop-below':                                           { boxShadow: 'inset 0 -3px 0 #0072b2' },
	'.cm-cell-dragged':                                              { opacity: .35 },
	'.cm-cell-edit':                                                 { display: 'inline-flex', gap: '.25rem', visibility: 'hidden', padding: '0 .3rem', borderRadius: '4px', backgroundColor: 'color-mix(in srgb, var(--panel) 80%, transparent)', backdropFilter: 'blur(6px)' },
	'.cm-cell-head:hover .cm-cell-edit, .cm-cell-edit:focus-within': { visibility: 'visible' },
	/* Zero-height row: no text moves; a thin band offers to add a cell on hover. */
	'.cm-cell-insert':                                               { position: 'relative', height: '0', zIndex: '1' },
	'.cm-cell-insert-hit':                                           { position: 'absolute', left: '0', right: '0', top: '-.3rem', height: '.6rem', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '.4rem' },
	'.cm-cell-insert-hit::before':                                   {
		content:    '""', position:   'absolute', left:       '0', right:      '0', top:        '50%', borderTop:  '1px solid var(--accent)',
		opacity:    '0', transition: 'opacity .18s ease-out'
	},
	'.cm-cell-insert-hit .cm-cell-add':                                                      { position: 'relative', opacity: '0', transform: 'scale(.6)', transition: 'opacity .18s ease-out, transform .18s cubic-bezier(.2, .8, .3, 1.2)' },
	'.cm-cell-insert-hit:hover::before, .cm-cell-insert-hit:focus-within::before':           { opacity: '.5' },
	'.cm-cell-insert-hit:hover .cm-cell-add, .cm-cell-insert-hit:focus-within .cm-cell-add': { opacity: '1', transform: 'scale(1)' },
	'@media (prefers-reduced-motion: reduce)':                                               { '.cm-cell-insert-hit .cm-cell-add, .cm-cell-insert-hit::before': { transition: 'none' } },
	'.cm-cell-remove':                                                                       { display: 'inline-flex', alignItems: 'center', cursor: 'pointer', color: 'var(--muted)', background: 'none', border: 'none', padding: '0 .15rem' },
	'.cm-cell-remove svg':                                                                   { width: '.7rem', height: '.7rem', fill: 'currentColor' },
	'.cm-cell-add':                                                                          {
		lineHeight:   '1.5', cursor:       'pointer', color:        'var(--muted)',
		background:   'var(--panel)', border:       '1px solid var(--border)', borderRadius: '1rem', padding:      '0 .45rem'
	},
	'.cm-cell-add:hover':                                             { color: 'var(--accent)', borderColor: 'var(--accent)' },
	'.cm-cell-remove:hover':                                          { color: '#d55e00' },
	'.cm-cell-hovered':                                               { boxShadow: 'inset 5px 0 #0072b2' },
	'.cm-cell-reads':                                                 { boxShadow: 'inset 5px 0 #56b4e9' },
	'.cm-cell-affects':                                               { boxShadow: 'inset 5px 0 #e69f00' },
	'.cm-cell-outdated':                                              { opacity: '.5' },
	'.cm-name-read':                                                  { background: 'color-mix(in srgb, var(--name-color) 28%, transparent)', borderRadius: '2px', outline: '1px solid var(--name-color)' },
	'.cm-name-bound, .cm-name-provided':                              { background: 'color-mix(in srgb, var(--name-color) 40%, transparent)', borderRadius: '2px', outline: '2px solid var(--name-color)' },
	'.cm-name-affected':                                              { background: 'color-mix(in srgb, var(--name-color) 22%, transparent)', borderRadius: '2px', outline: '1px dashed var(--name-color)' },
	'.cm-cell-ok, .cm-cell-warn, .cm-cell-rerun':                     { display: 'inline-flex', cursor: 'pointer', borderRadius: '50%', padding: '1px' },
	'.cm-cell-pinned':                                                { outline: '2px solid #0072b2', background: 'color-mix(in srgb, #0072b2 18%, transparent)' },
	/* the page colors the check and the warning, which show in the status as well */
	'.cm-cell-rerun svg':                                             { width: '.95rem', height: '.95rem', fill: 'currentColor' },
	'.cm-cell-rerun':                                                 { color: '#cc79a7', cursor: 'help' },
	'.cm-cell-status, .cm-cell-took, .cm-cell-skipped, .cm-cell-add': { fontFamily: 'system-ui, sans-serif', fontSize: '.68rem' },
	'.cm-cell-status':                                                { color: 'var(--muted)', border: '1px solid var(--border)', borderRadius: '3px', padding: '0 4px', cursor: 'help' },
	'.cm-cell-issue':                                                 { color: '#d55e00', borderColor: '#d55e00' },
	/* dark text on the orange in either theme, the muted status color is unreadable there */
	'.cm-cell-stale':                                                 { color: '#000', background: '#e69f00', borderColor: '#e69f00', fontWeight: '600' },
	'.cm-inline-value':                                               { marginLeft: '.3rem', padding: '0 .3rem', borderRadius: '4px', fontFamily: 'var(--mono, monospace)', fontSize: '.85em', whiteSpace: 'pre', cursor: 'help', backgroundColor: 'color-mix(in srgb, var(--chip) 14%, transparent)', boxShadow: 'inset 0 0 0 1px color-mix(in srgb, var(--chip) 45%, transparent)', color: 'var(--fg)', '--chip': 'var(--muted)' },
	'.cm-inline-value::before':                                       { content: '"\\2192 "', color: 'var(--chip)' },
	'.cm-inline-num':                                                 { '--chip': '#0072b2' },
	'.cm-inline-str':                                                 { '--chip': '#009e73' },
	'.cm-inline-lgl':                                                 { '--chip': '#cc79a7' },
	'.cm-inline-null':                                                { color: 'var(--muted)', fontStyle: 'italic' },
	'.cm-inline-error':                                               { '--chip': '#d55e00', color: '#d55e00' },
	'.cm-inline-warned':                                              { boxShadow: 'inset 0 0 0 1px color-mix(in srgb, var(--chip) 45%, transparent), inset 0 -2px 0 #e69f00' },
	'.cm-cell-next':                                                  { display: 'inline-flex', flexWrap: 'wrap', alignItems: 'center', gap: '.25rem', fontFamily: 'system-ui, sans-serif', fontSize: '.68rem', minWidth: '0', cursor: 'help', '--next': 'var(--muted)' },
	'.cm-cell-next svg':                                              { width: '.9rem', height: '.9rem', flex: 'none', color: 'var(--next)' },
	'.cm-cell-next-label':                                            { fontWeight: '700', color: 'var(--next)', textTransform: 'uppercase', letterSpacing: '.04em' },
	'.cm-cell-next-note':                                             { fontFamily: 'system-ui, sans-serif', fontSize: '.68rem', color: 'var(--muted)', whiteSpace: 'normal', overflowWrap: 'anywhere', padding: '.1rem .75rem .1rem 1rem', borderLeft: '2px solid var(--next)' },
	'.cm-cell-next-safe':                                             { '--next': '#267c68' },
	'.cm-cell-next-blocked':                                          { '--next': '#b8284e' },
	'.cm-cell-next-strands':                                          { '--next': '#cc9600' },
	'.cm-cell-next-ran':                                              { '--next': '#6b7280' },
	':root[data-theme="dark"] .cm-cell-next-safe':                    { '--next': '#3fc9a5' },
	':root[data-theme="dark"] .cm-cell-next-blocked':                 { '--next': '#f0708f' },
	':root[data-theme="dark"] .cm-cell-next-strands':                 { '--next': '#f0b429' },
	':root[data-theme="dark"] .cm-cell-next-ran':                     { '--next': '#9aa3af' },
	'.cm-cell-took':                                                  { color: 'var(--muted)', fontVariantNumeric: 'tabular-nums' },
	'.cm-cell-skipped':                                               { fontStyle: 'italic', color: 'var(--muted)', padding: '0 .4rem', border: '1px dashed var(--border)', borderRadius: '1rem' },
	'.cm-cell-note, .cm-cell-head[data-note]::after':                 {
		fontFamily:    'system-ui, sans-serif',
		fontSize:      '.7rem',
		color:         'var(--muted)',
		letterSpacing: '.04em',
		textTransform: 'uppercase'
	},
	'.cm-cell-head[data-note]::after': { content: 'attr(data-note)', float: 'right', marginRight: '.5rem' },
	'.cm-cell-label':                  { fontFamily: 'system-ui, sans-serif', fontSize: '.72rem', fontWeight: '600', letterSpacing: '.05em', textTransform: 'uppercase', color: 'var(--muted)' },
	'.cm-cell-split':                  { position: 'relative', display: 'inline-flex' },
	'.cm-cell-run, .cm-cell-more':     {
		display:       'inline-flex',
		alignItems:    'center',
		gap:           '.35rem',
		cursor:        'pointer',
		lineHeight:    '1.3',
		fontFamily:    'system-ui, sans-serif',
		fontSize:      '.7rem',
		fontWeight:    '650',
		letterSpacing: '.03em',
		color:         'var(--accent-fg)',
		background:    'var(--accent)',
		border:        '0'
	},
	'.cm-cell-run':          { padding: '.05rem .55rem .05rem .6rem', borderRadius: '1rem 0 0 1rem' },
	'.cm-cell-more':         { padding: '.05rem .4rem', borderRadius: '0 1rem 1rem 0', borderLeft: '1px solid color-mix(in srgb, var(--accent-fg) 35%, var(--accent))' },
	'.cm-cell-more::before': {
		content:    '""', width:      '.45rem', height:     '.45rem', background: 'currentColor',
		clipPath:   'polygon(10% 30%, 50% 72%, 90% 30%, 100% 42%, 50% 92%, 0% 42%)'
	},
	'.cm-cell-run .runicon':                   { width: '.65rem', height: '.65rem' },
	'.cm-cell-run:hover, .cm-cell-more:hover': { background: 'color-mix(in srgb, var(--accent) 88%, var(--fg))' },
	'.cm-cell-output':                         {
		/* no margin: the editor measures a block by its box */
		position:       'relative', boxSizing:      'border-box', width:          '100%', padding:        '.4rem 1.8rem .4rem .8rem',
		borderLeft:     '3px solid color-mix(in srgb, var(--accent) 45%, transparent)', borderBottom:   '.4rem solid transparent',
		backgroundClip: 'padding-box', background:     'var(--panel)', fontSize:       '.82rem', maxHeight:      '32rem', overflow:       'auto'
	},
	/* a cell that printed nothing has no box */
	'.cm-cell-output:has(.cm-cell-output-body:empty)': { display: 'none' },
	'.cm-cell-output:has(.differs)':                   { borderLeftColor: '#d55e00' },
	'.cm-cell-output[data-runs]::before':              { content: '"run " attr(data-runs) " times"', float: 'right', marginRight: '.6rem', color: 'var(--muted)', fontSize: '.75rem' },
	'.cm-cell-output:has(.cm-output-verified)':        { padding: '.15rem 1.8rem .15rem .8rem', borderBottomWidth: '.25rem' },
	'.cm-output-verified':                             { color: 'var(--muted)', fontFamily: 'system-ui, sans-serif', fontSize: '.75rem' },
	'.cm-output-recorded':                             { display: 'block', maxWidth: '100%', margin: '.3rem 0', borderRadius: '.3rem', filter: 'var(--plot-filter, none)' },
	'.cm-output-differs':                              { color: '#d55e00', fontFamily: 'system-ui, sans-serif', fontWeight: '700', marginBottom: '.3rem' },
	'.cm-output-label':                                { color: 'var(--muted)', fontFamily: 'system-ui, sans-serif', fontSize: '.7rem', textTransform: 'uppercase', letterSpacing: '.04em' },
	'.cm-output-side + .cm-output-side':               { marginTop: '.3rem', paddingTop: '.3rem', borderTop: '1px dashed var(--border)' },
	'.cm-cell-output-body > div':                      { whiteSpace: 'pre-wrap' },
	'.cm-cell-output-body > .note':                    { color: 'var(--muted)' },
	'.cm-cell-output-body > .meta':                    { fontFamily: 'system-ui, sans-serif', fontStyle: 'italic' },
	'.cm-cell-output-body > .bad':                     { color: '#d55e00' },
	/* no wider than the output, or the code scrolls sideways */
	'.cm-cell-output-body canvas':                     { display: 'block', margin: '.3rem 0', borderRadius: '.3rem', filter: 'var(--plot-filter, none)' },
	'.cm-cell-output-x':                               {
		position: 'absolute', top: '.2rem', right: '.3rem', border: 'none', background: 'none', color: 'var(--muted)', cursor: 'pointer', font: 'inherit', fontSize: '.75rem'
	},
	'.cm-cell-output-x:hover':                     { color: 'var(--accent)' },
	'.cm-prose, .cm-cell-text:not(.cm-cell-head)': { fontFamily: 'system-ui, -apple-system, "Segoe UI", sans-serif' }
});

function notebookAsScript(json: string): string {
	const { cells } = JSON.parse(json) as Partial<INotebookContent>;
	if(!Array.isArray(cells)) {
		throw new Error('not a Jupyter notebook, it has no cells');
	}
	return cells.map(cell => {
		const source = (typeof cell.source === 'string' ? cell.source : cell.source.join('')).replace(/\n$/, '');
		if(cell.cell_type === 'code') {
			return `# %%\n${source}`;
		}
		const text = source.split(LineBreak).map(line => line === '' ? '#' : `# ${line}`).join('\n');
		return `# %% [${cell.cell_type === 'markdown' ? 'markdown' : 'raw'}]\n${text}`;
	}).join('\n\n') + '\n';
}
