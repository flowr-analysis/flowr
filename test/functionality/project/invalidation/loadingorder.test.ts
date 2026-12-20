import { assert, describe, test } from 'vitest';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { build, inline, request } from './util';
import type { FlowrAnalyzer } from '../../../../src/project/flowr-analyzer';
import { FlowrAnalyzerBuilder } from '../../../../src/project/flowr-analyzer-builder';
import { TreeSitterExecutor } from '../../../../src/r-bridge/lang-4.x/tree-sitter/tree-sitter-executor';

/** the loading order as paths (text requests by their content) */
function orderOf(a: FlowrAnalyzer): string[] {
	return a.inspectContext().files.loadingOrder.getLoadingOrder().map(r => r.request === 'file' ? r.content : `text:${r.content}`);
}
async function filesOf(a: FlowrAnalyzer): Promise<(string | undefined)[]> {
	return (await a.normalize()).ast.files.map(f => f.filePath);
}
async function implicit(): Promise<FlowrAnalyzer> {
	return new FlowrAnalyzerBuilder().setParser(new TreeSitterExecutor()).configure('project.implicitSources', ['global.R']).build();
}
const description = (collate: string) => `Package: pkg\nVersion: 1.0\nCollate: ${collate}\n`;
const rmd = (child?: string) => `# doc\n\n\`\`\`{r${child ? `, child='${child}'` : ''}}\n\`\`\`\n`;

