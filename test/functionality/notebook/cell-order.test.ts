import { log10Factorial } from '../../../src/util/numbers';
import { assert, describe, test } from 'vitest';
import { uniqueArray } from '../../../src/util/collections/arrays';
import { withTreeSitter } from '../_helper/shell';
import { analyze, testAnalyzerBuilder } from '../_helper/analyzer';
import { FlowrInlineTextFile } from '../../../src/project/context/flowr-file';
import { CellOrderMermaid } from '../../../src/notebook/cell-order-mermaid';
import { CellGraph } from '../../../src/notebook/cell-graph';
import { describeOrder } from '../../../src/notebook/order-text';
import { CellMoves, mayMove, possibleOrders, RunsPerCell } from '../../../src/notebook/runs-per-cell';
import { DfEdge, EdgeType } from '../../../src/dataflow/graph/edge';
import { countOrders, affectedCells, workingOrders, completes, firstWorkingOrder, runsOf } from '../../../src/notebook/order-search';
import { countOrdersOverStates, interactionGroups, estimateOrders, boundOrders } from '../../../src/notebook/order-count';
import { runsFrom, sessionsAlong, checkOrder } from '../../../src/notebook/cell-session';
import { analyzeNotebook } from '../../../src/notebook/cell-order';
import { CellResource, type CellFacts } from '../../../src/notebook/cell-facts-model';
import { describeFailure, describeLinks, describeNextStep, describeRunStates } from '../../../src/notebook/cell-texts';
import { HazardKind, orderHazards } from '../../../src/notebook/order-hazards';
import { reorderCells } from '../../../src/notebook/reorder-cells';
import { nextSteps, NextStep } from '../../../src/notebook/next-steps';
import { runStates } from '../../../src/notebook/run-states';
import type { KnownParser } from '../../../src/r-bridge/parser';
import { CellRunner } from '../../../src/project/plugins/file-plugins/files/cell-runner';
import { expFn, fakeSigDb } from '../_helper/sigdb';
import { type NotebookFormat, NotebookFormats, NotebookText } from '../_helper/notebook';
import type { SigDbSource } from '../../../src/project/plugins/package-version-plugins/flowr-analyzer-package-versions-sigdb-plugin';

const rmd = (cells: readonly string[]) => NotebookText.rmd(cells);
const Formats = NotebookFormats;
type Format = NotebookFormat;

async function factsOf(parser: KnownParser, cells: readonly string[], sigDb?: SigDbSource | false, format: Format = 'rmd') {
	const [file, text] = Formats[format];
	const analyzer = await analyze(parser, { request: 'file', content: file }, { files: [new FlowrInlineTextFile(file, text(cells))], sigDb });
	return analyzeNotebook(analyzer);
}
const scriptFacts = (parser: KnownParser, cells: readonly string[]) => factsOf(parser, cells, undefined, 'script');

const DplyrVerbs = fakeSigDb({ dplyr: [expFn('select'), expFn('rename'), expFn('filter'), expFn('summarise'), expFn('n'), expFn('across'), expFn('arrange')] });

const key = (orders: readonly (readonly number[])[]) => orders.map(o => o.join(',')).sort();

