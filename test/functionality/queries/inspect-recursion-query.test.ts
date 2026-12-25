import { assert, describe } from 'vitest';
import { withTreeSitter } from '../_helper/shell';
import { queryCase } from '../_helper/query';
import { type SlicingCriteria, SlicingCriterion } from '../../../src/slicing/criterion/parse';
import { VertexType } from '../../../src/dataflow/graph/vertex';
import { NodeId } from '../../../src/r-bridge/lang-4.x/ast/model/processing/node-id';

describe('Inspect Recursion Query', withTreeSitter(parser => {
	/**
	 * The query has to answer for every function definition the code writes, so we compare the whole map:
	 * the definitions named by `recursive` are the ones that may call themselves again, all others may not.
	 */
	function testRecursion(name: string, code: string, recursive: SlicingCriteria) {
		queryCase(parser, 'inspect-recursion', name, code, async({ result, idMap, analyzer }) => {
			const found = result.recursive;
			const expectedRecursive = new Set(SlicingCriterion.decodeAll(recursive, idMap).map(d => String(d.id)));

			const expected: Record<string, boolean> = {};
			for(const [id] of (await analyzer.dataflow()).graph.verticesOfType(VertexType.FunctionDefinition)) {
				if(NodeId.isWritten(id)) {
					expected[String(id)] = expectedRecursive.has(String(id));
				}
			}
			assert.isNotEmpty(Object.keys(expected), 'the query has to report every function definition');
			assert.deepStrictEqual(found, expected, JSON.stringify({ found, expected }));
		});
	}

	describe('recursion the query has to find', () => {
		testRecursion('a function calling itself', 'f <- function(n) if(n > 0) f(n - 1) else 0', ['1@function']);
		testRecursion('two functions calling each other', 'f <- function() g()\ng <- function() f()', ['1@function', '2@function']);
		testRecursion('a cycle of three', 'f <- function(n) g(n)\ng <- function(n) h(n)\nh <- function(n) f(n)', ['1@function', '2@function', '3@function']);
		testRecursion('a call through Recall', 'f <- function(n) if(n > 0) Recall(n - 1) else 0', ['1@function']);
		testRecursion('a call built by do.call', 'f <- function() do.call("f", list())', ['1@function']);
		testRecursion('a call handed to an applying built-in', 'f <- function(x) if(is.list(x)) lapply(x, f) else x', ['1@function']);
		testRecursion('a call through the native pipe', 'f <- function(n) if(n > 0) (n - 1) |> f() else 0', ['1@function']);
		testRecursion('a call within a deferred expression', 'f <- function(n) { on.exit(if(n > 0) f(n - 1)); n }', ['1@function']);
		testRecursion('a nested definition calling out and back in',
			'outer <- function(n) {\n  inner <- function(m) if(m > 0) outer(m - 1) else 0\n  inner(n)\n}',
			['1@function', '2@function']);
		describe('through a callback of purrr', () => {
			testRecursion('named', 'f <- function(x) if(is.list(x)) purrr::map(x, f) else x', ['1@function']);
			testRecursion('given by the name of the argument', 'f <- function(x) if(is.list(x)) purrr::map(.x = x, .f = f) else x', ['1@function']);
			testRecursion('in a closure', 'f <- function(x) purrr::map(x,\n  function(e) f(e))', ['1@function', '2@function']);
			testRecursion('in a formula', 'f <- function(x) purrr::map(x, .f = ~ f(.x))', ['1@function']);
			testRecursion('held by a variable', 'f <- function(x) {\n  g <- function(e) f(e)\n  purrr::walk(x, g)\n}', ['1@function', '2@function']);
			testRecursion('of a fold', 'f <- function(x) purrr::reduce(x, f)', ['1@function']);
		});
		describe('through what the arguments of an apply are bound to', () => {
			testRecursion('the data by name', 'f <- function(x) lapply(X = x, f, 3)', ['1@function']);
			testRecursion('the function abbreviated', 'f <- function(x) sapply(x, F = f)', ['1@function']);
			testRecursion('do.call the other way round', 'f <- function(x) do.call(args = list(x), what = "f")', ['1@function']);
			testRecursion('an optimizer', 'f <- function(x) if(x > 1) optim(x, f) else x', ['1@function']);
			testRecursion('its gradient, in a closure', 'f <- function(x) optim(x, sum,\n  function(y) f(y))', ['1@function', '2@function']);
			testRecursion('what only follows the function', 'g <- function(i, h) i\nf <- function(x) lapply(x, g, f)', []);
		});
		describe('through the instance of a class', () => {
			testRecursion('a method of R6', 'A <- R6::R6Class("A", public = list(\nrec = function(n) if(n > 0) self$rec(n - 1) else 0))', ['2@function']);
			testRecursion('by a computed access', 'A <- R6::R6Class("A", public = list(\nrec = function() self[["rec"]]()))', ['2@function']);
			testRecursion('a private one and back', 'A <- R6::R6Class("A", public = list(\na = function() private$b()), private = list(\nb = function() self$a()))', ['2@function', '3@function']);
			testRecursion('in a closure', 'A <- R6::R6Class("A", public = list(\na = function(x) lapply(x,\nfunction(i) self$a(i))))', ['2@function', '3@function']);
			testRecursion('handed over', 'A <- R6::R6Class("A", public = list(\na = function(x) lapply(x, self$a)))', ['2@function']);
			testRecursion('an active binding', 'A <- R6::R6Class("A", active = list(\na = function(v) self$a))', ['2@function']);
			testRecursion('the method of a subclass and super', 'A <- R6::R6Class("A", public = list(\nrun = function() self$step()))\nB <- R6::R6Class("B", inherit = A, public = list(\nstep = function() super$run()))', ['2@function', '4@function']);
			testRecursion('a reference class', 'A <- setRefClass("A", methods = list(\na = function(n) .self$a(n - 1),\nb = function(n) b(n - 1)))', ['2@function', '3@function']);
		});
		/* a definition shadowing a built-in of the same name is looked up when the body runs, not when it is written */
		testRecursion('a definition shadowing a built-in', 'c <- function(n) if(n > 0) c(n - 1) else 0', ['1@function']);
		testRecursion('two definitions shadowing built-ins calling each other', 'c <- function(n) rev(n)\nrev <- function(n) c(n)', ['1@function', '2@function']);
		//to be implemented later on: testRecursion('a function calls an alias of itself', 'f <- function(...) g\ng <- f\nf()', ['1@function']);
	});

	describe('what only looks like recursion', () => {
		describe('through the instance of a class', () => {
			testRecursion('the overridden method', 'A <- R6::R6Class("A", public = list(\na = function() 1))\nB <- R6::R6Class("B", inherit = A, public = list(\na = function() super$a()))', []);
			testRecursion('that of another class', 'A <- R6::R6Class("A", public = list(\na = function() 1))\nB <- R6::R6Class("B", public = list(\nb = function() self$a()))', []);
			testRecursion('another object of that name', 'A <- R6::R6Class("A", public = list(\na = function(self) self$a(),\nb = function() { self <- list(b = 1); self$b() }))', []);
			testRecursion('a method only read', 'A <- R6::R6Class("A", public = list(\na = function() self$a))', []);
			testRecursion('a function of the same name outside', 'a <- function() 1\nA <- R6::R6Class("A", public = list(\na = function() a()))', []);
			testRecursion('callSuper', 'A <- setRefClass("A", methods = list(\na = function() 1))\nB <- setRefClass("B", contains = "A", methods = list(\na = function() callSuper()))', []);
		});
		testRecursion('a wrapper named like what it wraps', 'abort <- function(m) rlang::abort(m)\nf <- function() abort("a")', []);
		testRecursion('a function calling something else', 'g <- function() 1\nf <- function() g()', []);
		testRecursion('an entry point outside the cycle', 'a <- function() b()\nb <- function() k()\nk <- function() d()\nd <- function() b()',
			['2@function', '3@function', '4@function']);
		testRecursion('a same-named definition of its own is another function', 'f <- function() { f <- function() 1; f() }', []);
		testRecursion('a dead branch', 'f <- function(n) if(FALSE) f(n) else n', []);
		testRecursion('a generic whose name a variable holds', 'g <- "f"\nf <- function(x) UseMethod(g)\nf.default <- function(x) 1\nf(1)', []);
		testRecursion('a definition rebound before it is ever called', 'f <- function(n) f(n - 1)\nf <- function(n) n', []);
		/* writing a closure is not calling it, no matter what its body names */
		testRecursion('a nested definition naming the function it is written in', 'f <- function(n) { g <- function(m) f(m); 42 }', []);
		testRecursion('a nested definition in a branch', 'f <- function(n) { if(n > 0) { k <- function() f(1) }; n }', []);
		testRecursion('a nested definition inside a container', 'f <- function(n) { lst <- list(function() f(1)); n }', []);
		testRecursion('a nested definition reaching a third function that comes back', 'a <- function() { z <- function() b(); 1 }\nb <- function() a()', []);
		testRecursion('a nested Recall binds to the definition it sits in',
			'f <- function(n) {\n  h <- function(m) Recall(m - 1)\n  h(n)\n}', ['2@function']);
	});
}));
