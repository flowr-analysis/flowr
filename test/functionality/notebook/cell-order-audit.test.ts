import { assert, describe, test } from 'vitest';
import { withTreeSitter } from '../_helper/shell';
import { analyze } from '../_helper/analyzer';
import { FlowrInlineTextFile } from '../../../src/project/context/flowr-file';
import { analyzeNotebook, workingOrders } from '../../../src/notebook/cell-order';
import { expFn, fakeSigDb } from '../_helper/sigdb';
import { CellRunner } from '../../../src/project/plugins/file-plugins/files/cell-runner';

/*
 * Small R Markdown notebooks of 2 to 4 cells and a larger example, each with the orders of its cells that run in R
 * (as the cell indices of flowR, which skip `eval = FALSE` chunks) and the dead ends, the orders that run as far as
 * they can but not to the last cell. The orders were found by running every permutation in a fresh `Rscript --vanilla`
 * (R 4.6, knitr 1.51), once per setting:
 * - console: all cells in one global environment, with one graphics device and working directory, stopping at the first error;
 * - knit:    `knitr::knit` of the document with the chunks in that order and `error = FALSE`, stopping at the first error.
 * flowR must never miss an order or a dead end that runs in R; where it promises more, the case says why (`imprecise`).
 * The names say what a case is about: `w` cases turn warnings into errors, `c` cases define or remove under conditions.
 */
interface Truth {
	readonly orders:     readonly (readonly number[])[]
	readonly deadEnds:   readonly (readonly number[])[]
	/** why flowR promises orders that fail in R */
	readonly imprecise?: string
}
interface AuditCase {
	readonly name:    string
	readonly files:   Readonly<Record<string, string>>
	readonly console: Truth
	readonly knit:    Truth
}