describe('loading order after changes', () => {
	test.each([
		{ collate: 'b.R a.R ba.R', requests: ['ba.R', 'a.R', 'b.R'], expected: ['b.R', 'a.R', 'ba.R'] },
		{ collate: 'b.R a.R ba.R', requests: ['R/ba.R', '/pkg/R/a.R', 'R/b.R'], expected: ['R/b.R', '/pkg/R/a.R', 'R/ba.R'] },
		{ collate: 'a.R b.R unix/a.R', requests: ['R/unix/a.R', 'R/b.R', 'R/a.R'], expected: ['R/a.R', 'R/b.R', 'R/unix/a.R'] },
		{ collate: 'a.R', requests: ['R/ba.R', 'R/c.R', 'R/a.R'], expected: ['R/a.R', 'R/ba.R', 'R/c.R'] }
	])('Collate $collate orders $requests by whole file names', async({ collate, requests, expected }) => {
		const a = await build();
		a.addFile(inline('DESCRIPTION', description(collate)), ...requests.map(r => inline(r, 'x <- 1')));
		a.addRequest(...requests.map(request));
		assert.deepStrictEqual(orderOf(a), expected);
	});

	test('DESCRIPTION Collate added after the requests reorders them', async() => {
		const a = await build();
		a.addFile(inline('a.R', 'x <- 1'), inline('b.R', 'y <- 2'));
		a.addRequest(request('a.R'), request('b.R'));
		assert.deepStrictEqual(orderOf(a), ['a.R', 'b.R']);
		a.addFile(inline('DESCRIPTION', description('b.R a.R')));
		const f = await build();
		f.addFile(inline('a.R', 'x <- 1'), inline('b.R', 'y <- 2'), inline('DESCRIPTION', description('b.R a.R')));
		f.addRequest(request('a.R'), request('b.R'));
		assert.deepStrictEqual(orderOf(a), orderOf(f));
		assert.deepStrictEqual(await filesOf(a), await filesOf(f));
	});

	test('DESCRIPTION Collate changed via updateFile reorders the requests', async() => {
		const a = await build();
		a.addFile(inline('a.R', 'x <- 1'), inline('b.R', 'y <- 2'), inline('DESCRIPTION', description('b.R a.R')));
		a.addRequest(request('a.R'), request('b.R'));
		assert.deepStrictEqual(orderOf(a), ['b.R', 'a.R']);
		a.updateFile('DESCRIPTION', description('a.R b.R'));
		const f = await build();
		f.addFile(inline('a.R', 'x <- 1'), inline('b.R', 'y <- 2'), inline('DESCRIPTION', description('a.R b.R')));
		f.addRequest(request('a.R'), request('b.R'));
		assert.deepStrictEqual(orderOf(a), orderOf(f));
		assert.deepStrictEqual(await filesOf(a), await filesOf(f));
	});

	test('DESCRIPTION Collate removed via updateFile restores the chronological order', async() => {
		const a = await build();
		a.addFile(inline('a.R', 'x <- 1'), inline('b.R', 'y <- 2'), inline('DESCRIPTION', description('b.R a.R')));
		a.addRequest(request('a.R'), request('b.R'));
		assert.deepStrictEqual(orderOf(a), ['b.R', 'a.R']);
		a.updateFile('DESCRIPTION', 'Package: pkg\nVersion: 1.0\n');
		const f = await build();
		f.addFile(inline('a.R', 'x <- 1'), inline('b.R', 'y <- 2'), inline('DESCRIPTION', 'Package: pkg\nVersion: 1.0\n'));
		f.addRequest(request('a.R'), request('b.R'));
		assert.deepStrictEqual(orderOf(a), orderOf(f));
	});

	test('a .Rprofile requested after the scripts is moved to the front', async() => {
		const a = await build();
		a.addFile(inline('a.R', 'x <- 1'), inline('.Rprofile', 'options(x = 1)'));
		a.addRequest(request('a.R'));
		assert.deepStrictEqual(orderOf(a), ['a.R']);
		a.addRequest(request('.Rprofile'));
		const f = await build();
		f.addFile(inline('a.R', 'x <- 1'), inline('.Rprofile', 'options(x = 1)'));
		f.addRequest(request('a.R'), request('.Rprofile'));
		assert.deepStrictEqual(orderOf(a), orderOf(f));
		assert.deepStrictEqual(await filesOf(a), await filesOf(f));
	});

	test('duplicate requests appear once in the order and in the AST files', async() => {
		const a = await build();
		a.addFile(inline('a.R', 'x <- 1'), inline('b.R', 'y <- 2'));
		a.addRequest(request('a.R'), request('b.R'));
		assert.deepStrictEqual(orderOf(a), ['a.R', 'b.R']);
		a.addRequest(request('a.R'));
		a.addRequest(request('b.R'));
		assert.deepStrictEqual(orderOf(a), ['a.R', 'b.R']);
		assert.deepStrictEqual(await filesOf(a), ['a.R', 'b.R']);
	});

	test('text and file requests keep the same order after a Collate is added', async() => {
		const a = await build();
		a.addFile(inline('a.R', 'x <- 1'), inline('b.R', 'y <- 2'));
		a.addRequest(request('a.R'), { request: 'text', content: 'z <- 3' }, request('b.R'));
		const before = orderOf(a);
		a.addFile(inline('DESCRIPTION', description('b.R a.R')));
		const f = await build();
		f.addFile(inline('a.R', 'x <- 1'), inline('b.R', 'y <- 2'), inline('DESCRIPTION', description('b.R a.R')));
		f.addRequest(request('a.R'), { request: 'text', content: 'z <- 3' }, request('b.R'));
		assert.deepStrictEqual(orderOf(a), orderOf(f));
		assert.notDeepEqual(orderOf(a), before);
	});

	test('an Rmd child requested first is dropped once the parent is requested and loaded', async() => {
		const a = await build();
		a.addFile(inline('main.Rmd', rmd('c.Rmd')), inline('c.Rmd', rmd()));
		a.addRequest(request('c.Rmd'));
		assert.deepStrictEqual(orderOf(a), ['c.Rmd']);
		a.addRequest(request('main.Rmd'));
		const f = await build();
		f.addFile(inline('main.Rmd', rmd('c.Rmd')), inline('c.Rmd', rmd()));
		f.addRequest(request('c.Rmd'), request('main.Rmd'));
		assert.deepStrictEqual(orderOf(a), orderOf(f));
	});

	test('an Rmd child that stops being a child is ordered again after updateFile', async() => {
		const a = await build();
		a.addFile(inline('main.Rmd', rmd('c.Rmd')), inline('c.Rmd', rmd()));
		a.addRequest(request('main.Rmd'), request('c.Rmd'));
		assert.deepStrictEqual(orderOf(a), ['main.Rmd']);
		a.updateFile('main.Rmd', rmd());
		const f = await build();
		f.addFile(inline('main.Rmd', rmd()), inline('c.Rmd', rmd()));
		f.addRequest(request('main.Rmd'), request('c.Rmd'));
		assert.deepStrictEqual(orderOf(a), orderOf(f));
	});

	test('an Rmd that starts including a requested file drops it after updateFile', async() => {
		const a = await build();
		a.addFile(inline('main.Rmd', rmd()), inline('c.Rmd', rmd()));
		a.addRequest(request('main.Rmd'), request('c.Rmd'));
		assert.deepStrictEqual(orderOf(a), ['main.Rmd', 'c.Rmd']);
		a.updateFile('main.Rmd', rmd('c.Rmd'));
		const f = await build();
		f.addFile(inline('main.Rmd', rmd('c.Rmd')), inline('c.Rmd', rmd()));
		f.addRequest(request('main.Rmd'), request('c.Rmd'));
		assert.deepStrictEqual(orderOf(a), orderOf(f));
	});

	test('an Rmd child changed via updateFile keeps the parent splicing its new content', async() => {
		const a = await build();
		a.addFile(inline('main.Rmd', rmd('c.Rmd')), inline('c.Rmd', rmd()));
		a.addRequest(request('main.Rmd'));
		await a.normalize();
		a.updateFile('c.Rmd', '# doc\n\n```{r}\nq <- 1\n```\n');
		const f = await build();
		f.addFile(inline('main.Rmd', rmd('c.Rmd')), inline('c.Rmd', '# doc\n\n```{r}\nq <- 1\n```\n'));
		f.addRequest(request('main.Rmd'));
		assert.deepStrictEqual(orderOf(a), orderOf(f));
		assert.deepStrictEqual(await filesOf(a), await filesOf(f));
	});

	test('a Collate sort of a file requested after a known order is added', async() => {
		const a = await build();
		a.addFile(inline('a.R', 'x <- 1'), inline('DESCRIPTION', description('a.R b.R')));
		a.addRequest(request('a.R'));
		assert.deepStrictEqual(orderOf(a), ['a.R']);
		a.addFile(inline('b.R', 'y <- 2'));
		a.addRequest(request('b.R'));
		const f = await build();
		f.addFile(inline('a.R', 'x <- 1'), inline('DESCRIPTION', description('a.R b.R')), inline('b.R', 'y <- 2'));
		f.addRequest(request('a.R'), request('b.R'));
		assert.deepStrictEqual(orderOf(a), orderOf(f));
	});

	test('a project folder requested after files were created on disk sees them all', async() => {
		const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hunt-lo-'));
		try {
			fs.writeFileSync(path.join(dir, 'a.R'), 'x <- 1');
			const a = await build();
			a.addRequest({ request: 'project', content: dir });
			const before = orderOf(a);
			fs.writeFileSync(path.join(dir, 'b.R'), 'y <- 2');
			fs.writeFileSync(path.join(dir, 'DESCRIPTION'), description('b.R a.R'));
			a.addRequest({ request: 'project', content: dir });
			const after = orderOf(a);
			const f = await build();
			f.addRequest({ request: 'project', content: dir });
			assert.deepStrictEqual(after, orderOf(f));
			assert.isTrue(before.length <= after.length);
		} finally {
			fs.rmSync(dir, { recursive: true, force: true });
		}
	});

	test('implicit sources in a project folder created after the first analysis', async() => {
		const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hunt-impl-'));
		try {
			fs.writeFileSync(path.join(dir, 'main.R'), 'x <- 1');
			const a = await implicit();
			a.addRequest({ request: 'project', content: dir });
			orderOf(a);
			fs.writeFileSync(path.join(dir, 'global.R'), 'g <- 1');
			a.addRequest({ request: 'project', content: dir });
			const f = await implicit();
			f.addRequest({ request: 'project', content: dir });
			assert.deepStrictEqual(orderOf(a), orderOf(f));
		} finally {
			fs.rmSync(dir, { recursive: true, force: true });
		}
	});

	test('a fork keeps the Collate order of the analyzer it forks', async() => {
		const a = await build();
		a.addFile(inline('a.R', 'x <- 1'), inline('b.R', 'y <- 2'), inline('DESCRIPTION', description('b.R a.R')));
		a.addRequest(request('a.R'), request('b.R'));
		assert.deepStrictEqual(orderOf(a), ['b.R', 'a.R']);
		const forked = await a.fork();
		const f = await build();
		f.addFile(inline('a.R', 'x <- 1'), inline('b.R', 'y <- 2'), inline('DESCRIPTION', description('b.R a.R')));
		f.addRequest(request('a.R'), request('b.R'));
		assert.deepStrictEqual(orderOf(forked), orderOf(f));
	});

	test('a reset analyzer that gets the same files again has the same order', async() => {
		const a = await build();
		a.addFile(inline('a.R', 'x <- 1'), inline('b.R', 'y <- 2'), inline('DESCRIPTION', description('b.R a.R')));
		a.addRequest(request('a.R'), request('b.R'));
		orderOf(a);
		a.reset();
		a.addFile(inline('a.R', 'x <- 1'), inline('b.R', 'y <- 2'), inline('DESCRIPTION', description('b.R a.R')));
		a.addRequest(request('a.R'), request('b.R'));
		const f = await build();
		f.addFile(inline('a.R', 'x <- 1'), inline('b.R', 'y <- 2'), inline('DESCRIPTION', description('b.R a.R')));
		f.addRequest(request('a.R'), request('b.R'));
		assert.deepStrictEqual(orderOf(a), orderOf(f));
	});
});
