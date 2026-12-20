import { assert, describe, test } from 'vitest';
import { FlowrAnalyzerBuilder } from '../../../../src/project/flowr-analyzer-builder';
import { TreeSitterExecutor } from '../../../../src/r-bridge/lang-4.x/tree-sitter/tree-sitter-executor';
import { ConfiguredFlowrAnalyzerIncrementalDataflowHeuristicPlugin } from '../../../../src/project/plugins/incremental/incremental-dataflow/flowr-analyzer-incremental-dataflow-heuristic-plugin';
import type { FlowrAnalyzer } from '../../../../src/project/flowr-analyzer';
import { assertLikeFresh, request, inline } from './util';

type Files = Record<string, string>;
type Mode = 'build-true' | 'heuristic-plugin';

/** an incremental analyzer, `heuristic-plugin` additionally registers the configured heuristic and reuses the dataflow */
async function analyzerOf(mode: Mode, files: Files, requests: readonly string[]): Promise<FlowrAnalyzer> {
	const builder = new FlowrAnalyzerBuilder();
	if(mode === 'heuristic-plugin') {
		builder.registerPlugins(new ConfiguredFlowrAnalyzerIncrementalDataflowHeuristicPlugin());
	}
	const a = await builder.setParser(new TreeSitterExecutor())
		.configure('incremental.alwaysIncremental', true)
		.configure('incremental.dataflow.activated', true)
		.configure('incremental.dataflow.reuse', mode === 'heuristic-plugin')
		.build();
	a.addFile(...Object.entries(files).map(([p, c]) => inline(p, c)));
	a.addRequest(...requests.map(request));
	return a;
}

/**
 * Applies every step as a set of updated files, after each one (or once after all of them with `batch`) comparing
 * the analyzer to a fresh one given the state so far.
 */
async function runSteps(mode: Mode, files: Files, requests: readonly string[], steps: readonly Files[], batch: boolean): Promise<void> {
	const a = await analyzerOf(mode, files, requests);
	let state: Files = { ...files };
	await assertLikeFresh(a, state, requests);
	for(const step of steps) {
		state = { ...state, ...step };
		for(const [p, c] of Object.entries(step)) {
			a.updateFile(p, c);
		}
		if(!batch) {
			await assertLikeFresh(a, state, requests);
		}
	}
	if(batch) {
		await assertLikeFresh(a, state, requests);
	}
}

const base = 'x <- 1\nf <- function(a) a + x\ny <- f(2)';

interface Scenario {
	readonly name:     string;
	readonly files:    Files;
	readonly requests: readonly string[];
	readonly steps:    readonly Files[];
}

