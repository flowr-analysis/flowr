import { assert, describe, test } from 'vitest';
import { withTreeSitter } from '../_helper/shell';
import { FlowrAnalyzerBuilder } from '../../../src/project/flowr-analyzer-builder';
import { executeLintingRule } from '../../../src/linter/linter-executor';
import { LintingResults } from '../../../src/linter/linter-format';

const fruits = 'df <- data.frame(fruit = c("Apple", "Banana", "Orange", "Grape", "Strawberry"), amount = c(10, 15, 20, 12, 18))\n';

describe('figure type mismatch on the fruits', withTreeSitter(parser => {
	function expectSmell(name: string, code: string, smell: boolean) {
		test(name, async() => {
			const analyzer = await new FlowrAnalyzerBuilder().setParser(parser).build();
			analyzer.addRequest(fruits + code);
			const result = await executeLintingRule('figure-type-mismatch', analyzer);
			if(LintingResults.isError(result)) {
				assert.fail(String(result.error));
			}
			assert.strictEqual(result.results.length > 0, smell);
		});
	}

	describe('smells', () => {
		expectSmell('line plot over the coding of the fruits', 'plot(as.numeric(factor(df$fruit)), df$amount, type = "l")', true);
		expectSmell('line plot over the coding of the fruits in their order', 'plot(as.numeric(factor(df$fruit, levels = df$fruit)), df$amount, type = "l")', true);
		expectSmell('line plot over the coding of the fruits in a variable', 'codes <- as.numeric(factor(df$fruit))\nplot(codes, df$amount, type = "l")', true);
		expectSmell('histogram of the coding of the fruits', 'hist(as.numeric(factor(df$fruit)))', true);
		expectSmell('histogram of the fruits', 'hist(factor(df$fruit), df$amount, type = "l")', true);
		expectSmell('connected scatter plot over the coding of the fruits', 'plot(as.numeric(factor(df$fruit)), df$amount, type = "b")', true);
		expectSmell('lines over the coding of the fruits added to a scatter plot', 'plot(df$amount, df$amount)\nlines(as.numeric(factor(df$fruit)), df$amount)', true);
	});

	describe('no smells', () => {
		expectSmell('bar plot of the amounts per fruit', 'barplot(df$amount, names.arg = df$fruit)', false);
		expectSmell('bar plot of the counts of the fruits', 'barplot(table(df$fruit))', false);
		expectSmell('histogram of the amounts', 'hist(df$amount)', false);
		expectSmell('scatter plot over the coding of the fruits', 'plot(as.numeric(factor(df$fruit)), df$amount)', false);
	});
}));
