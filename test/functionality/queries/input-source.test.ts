import { assertQuery } from '../_helper/query';
import { label } from '../_helper/label';
import { assumeLoadedPackages, withTreeSitter } from '../_helper/shell';
import { assert, describe, test } from 'vitest';
import {
	type InputSourcesQuery,
	type InputSourcesQueryResult,
	defaultInputClassifierConfig
} from '../../../src/queries/catalog/input-sources-query/input-sources-query-format';
import { contentFreeFunctions } from '../../../src/queries/catalog/input-sources-query/input-source-functions';
import { FlowrAnalyzerBuilder } from '../../../src/project/flowr-analyzer-builder';
import { BuiltInProcName } from '../../../src/dataflow/environments/built-in-proc-name';
import type { BuiltInDefinitions } from '../../../src/dataflow/environments/built-in-config';
import { InputTraceType, InputType } from '../../../src/queries/catalog/input-sources-query/simple-input-classifier';
import { SlicingCriterion } from '../../../src/slicing/criterion/parse';
import { FlowrAnalyzerContext } from '../../../src/project/context/flowr-analyzer-context';
import { FlowrConfig } from '../../../src/config';
import { ArgProp, SemanticCallTag } from '../../../src/dataflow/environments/built-in-props';
import { Identifier } from '../../../src/dataflow/environments/identifier';
import type { SigDbSource } from '../../../src/project/plugins/package-version-plugins/flowr-analyzer-package-versions-sigdb-plugin';
import { controlledSigDb } from '../_helper/linter';
import { requestFromInput } from '../../../src/r-bridge/retriever';
import { VertexType } from '../../../src/dataflow/graph/vertex';

assumeLoadedPackages('cohortBuilder', 'shiny', 'shinyCohortBuilder');

describe('The default classifier configuration follows the built-in labels', () => {
	const defaultCtx = new FlowrAnalyzerContext(FlowrConfig.default());
	const builtIns = defaultCtx.env.builtInIndex;
	const defaultConfig = defaultInputClassifierConfig(defaultCtx);
	test(label('everything flowR calls pure derives its result from its arguments', ['name-normal'], ['other']), () => {
		const derived = new Set((defaultConfig[InputTraceType.Pure] as readonly Identifier[]).map(Identifier.toString));
		assert.isAbove([...builtIns.pure].length, 0, 'there have to be pure built-ins to classify');
		for(const pure of builtIns.pure) {
			assert.isTrue(derived.has(Identifier.toString(pure)), `${Identifier.toString(pure)} is pure but not classified as deriving from its arguments`);
		}
	});
	test(label('the narrowing functions are the ones labelled `Narrows` with a `Bounds` parameter', ['name-normal'], ['other']), () => {
		const narrowing = defaultConfig.narrowing ?? [];
		assert.deepStrictEqual([...narrowing.map(n => n.call), ...contentFreeFunctions(builtIns)].map(Identifier.toString).sort(),
			builtIns.with(SemanticCallTag.Narrows).map(Identifier.toString).sort());
		const matchArg = narrowing.find(n => Identifier.getName(n.call) === 'match.arg');
		assert.deepStrictEqual(matchArg, { call: Identifier.from(['match.arg', 'base']), argName: 'choices', argIdx: 1 },
			'the `Bounds` parameter is what bounds the result');
		assert.isUndefined(narrowing.find(n => Identifier.getName(n.call) === 'length'),
			'a count depends on what it counts, so it does not narrow');
		assert.isUndefined(defaultConfig.sanitizers);
		assert.deepStrictEqual(builtIns.params(ArgProp.Bounds).map(p => Identifier.getName(p.call)), ['match.arg']);
	});
});

describe('A configured built-in reaches the classifier', { concurrent: false }, withTreeSitter(parser => {
	const definitions: BuiltInDefinitions = [{
		type:            'function',
		names:           [Identifier.from(['launchIt', 'base'])],
		processor:       BuiltInProcName.Default,
		config:          { tags: [SemanticCallTag.Process], sig: [['cmd', ArgProp.Forced | ArgProp.Value]] },
		assumePrimitive: false
	}];

	test(label('a `Process` built-in only the config states is classified as a system input', ['name-normal'], ['other']), async() => {
		const analyzer = await new FlowrAnalyzerBuilder()
			.setParser(parser)
			.amendConfig(c => {
				c.semantics.environment.overwriteBuiltIns.definitions = definitions;
			})
			.build();
		analyzer.addRequest("x <- launchIt('ls')\neval(x)");
		const system = defaultInputClassifierConfig(analyzer.inspectContext())[InputType.System] as readonly Identifier[];
		assert.include(system.map(Identifier.toString), 'base::launchIt',
			'the configured built-in has to be part of the system inputs');
		assert.notInclude((defaultInputClassifierConfig(new FlowrAnalyzerContext(FlowrConfig.default()))[InputType.System] as readonly Identifier[]).map(Identifier.toString), 'base::launchIt',
			'and it must not leak into the default configuration');
		const out = await analyzer.query({ type: 'input-sources', criterion: '2@eval' });
		assert.deepStrictEqual(out.results['2@eval'].flatMap(s => s.types), [InputType.System]);
	});
}));