const scenarios: readonly Scenario[] = [
	{
		name:     'functions',
		files:    { 'a.R': base },
		requests: ['a.R'],
		steps:    [
			{ 'a.R': base + '\nz <- y + 1' },
			{ 'a.R': 'x <- 5\n' + base + '\nz <- y + 1' },
			{ 'a.R': 'x <- 5\nf <- function(a) a * x\ny <- f(2)\nz <- y + 1' },
			{ 'a.R': 'x <- 5\n# note\nf <- function(a) a * x\ny <- f(2)\nz <- y + 1' },
			{ 'a.R': 'x <- 5\ny <- f(2)' },
			{ 'a.R': base }
		]
	},
	{
		name:     'closures',
		files:    { 'a.R': 'mk <- function(n) { function(i) i + n }\nadd2 <- mk(2)\nr <- add2(3)' },
		requests: ['a.R'],
		steps:    [
			{ 'a.R': 'mk <- function(n) { function(i) i * n }\nadd2 <- mk(2)\nr <- add2(3)' },
			{ 'a.R': 'mk <- function(n) { function(i) i * n }\nadd2 <- mk(2)\nr <- add2(3)\nr2 <- add2(4)' },
			{ 'a.R': 'n <- 10\nmk <- function(n) { function(i) i * n }\nadd2 <- mk(2)\nr <- add2(3)\nr2 <- add2(4)' },
			{ 'a.R': 'mk <- function(n) { function(i) i + n }\nadd2 <- mk(2)\nr <- add2(3)' }
		]
	},
	{
		name:     's3-methods',
		files:    { 'a.R': 'print.foo <- function(x, ...) cat("foo")\nobj <- structure(1, class = "foo")\nprint(obj)' },
		requests: ['a.R'],
		steps:    [
			{ 'a.R': 'format.foo <- function(x, ...) "f"\nobj <- structure(1, class = "foo")\nprint(obj)' },
			{ 'a.R': 'format.foo <- function(x, ...) "f"\nobj <- structure(1, class = "foo")\nprint(obj)\nformat(obj)' },
			{ 'a.R': 'format.foo <- function(x, ...) "f"\nobj <- structure(1, class = "bar")\nprint(obj)\nformat(obj)' },
			{ 'a.R': 'print.foo <- function(x, ...) cat("foo")\nobj <- structure(1, class = "foo")\nprint(obj)' }
		]
	},
	{
		name:     'library',
		files:    { 'a.R': 'library(stats)\ny <- median(c(1,2))' },
		requests: ['a.R'],
		steps:    [
			{ 'a.R': 'library(utils)\ny <- median(c(1,2))' },
			{ 'a.R': 'y <- median(c(1,2))\nlibrary(stats)' },
			{ 'a.R': 'library(stats)\nlibrary(tools)\ny <- median(c(1,2))' },
			{ 'a.R': 'library(stats)\ny <- median(c(1,2))' }
		]
	},
	{
		name:     'super-assignment',
		files:    { 'a.R': 'f <- function() { cnt <<- 1 }\nf()\nout <- cnt' },
		requests: ['a.R'],
		steps:    [
			{ 'a.R': 'cnt <- 0\nf <- function() { cnt <<- 1 }\nf()\nout <- cnt' },
			{ 'a.R': 'cnt <- 0\nf <- function() { cnt <- 1 }\nf()\nout <- cnt' },
			{ 'a.R': 'cnt <- 0\nf <- function() { cnt <- 1 }\nf()\nout <- cnt\ng <- function() cnt <<- 2\ng()' },
			{ 'a.R': 'f <- function() { cnt <<- 1 }\nf()\nout <- cnt' }
		]
	},
	{
		name:     'on-exit',
		files:    { 'a.R': 'g <- function() {\n  on.exit(cat("bye"))\n  x <- 1\n  x\n}\nres <- g()' },
		requests: ['a.R'],
		steps:    [
			{ 'a.R': 'g <- function() {\n  on.exit(x <- 2)\n  x <- 1\n  x\n}\nres <- g()' },
			{ 'a.R': 'g <- function() {\n  x <- 1\n  on.exit(cat("bye"))\n  x\n}\nres <- g()' },
			{ 'a.R': 'g <- function() {\n  x <- 1\n  on.exit(cat("bye"))\n  x\n}\nres <- g()\nh <- function() on.exit(print(1))\nh()' },
			{ 'a.R': 'g <- function() {\n  on.exit(cat("bye"))\n  x <- 1\n  x\n}\nres <- g()' }
		]
	},
	{
		name:     'several-files',
		files:    { 'a.R': 'source("b.R")\nprint(v)', 'b.R': 'v <- 1', 'c.R': 'w <- v + 1' },
		requests: ['a.R', 'c.R'],
		steps:    [
			{ 'b.R': 'v <- 2' },
			{ 'a.R': 'source("b.R")\nprint(v)\nu <- w' },
			{ 'b.R': '# nothing\nv <- 2' },
			{ 'c.R': 'w <- 3' },
			{ 'd.R': 'v <- 9' },
			{ 'b.R': 'v <- 1' }
		]
	},
	{
		name:     'several-files-requested-order',
		files:    { 'a.R': 'f <- function() v\nprint(f())', 'b.R': 'v <- 1\nsource("a.R")' },
		requests: ['b.R', 'a.R'],
		steps:    [
			{ 'a.R': 'f <- function() v * 2\nprint(f())' },
			{ 'b.R': 'v <- 3\nsource("a.R")' },
			{ 'b.R': 'source("a.R")\nv <- 3' },
			{ 'a.R': 'f <- function() v * 2\nprint(f())\nq <- 1' }
		]
	},
	{
		name:     'long-file',
		files:    { 'a.R': 'v1 <- 1\nv2 <- 2\nv3 <- 3\nv4 <- 4\nv5 <- 5\nv6 <- 6\nv7 <- 7\nv8 <- 8\nv9 <- 9\nv10 <- 10\nv11 <- 11\nv12 <- 12\nfun <- function(a) a + v12\nres <- fun(v1)' },
		requests: ['a.R'],
		steps:    [
			{ 'a.R': 'v1 <- 1\nv2 <- 2\nv3 <- 3\nv4 <- 4\nv5 <- 5\nv6 <- 6\nv7 <- 7\nv8 <- 8\nv9 <- 9\nv10 <- 10\nv11 <- 11\nv12 <- 12\nfun <- function(a) a + v12\nres <- fun(v1)\nlast <- res + 1' },
			{ 'a.R': 'v1 <- 1\nv2 <- 2\nv3 <- 3\nv4 <- 4\nv5 <- 5\nv6 <- 6\nv7 <- 70\nv8 <- 8\nv9 <- 9\nv10 <- 10\nv11 <- 11\nv12 <- 12\nfun <- function(a) a + v12\nres <- fun(v1)\nlast <- res + 1' },
			{ 'a.R': 'v1 <- 1\nv2 <- 2\nv3 <- 3\nv4 <- 4\nv5 <- 5\nv6 <- 6\nv7 <- 70\nv8 <- 8\nv9 <- 9\nv10 <- 10\nv11 <- 11\nv12 <- 12\nfun <- function(a) a + v12\nres <- fun(v1)\nlast <- res + 1\n# tail' },
			{ 'a.R': 'v0 <- 0\nv1 <- 1\nv2 <- 2\nv3 <- 3\nv4 <- 4\nv5 <- 5\nv6 <- 6\nv7 <- 70\nv8 <- 8\nv9 <- 9\nv10 <- 10\nv11 <- 11\nv12 <- 12\nfun <- function(a) a + v12\nres <- fun(v1)\nlast <- res + 1\n# tail' },
			{ 'a.R': 'v1 <- 1\nv2 <- 2\nv3 <- 3\nv4 <- 4\nv5 <- 5\nv6 <- 6\nv7 <- 7\nv8 <- 8\nv9 <- 9\nv10 <- 10\nv11 <- 11\nv12 <- 12\nfun <- function(a) a + v12\nres <- fun(v1)' }
		]
	}
];

const modes: readonly Mode[] = ['build-true', 'heuristic-plugin'];

describe('resume: incremental dataflow against a fresh analyzer', () => {
	test('the heuristic plugin resumes after an append to a long file', async() => {
		const a = await analyzerOf('heuristic-plugin', scenarios[scenarios.length - 1].files, ['a.R']);
		await a.dataflow();
		a.updateFile('a.R', scenarios[scenarios.length - 1].files['a.R'] + '\nlast <- res + 1');
		await a.dataflow();
		assert.isTrue(a.inspectContext().inc.getLastAppliedIncrementalUpdate()?.applied, 'expected an applied incremental update');
	});
	for(const mode of modes) {
		for(const s of scenarios) {
			test(`${s.name} after each update (${mode})`, async() => {
				await runSteps(mode, s.files, s.requests, s.steps, false);
			});
			test(`${s.name} after all updates at once (${mode})`, async() => {
				await runSteps(mode, s.files, s.requests, s.steps, true);
			});
		}
	}
});
