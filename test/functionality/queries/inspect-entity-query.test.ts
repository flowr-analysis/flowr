import { assert, describe, test } from 'vitest';
import { withTreeSitter } from '../_helper/shell';
import { label } from '../_helper/label';
import { runQuery } from '../_helper/query';
import { type Entity, type InspectEntityQuery, showFacetValue } from '../../../src/queries/catalog/inspect-entity-query/inspect-entity-query-format';

/** An entity as the tests write it down: the values as {@link showFacetValue} shows them, and only what the case names. */
interface Shown {
	readonly kind:      string
	readonly name?:     string
	readonly marks?:    readonly string[]
	readonly facets?:   Readonly<Record<string, readonly string[]>>
	readonly labels?:   readonly string[]
	readonly scales?:   readonly string[]
	readonly panels?:   number
	readonly comments?: readonly string[]
	readonly device?:   string
	readonly file?:     string
}

function shown(e: Entity, want: Shown): Shown {
	const all: Required<Shown> = {
		kind:     e.kind,
		name:     e.name as string,
		marks:    e.marks,
		facets:   Object.fromEntries(Object.entries(e.facets).map(([f, vs]) => [f, vs.map(showFacetValue)])),
		labels:   (e.labels ?? []).map(l => [l.text, l.x, l.y].filter(v => v !== undefined).map(showFacetValue).join(' ')),
		scales:   (e.scales ?? []).map(s => `${s.function}:${s.continuous ? 'continuous' : 'discrete'}`),
		panels:   e.panels?.length ?? 0,
		comments: e.comments ?? [],
		device:   e.device?.function as string,
		file:     e.file as string
	};
	return Object.fromEntries(Object.keys(want).map(k => [k, all[k as keyof Shown]])) as unknown as Shown;
}

