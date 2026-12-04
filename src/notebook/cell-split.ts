import type { ReadonlyFlowrAnalysisProvider } from '../project/flowr-analyzer';
import { type Line, SourceRange } from '../util/range';
import { analyzeNotebook } from './cell-order';
import type { CellFacts, CellFactsOptions, CellIndex, NotebookCell } from './cell-facts-model';
import { checkOrder, runsFrom, sessionsAlong } from './cell-session';
import { firstWorkingOrder } from './order-search';

/** Moving the statement on lines `from` to `to` out of the cell `cell` into a cell of its own just above the cell `before`, or at the end if it is `undefined`. */
export interface CellSplit {
	readonly cell:    CellIndex
	readonly from:    Line
	readonly to:      Line
	readonly before?: CellIndex
}

/**
 * For a notebook whose cells need each other in a cycle, so that no order of them runs: the simplest change that breaks the
 * cycle, moving one top-level statement out of its cell into a cell of its own between two others, the first place checked
 * to make the notebook run top to bottom. `undefined` if some order of the cells runs already, or no such move does, or the
 * search took longer than `seconds` (it analyzes each statement on its own and tries each place for each of them).
 */
export async function splitForCycle(analyzer: ReadonlyFlowrAnalysisProvider, seconds = Infinity, options: CellFactsOptions = {}): Promise<CellSplit | undefined> {
	const end = Date.now() + seconds * 1000;
	const facts = await analyzeNotebook(analyzer, undefined, undefined, options);
	const cycle = new Set(cellsInCycle(facts));
	/* the search and the analysis of each statement stay within the time given, as the query that asks keeps to it */
	if(facts.length < 2 || cycle.size === 0 || firstWorkingOrder(facts, undefined, undefined, undefined, seconds) !== undefined || Date.now() > end) {
		return undefined;
	}
	const { ast } = await analyzer.normalize();
	const statements = ast.files.flatMap(f => f.root.children)
		.flatMap(n => {
			const range = SourceRange.fromNode(n);
			const cell = range === undefined ? -1 : facts.findIndex(f => range[0] >= f.cell.from && range[0] <= f.cell.to);
			return range === undefined || cell < 0 ? [] : [{ cell, unit: { from: range[0], to: range[2], file: facts[cell].cell.file } satisfies NotebookCell }];
		})
		.sort((a, b) => a.unit.from - b.unit.from);
	const units = await analyzeNotebook(analyzer, statements.map(s => s.unit), undefined, options);
	if(Date.now() > end) {
		return undefined;
	}
	const inDocument = statements.map((_, i) => i);
	const firstFailure = checkOrder(units, inDocument).find(f => f.missing.some(m => !m.soft))?.at ?? statements.length;
	// each order tried runs the statements of the document up to the moved one or its new place, whichever comes first,
	// and no statement before the first failure of the document fails: so it goes on from the session there
	const along = sessionsAlong(units, inDocument.slice(0, firstFailure));
	const impossible = facts.flatMap(f => f.needs.filter(n => n.anyOf.length === 0 && !n.soft).map(n => SourceRange.getStartLine(n.range) ?? -1));
	for(const [s, { cell, unit }] of statements.entries()) {
		if(!cycle.has(cell) || impossible.some(line => line < unit.from || line > unit.to)) {
			continue;
		}
		for(const before of [...facts.keys(), undefined]) {
			if(Date.now() > end) {
				return undefined;
			}
			const at = before === undefined ? statements.length : statements.findIndex(t => t.cell === before);
			if(Math.min(s, at) > firstFailure) {
				continue;
			}
			const order = [...inDocument.slice(0, at).filter(i => i !== s), s, ...inDocument.slice(at).filter(i => i !== s)];
			// a cell without statements has no place (-1); the order is then tried from the start, as before
			const from = Math.max(0, Math.min(s, at));
			if(runsFrom(units, order, from, along[from])) {
				return { cell, from: unit.from, to: unit.to, before };
			}
		}
	}
	return undefined;
}

/** The lines of `rows` that `next` changes, as one replacement of the lines `from` to `to` by `text`. */
function changeOf(rows: readonly string[], next: readonly string[]): { readonly from: number, readonly to: number, readonly text: string } {
	let head = 0;
	while(head < rows.length && head < next.length && rows[head] === next[head]) {
		head++;
	}
	let tail = 0;
	while(tail < rows.length - head && tail < next.length - head && rows[rows.length - 1 - tail] === next[next.length - 1 - tail]) {
		tail++;
	}
	return { from: head + 1, to: rows.length - tail, text: next.slice(head, next.length - tail).join('\n') };
}

/**
 * The text change that carries out `split` on the notebook `rows`: the statement leaves its cell and becomes a cell of its own,
 * fenced as its cell is (without the label and options of that cell). `undefined` for cells without fences or markers.
 */
export function applySplit(rows: readonly string[], facts: readonly CellFacts[], split: CellSplit): { readonly from: number, readonly to: number, readonly text: string } | undefined {
	const cell = facts[split.cell].cell;
	if(cell.head === undefined) {
		return undefined;
	}
	const fence = [
		rows[cell.head - 1].replace(/\{\s*r\b[^}]*\}/, '{r}'),
		...rows.slice(split.from - 1, split.to),
		...cell.tail === undefined ? [] : [rows[cell.tail - 1]]
	];
	const target = split.before === undefined ? undefined : facts[split.before].cell;
	const at = target === undefined ? rows.length : (target.head ?? target.from) - 1;
	const next = [...rows.slice(0, at), ...fence, '', ...rows.slice(at)];
	const shift = at < split.from ? fence.length + 1 : 0;
	next.splice(split.from - 1 + shift, split.to - split.from + 1);
	return changeOf(rows, next);
}

/** The cells that need themselves through others, so that no order of the cells runs them: each in the order of the notebook. */
export function cellsInCycle(facts: readonly CellFacts[]): CellIndex[] {
	const next = facts.map(f => f.needs.filter(n => !n.soft).flatMap(n => n.providers));
	return facts.flatMap((_, start) => {
		const seen = new Set<CellIndex>();
		for(const todo = [...next[start]]; todo.length > 0;) {
			const at = todo.pop() as CellIndex;
			if(!seen.has(at)) {
				seen.add(at);
				todo.push(...next[at]);
			}
		}
		return seen.has(start) ? [start] : [];
	});
}
