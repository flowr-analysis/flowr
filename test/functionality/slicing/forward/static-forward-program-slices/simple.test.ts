import { assertSliced, assertSlicedF, assumeLoadedPackages, withShell } from '../../../_helper/shell';
import { describe } from 'vitest';
import { FlowrConfig } from '../../../../../src/config';
import { DefaultLimits, type DataflowLimitValues } from '../../../../../src/dataflow/limits';
import { label } from '../../../_helper/label';
import { BuiltInOperators } from '../../../../../src/dataflow/environments/default-builtin-config/base-operators';

assumeLoadedPackages('data.table');

describe('Simple Forward', { concurrent: false }, withShell(shell => {
	describe('Constant assignments', () => {
		for(const i of [1, 2, 3]) {
			assertSlicedF(label(`slice constant assignment ${i}`, ['name-normal', 'numbers', ...BuiltInOperators.byName['<-'].capabilities, 'newlines']),
				shell, 'x <- 1\nx <- 2\nx <- 3', [`${i}:1`], `x <- ${i}`
			);
		}
		for(const i of [1, 2]) {
			assertSlicedF(label(`slice constant assignment with print ${i}`, ['name-normal', 'numbers', ...BuiltInOperators.byName['<-'].capabilities, 'newlines', 'function-calls']),
				shell, 'x <- 2\nx <- 3\nprint(x)', [`${i}@x`], i == 1 ? 'x <- 2' : 'x <- 3\nprint(x)'
			);
		}
		assertSlicedF(label('using setnames', ['name-normal', 'numbers', ...BuiltInOperators.byName['<-'].capabilities, 'newlines', 'function-calls']),
			shell, 'x <- read.csv("foo")\nsetnames(x, 2:3, c("foo"))\nprint(x)', ['1@x'], 'x <- read.csv("foo")\nsetnames(x, 2:3, c("foo"))\nprint(x)'
		);
		assertSlicedF(label('using setnames but wanting another', ['name-normal', 'numbers', ...BuiltInOperators.byName['<-'].capabilities, 'newlines', 'function-calls']),
			shell, 'x <- read.csv("foo")\ny <- 3\nsetnames(x, 2:3, c("foo"))\nprint(y)', ['2@y'], 'y <- 3\nprint(y)'
		);
		assertSlicedF(label('two vars'), shell, `x <- 1
y <- 2
print(x + y)
		`, ['1@x'], 'x <- 1\nprint(x + y)');
		assertSlicedF(label('assignment in function'), shell, `f <- function() {
	  x <<- 2
	}
f()
print(x + y)
		`, ['2@x'], 'f <- function() { x <<- 2 }\nf()\nprint(x + y)');
	});
	describe('Function definitions', () => {
		/* the slice keeps the binding of `f`, so the body must not be reconstructed without its header */
		assertSlicedF(label('definition reached by its own name', ['name-normal', 'numbers', ...BuiltInOperators.byName['<-'].capabilities, 'normal-definition', 'formals-named', 'implicit-return', ...BuiltInOperators.byName['+'].capabilities, 'newlines', 'call-normal', 'unnamed-arguments']),
			shell, 'f <- function(a) a + 1\ny <- f(2)\nz <- 7\ny', ['1@f'], 'f <- function(a) a + 1\ny <- f(2)\ny',
			{ expectedOutput: '[1] 3', expectedSliceOutput: '[1] 3' }
		);
		assertSlicedF(label('unrelated definition stays out', ['name-normal', 'numbers', ...BuiltInOperators.byName['<-'].capabilities, 'normal-definition', 'formals-named', 'implicit-return', 'newlines', 'function-calls']),
			shell, 'f <- function(a) a + 1\nx <- 3\nprint(x)', ['2@x'], 'x <- 3\nprint(x)',
			{ expectedOutput: '[1] 3', expectedSliceOutput: '[1] 3' }
		);
	});
	assertSlicedF(label('call with side effects as an argument under a condition', ['name-normal', 'function-calls', 'if', 'side-effects-in-function-call']),
		shell, 'x <- 1\nk <- 0\nf <- function() k <<- 5\nif(x > 0) identity(f())\nprint(k)', ['1@x'], 'x <- 1\nf <- function() k <<- 5\nif(x > 0) identity(f())\nprint(k)');
	describe('Constant conditionals', () => {
		assertSlicedF(label('if(TRUE)', ['name-normal', 'logical', 'numbers', ...BuiltInOperators.byName['<-'].capabilities, 'newlines', 'if']),
			shell, 'x <- 1\nif(TRUE) { x <- 3 }\nx', ['1@x'], 'x <- 1');
		assertSlicedF(label('if(FALSE)', ['name-normal', 'logical', 'numbers', ...BuiltInOperators.byName['<-'].capabilities, 'newlines', 'if']),
			shell, 'x <- 1\nif(FALSE) { x <- 3 }\nx', ['1@x'], 'x <- 1\nx');
	});
	describe('Independent Control-Flow', () => {
		assertSlicedF(label('For-Loop', ['name-normal', 'for-loop', 'newlines', 'unnamed-arguments', 'numbers', ...BuiltInOperators.byName['<-'].capabilities, 'function-calls', ...BuiltInOperators.byName['*'].capabilities, 'precedence']),
			shell, `
x <- 1
for(i in 1:10) {
  x <- x * 2
}
print(x)
    `, ['2@x'], 'x <- 1\nfor(i in 1:10) { x <- x * 2 }\nprint(x)');
		assertSlicedF(label('While-Loop', ['name-normal', 'while-loop', 'newlines', 'numbers', 'unnamed-arguments', ...BuiltInOperators.byName['<-'].capabilities, 'function-calls', ...BuiltInOperators.byName['*'].capabilities, 'precedence']),
			shell, `
x <- 1
while(i > 3) {
  x <- x * 2
}
cat(x)
    `, ['2@x'], 'x <- 1\nwhile(i > 3) { x <- x * 2 }\ncat(x)');
		assertSlicedF(label('if-then', ['name-normal', 'if', 'newlines', 'numbers', 'unnamed-arguments', ...BuiltInOperators.byName['<-'].capabilities, 'function-calls', ...BuiltInOperators.byName['*'].capabilities, 'precedence']),
			shell, `
x <- 1
if(i > 3) {
    x <- x * 2
}
cat(x)
    `, ['2@x'], `x <- 1
if(i > 3) { x <- x * 2 }
cat(x)`);
		assertSlicedF(label('independent if-then with extra requirements', ['name-normal', 'if', 'newlines', 'unnamed-arguments', 'numbers', ...BuiltInOperators.byName['<-'].capabilities, 'function-calls', ...BuiltInOperators.byName['*'].capabilities, 'precedence']),
			shell, `
x <- 1
i <- 3
if(i > 3) {
    x <- x * 2
}
print(x)
    `, ['2@x'],  `x <- 1
if(i > 3) { x <- x * 2 }
print(x)`);
		const whileIfElse = `a <- 1
while (TRUE) {
  if (a > 0) {
    a <- a + 1
  } else {
    a <- a - 2
  }
}`;
		assertSlicedF(label('initial definition flows through the loop into both branches', ['name-normal', 'while-loop', 'logical', 'if', 'newlines', 'numbers', ...BuiltInOperators.byName['<-'].capabilities, ...BuiltInOperators.byName['>'].capabilities, ...BuiltInOperators.byName['+'].capabilities, ...BuiltInOperators.byName['-'].capabilities, 'precedence']),
			shell, whileIfElse, ['1@a'], `a <- 1
while(TRUE)
    { if(a > 0) { a <- a + 1 } else
    { a <- a - 2 } }`);
	});
	describe('Replacement With Argument-Name', () => {
		assertSlicedF(label('simple argument', ['replacement-functions']), shell,
			'rownames(y=x) <- c("w")\nx',
			['1@x'],
			'rownames(y=x) <- c("w")\nx'
		);
	});
	describe('Access', () => {
		assertSlicedF(label('constant', ['name-normal', 'numbers', ...BuiltInOperators.byName['<-'].capabilities, 'newlines', 'unnamed-arguments', 'single-bracket-access']),
			shell, 'a <- list(1,2)\na[3]', ['1@a'], 'a <- list(1,2)\na');
		assertSlicedF(label('variable with owner dependency', ['name-normal', 'numbers', ...BuiltInOperators.byName['<-'].capabilities, 'newlines', 'unnamed-arguments', 'single-bracket-access']),
			shell, 'i <- 4\na <- list(1,2,i)\nb <- a[i]', ['1@i'], 'i <- 4\na <- list(1,2,i)\nb <- a[i]');

		describe('Definitions', () => {
			describe('[[', () => {
				const code = `
a <- list(1,2)
a[[1]] = 2
a[[2]] = 3
b[[4]] = 5
cat(a)
a <- list(3,4)
cat(a)
`;
				assertSlicedF(label('Full redefinitions still apply', ['name-normal', 'numbers', 'double-bracket-access', 'unnamed-arguments', 'function-calls', ...BuiltInOperators.byName['<-'].capabilities, 'newlines', 'unnamed-arguments']),
					shell, code, ['7@a'], `a <- list(3,4)
cat(a)`);
			});
			describe('$', () => {
				const codeB = `
a <- list(a=1,b=2)
a$a = 2
a$b = 3
b[[4]] = 5
cat(a)
a <- list(a=3,b=4)
cat(a)
`;
				assertSlicedF(label('Full redefinitions still apply', ['name-normal', 'function-calls', 'named-arguments', 'unnamed-arguments', 'dollar-access', ...BuiltInOperators.byName['<-'].capabilities, 'numbers']),
					shell, codeB, ['7@a'], `a <- list(a=3,b=4)
cat(a)`);
			});
		});
	});
	describe('With directives', () => {
		assertSlicedF(label('Single directive', ['name-normal', 'numbers', ...BuiltInOperators.byName['<-'].capabilities, 'newlines', 'unnamed-arguments', 'comments']),
			shell, `
#line 42 "foo.R"
a <- 5
    `, ['3@a'], 'a <- 5', { skipTreeSitter: true /* directives aren't supported yet! */ });
	});
	assertSlicedF(label('variable', ['name-normal', 'numbers', ...BuiltInOperators.byName['<-'].capabilities, 'newlines', 'unnamed-arguments', 'single-bracket-access']),
		shell, 'i <- 4\na <- list(1,2)\nb <- a[i]', ['1@i'], [
			'1@i', '1@<-',
			'3@b', '3@<-', '3@[', '3@i'
		]);
	assertSlicedF(label('subset sequence', ['name-normal', 'numbers', ...BuiltInOperators.byName['<-'].capabilities, 'newlines', 'unnamed-arguments', 'empty-arguments', 'single-bracket-access', 'subsetting-multiple']),
		shell, 'i <- 4\na <- list(1,2)\n b <- a[1:i,]', ['1@i'], [
			'1@i', '1@<-',
			'3@b', '3@<-', '3@[', '3@i', '$15'
		]);
	assertSlicedF(label('range assignment', ['name-normal', 'numbers', ...BuiltInOperators.byName['<-'].capabilities, 'newlines', 'unnamed-arguments', 'empty-arguments', 'single-bracket-access', 'subsetting-multiple', 'range-assignment']),
		shell, 'a <- 1:10\na[1:5] <- 3\na', ['1@a'], [
			'1@a', '1@<-',
			'2@a', '2@[',
			'3@a'
		]);
	const code = `
a <- list(1,2)
a[[1]] <- 2
a[[2]] <- 3
b[[4]] <- 5
cat(a)
`;
	assertSlicedF(label('Repeated named access and definition', ['name-normal', 'numbers', 'double-bracket-access', 'unnamed-arguments', 'function-calls', ...BuiltInOperators.byName['<-'].capabilities, 'newlines', 'unnamed-arguments']),
		shell, code, ['2@a'], [
			'2@a', '2@<-',
			'3@a', '3@[[',
			'4@a', '4@[[',
			'6@cat', '6@a'
		]);
	const codeB = `
a <- list(a=1,b=2)
a$a <- 2
a$b <- 3
b[[4]] <- 5
cat(a)
`;
	assertSlicedF(label('Repeated named access and definition', ['name-normal', 'function-calls', 'named-arguments', 'unnamed-arguments', 'dollar-access', ...BuiltInOperators.byName['<-'].capabilities, 'numbers']),
		shell, codeB, ['2@a'], [
			'2@a', '2@<-',
			'3@a', '3@$',
			'4@a', '4@$',
			'6@cat', '6@a'
		]);
	/* a forward slice follows what the seed reaches, so an unrelated data flow stays out of it */
	describe('Unrelated flows are not tainted', () => {
		const code = `a <- read.csv("a.csv")
b <- read.csv("b.csv")
x <- undefined_symbol
plot(a$v)
plot(b$v)`;
		assertSlicedF(label('a seed of its own reaches only its assignment', ['name-normal', 'function-calls', ...BuiltInOperators.byName['<-'].capabilities]),
			shell, code, ['3@x'], 'x <- undefined_symbol');
		assertSlicedF(label('one of two reads taints only the plot using it', ['name-normal', 'function-calls', 'dollar-access', ...BuiltInOperators.byName['<-'].capabilities]),
			shell, code, ['1@a'], 'a <- read.csv("a.csv")\nplot(a$v)');
	});
	describe('Globals read in a function', () => {
		const caps = ['name-normal', 'function-calls', 'normal-definition', 'implicit-return', ...BuiltInOperators.byName['<-'].capabilities, 'newlines'] as const;
		assertSlicedF(label('reach the calls after the definition', [...caps]),
			shell, 'f <- function() print(x)\nf()\nx <- 1\nf()', ['3@x'], 'f <- function() print(x)\nx <- 1\nf()');
	});
	describe('Code the criterion decides to run', () => {
		const caps = ['name-normal', 'if', 'function-calls', ...BuiltInOperators.byName['<-'].capabilities, 'newlines'] as const;
		assertSlicedF(label('break', [...caps, 'repeat-loop', 'break']),
			shell, 'x <- 1\nrepeat { x <- x * 2; if(x > 4) break }\nprint(x)', ['1@x'], 'x <- 1\nrepeat {\n    x <- x * 2\n    if(x > 4) break\n}\nprint(x)',
			{ expectedOutput: '[1] 8', expectedSliceOutput: '[1] 8' });
		assertSlicedF(label('next', [...caps, 'for-loop', 'next']),
			shell, 'x <- 2\nfor(i in 1:3) { if(x < i) next; print(i) }', ['1@x'], 'x <- 2\nfor(i in 1:3) {\n    if(x < i) next\n    print(i)\n}',
			{ expectedOutput: '[1] 1\n[1] 2', expectedSliceOutput: '[1] 1\n[1] 2' });
		assertSlicedF(label('both branches and what they define', [...caps]),
			shell, 'x <- 1\ny <- 1\nif(x > 0) { y <- 2 } else { print("no") }\nprint(y)\nprint(9)', ['1@x'], 'x <- 1\nif(x > 0) { y <- 2 } else\n{ print("no") }\nprint(y)',
			{ expectedOutput: '[1] 2\n[1] 9', expectedSliceOutput: '[1] 2' });
		assertSlicedF(label('effects of a called function', [...caps, 'normal-definition']),
			shell, 'g <- function() { cat("g"); 5 }\nx <- 1\ny <- if(x > 0) g()\nz <- g()', ['2@x'], 'g <- function() {\n        cat("g")\n        5\n    }\nx <- 1\ny <- if(x > 0) g()');
		assertSlicedF(label('a branch only holding an affected statement stays out', [...caps]),
			shell, 'x <- 1\ni <- 4\nif(i > u) { x <- x * 2; print("no") }\nprint(x)', ['1@x'], 'x <- 1\nif(i > u) { x <- x * 2 }\nprint(x)');
	});
	describe('Only the calls the criterion reaches', () => {
		const caps = ['name-normal', 'function-calls', 'normal-definition', 'implicit-return', ...BuiltInOperators.byName['<-'].capabilities, 'newlines'] as const;
		assertSlicedF(label('call without the criterion', [...caps]),
			shell, 'x <- 1\nh <- function(n) n\na <- h(x)\nb <- h(9)\nprint(b)\nprint(a)', ['1@x'], 'x <- 1\nh <- function(n) n\na <- h(x)\nprint(a)',
			{ expectedOutput: '[1] 9\n[1] 1', expectedSliceOutput: '[1] 1' });
		assertSlicedF(label('what the function does with the argument', [...caps]),
			shell, 'x <- 1\nf <- function(a) { b <- a * 2; print(b); 6 }\ny <- f(x)\nz <- f(3)', ['1@x'], 'x <- 1\nf <- function(a) {\n        b <- a * 2\n        print(b)\n        6\n    }\ny <- f(x)',
			{ expectedOutput: '[1] 2\n[1] 6', expectedSliceOutput: '[1] 2' });
		assertSlicedF(label('global read through another function', [...caps]),
			shell, 'x <- 1\ng <- function() x\nf <- function(a) { a + g() }\nprint(f(2))\nprint(f(3))', ['1@x'], 'x <- 1\ng <- function() x\nf <- function(a) { a + g() }\nprint(f(2))\nprint(f(3))',
			{ expectedOutput: '[1] 3\n[1] 4', expectedSliceOutput: '[1] 3\n[1] 4' });
		assertSlicedF(label('global changed by the affected call', [...caps, 'super-left-assignment']),
			shell, 'x <- 1\nf <- function(a) { s <<- a; 5 }\nk <- function() s\ny <- f(x)\nprint(k())', ['1@x'], 'x <- 1\nf <- function(a) {\n        s <<- a\n        5\n    }\nk <- function() s\ny <- f(x)\nprint(k())',
			{ expectedOutput: '[1] 1', expectedSliceOutput: '[1] 1' });
		assertSlicedF(label('global carried into a later call', [...caps, 'super-left-assignment']),
			shell, 'x <- 5\nn <- 0\nadd <- function(k) n <<- n + k\nadd(x)\nadd(2)\nprint(n)', ['1@x'], 'x <- 5\nadd <- function(k) n <<- n + k\nadd(x)\nadd(2)\nprint(n)');
		assertSlicedF(label('state of a closure carried into a later call', [...caps, 'super-left-assignment', 'closures']),
			shell, 'x <- 5\nmk <- function() { n <- 0; function(k) { n <<- n + k; n } }\nadd <- mk()\nadd(x)\nprint(add(2))', ['1@x'], 'x <- 5\nmk <- function() { function(k) {\n        n <<- n + k\n        n\n    } }\nadd <- mk()\nadd(x)\nprint(add(2))');
		assertSlicedF(label('global only overwritten by a later call', [...caps, 'super-left-assignment']),
			shell, 'x <- 5\nset <- function(k) n <<- k\nset(x)\nset(2)\nprint(n)', ['1@x'], 'x <- 5\nset <- function(k) n <<- k\nset(x)\nprint(n)');
	});

	describe('A replacement is printed whole', () => {
		for(const assignment of ['v[[x]] <- 3', 'v[2] <- x', 'v$u[2] <- x', 'x -> v$n', 'v$n <- v$n + x']) {
			assertSlicedF(label(assignment, ['name-normal', 'replacement-functions']),
				shell, `x <- 1\nv <- list()\n${assignment}`, ['1@x'], `x <- 1\n${assignment}`);
		}
	});

	describe('Past any limit, the slice misses nothing', () => {
		for(const limit of [undefined, ...Object.keys(DefaultLimits) as (keyof DataflowLimitValues)[]]) {
			const flowrConfig = FlowrConfig.setInConfig(FlowrConfig.default(), 'solver.limits', limit === undefined ? {} : { [limit]: 1 });
			/* `u` is made by a package, so it may write into the environment it is handed */
			assertSlicedF(label(`package function writing an environment, ${limit}`, ['name-normal', 'function-calls']),
				shell, 'library(inline)\nu <- cfunction(body = "x")\ne <- new.env()\nu(e)\nprint(e$x)', ['4@u'], 'u(e)\nprint(e$x)', { flowrConfig });
			assertSlicedF(label(`calls writing in turn, ${limit}`, ['name-normal', 'function-calls']),
				shell, 'e <- mk()\nf(e)\nprint(e)\ng(e)\nprint(e)', ['2@f'], 'f(e)\nprint(e)\ng(e)\nprint(e)', { flowrConfig });
			assertSlicedF(label(`calls after a read, ${limit}`, ['name-normal', 'function-calls']),
				shell, 'e <- mk()\nf(e)\nprint(e)\ng(e)\nprint(e)', ['4@g'], 'g(e)\nprint(e)', { flowrConfig });
			assertSlicedF(label(`globals written two calls down, ${limit}`, ['name-normal', 'function-calls', 'super-left-assignment']),
				shell, 's <- 0\nf <- function(a) { s <<- a; t <<- a }\ng <- function(a) f(a)\nx <- 5\ng(x)\nprint(t)\nprint(1)', ['4@x'],
				'f <- function(a) {\n        s <<- a\n        t <<- a\n    }\ng <- function(a) f(a)\nx <- 5\ng(x)\nprint(t)', { flowrConfig });
			assertSliced(label(`globals written again after a read, ${limit}`, ['name-normal', 'function-calls', 'super-left-assignment']),
				shell, 'f <- function() { s <<- 1; t <<- 2; NULL }\ng <- function() f()\ng()\nprint(t)\ng()', ['4@print'],
				'f <- function() t <<- 2\ng <- function() f()\ng()\nprint(t)', { flowrConfig });
			assertSliced(label(`environment handed on and written by functions, ${limit}`, ['name-normal', 'function-calls', 'dollar-access']),
				shell, 'mk <- function(v) { e <- new.env(); e$a <- v; e }\nid <- function(z) z\nx <- id(mk(1))\nset <- function(e, v) e$a <- v\nset(x, 10)\nu <- 4\nprint(x$a)', ['7@print'],
				'mk <- function(v) {\n        e <- new.env()\n        e$a <- v\n        e\n    }\nid <- function(z) z\nx <- id(mk(1))\nset <- function(e, v) e$a <- v\nset(x, 10)\nprint(x$a)', { flowrConfig, expectedOutput: '[1] 10' });
			assertSlicedF(label(`fields written two calls down, ${limit}`, ['name-normal', 'function-calls', 'dollar-access']),
				shell, 'f <- function(e, v) { e$a <- 1; e$b <- v; e$c <- 3 }\ng <- function(e, v) f(e, v)\ne <- new.env()\nx <- 5\ng(e, x)\nprint(e$b)\nprint(1)', ['4@x'],
				'f <- function(e, v) {\n        e$a <- 1\n        e$b <- v\n        e$c <- 3\n    }\ng <- function(e, v) f(e, v)\nx <- 5\ng(e, x)\nprint(e$b)', { flowrConfig });
			assertSlicedF(label(`names written for the calling function, ${limit}`, ['name-normal', 'function-calls', 'environment-sharing']),
				shell, 'w <- function(env = parent.frame()) { assign("p", 1, envir = env); assign("q", 2, envir = env); env$r <- 3 }\ng <- function() { w(); p + q }\nh <- function(e) { w(e); e$r }\nk <- function() { m <- new.env(); h(m); m$p }\ng()\nk()', ['2@g'],
				'w <- function(env=parent.frame()) {\n        assign("p", 1, envir = env)\n        assign("q", 2, envir = env)\n        env$r <- 3\n    }\ng <- function() {\n        w()\n        p + q\n    }\nh <- function(e) {\n        w(e)\n        e\n    }\nk <- function() {\n        h(m)\n        m\n    }\ng()\nk()', { flowrConfig });
			assertSliced(label(`columns added two calls down, ${limit}`, ['name-normal', 'function-calls']),
				shell, 'library(data.table)\nup <- function(d) { d[, a := 1]; d[, b := 2]; d[, c := 3] }\nup2 <- function(t) { up(t); t[, e := 4] }\nf <- function() {\n  dt <- data.table(x = 1)\n  up2(dt)\n  print(dt)\n}\nf()', ['7@print'],
				'library(data.table)\nup <- function(d) {\n        d[, a := 1]\n        d[, b := 2]\n        d[, c := 3]\n    }\nup2 <- function(t) {\n        up(t)\n        t[, e := 4]\n    }\nf <- function() {\n        dt <- data.table(x = 1)\n        up2(dt)\n        print(dt)\n    }', { flowrConfig });
		}
	});
}));
