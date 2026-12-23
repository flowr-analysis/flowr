import { describe } from 'vitest';
import { withTreeSitter } from '../../_helper/shell';
import { sliceMatchesR, type TransitivityCase } from './transitivity';

/** Slices of programs whose output depends on what flowR must follow, grouped by topic, each checked against what R prints. */
const groups: Readonly<Record<string, readonly TransitivityCase[]>> = {
	'Objects with reference semantics': [
		{ name: 'R6 field set by method', code: 'library(R6)\nC <- R6Class("C", public = list(v = 1, set = function(x) { self$v <- x; invisible(self) }))\no <- C$new()\no$set(5)\nprint(o$v)', sigdb: true },
		{ name: 'R6 chained', code: 'library(R6)\nC <- R6Class("C", public = list(v = 1, add = function(x) { self$v <- self$v + x; invisible(self) }))\no <- C$new()\no$add(2)$add(3)\nprint(o$v)', sigdb: true },
		{ name: 'R6 reference semantics alias', code: 'library(R6)\nC <- R6Class("C", public = list(v = 1))\no <- C$new()\np <- o\np$v <- 9\nprint(o$v)', sigdb: true },
		{ name: 'R6 initialize', code: 'library(R6)\nk <- 4\nC <- R6Class("C", public = list(v = NULL, initialize = function() self$v <- k))\no <- C$new()\nprint(o$v)', sigdb: true },
		{ name: 'R6 inheritance super', code: 'library(R6)\nA <- R6Class("A", public = list(f = function() 1))\nB <- R6Class("B", inherit = A, public = list(f = function() super$f() + 10))\nprint(B$new()$f())', sigdb: true },
		{ name: 'R6 private', code: 'library(R6)\nC <- R6Class("C", public = list(get = function() private$s, set = function(x) private$s <- x), private = list(s = 0))\no <- C$new()\no$set(7)\nprint(o$get())', sigdb: true },
		{ name: 'R6 active binding', code: 'library(R6)\nn <- 3\nC <- R6Class("C", active = list(a = function() n * 2))\no <- C$new()\nprint(o$a)', sigdb: true },
		{ name: 'R6 object passed to function', code: 'library(R6)\nC <- R6Class("C", public = list(v = 1))\nbump <- function(obj) obj$v <- obj$v + 1\no <- C$new()\nbump(o)\nprint(o$v)', sigdb: true },
		{ name: 'R6 method stored then called', code: 'library(R6)\nC <- R6Class("C", public = list(v = 1, set = function() self$v <- 4))\no <- C$new()\nm <- o$set\nm()\nprint(o$v)', sigdb: true },
		{ name: 'R6 clone independent', code: 'library(R6)\nC <- R6Class("C", public = list(v = 1))\no <- C$new()\np <- o$clone()\np$v <- 9\nprint(o$v)', sigdb: true },
		{ name: 'RC field set', code: 'A <- setRefClass("A", fields = list(v = "numeric"), methods = list(set = function(x) v <<- x))\na <- A$new(v = 1)\na$set(5)\nprint(a$v)' },
		{ name: 'RC alias', code: 'A <- setRefClass("A", fields = list(v = "numeric"))\na <- A$new(v = 1)\nb <- a\nb$v <- 8\nprint(a$v)' },
		{ name: 'RC callSuper', code: 'A <- setRefClass("A", methods = list(f = function() 1))\nB <- setRefClass("B", contains = "A", methods = list(f = function() callSuper() + 5))\nprint(B$new()$f())' },
		{ name: 'env alias', code: 'e <- new.env()\ne$v <- 1\np <- e\np$v <- 9\nprint(e$v)' },
		{ name: 'env in a list written by its name', code: 'e <- new.env()\ne$x <- 1\nl <- list(a = e)\ne$x <- 2\nprint(l$a$x)' },
		{ name: 'env put into a list written by its name', code: 'e <- new.env()\nl <- list()\nl$a <- e\ne$x <- 2\nprint(l$a$x)' },
		{ name: 'env put into an env written by its name', code: 'e <- new.env()\ni <- new.env()\ne$inner <- i\ni$v <- 3\nprint(e$inner$v)' },
		{ name: 'env passed to fn', code: 'e <- new.env()\ne$v <- 1\nbump <- function(x) x$v <- x$v + 1\nbump(e)\nprint(e$v)' },
		{ name: 'unknown object alias', code: 'mk <- function() { r <- new.env(); r$v <- 1; r }\no <- mk()\np <- o\np$v <- 9\nprint(o$v)' },
		{ name: 'environment as object', code: 'mk <- function() { e <- new.env(); e$v <- 1; e }\no <- mk()\nset <- function(x) x$v <- 5\nset(o)\nprint(o$v)' },
		{ name: 'dplyr mutate', code: 'library(dplyr)\nk <- 3\nd <- data.frame(a = 1:2)\nd <- d %>% mutate(b = a * k)\nprint(d$b)', sigdb: true },
		{ name: 'dplyr filter', code: 'library(dplyr)\nt <- 1\nd <- data.frame(a = 1:3)\nr <- filter(d, a > t)\nprint(nrow(r))', sigdb: true },
		{ name: 'data.table update by ref', code: 'library(data.table)\nk <- 5\nd <- data.table(a = 1:2)\nd[, b := a + k]\nprint(d$b)', sigdb: true },
		{ name: 'purrr map side effect', code: 'library(purrr)\nn <- 0\ninvisible(map(1:3, function(i) n <<- n + i))\nprint(n)', sigdb: true },
		{ name: 'data.table alias by ref', code: 'library(data.table)\nd <- data.table(a = 1:2)\ne <- d\ne[, a := 9L]\nprint(d$a)', sigdb: true },
		{ name: 'data.table alias reverse', code: 'library(data.table)\nd <- data.table(a = 1:2)\ne <- d\nd[, a := 9L]\nprint(e$a)', sigdb: true },
		{ name: 'data.table alias chain', code: 'library(data.table)\nd <- data.table(a = 1:2)\ne <- d\nf <- e\nf[, a := 9L]\nprint(d$a)', sigdb: true },
		{ name: 'data.table copy is independent', code: 'library(data.table)\nd <- data.table(a = 1:2)\ne <- copy(d)\ne[, a := 9L]\nprint(d$a)', sigdb: true },
		{ name: 'data.table changed in function', code: 'library(data.table)\nd <- data.table(a = 1:2)\nupd <- function(t) t[, a := 9L]\nupd(d)\nprint(d$a)', sigdb: true },
		{ name: 'data.table changed in function, alias read', code: 'library(data.table)\nd <- data.table(a = 1:2)\ne <- d\nupd <- function(t) t[, a := 9L]\nupd(d)\nprint(e$a)', sigdb: true },
		{ name: 'data.table changed in function, named arg', code: 'library(data.table)\nd <- data.table(a = 1:2)\nupd <- function(x, t) t[, a := x]\nupd(t = d, x = 9L)\nprint(d$a)', sigdb: true },
		{ name: 'data.table changed in function defined later', code: 'library(data.table)\nupd <- function(t) { t[, a := 9L]; invisible(NULL) }\nd <- data.table(a = 1:2)\nupd(d)\nprint(d$a)', sigdb: true },
		{ name: 'data.table copy passed', code: 'library(data.table)\nd <- data.table(a = 1:2)\nupd <- function(t) t[, a := 9L]\nupd(copy(d))\nprint(d$a)', sigdb: true },
		{ name: 'data.table in a list', code: 'library(data.table)\nd <- data.table(a = 1:2)\nl <- list(d = d)\nl$d[, z := 1L]\nprint(l$d$z)', sigdb: true },
		{ name: 'data.table in a list by index', code: 'library(data.table)\nd <- data.table(a = 1:2)\nl <- list(d = d)\nl[[1]][, z := 1L]\nprint(l$d$z)', sigdb: true },
		{ name: 'data.table in an environment', code: 'library(data.table)\nd <- data.table(a = 1:2)\ne <- new.env()\ne$d <- d\ne$d[, z := 1L]\nprint(e$d$z)', sigdb: true },
		{ name: 'data.table in a list changed in function', code: 'library(data.table)\nd <- data.table(a = 1:2)\nl <- list(d = d)\nupd <- function(x) x$d[, z := 1L]\ninvisible(upd(l))\nprint(l$d$z)', sigdb: true },
		{ name: 'data.table in a list set in function', code: 'library(data.table)\nd <- data.table(a = 1:2)\nl <- list(d = d)\nupd <- function(x) set(x$d, j = "z", value = 1L)\ninvisible(upd(l))\nprint(l$d$z)', sigdb: true },
		{ name: 'data.table made of an element of a list', code: 'library(data.table)\nl <- list(d = data.frame(a = 2:1))\nsetDT(l$d)\nprint(class(l$d))', sigdb: true },
		{ name: 'data.table in a list made a data frame', code: 'library(data.table)\nl <- list(d = data.table(a = 2:1))\nsetDF(l$d)\nprint(class(l$d))', sigdb: true },
		{ name: 'data.table in a list set to a variable', code: 'library(data.table)\nd <- data.table(a = 1:2)\nl <- list(d = d)\nk <- 1\nv <- 5L\nset(l[[k]], j = "a", value = v)\nprint(l$d$a)', sigdb: true },
		{ name: 'data.table changed in a chain', code: 'library(data.table)\nd <- data.table(a = 1:2)\nd[, x := 1L][, y := 2L][, z := 3L]\nprint(d$z)', sigdb: true },
		{ name: 'data.table subset changed in a chain', code: 'library(data.table)\nd <- data.table(a = 1:2)\ne <- d[a > 1][, z := 3L]\nprint(d$a)', sigdb: true, dropped: 'z :=' },
		{ name: 'data.table set by do.call', code: 'library(data.table)\nd <- data.table(a = 1:2)\ndo.call("set", list(d, j = "a", value = 0L))\nprint(d$a)', sigdb: true },
		{ name: 'data.table set by do.call with arguments in a variable', code: 'library(data.table)\nd <- data.table(a = 1:2)\nargs <- list(d, j = "a", value = 0L)\ndo.call(set, args)\nprint(d$a)', sigdb: true },
		{ name: 'data.table renamed by do.call in function', code: 'library(data.table)\nd <- data.table(a = 1:2)\nupd <- function(t) do.call(setnames, list(t, "a", "b"))\ninvisible(upd(d))\nprint(names(d))', sigdb: true },
		{ name: 'data.table set by mapply', code: 'library(data.table)\nd <- data.table(a = 1:2)\ninvisible(mapply(set, list(d), j = "a", value = 0L))\nprint(d$a)', sigdb: true }
	],
	'Slices through replacements, evaluation, and files': [
		{ name: 'eval of code cut from itself', code: 'k <- 1\ncl <- expression(k <- 2, 1)\ncl <- cl[1]\neval(cl)\nprint(k)' },
		{ name: 'eval of code cut from a name bound again', code: 'x <- 7\na <- parse(text = "x <- 1")\nb <- a[1]\na <- parse(text = "y <- 5")\neval(b)\nprint(x)' },
		{ name: 'mget loop names', code: 'v1 <- 1\nv2 <- 2\nprint(unlist(mget(paste0("v", 1:2))))' }
	],
	'Lookups of names known only at runtime': [
		{ name: 'mget of computed names', code: 'v1 <- 1\nv2 <- 2\nprint(unlist(mget(paste0("v", 1:2))))' },
		{ name: 'get of a random name', code: 'v1 <- 1\nprint(get(sample(c("v1"), 1)))' },
		{ name: 'get of a random name in a function', code: 'f <- function() { a <- 3; get(sample(c("a"), 1)) }\nprint(f())' },
		{ name: 'get of a random global name in a function', code: 'a <- 4\nf <- function() get(sample(c("a"), 1))\nprint(f())' },
		{ name: 'get0 of a random name', code: 'v1 <- 5\nprint(get0(sample(c("v1"), 1)))' },
		{ name: 'get of a random name from an environment', code: 'e <- new.env()\nassign("v", 6, envir = e)\nprint(get(sample(c("v"), 1), envir = e))' },
		{ name: 'mget of a random name from an environment', code: 'e <- new.env()\nassign("v", 7, envir = e)\nprint(unlist(mget(sample(c("v"), 1), envir = e)))' },
		{ name: 'get of a runtime name, called', code: 'k <- 3\nh <- function() k\nprint(get(sample(c("h"), 1))())' },
		{ name: 'get of a runtime name, called through an alias', code: 'k <- 3\nh <- function() k\nf <- get(sample(c("h"), 1))\nprint(f())' },
		{ name: 'get of a runtime name, called with a side effect', code: 'n <- 0\nh <- function() n <<- 5\nget(sample(c("h"), 1))()\nprint(n)' },
		{ name: 'get of a runtime name, called in a function', code: 'k <- 3\nh <- function() k\nf <- function() get(sample(c("h"), 1))()\nprint(f())' },
		{ name: 'get of a runtime name, body kept through a variable', code: 'sq <- function(x) x^2\nn <- sample(c("sq"), 1)\nf <- get(n)\nprint(f(3))' },
		{ name: 'match.fun of a runtime name', code: 'sq <- function(x) x^2\nn <- sample(c("sq"), 1)\nf <- match.fun(n)\nprint(f(3))' },
		{ name: 'get of a runtime name, handed to sapply', code: 'sq <- function(x) x^2\nn <- sample(c("sq"), 1)\nprint(sapply(1:2, get(n)))' },
		{ name: 'get of a runtime name, handed to do.call', code: 'sq <- function(x) x^2\nn <- sample(c("sq"), 1)\nprint(do.call(get(n), list(3)))' },
		{ name: 'get of a runtime name, called as a parameter', code: 'sq <- function(x) x^2\nn <- sample(c("sq"), 1)\nap <- function(h) h(4)\nprint(ap(get(n)))' },
		{ name: 'get of a runtime name, never called', code: 'un <- function(x) {\n  x + 1\n}\nv <- 3\ny <- get(sample(c("v"), 1))\nprint(y)', dropped: 'x + 1' },
		{ name: 'get of an element of a vector', code: 'sq <- function(x) x^2\nfs <- c("a", "sq")\nf <- get(fs[2])\nprint(f(3))' },
		{ name: 'do.call of an element of a vector', code: 'sq <- function(x) x^2\nfs <- c("a", "sq")\ni <- 2\nprint(do.call(fs[i], list(3)))' },
		{ name: 'sapply of an element of a vector', code: 'sq <- function(x) x^2\nfs <- c("a", "sq")\nprint(sapply(1:2, fs[2]))' },
		{ name: 'several elements of a vector', code: 'x <- c(1, 2, 3)\ni <- c(1, 2)\nif(length(x[i]) > 1) z <- 5 else z <- 6\nprint(z)' },
		{ name: 'an element beyond the end of a vector', code: 'x <- c("p")\nif(is.na(x[2])) z <- 5 else z <- 6\nprint(z)' }
	],
	'Writes into the frames of callers': [
		{ name: 'parent.frame(2)', code: 'f <- function() g()\ng <- function() assign("y", 5, envir = parent.frame(2))\nh <- function() { y <- 1; f(); y }\nprint(h())' },
		{ name: 'parent.frame(3)', code: 'a <- function() b()\nb <- function() c2()\nc2 <- function() assign("y", 5, envir = parent.frame(3))\nh <- function() { y <- 1; a(); y }\nprint(h())' },
		{ name: 'parent.frame(2) reverse order', code: 'h <- function() { y <- 1; f(); y }\ng <- function() assign("y", 5, envir = parent.frame(2))\nf <- function() g()\nprint(h())' },
		{ name: 'parent.frame(2) to global', code: 'y <- 1\nf <- function() g()\ng <- function() assign("y", 5, envir = parent.frame(2))\nf()\nprint(y)' },
		{ name: 'parent.frame(2) evalq', code: 'f <- function() g()\ng <- function() evalq(y <- 5, parent.frame(2))\nh <- function() { y <- 1; f(); y }\nprint(h())' },
		{ name: 'parent.frame(2) dollar', code: 'f <- function() g()\ng <- function() { p <- parent.frame(2); p$y <- 5 }\nh <- function() { y <- 1; f(); y }\nprint(h())' },
		{ name: 'parent.frame(1) explicit', code: 'g <- function() assign("y", 5, envir = parent.frame(1))\nh <- function() { y <- 1; g(); y }\nprint(h())' }
	],
	'Reading the global frame through the environment of a function': [
		{ name: 'environment(g)$f()', code: 'f <- function() k\ng <- function() NULL\nk <- 22\nprint(environment(g)$f())' },
		{ name: 'environment(g)[[f]]()', code: 'f <- function() k\ng <- function() NULL\nk <- 22\nprint(environment(g)[["f"]]())' },
		{ name: 'env held in a variable', code: 'f <- function() k\ng <- function() NULL\nk <- 22\ne <- environment(g)\nprint(e$f())' },
		{ name: 'get from environment(g)', code: 'f <- function() k\ng <- function() NULL\nk <- 22\nprint(get("f", envir = environment(g))())' },
		{ name: 'value from environment(g)', code: 'g <- function() NULL\nk <- 22\nprint(environment(g)$k)' }
	],
	'Functions of base R handed a function by name through do.call': [
		{ name: 'mapply', code: 'add <- function(a, b) a + b\nprint(do.call(mapply, list("add", 1:2, 3:4)))' },
		{ name: 'sapply', code: 'add <- function(a) a + 1\nprint(do.call("sapply", list(1:2, FUN = "add")))' },
		{ name: 'Reduce', code: 'add <- function(a, b) a + b\nprint(do.call(Reduce, list("add", 1:4)))' }
	],
	'Quoted code handed on by do.call': [
		{ name: 'do.call quote never forced', code: 'n <- 0\nf <- function(a) 1\nr <- do.call(f, list(quote(n <- 5)))\nprint(n)' },
		{ name: 'do.call quote named', code: 'n <- 0\nf <- function(a) a\nr <- do.call(f, list(a = quote(n <- 5)))\nprint(n)' },
		{ name: 'do.call quote in variable', code: 'n <- 0\nq <- quote(n <- 5)\nf <- function(a) a\nr <- do.call(f, list(q))\nprint(n)' },
		{ name: 'do.call two quotes', code: 'n <- 0\nm <- 0\nf <- function(a, b) a + b\nr <- do.call(f, list(quote(n <- 5), quote(m <- 2)))\nprint(n + m)' },
		{ name: 'do.call quote', code: 'n <- 0\nf <- function(a) a\nr <- do.call(f, list(quote(n <- 5)))\nprint(n)' }
	],
	'Arguments an assignment does not name': [
		{ name: 'setMethod signature in a variable', code: 'setClass("P", representation(a = "numeric"))\ncls <- "P"\ninvisible(setGeneric("greet", function(obj) standardGeneric("greet")))\nsetMethod("greet", cls, function(obj) 7)\nx <- greet(new("P", a = 1))\nprint(x)' },
		{ name: 'setMethod arguments by name', code: 'setClass("P", representation(a = "numeric"))\ncls <- "P"\ninvisible(setGeneric("greet", function(obj) standardGeneric("greet")))\nsetMethod(definition = function(obj) 7, f = "greet", signature = cls)\nprint(greet(new("P", a = 1)))' },
		{ name: 'setMethod where', code: 'setClass("P", representation(a = "numeric"))\nw <- globalenv()\ninvisible(setGeneric("greet", function(obj) standardGeneric("greet")))\nsetMethod("greet", "P", function(obj) 7, where = w)\nprint(greet(new("P", a = 1)))' },
		{ name: 'assign into an environment by name', code: 'w <- globalenv()\nassign(envir = w, x = "x", value = 3)\nprint(x)' },
		{ name: 'assign inherits', code: 'i <- FALSE\nassign("x", 3, inherits = i)\nprint(x)' },
		{ name: 'assign pos', code: 'p <- 1\nassign("x", 3, pos = p)\nprint(x)' }
	],
	'Replacements with an empty index': [
		{ name: 'vector', code: 'x <- c(1, 2)\nv <- 8\nx[] <- v\nprint(x)' },
		{ name: 'matrix', code: 'x <- c(1, 2)\nv <- 8\nx <- matrix(1:4, 2)\nx[,] <- v\nprint(x)' },
		{ name: 'names', code: 'x <- c(1, 2)\nv <- 8\nnames(x) <- c("a","b")\nnames(x)[] <- v\nprint(x)' },
		{ name: 'list element', code: 'x <- c(1, 2)\nv <- 8\nx <- list(a = 1:2)\nx$a[] <- v\nprint(x)' },
		{ name: 'attribute', code: 'x <- c(1, 2)\nv <- 8\nattr(x, "k") <- 1:2\nattr(x, "k")[] <- v\nprint(x)' },
		{ name: 'data frame', code: 'x <- c(1, 2)\nv <- 8\nx <- data.frame(a = 1:2)\nx[] <- v\nprint(x)' }
	],
	'Code unquoted while it is quoted': [
		{ name: 'bquote', code: 'x <- 1\ne <- bquote(.(x) + z)\nprint(e)' },
		{ name: 'bquote with nested escapes', code: 'x <- 1\nk <- 2\ne <- bquote(f(.(x + k)) + .(k))\nprint(e)' },
		{ name: 'bquote calling a function', code: 'g <- function(a) a + 1\nx <- 1\nprint(bquote(.(g(x)) * y))' },
		{ name: 'bquote splicing', code: 'x <- list(1, 2)\nprint(bquote(f(..(x)), splice = TRUE))' },
		{ name: 'rlang !!', code: 'library(rlang)\nx <- 1\ne <- expr(!!x + z)\nprint(e)', sigdb: true },
		{ name: 'rlang !!!', code: 'library(rlang)\nx <- list(1, 2)\nprint(expr(f(!!!x)))', sigdb: true }
	],
	'Global names an index or a default reads': [
		{ name: 'index', code: 'idx <- 1\nf <- function(x) { x[idx] <- 0; x }\nr <- f(c(5,6))\nprint(r)' },
		{ name: 'element index', code: 'idx <- 1\nf <- function(x) { x[[idx]] <- 0; x }\nprint(f(c(5,6)))' },
		{ name: 'nested replacement index', code: 'idx <- 2\nf <- function(x) { names(x)[idx] <- "z"; x }\nprint(f(c(a=5,b=6)))' },
		{ name: 'attribute name', code: 'k <- "u"\nf <- function(x) { attr(x, k) <- 1; x }\nprint(f(3))' },
		{ name: 'default named like a built-in constant', code: 'T <- 0\nf <- function(x = T) x\nprint(f())' },
		{ name: 'default named like a built-in value', code: 'pi <- 0\nf <- function(x = pi) x\nprint(f())' }
	],
	'What a loop changes for its next run': [
		{ name: 'assignment in the vector of a for', code: 'k <- 0\nfor (i in k <- 1:3) NULL\nprint(k)' },
		{ name: 'assignment in a call in the vector of a for', code: 'for (i in seq_len(n <- 3)) NULL\nprint(n)' },
		{ name: 'assign to a computed name in while', code: 'i <- 1\nwhile (i <= 2) {\n  assign(paste0("w", i), i * 5)\n  i <- i + 1\n}\nprint(w2)' },
		{ name: 'assign to a computed name in repeat', code: 'i <- 1\nrepeat {\n  assign(paste0("w", i), i * 5)\n  i <- i + 1\n  if (i > 2) break\n}\nprint(w2)' },
		{ name: 'assign to a computed name in a function', code: 'f <- function() {\n  i <- 1\n  while (i <= 2) {\n    assign(paste0("w", i), i * 5)\n    i <- i + 1\n  }\n  w2\n}\nprint(f())' },
		{ name: 'assign to a name changed after it', code: 'n <- "a"\nfor (i in 1:2) {\n  assign(n, i)\n  n <- "b"\n}\nprint(b)' },
		{ name: 'assign to a name that stays', code: 'n <- "a"\ni <- 0\nwhile (i < 2) {\n  assign(n, i)\n  i <- i + 1\n}\nprint(a)' },
		{ name: 'get of a computed name', code: 'i <- 1\na1 <- 1\na2 <- 2\ns <- 0\nwhile (i <= 2) {\n  s <- s + get(paste0("a", i))\n  i <- i + 1\n}\nprint(s)' },
		{ name: 'get of a name changed after it', code: 'n <- "x"\nx <- 1\ny <- 2\ns <- 0\nfor (k in 1:2) {\n  s <- s + get(n)\n  n <- "y"\n}\nprint(s)' },
		{ name: 'condition with a side effect', code: 'k <- 0\nf <- function() { k <<- k + 1; k < 4 }\nwhile (f()) NULL\nprint(k)' },
		{ name: 'condition with a side effect and a body', code: 'p <- 0\ngot <- 0\nnextv <- function() { p <<- p + 1; if (p < 3) p else NA }\nwhile (!is.na(nextv())) got <- got + 1\nprint(p)' }
	],
	'Bindings around an exit that may be taken': [
		{ name: 'read by an exit hook after an error', code: 'g <- function(p) log("a")\nf <- function(p) {\n  done <- FALSE\n  on.exit(if(!done) cat("cleanup"))\n  g(p)\n  done <- TRUE\n  invisible(p)\n}\ntry(f(1), silent = TRUE)', criterion: '4@cat' },
		{ name: 'read by a function an exit hook calls after an error', code: 'g <- function(p) log("a")\nf <- function(p) {\n  if(p == 0) return()\n  done <- FALSE\n  end <- function() { if(done) return(); cat("cleanup") }\n  on.exit(end())\n  g(p)\n  done <- TRUE\n  invisible(p)\n}\ntry(f(1), silent = TRUE)', criterion: '5@cat' },
		{ name: 'overwritten after a return', code: 'f <- function(u) {\n  if(u) return(3)\n  q <- 1\n  q <- 2\n  q\n}\nprint(f(length(commandArgs()) > 99))', dropped: 'q <- 1' },
		{ name: 'overwritten after a call that may stop', code: 'h <- function(x) if(x) stop(\'bad\')\nh(length(commandArgs()) > 99)\nq <- 1\nq <- 2\nprint(q)', dropped: 'q <- 1' },
		{ name: 'maybe overwritten after a return', code: 'f <- function(a, b) {\n  if(a) return(3)\n  q <- 1\n  if(b) q <- 2\n  q\n}\nprint(f(length(commandArgs()) > 99, length(commandArgs()) > 98))' },
		{ name: 'bound at a break', code: 'q <- 0\nfor(i in 1:3) {\n  q <- i\n  if(i == 2) break\n  q <- 10\n}\nprint(q)' },
		{ name: 'bound at the second of two errors', code: 'q <- 1\ntry({\n  q <- 5\n  if(length(commandArgs()) > 99) stop(\'x\')\n  q <- 6\n  if(length(commandArgs()) > 0) stop(\'x\')\n  q <- 2\n}, silent = TRUE)\nprint(q)' },
		{ name: 'removed after a return', code: 'q <- 1\nf <- function(u) {\n  q <- 2\n  if(u) return(0)\n  rm(q)\n  q\n}\nprint(f(length(commandArgs()) > 99))' },
		{ name: 'a closure of each exit', code: 'mk <- function(u) {\n  s <- 1\n  g <- function() s\n  if(u) return(g)\n  s <- 5\n  if(!u) return(g)\n  s <- 9\n  g\n}\nprint(mk(TRUE)() + mk(FALSE)())' }
	],
	'Data code is evaluated in': [
		{ name: 'list', code: 'd <- list(x = 1)\nx <- 100\nprint(eval(quote(x + 1), d))' },
		{ name: 'data frame', code: 'd <- data.frame(x = 1:2)\nprint(eval(quote(x + 1), envir = d))' },
		{ name: 'list a function makes', code: 'mk <- function() list(x = 1)\nprint(eval(quote(x + 1), mk()))' }
	],
	'Access operators the program defines': [
		{ name: 'bracket', code: 'f <- function() { `[` <- function(x, i) 0; c(5, 6, 7)[2] }\nprint(f())' },
		{ name: 'dollar', code: 'f <- function() { `$` <- function(x, i) 0; list(a = 1)$a }\nprint(f())' }
	],
	'Functions named or held by values': [
		{ name: 'do.call of an entry of a vector', code: 'a <- 1\nb <- 2\nf1 <- function() a\nf2 <- function() b\nfs <- c("f1", "f2")\nfor(i in 1:2) r <- do.call(fs[i], list())\nprint(r)' },
		{ name: 'do.call of each entry of a vector', code: 'a <- 1\nb <- 2\nf1 <- function() a\nf2 <- function() b\nfs <- c("f1", "f2")\nfor(n in fs) r <- do.call(n, list())\nprint(r)' },
		{ name: 'do.call of a name picked by a branch', code: 'a <- 1\nb <- 2\nf1 <- function() a\nf2 <- function() b\nfs <- c("f1", "f2")\nr <- do.call(if(length(commandArgs()) > 0) "f1" else "f2", list())\nprint(r)', dropped: 'fs <-' },
		{ name: 'do.call of an apply with its arguments in a variable', code: 'add <- function(x) x + k\nk <- 4\na <- list(X = 1:2, FUN = "add")\nprint(do.call(lapply, a))' },
		{ name: 'get handed to an apply', code: 'foo <- 1\nnm <- "foo"\nr <- sapply(nm, get)\nprint(r)' },
		{ name: 'get handed to an apply after a rebinding', code: 'foo <- 1\nnm <- "foo"\nr <- sapply(nm, get)\nfoo <- 2\nprint(r)', dropped: 'foo <- 2' },
		{ name: 'get handed to an apply in a function', code: 'f <- function(n) sapply(n, get)\nfoo <- 1\nprint(f("foo"))' },
		{ name: 'get handed to do.call', code: 'foo <- 1\nnm <- "foo"\nprint(do.call("get", list(nm)))' },
		{ name: 'functions fetched by an apply', code: 'k <- 2\nf <- function(x) x * k\nn <- "f"\nl <- lapply(n, get)\nprint(l[[1]](3))' },
		{ name: 'an alias of get', code: 'g <- get\nfoo <- 1\nr <- g("foo")\nprint(r)' },
		{ name: 'an alias of eval', code: 'g <- eval\nfoo <- 1\nr <- g(quote(foo))\nprint(r)' },
		{ name: 'get handed to a function', code: 'f <- function(g) g("foo")\nfoo <- 1\nprint(f(get))' },
		{ name: 'an operator name inherited by every object', code: 'toString(1)\nk <- 2\nprint(k)', dropped: 'toString' },
		{ name: 'a parenthesized function in a pipe', code: 'library(magrittr)\na <- 1\nf <- function(v) { a <<- v + 1; v }\ninvisible(2 %>% (f))\nprint(a)', sigdb: true },
		{ name: 'a function literal in a pipe', code: 'library(magrittr)\nk <- 4\nr <- 2 %>% (function(.) . + k)\nprint(r)', sigdb: true },
		{ name: 'a function wrapped by possibly', code: 'library(purrr)\nk <- 0\np <- possibly(function(x) { k <<- k + 1; x }, NA)\ninvisible(p(1))\nprint(k)', sigdb: true },
		{ name: 'a function wrapped by negate', code: 'library(purrr)\nk <- 0\np <- negate(function(x) { k <<- k + 1; TRUE })\ninvisible(p(1))\nprint(k)', sigdb: true },
		{ name: 'functions wrapped by compose', code: 'library(purrr)\nk <- 0\ninc <- function(x) x + 1\np <- compose(inc, function(x) { k <<- k + 1; x })\ninvisible(p(1))\nprint(k)', sigdb: true }
	],
	'Formulas evaluated later': [
		{ name: 'names rebound before the use', code: 'x <- 1:3\nfm <- ~ x\nx <- x * 2\nprint(model.frame(fm))' },
		{ name: 'names bound after the formula', code: 'fm <- ~ x\nx <- 1:3\nprint(model.frame(fm))' },
		{ name: 'names rebound before the formula', code: 'x <- 5:7\nx <- 1:3\nfm <- ~ x\nprint(model.frame(fm))', dropped: 'x <- 5' },
		{ name: 'names rebound after the use', code: 'x <- 1:3\nfm <- ~ x\nm <- model.frame(fm)\nx <- 4\nprint(m)', dropped: 'x <- 4' },
		{ name: 'in a list', code: 'x <- 1:3\nl <- list(f = ~ x)\nx <- x * 2\nprint(model.frame(l$f))' },
		{ name: 'handed back by a function', code: 'x <- 1:3\nmk <- function() ~ x\nfm <- mk()\nx <- x * 2\nprint(model.frame(fm))' },
		{ name: 'of a local variable', code: 'h <- function() {\n  x <- 5:7\n  f <- ~ x\n  x <- x + 1\n  f\n}\nprint(model.frame(h()))' },
		{ name: 'converted', code: 'x <- 1:3\nfm <- as.formula(~ x)\nx <- x * 2\nprint(model.frame(fm))' },
		{ name: 'within a function reading a global', code: 'x <- 1:3\nh <- function() model.frame(~ x)\nprint(h())' }
	],
	'Functions printing in what they call': [
		{ name: 'str', code: 'f <- function(m) {\n  str(m)\n  invisible(m)\n}\nm <- matrix(1:4, 2)\nf(m)', criterion: '6@f' },
		{ name: 'printCoefmat', code: 'f <- function(m) {\n  printCoefmat(m)\n  invisible(m)\n}\nm <- matrix(1:4, 2)\nf(m)', criterion: '6@f' },
		{ name: 'print.default', code: 'f <- function(m) {\n  print.default(m)\n  invisible(m)\n}\nm <- matrix(1:4, 2)\nf(m)', criterion: '6@f' },
		{ name: 'write.table', code: 'f <- function(m) {\n  write.table(m)\n  invisible(m)\n}\nm <- matrix(1:4, 2)\nf(m)', criterion: '6@f' },
		{ name: 'write.csv to stdout', code: 'f <- function(m) {\n  write.csv(m, stdout())\n  invisible(m)\n}\nm <- matrix(1:4, 2)\nf(m)', criterion: '6@f' },
		{ name: 'show', code: 'f <- function(m) {\n  methods::show(m)\n  invisible(m)\n}\nm <- matrix(1:4, 2)\nf(m)', criterion: '6@f' },
		{ name: 'dump', code: 'f <- function(m) {\n  dump("m", stdout())\n  invisible(m)\n}\nm <- matrix(1:4, 2)\nf(m)', criterion: '6@f' }
	],
	'Closures reading a name the function binds later': [
		{ name: 'called in place', code: 'k <- 3\nf <- function() {\nx <- (function() k)()\nk <- 1\nx\n}\nprint(f())' },
		{ name: 'run by sapply', code: 'k <- 3\nf <- function() {\nx <- sapply(1, function(z) z + k)\nk <- 1\nx\n}\nprint(f())' },
		{ name: 'run by do.call', code: 'k <- 3\nf <- function() {\nx <- do.call(function() k, list())\nk <- 1\nx\n}\nprint(f())' },
		{ name: 'in a default', code: 'k <- 3\nf <- function() {\nx <- (function(a = k) a)()\nk <- 1\nx\n}\nprint(f())' },
		{ name: 'bound by the call itself', code: 'a <- 1\ng <- function() { a <- (function() a + 1)(); a }\nprint(g())' },
		{ name: 'bound by a super assignment', code: 'a <- 3\nf <- function() {\nx <- (function() a)()\na <<- x + 1\nx\n}\nr <- f()\nprint(a)' },
		{ name: 'bound by a named closure', code: 'k <- 3\nf <- function() {\ng <- function() k\nk <- g()\nk\n}\nprint(f())' },
		{ name: 'bound later in a loop', code: 'k <- 3\nf <- function() {\ns <- 0\ng <- function() k\nfor(i in 1:3) { s <- s + g(); k <- i }\ns\n}\nprint(f())' },
		{ name: 'bound later in a loop by its own call', code: 'k <- 3\nf <- function() {\ns <- 0\ng <- function() k\nfor(i in 1:3) { k <- g() + 1; s <- s + k }\ns\n}\nprint(f())' },
		{ name: 'within a closure in a loop', code: 'k <- 3\nf <- function() {\ns <- 0\nfor(i in 1:3) { s <- s + sapply(1, function(j) k); k <- i }\ns\n}\nprint(f())' },
		{ name: 'nested twice', code: 'k <- 3\nf <- function() {\nx <- (function() (function() k)())()\nk <- 1\nx\n}\nprint(f())' },
		{ name: 'handed to a function', code: 'a <- 1\nh <- function(q) q()\nf <- function() {\n g <- function() a\n r <- h(g)\n a <- 7\n r\n}\nprint(f())' },
		{ name: 'writing the name', code: 'v <- c(1,1,1)\nf <- function() {\nsapply(1:2, function(j) v[j] <<- 5)\nv <- 1\n}\nz <- f()\nprint(v)' },
		{ name: 'through another closure', code: 'k <- 3\nf <- function() {\ng <- function() k\nh <- function() g()\nr <- h()\nk <- 1\nr\n}\nprint(f())' },
		{ name: 'through two closures', code: 'k <- 3\nf <- function() {\ng <- function() k\nh <- function() g()\ni <- function() h()\nr <- i()\nk <- 1\nr\n}\nprint(f())' },
		{ name: 'through a mutual recursion', code: 'k <- 3\nf <- function() {\nev <- function(n) if(n == 0) k else od(n - 1)\nod <- function(n) if(n == 0) k + 1 else ev(n - 1)\nr <- ev(3)\nk <- 1\nr\n}\nprint(f())' },
		{ name: 'through a closure handed on', code: 'k <- 3\nf <- function(app) {\ng <- function() k\nh <- function() g()\nr <- app(h)\nk <- 1\nr\n}\nprint(f(function(q) q()))' },
		{ name: 'bound under a condition', code: 'k <- 3\nf <- function(a) {\nif(a) k <- 1\nsapply(1, function(j) k)\n}\nprint(f(FALSE))' },
		{ name: 'read in a loop after a binding under a condition', code: 'k <- 3\nf <- function(a) {\nif(a) k <- 1\ns <- 0\ni <- 0\nwhile(i < 2) { s <- s + k; i <- i + 1 }\ns\n}\nprint(f(FALSE))' },
		{ name: 'bound in one switch arm', code: 'k <- 3\nf <- function(a) { switch(a, x = { k <- 1 }, y = { k <- 2 }); sapply(1, function(j) k) }\nprint(f("z"))' },
		{ name: 'bound before the closure', code: 'k <- 3\nf <- function() {\nk <- 1\nx <- (function() k)()\nx\n}\nprint(f())', dropped: 'k <- 3' },
		{ name: 'bound before the call', code: 'k <- 3\nf <- function() {\ng <- function() k\nk <- 1\ng()\n}\nprint(f())', dropped: 'k <- 3' },
		{ name: 'bound before the call of another closure', code: 'k <- 3\nf <- function() {\ng <- function() k\nh <- function() g()\nk <- 1\nh()\n}\nprint(f())', dropped: 'k <- 3' },
		{ name: 'bound before the closure is returned', code: 'k <- 3\nf <- function() {\ng <- function() k\nk <- 1\ng\n}\nprint(f()())', dropped: 'k <- 3' },
		{ name: 'bound in both branches', code: 'k <- 3\nf <- function(a) {\nif(a) k <- 1 else k <- 2\nsapply(1, function(j) k)\n}\nprint(f(FALSE))', dropped: 'k <- 3' },
		{ name: 'a parameter', code: 'k <- 3\nf <- function(k) sapply(1:2, function(i) i + k)\nprint(f(4))', dropped: 'k <- 3' }
	],
	'Objects held by several variables': [
		{ name: 'written in a fold', code: 'e <- new.env()\ne$a <- 0\nx <- Reduce(function(d, i) { d$a <- i; d }, 1:2, e)\nprint(e$a)' },
		{ name: 'written in a fold without init', code: 'e <- new.env()\ne$a <- 0\nx <- Reduce(function(d, i) { d$a <- i; d }, list(e, 2))\nprint(e$a)' },
		{ name: 'of a list holding a function, read again', code: 'l <- list(q = 2, f = function(x) x)\nh <- 0\nwhile(h < 1) { h <- h+1\n l$q <- 1 }\nb <- l\nprint(l$q)' },
		{ name: 'stored into a field in braces', code: 'o <- new.env()\nn <- new.env()\no$p <- {n}\nq <- o$p\nq$z <- 4\nprint(n$z)' },
		{ name: 'stored into a field by a call handing it back', code: 'o <- new.env()\nn <- new.env()\nid <- function(x) x\no$p <- id(n)\nq <- o$p\nq$z <- 4\nprint(n$z)' }
	],
	'Super assignments of a part': [
		{ name: 'with a local of the name', code: 'res <- numeric(3)\nf <- function() {\n  res <- numeric(3)\n  res[2] <<- 7\n  invisible(res)\n}\nf()\nprint(res)' },
		{ name: 'with a parameter of the name', code: 'res <- numeric(3)\nf <- function(res) {\n  res[2] <<- 7\n}\nz <- f(numeric(3))\nprint(res)' },
		{ name: 'in a loop', code: 'res <- numeric(3)\nf <- function() {\n  res <- numeric(3)\n  for(i in 1:3) res[i] <<- i * 2\n}\nf()\nprint(res)' },
		{ name: 'with a loop variable of the name', code: 'v <- c(1,1)\nf <- function() for (v in 1) v[2] <<- 7\nf()\nprint(v)' },
		{ name: 'of a field', code: 'v <- list(b=1)\nf <- function() { v <- list(q=2); v$a <<- 2 }\nz <- f()\nprint(v)' },
		{ name: 'of the names', code: 'v <- c(1,2)\nf <- function() { v <- 3; names(v) <<- c(\'a\',\'b\') }\nz <- f()\nprint(v)' },
		{ name: 'within local', code: 'v <- c(1,1)\nx <- local({v <- 5; v[2] <<- 9; v})\nprint(v)' },
		{ name: 'of a nested field', code: 'l <- list(a = list(b = 1, c = 2))\nf <- function() { l <- 0; l$a$b <<- 5; 0 }\nz <- f()\nprint(l)' },
		{ name: 'to the right', code: 'v <- c(1,2)\nf <- function(v) { 9 ->> v[1]; 0 }\nz <- f(1)\nprint(v)' },
		{ name: 'two in a loop', code: 'v <- c(1,1,1)\nf <- function() { v <- 0; for(i in 1:2) { v[1] <<- v[1] + 1; v[2] <<- i } }\nf()\nprint(v)' },
		{ name: 'in a repeat loop', code: 'v <- c(1,1,1)\nf <- function() { v <- 0; i <- 0; repeat { i <- i + 1; v[i] <<- 5; if(i > 1) break } }\nf()\nprint(v)' },
		{ name: 'in a switch', code: 'v <- c(1, 2)\nf <- function(m) { v <- 0; switch(m, a = { v[1] <<- 5 }, b = { v[2] <<- 6 }); 1 }\nz <- f("b")\nprint(v)' },
		{ name: 'of the enclosing function', code: 'v <- c(1,1,1)\nf <- function() { v <- c(2,2,2); g <- function() { v <- 9; v[2] <<- 7 }; g(); v }\nprint(f())', dropped: 'c(1,1,1)' },
		{ name: 'not seen by the local', code: 'v <- 1\nf <- function() { v <- 5; v[1] <<- 2; v }\nprint(f())', dropped: 'v <- 1' }
	],
	'Super assignments of a name R binds as well': [
		{ name: 'of a function', code: 'data <- 0\nf <- function() data <<- 5\nf()\nprint(data)' },
		{ name: 'of a dataset', code: 'iris <- 0\nf <- function() iris <<- 5\nf()\nprint(iris)' },
		{ name: 'on exit', code: 'data <- 0\nf <- function(x) { on.exit(data <<- x); if (x) return(1); 2 }\nr <- f(TRUE)\nprint(data)' },
		{ name: 'under a condition', code: 'data <- 0\nf <- function() data <<- 5\nif(TRUE) f()\nprint(data)' },
		{ name: 'with a local of the name', code: 'c <- 0\nf <- function() { c <- 1; c <<- 5; 2 }\nz <- f()\nprint(c)' }
	],
	'Exit hooks of nested frames': [
		{ name: 'of local, assigned', code: 'k <- 0\nf <- function() {\n x <- local({ on.exit(k <<- 2) })\n 7\n}\na <- f()\nprint(k)' },
		{ name: 'of nested local', code: 'k <- 0\nx <- local({ y <- local({ on.exit(k <<- 2); 1 }) })\nprint(k)' },
		{ name: 'of local as an argument', code: 'k <- 0\nf <- function() { invisible(c(1, local({ on.exit(k <<- 2); 1 }))) }\nf()\nprint(k)' },
		{ name: 'of local in a handler', code: 'k <- 0\nf <- function() { r <- tryCatch({ local({ on.exit(k <<- k + 1); stop("a") }) }, error = function(e) 1); r }\nz <- f()\nprint(k)' },
		{ name: 'in a switch arm', code: 'v <- 1\ng <- function() { invisible(lapply(1, function(i) switch(\'x\', x = on.exit(v <<- 2)))); v }\nb <- g()\nprint(b)' },
		{ name: 'after &&', code: 'k <- 0\nf <- function() {\n  h <- function(i) i > 0 && { on.exit(k <<- 2); TRUE }\n  invisible(h(1))\n}\nf()\nprint(k)' },
		{ name: 'of with', code: 'k <- 0\nf <- function() invisible(with(list(), { on.exit(k <<- 2); 1 }))\nf()\nprint(k)' }
	],
	'Callbacks of package functions': [
		{ name: 'str_replace', code: 'n <- 0\nr <- stringr::str_replace("x", "x", function(t) { n <<- 5; t })\nprint(n)', sigdb: true },
		{ name: 'modify_tree', code: 'n <- 0\nr <- purrr::modify_tree(list(1,2), leaf = function(x) { n <<- n + 1; x })\nprint(n)', sigdb: true },
		{ name: 'group_map', code: 'n <- 0\nr <- dplyr::group_map(dplyr::group_by(data.frame(a=1:2), a), function(x, y) { n <<- n + 1; x })\nprint(n)', sigdb: true },
		{ name: 'reading a variable bound again later', code: 'n <- 7\nh <- function(x) x + n\nr <- purrr::modify_tree(list(1, 2), leaf = h)\nn <- 9\nprint(r)', sigdb: true },
		{ name: 'str_replace_all with a named function', code: 'n <- 0\ntf <- function(t) {\n  n <<- 5\n  t\n}\ninvisible(stringr::str_replace_all("x", "x", tf))\nprint(n)', sigdb: true },
		{ name: 'glue transformer', code: 'n <- 0\ntf <- function(text, envir) {\n  n <<- 5\n  text\n}\ninvisible(glue::glue("{1}", .transformer = tf))\nprint(n)', sigdb: true },
		{ name: 'within a function', code: 'n <- 0\nf <- function() invisible(purrr::modify_tree(list(1, 2), leaf = function(x) { n <<- n + 2; x }))\nf()\nprint(n)', sigdb: true }
	],
	'Loops whose condition a call sets': [
		{ name: 'to true', code: 'go <- FALSE\ns <- 0\nf <- function() go <<- TRUE\n{ f(); while(go) { s <- s + 1; go <- FALSE } }\nprint(s)' },
		{ name: 'to false', code: 'go <- TRUE\ns <- 0\nf <- function() go <<- FALSE\n{ f(); while(go) { s <- 1; go <- FALSE } }\nprint(s)' },
		{ name: 'by assign', code: 'go <- FALSE\ns <- 0\nf <- function() assign("go", TRUE, envir = globalenv())\n{ f(); while(go) { s <- s + 1; go <- FALSE } }\nprint(s)' },
		{ name: 'in a function', code: 'h <- function() { go <- FALSE; s <- 0; f <- function() go <<- TRUE; { f(); while(go) { s <- s + 1; go <- FALSE } }; s }\nprint(h())' },
		{ name: 'by a function handed on', code: 'f <- function(set) { go <- FALSE; s <- 0; { set(function() go <<- TRUE); while(go) { s <- s + 1; go <- FALSE } }; s }\nprint(f(function(g) g()))' }
	]
};

describe('Slices checked against R', withTreeSitter(parser => {
	for(const [topic, cases] of Object.entries(groups)) {
		describe(topic, () => cases.forEach(c => sliceMatchesR(parser, c)));
	}
}));
