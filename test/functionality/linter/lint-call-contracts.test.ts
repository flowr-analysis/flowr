import { describe } from 'vitest';
import { withTreeSitter } from '../_helper/shell';
import { assertLinter } from '../_helper/linter';
import { SourceRange } from '../../../src/util/range';
import { LintingResultCertainty } from '../../../src/linter/linter-format';

/* every call reported fails in R, and every program without a report runs */
describe('flowR linter', withTreeSitter(parser => {
	const { Uncertain } = LintingResultCertainty;
	describe('call contracts', () => {
		const f = 'f <- function(m) { if(m < 0) stop("m < 0"); stopifnot(is.numeric(m)); m }\n';
		const generic = 'h <- function(x, ...) UseMethod("h")\nh.default <- function(x, ...) { stopifnot(is.numeric(x)); x }\n';
		const sqrtFails = 'is.numeric(x) || is.logical(x) || is.complex(x) || is.object(x) fails for';
		describe('functions the program rewrites', () => {
			assertLinter('formals<- changes what is required', parser, 'f <- function(a) a\nformals(f) <- alist(a = 5)\nf()', 'call-contracts', []);
			assertLinter('body<- changes what is checked', parser, f + 'body(f) <- quote(m)\nf(-1)', 'call-contracts', []);
		});
		describe('calls that fail', () => {
			assertLinter('a value below the bound', parser, f + 'f(-1)', 'call-contracts', [
				{ certainty: Uncertain, loc: SourceRange.from(2, 1, 2, 5), function: 'f', broken: ['m >= 0 fails for m = -1'] }
			]);
			assertLinter('a value of the wrong type, resolved from a variable', parser, f + 'v <- "a"\nf(v)', 'call-contracts', [
				{ certainty: Uncertain, loc: SourceRange.from(3, 1, 3, 4), function: 'f', broken: ['is.numeric(m) fails for m = "a"'] }
			]);
			assertLinter('a required argument left out', parser, f + 'f()', 'call-contracts', [
				{ certainty: Uncertain, loc: SourceRange.from(2, 1, 2, 3), function: 'f', broken: ['m is not given'] }
			]);
			for(const fn of ['seq_len', 'seq_along', 'which', 'which.max']) {
				assertLinter(`a required argument left out that only ${fn} uses`, parser, `k <- function(n) ${fn}(n)\nk()`, 'call-contracts', [
					{ certainty: Uncertain, loc: SourceRange.from(2, 1, 2, 3), function: 'k', broken: ['n is not given'] }
				]);
			}
			assertLinter('a choice of match.arg that names none', parser, 'g <- function(how = c("a", "bb")) { how <- match.arg(how); how }\ng("c")', 'call-contracts', [
				{ certainty: Uncertain, loc: SourceRange.from(2, 1, 2, 6), function: 'g', broken: ['how pmatches {"a", "bb"} fails for how = "c"'] }
			]);
			assertLinter('a field changed after the list was made, handed to several calls', parser, f + 'l <- list(m = 1)\nl$m <- -1\nx <- l$m\nf(x)\nf(x)', 'call-contracts', [
				{ certainty: Uncertain, loc: SourceRange.from(5, 1, 5, 4), function: 'f', broken: ['m >= 0 fails for m = -1'] },
				{ certainty: Uncertain, loc: SourceRange.from(6, 1, 6, 4), function: 'f', broken: ['m >= 0 fails for m = -1'] }
			]);
			assertLinter('a relation of two formals', parser, 'f <- function(x, n) { stopifnot(length(x) >= n); x }\nf(1:3, 5)', 'call-contracts', [
				{ certainty: Uncertain, loc: SourceRange.from(2, 1, 2, 9), function: 'f', broken: ['all(length(x) >= n) fails for x = c(1, 2, 3), n = 5'] }
			]);
			assertLinter('what a function asks through one that was looked at within a recursion', parser, 'b <- function(k) { stopifnot(k < 10); if(k > 5) a(k - 1) else k }\na <- function(n) b(n)\nb(3)\na(20)', 'call-contracts', [
				{ certainty: Uncertain, loc: SourceRange.from(4, 1, 4, 5), function: 'a', broken: ['all(n < 10) fails for n = 20'] }
			]);
			assertLinter('only the calls whose own values fail', parser, 'f <- function(a, b) { stopifnot(a < b); if(missing(b)) 0 else a }\nf(1, 2)\nf(3, 2)\nf(1, runif(1))\nf(b = 1, 2)\nf(3, 2)', 'call-contracts', [
				{ certainty: Uncertain, loc: SourceRange.from(3, 1, 3, 7), function: 'f', broken: ['all(a < b) fails for a = 3, b = 2'] },
				{ certainty: Uncertain, loc: SourceRange.from(5, 1, 5, 11), function: 'f', broken: ['all(a < b) fails for a = 2, b = 1'] },
				{ certainty: Uncertain, loc: SourceRange.from(6, 1, 6, 7), function: 'f', broken: ['all(a < b) fails for a = 3, b = 2'] }
			]);
			assertLinter('a condition on which of the formals are given', parser, 'f <- function(a, b) { if(missing(b) && a > 1) stop("no b"); a }\nf(2, 1)\nf(2)\nf(1)\nf(2, "x")', 'call-contracts', [
				{ certainty: Uncertain, loc: SourceRange.from(3, 1, 3, 4), function: 'f', broken: ['!missing(b) || a <= 1 fails for a = 2'] }
			]);
			assertLinter('a function of R written in C', parser, 'strsplit(1, "a")', 'call-contracts', [
				{ certainty: Uncertain, loc: SourceRange.from(1, 1, 1, 16), function: 'strsplit', broken: ['is.character(x) fails for x = 1'] }
			]);
			assertLinter('a negative length', parser, 'seq_len(-1)', 'call-contracts', [
				{ certainty: Uncertain, loc: SourceRange.from(1, 1, 1, 11), function: 'seq_len', broken: ['is.atomic(length.out) && !is.raw(length.out) && length(length.out) >= 1 && (!is.numeric(length.out) || length(length.out) >= 2 || length.out >= 0) fails for length.out = -1'] }
			]);
			assertLinter('sqrt of a string', parser, 'sqrt("a")', 'call-contracts', [
				{ certainty: Uncertain, loc: SourceRange.from(1, 1, 1, 9), function: 'sqrt', broken: [`${sqrtFails} x = "a"`] }
			]);
			assertLinter('sqrt of strings that both fail', parser, 'x <- if(runif(1) > 0.5) "a" else "b"\nsqrt(x)', 'call-contracts', [
				{ certainty: Uncertain, loc: SourceRange.from(2, 1, 2, 7), function: 'sqrt', broken: [`${sqrtFails} x = "b" or "a"`] }
			]);
			assertLinter('an operator on a string', parser, '"a" + 1', 'call-contracts', [
				{ certainty: Uncertain, loc: SourceRange.from(1, 1, 1, 7), function: '+', broken: ['is.numeric(e1) || is.logical(e1) || is.complex(e1) || is.null(e1) || is.object(e1) || is.object(e2) fails for e1 = "a", e2 = 1'] }
			]);
			assertLinter('a negative m of a closure of R', parser, 'combn(4, -1)', 'call-contracts', [
				{ certainty: Uncertain, loc: SourceRange.from(1, 1, 1, 12), function: 'combn', broken: ['m >= 0 fails for m = -1'] }
			]);
			assertLinter('a closure of R without its arguments', parser, 'combn()', 'call-contracts', [
				{ certainty: Uncertain, loc: SourceRange.from(1, 1, 1, 7), function: 'combn', broken: ['x is not given', 'm is not given'] }
			]);
			assertLinter('more chosen than there are', parser, 'combn(1:3, 5)', 'call-contracts', [
				{ certainty: Uncertain, loc: SourceRange.from(1, 1, 1, 13), function: 'combn', broken: ['is.numeric(x) && length(x) == 1L && x > 0 && trunc(x) == x || length(x) >= m fails for x = c(1, 2, 3), m = 5'] }
			]);
			assertLinter('what a generic checks before it dispatches', parser, 'sort(1, decreasing = "a")', 'call-contracts', [
				{ certainty: Uncertain, loc: SourceRange.from(1, 1, 1, 25), function: 'sort', broken: ['is.logical(decreasing) fails for decreasing = "a"'] }
			]);
			assertLinter('a generic whose methods are all known', parser, generic + 'h("a")', 'call-contracts', [
				{ certainty: Uncertain, loc: SourceRange.from(3, 1, 3, 6), function: 'h', broken: ['is.object(x) || is.numeric(x) fails for x = "a"'] }
			]);
			assertLinter('a call of a function failing for what it is handed', parser, 'f <- function(x) sqrt(x)\nf("a")', 'call-contracts', [
				{ certainty: Uncertain, loc: SourceRange.from(2, 1, 2, 6), function: 'f', broken: [`${sqrtFails} x = "a"`] }
			]);
			assertLinter('not what a parameter holds for the calls flowR sees', parser, 'f <- function(x) { y <- x; sqrt(y) }\nf("a")', 'call-contracts', [
				{ certainty: Uncertain, loc: SourceRange.from(2, 1, 2, 6), function: 'f', broken: [`${sqrtFails} x = "a"`] }
			]);
			assertLinter('a call within tryCatch is still reported', parser, 'tryCatch(sqrt("a"), error = function(e) 1)', 'call-contracts', [
				{ certainty: Uncertain, loc: SourceRange.from(1, 10, 1, 18), function: 'sqrt', broken: [`${sqrtFails} x = "a"`] }
			]);
		});
		describe('calls that may run', () => {
			/* `matpoints` hands its missing `y` to `matplot`, which asks `missing(y)` */
			assertLinter('a missing argument handed on to a closure that checks for it', parser, 'm <- matrix(1:6, 3)\nplot(1:3, ylim = c(0, 7))\nmatpoints(m)', 'call-contracts', []);
			assertLinter('read.csv with text instead of a file', parser, 'd <- read.csv(text = "a,b\\n1,2")\nprint(d)', 'call-contracts', []);
			for(const [label, code] of [
				['a call within the contract', f + 'f(2)'],
				['an unknown value', f + 'f(runif(1))'],
				['a value that only some values break', 'x <- if(runif(1) > 0.5) "a" else 1\nsqrt(x)'],
				['enough to choose from', 'combn(1:5, 2)'],
				['a choice match.arg finds', 'g <- function(how = c("a", "bb")) { how <- match.arg(how); how }\ng("b")'],
				['a classed value of a generic with a method for it', 'scale.foo <- function(x, center = TRUE, scale = TRUE) x\nscale(structure(1, class = "foo"), center = "a")'],
				['a method for the implicit class of the value', generic + 'h.character <- function(x, ...) x\nh("a")'],
				['a value classed by structure', generic + 'h.foo <- function(x, ...) x\nh(structure("a", class = "foo"))'],
				['a value classed by replacement', generic + 'h.foo <- function(x, ...) x\ny <- "a"\nclass(y) <- "foo"\nh(y)'],
				['a method of R for the class', 'trunc(as.Date("2020-01-01"))'],
				['dots handed on', 'f <- function(...) sqrt(...)\nf(4)'],
				['an S4 object', 'setClass("A", representation(x = "numeric"))\nsetMethod("sqrt", "A", function(x) 1)\na <- new("A", x = 1)\nsqrt(a)'],
				['an operator with an Ops method of the program', 'Ops.foo <- function(e1, e2) 1\nx <- structure(1, class = "foo")\nx + "a"'],
				['a function of the program shadowing one of R', 'sqrt <- function(x) x\nsqrt("a")'],
				['code that never runs', 'if(FALSE) sqrt("a")'],
				['code after a stop', 'f <- function() { stop("x"); sqrt("a") }'],
				['a function handed over as a handler', 'r <- tryCatch(sum(1), error = identity)'],
				['a function handed over to a piped call', 'f <- function(x, y) x + y\n1:3 |> lapply(f, y = 2)'],
				['a function run on every element', 'f <- function(x) { stopifnot(length(x) == 1); x }\nlapply(1:3, f)'],
				['a function that always stops', 'die <- function(...) stop(...)\nif(length(commandArgs()) > 100) die("bad")'],
				['quoted code', 'quote(sqrt("a"))'],
				['a vector of numbers', 'sqrt(c(1, 2))'],
				['a length whose first element is fine', 'seq_len(c(1, -2))'],
				['a logical', 'sqrt(TRUE)'],
				['an option removed by NULL falls back to the default', 'options(my.opt = 3)\noptions(my.opt = NULL)\nx <- getOption("my.opt", "gone")\nwriteLines(x, "o.txt")']
			] as const) {
				assertLinter(label, parser, code, 'call-contracts', []);
			}
		});
	});
}));
