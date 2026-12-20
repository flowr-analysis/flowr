import { assert, describe, test } from 'vitest';
import { withTreeSitter } from '../_helper/shell';
import { FlowrAnalyzerBuilder } from '../../../src/project/flowr-analyzer-builder';
import { requestFromInput } from '../../../src/r-bridge/retriever';
import { SlicingCriterion } from '../../../src/slicing/criterion/parse';
import { hoveredFunction } from '../../../scripts/playground/hover-target';

describe('Playground hover: which names are functions', withTreeSitter(ts => {
	const code = `library(dplyr)
raw <- data.frame(id = 1:6, value = c(3, 8, 7, 2, 9, 4))
clean <- filter(raw, value > 2)
plot(clean$value)
max <- 3
print(max)
future::value(f)
value(f)
sapply(1:3, mean)
g <- sum`;
	const analyzed = (async() => {
		const analyzer = await new FlowrAnalyzerBuilder().setParser(ts).build();
		analyzer.addRequest(requestFromInput(code));
		return Promise.all([analyzer.normalize(), analyzer.dataflow()]);
	})();
	async function hovered(criterion: string, name: string) {
		const [{ idMap }, { graph }] = await analyzed;
		const id = SlicingCriterion.tryParse(criterion, idMap);
		assert.isDefined(id, criterion);
		return hoveredFunction(graph, idMap, id, name);
	}

	test.each([
		['3@value', 'value', 'a column under data masking'],
		['2@value', 'value', 'an argument name'],
		['2@id', 'id', 'an argument name'],
		['6@max', 'max', 'a variable named like a function'],
		['4:11', 'clean$value', 'the field of an access'],
		['3@raw', 'raw', 'a variable']
	])('%s (%s) is no function: %s', async(criterion, name) => {
		assert.isUndefined(await hovered(criterion, name));
	});

	test.each([
		['3@filter', 'filter', 'stats'],
		['4@plot', 'plot', 'base'],
		['7@value', 'value', 'future'],
		['9@mean', 'mean', 'base'],
		['8@value', 'value', undefined],
		['10@sum', 'sum', undefined]
	])('%s (%s) is a function of %s', async(criterion, name, pkg) => {
		assert.deepStrictEqual(await hovered(criterion, name), { pkg });
	});
}));
