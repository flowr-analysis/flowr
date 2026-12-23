import { assert, describe, test } from 'vitest';
import { assertLinter, controlledSigDb, assertLintedLines, assertLinterFields } from '../_helper/linter';
import { withTreeSitter } from '../_helper/shell';
import { LintingResultCertainty, LintingResults } from '../../../src/linter/linter-format';
import { FlowrAnalyzerBuilder } from '../../../src/project/flowr-analyzer-builder';
import { executeLintingRule } from '../../../src/linter/linter-executor';
import type { BuiltInDefinitions } from '../../../src/dataflow/environments/built-in-config';
import { BuiltInProcName } from '../../../src/dataflow/environments/built-in-proc-name';
import { ArgProp, SemanticCallTag } from '../../../src/dataflow/environments/built-in-props';
import { Identifier } from '../../../src/dataflow/environments/identifier';
import { decorateLabelContext, label } from '../_helper/label';
import { analyze } from '../_helper/analyzer';

describe('flowR linter', withTreeSitter(parser => {
	describe('R3 seeded randomness', () => {
		describe('simple', () => {
			assertLinter('none', parser, 'cat("hello")', 'seeded-randomness', [], { consumerCalls: 0, callsWithFunctionProducers: 0, callsWithAssignmentProducers: 0, callsWithNonConstantProducers: 0, callsWithOtherBranchProducers: 0 });
			assertLinter('no producer', parser, 'runif(1)', 'seeded-randomness',
				[{ loc: [1, 1, 1, 8], function: 'runif', certainty: LintingResultCertainty.Certain }], { consumerCalls: 1, callsWithFunctionProducers: 0, callsWithAssignmentProducers: 0, callsWithNonConstantProducers: 0, callsWithOtherBranchProducers: 0 });
			assertLinter('with_seed seeds its code', parser, 'withr::with_seed(1, runif(1))', 'seeded-randomness', [], { consumerCalls: 1, callsWithFunctionProducers: 1, callsWithAssignmentProducers: 0, callsWithNonConstantProducers: 0, callsWithOtherBranchProducers: 0 });
			assertLinter('with_seed restores the state', parser, 'withr::with_seed(1, 1)\nrunif(1)', 'seeded-randomness',
				[{ loc: [2, 1, 2, 8], function: 'runif', certainty: LintingResultCertainty.Certain }]);
			assertLinter('with_seed does not seed a draw after it', parser, 'withr::with_seed(1, runif(1))\nrunif(1)', 'seeded-randomness',
				[{ loc: [2, 1, 2, 8], function: 'runif', certainty: LintingResultCertainty.Certain }]);
			assertLinter('with_seed keeps an earlier seed for a draw after it', parser, 'set.seed(1)\nwithr::with_seed(2, runif(1))\nrunif(1)', 'seeded-randomness', []);
			/* each draw is reached both with and without the one before it, so there are 2^30 ways back to the seed */
			assertLinter('a seed behind many conditional draws', parser, `set.seed(1)\n${'if(u) runif(1)\n'.repeat(30)}runif(1)`, 'seeded-randomness', []);
			assertLinter('a namespaced draw', parser, 'stats::runif(1)', 'seeded-randomness',
				[{ loc: [1, 1, 1, 15], function: 'stats::runif', certainty: LintingResultCertainty.Certain }]);
			assertLinter('no consumer', parser, 'set.seed(17)', 'seeded-randomness', [], { consumerCalls: 0, callsWithFunctionProducers: 0, callsWithAssignmentProducers: 0, callsWithNonConstantProducers: 0, callsWithOtherBranchProducers: 0 });
			assertLinter('both', parser, 'set.seed(17)\nrunif(1)', 'seeded-randomness', [], { consumerCalls: 1, callsWithFunctionProducers: 1, callsWithAssignmentProducers: 0, callsWithNonConstantProducers: 0, callsWithOtherBranchProducers: 0 });
			assertLinter('after', parser, 'runif(1)\nset.seed(17)', 'seeded-randomness',
				[{ loc: [1, 1, 1, 8], function: 'runif', certainty: LintingResultCertainty.Certain }], { consumerCalls: 1, callsWithFunctionProducers: 0, callsWithAssignmentProducers: 0, callsWithNonConstantProducers: 0, callsWithOtherBranchProducers: 0 });

			assertLinter('multiple seeds', parser, 'set.seed(1);\nset.seed(2);\nrunif(1);', 'seeded-randomness', [], { consumerCalls: 1, callsWithFunctionProducers: 1, callsWithAssignmentProducers: 0, callsWithNonConstantProducers: 0, callsWithOtherBranchProducers: 0 });
			assertLinter('multiple consumers', parser, 'set.seed(1);\nset.seed(2);\nrunif(1);\nrunif(1);', 'seeded-randomness', [], { consumerCalls: 2, callsWithFunctionProducers: 2, callsWithAssignmentProducers: 0, callsWithNonConstantProducers: 0, callsWithOtherBranchProducers: 0 });
		});

		describe('a consumer resolved via a loaded package is still flagged', () => {
			// regression: the loaded-package export must still count as a built-in call target
			assertLinter('with a (controlled) package database', parser, 'library(stats)\nrunif(1)', 'seeded-randomness',
				[{ loc: [2, 1, 2, 8], function: 'runif', certainty: LintingResultCertainty.Certain }],
				{ consumerCalls: 1, callsWithFunctionProducers: 0, callsWithAssignmentProducers: 0, callsWithNonConstantProducers: 0, callsWithOtherBranchProducers: 0 },
				{ sigDb: controlledSigDb('stats', ['runif']) });
			assertLinter('without any package database', parser, 'library(stats)\nrunif(1)', 'seeded-randomness',
				[{ loc: [2, 1, 2, 8], function: 'runif', certainty: LintingResultCertainty.Certain }],
				{ consumerCalls: 1, callsWithFunctionProducers: 0, callsWithAssignmentProducers: 0, callsWithNonConstantProducers: 0, callsWithOtherBranchProducers: 0 },
				{ sigDb: false });
		});

		describe('loops', () => {
			assertLinter('invalid', parser, 'for(i in 1:10) { runif(1); }', 'seeded-randomness',
				[{ loc: [1, 18, 1, 25], function: 'runif', certainty: LintingResultCertainty.Certain }]);
			assertLinter('valid', parser, 'for(i in 1:10) { set.seed(17); runif(1); }', 'seeded-randomness', [], { consumerCalls: 1, callsWithFunctionProducers: 1, callsWithAssignmentProducers: 0, callsWithNonConstantProducers: 0, callsWithOtherBranchProducers: 0 });
		});

		describe('conditions', () => {
			assertLinter('both false', parser, 'if(FALSE) { set.seed(17); \nrunif(1); }', 'seeded-randomness', [], { consumerCalls: 0, callsWithFunctionProducers: 0, callsWithAssignmentProducers: 0, callsWithNonConstantProducers: 0, callsWithOtherBranchProducers: 0 });
			assertLinter('both true', parser, 'if(TRUE) { set.seed(17); \nrunif(1); }', 'seeded-randomness', [], { consumerCalls: 1, callsWithFunctionProducers: 1, callsWithAssignmentProducers: 0, callsWithNonConstantProducers: 0, callsWithOtherBranchProducers: 0 });
			assertLinter('false', parser, 'if(FALSE) { set.seed(17); }\nrunif(1);', 'seeded-randomness',
				[{ loc: [2, 1, 2, 8], function: 'runif', certainty: LintingResultCertainty.Certain }], { consumerCalls: 1, callsWithFunctionProducers: 0, callsWithAssignmentProducers: 0, callsWithNonConstantProducers: 0, callsWithOtherBranchProducers: 0 });
			assertLinter('true', parser, 'if(TRUE) { set.seed(17); }\nrunif(1);', 'seeded-randomness', [], { consumerCalls: 1, callsWithFunctionProducers: 1, callsWithAssignmentProducers: 0, callsWithNonConstantProducers: 0, callsWithOtherBranchProducers: 0 });
			assertLinter('unclear', parser, 'if(u) { set.seed(17); }\nrunif(1);', 'seeded-randomness',
				[{ loc: [2, 1, 2, 8], function: 'runif', certainty: LintingResultCertainty.Uncertain }], { consumerCalls: 1, callsWithFunctionProducers: 1, callsWithAssignmentProducers: 0, callsWithNonConstantProducers: 0, callsWithOtherBranchProducers: 1 });
			assertLinter('unclear', parser, 'if(u) {} else { set.seed(17); }\nrunif(1);', 'seeded-randomness',
				[{ loc: [2, 1, 2, 8], function: 'runif', certainty: LintingResultCertainty.Uncertain }], { consumerCalls: 1, callsWithFunctionProducers: 1, callsWithAssignmentProducers: 0, callsWithNonConstantProducers: 0, callsWithOtherBranchProducers: 1 });
			assertLinter('unclear after definite seed', parser, 'set.seed(17); if(u) { set.seed(17); }\nrunif(1);', 'seeded-randomness', [], { consumerCalls: 1, callsWithFunctionProducers: 2, callsWithAssignmentProducers: 0, callsWithNonConstantProducers: 0, callsWithOtherBranchProducers: 0 });
			assertLinter('exhaustive', parser, 'if(u) { set.seed(17); } else { set.seed(18); }\nrunif(1);', 'seeded-randomness', [], { consumerCalls: 1, callsWithFunctionProducers: 2, callsWithAssignmentProducers: 0, callsWithNonConstantProducers: 0, callsWithOtherBranchProducers: 0 });
			assertLinter('reversed', parser, 'set.seed(17);\nif(u) { runif(1) }', 'seeded-randomness', [], { consumerCalls: 1, callsWithFunctionProducers: 1, callsWithAssignmentProducers: 0, callsWithNonConstantProducers: 0, callsWithOtherBranchProducers: 0 });
			assertLinter('separate', parser, 'if (u) { set.seed(17) }; if (u) { runif(1) }', 'seeded-randomness',
				[{ loc: [1, 35, 1, 42], function: 'runif', certainty: LintingResultCertainty.Uncertain }], { consumerCalls: 1, callsWithFunctionProducers: 1, callsWithAssignmentProducers: 0, callsWithNonConstantProducers: 0, callsWithOtherBranchProducers: 1 });
			assertLinter('nested true', parser, 'if(TRUE) { if(TRUE) { set.seed(17); }\nrunif(1); }', 'seeded-randomness', [], { consumerCalls: 1, callsWithFunctionProducers: 1, callsWithAssignmentProducers: 0, callsWithNonConstantProducers: 0, callsWithOtherBranchProducers: 0 });
			assertLinter('nested producer false', parser, 'if(TRUE) { if(FALSE) { set.seed(17); }\nrunif(1); }', 'seeded-randomness',
				[{ loc: [2, 1, 2, 8], function: 'runif', certainty: LintingResultCertainty.Certain }], { consumerCalls: 1, callsWithFunctionProducers: 0, callsWithAssignmentProducers: 0, callsWithNonConstantProducers: 0, callsWithOtherBranchProducers: 0 });
			assertLinter('nested consumer', parser, 'if(a) {set.seed(17); if(b) { runif(1); } }', 'seeded-randomness', [], { consumerCalls: 1, callsWithFunctionProducers: 1, callsWithAssignmentProducers: 0, callsWithNonConstantProducers: 0, callsWithOtherBranchProducers: 0 });
		});

		describe('seed assignment', () => {
			assertLinter('set .Random.seed', parser, '.Random.seed <- 17\nrunif(1)', 'seeded-randomness', [],
				{ consumerCalls: 1, callsWithAssignmentProducers: 1, callsWithFunctionProducers: 0, callsWithNonConstantProducers: 0, callsWithOtherBranchProducers: 0 });
			assertLinter('set .Random.seed in backticks', parser, '`.Random.seed` <- 17\nrunif(1)', 'seeded-randomness', [],
				{ consumerCalls: 1, callsWithAssignmentProducers: 1, callsWithFunctionProducers: 0, callsWithNonConstantProducers: 0, callsWithOtherBranchProducers: 0 });
			assertLinter('a named seed', parser, 'set.seed(kind = "default", seed = 42)\nrunif(1)', 'seeded-randomness', [],
				{ consumerCalls: 1, callsWithFunctionProducers: 1, callsWithAssignmentProducers: 0, callsWithNonConstantProducers: 0, callsWithOtherBranchProducers: 0 });
			assertLinter('assign .Random.seed by name', parser, 'assign(value = 17, x = ".Random.seed")\nrunif(1)', 'seeded-randomness', [],
				{ consumerCalls: 1, callsWithAssignmentProducers: 1, callsWithFunctionProducers: 0, callsWithNonConstantProducers: 0, callsWithOtherBranchProducers: 0 });
			assertLinter('set .Random.seed with assignment inbetween', parser, '.Random.seed <- 17\nx <- 7 \nrunif(1)', 'seeded-randomness', [],
				{ consumerCalls: 1, callsWithAssignmentProducers: 1, callsWithFunctionProducers: 0, callsWithNonConstantProducers: 0, callsWithOtherBranchProducers: 0 });
			assertLinter('set .Random.seed reverse', parser, '17 -> .Random.seed\nrunif(1)', 'seeded-randomness', [],
				{ consumerCalls: 1, callsWithAssignmentProducers: 1, callsWithFunctionProducers: 0, callsWithNonConstantProducers: 0, callsWithOtherBranchProducers: 0 });
			assertLinter('set .Random.seed override <-', parser, '`<-`<-function(){}\n.Random.seed <- 17\nrunif(1)', 'seeded-randomness',
				[{ loc: [3, 1, 3, 8], function: 'runif', certainty: LintingResultCertainty.Certain }],
				{ consumerCalls: 1, callsWithAssignmentProducers: 0, callsWithFunctionProducers: 0, callsWithNonConstantProducers: 0, callsWithOtherBranchProducers: 0 });
		});

		assertLinter('seed a local folds to', parser, 'num<-1 + 7;\nset.seed(num);\nrunif(1);', 'seeded-randomness', [],
			{ consumerCalls: 1, callsWithFunctionProducers: 1, callsWithAssignmentProducers: 0, callsWithNonConstantProducers: 0, callsWithOtherBranchProducers: 0 });
		assertLinter('non-constant seed', parser, 'num<-as.numeric(Sys.time());\nset.seed(num);\nrunif(1);', 'seeded-randomness', [
			{ loc: [3, 1, 3, 8], function: 'runif', certainty: LintingResultCertainty.Certain }
		], { consumerCalls: 1, callsWithFunctionProducers: 0, callsWithAssignmentProducers: 0, callsWithNonConstantProducers: 1, callsWithOtherBranchProducers: 0 });
		assertLinter('random seed', parser, 'set.seed(runif(1));\nrunif(1);', 'seeded-randomness', [
			{ loc: [1, 10, 1, 17], function: 'runif', certainty: LintingResultCertainty.Certain },
			{ loc: [2, 1, 2, 8], function: 'runif', certainty: LintingResultCertainty.Certain }
			/* the `runif` inside the seed runs before the seed is set, so only the one after it has a producer */
		], { consumerCalls: 2, callsWithFunctionProducers: 0, callsWithAssignmentProducers: 0, callsWithNonConstantProducers: 1, callsWithOtherBranchProducers: 0 });

		assertLinter('custom set.seed', parser, 'set.seed <- function(x) {}\nset.seed(17)\nrunif(1)', 'seeded-randomness',
			[{ loc: [3, 1, 3, 8], function: 'runif', certainty: LintingResultCertainty.Certain }], { consumerCalls: 1, callsWithFunctionProducers: 0, callsWithAssignmentProducers: 0, callsWithNonConstantProducers: 0, callsWithOtherBranchProducers: 0 });

		describe('the generator state flows through the dataflow', () => {
			assertLinter('draws pass the seed on', parser, 'set.seed(1)\nrunif(1)\nrnorm(1)', 'seeded-randomness', [], { consumerCalls: 2, callsWithFunctionProducers: 2, callsWithAssignmentProducers: 0, callsWithNonConstantProducers: 0, callsWithOtherBranchProducers: 0 });
			assertLinter('a draw before a conditional seed stays unseeded', parser, 'runif(1)\nif(u) set.seed(1)\nrnorm(1)', 'seeded-randomness', [
				{ loc: [1, 1, 1, 8], function: 'runif', certainty: LintingResultCertainty.Certain },
				{ loc: [3, 1, 3, 8], function: 'rnorm', certainty: LintingResultCertainty.Uncertain }
			]);
			assertLinter('a draw within a function the program calls after seeding', parser, 'f <- function() runif(1)\nset.seed(1)\nf()', 'seeded-randomness', []);
			assertLinter('a seed at the end of a loop body does not cover the first iteration', parser, 'for(i in 1:3) {\n  runif(1)\n  set.seed(1)\n}', 'seeded-randomness', [
				{ loc: [2, 3, 2, 10], function: 'runif', certainty: LintingResultCertainty.Uncertain }
			]);
			assertLinter('a seed before a loop covers every iteration', parser, 'set.seed(1)\nfor(i in 1:3) {\n  runif(1)\n}', 'seeded-randomness', []);
			assertLinter('a draw in a closure handed to sapply after seeding', parser, 'set.seed(1)\nsapply(1:3, function(i) runif(1))\nrnorm(1)', 'seeded-randomness', []);
			assertLinter('a draw in a recursive function the program calls after seeding', parser, 'f <- function(n) if(n > 0) { runif(1); f(n - 1) }\nset.seed(1)\nf(3)\nrnorm(1)', 'seeded-randomness', []);
			assertLinter('a draw in a function called before seeding', parser, 'f <- function() runif(1)\nf()\nset.seed(1)\nrnorm(1)', 'seeded-randomness', [
				{ loc: [1, 17, 1, 24], function: 'runif', certainty: LintingResultCertainty.Uncertain }
			]);
			assertLinter('a seed in a closure handed to a user function', parser, 'g <- function(f) f()\ng(function() set.seed(1))\nrunif(1)', 'seeded-randomness', []);
			assertLinter('a seed in a closure handed down twice', parser, 'g <- function(f) f()\nk <- function(f) g(f)\nk(function() set.seed(1))\nrunif(1)', 'seeded-randomness', []);
			/* the closure is only called on some paths, so the draw may see the initial state */
			assertLinter('a seed in a closure the receiver may not call', parser, 'g <- function(f) if(runif(1) > 0.5) f()\ng(function() set.seed(1))\nrnorm(1)', 'seeded-randomness', [
				{ loc: [1, 21, 1, 28], function: 'runif', certainty: LintingResultCertainty.Uncertain },
				{ loc: [3, 1, 3, 8], function: 'rnorm', certainty: LintingResultCertainty.Uncertain }
			]);
			assertLinter('a seed in a closure handed to lapply', parser, 'x <- lapply(1, function(i) set.seed(1))\nrunif(1)', 'seeded-randomness', []);
			assertLinter('a seed in a function called within a function', parser, 's <- function() set.seed(1)\nw <- function() s()\nw()\nrunif(1)', 'seeded-randomness', []);
			assertLinter('a draw in a closure handed to a user function after seeding', parser, 'set.seed(1)\ng <- function(f) f(1)\ng(function(n) runif(n))\nrnorm(1)', 'seeded-randomness', []);
			assertLinter('a built-in handed to a user function after seeding', parser, 'set.seed(1)\ng <- function(f) f(1)\ng(runif)\nrnorm(1)', 'seeded-randomness', []);
			assertLinter('a built-in handed to a user function without a seed', parser, 'g <- function(f) f(1)\ng(runif)\nrnorm(1)', 'seeded-randomness', [
				{ loc: [1, 18, 1, 21], function: 'runif', certainty: LintingResultCertainty.Uncertain },
				{ loc: [3, 1, 3, 8], function: 'rnorm', certainty: LintingResultCertainty.Certain }
			]);
			assertLinter('a seed in a closure handed to a user function only after the draw', parser, 'g <- function(f) f()\nrunif(1)\ng(function() set.seed(1))', 'seeded-randomness', [
				{ loc: [2, 1, 2, 8], function: 'runif', certainty: LintingResultCertainty.Certain }
			]);
			assertLinter('a local .Random.seed does not', parser, 'f <- function() {\n  .Random.seed <- 1\n  1\n}\nf()\nrunif(1)', 'seeded-randomness', [
				{ loc: [6, 1, 6, 8], function: 'runif', certainty: LintingResultCertainty.Certain }
			]);
		});
		/* R evaluates the argument, and with it the seed, before it draws */
		assertLinter('set in function call', parser, 'runif(set.seed(17))', 'seeded-randomness', []);
		assertLinter('get in function call', parser, 'runif(runif(1))', 'seeded-randomness', [
			{ loc: [1, 7, 1, 14], function: 'runif', certainty: LintingResultCertainty.Certain },
			{ loc: [1, 1, 1, 15], function: 'runif', certainty: LintingResultCertainty.Certain }]);
		describe('a configured built-in reaches the rule defaults', () => {
			const definitions: BuiltInDefinitions = [{
				type:            'function',
				names:           [Identifier.from(['rollIt', 'base'])],
				processor:       BuiltInProcName.Default,
				config:          { tags: [SemanticCallTag.Random], sig: [['n', ArgProp.Forced | ArgProp.Value]] },
				assumePrimitive: false
			}];
			test('a `Random` built-in only the config states is an unseeded consumer', async() => {
				const analyzer = await new FlowrAnalyzerBuilder()
					.setParser(parser)
					.amendConfig(c => {
						c.semantics.environment.overwriteBuiltIns.definitions = definitions;
					})
					.build();
				analyzer.addRequest('rollIt(1)');
				const found = LintingResults.unpackSuccess(await executeLintingRule('seeded-randomness', analyzer, undefined));
				assert.deepStrictEqual(found.results.map(r => r.function), ['rollIt'],
					'the configured built-in has to be a randomness consumer');
			});
			test('and it does not leak into an analyzer that does not state it', async() => {
				const analyzer = await analyze(parser, 'rollIt(1)');
				const found = LintingResults.unpackSuccess(await executeLintingRule('seeded-randomness', analyzer, undefined));
				assert.isEmpty(found.results);
			});
		});

		describe('a name that only looks like a consumer', () => {
			assertLinter('some is not a randomness consumer', parser, 'some(1:3, is.numeric)', 'seeded-randomness', [],
				{ consumerCalls: 0, callsWithFunctionProducers: 0, callsWithAssignmentProducers: 0, callsWithNonConstantProducers: 0, callsWithOtherBranchProducers: 0 });
		});
	});
	describe('counterexamples', () => {
		/* R: withr::with_seed(1, runif(1)) yields the same value every time */
		assertLinter('with_seed seeds', parser, 'withr::with_seed(1, runif(1))', 'seeded-randomness', []);
		assertLinterFields(parser, 'stats::runif(1)', 'seeded-randomness', [{ certainty: 'certain' }]);
		assertLinterFields(parser, 'base::sample(3)', 'seeded-randomness', [{ certainty: 'certain' }]);
		const sec = (s: string) => decorateLabelContext(label(s, ['name-normal', 'function-calls']), ['dataflow']);
		assertLintedLines(sec('state: only the draw before the call is unseeded, the promise is forced after set.seed'), parser, 'noisy <- function(x) {\n  set.seed(1)\n  x + rnorm(1)\n}\nr <- runif(1)\na <- noisy(r)\nb <- noisy(runif(1))', 'seeded-randomness', [5]);
		assertLintedLines(sec('validity: both samples are unseeded'), parser, 'x <- rnorm(20)\ny <- rnorm(20)\nt.test(x, y)', 'seeded-randomness', [1, 2]);
	});
}));