describe('Inspect Entity Query', withTreeSitter(parser => {
	function entities(name: string, code: string, expected: readonly Shown[], query: Omit<InspectEntityQuery, 'type'> = {}) {
		test(label(name, ['name-normal'], ['other']), async() => {
			const { result } = await runQuery<'inspect-entity'>(parser, code, { type: 'inspect-entity', ...query });
			assert.deepStrictEqual(result.entities.map((e, i) => shown(e, expected[i] ?? { kind: e.kind })), expected, JSON.stringify(result.entities));
		});
	}

	describe('base graphics', () => {
		entities('title and axis labels', 'plot(1:10, main = "T", xlab = "x", ylab = "y")',
			[{ kind: 'plot', marks: ['draws-points'], facets: { title: ['"T"'], 'x-label': ['"x"'], 'y-label': ['"y"'] } }]);
		entities('the type decides the marks', 'plot(1:10, type = "b")', [{ kind: 'plot', marks: ['draws-points', 'draws-lines'] }]);
		entities('addons add marks, title and legend', 'plot(1:10)\nlines(1:10)\ntitle(main = "T")\nlegend("topright", legend = c("a", "b"))',
			[{ kind: 'plot', marks: ['draws-points', 'draws-lines'], facets: { title: ['"T"'], 'legend-position': ['"topright"'], legend: ['["a","b"]'] } }]);
		entities('the side of an axis decides the axis of its ticks', 'plot(1:10, axes = FALSE)\naxis(1, at = c(1, 5))\naxis(2, labels = c("lo", "hi"), at = 1:2)',
			[{ kind: 'plot', facets: { side: ['1', '2'], 'x-ticks': ['[1,5]'], 'y-tick-labels': ['["lo","hi"]'], 'y-ticks': ['[1,2]'] } }]);
		entities('text is a free label at its position', 'plot(1:10)\ntext(2, 3, "peak")', [{ kind: 'plot', labels: ['"peak" 2 3'] }]);
		entities('limits and colors', 'barplot(c(1, 2), xlim = c(0, 3), col = "red", names.arg = c("a", "b"))',
			[{ kind: 'plot', marks: ['draws-bars'], facets: { 'x-limits': ['[0,3]'], color: ['"red"'], 'x-tick-labels': ['["a","b"]'] } }]);
		entities('an unknown value is shown by its code', 'f <- function() "x"\nplot(1, main = paste("A", f()))', [{ kind: 'plot', facets: { title: ['<paste("A", f())>'] } }]);
		entities('a value flows through a variable', 't <- "T"\nhist(rnorm(5), main = t)', [{ kind: 'plot', marks: ['draws-distribution'], facets: { title: ['"T"'] } }]);
		entities('the comment above and the device', '# Figure 1\npdf("a.pdf")\nplot(1)\ndev.off()',
			[{ kind: 'plot', comments: [], device: 'pdf', file: 'a.pdf' }]);
		entities('the comment right above the plot', 'pdf("a.pdf")\n# Figure 1\nplot(1)\ndev.off()', [{ kind: 'plot', comments: ['Figure 1'] }]);
	});

	describe('ggplot2', () => {
		const lib = 'library(ggplot2)\n';
		entities('aesthetics, labels and limits', `${lib}p <- ggplot(mtcars, aes(wt, mpg, colour = cyl)) + geom_point() + labs(title = "T", x = "w", caption = "c", alt = "a") + xlim(0, 5)`,
			[{ kind: 'plot', name: 'p', marks: ['draws-points'], facets: { x: ['~<wt>'], y: ['~<mpg>'], color: ['~<cyl>'], title: ['"T"'], 'x-label': ['"w"'], caption: ['"c"'], alt: ['"a"'], 'x-limits': ['0', '5'] } }]);
		entities('several layers combine', `${lib}ggplot(df) + geom_col(aes(x, y)) + geom_line(aes(x, y), colour = "red")`,
			[{ kind: 'plot', marks: ['draws-bars', 'draws-lines'] }]);
		entities('scales', `${lib}ggplot(df) + geom_point() + scale_x_log10("Mass", breaks = c(1, 10)) + scale_fill_manual(values = c("red"))`,
			[{ kind: 'plot', scales: ['scale_x_log10:continuous', 'scale_fill_manual:discrete'], facets: { 'x-label': ['"Mass"'], 'x-ticks': ['[1,10]'] } }]);
		entities('free labels by annotate', `${lib}ggplot(df) + geom_point() + annotate("text", x = 1, y = 2, label = "here")`,
			[{ kind: 'plot', labels: ['"here" 1 2'] }]);
		entities('ggtitle positionally', `${lib}ggplot(df) + ggtitle("T", "S")`, [{ kind: 'plot', facets: { title: ['"T"'], subtitle: ['"S"'] } }]);
		entities('arranging plots makes a composite', `${lib}library(ggpubr)\na <- ggplot(df) + geom_point()\nb <- ggplot(df) + geom_line()\nggarrange(a, b, labels = c("A", "B"), ncol = 2)`,
			[{ kind: 'plot', name: 'a' }, { kind: 'plot', name: 'b' }, { kind: 'composite', panels: 2, facets: { 'panel-label': ['["A","B"]'], panels: ['2'] } }]);
	});

	describe('tables', () => {
		entities('kable caption and column names', 'library(knitr)\nkable(df, caption = "Results", col.names = c("a", "b"))',
			[{ kind: 'table', facets: { caption: ['"Results"'], 'column-labels': ['["a","b"]'] } }]);
		entities('gt operators add to the table', 'library(gt)\nt <- gt(df)\nt <- tab_header(t, title = "T", subtitle = "S")\ndf |> gt() |> tab_source_note("src")',
			[{ kind: 'table', name: 't', facets: { title: ['"T"'], subtitle: ['"S"'] } }, { kind: 'table', facets: { note: ['"src"'] } }]);
	});

	describe('searching', () => {
		const code = 'plot(1, main = "Speed")\nhist(2, main = "Weight")\nlibrary(knitr)\nx <- kable(df, caption = "Speed table")';
		entities('by title', code, [{ kind: 'plot', facets: { title: ['"Speed"'] } }], { match: { title: '^speed' } });
		entities('by any text', code, [{ kind: 'plot' }, { kind: 'table' }], { match: { any: 'speed' } });
		entities('by kind', code, [{ kind: 'table' }], { kinds: ['table' as never] });
		entities('by name', code, [{ kind: 'table', name: 'x' }], { name: '^x$' });
		entities('by criterion', code, [{ kind: 'plot', facets: { title: ['"Weight"'] } }], { filter: ['2@hist'] });
		entities('only some facets', 'plot(1, main = "T", xlab = "x")', [{ kind: 'plot', facets: { 'x-label': ['"x"'] } }], { facets: ['x-label' as never] });
	});
}));
