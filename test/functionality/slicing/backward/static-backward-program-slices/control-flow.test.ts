import { assertSliced, withShell, assertSliceMatchesR, withTreeSitter, type TestConfigurationWithOutput } from '../../../_helper/shell';
import { label } from '../../../_helper/label';
import type { FlowrCapabilityId } from '../../../../../src/r-bridge/data/get';
import type { SlicingCriterion } from '../../../../../src/slicing/criterion/parse';
import { assert, describe, test } from 'vitest';
import { FlowrAnalyzerBuilder } from '../../../../../src/project/flowr-analyzer-builder';
import { FlowrInlineTextFile } from '../../../../../src/project/context/flowr-file';
import { requestFromInput } from '../../../../../src/r-bridge/retriever';
import { BuiltInOperators } from '../../../../../src/dataflow/environments/default-builtin-config/base-operators';

type NamedProgram = readonly [name: string, code: string];
/** whether a call in the program leaves the function */
type JumpCase = readonly [...NamedProgram, jumps: boolean];
/** what the slice must not contain */
type AliasCase = readonly [...NamedProgram, dropped?: string];
/** a program calling the construct by the name it is given */
type ConstructCase = readonly [name: string, construct: string, code: (call: string) => string];

describe('Control flow', { concurrent: false }, withShell(shell => {
	describe('Branch Coverage', () => {
		assertSliced(label('nested if', ['name-normal', ...BuiltInOperators.byName['<-'].capabilities, 'numbers', 'newlines', 'if', 'unnamed-arguments']),
			shell, `x <- 1
if(y) {
  if(z) {
    x <- 3
  } else {
    x <- 2
  }
} else {
  x <- 4
}
print(x)`, ['11@x'], `if(y) { 
        if(z) { x <- 3 } else
        x <- 2
    } else 
x <- 4
x`);

		// we don't expect to be smart about loops other than repeat at the moment, see https://github.com/flowr-analysis/flowr/issues/804
		describe.each([
			{ loop: 'repeat', caps: ['repeat-loop'] },
			{ loop: 'while(u)', caps: ['while-loop', 'logical'] },
			{ loop: 'for(i in 1:100)', caps: ['for-loop', 'numbers', 'name-normal'] }
		] satisfies { loop: string, caps: FlowrCapabilityId[] }[])('$loop', ({ loop, caps }) => {
			assertSliced(label('Break immediately', [...caps, 'name-normal', ...BuiltInOperators.byName['<-'].capabilities, 'numbers', 'semicolons', 'newlines', 'break', 'unnamed-arguments']),
				shell, `x <- 1
${loop} {
   x <- 2;
   break
}
print(x)`, ['6@x'], `x <- 1
${loop} {
    x <- 2
    break
}
x`,
				/* the block always breaks, so the vertex that would mark its completion is never reached */
				{ cfgExcludeProperties: ['entry-reaches-all', 'exit-reaches-all'] });
			assertSliced(label('Break in condition', [...caps, 'name-normal', 'numbers', 'semicolons', 'newlines', 'break', 'unnamed-arguments', 'if']),
				shell, `x <- 1
${loop} {
   x <- 2;
   if(foo) 
      break
}
print(x)`, ['7@x'], `x <- 1
${loop} {
    x <- 2
    if(foo) break
}
x`);
			assertSliced(label('Next', [...caps, 'newlines', 'name-normal', 'numbers', 'next', 'semicolons', 'unnamed-arguments']),
				shell, `x <- 1
${loop} {
   x <- 2;
   next;
   x <- 3;
}
print(x)`, ['7@x'], loop === 'repeat' ? 'x <- 1\nrepeat x <- 2\nx' : `x <- 1\n${loop} x <- 2
x`,
				{
					skipCompare:          true,
					/* they have dead code, the repeat loop never reaches the exit */
					cfgExcludeProperties: ['entry-reaches-all', 'exit-reaches-all', ...(loop === 'repeat' ? ['has-entry-and-exit' as const] : [])],
				});
		});
		assertSliced(label('a break in a loop the slice does not need is not kept', ['name-normal', ...BuiltInOperators.byName['<-'].capabilities, 'numbers', 'semicolons', 'newlines', 'break', 'for-loop', 'if']),
			shell, 'x <- 0\nfor(i in 1:3) { y <- i; if(i == 2) break }\nv <- x\nv', ['4@v'], 'x <- 0\nv <- x\nv', { expectedOutput: '[1] 0', expectedSliceOutput: '[1] 0' });
		assertSliced(label('a break of an inner loop is not kept for the outer one', ['name-normal', ...BuiltInOperators.byName['<-'].capabilities, 'numbers', 'semicolons', 'newlines', 'break', 'for-loop', 'if']),
			shell, 's <- 0\nfor(i in 1:3) { for(j in 1:3) { if(j == 2) break }; s <- s + i }\nv <- s\nv', ['4@v'], 's <- 0\nfor(i in 1:3) s <- s + i\nv <- s\nv', { expectedOutput: '[1] 6', expectedSliceOutput: '[1] 6' });
		assertSliced(label('dead code (return)', ['name-normal', 'formals-named', 'newlines', ...BuiltInOperators.byName['<-'].capabilities, ...BuiltInOperators.byName['*'].capabilities, 'numbers', 'return', 'unnamed-arguments', 'comments']),
			shell, `f <- function(x) {
   x <- 3 * x
   return(x)
   # everything below should no longer be included
   x <- 2
   return(x)
}

f(5)`, ['9@f'], `f <- function(x) {
        x <- 3 * x
        return(x)
    }
f(5)`, { skipCompare: true /* shell and tree-sitter place the comment differently in the ast, see https://github.com/flowr-analysis/flowr/issues/1208 */ });
		assertSliced(label('dead code (return in if)', ['name-normal', 'formals-named', 'newlines', ...BuiltInOperators.byName['<-'].capabilities, ...BuiltInOperators.byName['*'].capabilities, 'numbers', 'if', 'return', 'unnamed-arguments', 'comments']),
			shell, `f <- function(x) {
   x <- 3 * x
   if(k)
      return(x)
   else
      return(1)
   # everything below should no longer be included
   x <- 2
   return(x)
}

f(5)`, ['12@f'], `f <- function(x) {
        x <- 3 * x
        if(k) return(x) else
        return(1)
    }
f(5)`, { skipCompare: true /* shell and tree-sitter place the comment differently in the ast, see https://github.com/flowr-analysis/flowr/issues/1208 */ });
	});
	describe('Redefinitions', () => {
		assertSliced(label('redefining {', ['name-escaped', ...BuiltInOperators.byName['<-'].capabilities, 'formals-dot-dot-dot', 'implicit-return', 'numbers', 'newlines']),
			shell, `\`{\` <- function(...) 3
x <- 4
{
   x <- 2
   print(x)
}
print(x)`, ['7@x'], 'x <- 4\nx', { expectedOutput: '[1] 3\n[1] 4', expectedSliceOutput: '[1] 4' });
	});

	describe('Dead Code', () => {
		assertSliced(label('useless branch I', ['control-flow', 'built-in', 'if']),
			shell, `
y <- 42
if(TRUE) {
   y <- TRUE
} else {
   y <- FALSE
}
print(y)`, ['8@y'], 'y <- TRUE\ny');

		assertSliced(label('useless branch II', ['control-flow', 'built-in', 'if']),
			shell, `
y <- 42
if(FALSE) {
   y <- TRUE
} else {
   y <- FALSE
}
print(y)`, ['8@y'], 'y <- FALSE\ny');

		assertSliced(label('useless branch III', ['control-flow', 'built-in', 'if']),
			shell, `
y <- 42
if(FALSE) {
   if(TRUE) {
      y <- TRUE
   } else {
      y <- FALSE
   }
} else {
   y <- TRUE
}
print(y)`, ['12@y'], 'y <- TRUE\ny');
	});

	describe('Alias Tracking', () => {
		assertSliced(label('useless branch with alias', ['control-flow', 'built-in', 'if']),
			shell, `
x <- TRUE 
y <- TRUE
if(x) {
   y <- FALSE
}
print(y)`, ['7@y'], 'y <- FALSE\ny');

		assertSliced(label('useless branch with alias ||', ['control-flow', 'built-in', 'if']),
			shell, `
x <- FALSE 
y <- TRUE
if(x) {
   y <- FALSE
}
print(y)`, ['7@y'], 'y <- TRUE\ny');
	});
	/* the byte-code compiler makes R raise an error for these, which ends the iteration just as well, so they are not run */
	describe('Aliased loop jumps', () => {
		const caps: FlowrCapabilityId[] = ['name-normal', 'name-escaped', ...BuiltInOperators.byName['<-'].capabilities, 'numbers', 'newlines', 'for-loop', 'if', 'call-normal'];
		const loop = (body: string) => `k <- 0\nfor(i in 1:3) {\n${body}\n}`;
		for(const jump of ['break', 'next']) {
			assertSliced(label(`${jump} drops what follows`, caps),
				shell, `b <- \`${jump}\`\n${loop('    k <- i\n    b()\n    k <- 9')}\nprint(k)`, ['8@k'], jump === 'break' ? `b <- \`break\`\n${loop('    k <- i\n    b()')}\nk` : 'k <- 0\nfor(i in 1:3) k <- i\nk');
			assertSliced(label(`${jump} under a condition is kept`, caps),
				shell, `b <- \`${jump}\`\n${loop('    if(i > 1) b()\n    k <- i')}\nprint(k)`, ['7@k'], `b <- \`${jump}\`\n${loop('    if(i > 1) b()\n    k <- i')}\nk`);
		}
	});
	describe('Aliased package functions', () => {
		const caps: FlowrCapabilityId[] = ['name-normal', ...BuiltInOperators.byName['<-'].capabilities, 'numbers', 'strings', 'newlines', 'normal-definition', 'implicit-return', 'call-normal', 'library-loading', 'exceptions-and-errors'];
		const tried = (body: string) => `x <- function() {\n${body}\n    4\n}\nr <- try(x(), silent = TRUE)\nprint(r)`;
		const cases: readonly JumpCase[] = [
			['an attached export', `library(rlang)\nf <- abort\n${tried('    f("a")')}`, true],
			['an export by its full name', `f <- rlang::abort\n${tried('    f("a")')}`, true],
			['an export attached by the function itself', tried('    library(rlang)\n    f <- abort\n    f("a")'), true],
			['an export the program redefines', `library(rlang)\nabort <- function(m) 1\nf <- abort\n${tried('    f("a")')}`, false],
			['an export not attached', `f <- abort\n${tried('    f("a")')}`, false]
		];
		for(const [name, code, jumps] of cases) {
			test(label(name, caps, ['slice']), async() => {
				const analyzer = await new FlowrAnalyzerBuilder().setParser(shell).build();
				analyzer.addRequest(requestFromInput(code));
				const { results } = (await analyzer.query([{ type: 'static-slice', criteria: [`${code.split('\n').length}@print`] }]))['static-slice'];
				const slice = [Object.values(results)[0].reconstruct?.code ?? ''].flat().join('\n');
				assert.strictEqual(!slice.includes('4'), jumps, 'what follows the call is dropped only if it surely raises');
				assert.isTrue(!jumps || slice.includes('f("a")'), 'the raising call is kept');
			});
		}
	});
	describe('Calls that throw', () => {
		/* a callee that always throws makes what follows it unreachable, but says nothing about what runs before it
		 * and nothing at all once a handler, a branch, or a loop sits between the call and the enclosing list */
		const caps: FlowrCapabilityId[] = ['exceptions-and-errors', 'control-flow', 'name-normal', ...BuiltInOperators.byName['<-'].capabilities, 'numbers', 'newlines', 'unnamed-arguments', 'normal-definition', 'call-normal'];
		const outputs = { expectedOutput: '[1] 2', expectedSliceOutput: '[1] 2' };
		const sliced = 'x <- 1\nw <- x + 1\nw';
		const cases: [string, string, SlicingCriterion, FlowrCapabilityId[]?, Partial<TestConfigurationWithOutput>?, string?][] = [
			['always throwing callee caught by try', 'f <- function() { stop("b") }\nx <- 1\nw <- x + 1\nr <- try(f(), silent = TRUE)\nw', '5@w'],
			['always throwing callee caught by tryCatch', 'f <- function() { stop("b") }\nx <- 1\nw <- x + 1\nr <- tryCatch(f(), error = function(e) 0)\nw', '5@w'],
			['always throwing callee caught within a function', 'f <- function() { stop("b") }\nh <- function() {\n  x <- 1\n  w <- x + 1\n  r <- try(f(), silent = TRUE)\n  w\n}\nprint(h())', '6@w', undefined, { expectedSliceOutput: '' }, 'h <- function() {\n        x <- 1\n        w <- x + 1\n        w\n    }'],
			/* the caught error leaves the `stop` beside the flow, which is unrelated to the slice */
			['throw written in the try itself', 'x <- 1\nw <- x + 1\nr <- try(stop("b"), silent = TRUE)\nw', '4@w', undefined, { cfgExcludeProperties: ['entry-reaches-all'] }],
			['callee throws in one branch', 'f <- function(k) { if(k) stop("b") else 1 }\nx <- 1\nw <- x + 1\nr <- try(f(TRUE), silent = TRUE)\nw', '5@w', ['if']],
			['callee throws in every branch', 'f <- function(k) { if(k) stop("a") else stop("b") }\nx <- 1\nw <- x + 1\nr <- try(f(TRUE), silent = TRUE)\nw', '5@w', ['if']],
			['always throwing callee one level deeper', 'f <- function() { stop("b") }\ng <- function() f()\nx <- 1\nw <- x + 1\nr <- try(g(), silent = TRUE)\nw', '6@w'],
			['always throwing callee in a loop body', 'f <- function() { stop("b") }\nx <- 1\nw <- x + 1\nfor(i in integer(0)) f()\nw', '5@w', ['for-loop']],
		];
		for(const [name, code, criterion, extraCaps, extraConfig, expected] of cases) {
			assertSliced(label(name, extraCaps ? [...caps, ...extraCaps] : caps),
				shell, code, [criterion], expected ?? sliced, extraConfig ? { ...outputs, ...extraConfig } : outputs);
		}
		/* what a kept call raises is caught only as long as the handler stays, and it skips the rest of the block */
		assertSliced(label('kept call keeps the handler catching it', [...caps, 'side-effects-in-function-call']),
			shell, 'lg <- character()\nf <- function(b) { lg <<- c(lg, "o"); b }\nr <- tryCatch(f(stop("x")), error = function(e) -1)\nprint(lg)', ['4@lg'], 'lg <- character()\nf <- function(b) {\n        lg <<- c(lg, "o")\n        b\n    }\nr <- tryCatch(f(stop("x")), error = function(e) -1)\nlg', { expectedOutput: '[1] "o"', expectedSliceOutput: '[1] "o"' });
		assertSliced(label('abort in the block skips the rest of it', caps),
			shell, 'f <- function() stop("s")\nx <- 1\ntry({ f(); x <- 2 }, silent = TRUE)\nprint(x)', ['4@x'], 'f <- function() stop("s")\nx <- 1\ntry({ f(); x <- 2 }, silent = TRUE)\nx', { expectedOutput: '[1] 1', expectedSliceOutput: '[1] 1' });
		assertSliced(label('return in a handler leaves only the handler', [...caps, 'return']),
			shell, 'f <- function() { tryCatch(stop("a"), error = function(e) return(1)); 2 }\nprint(f())', ['2@print'], 'f <- function() 2\nprint(f())', { expectedOutput: '[1] 2', expectedSliceOutput: '[1] 2' });
		assertSliced(label('try around a call whose effects are not needed', [...caps, 'side-effects-in-function-call']),
			shell, 'f <- function() { z <<- 1; 2 }\nx <- 1\ntry(f(), silent = TRUE)\nv <- x\nv', ['5@v'], 'x <- 1\nv <- x\nv', { expectedOutput: '[1] 2\n[1] 1', expectedSliceOutput: '[1] 1' });
		assertSliced(label('tryCatch around a call whose effects are not needed', [...caps, 'side-effects-in-function-call']),
			shell, 'f <- function() { z <<- 1; stop("e") }\nx <- 1\ntryCatch(f(), error = function(e) NULL)\nv <- x\nv', ['5@v'], 'x <- 1\nv <- x\nv', { expectedOutput: 'NULL\n[1] 1', expectedSliceOutput: '[1] 1' });
	});

}));

