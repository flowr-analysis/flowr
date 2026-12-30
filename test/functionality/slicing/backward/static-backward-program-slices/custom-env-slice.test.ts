import { assertSliced, withShell, assertSliceKeeps, withTreeSitter } from '../../../_helper/shell';
import { label, decorateLabelContext } from '../../../_helper/label';
import { MIN_VERSION_PIPE } from '../../../../../src/r-bridge/lang-4.x/ast/model/versions';
import { describe } from 'vitest';
import { FlowrConfig } from '../../../../../src/config';
import type { FlowrCapabilityId } from '../../../../../src/r-bridge/data/get';
import type { SlicingCriteria, SlicingCriterion } from '../../../../../src/slicing/criterion/parse';

type SliceTestConfig = Parameters<typeof assertSliced>[5];

const newEnv = 'e <- new.env()';
const assignX42 = 'assign("x", 42, envir=e)';
const assignX1 = 'assign("x", 1, envir = e)';
const getX = 'get("x", envir=e)';
const envWithX = `${newEnv}\n${assignX42}`;
const envWithXThenX = `${envWithX}\nx`;
const aliasOfE = 'alias <- e';

function paramEnvProgram(name: string, body: string): string {
	return [
		newEnv,
		`assign("${name}", 1, envir = e)`,
		`f <- function(en) ${body}`,
		'f(e)',
		`r <- get("${name}", envir = e)`,
		'print(r)',
	].join('\n');
}

