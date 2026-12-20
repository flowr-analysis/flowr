import { type LintingResult, LintingResultCertainty, type LintingRule, LintingRuleCertainty, type LintQuickFix, prettyPrintAt } from '../linter-format';
import { LintingRuleTag } from '../linter-tags';
import { Q } from '../../search/flowr-search-builder';
import type { MergeableRecord } from '../../util/objects';
import { SourceLocation, SourceRange } from '../../util/range';
import { applySplit, splitForCycle } from '../../notebook/cell-split';
import { analyzeNotebook } from '../../notebook/cell-order';
import { type CellFacts, type CellIndex, CellResource } from '../../notebook/cell-facts-model';
import { describeSymbol } from '../../notebook/cell-texts';
import { checkOrder } from '../../notebook/cell-session';
import { notebookCells } from '../../notebook/notebook-cells';
import { reorderCells } from '../../notebook/reorder-cells';

/** the rule has nothing to configure */
export type NotebookCellOrderConfig = MergeableRecord;

export interface NotebookCellOrderResult extends LintingResult {
	/** the name the cell reads before any cell above binds it */
	readonly name:           string
	/** what the name stands for: a variable, a package the called function comes from, a file, or global state */
	readonly resource:       CellResource
	/** the reading cell */
	readonly cell:           CellIndex
	/** the cells that bind it */
	readonly providers:      readonly CellIndex[]
	/** the lines the code of {@link NotebookCellOrderResult#providers} starts at, which say the cells whatever counts them */
	readonly providedAt:     readonly number[]
	/** whether a cell above that binds it fails itself when the notebook runs top to bottom, so it never binds it */
	readonly providerFails?: boolean
}

/** A change of the lines `from` to `to` to `text` as a quick fix. */
const replaceLines = (rows: readonly string[], change: { readonly from: number, readonly to: number, readonly text: string }, description: string, file: string | undefined): LintQuickFix => ({
	type:        'replace',
	description,
	loc:         SourceLocation.from(SourceRange.from(change.from, 1, change.to, Math.max(1, (rows[change.to - 1] ?? '').length)), file),
	replacement: change.text
});

/**
 * The fixes to choose from: moving the cells so that the notebook runs top to bottom, the text between them staying or moving along with the cell below it.
 * Cells that need each other in a cycle no order mends, so then one statement moves out of its cell into one of its own.
 */
async function reorder(rows: readonly string[], facts: readonly CellFacts[], file: string | undefined, analyzer: Parameters<typeof splitForCycle>[0]): Promise<LintQuickFix[]> {
	const moves = ([[false, 'Reorder the cells to run top to bottom'], [true, 'Reorder the cells with the text above each']] as const).flatMap(([withText, description]) => {
		const change = reorderCells(rows, facts, withText);
		return change === undefined ? [] : [replaceLines(rows, change, description, file)];
	});
	if(moves.length > 0) {
		return moves;
	}
	const split = await splitForCycle(analyzer);
	const change = split === undefined ? undefined : applySplit(rows, facts, split);
	return change === undefined || split === undefined ? [] : [replaceLines(rows, change,
		`The cells need each other: move lines ${split.from} to ${split.to} into a cell of their own ${split.before === undefined ? 'at the end' : `above the cell at line ${facts[split.before].cell.from}`}`, file)];
}

/**
 * Flags reads of a notebook cell that only work if a cell further down ran before, so the notebook does not run top to bottom,
 * and offers to move that cell up. Reads of global state, like an option another cell sets, are only uncertain findings,
 * as the cell runs either way, but does something else.
 */
export const NOTEBOOK_CELL_ORDER = {
	createSearch:        () => Q.from([]),
	processSearchResult: async(_elements, _config, data) => {
		const facts = await analyzeNotebook(data);
		const files = data.inspectContext().files;
		const file = files.getAllFiles().find(f => notebookCells(f).length > 0);
		/* the text of the notebook, from its file, or the code itself when it is given as text */
		const text = file === undefined ? files.loadingOrder.getUnorderedRequests().find(r => r.request === 'text')?.content
			: 'rawText' in file && typeof file.rawText === 'function' ? String(file.rawText()) : file.content().toString();
		const rows = (text ?? '').split(/\r?\n/);
		const ast = await data.normalize();
		const fix = await reorder(rows, facts, file?.path(), data);
		const failures = checkOrder(facts, facts.map((_, i) => i));
		const fails = new Set(failures.filter(f => f.missing.some(m => !m.soft)).map(f => f.cell));
		const results: NotebookCellOrderResult[] = failures.flatMap(({ cell, missing }) => missing.map(need => {
			const loc = SourceLocation.fromNode(ast.idMap.get(need.id));
			return {
				certainty:     need.soft ? LintingResultCertainty.Uncertain : LintingResultCertainty.Certain,
				involvedId:    need.id,
				loc,
				name:          need.name,
				resource:      need.resource,
				cell,
				providers:     need.providers,
				providedAt:    need.providers.map(p => facts[p].cell.from),
				providerFails: need.providers.some(p => p < cell && fails.has(p)),
				/* only cells with fences or markers can be moved as text, a transcript or the json of a notebook cannot */
				/* each fix is a single edit, the reorders are alternatives to one another */
				quickFix:      fix.length > 0 ? fix.slice(0, 1) : undefined,
				alternatives:  fix.length > 1 ? fix.slice(1).map(f => [f]) : undefined
			};
		}));
		return { results, '.meta': {} };
	},
	prettyPrint: prettyPrintAt(r => r.resource === CellResource.File || r.resource === CellResource.State ? describeSymbol(r) : `\`${r.name}\``, r => {
		const at = `the cell at line ${r.providedAt.join(' or ')}`;
		if(r.providers.length === 0) {
			return 'is drawn on, but each cell starts with a new plot when the notebook is knitted, so this fails.';
		}
		/* every cell binding it is above, so it is not the order of these two that fails, but what happens in between */
		if(r.providers.every(p => p < r.cell)) {
			return r.providerFails ? `comes from ${at}, but that cell fails itself, so the notebook fails when run top to bottom.`
				: `comes from ${at}, but is removed again before this cell, so the notebook fails when run top to bottom.`;
		}
		switch(r.resource) {
			case CellResource.Package: return `comes from a package that only ${at} loads, so the notebook fails when run top to bottom.`;
			case CellResource.File:    return `is read before ${at} writes it, so the notebook fails on a fresh checkout.`;
			case CellResource.State:   return `is used before ${at} sets it, so the result depends on the order.`;
			default:                   return `is used before ${at} defines it, so the notebook fails when run top to bottom.`;
		}
	}),
	info: {
		name:          'Notebook Cell Order',
		tags:          [LintingRuleTag.Reproducibility, LintingRuleTag.Bug, LintingRuleTag.QuickFix],
		certainty:     LintingRuleCertainty.BestEffort,
		description:   'Finds notebook cells that read what only a cell further down provides, so the notebook fails or behaves differently when run top to bottom, and offers to move the providing cell up.',
		defaultConfig: () => ({}),
		version:       '1.0.0'
	}
} as const satisfies LintingRule<NotebookCellOrderResult, MergeableRecord, NotebookCellOrderConfig>;
