import type { ReadonlyFlowrAnalysisProvider } from '../project/flowr-analyzer';
import { type Line, SourceRange } from '../util/range';
import { analyzeNotebook, type CellFacts, type CellIndex, checkOrder, firstWorkingOrder, type NotebookCell } from './cell-order';

/** Moving the statement on lines `from` to `to` out of the cell `cell` into a cell of its own just above the cell `before`, or at the end if it is `undefined`. */
export interface CellSplit {
	readonly cell:    CellIndex
	readonly from:    Line
	readonly to:      Line
	readonly before?: CellIndex
}

const runs = (facts: readonly CellFacts[], order: readonly number[]) => checkOrder(facts, order).every(f => f.missing.every(m => m.soft));

/**
 * For a notebook whose cells need each other in a cycle, so that no order of them runs: the simplest change that breaks the
 * cycle, moving one top-level statement out of its cell into a cell of its own between two others, the first place checked
 * to make the notebook run top to bottom. `undefined` if some order of the cells runs already, or no such move does.
 */
export async function splitForCycle(analyzer: ReadonlyFlowrAnalysisProvider): Promise<CellSplit | undefined> {
	const facts = await analyzeNotebook(analyzer);
	/* a notebook that fails for want of what no cell provides fails wherever its statements go, and only moving a statement of a cell in the cycle breaks it */
	const cycle = new Set(cellsInCycle(facts));
	if(facts.length < 2 || cycle.size === 0 || firstWorkingOrder(facts) !== undefined) {
		return undefined;
	}
	/* each top-level statement as a cell of its own, in the order of the notebook; those of one cell share its session */
	const { ast } = await analyzer.normalize();
	const statements = ast.files.flatMap(f => f.root.children)
		.flatMap(n => {
			const range = SourceRange.fromNode(n);
			const cell = range === undefined ? -1 : facts.findIndex(f => range[0] >= f.cell.from && range[0] <= f.cell.to);
			return range === undefined || cell < 0 ? [] : [{ cell, unit: { from: range[0], to: range[2], file: facts[cell].cell.file } satisfies NotebookCell }];
		})
		.sort((a, b) => a.unit.from - b.unit.from);
	const units = await analyzeNotebook(analyzer, statements.map(s => s.unit));
	const inDocument = statements.map((_, i) => i);
	/* the statements before both the one moved and its new place run as before, so the first of them that fails, fails after any move behind it */
	const firstFailure = checkOrder(units, inDocument).find(f => f.missing.some(m => !m.soft))?.at ?? statements.length;
	/* a cell lacking what it removes before (`rm(e); e <- e + 1`) fails as long as the statement reading it stays in it */
	const impossible = facts.flatMap(f => f.needs.filter(n => n.anyOf.length === 0 && !n.soft).map(n => SourceRange.getStartLine(n.range) ?? -1));
	for(const [s, { cell, unit }] of statements.entries()) {
		if(!cycle.has(cell) || impossible.some(line => line < unit.from || line > unit.to)) {
			continue;
		}
		/* the statement runs just above the first statement of the cell `before` (or at the end), the rest as they are, those of its own cell too */
		for(const before of [...facts.keys(), undefined]) {
			const at = before === undefined ? statements.length : statements.findIndex(t => t.cell === before);
			if(Math.min(s, at) > firstFailure) {
				continue;
			}
			const order = [...inDocument.slice(0, at).filter(i => i !== s), s, ...inDocument.slice(at).filter(i => i !== s)];
			if(runs(units, order)) {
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
	const fence = [rows[cell.head - 1].replace(/\{\s*r\b[^}]*\}/, '{r}'), ...rows.slice(split.from - 1, split.to), ...cell.tail === undefined ? [] : [rows[cell.tail - 1]]];
	const target = split.before === undefined ? undefined : facts[split.before].cell;
	const at = target === undefined ? rows.length : (target.head ?? target.from) - 1;
	/* the new cell first, as it comes before or after the lines it leaves, then the statement out of its cell */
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