describe('Control flow checked against R', withTreeSitter(parser => {
	describe('Known only after the body', () => {
		const tried = 'r <- tryCatch(x(), error = function(e) "err")\nprint(r)';
		const calling = (call: string) => `x <- function() {\n  ${call}\n  4\n}`;
		const cases: readonly NamedProgram[] = [
			['package attached later', `${calling('abort("a")')}\nlibrary(rlang)\n${tried}`],
			['package attached later under a condition', `${calling('abort("a")')}\nu <- nchar("abc") > 2\nif(u) library(rlang)\n${tried}`],
			['package attached by a function', `${calling('abort("a")')}\nh <- function() library(rlang)\nh()\n${tried}`],
			['alias and package', `${calling('g("a")')}\nlibrary(rlang)\ng <- abort\n${tried}`],
			['export the program redefines', `${calling('abort("a")')}\nlibrary(rlang)\nabort <- function(m) 1\n${tried}`],
			['export the program defined before', `abort <- function(m) 1\n${calling('abort("a")')}\nlibrary(rlang)\n${tried}`],
			['caller of the caller', `${calling('abort("a")')}\nlibrary(rlang)\ny <- function() {\n  x()\n  5\n}\n${tried.replace('x()', 'y()')}`],
			['wrapper of an alias', `f <- function(...) g(...)\n${calling('f("a")')}\ng <- stop\n${tried}`],
			['wrapper called in a branch', `f <- function(...) stop(...)\n${calling('if(length(letters) > 2) f("a")')}\n${tried}`],
			['wrapper whose error is caught', `f <- function(...) stop(...)\n${calling('try(f("a"), silent = TRUE)')}\n${tried}`],
			['assignment pipe', 'x <- function() {\n  y <- 4\n  y %<>% sqrt()\n  y\n}\nlibrary(magrittr)\nr <- x()\nprint(r)'],
			['quoted argument', 'x <- function() {\n  y <- 3\n  e <- expr(y + 1)\n  y <- 5\n  eval(e)\n}\nlibrary(rlang)\nr <- x()\nprint(r)'],
		];
		for(const [name, code] of cases) {
			assertSliceMatchesR(parser, name, code);
		}
		test('package attached in a sourced file', async() => {
			const code = `${calling('abort("a")')}\nsource("load.R")\n${tried}`;
			const analyzer = await new FlowrAnalyzerBuilder().setParser(parser).build();
			analyzer.addFile(new FlowrInlineTextFile('load.R', 'library(rlang)'));
			analyzer.addRequest(requestFromInput(code));
			const { results } = (await analyzer.query([{ type: 'static-slice', criteria: [`${code.split('\n').length}@print`] }]))['static-slice'];
			assert.include([Object.values(results)[0].reconstruct?.code].flat().join('\n'), 'abort("a")', 'the raising call is kept');
		});
	});
	const cases: readonly NamedProgram[] = [
		['unconditional break dropped', 'for(i in 1:3) { x <- i\n  break\n}\nprint(x)'],
		['unconditional break dropped: nontermination', 'while(TRUE) { x <- 1; break }\nprint(x)'],
		['unconditional break dropped: realistic search', 'data(mtcars)\ncars <- mtcars[order(-mtcars$hp), ]\ntarget_hp <- 150\nfirst_match <- NA\nfor (i in seq_len(nrow(cars))) {\n  if (cars$hp[i] > target_hp) next\n  first_match <- rownames(cars)[i]\n  break\n}\nattempt <- 0\nrepeat {\n  attempt <- attempt + 1\n  converged <- attempt >= 1\n  break\n}\ncat("@@", capture.output(print(first_match)), sep = "\\n")'],
		['tryCatch dropped around kept call', 'lg <- character()\nf <- function(b) { lg <<- c(lg, "o"); b }\nr <- tryCatch(f(stop("x")), error = function(e) -1)\nprint(lg)'],
		['tryCatch dropped: realistic resource log', 'attempts <- 0\nflaky <- function(fail_until = 3) {\n  attempts <<- attempts + 1\n  if (attempts < fail_until) stop("transient failure ", attempts)\n  "ok"\n}\nretry <- function(f, times = 5, ...) {\n  last_err <- NULL\n  for (i in seq_len(times)) {\n    res <- tryCatch(f(...), error = function(e) { last_err <<- e; NULL })\n    if (!is.null(res)) return(list(value = res, tries = i))\n  }\n  stop(last_err)\n}\nr1 <- retry(flaky)\ncleanup_log <- character()\nwith_resource <- function(name, body) {\n  cleanup_log <<- c(cleanup_log, paste("open", name))\n  on.exit(cleanup_log <<- c(cleanup_log, paste("close", name)), add = TRUE)\n  body\n}\nv1 <- with_resource("db", 42)\nv2 <- tryCatch(with_resource("file", stop("boom")), error = function(e) -1)\ncat("@@", capture.output(print(cleanup_log)), sep = "\\n")'],
		['unconditional break dropped (for)', 'for(i in 1:3) { g <- i; break }\nprint(g)'],
		['loop variable after a break', 'for(i in 1:10) { if(i == 4) break }\nprint(i)'],
		['loop variable after an unconditional break', 'for(i in 1:10) { break }\nprint(i)'],
		['loop variable after a break of the inner loop', 'for(i in 1:3) for(j in 1:5) { if(j == 2) break }\nprint(j)'],
		['loop variable after next and break', 'for(i in 1:10) { if(i < 4) next; break }\nprint(i)'],
		['unconditional break dropped (repeat, slice never terminates)', 'repeat { g <- 5; break }\nprint(g)'],
		['constant-true break dropped (repeat, slice never terminates)', 'repeat { g <- 5; if(TRUE) break }\nprint(g)'],
		['return in tryCatch handler escapes the caller', 'f <- function() { tryCatch(stop("a"), error = function(e) return(1)); 2 }\nprint(f())'],
	];
	for(const [name, code] of cases) {
		assertSliceMatchesR(parser, name, code);
	}

	describe('Constructs written as calls', () => {
		const calls: readonly ConstructCase[] = [
			['the last argument of a block', '{', c => `y <- ${c}(1, 2, 3)\nprint(y)`],
			['a write within a block', '{', c => `print(${c}(y <- 4))`],
			['an assignment to an index', '<-', c => `v <- 1:3\n${c}(v[2], 10L)\nprint(v)`],
			['an assignment to a field', '<-', c => `l <- list(p = 1)\n${c}(l$p, 5)\nprint(l$p)`],
			['an assignment to an attribute', '<-', c => `v <- 1:2\n${c}(names(v)[2], "b")\nprint(v)`],
			['a super assignment to an index', '<<-', c => `v <- 1:3\nx <- function() {\n  ${c}(v[1], 7L)\n  1\n}\nx()\nprint(v)`],
			['a write in a loop condition', 'while', c => `i <- 0\n${c}({ i <- i + 1; i < 3 }, NULL)\nprint(i)`],
			['a write in a loop body', 'repeat', c => `i <- 0\n${c}({ i <- i + 1; if(i > 3) break })\nprint(i)`],
			['a loop variable', 'for', c => `${c}(i, 1:3, NULL)\nprint(i)`]
		];
		for(const [name, construct, code] of calls) {
			assertSliceMatchesR(parser, name, code(`\`${construct}\``));
			assertSliceMatchesR(parser, `${name}, through an alias`, `q <- \`${construct}\`\n${code('q')}`);
		}
		for(const evaluating of ['with', 'within']) {
			assertSliceMatchesR(parser, `${evaluating} catches a return`, `f <- return\nx <- function() {\n  ${evaluating}(data.frame(a = 1), f(5))\n  4\n}\nprint(x())`);
		}
		assertSliceMatchesR(parser, 'do.call of a name in a variable', 'x <- function() {\n  f <- "return"\n  do.call(f, list(3))\n  4\n}\nprint(x())');
	});
	const suites: Readonly<Record<string, readonly NamedProgram[]>> = {
		'Jumps held by other values': [
			['an element of the dots', 'x <- function(...) {\n  g <- ..1\n  g(3)\n  4\n}\nprint(x(return))'],
			['a list of the dots, called directly', 'x <- function(...) {\n  list(...)[[1]](3)\n  4\n}\nprint(x(return))'],
			['dots handed on', 'y <- function(a, g) {\n  g(a)\n  4\n}\nx <- function(...) y(...)\nprint(x(5, return))'],
			['dots next to a named argument', 'x <- function(a, ...) {\n  g <- ..1\n  g(a)\n  4\n}\nprint(x(return, a = 2))'],
			['a list of the dots', 'x <- function(...) { a <- list(...); a[[1]](3); 4 }\nprint(x(return))'],
			['assign in a function', 'x <- function() {\n  assign(\'f\', return)\n  f(3)\n  4\n}\nprint(x())'],
			['assign at the top level', 'assign("f", return)\nx <- function() {\n  f(3)\n  4\n}\nprint(x())'],
			['assign to the global environment', 'x <- function() {\n  f(3)\n  4\n}\nassign(\'f\', return, envir = globalenv())\nprint(x())'],
			['assign of another function', 'assign(\'f\', function(v) v)\nh <- return\nx <- function() {\n  f(1)\n  h(2)\n  4\n}\nprint(x())'],
			['an alias bound with an alias of the assignment', 'a <- `<-`\na(g, return)\nx <- function() { g(1); 4 }\nprint(x())'],
			['get from an environment', 'e <- new.env()\nassign(\'f\', return, envir = e)\nx <- function() {\n  g <- get(\'f\', envir = e)\n  g(3)\n  4\n}\nprint(x())'],
			['get of a name in a variable', 'n <- "return"\nx <- function() {\n  f <- get(n)\n  f(3)\n  4\n}\nprint(x())'],
			['match.fun of a name in a variable', 'n <- \'return\'\nx <- function() {\n  match.fun(n)(3)\n  4\n}\nprint(x())'],
			['get0 of one of two names', 'x <- function(u) {\n  g <- get0(if(u) \'return\' else \'identity\')\n  g(3)\n  4\n}\nprint(x(FALSE))'],
			['a switch', 'x <- function(k) {\n  f <- switch(k, a = return, b = identity)\n  f(2)\n  4\n}\nprint(x("a"))'],
			['the default of a switch', 'x <- function(k) {\n  f <- switch(k, a = identity, return)\n  f(2)\n  4\n}\nprint(x(\'z\'))'],
			['another arm of a switch', 'x <- function(k) {\n  f <- switch(k, a = identity, b = return)\n  f(2)\n  4\n}\nprint(x(\'a\'))'],
			['a field of a list', 'x <- function() {\n  fs <- list(a = return)\n  fs[["a"]](2)\n  4\n}\nprint(x())'],
			['another field of a list', 'l <- list(f = return, g = identity)\nx <- function() {\n  l$g(3)\n  4\n}\nprint(x())'],
			['a field written to a list', 'l <- list()\nl$f <- return\nx <- function() {\n  l$f(3)\n  4\n}\nprint(x())'],
			...['x$a', 'get("a", envir = x)', 'get0("a", x)', 'mget("a", envir = x)', 'with(x, a)', 'eval(quote(a), x)'].map(read =>
				[`${read} of an environment a function hands back`, `mk <- function(v) {\n  e <- new.env()\n  e$a <- v\n  e\n}\nid <- function(z) z\nx <- id(mk(1))\nset <- function(e, v) e$a <- v\nset(x, 10)\nprint(${read})`] as const),
			['a field written to an environment', 'e <- new.env()\ne$f <- return\nx <- function() {\n  e$f(3)\n  4\n}\nprint(x())'],
			['an element of a parameter', 'x <- function(fs) {\n  g <- fs[[2]]\n  g(3)\n  4\n}\nprint(x(list(identity, return)))']
		],
		'What a function that is run changes': [
			['the first of two environments', 'e <- new.env()\ng <- new.env()\ng$v <- 1L\ne$v <- 2L\nx <- function(q) {\n  q$v <- 5L\n  4\n}\ninvisible(lapply(list(e, g), x))\nprint(e$v)'],
			['the second of two environments', 'e <- new.env()\ng <- new.env()\ng$v <- 1L\ne$v <- 2L\nx <- function(q) {\n  q$v <- 5L\n  4\n}\ninvisible(lapply(list(e, g), x))\nprint(g$v)'],
			['an environment not handed over', 'e <- new.env()\ng <- new.env()\ng$v <- 1L\ne$v <- 2L\nx <- function(q) {\n  q$v <- 5L\n  4\n}\ninvisible(lapply(list(e), x))\nprint(g$v)'],
			['a named element', 'e <- new.env()\ne$v <- 2L\ninvisible(lapply(list(a = e), function(q) q$v <- 7L))\nprint(e$v)'],
			['a function literal', 'e <- new.env()\ng <- new.env()\ng$v <- 1L\ne$v <- 2L\nx <- function(q) {\n  q$v <- 5L\n  4\n}\ninvisible(lapply(list(e), function(q) q$v <- 7L))\nprint(e$v)'],
			['Map', 'e <- new.env()\ng <- new.env()\ng$v <- 1L\ne$v <- 2L\nx <- function(q) {\n  q$v <- 5L\n  4\n}\ninvisible(Map(x, list(e)))\nprint(e$v)'],
			['do.call', 'e <- new.env()\ng <- new.env()\ng$v <- 1L\ne$v <- 2L\nx <- function(q) {\n  q$v <- 5L\n  4\n}\ninvisible(do.call(x, list(e)))\nprint(e$v)'],
			['within a function', 'e <- new.env()\ng <- new.env()\ng$v <- 1L\ne$v <- 2L\nx <- function(q) {\n  q$v <- 5L\n  4\n}\ny <- function() {\n  lapply(list(e, g), x)\n  g$v\n}\nprint(y())'],
			['an environment of the function', 'e <- new.env()\ng <- new.env()\ng$v <- 1L\ne$v <- 2L\nx <- function(q) {\n  q$v <- 5L\n  4\n}\ny <- function() {\n  h <- new.env()\n  h$v <- 1L\n  lapply(list(h), x)\n  h$v\n}\nprint(y())'],
			['an environment of the function, called directly', 'e <- new.env()\ng <- new.env()\ng$v <- 1L\ne$v <- 2L\nx <- function(q) {\n  q$v <- 5L\n  4\n}\ny <- function() {\n  h <- new.env()\n  h$v <- 1L\n  x(h)\n  h$v\n}\nprint(y())'],
			['two calls deep', 'x <- function(q) {\n  q$v <- 5L\n  4\n}\nz <- function(p) {\n  x(p)\n  1\n}\ny <- function() {\n  h <- new.env()\n  h$v <- 1L\n  z(h)\n  h$v\n}\nprint(y())'],
			['a list is copied', 'x <- function(q) {\n  q$v <- 5L\n  4\n}\ny <- function() {\n  h <- list(v = 1L)\n  x(h)\n  h$v\n}\nprint(y())'],
			['a read before the change', 'x <- function(q) {\n  q$v <- 5L\n  4\n}\ny <- function() {\n  h <- new.env()\n  h$v <- 1L\n  a <- h$v\n  x(h)\n  a\n}\nprint(y())'],
			['a value handed over as well', 'x <- function(q, w) {\n  q$v <- w\n  4\n}\ny <- function() {\n  h <- new.env()\n  k <- 8L\n  x(h, k)\n  h$v\n}\nprint(y())'],
			['assign', 'e <- new.env()\ng <- new.env()\ng$v <- 1L\ne$v <- 2L\nx <- function(q) {\n  q$v <- 5L\n  4\n}\ninvisible(lapply(list(e, g), function(q) assign(\'v\', 8L, envir = q)))\nprint(g$v)'],
			['a super assignment', 'x <- function(l) {\n  s <- 0\n  sapply(l, function(v) s <<- s + v)\n  s\n}\nr <- x(1:3)\nprint(r)'],
			['a super assignment through purrr', 'library(purrr)\nx <- function(l) {\n  s <- 0\n  walk(l, function(v) s <<- s + v)\n  s\n}\nr <- x(1:3)\nprint(r)'],
			['a super assignment through purrr attached later', 'x <- function(l) {\n  s <- 0\n  walk(l, function(v) s <<- s + v)\n  s\n}\nlibrary(purrr)\nr <- x(1:3)\nprint(r)'],
			['an environment through purrr', 'library(purrr)\ne <- new.env()\ng <- new.env()\ng$v <- 1L\ne$v <- 2L\nx <- function(q) {\n  q$v <- 5L\n  4\n}\nwalk(list(e, g), x)\nprint(g$v)'],
			['lists: list in a variable', 'e <- new.env()\ne$v <- 2L\nx <- function(q) {\n  q$v <- 5L\n  4\n}\nl <- list(e)\ninvisible(lapply(l, x))\nprint(e$v)'],
			['lists: two in a variable', 'g <- new.env()\ng$v <- 1L\ne <- new.env()\ne$v <- 2L\nx <- function(q) {\n  q$v <- 5L\n  4\n}\nl <- list(e, g)\ninvisible(lapply(l, x))\nprint(g$v)'],
			['lists: rebound since', 'e <- new.env()\ne$v <- 2L\nx <- function(q) {\n  q$v <- 5L\n  4\n}\nl <- list(e)\ne <- new.env()\ne$v <- 3L\ninvisible(lapply(l, x))\nprint(e$v)'],
			['lists: written since', 'e <- new.env()\ne$v <- 2L\nx <- function(q) {\n  q$v <- 5L\n  4\n}\nl <- list(e)\ne$v <- 3L\ninvisible(lapply(l, x))\nprint(e$v)'],
			['lists: copied list', 'e <- new.env()\ne$v <- 2L\nx <- function(q) {\n  q$v <- 5L\n  4\n}\nl <- list(e)\nk <- l\ninvisible(lapply(k, x))\nprint(e$v)'],
			['lists: variable in fn', 'x <- function(q) {\n  q$v <- 5L\n  4\n}\ny <- function() {\n  h <- new.env()\n  h$v <- 1L\n  l <- list(h)\n  lapply(l, x)\n  h$v\n}\nprint(y())'],
			['lists: other field', 'e <- new.env()\ne$v <- 2L\ne$w <- 9L\nx <- function(q) {\n  q$v <- 5L\n  4\n}\nl <- list(e)\ninvisible(lapply(l, x))\nprint(e$w)'],
			['a raising helper in a handler', 'f <- function(...) stop(...)\nx <- function() {\n  tryCatch(stop("b"), error = function(e) f("a"))\n  4\n}\nr <- tryCatch(x(), error = function(e) "err")\nprint(r)'],
			['a helper raising at the end of its recursion', 'f <- function(n) if(n == 0) stop("a") else f(n - 1)\nx <- function() {\n  f(2)\n  4\n}\nr <- tryCatch(x(), error = function(e) "err")\nprint(r)'],
			['a helper raising if it does not return', 'f <- function(a) {\n  if(a) return(1)\n  stop("a")\n}\nx <- function() {\n  f(FALSE)\n  4\n}\nr <- tryCatch(x(), error = function(e) "err")\nprint(r)']
		],
		'Expressions, frames, and defaults of rlang': [
			['a quosure of an argument', 'library(rlang)\nf <- function(x) {\n  q <- enquo(x)\n  eval_tidy(q)\n}\na <- 4\nprint(f(a + 1))'],
			['a quosure', 'library(rlang)\na <- 4\nq <- quo(a + 1)\na <- 5\nprint(eval_tidy(q))'],
			['one of several expressions', 'library(rlang)\na <- 4\nq <- exprs(k = a * 2)\nprint(eval_tidy(q$k))'],
			['a formula', 'library(rlang)\nk <- 2\nfm <- new_formula(NULL, quote(k + 1))\nprint(eval_tidy(f_rhs(fm)))'],
			['a field written to the caller', 'library(rlang)\nf <- function() {\n  e <- caller_env()\n  e$u <- 7\n}\nu <- 1\nf()\nprint(u)'],
			['names bound in the caller', 'library(rlang)\nf <- function() {\n  env_bind(caller_env(), u = 8)\n  1\n}\nu <- 1\nf()\nprint(u)'],
			['names bound in an environment', 'library(rlang)\nf <- function(e) env_bind(e, u = 8)\nx <- new.env()\nx$u <- 1\nf(x)\nprint(x$u)'],
			['spliced names bound in an environment', 'library(rlang)\ne <- new.env()\ne$u <- 1\nl <- list(u = 8)\nenv_bind(e, !!!l)\nprint(e$u)'],
			['a name poked into the caller', 'library(rlang)\nf <- function() {\n  env_poke(caller_env(), "u", 8)\n  1\n}\nu <- 1\nf()\nprint(u)'],
			['a name poked with named arguments', 'library(rlang)\nn <- "u"\nu <- 1\nenv_poke(value = 8, nm = n, env = current_env())\nprint(u)'],
			['the caller as default', 'library(rlang)\nf <- function(env = caller_env()) get(\'w\', envir = env)\ng <- function() {\n  w <- 3\n  f()\n}\nprint(g())'],
			['dynamic dots', 'library(rlang)\nk <- 2\nmk <- function(...) {\n  m <- list2(...)\n  e <- new.env()\n  list2env(m, envir = e)\n  e\n}\nz <- mk(f = function(v) v * k)\nk <- 4\nprint(z$f(3))'],
			['a default writing a variable', 'n <- 0\nz <- NULL %||% {\n  n <- 4\n  7\n}\nprint(n)'],
			['a default drawing a number', 'set.seed(3)\nx <- NULL %||% runif(1)\nprint(x)']
		],
		'Names removed between calls': [
			['two calls', 'abort <- function(m) 1\nx <- function() {\n  abort("a")\n  4\n}\na <- x()\nrm(abort)\nlibrary(rlang)\nr <- tryCatch(x(), error = function(e) "err")\nprint(r)'],
			['one call', 'abort <- function(m) 1\nx <- function() {\n  abort("a")\n  4\n}\nrm(abort)\nlibrary(rlang)\nr <- tryCatch(x(), error = function(e) "err")\nprint(r)'],
			['attached first', 'library(rlang)\nabort <- function(m) 1\nx <- function() {\n  abort("a")\n  4\n}\nrm(abort)\nr <- tryCatch(x(), error = function(e) "err")\nprint(r)'],
			['base stop', 'stop <- function(m) 1\nx <- function() {\n  stop("a")\n  4\n}\nrm(stop)\nr <- tryCatch(x(), error = function(e) "err")\nprint(r)'],
			['return removed', 'return <- function(m) 1\nx <- function() {\n  return(3)\n  4\n}\nrm(return)\nprint(x())'],
			['removed in function', 'abort <- function(m) 1\nx <- function() {\n  abort("a")\n  4\n}\nu <- function() rm(abort, envir = globalenv())\nu()\nlibrary(rlang)\nr <- tryCatch(x(), error = function(e) "err")\nprint(r)'],
			['variable', 'T <- 0\nx <- function() {\n  T\n}\na <- x()\nrm(T)\nprint(x())'],
			['bound again', 'v <- 1\nx <- function() v\na <- x()\nrm(v)\nv <- 2\nprint(x())'],
			['result from before', 'abort <- function(m) 1\nx <- function() {\n  abort("a")\n  4\n}\na <- x()\nrm(abort)\nprint(a)'],
			['one of two', 'stop <- function(m) 1\nw <- 3\nx <- function() {\n  stop("a")\n  w\n}\na <- x()\nrm(list = c("stop"))\nr <- tryCatch(x(), error = function(e) "err")\nprint(r)'],
			['own variable', 'x <- function() {\n  u <- 1\n  y <- u\n  rm(u)\n  y\n}\nprint(x())'],
			['maybe removed', 'stop <- function(m) 1\nx <- function() {\n  stop("a")\n  4\n}\nif(nchar("abc") > 2) rm(stop)\nr <- tryCatch(x(), error = function(e) "err")\nprint(r)']
		],
		'Constructs as values': [
			['param through do.call', 'x <- function(g) {\n  g(3)\n  4\n}\nprint(do.call(x, list(return)))'],
			['param through do.call by name', 'x <- function(g) {\n  g(3)\n  4\n}\nprint(do.call(\'x\', list(return)))'],
			['param through sapply', 'x <- function(g) {\n  g(3)\n  4\n}\nprint(sapply(list(return), x))'],
			['param in a long program', `x <- function(g) {\n  g(3)\n  4\n}\nr <- x(return)\n${'s <- sum(1, 2, 3, 4)\n'.repeat(800)}print(r)`],
			['param handed a function taking one', 'x <- function(g) {\n  y <- g(return)\n  y\n}\nr <- x(function(k) {\n  k(3)\n  4\n})\nprint(r)'],
			['param', 'x <- function(g) {\n  g(3)\n  4\n}\nprint(x(return))'],
			['param named', 'x <- function(a, g) {\n  g(a)\n  4\n}\nprint(x(g = return, 3))'],
			['param maybe', 'x <- function(g) {\n  g(3)\n  4\n}\ny <- x(return)\nprint(x(identity))'],
			['param alias', 'f <- return\nx <- function(g) {\n  g(3)\n  4\n}\nprint(x(f))'],
			['param handed on', 'x <- function(g) {\n  g(3)\n  4\n}\nz <- function(h) x(h)\nprint(z(return))'],
			['iife', 'print((function(g) { g(3); 4 })(return))'],
			['callback', 'ap <- function(f, v) f(v)\nprint(ap(function(k) { k(3); 4 }, return))'],
			['paren', 'x <- function() {\n  (return)(3)\n  4\n}\nprint(x())'],
			['paren alias', 'f <- return\nx <- function() {\n  (f)(3)\n  4\n}\nprint(x())'],
			['paren branch', 'x <- function(u) {\n  (if(u) return else identity)(3)\n  4\n}\nprint(x(TRUE))'],
			['factory', 'mk <- function() return\nx <- function() {\n  f <- mk()\n  f(3)\n  4\n}\nprint(x())'],
			['factory direct', 'mk <- function() return\nx <- function() {\n  mk()(3)\n  4\n}\nprint(x())'],
			['identity', 'x <- function() {\n  f <- identity(return)\n  f(3)\n  4\n}\nprint(x())'],
			['chained assign', 'x <- function() {\n  g <- f <- return\n  g(3)\n  4\n}\nprint(x())'],
			['list field', 'l <- list(r = return)\nx <- function() {\n  l$r(3)\n  4\n}\nprint(x())'],
			['do.call', 'x <- function() {\n  do.call(return, list(3))\n  4\n}\nprint(x())'],
			['match.fun', 'x <- function() {\n  f <- match.fun("return")\n  f(3)\n  4\n}\nprint(x())'],
			['while alias', 'w <- `while`\ni <- 0\nw(i < 3, i <- i + 1)\nprint(i)'],
			['while alias fn', 'w <- `while`\nx <- function() {\n  i <- 0\n  w(i < 3, {\n    i <- i + 1\n    if(i > 1) break\n  })\n  i\n}\nprint(x())'],
			['while param', 'x <- function(w) {\n  i <- 0\n  w(i < 3, i <- i + 1)\n  i\n}\nprint(x(`while`))'],
			['while paren', 'i <- 0\n(`while`)(i < 3, i <- i + 1)\nprint(i)'],
			['for alias', 'f <- `for`\ns <- 0\nf(i, 1:3, s <- s + i)\nprint(s)'],
			['for alias fn', 'f <- `for`\nx <- function() {\n  s <- 0\n  f(i, 1:3, {\n    if(i == 2) next\n    s <- s + i\n  })\n  s\n}\nprint(x())'],
			['for param', 'x <- function(f) {\n  s <- 0\n  f(i, 1:3, s <- s + i)\n  s\n}\nprint(x(`for`))'],
			['repeat alias', 'r <- `repeat`\ni <- 0\nr({\n  i <- i + 1\n  if(i > 2) break\n})\nprint(i)'],
			['repeat return', 'r <- `repeat`\nx <- function() {\n  r(return(3))\n  4\n}\nprint(x())'],
			['if alias', 'i <- `if`\nx <- function() {\n  i(TRUE, return(3))\n  4\n}\nprint(x())'],
			['if alias write', 'i <- `if`\ny <- 1\nu <- TRUE\ni(u, y <- 2, y <- 3)\nprint(y)'],
			['if param', 'x <- function(k, u) {\n  y <- 1\n  k(u, y <- 2)\n  y\n}\nprint(x(`if`, FALSE))'],
			['brace alias', 'b <- `{`\nx <- function() {\n  b(y <- 1, return(3))\n  4\n}\nprint(x())'],
			['paren fn alias', 'p <- `(`\nx <- function() {\n  p(return(3))\n  4\n}\nprint(x())'],
			['switch alias', 's <- switch\nx <- function(u) {\n  s(u, a = return(3), b = 2)\n  4\n}\nprint(x(\'a\'))'],
			['and alias', 'a <- `&&`\nx <- function() {\n  a(TRUE, return(3))\n  4\n}\nprint(x())'],
			['assign alias', 'a <- `<-`\na(y, 3)\nprint(y)'],
			['assign alias 2', 'a <- `<-`\ny <- 1\na(y, 3)\nprint(y)'],
			['assign param', 'x <- function(a) {\n  y <- 1\n  a(y, 3)\n  y\n}\nprint(x(`<-`))'],
			['super alias', 'a <- `<<-`\ny <- 1\nx <- function() a(y, 3)\nx()\nprint(y)'],
			['quote alias', 'q <- quote\ny <- 1\nz <- q(y <- 2)\nprint(y)'],
			['try alias', 't <- tryCatch\nx <- t(stop(\'a\'), error = function(e) 3)\nprint(x)'],
			['return in while', 'f <- return\nx <- function() {\n  i <- 0\n  while(TRUE) {\n    i <- i + 1\n    if(i > 2) f(i)\n  }\n  9\n}\nprint(x())'],
			['return in for', 'f <- return\nx <- function() {\n  for(i in 1:3) f(i)\n  9\n}\nprint(x())'],
			['return in repeat', 'x <- function(g) {\n  repeat g(5)\n}\nprint(x(return))'],
			['do.call str', 'x <- function() {\n  do.call("return", list(3))\n  4\n}\nprint(x())'],
			['do.call param', 'x <- function(g) {\n  do.call(g, list(3))\n  4\n}\nprint(x(return))'],
			['closure', 'mk <- function(g) function(v) {\n  g(v)\n  9\n}\nprint(mk(return)(3))'],
			['closure maybe', 'mk <- function(g) function(v) {\n  g(v)\n  9\n}\na <- mk(return)\nprint(mk(identity)(3))'],
			['get', 'x <- function() {\n  f <- get("return")\n  f(3)\n  4\n}\nprint(x())'],
			['param stop', 'x <- function(g) {\n  g("a")\n  4\n}\nprint(tryCatch(x(stop), error = function(e) 1))'],
			['param while return', 'x <- function(w) {\n  i <- 0\n  w(TRUE, {\n    i <- i + 1\n    if(i > 2) return(i)\n  })\n  9\n}\nprint(x(`while`))'],
			['while factory', 'mk <- function() `while`\ni <- 0\nmk()(i < 3, i <- i + 1)\nprint(i)'],
			['for paren', 's <- 0\n(`for`)(i, 1:3, s <- s + i)\nprint(s)'],
			['repeat paren', 'i <- 0\n(`repeat`)({\n  i <- i + 1\n  if(i > 2) break\n})\nprint(i)'],
			['if paren', 'y <- 1\n(`if`)(TRUE, y <- 2)\nprint(y)'],
			['assign paren', 'y <- 1\n(`<-`)(y, 3)\nprint(y)'],
			['super param', 'y <- 1\nx <- function(a) a(y, 3)\nx(`<<-`)\nprint(y)'],
			['return factory called', 'mk <- function(u) {\n  if(u) return(return)\n  identity\n}\nx <- function(u) {\n  mk(u)(3)\n  4\n}\nprint(x(TRUE))'],
			['recursion', 'f <- function(g) f(g)\nx <- function() {\n  h <- function(k) if(FALSE) h(k) else k\n  h(return)(3)\n  4\n}\nprint(x())'],
			['two callers', 'x <- function(g) {\n  y <- 1\n  g(y)\n  y <- 2\n  y\n}\nprint(x(return))\nprint(x(identity))'],
			['expr param', 'x <- function(expr) {\n  f <- expr\n  f(3)\n  4\n}\nprint(x(identity))'],
			['plain unnamed', 'y <- 2\nprint((function(x) x + y)(3))'],
			['native while', 'i <- 0\n`while`(i < 3, i <- i + 1)\nprint(i)'],
			['native repeat', 'i <- 0\n`repeat`({\n  i <- i + 1\n  if(i > 2) break\n})\nprint(i)'],
			['native for', 's <- 0\n`for`(i, 1:3, s <- s + i)\nprint(s)']
		]
	};
	for(const [suite, programs] of Object.entries(suites)) {
		describe(suite, () => {
			for(const [name, code] of programs) {
				assertSliceMatchesR(parser, name, code);
			}
		});
	}
	describe('Aliased jumps', () => {
		const call = (body: string, args = '') => `x <- function(${args}) {\n  ${body}\n  4\n}`;
		const aliases: readonly AliasCase[] = [
			['global return', `f <- return\n${call('f(3)')}\nprint(x())`, '4'],
			['local return', `${call('f <- return\n  f(3)')}\nprint(x())`, '4'],
			['right assignment', `return -> f\n${call('f(3)')}\nprint(x())`, '4'],
			['alias of an alias', `f <- return\ng <- f\n${call('g(3)')}\nprint(x())`, '4'],
			['bound after the function', `${call('f(3)')}\nf <- return\nprint(x())`, '4'],
			['bound in an enclosing function', 'o <- function() {\n  f <- return\n  i <- function() {\n    f(3)\n    4\n  }\n  i() + 1\n}\nprint(o())'],
			['function named like one of a package', 'f <- return\ne <- new.env()\nset <- function(env) env$v <- 7\nup <- function(env) {\n  set(env)\n  f(3)\n  4\n}\nup(e)\nprint(e$v)'],
			['name of a base function', `t <- return\n${call('t(3)')}\nprint(x())`],
			['under a condition', `f <- return\n${call('if(u) f(3)', 'u')}\nprint(x(TRUE))`],
			['not taken', `f <- return\n${call('if(u) f(3)', 'u')}\nprint(x(FALSE))`],
			['picked by a branch', `${call('f <- if(u) return else identity\n  f(3)', 'u')}\nprint(x(TRUE))`],
			['branch picks another function', `${call('f <- if(u) return else identity\n  f(3)', 'u')}\nprint(x(FALSE))`],
			['rebound under a condition', `${call('f <- identity\n  if(u) f <- return\n  f(3)', 'u')}\nprint(x(FALSE))`],
			['default of a parameter', `${call('g(3)', 'g = return')}\nprint(x())`],
			['default overridden', `${call('g(3)', 'g = return')}\nprint(x(identity))`],
			['rebound before the call', `f <- return\n${call('f(3)')}\nf <- identity\nprint(x())`],
			['shadowed locally', `f <- return\n${call('f <- identity\n  f(3)')}\nprint(x())`],
			['shadowed return', `return <- function(v) v\nf <- return\n${call('f(3)')}\nprint(x())`],
			['stop', `s <- stop\n${call('s("a")')}\nprint(tryCatch(x(), error = function(e) 1))`, '4'],
		];
		for(const [name, code, dropped] of aliases) {
			assertSliceMatchesR(parser, name, code, { dropped });
		}
	});

	const sliceCases: Readonly<Record<string, readonly (readonly [name: string, code: string, dropped?: string])[]>> = {
		'A block ending in a jump keeps only the jump': [
			['stop', 'x <- 1\nif(x > 5) {\n  z <- 3\n  stop()\n}\nprint(x)', 'z <- 3'],
			['stop in a function', 'f <- function(a) {\n  if(a < 0) {\n    m <- 3\n    stop("neg")\n  }\n  sqrt(a)\n}\nprint(f(4))', 'm <- 3'],
			['quit', 'x <- 1\nif(x > 0) {\n  z <- 3\n  quit(status = 0)\n}\nprint(x)', 'z <- 3'],
			['break', 'x <- 1\nfor(i in 1:5) {\n  x <- x * 2\n  if(x > 5) {\n    z <- 3\n    break\n  }\n}\nprint(x)', 'z <- 3'],
			['next', 's <- 0\nfor(i in 1:5) {\n  if(i %% 2 == 0) {\n    u <- 3\n    next\n  }\n  s <- s + i\n}\nprint(s)', 'u <- 3'],
			['several jumps', 's <- 0\nfor(i in 1:6) {\n  if(i > 2) {\n    w <- 1\n    if(i == 4) break\n    next\n  }\n  s <- s + i\n}\nprint(s)', 'w <- 1'],
			['what the loop leaves with', 'x <- 1\nrepeat {\n  if(x > 5) {\n    x <- 100\n    z <- 3\n    break\n  }\n  x <- x + 1\n}\nprint(x)', 'z <- 3']
		],
		'A branch kept for what it decides leaves out what it returns': [
			['last statement', 'b <- 0\nk <- sum(1:2)\nif(k > 0) {\n  b <- 2\n  z <- 7\n}\nprint(b)', 'z <- 7'],
			['what the last statement reads', 'x <- 1:10\nw <- rev(x)\nn <- 0\nif(length(x) > 3) {\n  n <- length(x)\n  l <- paste(w)\n}\nprint(n)', 'w <- rev(x)'],
			['every branch', 'b <- 0\nk <- sum(1:2)\nif(k > 5) {\n  z <- 7\n} else if(k > 1) {\n  b <- 2\n  z <- 7\n} else {\n  b <- 9\n  z <- 7\n}\nprint(b)', 'z <- 7'],
			['within a loop', 's <- 0\nfor(i in 1:4) {\n  if(i > 1) {\n    s <- s + i\n    z <- i\n  }\n}\nprint(s)', 'z <- i'],
			['blocks of a switch', 'b <- 0\nk <- sum(1:2)\nswitch(k, { z <- 7 }, { z <- 7 }, {\n  b <- 2\n  z <- 7\n})\nprint(b)', 'z <- 7'],
			['arguments of a switch, printed as written', 'v <- 0\nfor(i in 1:5) switch(as.character(i), "3" = break, v <- v + i)\nprint(i)'],
			['the value as well', 'b <- 0\nk <- sum(1:2)\nr <- if(k > 0) {\n  b <- 2\n  7\n} else 3\nprint(b + r)'],
			['a jump of a function called last', 'g <- function(x) if(x < -1) stop("neg")\nf <- function(x) {\n  if(x < 0) {\n    w <- 1\n    g(x)\n  }\n  x\n}\nprint(tryCatch(f(-3), error = function(e) 5))', 'w <- 1'],
			['no dangling else', 'a <- sum(7)\nb <- sum(0)\ny <- 0\nif(a > 5) {\n  if(b > 1) {\n    y <- 1\n    z <- 7\n  }\n} else {\n  y <- 7\n}\nprint(y)', 'z <- 7'],
			['function defined in a block', 'o <- function(n) {\n  k <- function(a) a * 2\n  n\n}\nprint(o(3))', 'function(a)'],
			['function defined in a loop', 's <- 0\nfor(i in 1:3) {\n  h <- function() i\n  s <- s + i\n}\nprint(s)', 'function()']
		],
		'What the condition of a loop changes depends on the exits of the loop': [
			['break', 's <- 0\nwhile({ s <- s + 1; TRUE }) {\n  z <- 3\n  if(s > 4) break\n}\nprint(s)', 'z <- 3'],
			['break on another variable', 's <- 0\nt <- 0\nwhile((s <- s + 1) < 9) {\n  t <- t + 2\n  if(t > 4) break\n}\nprint(s)'],
			['return', 's <- 0\ng <- function() {\n  while({ s <<- s + 1; TRUE }) if(s > 4) return(invisible(1))\n}\ng()\nprint(s)'],
			['break as the whole body', 's <- 0\nwhile({ s <- s + 1; TRUE }) break\nprint(s)'],
			['break as the whole body of a for loop', 'for(i in 1:3) break\nprint(i)'],
			['break as the whole body of an inner loop', 's <- 0\nwhile(TRUE) {\n  s <- s + 1\n  while({ s <- s + 1; TRUE }) break\n  if(s > 6) break\n}\nprint(s)'],
			['next', 's <- 0\nwhile({ s <- s + 1; s < 9 }) if(s %% 2 == 0) next\nprint(s)', 'next']
		],
		'What is printed as written keeps what it reads': [
			['condition of a while', 'k <- 3\ni <- 0\nwhile({ k; i < 2 }) i <- i + 1\nprint(i)'],
			['what the condition of a while changes', 'i <- 0\nn <- 0\nwhile({ n <- n + 1; i < 2 }) i <- i + 1\nprint(i)'],
			['condition of an if', 'k <- 3\nr <- 0\nif({ i <- k; r < 4 }) r <- 1\nprint(r)'],
			['operand of a condition', 'k <- 3\nr <- 0\nif(r < 4 && { i <- k; TRUE }) r <- 1\nprint(r)'],
			['vector of a for', 'k <- 3\ns <- 0\nfor(i in { k; 1:2 }) s <- s + i\nprint(s)'],
			['index', 'k <- 3\nx <- c(4, 5)\nprint(x[{ k; 2 }])'],
			['operand', 'k <- 3\ny <- !{ k; FALSE }\nprint(y)'],
			['call within an argument', 'a <- 1\nv <- 1\ninvisible(try({\n  b <- a\n  v[3] <- 1\n}))\nprint(v)'],
			['if within an argument', 'v <- 3\nf <- function(x) x\nb <- f(if(TRUE) { a <- v; 1 })\nprint(b)'],
			['function handed to an anonymous function', 'k <- 3\ny <- (function(g) g())(function() { z <- k; 2 })\nprint(y)'],
			['never evaluated argument', 'k <- 3\nf <- function(x) 1\ny <- f(max({ k; 2 }))\nprint(y)', 'k <- 3'],
			['if within a block', 'v <- 3\nlocal({\n  if(TRUE) { a <- v; b <<- 1 }\n})\nprint(b)', 'a <- v'],
			['loop within a block', 'v <- 3\nk <- 0\nlocal({\n  while(k < 2) { a <- v; k <<- k + 1 }\n})\nprint(k)', 'a <- v'],
			['if within a block with a handler', 'v <- 3\nx <- tryCatch({ if(TRUE) { a <- v; 1 } }, error = function(e) 0)\nprint(x)', 'a <- v']
		]
	};
	for(const [topic, cases] of Object.entries(sliceCases)) {
		describe(topic, () => {
			for(const [name, code, dropped] of cases) {
				assertSliceMatchesR(parser, name, code, { dropped });
			}
		});
	}

	describe('An error in an argument is only raised if the argument is evaluated', () => {
		const fails = 'g <- function(n) if(n > 5) stop("a") else stop("b")\n';
		for(const [name, code] of [
			['never evaluated', 'id <- function(x) invisible(5)\nid(g(3))\ny <- 2\nprint(y)'],
			['evaluated under a condition', 'id <- function(x, d) if(d) x else invisible(1)\nid(g(3), FALSE)\ny <- 2\nprint(y)'],
			['within a function', 'id <- function(x) 5\ny <- 1\nf <- function() {\n  z <- id(g(3))\n  y <<- 3\n  z\n}\nprint(f() + y)'],
			['always evaluated', 'id <- function(x) x\ny <- 1\nf <- function() {\n  id(g(3))\n  y <<- 3\n}\ntry(f(), silent = TRUE)\nprint(y)']
		] as const) {
			assertSliceMatchesR(parser, name, fails + code);
		}
	});

	describe('What is printed means the same', () => {
		const counter = 'n <- 0\nnxt <- function() { n <<- n + 1; n }\nv <- c(0, 0, 0)\n';
		const times = '`%o%` <- function(x, y) x * 10\n';
		for(const [name, code] of [
			['else after an if without else', 'a <- 1\nx <- 0\nif(a > 0) if(a > 1) x <- 1 else w <- 2 else x <- 3\nprint(x)'],
			['else after a loop holding an if', 'x <- 0\nif(x > 0) for(i in 1:2) if(i > 1) x <- i else w <- 2 else x <- 3\nprint(x)'],
			['replacement without its target', counter + 'v[nxt()] <- nxt()\nprint(n)'],
			['replacement without its target in a loop', counter + 'for(i in 1:2) { v[nxt()] <- nxt() }\nprint(n)'],
			['replacement with effects in value and index', 'i <- 0\nj <- 0\nv <- c(0, 0)\nv[i <- i + 1] <- { j <- i; 2 }\nprint(c(i, j))'],
			['unused operand of a user operator', times + 'a <- 5\nb <- a %o% 1\nprint(b)'],
			['unused operands of a user operator', times + 'a <- 2 * (3 %o% 4)\nprint(a)'],
			['block operand of a user operator', times + 'a <- 1 %o% { k <- 4; 2 }\nprint(a)'],
			['named block argument', 'a <- 1\nk <- tryCatch(a, finally = { b <- 3\n k <- a\n k = a })\nprint(k)'],
			['unnamed block argument', 'a <- 1\nx <- tryCatch({ b <- 3\n k = a }, error = function(e) 0)\nprint(x)']
		] as const) {
			assertSliceMatchesR(parser, name, code);
		}
	});
}));
