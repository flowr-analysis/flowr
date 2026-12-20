import { assertSliced, assumeLoadedPackages, withShell } from '../../../_helper/shell';
import { label } from '../../../_helper/label';
import type { FlowrCapabilityId } from '../../../../../src/r-bridge/data/get';
import { MIN_VERSION_PIPE } from '../../../../../src/r-bridge/lang-4.x/ast/model/versions';
import { describe } from 'vitest';
import { BuiltInOperators } from '../../../../../src/dataflow/environments/default-builtin-config/base-operators';

assumeLoadedPackages('data.table');

describe('Simple', { concurrent: false }, withShell(shell => {
	describe('Constant assignments', () => {

		for(const i of [1, 2, 3]) {
			assertSliced(label(`slice constant assignment ${i}`, ['name-normal', 'numbers', ...BuiltInOperators.byName['<-'].capabilities, 'newlines']),
				shell, 'x <- 1\nx <- 2\nx <- 3', [`${i}:1`], `x <- ${i}`
			);
		}
		assertSliced(label('slice constant assignment with print', ['name-normal', 'numbers', ...BuiltInOperators.byName['<-'].capabilities, 'newlines', 'function-calls']),
			shell, 'x <- 2\nx <- 3\nprint(x)', ['3@print'], 'x <- 3\nprint(x)'
		);
		assertSliced(label('slice constant assignment with print (slice for arg)', ['name-normal', 'numbers', ...BuiltInOperators.byName['<-'].capabilities, 'newlines', 'function-calls']),
			shell, 'x <- 2\nx <- 3\nprint(x)', ['3@x'], 'x <- 3\nx'
		);
		// the ids the slice consists of: R's own `<-` and `print` are no nodes of the program and must not appear
		assertSliced(label('slice contains no built-in ids', ['name-normal', 'numbers', ...BuiltInOperators.byName['<-'].capabilities, 'newlines', 'function-calls']),
			shell, 'x <- 2\nprint(x)', ['2@print'], ['1@x', '1:6', '1@<-', '2@x', '2@print']
		);
		assertSliced(label('using setnames', ['name-normal', 'numbers', ...BuiltInOperators.byName['<-'].capabilities, 'newlines', 'function-calls']),
			shell, 'x <- read.csv("foo")\nsetnames(x, 2:3, c("foo"))\nprint(x)', ['3@x'], 'x <- read.csv("foo")\nsetnames(x, 2:3, c("foo"))\nx'
		);
		assertSliced(label('using setnames but wanting another', ['name-normal', 'numbers', ...BuiltInOperators.byName['<-'].capabilities, 'newlines', 'function-calls']),
			shell, 'x <- read.csv("foo")\ny <- 3\nsetnames(x, 2:3, c("foo"))\nprint(y)', ['4@print'], 'y <- 3\nprint(y)'
		);
	});
	describe('Nested assignments', () => {
		/* the value of a left assignment is its rhs, so an unselected target may be dropped */
		assertSliced(label('drop the unused outer target', ['name-normal', 'numbers', ...BuiltInOperators.byName['<-'].capabilities, 'newlines']),
			shell, 'a <- b <- 4\nb', ['2@b'], 'b <- 4\nb',
			{ expectedOutput: '[1] 4', expectedSliceOutput: '[1] 4' }
		);
		assertSliced(label('keep both targets', ['name-normal', 'numbers', ...BuiltInOperators.byName['<-'].capabilities, 'newlines']),
			shell, 'a <- b <- 4\na', ['2@a'], 'a <- b <- 4\na',
			{ expectedOutput: '[1] 4', expectedSliceOutput: '[1] 4' }
		);
	});
	describe('Assignments with the assign function', () => {
		assertSliced(label('assign to string', []),
			shell, 'x <- "a"\nassign(x, 3)\nprint(a)', ['3@a'], 'x <- "a"\nassign(x, 3)\na'
		);
		assertSliced(label('assign to string jump', []),
			shell, 'x <- "a"\nassign(x, 3)\nprint(x)', ['3@x'], 'x <- "a"\nx'
		);
		assertSliced(label('assign to other string', []),
			shell, 'x <- "b"\nassign(x, 3)\nprint(a)', ['3@a'], 'a'
		);
	});
	describe('Model formulae', () => {
		/* the lhs of a formula is never evaluated, but it is part of the formula object and must not be dropped */
		assertSliced(label('compound rhs keeps the lhs', ['name-normal', 'numbers', ...BuiltInOperators.byName['~'].capabilities, ...BuiltInOperators.byName['<-'].capabilities, ...BuiltInOperators.byName['+'].capabilities, 'newlines', 'function-calls']),
			shell, 'f <- y ~ x + 1\nn <- length(f)\nn', ['3@n'], 'f <- y ~ x + 1\nn <- length(f)\nn',
			{ expectedOutput: '[1] 3', expectedSliceOutput: '[1] 3' }
		);
		assertSliced(label('simple formula', ['name-normal', ...BuiltInOperators.byName['~'].capabilities, ...BuiltInOperators.byName['<-'].capabilities, 'newlines', 'function-calls']),
			shell, 'f <- y ~ x\nn <- length(f)\nn', ['3@n'], 'f <- y ~ x\nn <- length(f)\nn',
			{ expectedOutput: '[1] 3', expectedSliceOutput: '[1] 3' }
		);
		assertSliced(label('call in the lhs of a formula', ['name-normal', ...BuiltInOperators.byName['~'].capabilities, ...BuiltInOperators.byName['<-'].capabilities, 'newlines', 'function-calls']),
			shell, 'f <- log(y) ~ x\nn <- length(f)\nn', ['3@n'], 'f <- log(y) ~ x\nn <- length(f)\nn',
			{ expectedOutput: '[1] 3', expectedSliceOutput: '[1] 3' }
		);
		assertSliced(label('a formula reads the names it binds', ['name-normal', 'numbers', ...BuiltInOperators.byName['~'].capabilities, ...BuiltInOperators.byName['<-'].capabilities, 'newlines', 'function-calls', 'model-formula']),
			shell, 'y <- c(1, 2, 4)\nx <- c(1, 2, 3)\nz <- 5\nm <- coef(lm(y ~ x))[[2]]\nm', ['5@m'], 'y <- c(1, 2, 4)\nx <- c(1, 2, 3)\nm <- coef(lm(y ~ x))[[2]]\nm',
			{ expectedOutput: '[1] 1.5', expectedSliceOutput: '[1] 1.5' }
		);
		assertSliced(label('one-sided formula', ['name-normal', 'numbers', ...BuiltInOperators.byName['~'].capabilities, ...BuiltInOperators.byName['<-'].capabilities, ...BuiltInOperators.byName['+'].capabilities, 'newlines', 'function-calls']),
			shell, 'f <- ~ x + 1\nn <- length(f)\nn', ['3@n'], 'f <- ~ x + 1\nn <- length(f)\nn',
			{ expectedOutput: '[1] 2', expectedSliceOutput: '[1] 2' }
		);
	});
	describe('Constant conditionals', () => {
		assertSliced(label('if(TRUE)', ['name-normal', 'logical', 'numbers', ...BuiltInOperators.byName['<-'].capabilities, 'newlines', 'if']),
			shell, 'if(TRUE) { x <- 3 } else { x <- 4 }\nx', ['2@x'], 'x <- 3\nx'
		);
		assertSliced(label('if(FALSE)', ['name-normal', 'logical', 'numbers', ...BuiltInOperators.byName['<-'].capabilities, 'newlines', 'if']),
			shell, 'if(FALSE) { x <- 3 } else { x <- 4 }\nx', ['2@x'], 'x <- 4\nx');
	});
	describe('Independent Control-Flow', () => {
		assertSliced(label('For-Loop', ['name-normal', 'for-loop', 'newlines', 'unnamed-arguments', 'numbers', ...BuiltInOperators.byName['<-'].capabilities, 'function-calls', ...BuiltInOperators.byName['*'].capabilities, 'precedence']),
			shell, `
x <- 1
for(i in 1:10) {
  x <- x * 2
}
print(x)
    `, ['6@x'], 'x <- 1\nfor(i in 1:10) x <- x * 2\nx', {
				expectedOutput: '[1] 1024'
			});
		assertSliced(label('While-Loop', ['name-normal', 'while-loop', 'newlines', 'numbers', 'unnamed-arguments', ...BuiltInOperators.byName['<-'].capabilities, 'function-calls', ...BuiltInOperators.byName['*'].capabilities, 'precedence']),
			shell, `
x <- 1
while(i > 3) {
  x <- x * 2
}
cat(x)
    `, ['6@x'], 'x <- 1\nwhile(i > 3) x <- x * 2\nx');

		assertSliced(label('if-then', ['name-normal', 'if', 'newlines', 'numbers', 'unnamed-arguments', ...BuiltInOperators.byName['<-'].capabilities, 'function-calls', ...BuiltInOperators.byName['*'].capabilities, 'precedence']),
			shell, `
x <- 1
if(i > 3) {
    x <- x * 2
}
cat(x)
    `, ['6@x'], `x <- 1
if(i > 3) { x <- x * 2 }
x`);

		assertSliced(label('independent if-then with extra requirements', ['name-normal', 'if', 'newlines', 'unnamed-arguments', 'numbers', ...BuiltInOperators.byName['<-'].capabilities, 'function-calls', ...BuiltInOperators.byName['*'].capabilities, 'precedence']),
			shell, `
x <- 1
i <- 3
if(i > 3) {
    x <- x * 2
}
print(x)
    `, ['7@x'], `x <- 1
i <- 3
if(i > 3) { x <- x * 2 }
x`, {
				expectedOutput: '[1] 1'
			});
	});
	describe('Replacement With Argument-Name', () => {
		assertSliced(label('simple argument', ['replacement-functions']), shell,
			'rownames(y=x) <- c("w")\nx',
			['2@x'],
			'rownames(y=x) <- c("w")\nx'
		);
	});
	describe('Slicing on field with ǹamespace',  () => {
		assertSliced(label('with namespace', ['namespaces']), shell,
			'x <- 2\nbase::print(x)',
			['2@base::print'],
			'x <- 2\nbase::print(x)'
		);
	});
	describe('Access', () => {
		assertSliced(label('constant', ['name-normal', 'numbers', ...BuiltInOperators.byName['<-'].capabilities, 'newlines', 'unnamed-arguments', 'single-bracket-access']),
			shell, 'a <- 4\na <- list(1,2)\na[3]', ['3@a'], 'a <- list(1,2)\na');
		assertSliced(label('variable', ['name-normal', 'numbers', ...BuiltInOperators.byName['<-'].capabilities, 'newlines', 'unnamed-arguments', 'single-bracket-access']),
			shell, 'i <- 4\na <- list(1,2)\nb <- a[i]', ['3@b'], 'i <- 4\na <- list(1,2)\nb <- a[i]');
		assertSliced(label('subset sequence', ['name-normal', 'numbers', ...BuiltInOperators.byName['<-'].capabilities, 'newlines', 'unnamed-arguments', 'empty-arguments', 'single-bracket-access', 'subsetting-multiple']),
			shell, 'i <- 4\na <- list(1,2)\n b <- a[1:i,]', ['3@b'], 'i <- 4\na <- list(1,2)\nb <- a[1:i,]');
		assertSliced(label('range assignment', ['name-normal', 'numbers', ...BuiltInOperators.byName['<-'].capabilities, 'newlines', 'unnamed-arguments', 'empty-arguments', 'single-bracket-access', 'subsetting-multiple', 'range-assignment']),
			shell, 'a <- 1:10\na[1:5] <- 3\na', ['3@a'], 'a <- 1 : 10\na[1:5] <- 3\na');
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
				assertSliced(label('Repeated named access and definition', ['name-normal', 'numbers', 'double-bracket-access', 'unnamed-arguments', 'function-calls', ...BuiltInOperators.byName['<-'].capabilities, 'newlines', 'unnamed-arguments']),
					shell, code, ['6@a'], `a <- list(1,2)
a[[1]] = 2
a[[2]] = 3
a`);
				assertSliced(label('Full redefinitions still apply', ['name-normal', 'numbers', 'double-bracket-access', 'unnamed-arguments', 'function-calls', ...BuiltInOperators.byName['<-'].capabilities, 'newlines', 'unnamed-arguments']),
					shell, code, ['8@a'], `a <- list(3,4)
a`);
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
				assertSliced(label('Repeated named access and definition', ['name-normal', 'function-calls', 'named-arguments', 'unnamed-arguments', 'dollar-access', ...BuiltInOperators.byName['<-'].capabilities, 'numbers']),
					shell, codeB, ['6@a'], `a <- list(a=1,b=2)
a$a = 2
a$b = 3
a`);
				assertSliced(label('Full redefinitions still apply', ['name-normal', 'function-calls', 'named-arguments', 'unnamed-arguments', 'dollar-access', ...BuiltInOperators.byName['<-'].capabilities, 'numbers']),
					shell, codeB, ['8@a'], `a <- list(a=3,b=4)
a`);
			});
		});
	});
	describe('With directives', () => {
		assertSliced(label('Single directive', ['name-normal', 'numbers', ...BuiltInOperators.byName['<-'].capabilities, 'newlines', 'unnamed-arguments', 'comments']),
			shell, `
#line 42 "foo.R"
a <- 5
    `, ['3@a'], 'a <- 5', { skipTreeSitter: true /* directives aren't supported yet! */ });
	});
	describe('The classic', () => {
		const capabilities: FlowrCapabilityId[] = ['name-normal', 'numbers', ...BuiltInOperators.byName['<-'].capabilities, 'call-normal', 'newlines', 'unnamed-arguments', 'for-loop', ...BuiltInOperators.byName['+'].capabilities, ...BuiltInOperators.byName['*'].capabilities, 'strings', 'precedence'];
		const code = `
sum <- 0
product <- 1
w <- 7
N <- 10

for (i in 1:(N-1)) {
  sum <- sum + i + w
  product <- product * i
}

cat("Sum:", sum, "\\n")
cat("Product:", product, "\\n")
`;

		assertSliced(label('Sum lhs in for', capabilities),
			shell, code, ['8@[1]sum'],
			`sum <- 0
w <- 7
N <- 10
for(i in 1:(N-1)) sum <- sum + i + w`, {
				expectedOutput: 'Sum: 108\nProduct: 362880'
			}
		);

		assertSliced(label('Sum rhs in for', capabilities),
			shell, code, ['8@[2]sum'],
			`sum <- 0
w <- 7
N <- 10
for(i in 1:(N-1)) sum <- sum + i + w`
		);

		assertSliced(label('Product lhs in for', capabilities),
			shell, code, ['9@[1]product'],
			`product <- 1
N <- 10
for(i in 1:(N-1)) product <- product * i`
		);

		assertSliced(label('Product rhs in for', capabilities),
			shell, code, ['9@[2]product'],
			`product <- 1
N <- 10
for(i in 1:(N-1)) product <- product * i`
		);

		assertSliced(label('Sum in call', capabilities),
			shell, code, ['12:13'],
			`sum <- 0
w <- 7
N <- 10
for(i in 1:(N-1)) sum <- sum + i + w
sum`
		);

		assertSliced(label('Product in call', capabilities),
			shell, code, ['13:17'],
			`product <- 1
N <- 10
for(i in 1:(N-1)) product <- product * i
product`
		);

		assertSliced(label('Top by name', capabilities),
			shell, code, ['2@sum'],
			'sum <- 0'
		);
	});

	describe('With extend', () => {
		assertSliced(label('No extend'),
			shell, 'x <- 2\nprint(x + 3)', ['2@x'],
			'x <- 2\nx'
		);
		assertSliced(label('Enable extend'),
			shell, 'x <- 2\nprint(x + 3)', ['2@x'],
			'x <- 2\nprint(x + 3)',
			{ extendSlice: true }
		);
	});
	describe('Changes in place through a function', () => {
		const table = 'd <- read.csv("foo")\n';
		/* the expected slices are those of which R (with data.table) prints what the whole program prints */
		for(const [name, code, expected] of [
			['set on a parameter', 'f <- function(q) {\n  set(q, j = "a", value = 5L)\n  4\n}\nf(d)\nprint(d$a)', 'f <- function(q) set(q, j = "a", value = 5L)\nf(d)\nprint(d$a)'],
			['setnames through an alias', 's <- setnames\nf <- function(q) {\n  s(q, "a", "b")\n  4\n}\nf(d)\nprint(d)', 's <- setnames\nf <- function(q) s(q, "a", "b")\nf(d)\nprint(d)'],
			['setDT on a parameter', 'f <- function(q) {\n  setDT(q)\n  4\n}\nf(d)\nprint(d)', 'f <- function(q) setDT(q)\nf(d)\nprint(d)'],
			['a table assignment two calls deep', 'g <- function(z) {\n  z[, a := 5L]\n  4\n}\nf <- function(q) {\n  g(q)\n  4\n}\nf(d)\nprint(d$a)', 'g <- function(z) z[, a := 5L]\nf <- function(q) g(q)\nf(d)\nprint(d$a)'],
			['set on a free variable', 'f <- function() {\n  set(d, j = "a", value = 5L)\n  4\n}\nf()\nprint(d$a)', 'f <- function() set(d, j = "a", value = 5L)\nf()\nprint(d$a)'],
			['set on another variable holding the table', 'w <- d\nset(w, j = "a", value = 5L)\nprint(d$a)', 'w <- d\nset(w, j = "a", value = 5L)\nprint(d$a)'],
			['a replacement copies', 'f <- function(q) {\n  q$a <- 5\n  4\n}\nf(d)\nprint(d$a)', 'print(d$a)'],
			['set on a copy', 'f <- function(q) {\n  q <- copy(q)\n  set(q, j = "a", value = 5L)\n  4\n}\nf(d)\nprint(d$a)', 'print(d$a)']
		] as const) {
			assertSliced(label(name, ['functions-with-global-side-effects']),
				shell, table + code, [`${code.split('\n').length + 1}@print`], table + expected
			);
		}
	});
	describe('Removal through a call argument', () => {
		assertSliced(label('nested rm', ['functions-with-global-side-effects']),
			shell, 'x <- 1\nx <- 2\nrm(x)\nr <- exists("x")\nprint(r)', ['5@print'],
			'r <- exists("x")\nprint(r)',
			{ expectedOutput: '[1] FALSE', expectedSliceOutput: '[1] FALSE' }
		);
		assertSliced(label('piped rm', ['functions-with-global-side-effects', 'pipe-and-pipe-bind']),
			shell, 'x <- 1\nx <- 2\nx |> rm()\nr <- exists("x")\nprint(r)', ['5@print'],
			'r <- exists("x")\nprint(r)',
			{ expectedOutput: '[1] FALSE', expectedSliceOutput: '[1] FALSE', minRVersion: MIN_VERSION_PIPE }
		);
		assertSliced(label('rm reads the binding it removes from an environment', ['functions-with-global-side-effects']),
			shell, 'e <- new.env()\nassign("x", 1, envir = e)\nrm("x", envir = e)', ['3@rm'],
			'e <- new.env()\nassign("x", 1, envir = e)\nrm("x", envir = e)'
		);
		assertSliced(label('rm reads the field it removes from an environment', ['functions-with-global-side-effects']),
			shell, 'e <- new.env()\ne$x <- 1\nrm(list = "x", envir = e)', ['3@rm'],
			'e <- new.env()\ne$x <- 1\nrm(list = "x", envir = e)'
		);
	});
}));
