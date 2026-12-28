import { assert, describe, test } from 'vitest';
import { FlowrAnalyzerBuilder } from '../../../src/project/flowr-analyzer-builder';
import { FlowrInlineTextFile } from '../../../src/project/context/flowr-file';
import { requestFromInput } from '../../../src/r-bridge/retriever';
import { RNode } from '../../../src/r-bridge/lang-4.x/ast/model/model';
import { placesOf } from '../../../src/slicing/static/node-place';
import { staticSlice } from '../../../src/slicing/static/static-slicer';
import { SlicingCriterion } from '../../../src/slicing/criterion/parse';
import { collectAllSlicingCriteria } from '../../../src/slicing/criterion/collect-all';
import { DefaultAllVariablesFilter } from '../../../src/slicing/criterion/filters/all-variables';
import { SliceDirection } from '../../../src/util/slice-direction';

const Code = `x <- 3
f <- function(a, b = x) {
	while({ i <- a; i < 2 }) { a <- a + 1 }
	g <- function() a + b
	g()
}
while(x < f(1)) { x <- x + 1 }
print(f(x))
y <- f(1, 2)`;

/** what makes a slice depend on more than the edges it follows */
const Critical: Readonly<Record<string, string>> = {
	'dispatch on classes': `f <- function(x, ...) UseMethod("f")
f.a <- function(x, y = z) { cat("a"); x$v + y }
f.b <- function(x, y = z) { counter <<- counter + 1; NextMethod() }
f.default <- function(x, ...) 0
z <- 3
counter <- 0
g <- function(o) f(o)
r1 <- g(structure(list(v = 1), class = "a"))
r2 <- g(structure(list(v = 2), class = c("b", "a")))
z <- 4
r3 <- f(structure(list(v = 2), class = "b"), 7)
print.a <- function(x) { cat("obj", x$v); invisible(x) }
print(structure(list(v = r1), class = "a"))
source(r3)
print(counter + r2 + r3)`,
	'environments as values': `e <- new.env()
assign("v", 1, envir = e)
make <- function(s) { get <- function() s; set <- function(n) s <<- n; list(get = get, set = set) }
c1 <- make(1)
c2 <- make(2)
c1$set(5)
r <- c1$get() + c2$get()
local({ v <- 2; e$v <- v + r })
with(e, v <- v * 2)
q <- quote(v + r)
w <- eval(q, e)
body(make) <- quote(s + 1)
z <- make(3)
attach(e)
print(v + w + z)
detach(e)
do.call("print", list(w))
Recall <- NULL`,
	'loops and recursion': `i <- 0; s <- 0
nxt <- function() { i <<- i + 1; i }
while({ j <- nxt(); j < 10 }) { if(j == 3) next; if(j > 7) break; s <- s + j; while((t <- nxt()) < 3) s <- s - t }
repeat { s <- s - 1; if(s < 5) break }
for(k in seq_len(s)) { u <- k; f <- function(a = u) a * i; s <- s + f() }
fib <- function(n, memo = s) if(n < 2) n else fib(n - 1) + fib(n - 2, memo)
even <- function(n) if(n == 0) TRUE else odd(n - 1)
odd <- function(n) if(n == 0) FALSE else even(n - 1)
print(fib(s)); print(even(i)); print(j + k + u)
on <- function() { on.exit(cat("bye", s)); return(s); 3 }
v <- on()`,
	'promises and active bindings': `x <- 1
delayedAssign("lazy", { x <- x + 1; print("forced"); x })
f <- function(p, q = p) { x <<- 10; g(q) }
g <- function(r) if(x > 5) r else 0
a <- f({ y <- x; y + 1 })
b <- lazy
t <- try(f(stop("no")), silent = TRUE)
k <- tryCatch(f({ u <- 3; warning("w"); u }), warning = function(w) x)
lazy2 <- function(v = lazy) function() v
m <- lazy2()()
print(a + b + k + m + x + y)
makeActiveBinding("act", function() { x <<- x + 1; x }, environment())
act
n <- act
print(n)`,
	'printing and sinks': `f <- function(a) { b <- a * 2; cat(b); b }
h <- function() f
sink("out.txt")
f
x <- f(2)
print(h())
y <- print(x)
sink()
suppressWarnings(f(3))
suppressMessages({ message("m"); w <- 2 })
l <- list(f = f)
unclass(l)$f(1)
print(w + y)`,
	'unknown side effects': `library(ggplot2)
source("missing.R")
load("data.RData")
set.seed(1)
d <- unknownRead("x")
names(d)[2] <- "b"
d$c <- d$a + d$b
eval(parse(text = "hidden <- 3"))
f <- function(x) { eval(parse(text = x)); hidden }
p <- ggplot(d, aes(a, b)) + geom_point()
sapply(d, function(col) { total <<- total + sum(col); col })
total <- 0
lapply(1:3, f)
out <- Map(function(a, b) a + b + total, 1:2, 3:4)
Reduce(\`+\`, out)
x <- match.arg("a", c("a", "b"))
h <- function(type = c("one", "two"), n = total) { type <- match.arg(type); switch(type, one = n, two = hidden) }
print(h("two") + h())
options(digits = 3)
print(d)`
};

