/** A code cell of a notebook: its code, or its code with the options of its chunk header (`echo = FALSE`). */
export type NotebookTestCell = string | { readonly options: string, readonly code: string };

const codeOf = (cell: NotebookTestCell) => typeof cell === 'string' ? cell : cell.code;
const optionsOf = (cell: NotebookTestCell) => typeof cell === 'string' || cell.options === '' ? '' : `, ${cell.options}`;
/** the cells joined by the text `between`, or by a single line break if there is none */
const joined = (chunks: readonly string[], between: string) => chunks.join(between === '' ? '\n' : `\n${between}\n\n`);
const sweave = (cells: readonly NotebookTestCell[], between: string) => `\\begin{document}\n${joined(cells.map(c => `<<${optionsOf(c).slice(2)}>>=\n${codeOf(c)}\n@\n`), between)}\\end{document}\n`;

/**
 * Builds the text of a notebook holding the given cells in each format a test may want, with `between` as the text between cells.
 * @example
 * ```ts
 * NotebookText.rmd(['x <- 1', { options: 'eval = FALSE', code: 'rm(x)' }]);
 * ```
 */
export const NotebookText = {
	/** R Markdown and Quarto: fenced chunks */
	rmd(this: void, cells: readonly NotebookTestCell[], between = 'Some text'): string {
		return joined(cells.map(c => `\`\`\`{r${optionsOf(c)}}\n${codeOf(c)}\n\`\`\`\n`), between);
	},
	/** Sweave, run by Sweave itself */
	rnw(this: void, cells: readonly NotebookTestCell[], between = 'Some text'): string {
		return sweave(cells, between);
	},
	/** Sweave run by knitr */
	knitrRnw(this: void, cells: readonly NotebookTestCell[], between = 'Some text'): string {
		return `%\\VignetteEngine{knitr::knitr}\n${sweave(cells, between)}`;
	},
	/** a script of `# %%` cells, run in one session */
	script(this: void, cells: readonly NotebookTestCell[]): string {
		return cells.map(c => `# %%\n${codeOf(c)}`).join('\n');
	}
} as const;

/** The notebook formats with the file and the text each holds the cells in. */
export const NotebookFormats = {
	rmd:         ['nb.Rmd', NotebookText.rmd],
	qmd:         ['nb.qmd', NotebookText.rmd],
	script:      ['nb.R', NotebookText.script],
	sweave:      ['nb.Rnw', NotebookText.rnw],
	knitrSweave: ['nb.Rnw', NotebookText.knitrRnw]
} as const;
export type NotebookFormat = keyof typeof NotebookFormats;
