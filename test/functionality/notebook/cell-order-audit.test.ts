import { assert, describe, test } from 'vitest';
import { withTreeSitter } from '../_helper/shell';
import { analyze } from '../_helper/analyzer';
import { FlowrInlineTextFile } from '../../../src/project/context/flowr-file';
import { analyzeNotebook, workingOrders } from '../../../src/notebook/cell-order';
import { expFn, fakeSigDb } from '../_helper/sigdb';
import { CellRunner } from '../../../src/project/plugins/file-plugins/files/cell-runner';

/*
 * Notebooks with the orders of their cells that run in R (every permutation in a fresh `Rscript --vanilla`, R 4.6, knitr 1.51): `console` runs all cells in one session,
 * `knit` runs `knitr::knit` (`error = FALSE`, left out where equal), both stopping at the first error. `'012 021 / 02'` lists the orders 0,1,2 and 0,2,1 and the dead end 0,2
 * (a prefix no cell extends), by cell indices skipping `eval = FALSE` chunks; a cell starting with `#|` has the rest of its chunk header on that line. flowR must miss none;
 * `imprecise` pins what it promises beyond, and why. `w`: warnings as errors, `c`: binding or removing under conditions, `k`: knitr, `e`: the global environment.
 */
interface AuditCase {
	readonly name:       string
	readonly cells:      readonly string[]
	readonly files?:     Readonly<Record<string, string>>
	readonly console:    string
	readonly knit?:      string
	readonly imprecise?: { readonly why: string, readonly console?: string, readonly knit?: string }
}

