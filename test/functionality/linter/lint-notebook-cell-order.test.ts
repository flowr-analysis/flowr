import { assert, describe, test } from 'vitest';
import { withTreeSitter } from '../_helper/shell';
import { analyze } from '../_helper/analyzer';
import { FlowrInlineTextFile } from '../../../src/project/context/flowr-file';
import { LintingPrettyPrintContext, LintingResultCertainty, LintingResults, LintQuickFix } from '../../../src/linter/linter-format';
import { LintQuickFixes } from '../../../src/linter/linter-fix';
import { SourceLocation } from '../../../src/util/range';
import { NOTEBOOK_CELL_ORDER, type NotebookCellOrderResult } from '../../../src/linter/rules/notebook-cell-order';

const rmd = (cells: readonly string[]) => cells.map(c => `\`\`\`{r}\n${c}\n\`\`\`\n`).join('\nSome text\n\n');

describe('notebook cell order', withTreeSitter(parser => {
	async function lint(text: string) {
		const analyzer = await analyze(parser, { request: 'file', content: 'nb.Rmd' }, { files: [new FlowrInlineTextFile('nb.Rmd', text)] });
		const result = (await analyzer.query([{ type: 'linter', rules: ['notebook-cell-order'] }])).linter.results['notebook-cell-order'];
		assert.isTrue(result !== undefined && !LintingResults.isError(result));
		return (result as { results: readonly NotebookCellOrderResult[] }).results;
	}
	describe('the lint rule', () => {
		const text = rmd(['summary(model)', 'model <- lm(y ~ x, data = d)', 'd <- data.frame(x = 1:3, y = c(2, 4, 7))']);
		test('flags each read only a cell below provides', async() => {
			const found = await lint(text);
			assert.deepStrictEqual(found.map(f => `${f.name} in cell ${f.cell} from ${f.providers.join()} at ${SourceLocation.format(f.loc)}`), ['model in cell 0 from 1 at nb.Rmd:2.9-13', 'd in cell 1 from 2 at nb.Rmd:8.27']);
			assert.isTrue(found.every(f => f.certainty === LintingResultCertainty.Certain));
		});
		test('a read from a cell above that fails itself or is removed blames that, not the order of the two', async() => {
			const message = async(cells: readonly string[]) => (await lint(rmd(cells))).filter(f => f.cell === 2).map(f => NOTEBOOK_CELL_ORDER.prettyPrint[LintingPrettyPrintContext.Full](f, {}));
			assert.match((await message(['means <- tapply(petal, species, mean)', 'petal <- 1; species <- 1', 'print(means)'])).join(), /that cell fails itself/);
			assert.match((await message(['x <- 1', 'rm(x)', 'print(x)'])).join(), /removed again before this cell/);
		});
		test('moving the cells up as the fixes say makes the notebook run top to bottom', async() => {
			let fixed = text;
			for(let round = 0; round < 3; round++) {
				const fixes = (await lint(fixed)).flatMap(f => f.quickFix ?? []);
				fixed = LintQuickFixes.apply(fixed, fixes);
			}
			assert.deepStrictEqual(await lint(fixed), []);
			assert.match(fixed, /d <- data\.frame[\s\S]*model <- lm[\s\S]*summary\(model\)/);
			assert.include(fixed, 'Some text', 'the prose stays');
		});
		test('one fix reorders a chain of cells that moving one cell up would not mend', async() => {
			const chain = rmd(['print(b)', 'b <- a + 1', 'a <- 1']);
			const fixed = LintQuickFixes.apply(chain, (await lint(chain)).flatMap(f => f.quickFix ?? []));
			assert.deepStrictEqual(await lint(fixed), []);
			assert.match(fixed, /a <- 1[\s\S]*b <- a \+ 1[\s\S]*print\(b\)/);
		});
		test('cells that need each other get a statement moved out, so the notebook runs', async() => {
			const cycle = rmd(['means <- tapply(petal, species, mean)\nx <- 0', 'petal <- iris$Petal.Length\nspecies <- iris$Species\nx <- x + 1']);
			const fixes = (await lint(cycle)).flatMap(f => f.quickFix ?? []);
			assert.isTrue(fixes.length > 0 && fixes.every(f => f.description.startsWith('The cells need each other')));
			assert.deepStrictEqual(await lint(LintQuickFixes.apply(cycle, fixes.slice(0, 1))), []);
		});
		test('the reorders with and without the text are alternatives, each a fix of its own', async() => {
			const [found] = await lint(text);
			assert.deepStrictEqual(LintQuickFix.choices(found).map(fix => fix.map(f => f.description)), [['Reorder the cells to run top to bottom'], ['Reorder the cells with the text above each']]);
		});
		test('a name read several times in a cell is one finding', async() => {
			assert.lengthOf(await lint(rmd(['print(y); print(y + y)', 'y <- 1'])), 1);
		});
		test('a notebook that runs top to bottom has no findings', async() => {
			assert.deepStrictEqual(await lint(rmd(['x <- 1', 'print(x)'])), []);
		});
		test('a script without cells has no findings', async() => {
			assert.deepStrictEqual(await lint('print(y)\ny <- 1'), []);
		});
		test('reading an option a later cell sets is only uncertain', async() => {
			const found = await lint(rmd(['getOption("digits")', 'options(digits = 3)']));
			assert.isTrue(found.length > 0 && found.every(f => f.certainty === LintingResultCertainty.Uncertain));
		});
	});
}));