const AuditCases: readonly AuditCase[] = [
	{ name:    '01-defuse', files:   { 'nb.Rmd': '```{r}\nx <- 1\n```\n\ntext\n\n```{r}\ny <- x + 1\n```\n\ntext\n\n```{r}\nz <- y * 2\n```\n\ntext\n\n' },
		console: { orders: [[0, 1, 2]], deadEnds: [] },
		knit:    { orders: [[0, 1, 2]], deadEnds: [] } },
	{ name:    '02-redef', files:   { 'nb.Rmd': '```{r}\nd <- 1:10\n```\n\ntext\n\n```{r}\nd <- d[d > 3]\n```\n\ntext\n\n```{r}\nm <- mean(d)\n```\n\ntext\n\n' },
		console: { orders: [[0, 1, 2], [0, 2, 1]], deadEnds: [] },
		knit:    { orders: [[0, 1, 2], [0, 2, 1]], deadEnds: [] } },
	{ name:    '03-library', files:   { 'nb.Rmd': '```{r}\nlibrary(MASS)\n```\n\ntext\n\n```{r}\nf <- fractions(0.5)\n```\n\ntext\n\n```{r}\nx <- 1\n```\n\ntext\n\n' },
		console: { orders: [[0, 1, 2], [0, 2, 1], [2, 0, 1]], deadEnds: [] },
		knit:    { orders: [[0, 1, 2], [0, 2, 1], [2, 0, 1]], deadEnds: [] } },
	{ name:    '04-library-ggplot', files:   { 'nb.Rmd': '```{r}\nlibrary(ggplot2)\n```\n\ntext\n\n```{r}\np <- ggplot(mtcars, aes(mpg, wt)) + geom_point()\n```\n\ntext\n\n```{r}\nx <- 1\n```\n\ntext\n\n' },
		console: { orders: [[0, 1, 2], [0, 2, 1], [2, 0, 1]], deadEnds: [] },
		knit:    { orders: [[0, 1, 2], [0, 2, 1], [2, 0, 1]], deadEnds: [] } },
	{ name:    '05-rm', files:   { 'nb.Rmd': '```{r}\nx <- 1\n```\n\ntext\n\n```{r}\ny <- x\n```\n\ntext\n\n```{r}\nrm(x)\n```\n\ntext\n\n' },
		console: { orders: [[0, 1, 2], [2, 0, 1]], deadEnds: [[0, 2]] },
		knit:    { orders: [[0, 1, 2], [2, 0, 1]], deadEnds: [[0, 2]] } },
	{ name:    '06-rmall', files:   { 'nb.Rmd': '```{r}\nlibrary(MASS)\n```\n\ntext\n\n```{r}\nx <- 1\n```\n\ntext\n\n```{r}\nrm(list = ls())\n```\n\ntext\n\n```{r}\nf <- fractions(0.5)\n```\n\ntext\n\n' },
		console: { orders: [[0, 1, 2, 3], [0, 1, 3, 2], [0, 2, 1, 3], [0, 2, 3, 1], [0, 3, 1, 2], [0, 3, 2, 1], [1, 0, 2, 3], [1, 0, 3, 2], [1, 2, 0, 3], [2, 0, 1, 3], [2, 0, 3, 1], [2, 1, 0, 3]], deadEnds: [] },
		knit:    { orders: [[0, 1, 2, 3], [0, 1, 3, 2], [0, 2, 1, 3], [0, 2, 3, 1], [0, 3, 1, 2], [0, 3, 2, 1], [1, 0, 2, 3], [1, 0, 3, 2], [1, 2, 0, 3], [2, 0, 1, 3], [2, 0, 3, 1], [2, 1, 0, 3]], deadEnds: [] } },
	{ name:    '07-plot', files:   { 'nb.Rmd': '```{r}\nplot(1:10)\n```\n\ntext\n\n```{r}\nabline(h = 1)\n```\n\ntext\n\n```{r}\nx <- 1\n```\n\ntext\n\n' },
		console: { orders: [[0, 1, 2], [0, 2, 1], [2, 0, 1]], deadEnds: [] },
		knit:    { orders: [], deadEnds: [[0, 2], [2, 0]] } },
	{ name:    '08-evalfalse', files:   { 'nb.Rmd': '```{r}\nx <- 1\n```\n\n```{r, eval = FALSE}\nrm(x)\n```\n\n```{r}\ny <- x\n```\n' },
		console: { orders: [[0, 1]], deadEnds: [] },
		knit:    { orders: [[0, 1]], deadEnds: [] } },
	{ name:    '09-options', files:   { 'nb.Rmd': '```{r}\noptions(warn = 2)\n```\n\ntext\n\n```{r}\nx <- as.integer("a")\n```\n\ntext\n\n```{r}\ny <- 1\n```\n\ntext\n\n' },
		console: { orders: [[1, 0, 2], [1, 2, 0], [2, 1, 0]], deadEnds: [[0, 2], [2, 0]] },
		knit:    { orders: [[1, 0, 2], [1, 2, 0], [2, 1, 0]], deadEnds: [[0, 2], [2, 0]] } },
	{ name:    '10-setenv', files:   { 'nb.Rmd': '```{r}\nSys.setenv(INPUT = "in.csv")\n```\n\ntext\n\n```{r}\nd <- read.csv(Sys.getenv("INPUT"))\n```\n\ntext\n\n```{r}\ny <- 1\n```\n\ntext\n\n', 'in.csv': 'a,b\n' },
		console: { orders: [[0, 1, 2], [0, 2, 1], [2, 0, 1]], deadEnds: [], imprecise: 'without Sys.setenv, Sys.getenv("INPUT") gives "" and read.csv fails, but the variable may come from outside, so the need is soft' },
		knit:    { orders: [[0, 1, 2], [0, 2, 1], [2, 0, 1]], deadEnds: [], imprecise: 'without Sys.setenv, Sys.getenv("INPUT") gives "" and read.csv fails, but the variable may come from outside, so the need is soft' } },
	{ name:    '11-setwd', files:   { 'nb.Rmd': '```{r}\nsetwd("sub")\n```\n\ntext\n\n```{r}\nd <- read.csv("in.csv")\n```\n\ntext\n\n```{r}\ny <- 1\n```\n\ntext\n\n', 'sub/in.csv': 'a,b\n' },
		console: { orders: [[0, 1, 2], [0, 2, 1], [2, 0, 1]], deadEnds: [] },
		knit:    { orders: [], deadEnds: [[0, 2], [2, 0]], imprecise: 'knitr resets the directory, so in.csv is read from the directory of the document, which lacks it; flowR does not check the file system' } },
	{ name:    '12-files', files:   { 'nb.Rmd': '```{r}\nwrite.csv(data.frame(a = 1), "out.csv")\n```\n\ntext\n\n```{r}\nd <- read.csv("out.csv")\n```\n\ntext\n\n```{r}\ny <- 1\n```\n\ntext\n\n' },
		console: { orders: [[0, 1, 2], [0, 2, 1], [2, 0, 1]], deadEnds: [] },
		knit:    { orders: [[0, 1, 2], [0, 2, 1], [2, 0, 1]], deadEnds: [] } },
	{ name:    '13-random', files:   { 'nb.Rmd': '```{r}\nset.seed(1)\n```\n\ntext\n\n```{r}\nx <- sample(10, 1)\n```\n\ntext\n\n```{r}\ny <- 1\n```\n\ntext\n\n' },
		console: { orders: [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]], deadEnds: [] },
		knit:    { orders: [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]], deadEnds: [] } },
	{ name:    '14-columns', files:   { 'nb.Rmd': '```{r}\nd <- data.frame(a = 1:3)\n```\n\ntext\n\n```{r}\nd$b <- d$a * 2\n```\n\ntext\n\n```{r}\nv <- d[, "b"]\n```\n\ntext\n\n' },
		console: { orders: [[0, 1, 2]], deadEnds: [] },
		knit:    { orders: [[0, 1, 2]], deadEnds: [] } },
	{ name:    '15-closure', files:   { 'nb.Rmd': '```{r}\nf <- function() x + 1\n```\n\ntext\n\n```{r}\nx <- 1\n```\n\ntext\n\n```{r}\ny <- f()\n```\n\ntext\n\n' },
		console: { orders: [[0, 1, 2], [1, 0, 2]], deadEnds: [] },
		knit:    { orders: [[0, 1, 2], [1, 0, 2]], deadEnds: [] } },
	{ name:    '16-superassign', files:   { 'nb.Rmd': '```{r}\ng <- function() x <<- 1\n```\n\ntext\n\n```{r}\ng()\n```\n\ntext\n\n```{r}\ny <- x + 1\n```\n\ntext\n\n' },
		console: { orders: [[0, 1, 2]], deadEnds: [] },
		knit:    { orders: [[0, 1, 2]], deadEnds: [] } },
	{ name:    '17-superassign-top', files:   { 'nb.Rmd': '```{r}\nx <<- 1\n```\n\ntext\n\n```{r}\ny <- x + 1\n```\n\ntext\n\n```{r}\nz <- 1\n```\n\ntext\n\n' },
		console: { orders: [[0, 1, 2], [0, 2, 1], [2, 0, 1]], deadEnds: [] },
		knit:    { orders: [[0, 1, 2], [0, 2, 1], [2, 0, 1]], deadEnds: [] } },
	{ name:    '18-assign', files:   { 'nb.Rmd': '```{r}\nassign("x", 1)\n```\n\ntext\n\n```{r}\ny <- x + 1\n```\n\ntext\n\n```{r}\nz <- 1\n```\n\ntext\n\n' },
		console: { orders: [[0, 1, 2], [0, 2, 1], [2, 0, 1]], deadEnds: [] },
		knit:    { orders: [[0, 1, 2], [0, 2, 1], [2, 0, 1]], deadEnds: [] } },
	{ name:    '19-source', files:   { 'nb.Rmd': '```{r}\nsource("helpers.R")\n```\n\ntext\n\n```{r}\ny <- helper(1)\n```\n\ntext\n\n```{r}\nz <- 1\n```\n\ntext\n\n', 'helpers.R': 'helper <- function(v) v + 1\n' },
		console: { orders: [[0, 1, 2], [0, 2, 1], [2, 0, 1]], deadEnds: [] },
		knit:    { orders: [[0, 1, 2], [0, 2, 1], [2, 0, 1]], deadEnds: [] } },
	{ name:    '20-attach', files:   { 'nb.Rmd': '```{r}\nd <- data.frame(a = 1:3)\n```\n\ntext\n\n```{r}\nattach(d)\n```\n\ntext\n\n```{r}\nv <- a + 1\n```\n\ntext\n\n' },
		console: { orders: [[0, 1, 2]], deadEnds: [] },
		knit:    { orders: [[0, 1, 2]], deadEnds: [] } },
	{ name:    '21-rmsetdiff', files:   { 'nb.Rmd': '```{r}\nx <- 1\n```\n\ntext\n\n```{r}\ny <- 2\n```\n\ntext\n\n```{r}\nrm(list = setdiff(ls(), "x"))\n```\n\ntext\n\n```{r}\nz <- y\n```\n\ntext\n\n' },
		console: { orders: [[0, 1, 3, 2], [0, 2, 1, 3], [1, 0, 3, 2], [1, 3, 0, 2], [1, 3, 2, 0], [2, 0, 1, 3], [2, 1, 0, 3], [2, 1, 3, 0]], deadEnds: [[0, 1, 2], [1, 0, 2], [1, 2, 0]] },
		knit:    { orders: [[0, 1, 3, 2], [0, 2, 1, 3], [1, 0, 3, 2], [1, 3, 0, 2], [1, 3, 2, 0], [2, 0, 1, 3], [2, 1, 0, 3], [2, 1, 3, 0]], deadEnds: [[0, 1, 2], [1, 0, 2], [1, 2, 0]] } },
	{ name:    '22-conddef', files:   { 'nb.Rmd': '```{r}\nif (FALSE) x <- 1\n```\n\ntext\n\n```{r}\ny <- x + 1\n```\n\ntext\n\n```{r}\nz <- 1\n```\n\ntext\n\n' },
		console: { orders: [], deadEnds: [[0, 2], [2, 0]] },
		knit:    { orders: [], deadEnds: [[0, 2], [2, 0]] } },
	{ name:    '23-exists', files:   { 'nb.Rmd': '```{r}\nx <- 1\n```\n\ntext\n\n```{r}\nif (!exists("x")) stop("no x")\n```\n\ntext\n\n```{r}\nz <- 1\n```\n\ntext\n\n' },
		console: { orders: [[0, 1, 2], [0, 2, 1], [2, 0, 1]], deadEnds: [] },
		knit:    { orders: [[0, 1, 2], [0, 2, 1], [2, 0, 1]], deadEnds: [] } },
	{ name:    '24-rm-plot', files:   { 'nb.Rmd': '```{r}\nlibrary(MASS)\n```\n\ntext\n\n```{r}\nplot(1:10)\n```\n\ntext\n\n```{r}\nrm(list = ls())\n```\n\ntext\n\n```{r}\nabline(h = fractions(0.5))\n```\n\ntext\n\n' },
		console: { orders: [[0, 1, 2, 3], [0, 1, 3, 2], [0, 2, 1, 3], [1, 0, 2, 3], [1, 0, 3, 2], [1, 2, 0, 3], [2, 0, 1, 3], [2, 1, 0, 3]], deadEnds: [] },
		knit:    { orders: [], deadEnds: [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]] } },
	{ name:    '25-funcdef-uses-lib', files:   { 'nb.Rmd': '```{r}\nlibrary(MASS)\n```\n\ntext\n\n```{r}\nh <- function(v) fractions(v)\n```\n\ntext\n\n```{r}\ny <- h(0.5)\n```\n\ntext\n\n' },
		console: { orders: [[0, 1, 2], [1, 0, 2]], deadEnds: [] },
		knit:    { orders: [[0, 1, 2], [1, 0, 2]], deadEnds: [] } },
	{ name:    '26-dev-off', files:   { 'nb.Rmd': '```{r}\nplot(1:10)\n```\n\ntext\n\n```{r}\ndev.off()\n```\n\ntext\n\n```{r}\nabline(h = 1)\n```\n\ntext\n\n' },
		console: { orders: [[0, 2, 1]], deadEnds: [[0, 1]] },
		knit:    { orders: [], deadEnds: [[0, 1], [1, 0]] } },
	{ name:    '27-require', files:   { 'nb.Rmd': '```{r}\nrequire(MASS)\n```\n\ntext\n\n```{r}\nf <- fractions(0.5)\n```\n\ntext\n\n```{r}\nx <- 1\n```\n\ntext\n\n' },
		console: { orders: [[0, 1, 2], [0, 2, 1], [2, 0, 1]], deadEnds: [] },
		knit:    { orders: [[0, 1, 2], [0, 2, 1], [2, 0, 1]], deadEnds: [] } },
	{ name:    '28-pipe-lib', files:   { 'nb.Rmd': '```{r}\nlibrary(dplyr)\n```\n\ntext\n\n```{r}\nd <- mtcars |> filter(mpg > 20)\n```\n\ntext\n\n```{r}\nx <- 1\n```\n\ntext\n\n' },
		console: { orders: [[0, 1, 2], [0, 2, 1], [2, 0, 1]], deadEnds: [] },
		knit:    { orders: [[0, 1, 2], [0, 2, 1], [2, 0, 1]], deadEnds: [] } },
	{ name:    '29-local-shadow', files:   { 'nb.Rmd': '```{r}\nx <- 1\n```\n\ntext\n\n```{r}\nf <- function(x) x + 1\n```\n\ntext\n\n```{r}\ny <- f(2)\n```\n\ntext\n\n' },
		console: { orders: [[0, 1, 2], [1, 0, 2], [1, 2, 0]], deadEnds: [] },
		knit:    { orders: [[0, 1, 2], [1, 0, 2], [1, 2, 0]], deadEnds: [] } },
	{ name:    '30-loop-def', files:   { 'nb.Rmd': '```{r}\nfor (i in 1:3) x <- i\n```\n\ntext\n\n```{r}\ny <- x + 1\n```\n\ntext\n\n```{r}\nz <- 1\n```\n\ntext\n\n' },
		console: { orders: [[0, 1, 2], [0, 2, 1], [2, 0, 1]], deadEnds: [] },
		knit:    { orders: [[0, 1, 2], [0, 2, 1], [2, 0, 1]], deadEnds: [] } },
	{ name:    '31-conddef-rt', files:   { 'nb.Rmd': '```{r}\nset.seed(1)\nif (runif(1) > 2) x <- 1\n```\n\n```{r}\ny <- x + 1\n```\n\n```{r}\nz <- 1\n```\n' },
		console: { orders: [], deadEnds: [[0, 2], [2, 0]] },
		knit:    { orders: [], deadEnds: [[0, 2], [2, 0]] } },
	{ name:    'c01-cond-runif-never', files:   { 'nb.Rmd': '```{r}\nif (runif(1) > 2) x <- 1\n```\n\ntext\n\n```{r}\ny <- x + 1\n```\n\ntext\n\n```{r}\nz <- 1\n```\n\ntext\n\n' },
		console: { orders: [], deadEnds: [[0, 2], [2, 0]] },
		knit:    { orders: [], deadEnds: [[0, 2], [2, 0]] } },
	{ name:    'c02-cond-runif-always', files:   { 'nb.Rmd': '```{r}\nif (runif(1) < 2) x <- 1\n```\n\ntext\n\n```{r}\ny <- x + 1\n```\n\ntext\n\n```{r}\nz <- 1\n```\n\ntext\n\n' },
		console: { orders: [[0, 1, 2], [0, 2, 1], [2, 0, 1]], deadEnds: [] },
		knit:    { orders: [[0, 1, 2], [0, 2, 1], [2, 0, 1]], deadEnds: [] } },
	{ name:    'c03-cond-rm-never', files:   { 'nb.Rmd': '```{r}\nx <- 1\n```\n\ntext\n\n```{r}\nif (runif(1) > 2) rm(x)\n```\n\ntext\n\n```{r}\nprint(x)\n```\n\ntext\n\n' },
		console: { orders: [[0, 1, 2], [0, 2, 1], [1, 0, 2]], deadEnds: [] },
		knit:    { orders: [[0, 1, 2], [0, 2, 1], [1, 0, 2]], deadEnds: [] } },
	{ name:    'c04-cond-rm-unknown', files:   { 'nb.Rmd': '```{r}\nx <- 1\n```\n\ntext\n\n```{r}\nif (Sys.getenv("NOPE") == "yes") rm(x)\n```\n\ntext\n\n```{r}\nprint(x)\n```\n\ntext\n\n' },
		console: { orders: [[0, 1, 2], [0, 2, 1], [1, 0, 2]], deadEnds: [] },
		knit:    { orders: [[0, 1, 2], [0, 2, 1], [1, 0, 2]], deadEnds: [] } },
	{ name:    'c05-cond-empty-loop', files:   { 'nb.Rmd': '```{r}\nfor (i in seq_len(0)) x <- 1\n```\n\ntext\n\n```{r}\nprint(x)\n```\n\ntext\n\n```{r}\nz <- 1\n```\n\ntext\n\n' },
		console: { orders: [], deadEnds: [[0, 2], [2, 0]], imprecise: 'the loop over seq_len(0) never runs, so x is never defined; flowR does not know the loop runs no round' },
		knit:    { orders: [], deadEnds: [[0, 2], [2, 0]], imprecise: 'the loop over seq_len(0) never runs, so x is never defined; flowR does not know the loop runs no round' } },
	{ name:    'c06-cond-while-false-rm', files:   { 'nb.Rmd': '```{r}\nx <- 1\n```\n\ntext\n\n```{r}\nwhile (FALSE) rm(x)\n```\n\ntext\n\n```{r}\nprint(x)\n```\n\ntext\n\n' },
		console: { orders: [[0, 1, 2], [0, 2, 1], [1, 0, 2]], deadEnds: [] },
		knit:    { orders: [[0, 1, 2], [0, 2, 1], [1, 0, 2]], deadEnds: [] } },
	{ name:    'c07-cond-rbinom-never', files:   { 'nb.Rmd': '```{r}\nif (rbinom(1, 1, 0.5) == 2) x <- 1\n```\n\ntext\n\n```{r}\nprint(x)\n```\n\ntext\n\n```{r}\nz <- 1\n```\n\ntext\n\n' },
		console: { orders: [], deadEnds: [[0, 2], [2, 0]] },
		knit:    { orders: [], deadEnds: [[0, 2], [2, 0]] } },
	{ name:    'c08-cond-both-branches', files:   { 'nb.Rmd': '```{r}\nif (exists("y")) x <- 1 else x <- 2\n```\n\ntext\n\n```{r}\nprint(x)\n```\n\ntext\n\n```{r}\ny <- 1\n```\n\ntext\n\n' },
		console: { orders: [[0, 1, 2], [0, 2, 1], [2, 0, 1]], deadEnds: [] },
		knit:    { orders: [[0, 1, 2], [0, 2, 1], [2, 0, 1]], deadEnds: [] } },
	{ name:    'c09-cond-detach-never', files:   { 'nb.Rmd': '```{r}\nlibrary(MASS)\n```\n\ntext\n\n```{r}\nif (runif(1) > 5) detach("package:MASS")\n```\n\ntext\n\n```{r}\nf <- fractions(0.5)\n```\n\ntext\n\n' },
		console: { orders: [[0, 1, 2], [0, 2, 1], [1, 0, 2]], deadEnds: [] },
		knit:    { orders: [[0, 1, 2], [0, 2, 1], [1, 0, 2]], deadEnds: [] } },
	{ name:    'c10-cond-dev-off-never', files:   { 'nb.Rmd': '```{r}\nplot(1:10)\n```\n\ntext\n\n```{r}\nif (runif(1) > 2) dev.off()\n```\n\ntext\n\n```{r}\nabline(h = 1)\n```\n\ntext\n\n' },
		console: { orders: [[0, 1, 2], [0, 2, 1], [1, 0, 2]], deadEnds: [] },
		knit:    { orders: [], deadEnds: [[0, 1], [1, 0]] } },
	{ name:    'c11-cond-rm-true', files:   { 'nb.Rmd': '```{r}\nx <- 1\n```\n\ntext\n\n```{r}\nif (TRUE) rm(x)\n```\n\ntext\n\n```{r}\nprint(x)\n```\n\ntext\n\n' },
		console: { orders: [[0, 2, 1], [1, 0, 2]], deadEnds: [[0, 1]] },
		knit:    { orders: [[0, 2, 1], [1, 0, 2]], deadEnds: [[0, 1]] } },
	{ name:    'c12-cond-superassign', files:   { 'nb.Rmd': '```{r}\nf <- function() if (runif(1) > 2) x <<- 1\n```\n\ntext\n\n```{r}\nf()\n```\n\ntext\n\n```{r}\nprint(x)\n```\n\ntext\n\n' },
		console: { orders: [], deadEnds: [[0, 1]] },
		knit:    { orders: [], deadEnds: [[0, 1]] } },
	{ name:    'c13-cond-rmall-unknown', files:   { 'nb.Rmd': '```{r}\nx <- 1\n```\n\ntext\n\n```{r}\nif (nchar(Sys.getenv("NOPE")) > 0) rm(list = ls())\n```\n\ntext\n\n```{r}\nprint(x)\n```\n\ntext\n\n' },
		console: { orders: [[0, 1, 2], [0, 2, 1], [1, 0, 2]], deadEnds: [] },
		knit:    { orders: [[0, 1, 2], [0, 2, 1], [1, 0, 2]], deadEnds: [] } },
	{ name:    'c14-cond-runif-scaled', files:   { 'nb.Rmd': '```{r}\nu <- runif(1, 5, 10)\n```\n\ntext\n\n```{r}\nif (u < 4) x <- 1\n```\n\ntext\n\n```{r}\nprint(x)\n```\n\ntext\n\n' },
		console: { orders: [], deadEnds: [[0, 1]], imprecise: 'u is a draw of another cell, which flowR does not follow into the condition while it analyzes' },
		knit:    { orders: [], deadEnds: [[0, 1]], imprecise: 'u is a draw of another cell, which flowR does not follow into the condition while it analyzes' } },
	{ name:    'running-example', files:   { 'nb.Rmd': '```{r setup}\nlibrary(ggplot2)\ntheme_set(theme_minimal())\n```\n\nLoad the survey.\n\n```{r load}\ndata <- read.csv("survey.csv")\ndata <- na.omit(data)\n```\n\n```{r analysis}\nmodel <- lm(score ~ age, data = data)\nsummary(model)\nggplot(data, aes(age, score)) +\n  geom_point() + geom_smooth(method = "lm")\n```\n\n```{r filter}\n# drop participants under 18 (written last)\ndata <- subset(data, age >= 18)\nnrow(data)\n```\n\n```{r cleanup}\nrm(data)\ngc()\n```\n', 'survey.csv': '"age","score"\n18,54\n25,44\n52,62\n49,59\n53,NA\n56,75\n44,63\n21,47\n33,67\n23,64\n68,76\n53,72\n61,65\n53,72\n21,67\n50,65\n15,NA\n42,69\n57,73\n58,65\n18,69\n53,60\n50,68\n22,38\n22,55\n69,80\n67,66\n31,52\n29,65\n38,55\n25,60\n53,52\n35,49\n64,66\n19,47\n53,77\n28,66\n23,51\n24,62\n42,70\n' },
		console: { orders: [[0, 1, 2, 3, 4], [0, 1, 3, 2, 4], [0, 4, 1, 2, 3], [0, 4, 1, 3, 2], [1, 0, 2, 3, 4], [1, 0, 3, 2, 4], [1, 3, 0, 2, 4], [4, 0, 1, 2, 3], [4, 0, 1, 3, 2], [4, 1, 0, 2, 3], [4, 1, 0, 3, 2], [4, 1, 3, 0, 2]], deadEnds: [[0, 1, 2, 4], [0, 1, 3, 4], [0, 1, 4], [1, 0, 2, 4], [1, 0, 3, 4], [1, 0, 4], [1, 3, 0, 4], [1, 3, 4, 0], [1, 4, 0]] },
		knit:    { orders: [[0, 1, 2, 3, 4], [0, 1, 3, 2, 4], [0, 4, 1, 2, 3], [0, 4, 1, 3, 2], [1, 0, 2, 3, 4], [1, 0, 3, 2, 4], [1, 3, 0, 2, 4], [4, 0, 1, 2, 3], [4, 0, 1, 3, 2], [4, 1, 0, 2, 3], [4, 1, 0, 3, 2], [4, 1, 3, 0, 2]], deadEnds: [[0, 1, 2, 4], [0, 1, 3, 4], [0, 1, 4], [1, 0, 2, 4], [1, 0, 3, 4], [1, 0, 4], [1, 3, 0, 4], [1, 3, 4, 0], [1, 4, 0]] } },
	{ name:    'w01-warn-coerce', files:   { 'nb.Rmd': '```{r}\noptions(warn = 2)\n```\n\ntext\n\n```{r}\nx <- as.numeric("a")\n```\n\ntext\n\n```{r}\ny <- 1\n```\n\ntext\n\n' },
		console: { orders: [[1, 0, 2], [1, 2, 0], [2, 1, 0]], deadEnds: [[0, 2], [2, 0]] },
		knit:    { orders: [[1, 0, 2], [1, 2, 0], [2, 1, 0]], deadEnds: [[0, 2], [2, 0]] } },
	{ name:    'w02-warn-suppressed', files:   { 'nb.Rmd': '```{r}\noptions(warn = 2)\n```\n\ntext\n\n```{r}\nx <- suppressWarnings(as.numeric("a"))\n```\n\ntext\n\n```{r}\ny <- 1\n```\n\ntext\n\n' },
		console: { orders: [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]], deadEnds: [] },
		knit:    { orders: [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]], deadEnds: [] } },
	{ name:    'w03-warn-restore', files:   { 'nb.Rmd': '```{r}\nop <- options(warn = 2)\n```\n\ntext\n\n```{r}\nz <- log(-1)\n```\n\ntext\n\n```{r}\noptions(op)\n```\n\ntext\n\n' },
		console: { orders: [[0, 2, 1], [1, 0, 2]], deadEnds: [] },
		knit:    { orders: [[0, 2, 1], [1, 0, 2]], deadEnds: [] } },
	{ name:    'w04-warn-in-function', files:   { 'nb.Rmd': '```{r}\noptions(warn = 2)\n```\n\ntext\n\n```{r}\nf <- function() as.numeric("a")\n```\n\ntext\n\n```{r}\nf()\n```\n\ntext\n\n' },
		console: { orders: [[1, 2, 0]], deadEnds: [[0, 1], [1, 0]] },
		knit:    { orders: [[1, 2, 0]], deadEnds: [[0, 1], [1, 0]] } },
	{ name:    'w05-warn-trycatch', files:   { 'nb.Rmd': '```{r}\noptions(warn = 2)\n```\n\ntext\n\n```{r}\nr <- tryCatch(warning("w"), warning = function(w) 1)\n```\n\ntext\n\n```{r}\ny <- 1\n```\n\ntext\n\n' },
		console: { orders: [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]], deadEnds: [] },
		knit:    { orders: [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]], deadEnds: [] } },
	{ name:    'w06-warn-calling-handler', files:   { 'nb.Rmd': '```{r}\noptions(warn = 2)\n```\n\ntext\n\n```{r}\nwithCallingHandlers(sqrt(-1), warning = function(w) invokeRestart("muffleWarning"))\n```\n\ntext\n\n```{r}\ny <- 1\n```\n\ntext\n\n' },
		console: { orders: [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]], deadEnds: [] },
		knit:    { orders: [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]], deadEnds: [] } },
	{ name:    'w07-warn-reset', files:   { 'nb.Rmd': '```{r}\noptions(warn = 2)\n```\n\ntext\n\n```{r}\noptions(warn = 0)\n```\n\ntext\n\n```{r}\nwarning("x")\n```\n\ntext\n\n' },
		console: { orders: [[0, 1, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]], deadEnds: [[1, 0]] },
		knit:    { orders: [[0, 1, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]], deadEnds: [[1, 0]] } },
	{ name:    'w08-warn-try', files:   { 'nb.Rmd': '```{r}\noptions(warn = 2)\n```\n\ntext\n\n```{r}\nr <- try(log(-1), silent = TRUE)\n```\n\ntext\n\n```{r}\ny <- 1\n```\n\ntext\n\n' },
		console: { orders: [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]], deadEnds: [] },
		knit:    { orders: [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]], deadEnds: [] } },
	{ name:    'w09-warn-level-one', files:   { 'nb.Rmd': '```{r}\noptions(warn = 1)\n```\n\ntext\n\n```{r}\ni <- as.integer("a")\n```\n\ntext\n\n```{r}\ny <- 1\n```\n\ntext\n\n' },
		console: { orders: [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]], deadEnds: [] },
		knit:    { orders: [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]], deadEnds: [] } },
	{ name:    'w10-warn-conditional-set', files:   { 'nb.Rmd': '```{r}\nif (Sys.getenv("NOPE") == "yes") options(warn = 2)\n```\n\ntext\n\n```{r}\nx <- as.numeric("a")\n```\n\ntext\n\n```{r}\ny <- 1\n```\n\ntext\n\n' },
		console: { orders: [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]], deadEnds: [] },
		knit:    { orders: [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]], deadEnds: [] } },
	{ name:    'w11-warn-variable', files:   { 'nb.Rmd': '```{r}\noptions(warn = 2)\n```\n\ntext\n\n```{r}\nv <- "a"\n```\n\ntext\n\n```{r}\nn <- as.numeric(v)\n```\n\ntext\n\n' },
		console: { orders: [[1, 2, 0]], deadEnds: [[0, 1], [1, 0]] },
		knit:    { orders: [[1, 2, 0]], deadEnds: [[0, 1], [1, 0]] } },
	{ name:    'w12-warn-mean-max', files:   { 'nb.Rmd': '```{r}\noptions(warn = 2)\n```\n\ntext\n\n```{r}\nm <- mean("a")\n```\n\ntext\n\n```{r}\nk <- max()\n```\n\ntext\n\n' },
		console: { orders: [[1, 2, 0], [2, 1, 0]], deadEnds: [[0], [1, 0], [2, 0]] },
		knit:    { orders: [[1, 2, 0], [2, 1, 0]], deadEnds: [[0], [1, 0], [2, 0]] } },
	{ name:    'w13-warn-nested-functions', files:   { 'nb.Rmd': '```{r}\ng <- function() warning("w")\n```\n\ntext\n\n```{r}\nh <- function() g()\n```\n\ntext\n\n```{r}\noptions(warn = 2)\n```\n\ntext\n\n```{r}\nh()\n```\n\ntext\n\n' },
		console: { orders: [[0, 1, 3, 2], [1, 0, 3, 2]], deadEnds: [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]] },
		knit:    { orders: [[0, 1, 3, 2], [1, 0, 3, 2]], deadEnds: [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]] } },
	{ name:    'w14-warn-none', files:   { 'nb.Rmd': '```{r}\noptions(warn = 2)\n```\n\ntext\n\n```{r}\na <- as.numeric("1")\n```\n\ntext\n\n```{r}\nb <- sqrt(4)\n```\n\ntext\n\n' },
		console: { orders: [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]], deadEnds: [] },
		knit:    { orders: [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]], deadEnds: [] } },
	{ name:    'w15-warn-unforced-promise', files:   { 'nb.Rmd': '```{r}\noptions(warn = 2)\n```\n\ntext\n\n```{r}\nf <- function(x) 1\n```\n\ntext\n\n```{r}\nf(as.numeric("a"))\n```\n\ntext\n\n' },
		console: { orders: [[0, 1, 2], [1, 0, 2], [1, 2, 0]], deadEnds: [] },
		knit:    { orders: [[0, 1, 2], [1, 0, 2], [1, 2, 0]], deadEnds: [] } },
	{ name:    'w16-warn-same-cell', files:   { 'nb.Rmd': '```{r}\noptions(warn = 2); x <- 1\n```\n\ntext\n\n```{r}\ny <- log(-1)\n```\n\ntext\n\n```{r}\nz <- 2\n```\n\ntext\n\n' },
		console: { orders: [[1, 0, 2], [1, 2, 0], [2, 1, 0]], deadEnds: [[0, 2], [2, 0]] },
		knit:    { orders: [[1, 0, 2], [1, 2, 0], [2, 1, 0]], deadEnds: [[0, 2], [2, 0]] } },
	{ name:    'w17-warn-in-function-set', files:   { 'nb.Rmd': '```{r}\nstrict <- function() options(warn = 2)\n```\n\ntext\n\n```{r}\nstrict()\n```\n\ntext\n\n```{r}\nx <- as.numeric("b")\n```\n\ntext\n\n' },
		console: { orders: [[0, 2, 1], [2, 0, 1]], deadEnds: [[0, 1]] },
		knit:    { orders: [[0, 2, 1], [2, 0, 1]], deadEnds: [[0, 1]] } },
	{ name:    'w18-warn-gamma', files:   { 'nb.Rmd': '```{r}\noptions(warn = 2)\n```\n\ntext\n\n```{r}\ng <- gamma(0)\n```\n\ntext\n\n```{r}\nf <- factorial(0)\n```\n\ntext\n\n' },
		console: { orders: [[1, 0, 2], [1, 2, 0], [2, 1, 0]], deadEnds: [[0, 2], [2, 0]] },
		knit:    { orders: [[1, 0, 2], [1, 2, 0], [2, 1, 0]], deadEnds: [[0, 2], [2, 0]] } }
];

