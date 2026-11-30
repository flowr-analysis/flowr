import { assert, describe, test } from 'vitest';
import { withTreeSitter } from '../../_helper/shell';
import { analyze } from '../../_helper/analyzer';
import { CertainWarnings } from '../../../../src/dataflow/fn/certain-warnings';
import { Resolve } from '../../../../src/dataflow/environments/resolve-helper';
import { notANumber, RWarnings, warnsFor } from '../../../../src/dataflow/environments/default-builtin-config/warnings';

/*
 * Every expectation was checked with R 4.6 (`withCallingHandlers(expr, warning = ...)`): a top-level expression marked
 * `W` warns whenever it runs. One marked `-` may or may not warn; what matters is that it is never reported as sure.
 */
describe('Calls that surely warn', withTreeSitter(parser => {
	/** whether each top-level expression of the code surely warns, `W` if so and `-` otherwise */
	async function marks(code: string): Promise<string> {
		const analyzer = await analyze(parser, code);
		const ast = await analyzer.normalize();
		const { graph } = await analyzer.dataflow();
		const info = { graph, idMap: ast.idMap, ctx: analyzer.inspectContext(), resolve: Resolve.info(graph, analyzer.inspectContext()) };
		return ast.ast.files[0].root.children.map(e => CertainWarnings.sites(e.info.id, info).length > 0 ? 'W' : '-').join('');
	}
	const cases: readonly (readonly [string, string])[] = [
		['as.numeric("a")', 'W'],
		['x <- as.numeric("a")', 'W'],
		['as.numeric("1")', '-'],
		['as.numeric("")', '-'],
		['as.integer(3e9)', 'W'],
		['as.integer("2.7")', '-'],
		['log(-1)', 'W'],
		['log(0)', '-'],
		['sqrt(c(1, -1))', 'W'],
		['acos(2)', 'W'],
		['gamma(0)', 'W'],
		['factorial(0)', '-'],
		['mean("a")', 'W'],
		['max()', 'W'],
		['max(1, 2)', '-'],
		['warning("w")', 'W'],
		['print(log(-1))', 'W'],
		['invisible(as.numeric("a"))', 'W'],
		['v <- "a"; as.numeric(v)', '-W'],
		['x <- c(1, -1); sqrt(x)', '-W'],
		/* handlers and constructs that catch or muffle the warning */
		['suppressWarnings(as.numeric("a"))', '-'],
		['tryCatch(as.numeric("a"), warning = function(w) 1)', '-'],
		['try(log(-1))', '-'],
		['withCallingHandlers(log(-1), warning = function(w) invokeRestart("muffleWarning"))', '-'],
		/* code that may not run */
		['if (u) sqrt(-1)', '-'],
		['for (i in seq_len(n)) log(-1)', '-'],
		['quote(log(-1))', '-'],
		['f <- function() log(-1)', '-'],
		['f <- function(x) 1; f(as.numeric("a"))', '--'],
		['sapply(1, function(i) log(-1))', '-'],
		/* functions of the program */
		['f <- function() as.numeric("a"); f()', '-W'],
		['g <- function() warning("x"); h <- function() g(); h()', '--W'],
		['f <- function() { return(1); warning("x") }; f()', '--'],
		['f <- function(v) if (v) warning("x"); f(TRUE)', '--'],
		['log <- function(x) 1; log(-1)', '--'],
		/* the cells of a notebook run in any order, so what the code binds anywhere may come first */
		['log(-1); log <- function(x) 1', '--'],
		['mean("a"); mean.character <- function(x, ...) 1', '--'],
		['as.numeric(s); s <- "a"; s <- "1"', '---'],
		['setGeneric("mean"); mean("a")', '--'],
		['library(otel); log(-1)', '--'],
		['lapply("otel", library, character.only = TRUE); log(-1)', '--'],
		['do.call("assign", list("log", function(x) 1)); log(-1)', '--'],
		['as.complex("1+2i")', '-'],
		/* `rm(x)` warns only where `x` is not bound, which the code before tells */
		['rm(x)', '-']
	];
	for(const [code, expected] of cases) {
		test(`${code}: ${expected}`, async() => {
			assert.strictEqual(await marks(code), expected);
		});
	}
	test('the names rm removes, which warn where they are not bound', async() => {
		const analyzer = await analyze(parser, 'rm(x, "y"); suppressWarnings(rm(z)); rm(w, envir = e)');
		const ast = await analyzer.normalize();
		const { graph } = await analyzer.dataflow();
		const info = { graph, idMap: ast.idMap, ctx: analyzer.inspectContext(), resolve: Resolve.info(graph, analyzer.inspectContext()) };
		assert.deepStrictEqual(ast.ast.files[0].root.children.map(e => CertainWarnings.removals(e.info.id, info).map(r => r.names)), [[['x', 'y']], [], []]);
	});
}));

describe('The warnings R gives for the values of arguments', () => {
	/* checked with R 4.6: `as.numeric(s)` warns for the strings marked true */
	const coercions: readonly (readonly [string, boolean])[] = [
		['a', true], ['', false], [' 3 ', false], ['1e5', false], ['0x1A', false], ['Inf', false], ['inf', false], ['Infinity', false],
		['-inf', false], ['nan', false], ['NaN', false], ['1.5e-3', false], ['0x1p3', false], ['1L', true], ['1,5', true], ['TRUE', true],
		['1d5', true], ['.', true], ['+', true], ['1e', true], ['1p3', true], ['1_000', true], ['  ', false], ['1+2i', true], ['NA', false]
	];
	for(const [str, warns] of coercions) {
		test(`as.numeric(${JSON.stringify(str)}) ${warns ? 'warns' : 'is not sure to warn'}`, () => {
			assert.strictEqual(notANumber(str), warns);
		});
	}
	test('the bounds of the functions with poles and domains', () => {
		assert.isTrue(warnsFor(RWarnings['log'][0], -1));
		assert.isFalse(warnsFor(RWarnings['log'][0], 0));
		assert.isTrue(warnsFor(RWarnings['log1p'][0], -2));
		assert.isFalse(warnsFor(RWarnings['log1p'][0], -1));
		assert.isTrue(warnsFor(RWarnings['gamma'][0], 0));
		assert.isFalse(warnsFor(RWarnings['gamma'][0], -0.5));
		assert.isTrue(warnsFor(RWarnings['factorial'][0], -1));
		assert.isFalse(warnsFor(RWarnings['factorial'][0], 0));
		assert.isFalse(warnsFor(RWarnings['sqrt'][0], Number.NaN));
		assert.isFalse(warnsFor(RWarnings['mean'][0], 1));
		assert.isUndefined(RWarnings['as.complex']);
	});
});