describe('Custom Environment Slicing', { concurrent: false }, withShell(shell => {
	function keepsAll(name: string, capabilities: readonly FlowrCapabilityId[], code: string, criteria: SlicingCriteria, testConfig?: SliceTestConfig) {
		assertSliced(label(name, capabilities), shell, code, criteria, code, testConfig);
	}

	function keepsAllWithAndWithoutCallees(name: string, capabilities: readonly FlowrCapabilityId[], code: string, criteria: SlicingCriteria) {
		keepsAll(name, capabilities, code, criteria);
		keepsAll(`${name} with includeCallees`, capabilities, code, criteria, { includeCallees: true });
	}

	/** the call surely replaces what the second line of `code` writes, so only that line is dropped */
	function dropsReplacedWithAndWithoutCallees(name: string, capabilities: readonly FlowrCapabilityId[], code: string, criteria: SlicingCriteria) {
		const kept = code.split('\n').filter((_, i) => i !== 1).join('\n');
		assertSliced(label(name, capabilities), shell, code, criteria, kept);
		assertSliced(label(`${name} with includeCallees`, capabilities), shell, code, criteria, kept, { includeCallees: true });
	}

	describe('assign and get', () => {
		const e1New = 'e1 <- new.env()';
		const e1AssignX = 'assign("x", 42, envir=e1)';
		const e1GetX = 'get("x", envir=e1)';
		assertSliced(label('slice for get includes assign that provided value, not unrelated assign', ['dynamic-environment-resolution', 'environment-sharing', 'name-created-resolved']),
			shell,
			[e1New, 'e2 <- new.env()', e1AssignX, 'assign("y", 99, envir=e2)', e1GetX].join('\n'),
			['5@get'],
			[e1New, e1AssignX, e1GetX].join('\n')
		);

		assertSliced(label('x after assign-to-env is not in global scope, slice is just x', ['dynamic-environment-resolution', 'environment-sharing']),
			shell,
			envWithXThenX,
			['3@x'],
			'x'
		);

		keepsAll('slice of get traces value through assign back to new.env', ['dynamic-environment-resolution', 'name-created-resolved'],
			`${envWithX}\n${getX}`, ['3@get']);

		keepsAll('slice of e$x read traces back through assign', ['dynamic-environment-resolution'],
			`${envWithX}\ne$x`, ['3@$']);

		keepsAll('slice of x after attach(e) traces through assign and new.env', ['dynamic-environment-resolution', 'environment-sharing'],
			`${envWithX}\nattach(e)\nx`, ['4@x']);

		keepsAll('attach reports the global binding it masks', ['dynamic-environment-resolution'],
			'att <- 1\nattach(list(att = 5), name = "mine")', ['2@attach']);

		const cfgHead = 'cfg <- new.env()\nassign("alpha", 0.05, envir=cfg)';
		const cfgTail = 'lr <- get("alpha", envir=cfg)\nlr';
		assertSliced(label('multi-assign config: slice of specific get excludes unrelated assigns to same env', ['dynamic-environment-resolution', 'environment-sharing', 'name-created-resolved']),
			shell,
			`${cfgHead}\nassign("n_iter", 1000, envir=cfg)\nassign("mu", 0, envir=cfg)\n${cfgTail}`,
			['6@lr'],
			`${cfgHead}\n${cfgTail}`
		);

		const flagSample = 'flag <- sample(c(TRUE, FALSE), 1)';
		const assignX1 = 'assign("x", 1, envir=e)';
		const assignX2 = 'assign("x", 2, envir=e)';
		assertSliced(label('slice through conditional assign in both branches: full if-then-else included', ['dynamic-environment-resolution', 'environment-sharing', 'if', 'environment-in-control-flow']),
			shell,
			[newEnv, flagSample, 'if (flag) {', `  ${assignX1}`, '} else {', `  ${assignX2}`, '}', getX].join('\n'),
			['8@get'],
			[newEnv, flagSample, `if(flag) { ${assignX1} } else`, assignX2, getX].join('\n')
		);

		keepsAll('chained get-assign-get slice: full chain across two envs preserved', ['dynamic-environment-resolution', 'environment-sharing', 'name-created-resolved'],
			[
				'src <- new.env()',
				'dst <- new.env()',
				'assign("val", 42, envir=src)',
				'assign("val", get("val", envir=src), envir=dst)',
				'get("val", envir=dst)',
			].join('\n'), ['5@get']);

		const metricsEnv = 'metrics <- new.env()';
		const metricsAssign = 'assign("n_samples", 200, envir=metrics)';
		const metricsGet = 'n <- get("n_samples", envir=metrics)\nn';
		assertSliced(label('slice of get from metrics env excludes unrelated results env assigns', ['dynamic-environment-resolution', 'environment-sharing', 'name-created-resolved']),
			shell,
			[
				'results <- new.env()',
				metricsEnv,
				'assign("accuracy", 0.95, envir=results)',
				'assign("precision", 0.9, envir=results)',
				metricsAssign,
				'assign("n_features", 10, envir=metrics)',
				metricsGet,
			].join('\n'),
			['8@n'],
			[metricsEnv, metricsAssign, metricsGet].join('\n')
		);
	});

	describe('assignments given their target by a pipe', () => {
		for(const [name, code] of [
			['a data.table setter with more arguments', 'd <- 1\nd |> data.table::setcolorder(c("a"))\nprint(d)'],
			['a replacement function', 'x <- 1\nk <- "a"\ny <- x |> `names<-`(k)\nprint(y)'],
			['assign', '"x" |> assign(3)\nprint(x)']
		] as const) {
			assertSliced(label(name, ['pipe-and-pipe-bind']), shell, code, [`${code.split('\n').length}@print`], code, { minRVersion: MIN_VERSION_PIPE });
		}
	});

	describe('assign and ls, piped', () => {
		const envWithX1 = `${newEnv}\nassign("x1", 1, envir = e)`;
		const nestedLs = 'r <- length(ls(e))';
		const pipedLs = 'r <- e |> ls() |> length()';
		assertSliced(label('nested: ls(e) resolves the custom env', ['dynamic-environment-resolution']),
			shell,
			`${envWithX1}\n${nestedLs}\nprint(r)`,
			['4@r'],
			`${envWithX1}\n${nestedLs}\nr`
		);

		assertSliced(label('piped: e |> ls() resolves the same custom env as the nested form', ['dynamic-environment-resolution', 'pipe-and-pipe-bind']),
			shell,
			`${envWithX1}\n${pipedLs}\nprint(r)`,
			['4@r'],
			`${envWithX1}\n${pipedLs}\nr`,
			{ minRVersion: MIN_VERSION_PIPE }
		);

		const lsAfterNamed = 'r <- length(ls(all.names = TRUE, e))';
		assertSliced(label('a named argument before the environment does not shift what ls lists', ['dynamic-environment-resolution']),
			shell,
			`${envWithX1}\n${lsAfterNamed}\nprint(r)`,
			['4@r'],
			`${envWithX1}\n${lsAfterNamed}\nr`
		);

		keepsAll('named arguments before the environment do not shift what get reads', ['dynamic-environment-resolution', 'name-created-resolved'],
			`${envWithX}\nget("x", mode = "any", inherits = TRUE, e)`, ['3@get']);
	});

	describe('list2env, piped', () => {
		const getR = 'r <- get("x", envir = e)';
		const nestedList2env = 'list2env(list(x = 42), e)';
		const pipedList2env = 'list(x = 42) |> list2env(e)';
		assertSliced(label('nested: list2env(list(...), e) binds into the custom env', ['dynamic-environment-resolution', 'name-created-resolved']),
			shell,
			`${newEnv}\n${nestedList2env}\n${getR}\nprint(r)`,
			['4@r'],
			`${newEnv}\n${nestedList2env}\n${getR}\nr`
		);

		const countInE = 'n <- length(ls(e))';
		assertSliced(label('a positional envir routes the bindings into the custom env', ['dynamic-environment-resolution', 'name-created-resolved']),
			shell,
			`${newEnv}\n${nestedList2env}\n${countInE}\nprint(n)`,
			['4@n'],
			`${newEnv}\n${nestedList2env}\n${countInE}\nn`
		);

		assertSliced(label('piped: list(...) |> list2env(e) binds the same way as the nested form', ['dynamic-environment-resolution', 'name-created-resolved', 'pipe-and-pipe-bind']),
			shell,
			`${newEnv}\n${pipedList2env}\n${getR}\nprint(r)`,
			['4@r'],
			`${newEnv}\n${pipedList2env}\n${getR}\nr`,
			{ minRVersion: MIN_VERSION_PIPE }
		);
	});

	describe('parent env', () => {
		keepsAll('slice through child env with emptyenv parent: includes assign and new.env', ['dynamic-environment-resolution', 'environment-parent-tracked', 'name-created-resolved'],
			`e <- new.env(parent=emptyenv())\n${assignX42}\n${getX}`, ['3@get']);

		const parentGlobal = 'e <- new.env(parent = globalenv())';
		const getW = 'r <- get("w", envir = e)';
		assertSliced(label('a free name reached through a custom env is linked on call only, so w is dropped', ['environment-parent']),
			shell,
			`w <- 42\nf <- function() {\n  ${parentGlobal}\n  ${getW}\n  print(r)\n}\nf()`,
			['5@r'],
			`f <- function() {\n        ${parentGlobal}\n        ${getW}\n        r\n    }`
		);
	});

	describe('aliasing', () => {
		keepsAll('slice through alias: get via alias traces back through assign and new.env', ['dynamic-environment-resolution', 'environment-alias-read', 'name-created-resolved'],
			`${envWithX}\n${aliasOfE}\nget("x", envir=alias)`, ['4@get']);

		const getViaAlias = 'r <- get("x", envir = alias)';
		const assignX5 = 'assign("x", 5, envir = e)';
		assertSliced(label('an assign to the original after the alias is reflected through it', ['environment-alias']),
			shell,
			[newEnv, aliasOfE, assignX5, getViaAlias, 'print(r)'].join('\n'),
			['4@r'],
			[newEnv, aliasOfE, assignX5, getViaAlias].join('\n')
		);
	});

	describe('with() / within()', () => {
		keepsAll('slice from with(e, x): traces through assign and new.env', ['dynamic-environment-resolution', 'environment-with'],
			`${envWithX}\nwith(e, x)`, ['3@with']);

		keepsAll('slice from with via alias: traces assign, alias assignment, and new.env', ['dynamic-environment-resolution', 'environment-with', 'environment-alias-read'],
			`${envWithX}\n${aliasOfE}\nwith(alias, x)`, ['4@with']);

		assertSliced(label('with() scoping: y assigned inside with body is not in outer scope', ['dynamic-environment-resolution', 'environment-with']),
			shell,
			'x <- new.env()\nx$x <- 42\nwith(x, { y <- x + 2 })\ny',
			['4@y'],
			'y'
		);

		keepsAll('with() named args reordered: expr first, data second', ['dynamic-environment-resolution', 'environment-with'],
			`${envWithX}\nwith(expr=x, data=e)`, ['3@with']);

		keepsAll('with() partial arg name: dat= matches data param', ['dynamic-environment-resolution', 'environment-with'],
			`${envWithX}\nwith(dat=e, x)`, ['3@with']);

		/* a data frame we cannot pin down must not turn `with`/`within` into an unknown side effect that every later slice keeps */
		assertSliced(label('with(df, levels(x)) on a local data frame stays out of an unrelated slice', ['dynamic-environment-resolution', 'environment-with']),
			shell,
			'v$r <- 1\ng <- with(v, levels(level))\nd <- 5\ny <- d',
			['4@d'],
			'd <- 5\nd'
		);
		assertSliced(label('with(df, f(x)) with an unknown f stays out of an unrelated slice', ['dynamic-environment-resolution', 'environment-with']),
			shell,
			'v <- data.frame(level = 1)\ng <- with(v, unknownFn(level))\nd <- 5\ny <- d',
			['4@d'],
			'd <- 5\nd'
		);
		assertSliced(label('within(df, { y <- x }) only writes into the copy it returns', ['dynamic-environment-resolution', 'environment-with']),
			shell,
			'v$x <- 1\ng <- within(v, { y <- x + 1 })\nd <- 5\nz <- d',
			['4@d'],
			'd <- 5\nd'
		);
		assertSliced(label('with(df, f(x)) with an unknown f is kept for a later use of the data', ['dynamic-environment-resolution', 'environment-with']),
			shell,
			'v <- foo()\nwith(v, unknownFn(level))\nprint(v)',
			['3@v'],
			'v <- foo()\nwith(v, unknownFn(level))\nv'
		);
		assertSliced(label('within(df, {...}) keeps every definition of the body for the copy it returns', ['dynamic-environment-resolution', 'environment-with']),
			shell,
			'g$m <- 1\ng <- within(g, { u <- m + 1; l <- m - 1 })\nprint(g)',
			['3@g'],
			'g$m <- 1\ng <- within(g, { u <- m + 1; l <- m - 1 })\ng'
		);
		assertSliced(label('within(unknown, {...}) keeps every definition of the body for the copy it returns', ['dynamic-environment-resolution', 'environment-with']),
			shell,
			'g <- within(h, { u <- m + 1; l <- m - 1 })\nprint(g)',
			['2@g'],
			'g <- within(h, { u <- m + 1; l <- m - 1 })\ng'
		);
		/* a definition may still land in an environment we cannot see, which may be the global one */
		assertSliced(label('with(e, y <- 1) on an untracked value still may define y', ['dynamic-environment-resolution', 'environment-with']),
			shell,
			'e <- foo()\nwith(e, y <- 1)\nprint(y)',
			['3@y'],
			'e <- foo()\nwith(e, y <- 1)\ny'
		);
	});

	describe('a value that surely is no environment is no ambiguous envir', () => {
		/* `eval`, `local` and `with` evaluate in a fresh frame built from a list or a data frame, so nothing they write reaches another binding */
		const caps = ['dynamic-environment-resolution', 'environment-with'] as const;
		const unrelated = 'd <- 5\ny <- d';
		const cases: [string, string][] = [
			['eval(expr, data.frame)', 'v <- data.frame(a = 1)\nr <- eval(quote(a + 1), v)'],
			['eval(expr, data.frame) defining a name', 'v <- data.frame(a = 1)\neval(quote(b <- a + 1), v)'],
			['eval(expr, list)', 'v <- list(a = 1)\nr <- eval(quote(a + 1), v)'],
			['evalq(expr, data.frame)', 'v <- data.frame(a = 1)\nr <- evalq(a + 1, v)'],
			['local(expr, list)', 'v <- list(a = 1)\nr <- local(a + 1, v)'],
			['with(data.frame, { def })', 'v <- data.frame(a = 1)\nr <- with(v, { b <- a + 1; b })'],
			['with(read.csv(...), { def })', 'v <- read.csv("x.csv")\nr <- with(v, { b <- a + 1; b })'],
			['with(expand.grid(...), { def })', 'v <- expand.grid(a = 1:2, b = 3:4)\nr <- with(v, { s <- a + b; s })'],
			['with(copy of a data.frame, { def })', 'w <- data.frame(a = 1)\nv <- w\nr <- with(v, { b <- a + 1; b })'],
			['eval(expr, copy of a list rebound after the copy)', 'w <- list(a = 1)\nv <- w\nw <- new.env()\nr <- eval(quote(b <- a + 1), v)'],
			['with(invisible(data.frame), { def })', 'v <- invisible(data.frame(a = 1))\nr <- with(v, { b <- a + 1; b })'],
			['with(constant, { def })', 'v <- 42\nr <- with(v, { b <- 1; b })']
		];
		for(const [name, code] of cases) {
			assertSliced(label(`${name} stays out of an unrelated slice`, [...caps]), shell, `${code}\n${unrelated}`, [`${code.split('\n').length + 2}@d`], 'd <- 5\nd');
		}
		/* what may still be an environment keeps the call a possible writer of anything */
		assertSliced(label('eval(expr, v) after an unknown side effect that may rebind v still may define anything', [...caps]), shell,
			'v <- data.frame(a = 1)\nsource(foo)\neval(quote(y <- 1), v)\nprint(y)', ['4@y'],
			'v <- data.frame(a = 1)\nsource(foo)\neval(quote(y <- 1), v)\ny');
		assertSliced(label('within a function, eval(expr, p) on a parameter still may define anything', [...caps]), shell,
			'f <- function(p) eval(quote(y <- 1), p)\nf(data.frame(a = 1))\nprint(y)', ['3@y'],
			'f <- function(p) eval(quote(y <- 1), p)\nf(data.frame(a = 1))\ny');
		assertSliced(label('with(f(), y <- 1) on a data.frame of a function shadowing the built-in still may define y', [...caps]), shell,
			'data.frame <- function(...) foo()\nv <- data.frame(a = 1)\nwith(v, y <- 1)\nprint(y)', ['4@y'],
			'data.frame <- function(...) foo()\nv <- data.frame(a = 1)\nwith(v, y <- 1)\ny');
		assertSliced(label('with(v, y <- 1) on a value only changed by a replacement still may define y', [...caps]), shell,
			'v$a <- 1\nwith(v, y <- 1)\nprint(y)', ['3@y'],
			'v$a <- 1\nwith(v, y <- 1)\ny');
		assertSliced(label('eval(expr, v) on a copy of an environment whose source is rebound to a data.frame still writes into it', [...caps]), shell,
			'w <- new.env()\nv <- w\nw <- data.frame(a = 1)\neval(quote(x <- 1), v)\nprint(get("x", envir = v))', ['5@print'],
			'w <- new.env()\nv <- w\neval(quote(x <- 1), v)\nprint(get("x", envir = v))');
		assertSliced(label('with(v, y <- 1) on a copy of an unknown value whose source is rebound to a data.frame still may define y', [...caps]), shell,
			'w <- foo()\nv <- w\nw <- data.frame(a = 1)\nwith(v, y <- 1)\nprint(y)', ['5@y'],
			'w <- foo()\nv <- w\nwith(v, y <- 1)\ny');
		assertSliced(label('eval(expr, invisible(new.env())) still writes into the environment', [...caps]), shell,
			'e <- invisible(new.env())\neval(quote(x <- 1), e)\nprint(get("x", envir = e))', ['3@print'],
			'e <- invisible(new.env())\neval(quote(x <- 1), e)\nprint(get("x", envir = e))');
	});

	describe('local with an explicit envir', () => {
		const localGlobalenv = 'local(x <- 2, envir = globalenv())';
		const localDotGlobalEnv = 'local(x <- 2, envir = .GlobalEnv)';
		const list2envGlobalenv = 'f <- function() list2env(list(x = 1), envir = globalenv())';
		assertSliced(label('local(x <- 2, envir = globalenv()) writes into the real global scope', ['local-envir-argument']),
			shell,
			`x <- 1\n${localGlobalenv}\nprint(x)`,
			['3@x'],
			`${localGlobalenv}\nx`
		);

		assertSliced(label('local(x <- 2, envir = .GlobalEnv) writes into the real global scope', ['local-envir-argument']),
			shell,
			`x <- 1\n${localDotGlobalEnv}\nprint(x)`,
			['3@x'],
			`${localDotGlobalEnv}\nx`
		);

		assertSliced(label('list2env(envir = globalenv()) inside a function writes into the real global scope', ['local-envir-argument']),
			shell,
			`${list2envGlobalenv}\nf()\nprint(x)`,
			['3@x'],
			`${list2envGlobalenv}\nf()\nx`
		);
	});

	describe('envir argument is a function parameter (unresolvable at definition time)', () => {
		dropsReplacedWithAndWithoutCallees('assign(envir=parameter) inside a function keeps f and its call site, not the write it replaces', ['dynamic-environment-resolution', 'local-envir-argument'],
			paramEnvProgram('a', 'assign("a", 42, envir = en)'), ['6@print']);

		dropsReplacedWithAndWithoutCallees('local(expr, envir=parameter) inside a function keeps f and its call site, not the write it replaces', ['dynamic-environment-resolution', 'local-envir-argument'],
			paramEnvProgram('x', 'local(x <- 42, envir = en)'), ['6@print']);

		dropsReplacedWithAndWithoutCallees('list2env(envir=parameter) inside a function keeps f and its call site, not the write it replaces', ['dynamic-environment-resolution', 'local-envir-argument'],
			paramEnvProgram('x', 'list2env(list(x = 42), envir = en)'), ['6@print']);

		keepsAllWithAndWithoutCallees('within(data=parameter, ...) inside a function keeps f and its call site', ['dynamic-environment-resolution', 'environment-with', 'local-envir-argument'],
			paramEnvProgram('x', 'within(en, x <- 42)'), ['6@print']);

		keepsAllWithAndWithoutCallees('makeActiveBinding(env=parameter) inside a function keeps f and its call site', ['dynamic-environment-resolution', 'local-envir-argument'],
			[newEnv, 'f <- function(en) makeActiveBinding("x", function() 42, env = en)', 'f(e)', 'r <- get("x", envir = e)', 'print(r)'].join('\n'), ['5@print']);

		keepsAllWithAndWithoutCallees('sys.source(envir=parameter) inside a function keeps f and its call site', ['dynamic-environment-resolution', 'local-envir-argument'],
			[newEnv, 'f <- function(en) sys.source("setup.R", envir = en)', 'f(e)', 'r <- get("x", envir = e)', 'print(r)'].join('\n'), ['5@print']);
	});

	describe('several reaching definitions for the envir argument', () => {
		const agreeing = ['p <- runif(1) > 0.5', 'if(p) e <- globalenv() else e <- globalenv()', assignX1, 'x'].join('\n');
		assertSliced(label('two agreeing globalenv() definitions still reach the global x', ['dynamic-environment-resolution', 'environment-sharing']),
			shell, agreeing, ['4@x'],
			['p <- runif(1) > 0.5', 'if(p) e <- globalenv() else', 'e <- globalenv()', assignX1, 'x'].join('\n')
		);

		const disagreeing = ['p <- runif(1) > 0.5', 'if(p) e <- globalenv() else e <- new.env()', assignX1, 'x'].join('\n');
		assertSliced(label('disagreeing definitions keep the assign rather than route it into the custom env', ['dynamic-environment-resolution', 'environment-sharing']),
			shell, disagreeing, ['4@x'],
			['p <- runif(1) > 0.5', 'if(p) e <- globalenv() else', 'e <- new.env()', assignX1, 'x'].join('\n')
		);
	});

	describe('whole-environment reads and writes from calls', () => {
		const caps: readonly FlowrCapabilityId[] = ['dynamic-environment-resolution', 'environment-sharing'];
		keepsAll('as.list reads every field write', caps, 'e <- new.env()\ne$x <- 10\nprint(as.list(e))', ['3@print']);
		keepsAll('evalq reads the field write', caps, 'e <- new.env()\ne$x <- 10\nprint(evalq(x, e))', ['3@print']);
		assertSliced(label('delayedAssign reads the field write of its eval.env', caps),
			shell, 'e <- new.env()\ne$x <- 10\ndelayedAssign("p", x, eval.env = e)\nx <- 5\nprint(p)', ['5@print'],
			'e <- new.env()\ne$x <- 10\ndelayedAssign("p", x, eval.env = e)\nprint(p)'
		);
		keepsAll('delayedAssign falls back to every binding for a name its eval.env lacks', caps, 'e <- new.env()\ne$y <- 10\ndelayedAssign("p", x, eval.env = e)\nx <- 5\nprint(p)', ['5@print']);
		keepsAll('assign into a free environment variable keeps the call', caps, 'e <- new.env()\nf <- function() assign("v", 5, envir = e)\nf()\nprint(get("v", e))', ['4@print']);
		keepsAll('field write on a free environment variable keeps the call', caps, 'e <- new.env()\nf <- function() e$v <- 1\nf()\nprint(e$v)', ['4@print']);
		keepsAll('field write in a nested function keeps the calls that run it', caps, 'e <- new.env()\nf <- function() {\n        h <- function() e$v <- 2\n        h()\n    }\nf()\nprint(e$v)', ['7@print']);
		keepsAll('field write through a copy of the environment variable reaches the original', caps, 'e <- new.env()\ng <- e\ng$v <- 3\nprint(e$v)', ['4@print']);
		keepsAll('field write through the original reaches the copy', caps, 'e <- new.env()\ng <- e\ne$v <- 3\nprint(g$v)', ['4@print']);
		assertSliced(label('local with envir leaves the binding of the calling function alone', ['local-envir-argument']),
			shell, 'f <- function() {\n        y <- 1\n        e <- new.env()\n        local(y <- 2, envir = e)\n        y\n    }\nr <- f()', ['7@r'],
			'f <- function() {\n        y <- 1\n        y\n    }\nr <- f()'
		);
		keepsAll('assign through a copy made in a function reaches the original', caps, 'e <- new.env()\nf <- function() {\n        g <- e\n        assign("w", 4, envir = g)\n    }\nf()\nprint(e$w)', ['7@print']);
		keepsAll('field write through a copy made in a function reaches the original', caps, 'e <- new.env()\nf <- function() {\n        g <- e\n        g$v <- 3\n    }\nf()\nprint(e$v)', ['7@print']);
		keepsAll('super-assigned field write after a local field write reaches the original', caps, 'e <- new.env()\nf <- function() {\n        e$v <- 1\n        h <- function() e$v <<- 2\n        h()\n    }\nf()\nprint(e$v)', ['8@print']);
		assertSliced(label('assign inside local keeps the body', caps),
			shell, 'e <- new.env()\nlocal({ y <- 3; assign("z", y * 2, envir = e) })\nprint(e$z)', ['3@print'],
			'e <- new.env()\nlocal({ y <- 3; assign("z", y * 2, envir = e) })\nprint(e$z)'
		);
		assertSliced(label('a local body does not leak its definitions', caps),
			shell, 'y <- 1\nlocal({ y <- 3 })\nprint(y)', ['3@print'],
			'y <- 1\nprint(y)'
		);
		assertSliced(label('a local body in a slice keeps the local call', caps),
			shell, 'y <- 1\nlocal({ y <- 3; assign("z", y, envir = e) })\nprint(y)', ['2@y'],
			'local({ y <- 3; assign("z", y, envir = e) })'
		);
		assertSliced(label('sink inside local keeps the local call', caps),
			shell, 'local({ sink("a") })\nprint(1)', ['2@print'],
			'local({ sink("a") })\nprint(1)'
		);
	});

	describe('config: trackEnvironments disabled', () => {
		const noTrack = FlowrConfig.setInConfig(FlowrConfig.default(), 'solver.trackEnvironments', false);

		assertSliced(label('with tracking disabled, slice of x includes the assign', ['dynamic-environment-resolution']),
			shell,
			envWithXThenX,
			['3@x'],
			envWithXThenX,
			{ flowrConfig: noTrack }
		);
	});
}));

