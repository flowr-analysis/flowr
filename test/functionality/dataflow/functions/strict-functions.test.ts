import { NodeId } from '../../../../src/r-bridge/lang-4.x/ast/model/processing/node-id';
import { assert, describe, test } from 'vitest';
import { withTreeSitter } from '../../_helper/shell';
import { SlicingCriterion } from '../../../../src/slicing/criterion/parse';
import { Dataflow } from '../../../../src/dataflow/graph/df-helper';
import { Ternary } from '../../../../src/util/logic';
import { FunctionSemantics } from '../../../../src/dataflow/fn/function-semantics';
import { decorateLabelContext, label } from '../../_helper/label';
import { analyze } from '../../_helper/analyzer';


describe('is-strict-function', withTreeSitter(ts => {
	/**
	 * Checks the verdict for the definition the criterion points at, and the verdict for each of the
	 * parameters named in `params`.
	 */
	function testStrict(name: string, code: string, criterion: SlicingCriterion, expected: Ternary, params: Record<string, Ternary> = {}) {
		test(`${name} (${criterion} is ${expected} strict)`, async() => {
			const analyzer = await analyze(ts, code);
			const idMap = (await analyzer.normalize()).idMap;
			const id = SlicingCriterion.tryParse(criterion, idMap);
			assert.isDefined(id, `could not resolve criterion ${criterion}`);
			const graph = (await analyzer.dataflow()).graph;
			const strictness = FunctionSemantics.strictness([id], graph, { ctx: analyzer.inspectContext() })[id];
			try {
				assert.strictEqual(strictness.strict, expected);
				for(const [param, want] of Object.entries(params)) {
					const found = Object.entries(strictness.parameters)
						.find(([p]) => NodeId.recoverName(Number(p), idMap) === param);
					assert.isDefined(found, `no parameter ${param}`);
					assert.strictEqual(found[1], want, `parameter ${param}`);
				}
			} catch(e) {
				console.error(`Error while testing ${criterion} in code:\n${code}`);
				console.log('DFG', Dataflow.visualize.mermaid.url(graph));
				throw e;
			}
		});
	}

	testStrict('a plain read forces', 'f <- function(x) x + 1', '1@function', Ternary.Always, { x: Ternary.Always });
	testStrict('no read forces nothing', 'f <- function(x) 1', '1@function', Ternary.Never, { x: Ternary.Never });
	testStrict('nothing to force', 'f <- function() 1', '1@function', Ternary.Always);
	testStrict('a read under a condition may force', 'f <- function(x) if(runif(1) > .5) x', '1@function', Ternary.Maybe, { x: Ternary.Maybe });
	testStrict('a condition itself forces', 'f <- function(x) if(x) 1 else 2', '1@function', Ternary.Always, { x: Ternary.Always });
	testStrict('a read in a loop may force', 'f <- function(x) for(i in 1:3) print(x)', '1@function', Ternary.Maybe, { x: Ternary.Maybe });
	testStrict('a read in a nested function may force', 'f <- function(x) function() x', '1@function', Ternary.Maybe, { x: Ternary.Maybe });
	testStrict('quoting does not force', 'f <- function(x) quote(x)', '1@function', Ternary.Never, { x: Ternary.Never });
	testStrict('one lazy parameter is enough', 'f <- function(x, y) x', '1@function', Ternary.Never, { x: Ternary.Always, y: Ternary.Never });
	testStrict('an unresolved call may force', 'f <- function(x) unknownFn(x)', '1@function', Ternary.Maybe, { x: Ternary.Maybe });
	testStrict('a callee that reads forces', 'g <- function(y) y\nf <- function(x) g(x)', '2@function', Ternary.Always, { x: Ternary.Always });
	testStrict('a callee that ignores does not', 'g <- function(y) 1\nf <- function(x) g(x)', '2@function', Ternary.Never, { x: Ternary.Never });
	testStrict('the whole argument travels', 'g <- function(y) 1\nf <- function(x) g(x + 1)', '2@function', Ternary.Never, { x: Ternary.Never });
	testStrict('a recursive read still forces', 'f <- function(n) if(n > 0) f(n - 1) else 0', '1@function', Ternary.Always, { n: Ternary.Always });
	testStrict('a definition under a condition is judged by its own body', 'if(runif(1) > .5) f <- function(x) x', '1@function', Ternary.Always, { x: Ternary.Always });

	/* what a call takes as written or puts off */
	testStrict('missing does not force', 'f <- function(x) missing(x)', '1@function', Ternary.Never, { x: Ternary.Never });
	testStrict('but a read next to it does', 'f <- function(x) { if(missing(x)) 1 else 2; x }', '1@function', Ternary.Always, { x: Ternary.Always });
	testStrict('substitute does not force', 'f <- function(x) substitute(x)', '1@function', Ternary.Never, { x: Ternary.Never });
	testStrict('force does', 'f <- function(x) force(x)', '1@function', Ternary.Always, { x: Ternary.Always });
	testStrict('on.exit may never run', 'f <- function(x) on.exit(print(x))', '1@function', Ternary.Maybe, { x: Ternary.Maybe });
	testStrict('switch reads what it switches on', 'f <- function(x, y) switch(x, a = y, b = 1)', '1@function', Ternary.Maybe, { x: Ternary.Always, y: Ternary.Maybe });
	testStrict('the second operand may be skipped', 'f <- function(x, y) x && y', '1@function', Ternary.Maybe, { x: Ternary.Always, y: Ternary.Maybe });
	testStrict('a default is only reached when the argument is left out', 'f <- function(x, y = x) y', '1@function', Ternary.Maybe, { x: Ternary.Maybe, y: Ternary.Always });
	testStrict('unless the body reads it too', 'f <- function(x, y = x) { x; y }', '1@function', Ternary.Always, { x: Ternary.Always, y: Ternary.Always });
	testStrict('calling a parameter forces it', 'f <- function(g) g(1)', '1@function', Ternary.Always, { g: Ternary.Always });
	testStrict('an argument reaches whatever `...` reaches', 'f <- function(...) sum(...)', '1@function', Ternary.Always);
	testStrict('a chain carries the verdict of its end', 'h <- function(c) 1\ng <- function(b) h(b)\nf <- function(a) g(a)', '3@function', Ternary.Never, { a: Ternary.Never });
	/* a call of either never returns, so whenever it does it has forced its argument */
	testStrict('mutual recursion without a way out forces vacuously', 'g <- function(b) f(b)\nf <- function(a) g(a)', '2@function', Ternary.Always, { a: Ternary.Always });
	testStrict('recursion forcing on its way out', 'f <- function(n, x) if(n > 0) f(n - 1, x) else x', '1@function', Ternary.Always, { x: Ternary.Always });
	testStrict('recursion never forcing on its way out', 'f <- function(n, x) if(n > 0) f(n - 1, x) else 0', '1@function', Ternary.Maybe, { x: Ternary.Maybe });
	testStrict('branches that all force', 'f <- function(c, x) if(c) x + 1 else print(x)', '1@function', Ternary.Always, { x: Ternary.Always });
	testStrict('branches that do not all force', 'f <- function(c, x) if(c) x', '1@function', Ternary.Maybe, { x: Ternary.Maybe });

	/* dispatch: the method chosen at run time decides */
	const s3 = 'f <- function(x, y) UseMethod("f")\nf.default <- function(x, y) x\nf.numeric <- function(x, y) y';
	testStrict('the generic is judged by its methods', s3, '1@function', Ternary.Maybe, { x: Ternary.Always, y: Ternary.Maybe });
	testStrict('a method is judged by its own body', s3, '2@function', Ternary.Never, { x: Ternary.Always, y: Ternary.Never });
	testStrict('methods agreeing settle the question', 'f <- function(x) UseMethod("f")\nf.default <- function(x) x\nf.numeric <- function(x) x + 1', '1@function', Ternary.Always, { x: Ternary.Always });
	testStrict('the dispatch object is forced even when no method reads it', 'f <- function(x, y) UseMethod("f")\nf.default <- function(x, y) 1', '1@function', Ternary.Maybe, { x: Ternary.Always, y: Ternary.Maybe });
	testStrict('a named object moves what the dispatch forces', 'f <- function(x, y) UseMethod("f", y)\nf.default <- function(x, y) 1', '1@function', Ternary.Maybe, { x: Ternary.Maybe, y: Ternary.Always });
	testStrict('a computed generic forces the object as a literal one does', 'f <- function(x, y) UseMethod(paste0("", "f"))\nf.default <- function(x, y) 1', '1@function', Ternary.Maybe, { x: Ternary.Always, y: Ternary.Maybe });
	testStrict('a computed generic with a named object', 'f <- function(x, y) UseMethod(paste0("", "f"), y)\nf.default <- function(x, y) 1', '1@function', Ternary.Maybe, { x: Ternary.Maybe, y: Ternary.Always });
	testStrict('S4 dispatches on its object as well', 'setGeneric("g", function(x) standardGeneric("g"))\nsetMethod("g", "numeric", function(x) x)', '1@function', Ternary.Always, { x: Ternary.Always });

	/* what `NextMethod` reaches decides for the method holding it */
	const next = 'f <- function(x, y) UseMethod("f")\nf.a <- function(x, y) NextMethod()\nf.default <- function(x, y) ';
	testStrict('the next method forces what this one does not', next + 'y', '2@function', Ternary.Always, { x: Ternary.Always, y: Ternary.Always });
	testStrict('and leaves it open when it forces nothing', next + '1', '2@function', Ternary.Maybe, { x: Ternary.Always, y: Ternary.Maybe });
	testStrict('next methods disagreeing leave it open', 'f <- function(x, y) UseMethod("f")\nf.a <- function(x, y) NextMethod()\nf.b <- function(x, y) y\nf.default <- function(x, y) 1', '2@function', Ternary.Maybe, { y: Ternary.Maybe });

	/* arguments travelling on */
	testStrict('`...` carries the verdict of what it reaches', 'g <- function(a) a\nf <- function(...) g(...)', '2@function', Ternary.Always);
	testStrict('and stays lazy when that leaves it alone', 'g <- function(a) 1\nf <- function(...) g(...)', '2@function', Ternary.Never);
	testStrict('building the argument list of do.call forces it', 'g <- function(a) 1\nf <- function(x) do.call("g", list(x))', '2@function', Ternary.Always, { x: Ternary.Always });
	testStrict('a method of an object flowR cannot resolve is open', 'f <- function(y) obj$m(y)', '1@function', Ternary.Maybe, { y: Ternary.Maybe });
	testStrict('so is one reached through a list', 'l <- list(m = function(x) x)\nf <- function(y) l$m(y)', '2@function', Ternary.Maybe, { y: Ternary.Maybe });

	/* what the analysis must not claim */
	testStrict('a dispatch in a branch decides nothing on its own', 'f <- function(x) if(runif(1) > .5) UseMethod("f")\nf.default <- function(x) x', '1@function', Ternary.Maybe, { x: Ternary.Maybe });
	testStrict('nor does one in a loop', 'f <- function(x) for(i in 1:2) UseMethod("f")\nf.default <- function(x) x', '1@function', Ternary.Maybe, { x: Ternary.Maybe });
	testStrict('a name of its own beats the built-in the code shadows', 'f <- function(x) { missing <- function(a) a; missing(x) }', '1@function', Ternary.Always, { x: Ternary.Always });
	testStrict('and reports what that name does instead', 'f <- function(x) { missing <- function(a) 1; missing(x) }', '1@function', Ternary.Never, { x: Ternary.Never });
	testStrict('a factory is not a call of what it is handed', 'f <- function(x) Negate(function(i) x)', '1@function', Ternary.Maybe, { x: Ternary.Maybe });
	/* `match.arg` states its `arg` as a value it computes from, which is what the verdict follows */
	testStrict('a stated value is evaluated', 'f <- function(x = c("a", "b")) match.arg(x)', '1@function', Ternary.Always, { x: Ternary.Always });
	testStrict('what cannot be reached forces nothing', 'f <- function(x) { stop("boom"); x }', '1@function', Ternary.Never, { x: Ternary.Never });
	testStrict('nor does a branch that is never taken', 'f <- function(x) if(FALSE) x', '1@function', Ternary.Never, { x: Ternary.Never });

	/* which argument reaches which parameter */
	for(const body of ['if(x) return(1); y', 'if(x) return(1); y; 2', 'if(x) return(1); y + 1', 'if(x) return(1); (y)', 'if(x) return(1); { y }', 'if(x) return(1); return(y)', 'if(x) return(1); y()', 'if(x) return(1); y$a', 'if(x) return(1); if(y) 1 else 2',
		'if(x) return(1); for(i in y) 1', 'if(x) return(1); while(y) 1', 'if(x) return(1); z <- y', 'if(x) return(1); y[1] <- 2', 'if(x) return(1); -y', 'if(x) return(1); switch(y, a = 1)', 'if(x) return(1); !y && x', 'if(x) { return(1) } else { 2 }; y', 'if(x) 1 else return(1); y', 'for(i in x) if(i) return(1); y', 'x && return(1); y']) {
		testStrict(`an early return leaves the rest unread (${body})`, `f <- function(x, y) { ${body} }`, '1@function', Ternary.Maybe, { x: Ternary.Always, y: Ternary.Maybe });
	}
	testStrict('what precedes the return is read', 'f <- function(x, y) { y; if(x) return(1); 2 }', '1@function', Ternary.Always, { x: Ternary.Always, y: Ternary.Always });
	testStrict('so is what returns on every way', 'f <- function(x, y) { if(x) return(y); y }', '1@function', Ternary.Always, { x: Ternary.Always, y: Ternary.Always });
	testStrict('an error is no early return', 'f <- function(x, y) { if(x) stop("no"); y }', '1@function', Ternary.Always, { x: Ternary.Always, y: Ternary.Always });

	/* captured code may be run by the call capturing it, and a name in it may be that of a column, checked in R */
	for(const body of ['with(x, y)', 'with(x, f(y))', 'with(x, y + 1)', 'within(x, b <- y)', 'subset(x, a > y)', 'dplyr::filter(x, a > y)', '{ on.exit(close(y)); x }', 'tryCatch(x, finally = y)', 'replicate(x, y)', 'Reduce(y, x)', 'setdiff(x, y)', 'intersect(x, y)', 'vctrs::vec_size_common(x, .call = y)', 'rlang::arg_match(x, error_call = y)',
		'{ bquote(.(y)); x }', '{ ~ y; x }', '{ z ~ y; x }', '{ ggplot2::aes(y); x }', 'purrr::map(x, ~ .x + y)', 'purrr::reduce(x, paste, sep = y)', 'purrr::map(x, function(i) i + y)', 'get(x)']) {
		testStrict(`nothing is certain of y in ${body}`, `f <- function(x, y) ${body}`, '1@function', Ternary.Maybe, { x: Ternary.Always, y: Ternary.Maybe });
	}
	testStrict('raising an error names its call', 'f <- function(x, y) rlang::abort(x, call = y)', '1@function', Ternary.Always, { x: Ternary.Always, y: Ternary.Always });
	testStrict('a function of the program is not the one of base it masks', 'outer <- function(y) y\nf <- function(x) outer(x)', '2@function', Ternary.Always, { x: Ternary.Always });
	testStrict('a method a library function may dispatch to says nothing of the function', 'dim.perm <- function(x, ...) 1\nf <- function(x, y) vctrs::vec_rbind(x, .names_to = y)', '2@function', Ternary.Maybe, { x: Ternary.Maybe, y: Ternary.Maybe });
	for(const body of ['quote(y)', 'substitute(y)', 'expression(y)', 'alist(y)', 'missing(y)', 'x$y', 'bquote(y)']) {
		testStrict(`y is never read in ${body}`, `f <- function(x, y) { x; ${body} }`, '1@function', Ternary.Never, { x: Ternary.Always, y: Ternary.Never });
	}
	testStrict('asking for a variable by name leaves it alone', 'f <- function(x) exists("x")', '1@function', Ternary.Never, { x: Ternary.Never });
	testStrict('asking for one of a mode may not', 'f <- function(x) exists("x", mode = "function")', '1@function', Ternary.Maybe, { x: Ternary.Maybe });
	testStrict('getting the variable reads it', 'f <- function(x) get("x")', '1@function', Ternary.Always, { x: Ternary.Always });

	/* a definition has to hold for calls the program does not show, so what it makes of a formal says nothing */
	for(const [what, body] of [['a flag left at its default', 'if(!flag) y'], ['a flag compared', 'if(identical(flag, FALSE)) y'], ['a flag renamed', '{ k <- flag; if(!k) y }'], ['an early return', '{ if(flag) return(1); y }']] as const) {
		testStrict(`${what} may be set by another call`, `f <- function(x, y, flag = FALSE) ${body}\ng <- function(z) f(z, 2)`, '1@function', Ternary.Never, { x: Ternary.Never, y: Ternary.Maybe, flag: Ternary.Always });
	}
	testStrict('so may leaving out an argument every call of the program gives', 'f <- function(x, y) { if(missing(x)) return(1); y }\ng <- function(z) f(z, 2)', '1@function', Ternary.Never, { x: Ternary.Never, y: Ternary.Maybe });
	testStrict('a formal further out is no constant either', 'h <- function(flag = FALSE)\nfunction(y) if(!flag) y\ng <- function() h()', '2@function', Ternary.Maybe, { y: Ternary.Maybe });
	testStrict('a constant of the body still decides', 'f <- function(y) { flag <- FALSE; if(!flag) y }', '1@function', Ternary.Always, { y: Ternary.Always });

	for(const [what, body] of [['a closure', 'function() id(y)'], ['a closure never called', '{ h <- function() id(y); 1 }'], ['a default', '{ h <- function(z = id(y)) z; 1 }'], ['an unknown function', 'unknownFn(id(y))']] as const) {
		testStrict(`a call that forces may not run within ${what}`, `id <- function(q) q\nf <- function(y) ${body}`, '2@function', Ternary.Maybe, { y: Ternary.Maybe });
	}
	testStrict('nor where its value is ignored', 'id <- function(q) q\nlazy <- function(q) 1\nf <- function(y) lazy(id(y))', '3@function', Ternary.Never, { y: Ternary.Never });
	testStrict('but it does where its value is forced', 'id <- function(q) q\nf <- function(y) id(id(y))', '2@function', Ternary.Always, { y: Ternary.Always });

	/* `lapply(NULL, paste, stop("no"))` is `list()` */
	for(const call of ['lapply(x, paste, y)', 'sapply(x, `[[`, y)', 'vapply(x, paste, "", y)', 'vapply(x, paste, "", sep = y)', 'lapply(x, eval, envir = y)', 'apply(x, 1, paste, y)', 'tapply(x, x, paste, y)']) {
		testStrict(`no element asks for what is handed on (${call})`, `f <- function(x, y) ${call}`, '1@function', Ternary.Maybe, { x: Ternary.Always, y: Ternary.Maybe });
	}
	for(const call of ['lapply(x, y)', 'lapply(FUN = y, x)', 'mapply(paste, x, y)', 'Map(paste, x, y)', 'apply(x, y, sum)', 'apply(x, 1, y)', 'tapply(x, y, sum)', 'vapply(x, sum, y)', 'do.call(paste, list(x, y))']) {
		testStrict(`but the call evaluates the rest (${call})`, `f <- function(x, y) ${call}`, '1@function', Ternary.Always, { x: Ternary.Always, y: Ternary.Always });
	}

	/* what a method is handed it may ignore, and what R looks at on some ways only it does not always evaluate, each returns for some `x` in R 4.6 with `y` being `stop("evaluated")` */
	for(const call of ['format(x, nsmall = y)', 'print(x, digits = y)', 'as.data.frame(x, row.names = y)', 'stats::median(x, na.rm = y)',
		'getOption(x, y)', 'format(x, y)']) {
		testStrict(`nor is an argument evaluated that may be ignored (${call})`, `f <- function(x, y) ${call}`, '1@function', Ternary.Maybe, { x: Ternary.Always, y: Ternary.Maybe });
	}
	for(const call of ['paste(x, y)', 'paste(x, sep = y)', 'sd(x, na.rm = y)', 'sum(x, y)', 'sum(x, na.rm = y)', 'matrix(x, nrow = y)', 'gsub(y, "", x)', 'grepl("a", x, fixed = y)', 'nchar(x, type = y)', 'stop(x, y)',
		'sapply(x, sum, simplify = y)', 'vapply(x, sum, y)', 'cbind(x, y)', 'base::paste(x, y)', 'local({ x; y })', 'rnorm(x, y)', 'round(x, digits = y)', 'log(x, y)']) {
		testStrict(`but it is where R always does (${call})`, `f <- function(x, y) ${call}`, '1@function', Ternary.Always, { x: Ternary.Always, y: Ternary.Always });
	}

	for(const call of ['stopifnot(is.numeric(x), y > 0)', 'stopifnot("no" = x, y)', 'stats::integrate(x, 0, y)']) {
		testStrict(`nor does it return without what it checks (${call})`, `f <- function(x, y) ${call}`, '1@function', Ternary.Always, { x: Ternary.Always, y: Ternary.Always });
	}
	for(const call of ['seq(x, y)', 'seq(from = x, to = y)', 'seq(x[1], y)']) {
		testStrict(`a generic that only takes dots dispatches on the first of them (${call})`, `f <- function(x, y) ${call}`, '1@function', Ternary.Maybe, { x: Ternary.Always, y: Ternary.Maybe });
	}

	for(const call of ['.Internal(paste(x, y))', '.Internal(nobodyKnows(1, x + 1, list(y)))']) {
		testStrict(`the internal code of R gets values (${call})`, `f <- function(x, y) ${call}`, '1@function', Ternary.Always, { x: Ternary.Always, y: Ternary.Always });
	}

	testStrict('a method handing on to the generic it is one of', 'as.data.frame.units <- function(x, row.names = NULL) as.data.frame(unclass(x), row.names)', '1@function', Ternary.Maybe, { 'row.names': Ternary.Maybe });

	/* the definition is not what is called in the end, checked in R */
	for(const [what, code] of [
		['other formals', 'g <- function(args) 1\nformals(g) <- alist(new = , code = )'], ['another body', 'g <- function(args) 1\nbody(g) <- quote(args)'], ['a part of the body', 'g <- function(args) 1\nbody(g)[[2]] <- quote(args)'],
		['a template', 'g <- eval(bquote(function(args) .(quote(args))))'], ['a substituted one', 'g <- eval(substitute(function(args) b, list(b = quote(args))))'],
		['what makes it', 'mk <- function() { fun <- eval(bquote(function(args) .(1))); formals(fun) <- alist(new = ); fun }\ng <- mk()']
	] as const) {
		testStrict(`a function given ${what} may evaluate its arguments or not`, `${code}\nf <- function(x) g(x)`, `${code.split('\n').length + 1}@function`, Ternary.Maybe, { x: Ternary.Maybe });
	}
	testStrict('one only given another environment is what is written', 'g <- function(args) 1\nenvironment(g) <- globalenv()\nf <- function(x) g(x)', '3@function', Ternary.Never, { x: Ternary.Never });
	testStrict('nor does it matter what another one is given', 'h <- function(args) 1\ng <- function(args) 1\nbody(h) <- 2\nf <- function(x) g(x)', '4@function', Ternary.Never, { x: Ternary.Never });
	testStrict('and a template without a hole is complete', 'g <- eval(bquote(function(args) 1))\nf <- function(x) g(x)', '2@function', Ternary.Never, { x: Ternary.Never });

	/* each called in R, where all of them evaluate `y` */
	for(const body of ['eval(parse(text = "y"))', '{ z <- substitute(y); eval(z) }', 'glue::glue("{y}")', 'rlang::eval_tidy(rlang::enquo(y))', 'rlang::eval_bare(quote(y))', '{ z <- quote(y); eval(z) }',
		'do.call("sum", list(1, quote(y)))', '{ h <- match.call(); eval(h$y, parent.frame()) }', '{ s <- sys.call(); eval(s[[2]], parent.frame()) }']) {
		testStrict(`evaluated code may read what shows no read (${body})`, `f <- function(y) ${body}`, '1@function', Ternary.Maybe, { y: Ternary.Maybe });
	}
	testStrict('a symbol built from a known string is read where it is evaluated', 'f <- function(y) { n <- "y"; eval(as.name(n)) }', '1@function', Ternary.Always, { y: Ternary.Always });
	for(const body of ['glue::glue("{x}")', 'eval(quote(x))', 'do.call("sum", list(x))', 'substitute(y)', 'deparse(substitute(y))', 'exists("y")']) {
		testStrict(`but not what it does not name, nor is code evaluated that is only handed back (${body})`, `f <- function(x, y) ${body}`, '1@function', Ternary.Never, { y: Ternary.Never });
	}

	testStrict('arguments are matched by position', 'g <- function(p, q) p\nf <- function(a, b) g(b, a)', '2@function', Ternary.Never, { a: Ternary.Never, b: Ternary.Always });
	testStrict('and by name where one is written', 'g <- function(p, q) p\nf <- function(a, b) g(q = a, p = b)', '2@function', Ternary.Never, { a: Ternary.Never, b: Ternary.Always });
	testStrict('a name may be given in part', 'g <- function(value, other) value\nf <- function(a, b) g(val = a, oth = b)', '2@function', Ternary.Never, { a: Ternary.Always, b: Ternary.Never });

	/* every function reaches all the others, which is only feasible if what a cycle leaves open is reused */
	const ring = Array.from({ length: 12 }, (_, i) => {
		const others = Array.from({ length: 12 }, (_, j) => j).filter(j => j !== i).map(j => `g${j}(x)`).join('; ');
		return `g${i} <- function(x, y) { if(runif(1) > .5) { ${others} }; x + y }`;
	}).join('\n');
	testStrict('mutually recursive functions answer quickly', ring, '1@function', Ternary.Always, { x: Ternary.Always, y: Ternary.Always });

	test('a cycle answers the same whichever definition is asked first', async() => {
		const code = 'f <- function(a, b) if(a > 0) g(a - 1, b) else b\ng <- function(a, b) if(a > 1) h(a, b) else f(a, b)\nh <- function(a, b) { f(a - 1, b); g(a - 2, 1) }';
		const analyzer = await analyze(ts, code);
		const idMap = (await analyzer.normalize()).idMap;
		const graph = (await analyzer.dataflow()).graph;
		const ids = ['1@function', '2@function', '3@function'].map(c => SlicingCriterion.parse(c as SlicingCriterion, idMap));
		const forward = FunctionSemantics.strictness(ids, graph);
		for(const first of ids) {
			assert.deepStrictEqual(FunctionSemantics.strictness([first, ...ids.filter(i => i !== first)], graph), forward, `asking ${first} first`);
		}
	});

	describe('domains:promise', () => {
		const sec = (s: string) => decorateLabelContext(label(s, ['name-normal', 'function-calls']), ['dataflow']);
		async function strictOf(code: string, fn: SlicingCriterion) {
			const analyzer = await analyze(ts, code);
			const { idMap } = await analyzer.normalize();
			const id = SlicingCriterion.parse(fn, idMap);
			const strictness = FunctionSemantics.strictness([id], (await analyzer.dataflow()).graph, { ctx: analyzer.inspectContext() })[id];
			const byName = (p: string) => Object.entries(strictness.parameters).find(([k]) => NodeId.recoverName(Number(k), idMap) === p)?.[1];
			return { a: byName('a'), b: byName('b') };
		}
		test(sec('domains:promise a branch on a constant forces only one argument'), async() => {
			assert.deepEqual(await strictOf('f <- function(a, b) if(TRUE) a else b', '1@function'), { a: Ternary.Always, b: Ternary.Never });
		});
		test(sec('domains:promise a branch on a global constant forces only one argument'), async() => {
			assert.deepEqual(await strictOf('note <- function(x) {\n  cat("used\\n")\n  x\n}\ncond <- TRUE\nf <- function(a, b) if(cond) a else b\nf(note(1), note(2))', '6@function'), { a: Ternary.Always, b: Ternary.Never });
		});
		test(sec('domains:promise a branch on an unknown global may force either'), async() => {
			assert.deepEqual(await strictOf('f <- function(a, b) if(cond) a else b', '1@function'), { a: Ternary.Maybe, b: Ternary.Maybe });
		});
	});
}));
