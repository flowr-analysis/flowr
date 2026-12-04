import { RNode } from '../../../../../src/r-bridge/lang-4.x/ast/model/model';
import type { DataflowGraph } from '../../../../../src/dataflow/graph/graph';
import type { NodeId } from '../../../../../src/r-bridge/lang-4.x/ast/model/processing/node-id';
import { describe, expect, test } from 'vitest';
import { analyze } from '../../../_helper/analyzer';
import { assertDataflow, assumedPackagesOf, assumeLoadedPackages, withTreeSitter } from '../../../_helper/shell';
import { label } from '../../../_helper/label';
import { emptyGraph } from '../../../../../src/dataflow/graph/dataflowgraph-builder';
import { EdgeType } from '../../../../../src/dataflow/graph/edge';
import { DfgVertex } from '../../../../../src/dataflow/graph/vertex';
import { Identifier } from '../../../../../src/dataflow/environments/identifier';
import { Dataflow } from '../../../../../src/dataflow/graph/df-helper';

assumeLoadedPackages('S7', 'ggplot2');

/** whether the node `id` lies inside the call `call` in the AST, as the definitions flowR synthesizes for it do */
function below(id: NodeId, call: NodeId, graph: DataflowGraph): boolean {
	return graph.idMap !== undefined && RNode.iterateParents(graph.idMap.get(id), graph.idMap).some(p => p.info.id === call);
}

describe('S7 Function Calls', withTreeSitter(ts => {
	assertDataflow(label('Simple S7 Generic Registration', ['function-definitions', 'oop-r7-s7']), ts,
		`sample <- new_generic("sample", dispatch_args="y", function(y, ..., na.rm = FALSE) {
	S7_dispatch()
})
sample(42)
`, emptyGraph()
			.addEdge('1@new_generic', '1@function', EdgeType.Returns | EdgeType.Argument)
			.calls('4@sample', '1@function'),
		{ expectIsSubgraph: true, resolveIdsAsCriterion: true }
	);
	assertDataflow(label('Registration with setGeneric', ['function-definitions', 'oop-r7-s7']), ts,
		`sample <- setGeneric("sample", function(y, ..., na.rm = FALSE) {
	S7_dispatch()
})
sample(42)
`, emptyGraph()
			.addEdge('1@setGeneric', '1@function', EdgeType.Returns | EdgeType.Argument)
			.calls('4@sample', '1@function'),
		{ expectIsSubgraph: true, resolveIdsAsCriterion: true }
	);
	assertDataflow(label('Simple S7 Generic Registration with default fn', ['function-definitions', 'oop-r7-s7']), ts,
		`sample <- new_generic("sample", dispatch_args="y")
sample(42)
`, emptyGraph()
			.calls('2@sample', '7-s7-new-generic-fun-fdef'),
		{ expectIsSubgraph: true, resolveIdsAsCriterion: true }
	);
	assertDataflow(label('Simple S7 Generic Method  and Call', ['function-definitions', 'oop-r7-s7']), ts,
		`sample <- new_generic("sample", dispatch_args="x", function(x) { S7_dispatch() })
		method(sample, class_numeric) <- function(x, ..., na.rm = FALSE) {
		   sum(x) / length(x)
		}
		sample(42)`, emptyGraph()
			.calls('5@sample', '1@function')
			.calls('1@S7_dispatch', '2@function'),
		{ expectIsSubgraph: true, resolveIdsAsCriterion: true }
	);

	test(label('a generic factory calls no constructor an earlier class factory made', ['function-definitions', 'oop-r7-s7'], ['dataflow']), async() => {
		const analyzer = await analyze(ts, 'A <- new_class("A", constructor = function(x) 1)\nB <- new_generic("b", "x")', { assumeLoaded: assumedPackagesOf(undefined) });
		const g = (await analyzer.dataflow()).graph;
		const [generic] = g.vertices(true).filter(([, v]) => DfgVertex.isFunctionCall(v) && Identifier.getName(v.name) === 'new_generic').map(([id]) => id).toArray();
		expect(Dataflow.callTargetsOf(generic, g).filter(t => DfgVertex.isFunctionDefinition(g.getVertex(t)) && !below(t, generic, g))).toEqual([]);
	});

	// the constructor-returning S7 factories model their result as a synthetic function definition, so the
	// assigned symbol is recognised as callable (ggplot2 4.0 defines its geoms this way)
	test(label('constructor + function factories recognised as callable definitions', ['function-definitions', 'oop-r7-s7'], ['dataflow']), async() => {
		for(const [code, callName] of [
			['geom_point <- make_constructor(GeomPoint)\ngeom_point(x)', 'geom_point'],   // ggplot2 4.0 / S7
			['Foo <- new_class("Foo")\nFoo()', 'Foo'],                                     // S7
			['Bar <- setClass("Bar", representation(x = "numeric"))\nBar(x = 1)', 'Bar'],  // S4 generator
			['f <- Negate(is.null)\nf(x)', 'f'],                                           // base factory
			['g <- Vectorize(paste)\ng(1)', 'g']                                           // base factory
		] as const) {
			const analyzer = await analyze(ts, code, { assumeLoaded: assumedPackagesOf(undefined) });
			const g = (await analyzer.dataflow()).graph;
			const call = g.vertices(true).find(([, v]) => DfgVertex.isFunctionCall(v) && Identifier.getName(v.name) === callName);
			if(call === undefined) {
				throw new Error(`${callName} call vertex not found`);
			}
			const targets = [...Dataflow.callTargetsOf(call[0], g)];
			const resolvesToFdef = targets.some(t => DfgVertex.isFunctionDefinition(g.getVertex(t) ?? { tag: undefined } as never));
			expect(resolvesToFdef, `${callName}() resolves to a (synthetic) function definition`).toBe(true);
		}
	});
	/* each class factory call reads the RNG state the one before it leaves, which is no function it calls (found in the S7 vignette) */
	test(label('a class factory calls no constructor an earlier call made', ['function-definitions', 'oop-r7-s7'], ['dataflow']), async() => {
		const analyzer = await analyze(ts, 'library(S7)\nPet <- new_class("Pet")\nCat <- new_class("Cat", parent = Pet)\nCocktail <- new_class("Cocktail")', { assumeLoaded: assumedPackagesOf(undefined) });
		const g = (await analyzer.dataflow()).graph;
		const calls = g.vertices(true).filter(([, v]) => DfgVertex.isFunctionCall(v) && Identifier.getName(v.name) === 'new_class').map(([id]) => id).toArray();
		expect(calls).toHaveLength(3);
		for(const call of calls) {
			expect(Dataflow.callTargetsOf(call, g).filter(t => DfgVertex.isFunctionDefinition(g.getVertex(t)) && !below(t, call, g))).toEqual([]);
		}
	});
}));