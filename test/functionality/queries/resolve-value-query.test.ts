import { assertQuery } from '../_helper/query';
import type { FlowrCapabilityId } from '../../../src/r-bridge/data/get';
import { label } from '../_helper/label';
import { assert, describe } from 'vitest';
import { ValueLogicalFalse, ValueLogicalTrue } from '../../../src/dataflow/eval/values/logical/logical-constants';
import {
	type ResolveValueQuery,
	type ResolveValueQueryResult,
	fingerPrintOfQuery
} from '../../../src/queries/catalog/resolve-value-query/resolve-value-query-format';
import type { SlicingCriteria } from '../../../src/slicing/criterion/parse';
import { setFrom } from '../../../src/dataflow/eval/values/sets/set-constants';
import { stringFrom } from '../../../src/dataflow/eval/values/string/string-constants';
import { Top } from '../../../src/dataflow/eval/values/r-value';
import type { ResolveResult } from '../../../src/dataflow/eval/resolve/alias-tracking';
import { withTreeSitter } from '../_helper/shell';
import { intervalFrom, intervalFromValues } from '../../../src/dataflow/eval/values/intervals/interval-constants';
import { getScalarFromInteger } from '../../../src/dataflow/eval/values/scalar/scalar-constants';
import { vectorFrom } from '../../../src/dataflow/eval/values/vectors/vector-constants';

