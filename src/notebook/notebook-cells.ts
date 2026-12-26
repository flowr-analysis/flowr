import type { InlineCellGrouping } from '../config';
import type { DependencyInfo } from '../queries/catalog/dependencies-query/dependencies-query-format';
import { CellRunner } from '../project/plugins/file-plugins/files/cell-runner';
import { uniqueArray } from '../util/collections/arrays';
import { relativeTo } from '../util/files';
import { type CodeBlock, type CodeBlockOptions, ErrorTolerantValues, FlowrRMarkdownFile, NonExecutableEvalValues, cellOptionLines, continuesAfterError, globalChunkOptions, isExecutableCell, optionReads } from '../project/plugins/file-plugins/files/flowr-rmarkdown-file';
import { FlowrSweaveFile } from '../project/plugins/file-plugins/files/flowr-sweave-file';
import { FlowrRSessionFile } from '../project/plugins/file-plugins/files/flowr-rsession-file';
import { parseRSession } from '../project/plugins/file-plugins/files/r-session';
import { FlowrJupyterFile, jupyterCells } from '../project/plugins/file-plugins/files/flowr-jupyter-file';
import type { FlowrFileProvider } from '../project/context/flowr-file';
import type { FlowrAnalysisProvider, ReadonlyFlowrAnalysisProvider } from '../project/flowr-analyzer';
import { executeDependenciesQuery } from '../queries/catalog/dependencies-query/dependencies-query-executor';
import type { CellDependencies, NotebookCell } from './cell-facts-model';
import { ChunkOptions } from './cell-states';

export const lineCount = (code: string) => code.replace(/\n$/, '').split('\n').length;

/** a cell whose code starts in the line after the fence `head` and is closed by a fence after it */
export function fenced(head: number, code: string, runner: CellRunner, sets?: readonly string[]): NotebookCell {
	const to = head + lineCount(code);
	const cell: NotebookCell = { head, from: head + 1, to, tail: to + 1, runner };
	return sets === undefined || sets.length === 0 ? cell : { ...cell, sets };
}

