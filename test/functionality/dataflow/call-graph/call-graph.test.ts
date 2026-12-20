import { describe, assert, test } from 'vitest';
import { assertDataflow, assumeLoadedPackages, withTreeSitter } from '../../_helper/shell';
import { label, decorateLabelContext } from '../../_helper/label';
import { emptyGraph } from '../../../../src/dataflow/graph/dataflowgraph-builder';
import { argumentInCall, defaultEnv } from '../../_helper/dataflow/environment-builder';
import { ExitPointType } from '../../../../src/dataflow/info';
import {
	UnnamedFunctionCallPrefix
} from '../../../../src/dataflow/internal/process/functions/call/unnamed-call-handling';
import { NodeId } from '../../../../src/r-bridge/lang-4.x/ast/model/processing/node-id';
import { BuiltInProcName } from '../../../../src/dataflow/environments/built-in-proc-name';
import { SlicingCriterion } from '../../../../src/slicing/criterion/parse';
import { SourceRange } from '../../../../src/util/range';
import { analyze } from '../../_helper/analyzer';

assumeLoadedPackages('R6');

/** the call graph of both fibonacci definitions, up to how they recurse */
function fibGraph() {
	return emptyGraph()
		.call('1@<-', '<-', [argumentInCall('1@fib'), argumentInCall('1@function')], { onlyBuiltIn: true, omitArgs: true })
		.calls('1@<-', NodeId.toBuiltIn('function')).calls('1@<-', NodeId.mapBuiltInProc(BuiltInProcName.Assignment))
		.call('7@fib', 'fib', [argumentInCall('7@5')], { omitArgs: true })
		.calls('7@fib', '1@function')
		.call(32, '{', [argumentInCall(31)], { omitArgs: true, onlyBuiltIn: true })
		.calls(32, [NodeId.mapBuiltInProc(BuiltInProcName.ExpressionList), 15, 31])
		.defineFunction('1@function', [{ nodeId: 13, type: ExitPointType.Return, cds: [{ id: 15, when: true }] }, { nodeId: 31, type: ExitPointType.Return, cds: [{ id: 15, when: false }] }], {
			entryPoint:  '2@if',
			graph:       new Set([1, 5, 6, 7, 11, 13, 14, 15, 18, 19, 20, 22, 24, 25, 26, 28, 29, 31, 32]),
			environment: defaultEnv().pushEnv().defineParameter('n', '1@n', '1@n')
		}, { readParams: [[1, true]] })
		.calls('1@function', ['3@return', '5@return', 7, 14, 15, 20, 22, 26, 28, 29, 32])
		.call('2@if', 'if', [argumentInCall(7), argumentInCall('2@return'), argumentInCall('5@return')], { onlyBuiltIn: true, omitArgs: true })
		.calls('2@if', NodeId.mapBuiltInProc(BuiltInProcName.IfThenElse)).calls('2@if', 14).calls('2@if', 7)
		.call(14, '{', [argumentInCall(13)], { omitArgs: true, onlyBuiltIn: true, cds: [{ id: 15, when: true }] })
		.calls(14, NodeId.mapBuiltInProc(BuiltInProcName.ExpressionList)).calls(14, 13)
		.call('3@return', 'return', [argumentInCall('3@return')], { onlyBuiltIn: true, omitArgs: true, origin: [BuiltInProcName.Return], cds: [{ id: 15, when: true }] })
		.calls('3@return', NodeId.mapBuiltInProc(BuiltInProcName.Return))
		.call(7, '<=', [argumentInCall('1@n'), argumentInCall('1@1')], { onlyBuiltIn: true, omitArgs: true })
		.calls(7, NodeId.mapBuiltInProc(BuiltInProcName.Default))
		.call('5@return', 'return', [argumentInCall('5@return')], { onlyBuiltIn: true, omitArgs: true, origin: [BuiltInProcName.Return], cds: [{ id: 15, when: false }] })
		.calls('5@return', NodeId.mapBuiltInProc(BuiltInProcName.Return)).calls('5@return', '5@+');
}

