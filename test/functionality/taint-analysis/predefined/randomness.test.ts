import { describe, test } from 'vitest';
import { testTaintAnalysis, type TaintAnalysisExpectation } from '../helper';
import { randomnessAnalysis, Random, Deterministic } from '../../../../src/taint-analysis/predefined/randomness-analysis';
import { Top, Bottom } from '../../../../src/abstract-interpretation/domains/lattice';
import { decorateLabelContext, label } from '../../_helper/label';
import { testLoopFixpoint } from '../loop-helper';

function testRandomness(name: string, code: string, expectation: TaintAnalysisExpectation): void {
	const effectiveName = decorateLabelContext(label(name), ['taint']);
	test(effectiveName, async() => {
		await testTaintAnalysis(code, randomnessAnalysis, expectation);
	});
}

describe('Taint Analysis Randomness', () => {
	describe('Deterministic sources', () => {
		testRandomness('numeric is Deterministic', 'x <- numeric(5)', { '1@x': Deterministic });
		testRandomness('vector() is Deterministic', 'x <- vector()', { '1@x': Deterministic });
		testRandomness('vector(mode, length) is Deterministic', 'x <- vector("numeric", 5)', { '1@x': Deterministic });
		testRandomness('seq_len is Deterministic', 'x <- seq_len(5)', { '1@x': Deterministic });
		testRandomness('seq is Deterministic', 'x <- seq(1, 10)', { '1@x': Deterministic });
		testRandomness('is.numeric type check is Deterministic', 'x <- is.numeric(y)', { '1@x': Deterministic });
		testRandomness('is.matrix type check is Deterministic', 'x <- is.matrix(y)', { '1@x': Deterministic });
	});

	describe('Condition handlers', () => {
		testRandomness('the block may yield the result', 'x <- tryCatch(runif(1), error = function(e) seq_len(3))', { '1@x': Top });
		testRandomness('all results agree', 'x <- tryCatch(seq_len(2), error = function(e) seq_len(3))', { '1@x': Deterministic });
		testRandomness('only the handler yields the result of a failing block', 'x <- tryCatch(stop("a"), error = function(e) runif(1))', { '1@x': Random });
		testRandomness('a calling handler yields no result', 'x <- withCallingHandlers(runif(1), warning = function(e) seq_len(3))', { '1@x': Random });
		testRandomness('a handler may not run', 'x <- runif(1)\ntryCatch(foo(), error = function(e) x <<- seq_len(3))\ny <- x', { '3@y': Top });
	});

	describe('Definitions in called functions', () => {
		testRandomness('a function may overwrite the value', 'x <- runif(1)\nf <- function() x <<- seq_len(3)\nif(u) f()\ny <- x', { '4@y': Top });
		testRandomness('either outer definition is read', 'if(u) x <- runif(1) else x <- seq_len(3)\nf <- function() x\ny <- f()', { '3@y': Top });
	});

	describe('Random sources', () => {
		testRandomness('runif is Random', 'x <- runif(5)', { '1@x': Random });
		testRandomness('rnorm is Random', 'x <- rnorm(10)', { '1@x': Random });
		testRandomness('rbinom is Random', 'x <- rbinom(5, 10, 0.5)', { '1@x': Random });
		testRandomness('sample is Random', 'x <- sample(1:10, 2)', { '1@x': Random });
		testRandomness('sample.int  is Random', 'x <- sample.int(10)', { '1@x': Random });
		testRandomness('jitter is Random', 'x <- jitter(y)', { '1@x': Random });
		testRandomness('kmeans is Random', 'x <- kmeans(m, 3)', { '1@x': Random });
		testRandomness('arima.sim is Random', 'x <- arima.sim(model, 100)', { '1@x': Random });
		testRandomness('dplyr::slice_sample is Random', 'x <- dplyr::slice_sample(df)', { '1@x': Random });

		testRandomness('namespaced stats::runif is Random', 'x <- stats::runif(5)', { '1@x': Random });
		testRandomness('namespaced base::sample is Random', 'x <- base::sample(1:10)', { '1@x': Random });

		testRandomness('set.seed is not a Random source (is manually excluded)', 's <- set.seed(1)', { '1@s': Top });

		testRandomness('set.seed does not alter the classification of a subsequent random draw', `
				set.seed(1)
				x <- runif(5)`,
		{ '2@x': Random });
	});

	describe('Pure computers propagate taint', () => {
		testRandomness('sum over a random vector propagates Random', 'x <- sum(runif(5))', { '1@x': Random });
		testRandomness('mean over a random vector propagates Random', 'x <- mean(runif(5))', { '1@x': Random });
		testRandomness('abs over a random vector propagates Random', 'x <- abs(rnorm(5))', { '1@x': Random });
		testRandomness('max over a random vector propagates Random', 'x <- max(runif(5))', { '1@x': Random });
		testRandomness('prod over a random vector propagates Random', 'x <- prod(runif(3))', { '1@x': Random });

		testRandomness('sum over a Deterministic source stays Deterministic', 'x <- sum(numeric(5))', { '1@x': Deterministic });
		testRandomness('sum over a Deterministic sequence stays Deterministic', 'x <- sum(seq_len(5))', { '1@x': Deterministic });
		testRandomness('mean over a Deterministic source stays Deterministic', 'x <- mean(numeric(5))', { '1@x': Deterministic });

		testRandomness('c() over literals is Top (literals are untracked)', 'x <- c(1, 2, 3)', { '1@x': Top });
		testRandomness('sum over literals is Top', 'x <- sum(c(1, 2, 3))', { '1@x': Top });

		testRandomness('a binary operator over two random operands propagates Random', 'x <- runif(5) + rnorm(5)', { '1@x': Random });
		testRandomness('a binary operator chain over random operands propagates Random', 'x <- runif(5) * rnorm(5) - runif(5)', { '1@x': Random });
		testRandomness('a random operand combined with an untracked literal stays Random', 'x <- runif(5) + 1', { '1@x': Random });
		testRandomness('a comparison of a random value stays Random', 'x <- runif(5) > 0.5', { '1@x': Random });
	});

	describe('Transformers', () => {
		testRandomness('as.numeric passes through Random', 'x <- as.numeric(runif(5))', { '1@x': Random });
		testRandomness('as.character passes through Random', 'x <- as.character(runif(5))', { '1@x': Random });
		testRandomness('as.numeric passes through Deterministic', 'x <- as.numeric(seq_len(5))', { '1@x': Deterministic });
		testRandomness('as.integer passes through Deterministic', 'x <- as.integer(numeric(5))', { '1@x': Deterministic });
		testRandomness('rep passes through Random', 'x <- rep(runif(5), 2)', { '1@x': Random });
		testRandomness('rep.int passes through Random', 'x <- rep.int(rnorm(3), 2)', { '1@x': Random });
		testRandomness('which passes through Random', 'x <- which(runif(5))', { '1@x': Random });
		testRandomness('which passes through Deterministic', 'x <- which(numeric(5))', { '1@x': Deterministic });
	});

	describe('Untracked operations', () => {
		testRandomness('unrelated literal assignment is untracked', 'x <- 42', { '1@x': undefined });
		testRandomness('subassignment into a random value breaks the chain (untracked)', `
				x <- runif(5)
				x[1] <- 0
				y <- x`,
		{ '3@y': undefined });
	});

	describe('Interprocedural & higher-order propagation', () => {
		testRandomness('passing a random value through a user-defined identity function keeps Random', `
				f <- function(v) { v }
				x <- runif(5)
				y <- f(x)`,
		{ '3@y': Random });
		testRandomness('randomness generated inside a sapply closure propagates to the result', 'y <- sapply(1:5, function(i) runif(1))', { '1@y': Random });
		testRandomness('randomness generated inside a lapply closure propagates to the result', 'y <- lapply(1:5, function(i) rnorm(1))', { '1@y': Random });
		for(const call of ['sapply(1:3, g)', 'lapply(X = 1:3, FUN = g)', 'vapply(1:3, g, numeric(1))', 'Map(g, 1:3)', 'do.call(g, list(1))', 'do.call("g", list(1))', 'purrr::map(1:3, g)']) {
			testRandomness(`randomness generated in a function handed over by name in ${call}`, `
				g <- function(i) { rnorm(1) }
				y <- ${call}`,
			{ '2@y': Random });
		}
		for(const [call, taint] of [
			['sapply(rnorm(3), sqrt)', Random],
			['sapply(seq_len(3), sqrt)', Deterministic],
			['sapply(seq_len(3), runif)', Random],
			['lapply(rnorm(3), sqrt)', Random],
			['vapply(rnorm(3), sqrt, numeric(1))', Random],
			['Map("+", seq_len(3), rnorm(3))', Random],
			['mapply(sqrt, rnorm(3))', Random],
			['Reduce("+", rnorm(3))', Random],
			['Reduce("+", seq_len(3))', Deterministic],
			['Reduce(function(a, b) seq_len(1), seq_len(3))', Deterministic],
			['Reduce(function(a, b) seq_len(1), rnorm(u))', Top],
			['purrr::map(rnorm(3), sqrt)', Random],
			['Filter(function(x) TRUE, rnorm(3))', Random],
			['Filter(is.numeric, rnorm(3))', Random],
			['Filter(unknown_fn, seq_len(3))', Deterministic],
			['Find(is.numeric, rnorm(3))', Random],
			['Find(is.null, seq_len(3), nomatch = runif(1))', Top],
			['Position(function(x) TRUE, rnorm(3))', Top],
			['sapply(1:3, unknown_fn)', Top],
			['sapply(rnorm(3), unknown_fn)', Top],
			['do.call(unknown_fn, list(rnorm(3)))', Top],
			['sapply(rnorm(3), length)', Top],
			['lapply(X = rnorm(3), FUN = paste0, "a")', Random],
			['mapply("+", seq_len(3), MoreArgs = list(runif(1)))', Random],
			['lapply(X = rnorm(3), FUN = sqrt)', Random],
			['lapply(FUN = sqrt, X = seq_len(3))', Deterministic],
			['sapply(rnorm(3), round, digits = 2)', Random],
			['do.call(sqrt, list(rnorm(3)))', Random],
			['do.call(what = "sqrt", args = list(seq_len(3)))', Deterministic],
			['do.call(sqrt, c(list(rnorm(3))))', Top],
			['do.call(sqrt, seq_len(3))', Top],
			['do.call(sqrt, u)', Top],
		] as const) {
			testRandomness(`a function applied to data in ${call}`, `x <- ${call}`, { '1@x': taint });
		}
		testRandomness('the data of an applying call is handed on without its name', `
				f <- function(a, X) a
				x <- lapply(X = rnorm(3), FUN = f)`,
		{ '2@x': Random });
		testRandomness('a method a built-in may dispatch to does not replace the built-in', `
				round.i <- function(cols) { gsub("a", "b", cols) }
				x <- rnorm(3, u)`,
		{ '2@x': Random });
		testRandomness('a loop in a function starts anew for every call', `
				f <- function(n) { b <- rnorm(n); for(i in 1:3) { b <- b + 1 }; b }
				x <- f(3)
				y <- f(3)
				z <- f(3)`,
		{ '2@x': Random, '3@y': Random, '4@z': Random });
	});

	describe('Sinks (Writes/Graphics + Value data argument from default-builtin-config)', () => {
		testRandomness('random data written via write.csv is flagged (Bottom finding)', 'x <- write.csv(runif(5), "out.csv")', { '1@x': Bottom });
		testRandomness('random data passed to cat is flagged', 'x <- cat(runif(5))', { '1@x': Bottom });
		testRandomness('random data passed to saveRDS is flagged', 'x <- saveRDS(runif(5), "f.rds")', { '1@x': Bottom });
		testRandomness('random data reaching a writer through a variable is flagged', `
				d <- runif(5)
				x <- write.csv(d, "out.csv")`,
		{ '2@x': Bottom });

		testRandomness('Deterministic data written via write.csv is not flagged', 'x <- write.csv(numeric(5), "out.csv")', { '1@x': Deterministic });
		testRandomness('a random connection description is not a data-flow finding (resource-path argument is not a data sink)', 'x <- file(runif(1))', { '1@x': Top });
	});

	describe('Statistical & plotting sinks', () => {
		testRandomness('random data passed to summary is flagged', 'x <- summary(runif(5))', { '1@x': Bottom });
		testRandomness('random data reaching summary through a variable is flagged', `
				d <- runif(5)
				x <- summary(d)`, { '2@x': Bottom });
		testRandomness('Deterministic data passed to summary is not flagged', 'x <- summary(numeric(5))', { '1@x': Deterministic });

		testRandomness('random data in an lm formula argument is flagged', 'x <- lm(runif(5))', { '1@x': Bottom });
		testRandomness('random data in an lm data argument is flagged', 'x <- lm(model, runif(5))', { '1@x': Bottom });

		testRandomness('random data passed to ggplot is flagged', 'x <- ggplot(runif(5))', { '1@x': Bottom });
		testRandomness('namespaced ggplot2::ggplot of random data is flagged', 'x <- ggplot2::ggplot(runif(5))', { '1@x': Bottom });
		testRandomness('Deterministic data passed to ggplot is not flagged', 'x <- ggplot(numeric(5))', { '1@x': Deterministic });
		testRandomness('random data drawn by plot is flagged', 'x <- plot(runif(5))', { '1@x': Bottom });
		testRandomness('Deterministic data drawn by plot is not flagged', 'x <- plot(numeric(5))', { '1@x': Deterministic });
	});

	describe('Loops preserve the taint (no unexpected widening)', () => {
		testLoopFixpoint(randomnessAnalysis, 'a random source re-drawn each iteration stays Random', 'x <- runif(5)', 'x <- runif(5)', Random);
		testLoopFixpoint(randomnessAnalysis, 'Random forwarded through the loop stays Random', 'x <- runif(5)', 'x <- x', Random);
		testLoopFixpoint(randomnessAnalysis, 'Deterministic forwarded through the loop stays Deterministic', 'x <- numeric(5)', 'x <- x', Deterministic);
	});
});
