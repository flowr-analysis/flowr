import { type LintingResult, LintingResultCertainty, type LintingRule, LintingRuleCertainty, type LintQuickFix, prettyPrintAt } from '../linter-format';
import { LintingRuleTag } from '../linter-tags';
import { Q } from '../../search/flowr-search-builder';
import type { MergeableRecord } from '../../util/objects';
import { SourceLocation, SourceRange } from '../../util/range';
import { analyzeNotebook, type CellFacts, type CellIndex, CellResource, checkOrder, describeSymbol, firstWorkingOrder, HazardKind, notebookCells, orderHazards, reorderCells } from '../../notebook/cell-order';

/** the rule has nothing to configure */
export type NotebookCellOrderConfig = MergeableRecord;

export interface NotebookCellOrderResult extends LintingResult {
	/** the name the cell reads before any cell above binds it */
	readonly name:       string
	/** what the name stands for: a variable, a package the called function comes from, a file, or global state */
	readonly resource:   CellResource
	/** the reading cell */
	readonly cell:       CellIndex
	/** the cells that bind it */
	readonly providers:  readonly CellIndex[]
	/** the lines the code of {@link NotebookCellOrderResult#providers} starts at, which say the cells whatever counts them */
	readonly providedAt: readonly number[]
	/** set if the cell runs top to bottom, but what it computes depends on how often and in which order cells ran */
	readonly hazard?:    HazardKind
}

/** Puts the cells into the first order in which all of them run, as one change of the text between the first and the last cell that moves. */
function reorder(rows: readonly string[], facts: readonly CellFacts[], file: string | undefined): LintQuickFix[] | undefined {
	const order = firstWorkingOrder(facts);
	const change = order === undefined ? undefined : reorderCells(rows, facts, order);
	return change === undefined || order === undefined ? undefined : [{
		type:        'replace',
		description: `Reorder the cells to run top to bottom (as ${order.map(i => `the cell at line ${facts[i].cell.from}`).join(', ')})`,
		loc:         SourceLocation.from(SourceRange.from(change.from, 1, change.to, Math.max(1, (rows[change.to - 1] ?? '').length)), file),
		replacement: change.text
	}];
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
		const file = data.inspectContext().files.getAllFiles().find(f => notebookCells(f).length > 0);
		const rows = (file !== undefined && 'rawText' in file && typeof file.rawText === 'function' ? file.rawText() : file?.content().toString() ?? '').split(/\r?\n/);
		const ast = await data.normalize();
		const fix = reorder(rows, facts, file?.path());
		const hazards = orderHazards(facts).map(({ kind, cell, need, providers }) => ({
			certainty:  LintingResultCertainty.Uncertain,
			involvedId: need.id,
			loc:        SourceLocation.fromNode(ast.idMap.get(need.id)),
			name:       need.name,
			resource:   need.resource,
			cell,
			providers,
			providedAt: providers.map(p => facts[p].cell.from),
			hazard:     kind
		}));
		const results: NotebookCellOrderResult[] = checkOrder(facts, facts.map((_, i) => i)).flatMap(({ cell, missing }) => missing.map(need => {
			const loc = SourceLocation.fromNode(ast.idMap.get(need.id));
			return {
				certainty:  need.soft ? LintingResultCertainty.Uncertain : LintingResultCertainty.Certain,
				involvedId: need.id,
				loc,
				name:       need.name,
				resource:   need.resource,
				cell,
				providers:  need.providers,
				providedAt: need.providers.map(p => facts[p].cell.from),
				/* only cells with fences or markers can be moved as text, a transcript or the json of a notebook cannot */
				quickFix:   fix,
			};
		}));
		return { results: [...results, ...hazards], '.meta': {} };
	},
	prettyPrint: prettyPrintAt(r => r.resource === CellResource.File || r.resource === CellResource.State ? describeSymbol(r) : `\`${r.name}\``, r => {
		const at = `the cell at line ${r.providedAt.join(' or ')}`;
		if(r.hazard === HazardKind.Accumulates) {
			return `is changed based on its old value. Running the cell twice gives a different result (run ${at} first).`;
		} else if(r.hazard === HazardKind.Draws) {
			return `gets drawn on twice if the cell runs twice, as it adds to what ${at} plots.`;
		} else if(r.hazard === HazardKind.Competes) {
			return `is set by the cells at lines ${r.providedAt.join(' and ')}. The cell gets whichever ran last.`;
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
		description:   'Finds notebook cells that read what only a cell further down provides, so the notebook fails or behaves differently when run top to bottom, and offers to move the providing cell up. It also notes cells whose result depends on reruns: one that reads and rebinds a name (`x <- x + 1`) and one reading a name several cells bind anew.',
		defaultConfig: () => ({})
	}
} as const satisfies LintingRule<NotebookCellOrderResult, MergeableRecord, NotebookCellOrderConfig>;
