import { assertSliced, assumeLoadedPackages, withShell, assertSliceMatchesR, withTreeSitter } from '../../../_helper/shell';
import { label } from '../../../_helper/label';
import { describe } from 'vitest';
import { BuiltInOperators } from '../../../../../src/dataflow/environments/default-builtin-config/base-operators';

describe('eval', { concurrent: false }, withShell(shell => {
	assertSliced(label('simple eval use', ['name-normal', ...BuiltInOperators.byName['<-'].capabilities, 'numbers', 'unnamed-arguments', 'strings', 'built-in-evaluation', 'newlines']),
		shell, 'x <- 2\ny <- eval(parse(text="print(x)"))', ['2@y'], 'x <- 2\ny <- eval(parse(text="print(x)"))');
	assertSliced(label('simple eval no-use', ['name-normal', ...BuiltInOperators.byName['<-'].capabilities, 'numbers', 'unnamed-arguments', 'strings', 'built-in-evaluation', 'newlines']),
		shell, 'x <- 2\ny <- eval(parse(text="print(y)"))', ['2@y'], 'y <- eval(parse(text="print(y)"))');
	assertSliced(label('simple eval remote string', ['name-normal', ...BuiltInOperators.byName['<-'].capabilities, 'numbers', 'unnamed-arguments', 'strings', 'built-in-evaluation', 'newlines']),
		shell, 'x <- 2\nt <- "print(x)"\ny <- eval(parse(text=t))', ['3@y'], 'x <- 2\nt <- "print(x)"\ny <- eval(parse(text=t))');
	assertSliced(label('simple eval conditional string', ['name-normal', ...BuiltInOperators.byName['<-'].capabilities, 'numbers', 'unnamed-arguments', 'strings', 'built-in-evaluation', 'newlines']),
		shell, `k <- 42
x <- 2
if(u) t <- "print(x)" else 
t <- "print(k)"
y <- eval(parse(text=t))`, ['5@y'], `k <- 42
x <- 2
if(u) t <- "print(x)" else
t <- "print(k)"
y <- eval(parse(text=t))`);
	assertSliced(label('using paste', ['name-normal', ...BuiltInOperators.byName['<-'].capabilities, 'numbers', 'unnamed-arguments', 'strings', 'built-in-evaluation', 'newlines']),
		shell, `k <- "y"
eval(parse(text=paste(k, "<- 2")))
print(y)`, ['3@print'], `k <- "y"
eval(parse(text=paste(k, "<- 2")))
print(y)`);
	assertSliced(label('using paste in for loop', ['name-normal', ...BuiltInOperators.byName['<-'].capabilities, 'numbers', 'unnamed-arguments', 'strings', 'for-loop', 'built-in-evaluation', 'newlines']),
		shell, `for(v in c("x", "y")) eval(parse(text=paste(k, "<- 2")))
print(y)`, ['2@print'], `for(v in c("x", "y")) eval(parse(text=paste(k, "<- 2")))
print(y)`);
}));

