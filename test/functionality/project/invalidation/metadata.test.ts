import { assert, describe, test } from 'vitest';
import { build, fresh, inline, request } from './util';
import type { FlowrAnalyzer } from '../../../../src/project/flowr-analyzer';
import { ProjectKind } from '../../../../src/project/context/project-kind';

/** the projectKind, the project name, and the pinned range of every dependency, as a comparable value */
function metadataOf(a: FlowrAnalyzer, pkgs: readonly string[]) {
	const ctx = a.inspectContext();
	return {
		kind:  ctx.files.projectKind(),
		name:  ctx.meta.getProjectName(),
		deps:  ctx.deps.getDependencies().map(p => p.name).sort(),
		range: pkgs.map(p => ctx.deps.inferredRange(p)?.raw)
	};
}

describe('metadata after changes to an analyzed project', () => {
	test('projectKind follows a DESCRIPTION whose Type becomes shiny', async() => {
		const pkg = 'Package: pkg\nVersion: 1.0.0\n';
		const shiny = 'Package: pkg\nVersion: 1.0.0\nType: shiny\n';
		const a = await build();
		a.addFile(inline('DESCRIPTION', pkg), inline('a.R', 'x <- 1'));
		a.addRequest(request('a.R'));
		assert.strictEqual(a.inspectContext().files.projectKind(), ProjectKind.Package);
		a.updateFile('DESCRIPTION', shiny);
		const expected = metadataOf(await fresh({ 'DESCRIPTION': shiny, 'a.R': 'x <- 1' }, ['a.R']), []);
		assert.strictEqual(expected.kind, ProjectKind.ShinyApp);
		assert.deepStrictEqual(metadataOf(a, []), expected);
	});

	test('projectKind follows an app.R that starts using shiny', async() => {
		const files = { 'app.R': 'x <- 1', 'ui.R': '', 'server.R': '' };
		const a = await build();
		a.addFile(...Object.entries(files).map(([p, c]) => inline(p, c)));
		a.addRequest(...Object.keys(files).map(p => request(p)));
		assert.strictEqual(a.inspectContext().files.projectKind(), ProjectKind.Project);
		a.updateFile('app.R', 'library(shiny)\nx <- 1');
		const updated = { 'app.R': 'library(shiny)\nx <- 1', 'ui.R': '', 'server.R': '' };
		assert.deepStrictEqual(metadataOf(a, []), metadataOf(await fresh(updated, Object.keys(updated)), []));
	});

	test('a rig script block added by updateFile declares its dependency', async() => {
		const block = '# /// script\n# [dependencies]\n# jsonlite = "*"\n# ///\nx <- 1';
		const a = await build();
		a.addFile(inline('a.R', 'x <- 1'));
		a.addRequest(request('a.R'));
		assert.deepStrictEqual(metadataOf(a, ['jsonlite']), metadataOf(await fresh({ 'a.R': 'x <- 1' }, ['a.R']), ['jsonlite']));
		a.updateFile('a.R', block);
		const expected = metadataOf(await fresh({ 'a.R': block }, ['a.R']), ['jsonlite']);
		assert.isTrue(expected.deps.includes('jsonlite'));
		assert.deepStrictEqual(metadataOf(a, ['jsonlite']), expected);
	});

	test('the project name follows a DESCRIPTION changed by updateFile', async() => {
		const a = await build();
		a.addFile(inline('DESCRIPTION', 'Package: one\nVersion: 1.0.0\n'), inline('a.R', 'x <- 1'));
		a.addRequest(request('a.R'));
		assert.strictEqual(a.inspectContext().meta.getProjectName(), 'one');
		a.updateFile('DESCRIPTION', 'Package: two\nVersion: 1.0.0\n');
		assert.strictEqual(a.inspectContext().meta.getProjectName(), 'two');
	});

	test('a pinned version follows a renv.lock changed by updateFile', async() => {
		const lock = (v: string) => JSON.stringify({ Packages: { jsonlite: { Version: v } } });
		const a = await build();
		a.addFile(inline('renv.lock', lock('1.0.0')), inline('a.R', 'x <- 1'));
		a.addRequest(request('a.R'));
		assert.deepStrictEqual(metadataOf(a, ['jsonlite']), metadataOf(await fresh({ 'renv.lock': lock('1.0.0'), 'a.R': 'x <- 1' }, ['a.R']), ['jsonlite']));
		a.updateFile('renv.lock', lock('2.0.0'));
		assert.deepStrictEqual(metadataOf(a, ['jsonlite']), metadataOf(await fresh({ 'renv.lock': lock('2.0.0'), 'a.R': 'x <- 1' }, ['a.R']), ['jsonlite']));
	});

	test('updateFile on an added rproject.toml does not throw and the project name follows it', async() => {
		const manifest = (n: string) => `[project]\nname = "${n}"\nr_version = "4.4"\n`;
		const a = await build();
		a.addFile(inline('rproject.toml', manifest('one')), inline('a.R', 'x <- 1'));
		a.addRequest(request('a.R'));
		assert.strictEqual(a.inspectContext().meta.getProjectName(), 'one');
		a.updateFile('rproject.toml', manifest('two'));
		assert.strictEqual(a.inspectContext().meta.getProjectName(), 'two');
	});

	test('a DESCRIPTION Imports list changed by updateFile is what getDependencies reports', async() => {
		const desc = (imports: string) => `Package: p\nVersion: 1.0.0\nImports: ${imports}\n`;
		const a = await build();
		a.addFile(inline('DESCRIPTION', desc('jsonlite')), inline('a.R', 'x <- 1'));
		a.addRequest(request('a.R'));
		assert.deepStrictEqual(metadataOf(a, []), metadataOf(await fresh({ 'DESCRIPTION': desc('jsonlite'), 'a.R': 'x <- 1' }, ['a.R']), []));
		a.updateFile('DESCRIPTION', desc('dplyr'));
		assert.deepStrictEqual(metadataOf(a, []), metadataOf(await fresh({ 'DESCRIPTION': desc('dplyr'), 'a.R': 'x <- 1' }, ['a.R']), []));
	});

	test('a rig script block in a script added after the analysis declares its dependency', async() => {
		const block = '# /// script\n# [dependencies]\n# jsonlite = "*"\n# ///\nx <- 1';
		const a = await build();
		a.addFile(inline('a.R', 'x <- 1'));
		a.addRequest(request('a.R'));
		await a.dataflow();
		a.addFile(inline('b.R', block));
		a.addRequest(request('b.R'));
		assert.deepStrictEqual(metadataOf(a, ['jsonlite']), metadataOf(await fresh({ 'a.R': 'x <- 1', 'b.R': block }, ['a.R', 'b.R']), ['jsonlite']));
	});
});
