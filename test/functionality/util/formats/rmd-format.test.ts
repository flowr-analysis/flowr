import { assert, describe, test } from 'vitest';
import { Node } from 'commonmark';
import {
	type CodeBlock,
	FlowrRMarkdownFile,
	isRCodeBlock,
	parseRMarkdownFile,
	restoreBlocksWithoutMd,
	withInlineCode
} from '../../../../src/project/plugins/file-plugins/files/flowr-rmarkdown-file';
import { FlowrInlineTextFile, FlowrTextFile } from '../../../../src/project/context/flowr-file';
import { FlowrAnalyzerContext } from '../../../../src/project/context/flowr-analyzer-context';
import { FlowrConfig } from '../../../../src/config';
import { FlowrAnalyzerBuilder } from '../../../../src/project/flowr-analyzer-builder';
import type { SlicingCriterion } from '../../../../src/slicing/criterion/parse';
import { withTreeSitter } from '../../_helper/shell';

describe('rmd', () => {

	test('load with child', () => {
		const ctx = new FlowrAnalyzerContext(FlowrConfig.default());
		const file = FlowrRMarkdownFile.from(new FlowrTextFile('test/testfiles/notebook/parent.Rmd'), ctx);
		const content = file.content();
		assert.equal(content, `
x <- "the cake is"




x <- paste(x, "a lie")

print(x)

`);
	});


	describe('utility functions', () => {
		test.each([
			/* Positive Cases           */
			['{r}',                 true],
			['{R}',                 true],
			['{r, some.options=5}', true],
			['{r, name, option=3}', true],
			['{r some.options=5}',  true],
			['{R name, option=3}',  true],
			/* Negative Cases           */
			['{rust}',              false],
			['{c}',                 false],
			['r',                   false],
			/* blocks knitr and quarto only show: pandoc's class, an escaped chunk, other engines */
			['{.r}',                false],
			['{{r}}',               false],
			['{{r, echo=FALSE}}',   false],
			['{.python}',           false],
			['{python}',            false],
			['{bash}',              false],
			['{sql}',               false],
			['{.python label="{r}"}', false],
			['{r, fig.cap="{a}"}',  true],
			['{r label, eval=TRUE}', true],
		])('isRCodeBlock(\'%s\') -> %s', (str, expected) => {
			const node = new Node('code_block');
			node.literal = 'Test';
			node.info = str;
			assert.equal(isRCodeBlock(node), expected);
		});


		test.each([
			[ // #1 - simple
				[
					{
						options:  new Map<string, string>(),
						code:     'Hello World\n',
						header:   '',
						startpos: {
							line: 1,
							col:  1
						}
					},
					{
						options:  new Map<string, string>(),
						code:     'Hello World\n',
						header:   '',
						startpos: {
							line: 2,
							col:  1
						}
					}
				],
				2,
				'Hello World\nHello World\n'
			],
			[ // #2 - new lines at end
				[
					{
						options:  new Map<string, string>(),
						code:     'Hello World\n',
						header:   '',
						startpos: {
							line: 1,
							col:  1
						}
					},
					{
						options:  new Map<string, string>(),
						code:     'Hello World\n',
						header:   '',
						startpos: {
							line: 2,
							col:  1
						}
					}
				],
				4,
				'Hello World\nHello World\n\n\n'
			],
			[ // #3 - new lines between and at end
				[
					{
						options:  new Map<string, string>(),
						code:     'Hello World\n',
						header:   '',
						startpos: {
							line: 1,
							col:  1
						}
					},
					{
						options:  new Map<string, string>(),
						code:     'Hello World\n',
						header:   '',
						startpos: {
							line: 5,
							col:  1
						}
					}
				],
				7,
				'Hello World\n\n\n\nHello World\n\n\n'
			]
		])('resotre block (%#)', (blocks, lines, expected) => {
			const restored = restoreBlocksWithoutMd(blocks, lines);
			assert.equal(restored, expected);
		});
	});


	test('load simple', () => {
		const data = FlowrRMarkdownFile.from(new FlowrTextFile('test/testfiles/notebook/example.Rmd'), new FlowrAnalyzerContext(FlowrConfig.default()));
		assert.deepEqual({ blocks: data.rmd.blocks, options: data.rmd.options }, {
			blocks: [
				{
					header:   '{r}',
					code:     'test <- 42\ncat(test)\n',
					options:  new Map<string, string>(),
					startpos: {
						col:  0,
						line: 11,
					},
				},
				{
					header:   '{r abc}',
					code:     'x <- "Hello World"\n',
					options:  new Map<string, string>(),
					startpos: {
						col:  0,
						line: 17,
					},
				},
				{
					header:   '{r ops, echo=FALSE}',
					code:     '  cat("Hi")\n',
					options:  new Map<string, string>([['echo', 'FALSE']]),
					startpos: {
						col:  0,
						line: 22,
					},
				},
				{
					header:   '{r, echo=FALSE}',
					code:     '#| cache=FALSE\ncat(test)\n',
					options:  new Map<string, string>([['echo', 'FALSE'], ['cache', 'FALSE']]),
					startpos: {
						col:  0,
						line: 28,
					},
				},
				{
					header:   '{r, test}',
					code:     'v <- c(1,2,3)\n',
					options:  new Map<string, string>(),
					startpos: {
						col:  0,
						line: 39,
					},
				}
			],
			options: { title: 'Sample Document', output: 'pdf_document' }
		});
	});

	test('load from str', () => {
		const data = FlowrRMarkdownFile.from(new FlowrInlineTextFile('foo.Rmd', `---
test: 1
---

# Hello World

\`\`\`{r}
print(42)
\`\`\`
		`), new FlowrAnalyzerContext(FlowrConfig.default()));

		assert.deepEqual({ blocks: data.rmd.blocks, options: data.rmd.options }, {
			blocks: [
				{
					header:   '{r}',
					code:     'print(42)\n',
					options:  new Map<string, string>(),
					startpos: {
						col:  0,
						line: 8,
					},
				},
			],
			options: {
				test: 1,
			}
		});
	});


	test('do not load with overridden engine', () => {
		const data = FlowrRMarkdownFile.from(new FlowrInlineTextFile('foo.Rmd', `
\`\`\`{r}
print(42)
\`\`\`


\`\`\`{r engine='python'}
print(42)
\`\`\`

\`\`\`{python}
print(42)
\`\`\`
		`), new FlowrAnalyzerContext(FlowrConfig.default()));

		assert.deepEqual({ blocks: data.rmd.blocks, options: data.rmd.options }, {
			blocks: [
				{
					code:     'print(42)\n',
					options:  new Map<string, string>(),
					header:   '{r}',
					startpos: {
						col:  0,
						line: 3,
					}
				}
			],
			options: {}
		});
	});

	test('do not use block with eval=FALSE', () => {
		const data = FlowrRMarkdownFile.from(new FlowrInlineTextFile('foo.Rmd', `
\`\`\`{r eval=FALSE}
print(42)
\`\`\`


\`\`\`{r eval=F}
print(42)
\`\`\`

\`\`\`{r}
print(42)
\`\`\`
		`), new FlowrAnalyzerContext(FlowrConfig.default()));

		assert.deepEqual(data.executableCells, [
			{
				header:   '{r}',
				code:     'print(42)\n',
				options:  new Map<string, string>(),
				startpos: {
					col:  0,
					line: 12,
				}
			}
		]);
	});

	test('merged content skips eval=FALSE blocks but keeps line numbers', () => {
		const data = FlowrRMarkdownFile.from(new FlowrInlineTextFile('foo.Rmd', `\`\`\`{r, eval=FALSE}
stop("no")
\`\`\`

\`\`\`{r}
write.csv(1, "out.csv")
\`\`\`
`), new FlowrAnalyzerContext(FlowrConfig.default()));

		assert.equal(data.content(), '\n'.repeat(5) + 'write.csv(1, "out.csv")\n\n');
	});

	test('merged content skips quarto-style eval: false', () => {
		const data = FlowrRMarkdownFile.from(new FlowrInlineTextFile('foo.qmd', `\`\`\`{r}
#| eval: false
stop("no")
\`\`\`

\`\`\`{r}
write.csv(1, "out.csv")
\`\`\`
`), new FlowrAnalyzerContext(FlowrConfig.default()));

		assert.equal(data.content(), '\n'.repeat(6) + 'write.csv(1, "out.csv")\n\n');
	});

	describe('global chunk options', () => {
		/** the code of every chunk that survives the eval resolution */
		const executed = (content: string) => FlowrRMarkdownFile.from(
			new FlowrInlineTextFile('foo.Rmd', content), new FlowrAnalyzerContext(FlowrConfig.default())
		).executableCells.map(c => c.code.trim());

		test('quarto frontmatter execute defaults', () => {
			assert.deepEqual(executed(`---
title: Sample
execute:
  eval: false
---

\`\`\`{r}
skipped()
\`\`\`

\`\`\`{r, eval=TRUE}
kept()
\`\`\`
`), ['kept()']);
		});

		test('rmarkdown frontmatter knitr opts_chunk defaults', () => {
			assert.deepEqual(executed(`---
title: Sample
knitr:
  opts_chunk:
    eval: false
---

\`\`\`{r}
skipped()
\`\`\`

\`\`\`{r}
#| eval: true
kept()
\`\`\`
`), ['#| eval: true\nkept()']);
		});
	});

	describe('error tolerant chunks', withTreeSitter(parser => {
		const fileOf = (content: string) => FlowrRMarkdownFile.from(new FlowrInlineTextFile('foo.Rmd', content), new FlowrAnalyzerContext(FlowrConfig.default()));
		const chunk = (header: string, code: string) => `\`\`\`${header}\n${code}\n\`\`\`\n`;

		test.each([
			['{r, error=TRUE}', true],
			['{r, error=T}', true],
			['{r}\n#| error: true', true],
			['{r, error=FALSE}', false],
			['{r}', false]
		])('%s goes on after an error: %s', (header, expected) => {
			const file = fileOf(chunk(header, 'stop("no")') + '\n' + chunk('{r}', 'x <- 1'));
			const lines = file.content().toString().split('\n');
			assert.notInclude(file.content().toString(), 'tryCatch');
			assert.strictEqual(file.continuesAfterErrorAt(lines.indexOf('stop("no")') + 1), expected);
			assert.isFalse(file.continuesAfterErrorAt(lines.indexOf('x <- 1') + 1));
		});

		/* checked with knitr */
		test.each([
			['keeps what is bound before the error', ['x <- 1', 'stop("a")', 'print(x)'], ['x <- 1', 'print(x)']],
			['runs what follows the error', ['stop("a")', 'x <- 1', 'print(x)'], ['x <- 1', 'print(x)']],
			['adds no code of its own', ['undefined_fn()', 'x <- 1', 'print(x)'], ['x <- 1', 'print(x)']],
			['keeps the binding a failing one does not replace', ['x <- 1', 'x <- stop("a")', 'print(x)'], ['x <- 1', 'x <- stop("a")', 'print(x)']],
			['keeps the binding a failing call does not replace', ['g <- function(v) stop("a")', 'x <- 1', 'x <- 1 + g(3)', 'print(x)'], ['g <- function(v) stop("a")', 'x <- 1', 'x <- 1 + g(3)', 'print(x)']]
		])('a chunk %s', async(_, code, expected) => {
			const analyzer = await new FlowrAnalyzerBuilder().setParser(parser).build();
			analyzer.addFile(new FlowrInlineTextFile('foo.Rmd', chunk('{r, error=TRUE}', code.join('\n'))));
			analyzer.addRequest({ request: 'file', content: 'foo.Rmd' });
			const criterion: SlicingCriterion = `${code.length + 1}@print`;
			const result = await analyzer.query([{ type: 'static-slice', criteria: [criterion] }]);
			assert.deepStrictEqual(Object.values(result['static-slice'].results).map(r => r.reconstruct?.code), [expected.join('\n')]);
		});
	}));

	describe('quarto include shortcodes', () => {
		test('an include is resolved like a knitr child', () => {
			const ctx = new FlowrAnalyzerContext(FlowrConfig.default());
			const file = FlowrRMarkdownFile.from(new FlowrTextFile('test/testfiles/notebook/include-parent.qmd'), ctx);
			assert.equal(file.content(), '\n\n\n\n\nx <- "the cake is"\n\n\n\nx <- paste(x, "a lie")\n\nprint(x)\n\n');
		});

		test.each([
			['{{< include child.Rmd >}}', 'child.Rmd'],
			['{{< include "child.Rmd" >}}', 'child.Rmd'],
			['{{<include child.Rmd>}}', 'child.Rmd'],
			['text {{< include sub/child.Rmd >}} more', 'sub/child.Rmd']
		])('the shortcode %s yields a child block', (line, expected) => {
			const blocks = parseRMarkdownFile(`${line}\n`).blocks;
			assert.deepEqual(blocks.map(b => b.options.get('child')), [expected]);
		});

		test('blocks stay ordered by line', () => {
			const blocks = parseRMarkdownFile(`\`\`\`{r}
first()
\`\`\`

{{< include child.Rmd >}}

\`\`\`{r}
last()
\`\`\`
`).blocks;
			assert.deepEqual(blocks.map(b => b.startpos.line), [2, 5, 8]);
		});
	});

	describe('yaml cell options', () => {
		const optionsOf = (content: string) => parseRMarkdownFile(content).blocks[0].options;

		test('a block scalar spanning several lines is parsed', () => {
			assert.deepEqual([...optionsOf(`\`\`\`{r}
#| fig-cap: |
#|   A long caption
#|   that continues
#| eval: false
x <- 1
\`\`\`
`)], [['fig-cap', 'A long caption\nthat continues\n'], ['eval', 'false']]);
		});

		test('quarto dashed option names survive', () => {
			assert.deepEqual(optionsOf(`\`\`\`{r}
#| out-width: 50%
#| fig-align: center
x <- 1
\`\`\`
`).get('out-width'), '50%');
		});

		test('knitr key=value behind the marker still works', () => {
			assert.deepEqual([...optionsOf(`\`\`\`{r}
#| cache=FALSE
x <- 1
\`\`\`
`)], [['cache', 'FALSE']]);
		});
	});
	describe('inline code', () => {
		test('is found outside code blocks, at the column of its expression', () => {
			assert.deepStrictEqual(parseRMarkdownFile('---\ndate: "`r Sys.Date()`"\n---\nA `r x` and `{r} y + 1`, not `x`.\n\n```{r}\n`r z`\n```\n').inline, [
				{ code: 'Sys.Date()', line: 2, col: 11 },
				{ code: 'x', line: 4, col: 6 },
				{ code: 'y + 1', line: 4, col: 18 }
			]);
		});
		test('is none within a chunk of a comment', () => {
			assert.deepStrictEqual(parseRMarkdownFile('<!--\n```{r}\n# `r x`\n```\n-->\n`r y`\n').inline, [{ code: 'y', line: 6, col: 4 }]);
		});
		test('is spliced into the code at its place', () => {
			assert.strictEqual(restoreBlocksWithoutMd(withInlineCode([], [{ code: 'x', line: 2, col: 4 }, { code: 'y', line: 2, col: 10 }]), 2), '\n   x;    y\n');
		});
		test('stays between the chunks around it if one before it grew', () => {
			const chunk = (code: string, line: number): CodeBlock => ({ code, options: new Map(), header: '{r}', startpos: { line, col: 0 } });
			const restored = restoreBlocksWithoutMd(withInlineCode([chunk('a\nb\nc\nd\ne\nf\n', 2), chunk('g\n', 7)], [{ code: 'x', line: 4, col: 1 }, { code: 'y', line: 9, col: 1 }]), 9);
			assert.strictEqual(restored.trim(), 'a\nb\nc\nd\ne\nf\nx\ng\ny');
		});
	});
});