describe('Custom Environment Slicing of closures', withTreeSitter(parser => {
	const sec = (s: string) => decorateLabelContext(label(s, ['name-normal', 'function-calls']), ['dataflow']);
	const keeps = (name: string, code: string, criterion: SlicingCriterion, expected: { kept?: readonly string[], dropped?: readonly string[] }) => assertSliceKeeps(sec(name), parser, code, criterion, expected);
	const alias = 'e <- new.env()\nf <- e\nassign("x", 1, envir = f)\nprint(get("x", envir = e))';
	keeps('domains:env write through an alias is seen', alias, '4@print', { kept: ['assign("x", 1, envir = f)', 'f <- e'] });
	const distinct = 'e1 <- new.env()\ne2 <- new.env()\nassign("x", 1, envir = e1)\nassign("x", 2, envir = e2)\nprint(get("x", envir = e1))';
	keeps('domains:env two environments are kept apart', distinct, '5@print', { kept: ['assign("x", 1, envir = e1)'], dropped: ['assign("x", 2, envir = e2)'] });
	const overwrite = 'e <- new.env()\nassign("x", 1, envir = e)\nf <- e\nassign("x", 2, envir = f)\nprint(get("x", envir = e))';
	keeps('domains:env a surely aliased environment is overwritten', overwrite, '5@print', { kept: ['assign("x", 2, envir = f)'], dropped: ['assign("x", 1, envir = e)'] });
	const factory = 'mk <- function() { n <- 0; function() { n <<- n + 1; n } }\na <- mk()\nb <- mk()\na()\na()\nprint(b())';
	keeps('domains:env closures of one factory do not share state', factory, '6@print', { kept: ['b <- mk()'], dropped: ['a <- mk()', 'a()'] });
	const counter = (rest: string) => `mk <- function() { n <- 0; function() { n <<- n + 1; n } }\n${rest}`;
	keeps('domains:env interleaved calls of another closure are not needed', counter('a <- mk()\nb <- mk()\na()\nb()\nprint(a())'), '6@print', { kept: ['\na()'], dropped: ['b <- mk()', 'b()'] });
	keeps('domains:env an alias of a closure shares its state', counter('a <- mk()\nb <- a\na()\nprint(b())'), '5@print', { kept: ['\na()'] });
	keeps('domains:env a closure created in a loop shares state with its later calls', counter('for(i in 1:2) {\n  a <- mk()\n  a()\n}\nprint(a())'), '6@print', { kept: ['a()\n'] });
	keeps('domains:env closures stored in a list keep their calls', counter('cs <- lapply(1:2, function(i) mk())\ncs[[1]]()\nprint(cs[[1]]())'), '4@print', { kept: ['cs[[1]])()'] });
	keeps('domains:env a closure called through a function keeps that call', counter('g <- function() a()\na <- mk()\nb <- mk()\ng()\nprint(a())'), '6@print', { kept: ['g()'] });
	keeps('domains:env a closure of a global counter shares state', 'mk <- function() function() { n <<- n + 1; n }\nn <- 0\na <- mk()\nb <- mk()\na()\nprint(b())', '6@print', { kept: ['\na()'] });
	const frame = (rest: string) => `f <- function() {\n  v <- 1\n  g <- function() v\n  environment()\n}\na <- f()\n${rest}`;
	keeps('domains:env a method reads what an alias of its object writes', frame('b <- a\nb$v <- 2\nprint(a$g())'), '9@print', { kept: ['b <- a', 'b$v <- 2'] });
	keeps('domains:env a method reads what assign writes through an alias', frame('b <- a\nassign("v", 2, b)\nprint(a$g())'), '9@print', { kept: ['b <- a', 'assign("v", 2, b)'] });
	keeps('domains:env a method taken from its object still sees its writes', frame('g <- a$g\na$v <- 2\nprint(g())'), '9@print', { kept: ['a$v <- 2'] });

	const inList = (rest: string) => `e <- new.env()\nl <- list(env = e)\n${rest}`;
	keeps('domains:env a write through a list element is seen', inList('l$env$n <- 42\nprint(e$n)'), '4@print', { kept: ['l <- list(env = e)', 'l$env$n <- 42'] });
	keeps('domains:env a write through an element by position is seen', inList('l[[1]]$n <- 42\nprint(e$n)'), '4@print', { kept: ['l[[1]]$n <- 42'] });
	keeps('domains:env a variable bound to a list element is an alias', inList('x <- l$env\nx$n <- 42\nprint(e$n)'), '5@print', { kept: ['x <- l$env', 'x$n <- 42'] });
	keeps('domains:env a write through a nested list is seen', 'e <- new.env()\nl <- list(a = list(env = e))\nl$a$env$n <- 42\nprint(e$n)', '4@print', { kept: ['l$a$env$n <- 42'] });
	keeps('domains:env a write through an environment in an environment is seen', 'e <- new.env()\ns <- new.env()\ns$p <- e\ns$p$n <- 42\nprint(e$n)', '5@print', { kept: ['s$p <- e', 's$p$n <- 42'] });
	keeps('domains:env a list keeps its environment when the variable is bound anew', inList('e <- new.env()\ne$n <- 1\nl$env$n <- 42\nprint(e$n)'), '6@print', { kept: ['e$n <- 1'], dropped: ['l$env$n <- 42'] });

	const callee = (read: string) => `f <- function() {\n  k <- 5\n  g()\n}\ng <- function() ${read}\nprint(f())`;
	for(const read of ['parent.frame()$k', '{ p <- parent.frame(); p[["k"]] }', 'sys.frame(sys.nframe() - 1)$k', '{ h <- function() parent.frame(2)$k; h() }']) {
		keeps(`domains:env ${read} reads the binding of the caller`, callee(read), '6@print', { kept: ['k <- 5'] });
	}
	keeps('domains:env the default of a parameter names the frame of the caller', callee('0').replace('function() 0', 'function(p = parent.frame()) p$k'), '6@print', { kept: ['k <- 5'] });
	keeps('domains:env the default of a parameter names the top level', 'k <- 3\ng <- function(p = parent.frame()) p$k\nprint(g())', '3@print', { kept: ['k <- 3'] });

	const given = (rest: string) => `a <- 0\ne <- new.env()\ne$a <- 1\nf <- function() a <<- 2\nenvironment(f) <- e\n${rest}`;
	keeps('domains:env a function writes into the environment it is given', given('f()\nprint(e$a)'), '7@print', { kept: ['environment(f) <- e', '\nf()'], dropped: ['a <- 0'] });
	keeps('domains:env a function given an environment leaves the global binding', given('f()\nprint(a)'), '7@print', { kept: ['a <- 0'] });
	for(const evaluation of ['local({ a <- 1; f <- function() a <<- 2 }, envir = e)', 'evalq({ a <- 1; f <- function() a <<- 2 }, e)']) {
		keeps(`domains:env a function created by ${evaluation.slice(0, 5)} writes into its environment`, `e <- new.env()\n${evaluation}\ne$f()\nprint(e$a)`, '4@print', { kept: ['e$f)()'] });
	}

	const setter = 'function(x) { if(!missing(x)) store <<- x; store }';
	keeps('domains:env every write of an active field runs its function', `store <- 0\ne <- new.env()\nmakeActiveBinding("v", ${setter}, e)\ne$v <- 4\ne$v <- 5\nprint(store)`, '6@print', { kept: ['e$v <- 5'] });
	keeps('domains:env a read of a written active field runs its function', `store <- 0\ne <- new.env()\nmakeActiveBinding("v", ${setter}, e)\ne$v <- 4\nstore <- 9\nprint(e$v)`, '6@print', { kept: ['store <- 9'] });
	keeps('domains:env an active binding may name its function', `store <- 0\nf <- ${setter}\nh <- f\nmakeActiveBinding("v", h, environment())\nv <- 4\nv <- 5\nprint(store)`, '7@print', { kept: ['h <- f', 'v <- 5'] });

	for(const write of ['local({ e$n <- 2 })', 'local(e[["n"]] <- 2)', 'local(e$n <- 2, envir = new.env())', 'local(local(e$n <- 2))', 'with(list(k = 2), e$n <- k)', 'with(new.env(), e$n <- 2)', 'g <- new.env()\nevalq(e$n <- 2, g)', 'local(e$n <- 2, envir = e)']) {
		keeps(`domains:env ${write} changes the environment bound around it`, `e <- new.env()\ne$n <- 1\n${write}\nprint(e$n)`, `${write.includes('\n') ? 5 : 4}@print`, { kept: ['e$n <- 2', 'e[["n"]] <- 2', 'e$n <- k'].filter(w => write.includes(w)) });
	}
	keeps('domains:env an attribute set in local reaches the environment', 'e <- new.env()\nlocal(attr(e, "a") <- 1)\nprint(attr(e, "a"))', '3@print', { kept: ['attr(e, "a") <- 1'] });
	keeps('domains:env a list changed in local is a copy', 'l <- list(f = print, b = 1)\nl$b <- 2\nlocal(l$b <- 3)\nprint(l$b)', '4@print', { kept: ['l$b <- 2'], dropped: ['l$b <- 3'] });
	keeps('domains:env a returned list changed in local is a copy', 'mk <- function() list(f = print, b = 1)\nl <- mk()\nl$b <- 2\nlocal(l$b <- 3)\nprint(l$b)', '5@print', { kept: ['l$b <- 2'], dropped: ['l$b <- 3'] });

	for(const read of ['with(e, a + 0)', 'with(e, a)', 'local({ z <- a; z }, envir = e)', 'evalq(a, e)', 'get("a", envir = e)']) {
		keeps(`domains:env ${read} sees the variables around the environment as they are now`, `a <- 1\ne <- new.env()\na <- 2\nprint(${read})`, '4@print', { kept: ['a <- 2'], dropped: ['a <- 1'] });
	}
	keeps('domains:env a function called in an environment is the current one', 'h <- function() 1\ne <- new.env()\nh <- function() 2\nprint(with(e, h()))', '4@print', { kept: ['h <- function() 2'], dropped: ['h <- function() 1'] });
	keeps('domains:env a returned environment sees the frame it was created in', 'mk <- function() { a <- 5; new.env() }\na <- 1\ne <- mk()\nprint(with(e, a + 0))', '4@print', { kept: ['a <- 5'], dropped: ['a <- 1'] });

	for(const run of ['with(e, f())', 'y <- with(e, f())', 'local(f(), envir = e)', 'evalq(f(), e)', 'eval(quote(f()), e)', 'eval(quote(f()))']) {
		for(const write of ['e$x <- 9', 'assign("x", 9, envir = e)']) {
			keeps(`domains:env ${run} writes ${write}`, `e <- new.env()\ne$x <- 4\nf <- function() ${write}\n${run}\nprint(e$x)`, '5@print', { kept: [write, run.replace('y <- ', '')] });
		}
	}
	keeps('domains:env a call evaluated in an environment leaves later writes to it', 'e <- new.env()\nh <- function() 1\nf <- function() e$x <- 9\ny <- with(e, h())\nf()\nprint(e$x)', '6@print', { kept: ['e$x <- 9', '\nf()'] });
	keeps('domains:env what the expression and what its calls write may both hold', 'e <- new.env()\nf <- function() assign("x", 9, envir = e)\nwith(e, { x <- 2; f() })\nprint(e$x)', '4@print', { kept: ['assign("x", 9, envir = e)'] });
	for(const evaluation of ['with(e, a <<- 3)', 'local({ a <<- 3 }, envir = e)']) {
		keeps(`domains:env ${evaluation} binds around the environment`, `e <- new.env()\na <- 1\n${evaluation}\nprint(a)`, '4@print', { kept: ['a <<- 3'] });
	}

	for(const read of ['eval(quote(v), e)', 'evalq(v, e)', 'with(e, v)', 'local(v, envir = e)']) {
		keeps(`domains:env ${read} forces the promise in the environment`, `e <- new.env()\ndelayedAssign("v", { options(digits = 3); 3 }, assign.env = e)\nr <- ${read}\nprint(pi)`, '4@print', { kept: ['options(digits = 3)', read] });
	}
	keeps('domains:env an environment stored in an empty list is shared', 's <- list()\ns$q <- 1\ne <- new.env()\ns$p <- e\ns$p$n <- 42\nprint(e$n)', '6@print', { kept: ['s$p <- e', 's$p$n <- 42'] });
	keeps('domains:env a list holding an environment is not that environment', 's <- list()\ne <- new.env()\ne$n <- 1\ns$p <- e\ns$n <- 5\nprint(e$n)', '6@print', { kept: ['e$n <- 1'], dropped: ['s$n <- 5'] });
	for(const [list, call] of [['0', 'f(list(env = e))'], ['l <- list(env = e)', 'f(l)']] as const) {
		keeps(`domains:env ${call} writes into the environment in the list`, `e <- new.env()\n${list}\nf <- function(l) l$env$n <- 4\n${call}\nprint(e$n)`, '5@print', { kept: ['l$env$n <- 4', call] });
	}
	keeps('domains:env a function writes into the environment of a list around it', 'e <- new.env()\nl <- list(env = e)\nf <- function() l$env$n <- 4\nf()\nprint(e$n)', '5@print', { kept: ['l$env$n <- 4', '\nf()'] });
	keeps('domains:env the function given an environment by a call sees later writes', 'e <- new.env()\nk <- 1\nf <- function() k\ng <- `environment<-`(f, e)\ne$k <- 6\nprint(g())', '6@print', { kept: ['`environment<-`(f, e)', 'e$k <- 6'] });

	const table = (rest: string) => `library(data.table)\ndt <- data.table(a = 1)\n${rest}`;
	for(const change of ['lst$d[, z := 1L]', 'lst[[1]][, z := 1L]', 'set(lst$d, j = "z", value = 1L)', 'x <- lst$d\nx[, z := 1L]']) {
		keeps(`domains:env ${change} changes the table in the list`, table(`lst <- list(d = dt)\n${change}\nprint(dt$z)`), `${change.includes('\n') ? 6 : 5}@print`, { kept: ['lst <- list(d = dt)', change.split('\n')[0]] });
	}
	keeps('domains:env a table changed shows in the list holding it', table('lst <- list(d = dt)\ndt[, z := 1L]\nprint(lst$d$z)'), '5@print', { kept: ['dt[, z := 1L]'] });
	keeps('domains:env a table in parentheses is changed in place', table('(dt)[, z := 1L]\nprint(dt$z)'), '4@print', { kept: ['z := 1L'] });
	keeps('domains:env the other tables of a list stay as they are', table('b <- data.table(a = 2)\nlst <- list(dt, b)\nlst[[2]][, z := 1L]\nprint(dt$a)'), '6@print', { dropped: ['z := 1L'] });

	for(const [name, params, body] of [
		['a parameter', 'x, length', 'length <- 7; length(x)'],
		['a default', 'x, length = function(x) 5', 'length <- 7; length(x)'],
		['a local function', 'x', 'length <- function(x) 100; length <- 7; length(x)'],
		['a parameter under a condition', 'x, length', 'if(x[1] > 0) length <- 7; length(x)'],
		['a parameter twice', 'x, length', 'length <- 6; length <- 7; length(x)'],
		['a parameter for a closure', 'x, length', 'length <- 7; k <- function() length(x); k()'],
		['a local function from a closure', 'x', 'length <- function(x) 100; g <- function() length <<- 7; g(); length(x)']
	] as const) {
		keeps(`domains:env a value hides ${name} from a call`, `f <- function(${params}) { ${body} }\nprint(f(1:3))`, '2@print', { kept: [body.includes('<<-') ? 'length <<- 7' : 'length <- 7'] });
	}
	keeps('domains:env a value hiding no function is not needed by a call', 'sum <- 7\nprint(sum(1:3))', '2@print', { dropped: ['sum <- 7'] });

	/** the slice for the `print` ending the program */
	const last = (title: string, code: string, expected: Parameters<typeof keeps>[3]) => keeps(`domains:env ${title}`, code, `${code.split('\n').length}@print`, expected);
	const env = 'e <- new.env()\ne$x <- 1\n';
	for(const alias of ['if(TRUE) e', '(e)', '{ e }', 'invisible(e)', 'local(e)', 'switch("a", a = e)', 'id(e)', 'init(3, env = e)', 'get0()']) {
		last(`${alias} names the environment`, `${env}id <- function(z) z\ninit <- function(a, env) { env$k <- a; invisible(env) }\nget0 <- function() e\ng <- ${alias}\ng$x <- 5\nprint(e$x)`, { kept: ['g$x <- 5', `g <- ${alias}`] });
	}
	last('a function handed an alias writes into the environment', `${env}f <- function(z) z$x <- 5\nf(if(TRUE) e)\nprint(e$x)`, { kept: ['z$x <- 5'] });
	last('a function handing back a list gives a copy', 'id <- function(z) z\nl <- list(a = 1)\nm <- id(l)\nm$a <- 2\nprint(l$a)', { dropped: ['m$a <- 2'] });

	for(const change of ['for(x in list(e, g)) x$x <- 5', 'l <- list(g, e); for(x in l) assign("x", 5, envir = x)', 'l <- list(a = e); for(x in l) x[["x"]] <- 5']) {
		last(`${change} writes into each environment`, `g <- new.env()\n${env}${change}\nprint(e$x)`, { kept: [change.replace(/.*; /, '')] });
	}
	last('a loop variable holding a list is a copy', 'l <- list(list(v = 1))\nfor(x in l) x$v <- 5\nprint(l[[1]]$v)', { dropped: ['x$v <- 5'] });
	for(const change of ['for(x in l) x[, a := 0L]', 'm <- l; for(x in m) set(x, j = "a", value = 0L)', 'f(l$d)', 'g(l[["d"]])', 'lapply(l, f)']) {
		for(const [elements, read] of [['data.table(a = 1)', 'l$d$a'], ['dt', 'dt$a']] as const) {
			last(`${change} changes ${read} of the list of ${elements}`, table(`f <- function(x) x[, a := 0L]\ng <- function(y) f(y)\nl <- list(d = ${elements})\n${change}\nprint(${read})`), { kept: [change.replace('m <- l; ', '')] });
		}
	}

	for(const write of ['e$x <- 5', 'assign("x", 5, envir = e)']) {
		last(`${write} of a callee within a function is seen after the function`, `${env}g <- function(x) { ${write}; 2 }\nfoo <- function(x) g(x)\nb <- foo(1)\nprint(e$x)`, { kept: [write, 'foo(1)'] });
		last(`${write} of a method a generic of R dispatches to is seen after it`, `${env}length.cnt <- function(x) { ${write}; 2L }\na <- structure(1, class = "cnt")\nb <- length(a)\nprint(e$x)`, { kept: [write, 'length(a)'] });
		for(const read of ['e$x', 'get("x", envir = e)']) {
			last(`${write} of a callee is seen by ${read} in the calling function`, `${env}g <- function() ${write}\nh <- function() g()\nf <- function() { h(); ${read} }\nprint(f())`, { kept: [write, 'h()'] });
		}
	}
	last('a write two closures away is seen in the function around them', 'f <- function() {\ne <- new.env()\ninc <- function() e$n <- 1\ntwice <- function() inc()\ntwice()\ne$n\n}\nprint(f())', { kept: ['e$n <- 1', '\n        twice()'] });

	for(const data of ['list(p = 1)', 'data.frame(p = 1)']) {
		last(`within on a free ${data} needs all it defines`, `l <- ${data}\nf <- function() within(l, { q <- 3; r <- 2 })\nprint(f())`, { kept: ['q <- 3', 'r <- 2'] });
	}

	for(const read of ['with(e, a + 0)', 'local(a, envir = e)', 'get("a", envir = e)', 'eval(quote(a), e)']) {
		last(`${read} sees what is written into the parent environment`, `q <- new.env()\np <- new.env(parent = q)\ne <- new.env(parent = p)\nq$a <- 4\nprint(${read})`, { kept: ['q$a <- 4'] });
		last(`${read} for a free environment does not see the frame of the function`, `a <- 1\ne <- new.env()\nf <- function() { a <- 9; ${read} }\na <- 2\nprint(f())`, { kept: ['a <- 2'] });
	}
	last('a variable bound again is not the parent', 'p <- new.env()\np$a <- 3\ne <- new.env(parent = p)\np <- new.env()\np$a <- 4\nprint(with(e, a))', { kept: ['p$a <- 3'], dropped: ['p$a <- 4'] });

	for(const body of ['g(list(env = k))', 'l <- list(env = k); g(l)', 'l <- list(env = k); l$env$x <- 5', 'h(list(env = k))']) {
		last(`${body} in a function writes into the environment it is handed`, `${env}g <- function(l) l$env$x <- 5\nh <- function(m) g(m)\nf <- function(k) { ${body}; 0 }\nr <- f(e)\nprint(e$x)`, { kept: ['l$env$x <- 5', 'f(e)'] });
	}
	last('an environment in a list handed on is changed for the function making both', 'g <- function() { e <- new.env(); l <- list(env = e); f(l); e$n }\nf <- function(l) { l$env$n <- 4; 0 }\nprint(g())', { kept: ['l$env$n <- 4', 'f(l)'] });
	for(const block of ['{ f(); exists("x") }', 'if(TRUE) { f(); exists("x") }']) {
		last(`${block} sees the removal of the function`, `x <- 1\nf <- function() rm(x, envir = globalenv())\nr <- ${block}\nprint(r)`, { kept: ['rm(x, envir = globalenv())', 'f()'] });
	}
	last('a read before the removal does not need it', 'x <- 1\nf <- function() rm(x, envir = globalenv())\nprint(x)', { dropped: ['rm(x'] });
}));
