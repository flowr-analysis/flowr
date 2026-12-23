import { assert, describe, test } from 'vitest';
import { withTreeSitter } from '../_helper/shell';
import { analyze, type AnalyzeOptions } from '../_helper/analyzer';
import { FlowrInlineTextFile } from '../../../src/project/context/flowr-file';
import { isNotUndefined } from '../../../src/util/assert';
import { SourceRange } from '../../../src/util/range';
import { uniqueArray } from '../../../src/util/collections/arrays';
import type { RNode } from '../../../src/r-bridge/lang-4.x/ast/model/model';
import type { ParentInformation } from '../../../src/r-bridge/lang-4.x/ast/model/processing/decorate';
import type { SlicingCriterion } from '../../../src/slicing/criterion/parse';

/* R matches arguments by name first, so built-ins have to find theirs wherever they are given */
describe('arguments of built-ins in any order and spelling', withTreeSitter(parser => {
	async function slicedNodes(code: string, criterion: SlicingCriterion, options?: AnalyzeOptions): Promise<RNode<ParentInformation>[]> {
		const analyzer = await analyze(parser, code, options);
		const { idMap } = await analyzer.normalize();
		const sliced = await analyzer.query([{ type: 'static-slice', criteria: [criterion], noReconstruction: true }]);
		return Object.values(sliced['static-slice'].results).flatMap(r => Array.from(r.slice.result, id => idMap.get(id))).filter(isNotUndefined);
	}
	test.each<[name: string, code: string, criterion: SlicingCriterion, expected: number[]]>([
		['get with the environment first', 'e <- new.env()\ne$v <- 1\nw <- 2\nr <- get(envir = e, x = "v")\nprint(r)', '5@r', [1, 2, 4, 5]],
		['get with a named name', 'x <- 1\nw <- 2\nr <- get(x = "x")\nprint(r)', '4@r', [1, 3, 4]],
		['get0 may hand back its fallback', 'd <- 1\nr <- get0("nope", ifnotfound = d)\nprint(r)', '3@r', [1, 2, 3]],
		['substitute with the environment first', 'z <- 1\na <- 5\nq <- substitute(env = list(a = z), expr = a + b)\nprint(q)', '4@q', [1, 3, 4]],
		['a hook that may be added', 'h <- function(flag) {\n on.exit(a <<- 1)\n on.exit(b <<- 2, add = flag)\n}\nh(u)\nprint(a)', '6@a', [1, 2, 3, 5, 6]],
		['list2env with the environment first', 'e <- new.env()\nz <- 1\nlist2env(envir = e, x = list(a = z))\nr <- e$a\nprint(r)', '5@r', [1, 2, 3, 4, 5]],
		['list2env of either list', 'e <- new.env()\nl <- list(a = 1)\nif(u) l <- list(b = 2)\nlist2env(l, e)\nr <- e$b\nprint(r)', '6@r', [1, 2, 3, 4, 5, 6]],
		['a pasted program with a collapse', 'eval(parse(text = paste0("y <- ", "1", collapse = "+")))\nprint(y)', '2@y', [1, 2]],
		['do.call spreads its list with an environment', 'f <- function(p, q) q\na <- 1\nb <- 2\nr <- do.call(f, list(a, b), envir = globalenv())\nprint(r)', '5@r', [1, 2, 3, 4, 5]],
		['the public members by position', 'C <- R6::R6Class("C", list(f = function() 1))\no <- C$new()\nr <- o$f()\nprint(r)', '4@r', [1, 2, 3, 4]],
		['either constructor', 'A <- function() {\n e <- new.env()\n e$p <- 1\n e\n}\nB <- function() {\n e <- new.env()\n e$q <- 2\n e\n}\nif(u) mk <- A else mk <- B\no <- mk()\nr <- o$q\nprint(r)', '14@r', [1, 2, 3, 4, 6, 7, 8, 9, 11, 12, 13, 14]]
	])('%s', async(_name, code, criterion, expected) => {
		const lines = (await slicedNodes(code, criterion)).map(n => SourceRange.getStartLine(n.location)).filter(isNotUndefined);
		assert.sameMembers(uniqueArray(lines), expected);
	});

	test.each(['TRUE', 'T', 'FALSE', 'F'])('source with local = %s is followed', async local => {
		const nodes = await slicedNodes(`source("a.R", local = ${local})\nprint(x)`, '2@x', { files: [new FlowrInlineTextFile('a.R', 'x <- 2')] });
		assert.include(nodes.map(n => n.lexeme), '2');
	});
}));
