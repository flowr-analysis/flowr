import { type NotebookTestCell, NotebookText } from '../_helper/notebook';
import { AuditCases } from '../_helper/notebook-audit-cases';
import { assert, describe, test } from 'vitest';
import { withTreeSitter } from '../_helper/shell';
import { analyze } from '../_helper/analyzer';
import { FlowrInlineTextFile } from '../../../src/project/context/flowr-file';
import { analyzeNotebook } from '../../../src/notebook/cell-order';
import { workingOrders } from '../../../src/notebook/order-search';
import { expFn, fakeSigDb } from '../_helper/sigdb';
import { CellRunner } from '../../../src/project/plugins/file-plugins/files/cell-runner';

/** a cell starting with `#|` has the rest of its chunk header on that line */
const chunkOf = (cell: string): NotebookTestCell => {
	const [head, ...code] = cell.split('\n');
	return cell.startsWith('#|') ? { options: head.slice(2).replace(/^,\s*/, ''), code: code.join('\n') } : cell;
};
const rmd = (cells: readonly string[]) => NotebookText.rmd(cells.map(chunkOf), 'text');
const parse = (orders: string) => {
	const [full = '', ends = ''] = orders.split('/').map(s => s.trim());
	return { orders: full.split(' ').filter(o => o !== '').sort(), deadEnds: ends.split(' ').filter(o => o !== '').sort() };
};
/* the functions the notebooks call from packages, as the signature database of flowR knows them */
const SigDb = fakeSigDb({
	MASS:     [expFn('fractions')],
	dplyr:    ['filter', 'select', 'mutate', 'count', 'n', 'as_tibble', 'tibble', '%>%'].map(f => expFn(f)),
	magrittr: ['%>%', '%<>%'].map(f => expFn(f)),
	tidyr:    [expFn('pivot_wider')],
	ggplot2:  ['ggplot', 'aes', 'geom_point', 'geom_smooth', 'theme_set', 'theme_minimal'].map(f => expFn(f))
});
const Modes = { console: CellRunner.Session, knit: CellRunner.Knitr } as const;

describe('Notebook cell orders of the audit notebooks against R', withTreeSitter(parser => {
	for(const c of AuditCases) {
		describe(c.name, () => {
			for(const [mode, runner] of Object.entries(Modes) as [keyof typeof Modes, CellRunner][]) {
				const truth = parse(c[mode] ?? c.console);
				const pinned = c.imprecise?.[mode];
				test(`${mode}: the orders and dead ends are ${pinned === undefined ? 'those of R' : `more than those of R, as ${c.imprecise?.why}`}`, async() => {
					const files = [new FlowrInlineTextFile('nb.Rmd', rmd(c.cells)), ...Object.entries(c.files ?? {}).map(([f, t]) => new FlowrInlineTextFile(f, t))];
					const facts = await analyzeNotebook(await analyze(parser, { request: 'file', content: 'nb.Rmd' }, { files, sigDb: SigDb }), undefined, runner);
					const all = workingOrders(facts, true).toArray().map(o => o.join(''));
					const [orders, deadEnds] = [all.filter(o => o.length === facts.length).sort(), all.filter(o => o.length < facts.length).sort()];
					assert.includeMembers(orders, truth.orders, 'an order that runs in R is missing');
					assert.isTrue(truth.deadEnds.every(d => all.some(o => o.startsWith(d))), 'a dead end that runs in R is missing');
					assert.deepStrictEqual({ orders, deadEnds }, pinned === undefined ? truth : parse(pinned));
				});
			}
		});
	}
}));
