import { relative } from 'path';
import { assert, describe, test } from 'vitest';
import { withTreeSitter } from '../_helper/shell';
import { projectEntry } from '../../../src/notebook/notebook-cells';
import { LintingResults } from '../../../src/linter/linter-format';
import { LintQuickFixes } from '../../../src/linter/linter-fix';
import { SourceLocation } from '../../../src/util/range';
import type { ProjectEntryPointResult } from '../../../src/linter/rules/project-entry-point';
import { project } from '../_helper/analyzer';

describe('project entry point', withTreeSitter(parser => {
	async function lint(files: Record<string, string>) {
		const result = (await (await project(parser, files)).query([{ type: 'linter', rules: ['project-entry-point'] }])).linter.results['project-entry-point'];
		assert.isTrue(result !== undefined && !LintingResults.isError(result));
		return (result as { results: readonly ProjectEntryPointResult[] }).results;
	}
	test('a project whose files depend on each other gets a main.R suggested', async() => {
		const found = await lint({ 'plot.R': 'print(total)', 'setup.R': 'total <- 1 + 2' });
		assert.deepStrictEqual(found.map(f => [f.files, f.runs, f.entry]), [[['setup.R', 'plot.R'], true, 'source("setup.R")\nsource("plot.R")\n']]);
		assert.deepStrictEqual(found[0].reads, ['plot.R reads total from setup.R']);
		assert.strictEqual(LintQuickFixes.apply('', found[0].quickFix ?? []), 'source("setup.R")\nsource("plot.R")\n');
		assert.deepStrictEqual(found[0].quickFix?.map(f => relative(process.cwd(), SourceLocation.getFile(f.loc) ?? '')), ['main.R']);
	});
	test('files that do not depend on each other, or a project with an entry, need none', async() => {
		assert.deepStrictEqual(await lint({ 'a.R': 'print(1)', 'b.R': 'print(2)' }), []);
		const withMain = { 'plot.R': 'print(total)', 'setup.R': 'total <- 1 + 2', 'main.R': 'source("setup.R")\nsource("plot.R")' };
		assert.strictEqual(projectEntry(await project(parser, withMain)), 'main.R');
		assert.deepStrictEqual(await lint(withMain), []);
	});
	test('an entry in a subfolder runs only its part of the project', async() => {
		const nested = { 'plot.R': 'print(total)', 'setup.R': 'total <- 1 + 2', 'sub/main.R': 'print(1)' };
		assert.isUndefined(projectEntry(await project(parser, nested)));
		assert.lengthOf(await lint(nested), 1);
	});
	test('the main.R goes into the project root and sources files in subfolders by their paths', async() => {
		const found = await lint({ 'R/a.R': 'x <- 1', 'scripts/b.R': 'y <- x + 1', 'analysis/main.R': 'print(1)' });
		assert.strictEqual(found[0]?.entry, 'source("R/a.R")\nsource("scripts/b.R")\nsource("analysis/main.R")\n');
		assert.deepStrictEqual(found[0]?.quickFix?.map(f => relative(process.cwd(), SourceLocation.getFile(f.loc) ?? '')), ['main.R']);
	});
	test('files in a cycle run in no order', async() => {
		const found = await lint({ 'a.R': 'x <- y', 'b.R': 'y <- x' });
		assert.isFalse(found[0]?.runs);
	});
}));
