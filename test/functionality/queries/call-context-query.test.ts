import type {
	CallContextQuery,
	CallContextQueryKindResult,
	CallContextQuerySubKindResult
} from '../../../src/queries/catalog/call-context-query/call-context-query-format';
import { assertQuery } from '../_helper/query';
import { label } from '../_helper/label';
import { executeQueries, type QueryResultsWithoutMeta } from '../../../src/queries/query';
import { CallTargets } from '../../../src/queries/catalog/call-context-query/identify-link-to-last-call-relation';
import { afterAll, describe, expect, test } from 'vitest';
import { withTreeSitter } from '../_helper/shell';
import { NodeId } from '../../../src/r-bridge/lang-4.x/ast/model/processing/node-id';
import { Identifier } from '../../../src/dataflow/environments/identifier';
import { cleanupSigTmpDirs, expFn, sigTmpDir, sigdbAnalyzer, ver, writeAndOpen } from '../_helper/sigdb';
import { SigDbBuilder } from '../../../src/project/sigdb/build';

/** simple query shortcut */
function q(callName: RegExp | string, c: Partial<CallContextQuery> = {}): CallContextQuery {
	return {
		type:     'call-context',
		kind:     'test-kind',
		subkind:  'test-subkind',
		callName: callName,
		...c
	};
}

function baseResult(kinds: CallContextQueryKindResult): QueryResultsWithoutMeta<CallContextQuery> {
	return {
		'call-context': {
			kinds
		}
	};
}

/** simple result shortcut */
function r(results: CallContextQuerySubKindResult[], kind = 'test-kind', subkind = 'test-subkind'): QueryResultsWithoutMeta<CallContextQuery> {
	return baseResult({
		[kind]: {
			subkinds: {
				[subkind]: results
			}
		}
	});
}

