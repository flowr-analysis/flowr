import { describe } from 'vitest';
import { withTreeSitter } from '../_helper/shell';
import { testAnyCase, testEachCase } from '../_helper/query';

describe('Inspect Exception Query', withTreeSitter(parser => {
	const mayThrow = (points: readonly unknown[]) => points.length > 0;
	/** Whether the query says any of the program's function definitions may throw. */
	const testExceptions = testAnyCase(parser, 'inspect-exception', r => r.exceptions, mayThrow);

	testExceptions('a stop throws', 'f <- function() stop("x")', true);
	testExceptions('so does one its callee makes', 'g <- function() stop("x")\nf <- function() g()', true);
	testExceptions('a conditional one throws too', 'f <- function() if(runif(1) > .5) stop("x")', true);
	testExceptions('an assertion throws when it fails', 'f <- function(x) stopifnot(x > 0)', true);
	testExceptions('a caught error does not leave the function', 'f <- function() tryCatch(stop("x"), error = function(e) NULL)', false);
	testExceptions('nor does one wrapped in try', 'f <- function() try(stop("x"))', false);
	testExceptions('a warning is no exception', 'f <- function() warning("x")', false);

	/** Whether the query says each definition of the program may throw, keyed by the definition as it is written. */
	const testEachException = testEachCase(parser, 'inspect-exception', r => r.exceptions, mayThrow);

	/* a guard around a call guards what the call raises, just as it does what is written in its place */
	testEachException('tryCatch around a call to a thrower', 'f <- function() stop("x")\ng <- function() tryCatch(f(), error = function(e) 0)', {
		'function() stop("x")':                            true,
		'function(e) 0':                                   false,
		'function() tryCatch(f(), error = function(e) 0)': false
	});
	testEachException('try around a call to a thrower', 'f <- function() stop("x")\ng <- function() try(f(), silent = TRUE)', {
		'function() stop("x")':               true,
		'function() try(f(), silent = TRUE)': false
	});
	testEachException('a handler that cannot catch it leaves the call alone', 'f <- function() stop("x")\ng <- function() tryCatch(f(), warning = function(w) 0)', {
		'function() stop("x")':                              true,
		'function(w) 0':                                     false,
		'function() tryCatch(f(), warning = function(w) 0)': true
	});
	testEachException('an unguarded call next to a guarded one still throws', 'f <- function() stop("x")\ng <- function() { f(); tryCatch(f(), error = function(e) 0) }', {
		'function() stop("x")':                                     true,
		'function(e) 0':                                            false,
		'function() { f(); tryCatch(f(), error = function(e) 0) }': true
	});
	testEachException('a handler raising through a call throws in turn', 'f <- function() stop("x")\ng <- function() tryCatch(stop("y"), error = function(e) f())', {
		'function() stop("x")':                                    true,
		'function(e) f()':                                         true,
		'function() tryCatch(stop("y"), error = function(e) f())': true
	});
	testEachException('a handler for a block that cannot raise never runs', 'f <- function() stop("x")\ng <- function() tryCatch(0, error = function(e) f())', {
		'function() stop("x")':                            true,
		'function(e) f()':                                 true,
		'function() tryCatch(0, error = function(e) f())': false
	});

	/* a handler catches an error only when it is named for a class the error carries */
	testEachException('interrupt catches no error', 'f <- function() tryCatch(stop("q"), interrupt = function(e) 0)', {
		'function(e) 0':                                             false,
		'function() tryCatch(stop("q"), interrupt = function(e) 0)': true
	});
	testEachException('nor does warning', 'f <- function() tryCatch(stop("x"), warning = function(w) 0)', {
		'function(w) 0':                                           false,
		'function() tryCatch(stop("x"), warning = function(w) 0)': true
	});
	testEachException('nor a class of the caller\'s own', 'f <- function() tryCatch(stop("x"), myCondition = function(e) 0)', {
		'function(e) 0':                                               false,
		'function() tryCatch(stop("x"), myCondition = function(e) 0)': true
	});
	testEachException('finally never catches', 'f <- function() tryCatch(stop("x"), finally = print(1))', {
		'function() tryCatch(stop("x"), finally = print(1))': true
	});
	testEachException('condition catches everything', 'f <- function() tryCatch(stop("x"), condition = function(e) 0)', {
		'function(e) 0':                                             false,
		'function() tryCatch(stop("x"), condition = function(e) 0)': false
	});
	testEachException('so does the class stop raises', 'f <- function() tryCatch(stop("x"), simpleError = function(e) 0)', {
		'function(e) 0':                                               false,
		'function() tryCatch(stop("x"), simpleError = function(e) 0)': false
	});
	testEachException('withCallingHandlers hands the error on', 'f <- function() withCallingHandlers(stop("x"), error = function(e) 0)', {
		'function(e) 0':                                                    false,
		'function() withCallingHandlers(stop("x"), error = function(e) 0)': true
	});
	testEachException('a handler that rethrows throws', 'f <- function() tryCatch(stop("x"), error = function(e) stop("re"))', {
		'function(e) stop("re")':                                         true,
		'function() tryCatch(stop("x"), error = function(e) stop("re"))': true
	});
	testEachException('a callback of purrr that throws', 'th <- function(a) stop("x")\ng0 <- function(x) purrr::map(x, th)\ng1 <- function(x) purrr::map(.x = x, .f = th)\ng2 <- function(x) purrr::map(x, function(i) th(i))\ng3 <- function(x) purrr::walk2(x, x, th)\ng4 <- function(x) purrr::keep(x, th)\ng5 <- function(x) purrr::map(x, is.null)', {
		'function(a) stop("x")':                        true,
		'function(i) th(i)':                            true,
		'function(x) purrr::map(x, th)':                true,
		'function(x) purrr::map(.x = x, .f = th)':      true,
		'function(x) purrr::map(x, function(i) th(i))': true,
		'function(x) purrr::walk2(x, x, th)':           true,
		'function(x) purrr::keep(x, th)':               true,
		'function(x) purrr::map(x, is.null)':           false,
	});
	testEachException('a finally that throws throws', 'f <- function() tryCatch(1, finally = stop("f"))', {
		'function() tryCatch(1, finally = stop("f"))': true
	});
	/* every function checked by calling it in R 4.6 */
	describe('a raise nothing writes as a call', () => {
		const raises = (name: string, f: string, expected: boolean) => testExceptions(name, `f <- ${f}`, expected);
		raises('do.call', 'function() do.call(stop, list("a"))', true);
		raises('do.call by name', 'function() do.call("stop", list("a"))', true);
		raises('do.call with its arguments the other way round', 'function() do.call(args = list("a"), what = "stop")', true);
		raises('do.call of what raises nothing', 'function() do.call(sum, list(1))', false);
		raises('do.call, caught', 'function() try(do.call(stop, list("a")))', false);
		raises('a handler that raises', 'function() tryCatch(stop("a"), error = stop)', true);
		raises('one for a warning', 'function() tryCatch(warning("a"), warning = stop)', true);
		raises('a calling one', 'function() withCallingHandlers(warning("a"), warning = stop)', true);
		raises('one that runs for nothing', 'function() tryCatch(1, error = stop)', false);
		raises('one that does not raise', 'function() tryCatch(stop("a"), error = print)', false);
		raises('one that raises, caught around', 'function() try(tryCatch(stop("a"), error = stop))', false);
		raises('caught by rlang', 'function() rlang::try_fetch(stop("a"), error = function(e) 1)', false);
		raises('not caught by rlang', 'function() rlang::try_fetch(stop("a"), warning = function(e) 1)', true);
		raises('applied', 'function(x) sapply(x, stop)', true);
		raises('applied, caught', 'function(x) try(sapply(x, stop))', false);
		raises('applied by purrr', 'function(x) purrr::map(x, stop)', true);
		raises('folded', 'function(x) Reduce(stop, x)', true);
		raises('under another name', 'function() { h <- stop; h("a") }', true);
		raises('evaluated', 'function() eval(call("stop", "a"))', true);
		raises('only handed to a function that may do anything', 'function(g) g(1, stop)', false);
		raises('a function of its own by that name', 'function() { stop <- function(...) 1; do.call(stop, list("a")) }', false);
	});
	testExceptions('a function the program binds to the name raises nothing', 'stop <- function(...) 1\nf <- function() stop("a")', false);
	testExceptions('nor does it through do.call', 'stop <- function(...) 1\nf <- function() do.call(stop, list("a"))', false);
	testEachException('a wrapper named like what it wraps', 'abort <- function(m) rlang::abort(m)\nf <- function() abort("a")', {
		'function(m) rlang::abort(m)': true,
		'function() abort("a")':       true
	});
	testEachException('a block given by name is guarded as well', 'g <- function() stop("b")\nf <- function() tryCatch(expr = g(), error = function(e) 1)\nh <- function() tryCatch(1, finally = g())', {
		'function() stop("b")':                                   true,
		'function(e) 1':                                          false,
		'function() tryCatch(expr = g(), error = function(e) 1)': false,
		'function() tryCatch(1, finally = g())':                  true
	});
	testEachException('a method of an R6 class', 'A <- R6::R6Class("A", public = list(a = function() private$b(), c = function(x) sapply(x, self$a), d = function() self$e, f = function(self) self$a()),\n  private = list(b = function() stop("x")), active = list(e = function(v) stop("y")))', {
		'function() private$b()':        true,
		'function(x) sapply(x, self$a)': true,
		'function() self$e':             true,
		'function(self) self$a()':       false,
		'function() stop("x")':          true,
		'function(v) stop("y")':         true
	});
	describe('the callbacks of R', () => {
		testEachException('of packages', 'th <- function(a, ...) stop("x")\n'
			+ ['parallel::mcMap(th, x)', 'parallel::pvec(x, th)', 'parallel::mcMap(f = th, x)', 'future.apply::future_apply(x, 1, th)', 'furrr::future_map2(x, x, th)', 'purrr::detect(x, .f = th)', 'furrr::future_map2(x, th, sum)']
				.map((c, i) => `g${i} <- function(x) ${c}`).join('\n'), {
			'function(a, ...) stop("x")':                       true,
			'function(x) parallel::mcMap(th, x)':               true,
			'function(x) parallel::pvec(x, th)':                true,
			'function(x) parallel::mcMap(f = th, x)':           true,
			'function(x) future.apply::future_apply(x, 1, th)': true,
			'function(x) furrr::future_map2(x, x, th)':         true,
			'function(x) purrr::detect(x, .f = th)':            true,
			/* data, not a function to run */
			'function(x) furrr::future_map2(x, th, sum)':       false
		});
		testEachException('raising', 'th <- function(a, ...) stop("x")\n'
			+ ['optim(x, th)', 'optim(x, sum, th)', 'optimize(th, x)', 'uniroot(th, x)', 'integrate(th, 0, 1)', 'nlm(th, x)', 'nlminb(x, sum, th)', 'aggregate(x, x, th)', 'aggregate(y ~ g, data = x, th)',
				'by(x, x, th)', 'ave(x, FUN = th)', 'sweep(x, 1, 2, th)', 'eapply(x, th)', 'outer(x, x, th)', 'kronecker(x, x, th)', 'combn(x, 2, th)', 'callCC(th)', 'dendrapply(x, th)', 'ave(x, th)', 'optim(th, sum)', 'integrate(sum, th, 1)']
				.map((c, i) => `g${i} <- function(x) ${c}`).join('\n'), {
			'function(a, ...) stop("x")':                 true,
			'function(x) optim(x, th)':                   true,
			'function(x) optim(x, sum, th)':              true,
			'function(x) optimize(th, x)':                true,
			'function(x) uniroot(th, x)':                 true,
			'function(x) integrate(th, 0, 1)':            true,
			'function(x) nlm(th, x)':                     true,
			'function(x) nlminb(x, sum, th)':             true,
			'function(x) aggregate(x, x, th)':            true,
			'function(x) aggregate(y ~ g, data = x, th)': true,
			'function(x) by(x, x, th)':                   true,
			'function(x) ave(x, FUN = th)':               true,
			'function(x) sweep(x, 1, 2, th)':             true,
			'function(x) eapply(x, th)':                  true,
			'function(x) outer(x, x, th)':                true,
			'function(x) kronecker(x, x, th)':            true,
			'function(x) combn(x, 2, th)':                true,
			'function(x) callCC(th)':                     true,
			'function(x) dendrapply(x, th)':              true,
			/* data, not a function to run */
			'function(x) ave(x, th)':                     false,
			'function(x) optim(th, sum)':                 false,
			'function(x) integrate(sum, th, 1)':          false
		});
	});
}));