describe('Notebook cell orders', withTreeSitter(parser => {
	function orders(name: string, cells: readonly string[], expected: readonly (readonly number[])[], sigDb?: SigDbSource | false, format: Format = 'rmd') {
		test(`${name} (${format})`, async() => {
			const facts = await factsOf(parser, cells, sigDb, format);
			assert.lengthOf(facts, cells.length, 'every cell is found');
			assert.deepStrictEqual(key(workingOrders(facts).toArray()), key(expected));
		});
	}
	describe('general', () => {
		orders('simple', ['x <- 1', 'y <- 2', 'print(x + y)'], [[0, 1, 2], [1, 0, 2]]);
		/* a name keeps its meaning in backticks, so the orders are those of the plain spelling */
		test.each<[string, readonly string[]]>([
			['the frame of a data mask', ['@d <- data.frame(a = 1)', '@d$b <- 2', 'print(with(@d, b))']],
			['a column', ['d <- data.frame(a = 1)', 'd$@d <- 2', 'print(with(d, @d))']],
			['a column assigned within', ['df <- data.frame(a = 1)', 'print(with(df, @d))', 'df <- within(df, { @d <- 2 })']],
			['a dropped column', ['df <- data.frame(d = 1, b = 2)', 'print(with(df, @d))', 'df <- subset(df, select = -@d)']],
			['the element of a list', ['ff <- list()', 'ff$@d <- function() y', 'ff$@d()', 'y <- 1']],
			['an alias', ['d <- function() y', 'g <- @d', 'g()', 'y <- 1']]
		])('backticks around %s', async(_, cells) => {
			const [plain, quoted] = await Promise.all(['d', '`d`'].map(async d => key(workingOrders(await factsOf(parser, cells.map(c => c.replaceAll('@d', d)))).toArray())));
			assert.isNotEmpty(plain);
			assert.deepStrictEqual(quoted, plain);
		});
		/* checked in R: every spelling names the same `x`, so reading it first stops with "object 'x' not found" */
		orders('a read in backticks', ['print(`x`)', 'x <- 1'], [[1, 0]]);
		orders('a function body reading in backticks', ['f <- function() `x`\nf()', 'x <- 1'], [[1, 0]]);
		orders('a promise forced in backticks', ['delayedAssign("x", z)', 'z <- 1', 'print(`x`)'], [[0, 1, 2], [1, 0, 2]]);
		orders('a definition by a string', ['"x" <- 1', 'print(x)'], [[0, 1]]);
		orders('a definition by a raw string', ['assign(r"(x)", 1)', 'print(x)'], [[0, 1]]);
		orders('one path', ['x <- 5', 'y <- x + 1', 'print(x + y)'], [[0, 1, 2]]);
		orders('no dependencies', ['print(1)', 'print(2)', 'print(3)'], [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]);
		orders('one path with control dependencies', ['if (TRUE) {\n\tx <- 5\n}', 'print(y)', 'y <- x + 1'], [[0, 2, 1]]);
		orders('function definition', ['foo(y)', 'y <- 4', 'foo <- function(x) {\n  print(x)\n}'], [[1, 2, 0], [2, 1, 0]]);
		orders('cycle', ['x <- y', 'y <- z', 'z <- x'], [[]]);
		orders('self loop', ['x <- x + 1', 'x <- 2', 'print(x)'], [[1, 0, 2], [1, 2, 0]]);
		orders('multiple definitions in one cell', ['x <- 2\nx <- x + 1', 'print(x)'], [[0, 1]]);
		/* found by the counterexample rounds: changing part of a name needs the name, here bound only by a later cell */
		/* found by the full evaluation: once the own `mean` is removed, R finds its own again */
		orders('removing a function shadowing one of R leaves that of R', ['x <- 1:10', 'mean <- function(x) x + 2\nrm(mean)\nmean(x)'], [[0, 1]], undefined, 'script');
		orders('a cell that removes what it reads lacks it in every order', ['rm(list = ls()); a <- a + 1', 'a <- 3'], [[1]], undefined, 'script');
		/* checked in R (knitr 1.52): R seeds the generator itself, so reading it never fails, however deep the draw */
		orders('drawing random numbers runs in any order', ['a <- lapply(1:2, function(s) lapply(1:3, function(x) { sample(1:3, 1); matrix(0, 1) }))', 'b <- lapply(1:2, function(s) lapply(1:3, function(x) { sample(1:3, 1); matrix(0, 1) }))'], [[0, 1], [1, 0]]);
		orders('reading a file through the apply family reads the generator softly', ['library(data.table)\nDAT <- lapply(c("a.csv"), fread)', 'samp <- sample(length(DAT), 9)'], [[0, 1]], fakeSigDb({ 'data.table': [expFn('fread')] }));
		orders('clearing the global environment leaves the functions of R', ['rm(list = ls()); barplot(1:3)', 'x <- 1'], [[0, 1], [1, 0]], undefined, 'script');
		/* checked in R (knitr 1.52): gather selects the column reg1, which the removal of the variables does not touch */
		orders('clearing the global environment leaves the columns a data mask reads', ['library(dplyr)\nlibrary(tidyr)\nrm(list = ls())\nd <- data.frame(x = 1:3)\ncv <- d %>% mutate(reg1 = x + 1) %>% gather(model, reg, reg1)\nreg1 <- 5', 'print(cv)'], [[0, 1]], fakeSigDb({ dplyr: [expFn('mutate')], tidyr: [expFn('gather')] }));
		orders('a read exists guards runs either way', ['if (exists("c")) print(c)', 'c <- 1'], [[0, 1], [1, 0]], undefined, 'script');
		orders('a guarded read after a removal of the cell runs as well', ['rm(a); if (exists("a")) print(a)', 'a <- 1'], [[0, 1], [1, 0]], undefined, 'script');
		/* many calls take a function as any value (checked in R: `glimpse(df)`, `c(q, 1)`), so a name R binds to a function keeps no order from running */
		orders('a name R binds to a function keeps no order from running', ['print(c)', 'c <- 1'], [[0, 1], [1, 0]], undefined, 'script');
		/* checked in R: `grepl("a", c)` cannot coerce the function to a character vector */
		orders('unless the call it is handed to takes no function', ['grepl("a", c)', 'c <- "a"'], [[1, 0]], undefined, 'script');
		/* checked in R: `lm(y ~ x, data = data)`, `with(df, 1)` and `subset(df, y > 0)` stop with the function in place of the data */
		orders('data named like a function of R is no data', ['lm(y ~ x, data = data)', 'data <- data.frame(x = 1, y = 1)'], [[1, 0]], undefined, 'script');
		/* checked in R: a data mask asks the data first */
		orders('a name the data has is its column', ['library(ggplot2)\nd <- data.frame(x = 1:3)\nggplot(d, aes(x = x))\nlm(y ~ z, data = data.frame(y = 1, z = 2))', 'x <- 2; z <- 1'], [[0, 1], [1, 0]], fakeSigDb({ ggplot2: [expFn('ggplot'), expFn('aes')] }), 'script');
		/* checked in R: the formula finds `wt` in the data, given by name or by position */
		orders('a formula reads the columns of a data set', ['wt <- 1', 'wilcox.test(wt ~ am, data = mtcars)\nwilcox.test(wt ~ am, mtcars)'], [[0, 1], [1, 0]], undefined, 'script');
		orders('a formula reads the columns of its data', ['wt <- 1', 'm <- t.test(wt ~ am, mtcars)'], [[0, 1], [1, 0]], undefined, 'script');
		orders('a formula reads the columns of data another cell makes', ['x <- 1', 'd <- data.frame(y = 1:3, x = 3:1)', 'm <- lm(y ~ x, data = d)'], [[0, 1, 2], [1, 0, 2], [1, 2, 0]], undefined, 'script');
		orders('a name the data lacks is a variable', ['library(ggplot2)\nd <- data.frame(y = 1:3)\nggplot(d, aes(x = x, y = y))', 'x <- 2'], [[1, 0]], fakeSigDb({ ggplot2: [expFn('ggplot'), expFn('aes')] }), 'script');
		orders('get finds the functions of R', ['rm(list = ls())', 'x <- get("c")'], [[0, 1], [1, 0]], undefined, 'script');
		/* checked in R: a generic of a package evaluates what it dispatches on, toJSON its data, but not what it is not stated to evaluate */
		orders('a package function evaluates the arguments it is stated to force', ['library(broom)\nlibrary(jsonlite)\ntidy(fit)\ntoJSON(m)', 'fit <- lm(mpg ~ wt, mtcars); m <- 1'], [[1, 0]], fakeSigDb({ broom: [expFn('tidy')], jsonlite: [expFn('toJSON')] }), 'script');
		/* checked in R: hist fails on a string, so the cell binding a number has to be the last one before it */
		orders('a call takes only the types it is stated to take', ['x <- "a"', 'x <- 2', 'hist(x)'], [[0, 1, 2], [1, 0], [1, 2, 0]], undefined, 'script');
		orders('the other arguments of such a function stay promises', ['library(jsonlite)\nm <- 1\ntoJSON(m, digits = d)', 'd <- 2'], [[0, 1], [1, 0]], fakeSigDb({ jsonlite: [expFn('toJSON')] }), 'script');
		/* checked in R: the function made inside `stepper` finds `delta` in the closure of the call */
		orders('a closure reads the parameters of the function around it', ['stepper <- function(f, delta = 0.01) {\n  h <- function(x) (f(x + delta) - f(x)) / delta\n  h(1)\n}', 'stepper(function(x) x^2)', 'delta <- 5'], [[0, 1, 2], [0, 2, 1], [2, 0, 1]]);
		orders('a closure returned reads them as well', ['stepper <- function(delta) function(x) x + delta', 'g <- stepper(1); g(2)', 'delta <- 5'], [[0, 1, 2], [0, 2, 1], [2, 0, 1]]);
		/* checked in R: the returned closure calls threePC's parameter f, whatever a later cell binds to f */
		orders('a returned closure calls the parameter of the function that made it', ['threePC <- function(f, delta = 0.01) function(x) (f(x + delta) - f(x - delta)) / (2 * delta)', 'e <- function(x) x^2\nd <- threePC(e)\nprint(d(0))', 'f <- function(x) sin(x)'], [[0, 1, 2], [0, 2, 1], [2, 0, 1]]);
		/* checked in R (knitr): every branch binds r, one of them twice, so the function never reads a global r */
		orders('a name every branch binds is local, also bound again within a branch', ['f <- function(a) {\n if (a > 0) {\n  r <- 2\n  if (r > 1) {\n   r <- 1\n  }\n } else if (a < 0) {\n  r <- 4\n } else {\n  r <- 3\n }\n r\n}', 'for (i in 1:3) {\n s <- f(10)\n}', 'r <- sum(s)'], [[0, 1, 2]]);
		orders('a name only some branches bind is read from outside', ['f <- function(a) {\n if (a > 0) {\n  r <- 2\n  if (r > 1) {\n   r <- 1\n  }\n }\n r\n}', 'for (i in 1:3) {\n s <- f(10)\n}', 'r <- 1'], [[0, 2, 1], [2, 0, 1]]);
		/* the methods R exports for subset and with mask their data as these do */
		orders('subset.data.frame reads the columns of its data', ['d <- data.frame(a = 1:3)', 'x <- subset.data.frame(d, a > 1)\ny <- with.default(d, a)', 'a <- 5'], [[0, 1, 2], [0, 2, 1], [2, 0, 1]]);
		/* checked in R: the call binds r globally before the read */
		orders('a function the cell calls binds a global for a later read', ['f <- function(n) {\n  r <- n * 2\n  assign("r", r, envir = .GlobalEnv)\n}', 'for (i in 1:2) {\n  f(i)\n  s <- r + 1\n}', 'g <- function() assign("r", 0, envir = .GlobalEnv)\ng()'], [[0, 1, 2], [0, 2, 1], [2, 0, 1]]);
		orders('a function bound globally only after the read binds nothing for it', ['f <- function(n) assign("r", n, envir = .GlobalEnv)', 's <- r + 1\nf(1)', 'r <- 5'], [[0, 2, 1], [2, 0, 1]]);
		orders('a definition of the cell after its read does not satisfy it', ['invisible(b)\nh <- function() b <<- 7; h()', 'b <- 1'], [[1, 0]], undefined, 'script');
		orders('get of a name the cell defines only later needs it', ['x <- get("b")\nh <- function() b <<- 7; h()', 'b <- 1'], [[1, 0]], undefined, 'script');
		/* checked in R: `b <- b + 1` fails without a global b and binds none, so `print(b)` never runs */
		orders('what local defines stays in its own environment', ['local({ b <- 9 })', 'b <- b + 1', 'print(b)'], [[0, 1], [1, 0]], undefined, 'script');
		orders('a partial definition needs what it changes', ['b[1] <- 5', 'b <<- 4'], [[1, 0]], undefined, 'script');
		orders('a partial definition after its definition in the cell needs nothing', ['b <- 1; b[1] <- 5', 'print(b)'], [[0, 1]], undefined, 'script');
		orders('partial definitions do not define', ['x<-data.frame()\nx$a <- x$a + 1\nx$b <- x$b + 1', 'x<-data.frame()'], [[0, 1], [1, 0]]);
		orders('unknown links to both', ['x <- 1', 'x <- function() { print("hi")  }', 'print(x)'], [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0]]);
		orders('a local definition satisfies a later read', ['x <- 1; print(x)', 'x <- 2'], [[0, 1], [1, 0]]);
		orders('a conditional local definition may satisfy a later read', ['if(u) x <- 1; print(x)', 'x <- 2'], [[0, 1], [1, 0]]);
		orders('all branches of an if bind for a later read', ['if(runif(1) > 0.5) x <- 1 else x <- 3\nprint(x)', 'library(dplyr)'], [[0, 1], [1, 0]]);
		orders('a call needs a function', ['a <- a()', 'a <- function() { return(1) }', 'x <- a == 1'], [[1, 0, 2]]);
		orders('a value read needs a value', ['x <- function() { return(1) }', 'x <- 5', 'print(x == 1)', 'print(x())'], [[0, 1, 2], [0, 3, 1, 2], [1, 0, 3], [1, 2, 0, 3]]);
		orders('a read of unknown use takes either', ['a <- a()', 'a <- function() { return(1) }', 'x <- identical(a, 1)'], [[1, 0, 2], [1, 2, 0]]);
		orders('attach and assignment in one cell', ['attach(list(x = function() "Test"))\nx <- 42', 'print(x)', 'print(x())'], [[0, 1, 2], [0, 2, 1]]);
		orders('function calls need their definition', ['f <- function() 1', 'f()'], [[0, 1]]);
		orders('calling a function reads what its body reads', ['g <- function() y', 'y <- 1', 'g()'], [[0, 1, 2], [1, 0, 2]]);
		orders('through the functions it calls', ['h <- function() y', 'g <- function() h()', 'y <- 1', 'g()'], [[0, 1, 2, 3], [0, 2, 1, 3], [1, 0, 2, 3], [1, 2, 0, 3], [2, 0, 1, 3], [2, 1, 0, 3]]);
		orders('parameters and locals of the body are its own', ['g <- function(a) { b <- a; b }', 'g(1)'], [[0, 1]]);
		orders('a package a helper function uses', ['f <- function(df) mutate(df)', 'library(dplyr)', 'f(x)'], [[0, 1, 2], [1, 0, 2]]);
		orders('reads in a function body are no reads of the cell', ['f <- function() y', 'y <- 1'], [[0, 1], [1, 0]]);
	});
	/* found by running the orders in R */
	describe('checked against R', () => {
		orders('a for loop binds its variable', ['for (i in 1:3) NULL', 'print(i)'], [[0, 1]], undefined, 'script');
		orders('a call may return a function', ['mk <- function() function() 1', 'g <- mk()', 'g()'], [[0, 1, 2]], undefined, 'script');
		/* `unknown` may come from the package flowR does not know; without any package, the call fails in every order (see below) */
		orders('a call of unknown result may give a function', ['library(unknownpkg)\ng <- unknown()', 'g()'], [[0, 1]], undefined, 'script');
		orders('attach binds the names of a list', ['attach(list(bb = 2))', 'print(bb)'], [[0, 1]], undefined, 'script');
		orders('a pipe operator needs its package', ['library(magrittr)', 'x <- 1:3 %>% sum'], [[0, 1]], undefined, 'script');
		orders('assign into another environment binds no global', ['e <- new.env()', 'assign("av", 1, envir = e)', 'print(av)', 'av <- 0'], [[0, 1, 3, 2], [0, 3, 1, 2], [0, 3, 2, 1], [3, 0, 1, 2], [3, 0, 2, 1], [3, 2, 0, 1]], undefined, 'script');
		orders('rm in another environment keeps the global', ['x <- 1', 'e <- new.env(); rm("x", envir = e)', 'print(x)'], [[0, 1, 2], [0, 2, 1], [1, 0, 2]], undefined, 'script');
		orders('rm within local keeps the global', ['x <- 1', 'local(rm(x))', 'print(x)'], [[0, 1, 2], [0, 2, 1], [1, 0, 2]], undefined, 'script');
		orders('a super assignment within local binds the global', ['local({ lv <<- 1 })', 'print(lv)'], [[0, 1]], undefined, 'script');
		orders('stopifnot fails without what exists asks for', ['stopifnot(exists("x"))', 'x <- 1'], [[1, 0]], undefined, 'script');
		orders('get0 asks without failing', ['x <- get0("g0")', 'g0 <- 1'], [[0, 1], [1, 0]], undefined, 'script');
		orders('try catches a read that fails', ['try(print(tt), silent = TRUE)', 'tt <- 1'], [[0, 1], [1, 0]], undefined, 'script');
		orders('tryCatch with an error handler catches a read that fails', ['tryCatch(print(tc), error = function(e) NULL)', 'tc <- 1'], [[0, 1], [1, 0]], undefined, 'script');
		orders('as it does with the handler first', ['tryCatch(error = function(e) NULL, print(tc))', 'tc <- 1'], [[0, 1], [1, 0]], undefined, 'script');
		orders('tryCatch with only finally does not', ['tryCatch(print(tf), finally = 1)', 'tf <- 1'], [[1, 0]], undefined, 'script');
		orders('quote reads nothing', ['e <- quote(y + 1)', 'y <- 1'], [[0, 1], [1, 0]], undefined, 'script');
		orders('quote reads nothing, even when evaluated later', ['e <- quote(y + 1)', 'y <- 1', 'eval(e)'], [[0, 1, 2], [1, 0, 2]], undefined, 'script');
		orders('list2env binds the names of a list', ['list2env(list(l1 = 1), envir = globalenv())', 'print(l1)'], [[0, 1]], undefined, 'script');
		orders('a function reads a global before it binds it', ['f <- function() { y <<- y + 1 }', 'y <- 0', 'f()'], [[0, 1, 2], [1, 0, 2]], undefined, 'script');
		orders('what a function reads the cell may bind before the call', ['g <- function() y', 'y <- 1; g()', 'y <- 2'], [[0, 1, 2], [0, 2, 1], [2, 0, 1]], undefined, 'script');
		orders('but not after it', ['g <- function() y', 'g(); y <- 1', 'y <- 2'], [[0, 2, 1], [2, 0, 1]], undefined, 'script');
		orders('rm in a function body reads nothing', ['x <- 1', 'f <- function() { x <- 2; rm(x) }; f()'], [[0, 1], [1, 0]], undefined, 'script');
		orders('a nested function super-assigns a local of its parent', ['f <- function() { v <- 0; inner <- function() v <<- 1; inner(); v }', 'f()', 'v <- 3'], [[0, 1, 2], [0, 2, 1], [2, 0, 1]], undefined, 'script');
		orders('a closure made in local reads its own state', ['counter <- local({ n <- 0; function() { n <<- n + 1; n } })', 'counter()', 'n <- 5'], [[0, 1, 2], [0, 2, 1], [2, 0, 1]], undefined, 'script');
		orders('Map runs an anonymous function', ['Map(function(a) a + off, 1:2)', 'off <- 1'], [[1, 0]], undefined, 'script');
		orders('vapply runs an anonymous function calling another', ['g <- function() u2', 'vapply(1:2, function(i) g(), 1)', 'u2 <- 1'], [[0, 2, 1], [2, 0, 1]], undefined, 'script');
		orders('a default is read only where no argument is given', ['f <- function(n = nn) n', 'nn <- 1', 'f(2)', 'f()'], [[0, 1, 2, 3], [0, 1, 3, 2], [0, 2, 1, 3], [1, 0, 2, 3], [1, 0, 3, 2]], undefined, 'script');
		orders('data masking still reads the globals', ['dd <- data.frame(a = 1)', 'with(dd, a + k)', 'k <- 1'], [[0, 2, 1], [2, 0, 1]], undefined, 'script');
		orders('graphics.off needs no device', ['plot(1:3)', 'graphics.off()'], [[0, 1], [1, 0]], undefined, 'script');
		orders('a pipe operator that dplyr exports as well', ['library(dplyr)', 'x <- 1:3 %>% sum'], [[0, 1]], undefined, 'script');
		orders('eval of a parsed string binds what the string binds', ['eval(parse(text = "pv <- 1"))', 'print(pv)'], [[0, 1]], undefined, 'script');
		orders('eval of a parsed string reads what the string reads', ['eval(parse(text = "print(pv)"))', 'pv <- 1'], [[1, 0]], undefined, 'script');
		orders('load binds the names save stored', ['x <- 1; save(x, file = "o.RData")', 'rm(x)', 'load("o.RData"); print(x)'], [[0, 1, 2], [0, 2, 1], [1, 0, 2]], undefined, 'script');
		orders('source of a file flowR cannot see may define the functions no cell defines', ['source("helpers.R")', 'x <- helper(1); print(y)', 'y <- 2'], [[0, 2, 1], [2, 0, 1]]);
		/* checked in R: expression quotes all its arguments, as quote does, so what they name has to exist only once eval runs */
		orders('expression quotes its arguments', ['e <- expression(2 * N1)\nN1 <- 0:2\nprint(eval(e))', 'S <- expression(a + 1, b)\na <- 1\nN1 <- eval(S[[1]])'], [[0, 1], [1, 0]]);
		/* checked in R (knitr 1.52): the apply family sources the files as well */
		for(const sourcing of ['lapply(list.files("functions", full.names = TRUE), source)', 's <- sapply(list.files("functions", full.names = TRUE), function(x) tryCatch(source(x), error = function(e) NULL))']) {
			orders(`a source through the apply family may define the functions: ${sourcing}`, [`${sourcing}\ny <- data_clean(1)`, 'print(y)'], [[0, 1]]);
		}
		/* checked in R (knitr 1.52): read_csv and theme_bw come from the packages tidyverse attaches, ISLR lazy-loads Weekly; a later load or attach needs not bind them */
		orders('a package attached may provide what a load may bind as well', ['library(tidyverse)\nd <- read_csv("a.csv")', 'n <- nrow(d)\nf <- "b.rda"\nload(f)'], [[0, 1]], fakeSigDb({ tidyverse: [expFn('tidyverse_packages')] }));
		orders('a package attached elsewhere may provide a function a load may bind as well', ['library(tidyverse)\nlibrary(here)', 'theme_set(theme_bw())', 'f <- paste0("w_", 2016, ".rda")\nload(here("data", f))'], [[0, 1, 2], [0, 2, 1]], fakeSigDb({ tidyverse: [expFn('tidyverse_packages')], here: [expFn('here')] }));
		orders('a package attached may lazy-load data an attach may bind as well', ['library(ISLR)\ncor(Weekly[, -9])', 'fit <- glm(Direction ~ Lag1, data = Weekly, family = binomial)', 'summary(fit)\nattach(Weekly)'], [[0, 1, 2]], fakeSigDb({ ISLR: [expFn('fake')] }));
		/* checked in R (knitr 1.52): a backticked name reads the column of that name */
		orders('a backticked column is the column of that name', ['library(ggplot2)', 'tbl <- data.frame(a = 1:3, b = 4:6)\ncolnames(tbl) <- c("sample ID", "Mean")', 'ggplot(tbl, aes(y = Mean, x = `sample ID`)) + geom_point()'], [[0, 1, 2], [1, 0, 2]], fakeSigDb({ ggplot2: [expFn('ggplot'), expFn('aes'), expFn('geom_point')] }));
		/* checked in R (knitr 1.52): gather takes the names of the columns it makes */
		for(const call of ['gather(test_data, key = variable, value = value, -date)', 'gather(test_data, variable, value, -date)', 'test_data %>% gather(variable, value, -date)']) {
			orders(`the columns a call makes are named, not read: ${call}`, ['library(tidyr)\ntest_data <- data.frame(date = 1:3, a = 1:3, b = 3:1)', `test_data_long <- ${call}`], [[0, 1]], fakeSigDb({ tidyr: [expFn('gather')] }));
		}
		/* checked in R (knitr 1.52): data.table finds grp among the columns, which `$<-` added */
		for(const add of ['dt$grp <- c("a", "b", "c")', 'dt[, grp := c("a", "b", "c")]']) {
			orders(`a column added to a data.table is no variable: ${add}`, [`library(data.table)\ndt <- data.table(v = 1:3)\n${add}\nx <- dt[grp == "a"]`, 'for (grp in c("a", "b")) print(grp)'], [[0, 1], [1, 0]], fakeSigDb({ 'data.table': [expFn('data.table')] }));
		}
		/* found on real notebooks: telling whether a frame holds a data.table followed its partial rebinds back along every path (`bindsDataTable` asks each definition once) */
		test('many partial rebinds are followed once', async() => {
			const rebinds = Array.from({ length: 52 }, (_, i) => i % 2 === 0 ? `d$a <- d$a + ${i}` : `if (d$a[1] > ${i}) d$b <- ${i}`).join('\n');
			const facts = await factsOf(parser, [`d <- data.frame(a = 1:3)\n${rebinds}\nx <- d[a > 1, ]`, 'a <- 1']);
			assert.lengthOf(facts, 2);
		}, 10000);
		orders('the index of a data frame reads variables', ['d <- data.frame(v = 1:3)\nx <- d[grp == "a", ]', 'grp <- 1'], [[1, 0]]);
		/* checked in R (knitr 1.52): select keeps m under the name month */
		for(const select of ['select(d, id, month = m)', 'select(d, month = m)', 'select(d, -id, month = m)']) {
			orders(`a column select renames is a column: ${select}`, [`library(dplyr)\nd <- data.frame(id = 1:3, m = 1:3)\ns <- ${select}`, 'f <- filter(s, month > 1)', 'month <- 1'], [[0, 1, 2], [0, 2, 1], [2, 0, 1]], fakeSigDb({ dplyr: [expFn('select'), expFn('filter')] }));
		}
		/* magrittr calls a function named alone on the right */
		orders('a function named alone on the right of a pipe is called', ['test_df <- as.data.frame(matrix(ncol = 2))\nnames(test_df) <- c("firstName", "abc")', 'library(janitor)\n\ntest_df %>%\n  clean_names', 'y <- 2'], [[0, 1, 2], [0, 2, 1], [2, 0, 1]], fakeSigDb({ janitor: [expFn('clean_names')] }));
		/* checked in R (knitr 1.52): magrittr binds `.` to what is piped in, wherever it stands on the right */
		orders('the dot of a magrittr pipe is the value piped in', ['library(dplyr)\na <- data.frame(x = 1:3)\nb <- data.frame(x = 2:4)', 'a %>% inner_join(b, by = "x") -> ab', 'ab %>%\n  select(x) %>%\n  setdiff(b, .)', 'ab %>% setdiff(a, .)\nab %>% with(., x)'], [[0, 1, 2, 3], [0, 1, 3, 2]], fakeSigDb({ dplyr: [expFn('inner_join'), expFn('select'), expFn('setdiff')] }));
		/* pacman's p_load takes the names of the packages, which are no variables */
		orders('the packages p_load attaches are no variables', ['pacman::p_load(tidyverse, here)\nd <- 1', 'tidyverse <- 2; here <- 3'], [[0, 1], [1, 0]]);
		orders('the packages p_load attaches are no names a load binds', ['pacman::p_load(tidyverse)\nd <- tibble(x = 1)', 'print(d)\nload("x.RData")'], [[0, 1]]);
		/* a package flowR knows nothing of may export the pipe, a later cell attaching dplyr changes that not */
		orders('a package the cell attaches may export what another cell attaches later', ['library(switchgrassGWAS)\nx <- c(1, 2) %>% sum()', 'library(dplyr)\ny <- x %>% mutate2()'], [[0, 1]], fakeSigDb({ dplyr: [expFn('%>%'), expFn('mutate')] }));
		/* checked in R: the code eval runs binds a_n, which flowR cannot see */
		test('evaluating code flowR cannot see may bind any name, by default only for the cell-order query', async() => {
			const text = rmd(['x <- "a"', 'eval(parse(text = chartr("N", x, "N_n = 1")))', 'print(a_n)']);
			const analyzer = await analyze(parser, { request: 'file', content: 'nb.Rmd' }, { files: [new FlowrInlineTextFile('nb.Rmd', text)] });
			/* off, as for the linter rules: the read of a_n surely lacks it, as in 2.17.18 */
			assert.deepStrictEqual((await analyzeNotebook(analyzer))[2].lacks.map(n => n.name), ['a_n']);
			const answer = (await analyzer.query([{ type: 'cell-order' }]))['cell-order'].results[0];
			assert.deepStrictEqual([answer.count, answer.lacking], [3, []]);
			const off = (await analyzer.query([{ type: 'cell-order', evalBindsAny: false }]))['cell-order'].results[0];
			assert.deepStrictEqual(off.lacking, [2]);
		});
		orders('evaluating formatted code binds the name it spells', ['x <- "a"', 'eval(parse(text = sprintf("%s_n = 1", x)))', 'print(a_n)'], [[0, 1, 2]]);
		/* checked in R: load binds in the frame calling it, the global environment only if told so */
		for(const loading of ['lapply(files, load, .GlobalEnv)', 'lapply(files, load, envir = globalenv())', 'invisible(sapply(files, function(f) load(f, envir = .GlobalEnv)))']) {
			orders(`a load through the apply family may bind any name: ${loading}`, [`files <- file.path("data", c("a.rda", "b.rda"))\n${loading}`, 'student$x <- 1\ny <- nrow(student)'], [[0, 1]]);
		}
		test('a load through the apply family into its own frame binds no global name', async() => {
			const facts = await factsOf(parser, ['files <- file.path("data", "a.rda")\nlapply(files, load)\ninvisible(sapply(files, function(f) load(f)))', 'y <- nrow(student)']);
			assert.deepStrictEqual(facts[1].lacks.map(n => n.name), ['student']);
		});
		orders('a function sourcing when called sources in the cell calling it', ['f <- function(p) source(p)', 'f(list.files("functions")[1])\ny <- data_clean(1)', 'print(y)'], [[0, 1, 2]]);
		/* found by the full evaluation: what a later source may define is no reason the second call of a function needs that cell, the first does not */
		test('a later unseen source treats every call of a function alike', async() => {
			const facts = await factsOf(parser, ['library(ggvega)', 'x <- foo("a")', 'y <- foo("b")', 'f <- function(p) source(p)$value\nf("z.R")']);
			assert.deepStrictEqual(checkOrder(facts, [0, 1, 2, 3]).map(f => f.cell), checkOrder(facts, [0, 1, 3]).map(f => f.cell));
			assert.isTrue(checkOrder(facts, [0, 1, 2, 3]).filter(f => f.cell === 2).every(f => f.missing.every(m => m.soft)));
			assert.strictEqual(facts[3].effects.length, uniqueArray(facts[3].effects.map(e => JSON.stringify(e))).length, 'no effect twice');
		});
		/* found by the full evaluation: `source("../SETUP.R")` may attach knitr or bind any value, as `opts_chunk` read right after */
		orders('the own source of a cell may define the values it reads', ['library(vcd)', 'source("../SETUP.R")\nopts_chunk$set(results = "asis")\nR.frmt <- function(x) format(x)', 'print(R.frmt(1))'], [[0, 1, 2], [1, 0, 2], [1, 2, 0]]);
		test('the own source of a cell defines nothing it reads before', async() => {
			const facts = await factsOf(parser, ['print(threshold)\nsource("cfg.R")']);
			assert.deepStrictEqual(facts[0].lacks.map(n => n.name), ['threshold']);
		});
		orders('the own source of a cell may define its functions before a load of another cell', ['source(list.files("R")[1])\nx <- helper(1)', 'load("o.RData")', 'print(x)'], [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0]]);
		orders('load of a file of unknown names may bind any', ['x <- 1; save.image("all.RData")', 'rm(x)', 'load("all.RData"); print(x)'], [[0, 1, 2], [0, 2, 1], [1, 0, 2]], undefined, 'script');
		orders('attach of a data frame binds names', ['dd <- data.frame(aa = 1)', 'attach(dd)', 'print(aa)'], [[0, 1, 2]], undefined, 'script');
		orders('attach of an environment binds its names', ['e <- new.env(); e$ev <- 1; attach(e)', 'print(ev)'], [[0, 1]], undefined, 'script');
		orders('detach takes away what attach brought in', ['attach(list(bb = 2), name = "L")', 'detach("L")', 'print(bb)'], [[0, 1], [0, 2, 1]], undefined, 'script');
		orders('detach without a name takes away the last attach', ['attach(list(bb = 2))', 'detach()', 'print(bb)'], [[0, 1], [0, 2, 1], [1, 0, 2]], undefined, 'script');
		orders('an assigning pipe needs its package and reads its left side', ['library(magrittr)', 'x <- 1:3', 'x %<>% rev'], [[0, 1, 2], [1, 0, 2]], undefined, 'script');
		orders('on.exit reads what its hook reads', ['f <- function() { on.exit(print(oe)); 1 }', 'f()', 'oe <- 1'], [[0, 2, 1], [2, 0, 1]], undefined, 'script');
		orders('rm of a global in a function removes it where called', ['x <- 1', 'f <- function() rm(x, envir = globalenv()); f()', 'print(x)'], [[0, 1], [0, 2, 1], [1, 0, 2]], undefined, 'script');
		orders('file.exists asks without failing', ['file.create("e.txt")', 'if (file.exists("e.txt")) print(1)'], [[0, 1], [1, 0]], undefined, 'script');
		orders('unless the cell stops without the file', ['file.create("e.txt")', 'stopifnot(file.exists("e.txt"))'], [[0, 1]], undefined, 'script');
		orders('do.call of assign binds the name', ['do.call("assign", list("x", 1))', 'print(x)'], [[0, 1]], undefined, 'script');
		orders('do.call of rm removes it', ['x <- 1', 'do.call("rm", list("x"))', 'print(x)'], [[0, 1], [0, 2, 1], [1, 0, 2]], undefined, 'script');
		orders('a call above its function reads what the body reads', ['g_a()', 'g_a <- function() a + 1', 'a <- 1'], [[1, 2, 0], [2, 1, 0]], undefined, 'script');
		orders('and binds what the body binds', ['g_a()', 'g_a <- function() a <<- 1', 'print(a)'], [[1, 0, 2]], undefined, 'script');
		orders('detach needs what it detaches', ['attach(mtcars)', 'print(mean(hp))', 'detach(mtcars)'], [[0, 1, 2], [0, 2]], undefined, 'script');
	});
	/* found in real notebooks, against how they knitted */
	/* a cell runs its top-level expressions one by one and stops at the first that fails, keeping what the code before bound */
	describe('a failing cell', () => {
		function fails(name: string, cells: readonly string[], expected: readonly number[], format: Format = 'script') {
			test(`${name} (${format})`, async() => {
				const facts = await factsOf(parser, cells, undefined, format);
				assert.deepStrictEqual(checkOrder(facts, cells.map((_, i) => i)).filter(f => f.missing.some(m => !m.soft)).map(f => f.cell), expected);
			});
		}
		/* checked in R: 100, 100, 110, 100, 110, 0100, 1010, 0100 */
		fails('keeps what an expression before the failing one on its line bound', ['a <- 3; g()', 'print(a)', 'g <- function() 1'], [0]);
		fails('keeps the function whose call fails', ['f <- function() b; f()', 'print(f)', 'b <- 1'], [0]);
		fails('binds nothing of an assignment whose value fails', ['x <- g()', 'print(x)', 'g <- function() 1'], [0, 1]);
		fails('keeps what a block bound before it failed', ['{ y <- 1; g() }', 'print(y)', 'g <- function() 1'], [0]);
		fails('binds nothing after the failing expression', ['g(); z <- 1', 'print(z)', 'g <- function() 1'], [0, 1]);
		fails('removes nothing after the failing expression', ['x <- 1', 'g(); rm(x)', 'print(x)', 'g <- function() 1'], [1]);
		fails('keeps an assignment done within the failing expression', ['x <- (y <- 1) + g()', 'print(y)', 'print(x)', 'g <- function() 1'], [0, 2]);
		fails('keeps the old value of what it fails to bind anew', ['x <- 1', 'x <- x + g()', 'print(x)', 'g <- function() 1'], [1]);
		/* checked in R: 110, 0100, a function body does what it does only once its call is reached and done */
		fails('binds nothing of a body that fails', ['h <- function() { a; g <<- 1 }; h()', 'print(g)', 'a <- 1'], [0, 1]);
		fails('removes nothing of a body whose call is not reached', ['x <- 1', 'h <- function() rm(x, envir = globalenv()); g(); h()', 'print(x)', 'g <- function() 1'], [1]);
		/* checked in R: 11, and 00 as the read does not run */
		fails('binds nothing after a value no cell, package, or R binds', ['y <- mean(mpgg)', 'print(y)'], [1]);
		fails('unless the value is read only under a condition', ['z <- if(runif(1) > 2) mpgg else 1', 'print(z)'], []);
		/* checked with knitr: with `error = TRUE` the expressions on one line stop together, the next line runs */
		test('knitr goes on with the next line after an error', async() => {
			const facts = await factsOf(parser, ['knitr::opts_chunk$set(error = TRUE)', 'x <- nope; y <- 1\nz <- 2', 'print(x)', 'print(y)', 'print(z)', 'nope <- 1']);
			assert.deepStrictEqual(checkOrder(facts, [0, 1, 2, 3, 4, 5]).map(f => `${f.cell}:${f.missing.map(m => m.name).join()}`), ['1:nope', '2:x', '3:y']);
		});
		test('as with a chunk whose options say error = TRUE', async() => {
			const text = ['```{r, error = TRUE}\nx <- nope; y <- 1\nz <- 2\n```', ...['print(x)', 'print(y)', 'print(z)', 'nope <- 1'].map(c => `\`\`\`{r}\n${c}\n\`\`\``)].join('\n\n');
			const facts = await analyzeNotebook(await analyze(parser, { request: 'file', content: 'nb.Rmd' }, { files: [new FlowrInlineTextFile('nb.Rmd', text)] }));
			assert.deepStrictEqual(checkOrder(facts, [0, 1, 2, 3, 4]).map(f => `${f.cell}:${f.missing.map(m => m.name).join()}`), ['0:nope', '1:x', '2:y']);
		});
	});
	describe('real notebooks', () => {
		/* checked with knitr: no chunk after `opts_chunk$set(eval = FALSE)` runs, but one whose header says `eval = TRUE` */
		orders('opts_chunk$set(eval = FALSE) keeps the later cells from running', ['knitr::opts_chunk$set(echo = TRUE, eval = F)', 'print(x)', 'x <- 1'], [[0, 1, 2], [0, 2, 1], [2, 0, 1], [2, 1, 0]]);
		test('the header of a cell overrides opts_chunk$set', async() => {
			const text = rmd(['knitr::opts_chunk$set(eval = FALSE)', 'x <- 1']) + '\n```{r eval = TRUE}\nprint(x)\n```\n';
			const analyzer = await analyze(parser, { request: 'file', content: 'nb.Rmd' }, { files: [new FlowrInlineTextFile('nb.Rmd', text)] });
			assert.deepStrictEqual(key(workingOrders(await analyzeNotebook(analyzer)).toArray()), key([[0, 1], [1, 0, 2], [1, 2, 0]]));
		});
		/* checked with knitr: it evaluates the options before the chunk, so knitting fails without `cran`, and a chunk it does not run removes nothing */
		test('a chunk option reads what its expression names', async() => {
			const text = '```{r eval = cran, fig.cap = "a map"}\ny <- 1\n```\n\n```{r}\ncran <- FALSE\n```\n';
			const analyzer = await analyze(parser, { request: 'file', content: 'nb.Rmd' }, { files: [new FlowrInlineTextFile('nb.Rmd', text)] });
			assert.deepStrictEqual(key(workingOrders(await analyzeNotebook(analyzer)).toArray()), key([[1, 0]]));
		});
		/* checked with knitr 1.52: it evaluates fig.cap (its `eval.after`) once the chunk ran, so the chunk may bind what it reads */
		test('a figure caption reads after the chunk', async() => {
			const orders = async(text: string) => {
				const analyzer = await analyze(parser, { request: 'file', content: 'nb.Rmd' }, { files: [new FlowrInlineTextFile('nb.Rmd', text)] });
				return key(workingOrders(await analyzeNotebook(analyzer), true).toArray());
			};
			assert.deepStrictEqual(await orders('```{r, fig.cap=cap}\nplot(1:3)\ncap <- "one"\n```\n\n```{r, fig.alt=alt}\nalt <- "two"\nplot(1:4)\n```\n'), key([[0, 1], [1, 0]]));
			assert.deepStrictEqual(await orders('```{r, fig.cap=cap}\nplot(1:3)\n```\n\n```{r}\ncap <- "one"\n```\n'), key([[1, 0]]));
		});
		/* checked with knitr: the names of the arguments in an option value are no variables */
		test('the argument names of an option value read nothing', async() => {
			const text = '```{r, tidy.opts = list(width.cutoff = 60), eval = n == 1}\nf <- function(x) x + 1\n```\n\n```{r}\nf(1)\n```\n';
			const analyzer = await analyze(parser, { request: 'file', content: 'nb.Rmd' }, { files: [new FlowrInlineTextFile('nb.Rmd', text)] });
			assert.deepStrictEqual((await analyzeNotebook(analyzer))[0].cell.reads, ['n']);
		});
		/* checked with knitr: it quotes the label, so `label = my.chunk` names the chunk and reads nothing */
		test('an unquoted label reads nothing', async() => {
			const text = '```{r, label = my.chunk}\nx <- 1\n```\n\n```{r}\nprint(x)\n```\n';
			const analyzer = await analyze(parser, { request: 'file', content: 'nb.Rmd' }, { files: [new FlowrInlineTextFile('nb.Rmd', text)] });
			assert.deepStrictEqual(key(workingOrders(await analyzeNotebook(analyzer), true).toArray()), key([[0, 1]]));
		});
		test('a chunk knitr may not run may leave what it removes', async() => {
			const text = '```{r}\ncran <- FALSE; x <- 1\n```\n\n```{r eval = cran}\nrm(x)\n```\n\n```{r}\nprint(x)\n```\n';
			const analyzer = await analyze(parser, { request: 'file', content: 'nb.Rmd' }, { files: [new FlowrInlineTextFile('nb.Rmd', text)] });
			assert.deepStrictEqual(key(workingOrders(await analyzeNotebook(analyzer)).toArray()), key([[0, 1, 2], [0, 2, 1]]));
		});
		orders('a call nothing defines may come from a package flowR does not know', ['library(lpSolveAPI)', 'lp <- make.lp(0, 4)'], [[0, 1]]);
		orders('or from any other package attached', ['library(dplyr)', 'lp <- make.lp(0, 4)', 'library(lpSolveAPI)'], [[0, 1, 2], [0, 2, 1], [2, 0, 1], [2, 1, 0]]);
		orders('or from a package flowR knows in part', ['library(tibble)', 'glimpse(mtcars)'], [[0, 1]], fakeSigDb({ tibble: [expFn('tibble')] }));
		/* checked in R: broom re-exports `tidy` of generics, dplyr does not */
		orders('but not from another package where one re-exports it', ['library(dplyr)', 'library(broom)', 'tidy(lm(mpg ~ wt, data = mtcars))'], [[0, 1, 2], [1, 0, 2], [1, 2, 0]], fakeSigDb({ dplyr: [expFn('filter')], broom: [expFn('tidy_irlba')] }));
		orders('a solution needs the model solved, which binding it anew undoes', ['library(lpSolveAPI)\nlp <- make.lp(0, 2)\nsolve(lp)', 'get.objective(lp); get.variables(lp)', 'lp <- make.lp(0, 3)'], [[0, 1, 2], [0, 2]]);
		orders('a prediction needs the model fitted of the variables of its new data', ['d <- data.frame(y = 1:4, a = 1:4, b = 4:1)', 'm <- lm(y ~ a, data = d)', 'predict(m, data.frame(a = 1))', 'm <- glm(y ~ a + b, data = d)'], [[0, 1, 2, 3], [0, 1, 3], [0, 3, 1, 2]]);
		orders('unless the formula finds the variable bound', ['d <- data.frame(y = 1:4, a = 1:4)\nb <- 1', 'm <- lm(y ~ a, data = d)', 'predict(m, newdata = data.frame(a = 1))', 'm <- lm(y ~ a + b, data = d)'], [[0, 1, 2, 3], [0, 1, 3, 2], [0, 3, 1, 2], [0, 3, 2, 1]]);
		orders('a formula needs the data set that has its columns', ['d <- as.data.frame(iris)', 'd <- mtcars', 'lm(mpg ~ wt, data = d)'], [[0, 1, 2], [1, 0], [1, 2, 0]]);
		test('or the lazy data of a package', async() => {
			const facts = await factsOf(parser, ['library(wooldridge)', 'd <- audit', 'd <- countymurders', 'lm(murders ~ execs, data = d)']);
			assert.isTrue(checkOrder(facts, [0, 1, 2, 3]).every(f => f.missing.length === 0));
			assert.isFalse(checkOrder(facts, [0, 2, 1, 3]).every(f => f.missing.length === 0));
		});
		orders('a value no cell binds runs only once knitr runs no cell', ['print(nobody)', 'knitr::opts_chunk$set(eval = FALSE)'], [[1, 0]]);
		orders('but not a value of a formula or a function body', ['f <- function() sample(x = 1:3, replace = F)', 'f(); lm(mpg ~ z, data = mtcars)', 'knitr::opts_chunk$set(eval = FALSE)'], [[0, 1, 2], [0, 2, 1], [2, 0, 1], [2, 1, 0]]);
		/* checked in R: `a <- return(a)` reads the global `a` before it binds the local one */
		orders('unless the body reads it whenever it runs', ['f <- function() {\n  a <- return(a)\n}', 'f()', 'knitr::opts_chunk$set(eval = FALSE)'], [[0, 2, 1], [2, 0, 1], [2, 1, 0]]);
		/* checked in R: a call that raises stops the cell, so what comes after it is read whenever the cell runs through */
		orders('a read after a call that may raise is read', ['f <- function(v) {\n  if (v) stop("no")\n  1\n}', 'f(FALSE); y <- x', 'x <- 1'], [[0, 2, 1], [2, 0, 1]]);
		/* checked in R: str_detect evaluates the string it is given, an unknown function of a package may not */
		orders('a value handed to a function that forces it is read', ['library(stringr)\nstr_detect(x, "a")', 'x <- "a"'], [[1, 0]], fakeSigDb({ stringr: [expFn('str_detect')] }));
		orders('as is one after a check that may stop', ['v <- 2', 'stopifnot(v > 1)\ny <- x', 'x <- 1'], [[0, 2, 1], [2, 0, 1]]);
		orders('but not one a loop may skip', ['for (i in 1:2) {\n  if (i > 1) next\n  print(x)\n}', 'x <- 1'], [[0, 1], [1, 0]]);
		/* knitting goes on after a chunk fails once `opts_chunk$set(error = TRUE)` ran */
		test('knitr::opts_chunk$set(error = TRUE) lets later cells fail', async() => {
			const facts = await factsOf(parser, ['knitr::opts_chunk$set(error = TRUE)', 'print(x)', 'x <- 1']);
			assert.isTrue(checkOrder(facts, [0, 1, 2]).every(f => f.missing.every(m => m.soft)));
			assert.isFalse(checkOrder(facts, [1, 0, 2]).every(f => f.missing.every(m => m.soft)));
		});
		orders('an argument reads what it binds before', ['g({\n  d2 <- 1\n})', 'g({\n  d2 <- 1\n  count(d2)\n})'], [[0, 1], [1, 0]]);
		orders('an anonymous call reads what its function reads', ['f <- function() u', 'lst <- list(f = f)', 'u <- 2', 'lst$f()'], [[0, 1, 2, 3], [0, 2, 1, 3], [2, 0, 1, 3]], undefined, 'script');
		orders('a field, a namespaced name, and an anonymous call read no variable', ['load("x.RData")', 'P <- list()\nP$folder.R <- paste0(getwd(), "/")\nP$folder <- gsub("Rmd/", "", P$folder.R)', 'knitr::opts_chunk$set(echo = TRUE)'], [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]);
		for(const op of ['$', '$<-']) {
			orders(`a package exporting ${op} keeps the field no read`, ['library(lubridate)\nP <- list()\nP$f <- 1\nP$g <- paste(P$f)', 'load("a.RData")'], [[0, 1], [1, 0]], fakeSigDb({ lubridate: [expFn(op)] }));
		}
		orders('a loop reads what the cell binds before it', ['i = 1987\nwhile (i < 2003) {\n  print(i)\n  i = i + 5\n}', 'i <- 1'], [[0, 1], [1, 0]]);
		orders('a for loop over a range binds what its body binds', ['tt <- numeric(0)\nfor(i in 1:9) tt <- c(tt, i)\nmean(tt)', 'p <- rep(NA, 3)\nfor(i in 1:3) p[i] <- i\nsum(p)', 'tt <- 1; p <- 2'], [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]);
		orders('a for loop may run its body or skip it', ['for(i in v) tt <- i\ntt', 'for(i in 1:3) { if(i > u) next; w <- i }\nw', 'tt <- 1; w <- 1'], [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]);
		orders('a function a function body hands on reads its parameters', ['f <- function(d) lapply(1:2, function(e) d[e])', 'd <- 2'], [[0, 1], [1, 0]]);
		/* checked with knitr: a chunk whose `eval` is false at knit time reads nothing but what its options read */
		test('a cell knitr may not run needs what it reads only softly', async() => {
			const text = rmd(['cran <- Sys.getenv("NOT_CRAN") == "true"']) + '\n```{r eval = cran}\nhead(d)\n```\n\n' + rmd(['d <- 1']);
			const analyzer = await analyze(parser, { request: 'file', content: 'nb.Rmd' }, { files: [new FlowrInlineTextFile('nb.Rmd', text)] });
			const needs = (await analyzeNotebook(analyzer))[1].needs;
			assert.deepStrictEqual(needs.map(n => [n.name, n.soft]), [['d', true], ['cran', undefined]]);
		});
	});
	/* checked with R: `lm(y ~ x, data = d)` fails with `object 'y' not found` until a cell adds the column `y` to `d` */
	/* found by knitting orders of CRAN vignettes (S7, dplyr, testthat, here, tidyselect): each order listed knits */
	describe('orders knitting the vignettes of packages', () => {
		const hard = (facts: Awaited<ReturnType<typeof factsOf>>, order: readonly number[]) => checkOrder(facts, order).filter(f => f.missing.some(m => !m.soft));
		test('a class factory reads state of the one before, not its class', async() => {
			const facts = await factsOf(parser, ['library(S7)', 'Pet <- new_class("Pet")', 'Cat <- new_class("Cat", parent = Pet)', 'Cocktail <- new_class("Cocktail")']);
			assert.isEmpty(hard(facts, [0, 1, 3, 2]));
		});
		orders('a function body reads a parameter a data mask finds as well', ['library(dplyr)\nf <- function(x) tibble("{{x}}_2" := x * 2)\nf(10)', 'x <- 1'], [[0, 1], [1, 0]], false);
		orders('an argument a function never evaluates needs nothing', ['f <- function(d, ...) NULL\nf(a, b)', 'a <- 1; b <- 2'], [[0, 1], [1, 0]]);
		orders('one it evaluates does', ['f <- function(d) d\nf(a)', 'a <- 1'], [[1, 0]]);
		orders('as does quoting it', ['f <- function(...) quote(c(...))\nf(a)', 'a <- 1'], [[0, 1], [1, 0]]);
		orders('an earlier argument of summarise makes the column a later one reads', ['library(dplyr)\nd <- data.frame(x = 1)', 'd |> summarise(n = n(), across(!n, sd))', 'n <- 3'], [[0, 1, 2], [0, 2, 1], [2, 0, 1]], DplyrVerbs);
		test('a data mask finds the function R has where the data lacks the column', async() => {
			const facts = await factsOf(parser, ['library(dplyr)\nf <- function(x) x\nd <- tibble(x = 1:4, y = rnorm(4))\nd |> mutate(across(where(is.numeric), f))', 'd |> mutate_if(is.numeric, ~ mean(.x))\nd |> mutate_at(vars(c(x, starts_with("y"))), mean)', 'd <- tibble(x = c("a", "b"), y = 1)\nd |> filter(if_all(where(is.numeric), ~ .x > 0))']);
			assert.isEmpty(hard(facts, [0, 1, 2]).flatMap(f => f.missing.filter(m => !m.soft).map(m => m.name)));
		});
		test('a piped call takes the left side as its data, also where a cell binds a name it selects', async() => {
			const facts = await factsOf(parser, ['library(dplyr)', 'height <- 5\nname <- 2', 'df <- starwars |> select(name, height, mass)']);
			assert.isEmpty(hard(facts, [0, 2, 1]));
		});
		test('a cell attaching the package before reading its data needs no other cell', async() => {
			const facts = await factsOf(parser, ['library(dplyr)', 'invisible(require(dplyr))\nd <- starwars'], fakeSigDb({ dplyr: [expFn('filter')] }));
			assert.isEmpty(hard(facts, [1, 0]));
		});
		orders('a default the function never forces needs nothing', ['g <- function(a = x) 1\ng()\nh <- function(a, b = a * y) a\nh(1)', 'x <- 1; y <- 2'], [[0, 1], [1, 0]]);
		orders('one it forces does', ['k <- function(a = x) a\nk()', 'x <- 1'], [[1, 0]]);
		orders('a column a call before the data mask adds is no variable', ['library(dplyr)\nd <- data.frame(a = 1:3)\nd %>% mutate(b = 1) %>% filter(b > 0)\nsubset(cbind(d, e = 1), e > 0)', 'b <- 1; e <- 2'], [[0, 1], [1, 0]], false);
		orders('nor one flowR cannot name', ['d <- data.frame(a = 1:3)\nnm <- "b"\nd[[nm]] <- 1\nnames(d) <- toupper(names(d))\nsubset(d, B > 0)', 'B <- 1'], [[0, 1], [1, 0]], false);
		test('an eval option knitr evaluates may skip the chunks after it', async() => {
			const facts = await factsOf(parser, ['knitr::opts_chunk$set(eval = nchar("a") > 5)', 'print(zz)', 'zz <- 1']);
			assert.isEmpty(hard(facts, [0, 1, 2]));
		});
		test('a column of a data set R ships needs no cell keeping knitr from running', async() => {
			const facts = await factsOf(parser, ['library(dplyr)', 'Orange |> group_by(Tree) |> summarize(r = cor(age, circumference))', 'knitr::opts_chunk$set(eval = FALSE)']);
			assert.isEmpty(hard(facts, [0, 1, 2]));
		});
		test('a function Map runs after a namespaced setter does not crash the analysis', async() => {
			const facts = await factsOf(parser, ['d <- data.table::setDT(b::y)', 'f <- function(m) 1\nMap(f, 1)']);
			assert.lengthOf(facts, 2);
		});
		orders('a hook a function registers reads its locals', ['op <- options()', 'f <- function(d) {\n  op <- options(digits = d)\n  on.exit(options(op), add = TRUE)\n}\nf(2)'], [[0, 1], [1, 0]]);
		test('lazy data a cell changes in part still comes with its package', async() => {
			const facts = await factsOf(parser, ['library(dplyr)', 'head(starwars)', 'starwars$s <- 1', 'head(starwars)'], fakeSigDb({ dplyr: [expFn('filter')] }));
			assert.isEmpty(hard(facts, [0, 3, 2, 1]));
		});
		test('knitr options a function sets keep knitting as well', async() => {
			const facts = await factsOf(parser, ['(function() knitr::opts_chunk$set(error = TRUE))()', 'print(y)', 'y <- 1']);
			assert.isEmpty(hard(facts, [0, 1, 2]));
		});
		test('an error option knitr evaluates may keep knitting', async() => {
			for(const set of ['knitr::opts_chunk$set(error = !identical(Sys.getenv("IN_PKGDOWN"), "true"))\n```\n\n```{r}', '1\n```\n\n```{r error = !interactive()}']) {
				const text = `\`\`\`{r}\n${set}\nprint(y)\n\`\`\`\n\n\`\`\`{r}\ny <- 1\n\`\`\`\n`;
				const analyzer = await analyze(parser, { request: 'file', content: 'nb.Rmd' }, { files: [new FlowrInlineTextFile('nb.Rmd', text)] });
				const facts = await analyzeNotebook(analyzer);
				assert.isEmpty(hard(facts, facts.map((_, i) => i)), set);
			}
		});
		test('a chunk knitr may skip by an eval it evaluates needs nothing for sure', async() => {
			const text = '```{r eval = requireNamespace("a")}\nprint(y)\n```\n\n```{r}\ny <- 1\n```\n';
			const analyzer = await analyze(parser, { request: 'file', content: 'nb.Rmd' }, { files: [new FlowrInlineTextFile('nb.Rmd', text)] });
			assert.isEmpty(hard(await analyzeNotebook(analyzer), [0, 1]));
		});
	});
	/* without a package database, so they need no download */
	describe('columns', () => {
		orders('a formula reads the column a cell adds', ['d <- data.frame(x = 1:3)', 'd$y <- d$x * 2', 'lm(y ~ x, data = d)'], [[0, 1, 2]], false);
		orders('as mutate adds it', ['library(dplyr)\nd <- data.frame(x = 1:3)', 'd <- d %>% mutate(y = x * 2)', 'lm(y ~ x, data = d)'], [[0, 1, 2]], false);
		orders('as an assigning pipe adds it', ['library(magrittr)\nlibrary(dplyr)\nd <- data.frame(x = 1:3)', 'd %<>% mutate(y = x * 2)', 'lm(y ~ x, data = d)'], [[0, 1, 2]], false);
		orders('a column the frame had before does not count', ['d <- data.frame(x = 1:3)', 'd$x <- d$x * 2', 'lm(x ~ 1, data = d)'], [[0, 1, 2], [0, 2, 1]], false);
		orders('nor one of another frame', ['d <- data.frame(x = 1:3)', 'd$y <- d$x * 2', 'e <- read.csv("e.csv")\nlm(y ~ x, data = e)'], [[0, 1, 2], [0, 2, 1], [2, 0, 1]], false);
		orders('nor one read before the cell adding it', ['d <- read.csv("a.csv")', 'lm(y ~ x, data = d)', 'd$y <- 1'], [[0, 1, 2], [0, 2, 1]], false);
		/* checked with R: a formula or filter reading a column fails with `object 'b' not found` once select, rename, or `<- NULL` dropped it */
		orders('select keeps only the columns it names', ['library(dplyr)\nd <- data.frame(a = 1, b = 2)', 'd <- d %>% filter(b > 0)', 'd <- select(d, a)'], [[0, 1, 2], [0, 2]], DplyrVerbs);
		orders('a negated select drops the column', ['library(dplyr)\nd <- data.frame(a = 1, b = 2)', 'lm(b ~ a, data = d)', 'd <- d %>% select(-b)'], [[0, 1, 2], [0, 2]], DplyrVerbs);
		orders('as does rename', ['library(dplyr)\nd <- data.frame(a = 1, b = 2)', 'lm(b ~ a, data = d)', 'd <- rename(d, e = b)'], [[0, 1, 2], [0, 2]], DplyrVerbs);
		orders('and assigning NULL', ['d <- data.frame(a = 1, b = 2)', 'lm(b ~ a, data = d)', 'd$b <- NULL'], [[0, 1, 2], [0, 2]], false);
		/* found by the full evaluation: R's native pipe nests the earlier steps as an argument of the later one */
		orders('a column added earlier in a chain of native pipes stays', ['library(dplyr)', 'd <- read.csv("d.csv")\nd <- d[c("a", "b")]\nd <- d |> mutate(w = 3) |> select(-b)', 'd |> count(w)'], [[0, 1, 2]]);
		/* found by the full evaluation: the dot of `funs(sum(is.na(.)))` is the column the function is applied to, not one of that name */
		orders('the dot of a function a verb applies is no column', ['library(dplyr)\nppDay <- read.csv("p.csv")', 'est <- ppDay %>% select(date, q) %>% rename(Fecha = date, pp = q)', 'sum(summarise_all(est, funs(sum(is.na(.)))))'], [[0, 1, 2]]);
		orders('an assigning pipe gives select the frame', ['library(magrittr)\nlibrary(dplyr)\nd <- data.frame(a = 1, b = 2, c = 3)', 'd %<>% select(a, b)', 'lm(b ~ a, data = d)'], [[0, 1, 2], [0, 2, 1]], false);
		orders('a call after select may bring any column', ['library(dplyr)\nlibrary(tidyr)\nd <- data.frame(k = "w", v = 2, j = 0)', 'd <- d %>% select(k, v) %>% pivot_wider(names_from = k, values_from = v)', 'lm(w ~ 1, data = d)'], [[0, 1, 2]], false);
		test('binding the frame anew brings it back', async() => {
			const facts = await factsOf(parser, ['library(dplyr)\nd <- data.frame(a = 1, b = 2)', 'lm(b ~ a, data = d)', 'd <- select(d, a)', 'd <- read.csv("d.csv")'], DplyrVerbs);
			assert.isEmpty(checkOrder(facts, [0, 2, 3, 1]));
			assert.deepStrictEqual(checkOrder(facts, [0, 3, 2, 1]).map(f => f.cell), [1]);
		});
		test('binding the frame anew takes the column away', async() => {
			const facts = await factsOf(parser, ['d <- data.frame(x = 1:3)', 'd$y <- d$x', 'lm(y ~ x, data = d)', 'd <- data.frame(x = 4:6)'], false);
			assert.isEmpty(checkOrder(facts, [0, 3, 1, 2]));
			assert.deepStrictEqual(checkOrder(facts, [0, 1, 3, 2]).map(f => f.cell), [2]);
		});
	});
	describe('removals', () => {
		orders('use after rm', ['x <- 5', 'rm(x)', 'print(x)'], [[0, 1], [0, 2, 1], [1, 0, 2]]);
		orders('rm before definition', ['rm(x)', 'print(x)', 'x <- 5'], [[0, 2, 1], [2, 0], [2, 1, 0]]);
		orders('rm all', ['x <- 5', 'y <- 10', 'rm(list=ls())', 'print(x+y)'], [[0, 1, 2], [0, 1, 3, 2], [0, 2, 1], [1, 0, 2], [1, 0, 3, 2], [1, 2, 0], [2, 0, 1, 3], [2, 1, 0, 3]]);
		orders('use before rm in one cell', ['print(x); rm(x)', 'x <- 1'], [[1, 0]]);
		orders('unfinishable', ['print(x)', 'x <- 1', 'rm(x)'], [[1, 2], [1, 0, 2], [2, 1, 0]]);
		orders('definition after rm in one cell survives', ['x <- 1; rm(x); x <- 2', 'print(x)'], [[0, 1]]);
		orders('rm of a function', ['f <- function() 1', 'rm(f)', 'f()'], [[0, 1], [0, 2, 1], [1, 0, 2]]);
		orders('rm all keeps libraries attached', ['library(dplyr)', 'rm(list = ls())', 'mutate(df)'], [[0, 1, 2], [0, 2, 1], [1, 0, 2]]);
	});
	/* a session keeps its plot from cell to cell, a knitted notebook (as knitr does, checked in R) starts each cell with a new one */
	describe('plots in a session', () => {
		orders('Sweave keeps the plot', ['x <- c(1,2,3)', 'plot(x)', 'lines(x)'], [[0, 1, 2]], undefined, 'sweave');
		orders('plot and lines', ['x <- c(1,2,3)', 'plot(x)', 'lines(x)'], [[0, 1, 2]], undefined, 'script');
		orders('dev.off', ['x <- c(1,2,3)', 'plot(x)', 'dev.off()', 'lines(x)'], [[0, 1, 2], [0, 1, 3, 2]], undefined, 'script');
		/* checked against R: dev.off() fails on the null device, but closes one a device call opened without a plot */
		orders('dev.off closes a device opened without a plot', ['pdf(NULL)', 'dev.off()'], [[0, 1]], undefined, 'script');
		orders('a png device', ['png("p.png")', 'dev.off()'], [[0, 1]], undefined, 'script');
		/* checked against R: with add = TRUE, contour and barplot draw on the open plot and fail without one */
		orders('a plot added with add = TRUE', ['plot(1:3)', 'contour(volcano, add = TRUE)', 'barplot(1:3, add = TRUE)'], [[0, 1, 2], [0, 2, 1]], undefined, 'script');
		orders('multiple plots', ['x <- c(1,2,3)', 'plot(x)', 'plot(x)', 'lines(x)'], [[0, 1, 2, 3], [0, 1, 3, 2], [0, 2, 1, 3], [0, 2, 3, 1]], undefined, 'script');
		orders('a plot drawn from a formula opens the plot', ['d <- data.frame(x = 1:3, y = 1:3)', 'plot(y ~ x, data = d)', 'abline(1, 1)'], [[0, 1, 2]], undefined, 'script');
	});
	describe('plots in a knitted notebook', () => {
		/* checked in R: matdensity of quantro opens a plot, which legend draws on; flowR cannot see into it, so it may open one */
		for(const opener of ['matdensity(x)', 'quantro::matdensity(x)', 'heatmap(x)']) {
			orders(`a call flowR cannot see may open the plot: ${opener}`, ['library(quantro)\nx <- matrix(rnorm(100), 10)', `${opener}\nlegend("topright", legend = "a")`, 'print(dim(x))'], [[0, 1, 2], [0, 2, 1]]);
		}
		/* checked in R: heatmap opens a plot within the function the cell calls */
		orders('a call flowR cannot see within a function the cell calls may open the plot', ['m <- as.matrix(mtcars[1:5, 1:4])\nh <- function() heatmap(m)', 'h()\nlegend("topright", legend = "a")'], [[0, 1]]);
		orders('a function calling what flowR knows not to draw opens no plot', ['m <- 1:3\nh <- function() nchar(m)', 'h()\nlegend("topright", legend = "a")'], [[0]]);
		/* checked in R (knitr 1.52): hist opens the plot within histDens, plot(s) reaches plot.smry, whose plot opens it */
		orders('a function of the notebook opening the plot and drawing on it', ['x <- rnorm(50)', 'histDens <- function(v) {\n  hist(v, probability = TRUE)\n  lines(density(v))\n}\nhistDens(x)', 's <- structure(c(a = 1, b = 2), class = "smry")\nplot.smry <- function(ob) {\n  plot(1:2, ob, type = "n")\n  text(1:2, ob, names(ob))\n}\nplot(s)'], [[0, 1, 2], [0, 2, 1], [2, 0, 1]]);
		/* checked in R (knitr 1.52): printing or replaying a recorded plot draws it as a new plot */
		for(const replay of ['p', 'print(p)', 'replayPlot(p)']) {
			orders(`a recorded plot drawn anew opens the plot: ${replay}`, ['plot(1:3)\np <- recordPlot()', `${replay}\nlegend("topright", legend = "a")`], [[0, 1]]);
		}
		/* found by the full evaluation: R finds the notebook's `title` from the body as well, which shadows graphics' `title` */
		/* R semantics: unless the cell surely binds `title`, the body may call graphics' `title`, which needs a plot */
		test('a function of the notebook named as a draw only maybe bound may still draw', async() => {
			const facts = await factsOf(parser, ['if(Sys.getenv("FANCY") == "1") title <- function(d) "Mr"\nf <- function(data) {\n  title(data)\n}', 'f(1)']);
			assert.isTrue(checkOrder(facts, [0, 1]).some(f => f.cell === 1 && f.missing.some(m => !m.soft)), JSON.stringify(facts[1].needs));
		});
		orders('a function of the notebook named as a draw draws nothing from a body', ['title <- function(d) "Mr"\nf <- function(data) {\n  title(data)\n}', 'f(1)'], [[0, 1]]);
		orders('a function of the notebook named as a draw draws nothing from a body if bound by a string', ['"title" <- function(d) "Mr"\nf <- function(data) {\n  title(data)\n}', 'f(1)'], [[0, 1]]);
		orders('a call flowR knows not to draw opens no plot', ['x <- c(1,2,3)', 'y <- nchar("a"); par(mfrow = c(1, 2))\nabline(h = 1)'], [[0]]);
		orders('a call flowR cannot see after the draw opens no plot for it', ['library(quantro)\nx <- c(1,2,3)', 'abline(h = 1)\nmatdensity(x)'], [[0]]);
		for(const format of ['qmd', 'knitrSweave'] as const) {
			orders('lines without a plot of its cell never run', ['x <- c(1,2,3)', 'plot(x)', 'lines(x)'], [[0, 1]], undefined, format);
		}
		orders('dev.off closes the device of its own cell', ['x <- c(1,2,3)', 'plot(x)', 'dev.off()'], [[0, 1, 2], [0, 2, 1], [2, 0, 1]]);
		orders('lines without a plot of its cell never run', ['x <- c(1,2,3)', 'plot(x)', 'lines(x)'], [[0, 1]]);
		orders('a cell that plots and draws on it runs', ['x <- c(1,2,3)', 'plot(x); lines(x)'], [[0, 1]]);
		for(const call of ['plot(x)', 'barplot(x, ylab = "weight")', 'hist(x)', 'boxplot(x)', 'plot(x ~ x)', 'pie(x)', 'qqnorm(x)', 'symbols(x, x, circles = x)']) {
			orders(`${call} opens its own plot`, ['x <- c(1,2,3)', `${call}; abline(h = 1)`], [[0, 1]]);
		}
		/* checked in R (knitr 1.52): the arguments drawing on the plot run once the call opened it */
		for(const call of ['plot(x, x, panel.first = abline(h = 2))', 'plot(x, x, panel.last = points(1, 1))', 'filled.contour(volcano * x[1], plot.axes = { axis(1); points(10, 10) })']) {
			orders(`a draw within the call opening the plot: ${call}`, ['x <- 1:3', call], [[0, 1]]);
		}
		orders('a draw within another call needs the plot still', ['x <- 1:3', 'print(abline(h = 2))'], [[0]]);
		/* checked in R (knitr): curve binds x itself for its expression */
		for(const call of ['curve(sin(x), add = TRUE)', 'curve(sin(t), add = TRUE, xname = "t")']) {
			orders(`curve evaluates its expression itself: ${call}`, [`plot(1:10)\n${call}`, 'x <- 1:3; t <- 1'], [[0, 1], [1, 0]]);
		}
		orders('curve reads the other names of its expression', ['plot(1:10)\ncurve(a * x, add = TRUE)', 'a <- 2'], [[1, 0]]);
		/* R semantics: these packages export `plot` as a generic or method, which still draws with graphics' plot */
		orders('a package exporting plot still opens the plot', ['library(colorspace)', 'plot(0, 0)\nlines(1:2, 1:2)'], [[0, 1], [1, 0]], fakeSigDb({ colorspace: [expFn('plot'), expFn('hcl_palettes')] }));
		/* found by the full evaluation: `geojson::polygon` builds a GeoJSON object, so a draw of a name an attached package exports may need no plot */
		test('a package exporting the name of a draw may mask it', async() => {
			const facts = await factsOf(parser, ['library(geojson)', 'polygon("{}")'], fakeSigDb({ geojson: [expFn('polygon'), expFn('linestring')] }));
			assert.isTrue(checkOrder(facts, [0, 1]).every(f => f.missing.every(m => m.soft)));
		});
		/* R semantics: draws flowR states for their own package (ape, maps) and methods of graphics' generics (terra's lines) still need a plot */
		for(const [pkg, draw, exports] of [['ape', 'tiplabels()', ['tiplabels']], ['maps', 'map("state", add = TRUE)', ['map']], ['terra', 'lines(1:3, 1:3)', ['lines', 'rast']]] as const) {
			test(`a draw of ${pkg} still needs a plot: ${draw}`, async() => {
				const facts = await factsOf(parser, [`library(${pkg})`, draw], fakeSigDb({ [pkg]: exports.map(e => expFn(e)) }));
				assert.isTrue(checkOrder(facts, [0, 1]).some(f => f.cell === 1 && f.missing.some(m => !m.soft)), JSON.stringify(facts[1].needs));
			});
		}
		/* checked with knitr 1.51: knitr reads the option as a chunk starts and ends, so the chunk that sets it keeps nothing yet */
		for(const set of ['knitr::opts_knit$set(global.device = TRUE)', 'knitr::opts_knit$set(list(global.device = TRUE))']) {
			orders(`${set} keeps the plot for the next chunks`, [set, 'plot(1:3)', 'abline(h = 1)'], [[0, 1, 2], [1, 0]]);
		}
		orders('the chunk setting global.device keeps no plot yet', ['knitr::opts_knit$set(global.device = TRUE); plot(1:3)', 'abline(h = 1)'], [[0]]);
		test('global.device = FALSE gives each chunk its own device again', async() => {
			const facts = await factsOf(parser, ['knitr::opts_knit$set(global.device = TRUE)', 'plot(1:3)', 'knitr::opts_knit$set(global.device = FALSE)', 'abline(h = 1)']);
			assert.deepStrictEqual(checkOrder(facts, [0, 1, 3, 2]), []);
			assert.deepStrictEqual(checkOrder(facts, [0, 1, 2, 3]).map(f => f.cell), [3]);
		});
		orders('a session ignores the options of knitr', ['knitr::opts_knit$set(global.device = TRUE)', 'plot(1:3)', 'abline(h = 1)'], [[0, 1, 2], [1, 0, 2], [1, 2, 0]], undefined, 'script');
	});
	describe('libraries', () => {
		orders('unresolved call goes to its library', ['library(dplyr)', 'mutate()'], [[0, 1]]);
		orders('namespaced use needs no library', ['library(dplyr)', 'df <- data.frame(); dplyr::mutate(df, x = 1)'], [[0, 1], [1, 0]]);
		orders('the same library twice', ['library(dplyr); mutate()', 'library(dplyr); mutate()'], [[0, 1], [1, 0]]);
		orders('the attached package or a cell defining it provides a call', ['library(dplyr)', 'mutate <- function() { print("no mutate for you")  }', 'mutate()'], [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0]]);
		orders('a variable is no function', ['c <- 42', 'x <- c(1,2,3)'], [[0, 1], [1, 0]]);
		orders('require attaches', ['require(dplyr)', 'mutate()'], [[0, 1]]);
		orders('meta packages attach their members', ['library(tidyverse)', 'mutate(df)'], [[0, 1]], fakeSigDb({ tidyverse: [expFn('tidyverse_update')], dplyr: [expFn('mutate')] }));
		orders('several cells attach', ['data <- data.frame(wt = c(1,2,3), mpg = c(4,5,6)); ggplot(data, aes(x=wt))', 'x<-1; library(ggplot2)', 'group_by()', 'print(x); library(dplyr)'], [[1, 0, 3, 2], [1, 3, 0, 2], [1, 3, 2, 0]]);
		orders('base functions need no library', ['library(dplyr)', 'print(1)'], [[0, 1], [1, 0]]);
		test('an apply of require attaches the packages it names even before a source', async() => {
			const facts = await factsOf(parser, ['library(knitr)', 'p <- "dplyr"; sapply(p, require, character.only = TRUE)', 'mutate()', 'source("a.R")']);
			assert.deepStrictEqual(facts[2].needs.map(n => [n.name, n.providers]), [['mutate', [1]]]);
		});
	});
	describe('files', () => {
		orders('a file one cell writes and another reads', ['write.csv(data.frame(a = 1), "out.csv")', 'x <- read.csv("out.csv")'], [[0, 1]]);
		orders('a saved object', ['m <- 1; saveRDS(m, file = "m.rds")', 'm2 <- readRDS("m.rds")'], [[0, 1]]);
		/* checked in R (knitr 1.52): data/in/2013/res.csv and data/out/res.csv are two files */
		orders('a file of the same name in another directory is another file', ['in_dir <- "data/in/"\nout_dir <- "data/out/"\na <- read.csv(paste0(in_dir, "2013/res.csv"))', 'b <- a * 2\nwrite.csv(b, paste0(out_dir, "res.csv"))'], [[0, 1]]);
		orders('a file in the same directory is the same file', ['a <- read.csv("data/out/res.csv")', 'write.csv(1, "data/out/res.csv")'], [[1, 0]]);
		orders('after a setwd the directories may meet', ['setwd("data")\na <- read.csv("out/res.csv")', 'write.csv(1, "data/out/res.csv")'], [[1, 0]], undefined, 'script');
		orders('a file nobody writes is no need', ['x <- read.csv("data.csv")', 'print(1)'], [[0, 1], [1, 0]]);
		test('a file the project has is there before a cell writes it', async() => {
			const analyzer = await analyze(parser, { request: 'file', content: 'nb.Rmd' }, { files: [new FlowrInlineTextFile('nb.Rmd', rmd(['write.csv(iris, "o.csv")', 'x <- read.csv("o.csv")'])), new FlowrInlineTextFile('o.csv', 'a\n1\n')] });
			assert.deepStrictEqual(key(workingOrders(await analyzeNotebook(analyzer)).toArray()), key([[0, 1], [1, 0]]));
		});
		/* checked against R: read.csv fails once unlink or file.remove took the file away */
		for(const remove of ['unlink', 'file.remove']) {
			orders(`a file ${remove} removes is gone for a later read`, ['write.csv(iris, "o.csv")', `${remove}("o.csv")`, 'x <- read.csv("o.csv")'], [[0, 1], [0, 2, 1], [1, 0, 2]], undefined, 'script');
		}
	});
	describe('what R provides itself', () => {
		orders('a data set a later cell redefines is there before', ['head(mtcars)', 'mtcars <- mtcars[1:3, ]'], [[0, 1], [1, 0]]);
		/* checked in R: `lung` is lazy data of survival, kept in its file `cancer` */
		orders('the lazy data of an attached package is there once attached', ['library(survival)\nhead(lung)', 'lung$x <- 1'], [[0, 1]], fakeSigDb({ survival: [expFn('Surv')] }));
		orders('a formula finds the columns of its data before lazy data', ['library(ggplot2)\nggplot(mtcars, aes(wt, mpg))', 'lm(mpg ~ wt, data = mtcars)'], [[0, 1], [1, 0]], fakeSigDb({ ggplot2: [expFn('ggplot'), expFn('aes')] }));
		orders('the lazy data of a package needs it attached', ['library(survival)', 'head(lung)', 'lung$x <- 1'], [[0, 1, 2], [0, 2, 1]], fakeSigDb({ survival: [expFn('Surv')] }));
		/* checked in R: `un_roll_calls` is lazy data of unvotes, which flowR knows no data sets of */
		orders('a value no cell binds may be lazy data of an attached package', ['library(unvotes)\nun_votes', 'un_roll_calls'], [[0, 1]], fakeSigDb({ unvotes: [expFn('fake')] }));
		/* checked in R (knitr 1.52): carData lazy-loads Prestige, so changing part of it or binding it anew from it runs after the library */
		for(const sigDb of [fakeSigDb({ carData: [expFn('fake')] }), fakeSigDb({})]) {
			orders('lazy data of a package may be changed in part, whatever flowR knows of the package', ['library(carData)\nhead(Prestige)', 'Prestige$income <- Prestige$income * 2', 'summary(Prestige)'], [[0, 1, 2], [0, 2, 1]], sigDb);
		}
		orders('lazy data of a package flowR knows no data sets of may be bound anew from itself', ['library(tidytext)\nstop_words <- stop_words[1:2, ]\ncustom <- stop_words$word', 'n <- length(custom)'], [[0, 1]], fakeSigDb({ tidytext: [expFn('fake')] }));
		orders('lazy data several cells bind anew from itself', ['library(gapminder)', 'gapminder <- gapminder', 'print(nrow(gapminder))', 'gapminder <- gapminder[gapminder$year > 2000, ]'], [[0, 1, 2, 3], [0, 1, 3, 2], [0, 2, 1, 3], [0, 2, 3, 1], [0, 3, 1, 2], [0, 3, 2, 1]], fakeSigDb({ gapminder: [expFn('fake')] }));
		/* checked in R (knitr): knitr ships no data, so a name nothing creates is missing whatever cells change it */
		for(const cells of [['library(knitr)', 'names(counts)[1] <- "a"', 'print(counts)'], ['library(knitr)', 'pbmc <- toupper(pbmc)\nprint(pbmc)', 'nchar(pbmc)']]) {
			test(`a package exporting functions lazy-loads no unknown data: ${cells[1]}`, async() => {
				const facts = await factsOf(parser, cells, fakeSigDb({ knitr: ['kable', 'knit', 'opts_chunk', 'purl'].map(expFn) }));
				assert.isTrue(facts[1].lacks.length > 0 || countOrders(facts, 256).count === 0, JSON.stringify(facts.map(f => f.needs.map(n => n.name))));
			});
		}
		test('a name bound only after its read lacks without such a package', async() => {
			const facts = await factsOf(parser, ['library(survival)\nx <- x + 1', 'print(x)'], fakeSigDb({ survival: [expFn('Surv')] }));
			assert.deepStrictEqual(facts[0].lacks.map(n => n.name), ['x']);
		});
		/* checked in R (knitr): tidytext lazy-loads stop_words; a name no cell binds at all may be lazy data of any package attached */
		orders('a name no cell binds may be lazy data of a package exporting functions', ['library(tidytext)\nw <- stop_words', 'nrow(w)'], [[0, 1]], fakeSigDb({ tidytext: ['unnest_tokens', 'get_stopwords', 'bind_tf_idf', 'cast_dtm'].map(expFn) }));
		orders('the data sets of R need no package', ['library(unvotes)', 'mosaicplot(HairEyeColor)'], [[0, 1], [1, 0]], fakeSigDb({ unvotes: [expFn('fake')] }));
		orders('a value no cell binds needs no package if none is attached', ['un_roll_calls', 'x <- 1'], [[0, 1], [1, 0]]);
		orders('the columns base calls read need no package', ['d <- read.csv("d.csv")', 'subset(d, x > 0); with(d, c(x, y)); transform(d, z = x)', 'library(unvotes)'], [[0, 1, 2], [0, 2, 1], [2, 0, 1]], fakeSigDb({ unvotes: [expFn('fake')] }));
		orders('a base function a loaded package also exports needs no package', ['x <- union(1, 2)', 'library(dplyr)'], [[0, 1], [1, 0]]);
	});
	describe('bindings beyond assignments', () => {
		orders('assign binds the name it is given', ['assign("x", 1)', 'y <- x + 1'], [[0, 1]]);
		orders('exists reads the name it is given', ['x <- 1', 'if (!exists("x")) stop("no x")'], [[0, 1]]);
		orders('a name exists checks in its own cell first', ['x <- 1; exists("x")', 'x <- 2'], [[0, 1], [1, 0]]);
		orders('a function binding a global with <<- binds it for the cell that calls it', ['g <- function() x <<- 1', 'g()', 'y <- x + 1'], [[0, 1, 2]]);
		orders('rm(list = setdiff(ls(), ...)) keeps what it names', ['x <- 1', 'y <- 2', 'rm(list = setdiff(ls(), "x"))', 'z <- y + x'], [[0, 1, 2], [0, 1, 3, 2], [0, 2, 1, 3], [1, 0, 2], [1, 0, 3, 2], [1, 2, 0], [2, 0, 1, 3], [2, 1, 0, 3]]);
	});
	describe('an edit of the notebook reaches its cells', () => {
		const updates = ['x <- 1', 'y <- x + 1', 'z <- y'];
		const ipynb = (cells: readonly string[]) => JSON.stringify({ cells: cells.map(c => ({ cell_type: 'code', source: c, metadata: {}, outputs: [], execution_count: null })), metadata: { kernelspec: { language: 'R', name: 'ir' } }, nbformat: 4, nbformat_minor: 5 });
		for(const [format, [file, text]] of [...Object.entries(Formats), ['ipynb', ['nb.ipynb', ipynb]] as const]) {
			test(format, async() => {
				const analyzer = await analyze(parser, { request: 'file', content: file }, { files: [new FlowrInlineTextFile(file, text(updates.slice(0, 2).reverse()))] });
				const failing = async() => checkOrder(await analyzeNotebook(analyzer), [0, 1, 2].slice(0, (await analyzeNotebook(analyzer)).length)).filter(f => f.missing.length > 0).map(f => f.cell);
				assert.deepStrictEqual(await failing(), [0]);
				analyzer.updateFile(file, text(updates.slice(0, 2)));
				assert.deepStrictEqual(await failing(), []);
				analyzer.updateFile(file, text([updates[2], ...updates.slice(0, 2)]));
				assert.deepStrictEqual(await failing(), [0]);
			});
		}
	});
	test('what a sourced script defines, the cell sourcing it provides', async() => {
		const analyzer = await analyze(parser, { request: 'file', content: 'nb.Rmd' }, { files: [new FlowrInlineTextFile('nb.Rmd', rmd(['source("helpers.R")', 'y <- helper(1)'])), new FlowrInlineTextFile('helpers.R', 'helper <- function(v) v + 1\n')] });
		assert.deepStrictEqual((await analyzeNotebook(analyzer)).map(f => f.needs.map(n => [n.name, n.providers])), [[], [['helper', [0]]]]);
	});
	describe('packages beyond library', () => {
		/* detaching a package not attached fails, checked in R */
		orders('detach takes the package away', ['library(dplyr)', 'detach("package:dplyr")', 'mutate(df)'], [[0, 1], [0, 2, 1]]);
	});
	describe('order-sensitive state', () => {
		for(const [name, cells] of [['the random seed', ['set.seed(1)', 'x <- rnorm(1)']], ['an environment variable', ['Sys.setenv(A = "1")', 'a <- Sys.getenv("A")']], ['an installed package', ['install.packages("cli")', 'library(cli)']]] as const) {
			test(name, async() => {
				const facts = await factsOf(parser, cells);
				assert.deepStrictEqual(key(workingOrders(facts).toArray()), key([[0, 1], [1, 0]]));
				const missing = checkOrder(facts, [1, 0])[0]?.missing ?? [];
				assert.isTrue(missing.length > 0 && missing.every(m => m.soft && m.resource === CellResource.State), JSON.stringify(missing));
			});
		}
	});
	/* knitr runs each chunk in the directory of the document with default graphics parameters, checked in R */
	describe('state a knitted cell starts afresh with', () => {
		const wd = ['setwd(tempdir())', 'x <- read.csv("a.csv")'];
		orders('a file read after setwd in a session', wd, [[0, 1]], undefined, 'script');
		orders('a file read after setwd in a knitted notebook', wd, [[0, 1], [1, 0]]);
		orders('a file read after setwd in Sweave', wd, [[0, 1]], undefined, 'sweave');
		for(const [format, providers] of [['script', [0]], ['sweave', [0]], ['rmd', undefined], ['knitrSweave', undefined]] as const) {
			test(`a graphics parameter another cell sets (${format})`, async() => {
				const facts = await factsOf(parser, ['par(mfrow = c(1, 2))', 'par("mfrow")'], undefined, format);
				assert.deepStrictEqual(facts[1].needs.find(n => n.resource === CellResource.State)?.providers, providers);
			});
		}
		/* checked with knitr 1.51, as is that one device for all chunks keeps the graphics parameters as well */
		for(const option of ['global.par', 'global.device']) {
			test(`${option} keeps the graphics parameters`, async() => {
				const facts = await factsOf(parser, [`knitr::opts_knit$set(${option} = TRUE)`, 'par(mfrow = c(1, 2))', 'par("mfrow")']);
				assert.deepStrictEqual(facts[2].needs.find(n => n.resource === CellResource.State)?.providers, [1]);
			});
		}
	});
	describe('global state', () => {
		test('reading an option another cell sets depends on the order, but does not fail', async() => {
			const facts = await factsOf(parser, ['options(digits = 3)', 'getOption("digits")']);
			assert.deepStrictEqual(key(workingOrders(facts).toArray()), key([[0, 1], [1, 0]]));
			assert.isTrue(checkOrder(facts, [1, 0])[0]?.missing.every(m => m.soft));
		});
	});

	test('checking an order names what is missing', async() => {
		const facts = await factsOf(parser, ['print(y)', 'y <- 1']);
		const failures = checkOrder(facts, [0, 1]);
		assert.lengthOf(failures, 1);
		assert.strictEqual(failures[0].cell, 0);
		assert.deepStrictEqual(failures[0].missing.map(m => [m.name, m.providers]), [['y', [1]]]);
		assert.deepStrictEqual(checkOrder(facts, [1, 0]), []);
	});
	test('what the runs of a session mean for each cell', async() => {
		const facts = await factsOf(parser, ['library(stats)', 'd <- 1', 'm <- d + 1', 'd <- d * 2', 'rm(d)']);
		/* the running example of the paper: the model of cell 2 ran again after the filter, then the data went */
		const states = (runs: number[], edited?: number[]) => runStates(facts, runs, new Set(edited)).map(s => `${s.cell}:${s.state}`);
		assert.deepStrictEqual(states([0, 1, 2, 3, 2, 4]), ['0:up to date', '1:up to date', '2:out of order', '3:up to date', '4:up to date']);
		assert.deepStrictEqual(states([0, 1, 2, 3]), ['0:up to date', '1:up to date', '2:stale', '3:up to date']);
		assert.deepStrictEqual(states([2, 1]), ['1:up to date', '2:missing']);
		assert.deepStrictEqual(states([1, 2], [1]), ['1:edited', '2:stale']);
	});
	test('only a cell whose inputs changed is stale', async() => {
		const facts = await factsOf(parser, ['x <- 1', 'y <- 2', 'a <- x + 1', 'b <- a * 2', 'rm(x)']);
		const states = (runs: number[], edited?: number[]) => runStates(facts, runs, new Set(edited)).map(s => `${s.cell}:${s.state}${s.because === undefined ? '' : `<${s.because}`}`);
		/* a cell that ran again but provides nothing a cell reads leaves it be */
		assert.deepStrictEqual(states([0, 1, 2, 3, 1]), ['0:up to date', '1:up to date', '2:up to date', '3:up to date']);
		/* what a cell reads ran again: it and what reads it are stale, the latter for the former */
		assert.deepStrictEqual(states([0, 1, 2, 3, 0]), ['0:up to date', '1:up to date', '2:stale<0', '3:stale<2']);
		/* removing what a cell read does not change what it computed */
		assert.deepStrictEqual(states([0, 2, 4]), ['0:up to date', '2:up to date', '4:up to date']);
		/* running the stale cell again brings it and only it up to date */
		assert.deepStrictEqual(states([0, 2, 3, 0, 2]), ['0:up to date', '2:up to date', '3:stale<2']);
	});
	test('a cell that failed bound nothing after the read it failed on', async() => {
		const facts = await scriptFacts(parser, ['print(z)\nb <- 1', 'z <- 1', 'print(b)']);
		assert.deepStrictEqual(runStates(facts, [0, 1, 2]).map(s => `${s.cell}:${s.state}`), ['0:missing', '1:up to date', '2:missing']);
	});
	test('a cell is stale only for the cell it used', async() => {
		const facts = await factsOf(parser, ['a <- 1', 'b <- a', 'b <- 2', 'print(b)']);
		/* cell 1 is stale, but cell 3 used the b of cell 2 */
		assert.deepStrictEqual(runStates(facts, [0, 1, 2, 3, 0]).map(s => `${s.cell}:${s.state}`), ['0:up to date', '1:stale', '2:up to date', '3:up to date']);
	});
	test('a cell that only asks for what a cell below binds is out of order once it got it', async() => {
		const facts = await factsOf(parser, ['b <- if (exists("d")) d else 2', 'd <- 21']);
		/* run top to bottom, b is 2 rather than 21 */
		assert.deepStrictEqual(runStates(facts, [1, 0]).map(s => `${s.cell}:${s.state}`), ['0:out of order', '1:up to date']);
		assert.deepStrictEqual(runStates(facts, [0, 1]).map(s => `${s.cell}:${s.state}`), ['0:stale', '1:up to date']);
	});
	test('moving cells after they ran', async() => {
		const states = (facts: readonly CellFacts[], runs: number[]) => runStates(facts, runs).map(s => `${s.cell}:${s.state}${s.because === undefined ? '' : `<${s.because}`}${s.from === undefined ? '' : ` from ${s.from}`}${s.instead === undefined ? '' : ` instead ${s.instead}`}`);
		/* `y <- x` moved above `x <- 1`: it and what reads it are no longer what running top to bottom gives */
		assert.deepStrictEqual(states(await factsOf(parser, ['y <- x', 'print(y)', 'x <- 1']), [2, 0, 1]), ['0:out of order from 2', '1:up to date', '2:up to date']);
		/* `x <- 2` moved above `x <- 1`: run top to bottom, the print gets the x of the latter */
		assert.deepStrictEqual(states(await factsOf(parser, ['x <- 2', 'x <- 1', 'print(x)']), [1, 0, 2]), ['0:up to date', '1:up to date', '2:out of order from 0 instead 1']);
		/* the same runs in the order of the text are up to date */
		assert.deepStrictEqual(states(await factsOf(parser, ['x <- 1', 'x <- 2', 'print(x)']), [0, 1, 2]), ['0:up to date', '1:up to date', '2:up to date']);
	});
	test('a cell building on its own result after a failed run bound nothing anew is repeated', async() => {
		const facts = await scriptFacts(parser, ['x <- 0', 'x <- x + 1', 'x <- y', 'y <- 1']);
		/* cell 2 failed before it bound x, so the second run of cell 1 built on the first */
		assert.deepStrictEqual(runStates(facts, [0, 1, 2, 1]).map(s => `${s.cell}:${s.state}`), ['0:up to date', '1:repeated', '2:missing']);
	});
	test('a cell building on its own result, and a name several cells bind anew', async() => {
		const facts = await factsOf(parser, ['x <- 0', 'x <- x + 1', 'print(x)', 'y <- 1', 'y <- 2', 'print(y)']);
		const hazards = orderHazards(facts).map(h => `${h.kind} ${h.cell} ${h.need.name} ${h.providers.join(',')}`);
		/* the reader of x does not compete, as the cell rebinding x builds on the first */
		assert.deepStrictEqual(hazards, [`${HazardKind.Accumulates} 1 x 0`, `${HazardKind.Competes} 5 y 3,4`]);
		const states = (runs: number[]) => runStates(facts, runs).map(s => `${s.cell}:${s.state}${s.because === undefined ? '' : `<${s.because}`}`);
		assert.deepStrictEqual(states([0, 1, 2]), ['0:up to date', '1:up to date', '2:up to date']);
		/* running it again computes what a run top to bottom does not, until what it builds on is bound anew */
		assert.deepStrictEqual(states([0, 1, 2, 1]), ['0:up to date', '1:repeated<0', '2:stale<1']);
		assert.deepStrictEqual(states([0, 1, 1, 0, 1]), ['0:up to date', '1:up to date']);
	});
	/* rmarkdown binds `params` before the first chunk if the yaml header declares them (`if (!is.null(front_matter$params))` in `render`) */
	describe('params of the yaml header', () => {
		const withHeader = async(header: string, cells: readonly string[], format = 'nb.Rmd') => {
			const text = `---\ntitle: "x"\n${header}---\n\n${rmd(cells)}`;
			const analyzer = await analyze(parser, { request: 'file', content: format }, { files: [new FlowrInlineTextFile(format, text)] });
			return key(workingOrders(await analyzeNotebook(analyzer)).toArray());
		};
		/* without the header, flowR guesses that the package attached below exports `params`, which makes a cycle */
		const cells = ['x <- seq_len(params$n)', 'library(knitr)\nkable(data.frame(x = x))'];
		test('the header binds params', async() => {
			assert.deepStrictEqual(await withHeader('params:\n  n: 10\n', cells), key([[0, 1]]));
		});
		/* rmarkdown evaluates the values tagged `!r` or `!expr`, so they keep the header from parsing no more */
		test('a header with R expressions declares params as well', async() => {
			assert.deepStrictEqual(await withHeader('params:\n  start: !r Sys.Date()\n  n: !expr 10\n  data: !r quote(prolfqua::prolfqua_data("x")$data)\n', cells), key([[0, 1]]));
		});
		test('a load needs not bind params', async() => {
			assert.deepStrictEqual(await withHeader('params:\n  Model_Path:\n', ['x <- 1', 'load(params$Model_Path)', 'summary(model)\nprint(params$Model_Path)']), key([[0, 1, 2], [1, 0, 2], [1, 2, 0]]));
		});
		test('inline code reads params as well', async() => {
			const analyzer = await analyze(parser, { request: 'file', content: 'nb.Rmd' }, { files: [new FlowrInlineTextFile('nb.Rmd', '---\nparams:\n  n: 1\n---\n\nThere are `r params$n` cases.\n\n```{r}\nlibrary(knitr)\n```\n')] });
			const facts = await analyzeNotebook(analyzer);
			assert.isTrue(facts.every(f => f.needs.length === 0 && f.lacks.length === 0));
		});
		test('without params in the header, params stays unbound', async() => {
			assert.deepStrictEqual(await withHeader('params:\n', cells), key([[]]));
			assert.deepStrictEqual(await withHeader('', cells), key([[]]));
		});
	});
	/* checked with knitr 1.52 and quarto 1.9: they find chunks by their lines, also in an HTML comment or block or an outer fence */
	test('chunks CommonMark does not see as code blocks are cells', async() => {
		const text = '<!--\n```{r}\ny <- 1\n```\n-->\n\n<div>\n```{r}\nz <- 2\n```\n</div>\n\n````markdown\n```{r}\nw <- 3\n```\n````\n\n```{r}\nprint(y + z + w)\n```\n';
		const analyzer = await analyze(parser, { request: 'file', content: 'nb.Rmd' }, { files: [new FlowrInlineTextFile('nb.Rmd', text)] });
		const facts = await analyzeNotebook(analyzer);
		assert.deepStrictEqual(facts.map(f => f.cell.from), [3, 9, 15, 20]);
		assert.isTrue(checkOrder(facts, [0, 1, 2, 3]).every(f => f.missing.every(m => m.soft)));
	});
	/* checked with knitr 1.52: a label two chunks share stops knitting before any chunk runs */
	test('chunks sharing a label run in no order when knitted', async() => {
		const facts = async(text: string, runner?: CellRunner) => {
			const analyzer = await analyze(parser, { request: 'file', content: 'nb.Rmd' }, { files: [new FlowrInlineTextFile('nb.Rmd', text)] });
			return analyzeNotebook(analyzer, undefined, runner);
		};
		const text = '```{r setup}\nx <- 1\n```\n\n```{r setup, echo = FALSE}\ny <- x + 1\n```\n\n```{r other}\nz <- 1\n```\n';
		assert.deepStrictEqual(countOrders(await facts(text), 256), { count: 0 });
		assert.deepStrictEqual(countOrders(await facts(text.replace('{r setup, echo', '{r label = "set", echo')), 256), { count: 3 });
		assert.deepStrictEqual(countOrders(await facts(text, CellRunner.Session), 256), { count: 3 });
		/* checked with knitr: an empty chunk may reuse a label to show the code of the chunk of that label */
		assert.deepStrictEqual(countOrders(await facts('```{r a, echo=FALSE}\nx <- 1\n```\n\n```{r a, eval=FALSE}\n```\n\n```{r}\ny <- x + 1\n```\n'), 256), { count: 1 });
		/* found by the full evaluation: knitr takes the `#|` lines as options, so a chunk of only those is empty as well (it runs no code, in any place) */
		assert.deepStrictEqual(countOrders(await facts('```{r}\n#| label = "a",\n#| echo = FALSE\nx <- 1\n```\n\n```{r}\n#| label = "a",\n#| echo = TRUE\n```\n\n```{r}\ny <- x + 1\n```\n'), 256), { count: 3 });
	});
	/* found by the full evaluation, checked with xfun::csv_options of knitr 1.52: the label runs to the comma before the first `=`, braces and parentheses included */
	test.each([
		['{{id}}-set', '{{id}}-basis, eval = TRUE'],
		['sim_(0,1,1)', 'sim_(0,1,1)_plot'],
		['"{{.x}} Setup", echo = F', '"{{.x}} Load"'],
		['TAD score', 'TAD score plot']
	])('labels %s and %s differ', async(a, b) => {
		const text = `\`\`\`{r ${a}}\nx <- 1\n\`\`\`\n\n\`\`\`{r ${b}}\ny <- x + 1\n\`\`\`\n`;
		const analyzer = await analyze(parser, { request: 'file', content: 'nb.Rmd' }, { files: [new FlowrInlineTextFile('nb.Rmd', text)] });
		assert.deepStrictEqual(countOrders(await analyzeNotebook(analyzer), 256), { count: 1 });
	});
	/* knitr and quarto only show these blocks: pandoc's class, an escaped chunk, other engines and a fence without braces */
	test('blocks knitr does not run are no cells', async() => {
		const shown = ['```{.r}\n1+1\n```', '```{{r}}\n1+1\n```', '```{.python}\na = []; a.append(2); print(a)\n```', '```{python}\na = 1\n```', '```{bash}\necho 1\n```', '```{sql}\nSELECT 1\n```', '```r\nprint(y)\n```'];
		const text = ['```{r}\nx <- 1\n```', ...shown, '```{r label, eval=TRUE}\nprint(x)\n```'].join('\n\nThe following are only supported by Quarto.\n\n');
		const analyzer = await analyze(parser, { request: 'file', content: 'nb.Rmd' }, { files: [new FlowrInlineTextFile('nb.Rmd', text)] });
		const facts = await analyzeNotebook(analyzer);
		assert.deepStrictEqual(facts.map(f => f.cell.from), [2, text.split('\n').indexOf('```{r label, eval=TRUE}') + 2]);
		assert.deepStrictEqual(key(workingOrders(facts).toArray()), key([[0, 1]]));
	});
	test('in a knitted notebook each cell starts with a new plot, so drawing on that of another fails', async() => {
		const facts = await factsOf(parser, ['plot(1:3)', 'abline(h = 2)']);
		assert.deepStrictEqual(checkOrder(facts, [0, 1]).map(f => [f.cell, f.missing.map(m => [m.name, m.providers])]), [[1, [['plot', []]]]]);
		assert.deepStrictEqual(orderHazards(facts), []);
	});
	test('a cell that adds to the plot of another draws again with each rerun, one that opens its own plot does not', async() => {
		const facts = await scriptFacts(parser, ['plot(1:3)', 'abline(h = 2)', 'plot(4:6); abline(h = 5)']);
		assert.deepStrictEqual(orderHazards(facts).map(h => `${h.kind} ${h.cell} ${h.providers.join(',')}`), [`${HazardKind.Draws} 1 0,2`]);
		assert.deepStrictEqual(facts[2].needs, []);
		assert.deepStrictEqual(runStates(facts, [0, 1, 1]).map(s => s.state), ['up to date', 'repeated']);
	});
	test('a cell drawing random numbers builds on the seed it left', async() => {
		const facts = await scriptFacts(parser, ['set.seed(1)', 'x <- runif(1)', 'set.seed(2); y <- runif(1)']);
		assert.deepStrictEqual(orderHazards(facts).map(h => `${h.kind} ${h.cell} ${h.need.name} ${h.providers.join(',')}`), [`${HazardKind.Accumulates} 1 rng 0,2`]);
		assert.deepStrictEqual(runStates(facts, [0, 1, 1]).map(s => `${s.cell}:${s.state}`), ['0:up to date', '1:repeated']);
	});
	test('cells that bind a name anew before they read it are no hazard', async() => {
		assert.deepStrictEqual(orderHazards(await factsOf(parser, ['x <- 1; print(x)', 'x <- 2; print(x)'])), []);
	});
	/* checked against R: after its own `rm(b)`, the cell gets 2 whatever ran before */
	test('asking for a name the cell removed before needs nothing', async() => {
		const facts = await scriptFacts(parser, ['rm(b)\na <- if (exists("b")) b else 2', 'b <- 1']);
		assert.deepStrictEqual(facts[0].needs, []);
		assert.deepStrictEqual(runStates(facts, [1, 0]).map(s => `${s.cell}:${s.state}`), ['0:up to date', '1:up to date']);
	});
	/* checked against R: the first cell fails on `d` and never binds it, a self-only name still constrains no order */
	/* checked in R: `print(d); d <- 1` fails before it binds d, every time it runs */
	test('a run lacking what only its own cell binds later is missing', async() => {
		const facts = await scriptFacts(parser, ['print(d); d <- 1', 'print(d)', 'b[1] <- 5']);
		assert.deepStrictEqual(key(workingOrders(facts).toArray()), key([[0, 2], [2, 0]]));
		assert.deepStrictEqual(runStates(facts, [0, 1, 2]).map(s => `${s.cell}:${s.state}`), ['0:missing', '1:missing', '2:missing']);
	});
	/* checked against R: each rerun lowers the digits once more, and adds to b */
	test('a call setting an option reads it in its arguments first', async() => {
		const facts = await scriptFacts(parser, ['options(digits = getOption("digits") - 1)', 'options(digits = 5)']);
		assert.deepStrictEqual(orderHazards(facts).map(h => `${h.kind} ${h.cell} ${h.need.name} ${h.providers.join(',')}`), [`${HazardKind.Accumulates} 0 option:digits 1`]);
	});
	test('a function reads the global it binds before the binding', async() => {
		const facts = await scriptFacts(parser, ['g_b <- function() b <<- b + 1', 'g_b()', 'b <- 4']);
		assert.deepStrictEqual(facts[1].needs.map(n => `${n.name} ${n.providers.join(',')}`), ['g_b 0', 'b 2']);
		assert.deepStrictEqual(orderHazards(facts).map(h => `${h.kind} ${h.cell} ${h.need.name}`), [`${HazardKind.Accumulates} 1 b`]);
	});
	/* checked against R: a rerun of `d[1] <- d[1] + 1` changes d, one of `b[1] <- 5` does not */
	test('a partial definition building on the old value accumulates and provides', async() => {
		const facts = await scriptFacts(parser, ['d <- c(1, 2); b <- 1', 'd[1] <- d[1] + 1', 'b[1] <- 5', 'print(d)']);
		assert.deepStrictEqual(orderHazards(facts).map(h => `${h.kind} ${h.cell} ${h.need.name} ${h.providers.join(',')}`), [`${HazardKind.Accumulates} 1 d 0`]);
		assert.deepStrictEqual(facts[3].needs.map(n => n.providers), [[0, 1]]);
		assert.deepStrictEqual(runStates(facts, [0, 1, 3, 1]).map(s => `${s.cell}:${s.state}`), ['0:up to date', '1:repeated', '3:stale']);
	});
	describe('reordering the cells as text', () => {
		async function reordered(doc: string, withText: boolean) {
			const analyzer = await analyze(parser, { request: 'file', content: 'nb.Rmd' }, { files: [new FlowrInlineTextFile('nb.Rmd', doc)] });
			const rows = doc.split('\n');
			const change = reorderCells(rows, await analyzeNotebook(analyzer), withText);
			return change === undefined ? undefined : [...rows.slice(0, change.from - 1), change.text, ...rows.slice(change.to)].join('\n');
		}
		const inline = '```{r}\nprint(y)\n```\n\nThe value is `r y`.\n\n```{r}\ny <- 1\n```\n';
		test('the cells swap and the text with its inline code stays in between', async() => {
			assert.strictEqual(await reordered(inline, false), '```{r}\ny <- 1\n```\n\nThe value is `r y`.\n\n```{r}\nprint(y)\n```\n');
		});
		test('text that moves along may not take inline code above what it reads', async() => {
			assert.isUndefined(await reordered(inline, true));
		});
		test('without the text of the cells nothing moves', async() => {
			const analyzer = await analyze(parser, { request: 'file', content: 'nb.Rmd' }, { files: [new FlowrInlineTextFile('nb.Rmd', inline)] });
			assert.isUndefined(reorderCells([''], await analyzeNotebook(analyzer), true));
		});
		test('the text above a cell moves along with it', async() => {
			const doc = '```{r}\nprint(y)\n```\n\nWe set y:\n\n```{r}\ny <- 1\n```\n\nThe value is `r y`.\n';
			assert.strictEqual(await reordered(doc, true), 'We set y:\n\n```{r}\ny <- 1\n```\n\n```{r}\nprint(y)\n```\n\nThe value is `r y`.\n');
		});
	});
	test('changing a cell affects what reads it, transitively', async() => {
		const facts = await factsOf(parser, ['x <- 1', 'y <- x', 'z <- y', 'print(1)']);
		assert.deepStrictEqual(affectedCells(facts, [0]), [1, 2]);
		assert.deepStrictEqual(affectedCells(facts, [3]), []);
	});
	test('a name another cell binds is no undefined symbol, one nobody binds still is', async() => {
		const analyzer = await analyze(parser, { request: 'file', content: 'nb.Rmd' }, { files: [new FlowrInlineTextFile('nb.Rmd', rmd(['print(later); print(nowhere)', 'later <- 1']))] });
		const found = (await analyzer.query([{ type: 'linter', rules: ['undefined-symbol'] }])).linter.results['undefined-symbol'];
		assert.deepStrictEqual((found as { results: readonly { name: string }[] }).results.map(r => r.name), ['nowhere']);
	});
	test('cells with eval=FALSE are no cells', async() => {
		const analyzer = await analyze(parser, { request: 'file', content: 'nb.Rmd' }, { files: [new FlowrInlineTextFile('nb.Rmd', '```{r eval=FALSE}\nA\n```\n\n```{r}\nB\n```\n')] });
		assert.lengthOf(await analyzeNotebook(analyzer), 1);
	});
	describe('inline code', () => {
		test('a value used in the text before the chunk computing it', async() => {
			const analyzer = await analyze(parser, { request: 'file', content: 'nb.Rmd' }, { files: [new FlowrInlineTextFile('nb.Rmd', 'The best is `r best` and `r 1 + 1`.\n\n```{r}\nbest <- 3\n```\n\nStill `r best`.\n')] });
			const facts = await analyzeNotebook(analyzer);
			assert.deepStrictEqual(facts.map(f => [f.cell.from, f.cell.to]), [[1, 1], [4, 4], [7, 7]]);
			assert.deepStrictEqual(checkOrder(facts, facts.map((_, i) => i)).map(f => f.cell), [0]);
		});
		const twoLines = 'It is `r best`.\nTwice `r best * 2`.\n\n```{r}\nbest <- 3\n```\n';
		test('of one text block is one cell', async() => {
			const analyzer = await analyze(parser, { request: 'file', content: 'nb.Rmd' }, { files: [new FlowrInlineTextFile('nb.Rmd', twoLines)] });
			assert.deepStrictEqual((await analyzeNotebook(analyzer)).map(f => [f.cell.from, f.cell.to]), [[1, 2], [5, 5]]);
		});
		test('is one cell per line if so configured', async() => {
			const analyzer = (await testAnalyzerBuilder(parser).configure('notebook.inlineCells', 'line').build()).addFile(new FlowrInlineTextFile('nb.Rmd', twoLines)).addRequest({ request: 'file', content: 'nb.Rmd' });
			assert.deepStrictEqual((await analyzeNotebook(analyzer)).map(f => [f.cell.from, f.cell.to]), [[1, 1], [2, 2], [5, 5]]);
		});
		test('is no unused definition', async() => {
			const analyzer = await analyze(parser, { request: 'file', content: 'nb.Rmd' }, { files: [new FlowrInlineTextFile('nb.Rmd', '```{r}\nbest <- 3\n```\n\nIt is `r best`.\n')] });
			const found = (await analyzer.query([{ type: 'linter', rules: ['unused-definitions'] }])).linter.results['unused-definitions'];
			assert.deepStrictEqual((found as { results: readonly unknown[] }).results, []);
		});
	});
	describe('every kind of notebook', () => {
		async function topToBottom(file: string, text: string) {
			/* transcripts are not read as such by default */
			const analyzer = (await testAnalyzerBuilder(parser).registerPlugins('file:rout').build()).addFile(new FlowrInlineTextFile(file, text)).addRequest({ request: 'file', content: file });
			const facts = await analyzeNotebook(analyzer);
			return { cells: facts.map(f => [f.cell.from, f.cell.to]), failing: checkOrder(facts, facts.map((_, i) => i)).map(f => f.cell) };
		}
		test('Quarto', async() => {
			assert.deepStrictEqual(await topToBottom('nb.qmd', '---\ntitle: x\n---\n\n```{r}\n#| echo: false\nprint(y)\n```\n\n```{r}\ny <- 1\n```\n'), { cells: [[6, 7], [11, 11]], failing: [0] });
		});
		test('Sweave', async() => {
			assert.deepStrictEqual(await topToBottom('nb.Rnw', 'Text\n<<a>>=\nprint(y)\n@\n<<b>>=\ny <- 1\n@\n'), { cells: [[3, 3], [6, 6]], failing: [0] });
		});
		test('Jupyter', async() => {
			const cell = (type: string, source: string) => ({ cell_type: type, metadata: {}, source, ...type === 'code' ? { outputs: [], execution_count: null } : {} });
			const json = JSON.stringify({ cells: [cell('markdown', '# T\ntext'), cell('code', 'print(y)'), cell('code', 'y <- 1\nz <- 2')], metadata: {}, nbformat: 4, nbformat_minor: 5 });
			assert.deepStrictEqual(await topToBottom('nb.ipynb', json), { cells: [[3, 3], [4, 5]], failing: [0] });
		});
		test('an R console transcript', async() => {
			assert.deepStrictEqual(await topToBottom('s.Rout', '> x <- 1\n> print(x)\n[1] 1\n> print(y)\n'), { cells: [[1, 1], [2, 2], [4, 4]], failing: [] });
		});
		test('a script with cells', async() => {
			assert.deepStrictEqual(await topToBottom('s.R', '# %%\nprint(y)\n# %% [markdown]\n# text\n# %%\ny <- 1\n'), { cells: [[2, 2], [6, 6]], failing: [0] });
		});
	});
	test('the cells as mermaid diagrams', async() => {
		const analyzer = await analyze(parser, { request: 'file', content: 'nb.Rmd' }, { files: [new FlowrInlineTextFile('nb.Rmd', rmd(['print(y)', 'y <- 1', 'print(2)']))] });
		const facts = await analyzeNotebook(analyzer);
		const dataflow = (await analyzer.dataflow()).graph;
		const cells = CellGraph.compute(dataflow, facts);
		/* the read of y, and where the cell below binds it */
		assert.lengthOf([...cells.vertices(true)], 2);
		assert.deepStrictEqual([...cells.edges()].map(([, targets]) => [...targets.values()].map(e => DfEdge.includesType(e, EdgeType.Reads))).flat(), [true]);
		const graph = CellOrderMermaid.graph(facts, dataflow);
		assert.include(graph, 'subgraph "group-0" ["cell 1"]');
		assert.include(graph, 'subgraph "group-1" ["cell 2"]');
		const orders = CellOrderMermaid.orders(facts, undefined, 2);
		assert.include(orders, 'root --> o1');
		assert.include(orders, 'and more orders');
	});
	test('a cell building on its own result is a self-loop of the cell graph', async() => {
		const analyzer = await analyze(parser, { request: 'file', content: 'nb.Rmd' }, { files: [new FlowrInlineTextFile('nb.Rmd', rmd(['x <- 1', 'x <- x + 1']))] });
		const facts = await analyzeNotebook(analyzer);
		const dataflow = (await analyzer.dataflow()).graph;
		const loop = CellGraph.selfLoops(facts).map(h => h.need.id);
		assert.lengthOf(loop, 1);
		const groups = CellGraph.groups(CellGraph.compute(dataflow, facts), facts);
		assert.isTrue([...CellGraph.compute(dataflow, facts).edgesFrom(loop[0])].some(([to]) => groups[1].ids.has(to)));
		const graph = CellOrderMermaid.graph(facts, dataflow);
		assert.match(graph, new RegExp(`style ${loop[0]} stroke`));
		assert.match(graph, /linkStyle \d+ /);
	});
	describe('how often each cell runs', () => {
		const notebooks = [['print(y)', 'y <- 1', 'print(2)'], ['p <- 1', 'q <- p; rm(p)', 'print(p + q)'], ['x <- 1', 'rm(x)', 'print(x)'], ['x <- 1', 'x <- x + 1', 'library(stats)']];
		/** every sequence of the cells up to `length` runs, each cell at most `most` times */
		function* sequences(cells: number, length: number, most: number, prefix: number[] = []): Generator<number[]> {
			if(prefix.length > 0) {
				yield prefix;
			}
			for(let c = 0; c < cells && prefix.length < length; c++) {
				if(prefix.filter(p => p === c).length < most) {
					yield* sequences(cells, length, most, [...prefix, c]);
				}
			}
		}
		const runs = (facts: readonly CellFacts[], order: readonly number[]) => checkOrder(facts, order).every(f => f.missing.every(m => m.soft));
		const moving = (moves: CellMoves) => (order: readonly number[]) => order.every((c, at) => mayMove(moves, order.slice(0, at), c));
		const key = (o: readonly number[]) => o.join(' ');
		for(const cells of notebooks) {
			for(const moves of Object.values(CellMoves)) {
				test(`${cells.join(' | ')}, moving ${moves}`, async() => {
					const facts = await factsOf(parser, cells);
					const listed = (mode: RunsPerCell) => workingOrders(facts, false, mode, moves).take(10_000).toArray();
					for(const mode of Object.values(RunsPerCell)) {
						assert.isTrue(listed(mode).every(o => runs(facts, o) && moving(moves)(o)), `${mode}: every listed order runs and moves as allowed`);
					}
					const valid = (most: number, length: number) => sequences(facts.length, length, most).filter(o => moving(moves)(o) && runs(facts, o)).toArray();
					const once = valid(1, facts.length).filter(o => o.length === facts.length).map(key).sort();
					assert.deepStrictEqual(listed(RunsPerCell.Once).filter(o => completes(facts, o)).map(key).sort(), once);
					assert.deepStrictEqual(listed(RunsPerCell.AtMostOnce).map(key).sort(), valid(1, facts.length).map(key).sort());
					const reached = (orders: readonly (readonly number[])[]) => uniqueArray(orders.map(o => key(uniqueArray(o).sort()))).sort();
					assert.deepStrictEqual(reached(listed(RunsPerCell.Any)), reached(valid(3, facts.length * 2)));
					const everyCell = (orders: readonly (readonly number[])[]) => orders.some(o => new Set(o).size === facts.length);
					assert.strictEqual(everyCell(listed(RunsPerCell.AtLeastOnce).filter(o => completes(facts, o, RunsPerCell.AtLeastOnce))), everyCell(valid(3, facts.length * 2)));
				});
			}
		}
		test('toggled names do not wind the search through every state of the session', async() => {
			const facts = await factsOf(parser, Array.from({ length: 10 }, (_, i) => [`v${i} <- 1`, `rm(v${i})`]).flat());
			for(const mode of [RunsPerCell.AtLeastOnce, RunsPerCell.Any]) {
				const listed = workingOrders(facts, false, mode).take(256).toArray();
				assert.lengthOf(listed, 256);
				assert.isTrue(listed.every(o => o.length <= facts.length * 2 && runs(facts, o)), `${mode}: every order is short and runs`);
			}
			assert.lengthOf(firstWorkingOrder(facts, 256, RunsPerCell.AtLeastOnce) ?? [], facts.length);
		});
		test('the number of possible orders', () => {
			const { Once, AtMostOnce, AtLeastOnce } = RunsPerCell;
			assert.deepStrictEqual([possibleOrders([Once, Once, Once]), possibleOrders([AtMostOnce, AtMostOnce, AtMostOnce]), possibleOrders([Once, AtMostOnce]), possibleOrders([Once, AtLeastOnce])], [6, 15, 3, Infinity]);
			for(const each of [[Once, Once, Once], [AtMostOnce, AtMostOnce, AtMostOnce], [Once, AtMostOnce, Once], [AtMostOnce, Once, AtMostOnce], [AtMostOnce, AtMostOnce, Once]]) {
				for(const moves of Object.values(CellMoves)) {
					const brute = sequences(3, 3, 1).filter(o => moving(moves)(o) && each.every((r, i) => r !== Once || o.includes(i))).toArray().length;
					assert.strictEqual(possibleOrders(each, moves), brute, `${each.join(',')} moving ${moves}`);
				}
			}
		});
		test('inline code may run apart from the code cells', async() => {
			const analyzer = await analyze(parser, { request: 'file', content: 'nb.Rmd' }, { files: [new FlowrInlineTextFile('nb.Rmd', 'It is `r best`.\n\n```{r}\nbest <- 3\n```\n')] });
			const facts = await analyzeNotebook(analyzer);
			const runs = { code: RunsPerCell.Once, inline: RunsPerCell.AtMostOnce };
			assert.deepStrictEqual(runsOf(facts, runs), [RunsPerCell.AtMostOnce, RunsPerCell.Once]);
			assert.isTrue(completes(facts, [1], runs));
			assert.isFalse(completes(facts, [1]));
			assert.deepStrictEqual(workingOrders(facts, false, runs).toArray(), [[1, 0], [1]]);
		});
		test('the query counts the orders under the assumption it is asked for', async() => {
			const analyzer = await analyze(parser, { request: 'file', content: 'nb.Rmd' }, { files: [new FlowrInlineTextFile('nb.Rmd', rmd(notebooks[0]))] });
			const results = (await analyzer.query(Object.values(RunsPerCell).map(runs => ({ type: 'cell-order', runs }) as const)))['cell-order'].results;
			assert.deepStrictEqual(results.map(r => [r.count, r.possible]), [[3, 6], [8, 15], [3, undefined], [8, undefined]]);
		});
		test('running a cell again mends a notebook no order of single runs does', async() => {
			const facts = await factsOf(parser, notebooks[1]);
			assert.isUndefined(firstWorkingOrder(facts));
			assert.deepStrictEqual(firstWorkingOrder(facts, 256, RunsPerCell.AtLeastOnce), [0, 1, 0, 2]);
		});
		/* checked in R: each attach puts the data on the search path once more, and detach takes only one of them off */
		test('a detach after attaching twice keeps what it attached', async() => {
			const facts = await factsOf(parser, ['e <- list(z = 1)', 'attach(e)', 'detach(e)', 'print(z)']);
			assert.isTrue(runs(facts, [0, 1, 1, 2, 3]));
			assert.isFalse(runs(facts, [0, 1, 2, 3]));
		});
		/* found on real notebooks: running a cell again into a new state came before the cells not run yet, which made orders hundreds of cells long */
		test('an order runs the cells not run yet first', async() => {
			const facts = await factsOf(parser, ['x <- 1', 'x[1] <- 2', 'print(x)']);
			for(const mode of Object.values(RunsPerCell)) {
				assert.deepStrictEqual(firstWorkingOrder(facts, 256, mode), [0, 1, 2], mode);
			}
		});
	});
	describe('a notebook without cells', () => {
		for(const [name, text] of [['empty', ''], ['text only', '# Title\n\nNo code.\n'], ['only skipped chunks', '```{r eval=FALSE}\nx\n```\n']]) {
			test(name, async() => {
				const analyzer = await analyze(parser, { request: 'file', content: 'nb.Rmd' }, { files: [new FlowrInlineTextFile('nb.Rmd', text)] });
				const facts = await analyzeNotebook(analyzer);
				assert.lengthOf(facts, 0);
				const answer = (await analyzer.query([{ type: 'cell-order', orders: 3, graph: true }]))['cell-order'].results[0];
				assert.deepStrictEqual([answer.count, answer.possible, answer.failures], [0, 0, []]);
				assert.isString(CellOrderMermaid.graph(facts, (await analyzer.dataflow()).graph));
				assert.isString(CellOrderMermaid.orders(facts));
				assert.strictEqual(describeOrder([], 0), 'top to bottom');
			});
		}
	});
	describe('orders in words', () => {
		for(const [order, count, text] of [
			[[0, 1, 2], 3, 'top to bottom'],
			[[0, 2, 1, 3], 4, 'swapping 2 & 3'],
			[[3, 0, 1, 2], 4, '4 before 1'],
			[[1, 2, 3, 0], 4, '1 after 4'],
			[[0, 1, 2, 2], 3, '3 twice'],
			[[0, 2], 3, 'without 2'],
			[[3, 2, 1, 0], 4, '4 3 2 1']
		] as const) {
			test(text, () => assert.strictEqual(describeOrder(order, count), text));
		}
	});
	test('the query checks top to bottom and lists orders', async() => {
		const analyzer = await analyze(parser, { request: 'file', content: 'nb.Rmd' }, { files: [new FlowrInlineTextFile('nb.Rmd', rmd(['print(y)', 'y <- 1']))] });
		const { results } = (await analyzer.query([{ type: 'cell-order', orders: 5, changed: [1] }]))['cell-order'];
		assert.deepStrictEqual(results[0].order, [0, 1]);
		assert.lengthOf(results[0].failures, 1);
		assert.deepStrictEqual(results[0].orders, [[1, 0]]);
		assert.isFalse(results[0].more);
		assert.deepStrictEqual(results[0].affected, [0]);
	});
	test('the query gives the cell graph and the answer in words', async() => {
		const analyzer = await analyze(parser, { request: 'file', content: 'nb.Rmd' }, { files: [new FlowrInlineTextFile('nb.Rmd', rmd(['x <- 0', 'x <- x + 1', 'print(y)', 'y <- 1']))] });
		const [r] = (await analyzer.query([{ type: 'cell-order', graph: true, names: ['init', 'inc', 'show', 'def'], session: [0, 1, 1] }]))['cell-order'].results;
		assert.lengthOf([...r.graph?.vertices(true) ?? []], 5);
		assert.deepStrictEqual(r.texts?.failures, ['cell show uses y from cell def, which comes after it']);
		assert.deepStrictEqual(r.texts?.states.map(s => `${s.cell} ${s.label}`), ['1 repeated']);
		assert.match(r.texts?.hazards[0] ?? '', /^cell inc changes x based on its old value, so rerun cell init first/);
	});
	test('curve(add = TRUE) needs the plot when knitted, but may start its own in a session without a device', async() => {
		const hard = async(format: Format) => (await factsOf(parser, ['curve(sin, 0, 1, add = TRUE)'], undefined, format))[0].needs.filter(n => !n.soft).map(n => n.name);
		assert.deepStrictEqual(await hard('rmd'), ['plot']);
		assert.deepStrictEqual(await hard('script'), []);
	});
	test('a file is told apart by its extension, and said with it', async() => {
		const failures = async(cells: readonly string[]) => checkOrder(await factsOf(parser, cells), cells.map((_, i) => i)).map(f => describeFailure(f)).filter(Boolean);
		assert.deepStrictEqual(await failures(['d <- read.csv("out.csv")', 'write.csv(data.frame(a = 1), "out.csv")']), ['cell 1 uses file out.csv from cell 2, which comes after it']);
		assert.deepStrictEqual(await failures(['d <- readRDS("out.rds")', 'write.csv(data.frame(a = 1), "out.csv")']), []);
	});
	test('a failure blames the cell after it, or one above that failed or was undone', async() => {
		const failures = async(cells: readonly string[]) => checkOrder(await factsOf(parser, cells), cells.map((_, i) => i)).map(f => describeFailure(f)).filter(Boolean);
		assert.deepStrictEqual(await failures(['x <- 1', 'rm(x)', 'print(x)']), ['cell 3 uses x from cell 1, which failed or was removed again before']);
		assert.deepStrictEqual(await failures(['print(y)', 'y <- 1']), ['cell 1 uses y from cell 2, which comes after it']);
	});
	describe('links name only the cells that provide', () => {
		/* checked with knitr: each chunk starts with a new plot, so no cell provides the one `abline` draws on */
		test('a need no cell provides links no cell', async() => {
			const facts = await factsOf(parser, ['plot(mtcars$wt, mtcars$mpg)', 'abline(lm(mpg ~ wt, data = mtcars))']);
			assert.deepStrictEqual(describeLinks(facts), []);
			assert.deepStrictEqual(checkOrder(facts, [0, 1]).map(f => describeFailure(f)), ['cell 2 uses plot, which no cell before it provides']);
		});
		test('beside a need another cell provides', async() => {
			const facts = await factsOf(parser, ['x <- 1; plot(1:3)', 'abline(h = x)']);
			assert.deepStrictEqual(describeLinks(facts), ['cell 2 reads x from cell 1']);
		});
		test('a cell reads several needs from several cells', async() => {
			assert.deepStrictEqual(describeLinks(await scriptFacts(parser, ['x <- 1', 'y <- 2', 'z <- x + y'])), ['cell 3 reads x, y from cell 1, cell 2']);
		});
	});
	describe('evaluations in a frame of their own', () => {
		/* checked in R: the frame binds x, so no cell has to, and y stays in the frame */
		for(const call of ['with(list(x = 2), y <- x)', 'evalq(y <- x, list(x = 2))', 'local(y <- x, list(x = 2))', 'eval(quote(y <- x), list(x = 2))', 'y <- eval(quote(x), list(x = 2))']) {
			orders(`${call} reads no x of another cell`, ['x <- 1', call], [[0, 1], [1, 0]], undefined, 'script');
		}
		/* checked in R: a data frame is a list of its columns */
		orders('with(data.frame(a = 1), a) reads the column', ['a <- 3', 'y <- with(data.frame(a = 1), a + 1)'], [[0, 1], [1, 0]], undefined, 'script');
		orders('with(e, y <- x) reads the x of e', ['x <- 1', 'e <- new.env(); e$x <- 2; with(e, y <- x)'], [[0, 1], [1, 0]], undefined, 'script');
	});
	describe('bindings the session simulation must not misread', () => {
		/* checked in R: at top level `environment()` is the global environment, so the cell binds x and reads nothing */
		orders('a replacement in the global environment binds the name', ['ee <- environment(); ee$x <- 4', 'y <- x'], [[0, 1]], undefined, 'script');
		/* checked in R: `get0` only asks, and the package loaded after it changes nothing */
		orders('get0 only asks for the name it is given', ['y <- get0("x", ifnotfound = 0)', 'library(dplyr)'], [[0, 1], [1, 0]], undefined, 'script');
		/* checked in R: the first iteration reads x before the loop binds it */
		for(const loop of ['for(i in 1:3) x <- x + i', 'repeat { x <- x + 1; if(x > 5) break }', 'while(x < 5) x <- x + 1']) {
			orders(`${loop} reads x before it binds it`, ['x <- 1', loop], [[0, 1]], undefined, 'script');
		}
		/* checked in R: list2env into the global environment binds every element */
		orders('list2env binds its elements globally', ['y <- x', 'list2env(list(x = 11), envir = globalenv())'], [[1, 0]], undefined, 'script');
		/* checked in R: the cell asks for x before it reads it, also where an earlier cell binds it */
		orders('a read under if(exists("x")) only asks', ['4 -> x', 'if(exists("x")) print(x)'], [[0, 1], [1, 0]], undefined, 'script');
		orders('if(!exists("x")) x <- 1 leaves x bound either way', ['x <- 4', 'if(!exists("x")) x <- 1; print(x)'], [[0, 1], [1, 0]], undefined, 'script');
		orders('if(exists("x")) x <- 1 does not', ['x <- 4', 'if(exists("x")) x <- 1; print(x)'], [[0, 1]], undefined, 'script');
		orders('list2env into another environment binds nothing globally', ['y <- x', 'e <- new.env(); list2env(list(x = 11), envir = e)'], [[0, 1], [1, 0]], undefined, 'script');
	});
	describe('promises read where they are forced', () => {
		/* checked in R: the promise reads `x` where `lazy` is first forced */
		orders('delayedAssign reads x when forced', ['delayedAssign("lazy", x + 1)', 'x <- 1', 'print(lazy)'], [[0, 1, 2], [1, 0, 2]], undefined, 'script');
		orders('a promise nobody forces reads nothing', ['delayedAssign("lazy", x + 1)', 'x <- 1', 'print(2)'], [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]], undefined, 'script');
		orders('a read above the delayedAssign forces it', ['print(lazy)', 'delayedAssign("lazy", x + 1)', 'x <- 1'], [[1, 2, 0], [2, 1, 0]], undefined, 'script');
		orders('x bound in the forcing cell before the force', ['delayedAssign("lazy", x + 1)', 'x <- 1; print(lazy)'], [[0, 1]], undefined, 'script');
	});
	describe('data objects and what they hold', () => {
		/* checked in R: `df` is the density function of stats until a cell binds it, which `$`, `with`, `subset`, `within`, and `transform` take apart */
		for(const use of ['print(df$q)', 'df$b <- 2', 'print(with(df, a))', 'print(subset(df, a > 0))', 'df <- within(df, a2 <- a)', 'df <- transform(df, c = a + 1)']) {
			orders(`${use} needs the data it takes apart`, [use, 'df <- data.frame(a = 1)'], [[1, 0]], undefined, 'script');
		}
		orders('a name no cell binds but R holds as a value is no need', ['print(.Machine$integer.max)', 'print(letters[1])'], [[0, 1], [1, 0]], undefined, 'script');
		/* checked in R: a column the data made by `data.frame` lacks is not found by `with` or `subset` until a cell adds it */
		orders('a column a cell adds later', ['df <- data.frame(a = 1)', 'print(with(df, b))', 'df$b <- 2'], [[0, 2, 1]], undefined, 'script');
		orders('as transform adds it', ['df <- data.frame(a = 1)', 'print(subset(df, b > 0))', 'df <- transform(df, b = 2)'], [[0, 2, 1]], undefined, 'script');
		orders('as within adds it', ['df <- data.frame(a = 1)', 'print(with(df, b))', 'df <- within(df, { z <- a; b <- 2 })'], [[0, 2, 1]], undefined, 'script');
		orders('a variable of that name is as good', ['df <- data.frame(a = 1)', 'b <- 5', 'print(with(df, b))', 'df$b <- 2'], [[0, 1, 2, 3], [0, 1, 3, 2], [0, 3, 1, 2], [0, 3, 2, 1], [1, 0, 2, 3], [1, 0, 3, 2]], undefined, 'script');
		/* checked in R: a name of an environment is found in it or else in its parent, the global environment for `new.env()` */
		for(const [write, read] of [['e$x <- 1', 'print(get("x", envir = e))'], ['e[["x"]] <- 1', 'print(get("x", envir = e))'], ['assign("x", 1, envir = e)', 'print(get("x", envir = e))'],
			['assign("x", 1, e)', 'print(eval(quote(x), e))'], ['local(x <- 1, envir = e)', 'print(with(e, x))'], ['e$x <- 1', 'local(print(x), envir = e)'], ['e$x <- 1', 'print(mget("x", envir = e))']]) {
			orders(`${write} before ${read}`, ['e <- new.env()', read, write], [[0, 2, 1]], undefined, 'script');
		}
		orders('a global variable is as good as the one of the environment', ['e <- new.env()', 'x <- 1', 'print(get("x", envir = e))', 'e$x <- 2'], [[0, 1, 2, 3], [0, 1, 3, 2], [0, 3, 1, 2], [0, 3, 2, 1], [1, 0, 2, 3], [1, 0, 3, 2]], undefined, 'script');
		orders('rm takes the name out of the environment', ['e <- new.env()', 'e$x <- 1', 'rm("x", envir = e)', 'print(get("x", envir = e))'], [[0, 1, 2], [0, 1, 3, 2], [0, 2, 1, 3]], undefined, 'script');
		/* checked in R: `df[, "b"]`, `df["b"]`, `df[c("a", "b")]`, and `df[1, c("a", "b")]` stop with `undefined columns selected`, `df[["b"]]`, `df$b`, and `df[1, "b"]` give `NULL` */
		for(const use of ['print(df[, "b"])', 'print(df["b"])', 'print(df[c("a", "b")])', 'print(df[1, c("a", "b")])']) {
			orders(`${use} needs the column`, ['df <- data.frame(a = 1)', use, 'df$b <- 2'], [[0, 2, 1]], undefined, 'script');
		}
		for(const use of ['print(df[["b"]])', 'print(df$b)', 'print(df[1, "b"])']) {
			orders(`${use} needs no column`, ['df <- data.frame(a = 1)', use, 'df$b <- 2'], [[0, 1, 2], [0, 2, 1]], undefined, 'script');
		}
		/* checked in R: each of these gives `df` the column `b` */
		for(const add of ['df[["b"]] <- 2', 'df[, "b"] <- 2', 'df["b"] <- 2', 'names(df)[1] <- "b"', 'colnames(df) <- "b"', 'df <- setNames(df, "b")', 'df <- merge(df, data.frame(a = 1, b = 2))']) {
			orders(`${add} adds the column`, ['df <- data.frame(a = 1)', 'print(df["b"])', add], [[0, 2, 1]], undefined, 'script');
		}
		/* checked in R: `cbind` of the function `df` makes a matrix */
		orders('cbind adds the column it names', ['df <- data.frame(a = 1)', 'print(df["b"])', 'df <- cbind(df, b = 2)'], [[0, 2, 1], [2, 0], [2, 1, 0]], undefined, 'script');
		/* checked in R: each of these takes the column `b` from `df` */
		for(const drop of ['df$b <- NULL', 'df[["b"]] <- NULL', 'df <- subset(df, select = -b)', 'df <- subset(df, select = a)', 'df <- df[, "a", drop = FALSE]', 'colnames(df) <- c("a", "c")']) {
			orders(`${drop} drops the column`, ['df <- data.frame(a = 1, b = 2)', 'print(df["b"])', drop], [[0, 1, 2], [0, 2]], undefined, 'script');
		}
		orders('a frame made anew has only the columns it names', ['df <- data.frame(a = 1)', 'df$b <- 2', 'print(df[, "b"])', 'df <- data.frame(a = 3)'], [[0, 1, 2, 3], [0, 1, 3], [0, 3, 1, 2], [3, 0, 1, 2], [3, 1, 0], [3, 1, 2, 0]], undefined, 'script');
		orders('a column a select dropped is gone', ['library(dplyr)\ndf <- data.frame(a = 1, b = 2)', 'df <- select(df, -b)', 'print(arrange(df, b))'], [[0, 1], [0, 2, 1]], DplyrVerbs, 'script');
		/* checked in R: `colnames<-`, `names<-`, `rownames<-`, and `dim<-` stop on a function, `levels<-`, `attr<-`, `class<-`, `body<-`, and `environment<-` do not */
		for(const replace of ['colnames(df) <- "q"', 'names(df) <- "q"', 'rownames(df) <- "q"', 'dim(df) <- 1']) {
			orders(`${replace} needs the data`, [replace, 'df <- data.frame(a = 1)'], [[1, 0]], undefined, 'script');
		}
		for(const replace of ['levels(df) <- "q"', 'attr(df, "a") <- 1', 'class(df) <- "q"', 'environment(df) <- new.env()']) {
			orders(`${replace} works on the function`, [replace, 'df <- data.frame(a = 1)'], [[0, 1], [1, 0]], undefined, 'script');
		}
	});
	describe('environments', () => {
		/* checked in R: an environment with the empty or the base environment as parent finds no global variable, only its own (or a function of R) */
		const own = [[0, 1, 3, 2], [1, 0, 3, 2], [1, 3, 0, 2], [1, 3, 2, 0]];
		orders('the empty parent hides the global variable', ['x <- 1', 'e <- new.env(parent = emptyenv())', 'print(get("x", envir = e))', 'e$x <- 2'], own, undefined, 'script');
		orders('the base parent hides the global variable, not sum', ['x <- 1', 'e <- new.env(parent = baseenv())', 'print(with(e, sum(x)))', 'assign("x", 3, envir = e)'], own, undefined, 'script');
		orders('as.environment of a list has the empty parent', ['x <- 1', 'e <- as.environment(list(y = 2))', 'print(get("y", envir = e) + get("x", envir = e))', 'list2env(list(x = 4), e)'], own, undefined, 'script');
		orders('a function of R is not found in the empty environment', ['e <- new.env(parent = emptyenv())', 'with(e, print(1))'], [[0]], undefined, 'script');
		/* checked in R: list2env binds into the environment it is given, also as the right side of a pipe, and without one into a new environment */
		orders('a list piped into list2env binds in the environment', ['e <- new.env()', 'print(get("x", envir = e))', 'list(x = 4) |> list2env(e)'], [[0, 2, 1]], undefined, 'script');
		orders('list2env without an environment binds nothing globally', ['z <- list2env(list(b = 1))', 'print(b)', 'b <- 2'], [[0, 2, 1], [2, 0, 1], [2, 1, 0]], undefined, 'script');
		/* checked in R: a column of an environment a cell binds anew is gone, though the text order of the notebook has it */
		orders('the environment holds only what a cell put into it', ['print(eval(quote(x), e))', 'e <- new.env()', 'e$x <- 2'], [[1, 2, 0]], undefined, 'script');
		/* checked in R: a function body reading an environment reads it where the function is called */
		for(const read of ['get("x", envir = e)', 'mget("x", envir = e)', 'with(e, x)']) {
			orders(`${read} in a function body`, ['e <- new.env()', `f <- function() ${read}`, 'print(f())', 'e$x <- 1'], [[0, 1, 3, 2], [0, 3, 1, 2], [1, 0, 3, 2]], undefined, 'script');
		}
		orders('exists in a function body only asks', ['e <- new.env()', 'f <- function() exists("x", envir = e)', 'print(f())', 'e$x <- 1'], [[0, 1, 2, 3], [0, 1, 3, 2], [0, 3, 1, 2], [1, 0, 2, 3], [1, 0, 3, 2]], undefined, 'script');
		/* checked in R: `topenv()` of a function of the notebook is the global environment */
		orders('assign to the top environment in a function body', ['f <- function() assign("w", 1, envir = topenv())', 'f()', 'print(w)'], [[0, 1, 2]], undefined, 'script');
		/* checked in R: attach copies what the environment holds as it runs */
		orders('attach copies the environment', ['e <- new.env()', 'e$v <- 1', 'attach(e)', 'print(v)'], [[0, 1, 2, 3], [0, 2, 1]], undefined, 'script');
	});
	describe('a call runs the function its name is bound to as it runs', () => {
		/* the cells that fail in each order, checked in R */
		function fails(name: string, cells: readonly string[], runs: readonly (readonly [readonly number[], readonly number[]])[]) {
			test(name, async() => {
				const facts = await scriptFacts(parser, cells);
				for(const [order, failing] of runs) {
					assert.deepStrictEqual(checkOrder(facts, order).map(f => f.cell), failing, `order ${order.join(',')}`);
				}
			});
		}
		fails('a function bound anew', ['f <- function() a', 'f()', 'f <- function() b', 'a <- 1', 'b <- 1'], [[[2, 4, 1], []], [[2, 1], [1]], [[0, 3, 1], []], [[0, 4, 1], [1]]]);
		test('links the reads of every function bound to the name', async() => {
			const facts = await scriptFacts(parser, ['f <- function() a', 'f()', 'f <- function() b', 'a <- 1', 'b <- 1']);
			assert.deepStrictEqual(describeLinks(facts), ['cell 2 reads f, a, b from cell 1, cell 3, cell 4, cell 5']);
		});
		fails('a name bound to another takes its function as the binding runs', ['f <- function() a', 'g <- f', 'f <- function() b', 'a <- 1', 'g()', 'b <- 1'], [[[0, 1, 2, 3, 4], []], [[2, 1, 0, 3, 4], [4]], [[2, 1, 0, 3, 5, 4], []]]);
		fails('a function of a list', ['ff <- list(run = function() a)', 'ff$run()', 'ff <- list(run = function() 1)', 'a <- 1'], [[[2, 1], []], [[0, 1], [1]]]);
		fails('a function bound by assign', ['assign("h1", function() a)', 'h1()', 'h1 <- function() 1', 'a <- 1'], [[[2, 1], []], [[0, 1], [1]]]);
		fails('a body calls the function bound as it runs', ['f <- function() g()', 'g <- function() a', 'f()', 'g <- function() 1', 'a <- 1'], [[[0, 3, 2], []], [[0, 1, 2], [2]], [[0, 1, 4, 2], []]]);
		fails('also one the calling cell binds before', ['f <- function() g()', 'g <- function() a; f()', 'a <- 1'], [[[0, 1], [1]], [[0, 2, 1], []]]);
		fails('ls runs no function it lists', ['f <- function() a', 'rm(list = ls())', 'a <- 1'], [[[0, 1], []]]);
		/* what the body does happens at the call, as the definition bound then does it */
		fails('a global the definition binds', ['g <- function() x <<- 5', 'g <- function() y <<- 1', 'g()', 'print(x)'], [[[0, 2, 3], []], [[1, 2, 3], [3]], [[0, 1, 2, 3], [3]], [[1, 0, 2, 3], []]]);
		fails('a global a cell failing before the call does not bind', ['print(w)\ng()', 'g <- function() x <<- 5', 'w <- 1', 'print(x)'], [[[1, 0, 3], [0, 3]], [[1, 2, 0, 3], []]]);
		fails('a global the function a body calls binds', ['f <- function() x <<- 1', 'g <- function() f()', 'f <- function() y <<- 1', 'g()', 'print(x)'], [[[0, 1, 3, 4], []], [[0, 1, 2, 3, 4], [4]]]);
		fails('a global the definition assigns', ['g <- function() assign("x", 1, envir = globalenv())', 'g <- function() 1', 'g()', 'print(x)'], [[[0, 2, 3], []], [[1, 2, 3], [3]], [[0, 1, 2, 3], [3]]]);
		fails('a global the definition removes', ['x <- 1', 'f <- function() rm(x, envir = globalenv())', 'f()', 'print(x)'], [[[0, 1, 2, 3], [3]], [[0, 1, 3], []]]);
		fails('a package the definition attaches', ['f <- function() library(dplyr)', 'f()', 'x <- tibble(a = 1)'], [[[0, 2], [2]], [[0, 1, 2], []]]);
		fails('a device the definition opens', ['f <- function() pdf(NULL)', 'f()', 'dev.off()'], [[[0, 1, 2], []], [[0, 2], [2]]]);
		/* a replacement binds a function as an element of the value, keeping its other elements */
		fails('a function bound as an element', ['ff <- list()\nff$run <- function() a', 'ff$run <- function() b', 'a <- 1', 'ff$run()'], [[[0, 2, 3], []], [[0, 1, 2, 3], [3]]]);
		fails('a function bound as an element by name', ['l <- list()\nl[["f"]] <- function() a', 'l[["f"]] <- function() b', 'a <- 1', 'l$f()'], [[[0, 2, 3], []], [[0, 1, 2, 3], [3]]]);
		fails('a function bound in an environment', ['e <- new.env()\ne$f <- function() a', 'e$f <- function() b', 'a <- 1', 'e$f()'], [[[0, 2, 3], []], [[0, 1, 2, 3], [3]]]);
		fails('another element keeps the function', ['ff <- list(run = function() a)', 'ff$x <- 1', 'a <- 1', 'ff$run()'], [[[0, 1, 3], [3]], [[0, 1, 2, 3], []]]);
		fails('a call of an element runs no other element', ['ff <- list(run = function() a, other = function() b)', 'a <- 1', 'ff$run()'], [[[0, 1, 2], []]]);
		/* a read no cell binds fails as the definition reading it runs, which binding the name to another one avoids */
		fails('a read no cell binds', ['f <- function() a', 'f <- function() b', 'a <- 1', 'f()'], [[[0, 1, 2, 3], [3]], [[1, 0, 2, 3], []]]);
		fails('but not a column of data', ['d <- data.frame(b = 1)\nf <- function() with(d, b)', 'f <- function() a', 'a <- 1', 'f()'], [[[1, 0, 3], []], [[0, 1, 3], [3]]]);
		fails('but the data itself', ['f <- function() with(dd, b)', 'f <- function() 1', 'f()'], [[[0, 2], [2]], [[1, 0, 2], [2]], [[0, 1, 2], []]]);
		fails('nor the name exists asks for', ['f <- function() if (exists("a")) a else 0', 'f <- function() 1', 'f()'], [[[0, 2], []], [[1, 0, 2], []]]);
		fails('nor one under a condition', ['f <- function(x) if (x) b else 1', 'f <- function(x) a', 'a <- 1', 'f(FALSE)'], [[[1, 0, 3], []]]);
		fails('a function a call returns', ['make <- function() function() a', 'make <- function() function() b', 'h <- make()', 'a <- 1', 'h()'], [[[1, 0, 2, 3, 4], []], [[0, 1, 2, 3, 4], [4]], [[0, 2, 1, 3, 4], []]]);
		fails('a function do.call names', ['f <- function() a', 'f <- function() b', 'a <- 1', 'do.call("f", list())'], [[[0, 1, 2, 3], [3]], [[1, 0, 2, 3], []]]);
		fails('a function Reduce is given', ['f <- function(x, y) x + y + a', 'f <- function(x, y) x + y + b', 'a <- 1', 'Reduce(f, 1:3)'], [[[0, 1, 2, 3], [3]], [[1, 0, 2, 3], []]]);
		fails('functions calling one another', ['f <- function(n) if (n > 0) g(n - 1) else 0', 'g <- function(n) f(n) + a', 'a <- 1', 'f(2)'], [[[0, 1, 3], [3]], [[0, 1, 2, 3], []]]);
	});
	describe('orders checked against R', () => {
		/* Each case: the cells of a script (`script`) or of an R Markdown notebook run by `runner` (by its default without), or the files of a project whose first one is the notebook, and the orders of cell indices that run (`'012 02'`); with `>=` R runs at least those, and an order written `!012` runs in no case. */
		const sigDb = fakeSigDb({ dplyr: [expFn('filter'), expFn('%>%')], magrittr: [expFn('%>%')] });
		const helpers = { 'helpers.R': 'helper <- function(v) v + 1\n' };
		const cases: readonly (readonly [string, readonly string[] | Readonly<Record<string, string>>, CellRunner | 'script' | undefined, string])[] = [
			/* knitr gives each chunk a new plot and the directory of the document, a console keeps both (cell-order-audit.test.ts has the plain cases) */
			['a session keeps the plot across a removal of all variables', ['plot(1:10)', 'rm(list = ls())', 'abline(h = 1)'], CellRunner.Session, '012 021 102'],
			['knitr does not run a chunk after opts_chunk$set(eval = FALSE)', ['knitr::opts_chunk$set(eval = FALSE)', 'print(y)', 'y <- 1'], CellRunner.Knitr, '>= 012'],
			['a session runs a chunk knitr would not run', ['knitr::opts_chunk$set(eval = FALSE)', 'print(y)', 'y <- 1'], CellRunner.Session, '>= 021 !012'],
			/* a cell lacking what no cell binds runs in no order (case 22-conddef of the audit): `g()` fails with could not find function "g" */
			['a call of a function nothing defines', ['g()', 'x <- 1'], undefined, '1'],
			['but not one in a function body no cell calls', ['f <- function() g()', 'x <- 1'], undefined, '01 10'],
			['nor one a cell defines later', ['g()', 'g <- function() 1'], undefined, '10'],
			...[CellRunner.Session, CellRunner.Knitr].flatMap(runner => [
				[`two cells sourcing the same script each define what it defines (${runner})`, { 'nb.Rmd': rmd(['source("helpers.R")', 'source("helpers.R")', 'y <- helper(1)']), ...helpers }, runner, '012 021 102 120'],
				[`sys.source and source of the same script each define what it defines (${runner})`, { 'nb.Rmd': rmd(['sys.source("helpers.R", envir = globalenv())', 'z <- helper(1)', 'source("helpers.R")']), ...helpers }, runner, '>= 012 210 021 201'],
				/* the parser turns `x |> f()` into `f(x)`, which needs no package */
				[`the native pipe needs no package, not even dplyr or magrittr (${runner})`, ['d <- mtcars |> head()', 'library(dplyr)', 'library(magrittr)'], runner, '012 021 102 120 201 210'],
				[`a file next to the notebook is read without the setwd of another cell (${runner})`, { 'dir/nb.Rmd': rmd(['d <- read.csv("in.csv")', 'setwd("sub")']), 'dir/in.csv': 'a\n1\n', 'dir/sub/in.csv': 'a\n1\n' }, runner, '>= 01']
			] as const),
			/* `dev.off()` closes the device `pdf(NULL)` opened, which makes the device with the histogram active again */
			['closing a device another cell opened leaves the plot of the device before', ['hist(c(1, 2, 2, 3))', 'points(1, 1)', 'dev.off()', 'pdf(NULL)'], CellRunner.Session, '>= 0321'],
			/* a data mask reads the columns of the data set R ships first, so `attach` of another cell gives nothing it needs */
			['a data mask reads the columns of a data set of R', ['d <- data.frame(a = 1:3)', 'b <- with(mtcars, mean(mpg))', 'attach(d)', 'v <- a + 1'], CellRunner.Session, '>= 0123 1023'],
			['a call the native pipe gives the data has it as its data', ['d2 <- mtcars |> subset(mpg > 20)', 'attach(mtcars)'], CellRunner.Session, '01 10'],
			['a call the magrittr pipe gives the data has it as its data', ['library(dplyr)', 'd <- mtcars %>% filter(mpg > 20)', 'attach(mtcars)'], CellRunner.Session, '>= 012 021 201'],
			['a file only in another directory needs the setwd of a session', { 'dir/nb.Rmd': rmd(['setwd("sub")', 'd <- read.csv("in.csv")']), 'dir/sub/in.csv': 'a\n1\n' }, CellRunner.Session, '01'],
			/* what may not run (cases c01-c14 and w10 of the audit): with the condition false, the read does not happen */
			['a read in a branch need not be satisfied', ['if (Sys.getenv("NOPE") == "1") print(x)', 'x <- 1'], 'script', '01 10'],
			['a read in a loop that surely runs must be', ['for (i in 1:3) print(x)', 'x <- 1'], 'script', '10'],
			/* the handler `withCallingHandlers` runs is no definition of its name, so removing all variables before it leaves it */
			['a handler is no definition of the call it is handed to', ['rm(list = ls()); withCallingHandlers(log(-1), warning = function(e) invokeRestart("muffleWarning"))', 'x <- 1'], 'script', '01 10']
		];
		for(const [name, code, runner, expected] of cases) {
			test(name, async() => {
				const files = Array.isArray(code) ? undefined : code as Readonly<Record<string, string>>;
				const facts = runner === 'script' ? await scriptFacts(parser, code as readonly string[]) : await analyzeNotebook(await analyze(parser, { request: 'file', content: files ? Object.keys(files)[0] : 'nb.Rmd' },
					{ files: Object.entries(files ?? { 'nb.Rmd': rmd(code as readonly string[]) }).map(([f, t]) => new FlowrInlineTextFile(f, t)), sigDb }), undefined, runner);
				const got = workingOrders(facts, true).toArray().map(o => o.join('')).sort();
				const words = expected.replace(/^>= /, '').split(' ');
				if(expected.startsWith('>= ')) {
					assert.includeMembers(got, words.filter(w => !w.startsWith('!')));
					assert.isFalse(words.some(w => w.startsWith('!') && got.includes(w.slice(1))));
				} else {
					assert.deepStrictEqual(got, words.sort());
				}
			});
		}
		test('as far as the order is concerned, a cell lacking what no cell binds runs in every order', async() => {
			assert.lengthOf(workingOrders(await factsOf(parser, ['if (FALSE) x <- 1', 'y <- x + 1', 'z <- 1'])).toArray(), 6);
		});
		/* found on real notebooks: the count stopped at orders that lack what no cell binds, while the failures of the document order did not, so a notebook ran top to bottom but had no order */
		test('the count treats what a cell lacks as checkOrder does', async() => {
			const facts = await factsOf(parser, ['if (FALSE) x <- 1', 'y <- x + 1', 'z <- 1']);
			assert.isEmpty(checkOrder(facts, [0, 1, 2]).filter(f => f.missing.some(m => !m.soft)));
			assert.deepStrictEqual(countOrders(facts, 256), { count: 6 });
		});
		/* found on real notebooks: orders that get stuck came first and used up the count, which then said no order runs; here 0 1 gets stuck, 0 2 1 and 1 0 2 run (rm of a name not there only warns) */
		test('orders that get stuck do not use up the count', async() => {
			const facts = await factsOf(parser, ['x <- 1', 'rm(x)', 'print(x)']);
			assert.deepStrictEqual(workingOrders(facts).next().value, [0, 1]);
			assert.deepStrictEqual(countOrders(facts, 1), { count: 1, cut: 'limit' });
			assert.deepStrictEqual(countOrders(facts, 256), { count: 2 });
		});
		test('going on from a session along the document tells what checking the whole order tells', async() => {
			const facts = await factsOf(parser, ['x <- 1', 'y <- x + 1', 'rm(x)', 'z <- y + 1', 'print(x)']);
			const along = sessionsAlong(facts, [0, 1, 2, 3, 4]);
			// the cells before `start` are those of the document, and none of them fails there (print(x) after rm(x) does)
			const fails = checkOrder(facts, [0, 1, 2, 3, 4]).find(f => f.missing.some(m => !m.soft))?.at ?? 5;
			for(const order of [[0, 1, 2, 3, 4], [0, 1, 3, 4, 2], [0, 4, 1, 2, 3], [1, 0, 2, 3, 4]]) {
				const whole = checkOrder(facts, order).every(f => f.missing.every(m => m.soft));
				const shared = order.findIndex((c, i) => c !== i);
				for(let start = 0; start <= Math.min(shared < 0 ? order.length : shared, fails); start++) {
					assert.strictEqual(runsFrom(facts, order, start, along[start]), whole, `${order.join(' ')} from ${start}`);
				}
			}
		});
		/* found on real notebooks (checked in R): a loop over seq(n) runs its body, so what the body reads is needed, also
		   when the body is a single call without braces, which the loop quotes but which is no data mask */
		test('a loop that surely runs needs what its body reads', async() => {
			for(const vector of ['seq(n)', 'seq(3)', 'seq_along(v)', '1:n']) {
				for(const body of ['{ f(i); print(y) }', 'f(i)', 'print(y)']) {
					const facts = await factsOf(parser, ['n <- 3; v <- c(1, 2)', 'f <- function(x) x; y <- 1', `for (i in ${vector}) ${body}`]);
					const runsIn = (order: number[]) => checkOrder(facts, order).every(f => f.missing.every(m => m.soft));
					assert.isFalse(runsIn([0, 2, 1]), `${vector} ${body}`);
					assert.isTrue(runsIn([0, 1, 2]), `${vector} ${body}`);
				}
			}
		});
		/* found on real notebooks: proving that no order runs all cells tried every order of the other cells first and ran out of time */
		describe('the count does not try every order', () => {
			const independent = Array.from({ length: 10 }, (_, i) => `a${i} <- ${i}`);
			test('a cycle has no order at once', async() => {
				const facts = await factsOf(parser, ['z <- w + 1', 'w <- z + 1', ...independent]);
				assert.deepStrictEqual(countOrders(facts, 256, 30), { count: 0 });
				assert.isUndefined(firstWorkingOrder(facts, 256, RunsPerCell.Once, CellMoves.Any, 30));
			});
			test('cells whose orders lead to the same session are counted once', async() => {
				const facts = await factsOf(parser, ['x <- 1; y <- 1', 'rm(x)\nz <- y', 'print(x); print(z)', ...independent]);
				assert.deepStrictEqual(countOrders(facts, 256, 30), { count: 0 });
				assert.deepStrictEqual(countOrders(await factsOf(parser, independent.slice(0, 9)), Infinity, 30), { count: 362880 });
			});
			/* found on real notebooks: other cells binding the plot kept the search from seeing that the knitted cell drawing on nothing never runs */
			test('a need no cell provides has no order at once', async() => {
				const facts = await factsOf(parser, ['plot(1:3)', 'abline(h = 1)', ...Array.from({ length: 22 }, (_, i) => `b${i} <- ${i}`)]);
				assert.deepStrictEqual(countOrders(facts, 256, 5), { count: 0 });
			});
			test('the first order is found past the orders that get stuck', async() => {
				const facts = await factsOf(parser, ['x <- 1', 'rm(x)', 'print(x)', ...independent.slice(0, 8)]);
				assert.deepStrictEqual(firstWorkingOrder(facts), [0, 2, 1, 3, 4, 5, 6, 7, 8, 9, 10]);
			});
		});
		test('the estimate of the orders is near their count', async() => {
			const facts = await factsOf(parser, ['x <- 1', 'rm(x)', 'print(x)', 'y <- 1', 'z <- y', ...Array.from({ length: 4 }, (_, i) => `a${i} <- ${i}`)]);
			const exact = countOrders(facts, Infinity).count;
			const estimate = estimateOrders(facts, 2000) as number;
			assert.isTrue(exact > 256 && estimate > exact / 2 && estimate < exact * 2, `${estimate} for ${exact}`);
			assert.strictEqual(estimateOrders(facts, 2000), estimate, 'the same walks for the same seed');
			assert.isUndefined(estimateOrders(facts, 10, Infinity, RunsPerCell.Any));
		});
		test('the query estimates the orders only if it could not count them all', async() => {
			const answer = async(cells: readonly string[]) => {
				const analyzer = await analyze(parser, { request: 'file', content: 'nb.R' }, { files: [new FlowrInlineTextFile('nb.R', cells.map(c => `# %%\n${c}`).join('\n'))] });
				return (await analyzer.query([{ type: 'cell-order' }]))['cell-order'].results[0];
			};
			const few = await answer(['x <- 1', 'print(x)']);
			assert.deepStrictEqual([few.count, few.countCut, few.estimate], [1, undefined, undefined]);
			const many = await answer(Array.from({ length: 7 }, (_, i) => `a${i} <- ${i}`));
			assert.deepStrictEqual([many.count, many.countCut, many.estimate], [256, 'limit', 5040]);
		});
		describe('the exact count over states', () => {
			const permutations = (n: number): number[][] => n === 0 ? [[]] : permutations(n - 1).flatMap(p => Array.from({ length: n }, (_, k) => [...p.slice(0, k), n - 1, ...p.slice(k)]));
			const counts = (name: string, cells: readonly string[], orders: number, format: Format = 'script') => test(`${name} (${format})`, async() => {
				const facts = await factsOf(parser, cells, undefined, format);
				const exact = countOrdersOverStates(facts, 10_000);
				const running = permutations(facts.length).filter(o => checkOrder(facts, o).every(f => f.missing.every(n => n.soft))).length;
				assert.deepStrictEqual([exact?.count, running], [BigInt(orders), orders], JSON.stringify(facts.map(f => f.needs.map(n => n.name))));
				assert.strictEqual(exact?.exact, orders);
				if(orders === 0) {
					assert.isNull(exact?.log10);
				} else {
					assert.closeTo(exact?.log10 ?? NaN, Math.log10(orders), 1e-9);
				}
				assert.strictEqual(countOrders(facts, Infinity).count, orders);
			});
			counts('independent cells run in any order', ['a <- 1', 'b <- 2', 'c <- 3', 'd <- 4', 'e <- 5'], 120);
			counts('a chain runs in one order', ['x <- 1', 'y <- x', 'z <- y'], 1);
			counts('a diamond runs in two orders', ['a <- 1', 'b <- a', 'c <- a', 'd <- b + c'], 2);
			counts('a cycle runs in no order', ['z <- w + 1', 'w <- z + 1'], 0);
			counts('a removal changes what runs after', ['x <- 1', 'rm(x)', 'print(x)', 'y <- x'], 4);
			counts('a value and a function of the same name', ['x <- 1', 'x <- function() 1', 'x()', 'y <- x + 1'], 2);
			counts('a chunk option eval = FALSE skips the cells after', ['knitr::opts_chunk$set(eval = FALSE)', 'print(zz)', 'zz <- 1'], 4, 'rmd');
			counts('a chunk option error = TRUE goes on after a failure', ['knitr::opts_chunk$set(error = TRUE)', 'print(x)', 'x <- 1'], 4, 'rmd');
			counts('a draw needs the plot', ['x <- c(1,2,3)', 'plot(x)', 'dev.off()', 'lines(x)'], 1);
			counts('draws on several plots', ['x <- c(1,2,3)', 'plot(x)', 'plot(x)', 'lines(x)'], 4);
			test('far more orders than states', async() => {
				const facts = await scriptFacts(parser, ['a <- 1', ...Array.from({ length: 15 }, (_, i) => `b${i} <- a`)]);
				const exact = countOrdersOverStates(facts, 100_000);
				/* 15! orders after the first cell, which once it ran leaves 15 cells apart: one state for each and one before */
				assert.strictEqual(exact?.count, 1307674368000n);
				assert.strictEqual(exact?.exact, 1307674368000);
				assert.strictEqual(exact?.states, 15 + 2);
				/* without counting apart, one state for each set of the cells that ran */
				assert.strictEqual(countOrdersOverStates(facts, 100_000, Infinity, RunsPerCell.Once, CellMoves.Any, false)?.states, 2 ** 15);
				assert.closeTo(exact?.log10 ?? NaN, Math.log10(1307674368000), 1e-9);
			});
			counts('a rebinding of the same kind of value lets the readers go apart', ['x <- 1', 'x <- 2', 'print(x)', 'y <- x', 'z <- x'], 48);
			test('a key every write left puts back ties no cell', async() => {
				/* once a library is attached, attaching it again changes nothing the cells reading it see */
				const facts = await scriptFacts(parser, ['library(dplyr)', 'library(dplyr)', ...Array.from({ length: 12 }, (_, i) => `a${i} <- filter(d${i})`)]);
				const exact = countOrdersOverStates(facts, 100_000);
				assert.strictEqual(exact?.count, 2n * Array.from({ length: 13 }, (_, i) => BigInt(i + 1)).reduce((a, b) => a * b));
				assert.isBelow(exact?.states ?? Infinity, 100);
			});
			test('a soft read ties no cell', async() => {
				const facts = await scriptFacts(parser, ['set.seed(1)', 'a <- runif(1)', 'b <- runif(1)', 'c <- runif(1)']);
				assert.isTrue(facts[1].needs.some(n => n.soft), JSON.stringify(facts[1].needs));
				assert.deepStrictEqual(interactionGroups(facts)?.groups, [[0], [1], [2], [3]]);
				assert.strictEqual(countOrdersOverStates(facts, 100)?.count, 24n);
			});
			describe('needs met for good and keys nothing puts back tie no cell', () => {
				/* a call to a function no package names needs any of the loaded packages: once one is attached, the others no longer matter */
				counts('a need of any of several packages', ['library(aaa)', 'library(bbb)', 'f1()', 'f2()', 'f3()', 'f4()'], 240);
				test('a need of any of several packages is met for good once one is attached', async() => {
					const facts = await scriptFacts(parser, ['library(aaa)', 'library(bbb)', ...Array.from({ length: 12 }, (_, i) => `f${i}()`)]);
					assert.isTrue(facts[2].needs.some(n => n.providers.length === 2), JSON.stringify(facts[2].needs));
					const exact = countOrdersOverStates(facts, 100_000);
					/* the first package before all calls, then the second anywhere among them */
					assert.strictEqual(exact?.count, 2n * 13n * Array.from({ length: 12 }, (_, i) => BigInt(i + 1)).reduce((a, b) => a * b));
					assert.isBelow(exact?.states ?? Infinity, 50);
				});
				/* a write left that takes the binding away, binds a function, or a need of absence keeps the cells together */
				counts('a package detached again', ['library(aaa)', 'library(bbb)', 'detach("package:aaa")', 'f1()', 'f2()'], 30);
				counts('a need any of two functions meet', ['g <- function() y', 'g <- function() z', 'y <- 1', 'z <- 1', 'g()', 'h <- 1'], 300);
				counts('a package and a function', ['library(aaa)', 'f <- function() 1', 'f()', 'f1()', 'f2()'], 20);
				counts('a value of another kind', ['x <- 1', 'x <- "a"', 'print(x)', 'nchar(x)', 'y <- x'], 48);
				counts('warnings turned into errors and back', ['options(warn = 2)', 'x <- log(-1)', 'options(warn = 0)', 'y <- 1'], 16);
				/* a chunk option only ever unset leaves the knitted cells apart */
				counts('a chunk option nothing sets', ['knitr::opts_chunk$set(eval = TRUE)', 'a <- 1', 'b <- 2', 'c <- 3', 'd <- 4'], 120, 'rmd');
				counts('a chunk option set and unset', ['knitr::opts_chunk$set(eval = FALSE)', 'knitr::opts_chunk$set(eval = TRUE)', 'print(zz)', 'zz <- 1'], 16, 'rmd');
				test('a key the session lacks and every write left only takes away ties no cell', async() => {
					const facts = await factsOf(parser, ['knitr::opts_chunk$set(eval = TRUE)', ...Array.from({ length: 12 }, (_, i) => `a${i} <- ${i}`)]);
					const exact = countOrdersOverStates(facts, 100_000);
					assert.strictEqual(exact?.count, Array.from({ length: 13 }, (_, i) => BigInt(i + 1)).reduce((a, b) => a * b));
					assert.isBelow(exact?.states ?? Infinity, 50);
				});
			});
			test('gives up past its budget or unless each cell runs once', async() => {
				/* the removal ties every read to it, so the states are the sets of the reads that ran before it */
				const facts = await scriptFacts(parser, ['x <- 1', ...Array.from({ length: 12 }, () => 'print(x)'), 'rm(x)']);
				assert.isUndefined(countOrdersOverStates(facts, 100));
				assert.isUndefined(countOrdersOverStates(facts, 100_000, 0));
				assert.isUndefined(countOrdersOverStates(facts, 100_000, Infinity, RunsPerCell.AtMostOnce));
				assert.isUndefined(countOrdersOverStates(facts, 100_000, Infinity, RunsPerCell.Any));
				assert.deepStrictEqual(countOrdersOverStates([], 100), { count: 0n, log10: null, exact: 0, states: 1 });
			});
			test('counts independent cells apart', async() => {
				const facts = await scriptFacts(parser, Array.from({ length: 30 }, (_, i) => `a${i} <- ${i}`));
				const exact = countOrdersOverStates(facts, 1_000, 5);
				assert.strictEqual(exact?.count, Array.from({ length: 30 }, (_, i) => BigInt(i + 1)).reduce((a, b) => a * b));
				/* one state for all and one for each cell apart */
				assert.strictEqual(exact?.states, 31);
				assert.isUndefined(countOrdersOverStates(facts, 1_000, 5, RunsPerCell.Once, CellMoves.Any, false));
			});
			describe('groups of cells that may interact', () => {
				const permutations = (n: number): number[][] => n === 0 ? [[]] : permutations(n - 1).flatMap(p => Array.from({ length: n }, (_, k) => [...p.slice(0, k), n - 1, ...p.slice(k)]));
				const apart = (name: string, cells: readonly string[], orders: number, groups: readonly (readonly number[])[], format: Format = 'script') => test(`${name} (${format})`, async() => {
					const facts = await factsOf(parser, cells, undefined, format);
					const split = countOrdersOverStates(facts, 100_000);
					const whole = countOrdersOverStates(facts, 100_000, Infinity, RunsPerCell.Once, CellMoves.Any, false);
					const running = permutations(facts.length).filter(o => checkOrder(facts, o).every(f => f.missing.every(n => n.soft))).length;
					assert.deepStrictEqual([split?.count, whole?.count, running], [BigInt(orders), BigInt(orders), orders]);
					assert.deepStrictEqual(interactionGroups(facts)?.groups, groups);
				});
				apart('two independent chains interleave', ['x <- 1', 'y <- x', 'z <- y', 'p <- 1', 'q <- p'], 10, [[0, 1, 2], [3, 4]]);
				apart('a chain beside independent cells', ['x <- 1', 'a <- 2', 'y <- x', 'b <- 3'], 12, [[0, 2], [1], [3]]);
				apart('a load ties every read of a variable', ['load("f.RData")', 'print(x)', 'y <- 1', 'print(y)'], 9, [[0, 1, 2, 3]]);
				apart('an attach ties every read of a variable', ['attach(readRDS("f.rds"))', 'y <- 1', 'print(y)', 'print(z)'], 9, [[0, 1, 2, 3]]);
				apart('cells on a device stay apart from the rest', ['png("a.png")', 'plot(1:3)', 'dev.off()', 'x <- 1'], 16, [[0, 1, 2], [3]]);
				apart('knitr giving the plot afresh ties every chunk to it', ['plot(1:3)', 'x <- 1', 'lines(1:3)'], 0, [[0, 1, 2]], 'rmd');
				apart('a shared plot keeps cells together', ['plot(1:3)', 'lines(1:3)'], 1, [[0, 1]]);
				apart('a chunk option keeps knitted cells together', ['knitr::opts_chunk$set(eval = FALSE)', 'print(zz)', 'zz <- 1'], 4, [[0, 1, 2]], 'rmd');
				apart('a removal keeps the cells reading the name together', ['rm(x)', 'x <- 1', 'print(x)', 'y <- 2'], 8, [[0, 1, 2], [3]]);
				apart('a removal of all names ties every variable', ['rm(list = ls())', 'x <- 1', 'print(x)', 'y <- 2', 'print(y)'], 14, [[0, 1, 2, 3, 4]]);
			});
			test('the query tells the exact count', async() => {
				const answer = async(cells: readonly string[]) => {
					const analyzer = await analyze(parser, { request: 'file', content: 'nb.R' }, { files: [new FlowrInlineTextFile('nb.R', cells.map(c => `# %%\n${c}`).join('\n'))] });
					return (await analyzer.query([{ type: 'cell-order' }]))['cell-order'].results[0];
				};
				const many = await answer(Array.from({ length: 7 }, (_, i) => `a${i} <- ${i}`));
				assert.deepStrictEqual([many.count, many.countCut, many.countExact], [256, 'limit', '5040']);
				assert.closeTo(many.countExactLog10 ?? NaN, Math.log10(5040), 1e-9);
				const cycle = await answer(['z <- w + 1', 'w <- z + 1']);
				assert.deepStrictEqual([cycle.countExact, cycle.countExactLog10], ['0', null]);
			});
		});
		describe('the bound on the orders', () => {
			const permutations = (n: number): number[][] => n === 0 ? [[]] : permutations(n - 1).flatMap(p => Array.from({ length: n }, (_, k) => [...p.slice(0, k), n - 1, ...p.slice(k)]));
			const bounds = (name: string, cells: readonly string[], orders: number | undefined, exact = true) => test(name, async() => {
				const facts = await scriptFacts(parser, cells);
				const bound = boundOrders(facts);
				assert.isDefined(bound);
				if(orders === undefined) {
					assert.deepStrictEqual(bound, { log10: -Infinity, exact: true });
				} else {
					assert.closeTo(bound?.log10 ?? NaN, Math.log10(orders), 1e-9, JSON.stringify(facts.map(f => f.needs)));
					assert.strictEqual(bound?.exact, exact);
				}
				/* never fewer than the orders that run */
				const running = permutations(facts.length).filter(o => checkOrder(facts, o).every(f => f.missing.every(n => n.soft))).length;
				assert.isAtMost(running, orders ?? 0);
				assert.strictEqual(countOrders(facts, Infinity).count, running);
			});
			bounds('independent cells run in any order', ['a <- 1', 'b <- 2', 'c <- 3', 'd <- 4'], 24);
			bounds('a chain runs in one order', ['x <- 1', 'y <- x', 'z <- y'], 1);
			bounds('a diamond runs in two orders', ['a <- 1', 'b <- a', 'c <- a', 'd <- b + c'], 2);
			bounds('two chains interleave', ['a <- 1', 'b <- a', 'u1 <- 1', 'u2 <- u1', 'u3 <- u2'], 10);
			bounds('a need two cells provide orders nothing', ['x <- 1', 'x <- 2', 'y <- x'], 6);
			bounds('a cycle runs in no order', ['z <- w + 1', 'w <- z + 1'], undefined);
			bounds('a removal still bounds', ['x <- 1', 'rm(x)', 'print(x)', 'y <- x'], 8);
			test('many cells are bounded by chains', async() => {
				const facts = await scriptFacts(parser, ['a <- 1', ...Array.from({ length: 39 }, (_, i) => `b${i} <- a`)]);
				const bound = boundOrders(facts);
				assert.isFalse(bound?.exact);
				assert.closeTo(bound?.log10 ?? NaN, log10Factorial(40) - Math.log10(2), 1e-9);
				assert.isUndefined(boundOrders(facts, RunsPerCell.AtMostOnce));
				assert.deepStrictEqual(boundOrders([]), { log10: 0, exact: true });
			});
			test('the query tells the bound', async() => {
				const answer = async(cells: readonly string[]) => {
					const analyzer = await analyze(parser, { request: 'file', content: 'nb.R' }, { files: [new FlowrInlineTextFile('nb.R', cells.map(c => `# %%\n${c}`).join('\n'))] });
					return (await analyzer.query([{ type: 'cell-order' }]))['cell-order'].results[0];
				};
				const chain = await answer(['x <- 1', 'y <- x']);
				assert.deepStrictEqual([chain.boundLog10, chain.boundExact], [0, true]);
				const cycle = await answer(['z <- w + 1', 'w <- z + 1']);
				assert.deepStrictEqual([cycle.boundLog10, cycle.boundExact], [null, true]);
			});
		});
		test('a count out of time says so', async() => {
			const facts = await factsOf(parser, Array.from({ length: 9 }, (_, i) => `x${i} <- ${i}`));
			assert.deepStrictEqual(countOrders(facts, Infinity, 0).cut, 'time');
		});
		test('a failure under warnings as errors says why', async() => {
			const facts = await scriptFacts(parser, ['options(warn = 2)', 'x <- log(-1)']);
			assert.deepStrictEqual(checkOrder(facts, [0, 1]).map(f => describeFailure(f)), ['cell 2 warns, which cell 1 turned into an error with options(warn = 2)']);
		});
	});
	describe('stale states', () => {
		const GG = fakeSigDb({ ggplot2: [expFn('ggplot'), expFn('aes'), expFn('theme_set'), expFn('theme_minimal')] });
		const chain = ['x <- 1', 'y <- x', 'z <- y'];
		const st = async(cells: string[], runs: number[], edited: number[] = [], sigDb?: SigDbSource) => runStates(await factsOf(parser, cells, sigDb, 'script'), runs, new Set(edited)).map(s => `${s.cell}:${s.state}`);
		test('editing the first cell makes the cells below it stale, transitively', async() => {
			assert.deepStrictEqual(await st(chain, [0, 1, 2], [0]), ['0:edited', '1:stale', '2:stale']);
		});
		test('re-running a provider makes its readers stale until they run again', async() => {
			assert.deepStrictEqual(await st(chain, [0, 1, 2, 0]), ['0:up to date', '1:stale', '2:stale']);
			assert.deepStrictEqual(await st(chain, [0, 1, 2, 0, 1, 2]), ['0:up to date', '1:up to date', '2:up to date']);
			assert.deepStrictEqual(await st(chain, [0, 1, 2, 0, 1]), ['0:up to date', '1:up to date', '2:stale']);
		});
		test('a cell whose providers did not change is not stale, and a cell that did not run has no state', async() => {
			assert.deepStrictEqual(await st(chain, [0, 1]), ['0:up to date', '1:up to date']);
			assert.deepStrictEqual(await st(chain, [0, 1, 2], [2]), ['0:up to date', '1:up to date', '2:edited']);
		});
		const example = ['library(ggplot2); theme_set(theme_minimal())', 'data <- read.csv("survey.csv"); data <- na.omit(data)', 'model <- lm(score ~ age, data = data); summary(model); ggplot(data, aes(age, score))', 'data <- subset(data, age >= 18); nrow(data)', 'rm(data); gc()'];
		test('in the running example the filter marks the model cell stale, running it again makes it out of order', async() => {
			assert.deepStrictEqual(await st(example, [0, 1, 2, 3], [], GG), ['0:up to date', '1:up to date', '2:stale', '3:up to date']);
			assert.deepStrictEqual(await st(example, [0, 1, 2, 3, 2], [], GG), ['0:up to date', '1:up to date', '2:out of order', '3:up to date']);
		});
		test('a removal is no provider, so it makes no cell stale', async() => {
			assert.deepStrictEqual(await st(example, [0, 1, 2, 4], [], GG), ['0:up to date', '1:up to date', '2:up to date', '4:up to date']);
		});
		test('a stale cell is said so, and still runs next', async() => {
			const facts = await factsOf(parser, chain, undefined, 'script');
			const states = runStates(facts, [0, 1, 2, 0]);
			const text = describeRunStates(facts, states).get(1);
			assert.include(text?.reason, 'cell 1, which provides x,');
			assert.isFalse(text?.issue);
			assert.deepStrictEqual(nextSteps(facts, [0, 1, 2, 0], { edited: new Set([1]) }).map(s => s.mark), ['ran', 'safe', 'ran']);
		});
	});
	describe('out of order does not make readers stale', () => {
		const st = async(cells: string[], runs: number[], edited: number[] = []) => runStates(await factsOf(parser, cells, undefined, 'script'), runs, new Set(edited)).map(s => `${s.cell}:${s.state}`);
		test('a cell reading what an out-of-order cell bound is up to date if its inputs are current', async() => {
			const cells = ['means <- tapply(petal, species, mean)', 'petal <- c(1, 2)\nspecies <- c("a", "b")', 'longest <- names(which.max(means))\nprint(longest)'];
			assert.deepStrictEqual(await st(cells, [1, 0, 2]), ['0:out of order', '1:up to date', '2:up to date']);
		});
		test('in the running example the model cell is out of order after the filter and the removal is not stale', async() => {
			const GG = fakeSigDb({ ggplot2: [expFn('ggplot'), expFn('aes'), expFn('theme_set'), expFn('theme_minimal')] });
			const example = ['library(ggplot2); theme_set(theme_minimal())', 'data <- read.csv("s.csv"); data <- na.omit(data)', 'm <- lm(score ~ age, data = data); ggplot(data, aes(age, score))', 'data <- subset(data, age >= 18); nrow(data)', 'rm(data); gc()'];
			const f = await factsOf(parser, example, GG, 'script');
			assert.deepStrictEqual(runStates(f, [0, 1, 2, 3, 2, 4]).map(s => `${s.cell}:${s.state}`), ['0:up to date', '1:up to date', '2:out of order', '3:up to date', '4:up to date']);
		});
		test('stale still spreads through a stale provider', async() => {
			assert.deepStrictEqual(await st(['x <- 1', 'y <- x', 'z <- y', 'w <- z'], [0, 1, 2, 3, 0]), ['0:up to date', '1:stale', '2:stale', '3:stale']);
		});
	});
	describe('states and marks clear again', () => {
		const GG = fakeSigDb({ ggplot2: [expFn('ggplot'), expFn('aes'), expFn('theme_set'), expFn('theme_minimal')] });
		const facts = (cells: string[], sigDb?: SigDbSource) => factsOf(parser, cells, sigDb, 'script');
		const states = (f: CellFacts[], runs: number[], edited: number[] = []) => runStates(f, runs, new Set(edited)).map(s => `${s.cell}:${s.state}`);
		const chain = ['x <- 1', 'y <- x', 'z <- y'];
		test('stale clears once the cells ran again, up the chain', async() => {
			const f = await facts(chain);
			assert.deepStrictEqual(states(f, [0, 1, 2], [0]), ['0:edited', '1:stale', '2:stale']);
			assert.deepStrictEqual(states(f, [0, 1, 2, 0]), ['0:up to date', '1:stale', '2:stale']);
			assert.deepStrictEqual(states(f, [0, 1, 2, 0, 1]), ['0:up to date', '1:up to date', '2:stale']);
			assert.deepStrictEqual(states(f, [0, 1, 2, 0, 1, 2]), ['0:up to date', '1:up to date', '2:up to date']);
		});
		test('edited clears when the cell runs again, and an undone edit is no edit', async() => {
			const f = await facts(chain);
			assert.deepStrictEqual(states(f, [0, 1, 2], [1]), ['0:up to date', '1:edited', '2:stale']);
			assert.deepStrictEqual(states(f, [0, 1, 2, 1], []), ['0:up to date', '1:up to date', '2:stale']);
			assert.deepStrictEqual(states(f, [0, 1, 2, 1, 2]), ['0:up to date', '1:up to date', '2:up to date']);
			assert.deepStrictEqual(states(f, [0, 1, 2], []), ['0:up to date', '1:up to date', '2:up to date']);
		});
		test('out of order stays after a run in document order and clears once the cells are moved', async() => {
			const example = ['library(ggplot2); theme_set(theme_minimal())', 'data <- read.csv("s.csv")', 'm <- lm(score ~ age, data = data); ggplot(data, aes(age, score))', 'data <- subset(data, age >= 18)'];
			const f = await facts(example, GG);
			assert.deepStrictEqual(states(f, [0, 1, 2, 3, 2]), ['0:up to date', '1:up to date', '2:out of order', '3:up to date']);
			assert.deepStrictEqual(states(f, [0, 1, 2, 3, 2, 1, 3, 2]).filter(s => s.startsWith('2')), ['2:out of order']);
			/* the filter moved above the model: runs 0,1,3 (old 2),2 (old 3 is now 2) */
			const moved = await facts([example[0], example[1], example[3], example[2]], GG);
			assert.deepStrictEqual(states(moved, [0, 1, 3, 2, 3]).filter(s => s.startsWith('3')), ['3:up to date']);
		});
		test('missing clears after the provider ran and the cell ran again', async() => {
			const f = await facts(['x <- 1', 'print(x)']);
			assert.deepStrictEqual(states(f, [1]), ['1:missing']);
			assert.deepStrictEqual(states(f, [1, 0]), ['0:up to date', '1:missing']);
			assert.deepStrictEqual(states(f, [1, 0, 1]), ['0:up to date', '1:up to date']);
		});
		test('blocked becomes safe once the provider ran, and a strand goes away with the situation', async() => {
			const f = await facts(['x <- 1', 'print(x)', 'rm(x)']);
			assert.deepStrictEqual(nextSteps(f, []).map(s => s.mark), ['safe', 'blocked', 'safe']);
			assert.deepStrictEqual(nextSteps(f, [0]).map(s => s.mark), ['ran', 'safe', 'strands']);
			assert.deepStrictEqual(nextSteps(f, [0, 1]).map(s => s.mark), ['ran', 'ran', 'safe']);
			assert.deepStrictEqual(nextSteps(f, [0, 1, 2]).map(s => s.mark), ['ran', 'ran', 'ran']);
			/* editing the first cell makes it run again, which unblocks the cells after the removal */
			assert.deepStrictEqual(nextSteps(f, [0, 2], { edited: new Set([0]) }).map(s => s.mark), ['safe', 'blocked', 'ran']);
		});
		test('marks follow a cell that was inserted, deleted, or moved, as the facts of the new cells', async() => {
			const base = ['x <- 1', 'y <- x', 'print(y)'];
			assert.deepStrictEqual(nextSteps(await facts(base), [0]).map(s => s.mark), ['ran', 'safe', 'blocked']);
			assert.deepStrictEqual(nextSteps(await facts(['x <- 1', 'w <- 0', 'y <- x', 'print(y)']), [0]).map(s => s.mark), ['ran', 'safe', 'safe', 'blocked']);
			assert.deepStrictEqual(nextSteps(await facts(['x <- 1', 'print(y)']), [0]).map(s => s.mark), ['ran', 'blocked']);
			assert.deepStrictEqual(nextSteps(await facts(['y <- x', 'x <- 1', 'print(y)']), [1]).map(s => s.mark), ['safe', 'ran', 'blocked']);
		});
		test('a session that forgot its runs has no states and every cell open', async() => {
			const f = await facts(chain);
			assert.deepStrictEqual(runStates(f, []), []);
			assert.deepStrictEqual(nextSteps(f, []).map(s => s.mark), ['safe', 'blocked', 'blocked']);
		});
		test('odd notebooks give no nonsense', async() => {
			assert.deepStrictEqual(nextSteps([], []), []);
			assert.deepStrictEqual(runStates([], []), []);
			assert.deepStrictEqual(nextSteps(await facts(['x <- 1']), [0]).map(s => s.mark), ['ran']);
			assert.deepStrictEqual(nextSteps(await facts(['x <- 1']), []).map(s => s.mark), ['safe']);
			const broken = await facts(['x <- (', 'y <- 2']);
			assert.lengthOf(nextSteps(broken, [broken.length - 1]), broken.length);
			const same = await facts(['print(1)', 'print(1)']);
			assert.deepStrictEqual(nextSteps(same, [1]).map(s => s.mark), ['safe', 'ran']);
			assert.deepStrictEqual(states(same, [0, 1]), ['0:up to date', '1:up to date']);
		});
	});
	describe('next steps', () => {
		const GG = fakeSigDb({ ggplot2: [expFn('ggplot'), expFn('aes'), expFn('theme_set'), expFn('theme_minimal')] });
		const example = ['library(ggplot2); theme_set(theme_minimal())', 'data <- read.csv("survey.csv"); data <- na.omit(data)', 'model <- lm(score ~ age, data = data); summary(model); ggplot(data, aes(age, score))', 'data <- subset(data, age >= 18); nrow(data)', 'rm(data); gc()'];
		const marks = (steps: ReturnType<typeof nextSteps>) => steps.map(s => `${s.cell}:${s.mark}`);
		test('the running example after only the second cell ran', async() => {
			const facts = await factsOf(parser, example, GG, 'script');
			const steps = nextSteps(facts, [1]);
			assert.deepStrictEqual(marks(steps), ['0:safe', '1:ran', '2:blocked', '3:safe', '4:strands']);
			assert.include(describeNextStep(steps[2]), 'needs ggplot2, which cell 1 attaches');
			assert.include(describeNextStep(steps[2]), 'cell 1');
			assert.deepStrictEqual(steps[3].changes?.map(c => [c.symbol.name, c.seenBy]), [['data', [2]]]);
			assert.include(describeNextStep(steps[3]), 'redefines data, so cell 3 would see');
			assert.include(describeNextStep(steps[4]), 'strands the notebook, as cell 3 and cell 4 still need data');
		});
		test('running the last cell anyway blocks the cells that read the data until the second runs again', async() => {
			const facts = await factsOf(parser, example, GG, 'script');
			const steps = nextSteps(facts, [1, 4]);
			assert.deepStrictEqual(marks(steps), ['0:strands', '1:ran', '2:blocked', '3:blocked', '4:ran']);
			assert.deepStrictEqual(steps[1].unblocks, [3]);
			assert.deepStrictEqual(nextSteps(facts, [1, 4], { runs: RunsPerCell.Any })[1].mark, NextStep.Safe);
		});
		test('a cell that gets what it needs from either of two cells names the alternatives', async() => {
			const facts = await factsOf(parser, ['x <- 1', 'x <- 2', 'print(x)'], undefined, 'script');
			const steps = nextSteps(facts, []);
			assert.deepStrictEqual(marks(steps), ['0:safe', '1:safe', '2:blocked']);
			assert.deepStrictEqual(steps[2].missing?.map(n => n.providers), [[0, 1]]);
			assert.include(describeNextStep(steps[2]), 'either cell 1 or cell 2');
		});
		test('removing what the cells left read is a dead end', async() => {
			const facts = await factsOf(parser, ['x <- 1', 'rm(x)', 'print(x)'], undefined, 'script');
			assert.deepStrictEqual(marks(nextSteps(facts, [])), ['0:safe', '1:safe', '2:blocked']);
			assert.deepStrictEqual(marks(nextSteps(facts, [0])), ['0:ran', '1:strands', '2:safe']);
		});
		test('an edited cell counts as not run yet', async() => {
			const facts = await factsOf(parser, ['x <- 1', 'print(x)'], undefined, 'script');
			assert.deepStrictEqual(marks(nextSteps(facts, [0, 1], { edited: new Set([0]) })), ['0:safe', '1:ran']);
		});
		test('the query reports the marks with words', async() => {
			const analyzer = await analyze(parser, { request: 'file', content: 'nb.R' }, { files: [new FlowrInlineTextFile('nb.R', ['x <- 1', 'rm(x)', 'print(x)'].map(c => `# %%\n${c}`).join('\n'))] });
			const r = (await analyzer.query([{ type: 'cell-order', session: [0], names: ['A', 'B', 'C'] }]))['cell-order'].results[0];
			assert.deepStrictEqual(r.nextSteps?.map(s => s.mark), [NextStep.Ran, NextStep.Strands, NextStep.Safe]);
			assert.include(r.texts?.nextSteps[1].note, 'strands the notebook, as cell C still needs x');
		});
	});
}));