const key = (orders: readonly (readonly number[])[]) => orders.map(o => o.join(',')).sort();
/* the functions the notebooks call from packages, as the signature database of flowR knows them */
const SigDb = fakeSigDb({
	MASS:    [expFn('fractions')],
	dplyr:   [expFn('filter')],
	ggplot2: ['ggplot', 'aes', 'geom_point', 'geom_smooth', 'theme_set', 'theme_minimal'].map(f => expFn(f))
});
const Modes = { console: CellRunner.Session, knit: CellRunner.Knitr } as const;

describe('Notebook cell orders of the audit notebooks against R', withTreeSitter(parser => {
	for(const c of AuditCases) {
		describe(c.name, () => {
			for(const [mode, runner] of Object.entries(Modes) as [keyof typeof Modes, CellRunner][]) {
				const truth = c[mode];
				const flowr = async(r: CellRunner = runner) => {
					const analyzer = await analyze(parser, { request: 'file', content: 'nb.Rmd' }, { files: Object.entries(c.files).map(([f, t]) => new FlowrInlineTextFile(f, t)), sigDb: SigDb });
					const facts = await analyzeNotebook(analyzer, undefined, r);
					const all = workingOrders(facts, true).toArray();
					return { orders: all.filter(o => o.length === facts.length), deadEnds: all.filter(o => o.length < facts.length) };
				};
				test(`${mode}: no order or dead end that runs in R is missing`, async() => {
					const { orders, deadEnds } = await flowr();
					const runs = [...orders, ...deadEnds];
					for(const o of truth.orders) {
						assert.includeDeepMembers(key(orders), key([o]), `R runs ${o.join(',')}`);
					}
					for(const d of truth.deadEnds) {
						assert.isTrue(runs.some(o => d.every((x, k) => o[k] === x)), `R runs ${d.join(',')} before it gets stuck`);
					}
				});
				(truth.imprecise === undefined ? test : test.fails)(`${mode}: the orders and dead ends are those of R${truth.imprecise === undefined ? '' : ` (imprecise: ${truth.imprecise})`}`, async() => {
					const { orders, deadEnds } = await flowr();
					assert.deepStrictEqual(key(orders), key(truth.orders));
					assert.deepStrictEqual(key(deadEnds), key(truth.deadEnds));
				});
			}
		});
	}
}));
