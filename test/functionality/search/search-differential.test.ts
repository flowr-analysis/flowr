import { assert, beforeAll, describe, test } from 'vitest';
import { withTreeSitter } from '../_helper/shell';
import { analyze } from '../_helper/analyzer';
import type { FlowrAnalyzer } from '../../../src/project/flowr-analyzer';
import { FlowrInlineTextFile } from '../../../src/project/context/flowr-file';
import { type FlowrSearch, type FlowrSearchLike, Q } from '../../../src/search/flowr-search-builder';
import { type FlowrSearchElement, FlowrSearchElements, type FlowrSearchGetFilter } from '../../../src/search/flowr-search';
import { F, FlowrFilter, type FlowrFilterCombinator, type FlowrFilterExpression, prepareFilter } from '../../../src/search/flowr-search-filters';
import { NodeId } from '../../../src/r-bridge/lang-4.x/ast/model/processing/node-id';
import type { ParentInformation, RNodeWithParent } from '../../../src/r-bridge/lang-4.x/ast/model/processing/decorate';
import { RNode } from '../../../src/r-bridge/lang-4.x/ast/model/model';
import { VertexType } from '../../../src/dataflow/graph/vertex';
import { RType } from '../../../src/r-bridge/lang-4.x/ast/model/type';
import { RoleInParent } from '../../../src/r-bridge/lang-4.x/ast/model/processing/role';
import { BuiltInProcName } from '../../../src/dataflow/environments/built-in-proc-name';
import { CallProp, SemanticCallTag } from '../../../src/dataflow/environments/built-in-props';
import { SourceRange } from '../../../src/util/range';
import { Enrichment, enrichmentContent } from '../../../src/search/search-executor/search-enrichers';
import { FlowrConfig } from '../../../src/config';
import { flowrSearchToAscii } from '../../../src/search/flowr-search-printer';

/** a small deterministic generator, so that a failure can be reproduced */
function randomSource(seed: number): (bound: number) => number {
	return bound => {
		seed = (seed * 1103515245 + 12345) % 2147483648;
		return Math.floor(seed / 65536) % bound;
	};
}

const Leaves: readonly (() => FlowrFilterCombinator)[] = [
	...[RType.Symbol, RType.String, RType.Number, RType.FunctionCall, RType.BinaryOp, RType.Argument, RType.FunctionDefinition, RType.ExpressionList].map(t => () => F.is(t)),
	...[VertexType.FunctionCall, VertexType.Use, VertexType.Value, VertexType.VariableDefinition, VertexType.FunctionDefinition].map(t => () => F.is(t)),
	() => F.is(FlowrFilter.DropEmptyArguments),
	() => F.is({ name: FlowrFilter.RoleInParent, args: { roleInParent: RoleInParent.FunctionCallName } }),
	() => F.is({ name: FlowrFilter.FilePathFilter, args: { filePathRegex: 'b\\.R$' } }),
	() => F.is({ name: FlowrFilter.OriginKind, args: { origin: BuiltInProcName.Assignment } }),
	() => F.is({ name: FlowrFilter.OriginKind, args: { origin: BuiltInProcName.Assignment, keepNonFunctionCalls: true } }),
	() => F.is({ name: FlowrFilter.CallProps, args: { props: [CallProp.Pure, SemanticCallTag.LoadsPackage] } }),
	() => F.is({ name: FlowrFilter.Calls, args: { names: ['print', 'library'] } }),
	() => F.is({ name: FlowrFilter.Within, args: { type: RType.FunctionDefinition } }),
	() => F.is({ name: FlowrFilter.Quoted, args: { within: true } })
];

function randomFilter(random: (bound: number) => number, depth: number): FlowrFilterCombinator {
	const leaf = depth === 0 || random(3) === 0;
	if(leaf) {
		return Leaves[random(Leaves.length)]();
	}
	const left = randomFilter(random, depth - 1);
	switch(random(4)) {
		case 0:  return left.not();
		case 1:  return left.and(randomFilter(random, depth - 1));
		case 2:  return left.or(randomFilter(random, depth - 1));
		default: return left.xor(randomFilter(random, depth - 1));
	}
}

const Projects: readonly { readonly name: string, readonly code: string, readonly files?: Record<string, string> }[] = [
	{ name: 'aliases', code: 'library(ggplot2)\nlibrary("dplyr")\np <- print\nx <- 1\np(x)\nbase::print(x)\ny = x |> print()' },
	{ name: 'nested functions', code: 'f <- function(a, b = 2) {\n  g <- function(x) { x + a; quote(x <- 3) }\n  print(g(b), , digits=3)\n}\nf(1)\nprint <- function(x) x\nprint("a")' },
	{ name: 'sourced files', code: 'source("b.R")\nx <- y\nprint(h(x))', files: { 'b.R': 'library(stats)\ny <- 4\nh <- function(z) { z * y }\n"w" <- y' } },
	{ name: 'synthesized nodes', code: 'load("x.RData")\nget("x")\nassign("k", 3)\nk\nx[1] <- 2\nnames(x) <- "a"\nif(x) library(tidyr) else x$y' },
	{ name: 'nothing', code: '' }
];