describe('evalText', { concurrent: false }, withShell(shell => {
	assumeLoadedPackages('FastUtils');
	assertSliced(label('simple evalText use', ['name-normal', ...BuiltInOperators.byName['<-'].capabilities, 'numbers', 'unnamed-arguments', 'strings', 'built-in-evaluation', 'newlines']),
		shell, 'x <- 1\ny <- 1\nz <- evalText("x+y")', ['3@z'], 'x <- 1\ny <- 1\nz <- evalText("x+y")');
	assertSliced(label('simple evalText use', ['name-normal', ...BuiltInOperators.byName['<-'].capabilities, 'numbers', 'unnamed-arguments', 'strings', 'built-in-evaluation', 'newlines']),
		shell, 'foo <- function(x) { return (x+2) }\ny <- evalText("foo(4)*1")', ['2@y'], 'foo <- function(x) return (x+2)\ny <- evalText("foo(4)*1")');
	assertSliced(label('simple evalText remote string', ['name-normal', ...BuiltInOperators.byName['<-'].capabilities, 'numbers', 'unnamed-arguments', 'strings', 'built-in-evaluation', 'newlines']),
		shell, 'x <- 2\nt <- "print(x)"\ny <- evalText(t)', ['3@y'], 'x <- 2\nt <- "print(x)"\ny <- evalText(t)');
	assertSliced(label('indirect evalText call', ['name-normal', ...BuiltInOperators.byName['<-'].capabilities, 'numbers', 'unnamed-arguments', 'strings', 'built-in-evaluation', 'newlines']),
		shell, 'y <- 1\nfoo <- function(x) { return (evalText("x+y")) }\nz <- foo(4)', ['3@z'], 'y <- 1\nfoo <- function(x) return (evalText("x+y"))\nz <- foo(4)');
	assertSliced(label('double indirect evalText call', ['name-normal', ...BuiltInOperators.byName['<-'].capabilities, 'numbers', 'unnamed-arguments', 'strings', 'built-in-evaluation', 'newlines']),
		shell, 'y <- 1\nfoo <- function(x) { return (evalText("x+y")) }\nt <- 3\nz <- evalText("foo(4)*2+t")', ['4@z'], 'y <- 1\nfoo <- function(x) return (evalText("x+y"))\nt <- 3\nz <- evalText("foo(4)*2+t")');
	assertSliced(label('mixed evalText/eval call', ['name-normal', ...BuiltInOperators.byName['<-'].capabilities, 'numbers', 'unnamed-arguments', 'strings', 'built-in-evaluation', 'newlines']),
		shell, 'y <- 1\nfoo <- function(x) { return (eval(parse(text ="x+y"))) }\nt <- 3\nz <- evalText("foo(4)*2+t")', ['4@z'], 'y <- 1\nfoo <- function(x) return (eval(parse(text ="x+y")))\nt <- 3\nz <- evalText("foo(4)*2+t")');
	assertSliced(label('simple evalText conditional string', ['name-normal', ...BuiltInOperators.byName['<-'].capabilities, 'numbers', 'unnamed-arguments', 'strings', 'built-in-evaluation', 'newlines']),
		shell, `k <- 42
x <- 2
if(u) t <- "print(x)" else 
t <- "print(k)"
y <- evalText(t)`, ['5@y'], `k <- 42
x <- 2
if(u) t <- "print(x)" else
t <- "print(k)"
y <- evalText(t)`);
	assertSliced(label('evalText should resolve back', ['name-normal', ...BuiltInOperators.byName['<-'].capabilities, 'numbers', 'unnamed-arguments', 'strings', 'built-in-evaluation', 'newlines']),
		shell, `x <- 1
y <- 0
for(i in 1:4){
	y <- 4
}
if(u >= 4) y <- 2
t <- evalText("1+y")
print(y)`, ['8@print'], `for(i in 1:4) y <- 4
if(u >= 4) y <- 2
print(y)`);
}));

