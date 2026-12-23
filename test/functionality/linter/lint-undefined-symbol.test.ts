import { assert, describe, test } from 'vitest';
import { assumeLoadedPackages, withTreeSitter } from '../_helper/shell';
import { assertLinter, controlledSigDb, assertLintedLines, assertLinterFields } from '../_helper/linter';
import { LintingResultCertainty } from '../../../src/linter/linter-format';
import { DepType } from '../../../src/project/sigdb/schema';
import { decorateLabelContext, label } from '../_helper/label';
import { analyze } from '../_helper/analyzer';

assumeLoadedPackages('dplyr', 'ggplot2', 'magrittr');

/** base package exports the tests rely on (base R is resolved through the package database) */
const baseSigDb = controlledSigDb({
	base:  ['double', 'length', 'sum', 'format', 'match.arg', 'colnames', 'deparse', 'NCOL', 'optimize'],
	stats: ['sd'],
	utils: ['person', 'bibentry']
});

describe('flowR linter', withTreeSitter(parser => {
	describe('undefined symbol', () => {
		describe('function calls', () => {
			assertLinter('undefined function is flagged', parser, 'foo()',
				'undefined-symbol', [{ certainty: LintingResultCertainty.Uncertain, name: 'foo', kind: 'function', loc: [1, 1, 1, 5] }]);

			assertLinter('locally defined function is not flagged', parser, 'foo <- function() 1\nfoo()',
				'undefined-symbol', []);

			assertLinter('a name an assign may bind under a name we cannot tell is not flagged', parser, 'invisible(lapply(1:3, function(i) assign(paste0("g", i), i, envir = .GlobalEnv)))\nprint(g3)',
				'undefined-symbol', []);
			assertLinter('builtin is not flagged', parser, 'print("hi")\nc(1, 2)',
				'undefined-symbol', []);

			/* the file the program saves holds the variables it saved */
			assertLinter('a variable restored by load from a file the program saved is not flagged', parser, 'x <- 5\nsave(x, file = "x.RData")\nrm(x)\nload("x.RData")\nprint(x)',
				'undefined-symbol', []);
			assertLinter('a load into an environment keeps the environment defined', parser, 'x <- 5\nsave(x, file = "x.RData")\ne <- new.env()\nload("x.RData", envir = e)\nprint(e$x)',
				'undefined-symbol', []);
			assertLinter('a variable saved by name is restored as well', parser, 'x <- 5\nsave(list = c("x"), file = "x.RData")\nrm(x)\nload("x.RData")\nprint(x)',
				'undefined-symbol', []);

			assertLinter('a call of an accessed function is not flagged', parser, 'f <- function(coord, d) coord$transform(d, 1)\nf(list(transform = identity), 2)',
				'undefined-symbol', []);

			assertLinter('only the undefined call is flagged', parser, 'g <- function() 1\ng()\nh()',
				'undefined-symbol', [{ certainty: LintingResultCertainty.Uncertain, name: 'h', kind: 'function', loc: [3, 1, 3, 3] }]);

			// an unresolved library could export any bare name, so nothing is guessed
			assertLinter('not flagged when an unknown library is loaded', parser, 'library(somePkg)\nfoo()', 'undefined-symbol', []);
			assertLinter('a name bound by assign in a loop is defined', parser, 'for(i in 2000:2002) assign(paste0("year", i), 1)\nprint(year2001)',
				'undefined-symbol', [], undefined, { sigDb: baseSigDb, checkVariables: true });
			assertLinter('a name outside what assign binds is flagged', parser, 'for(i in 2000:2002) assign(paste0("year", i), 1)\nprint(year2005)',
				'undefined-symbol', [{ certainty: LintingResultCertainty.Uncertain, name: 'year2005', kind: 'variable', loc: [2, 7, 2, 14] }], undefined, { sigDb: baseSigDb, checkVariables: true });
			assertLinter('a name attached from a list is defined', parser, 'attach(list(att = 5), name = "mine")\nprint(att)\ndetach("mine")',
				'undefined-symbol', [], undefined, { sigDb: baseSigDb, checkVariables: true });
			assertLinter('a name attached from an environment is defined', parser, 'e <- new.env()\ne$att3 <- 4\nattach(e)\nprint(att3)',
				'undefined-symbol', [], undefined, { sigDb: baseSigDb, checkVariables: true });
			assertLinter('a name attached from a data set is defined', parser, 'attach(mtcars)\nprint(mean(mpg))\ndetach(mtcars)',
				'undefined-symbol', [], undefined, { sigDb: baseSigDb, checkVariables: true });
			assertLinter('a name bound by list2env is defined', parser, 'list2env(list(la = 1, lb = 2), envir = globalenv())\nprint(la + lb)',
				'undefined-symbol', [], undefined, { sigDb: baseSigDb, checkVariables: true });
			assertLinter('a data set of a loaded package is defined', parser, 'library(dplyr)\nprint(starwars)',
				'undefined-symbol', [], undefined, { sigDb: controlledSigDb({  base: ['print'], dplyr: ['mutate'] }), checkVariables: true });
			assertLinter('a data set of a package not loaded is flagged', parser, 'print(starwars)',
				'undefined-symbol', [{ certainty: LintingResultCertainty.Uncertain, name: 'starwars', kind: 'variable', loc: [1, 7, 1, 14] }], undefined, { sigDb: baseSigDb, checkVariables: true });
			for(const [code, reported] of [
				['if(!exists("cache")) cache <- list()\nprint(cache)', ''], ['print(exists("nope", envir = globalenv()))', ''], ['n <- "nope"\nprint(exists(n))', ''], ['print(get0("nope", ifnotfound = 0))', ''],
				['print(mget(c("a", "b"), ifnotfound = 0, envir = globalenv()))', ''], ['print(get("nope"))', 'nope'], ['print(exists(nope))', 'nope']
			] as const) {
				test(`asking whether a name is bound is no use of it: ${code}`, async() => {
					const analyzer = await analyze(parser, code);
					/* it adds the names looked up to the nodes the rule searches */
					await analyzer.dataflow();
					const { results } = await analyzer.query({ type: 'linter', rules: [{ name: 'undefined-symbol', config: { checkVariables: true } }] });
					const found = results['undefined-symbol'];
					assert.strictEqual(found && 'results' in found ? found.results.map(r => r.name).join() : undefined, reported);
				});
			}
			assertLinter('a data set of datasets is defined', parser, 'summary(iris)\nhead(mtcars)', 'undefined-symbol', []);
			assertLinter('a namespaced name is still checked', parser, 'library(somePkg)\nfoo()\nbase::fooo()', 'undefined-symbol', [{ certainty: LintingResultCertainty.Uncertain, name: 'fooo', kind: 'function', loc: [3, 1, 3, 12] }]);
		});

		describe('base R packages resolve via the package database', () => {
			assertLinter('default-attached base functions are not flagged', parser,
				'sd(x)\nformat(y)\nmatch.arg(z)\ncolnames(m)\ndeparse(q)\nperson("a")\nbibentry()\nNCOL(d)',
				'undefined-symbol', [], undefined, { sigDb: baseSigDb, checkVariables: false });

			assertLinter('namespace-qualified base function is not flagged', parser, 'stats::sd(x)',
				'undefined-symbol', [], undefined, { sigDb: baseSigDb, checkVariables: false });

			assertLinter('namespace-qualified base function is not flagged', parser, 'stats::sd',
				'undefined-symbol', [], undefined, { sigDb: baseSigDb, checkVariables: true });

			// primitives/internals (`is.na`) and base data constants (`.Machine`) are absent from the sigdb
			// export list but must still be recognised as defined base-R names (both calls and variable reads)
			assertLinter('base primitives and constants are not flagged', parser,
				'x <- 1\nis.na(x)\nis.finite(x)\ntcrossprod(x)\nunclass(x)\nrange(x)\ncumsum(x)\ny <- .Machine$double.eps',
				'undefined-symbol', [], undefined, { sigDb: baseSigDb });

			// parallel is base-priority but not attached by default -> flagged, with a hint from the database
			assertLinter('non-attached base package function is flagged with a hint', parser, 'mclapply(x, f)',
				'undefined-symbol', [{ certainty: LintingResultCertainty.Uncertain, name: 'mclapply', kind: 'function', loc: [1, 1, 1, 14], availableInPackages: ['parallel'] }],
				undefined, { sigDb: controlledSigDb('parallel', ['mclapply']), checkVariables: false });
		});

		describe('attached packages', () => {
			assertLinter('an export named like a primitive keeps its semantics', parser, 'library(lubridate)\nd <- data.frame(a = 1)\nprint(d$a)',
				'undefined-symbol', [], undefined, { sigDb: controlledSigDb({ lubridate: ['$', 'ymd'] }) });
			assertLinter('a namespaced read may be lazy data the database does not record', parser, 'x <- MASS::birthwt',
				'undefined-symbol', [], undefined, { sigDb: controlledSigDb({ MASS: ['lda'] }) });
			assertLinter('a name the package may re-export from its imports', parser, 'library(dplyr)\nas_tibble(data.frame(a = 1))',
				'undefined-symbol', [], undefined, { sigDb: { ...controlledSigDb({ dplyr: ['mutate'], tibble: ['as_tibble'] }), dependencies: (pkg: string) => pkg === 'dplyr' ? [{ name: 'tibble', type: DepType.Imports }] : undefined } });
			assertLinter('a name neither the package nor its imports export is flagged', parser, 'library(dplyr)\nnot_in_dplyr(data.frame(a = 1))',
				'undefined-symbol', [{ certainty: LintingResultCertainty.Uncertain, name: 'not_in_dplyr', kind: 'function', loc: [2, 1, 2, 31] }], undefined, { sigDb: { ...controlledSigDb({ dplyr: ['mutate'], tibble: ['as_tibble'] }), dependencies: (pkg: string) => pkg === 'dplyr' ? [{ name: 'tibble', type: DepType.Imports }] : undefined } });
		});

		describe('package hints from the database', () => {
			assertLinter('suggests loading a package that exports the symbol', parser, 'ggahh()',
				'undefined-symbol', [{ certainty: LintingResultCertainty.Uncertain, name: 'ggahh', kind: 'function', loc: [1, 1, 1, 7], availableInPackages: ['ggPkg'] }],
				undefined, { sigDb: controlledSigDb('ggPkg', ['ggahh']) });

			// a loaded package's (dotted) export resolves, but a typo is still flagged
			assertLinter('resolves a loaded dotted export yet still flags a typo', parser,
				'library(quadprog)\nsolve.QP(a, b)\nsol.QP(a, b)',
				'undefined-symbol', [{ certainty: LintingResultCertainty.Uncertain, name: 'sol.QP', kind: 'function', loc: [3, 1, 3, 12] }],
				undefined, { sigDb: controlledSigDb('quadprog', ['solve.QP']), checkVariables: false });
		});

		describe('implicit test-framework imports', () => {
			// a test file runs under its framework's attached namespace, so its exports need no explicit library() there
			assertLinter('a testthat export is not flagged inside a test file', parser, 'expect_equal(1, 1)',
				'undefined-symbol', [], undefined,
				{ sigDb: controlledSigDb('testthat', ['expect_equal']), checkVariables: false, useAsFilePath: 'tests/testthat/test-x.R' });

			// the same call outside a test file has no attached framework, so it is still flagged (with a hint)
			assertLinter('the same testthat export is flagged outside a test file', parser, 'expect_equal(1, 1)',
				'undefined-symbol', [{ certainty: LintingResultCertainty.Uncertain, name: 'expect_equal', kind: 'function', loc: [1, 1, 1, 18], availableInPackages: ['testthat'] }],
				undefined, { sigDb: controlledSigDb('testthat', ['expect_equal']), checkVariables: false });
		});

		describe('variables', () => {
			for(const load of ['data(rat)', 'data("rat")', 'data(list = "rat")']) {
				assertLinter(`${load} defines the data set`, parser, `${load}\nprint(rat)`, 'undefined-symbol', []);
				assertLinter(`${load} defines no other data set`, parser, `${load}\nprint(mouse)`, 'undefined-symbol', [{ certainty: LintingResultCertainty.Uncertain, name: 'mouse', kind: 'variable', loc: [2, 7, 2, 11] }]);
			}
			for(const code of ['purrr::map(1:3, ~ .x)', 'purrr::map2(c(1, 2), 4:6, ~ .x + .y)', '1:3 |> purrr::map_lgl(~ .x > 1)']) {
				assertLinter(`a formula placeholder is bound by the call: ${code}`, parser, code, 'undefined-symbol', []);
			}
			assertLinter('a placeholder in a function definition is flagged', parser, 'purrr::map(1:3, function(x) .x)',
				'undefined-symbol', [{ certainty: LintingResultCertainty.Uncertain, name: '.x', kind: 'variable', loc: [1, 29, 1, 30] }]);
			assertLinter('undefined variable read is flagged (checked by default)', parser, 'f <- function() undefinedVar',
				'undefined-symbol', [{ certainty: LintingResultCertainty.Uncertain, name: 'undefinedVar', kind: 'variable', loc: [1, 17, 1, 28] }]);
			assertLinter('a read before the write in the same frame is flagged', parser, 'f <- function() { print(v); v <- 1 }',
				'undefined-symbol', [{ certainty: LintingResultCertainty.Uncertain, name: 'v', kind: 'variable', loc: [1, 25, 1, 25] }]);

			assertLinter('variable checking can be disabled', parser, 'f <- function() undefinedVar',
				'undefined-symbol', [], undefined, { checkVariables: false });

			assertLinter('parameters and locals are not flagged', parser, 'f <- function(a, b) { c <- a + b\n  c }',
				'undefined-symbol', []);

			assertLinter('builtin constants are not flagged', parser, 'print(pi)\nprint(T)\nprint(LETTERS)',
				'undefined-symbol', []);

			// quoting (non-standard evaluation) is recognised via flowR's dataflow
			assertLinter('quoted symbols are not flagged', parser, 'quote(someSymbol)\nsubstitute(other)',
				'undefined-symbol', []);

			// a loop marks its body as nse too, but the body is evaluated, so its symbols are ordinary reads
			assertLinter('a braceless for-loop body is still flagged', parser, 'for(i in 1:2) undefinedVar',
				'undefined-symbol', [{ certainty: LintingResultCertainty.Uncertain, name: 'undefinedVar', kind: 'variable', loc: [1, 15, 1, 26] }]);

			assertLinter('a braceless while-loop body is still flagged', parser, 'while(TRUE) undefinedVar',
				'undefined-symbol', [{ certainty: LintingResultCertainty.Uncertain, name: 'undefinedVar', kind: 'variable', loc: [1, 13, 1, 24] }]);

			assertLinter('a braceless repeat body is still flagged', parser, 'repeat undefinedVar',
				'undefined-symbol', [{ certainty: LintingResultCertainty.Uncertain, name: 'undefinedVar', kind: 'variable', loc: [1, 8, 1, 19] }]);

			assertLinter('a quotation within a loop body is still not flagged', parser, 'for(i in 1:2) quote(someSymbol)',
				'undefined-symbol', []);

			// recall: a variable defined nowhere is still flagged even next to a defined one
			assertLinter('a variable defined nowhere is still flagged', parser,
				'f <- function() {\n  known <- 1\n  known + reallyUndefined\n}',
				'undefined-symbol', [{ certainty: LintingResultCertainty.Uncertain, name: 'reallyUndefined', kind: 'variable', loc: [3, 11, 3, 25] }]);

			// the scope fallback is *scoped*: a binding in a sibling function does not resolve here
			assertLinter('a binding from a sibling scope does not suppress the use', parser,
				'f <- function() { onlyInF <- 1 }\ng <- function() onlyInF',
				'undefined-symbol', [{ certainty: LintingResultCertainty.Uncertain, name: 'onlyInF', kind: 'variable', loc: [2, 17, 2, 23] }]);

			// the enclosing-scope fallback (only unconditional bindings suppress) is unit-tested directly in
			// undefined-symbol-util.test.ts, since minimal end-to-end snippets are resolved before reaching it
		});

		// these are recognised via flowR's dataflow (NonStandardEvaluation edges from the builtin config)
		describe('non-standard evaluation is not flagged', () => {
			assertLinter('formula operands', parser, 'y ~ x + z',
				'undefined-symbol', [], undefined, { checkVariables: true });

			assertLinter('subset data-masked columns', parser, 'd <- data.frame()\nsubset(d, col > 1)',
				'undefined-symbol', [], undefined, { checkVariables: true });

			assertLinter('with data-masked columns', parser, 'd <- data.frame()\nwith(d, aa + bb)',
				'undefined-symbol', [], undefined, { checkVariables: true });

			assertLinter('quoted symbols', parser, 'quote(someSymbol)\nsubstitute(other)',
				'undefined-symbol', [], undefined, { checkVariables: true });

			assertLinter('dplyr / tidyr data-masked columns', parser, 'd <- data.frame()\nmutate(d, z = revenue * 2)\nselect(d, id, name)',
				'undefined-symbol', [], undefined, { checkVariables: true });

			assertLinter('ggplot aes columns', parser, 'd <- data.frame()\nggplot(d, aes(x = revenue, y = cost))',
				'undefined-symbol', [], undefined, { checkVariables: true });

			// piped data-masking: the data is injected by `%>%`/`|>`, so all explicit args are columns
			assertLinter('piped dplyr columns', parser, 'd <- data.frame()\nd %>% filter(cost > 1) %>% mutate(z = revenue) %>% select(id)',
				'undefined-symbol', [], undefined, { checkVariables: true });

			// `data.table`'s `DT[i, j, by]` masks subscript symbols; muted by default (indistinguishable from indexing)
			assertLinter('data.table subscript columns are muted', parser, 'dt <- data.frame()\ndt[revenue > 1, sum(sales), by = grp]',
				'undefined-symbol', []);

			// `.()` is `list()` within the subscript of data.table only
			assertLinter('the list alias of data.table is known in its subscript', parser, 'library(data.table)\ndt <- data.frame(a = 1, g = 2)\ndt[a > 0, .(n = sum(a)), by = .(g)]',
				'undefined-symbol', []);
			assertLinter('the list alias of data.table is unknown outside of a subscript', parser, 'library(data.table)\ndt <- data.frame(a = 1)\nr <- dt[, .(a)]\ny <- .(1)',
				'undefined-symbol', [{ certainty: LintingResultCertainty.Uncertain, name: '.', kind: 'function', loc: [4, 6, 4, 9] }]);

			// ... but the accessed object itself is still checked, and `checkSubscripts` re-enables subscripts
			assertLinter('the accessed object is still flagged', parser, 'undefinedDT[, 1]',
				'undefined-symbol', [{ certainty: LintingResultCertainty.Uncertain, name: 'undefinedDT', kind: 'variable', loc: [1, 1, 1, 11] }]);

			assertLinter('subscript checking can be enabled', parser, 'dt <- data.frame()\ndt[, sales]',
				'undefined-symbol', [{ certainty: LintingResultCertainty.Uncertain, name: 'sales', kind: 'variable', loc: [2, 6, 2, 10] }],
				undefined, { checkSubscripts: true });
		});

		describe('declared globals (as R CMD check honors them)', () => {
			const utilsDb = controlledSigDb({ utils: ['globalVariables'], base: ['cat', 'NextMethod', 'c'] });
			const undefinedVar = (name: string, loc: [number, number, number, number]) => ({ certainty: LintingResultCertainty.Uncertain, name, kind: 'variable' as const, loc });
			assertLinter('utils::globalVariables declares a name', parser, 'utils::globalVariables(c("mpg", "cyl"))\nf <- function() mpg + cyl',
				'undefined-symbol', [], undefined, { sigDb: utilsDb });
			assertLinter('bare globalVariables declares a name', parser, 'globalVariables("mpg")\nf <- function() mpg',
				'undefined-symbol', [], undefined, { sigDb: utilsDb });
			assertLinter('globalVariables with a vector in a variable', parser, 'vars <- c("mpg", "cyl")\nutils::globalVariables(vars)\nf <- function() mpg',
				'undefined-symbol', [], undefined, { sigDb: utilsDb });
			assertLinter('only the declared names are suppressed', parser, 'utils::globalVariables("mpg")\nf <- function() mpg + hp',
				'undefined-symbol', [undefinedVar('hp', [2, 23, 2, 24])], undefined, { sigDb: utilsDb });
			assertLinter('another package\'s globalVariables does not count', parser, 'other::globalVariables("mpg")\nf <- function() mpg',
				'undefined-symbol', [{ certainty: LintingResultCertainty.Uncertain, name: 'globalVariables', kind: 'function', loc: [1, 1, 1, 29] }, undefinedVar('mpg', [2, 17, 2, 19])], undefined, { sigDb: utilsDb });
			assertLinter('the declaration itself is known without a signature database', parser, 'utils::globalVariables("mpg")\nf <- function() mpg',
				'undefined-symbol', [], undefined, { sigDb: false });
			assertLinter('variables of the dispatch are bound in a method', parser, 'print.foo <- function(x, ...) { cat(.Generic); NextMethod() }',
				'undefined-symbol', [], undefined, { sigDb: utilsDb });
		});

		describe('inst/ resource files are treated separately', () => {
			assertLinter('undefined call in an inst/ file is not flagged', parser, 'notARealFunction()',
				'undefined-symbol', [], undefined, { useAsFilePath: 'inst/REFERENCES.R' });

			assertLinter('the same call in an R/ file is flagged', parser, 'notARealFunction()',
				'undefined-symbol', [{ certainty: LintingResultCertainty.Uncertain, name: 'notARealFunction', kind: 'function', loc: [1, 1, 1, 18, 'R/foo.R'] }],
				undefined, { useAsFilePath: 'R/foo.R' });
		});
	});
	describe('counterexamples', () => {
		for(const [name, code] of [
			['a listed field', 'P <- setRefClass("P", fields = list(name = "character"), methods = list(hi = function() cat(name)))\nP$new(name = "a")$hi()'],
			['a field in a vector', 'P <- setRefClass("P", fields = c("name"), methods = list(hi = function() cat(name)))\nP$new(name = "a")$hi()'],
			['a field in a method added later', 'P <- setRefClass("P", fields = c(name = "character"))\nP$methods(hi = function() cat(name))\nP$new(name = "a")$hi()'],
			['an inherited field', 'P <- setRefClass("P", fields = list(name = "character"))\nQ <- setRefClass("Q", contains = "P", methods = list(hi = function() cat(name)))\nQ$new(name = "a")$hi()']
		] as const) {
			assertLinter(`${name} of a reference class is defined`, parser, code, 'undefined-symbol', []);
		}
		assertLinter('a field of a reference class is not defined at the top level', parser, 'P <- setRefClass("P", fields = list(nme = "character"))\nprint(nme)', 'undefined-symbol',
			[{ certainty: LintingResultCertainty.Uncertain, name: 'nme', kind: 'variable', loc: [2, 7, 2, 9] }]);
		/* R: data("rat") and data(list = "rat") define rat just like data(rat) */
		assertLinterFields(parser, 'data("rat")\nprint(rat)', 'undefined-symbol', [], ['data/rat.R'], []);
		assertLinterFields(parser, 'data(list = "rat")\nprint(rat)', 'undefined-symbol', [], ['data/rat.R'], []);
		assertLintedLines(decorateLabelContext(label('io: iris is a data set of datasets', ['name-normal', 'function-calls']), ['dataflow']), parser, 'write.csv(iris, "data.csv")\ndf <- read.csv("data.csv")', 'undefined-symbol', []);
	});
}));