describe('filters while generating select what filtering all elements does', withTreeSitter(parser => {
	describe.each(Projects)('$name', ({ code, files = {} }) => {
		let analyzer: FlowrAnalyzer;
		let all: FlowrSearchElement<ParentInformation>[];

		/** what a search does step by step: first all nodes, then one test after the other */
		async function filterAll(...filters: FlowrFilterExpression[]): Promise<readonly RNodeWithParent[]> {
			const shared = { dataflow: await analyzer.dataflow(), idMap: (await analyzer.normalize()).idMap };
			return filters.reduce((elements, f) => elements.filter(e => prepareFilter(f)(e, shared)), all).map(e => e.node);
		}
		async function nodesOf(search: FlowrSearchLike): Promise<readonly RNodeWithParent[]> {
			return (await analyzer.runSearch(search)).getElements().map(e => e.node);
		}
		function assertSameNodes(got: readonly RNodeWithParent[], wanted: readonly RNodeWithParent[], message: string) {
			assert.deepStrictEqual(got.map(n => n.info.id), wanted.map(n => n.info.id), message);
			assert.isTrue(got.every((n, i) => n === wanted[i]), `${message}: other nodes with the same ids`);
		}

		beforeAll(async() => {
			analyzer = await analyze(parser, code, { files: Object.entries(files).map(([name, content]) => new FlowrInlineTextFile(name, content)) });
			await analyzer.dataflow();
			const byId = new Map<NodeId, RNodeWithParent>();
			for(const n of (await analyzer.normalize()).idMap.values()) {
				byId.set(n.info.id, n);
			}
			all = [...byId.values()].map(node => ({ node }));
		});

		test('no filter', async() => assertSameNodes(await nodesOf(Q.all()), all.map(e => e.node), 'all'));

		test('random filters', async() => {
			const random = randomSource(42);
			for(let i = 0; i < 150; i++) {
				const [first, second] = [randomFilter(random, 3), randomFilter(random, 1)];
				const search = Q.filter(first).filter(second);
				const text = flowrSearchToAscii(search);
				const wanted = await filterAll(first, second);
				assertSameNodes(await nodesOf(search), wanted, text);
				assertSameNodes(await nodesOf(search.build(false)), wanted, `not optimized: ${text}`);
				assertSameNodes(await nodesOf(JSON.parse(JSON.stringify(search.build())) as FlowrSearch), wanted, `serialized: ${text}`);
				assertSameNodes(await nodesOf(Q.from(all).filter(first).filter(second)), wanted, `not while generating: ${text}`);
			}
		});

		test.each<FlowrSearchGetFilter>([
			{ line: 2 }, { line: -1 }, { line: 2, column: 1 }, { column: 3 }, { name: 'x' }, { name: 'x', line: 3 }, { name: 'l.*', nameIsRegex: true },
			{ filePathRegex: 'b' }, { filePathRegex: '^$', name: 'x' }, { line: 2, fuzzy: true }, { line: 3, column: 7, fuzzy: true },
			{ line: 3, column: 7, fuzzy: true, innermostOnly: true }, { line: 2, fuzzy: true, innermostOnly: true, name: 'x' }, { id: 3 }, { id: 1, line: 1 }, { id: 'none' }
		])('get %j', async filter => {
			const { idMap, ast } = await analyzer.normalize();
			if(ast.files.length !== 1 && filter.line === -1) {
				return;
			}
			const { id, name, nameIsRegex, filePathRegex, column, fuzzy, innermostOnly } = filter;
			const single = id === undefined ? undefined : idMap.get(id);
			let nodes = id === undefined ? all.map(e => e.node) : single ? [single] : [];
			let line = filter.line;
			if(line !== undefined && line < 0) {
				line = (SourceRange.getEndLine(ast.files[0].root.info.fullRange) ?? Math.max(0, ...nodes.map(n => SourceRange.getEndLine(n.location) ?? 0))) + line + 1;
			}
			nodes = nodes.filter(n => filePathRegex === undefined || new RegExp(filePathRegex).test(n.info.file ?? ''));
			if(fuzzy && line !== undefined) {
				nodes = SourceRange.nodesContaining(nodes, line, column);
				nodes = innermostOnly ? SourceRange.innermostNodes(nodes) : nodes;
			} else {
				nodes = nodes.filter(n => (!line || SourceRange.getStartLine(n.location) === line) && (!column || SourceRange.getStartColumn(n.location) === column));
			}
			if(name !== undefined) {
				nodes = nodes.filter(n => nameIsRegex ? n.lexeme && new RegExp(name).test(n.lexeme) : n.lexeme === name || NodeId.recoverBareName(n.info.id, idMap) === name);
			}
			assertSameNodes(await nodesOf(Q.get(filter)), nodes, 'get');
			const uses = await filterAll(VertexType.Use);
			assertSameNodes(await nodesOf(Q.get(filter).filter(VertexType.Use)), nodes.filter(n => uses.includes(n) || (n === single && idMap.get(n.info.id) === n && uses.some(u => u.info.id === n.info.id))), 'get with filter');
		});
	});

	test.each<{ readonly name: string, readonly search: FlowrSearchLike, readonly wanted: readonly string[] }>([
		{ name: 'vertex', search: Q.filter(VertexType.VariableDefinition), wanted: ['RSymbol x', 'RSymbol y'] },
		{ name: 'type', search: Q.filter(RType.String), wanted: ['RString stats', 'RString "b.R"', 'RString "s"'] },
		{ name: 'combined', search: Q.filter(F.or(RType.Symbol, VertexType.Value).and(F.not(VertexType.FunctionCall))), wanted: ['RSymbol library', 'RString stats', 'RSymbol source', 'RString "b.R"', 'RSymbol x', 'RSymbol y', 'RSymbol y', 'RString "s"'] },
		{ name: 'get', search: Q.var('y').filter(VertexType.VariableDefinition), wanted: ['RSymbol y'] }
	])('the $name filter does not depend on what ran before', async({ search, wanted }) => {
		const load = () => analyze(parser, 'library(stats)\nsource("b.R")\nx <- y', { files: [new FlowrInlineTextFile('b.R', 'y <- "s"')] });
		const run = async(analyzer: FlowrAnalyzer) => (await analyzer.runSearch(search)).getElements().map(({ node }) => `${node.type} ${node.lexeme}`);
		const warm = await load();
		await warm.dataflow();
		assert.deepStrictEqual(await run(await load()), wanted, 'cold');
		assert.deepStrictEqual(await run(warm), wanted, 'warm');
	});
	test('a search can run repeatedly', async() => {
		const fresh = await analyze(parser, 'x <- 1\ny <- x');
		const from = [...(await fresh.runSearch(Q.var('x'))).getElements()].reverse();
		const before = from.slice();
		const search: FlowrSearchLike = Q.from(from).merge(Q.var('y')).take(2);
		const first = (await fresh.runSearch(search)).getElements().map(e => e.node.info.id);
		assert.deepStrictEqual((await fresh.runSearch(search)).getElements().map(e => e.node.info.id), first);
		assert.deepStrictEqual(from, before);
	});
	test('running a search changes neither it nor what it was given', async() => {
		const fresh = await analyze(parser, 'x <- 1\ny <- x');
		for(const search of [
			Q.filter(F.or(VertexType.Use, RType.Number)).take(2), Q.all().filter(RType.Symbol).merge(Q.var('x').filter(VertexType.Use)).merge(Q.all()).unique(),
			Q.syntax('(identifier)'), Q.get({ line: -1, fuzzy: true }).filter(VertexType.Use).select(0), Q.var('x').with(Enrichment.CallTargets).last()
		]) {
			const before = JSON.stringify(search);
			const first = (await fresh.runSearch(search)).getElements().map(e => e.node.info.id);
			assert.deepStrictEqual((await fresh.runSearch(search)).getElements().map(e => e.node.info.id), first);
			assert.strictEqual(JSON.stringify(search), before);
		}
	});
	test('merging takes any number of elements', () => {
		const node = { type: RType.Break, location: undefined, lexeme: 'break', info: {} } as unknown as RNodeWithParent;
		const many = new Array<FlowrSearchElement<ParentInformation>>(500_000).fill({ node });
		assert.lengthOf(new FlowrSearchElements<ParentInformation>().addAll(many).getElements(), many.length);
	});
	test.each([[false, false], [false, true], [true, false], [true, true]])('the same with optimize.simplifySearches=%s and optimize.filterEarly=%s', async(simplifySearches, filterEarly) => {
		const config = FlowrConfig.amend(FlowrConfig.default(), c => {
			c.optimize = { ...c.optimize, simplifySearches, filterEarly };
		});
		const fresh = await analyze(parser, 'x <- 1\nprint(x)\nx', { config });
		const found = (await fresh.runSearch(Q.all().filter(VertexType.Use).unique().unique().select(1))).getElements();
		assert.deepStrictEqual(found.map(({ node }) => [node.lexeme, SourceRange.getStartLine(node.location)]), [['x', 3]]);
	});
	test('the element with id 0', async() => {
		const fresh = await analyze(parser, 'x <- 1');
		assert.deepStrictEqual((await fresh.runSearch(Q.id(0))).getElements().map(e => e.node.info.id), [0]);
	});
}));

