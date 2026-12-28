import { describe, expect, test } from 'vitest';
import { assertDataflow, assumeLoadedPackages, withTreeSitter } from '../../../_helper/shell';
import { FlowrAnalyzerBuilder } from '../../../../../src/project/flowr-analyzer-builder';
import type { FlowrAnalyzer } from '../../../../../src/project/flowr-analyzer';
import { Package } from '../../../../../src/project/plugins/package-version-plugins/package';
import { EdgeType } from '../../../../../src/dataflow/graph/edge';
import { emptyGraph } from '../../../../../src/dataflow/graph/dataflowgraph-builder';
import { NodeId } from '../../../../../src/r-bridge/lang-4.x/ast/model/processing/node-id';
import { label } from '../../../_helper/label';
import { EnvType, REnvironment } from '../../../../../src/dataflow/environments/environment';
import { requestFromInput } from '../../../../../src/r-bridge/retriever';
import { SlicingCriterion } from '../../../../../src/slicing/criterion/parse';
import { Dataflow } from '../../../../../src/dataflow/graph/df-helper';

assumeLoadedPackages('import');

describe('Namespace loading, import::from and box::use', withTreeSitter(ts => {
	function twoExports(a: FlowrAnalyzer): void {
		a.context().deps.addDependency(Package.fromConstants('pkgA', 'export(fa)\nexport(fb)', ['fa', 'fb']));
	}
	const withPkg = { modifyAnalyzer: twoExports, expectIsSubgraph: true, resolveIdsAsCriterion: true } as const;
	const faBuiltIn = NodeId.fromPkgFn('pkgA', 'fa');
	const fbBuiltIn = NodeId.fromPkgFn('pkgA', 'fb');

	assertDataflow(label('requireNamespace resolves :: but not bare names', ['library-loading', 'search-path']), ts,
		'requireNamespace("pkgA")\npkgA::fa()\nfa()',
		emptyGraph().addEdge('2@pkgA::fa', faBuiltIn, EdgeType.Reads | EdgeType.Calls),
		{ ...withPkg, mustNotHaveEdges: [['3@fa', faBuiltIn]] });

	assertDataflow(label('attachNamespace attaches exports as bare names', ['library-loading', 'search-path']), ts,
		'attachNamespace("pkgA")\nfa()',
		emptyGraph().addEdge('2@fa', faBuiltIn, EdgeType.Reads | EdgeType.Calls),
		withPkg);

	assertDataflow(label('import::from attaches only the named symbol', ['library-loading', 'search-path']), ts,
		'import::from(pkgA, fa)\nfa()\nfb()',
		emptyGraph().addEdge('2@fa', faBuiltIn, EdgeType.Reads | EdgeType.Calls),
		{ ...withPkg, mustNotHaveEdges: [['3@fb', fbBuiltIn]] });

	/* R attaches only part of the exports for these (checked against R with dplyr's `filter`) */
	assertDataflow(label('library include.only attaches only the named symbols', ['library-loading', 'search-path']), ts,
		'library(pkgA, include.only = c("fa"))\nfa()\nfb()',
		emptyGraph().addEdge('2@fa', faBuiltIn, EdgeType.Reads | EdgeType.Calls),
		{ ...withPkg, mustNotHaveEdges: [['3@fb', fbBuiltIn]] });

	assertDataflow(label('require exclude leaves the named symbols out', ['library-loading', 'search-path']), ts,
		'require(pkgA, exclude = "fb")\nfa()\nfb()',
		emptyGraph().addEdge('2@fa', faBuiltIn, EdgeType.Reads | EdgeType.Calls),
		{ ...withPkg, mustNotHaveEdges: [['3@fb', fbBuiltIn]] });

	assertDataflow(label('import::from alias binds under the new name', ['library-loading', 'search-path']), ts,
		'import::from(pkgA, keep = fa)\nkeep()',
		emptyGraph().addEdge('2@keep', faBuiltIn, EdgeType.Reads | EdgeType.Calls),
		withPkg);

	test(label('an export read as a value under a new name links to the call loading it', ['library-loading', 'search-path'], ['dataflow']), async() => {
		const analyzer = await new FlowrAnalyzerBuilder().setParser(ts).build();
		twoExports(analyzer);
		analyzer.addRequest(requestFromInput('import::from(pkgA, keep = fa)\ng <- keep\ng()'));
		const { graph } = await analyzer.dataflow();
		const load = SlicingCriterion.parse('1@import::from', (await analyzer.normalize()).idMap);
		expect(Dataflow.hasEdge(graph, faBuiltIn, load, EdgeType.Reads | EdgeType.Calls)).toBe(true);
	});

	assertDataflow(label('bare use(pkg, a) attaches only the named symbol (extra-args form)', ['library-loading', 'search-path']), ts,
		'use(pkgA, fa)\nfa()\nfb()',
		emptyGraph().addEdge('2@fa', faBuiltIn, EdgeType.Reads | EdgeType.Calls),
		{ ...withPkg, mustNotHaveEdges: [['3@fb', fbBuiltIn]] });

	assertDataflow(label('bare use(pkg) attaches every export (extra-args form)', ['library-loading', 'search-path']), ts,
		'use(pkgA)\nfa()\nfb()',
		emptyGraph()
			.addEdge('2@fa', faBuiltIn, EdgeType.Reads | EdgeType.Calls)
			.addEdge('3@fb', fbBuiltIn, EdgeType.Reads | EdgeType.Calls),
		withPkg);

	assertDataflow(label('box::use[a] attaches only the bracketed symbol', ['library-loading', 'search-path']), ts,
		'box::use(pkgA[fa])\nfa()\nfb()',
		emptyGraph().addEdge('2@fa', faBuiltIn, EdgeType.Reads | EdgeType.Calls),
		{ ...withPkg, mustNotHaveEdges: [['3@fb', fbBuiltIn]] });

	assertDataflow(label('box::use[...] attaches every export', ['library-loading', 'search-path']), ts,
		'box::use(pkgA[...])\nfa()\nfb()',
		emptyGraph()
			.addEdge('2@fa', faBuiltIn, EdgeType.Reads | EdgeType.Calls)
			.addEdge('3@fb', fbBuiltIn, EdgeType.Reads | EdgeType.Calls),
		withPkg);

	// contrast with bare use(pkg) above, which attaches every export
	assertDataflow(label('box::use(pkg) is namespace-only member access', ['library-loading', 'search-path']), ts,
		'box::use(pkgA)\npkgA::fa()\nfa()',
		emptyGraph().addEdge('2@pkgA::fa', faBuiltIn, EdgeType.Reads | EdgeType.Calls),
		{ ...withPkg, mustNotHaveEdges: [['3@fa', faBuiltIn]] });

	function withBoxAndPkg(a: FlowrAnalyzer): void {
		twoExports(a);
		a.context().deps.addDependency(Package.fromConstants('box', 'export(use)', ['use']));
	}
	assertDataflow(label('use(pkg) is namespace-only when box is a loaded dependency', ['library-loading', 'search-path']), ts,
		'use(pkgA)\npkgA::fa()\nfa()',
		emptyGraph().addEdge('2@pkgA::fa', faBuiltIn, EdgeType.Reads | EdgeType.Calls),
		{ modifyAnalyzer: withBoxAndPkg, expectIsSubgraph: true, resolveIdsAsCriterion: true, mustNotHaveEdges: [['3@fa', faBuiltIn]] });

	test('requireNamespace produces a LoadedNamespace layer', async() => {
		const analyzer = await new FlowrAnalyzerBuilder().setParser(ts).build();
		twoExports(analyzer);
		analyzer.addRequest('requireNamespace("pkgA")');
		const df = await analyzer.dataflow();
		const layer = REnvironment.findGlobal(df.environment.current).parent;
		expect(layer.n).toBe('pkgA');
		expect(layer.t).toBe(EnvType.LoadedNamespace);
	});

	test('attachNamespace produces an attached Namespace layer', async() => {
		const analyzer = await new FlowrAnalyzerBuilder().setParser(ts).build();
		twoExports(analyzer);
		analyzer.addRequest('attachNamespace("pkgA")');
		const df = await analyzer.dataflow();
		const layer = REnvironment.findGlobal(df.environment.current).parent;
		expect(layer.n).toBe('pkgA');
		expect(layer.t).toBe(EnvType.Namespace);
	});
}));