/** the label of a chunk, the first option of its header without a value (`{r setup, echo = FALSE}`) or the option `label` */
export function chunkLabel(block: CodeBlock): string | undefined {
	const named = block.options.get('label');
	/* as xfun's `quote_label`: the options after the engine, an unquoted label runs to the last comma before the first `=` (`{{id}}-a`, `sim_(0,1,1)`) */
	const params = /^\{[a-zA-Z0-9_]+(.*)\}\s*$/s.exec(block.header.trim())?.[1].replace(/^[\s,]+|[\s,]+$/g, '') ?? '';
	const first = /^(["'])(.*?)\1\s*(?:,|$)/s.exec(params)?.[2] ?? /^([^'"][^=]*)(?:,|\s*$)/s.exec(params)?.[1];
	const label = (named ?? first)?.trim().replace(/^(["'])(.*)\1$/, '$2');
	return label === undefined || label === '' ? undefined : label;
}

/** the chunk options knitr evaluates after the chunk ran, its default `eval.after` */
export const EvalAfter: ReadonlySet<string> = new Set(['fig.cap', 'fig.scap', 'fig.alt']);

/** whether knitr may not evaluate the chunk: its `eval` option reads a variable or has a value that is neither plainly true nor false */
function mayNotEvaluate(block: CodeBlock, reads: ReadonlyMap<string, readonly string[]>): boolean {
	const evaluates = block.options.get('eval');
	return reads.has('eval') || evaluates !== undefined && !ErrorTolerantValues.has(evaluates) && !NonExecutableEvalValues.has(evaluates);
}

/** a knitted chunk, with what its options read */
export function chunk(block: CodeBlock, runner: CellRunner, defaults: CodeBlockOptions, given: readonly string[]): NotebookCell {
	const reads = optionReads(block.header);
	const after = uniqueArray([...reads].filter(([o]) => EvalAfter.has(o)).flatMap(([, names]) => names));
	EvalAfter.forEach(o => reads.delete(o));
	const sets = Object.keys(ChunkOptions).filter(o => block.options.has(o));
	const reading = uniqueArray([...reads.values()].flat());
	return {
		...fenced(block.startpos.line - 1, block.code, runner, sets),
		...given.length > 0 ? { given } : {},
		...continuesAfterError(block, defaults) ? { tolerant: true } as const : {},
		...reading.length > 0 ? { reads: reading } : {},
		...after.length > 0 ? { readsAfter: after } : {},
		...mayNotEvaluate(block, reads) ? { maybe: true } as const : {}
	};
}

/**
 * The code cells of a notebook: the chunks of R Markdown, Quarto, and Sweave, the code cells of a Jupyter notebook,
 * the commands of an R console transcript, or the `# %%` cells of a script. A file that has none is no notebook.
 */
export function notebookCells(file: FlowrFileProvider | undefined, inlineCells: InlineCellGrouping = 'block'): NotebookCell[] {
	if(file instanceof FlowrRMarkdownFile) {
		const defaults = globalChunkOptions(file.rmd.options);
		/* rmarkdown (and quarto, which knits through it) binds `params` before the first chunk if the yaml header declares them, and only then */
		const params = (file.rmd.options as { params?: unknown }).params;
		const given = params === undefined || params === null ? [] : ['params'];
		const text = Map.groupBy(file.rmd.inline.map(i => i.line), line => inlineCells === 'line' ? line : file.rmd.blocks.filter(b => b.startpos.line < line).length);
		const inline = [...text.values()].map(lines => ({
			from:   lines[0],
			to:     lines[lines.length - 1],
			inline: true,
			...given.length > 0 ? { given } : {}
		} as const));
		/* knitr stops at a label two chunks with code share, before it runs any chunk (also chunks it does not evaluate count); an empty chunk reuses the code of its label */
		const labels = file.rmd.blocks.map(b => b.code.split('\n').slice(cellOptionLines(b.code).length).join('\n').trim() === '' ? undefined : chunkLabel(b));
		const twice = new Set(labels.filter((l, i) => l !== undefined && labels.indexOf(l) !== i));
		return [...file.rmd.blocks.filter(b => b.code !== '' && isExecutableCell(b, defaults)).map(b => {
			const label = chunkLabel(b);
			const cell = chunk(b, file.runner, defaults, given);
			return label !== undefined && twice.has(label) ? { ...cell, duplicate: label } : cell;
		}), ...inline].sort((a, b) => a.from - b.from);
	}
	if(file instanceof FlowrSweaveFile) {
		return file.rnw.blocks.flatMap(b => {
			const runs = b.type === 'content' && b.options.eval !== false && b.content !== '';
			return runs ? [fenced(b.startLine, b.content, file.runner)] : [];
		});
	}
	if(file instanceof FlowrRSessionFile) {
		return parseRSession(file.rawText()).flatMap(s => {
			const hasCode = s.kind === 'input' && s.lines.some(l => l.trim() !== '');
			return hasCode ? [{ from: s.firstLine, to: s.firstLine + s.lines.length - 1 }] : [];
		});
	}
	if(file instanceof FlowrJupyterFile) {
		let line = 1;
		return jupyterCells(file.rawText()).flatMap(([code, source]) => {
			const from = line;
			line += source.split('\n').length;
			return code && source.trim() !== '' ? [{ from, to: line - 1, runner: file.runner }] : [];
		});
	}
	return scriptCells(file?.content().toString() ?? '');
}

/** The `# %%` cells of a script, a `# %% [markdown]` cell holding text. */
export function scriptCells(text: string): NotebookCell[] {
	const rows = text.split(/\r?\n/);
	const heads = rows.flatMap((row, at) => /^#\s?%%/.test(row) ? [at + 1] : []);
	return heads.flatMap((head, i) => {
		let to = (heads[i + 1] ?? rows.length + 1) - 1;
		while(to > head && rows[to - 1].trim() === '') {
			to--;
		}
		return /\[markdown\]/i.test(rows[head - 1]) ? [] : [{ head, from: head + 1, to }];
	});
}

/** The cell as `runner` runs it, whatever runs it by its format: a session or Jupyter does not evaluate the chunk options of knitr (`eval = cran`) and runs each cell one asks it to, and binds no `params` as rmarkdown does. A cell that goes on after an error (`error = TRUE`) still does, as flowR reads its code as wrapped in `tryCatch`, which only promises more orders. */
export function runAs(cell: NotebookCell, runner: CellRunner): NotebookCell {
	if(runner === CellRunner.Knitr) {
		return { ...cell, runner };
	}
	const { sets: _s, reads: _r, readsAfter: _a, maybe: _m, given: _g, duplicate: _d, ...rest } = cell;
	return { ...rest, runner };
}

/** the library, read and source dependencies of the analysis */
export async function cellDependencies(analyzer: FlowrAnalysisProvider): Promise<CellDependencies> {
	const deps = await executeDependenciesQuery({ analyzer }, [{ type: 'dependencies', enabledCategories: ['library', 'read', 'source', 'write'] }]);
	return { libraries: deps.library ?? [], reads: deps.read ?? [], sources: deps.source ?? [], writes: deps.write ?? [] };
}

/** Whether a file another file of the project sources names `path`, so it runs as part of that file. */
export const sourcedFile = (path: string, sources: readonly DependencyInfo[]) => sources.some(s => {
	return typeof s.value === 'string' && s.value !== '' && (path === s.value || path.endsWith(`/${s.value}`) || path.endsWith(`\\${s.value}`));
});

/** the text of a file as written, the raw text of a notebook rather than the R code flowR reads from it */
function textOf(file: FlowrFileProvider | undefined): string {
	if(file === undefined) {
		return '';
	}
	return 'rawText' in file && typeof file.rawText === 'function' ? String(file.rawText()) : file.content().toString();
}

/**
 * The files of a project as the units that run one after another, in flowR's loading order: each script or notebook as
 * one cell of all its lines, but not a file another file sources, as it runs as part of that file. A notebook is one unit
 * as a whole, as running a cell, then a whole file, and then another cell is no order anyone means.
 */
export async function projectFiles(analyzer: FlowrAnalysisProvider, everyFile = false): Promise<NotebookCell[]> {
	const files = analyzer.inspectContext().files;
	const sources = everyFile ? [] : (await cellDependencies(analyzer)).sources ?? [];
	return files.loadingOrder.getLoadingOrder().flatMap(r => {
		const file = r.request === 'file' ? files.getFileByPath(r.content) : undefined;
		if(r.request !== 'file' || sourcedFile(r.content, sources)) {
			return [];
		}
		return [{ from: 1, to: Math.max(1, lineCount(textOf(file))), file: r.content }];
	});
}

/** The names of files that run a project as a whole, as `main.R` or a makefile, which say in which order the other files run. */
export const EntryFile = /(^|[\\/])(main|run|run_all|runall|make|_targets)\.R$|(^|[\\/])(Makefile|DESCRIPTION)$/i;

/**
 * The file that says in which order the files of a project run, if the project has one: a file named like an entry
 * (`main.R`, `_targets.R`, a makefile, a package's `DESCRIPTION`) in the root of the project, or an order flowR knows for sure, else `undefined`.
 * An entry deeper down (a package in a subfolder) runs only its own part of the project.
 */
export function projectEntry(analyzer: ReadonlyFlowrAnalysisProvider): string | undefined {
	const files = analyzer.inspectContext().files;
	const root = files.root();
	const inRoot = (path: string) => !/[\\/]/.test(root === undefined ? path : relativeTo(root, path));
	const entry = files.getAllFiles().map(f => f.path()).find(p => EntryFile.test(p) && inRoot(p));
	if(entry !== undefined) {
		return entry;
	}
	return files.loadingOrder.currentKnownOrder() === undefined ? undefined : 'the known loading order';
}

/**
 * Helper object for the cells of a notebook (or the files of a project run as cells): where they are in the text,
 * how they run, and what the analysis depends on.
 * @helper project
 */
export const Notebook = {
	name:         'Notebook',
	cells:        notebookCells,
	scriptCells,
	runAs,
	dependencies: cellDependencies,
	projectFiles,
	projectEntry,
	sourcedFile,
	chunkLabel
} as const;