/** unknown side effects reaching code for which it matters whether a slice starts there or only meets it */
const Reached: Readonly<Record<string, string>> = {
	'conditions around seeds and effects': `u <- 1
if(u > 0) { v <- 2; if(v > 1) { w <- v; eval(parse(text = w)) } else w <- 3 }
f <- function(a) { if(a) { b <- u; if(b > w) { eval(parse(text = b)); d <- b } } else d <- 0; d }
f(v)
while(u < 3) { u <- u + 1; if(u == 2) f(u) }`,
	'functions handed to calls': `total <- 0
l <- lapply(1:3, function(i) { j <- i + total; eval(parse(text = j)); sapply(j, function(k) k + j) })
run <- function(g) g(2)
n <- run(function(z) { total <<- total + z; source(z); total })
h <- function(y) { q <- y; function() { eval(q); q } }
print(h(n)()); m <- Map(h, l)`,
	'seeds in functions handed to calls': `print(h(function(y) {
	eval(parse(text = c))
}))
d <- 2
a <<- g(c)`,
	'a condition only the seed needs': `while(b < 3) {
	b <- 1 + function(z) b
}
eval(parse(text = b))`,
	'dispatches decided per call': `f <- function(x) UseMethod("f")
f.a <- function(x) { r <- x$v; eval(parse(text = r)); r }
f.b <- function(x) { s <- x$v + 1; counter <<- s; s }
g <- function(o) { p <- f(o); eval(parse(text = p)); p }
counter <- 0
r1 <- g(structure(list(v = 1), class = "a"))
r2 <- g(structure(list(v = 2), class = "b"))
r3 <- f(structure(list(v = 3), class = "b"))
print(counter + r1 + r3)`,
	'effects before and after seeds': `x <- 1
f <- function(p, q = x) { x <<- p; if(p > 1) q else p }
a <- f(1)
eval(parse(text = a))
x <- 5
b <- f(2)
k <- f(x, b)
save <- function(v) { cat(v, file = "out.txt"); writeLines("k", "out.txt"); v }
save(a); save(b)
r <- readLines("out.txt")
sink("log.txt"); print(r); sink()
x <- k`
};

async function analyze(code = Code) {
	const analyzer = await new FlowrAnalyzerBuilder().setEngine('tree-sitter').build();
	analyzer.addRequest(requestFromInput(code));
	return { ctx: analyzer.inspectContext(), info: await analyzer.dataflow(), ast: await analyzer.normalize() };
}

describe('what slices share', () => {
	test('places agree with walking up from the node', async() => {
		const { info, ast: { idMap } } = await analyze();
		const placeOf = placesOf(info.graph, idMap);
		for(const [id, node] of idMap.entries()) {
			const { statement, enclosing } = placeOf(id);
			assert.strictEqual(enclosing, RNode.strictlyEnclosingFunction(id, idMap), `function around ${id}`);
			if(node.info.parent !== undefined) {
				assert.strictEqual(statement, RNode.topLevelStatement(node, idMap), `statement of ${id}`);
			}
		}
	});

	test.each(Object.entries({ 'defaults and closures': Code, ...Critical }))('a slice does not depend on the slices before it: %s', async(_, code) => {
		const shared = await analyze(code);
		const criteria = [...collectAllSlicingCriteria(shared.ast.ast, DefaultAllVariablesFilter)].map(([c]) => c);
		assert.isNotEmpty(criteria);
		const fresh = new Map<string, string[]>();
		for(const criterion of [...criteria, ...criteria.toReversed()]) {
			for(const direction of [SliceDirection.Backward, SliceDirection.Forward]) {
				const sliceIn = ({ ctx, info, ast }: typeof shared) =>
					[...staticSlice({ ctx, info, ast, ids: [SlicingCriterion.parse(criterion, ast.idMap)], direction }).result].map(String).sort();
				const key = `${direction} ${criterion}`;
				if(!fresh.has(key)) {
					fresh.set(key, sliceIn(await analyze(code)));
				}
				assert.deepStrictEqual(sliceIn(shared), fresh.get(key), key);
			}
		}
	});

	test.each(Object.entries({ ...Critical, ...Reached }))('going on from what unknown side effects reach keeps the slice as it is: %s', async(_, code) => {
		const { ctx, info, ast } = await analyze(code);
		assert.isNotEmpty(info.graph.unknownSideEffects);
		for(const [id] of info.graph.vertices(true)) {
			/* a slice with a cache of its own shares nothing */
			const [shared, alone] = [undefined, new Map()].map(cache => staticSlice({ ctx, info, ast, ids: [id], cache }));
			assert.sameMembers([...shared.result], [...alone.result], `slice for ${id}`);
			assert.deepStrictEqual(shared.freeNames, alone.freeNames);
		}
	});

	test('seeds in several files go on from what fits their file', async() => {
		const files = {
			'a.R': 'source("b.R")\nsource("c.R")\nx <- f(1)\nu <- g(x)\nx <- u',
			'b.R': 'x <- 1\nf <- function(a) { y <<- a; a + x + z }\nr <- f(2)\nx <- 2\nz <- r\ny <- f(z)',
			'c.R': 'z <- 0\ng <- function(b) { z <<- b; f(b) + y }\ns <- g(z)\ny <- s\nz <- g(y)',
			'd.R': 'eval(parse(text = f(g(3))))\nx <- 5\nw <- f(x)'
		};
		const analyzer = await new FlowrAnalyzerBuilder().setEngine('tree-sitter').build();
		for(const [name, content] of Object.entries(files)) {
			analyzer.addFile(new FlowrInlineTextFile(name, content));
			analyzer.addRequest({ request: 'file', content: name });
		}
		const { ctx, info, ast } = { ctx: analyzer.inspectContext(), info: await analyzer.dataflow(), ast: await analyzer.normalize() };
		assert.isNotEmpty(info.graph.unknownSideEffects);
		const seeds = info.graph.vertices(true).map(([id]) => id).toArray();
		for(const id of [...seeds, ...seeds.toReversed()]) {
			const [shared, alone] = [undefined, new Map()].map(cache => staticSlice({ ctx, info, ast, ids: [id], cache }));
			assert.sameMembers([...shared.result], [...alone.result], `slice for ${id}`);
		}
	});
});