describe('eval checked against R', withTreeSitter(parser => {
	/* the name, the program, and whether it needs the signature database to know where a function comes from */
	const cases: readonly (readonly [string, string, boolean?])[] = [
		['second eval of the same quote', 'w <- 1\ne <- quote(w <- w + 1)\neval(e)\neval(e)\nprint(w)'],
		['eval of a global quote inside a function', 'e <- quote(w <<- w + 1)\nw <- 1\nf <- function() eval(e)\nf()\nf()\nprint(w)'],
		['eval of a quote in a loop', 'e <- quote(w <- w + 1)\nw <- 1\nfor(i in 1:3) eval(e)\nprint(w)'],
		['eval quote library', 'eval(quote(library(tools)))\nprint(file_ext("a.txt"))', true],
		['with assign temp', 'x <- 0\nwith(list(), x <- 1)\nprint(x)'],
		['eval quote assign', 'x <- 0\neval(quote(x <- 1))\nprint(x)'],
		['eval var quote', 'q <- quote(x <- 2)\neval(q)\nprint(x)'],
		['eval quote options', 'eval(quote(options(digits = 3)))\nprint(pi)'],
		['eval quote newenv', 'e <- new.env()\neval(quote(y <- 1), e)\nprint(e$y)'],
		['eval bquote', 'v <- 7\neval(bquote(x <- .(v)))\nprint(x)'],
		['fn eval superassign', 'f <- function() eval(quote(z <<- 5))\nf()\nprint(z)'],
		['eval quote rng', 'set.seed(1)\neval(quote(invisible(runif(1))))\nprint(runif(1))'],
		['eval quote later def', 'e <- quote(x + 1)\nx <- 5\nprint(eval(e))'],
		['param eval superassign', 'f <- function(ex) eval(ex)\nf(quote(x <<- 3))\nprint(x)'],
		['eval call', 'print(eval(call("sum", 1, 2)))'],
		['eval list of quotes', 'l <- list(quote(x <- 1), quote(x <- 2))\neval(l[[1]])\nprint(x)'],
		['local eval superassign', 'local(eval(quote(x <<- 4)))\nprint(x)'],
		['evalq env', 'e <- new.env()\nevalq(y <- 3, e)\nprint(e$y)'],
		['evalq library', 'evalq(library(tools))\nprint(file_ext("a.txt"))', true],
		['eval expression library', 'eval(expression(library(tools)))\nprint(file_ext("b.R"))', true],
		['eval of several expressions attaching a package', 'eval(expression(library(tools), x <- 1))\nprint(file_ext("a.txt"))', true],
		['eval of several expressions defining one by another', 'x <- 0\neval(expression(y <- 2, x <- y + 1))\nprint(x)'],
		['replicate evaluates its expression each time', 'x <- 0\ninvisible(replicate(3, x <<- x + 1))\nprint(x)'],
		['eval of a quoted library handed through a parameter', 'g <- function(q) eval(q)\ng(quote(library(tools)))\nprint(file_ext("a.txt"))', true],
		['eval var library', 'q <- quote(library(tools))\neval(q)\nprint(file_ext("a.txt"))', true],
		['fn eval library', 'f <- function() eval(quote(library(tools)))\nf()\nprint(file_ext("a.txt"))', true],
		['within assign temp', 'x <- 0\ny <- within(data.frame(a = 1), x <- 1)\nprint(x)'],
		['local assign', 'x <- 0\nlocal(x <- 1)\nprint(x)'],
		['evalq newenv assign', 'x <- 0\nevalq(x <- 1, new.env())\nprint(x)'],
		['eval newenv assign', 'x <- 0\neval(quote(x <- 1), new.env())\nprint(x)'],
		['eval list envir assign', 'x <- 0\neval(quote(x <- 1), list())\nprint(x)'],
		['fn eval local assign', 'x <- 0\nf <- function() eval(quote(x <- 1))\nf()\nprint(x)'],
		['fn eval parent frame', 'x <- 0\nf <- function() eval(quote(x <- 1), parent.frame())\nf()\nprint(x)'],
		['branch eval', 'x <- 0\nif(TRUE) eval(quote(x <- 1))\nprint(x)'],
		['loop eval', 'x <- 0\nfor(i in 1:3) eval(quote(x <- x + i))\nprint(x)'],
		['eval quote file write', 'eval(quote(writeLines("hi", "f.txt")))\nprint(readLines("f.txt"))'],
		['eval var file read', 'writeLines("a", "f.txt")\nq <- quote(y <- readLines("f.txt"))\neval(q)\nprint(y)'],
		['eval quote rm', 'x <- 1\neval(quote(rm(x)))\nprint(exists("x"))'],
		['eval quote assign fn', 'eval(quote(assign("y", 9)))\nprint(y)'],
		['with df read', 'd <- data.frame(a = 1:3)\nprint(with(d, sum(a)))'],
		['with enclosing read', 'a <- 10\nd <- list(b = 1)\nprint(with(d, a + b))'],
		['with superassign', 'x <- 0\nwith(list(), x <<- 1)\nprint(x)'],
		['with env assign', 'e <- new.env()\nwith(e, y <- 2)\nprint(e$y)'],
		['eval quote wrapped library', 'eval(quote(suppressPackageStartupMessages(library(tools))))\nprint(file_ext("x.c"))', true],
		['eval quote block', 'eval(quote({ x <- 1; y <- x + 1 }))\nprint(y)'],
		['eval quote local', 'x <- 0\neval(quote(local(x <- 1)))\nprint(x)'],
		['eval var bquote', 'x <- 5\nq <- bquote(y <- .(x) * 2)\neval(q)\nprint(y)'],
		['fn eval read local', 'x <- 0\nf <- function() { x <- 1; eval(quote(x)) }\nprint(f())'],
		['eval library newenv', 'e <- new.env()\neval(quote(library(tools)), e)\nprint(file_ext("a.txt"))', true],
		['with library', 'with(list(), library(tools))\nprint(file_ext("a.txt"))', true],
		['local library', 'local(library(tools))\nprint(file_ext("a.txt"))', true],
		['eval options newenv', 'eval(quote(options(digits = 3)), new.env())\nprint(pi)'],
		['with mask assign', 'x <- 0\nwith(list(x = 5), x <- x + 1)\nprint(x)'],
		['eval parse text', 'eval(parse(text = "y <- 4"))\nprint(y)'],
		['eval globalenv', 'x <- 0\neval(quote(x <- 1), envir = globalenv())\nprint(x)'],
		['fn eval globalenv', 'f <- function() eval(quote(x <- 1), envir = globalenv())\nf()\nprint(x)'],
		['with env library unknown', 'with(new.env(), library(tools))\nprint(file_ext("a.txt"))', true],
		['evalq newenv library', 'evalq(library(tools), new.env())\nprint(file_ext("a.txt"))', true],
		['eval quote unknown env', 'x <- 0\neval(quote(x <- 1), list2env(list()))\nprint(x)'],
		['with df assign then read', 'x <- 3\nd <- data.frame(a = 1)\nwith(d, x <- 9)\nprint(x + 1)'],
		['fn library', 'f <- function() library(tools)\nf()\nprint(file_ext("a.txt"))', true],
		['expression not run', 'x <- 0\ne <- expression(x <- 1)\nprint(x)'],
		['eval quote self read', 'x <- 1\neval(quote(x <- x + 1))\nprint(x)'],
		['eval branch var library', 'if(TRUE) q <- quote(library(tools)) else q <- quote(NULL)\neval(q)\nprint(file_ext("a.txt"))', true],
		['eval quote rm later', 'x <- 1\ny <- 2\neval(quote(rm(x)))\nprint(y)'],
		['eval quote in fn assign read', 'f <- function() { eval(quote(y <- 2)); y + 1 }\nprint(f())'],
		['evalq assign', 'x <- 0\nevalq(x <- 7)\nprint(x)'],
		['eval quote file read', 'writeLines("z", "g.txt")\neval(quote(v <- readLines("g.txt")))\nprint(v)'],
		['eval bquote library', 'eval(bquote(library(.(as.name("tools")))))\nprint(file_ext("a.txt"))', true],
		['local eval library', 'local(eval(quote(library(tools))))\nprint(file_ext("a.txt"))', true],
		['eval quote def fn', 'eval(quote(h <- function() 42))\nprint(h())'],
		['eval quote closure side effect', 'h <- function() z <<- 3\neval(quote(h()))\nprint(z)'],
		['eval quote def closure read', 'x <- 1\neval(quote(g <- function() x))\nprint(g())'],
		['eval quote for', 'eval(quote(for(i in 1:3) s <- i))\nprint(s)'],
		['eval quote if', 'x <- 0\neval(quote(if(x == 0) y <- 1 else y <- 2))\nprint(y)'],
		['fn var eval read', 'f <- function() { q <- quote(w <- 5); eval(q); w }\nprint(f())'],
		['fn eval assign stays local', 'x <- 0\nf <- function() { eval(quote(x <- 1)); x }\nf()\nprint(x)'],
		['branch eval var library', 'qs <- quote(library(stats4))\nif(TRUE) eval(qs)\nprint(exists("mle"))', true],
		['loop eval var', 'q <- quote(x <- 1)\nx <- 0\nfor(i in 1:2) eval(q)\nprint(x)'],
		['eval var library newenv', 'e <- new.env()\nq <- quote(library(tools))\neval(q, e)\nprint(file_ext("a.R"))', true],
		['eval newenv then global', 'e <- new.env()\neval(quote(z <- 4), e)\nz <- 1\nprint(get("z", envir = e))'],
		['eval environment top', 'x <- 0\neval(quote(x <- 1), environment())\nprint(x)'],
		['eval expression multi', 'x <- 2\neval(expression(x <- x * 3, x <- x + 1))\nprint(x)'],
		['eval nested library', 'eval(quote(eval(quote(library(tools)))))\nprint(file_ext("a.txt"))', true],
		['eval quote of eval var', 'q <- quote(eval(q2))\nq2 <- quote(y <- 8)\neval(q)\nprint(y)'],
		['eval self reference', 'q <- quote(if(FALSE) eval(q))\neval(q)\nprint(2)'],
		['with df superassign', 'x <- 0\nwith(data.frame(a = 1), { x <<- a })\nprint(x)'],
		['within df column', 'd <- data.frame(a = 1)\nd <- within(d, b <- a + 1)\nprint(d$b)'],
		['local superassign read', 'x <- 10\nlocal({ x <- 1; y <<- x })\nprint(y)'],
		['eval quote set seed', 'eval(quote(set.seed(42)))\nprint(runif(1))'],
		['eval var options', 'options(digits = 7)\nq <- quote(options(digits = 2))\neval(q)\nprint(pi)'],
		['eval quote setenv', 'eval(quote(Sys.setenv(FOO = "bar")))\nprint(Sys.getenv("FOO"))'],
		['fn library eval quote call', 'f <- function() { library(tools); eval(quote(file_ext("a.R"))) }\nprint(f())', true],
		['fn eval parent frame read', 'x <- 1\ng <- function() { x <- 2; eval(quote(x), parent.frame()) }\nprint(g())'],
		['eval quote rm redefine', 'x <- 1\neval(quote(rm(x)))\nx <- 5\nprint(x)'],
		['eval quote assign envir arg', 'e <- new.env()\neval(quote(assign("k", 3)), e)\nprint(exists("k"))'],
		['eval substitute reads the frame', 'a <- 1\nf <- function(e) {\n  a <- 2\n  eval(substitute(e))\n}\nprint(f(a))'],
		['eval substitute data mask encloses the frame', 'f <- function(df, e) {\n  k <- 100\n  eval(substitute(e), df)\n}\nk <- 3\nd <- data.frame(x = 1:3)\nprint(f(d, x * k))'],
		['eval substitute with parent frame as enclosure', 'f <- function(df, e) {\n  eval(substitute(e), df, parent.frame())\n}\nk <- 3\nd <- data.frame(x = 1:3)\nprint(f(d, x * k))'],
		['eval substitute held by a name', 'f <- function(e) {\n  q <- substitute(e)\n  a <- 2\n  eval(q)\n}\na <- 1\nprint(f(a))'],
		['eval substitute in the parent frame', 'f <- function(e) {\n  a <- 2\n  eval(substitute(e), parent.frame())\n}\na <- 1\nprint(f(a))'],
		['eval of code substitute filled in a function', 'f <- function(x) substitute(x, list(x = quote(y + 1)))\ny <- 2\nprint(eval(f(x)))'],
		['eval of code substitute filled from a list', 'x <- substitute(z, list(z = quote(y + 1)))\ny <- 2\nprint(eval(x))'],
		['eval substitute dots', 'f <- function(...) {\n  a <- 2\n  e <- substitute(list(...))\n  eval(e)\n}\na <- 1\nprint(f(a, a + 1))'],
		['eval substitute called in a function', 'f <- function(e) {\n  a <- 2\n  eval(substitute(e))\n}\ng <- function() {\n  a <- 9\n  f(a)\n}\na <- 1\nprint(g())'],
		['eval bquote unquoted code', 'y <- quote(z + 1)\nq <- bquote(.(y) * 2)\nz <- 4\nprint(eval(q))'],
		['eval substitute calls a function of the frame', 'f <- function(df, e) {\n  g <- function(v) v * 10\n  eval(substitute(e), df)\n}\ng <- function(v) v\nd <- data.frame(x = 1:3)\nprint(f(d, g(x)))'],
		['eval substitute of one of two arguments', 'f <- function(e, a) {\n  eval(substitute(e))\n}\nk <- 7\nprint(f(a * 2, k))'],
		['eval substitute rebinding its parameter', 'f <- function(e) {\n  e <- substitute(e)\n  a <- 5\n  eval(e, list(b = 1))\n}\na <- 1\nprint(f(a + b))'],
		['eval substitute of several callers', 'f <- function(e) {\n  q <- substitute(e)\n  if(is.name(q)) \'n\' else eval(q)\n}\na <- 1\nb <- 2\nx <- f(a + 1)\nprint(f(b + 1))'],
		['eval substitute passes a function of the frame', 'h <- function(v) v\nf <- function(e) {\n  h <- function(v) v * 2\n  eval(substitute(e))\n}\nprint(f(sapply(1:3, h)))'],
		['eval quote passes a function of the frame', 'h <- function(v) v\nf <- function() {\n  h <- function(v) v * 2\n  eval(quote(sapply(1:3, h)))\n}\nprint(f())'],
		['eval first parsed expression', 's <- \'x <- 2; x * 3\'\nx <- 1\ny <- eval(parse(text = s)[[1]])\nprint(x)'],
		['eval second parsed expression', 'x <- 4\ns <- \'x <- 9; x + 1\'\nprint(eval(parse(text = s)[[2]]))'],
		['eval parsed vector of strings', 'x <- 4\ns <- c(\'x + 1\', \'x + 2\')\nprint(eval(parse(text = s)[[2]]))'],
		['eval indexed parse held by a name', 'x <- 4\ne <- parse(text = \'x + 1\')\nprint(eval(e[[1]]))'],
		['eval indexed parse in a function', 'f <- function() {\n  x <- 7\n  eval(parse(text = \'x + 1\')[[1]])\n}\nx <- 4\nprint(f())'],
		['eval every parsed expression in a loop', 'x <- 4\ny <- 1\nes <- parse(text = \'x + 1; y + 2\')\nfor(i in seq_along(es)) r <- eval(es[[i]])\nprint(r)'],
		['eval parsed expression without the rest', 'x <- 1\neval(parse(text = \'x <- 2; x <- 3\')[[1]])\nprint(x)'],
		['eval parsed expressions but one', 'x <- 4\nprint(eval(parse(text = \'x <- 9; x + 1\')[-1]))'],
		['eval parsed group', 'x <- 4\nprint(eval(parse(text = \'y <- 1; (x + 9)\')[[2]]))'],
		['promise sees a later assign into its env', 'e <- new.env()\nassign(\'x\', 1, envir = e)\ndelayedAssign(\'p\', x, eval.env = e)\nassign(\'x\', 42, envir = e)\nprint(p)'],
		['promise sees a later field write of its env', 'e <- new.env()\ne$x <- 1\ndelayedAssign(\'p\', x, eval.env = e)\ne$x <- 42\nprint(p)'],
		['promise sees a later local write of its env', 'e <- new.env()\ne$x <- 1\ndelayedAssign(\'p\', x, e)\nlocal(x <- 42, envir = e)\nprint(p)'],
		['promise forced in a function sees a later write of its env', 'e <- new.env()\ne$x <- 10\ndelayedAssign("p", x, eval.env = e)\nf <- function() p\ne$x <- 5\nprint(f())'],
		['promise forced in a block sees a write of its env', 'e <- new.env()\ne$x <- 10\ndelayedAssign("p", x, eval.env = e)\ny <- { e$x <- 5; p }\nprint(y)'],
		['promise sees the write of a call into its env', 'e <- new.env()\ne$x <- 1\ndelayedAssign(\'p\', x, eval.env = e)\nf <- function() e$x <- 5\nf()\nprint(p)'],
		['promise sees a conditional write of its env', 'e <- new.env()\ne$x <- 1\ndelayedAssign(\'p\', x, eval.env = e)\nif(length(commandArgs()) > 0) e$x <- 5\nprint(p)'],
		['promise sees a write through a copy of its env', 'e <- new.env()\ne$x <- 1\ndelayedAssign(\'p\', x, eval.env = e)\ng <- e\ng$x <- 5\nprint(p)'],
		['promise calls the later function of its env', 'e <- new.env()\ne$x <- 1\ne$h <- function(v) v\ndelayedAssign(\'p\', h(x + 1), eval.env = e)\ne$h <- function(v) v * 10\ne$x <- 4\nprint(p)'],
		['promise with env in a function', 'f <- function() {\n  e <- new.env()\n  e$x <- 1\n  delayedAssign(\'p\', x, eval.env = e)\n  e$x <- 5\n  p\n}\nprint(f())'],
		['promise sees a name its env binds later', 'x <- 3\ne <- new.env()\ndelayedAssign(\'p\', x, eval.env = e)\ne$x <- 5\nx <- 9\nprint(p)'],
		['promise sees the write of a loop into its env', 'e <- new.env()\ne$x <- 1\ndelayedAssign(\'p\', x, eval.env = e)\nfor(i in 1:3) e$x <- i\nprint(p)'],
		['formula evaluated in a function sees the data at its call', 'x <- 1:3\nfm <- ~ x\nh <- function() model.frame(fm)\ng <- function() h()\nx <- x * 2\nprint(g())'],
		['with finds a function the data has no column for', 'pan <- function(x) x\nd <- data.frame(a = 1)\nprint(class(with(d, identity(pan))))'],
		['subset finds a function handed to a call', 'k <- function(x) x\nd <- data.frame(a = 1:3)\nprint(subset(d, is.function(k)))'],
		['example binds in the global environment', 'x <- 0\nexample("mean", echo = FALSE)\ny <- length(x)\nprint(y)'],
		['rank breaking ties at random draws', 'set.seed(1)\nrank(c(1, 1, 1, 1), ties.method = "random")\ny <- runif(1)\nprint(y)'],
		['max.col draws by default', 'set.seed(1)\nm <- max.col(matrix(1, 2, 3))\ny <- runif(1)\nprint(y)'],
	];
	for(const [name, code, sigdb] of cases) {
		assertSliceMatchesR(parser, name, code, { sigdb });
	}

	assertSliceMatchesR(parser, 'a name pasted twice has one value', 'ab <- 1\nif(length(commandArgs()) > 99) k <- "a" else k <- "b"\neval(parse(text = paste0(k, k, " <- 9")))\nprint(ab)', { dropped: 'eval' });
	const digits = ['p', 'q', 'r', 's', 't', 'u', 'v'];
	assertSliceMatchesR(parser, 'more pasted programs than can be read may write anything', `${digits.map(d => `if(length(commandArgs()) > 99) ${d} <- "a" else ${d} <- "b"`).join('\n')}\nbbbbbbb <- 1\neval(parse(text = paste0(${digits.join(', ')}, " <- 9")))\nprint(bbbbbbb)`);
	for(const [name, code] of [
		['a pasted number', 'f <- function(x) x + 1\neval(parse(text = paste0("a <- f(", 3, ")")))\nprint(a)'],
		['a pasted logical', 'k <- 4\nu <- TRUE\neval(parse(text = paste("a <- if(", u, ") k")))\nprint(a)'],
		['numbers of a loop pasted into names', 'x3 <- 5\nfor(i in 1:3) eval(parse(text = paste0("y", i, " <- i + x3")))\nprint(y2)'],
		['a number held by a name', 'v2 <- 7\nk <- 2\nprint(eval(parse(text = paste0("v", k))))'],
		['several lines of code', 'eval(parse(text = "a <- 1\\nb <- a + 1"))\nprint(b)'],
		['a quoted string within the code', 'eval(parse(text = "a <- \\"z\\""))\nprint(a)'],
		['a raw string of code', 'eval(parse(text = r"(a <- "\\n")"))\nprint(a)'],
		['a pasted fraction', 'b <- 3\neval(parse(text = paste0("a <- b * ", 0.5, " + ", 0.0001)))\nprint(a)'],
		['formatted code', 'b2 <- 3\nk <- 2\neval(parse(text = sprintf("a <- b%d", k)))\nprint(a)'],
		['code formatted with decimals', 'b <- 3\neval(parse(text = sprintf("a <- b * %.2f", 1 / 3)))\nprint(a)'],
		['a name padded with zeros', 'v007 <- 3\nprint(eval(parse(text = sprintf("v%03d", 7L))))'],
		['a name with a placeholder replaced', 'a1 <- 3\nprint(eval(parse(text = sub("N", "a", "N1"))))'],
		['names with their dots replaced', 'v <- c("x.a", "x.b")\nx_a <- 1\nx_b <- 2\neval(parse(text = paste("k <-", paste(gsub(".", "_", v, fixed = TRUE), collapse = " + "))))\nprint(k)'],
		['a name built by swapping groups', 'ba <- 3\nprint(eval(parse(text = gsub("^([[:alpha:]])(\\\\w)$", "\\\\2\\\\1", "ab"))))'],
		['a large double pasted', 'b <- 3\neval(parse(text = paste0("a <- b + ", 100000)))\nprint(a)'],
		['a name with a large integer', 'v100000 <- 3\nprint(eval(parse(text = paste0("v", 100000L))))'],
		['a name with a large double under scipen', 'v100000 <- 3\noptions(scipen = 999)\nprint(eval(parse(text = paste0("v", 100000))))'],
		['a pasted vector collapsed into one line', 'k <- 3\neval(parse(text = paste0("a", 1:2, " <- k", collapse = "; ")))\nprint(a2)'],
		['the names of a vector pasted twice', 'v <- c("p", "q")\np1 <- 1\nq1 <- 2\neval(parse(text = paste0(v, " <- ", v, "1")))\nprint(q)'],
		['a pasted vector of numbers', 'b2 <- 7\neval(parse(text = paste0("a", 1:2, " <- b2")))\nprint(a2)']
	] as const) {
		assertSliceMatchesR(parser, name, code);
	}
	/* `format` is nothing flowR folds, so all it knows of the code are the pieces around it */
	for(const [name, code, dropped] of [
		['a name next to an unknown number', 'b <- 3\nz <- 4\neval(parse(text = paste("a <- b +", format(0.5))))\nprint(a)', 'z <- 4'],
		['a name starting with a known piece', 'v7 <- 3\nz <- 4\nprint(eval(parse(text = paste0("v", format(7)))))', 'z <- 4'],
		['a name ending with a known piece', 'k_n <- 3\nz <- 4\nprint(eval(parse(text = paste0(format("k"), "_n"))))', 'z <- 4'],
		['a name in code held by a variable', 'b <- 3\nz <- 4\ncode <- paste("b +", format(1))\nprint(eval(parse(text = code)))', 'z <- 4'],
		['the strings a loop runs over', 'a1 <- 1\na2 <- 2\nz <- 4\nfor(cd in c("y <- a1", "y <- a2")) eval(parse(text = cd))\nprint(y)', 'z <- 4'],
		['a name pasted to the variable of a loop', 'a1 <- 1\nz <- 4\nv <- "a1"\nfor(n in v) eval(parse(text = paste("y <-", n)))\nprint(y)', 'z <- 4'],
		['a format a loop runs over', 'a1 <- 1\na2 <- 2\nz <- 4\nfor(cd in sprintf("y <- a%d", c(1, 2))) eval(parse(text = cd))\nprint(y)', 'z <- 4'],
		['a function named in unknown code', 'g <- function(x) x\nz <- 4\nprint(eval(parse(text = paste0("g(", format(1), ")"))))', 'z <- 4'],
		['code handed to a function', 'v <- 2\nz <- 4\nf <- function(n) eval(parse(text = n))\nr <- f("v + 1")\nprint(r)', 'z <- 4'],
		['a name handed to a function', 'v <- 2\nz <- 4\nf <- function(n) eval(parse(text = paste0(n, " + 1")))\nr <- f("v")\nprint(r)', 'z <- 4'],
		['code handed on by a function', 'v <- 2\nz <- 4\nf <- function(n) eval(parse(text = n))\ng <- function(m) f(m)\nr <- g("v + 1")\nprint(r)', 'z <- 4'],
		['code sapply hands to a function', 'v <- 2\nz <- 4\nf <- function(n) eval(parse(text = n))\nr <- sapply("v + 1", f)\nprint(r[[1]])', 'z <- 4'],
		['a name handed over that the function binds', 'z <- 4\nf <- function(n) {\n  v <- 3\n  eval(parse(text = paste0(n, " + 1")))\n}\nprint(f("v"))', 'z <- 4'],
		['a name bound after the function evaluating it', 'f <- function() eval(parse(text = paste("b +", format(1))))\nb <- 3\nz <- 4\nprint(f())', 'z <- 4']
	] as const) {
		assertSliceMatchesR(parser, `unknown code: ${name}`, code, { dropped });
	}
}));