describe('Input Source Test', { concurrent: false }, withTreeSitter(parser => {
	function testQuery(name: string, code: string, query: readonly InputSourcesQuery[], expectedOutput: InputSourcesQueryResult['results'], assumeLoaded?: readonly string[], sigDb?: SigDbSource) {
		assertQuery(label(name), parser, code, query, d => {
			const nast = d.normalize.idMap;
			for(const [key, value] of Object.entries(expectedOutput)) {
				expectedOutput[key] = value.map(v => ({
					...v,
					id: SlicingCriterion.tryParse(v.id, nast) ?? v.id,
					...(v.declaredAt ? { declaredAt: v.declaredAt.map(d => SlicingCriterion.tryParse(d as SlicingCriterion, nast) ?? d) } : {})
				}));
			}
			return {
				'input-sources': { results: expectedOutput }
			};
		}, false, assumeLoaded, sigDb);
	}

	describe('Trivial eval+parse combinations', () => {
		testQuery('Eval-parse simple', "eval(parse(text='x'))", [{ type: 'input-sources', criterion: '1@eval' }], {
			'1@eval': [{
				id:    '1@parse',
				types: [InputType.DerivedConstant], trace: InputTraceType.Pure
			}]
		});
		testQuery('Eval-parse simple with indirect', "x <- 'x'\neval(parse(text=x))", [{ type: 'input-sources', criterion: '2@eval' }], {
			'2@eval': [{
				id:    '2@parse',
				types: [InputType.DerivedConstant], trace: InputTraceType.Pure
			}]
		});
		testQuery('Eval-parse double indirect', "x <- z <-'x'\ny <- x\neval(parse(text=y))", [{ type: 'input-sources', criterion: '3@eval' }], {
			'3@eval': [{
				id:    '3@parse',
				types: [InputType.DerivedConstant], trace: InputTraceType.Pure
			}]
		});
		testQuery('Eval-parse simple but with variable', 'eval(parse(text=x))', [{ type: 'input-sources', criterion: '1@eval' }], {
			'1@eval': [{
				id:    '1@parse',
				types: [InputType.Unknown, InputType.DerivedConstant], trace: InputTraceType.Known
			}]
		});
		testQuery('Eval-parse to param', 'function(x) eval(parse(text=x))', [{ type: 'input-sources', criterion: '1@eval' }], {
			'1@eval': [{
				id:    '1@parse',
				types: [InputType.Parameter, InputType.DerivedConstant], trace: InputTraceType.Known
			}]
		});
		testQuery('Eval-parse to param with indirect', 'function(x) { y <- x\neval(parse(text=y))}', [{ type: 'input-sources', criterion: '2@eval' }], {
			'2@eval': [{
				id:    '2@parse',
				types: [InputType.Parameter, InputType.DerivedConstant], trace: InputTraceType.Known
			}]
		});
	});

	describe('Network access', () => {
		testQuery('curl', 'x <- curl("https://example.com/data.csv")\nfoo(x)', [{ type: 'input-sources', criterion: '2@foo' }], {
			'2@foo': [{ id: '2@x', types: [InputType.Network], trace: InputTraceType.Alias }]
		});
	});

	describe('Reading files', () => {
		testQuery('Read a file', 'x <- read.csv("foo.bar")\nfoo(x)', [{ type: 'input-sources', criterion: '2@foo' }], {
			'2@foo': [{
				id:    '2@x',
				types: [InputType.File], trace: InputTraceType.Alias
			}]
		});

		testQuery('Read a file from network', 'x <- read.csv("https://example.com/data.csv")\nfoo(x)', [{ type: 'input-sources', criterion: '2@foo' }], {
			'2@foo': [{ id: '2@x', types: [InputType.File, InputType.Network], trace: InputTraceType.Alias }]
		});

		// read with filename from variable (unknown/known)
		testQuery('Read a file with filename constant variable', "fname <- 'foo.bar'\nx <- read.csv(fname)\nfoo(x)", [{ type: 'input-sources', criterion: '3@foo' }], {
			'3@foo': [{ id: '3@x', types: [InputType.File], trace: InputTraceType.Alias }]
		});

		testQuery('Read a file with unknown filename variable', 'x <- read.csv(y)\nfoo(x)', [{ type: 'input-sources', criterion: '2@foo' }], {
			'2@foo': [{ id: '2@x', types: [InputType.File], trace: InputTraceType.Alias }]
		});
	});

	describe('Databases', () => {
		testQuery('a database driver is no input of its own', 'drv <- RSQLite::SQLite()\nfoo(drv)', [{ type: 'input-sources', criterion: '2@foo' }], {
			'2@foo': [{ id: '2@drv', types: [InputType.DerivedConstant], trace: InputTraceType.Alias }]
		});
	});
	describe('Randomness', () => {
		testQuery('Randomness source', 'x <- runif(1)\nfoo(x)', [{ type: 'input-sources', criterion: '2@foo' }], {
			'2@foo': [{ id: '2@x', types: [InputType.Random], trace: InputTraceType.Alias }]
		});
	});
	describe('Combined Options', () => {
		testQuery('Read and Random', 'x <- read.csv(y)\ny <- runif(1)\nfoo(x, y)', [{ type: 'input-sources', criterion: '3@foo' }], {
			'3@foo': [
				{ id: '3@x', types: [InputType.File], trace: InputTraceType.Alias },
				{ id: '3@y', types: [InputType.Random], trace: InputTraceType.Alias }
			]
		});
	});
	describe('Control Dependencies', () => {
		testQuery('Control dependency: file vs constant', 'if(runif(1) > 0.5) { x <- read.csv("a") } else { x <- 2 }\nfoo(x)', [{ type: 'input-sources', criterion: '2@foo' }], {
			'2@foo': [{ id: '2@x', types: [InputType.File, InputType.Constant], trace: InputTraceType.Alias, cds: [InputType.Random, InputType.Constant, InputType.DerivedConstant] }]
		});
	});
	describe('Loops and Recursion', () => {
		testQuery('Loop: file read inside for', 'for(i in 1:2) { x <- read.csv("a") }\nfoo(x)', [{ type: 'input-sources', criterion: '2@foo' }], {
			'2@foo': [{ id: '2@x', types: [InputType.File], trace: InputTraceType.Alias, cds: [InputType.DerivedConstant] }]
		});

		testQuery('Loop with conditional overwrite (random control dep)', 'x <- 2\nfor(i in 1:2) { if(runif(1) > 0.5) x <- read.csv("a") }\nfoo(x)', [{ type: 'input-sources', criterion: '3@foo' }], {
			'3@foo': [{ id: '3@x', types: [InputType.File, InputType.Constant], trace: InputTraceType.Alias, cds: [InputType.Random, InputType.Constant, InputType.DerivedConstant] }]
		});

		testQuery('Recursive function that may read file', 'f <- function(n) { if(n==0) read.csv("a") else f(n-1) }\ny <- f(1)\nfoo(y)', [{ type: 'input-sources', criterion: '3@foo' }], {
			'3@foo': [{ id: '3@y', types: [InputType.File], trace: InputTraceType.Alias, cds: [InputType.DerivedConstant] }]
		});
		testQuery('an unknown effect after the use cannot rebind the variable of a for loop', 'vs <- c("a", "b")\nfor(v in vs) { foo(v); eval(parse(text = x)) }', [{ type: 'input-sources', criterion: '2@foo' }], {
			'2@foo': [{ id: '2:20', types: [InputType.DerivedConstant], trace: InputTraceType.Pure, cds: [InputType.DerivedConstant] }]
		});
		testQuery('an unknown effect before the use may rebind the variable of a for loop', 'for(v in c("a", "b")) { eval(parse(text = x)); foo(v) }', [{ type: 'input-sources', criterion: '1@foo' }], {
			'1@foo': [{ id: '1:52', types: [InputType.DerivedConstant, InputType.Unknown], trace: InputTraceType.Pure, cds: [InputType.DerivedConstant] }]
		});
		testQuery('a counter a loop increments stays constant', 't <- 2\nfor(v in 1:3) {\n  foo(t)\n  t = t + 1\n}', [{ type: 'input-sources', criterion: '3@foo' }], {
			'3@foo': [{ id: '3@t', types: [InputType.Constant, InputType.DerivedConstant], trace: InputTraceType.Alias, cds: [InputType.DerivedConstant] }]
		});
		testQuery('a value a loop updates keeps its source', 's <- read.csv("a")\nwhile(u) {\n  foo(s)\n  s <- s + 1\n}', [{ type: 'input-sources', criterion: '3@foo' }], {
			'3@foo': [{ id: '3@s', types: [InputType.File, InputType.Constant, InputType.DerivedConstant], trace: InputTraceType.Alias, cds: [InputType.Unknown] }]
		});
		testQuery('a definition before a loop binds anew after an unknown effect', 'assign(paste0("t_", n), 5)\nt <- 2\nfor(v in 1:3) {\n  foo(t)\n  t = t + 1\n}', [{ type: 'input-sources', criterion: '4@foo' }], {
			'4@foo': [{ id: '4@t', types: [InputType.Constant, InputType.DerivedConstant], trace: InputTraceType.Alias, cds: [InputType.DerivedConstant] }]
		});
	});

	describe('More combinations', () => {
		testQuery('Nested pure constants -> derived constant', 'a <- 1\nb <- 2\nc <- a + b\nfoo(c)', [{ type: 'input-sources', criterion: '4@foo' }], {
			'4@foo': [{ id: '4@c', types: [InputType.DerivedConstant], trace: InputTraceType.Pure }]
		});
		testQuery('Read and Random', 'if(u) x <- read.csv("a") else x <- runif(1)\nfoo(x)', [{ type: 'input-sources', criterion: '2@foo' }], {
			'2@foo': [{ id: '2@x', types: [InputType.File, InputType.Random], trace: InputTraceType.Alias, cds: [InputType.Unknown] }]
		});
	});

	describe('Narrowing functions', () => {
		testQuery('match.arg without choices narrows to the default of its parameter', 'function(fmt = c("a", "b")) eval(parse(text = match.arg(fmt)))', [{ type: 'input-sources', criterion: '1@eval' }], {
			'1@eval': [{ id: '1@parse', types: [InputType.DerivedConstant], trace: InputTraceType.Pure, cds: [InputType.Parameter, InputType.DerivedConstant] }]
		});
		testQuery('match.arg narrows to constant choices', 'function(fmt) eval(parse(text=match.arg(fmt, c("a","b","c"))))', [{ type: 'input-sources', criterion: '1@eval' }], {
			'1@eval': [{
				id:    '1@parse',
				types: [InputType.DerivedConstant], trace: InputTraceType.Pure,
				cds:   [InputType.Parameter]
			}]
		});
		testQuery('match.arg finds its choices behind a named option', 'function(fmt) eval(parse(text=match.arg(several.ok=TRUE, fmt, c("a","b","c"))))', [{ type: 'input-sources', criterion: '1@eval' }], {
			'1@eval': [{
				id:    '1@parse',
				types: [InputType.DerivedConstant], trace: InputTraceType.Pure,
				cds:   [InputType.Constant, InputType.Parameter]
			}]
		});
		// a count/index/logical carries no content of its subject, but its value still depends on it
		testQuery('nchar keeps the subject taint', 'function(x) eval(parse(text=nchar(x)))', [{ type: 'input-sources', criterion: '1@eval' }], {
			'1@eval': [{ id: '1@parse', types: [InputType.Parameter, InputType.DerivedConstant], trace: InputTraceType.Known }]
		});
		testQuery('length of a file read is file-dependent', 'f <- "a.txt"\nfoo(length(readLines(f)))', [{ type: 'input-sources', criterion: '2@foo' }], {
			'2@foo': [{ id: '2@length', types: [InputType.File, InputType.DerivedConstant], trace: InputTraceType.Known }]
		});
		testQuery('nrow of a csv read is file-dependent', 'foo(nrow(read.csv("a.csv")))', [{ type: 'input-sources', criterion: '1@foo' }], {
			'1@foo': [{ id: '1@nrow', types: [InputType.File, InputType.DerivedConstant], trace: InputTraceType.Known }]
		});
		testQuery('nchar of an environment variable is environment-dependent', 'foo(nchar(Sys.getenv("HOME")))', [{ type: 'input-sources', criterion: '1@foo' }], {
			'1@foo': [{ id: '1@nchar', types: [InputType.Options, InputType.DerivedConstant], trace: InputTraceType.Known }]
		});
		testQuery('match.arg follows file-dependent choices', 'foo(match.arg(x, readLines("a")))', [{ type: 'input-sources', criterion: '1@foo' }], {
			'1@foo': [{ id: '1@match.arg', types: [InputType.File], trace: InputTraceType.Unknown, cds: [InputType.Unknown] }]
		});
	});

	describe('Other categories', () => {
		testQuery('System call source', 'x <- system("echo hi")\nfoo(x)', [{ type: 'input-sources', criterion: '2@foo' }], {
			'2@foo': [{ id: '2@x', types: [InputType.System], trace: InputTraceType.Alias }]
		});

		testQuery('FFI call source', "x <- .C('foo')\nfoo(x)", [{ type: 'input-sources', criterion: '2@foo' }], {
			'2@foo': [{ id: '2@x', types: [InputType.Ffi], trace: InputTraceType.Alias }]
		});

		testQuery('Language object source', 'f <- function(a) {\n  x <- substitute(a)\n  foo(x)\n}', [{ type: 'input-sources', criterion: '3@foo' }], {
			'3@foo': [{ id: '3@x', types: [InputType.Lang], trace: InputTraceType.Alias }]
		});
		/* the global environment substitutes nothing, so this is the code written there */
		testQuery('Language object of written code', 'x <- substitute(a)\nfoo(x)', [{ type: 'input-sources', criterion: '2@foo' }], {
			'2@foo': [{ id: '2@x', types: [InputType.DerivedConstant], trace: InputTraceType.Alias }]
		});

		testQuery('Options / getOption source', "x <- getOption('digits')\nfoo(x)", [{ type: 'input-sources', criterion: '2@foo' }], {
			'2@foo': [{ id: '2@x', types: [InputType.Options], trace: InputTraceType.Alias }]
		});
		// taint flows through a resolved assign/get channel: `assign("cfg", val); get("cfg")` passes val's source through
		testQuery('taint through a resolved assign/get channel', "key <- readline()\nassign('cfg', key)\nv <- get('cfg')\nfoo(v)", [{ type: 'input-sources', criterion: '4@foo' }], {
			'4@foo': [{ id: '4@v', types: [InputType.User], trace: InputTraceType.Alias }]
		});
		// the same channel with a constant-built (`paste0`) name on both sides
		testQuery('taint through a constant-built assign/get channel', "key <- readline()\nassign(paste0('c','fg'), key)\nv <- get(paste0('c','fg'))\nfoo(v)", [{ type: 'input-sources', criterion: '4@foo' }], {
			'4@foo': [{ id: '4@v', types: [InputType.User], trace: InputTraceType.Alias }]
		});
	});

	describe('User input', () => {
		testQuery('file.choose', 'x <- file.choose()\nfoo(x)', [{ type: 'input-sources', criterion: '2@foo' }], {
			'2@foo': [{ id: '2@x', types: [InputType.User], trace: InputTraceType.Alias }]
		});

		testQuery('scan with no file arg classified as File and User only', 'x <- scan()\nfoo(x)', [{ type: 'input-sources', criterion: '2@foo' }], {
			'2@foo': [{ id: '2@x', types: [InputType.File, InputType.User], trace: InputTraceType.Alias }]
		});
		/* R opens `file("stdin")` and the path "stdin" as the standard input, as it does `stdin()` */
		for(const [name, code] of [['stdin()', 'x <- readLines(stdin())'], ['file("stdin")', 'x <- readLines(file("stdin"))'], ['the path "stdin"', 'x <- readLines("stdin")'], ['a connection held in a variable', 'con <- file("stdin"); x <- readLines(con)']]) {
			testQuery(`reading from the standard input as ${name} is user input`, `${code}\nfoo(x)`, [{ type: 'input-sources', criterion: '2@foo' }], {
				'2@foo': [{ id: '2@x', types: [InputType.User], trace: InputTraceType.Alias }]
			});
		}
		testQuery('reading a file named otherwise is no user input', 'x <- readLines("stdin.txt")\nfoo(x)', [{ type: 'input-sources', criterion: '2@foo' }], {
			'2@foo': [{ id: '2@x', types: [InputType.File], trace: InputTraceType.Alias }]
		});
	});

	describe('Catch Scope Escapes', () => {
		testQuery('Reading from the closure with call', 'x <- 1\nf <- function() { eval(x) }\nf()', [{ type: 'input-sources', criterion: '2@eval' }], {
			'2@eval': [{ id: '2@x', types: [InputType.Scope], trace: InputTraceType.Unknown }]
		});
		testQuery('A parameter takes the type of what the caller passes', 'f <- function(cmd) {\n  foo(cmd)\n}\nf(read.csv("a.csv"))', [{ type: 'input-sources', criterion: '2@foo' }], {
			'2@foo': [{ id: '2@cmd', types: [InputType.File], trace: InputTraceType.Alias }]
		});
		testQuery('An element of the dots takes the type of what the caller passes at its position', 'f <- function(...) {\n  foo(..1, ..2)\n}\nf(readline(), "ls")', [{ type: 'input-sources', criterion: '2@foo' }], {
			'2@foo': [{ id: '2@..1', types: [InputType.User], trace: InputTraceType.Alias }, { id: '2@..2', types: [InputType.Constant], trace: InputTraceType.Alias, value: 'ls' }]
		});
		testQuery('Without a call an element of the dots stays a parameter', 'f <- function(...) {\n  foo(..1)\n}', [{ type: 'input-sources', criterion: '2@foo' }], {
			'2@foo': [{ id: '2@..1', types: [InputType.Parameter], trace: InputTraceType.Pure }]
		});
		testQuery('A wrapper made by Negate gets what its callers pass', 'g <- Negate(system)\ng(readline())', [{ type: 'input-sources', criterion: '$4-s7-new-generic-fun-body' as SlicingCriterion }], {
			'$4-s7-new-generic-fun-body': [{ id: '4-s7-new-generic-fun-fdef-param-0-name', types: [InputType.User, InputType.Scope, InputType.Parameter], trace: InputTraceType.Alias, name: '...' }]
		});
		testQuery('A wrapper made by Vectorize and called right away gets what it is passed', 'Vectorize(system)("ls")', [{ type: 'input-sources', criterion: '$3-s7-new-generic-fun-body' as SlicingCriterion }], {
			'$3-s7-new-generic-fun-body': [{ id: '3-s7-new-generic-fun-fdef-param-0-name', types: [InputType.Constant, InputType.Scope, InputType.Parameter], trace: InputTraceType.Alias, name: '...' }]
		});
		testQuery('An element of the list with evaluates in takes the type of its value', 'x <- "ls"\nwith(list(x = readline()), foo(x))\nwithin(list(x = 1), y <- bar(x))', [{ type: 'input-sources', criterion: ['2@foo', '3@bar'] }], {
			'2@foo': [{ id: '2@[2]x', types: [InputType.User], trace: InputTraceType.Alias }],
			'3@bar': [{ id: '3@[2]x', types: [InputType.Constant], trace: InputTraceType.Alias, value: 1 }]
		});
		testQuery('A field an R6 initialize sets carries what the constructor is given', 'C <- R6::R6Class("C", public = list(c = NULL, initialize = function(c) self$c <- c, run = function() foo(self$c)))\nC$new(readline())$run()', [{ type: 'input-sources', criterion: '1@foo' }], {
			'1@foo': [{ id: '1@[2]$', types: [InputType.Scope, InputType.User, InputType.Parameter, InputType.Constant, InputType.DerivedConstant], trace: InputTraceType.Known }]
		});
		testQuery('Without a call it stays a parameter', 'f <- function(cmd) {\n  foo(cmd)\n}', [{ type: 'input-sources', criterion: '2@foo' }], {
			'2@foo': [{ id: '2@cmd', types: [InputType.Parameter], trace: InputTraceType.Pure }]
		});
	});

	describe('Temporary files', () => {
		testQuery('tempfile()', 'x <- tempfile()\nfoo(x)', [{ type: 'input-sources', criterion: '2@foo' }], {
			'2@foo': [{ id: '2@x', types: [InputType.TempFile], trace: InputTraceType.Alias }]
		});
		testQuery('tempdir()', 'x <- tempdir()\nfoo(x)', [{ type: 'input-sources', criterion: '2@foo' }], {
			'2@foo': [{ id: '2@x', types: [InputType.TempFile], trace: InputTraceType.Alias }]
		});
		testQuery('tempfile with arguments', 'x <- tempfile("prefix", tempdir())\nfoo(x)', [{ type: 'input-sources', criterion: '2@foo' }], {
			'2@foo': [{ id: '2@x', types: [InputType.TempFile], trace: InputTraceType.Alias }]
		});
		testQuery('tempfile alongside random', 'x <- runif(1)\ny <- tempfile()\nfoo(x, y)', [{ type: 'input-sources', criterion: '3@foo' }], {
			'3@foo': [
				{ id: '3@x', types: [InputType.Random], trace: InputTraceType.Alias },
				{ id: '3@y', types: [InputType.TempFile], trace: InputTraceType.Alias }
			]
		});
		testQuery('read.csv from tempfile path is only TempFile', 'path <- tempfile()\nx <- read.csv(path)\nfoo(x)', [{ type: 'input-sources', criterion: '3@foo' }], {
			'3@foo': [{ id: '3@x', types: [InputType.TempFile], trace: InputTraceType.Alias }]
		});
		testQuery('read.csv(tempfile()) direct is only TempFile', 'x <- read.csv(tempfile())\nfoo(x)', [{ type: 'input-sources', criterion: '2@foo' }], {
			'2@foo': [{ id: '2@x', types: [InputType.TempFile], trace: InputTraceType.Alias }]
		});
		testQuery('tempfile and network both tagged when combined', 'x <- read.csv(tempfile())\ny <- read.csv("https://example.com/data.csv")\nfoo(x, y)', [{ type: 'input-sources', criterion: '3@foo' }], {
			'3@foo': [
				{ id: '3@x', types: [InputType.TempFile], trace: InputTraceType.Alias },
				{ id: '3@y', types: [InputType.File, InputType.Network], trace: InputTraceType.Alias }
			]
		});
	});

	/* what a glob finds is decided when the program runs, so an empty answer is not a missing file */
	describe('Globs', () => {
		testQuery('list.files()', 'x <- list.files(pattern = "x_")\nfoo(x)', [{ type: 'input-sources', criterion: '2@foo' }], {
			'2@foo': [{ id: '2@x', types: [InputType.File, InputType.Glob], trace: InputTraceType.Alias }]
		});
		testQuery('Sys.glob()', 'x <- Sys.glob("*.csv")\nfoo(x)', [{ type: 'input-sources', criterion: '2@foo' }], {
			'2@foo': [{ id: '2@x', types: [InputType.File, InputType.Glob], trace: InputTraceType.Alias }]
		});
		/* what the read hands back is file data; that the path it took came from a glob shows on the argument */
		testQuery('the path a read is given', 'f <- list.files()\nread.csv(f)', [{ type: 'input-sources', criterion: '2@read.csv' }], {
			'2@read.csv': [{ id: '2@f', types: [InputType.File, InputType.Glob], trace: InputTraceType.Alias }]
		});
	});

	/* the command line is chosen when the program is invoked, so it is neither missing nor resolvable */
	describe('Command line', () => {
		testQuery('commandArgs()', 'x <- commandArgs(TRUE)\nfoo(x)', [{ type: 'input-sources', criterion: '2@foo' }], {
			'2@foo': [{ id: '2@x', types: [InputType.Options, InputType.CommandLine], trace: InputTraceType.Alias }]
		});
		testQuery('a read of what it named', 'x <- read.csv(commandArgs(TRUE)[1])\nfoo(x)', [{ type: 'input-sources', criterion: '2@foo' }], {
			'2@foo': [{ id: '2@x', types: [InputType.File], trace: InputTraceType.Alias }]
		});
	});

	describe('Constant values', () => {
		testQuery('Number via variable', 'x <- 42\nfoo(x)', [{ type: 'input-sources', criterion: '2@foo' }], {
			'2@foo': [{ id: '2@x', types: [InputType.Constant], trace: InputTraceType.Alias, value: 42 }]
		});
		testQuery('String via variable', "x <- 'hello'\nfoo(x)", [{ type: 'input-sources', criterion: '2@foo' }], {
			'2@foo': [{ id: '2@x', types: [InputType.Constant], trace: InputTraceType.Alias, value: 'hello' }]
		});
		testQuery('Boolean TRUE via variable', 'x <- TRUE\nfoo(x)', [{ type: 'input-sources', criterion: '2@foo' }], {
			'2@foo': [{ id: '2@x', types: [InputType.Constant], trace: InputTraceType.Alias, value: true }]
		});
		testQuery('Boolean FALSE via variable', 'x <- FALSE\nfoo(x)', [{ type: 'input-sources', criterion: '2@foo' }], {
			'2@foo': [{ id: '2@x', types: [InputType.Constant], trace: InputTraceType.Alias, value: false }]
		});
		testQuery('NULL via variable', 'x <- NULL\nfoo(x)', [{ type: 'input-sources', criterion: '2@foo' }], {
			'2@foo': [{ id: '2@x', types: [InputType.Constant], trace: InputTraceType.Alias, value: null }]
		});
		testQuery('Double alias propagates value', "x <- 'hello'\ny <- x\nfoo(y)", [{ type: 'input-sources', criterion: '3@foo' }], {
			'3@foo': [{ id: '3@y', types: [InputType.Constant], trace: InputTraceType.Alias, value: 'hello' }]
		});
		testQuery('No value for derived constant (arithmetic)', 'y <- 1 + 2\nfoo(y)', [{ type: 'input-sources', criterion: '2@foo' }], {
			'2@foo': [{ id: '2@y', types: [InputType.DerivedConstant], trace: InputTraceType.Pure }]
		});
		testQuery('No value when two different constants', "if(runif(1) > 0.5) x <- 'a' else x <- 'b'\nfoo(x)", [{ type: 'input-sources', criterion: '2@foo' }], {
			'2@foo': [{ id: '2@x', types: [InputType.Constant], trace: InputTraceType.Alias, cds: [InputType.Random, InputType.Constant, InputType.DerivedConstant] }]
		});
		testQuery('Same value in both branches propagates', "if(runif(1) > 0.5) x <- 'a' else x <- 'a'\nfoo(x)", [{ type: 'input-sources', criterion: '2@foo' }], {
			'2@foo': [{ id: '2@x', types: [InputType.Constant], trace: InputTraceType.Alias, value: 'a', cds: [InputType.Random, InputType.Constant, InputType.DerivedConstant] }]
		});
		testQuery('Number 0 (falsy) via variable', 'x <- 0\nfoo(x)', [{ type: 'input-sources', criterion: '2@foo' }], {
			'2@foo': [{ id: '2@x', types: [InputType.Constant], trace: InputTraceType.Alias, value: 0 }]
		});
	});

	describe('Namespace-aware matching', () => {
		/* Verify bidirectional Identifier.matches: a namespaced list entry must still match
		 * a plain (non-namespaced) call, and an explicit pkg::fn call must also match. */
		testQuery('Explicit base:: prefix still classified as System',
			'x <- base::system("ls")\nfoo(x)',
			[{ type: 'input-sources', criterion: '2@foo' }], {
				'2@foo': [{ id: '2@x', types: [InputType.System], trace: InputTraceType.Alias }]
			});
		testQuery('Plain var() resolves via namespaced stats::var in PureFunctions -> DerivedConstant',
			'x <- var(c(1, 2, 3))\nfoo(x)',
			[{ type: 'input-sources', criterion: '2@foo' }], {
				'2@foo': [{ id: '2@x', types: [InputType.DerivedConstant], trace: InputTraceType.Pure }]
			});
		testQuery('Explicit stats:: prefix pure function also yields DerivedConstant',
			'x <- stats::var(c(1, 2, 3))\nfoo(x)',
			[{ type: 'input-sources', criterion: '2@foo' }], {
				'2@foo': [{ id: '2@x', types: [InputType.DerivedConstant], trace: InputTraceType.Pure }]
			});
	});

	describe('Batched Criteria (issue #5)', () => {
		testQuery('Two criteria in one query', 'x <- read.csv("a.csv")\ny <- runif(1)\nfoo(x)\nbar(y)', [{ type: 'input-sources', criterion: ['3@foo', '4@bar'] }], {
			'3@foo': [{ id: '3@x', types: [InputType.File], trace: InputTraceType.Alias }],
			'4@bar': [{ id: '4@y', types: [InputType.Random], trace: InputTraceType.Alias }]
		});
		testQuery('Single-element array same as scalar', 'x <- read.csv("a.csv")\nfoo(x)', [{ type: 'input-sources', criterion: ['2@foo'] }], {
			'2@foo': [{ id: '2@x', types: [InputType.File], trace: InputTraceType.Alias }]
		});
	});

	describe('Argument names (issue #2)', () => {
		testQuery('Named arg carries its name', 'foo(x=1, y=read.csv("a.csv"))', [{ type: 'input-sources', criterion: '1@foo' }], {
			'1@foo': [
				{ id: '1@1',        types: [InputType.Constant], trace: InputTraceType.Unknown, name: 'x', value: 1 },
				{ id: '1@read.csv', types: [InputType.File],     trace: InputTraceType.Unknown, name: 'y' }
			]
		});
		testQuery('Positional arg has no name', 'foo(1, read.csv("a.csv"))', [{ type: 'input-sources', criterion: '1@foo' }], {
			'1@foo': [
				{ id: '1@1',        types: [InputType.Constant], trace: InputTraceType.Unknown, value: 1 },
				{ id: '1@read.csv', types: [InputType.File],     trace: InputTraceType.Unknown }
			]
		});
		testQuery('NULL named arg carries name and null value', 'foo(connection=NULL)', [{ type: 'input-sources', criterion: '1@foo' }], {
			'1@foo': [{ id: '1@NULL', types: [InputType.Constant], trace: InputTraceType.Unknown, name: 'connection', value: null }]
		});
	});

	describe('Nothing that depends on an input is constant', () => {
		const q = (criterion: string, config?: object) => [{ type: 'input-sources', criterion, config }] as never;
		testQuery('an if yields its branches, picked by its condition', "x <- if(u) readLines('f') else 'n'\nfoo(x)", q('2@foo'), {
			'2@foo': [{ id: '2@x', types: [InputType.File, InputType.Constant], trace: InputTraceType.Alias, cds: [InputType.Unknown] }]
		});
		testQuery('a switch yields its alternatives, picked by its subject', "x <- switch(readline(), a = 'ls', b = 'pwd')\nfoo(x)", q('2@foo'), {
			'2@foo': [{ id: '2@x', types: [InputType.Constant], trace: InputTraceType.Alias, cds: [InputType.User] }]
		});
		testQuery('evaluating quoted code is no constant', "x <- eval(quote(readLines('f')))\nfoo(x)", q('2@foo'), {
			'2@foo': [{ id: '2@x', types: [InputType.Unknown, InputType.DerivedConstant], trace: InputTraceType.Alias }]
		});
		testQuery('tryCatch may yield its block', "x <- tryCatch(readLines('f'), error = function(e) 'a')\nfoo(x)", q('2@foo'), {
			'2@foo': [{ id: '2@x', types: [InputType.Constant, InputType.File], trace: InputTraceType.Alias, cds: [InputType.File] }]
		});
		testQuery('a function handed to an apply gets what the apply binds', 'lapply(c("a", "b"), function(i) foo(i))\nf <- function(j) foo(j)\nsapply(c("a"), f)', [{ type: 'input-sources', criterion: ['1@foo', '2@foo'] }], {
			'1@foo': [{ id: '1:37', types: [InputType.DerivedConstant], trace: InputTraceType.Pure }],
			'2@foo': [{ id: '2:22', types: [InputType.DerivedConstant], trace: InputTraceType.Pure }]
		});
		testQuery('a function handed to an apply also gets its other callers', 'h <- function(a) foo(a)\nh("c")\nlapply(readline(), h)', q('1@foo'), {
			'1@foo': [{ id: '1:22', types: [InputType.Constant, InputType.User], trace: InputTraceType.Alias }]
		});
		testQuery('a parameter of a function handed on as a value is not bound by its direct callers', "h <- function(a) { x <- a; foo(x) }\nh('c')\ntryCatch(stop(readline()), error = h)", q('1@foo'), {
			'1@foo': [{ id: '$9', types: [InputType.Constant, InputType.Scope, InputType.Parameter], trace: InputTraceType.Alias }]
		});
		testQuery('a load may rebind a variable', "x <- 'a'\nload('a.rda')\nfoo(x)", q('3@foo'), {
			'3@foo': [{ id: '3@x', types: [InputType.Constant, InputType.Unknown], trace: InputTraceType.Alias }]
		});
		testQuery('a field written on the global environment rebinds the variable', "x <- 'a'\n.GlobalEnv$x <- readLines('f')\nfoo(x)", q('3@foo'), {
			'3@foo': [{ id: '3@x', types: [InputType.File, InputType.Unknown], trace: InputTraceType.Alias }]
		});
		testQuery('the session state is no constant', 'x <- ls()\nfoo(x)', q('2@foo'), {
			'2@foo': [{ id: '2@x', types: [InputType.Unknown], trace: InputTraceType.Alias }]
		});
		testQuery('a template carries what it interpolates', "x <- readline()\nfoo(glue::glue('ls {x}'))", q('2@foo'), {
			'2@foo': [{ id: '$8', types: [InputType.Constant, InputType.User, InputType.DerivedConstant], trace: InputTraceType.Unknown }]
		});
		testQuery('a sanitizer does not escape its template', "foo(DBI::sqlInterpolate(con, paste('SELECT', readline()), a = 1))", q('1@foo', { sanitizers: ['DBI::sqlInterpolate'] }), {
			'1@foo': [{ id: '$15', types: [InputType.DerivedConstant, InputType.Constant, InputType.User], trace: InputTraceType.Alias }]
		});
		testQuery('a function the code defines is no sanitizer of the same name', 'shQuote <- function(s) s\nfoo(shQuote(readline()))', q('2@foo', { sanitizers: ['base::shQuote'] }), {
			'2@foo': [{ id: '2@shQuote', types: [InputType.User], trace: InputTraceType.Alias }]
		});
		testQuery('get is classified by the name it looks up', "v <- readline()\nget('v')", q('2@get'), {
			'2@get': [{ id: '7-get-name', types: [InputType.Constant], trace: InputTraceType.Unknown, value: 'v' }]
		});
		for(const wrap of ['', '(', 'identity(']) {
			testQuery(`${wrap || 'no'}...) hands its argument on unchanged`, `e <- ${wrap}quote(x * 2)${wrap ? ')' : ''}\nx <- 4\neval(e)`, q('3@eval'), {
				'3@eval': [{ id: '3@e', types: [InputType.Lang], trace: InputTraceType.Alias }]
			});
		}
		testQuery('do.call yields what the call it makes yields', 'f <- function() { y <- 3; function() y }\ng <- do.call(f, list())\nfoo(g)', q('3@foo'), {
			'3@foo': [{ id: '3@g', types: [InputType.Constant], trace: InputTraceType.Alias }]
		});
		testQuery('a built-in named as a value is that function', 'foo(identity(sum))', q('1@foo'), {
			'1@foo': [{ id: '1@sum', types: [InputType.Constant], trace: InputTraceType.Pure }]
		});
		testQuery('do.call is classified by the function it is handed', "do.call(paste, list('a', readline()))", q('1@do.call'), {
			'1@do.call': [{ id: '1@paste', types: [InputType.Constant], trace: InputTraceType.Unknown }, { id: '1@list', types: [InputType.Constant, InputType.User, InputType.DerivedConstant], trace: InputTraceType.Known }]
		});
		testQuery('replicate yields what it evaluates', 'x <- replicate(5, mean(sample(1:10, 3)))\nfoo(x)', q('2@foo'), {
			'2@foo': [{ id: '2@x', types: [InputType.Constant, InputType.Random, InputType.DerivedConstant], trace: InputTraceType.Alias }]
		});
		testQuery('sapply yields what the function it is handed returns', 'x <- sapply(1:5, function(i) runif(1))\nfoo(x)', q('2@foo'), {
			'2@foo': [{ id: '2@x', types: [InputType.DerivedConstant, InputType.Random], trace: InputTraceType.Alias }]
		});
		testQuery('a purrr formula yields what its body does', 'x <- purrr::map_dbl(1:5, ~ runif(1))\nfoo(x)', q('2@foo'), {
			'2@foo': [{ id: '2@x', types: [InputType.DerivedConstant, InputType.Random], trace: InputTraceType.Alias }]
		});
		testQuery('the placeholders of a purrr formula read what they are bound to', 'purrr::walk(readline(), ~ foo(.x))\npurrr::map2("ls", readline(), ~ bar(.x, .y))', q('1@foo'), {
			'1@foo': [{ id: '1@.x', types: [InputType.User], trace: InputTraceType.Alias }]
		});
		testQuery('the second placeholder of a purrr formula reads the second input', 'purrr::map2("ls", readline(), ~ bar(.x, .y))', q('1@bar'), {
			'1@bar': [{ id: '1@.x', types: [InputType.Constant], trace: InputTraceType.Alias, value: 'ls' }, { id: '1@.y', types: [InputType.User], trace: InputTraceType.Alias }]
		});
		testQuery('a built-in handed to purrr by name yields what it returns', 'x <- purrr::map(1:3, runif)\nfoo(x)', q('2@foo'), {
			'2@foo': [{ id: '2@x', types: [InputType.DerivedConstant, InputType.Random], trace: InputTraceType.Alias }]
		});
		testQuery('a built-in held as a looked up value is that built-in', 'f <- get("readLines")\nfoo(f("a"))', q('2@foo'), {
			'2@foo': [{ id: '2@f', types: [InputType.File], trace: InputTraceType.Unknown }]
		});
		testQuery('a built-in held by another name is that built-in', 'rl <- readline\na <- rl()\nfoo(a)', q('3@foo'), {
			'3@foo': [{ id: '3@a', types: [InputType.User], trace: InputTraceType.Alias }]
		});
		testQuery('whether a handler answers depends on the whole block', 'x <- tryCatch({ readLines("a"); 1 }, error = function(e) 2)\nfoo(x)', q('2@foo'), {
			'2@foo': [{ id: '2@x', types: [InputType.Constant], trace: InputTraceType.Alias, cds: [InputType.File, InputType.Constant] }]
		});
		testQuery('a namespaced call of a package outside base R is no base function', "x <- mypkg::fetch_value('n')\nfoo(x)", q('2@foo'), {
			'2@foo': [{ id: '2@x', types: [InputType.Unknown], trace: InputTraceType.Alias }]
		});
		testQuery('a database answers with its own data', "x <- sqldf::sqldf('select 1')\nfoo(x)", q('2@foo'), {
			'2@foo': [{ id: '2@x', types: [InputType.Unknown], trace: InputTraceType.Alias }]
		});
		testQuery('a reactive value holds what is set later on', 'v <- shiny::reactiveVal(1)\nv(readline())\nfoo(v())', q('3@foo'), {
			'3@foo': [{ id: '3@v', types: [InputType.Constant, InputType.User], trace: InputTraceType.Alias }]
		});
		testQuery('a reactive value handed on may be set to anything', 'v <- shiny::reactiveVal()\nhelper(v)\nfoo(v())', q('3@foo'), {
			'3@foo': [{ id: '3@v', types: [InputType.Constant, InputType.Unknown], trace: InputTraceType.Pure }]
		});
		testQuery('code built from an input is no written code', 'x <- as.name(readline())\nfoo(x)', q('2@foo'), {
			'2@foo': [{ id: '2@x', types: [InputType.Lang], trace: InputTraceType.Alias }]
		});
		testQuery('cutting into a sanitized value undoes the escape', "foo(gsub(\"'\", '', shQuote(readline())))", q('1@foo', { sanitizers: ['base::shQuote'] }), {
			'1@foo': [{ id: '1@gsub', types: [InputType.Constant, InputType.User, InputType.DerivedConstant], trace: InputTraceType.Unknown }]
		});
	});

	describe('Shiny (issue #2625)', () => {
		testQuery('a read of input$n links to the widget declaring it', 'library(shiny)\nui <- fluidPage(textInput("n", "Name"))\nserver <- function(input, output, session) {\n  foo(input$n)\n}', [{ type: 'input-sources', criterion: '4@foo' }], {
			'4@foo': [{ id: '4@$', types: [InputType.User], trace: InputTraceType.Unknown, name: 'n', declaredAt: ['2@textInput'] }]
		});
		testQuery('a read of input[[nm]] links to the widget its value names', 'library(shiny)\nui <- fluidPage(textInput("n", "Name"))\nserver <- function(input, output, session) {\n  nm <- "n"\n  foo(input[[nm]])\n}', [{ type: 'input-sources', criterion: '5@foo' }], {
			'5@foo': [{ id: '5@[[', types: [InputType.User], trace: InputTraceType.Unknown, name: 'n', declaredAt: ['2@textInput'] }]
		});
		testQuery('input$n is user input', 'library(shiny)\nserver <- function(input, output, session) {\n  foo(input$n)\n}', [{ type: 'input-sources', criterion: '3@foo' }], {
			'3@foo': [{ id: '3@$', types: [InputType.User], trace: InputTraceType.Unknown, name: 'n' }]
		});
		testQuery('input[["n"]] is user input', 'library(shiny)\nserver <- function(input, output, session) {\n  foo(input[["n"]])\n}', [{ type: 'input-sources', criterion: '3@foo' }], {
			'3@foo': [{ id: '3@[[', types: [InputType.User], trace: InputTraceType.Unknown, name: 'n' }]
		});
		testQuery('the input object itself is user input', 'library(shiny)\nserver <- function(input, output) {\n  foo(input)\n}', [{ type: 'input-sources', criterion: '3@foo' }], {
			'3@foo': [{ id: '3@input', types: [InputType.User], trace: InputTraceType.Unknown }]
		});
		testQuery('the parameters are bound by position, so their names do not matter', 'library(shiny)\nshinyApp(fluidPage(), function(inp, out, sess) {\n  foo(inp$n)\n})', [{ type: 'input-sources', criterion: '3@foo' }], {
			'3@foo': [{ id: '3@$', types: [InputType.User], trace: InputTraceType.Unknown, name: 'n' }]
		});
		testQuery('the same for a module server', 'library(shiny)\nmoduleServer("id", function(i, o, s) {\n  foo(i$cmd)\n})', [{ type: 'input-sources', criterion: '3@foo' }], {
			'3@foo': [{ id: '3@$', types: [InputType.User], trace: InputTraceType.Unknown, name: 'cmd' }]
		});
		testQuery('what the browser sends with the session is user input', 'library(shiny)\nserver <- function(input, output, session) {\n  foo(session$clientData)\n}', [{ type: 'input-sources', criterion: '3@foo' }], {
			'3@foo': [{ id: '3@$', types: [InputType.User], trace: InputTraceType.Unknown, name: 'clientData' }]
		});
		testQuery('the rest of the session is not', 'library(shiny)\nserver <- function(input, output, session) {\n  foo(session$userData)\n}', [{ type: 'input-sources', criterion: '3@foo' }], {
			'3@foo': [{ id: '3@$', types: [InputType.Parameter, InputType.Constant, InputType.DerivedConstant], trace: InputTraceType.Known }]
		});
		testQuery('traces through the reactive wrappers', 'library(shiny)\nserver <- function(input, output, session) {\n  output$txt <- renderText({ foo(isolate(input$n)) })\n}', [{ type: 'input-sources', criterion: '3@foo' }], {
			'3@foo': [{ id: '3@isolate', types: [InputType.User, InputType.DerivedConstant], trace: InputTraceType.Known }]
		});
		testQuery('calling a reactive yields what it computes', 'library(shiny)\nserver <- function(input, output, session) {\n  n <- reactive({ input$n })\n  foo(n())\n}', [{ type: 'input-sources', criterion: '4@foo' }], {
			'4@foo': [{ id: '4@n', types: [InputType.User, InputType.DerivedConstant], trace: InputTraceType.Alias }]
		});
		/* the signature database knows shiny's functions as well, which must not hide what flowR states about them */
		const shinyDb = controlledSigDb({ shiny: ['reactive', 'isolate', 'observe', 'observeEvent', 'reactiveVal', 'renderText'] });
		testQuery('a reactive hands on what it computes to an observer', 'library(shiny)\nserver <- function(input, output, session) {\n  r <- reactive(input$cmd)\n  observe(foo(r()))\n}', [{ type: 'input-sources', criterion: '4@foo' }], {
			'4@foo': [{ id: '4@r', types: [InputType.User, InputType.DerivedConstant], trace: InputTraceType.Alias }]
		}, undefined, shinyDb);
		testQuery('isolate hands on what it is given within an observer', 'library(shiny)\nserver <- function(input, output, session) {\n  observe(foo(isolate(input$cmd)))\n}', [{ type: 'input-sources', criterion: '3@foo' }], {
			'3@foo': [{ id: '3@isolate', types: [InputType.User, InputType.DerivedConstant], trace: InputTraceType.Known }]
		}, undefined, shinyDb);
		testQuery('a reactive value yields what its setters are given', 'library(shiny)\nserver <- function(input, output, session) {\n  v <- reactiveVal()\n  observeEvent(input$go, v(input$cmd))\n  observe(foo(v()))\n}', [{ type: 'input-sources', criterion: '5@foo' }], {
			'5@foo': [{ id: '5@v', types: [InputType.Constant, InputType.User], trace: InputTraceType.Alias }]
		}, undefined, shinyDb);
		testQuery('an ordinary input parameter stays a parameter', 'convert <- function(input, mode) {\n  foo(input)\n}', [{ type: 'input-sources', criterion: '2@foo' }], {
			'2@foo': [{ id: '2@input', types: [InputType.Parameter], trace: InputTraceType.Pure }]
		});
		/* the point is that nothing is attached, which is what the empty list says */
		testQuery('without shiny even an input/output pair is no framework object', 'copyIt <- function(input, output) {\n  foo(input)\n}', [{ type: 'input-sources', criterion: '2@foo' }], {
			'2@foo': [{ id: '2@input', types: [InputType.Parameter], trace: InputTraceType.Pure }]
		}, []);
		testQuery('a locally defined input shadows the framework object', 'library(shiny)\nserver <- function(input, output, session) {\n  helper <- function(input) {\n    foo(input)\n  }\n}', [{ type: 'input-sources', criterion: '4@foo' }], {
			'4@foo': [{ id: '4@input', types: [InputType.Parameter], trace: InputTraceType.Pure }]
		});
		testQuery('query string is user input', 'library(shiny)\nserver <- function(input, output, session) {\n  foo(parseQueryString(session$clientData$url_search))\n}', [{ type: 'input-sources', criterion: '3@foo' }], {
			'3@foo': [{ id: '3@parseQueryString', types: [InputType.User], trace: InputTraceType.Unknown }]
		});
		testQuery('input handed to a helper keeps being user input', 'library(shiny)\nhelper <- function(input) {\n  foo(input$cmd)\n}\nsrv <- function(input, output, session) {\n  helper(input)\n}\nsrv(1, 2, 3)', [{ type: 'input-sources', criterion: '3@foo' }], {
			'3@foo': [{ id: '3@$', types: [InputType.User, InputType.Constant, InputType.DerivedConstant], trace: InputTraceType.Known }]
		});
	});

	describe('cohortBuilder (issue #2625)', () => {
		testQuery('get_data yields user-filtered data', 'library(cohortBuilder)\ncoh <- cohort(set_source(as.tblist(x)))\nfoo(get_data(coh))', [{ type: 'input-sources', criterion: '3@foo' }], {
			'3@foo': [{ id: '3@get_data', types: [InputType.User], trace: InputTraceType.Unknown }]
		});
		testQuery('the cohort itself keeps the source of its data', 'library(cohortBuilder)\ncoh <- cohort(set_source(as.tblist(read.csv("a.csv"))))\nfoo(coh)', [{ type: 'input-sources', criterion: '3@foo' }], {
			'3@foo': [{ id: '3@coh', types: [InputType.File, InputType.DerivedConstant], trace: InputTraceType.Alias }]
		});
		testQuery('a filter specification does not blur the trace', 'library(cohortBuilder)\ncoh <- cohort(set_source(as.tblist(read.csv("a.csv"))), filter("discrete", dataset = "d"))\nfoo(coh)', [{ type: 'input-sources', criterion: '3@foo' }], {
			'3@foo': [{ id: '3@coh', types: [InputType.File, InputType.DerivedConstant], trace: InputTraceType.Alias }]
		});
		testQuery('a bare filter() is dplyr\'s without cohortBuilder', 'coh <- filter(read.csv("a.csv"), x > 1)\nfoo(coh)', [{ type: 'input-sources', criterion: '2@foo' }], {
			/* dplyr's `filter` hands its data frame on, so the csv it was read from is still the source */
			'2@foo': [{ id: '2@coh', types: [InputType.File, InputType.Unknown, InputType.Constant, InputType.DerivedConstant], trace: InputTraceType.Alias }]
		}, ['dplyr']);
		testQuery('the shiny gui is a user entry point', 'library(shinyCohortBuilder)\nfoo(gui(coh))', [{ type: 'input-sources', criterion: '2@foo' }], {
			'2@foo': [{ id: '2@gui', types: [InputType.User], trace: InputTraceType.Unknown }]
		});
	});

	test(label('the criteria of a query do not change what the others of a recursion yield', ['name-normal', 'normal-definition', 'recursion'], ['other']), async() => {
		const analyzer = await new FlowrAnalyzerBuilder().setParser(parser).build();
		analyzer.addRequest(requestFromInput('f <- function(n) { x <- g(n); if(x > 1) y <- 2 else y <- n; y }\ng <- function(n) { z <- f(n - 1); if(z) runif(1) else readline() }\nprint(f(3))\nprint(g(4))'));
		const criteria = (await analyzer.dataflow()).graph.verticesOfType(VertexType.FunctionCall).map(([id]) => SlicingCriterion.fromId(id)).toArray();
		const sourcesOf = async(criterion: SlicingCriterion | SlicingCriterion[]) => (await analyzer.query([{ type: 'input-sources', criterion }]))['input-sources'].results;
		const [together, reversed] = [await sourcesOf(criteria), await sourcesOf(criteria.toReversed())];
		for(const criterion of criteria) {
			const alone = (await sourcesOf(criterion))[criterion];
			assert.deepStrictEqual(together[criterion], alone, criterion);
			assert.deepStrictEqual(reversed[criterion], alone, criterion);
		}
	});
}));
