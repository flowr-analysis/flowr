import { describe } from 'vitest';
import { withTreeSitter } from '../_helper/shell';
import { assertLinter } from '../_helper/linter';
import { SourceRange } from '../../../src/util/range';
import { LintingResultCertainty } from '../../../src/linter/linter-format';

describe('flowR linter', withTreeSitter(parser => {
	describe('stop with call', () => {
		assertLinter('none', parser, 'x <- 1', 'stop-call', []);
		assertLinter('a top-level stop has no call to append', parser, 'stop(x)', 'stop-call', []);
		assertLinter('single stop', parser, 'f <- function(x) stop(x)', 'stop-call', [
			{
				certainty: LintingResultCertainty.Uncertain,
				loc:       SourceRange.from(1, 18, 1, 24),
				quickFix:  [{ type: 'replace', loc: [1, 24, 1, 23], description: 'Add `call. = FALSE`', replacement: ', call. = FALSE' }]
			}
		]);
		assertLinter('single stop with arg', parser, 'f <- function(x) stop(x, call.=FALSE)', 'stop-call', [], { consideredNodes: 1 });
		assertLinter('shadow call.', parser, 'stop <- function(x, call.){return 0}\nf <- function() stop(3, call.=TRUE)', 'stop-call', []);
		assertLinter('stop with set to true', parser, 'f <- function(y) stop(y, call.=TRUE)', 'stop-call', [
			{
				certainty: LintingResultCertainty.Uncertain,
				loc:       SourceRange.from(1, 18, 1, 36),
				quickFix:  [{ type: 'replace', loc: [1, 32, 1, 35], description: 'Set `call.` to `FALSE`', replacement: 'FALSE' }]
			}
		]);
		assertLinter('resolve flag in stop', parser, 'f <- function(y) { x <- FALSE; stop(y, call.=x) }', 'stop-call', []);
		assertLinter('a condition object carries its own call', parser, 'f <- function() stop(simpleError("x"))', 'stop-call', []);
		assertLinter('a condition object built with structure', parser, 'f <- function() stop(structure(class = c("myError", "error", "condition"), list(message = "m", call = NULL)))', 'stop-call', []);
		assertLinter('stop handed to do.call states its arguments there', parser, 'f <- function() { args <- list("m", call. = FALSE); do.call(stop, args) }', 'stop-call', []);
		assertLinter('a direct stop beside one handed to do.call is still reported', parser, 'f <- function(x) { args <- list("m", call. = FALSE); if(x) do.call(stop, args); stop("y") }', 'stop-call', [
			{ certainty: LintingResultCertainty.Uncertain, loc: SourceRange.from(1, 81, 1, 89), quickFix: [{ type: 'replace', loc: [1, 89, 1, 88], description: 'Add `call. = FALSE`', replacement: ', call. = FALSE' }] }
		]);
		assertLinter('an object built with structure but no condition class is reported', parser, 'f <- function() stop(structure(class = "myError", list(message = "m", call = NULL)))', 'stop-call', [
			{ certainty: LintingResultCertainty.Uncertain, loc: SourceRange.from(1, 17, 1, 84), quickFix: [{ type: 'replace', loc: [1, 84, 1, 83], description: 'Add `call. = FALSE`', replacement: ', call. = FALSE' }] }
		]);
		assertLinter('a caught condition is signaled again', parser, 'f <- function() tryCatch(g(), error = function(e) stop(e))', 'stop-call', []);
		assertLinter('a condition held by a variable', parser, 'f <- function() { e <- simpleError("x"); stop(e) }', 'stop-call', []);
		assertLinter('a message held by a variable', parser, 'f <- function() { e <- "x"; stop(e) }', 'stop-call', [
			{ certainty: LintingResultCertainty.Uncertain, loc: SourceRange.from(1, 29, 1, 35), quickFix: [{ type: 'replace', loc: [1, 35, 1, 34], description: 'Add `call. = FALSE`', replacement: ', call. = FALSE' }] }
		]);
		assertLinter('a qualified base::stop', parser, 'f <- function() base::stop("x")', 'stop-call', [
			{ certainty: LintingResultCertainty.Uncertain, loc: SourceRange.from(1, 17, 1, 31), quickFix: [{ type: 'replace', loc: [1, 31, 1, 30], description: 'Add `call. = FALSE`', replacement: ', call. = FALSE' }] }
		]);
	});
}));
