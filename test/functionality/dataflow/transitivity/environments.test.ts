import { describe } from 'vitest';
import { withTreeSitter } from '../../_helper/shell';
import { resolvesLikeR, sliceMatchesR, type TransitivityCase, testing } from './transitivity';

describe('Transitivity through environments and super assignments, checked against R', withTreeSitter(parser => {
	describe('super assignments and assign', () => {
		const cases: readonly TransitivityCase[] = [
			{ name: 'assign to the global environment two calls deep', code: 'f <- function() assign("z", 4, envir = .GlobalEnv)\ng <- function() f()\ng()\nprint(z)' },
			{ name: 'a super assignment stops at the enclosing frame', code: 'x <- 0\nf <- function() { x <- 1; g <- function() x <<- 2; g(); x }\nprint(f())' },
			{ name: 'a super assignment leaves the global alone', code: 'x <- 0\nf <- function() { x <- 1; g <- function() x <<- 2; g(); x }\nf()\nprint(x)' },
			{ name: 'assign into the caller frame', code: 'f <- function() assign("w", 3, envir = parent.frame())\ng <- function() { f(); w }\nprint(g())' },
			{ name: 'a super assignment creating a global two frames up', code: 'f <- function() { g <- function() qq <<- 8; g() }\nf()\nprint(qq)' },
			{ name: 'a super assignment through a returned function', code: 'n <- 1\nmk <- function() function() n <<- n * 3\ninc <- mk()\ninc()\ninc()\nprint(n)' },
			{ name: 'a super assignment by a function stored in a list', code: 'n <- 0\nl <- list(up = function() n <<- 5)\nl$up()\nprint(n)' },
			{ name: 'a super assignment the callee never runs', code: 'n <- 0\nf <- function(go) if(go) n <<- 5\nf(FALSE)\nprint(n)' },
			{ name: 'assign with a computed name', code: 'f <- function(nm) assign(nm, 2, envir = .GlobalEnv)\nf("v")\nprint(v)' },
			{ name: 'assign to the top environment of a function', code: 'f <- function() assign("z", 4, envir = topenv())\nf()\nprint(z)' }
		];
		for(const c of cases) {
			sliceMatchesR(parser, c);
		}
	});

	describe('environments', () => testing(['environment-sharing'], () => {
		const cases: readonly TransitivityCase[] = [
			{ name: 'local keeps its definitions', code: 'x <- 1\ny <- local({ x <- 2; x + 1 })\nprint(x)' },
			{ name: 'local returns its last value', code: 'k <- 5\ny <- local({ x <- k; x + 1 })\nprint(y)' },
			{ name: 'an environment read by a function', code: 'e <- new.env()\nassign("a", 5, envir = e)\nf <- function(env) get("a", envir = env)\nprint(f(e))' },
			{ name: 'an environment keeps what it holds when its parent changes', code: 'e <- new.env()\ne$y <- 1\nparent.env(e) <- emptyenv()\nprint(e$y)' },
			{ name: 'an environment changed by a function', code: 'e <- new.env()\nset <- function(env) env$v <- 6\nset(e)\nprint(e$v)' },
			{ name: 'an environment changed two calls deep', code: 'e <- new.env()\nset <- function(env, x) assign("v", x, envir = env)\nup <- function(env) set(env, 7)\nup(e)\nprint(get("v", envir = e))' },
			{ name: 'a function named like assign changing an environment two calls deep', code: 'e <- new.env()\nassign <- function(env) env$v <- 7\nup <- function(env) {\n  assign(env)\n  4\n}\nup(e)\nprint(e$v)' },
			{ name: 'a function named like get changing an environment two calls deep', code: 'e <- new.env()\nget <- function(env) env$v <- 7\nup <- function(env) {\n  get(env)\n  4\n}\nup(e)\nprint(e$v)' },
			{ name: 'a function named like quote changing an environment two calls deep', code: 'e <- new.env()\nquote <- function(env) env$v <- 7\nup <- function(env) {\n  quote(env)\n  4\n}\nup(e)\nprint(e$v)' },
			{ name: 'a function named like an attached package export changing an environment two calls deep', code: 'suppressWarnings(library(data.table, logical.return = TRUE))\ne <- new.env()\nset <- function(env) env$v <- 7\nup <- function(env) {\n  set(env)\n  4\n}\nup(e)\nprint(e$v)', sigdb: true },
			{ name: 'an environment changed two calls deep with $', code: 'e <- new.env()\nset <- function(env) env$v <- 7\nup <- function(env) set(env)\nup(e)\nprint(e$v)' },
			{ name: 'an environment changed by a function after another change', code: 'e <- new.env()\nset <- function(env, x) {\n  env$a <- 1\n  env$v <- x\n}\nk <- 7\nset(e, k)\nprint(e$v)' },
			{ name: 'an environment changed under a condition before another change', code: 'e <- new.env()\nset <- function(env, x) {\n  if(x > 3) env$a <- 1\n  env$v <- x\n}\nup <- function(env, x) set(env, x)\nk <- 7\nup(e, k)\nprint(e$v)' },
			{ name: 'an environment changed more calls deep than flowR tells apart', code: `e <- new.env()\nset1 <- function(env, x) { env$a <- 1; env$v <- x }\n${Array.from({ length: 12 }, (_, i) => `set${i + 2} <- function(env, x) set${i + 1}(env, x)`).join('\n')}\nk <- 7\nset13(e, k)\nprint(e$v)` },
			{ name: 'with over a list', code: 'd <- list(a = 2)\nk <- 3\nprint(with(d, a * k))' },
			{ name: 'evalq into an environment', code: 'e <- new.env()\nk <- 4\nevalq(m <- k, e)\nprint(get("m", e))' },
			{ name: 'a function environment replaced', code: 'f <- function() z\nenvironment(f) <- list2env(list(z = 13))\nprint(f())' },
			{ name: 'a local function capturing a local', code: 'g <- local({ s <- 2; function(v) v * s })\nprint(g(5))' },
			{ name: 'an environment shared by two closures', code: 'e <- new.env()\nput <- function(v) assign("x", v, envir = e)\ntake <- function() get("x", envir = e)\nput(12)\nprint(take())' },
			{ name: 'sys.function frames with local', code: 'k <- 2\nf <- function() local(k * 3)\nprint(f())' },
			{ name: 'assign under a name a parameter holds', code: 'reg <- new.env()\nregister <- function(name, f) assign(name, f, envir = reg)\nk <- 3\nregister("h", function() k)\nprint(reg$h())' },
			{ name: 'assign under a name a parameter holds from a variable', code: 'reg <- new.env()\nregister <- function(name, f) assign(name, f, envir = reg)\nk <- 3\nnm <- "h"\nregister(nm, function() k)\nprint(reg$h())' },
			{ name: 'assign under a name built from a parameter', code: 'reg <- new.env()\nregister <- function(name, f) assign(paste0("on_", name), f, envir = reg)\nk <- 3\nregister("h", function() k)\nprint(reg$on_h())' },
			{ name: 'assign under names of two calls', code: 'reg <- new.env()\nregister <- function(name, f) assign(name, f, envir = reg)\nk <- 3\nj <- 4\nregister("h", function() k)\nregister("g", function() j)\nprint(reg$g())', dropped: 'k <- 3' },
			{ name: 'assign into an environment handed over under a name handed over', code: 'reg <- new.env()\nregister <- function(env, name, f) assign(name, f, envir = env)\nk <- 3\nregister(reg, "h", function() k)\nprint(reg$h())' },
			{ name: 'assign into the calling frame under a name a parameter holds', code: 'set <- function(name, v) assign(name, v, envir = parent.frame())\nset("x", 5)\nprint(x)' },
			{ name: 'assign into the global environment under a name a parameter holds', code: 'set <- function(name, v) assign(name, v, envir = .GlobalEnv)\nf <- function() set("x", 6)\nf()\nprint(x)' },
			{ name: 'get of a name a parameter holds', code: 'reg <- new.env()\nk <- 3\nassign("h", function() k, envir = reg)\nfetch <- function(name) get(name, envir = reg)\nprint(fetch("h")())' },
			{ name: 'get from an environment a free variable names', code: 'reg <- new.env()\nk <- 3\nassign("h", function() k, envir = reg)\nfetch <- function() get("h", envir = reg)\nprint(fetch()())' },
			{ name: 'exists of a name a parameter holds', code: 'reg <- new.env()\nassign("h", 1, envir = reg)\nhas <- function(name) exists(name, envir = reg)\nprint(has("h"))' },
			{ name: 'rm of a name a parameter holds', code: 'reg <- new.env()\nassign("h", 1, envir = reg)\ndrop <- function(name) rm(list = name, envir = reg)\ndrop("h")\nprint(exists("h", envir = reg))' },
			{ name: 'rm from an environment a free variable names', code: 'reg <- new.env()\nassign("h", 1, envir = reg)\ndrop <- function() rm("h", envir = reg)\ndrop()\nprint(exists("h", envir = reg))' },
			{ name: 'rm from the global environment of a name a parameter holds', code: 'x <- 1\ndrop <- function(n) rm(list = n, envir = .GlobalEnv)\ndrop("x")\nprint(exists("x"))' },
			{ name: 'rm two calls deep of a name a parameter holds', code: 'x <- 1\ndrop <- function(n) rm(list = n, envir = .GlobalEnv)\nf <- function() drop("x")\nf()\nprint(exists("x"))' },
			{ name: 'a dollar assignment into an environment a parameter holds', code: 'reg <- new.env()\nregister <- function(env, f) env$h <- f\nk <- 3\nregister(reg, function() k)\nprint(reg$h())' },
			{ name: 'a dollar assignment into an environment at two calls', code: 'reg <- new.env()\nregister <- function(env, f) env$h <- f\nk <- 3\nj <- 4\nregister(reg, function() k)\nregister(reg, function() j)\nprint(reg$h())', dropped: 'k <- 3' },
			{ name: 'a double bracket assignment into an environment a parameter holds', code: 'reg <- new.env()\nregister <- function(env, f) env[["h"]] <- f\nk <- 3\nregister(reg, function() k)\nprint(reg$h())' },
			{ name: 'a dollar assignment into a list a parameter holds', code: 'l <- list(h = function() 1)\nset <- function(x, f) { x$h <- f; x }\nk <- 3\nl2 <- set(l, function() k)\nprint(l$h())', dropped: 'k <- 3' },
			{ name: 'a double bracket assignment into an environment at two calls', code: 'reg <- new.env()\nregister <- function(env, f) env[["h"]] <- f\nk <- 3\nj <- 4\nregister(reg, function() k)\nregister(reg, function() j)\nprint(reg$h())', dropped: 'k <- 3' },
			{ name: 'assign into an environment handed over at two calls', code: 'reg <- new.env()\nregister <- function(env, f) assign("h", f, envir = env)\nk <- 3\nj <- 4\nregister(reg, function() k)\nregister(reg, function() j)\nprint(reg$h())', dropped: 'k <- 3' },
			{ name: 'a dollar assignment into an environment at two calls read by get', code: 'reg <- new.env()\nregister <- function(env, f) env$h <- f\nk <- 3\nj <- 4\nregister(reg, function() k)\nregister(reg, function() j)\nprint(get("h", envir = reg)())', dropped: 'k <- 3' },
			{ name: 'get of names parameters hold at two calls', code: 'reg <- new.env()\nassign("a", 1, envir = reg)\nk <- 2\nassign("b", k, envir = reg)\nfetch <- function(n) get(n, envir = reg)\nx <- fetch("a")\ny <- fetch("b")\nprint(y)' },
			{ name: 'assign two calls deep under a name a parameter holds', code: 'reg <- new.env()\nregister <- function(name, f) assign(name, f, envir = reg)\nk <- 3\nsetup <- function() register("h", function() k)\nsetup()\nprint(reg$h())' }
		];
		for(const c of cases) {
			sliceMatchesR(parser, c);
		}
	}));

	describe('environments handed to functions whose body flowR does not see', () => testing(['environment-sharing'], () => {
		const cases: readonly TransitivityCase[] = [
			{ name: 'a package function writing into a new environment', code: 'e <- new.env()\nrlang::env_poke(e, "k", 3)\nprint(e$k)' },
			{ name: 'a package function writing through a copy of the environment', code: 'e <- new.env()\nh <- e\nrlang::env_poke(h, "k", 3)\nprint(e$k)' },
			{ name: 'a package function binding into the global environment', code: 'rlang::env_bind(globalenv(), kk = 5)\nprint(kk)' },
			{ name: 'a package function writing into an environment made from a list', code: 'e <- as.environment(list(a = 1))\nrlang::env_poke(e, "a", 2)\nprint(e$a)' },
			{ name: 'a package function writing into an environment rlang made', code: 'e <- rlang::env()\nrlang::env_poke(e, "k", 3)\nprint(e$k)' },
			{ name: 'a package function writing into another environment', code: 'e <- new.env()\ng <- new.env()\nrlang::env_poke(g, "k", 3)\nprint(e$k)', dropped: 'env_poke' },
			{ name: 'a package function writing into an environment handed to a function of the program', code: 'e <- new.env()\nf <- function(x) rlang::env_poke(x, "k", 3)\nf(e)\nprint(e$k)' },
			{ name: 'a package function writing into an environment handed through two functions', code: 'e <- new.env()\nf <- function(x) rlang::env_poke(x, "k", 3)\ng <- function(y) f(y)\ng(e)\nprint(e$k)' },
			{ name: 'a package function writing into another environment handed to a function', code: 'e <- new.env()\nd <- new.env()\nf <- function(x) rlang::env_poke(x, "k", 3)\nf(d)\nprint(e$k)', dropped: 'f(d)' },
			{ name: 'names bound in another environment handed to a function', code: 'e <- new.env()\nd <- new.env()\nf <- function(x) rlang::env_bind(x, k = 3, j = 4)\nf(d)\nprint(e$k)', dropped: 'f(d)' },
			{ name: 'a function bound in an environment handed to a function', code: 'e <- new.env()\nw <- 1\nf <- function(x) list2env(list(k = function() w <<- 2), x)\nf(e)\ne$k()\nprint(w)' },
			{ name: 'a package function writing into an environment another package function made', code: 'e <- rlang::child_env(globalenv())\nrlang::env_poke(e, "k", 3)\nprint(e$k)' },
			{ name: 'a package function writing into an R6 object', code: 'library(R6)\nC <- R6Class("C", public = list(n = 0))\no <- C$new()\nrlang::env_poke(o, "n", 9)\nprint(o$n)', sigdb: true },
			{ name: 'a data.table sorted in place', code: 'library(data.table)\ndt <- data.table(a = c(2, 1))\nsetorder(dt, a)\nprint(dt$a)', sigdb: true },
			{ name: 'data.table columns reordered in place', code: 'library(data.table)\ndt <- data.table(a = 1, b = 2)\nsetcolorder(dt, c("b", "a"))\nprint(names(dt))', sigdb: true },
			{ name: 'a data frame turned into a data.table in place', code: 'library(data.table)\nd <- data.frame(a = 1)\nsetDT(d)\nprint(class(d)[1])', sigdb: true },
			{ name: 'a data frame piped into setDT', code: 'library(data.table)\nd <- data.frame(a = 1)\nd |> setDT()\nprint(class(d)[1])', sigdb: true }
		];
		for(const c of cases) {
			sliceMatchesR(parser, c);
		}
	}));

	describe('values', () => {
		resolvesLikeR(parser, 'a super assignment through a returned function', 'n <- 1\nmk <- function() function() n <<- 3\ninc <- mk()\ninc()\ncat(n)', '5@n');
		resolvesLikeR(parser, 'assign to the global environment two calls deep', 'f <- function() assign("z", 4, envir = .GlobalEnv)\ng <- function() f()\ng()\ncat(z)', '4@z');
		resolvesLikeR(parser, 'local keeps its definitions', 'x <- 1\ny <- local({ x <- 2; x + 1 })\ncat(x)', '3@x');
		resolvesLikeR(parser, 'local returns its last value', 'y <- local({ x <- 2; x + 1 })\ncat(y)', '2@y');
		resolvesLikeR(parser, 'assign under a name a parameter holds', 'reg <- new.env()\nset <- function(name, v) assign(name, v, envir = reg)\nset("a", 1)\nset("b", 2)\ny <- get("b", envir = reg)\ncat(y)', '5@y');
		resolvesLikeR(parser, 'get of a name a parameter holds', 'reg <- new.env()\nassign("a", 1, envir = reg)\nassign("b", 2, envir = reg)\nfetch <- function(name) get(name, envir = reg)\ny <- fetch("b")\ncat(y)', '5@y');
		resolvesLikeR(parser, 'a dollar assignment into an environment a parameter holds', 'e <- new.env()\nset <- function(env, v) env$x <- v\nset(e, 1)\nset(e, 2)\ny <- get("x", envir = e)\ncat(y)', '5@y');
		resolvesLikeR(parser, 'a dollar assignment into a closure environment handed over', 'mk <- function() { v <- 1; function() v }\ng <- mk()\nput <- function(env, x) env$v <- x\nput(environment(g), 4)\ny <- g()\ncat(y)', '5@y');
		resolvesLikeR(parser, 'get without an environment of a name a parameter holds', 'k <- 1\nj <- 2\nf <- function(n) get(n)\ny <- f("j")\ncat(y)', '4@y');
		resolvesLikeR(parser, 'get without an environment sees the frame of the call', 'k <- 1\nf <- function(n) { k <- 7; get(n) }\ny <- f("k")\ncat(y)', '3@y');
		resolvesLikeR(parser, 'get without an environment sees the frame of the definition', 'mk <- function() { k <- 5; function(n) get(n) }\nk <- 1\nf <- mk()\ny <- f("k")\ncat(y)', '4@y');
		resolvesLikeR(parser, 'get without an environment sees a local written after the definition', 'mk <- function() { f <- function(n) get(n); k <- 5; f }\nk <- 1\nf <- mk()\ny <- f("k")\ncat(y)', '4@y');
		resolvesLikeR(parser, 'get without an environment sees a global written after the definition', 'k <- 1\nf <- function(n) { get(n) }\nk <- 9\ny <- f("k")\ncat(y)', '4@y');
		resolvesLikeR(parser, 'a super assignment the callee never runs', 'n <- 0\nf <- function(go) if(go) n <<- 5\nf(FALSE)\ncat(n)', '4@n');
		resolvesLikeR(parser, 'get of a name a parameter holds after assign of names parameters hold', 'reg <- new.env()\nset <- function(n, v) assign(n, v, envir = reg)\nset("a", 1)\nset("b", 2)\nfetch <- function(n) get(n, envir = reg)\ny <- fetch("b")\ncat(y)', '6@y');
		resolvesLikeR(parser, 'get of a name a parameter holds at two calls', 'reg <- new.env()\nassign("a", 1, envir = reg)\nassign("b", 2, envir = reg)\nfetch <- function(n) get(n, envir = reg)\nx <- fetch("a")\ny <- fetch("b")\ncat(y)', '6@y');
		resolvesLikeR(parser, 'get of a name a parameter holds from an environment a parameter holds', 'e1 <- new.env()\ne2 <- new.env()\nassign("a", 1, envir = e1)\nassign("a", 2, envir = e2)\nfetch <- function(env, n) get(n, envir = env)\nx <- fetch(e1, "a")\ny <- fetch(e2, "a")\ncat(y)', '8@y');
		resolvesLikeR(parser, 'get of a name a parameter holds two calls deep', 'reg <- new.env()\nassign("a", 1, envir = reg)\nassign("b", 2, envir = reg)\nfetch <- function(n) get(n, envir = reg)\nlookup <- function(m) fetch(m)\nx <- lookup("a")\ny <- lookup("b")\ncat(y)', '8@y');
		resolvesLikeR(parser, 'a dollar read of a top-level dollar write', 'e <- new.env()\ne$x <- 1\ny <- e$x\ncat(y)', '4@y');
		resolvesLikeR(parser, 'a double bracket read of a top-level double bracket write', 'e <- new.env()\ne[["x"]] <- 1\ny <- e[["x"]]\ncat(y)', '4@y');
		resolvesLikeR(parser, 'a dollar read of an assign', 'e <- new.env()\nassign("x", 2, envir = e)\ny <- e$x\ncat(y)', '4@y');
		resolvesLikeR(parser, 'a dollar read of an overwritten dollar write', 'e <- new.env()\ne$x <- 1\ne$x <- 3\ny <- e$x\ncat(y)', '5@y');
		resolvesLikeR(parser, 'a dollar read of a write through an alias', 'e <- new.env()\nd <- e\nd$x <- 6\ny <- e$x\ncat(y)', '5@y');
		resolvesLikeR(parser, 'a dollar read of a write by a function', 'e <- new.env()\nset <- function(env, v) env$x <- v\nset(e, 1)\nset(e, 2)\ny <- e$x\ncat(y)', '5@y');
		resolvesLikeR(parser, 'a dollar read inside a function of a write into a free environment', 'e <- new.env()\ne$x <- 7\nf <- function() e$x\ny <- f()\ncat(y)', '5@y');
		resolvesLikeR(parser, 'a dollar read after an unknown write', 'e <- new.env()\ne$x <- 1\nassign(Sys.getenv("FLOWR_UNSET_NAME", "x"), 2, envir = e)\ny <- e$x\ncat(y)', '5@y', { imprecise: 'the name assign writes is unknown' });
		resolvesLikeR(parser, 'a dollar read after the environment goes to list2env', 'e <- new.env()\ne$x <- 1\nlist2env(list(x = 5), envir = e)\ny <- e$x\ncat(y)', '5@y', { imprecise: 'list2env writes names flowR does not track' });
		resolvesLikeR(parser, 'a dollar read of what list2env makes without an environment', 'z <- list2env(list(b = 1))\ny <- z$b\ncat(y)', '2@y');
		resolvesLikeR(parser, 'list2env without an environment binds nothing where it runs', 'b <- 2\nz <- list2env(list(b = 1))\ny <- b\ncat(y)', '3@y');
		resolvesLikeR(parser, 'a dollar read of what a list piped into list2env binds', 'e <- new.env()\nlist(x = 4) |> list2env(e)\ny <- e$x\ncat(y)', '3@y', { imprecise: 'list2env writes names flowR does not track' });
		resolvesLikeR(parser, 'local in the empty environment', 'e <- emptyenv()\ny <- local(1, envir = e)\ncat(y)', '2@y');
		resolvesLikeR(parser, 'a dollar read of a list', 'e <- list(x = 1)\ne$x <- 2\ny <- e$x\ncat(y)', '4@y', { imprecise: 'the fields of a list, which a write copies, are not tracked' });
		resolvesLikeR(parser, 'get without an environment of a name a parameter holds at two calls', 'k <- 1\nj <- 2\nf <- function(n) get(n)\nx <- f("k")\ny <- f("j")\ncat(y)', '5@y');
		resolvesLikeR(parser, 'a dollar read after a conditional dollar write', 'e <- new.env()\ne$x <- 1\nif(nchar(Sys.getenv("HOME")) > 0) e$x <- 2\ny <- e$x\ncat(y)', '4@y', { imprecise: 'either write may hold' });
		resolvesLikeR(parser, 'a dollar read after a write into part of the field', 'e <- new.env()\ne$x <- 1\ne$x[2] <- 5\ny <- e$x[2]\ncat(y)', '4@y', { imprecise: 'a write into part of a field is not its value' });
		resolvesLikeR(parser, 'a dollar read in a loop writing the field', 'e <- new.env()\ne$x <- 0\nfor(i in 1:3) {\n  y <- e$x\n  e$x <- i\n}\ncat(y)', '4@y', { imprecise: 'a later run sees what an earlier one writes' });
		resolvesLikeR(parser, 'a dollar read after a function replaces the field of a free environment', 'e <- new.env()\ne$x <- 1\nf <- function() e$x <- 9\nf()\ny <- e$x\ncat(y)', '5@y', { imprecise: 'the replacement in the body is not replayed' });
		resolvesLikeR(parser, 'a dollar read after the environment goes to a function writing it', 'e <- new.env()\ne$x <- 1\nf <- function(env) { env$x <- 5; NULL }\nl <- lapply(list(e), f)\ny <- e$x\ncat(y)', '5@y', { imprecise: 'the environment escapes into a list' });
		resolvesLikeR(parser, 'a dollar read inside a function of a write after its definition', 'e <- new.env()\ne$x <- 1\nf <- function() e$x\ne$x <- 2\ny <- f()\ncat(y)', '5@y');
		resolvesLikeR(parser, 'a dollar read inside a function at two calls', 'e <- new.env()\nf <- function() e$x\ne$x <- 1\na <- f()\ne$x <- 2\ny <- f()\ncat(y)', '6@y');
		resolvesLikeR(parser, 'a dollar read of a local environment', 'f <- function() {\n  e <- new.env()\n  e$x <- 3\n  e$x\n}\ny <- f()\ncat(y)', '6@y');
		resolvesLikeR(parser, 'a dollar read after local and evalq write', 'e <- new.env()\ne$x <- 1\nlocal(x <- 4, envir = e)\nevalq(z <- 7, e)\ny <- e$x + e$z\ncat(y)', '5@y');
		resolvesLikeR(parser, 'a double bracket read of a write through a copy', 'e <- new.env()\ne$x <- 1\nd <- e\nd[["x"]] <- 6\ny <- e[["x"]]\ncat(y)', '5@y');
		resolvesLikeR(parser, 'a dollar read of a write by a function at two calls', 'reg <- new.env()\nregister <- function(env, v) env$h <- v\nregister(reg, 3)\nregister(reg, 4)\ny <- reg$h\ncat(y)', '5@y');
	});
}));
