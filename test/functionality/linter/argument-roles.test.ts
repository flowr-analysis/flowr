import { assert, describe, test } from 'vitest';
import { withTreeSitter } from '../_helper/shell';
import { analyze } from '../_helper/analyzer';
import { executeLintingRule } from '../../../src/linter/linter-executor';
import type { LintingRuleNames } from '../../../src/linter/linter-rules';
import { LintingResults } from '../../../src/linter/linter-format';
import { SlicingCriterion } from '../../../src/slicing/criterion/parse';
import { FunctionSemantics } from '../../../src/dataflow/fn/function-semantics';

describe('What functions do with their arguments', withTreeSitter(parser => {
	test.each<[rule: LintingRuleNames, code: string, findings: number]>([
		['unused-definitions', 'mean.value <- 5', 1],
		['unused-definitions', 'mean.value <- function(x, ...) 5', 0],
		['file-path-validity', 'write.csv(d, "a.csv")\nif(u) read.csv("a.csv")', 0],
		['file-path-validity', 'write.csv(d, "a.csv")\nfor(i in 1:3) read.csv("a.csv")', 0],
		['file-path-validity', 'if(u) read.csv("a.csv")\nwrite.csv(d, "a.csv")', 1],
		['file-path-validity', 'if(v) { write.csv(d, "a.csv") } else if(u) { read.csv("a.csv") }', 1]
	])('%s in %j', async(rule, code, findings) => {
		const answer = await executeLintingRule(rule, await analyze(parser, code));
		assert.lengthOf(LintingResults.unpackSuccess(answer).results, findings);
	});

	test('a superclass named by representation, and classes with their arguments in any order', async() => {
		const { graph } = await (await analyze(parser, 'setClass("B", representation("A", y = "numeric"))\nsetClass(representation(x = "numeric"), Class = "P")\nsetRefClass("R", fields = c("x"))')).dataflow();
		const declared = [...FunctionSemantics.classes.declared(graph).values()];
		assert.sameDeepMembers(declared.map(d => [d.name, d.contains.map(String), d.members.map(m => m.name)]), [['B', ['A'], ['y']], ['P', [], ['x']], ['R', [], ['x']]]);
	});

	test('only the functions asked for are inspected for exceptions', async() => {
		const analyzer = await analyze(parser, 'f <- function() g()\ng <- function() stop("x")');
		const asked = await analyzer.query([{ type: 'inspect-exception', filter: ['1@function'] }]);
		assert.lengthOf(Object.keys(asked['inspect-exception'].exceptions), 1);
	});

	test('the plot drawn by a function a function calls is the last one', async() => {
		const analyzer = await analyze(parser, 'f <- function() plot(1)\ng <- function() f()\ng()\nlines(2)');
		const { idMap } = await analyzer.normalize();
		const plots = (await analyzer.query([{ type: 'dependencies' }])).dependencies.visualize;
		assert.deepStrictEqual(plots.find(p => p.functionName === 'lines')?.linkedIds, [SlicingCriterion.parse('1@plot', idMap)]);
	});

	test('a call asked for by its id as text', async() => {
		const analyzer = await analyze(parser, 'f <- function() g()\nf()');
		const { idMap } = await analyzer.normalize();
		const id = SlicingCriterion.parse('1@g', idMap);
		const { 'does-call': answer } = await analyzer.query([{ type: 'does-call', queryId: 'q', call: '2@f', calls: { type: 'calls-id', id: String(id) as SlicingCriterion } }]);
		assert.isNotFalse(answer.results['q']);
	});
}));
