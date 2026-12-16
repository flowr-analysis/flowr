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
	/** the facets set by the code, see {@link Shown.defaults} for those R takes by default */
	readonly facets?:   Readonly<Record<string, readonly string[]>>
	readonly defaults?: Readonly<Record<string, readonly string[]>>
	readonly layers?:   readonly string[]
	readonly data?:     readonly string[]
	readonly columns?:  readonly string[]
	readonly labels?:   readonly string[]
	readonly scales?:   readonly string[]
	readonly panels?:   number
	readonly comments?: readonly string[]
	readonly device?:   string
	readonly file?:     string
	/** whether the version extends another one */
	readonly extends?:  boolean
	/** whether a statement shows it */
	readonly shown?:    boolean
}

function shown(e: Entity, want: Shown): Shown {
	const facets = (byDefault: boolean) => Object.fromEntries(Object.entries(e.facets)
		.map(([f, vs]) => [f, vs.filter(v => (v.default ?? false) === byDefault).map(showFacetValue)] as const)
		.filter(([, vs]) => vs.length > 0));
	const all: Required<Shown> = {
		kind:     e.kind,
		name:     e.name as string,
		marks:    e.marks,
		facets:   facets(false),
		defaults: facets(true),
		layers:   e.layers.map(l => l.function),
		data:     e.data ?? [],
		columns:  e.columns ?? [],
		labels:   (e.labels ?? []).map(l => [l.text, l.x, l.y].filter(v => v !== undefined).map(showFacetValue).join(' ')),
		scales:   (e.scales ?? []).map(s => `${s.function}:${s.continuous ? 'continuous' : 'discrete'}`),
		panels:   e.panels?.length ?? 0,
		comments: e.comments ?? [],
		device:   e.device?.function as string,
		file:     e.file as string,
		extends:  e.extends !== undefined,
		shown:    e.shown !== undefined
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
			[{ kind: 'plot', marks: ['draws-points'], facets: { x: ['[1,2,3,4,5,6,7,8,9,10]'], title: ['"T"'], 'x-label': ['"x"'], 'y-label': ['"y"'] } }]);
		entities('the type decides the marks', 'plot(1:10, type = "b")', [{ kind: 'plot', marks: ['draws-points', 'draws-lines'] }]);
		entities('addons add marks, title and legend', 'plot(1:10)\nlines(1:10)\ntitle(main = "T")\nlegend("topright", legend = c("a", "b"))',
			[{ kind: 'plot', marks: ['draws-points', 'draws-lines'], facets: { x: ['[1,2,3,4,5,6,7,8,9,10]', '[1,2,3,4,5,6,7,8,9,10]'], title: ['"T"'], 'legend-position': ['"topright"'], legend: ['["a","b"]'] } }]);
		entities('the side of an axis decides the axis of its ticks', 'plot(1:10, axes = FALSE)\naxis(1, at = c(1, 5))\naxis(2, labels = c("lo", "hi"), at = 1:2)',
			[{ kind: 'plot', facets: { x: ['[1,2,3,4,5,6,7,8,9,10]'], side: ['1', '2'], 'x-ticks': ['[1,5]'], 'y-tick-labels': ['["lo","hi"]'], 'y-ticks': ['[1,2]'] } }]);
		entities('text is a free label at its position', 'plot(1:10)\ntext(2, 3, "peak")', [{ kind: 'plot', labels: ['"peak" 2 3'] }]);
		entities('limits and colors', 'barplot(c(1, 2), xlim = c(0, 3), col = "red", names.arg = c("a", "b"))',
			[{ kind: 'plot', marks: ['draws-bars'], facets: { y: ['[1,2]'], 'x-limits': ['[0,3]'], color: ['"red"'], 'x-tick-labels': ['["a","b"]'] } }]);
		entities('an unknown value is shown by its code', 'f <- function() "x"\nplot(1, main = paste("A", f()))', [{ kind: 'plot', facets: { x: ['1'], title: ['<paste("A", f())>'] } }]);
		entities('a value flows through a variable', 't <- "T"\nhist(rnorm(5), main = t)', [{ kind: 'plot', marks: ['draws-distribution'], facets: { x: ['<rnorm(5)>'], title: ['"T"'] } }]);
		entities('the comment above and the device', '# Figure 1\npdf("a.pdf")\nplot(1)\ndev.off()',
			[{ kind: 'plot', comments: [], device: 'pdf', file: 'a.pdf' }]);
		entities('par sets what later plots draw with', 'par(col = "red", pch = 19)\nplot(1:10)',
			[{ kind: 'plot', layers: ['par', 'plot'], facets: { x: ['[1,2,3,4,5,6,7,8,9,10]'], color: ['"red"'], shape: ['19'] }, defaults: { 'plot-type': ['"p" (default)'], size: ['1 (default)'] } }]);
		entities('a value set by a variable, the variable read', 'ttl <- "Cars"\nd <- cars\nplot(d, main = ttl)', [{ kind: 'plot', facets: { x: ['<d>'], title: ['"Cars"'] }, data: ['d', 'ttl'] }]);
		entities('a formal given by a prefix', 'plot(1:10, xla = "X", ma = "T")', [{ kind: 'plot', facets: { x: ['[1,2,3,4,5,6,7,8,9,10]'], 'x-label': ['"X"'], title: ['"T"'] } }]);
		entities('the defaults of a plot', 'plot(1:10)', [{ kind: 'plot', facets: { x: ['[1,2,3,4,5,6,7,8,9,10]'] }, defaults: { 'plot-type': ['"p" (default)'], color: ['"black" (default)'], shape: ['1 (default)'], size: ['1 (default)'] } }]);
		entities('the third argument of plot is its type', 'plot(1:10, 1:10, "l")', [{ kind: 'plot', marks: ['draws-lines'] }]);
		entities('legend takes a text y for its entries', 'plot(1)\nlegend("topright", c("a", "b"))', [{ kind: 'plot', facets: { x: ['1'], 'legend-position': ['"topright"'], legend: ['["a","b"]'] } }]);
		entities('legend at coordinates', 'plot(1)\nlegend(1, 10, c("a", "b"))', [{ kind: 'plot', facets: { x: ['1'], 'legend-position': ['1', '10'], legend: ['["a","b"]'] } }]);
		entities('legend of barplot matches partially', 'barplot(m, legend = c("a", "b"))', [{ kind: 'plot', facets: { y: ['<m>'], legend: ['["a","b"]'] } }]);
		entities('text in the top margin is a subtitle', 'plot(1)\nmtext("S", side = 3)', [{ kind: 'plot', facets: { x: ['1'], subtitle: ['"S"'], side: ['3'] } }]);
		entities('a plot in a function is drawn by each call', 'f <- function(t) plot(1, main = t)\ng <- function(u) f(u)\ng("A")\ng("B")',
			[{ kind: 'plot', facets: { x: ['1'], title: ['"A"'] } }, { kind: 'plot', facets: { x: ['1'], title: ['"B"'] } }]);
		entities('hist is titled by the code of its data', 'x <- rnorm(9)\nhist(x)', [{ kind: 'plot', defaults: { title: ['"Histogram of x" (default)'], 'x-label': ['"x" (default)'] } }]);
		entities('plot labels its axes by the code of x and y', 'plot(a, b^2)', [{ kind: 'plot', defaults: { 'plot-type': ['"p" (default)'], color: ['"black" (default)'], shape: ['1 (default)'], size: ['1 (default)'], 'x-label': ['"a" (default)'], 'y-label': ['"b^2" (default)'] } }]);
		entities('an argument overrides par', 'par(col = "red")\nplot(1, col = "blue")', [{ kind: 'plot', facets: { x: ['1'], color: ['"red" (overridden)', '"blue"'] } }]);
		entities('a later par overrides an earlier one', 'par(col = "red")\npar(col = "green")\nplot(1)', [{ kind: 'plot', facets: { x: ['1'], color: ['"red" (overridden)', '"green"'] } }]);
		entities('a later title draws over an earlier one', 'plot(1, main = "A")\ntitle(main = "B")', [{ kind: 'plot', facets: { x: ['1'], title: ['"A"', '"B"'] } }]);
		entities('a density is plotted as a line', 'plot(density(x))', [{ kind: 'plot', marks: ['draws-lines'], defaults: { color: ['"black" (default)'], 'line-type': ['"solid" (default)'], 'line-width': ['1 (default)'], 'plot-type': ['"l" (default)'], 'y-label': ['"Density" (default)'] } }]);
		entities('par restored by its old value', 'op <- par(col = "red")\nplot(1)\npar(op)\nplot(2)', [
			{ kind: 'plot', facets: { x: ['1'], color: ['"red"'] } }, { kind: 'plot', facets: { x: ['2'], color: ['"red" (overridden)'] }, defaults: { 'plot-type': ['"p" (default)'], color: ['"black" (default)'], shape: ['1 (default)'], size: ['1 (default)'] } }
		]);
		entities('par set inside a function', 'f <- function() par(col = "red")\nf()\nplot(1)', [{ kind: 'plot', facets: { x: ['1'], color: ['"red"'] } }]);
		entities('options draw nothing', 'options(digits = 3)\nplot(1)', [{ kind: 'plot', layers: ['plot'], facets: { x: ['1'] } }]);
		entities('do.call', 'do.call(plot, list(1:10, main = "T"))', [{ kind: 'plot', facets: { x: ['[1,2,3,4,5,6,7,8,9,10]'], title: ['"T"'] } }]);
		entities('with', 'with(df, hist(x, main = "T"))', [{ kind: 'plot', facets: { x: ['<x>'], title: ['"T"'] }, defaults: { 'x-label': ['"x" (default)'] } }]);
		entities('par(mfrow) and layout split the figure, each plot is one entity', 'par(mfrow = c(1, 2))\nplot(1, main = "A")\nplot(2, main = "B")\nlayout(matrix(1:2, 1))\nhist(x)', [
			{ kind: 'plot', facets: { x: ['1'], panels: ['[1,2]'], title: ['"A"'] } }, { kind: 'plot', facets: { x: ['2'], panels: ['[1,2]'], title: ['"B"'] } },
			{ kind: 'plot', facets: { x: ['<x>'], panels: ['[1,2] (overridden)', '<matrix(1:2, 1)>'] } }
		]);
		entities('several plots on one device', 'png("b.png")\nplot(2)\nplot(3)\ndev.off()', [{ kind: 'plot', device: 'png', file: 'b.png' }, { kind: 'plot', device: 'png', file: 'b.png' }]);
		entities('a copy of the device holds its current plot', 'plot(1)\nplot(2)\nlines(1:2)\ndev.copy(png, "a.png")\npoints(1)\ndev.off()', [
			{ kind: 'plot', file: undefined }, { kind: 'plot', layers: ['plot', 'lines', 'points'], device: 'dev.copy', file: 'a.png' }
		]);
		entities('a device printed to a file', 'plot(1)\ndev.copy2pdf(file = "a.pdf")', [{ kind: 'plot', device: 'dev.copy2pdf', file: 'a.pdf' }]);
		entities('an ecdf is plotted as steps', 'plot(ecdf(x))', [{ kind: 'plot', marks: ['draws-lines', 'draws-points'], defaults: { 'x-label': ['"x" (default)'], 'y-label': ['"Fn(x)" (default)'], shape: ['19 (default)'] } }]);
		entities('the comment right above the plot', 'pdf("a.pdf")\n# Figure 1\nplot(1)\ndev.off()', [{ kind: 'plot', comments: ['Figure 1'] }]);
	});

	describe('ggplot2', () => {
		const lib = 'library(ggplot2)\n';
		entities('aesthetics, labels and limits', `${lib}p <- ggplot(mtcars, aes(wt, mpg, colour = cyl)) + geom_point() + labs(title = "T", x = "w", caption = "c", alt = "a") + xlim(0, 5)`,
			[{ kind: 'plot', name: 'p', marks: ['draws-points'], facets: { x: ['~wt'], y: ['~mpg'], color: ['~cyl'], title: ['"T"'], 'x-label': ['"w"'], caption: ['"c"'], alt: ['"a"'], 'x-limits': ['0', '5'] } }]);
		entities('the layers, the data and the columns mapped', `${lib}ggplot(mtcars, aes(wt, mpg)) + geom_point()`,
			[{ kind: 'plot', layers: ['ggplot', 'aes', 'geom_point'], data: ['mtcars'], columns: ['wt', 'mpg'] }]);
		entities('an axis or legend is labeled by what it maps', `${lib}ggplot(mtcars, aes(wt, mpg, colour = factor(cyl))) + geom_point()`,
			[{ kind: 'plot', defaults: { 'x-label': ['"wt" (default)'], 'y-label': ['"mpg" (default)'], 'legend-title': ['"factor(cyl)" (default)'], 'legend-position': ['"right" (default)'], shape: ['19 (default)'], size: ['1.5 (default)'] } }]);
		entities('several layers combine', `${lib}ggplot(df) + geom_col(aes(x, y)) + geom_line(aes(x, y), colour = "red")`,
			[{ kind: 'plot', marks: ['draws-bars', 'draws-lines'] }]);
		entities('scales', `${lib}ggplot(df) + geom_point() + scale_x_log10("Mass", breaks = c(1, 10)) + scale_fill_manual(values = c("red"))`,
			[{ kind: 'plot', scales: ['scale_x_log10:continuous', 'scale_fill_manual:discrete'], facets: { 'x-label': ['"Mass"'], 'x-ticks': ['[1,10]'] } }]);
		entities('free labels by annotate', `${lib}ggplot(df) + geom_point() + annotate("text", x = 1, y = 2, label = "here")`,
			[{ kind: 'plot', labels: ['"here" 1 2'] }]);
		entities('legend titles of every aesthetic', `${lib}ggplot(df) + geom_point() + labs(shape = "S", size = "Z")`, [{ kind: 'plot', facets: { 'legend-title': ['"S"', '"Z"'] } }]);
		entities('the name of a scale positionally', `${lib}ggplot(df) + geom_point() + scale_colour_manual("C", values = 1:2)`, [{ kind: 'plot', facets: { 'legend-title': ['"C"'] } }]);
		entities('the title of a guide', `${lib}ggplot(df) + geom_point() + guides(colour = guide_legend(title = "G"))`, [{ kind: 'plot', facets: { 'legend-title': ['"G"'] } }]);
		entities('stats draw marks', `${lib}ggplot(df) + stat_smooth() + geom_errorbarh()`, [{ kind: 'plot', marks: ['draws-lines'] }]);
		entities('qplot', `${lib}qplot(wt, mpg, data = d, main = "T", xlab = "W")`, [{ kind: 'plot', facets: { title: ['"T"'], 'x-label': ['"W"'] } }]);
		entities('ggpubr', 'library(ggpubr)\nggscatter(d, "a", "b", title = "T")', [{ kind: 'plot', marks: ['draws-points'], facets: { x: ['"a"'], y: ['"b"'], title: ['"T"'] } }]);
		entities('lattice densityplot', 'library(lattice)\ndensityplot(~ x, data = d, main = "T")', [{ kind: 'plot', marks: ['draws-distribution'], facets: { title: ['"T"'] } }]);
		entities('ggtitle positionally', `${lib}ggplot(df) + ggtitle("T", "S")`, [{ kind: 'plot', facets: { title: ['"T"'], subtitle: ['"S"'] } }]);
		entities('a printed plot is drawn on the open device', `${lib}p <- ggplot(df) + geom_point()\npng("a.png")\nprint(p)\ndev.off()`, [{ kind: 'plot', device: 'png', file: 'a.png' }]);
		entities('an echoed plot is drawn on the open device', `${lib}p <- ggplot(df) + geom_point()\npng("a.png")\np\ndev.off()`, [{ kind: 'plot', device: 'png', file: 'a.png' }]);
		const versions = `${lib}q <- ggplot(mtcars, aes(wt, mpg)) + geom_point()\nprint(q)\nq2 <- q + labs(title = "Weight")\n`;
		entities('each place showing a plot shows a version of it', `${versions}q2\nq + geom_smooth()`, [
			{ kind: 'plot', name: 'q', layers: ['ggplot', 'aes', 'geom_point'], facets: { x: ['~wt'], y: ['~mpg'] }, extends: false },
			{ kind: 'plot', name: 'q2', layers: ['ggplot', 'aes', 'geom_point', 'labs'], facets: { x: ['~wt'], y: ['~mpg'], title: ['"Weight"'] }, extends: true },
			{ kind: 'plot', layers: ['ggplot', 'aes', 'geom_point', 'geom_smooth'], facets: { x: ['~wt'], y: ['~mpg'] }, extends: true }
		]);
		entities('a saved version', `${versions}ggsave("a.png", q2)`, [
			{ kind: 'plot', name: 'q', file: undefined, extends: false }, { kind: 'plot', name: 'q2', layers: ['ggplot', 'aes', 'geom_point', 'labs'], file: 'a.png', extends: true }
		]);
		entities('a later label replaces an earlier one', `${lib}ggplot(df) + labs(title = "A") + labs(title = "B")`, [{ kind: 'plot', facets: { title: ['"A" (overridden)', '"B"'] } }]);
		entities('the name of a scale wins over labs', `${lib}ggplot(df) + scale_x_log10("M") + labs(x = "X")`, [{ kind: 'plot', facets: { 'x-label': ['"M"', '"X"'] } }]);
		entities('the same plot arranged twice', `${lib}library(gridExtra)\na <- ggplot(df) + geom_point()\ngrid.arrange(a, a)`, [{ kind: 'plot' }, { kind: 'composite', panels: 2 }]);
		entities('patchwork composes plots', `${lib}library(patchwork)\np1 <- ggplot(df) + geom_point()\np2 <- ggplot(df) + geom_line()\np1 | p2\np1 / p2 + plot_annotation(title = "T", tag_levels = "A")`, [
			{ kind: 'plot', name: 'p1' }, { kind: 'plot', name: 'p2' }, { kind: 'composite', panels: 2 },
			{ kind: 'composite', panels: 2, layers: ['plot_annotation'], facets: { title: ['"T"'], 'panel-label': ['"A"'] } }
		]);
		entities('a reassigned plot shown', `${lib}p <- ggplot(df) + geom_point()\np <- p + labs(title = "T")\np`, [{ kind: 'plot', name: 'p', layers: ['ggplot', 'geom_point', 'labs'], facets: { title: ['"T"'] } }]);
		entities('ggsave saves the last plot', `${lib}ggplot(df) + geom_point()\nggsave("a.png")`, [{ kind: 'plot', file: undefined }, { kind: 'plot', file: 'a.png', extends: true }]);
		entities('ggsave saves the last plot built, shown or not', `${lib}p <- ggplot(df) + geom_point()\np\nq <- p + labs(title = "T")\nggsave("a.png")`, [
			{ kind: 'plot', name: 'p', file: undefined }, { kind: 'plot', layers: ['ggplot', 'geom_point', 'labs'], file: 'a.png', extends: true }
		]);
		entities('a plot composed with itself', `${lib}library(patchwork)\np1 <- ggplot(df) + geom_point()\np1 | p1`, [{ kind: 'plot', name: 'p1' }, { kind: 'composite', panels: 2 }]);
		entities('last_plot extends the last plot', `${lib}ggplot(df) + geom_point()\nlast_plot() + labs(title = "T")`, [
			{ kind: 'plot', layers: ['ggplot', 'geom_point'] }, { kind: 'plot', layers: ['ggplot', 'geom_point', 'labs'], facets: { title: ['"T"'] }, extends: true }
		]);
		entities('a theme alone is no plot, the theme set is read by the plot shown', `${lib}theme_set(theme_gray() + theme(legend.position = "bottom"))\nggplot(df) + geom_point()`,
			[{ kind: 'plot', layers: ['theme_set', 'theme', 'ggplot', 'geom_point'], facets: { 'legend-position': ['"bottom"'] } }]);
		entities('theme_update adds to the theme set, the plot adds last', `${lib}theme_set(theme(legend.position = "bottom"))\np <- ggplot(df) + geom_point()\ntheme_update(legend.position = "top")\np\np + theme(legend.position = "left")`, [
			{ kind: 'plot', facets: { 'legend-position': ['"bottom" (overridden)', '"top"'] } },
			{ kind: 'plot', facets: { 'legend-position': ['"bottom" (overridden)', '"top" (overridden)', '"left"'] } }
		]);
		entities('printing a plot makes it the last plot', `${lib}p <- ggplot(df) + geom_point()\nq <- p + labs(title = "Q")\nprint(p)\nggsave("a.png")`, [
			{ kind: 'plot', name: 'p', layers: ['ggplot', 'geom_point'], file: undefined }, { kind: 'plot', layers: ['ggplot', 'geom_point'], file: 'a.png' }
		]);
		entities('echoing a plot makes it the last plot', `${lib}p <- ggplot(df) + geom_point()\nq <- p + labs(title = "Q")\np\nggsave("a.png")`, [
			{ kind: 'plot', name: 'p', layers: ['ggplot', 'geom_point'], file: undefined }, { kind: 'plot', layers: ['ggplot', 'geom_point'], file: 'a.png' }
		]);
		entities('a plot returned by a function is shown by the caller', `${lib}mk <- function(t) ggplot(df) + geom_point() + labs(title = t)\nmk("A")\nq <- mk("B")\nprint(q)`, [
			{ kind: 'plot', facets: { title: ['"A"'] }, shown: true }, { kind: 'plot', name: 'q', layers: ['ggplot', 'geom_point', 'labs'], facets: { title: ['"B"'] }, shown: true }
		]);
		entities('plots made by lapply are one entity, shown as the list is printed', `${lib}lapply(c("a", "b"), function(v) ggplot(df, aes(.data[[v]])) + geom_histogram())`, [{ kind: 'plot', shown: true }]);
		entities('a plot made in a loop is one entity', `${lib}for(v in c("a", "b")) print(ggplot(df, aes(.data[[v]])) + geom_density() + labs(title = v))`, [{ kind: 'plot', facets: { x: ['~.data[[v]]'], title: ['<v>'] }, shown: true }]);
		entities('an invisible plot is not shown', `${lib}p <- ggplot(df) + geom_point()\ninvisible(p)`, [{ kind: 'plot', shown: false }]);
		entities('a theme added where the plot is printed', `${lib}p <- ggplot(df) + geom_point()\nprint(p + theme(legend.position = "none"))`, [{ kind: 'plot', layers: ['ggplot', 'geom_point', 'theme'], facets: { 'legend-position': ['"none"'] }, shown: true }]);
		entities('facets split the plot into panels', `${lib}ggplot(df) + geom_point() + facet_wrap(~cyl, ncol = 2)`, [{ kind: 'plot', facets: { 'panels-by': ['<~cyl>'], panels: ['2'] } }]);
		entities('a bare plot object is shown', 'library(lattice)\nd |> xyplot(y ~ x, data = _)', [{ kind: 'plot', shown: true }]);
		entities('a lattice plot printed on a device', 'library(lattice)\np <- xyplot(y ~ x, data = d, main = "T")\npdf("a.pdf")\nprint(p)\ndev.off()', [{ kind: 'plot', device: 'pdf', file: 'a.pdf' }]);
		entities('arranging plots makes a composite', `${lib}library(ggpubr)\na <- ggplot(df) + geom_point()\nb <- ggplot(df) + geom_line()\nggarrange(a, b, labels = c("A", "B"), ncol = 2)`,
			[{ kind: 'plot', name: 'a' }, { kind: 'plot', name: 'b' }, { kind: 'composite', panels: 2, facets: { 'panel-label': ['["A","B"]'], panels: ['2'] } }]);
	});

	describe('tables', () => {
		entities('kable caption and column names', 'library(knitr)\nkable(df, caption = "Results", col.names = c("a", "b"))',
			[{ kind: 'table', facets: { caption: ['"Results"'], 'column-labels': ['["a","b"]'] } }]);
		entities('gt operators add to the table', 'library(gt)\nt <- gt(df)\nt <- tab_header(t, title = "T", subtitle = "S")\ndf |> gt() |> tab_source_note("src")',
			[{ kind: 'table', name: 't', facets: { title: ['"T"'], subtitle: ['"S"'] } }, { kind: 'table', facets: { note: ['"src"'] } }]);
	});

	describe('table operators', () => {
		entities('xtable takes the caption second', 'library(xtable)\nxtable(df, "C")', [{ kind: 'table', facets: { caption: ['"C"'] } }]);
		entities('gt spanners label columns', 'library(gt)\ngt(df) |> tab_spanner("G", columns = a)', [{ kind: 'table', facets: { 'column-labels': ['"G"'] } }]);
		entities('styling hands the table on', 'library(kableExtra)\nkbl(df, caption = "C") %>% kable_styling() %>% add_header_above(c(" " = 1, "G" = 2)) %>% footnote(general = "N")',
			[{ kind: 'table', facets: { caption: ['"C"'], 'column-labels': ['<c(" " = 1, "G" = 2)>'], note: ['"N"'] } }]);
		entities('a named vector in a variable keeps its names', 'library(kableExtra)\nhdr <- c(" " = 1, "G" = 2)\nkbl(df) %>% add_header_above(hdr)', [{ kind: 'table', facets: { 'column-labels': ['<hdr>'] } }]);
		entities('kable takes the column names fifth', 'library(knitr)\nkable(df, "html", 2, FALSE, c("x", "y"))', [{ kind: 'table', facets: { 'column-labels': ['["x","y"]'] } }]);
		entities('kable in a pipe', 'df |> knitr::kable(caption = "C")', [{ kind: 'table', facets: { caption: ['"C"'] } }]);
		entities('kable column names from a variable', 'library(knitr)\ncn <- c("A", "B")\nkable(df, col.names = cn)', [{ kind: 'table', facets: { 'column-labels': ['["A","B"]'] } }]);
		entities('gt options hand the table on', 'library(gt)\ngt(df) |> tab_options(table.font.size = 12) |> tab_header(title = "T")', [{ kind: 'table', layers: ['gt', 'tab_options', 'tab_header'], facets: { title: ['"T"'] } }]);
		entities('gtsummary headers', 'library(gtsummary)\ntbl_summary(df) %>% modify_header(label = "V") %>% modify_caption("C")', [{ kind: 'table', facets: { 'column-labels': ['"V"'], caption: ['"C"'] } }]);
	});

	describe('searching', () => {
		const code = 'plot(1, main = "Speed")\nhist(2, main = "Weight")\nlibrary(knitr)\nx <- kable(df, caption = "Speed table")';
		entities('by title', code, [{ kind: 'plot', facets: { x: ['1'], title: ['"Speed"'] } }], { match: { title: '^speed' } });
		entities('by any text', code, [{ kind: 'plot' }, { kind: 'table' }], { match: { any: 'speed' } });
		entities('by kind', code, [{ kind: 'table' }], { kinds: ['table' as never] });
		entities('by name', code, [{ kind: 'table', name: 'x' }], { name: '^x$' });
		entities('by criterion', code, [{ kind: 'plot', facets: { x: ['2'], title: ['"Weight"'] } }], { filter: ['2@hist'] });
		entities('only some facets', 'plot(1, main = "T", xlab = "x")', [{ kind: 'plot', facets: { 'x-label': ['"x"'] } }], { facets: ['x-label' as never] });
	});
}));