describe('Call Context Query', withTreeSitter(parser => {
	function testQuery(name: string, code: string, query: readonly CallContextQuery[], expected: QueryResultsWithoutMeta<CallContextQuery>) {
		assertQuery(label(name), parser, code, query, expected);
	}
	testQuery('No Call', '1', [q(/print/)], baseResult({}));
	testQuery('No Call (Symbol)', 'print', [q(/print/)], baseResult({}));
	testQuery('No Call (Symbol, Definition)', 'print <- 3', [q(/print/)], baseResult({}));
	testQuery('Unwanted Call', 'cat()', [q(/print/)], baseResult({}));
	testQuery('Quoted Call', 'quote(print())', [q(/print/)], baseResult({}));
	testQuery('Do call', 'do.call("print")', [q(/print/)], r([{ id: 1, name: 'print' }]));

	describe('Namespace filter', () => {
		testQuery('keeps only bar::foo', 'bar::foo()\nbaz::foo()', [q(/foo/, { callTargetNamespace: 'bar' })],
			r([{ id: 1, name: Identifier.make('foo', 'bar') }]));
		testQuery('no match for a different package', 'baz::foo()', [q(/foo/, { callTargetNamespace: 'bar' })], baseResult({}));

		describe('bare callee, resolved through the signature database', () => {
			afterAll(cleanupSigTmpDirs);

			test('a bare mutate() resolves to dplyr via the sigdb export index', async() => {
				const b = new SigDbBuilder();
				b.addPackage('dplyr', { latest: '1.1.0', downloads: 10 });
				b.addVersion('dplyr', '1.1.0', ver([expFn('mutate')]));
				const db = await writeAndOpen(sigTmpDir('call-context-sigdb-'), b.build({ date: '2026-05-23', generated: 0 }));

				const analyzer = await sigdbAnalyzer(parser, db);
				analyzer.addRequest('mutate(x)');

				const hit = await executeQueries({ analyzer }, [q(/mutate/, { callNameExact: true, callTargetNamespace: 'dplyr' })]);
				expect(hit['call-context'].kinds).toEqual({
					'test-kind': { subkinds: { 'test-subkind': [{ id: 3, name: 'mutate' }] } }
				});

				// the sigdb knows `mutate`, but not as an export of `tidyr`
				const miss = await executeQueries({ analyzer }, [q(/mutate/, { callNameExact: true, callTargetNamespace: 'tidyr' })]);
				expect(miss['call-context'].kinds).toEqual({});

				db.close();
			});
		});
	});
	describe('Local Targets', () => {
		testQuery('Happy Foo(t)', 'foo <- function(){}\nfoo()', [q(/foo/)], r([{ id: 7, name: 'foo' }]));
		testQuery('Happy Foo(t) (only local)', 'foo <- function(){}\nfoo()', [q(/foo/, { callTargets: CallTargets.OnlyLocal })], r([{ id: 7, calls: [4], name: 'foo' }]));
		testQuery('Happy Foo(t) (incl. local)', 'foo <- function(){}\nfoo()', [q(/foo/, { callTargets: CallTargets.MustIncludeLocal })], r([{ id: 7, calls: [4], name: 'foo' }]));
		testQuery('Happy Foo(t) (only global)', 'foo <- function(){}\nfoo()', [q(/foo/, { callTargets: CallTargets.OnlyGlobal })], baseResult({}));
		testQuery('Happy Foo(t) (incl. global)', 'foo <- function(){}\nfoo()', [q(/foo/, { callTargets: CallTargets.MustIncludeGlobal })], baseResult({}));
		testQuery('Happy Foo(t) (two local candidates)', 'if(x) { foo <- function(){} } else { foo <- function(){} }\nfoo()', [q(/foo/, { callTargets: CallTargets.OnlyLocal })], r([{ id: 21, calls: [16, 7], name: 'foo' }]));
		testQuery('Nested Calls', 'foo <- function() { bar <- function() {}; bar() }\nfoo()', [q(/bar/)], r([{ id: 10, name: 'bar' }]));
	});
	describe('Global Targets', () => {
		testQuery('Print calls', 'print(1)', [q(/print/)], r([{ id: 3, name: 'print' }]));
		testQuery('Non-Alph calls', 'x <- 2', [q(/<-/)], r([{ id: 2, name: '<-' }]));
		testQuery('Built-In calls', 'if(x) 3 else 2', [q(/if/)], r([{ id: 5, name: 'if' }]));
		testQuery('Multiple wanted Calls', 'print(1); print(2)', [q(/print/)], r([{ id: 3, name: 'print' }, { id: 7, name: 'print' }]));
		testQuery('Print calls (global)', 'print(1)', [q(/print/, { callTargets: CallTargets.OnlyGlobal })], r([{ id: 3, calls: [NodeId.toBuiltIn('print')], name: 'print' }]));
		testQuery('Higher-Order Calls', 'lapply(c(1,2,3),print)', [q(/print/)], r([{ id: 10, name: 'print' }]));
		testQuery('Reading non-built-ins', 'read_csv(x)', [q(/read_csv/, { callTargets: CallTargets.OnlyGlobal })], r([{ id: 3, calls: [], name: 'read_csv' }]));
		testQuery('Built-In in Argument', 'print(mean(x))', [q(/mean/, { callTargets: CallTargets.OnlyGlobal })], r([{ id: 4, calls: [NodeId.toBuiltIn('mean')], name: 'mean' }]));
		testQuery('Multiple Built-In in Argument', 'mean(y)\nprint(mean(x))', [q(/mean/, { callTargets: CallTargets.OnlyGlobal })], r([{ id: 3, calls: [NodeId.toBuiltIn('mean')], name: 'mean' }, { id: 8, calls: [NodeId.toBuiltIn('mean')], name: 'mean' }]));
		testQuery('Print calls (no default values)', 'print(1)\nfunction(foo={print(2)}) {}', [q(/print/, { ignoreParameterValues: true })], r([{ id: 3, name: 'print' }]));
		testQuery('Print calls (with default values)', 'print(1)\nfunction(foo={print(2)}) {}', [q(/print/, { ignoreParameterValues: false })], r([{ id: 3, name: 'print' }, { id: 10, name: 'print' }]));
	});
	describe('Package Targets', () => {
		testQuery('An unknown function has no known target', 'foo(1)', [q(/foo/, { callTargets: CallTargets.MustIncludeGlobal })], r([{ id: 3, calls: [NodeId.unknownGlobal], name: 'foo' }]));
	});
	describe('Mixed Targets', () => {
		const code = 'if(x) { print <- function() {} }\nprint()';
		testQuery('May be local or global', code, [q(/print/)], r([{ id: 12, name: 'print' }]));
		testQuery('May be local or global (only local)', code, [q(/print/, { callTargets: CallTargets.OnlyLocal })], baseResult({}));
		testQuery('May be local or global (incl. local)', code, [q(/print/, { callTargets: CallTargets.MustIncludeLocal })], r([{ id: 12, calls: [7, NodeId.toBuiltIn('print')], name: 'print' }]));
		testQuery('May be local or global (only global)', code, [q(/print/, { callTargets: CallTargets.OnlyGlobal })], baseResult({}));
		testQuery('May be local or global (incl. global)', code, [q(/print/, { callTargets: CallTargets.MustIncludeGlobal })], r([{ id: 12, calls: [7, NodeId.toBuiltIn('print')], name: 'print' }]));
	});
	describe('Linked Calls', () => {
		testQuery('Link to Plot', 'plot(x)\nplot(x)\npoints(y)', [q(/points/, { linkTo: { type: 'link-to-last-call', callName: /plot/ } })], r([{ id: 11, linkedIds: [7], name: 'points' }]));
		testQuery('Link to Self', 'plot(x)\nplot(y)', [q(/plot/, { linkTo: { type: 'link-to-last-call', callName: /plot/ } })], r([{ id: 3, linkedIds: [], name: 'plot' }, { id: 7, linkedIds: [3], name: 'plot' }]));
		testQuery('Link to Meet', 'if(k) { plot(a) } else { plot(x) }\npoints(y)', [q(/points/, { linkTo: { type: 'link-to-last-call', callName: /plot/ } })], r([{ id: 19, linkedIds: [13, 6], name: 'points' }]));
		testQuery('Link to Loop Closure', 'for(i in v) { points(a); plots(b) }', [q(/points/, { linkTo: { type: 'link-to-last-call', callName: /plot/ } })], r([{ id: 7, linkedIds: [11], name: 'points' }]));
		testQuery('Link to last FN Call', 'f <- function() plot()\nf()\npoints()', [q(/points/, { linkTo: { type: 'link-to-last-call', callName: /plot/ } })], r([{ id: 9, linkedIds: [2], name: 'points' }]));
	});
	describe('Aliases', () => {
		testQuery('Alias without inclusion', 'foo <- print\nfoo()', [q(/print/)], baseResult({}));
		testQuery('No alias with inclusion', 'foo <- print\nprint()', [q(/print/, { includeAliases: true })], r([{ aliasRoots: [NodeId.toBuiltIn('print')], id: 4, name: 'print' }]));
		testQuery('Alias with inclusion', 'foo <- print\nfoo()', [q(/print/, { includeAliases: true })], r([{ id: 4, aliasRoots: [1], name: 'foo' }]));
		testQuery('Alias with inclusion and explicit', 'foo <- print\nfoo()', [q(/print/, { includeAliases: true }), q(/foo/)], r([{ id: 4, aliasRoots: [1], name: 'foo' }, { id: 4, name: 'foo' }]));
		testQuery('String alias with inclusion', 'foo <- get("print")\nfoo()', [q(/print/, { includeAliases: true })], r([{ id: 7, aliasRoots: ['4-get-name'], name: 'foo' }]));
		testQuery('Two level alias', 'foo <- print\nbar <- foo\nbar()', [q(/print/, { includeAliases: true })], r([{ id: 7, aliasRoots: [1], name: 'bar' }]));
		testQuery('Multi level alias with intermediate is not the rebound name', 'print <- gar\nfoo <- print\nbar <- foo\nbar()', [q(/print/, { includeAliases: true })], baseResult({}));
		testQuery('Multi level alias with intermediate is not the binding', 'print <- gar\nfoo <- print\nbar <- foo\nbar()', [q(/foo/, { includeAliases: true })], baseResult({}));
		testQuery('Multi level alias with intermediate is what the names hold', 'print <- gar\nfoo <- print\nbar <- foo\nbar()', [q(/gar/, { includeAliases: true })], r([{ id: 10, aliasRoots: [1], name: 'bar' }]));
		testQuery('Alias of a function of the code', 'foo <- function() 1\nbar <- foo\nbar()', [q(/foo/, { includeAliases: true })], r([{ id: 9, aliasRoots: [6], name: 'bar' }]));
		testQuery('No alias walk without a function used as a value', 'print(1)\nfoo <- 3', [q(/print/, { includeAliases: true })], r([{ id: 3, aliasRoots: [NodeId.toBuiltIn('print')], name: 'print' }]));
		testQuery('Multiple aliases', 'foo <- print\nbar <- print\nfoo()\nbar()', [q(/print/, { includeAliases: true })], r([{ id: 7, aliasRoots: [1], name: 'foo' }, { id: 9, aliasRoots: [4], name: 'bar' }]));
		testQuery('Multiple potential aliases', 'if(u) foo <- print else foo <- print\nfoo()', [q(/print/, { includeAliases: true })], r([{ id: 11, aliasRoots: [2, 6], name: 'foo' }]));
		testQuery('Alias by return', 'f <- function() print\nx <- f()\nx()', [q(/print/, { includeAliases: true })], r([{ id: 10, aliasRoots: [1], name: 'x' }]));
		testQuery('Alias by side effect', 'f <- function() x <<- print\nf()\nx()', [q(/print/, { includeAliases: true })], r([{ id: 10, aliasRoots: [2], name: 'x' }]));
		testQuery('Alias by parameter', 'f <- function(p) { p() }\nf(print)', [q(/print/, { includeAliases: true })], r([{ id: 6, aliasRoots: [11], name: 'p' }]));
		testQuery('Alias another function', 'f <- bar\nf()', [q(/print/, { includeAliases: true })], baseResult({}));
		testQuery('Only partial aliases', 'f <- bar\nf()\ng <- print\ng()', [q(/print/, { includeAliases: true }), q(/bar/)], r([{ id: 9, aliasRoots: [6], name: 'g' }]));
		testQuery('No alias through a handed function', 'stat_summary(fun = print)', [q(/print/, { includeAliases: true })], baseResult({}));
		testQuery('No alias through the body of an anonymous function', 'lapply(x, function(y) print(y))', [q(/print/, { includeAliases: true })], r([{ id: 8, aliasRoots: [NodeId.toBuiltIn('print')], name: 'print' }]));
		testQuery('No alias through a call drawing into a plot', 'plot(1)\nlines(2)', [q(/plot/, { includeAliases: true })], r([{ id: 3, aliasRoots: [NodeId.toBuiltIn('plot')], name: 'plot' }]));
		testQuery('No alias through the arguments of a call', 'd <- read.csv("a")\nnames(d) <- y', [q(/read.csv/, { includeAliases: true })], r([{ id: 4, aliasRoots: [NodeId.toBuiltIn('read.csv')], name: 'read.csv' }]));
		testQuery('No alias through the package providing a function', 'library(dplyr)\nfilter(d, x)', [q(/library/, { includeAliases: true })], r([{ id: 3, aliasRoots: [NodeId.toBuiltIn('library')], name: 'library' }]));
		testQuery('No alias through a pipe continued', 'library(dplyr)\nd %>% ungroup() %>% filter(x)', [q(/ungroup/, { includeAliases: true })], r([{ id: 9, aliasRoots: [NodeId.toBuiltIn('ungroup')], name: 'ungroup' }]));
		testQuery('Alias computed by an expression', 'm <- list(r = print)\nm$r()', [q(/print/, { includeAliases: true })], r([{ id: 11, aliasRoots: [3], name: 'unnamed-fc-11' }]));
	});
	describe('Multiple Kinds', () => {
		testQuery('Multiple Kinds', 'print(1); foo(2)', [q(/print/, { kind: 'print-kind' }), q(/foo/, { kind: 'foo-kind' })], baseResult({
			'print-kind': { subkinds: { 'test-subkind': [{ id: 3, name: 'print' }] } },
			'foo-kind':   { subkinds: { 'test-subkind': [{ id: 7, name: 'foo' }] } }
		}));
	});
	describe('Multiple Sub-Kinds', () => {
		testQuery('Multiple Sub-Kinds', 'print(1); foo(2)', [q(/print/, { subkind: 'print-subkind' }), q(/foo/, { subkind: 'foo-subkind' })], baseResult({
			'test-kind': {
				subkinds: {
					'print-subkind': [{ id: 3, name: 'print' }],
					'foo-subkind':   [{ id: 7, name: 'foo' }]
				}
			}
		}));
	});
	describe('Exact Names', () => {
		testQuery('Contained Match (expl undefined)', 'foo()', [q(/o/, {})], r([{ id: 1, name: 'foo' }]));
		testQuery('Contained Match (expl. false)', 'foo()', [q(/o/, { callNameExact: false })], r([{ id: 1, name: 'foo' }]));
		testQuery('No Contained Match', 'foo()', [q(/o/, { callNameExact: true })], baseResult({}));
	});
	describe('Without Regex', () => {
		testQuery('Print calls', 'print(1)', [q('pr')], r([{ id: 3, name: 'print' }]));
		testQuery('With compaction optimization', 'print(1)', new Array(10000).fill(q('print')), r([{ id: 3, name: 'print' }]));
	});
}));
