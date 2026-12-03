import { assert, describe, test } from 'vitest';
import { withTreeSitter } from '../../_helper/shell';
import { label } from '../../_helper/label';
import { SlicingCriterion } from '../../../../src/slicing/criterion/parse';
import { Dataflow } from '../../../../src/dataflow/graph/df-helper';
import { DfEdge, EdgeType } from '../../../../src/dataflow/graph/edge';
import { DfgVertex } from '../../../../src/dataflow/graph/vertex';
import type { FlowrCapabilityId } from '../../../../src/r-bridge/data/get';
import { analyze } from '../../_helper/analyzer';

describe('access on stack environments', withTreeSitter(ts => {
	/** Asserts that the access at `at` reads exactly the variable definitions given by `expected`. */
	function assertReads(name: string, ids: readonly FlowrCapabilityId[], code: string, at: SlicingCriterion, expected: readonly SlicingCriterion[]): void {
		test(label(name, ids, ['dataflow']), async() => {
			const analyzer = await analyze(ts, code);
			const dataflow = await analyzer.dataflow();
			const normalize = await analyzer.normalize();
			const { idMap } = normalize;
			const graph = dataflow.graph;
			const got = [...graph.edgesFrom(SlicingCriterion.parse(at, idMap))]
				.filter(([target, e]) => DfEdge.includesType(e, EdgeType.Reads) && DfgVertex.isVariableDefinition(graph.getVertex(target)))
				.map(([target]) => String(target)).sort();
			assert.deepStrictEqual(got, expected.map(e => String(SlicingCriterion.parse(e, idMap))).sort(),
				`${code}\n${Dataflow.visualize.mermaid.url(graph)}`);
		});
	}

	assertReads('.GlobalEnv$x', ['dollar-access', 'search-path'],
		'x <- 5\n.GlobalEnv$x', '2@$', ['1@x']);
	assertReads('globalenv()$x', ['dollar-access', 'search-path'],
		'x <- 5\nglobalenv()$x', '2@$', ['1@x']);
	assertReads('.GlobalEnv[["x"]]', ['double-bracket-access', 'search-path'],
		'x <- 5\n.GlobalEnv[["x"]]', '2@[[', ['1@x']);
	assertReads('.env reaches past the data mask', ['dollar-access', 'search-path'],
		'library(dplyr)\nd <- data.frame(x = 1)\nx <- 5\nmutate(d, y = .env$x)', '4@$', ['3@x']);
	assertReads('.env within local', ['dollar-access', 'search-path'],
		'library(dplyr)\nx <- 5\nlocal(mutate(d, y = .env$x))', '3@$', ['2@x']);
	assertReads('.data names a column, not a variable', ['dollar-access'],
		'library(dplyr)\nd <- data.frame(x = 1)\nx <- 5\nmutate(d, y = .data$x)', '4@$', []);
	assertReads('emptyenv has nothing', ['dollar-access', 'search-path'],
		'x <- 5\nemptyenv()$x', '2@$', []);
	assertReads('e <- environment()', ['dollar-access', 'environment-alias'],
		'x <- 5\ne <- environment()\ne$x', '3@$', ['1@x']);
	assertReads('e <- globalenv()', ['dollar-access', 'environment-alias'],
		'x <- 5\ne <- globalenv()\ne$x', '3@$', ['1@x']);
	assertReads('environment(f) of a function defined at the top level is the global env', ['dollar-access', 'environment-alias'],
		'x <- 5\nf <- function() 1\ne <- environment(f)\ne$x', '4@$', ['1@x']);
	assertReads('environment(f) of a closure made in a call is not the current env', ['dollar-access', 'environment-alias'],
		'x <- 5\ng <- function() function() 1\nf <- g()\ne <- environment(f)\ne$x', '5@$', []);
	assertReads('environment(f) of an unknown f is not the current env', ['dollar-access', 'environment-alias'],
		'x <- 5\ne <- environment(f)\ne$x', '3@$', []);
	/* checked in R: `print(x)` prints 1, `.GlobalEnv$x <- 1` binds `x` anew as `x <- 1` does */
	assertReads('assignment through the stack env rebinds the variable', ['dollar-access', 'search-path'],
		'x <- 5\n.GlobalEnv$x <- 1\nprint(x)', '3@x', ['2@x']);
}));