describe('operations', withTreeSitter(parser => {
	async function lexemes(code: string, search: FlowrSearchLike): Promise<(string | undefined)[]> {
		return (await (await analyze(parser, code)).runSearch(search)).getElements().map(({ node }) => RNode.lexeme(node));
	}
	const stops = { name: FlowrFilter.Calls, args: { names: ['stop'] } } as const;

	test('calls', async() => {
		assert.deepStrictEqual(await lexemes('if(u) stop("a")\nif(v) base::stop("b")\nstop', Q.filter(stops)), ['stop("a")', 'base::stop("b")']);
		assert.deepStrictEqual(await lexemes('s <- stop\ns("a")', Q.filter(stops)), []);
		assert.deepStrictEqual(await lexemes('stop <- function(x) x\nstop("c")', Q.filter(stops)), []);
	});
	test('within', async() => {
		assert.deepStrictEqual(await lexemes('if(u) stop("a")\nf <- function() stop("b")', Q.filter(F.is(stops).and({ name: FlowrFilter.Within, args: { type: RType.FunctionDefinition } }))), ['stop("b")']);
	});
	test('quoted', async() => {
		const symbols = Q.filter(F.is(RType.Symbol).and(F.is({ name: FlowrFilter.Quoted, args: { within: true } }).not()));
		assert.deepStrictEqual(await lexemes('quote(x)\nquote(f(x))', symbols), ['quote(x)', 'quote(f(x))']);
		assert.deepStrictEqual(await lexemes('x <- 1\nprint(x)', symbols), ['x', 'print(x)', 'x']);
	});
	test('the operations survive JSON', async() => {
		const search = Q.filter(F.is(stops).and({ name: FlowrFilter.Within, args: { type: RType.FunctionDefinition } }).and(F.not({ name: FlowrFilter.Quoted, args: { within: true } }))).build();
		assert.deepStrictEqual(await lexemes('if(u) stop("a")\nf <- function() { quote(stop("c")); stop("b") }', JSON.parse(JSON.stringify(search)) as FlowrSearch), ['stop("b")']);
	});
	test('elements of a query carry what it says about them', async() => {
		const analyzer = await analyze(parser, 'x <- read.csv("a.csv")\nwrite.csv(x, "b.csv")\nlibrary(ggplot2)');
		const search = JSON.parse(JSON.stringify(Q.fromQuery({ type: 'dependencies' }).build())) as FlowrSearch;
		const entries = (await analyzer.runSearch(search)).getElements().map(e => [e.node.lexeme, enrichmentContent(e, Enrichment.QueryData).entries?.dependencies]);
		const { library, read, write } = await analyzer.query({ type: 'dependencies' });
		assert.sameDeepMembers(entries, [['library', { library }], ['read.csv', { read }], ['write.csv', { write }]]);
		const [first] = (await analyzer.runSearch(Q.fromQuery({ type: 'call-context', callName: '^library$' }))).getElements();
		assert.isUndefined(enrichmentContent(first, Enrichment.QueryData).entries, 'a query that does not tell');
	});
	test('a search query survives JSON', async() => {
		const analyzer = await analyze(parser, 'f <- function(x) x + 1\nf(2)');
		const search = Q.filter(F.or(F.and(VertexType.FunctionCall, F.not(RType.BinaryOp)), F.xor(VertexType.Use, { name: FlowrFilter.RoleInParent, args: { roleInParent: RoleInParent.FunctionCallName } }))).build();
		const run = async(s: FlowrSearch) => (await analyzer.query({ type: 'search', search: s })).results[0].ids;
		const ids = await run(search);
		assert.isNotEmpty(ids);
		assert.deepStrictEqual(await run(JSON.parse(JSON.stringify(search)) as FlowrSearch), ids);
	});
	test.each([
		F.is({ name: FlowrFilter.FilePathFilter, args: { filePathRegex: /a/ } }),
		F.is({ name: FlowrFilter.OriginKind, args: { origin: /a/ } }),
		F.is({ name: FlowrFilter.MatchesEnrichment, args: { enrichment: Enrichment.CallTargets, test: { targets: /a/ } } })
	])('a regular expression lost to JSON is an error (%j)', filter => {
		assert.doesNotThrow(() => prepareFilter(filter));
		assert.throws(() => prepareFilter(JSON.parse(JSON.stringify(filter)) as FlowrFilterExpression), /regular expression/);
	});
}));