const AuditCases: readonly AuditCase[] = [
	{ name: '01-defuse', cells: ['x <- 1', 'y <- x + 1', 'z <- y * 2'], console: '012' },
	{ name: '02-redef', cells: ['d <- 1:10', 'd <- d[d > 3]', 'm <- mean(d)'], console: '012 021' },
	{ name: '03-library', cells: ['library(MASS)', 'f <- fractions(0.5)', 'x <- 1'], console: '012 021 201' },
	{ name: '04-library-ggplot', cells: ['library(ggplot2)', 'p <- ggplot(mtcars, aes(mpg, wt)) + geom_point()', 'x <- 1'], console: '012 021 201' },
	{ name: '05-rm', cells: ['x <- 1', 'y <- x', 'rm(x)'], console: '012 201 / 02' },
	{ name: '06-rmall', cells: ['library(MASS)', 'x <- 1', 'rm(list = ls())', 'f <- fractions(0.5)'], console: '0123 0132 0213 0231 0312 0321 1023 1032 1203 2013 2031 2103' },
	{ name: '07-plot', cells: ['plot(1:10)', 'abline(h = 1)', 'x <- 1'], console: '012 021 201', knit: ' / 02 20' },
	{ name: '08-evalfalse', cells: ['x <- 1', '#|, eval = FALSE\nrm(x)', 'y <- x'], console: '01' },
	{ name: '09-options', cells: ['options(warn = 2)', 'x <- as.integer("a")', 'y <- 1'], console: '102 120 210 / 02 20' },
	{ name: '10-setenv', cells: ['Sys.setenv(INPUT = "in.csv")', 'd <- read.csv(Sys.getenv("INPUT"))', 'y <- 1'], files: { 'in.csv': 'a,b\n' }, console: '012 021 201', imprecise: { why: 'without Sys.setenv, Sys.getenv("INPUT") gives "" and read.csv fails, but the variable may come from outside of the notebook, so flowR does not take it as absent', console: '012 021 102 120 201 210', knit: '012 021 102 120 201 210' } },
	{ name: '11-setwd', cells: ['setwd("sub")', 'd <- read.csv("in.csv")', 'y <- 1'], files: { 'sub/in.csv': 'a,b\n' }, console: '012 021 201', knit: ' / 02 20', imprecise: { why: 'knitr resets the directory, so in.csv is read from the directory of the document, which lacks it; flowR does not take a file the project lacks as absent', knit: '012 021 102 120 201 210' } },
	{ name: '12-files', cells: ['write.csv(data.frame(a = 1), "out.csv")', 'd <- read.csv("out.csv")', 'y <- 1'], console: '012 021 201' },
	{ name: '13-random', cells: ['set.seed(1)', 'x <- sample(10, 1)', 'y <- 1'], console: '012 021 102 120 201 210' },
	{ name: '14-columns', cells: ['d <- data.frame(a = 1:3)', 'd$b <- d$a * 2', 'v <- d[, "b"]'], console: '012' },
	{ name: '15-closure', cells: ['f <- function() x + 1', 'x <- 1', 'y <- f()'], console: '012 102' },
	{ name: '16-superassign', cells: ['g <- function() x <<- 1', 'g()', 'y <- x + 1'], console: '012' },
	{ name: '17-superassign-top', cells: ['x <<- 1', 'y <- x + 1', 'z <- 1'], console: '012 021 201' },
	{ name: '18-assign', cells: ['assign("x", 1)', 'y <- x + 1', 'z <- 1'], console: '012 021 201' },
	{ name: '19-source', cells: ['source("helpers.R")', 'y <- helper(1)', 'z <- 1'], files: { 'helpers.R': 'helper <- function(v) v + 1\n' }, console: '012 021 201' },
	{ name: '20-attach', cells: ['d <- data.frame(a = 1:3)', 'attach(d)', 'v <- a + 1'], console: '012' },
	{ name: '21-rmsetdiff', cells: ['x <- 1', 'y <- 2', 'rm(list = setdiff(ls(), "x"))', 'z <- y'], console: '0132 0213 1032 1302 1320 2013 2103 2130 / 012 102 120' },
	{ name: '22-conddef', cells: ['if (FALSE) x <- 1', 'y <- x + 1', 'z <- 1'], console: ' / 02 20' },
	{ name: '23-exists', cells: ['x <- 1', 'if (!exists("x")) stop("no x")', 'z <- 1'], console: '012 021 201' },
	{ name: '24-rm-plot', cells: ['library(MASS)', 'plot(1:10)', 'rm(list = ls())', 'abline(h = fractions(0.5))'], console: '0123 0132 0213 1023 1032 1203 2013 2103', knit: ' / 012 021 102 120 201 210' },
	{ name: '25-funcdef-uses-lib', cells: ['library(MASS)', 'h <- function(v) fractions(v)', 'y <- h(0.5)'], console: '012 102' },
	{ name: '26-dev-off', cells: ['plot(1:10)', 'dev.off()', 'abline(h = 1)'], console: '021 / 01', knit: ' / 01 10' },
	{ name: '27-require', cells: ['require(MASS)', 'f <- fractions(0.5)', 'x <- 1'], console: '012 021 201' },
	{ name: '28-pipe-lib', cells: ['library(dplyr)', 'd <- mtcars |> filter(mpg > 20)', 'x <- 1'], console: '012 021 201' },
	{ name: '29-local-shadow', cells: ['x <- 1', 'f <- function(x) x + 1', 'y <- f(2)'], console: '012 102 120' },
	{ name: '30-loop-def', cells: ['for (i in 1:3) x <- i', 'y <- x + 1', 'z <- 1'], console: '012 021 201' },
	{ name: '31-conddef-rt', cells: ['set.seed(1)\nif (runif(1) > 2) x <- 1', 'y <- x + 1', 'z <- 1'], console: ' / 02 20' },
	{ name: 'c01-cond-runif-never', cells: ['if (runif(1) > 2) x <- 1', 'y <- x + 1', 'z <- 1'], console: ' / 02 20' },
	{ name: 'c02-cond-runif-always', cells: ['if (runif(1) < 2) x <- 1', 'y <- x + 1', 'z <- 1'], console: '012 021 201' },
	{ name: 'c03-cond-rm-never', cells: ['x <- 1', 'if (runif(1) > 2) rm(x)', 'print(x)'], console: '012 021 102' },
	{ name: 'c04-cond-rm-unknown', cells: ['x <- 1', 'if (Sys.getenv("NOPE") == "yes") rm(x)', 'print(x)'], console: '012 021 102' },
	{ name: 'c05-cond-empty-loop', cells: ['for (i in seq_len(0)) x <- 1', 'print(x)', 'z <- 1'], console: ' / 02 20' },
	{ name: 'c06-cond-while-false-rm', cells: ['x <- 1', 'while (FALSE) rm(x)', 'print(x)'], console: '012 021 102' },
	{ name: 'c07-cond-rbinom-never', cells: ['if (rbinom(1, 1, 0.5) == 2) x <- 1', 'print(x)', 'z <- 1'], console: ' / 02 20' },
	{ name: 'c08-cond-both-branches', cells: ['if (exists("y")) x <- 1 else x <- 2', 'print(x)', 'y <- 1'], console: '012 021 201' },
	{ name: 'c09-cond-detach-never', cells: ['library(MASS)', 'if (runif(1) > 5) detach("package:MASS")', 'f <- fractions(0.5)'], console: '012 021 102' },
	{ name: 'c10-cond-dev-off-never', cells: ['plot(1:10)', 'if (runif(1) > 2) dev.off()', 'abline(h = 1)'], console: '012 021 102', knit: ' / 01 10' },
	{ name: 'c11-cond-rm-true', cells: ['x <- 1', 'if (TRUE) rm(x)', 'print(x)'], console: '021 102 / 01' },
	{ name: 'c12-cond-superassign', cells: ['f <- function() if (runif(1) > 2) x <<- 1', 'f()', 'print(x)'], console: ' / 01' },
	{ name: 'c13-cond-rmall-unknown', cells: ['x <- 1', 'if (nchar(Sys.getenv("NOPE")) > 0) rm(list = ls())', 'print(x)'], console: '012 021 102' },
	{ name: 'c14-cond-runif-scaled', cells: ['u <- runif(1, 5, 10)', 'if (u < 4) x <- 1', 'print(x)'], console: ' / 01' },
	{ name: 'running-example', cells: ['#| setup\nlibrary(ggplot2)\ntheme_set(theme_minimal())', '#| load\ndata <- read.csv("survey.csv")\ndata <- na.omit(data)', '#| analysis\nmodel <- lm(score ~ age, data = data)\nsummary(model)\nggplot(data, aes(age, score)) +\n  geom_point() + geom_smooth(method = "lm")', '#| filter\n# drop participants under 18 (written last)\ndata <- subset(data, age >= 18)\nnrow(data)', '#| cleanup\nrm(data)\ngc()'], files: { 'survey.csv': '"age","score"\n18,54\n25,44\n52,62\n49,59\n53,NA\n56,75\n44,63\n21,47\n33,67\n23,64\n68,76\n53,72\n61,65\n53,72\n21,67\n50,65\n15,NA\n42,69\n57,73\n58,65\n18,69\n53,60\n50,68\n22,38\n22,55\n69,80\n67,66\n31,52\n29,65\n38,55\n25,60\n53,52\n35,49\n64,66\n19,47\n53,77\n28,66\n23,51\n24,62\n42,70\n' }, console: '01234 01324 04123 04132 10234 10324 13024 40123 40132 41023 41032 41302 / 0124 0134 014 1024 1034 104 1304 1340 140' },
	{ name: 'w01-warn-coerce', cells: ['options(warn = 2)', 'x <- as.numeric("a")', 'y <- 1'], console: '102 120 210 / 02 20' },
	{ name: 'w02-warn-suppressed', cells: ['options(warn = 2)', 'x <- suppressWarnings(as.numeric("a"))', 'y <- 1'], console: '012 021 102 120 201 210' },
	{ name: 'w03-warn-restore', cells: ['op <- options(warn = 2)', 'z <- log(-1)', 'options(op)'], console: '021 102' },
	{ name: 'w04-warn-in-function', cells: ['options(warn = 2)', 'f <- function() as.numeric("a")', 'f()'], console: '120 / 01 10' },
	{ name: 'w05-warn-trycatch', cells: ['options(warn = 2)', 'r <- tryCatch(warning("w"), warning = function(w) 1)', 'y <- 1'], console: '012 021 102 120 201 210' },
	{ name: 'w06-warn-calling-handler', cells: ['options(warn = 2)', 'withCallingHandlers(sqrt(-1), warning = function(w) invokeRestart("muffleWarning"))', 'y <- 1'], console: '012 021 102 120 201 210' },
	{ name: 'w07-warn-reset', cells: ['options(warn = 2)', 'options(warn = 0)', 'warning("x")'], console: '012 120 201 210 / 10' },
	{ name: 'w08-warn-try', cells: ['options(warn = 2)', 'r <- try(log(-1), silent = TRUE)', 'y <- 1'], console: '012 021 102 120 201 210' },
	{ name: 'w09-warn-level-one', cells: ['options(warn = 1)', 'i <- as.integer("a")', 'y <- 1'], console: '012 021 102 120 201 210' },
	{ name: 'w10-warn-conditional-set', cells: ['if (Sys.getenv("NOPE") == "yes") options(warn = 2)', 'x <- as.numeric("a")', 'y <- 1'], console: '012 021 102 120 201 210' },
	{ name: 'w11-warn-variable', cells: ['options(warn = 2)', 'v <- "a"', 'n <- as.numeric(v)'], console: '120 / 01 10' },
	{ name: 'w12-warn-mean-max', cells: ['options(warn = 2)', 'm <- mean("a")', 'k <- max()'], console: '120 210 / 0 10 20' },
	{ name: 'w13-warn-nested-functions', cells: ['g <- function() warning("w")', 'h <- function() g()', 'options(warn = 2)', 'h()'], console: '0132 1032 / 012 021 102 120 201 210' },
	{ name: 'w14-warn-none', cells: ['options(warn = 2)', 'a <- as.numeric("1")', 'b <- sqrt(4)'], console: '012 021 102 120 201 210' },
	{ name: 'w15-warn-unforced-promise', cells: ['options(warn = 2)', 'f <- function(x) 1', 'f(as.numeric("a"))'], console: '012 102 120' },
	{ name: 'w16-warn-same-cell', cells: ['options(warn = 2); x <- 1', 'y <- log(-1)', 'z <- 2'], console: '102 120 210 / 02 20' },
	{ name: 'w17-warn-in-function-set', cells: ['strict <- function() options(warn = 2)', 'strict()', 'x <- as.numeric("b")'], console: '021 201 / 01' },
	{ name: 'w18-warn-gamma', cells: ['options(warn = 2)', 'g <- gamma(0)', 'f <- factorial(0)'], console: '102 120 210 / 02 20' },
	{ name: 'w26-redef-later', cells: ['options(warn = 2)', 'l <- log(-1)', 'log <- function(x) 1'], console: '021 102 120 201 210', imprecise: { why: 'a cell binds log, so flowR takes no call of log for the one of R', console: '012 021 102 120 201 210', knit: '012 021 102 120 201 210' } },
	{ name: 'w19-s3-method', cells: ['options(warn = 2)', 'm <- mean("a")', 'mean.character <- function(x, ...) 1'], console: '021 102 120 201 210', imprecise: { why: 'a cell defines a method of mean, so flowR takes no call of mean for the one of R', console: '012 021 102 120 201 210', knit: '012 021 102 120 201 210' } },
	{ name: 'w20-warn-reset-in-fn', cells: ['options(warn = 2)', 'f <- function() { options(warn = 0); log(-1) }', 'f()'], console: '012 102 120' },
	{ name: 'w21-string-name', cells: ['options(warn = 2)', 'options("warn" = 0)', 'w <- as.numeric("a")'], console: '012 120 201 210 / 10' },
	{ name: 'w22-rm-missing', cells: ['options(warn = 2)', 'rm(x)', 'x <- 1'], console: '021 102 120 201 210' },
	{ name: 'w23-otel', cells: ['options(warn = 2)', 'library(otel)', 'l <- log(-1)'], console: '012 102 120 201 210', imprecise: { why: 'a package the notebook attaches exports log, so flowR takes no call of log for the one of R', console: '012 021 102 120 201 210', knit: '012 021 102 120 201 210' } },
	{ name: 'w24-complex', cells: ['options(warn = 2)', 'z <- as.complex("1+2i")', 'y <- 1'], console: '012 021 102 120 201 210' },
	{ name: 'w25-same-cell-redef', cells: ['options(warn = 2)', 'l <- log(-1)', 'log <- function(x) 1; l2 <- log(-1)'], console: '021 102 120 201 210', imprecise: { why: 'a cell binds log, so flowR takes no call of log for the one of R', console: '012 021 102 120 201 210', knit: '012 021 102 120 201 210' } },
	{ name: 'c15-runif-redef', cells: ['if (runif(1) > 2) x <- 1', 'runif <- function(n, ...) 5', 'print(x)'], console: '102 / 01', imprecise: { why: 'a cell binds runif, so flowR does not fold the draw', console: '012 021 102', knit: '012 021 102' } },
	{ name: 'c16-warn-arg-other-cell', cells: ['options(warn = 2)', 's <- "a"', 'w <- as.numeric(s)', 's <- "1"'], console: '0132 0321 1032 1203 1230 1302 1320 3021 3120 3201 3210 / 031 301 310', imprecise: { why: 'two cells bind s, so flowR does not know which value as.numeric gets', console: '0123 0132 0312 0321 1023 1032 1203 1230 1302 1320 3012 3021 3102 3120 3201 3210', knit: '0123 0132 0312 0321 1023 1032 1203 1230 1302 1320 3012 3021 3102 3120 3201 3210' } },
	{ name: 'c17-ifelse-draw', cells: ['y <- ifelse(runif(1) > 2, stop("no"), 1)', 'z <- 1'], console: '01 10' },
	{ name: 'c18-switch-draw', cells: ['switch(as.character(rbinom(1, 1, 0.5)), "0" = { x <- 1 }, "1" = { x <- 2 })', 'print(x)'], console: '01' },
	{ name: 'c19-runif-redef-fn-arg', cells: ['if (runif(1) > 2) x <- 1', 'runif <- function(n, min = 0, max = 1) 5', 'print(x)', 'rm(runif)'], console: '1023 1032 3102 / 013 031 130 301', imprecise: { why: 'a cell binds runif, so flowR does not fold the draw', console: '0123 0132 0213 0231 0312 0321 1023 1032 1302 3012 3021 3102', knit: '0123 0132 0213 0231 0312 0321 1023 1032 1302 3012 3021 3102' } },
	{ name: 'c20-cond-literal-redef-T', cells: ['if (T) x <- 1', 'T <- FALSE', 'print(x)'], console: '012 021 / 10', imprecise: { why: 'T read before a cell binds it is TRUE, which flowR does not follow', console: '012 021 102', knit: '012 021 102' } },
	{ name: 'k01-knit-exit', cells: ['knitr::knit_exit()', 'x <- 1', 'print(x)'], console: '012 102 120', knit: '012 021 102 120' },
	{ name: 'c21-cond-name-two-cells', cells: ['k <- FALSE', 'if (k) x <- 1', 'k <- TRUE', 'print(x)'], console: '0213 2103 2130 / 012 201', imprecise: { why: 'two cells bind k, so flowR does not fold the condition', console: '0123 0132 0213 2013 2103 2130', knit: '0123 0132 0213 2013 2103 2130' } },
	{ name: 'e01-dot-name-rmall', cells: ['.x <- 1', 'rm(list = ls())', 'print(.x)'], console: '012 021 102' },
	{ name: 'e02-rm-pattern', cells: ['ax <- 1; b <- 2', 'rm(list = ls(pattern = "^a"))', 'print(b)', 'print(ax)'], console: '0231 0312 0321 1023 1032 / 012 021', imprecise: { why: 'ls(pattern = ...) may list only some names, so flowR takes rm to remove none for sure', console: '0123 0132 0213 0231 0312 0321 1023 1032', knit: '0123 0132 0213 0231 0312 0321 1023 1032' } },
	{ name: 'c22-cond-dataset-name', cells: ['if (is.data.frame(iris)) x <- 1', 'iris <- 5', 'print(x)'], console: '012 021 / 10', imprecise: { why: 'iris read before a cell binds it is the data set of R, so flowR does not fold the condition', console: '012 021 102', knit: '012 021 102' } },
	{ name: 'w27-library-through-lapply', cells: ['options(warn = 2)', 'invisible(lapply("otel", library, character.only = TRUE))', 'l <- log(-1)'], console: '012 102 120 201 210', imprecise: { why: 'a package attached through lapply may export log, so flowR takes no call of log for the one of R', console: '012 021 102 120 201 210', knit: '012 021 102 120 201 210' } },
	{ name: 'w28-rm-envir', cells: ['e <- new.env(); assign("x", 1, envir = e)', 'options(warn = 2)', 'rm(x, envir = e)'], console: '012 021 102' },
	{ name: 'e03-globalenv-member-cond', cells: ['u <- runif(1, 5, 10)', '.GlobalEnv$u <- 1', 'if (u < 4) x <- 1', 'print(x)'], console: '0123 1203 1230 / 021 102', imprecise: { why: 'two cells bind u, so flowR does not fold the condition', console: '0123 0213 0231 1023 1203 1230', knit: '0123 0213 0231 1023 1203 1230' } },
	{ name: 'e04-globalenv-member', cells: ['.GlobalEnv$u <- 1', 'print(u)', 'y <- 1'], console: '012 021 201' },
	{ name: 'col01-assign-pipe-select', cells: ['library(dplyr)\nlibrary(magrittr)\nd <- as_tibble(mtcars)', 'd %<>% select(mpg, wt)', 'm <- lm(mpg ~ wt, data = d)'], console: '012 021' },
	{ name: 'col02-own-column-shadowed', cells: ['d <- data.frame(n = 1:3)\ns <- subset(d, n > 1)', 'n <- 10', 'd <- data.frame(x = 1)'], console: '012 021 102 120 201 210' },
	{ name: 'col03-mask-reads-own-name', cells: ['library(dplyr)', 'cyl <- head(mtcars) %>% mutate(k = cyl * 2)', 's <- cyl$k'], console: '012' },
	{ name: 'col04-reshape-after-select', cells: ['library(dplyr)\nlibrary(tidyr)\nd <- data.frame(id = c(1, 1), year = c(2020, 2021), rank = 1:2, junk = 0)', 'w <- d %>% select(id, year, rank) %>% pivot_wider(names_from = year, values_from = rank)', 'm <- w %>% filter(`2021` > 1)'], console: '012' },
	{ name: 'col05-dataset-column-shadowed', cells: ['cyl <- 3', 'd <- subset(mtcars, cyl > 4)', 'rm(cyl)'], console: '012 021 102 120 201 210' },
	{ name: 'col06-unknown-columns-shadowed', cells: ['d <- subset(head(mtcars), cyl > 4)', 'cyl <- 3', 'rm(cyl)'], console: '012 021 102 120 201 210' },
	{ name: 'col07-package-value', cells: ['library(dplyr)', 'n <- 10', 'print(n)'], console: '012 021 102 120' },
	{ name: 'col08-formula-dot', cells: ['library(dplyr)\nlibrary(magrittr)\nd <- data.frame(y = 1:5, x = c(2, 1, 4, 3, 5))', 'd %<>% mutate(z = x^2)', 'm <- lm(y ~ ., data = d)'], console: '012 021' },
	{ name: 'col09-pipe-placeholder', cells: ['library(dplyr)\nd <- as_tibble(mtcars)', 'm <- d %>% lm(mpg ~ wt, data = .)', 'wt <- 2'], console: '012 021 201' },
	{ name: 'col10-count-column', cells: ['library(dplyr)\nd <- tibble(a = c(1, 1, 2))', 'd <- d %>% count(a)', 'v <- d %>% filter(n > 1)', 'n <- 3'], console: '0123 0132 0312 0321 3012 3021', imprecise: { why: 'dplyr exports a function n, so flowR takes it for what filter reads where the data may lack the column', console: '0123 0132 0213 0231 0312 0321 3012 3021', knit: '0123 0132 0213 0231 0312 0321 3012 3021' } },
];

const rmd = (cells: readonly string[]) => cells.map(c => {
	const [head, ...code] = c.startsWith('#|') ? c.slice(2).split('\n') : ['', c];
	return `\`\`\`{r${head}}\n${code.join('\n')}\n\`\`\`\n`;
}).join('\ntext\n\n');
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
