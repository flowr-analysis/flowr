import { type LintingResult, LintingResultCertainty, type LintingRule, LintingRuleCertainty, prettyPrintAt } from '../linter-format';
import { LintingRuleTag } from '../linter-tags';
import { Q } from '../../search/flowr-search-builder';
import type { MergeableRecord } from '../../util/objects';
import { SourceLocation, SourceRange } from '../../util/range';
import { analyzeProject, checkOrder, describeNeed, firstWorkingOrder, projectEntry } from '../../notebook/cell-order';
import { uniqueArray } from '../../util/collections/arrays';

/** the rule has nothing to configure */
export type ProjectEntryPointConfig = MergeableRecord;

export interface ProjectEntryPointResult extends LintingResult {
	/** the files of the project that depend on each other, in an order they run in if there is one, else in the loading order */
	readonly files: readonly string[]
	/** whether {@link ProjectEntryPointResult#files} is an order in which the files run */
	readonly runs:  boolean
	/** what the files read of each other, as `b.R reads x from a.R` */
	readonly reads: readonly string[]
	/** a `main.R` that sources the files in that order */
	readonly entry: string
}

const baseName = (path: string) => path.split(/[\\/]/).pop() ?? path;

/**
 * Flags a project whose scripts read what other scripts define, but which has no file that runs them in an order that
 * works (a `main.R`, a makefile, `_targets.R`, or a package), and suggests a `main.R` that sources them in one.
 * The files are the units here, as the cells of a notebook are for `notebook-cell-order`: a notebook counts as one file,
 * and a file another file sources runs as part of it.
 */
export const PROJECT_ENTRY_POINT = {
	createSearch:        () => Q.from([]),
	processSearchResult: async(_elements, _config, data) => {
		const facts = await analyzeProject(data);
		const hard = facts.flatMap(f => f.needs.filter(n => !n.soft));
		if(hard.length === 0 || projectEntry(data) !== undefined) {
			return { results: [], '.meta': {} };
		}
		const ast = await data.normalize();
		const order = firstWorkingOrder(facts);
		const path = (i: number) => facts[i].cell.file ?? `${i + 1}`;
		const files = (order ?? facts.map((_, i) => i)).map(path);
		const entry = files.map(f => `source("${baseName(f)}")`).join('\n') + '\n';
		const reads = facts.flatMap((f, i) => {
			const needs = f.needs.filter(n => !n.soft);
			return needs.length === 0 ? [] : [`${baseName(path(i))} reads ${uniqueArray(needs.map(describeNeed)).join(', ')} from ${uniqueArray(needs.flatMap(n => n.providers)).map(p => baseName(path(p))).join(', ')}`];
		});
		/* the finding stands at the first read that fails in the loading order, else at the first read of another file */
		const at = checkOrder(facts, facts.map((_, i) => i)).flatMap(f => f.missing.filter(m => !m.soft))[0] ?? hard[0];
		return { results: [{
			certainty:  order === undefined ? LintingResultCertainty.Certain : LintingResultCertainty.Uncertain,
			involvedId: at.id,
			loc:        SourceLocation.fromNode(ast.idMap.get(at.id)),
			files,
			runs:       order !== undefined,
			reads,
			entry,
			/* the fix writes the main.R next to the first of the files */
			quickFix:   order === undefined ? undefined : [{
				type:        'replace',
				description: `Add a main.R that sources ${files.map(baseName).join(', ')}`,
				loc:         SourceLocation.from(SourceRange.from(1, 1, 1, 0), files[0].replace(/[^\\/]*$/, 'main.R')),
				replacement: entry
			}]
		}], '.meta': {} };
	},
	prettyPrint: prettyPrintAt(r => `${r.files.length} files`, r => r.runs
		? `depend on each other (${r.reads.join('; ')}), but no entry file says in which order they run: add a main.R that sources ${r.files.map(baseName).join(', ')}.`
		: `depend on each other (${r.reads.join('; ')}) in a cycle, so no order of the files runs them all.`),
	info: {
		name:          'Project Entry Point',
		tags:          [LintingRuleTag.Reproducibility, LintingRuleTag.Smell, LintingRuleTag.QuickFix],
		certainty:     LintingRuleCertainty.BestEffort,
		description:   'Finds projects whose scripts read what other scripts define but that have no entry file (such as a main.R, a makefile, or _targets.R) that runs them in an order that works, and suggests a main.R that sources them in one.',
		defaultConfig: () => ({})
	}
} as const satisfies LintingRule<ProjectEntryPointResult, MergeableRecord, ProjectEntryPointConfig>;