describe('Call Graph Generation', withTreeSitter(ts => {
	assertDataflow(label('sample calls', ['function-calls', 'function-definitions', 'resolution', 'resolve-arguments', 'built-in']),
		ts,
		`foo <- function(x) {
			return(x + 1)
		}
		bar <- function(y) {
			return(foo(y) * 2)
		}
		u <- bar(3)
		`,
		emptyGraph()
			.call('1@<-', '<-', [argumentInCall('1@foo'), argumentInCall('1@function')], { onlyBuiltIn: true, omitArgs: true })
			.calls('1@<-', NodeId.toBuiltIn('function')).calls('1@<-', NodeId.mapBuiltInProc(BuiltInProcName.Assignment))
			.call('4@<-', '<-', [argumentInCall('4@bar'), argumentInCall('4@function')], { onlyBuiltIn: true, omitArgs: true })
			.calls('4@<-', NodeId.toBuiltIn('function')).calls('4@<-', NodeId.mapBuiltInProc(BuiltInProcName.Assignment))
			.call('7@<-', '<-', [argumentInCall('7@u'), argumentInCall('7@bar')], { onlyBuiltIn: true, omitArgs: true })
			.calls('7@<-', NodeId.mapBuiltInProc(BuiltInProcName.Assignment)).calls('7@<-', '7@bar')
			.call('7@bar', 'bar', [argumentInCall('7@3')], { omitArgs: true })
			.calls('7@bar', '4@function')
			.call(11, '{', [argumentInCall('1@10')], { omitArgs: true, onlyBuiltIn: true })
			.call(28, '{', [argumentInCall('4@27')], { omitArgs: true, onlyBuiltIn: true })
			.defineFunction('4@function', [{ nodeId: 27, cds: undefined, type: ExitPointType.Return }], {
				entryPoint:  '5@return',
				graph:       new Set([15, 21, 23, 24, 25, 27, 28]),
				environment: defaultEnv().pushEnv().defineParameter('y', '4@y', '4@y')
			}, { readParams: [[15, true]] })
			.calls('4@function', [28, '5@return', 23, 25])
			.calls(28, [27, NodeId.mapBuiltInProc(BuiltInProcName.ExpressionList)])
			.defineFunction('1@function', [{ nodeId: 10, cds: undefined, type: ExitPointType.Return }], {
				entryPoint:  '2@return',
				graph:       new Set([1, 6, 7, 8, 10, 11]),
				environment: defaultEnv().pushEnv().defineParameter('x', '1@x', '1@x')
			}, { readParams: [[1, true]] })
			.call('2@return', 'return', [argumentInCall('2@return')], { onlyBuiltIn: true, omitArgs: true, origin: [BuiltInProcName.Return] })
			.calls('2@return', NodeId.mapBuiltInProc(BuiltInProcName.Return)).calls('2@return', '2@+')
			.call('2@+', '+', [argumentInCall('2@x'), argumentInCall('2@1')], { onlyBuiltIn: true, omitArgs: true })
			.calls('2@+', NodeId.mapBuiltInProc(BuiltInProcName.Default))
			.call('5@return', 'return', [argumentInCall('5@return')], { onlyBuiltIn: true, omitArgs: true, origin: [BuiltInProcName.Return] })
			.calls('1@function', [8, 11, '2@return'])
			.calls(11, [10, NodeId.mapBuiltInProc(BuiltInProcName.ExpressionList)])
			.calls('5@return', NodeId.mapBuiltInProc(BuiltInProcName.Return)).calls('5@return', '5@*')
			.call('5@*', '*', [argumentInCall('5@foo'), argumentInCall('5@2')], { onlyBuiltIn: true, omitArgs: true })
			.calls('5@*', NodeId.mapBuiltInProc(BuiltInProcName.Default)).calls('5@*', '5@foo')
			.call('5@foo', 'foo', [argumentInCall('5@y')], { omitArgs: true })
			.calls('5@foo', '1@function'),
		{ context: 'call-graph', resolveIdsAsCriterion: true }
	);
	assertDataflow(label('recursion', ['function-calls', 'function-definitions', 'recursion']),
		ts,
		`fib <- function(n) {
			if (n <= 1) {
				return(n)
			}
			return(fib(n - 1) + fib(n - 2))
		}
		fib(5)
		`,
		fibGraph()
			.call('5@+', '+', [argumentInCall('5@fib'), argumentInCall(28)], { onlyBuiltIn: true, omitArgs: true, cds: [{ id: 15, when: false }] })
			.calls('5@+', NodeId.mapBuiltInProc(BuiltInProcName.Default)).calls('5@+', 22)
			.call(22, 'fib', [argumentInCall(24)], { omitArgs: true, cds: [{ id: 15, when: false }] })
			.calls(22, '1@function').calls(22, 31)
			.call(28, 'fib', [argumentInCall(26)], { omitArgs: true, cds: [{ id: 15, when: false }] })
			.calls(28, '1@function').calls(28, 31)
			.call(20, '-', [argumentInCall('1@n'), argumentInCall('1@1')], { onlyBuiltIn: true, omitArgs: true, cds: [{ id: 22, when: true, byPromise: true }, { id: 15, when: false }] })
			.calls(20, NodeId.mapBuiltInProc(BuiltInProcName.Default))
			.call(26, '-', [argumentInCall('1@n'), argumentInCall('1@2')], { onlyBuiltIn: true, omitArgs: true, cds: [{ id: 28, when: true, byPromise: true }, { id: 15, when: false }] })
			.calls(26, NodeId.mapBuiltInProc(BuiltInProcName.Default)),
		{ context: 'call-graph', resolveIdsAsCriterion: true }
	);

	assertDataflow(label('with alias chain', ['function-calls', 'function-definitions', 'resolution', 'resolve-arguments']),
		ts,
		`increment <- function(a) {
				return(a + 1)
			}
			add <- increment
			foo <- add
			bar <- foo
			u <- bar(4)
			`,
		emptyGraph()
			.calls('7@bar', '1@function'),
		{ context: 'call-graph', resolveIdsAsCriterion: true, expectIsSubgraph: true }
	);

	assertDataflow(label('with alias in nest', ['function-calls', 'function-definitions', 'resolution', 'resolve-arguments']),
		ts,
		`increment <- function(a) {
				return(a + 1)
			}
			add <- function(b) {
				inc <- increment
				return(inc(b) + 2)
			}
			u <- add(4)
			`,
		emptyGraph()
			.calls('6@inc', '1@function')
			.calls('1@function', '2@return')
			.calls('8@<-', NodeId.mapBuiltInProc(BuiltInProcName.Assignment))
			.calls('8@<-', '8@add'),
		{ context: 'call-graph', resolveIdsAsCriterion: true, expectIsSubgraph: true }
	);

	assertDataflow(label('higher-order fn', ['function-calls', 'function-definitions', 'resolution', 'resolve-arguments']),
		ts,
		`f <- function(g, x) {
				return(g(x) + 1)
			}
			increment <- function(a) {
				return(a + 1)
			}
			u <- f(increment, 5)
			`,
		emptyGraph()
			.calls('2@g', '4@function'),
		{ context: 'call-graph', resolveIdsAsCriterion: true, expectIsSubgraph: true }
	);

	for(const { name, code, call } of [
		{ name: 'Map',                          code: 'myHelper <- function(a, b) { a + b }\nresult <- Map(myHelper, 1:3, 4:6)',                          call: '2@myHelper' },
		{ name: 'Filter',                       code: 'pred <- function(x) { x > 0 }\nresult <- Filter(pred, 1:3)',                                 call: '2@pred' },
		{ name: 'Reduce',                       code: 'red <- function(a, b) { a + b }\nresult <- Reduce(red, 1:3)',                                 call: '2@red' },
		{ name: 'sapply with a string name',    code: 'myFn <- function(x) { x + 1 }\nresult <- sapply(1:3, "myFn")',                               call: '2@"myFn"' },
		{ name: 'Vectorize wraps a target',     code: 'myScalarFn <- function(x, y) { if(x > y) x else y }\nvecFn <- Vectorize(myScalarFn)\nvecFn(1:3, 3:1)', call: '2@myScalarFn' }
	]) {
		assertDataflow(label(`higher-order builtin: ${name}`, ['function-calls', 'function-definitions', 'resolution', 'resolve-arguments', 'built-in']),
			ts, code, emptyGraph().calls(call, '1@function'),
			{ context: 'call-graph', resolveIdsAsCriterion: true, expectIsSubgraph: true }
		);
	}

	assertDataflow(label('get resolves a name aliased to a constant string', ['function-calls', 'function-definitions', 'resolution', 'resolve-arguments', 'built-in']),
		ts,
		`handler_foo <- function(a) { a + 1 }
nm <- "handler_foo"
fn <- get(nm)
fn(5)`,
		emptyGraph()
			.calls('4@fn', '1@function'),
		{ context: 'call-graph', resolveIdsAsCriterion: true, expectIsSubgraph: true }
	);

	assertDataflow(label('get resolves a name built from constants', ['function-calls', 'function-definitions', 'resolution', 'resolve-arguments', 'built-in']),
		ts,
		'handler_foo <- function(a) { a + 1 }\nfn <- get(paste0("handler_", "foo"))\nfn(5)',
		emptyGraph()
			.calls('3@fn', '1@function'),
		{ context: 'call-graph', resolveIdsAsCriterion: true, expectIsSubgraph: true }
	);

	assertDataflow(label('unresolved get is reached-but-unknown, not dropped', ['function-calls', 'resolution', 'built-in']),
		ts,
		'nm <- 5\nget(nm)',
		emptyGraph()
			.markIdForUnknownSideEffects('2@get'),
		{ resolveIdsAsCriterion: true, expectIsSubgraph: true }
	);

	assertDataflow(label('unresolved do.call target is reached-but-unknown, not dropped', ['function-calls', 'resolve-arguments', 'built-in']),
		ts,
		'f <- function(x) do.call(paste0("h_", x), list(5))',
		emptyGraph()
			.markIdForUnknownSideEffects('1@do.call'),
		{ resolveIdsAsCriterion: true, expectIsSubgraph: true }
	);

	assertDataflow(label('dispatch on an opaque object is reached-but-unknown, not dropped', ['function-calls', 'built-in', 'named-arguments']),
		ts,
		'f <- function(obj) obj$method(5)',
		emptyGraph()
			.markIdForUnknownSideEffects('1@obj$method'),
		{ resolveIdsAsCriterion: true, expectIsSubgraph: true }
	);

	assertDataflow(label('ping-pong-rec', ['function-calls', 'function-definitions', 'resolution', 'resolve-arguments', 'recursion']),
		ts,
		`a <- function(n) {
				if (n <= 0) {
					return(0)
				}
				return(b(n - 1) + 1)
		    }
		 	b <- function(n) {
				if (n <= 0) {
					return(0)
				}
				return(a(n - 1) + 1)
			}
			u <- a(5)
			`,
		emptyGraph()
			.calls('11@a', '1@function')
			.calls('5@b', '7@function'),
		{ context: 'call-graph', resolveIdsAsCriterion: true, expectIsSubgraph: true }
	);

	assertDataflow(label('call graph with scoped alias', ['function-calls', 'function-definitions', 'resolution', 'resolve-arguments', 'recursion']),
		ts,
		`g <- eval
f <- function(x) { g(x) }
f(1)`,
		emptyGraph()
			.calls('2@g', NodeId.toBuiltIn('eval')),
		{ context: 'call-graph', resolveIdsAsCriterion: true, expectIsSubgraph: true }
	);

	assertDataflow(label('call graph with scoped, unknown, alias', ['function-calls', 'function-definitions', 'resolution', 'resolve-arguments']),
		ts,
		`g <- rofl
f <- function(x) { g(x) }
f(1)`,
		emptyGraph()
			.calls('2@g', '1@rofl'),
		{ context: 'call-graph', resolveIdsAsCriterion: true, expectIsSubgraph: true }
	);

	assertDataflow(label('correctly track assignments', ['function-calls', 'function-definitions', 'resolution', 'resolve-arguments']),
		ts,
		'f <- function() {\n x <- 2; 3 }',
		emptyGraph()
			.calls('1@function', '2@<-'),
		{ context: 'call-graph', resolveIdsAsCriterion: true, expectIsSubgraph: true }
	);

	assertDataflow(label('Handle finally in tryCatch', ['exceptions-and-errors', 'function-calls', 'function-definitions', 'resolution', 'resolve-arguments']),
		ts,
		'f = function() { tryCatch({ 1 }, finally=function() { x <- 2 }) }',
		emptyGraph()
			.calls('1@tryCatch', '1@<-'),
		{ context: 'call-graph', resolveIdsAsCriterion: true, expectIsSubgraph: true }
	);

	assertDataflow(label('Handle S3', ['function-calls', 'oop-s3']),
		ts, `
f.default <- function(x) {
    length(x)
}
f <- function(x) {
    UseMethod("f")
}
f.numeric <- function(x) {
	sum(x)
}`,
		emptyGraph()
			.calls('6@"f"', '2@function')
			.calls('6@"f"', '8@function'),
		{ context: 'call-graph', resolveIdsAsCriterion: true, expectIsSubgraph: true }
	);

	assertDataflow(label('Recursion with Recall', ['anonymous-bindings']),
		ts,
		`f <- function() {
				Recall()
			}
			`,
		emptyGraph()
			.calls('2@Recall', '1@function'),
		{ context: 'call-graph', resolveIdsAsCriterion: true, expectIsSubgraph: true }
	);

	assertDataflow(label('fibonacci with recall', ['anonymous-bindings', 'function-calls', 'function-definitions', 'recursion']),
		ts,
		`fib <- function(n) {
			if (n <= 2) {
				return(n)
			}
			return(Recall(n - 1) + Recall(n - 2))
		}
		fib(5)
		`,
		fibGraph()
			.call('5@+', '+', [argumentInCall('5@Recall'), argumentInCall(28)], { onlyBuiltIn: true, omitArgs: true, cds: [{ id: 15, when: false }] })
			.calls('5@+', NodeId.mapBuiltInProc(BuiltInProcName.Default)).calls('5@+', 22)
			.call(22, UnnamedFunctionCallPrefix + '22-Recall', [argumentInCall(24)], { omitArgs: true, cds: [{ id: 15, when: false }], origin: [BuiltInProcName.Recall] })
			.calls(22, '1@function').calls(22, 31).calls(22, NodeId.toBuiltIn('Recall'))
			.call(28, UnnamedFunctionCallPrefix + '28-Recall', [argumentInCall(26)], { omitArgs: true, cds: [{ id: 15, when: false }], origin: [BuiltInProcName.Recall] })
			.calls(28, '1@function').calls(28, 31).calls(28, NodeId.toBuiltIn('Recall'))
			.call(20, '-', [argumentInCall('1@n'), argumentInCall('1@1')], { onlyBuiltIn: true, omitArgs: true, cds: [{ id: 15, when: false }] })
			.calls(20, NodeId.mapBuiltInProc(BuiltInProcName.Default))
			.call(26, '-', [argumentInCall('1@n'), argumentInCall('1@2')], { onlyBuiltIn: true, omitArgs: true, cds: [{ id: 15, when: false }] })
			.calls(26, NodeId.mapBuiltInProc(BuiltInProcName.Default)),
		{ context: 'call-graph', resolveIdsAsCriterion: true }
	);

	for(const { name, code, call } of [
		{ name: 'via $',                code: 'handler_foo <- function(x) x * 2\ndispatch <- list(foo = handler_foo)\ndispatch$foo(5)',          call: '3@dispatch$foo' },
		{ name: 'via [[',               code: 'handler_foo <- function(x) x * 2\ndispatch <- list(foo = handler_foo)\ndispatch[["foo"]](5)',      call: '3@dispatch[["foo"]]' },
		{ name: 'inline function',      code: 'dispatch <- list(foo = function(x) x * 2)\ndispatch$foo(5)',                                        call: '2@dispatch$foo' },
		{ name: 'through an alias',     code: 'handler_foo <- function(x) x * 2\ndispatch <- list(foo = handler_foo)\nd <- dispatch\nd$foo(5)',    call: '4@d$foo' }
	]) {
		assertDataflow(label(`list dispatch table ${name}`, ['function-calls', 'function-definitions', 'resolution', 'resolve-arguments']),
			ts, code, emptyGraph().calls(call, '1@function'),
			{ context: 'call-graph', resolveIdsAsCriterion: true, expectIsSubgraph: true }
		);
	}

	for(const { name, code, call } of [
		{ name: 'R6Class',     code: 'Cls <- R6Class("C", public = list(greet = function() 5))\ng <- Cls$new()\ng$greet()',    call: '3@g$greet' },
		{ name: 'R6 via [[',   code: 'Cls <- R6Class("C", public = list(greet = function() 5))\ng <- Cls[["new"]]()\ng$greet()', call: '3@g$greet' },
		{ name: 'setRefClass', code: 'Cls <- setRefClass("C", methods = list(greet = function() 5))\ng <- Cls$new()\ng$greet()', call: '3@g$greet' }
	]) {
		assertDataflow(label(`class dispatch ${name}`, ['function-calls', 'function-definitions', 'resolution', 'resolve-arguments', 'built-in']),
			ts, code, emptyGraph().calls(call, '1@function'),
			{ context: 'call-graph', resolveIdsAsCriterion: true, expectIsSubgraph: true }
		);
	}

	for(const { name, code, edge } of [
		{ name: 'ignores non-function entries', code: 'handler_foo <- function(x) x * 2\ndispatch <- list(foo = handler_foo, n = 5)\ndispatch$n(5)',    edge: ['3@dispatch$n', '1@function'] as [NodeId, NodeId] },
		{ name: 'drops a stale target on reassignment', code: 'handler_foo <- function(x) x * 2\ndispatch <- list(foo = handler_foo)\ndispatch <- 5\ndispatch$foo(5)', edge: ['4@dispatch$foo', '1@function'] as [NodeId, NodeId] }
	]) {
		assertDataflow(label(`list dispatch table ${name}`, ['function-calls', 'function-definitions', 'resolution', 'resolve-arguments']),
			ts, code, emptyGraph(),
			{ context: 'call-graph', resolveIdsAsCriterion: true, expectIsSubgraph: true, mustNotHaveEdges: [edge] }
		);
	}

	/* a call forces a named argument by reading what it evaluates to, which is no function the call itself runs */
	for(const { name, code, edge } of [
		{ name: 'a call defined later',  code: 'f <- function(call) ab("x", call = call)\nab <- function(msg, call) { force(call); stop(msg) }\ng <- function() 1\nf(g)', edge: ['1@ab', '3@function'] as [NodeId, NodeId] },
		{ name: 'an unknown call',       code: 'h <- function(x) 1\nk <- function(f) unknownFn(callback = f)\nk(h)',                                              edge: ['2@unknownFn', '1@function'] as [NodeId, NodeId] }
	]) {
		assertDataflow(label(`a named argument is not called by ${name}`, ['function-calls', 'function-definitions', 'named-arguments', 'resolve-arguments']),
			ts, code, emptyGraph(),
			{ context: 'call-graph', resolveIdsAsCriterion: true, expectIsSubgraph: true, mustNotHaveEdges: [edge] }
		);
	}

	/* every call enters the shared helpers under its own context, which used to make the call graph quadratic in the calls */
	test(decorateLabelContext(label('many calls through shared helpers', ['function-calls', 'function-definitions', 'closures']), ['dataflow']), async() => {
		const n = 150;
		const lines = [
			'`%||%` <- function(x, y) if (is.null(x)) y else x',
			'state <- new.env()',
			'peek <- function(name, default = NULL) state[[name]] %||% default',
			'check <- function(x, arg = "x", call = NULL) { if (!is.function(x)) stop(arg, call = call); x }'
		];
		for(let i = 0; i < n; i++) {
			lines.push(`f${i} <- function(x = NULL, fn = NULL) { h <- peek("h${i}", fn) %||% x; check(h, call = f${(i + 1) % n}); h(f${(i + 7) % n}) }`);
		}
		for(let i = 0; i < n; i++) {
			lines.push(`f${i}(function(g) g, fn = f${(i + 3) % n})`);
		}
		const analyzer = await analyze(ts, lines.join('\n'));
		const { idMap } = await analyzer.normalize();
		const graph = await analyzer.callGraph();
		const callAt = (line: number) => SlicingCriterion.parse(`${line}@f${line - 5 - n}`, idMap);
		const definitionAt = (line: number) => SlicingCriterion.parse(`${line}@function`, idMap);
		for(const i of [0, 1, n - 1]) {
			const targets = new Set(graph.edgesFrom(callAt(5 + n + i)).keys());
			assert.isTrue(targets.has(definitionAt(5 + i)), `f${i} calls its definition`);
		}
	});

	test(decorateLabelContext(label('domains:hof a closure handed to lapply is reachable', ['name-normal', 'function-calls']), ['dataflow']), async() => {
		const analyzer = await analyze(ts, 'adder <- function(n) function(x) x + n\nadd1 <- adder(1)\nr <- Reduce(`+`, lapply(1:3, add1))\nprint(r)');
		const { idMap } = await analyzer.normalize();
		const unreachable = new Set((await analyzer.query({ type: 'call-graph', reportUnreachable: true })).unreachable);
		assert.isFalse(unreachable.has(SlicingCriterion.parse('1:22', idMap)), 'inner function');
	});

	/* after `assign(nm, v)` any later call may run a method we cannot see, so the calls read each other for their order, which says nothing of what they call */
	describe('an earlier call is not where a later one has its function from', () => {
		async function calledBy(code: string, criterion: SlicingCriterion): Promise<readonly NodeId[]> {
			const analyzer = await analyze(ts, code);
			const { idMap } = await analyzer.normalize();
			return (await analyzer.callGraph()).edgesFrom(SlicingCriterion.parse(criterion, idMap)).keys().toArray().filter(id => !NodeId.isBuiltIn(id)).map(id => `${SourceRange.getStartLine(idMap.get(id)?.location)}@${NodeId.recoverName(id, idMap)}`);
		}
		const Program = 'start <- function(x) "s"\nassign(nm, v)\nfs <- c(start, y)\nlength(y)\nflag <- function(x) length(x) == 1\nflag(y)\nis.na(y)\nstart(y)';
		test.each([
			['4@length', []], ['5@length', []], ['7@is.na', []], ['5@==', ['5@length']], ['6@flag', ['5@function', '5@==']], ['8@start', ['1@function']]
		] as const)('%s', async(call, expected) => {
			assert.sameMembers([...await calledBy(Program, call)], [...expected]);
		});
	});
}));