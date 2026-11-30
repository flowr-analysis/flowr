import { assert, describe, test } from 'vitest';
import { withTreeSitter } from '../../_helper/shell';
import { analyze } from '../../_helper/analyzer';

/* code of CRAN vignettes the dataflow analysis crashed on */
describe('Code the dataflow once crashed on', withTreeSitter(parser => {
	const cases: Readonly<Record<string, string>> = {
		'a data frame piped into an in-place setter':      'library(data.table)\nd <- data.frame(a = 1)\nd |> setDT()',
		'calls named like members of a JavaScript object': 'toString(1); valueOf(2); constructor <- 1; hasOwnProperty <- function() 1\nhasOwnProperty(); print(constructor)'
	};
	for(const [name, code] of Object.entries(cases)) {
		test(name, async() => {
			const { graph } = await (await analyze(parser, code)).dataflow();
			assert.isAbove(graph.vertices(true).toArray().length, 0);
		});
	}
}));
