/** the code without its comments and the blanks around and within its lines, so that a comment or an indentation is no change of what it does */
export function codeKey(code: string): string {
	return code.split('\n').map(line => {
		let quote: string | undefined;
		let out = '';
		for(let i = 0; i < line.length; i++) {
			const c = line[i];
			if(quote !== undefined) {
				/* what a string holds is code that counts: its blanks stay */
				out += c;
				if(c === '\\' && i + 1 < line.length) {
					out += line[++i];
				} else if(c === quote) {
					quote = undefined;
				}
			} else if(c === '#') {
				break;
			} else if(c === ' ' || c === '\t') {
				out += out.endsWith(' ') ? '' : ' ';
			} else {
				quote = c === '"' || c === '\'' || c === '`' ? c : undefined;
				out += c;
			}
		}
		return out.trim();
	}).filter(line => line !== '').join('\n');
}

/**
 * The index of the code that a run belongs to among the `texts` of the cells: the cell at the place of the run if it still
 * holds the code of the run (so identical cells keep their own runs), else the first cell with that code wherever it moved
 * to, else the cell at its place if there is one.
 */
export function placeOfRun(texts: readonly string[], run: { readonly cell: number, readonly code: string }): number | undefined {
	const key = codeKey(run.code);
	if(run.cell >= 0 && run.cell < texts.length && codeKey(texts[run.cell]) === key) {
		return run.cell;
	}
	const moved = texts.findIndex(t => codeKey(t) === key);
	return moved >= 0 ? moved : run.cell >= 0 && run.cell < texts.length ? run.cell : undefined;
}

/**
 * The cells whose code differs from what they last ran, `now` holding the code of each cell by its index. A comment or a change
 * of the blanks is no edit, and neither is an edit that was undone, as the code is then the one that ran.
 */
export function editedCells(runs: readonly { readonly at: number, readonly code: string }[], now: ReadonlyMap<number, string>): Set<number> {
	const last = new Map(runs.map(r => [r.at, r.code]));
	return new Set([...last].filter(([i, c]) => codeKey(c) !== codeKey(now.get(i) ?? '')).map(([i]) => i));
}