describe('Resolve Value Query', withTreeSitter(parser => {
	function testQuery(name: string, code: string, criteria: SlicingCriteria, expected: ResolveResult[][], caps: readonly FlowrCapabilityId[] = []) {
		const queries: ResolveValueQuery[] = [{ type: 'resolve-value' as const, criteria }];
		assertQuery(label(name, caps), parser, code, queries, ({ dataflow }) => {
			const results: ResolveValueQueryResult['results'] = {};

			const idMap = dataflow.graph.idMap;
			assert(idMap !== undefined);

			queries.forEach((query, idx) => {
				const key = fingerPrintOfQuery(query);
				results[key] = {
					values: expected[idx]
				};
			});

			return {
				'resolve-value': { results }
			};
		});
	}

	const integer = (n: number) => intervalFromValues(getScalarFromInteger(n, true));

	testQuery('Single dataflow', 'x <- 1', ['1@x'], [[setFrom(intervalFrom(1, 1))]]);
	testQuery('A vector literal is not bottom', 'vec <- c(1, 2)', ['1@vec'], [[setFrom(vectorFrom([intervalFrom(1, 1), intervalFrom(2, 2)]))]]);
	testQuery('Intermediary', 'x <- 1\ny <- x\nprint(y)', ['3@y'], [[setFrom(intervalFrom(1, 1))]]);
	testQuery('Mystic Intermediary', 'x <- 1\ny <- f(x)\nprint(y)', ['3@y'], [[Top]]);
	testQuery('Either or', 'if(u) { x <- 1 } else { x <- 2 }\nprint(x)', ['2@x'], [[setFrom(intervalFrom(2, 2), intervalFrom(1, 1))]]);
	testQuery('Big vector', `results <- c("A", "B", "C", "D", "E")
		col <- vector()
		
		for (i in u) {
		  col <- append(col, ifelse(results[[i]] == "empty", "empty", results[[i]]))
		}
		
		f1 <- data.frame(col)
		print(col)`, ['8@col'], [[Top]]);

	testQuery('a logical coerces to a number in arithmetic', 'x <- TRUE + 1', ['1@x'], [[setFrom(intervalFrom(2, 2))]], ['types-coercion']);
	testQuery('an integer division still yields a double', 'x <- 1L / 2L', ['1@x'], [[setFrom(intervalFrom(0.5, 0.5))]], ['types-coercion']);
	testQuery('an explicit converter is not evaluated', 'x <- as.integer("3")', ['1@x'], [[Top]], ['types-coercion']);

	testQuery('a vector times a scalar is elementwise', 'v <- 1:3\nx <- v * 2', ['2@x'], [[setFrom(vectorFrom([intervalFrom(2, 2), intervalFrom(4, 4), intervalFrom(6, 6)]))]], ['vectorized-operator-or-functions', 'built-in-sequencing']);
	testQuery('a reduction is not evaluated', 'v <- 1:3\nx <- sum(v)', ['2@x'], [[Top]], ['vectorized-operator-or-functions']);
	testQuery('two vectors of different length are not recycled', 'x <- c(1, 2, 3, 4) + c(10, 20)', ['1@x'], [[Top]], ['recycling']);

	testQuery('typeof is not evaluated', 'x <- typeof(1L)', ['1@x'], [[Top]], ['types-primitive']);
	testQuery('mode is not evaluated either', 'x <- mode("a")', ['1@x'], [[Top]], ['types-primitive']);
	testQuery('class of a list is not evaluated', 'x <- class(list(1, 2))', ['1@x'], [[Top]], ['types-non-primitive']);
	testQuery('a type predicate does not narrow a branch condition', 'if(is.numeric(1)) { y <- 1 } else { y <- "a" }\nz <- y', ['2@z'],
		[[setFrom(stringFrom('a'), intervalFrom(1, 1))]], ['types-inference']);

	testQuery('an assignment to a locked binding still redefines it', 'x <- 1\nlockBinding("x", environment())\nx <- 2\ny <- x', ['4@y'], [[setFrom(intervalFrom(2, 2))]], ['locked-bindings']);

	testQuery('An element at a known position', 'x <- c("a", "b")\ny <- x[[2]]\ny', ['3@y'], [[setFrom(stringFrom('b'))]]);
	testQuery('An element at a position not known is any of them', 'x <- c("a", "b")\nk <- sample(2, 1)\ny <- x[[k]]\ny', ['4@y'], [[setFrom(stringFrom('a'), stringFrom('b'))]]);
	testQuery('A definition in a loop holds what the last round gives it', 's <- c("p", "q")\nk <- 0L\nwhile(k < 2) { k <- k + 1L; i <- s[[k]]; y <- paste0(i, ".txt") }\ny', ['4@y'], [[setFrom(stringFrom('q.txt'))]]);
	testQuery('A definition depending on an earlier round of a counted loop', 'x <- 0\nwhile(x < 3) x <- x + 1\ny <- x\ny', ['4@y'], [[setFrom(intervalFrom(3, 3))]]);
	testQuery('A loop that never runs keeps the value before it', 'x <- 42\nwhile(x < 10) { x <- x + 1 }\nprint(x)', ['3@x'], [[setFrom(intervalFrom(42, 42))]]);
	testQuery('A definition depending on an earlier round of a loop not counted stays unknown', 'x <- 0\nwhile(x < length(commandArgs())) x <- x + 1\ny <- x\ny', ['4@y'], [[Top]]);
	testQuery('Local defined by a call', 'p <- file.path("data", "x.csv")\nread.csv(p)', ['2@p'], [[setFrom(stringFrom('data/x.csv'))]]);

	/* the project root `here` prefixes is implicit, so what it folds to is the path below it */
	describe('here::here', () => {
		testQuery('joins its arguments', 'p <- here::here("data", "x.csv")\nread.csv(p)', ['2@p'], [[setFrom(stringFrom('data/x.csv'))]]);
		testQuery('the root itself', 'p <- here::here()\nread.csv(p)', ['2@p'], [[setFrom(stringFrom('.'))]]);
		/* the fold belongs to the `here` package, another one of that name is a function we know nothing about */
		testQuery('another package of that name is not folded', 'p <- foo::here("data")\nread.csv(p)', ['2@p'], [[Top]]);
		testQuery('a paste of another package is not folded either', 'p <- foo::paste0("a", "b")\nread.csv(p)', ['2@p'], [[Top]]);
		/* attaching the package must not hide what flowR states about its functions */
		testQuery('the bare name once the package is attached', 'library(here)\np <- here("data", "x.csv")\nread.csv(p)', ['3@p'],
			[[setFrom(stringFrom('data/x.csv'))]]);
	});

	describe('Resolve Parameters and Calls', () => {
		testQuery('No call-sites', 'function() { x <- 1 }', ['1@x'], [[setFrom(intervalFrom(1, 1))]]);
		testQuery('No call-sites with inner use', 'function() { x <- 42\n x }', ['2@x'], [[setFrom(intervalFrom(42, 42))]]);
		testQuery('No call-sites with global assignment', 'f <- function() { x <<- 42 }\nf()\nprint(x)', ['3@x'], [[setFrom(intervalFrom(42, 42))]]);
		testQuery('No call-sites with parameter', 'f <- function(x=42) { \nprint(x)}', ['2@x'], [[Top]]);
		testQuery('No call-sites with calculated parameter', 'f <- function(x=42+1) { \nprint(x)}', ['2@x'], [[Top]]);
		testQuery('No call-sites with maybe parameter', 'f <- function(x=42) { if(u) x <- 2\nprint(x)}', ['2@x'], [[Top]]);
		testQuery('No call-sites with maybe parameter and calc', 'f <- function(x=42+1) { if(u) x <- 2\nprint(x)}', ['2@x'], [[Top]]);
		testQuery('Call without the argument uses the default', 'f <- function(x=42) {\nprint(x)}\nf()', ['2@x'], [[setFrom(intervalFrom(42, 42))]]);
		testQuery('Call with the argument overrides the default', 'f <- function(x=42) {\nprint(x)}\nf(1)', ['2@x'], [[setFrom(intervalFrom(1, 1))]]);
	});

	/* checked in R */
	describe('Types of numbers', () => {
		for(const [code, value] of [['7', 7], ['7 %/% 2', 3], ['7 %% -2', -1], ['2 ** 3', 8], ['round(2.5 * 3)', 8], ['signif(123456, 2)', 120000], ['-2L^2', -4], ['4L / 2L', 2], ['1L + 1', 2], ['(1:3 / 2)[2]', 1],
			['sign(-2L)', -1], ['2147483647 + 1', 2147483648], ['c(1, TRUE)[2]', 1], ['c(1L, 2)[1]', 1], ['c(NULL, 1, 2)[2]', 2], ['c(1, NULL, 3)[2]', 3]] as const) {
			testQuery(`${code} is a double`, `x <- ${code}`, ['1@x'], [[setFrom(intervalFrom(value))]]);
		}
		for(const [code, value] of [['7L', 7], ['7L %/% 2L', 3], ['1L + TRUE', 2], ['-TRUE', -1], ['abs(-3L)', 3], ['bitwAnd(5, 3)', 1], ['nchar("ab")', 2], ['c(FALSE, 1L)[1]', 0]] as const) {
			testQuery(`${code} is an integer`, `x <- ${code}`, ['1@x'], [[setFrom(integer(value))]]);
		}
		testQuery('an integer out of range', 'x <- 2147483647L + 1L', ['1@x'], [[Top]]);
		testQuery('logicals next to a string', 'x <- c(TRUE, "a")[1]', ['1@x'], [[setFrom(stringFrom('TRUE'))]]);
		testQuery('numbers next to a string', 'x <- c("a", c(1, TRUE))[3]', ['1@x'], [[setFrom(stringFrom('1'))]]);
		testQuery('a number R writes in its own way', 'x <- c("a", 100000)[2]', ['1@x'], [[setFrom(stringFrom('1e+05'))]]);
		testQuery('a number written as an option says', 'options(scipen = 999)\nx <- c("a", 100000)[2]', ['2@x'], [[Top]]);
		testQuery('an element behind one of unknown length', 'x <- c(foo(), 5)[2]', ['1@x'], [[Top]]);
		testQuery('an element behind one that may be NULL', 'k <- 1\nif(u) k <- NULL\nx <- c(k, 5)[2]', ['3@x'], [[Top]]);
	});

	/* `:` counts down whenever the second bound is the smaller one */
	describe('Sequences', () => {
		testQuery('ascending', 'x <- 1:3\nprint(x)', ['2@x'], [[setFrom(vectorFrom([1, 2, 3].map(n => getScalarFromInteger(n, true))))]]);
		testQuery('descending', 'x <- 3:1\nprint(x)', ['2@x'], [[setFrom(vectorFrom([3, 2, 1].map(n => getScalarFromInteger(n, true))))]]);
		testQuery('descending through variables', 'a <- 5\nb <- 2\nx <- a:b\nprint(x)', ['4@x'],
			[[setFrom(vectorFrom([5, 4, 3, 2].map(n => getScalarFromInteger(n, true))))]]);
		/* the sequence stops before it would pass its end, so a fractional bound is not reached */
		testQuery('a fractional bound', 'x <- 1:3.5\nprint(x)', ['2@x'], [[setFrom(vectorFrom([1, 2, 3].map(n => getScalarFromInteger(n, true))))]]);
		/* a bound that names no position to count from or to leaves the whole sequence open */
		testQuery('an unbounded end', 'x <- 1:Inf\nprint(x)', ['2@x'], [[Top]]);
	});

	/* a name the program may or may not have taken from its built-in stands for either of the two */
	describe('Conditionally shadowed calls', () => {
		testQuery('a shadowed built-in', 'if(u) toupper <- function(x) "z"\nx <- toupper("a")\nprint(x)', ['3@x'], [[Top]]);
		testQuery('a shadowed operator', 'if(u) `+` <- function(a, b) 0\nx <- 1 + 2\nprint(x)', ['3@x'], [[Top]]);
		testQuery('the built-in itself', 'x <- toupper("a")\nprint(x)', ['2@x'], [[setFrom(stringFrom('A'))]]);
		testQuery('a definition that always shadows it', 'toupper <- function(x) "z"\nx <- toupper("a")\nprint(x)', ['3@x'],
			[[setFrom(stringFrom('z'))]]);
	});

	describe('String escapes', () => {
		testQuery('an escaped tab', 'x <- "a\\tb"\nprint(x)', ['2@x'], [[setFrom(stringFrom('a\tb'))]]);
		testQuery('an escaped quote', 'x <- "a\\"b"\nprint(x)', ['2@x'], [[setFrom(stringFrom('a"b'))]]);
		testQuery('an escaped backslash', 'x <- "a\\\\b"\nprint(x)', ['2@x'], [[setFrom(stringFrom('a\\b'))]]);
		testQuery('a code point', 'x <- "\\u00e9"\nprint(x)', ['2@x'], [[setFrom(stringFrom('é'))]]);
		testQuery('counted as characters', 'x <- nchar("a\\tb")\nprint(x)', ['2@x'], [[setFrom(integer(3))]]);
		testQuery('joined as characters', 'p <- file.path("C:\\\\a", "b")\nread.csv(p)', ['2@p'], [[setFrom(stringFrom('C:\\a/b'))]]);
		/* a raw string spells out no escapes, so its characters are the ones it is written with */
		testQuery('a raw string', 'x <- r"(a\\b)"\nprint(x)', ['2@x'], [[setFrom(stringFrom({ str: 'a\\b', quotes: '"', flag: 'raw' }))]]);
		/* an escape R would reject states nothing about what the program computes */
		testQuery('an escape R rejects', 'x <- "a\\qb"\nprint(x)', ['2@x'], [[Top]]);
	});

	/* a complex literal is no real number, so nothing folds it as the one its lexeme starts with */
	describe('Complex numbers', () => {
		testQuery('the literal itself', 'x <- 2i\nprint(x)', ['2@x'],
			[[setFrom(intervalFromValues(getScalarFromInteger(2, false, true)))]]);
		testQuery('not added up', 'x <- 1i + 1i\nprint(x)', ['2@x'], [[Top]]);
	});

	/* R answers `NA` for everything its 32-bit integers cannot hold, so those fold to nothing */
	describe('Random draws', () => {
		/* checked in R: a single draw lies within the support of its distribution, which decides comparisons beyond it */
		testQuery('a uniform draw lies within its bounds', 'x <- runif(1)', ['1@x'], [[setFrom(intervalFrom(0, 1))]]);
		testQuery('a uniform draw with bounds', 'x <- runif(1, 5, 10)', ['1@x'], [[setFrom(intervalFrom(5, 10))]]);
		testQuery('several draws are not one range', 'x <- runif(2)', ['1@x'], [[Top]]);
		testQuery('a draw never beyond its bound', 'x <- runif(1) > 2', ['1@x'], [[setFrom(ValueLogicalFalse)]]);
		testQuery('a draw always within its bound', 'x <- runif(1) < 2', ['1@x'], [[setFrom(ValueLogicalTrue)]]);
		testQuery('a draw that may be either side', 'x <- runif(1) > 0.5', ['1@x'], [[Top]]);
		testQuery('a binomial draw is at most its size', 'x <- rbinom(1, 3, 0.5) <= 3', ['1@x'], [[setFrom(ValueLogicalTrue)]]);
		testQuery('an exponential draw is not negative', 'x <- rexp(1) < 0', ['1@x'], [[setFrom(ValueLogicalFalse)]]);
		testQuery('a draw equal to a value beyond it', 'x <- rbinom(1, 1, 0.5) == 2', ['1@x'], [[setFrom(ValueLogicalFalse)]]);
		testQuery('a branch no draw takes defines nothing', 'x <- 0\nif (runif(1) > 2) x <- 1\ny <- x', ['3@y'], [[setFrom(intervalFrom(0, 0))]]);
		testQuery('a branch a draw may take may define', 'x <- 0\nif (runif(1) > 0.5) x <- 1\ny <- x', ['3@y'], [[setFrom(intervalFrom(0, 0), intervalFrom(1, 1))]]);
		/* the cells of a notebook may run in any order: a condition folds only on what has the same value in every order (cases c15 and c21 of cell-order-audit.test.ts bind it twice) */
		testQuery('a draw a name is bound to once', 'u <- runif(1, 5, 10)\nx <- 0\nif (u < 4) x <- 1\ny <- x', ['4@y'], [[setFrom(intervalFrom(0, 0))]]);
		testQuery('a loop over what may be empty may define nothing', 'x <- 0\nfor (i in c(foo())) x <- 1\ny <- x', ['3@y'], [[setFrom(intervalFrom(1, 1), intervalFrom(0, 0))]]);
		testQuery('an element that may be several values is one run', 'k <- 1\nif(u) k <- 2\nx <- 0\nfor (i in c(k, 5)) x <- x + 1\ny <- x', ['5@y'], [[setFrom(intervalFrom(2, 2))]]);
		testQuery('a loop over no element defines nothing', 'x <- 0\nfor (i in seq_len(0)) x <- 1\ny <- x', ['3@y'], [[setFrom(intervalFrom(0, 0))]]);
	});
	describe('Bit twiddling', () => {
		testQuery('within the integers', 'x <- bitwShiftL(1, 3)\nprint(x)', ['2@x'], [[setFrom(integer(8))]]);
		testQuery('a result that is none', 'x <- bitwShiftL(1, 31)\nprint(x)', ['2@x'], [[Top]]);
		testQuery('more places than there are', 'x <- bitwShiftL(1, 33)\nprint(x)', ['2@x'], [[Top]]);
		testQuery('an operand that is none', 'x <- bitwAnd(2^33, 1)\nprint(x)', ['2@x'], [[Top]]);
	});

	describe('For now suboptimal', () =>  {
		testQuery('Unknown df', `
df <- data.frame(x = 1:10, y = 1:10)
print(df)
		`, ['3@df'], [[Top]]);
		testQuery('Unknown df', `
df <- data.frame(x = 1:10, y = 1:10)
df <- df[2,]
df[1] <- c(1,2,3)
print(df)
		`, ['5@df'], [[Top]]);
		testQuery('Loops kill', 'x <- 42\nwhile(x < sample(10, 1)) { x <- x + 1 }\nprint(x)', ['3@x'], [[Top]]);

	});

}));
