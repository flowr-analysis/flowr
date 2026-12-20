import { afterAll, assert, beforeAll, describe, test, vi } from 'vitest';
import type { ClientRequest, IncomingMessage } from 'http';
import { EventEmitter } from 'events';
import { Readable } from 'stream';
import https from 'https';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { queryCommand } from '../../../../../src/cli/repl/commands/repl-query';
import { FlowrAnalyzerBuilder } from '../../../../../src/project/flowr-analyzer-builder';
import { filePathOf } from '../../../../../src/cli/repl/path-input';
import { voidFormatter } from '../../../../../src/util/text/ansi';
import { gitHubLogin } from '../../../../../src/util/fetch';
import { withTreeSitter } from '../../../_helper/shell';

const Served: Readonly<Record<string, string>> = {
	'https://raw.githubusercontent.com/o/r/main/a%2Fq.json': '[{ "type": "dependencies" }]',
	'https://example.com/b.R':                               'library(remote)',
	'https://example.com/path.R':                            'file://test/testfiles/example.R'
};

/** Stands in for `https.get` without any network, stateless as the tests may run at the same time. */
function getServed(target: URL, _: object, answer: (res: IncomingMessage) => void): ClientRequest {
	const content = Served[target.href];
	const res = Object.assign(Readable.from(content === undefined ? [] : [Buffer.from(content)]), { statusCode: content === undefined ? 404 : 200, headers: {} });
	setImmediate(() => answer(res as unknown as IncomingMessage));
	return Object.assign(new EventEmitter(), { setTimeout: () => undefined }) as unknown as ClientRequest;
}

describe('Queries from a file', withTreeSitter(parser => {
	let dir: string;
	beforeAll(() => {
		vi.spyOn(https, 'get').mockImplementation(getServed as typeof https.get);
		dir = fs.mkdtempSync(path.join(os.tmpdir(), 'flowr query-'));
		const write = (name: string, content: unknown) => fs.writeFileSync(path.join(dir, name), JSON.stringify(content));
		write('all.json', [
			{ type: 'dependencies', enabledCategories: ['library'] },
			{ type: 'compound', query: 'call-context', commonArguments: { kind: 'k' }, arguments: [{ callName: 'f', subkind: 's' }] }
		]);
		write('untyped.json', { enabledCategories: ['read'] });
		write('saved.json.txt', [{ type: 'dependencies' }]);
		write('invalid.json', [{ type: 'dependencies', nope: 1 }]);
	});
	afterAll(() => {
		vi.restoreAllMocks();
		fs.rmSync(dir, { recursive: true, force: true });
	});

	async function run(line: string, remote = false, respectProtocols = true): Promise<{ out: string, err: string }> {
		const analyzer = await new FlowrAnalyzerBuilder().setParser(parser).configure('repl.respectProtocols', respectProtocols).build();
		const result = { out: '', err: '' };
		const { remaining } = queryCommand.argsParser(line.replaceAll('$', dir));
		await queryCommand.fn({
			output: {
				formatter: voidFormatter,
				stdout:    s => {
					result.out += s + '\n';
				},
				stderr: s => {
					result.err += s + '\n';
				}
			},
			analyzer, remainingArgs: remaining, remote
		});
		return result;
	}
	const code = 'library(x); read.csv("a"); f(1)';

	test.each([
		['all queries of the file',       `"file://$/all.json" ${code}`,                     ['Libraries', '`f(1)`'], ['Read Data']],
		['a quoted path without a protocol', `'$/saved.json.txt' ${code}`,                ['Libraries'],           []],
		['such a path after the type',    `@dependencies '$/saved.json.txt' ${code}`,      ['Libraries'],           []],
		['a name is no file, and keeps its code', `f ${code}`,                              ['`f(1)`'],              ['Libraries']],
		['only those of the type',        `@dependencies "file://$/all.json" ${code}`,       ['Libraries'],           ['`f(1)`', 'Read Data']],
		['a compound query of the type',  `@call-context "file://$/all.json" ${code}`,       ['`f(1)`'],              ['Libraries']],
		['a query that leaves out its type', `@dependencies "file://$/untyped.json" ${code}`, ['Read Data'],           ['Libraries']]
	])('%s', async(_, line, shown, hidden) => {
		const { out, err } = await run(line);
		assert.strictEqual(err, '');
		shown.forEach(s => assert.include(out, s));
		hidden.forEach(s => assert.notInclude(out, s));
	});

	test.each([
		['a missing file',            '"file://$/none.json" x',          'ENOENT'],
		['no query of the type',      '@linter "file://$/all.json" x',   'it holds no @linter query'],
		['a query with a wrong field', '"file://$/invalid.json" x',       '"nope" is not allowed']
	])('it names the problem with %s', async(_, line, message) => {
		const { out, err } = await run(line);
		assert.strictEqual(out, '');
		assert.include(err, message);
	});

	test.each(['"file://C:\\Users\\fn\\q.json"', '\'C:\\Users\\fn\\q.json\''])('the backslashes of %s stay', file => {
		assert.strictEqual(filePathOf(queryCommand.argsParser(`${file} x`).remaining[0]), 'C:\\Users\\fn\\q.json');
	});

	test('a query and its code from URLs', async() => {
		const { out, err } = await run('https://github.com/o/r/blob/main/a%2Fq.json https://example.com/b.R');
		assert.strictEqual(err, '');
		assert.match(out, /remote.* via library/);
	});

	test('code from a URL is only code, even if it looks like a path', async() => {
		const { out } = await run('@dependencies https://example.com/path.R');
		assert.notInclude(out, 'Libraries');
	});

	test('it says if a URL does not exist', async() => {
		assert.include((await run('@linter https://example.com/none.json x')).err, 'does not exist, or it is private');
	});

	test('a client of the server can not make it access the network', async() => {
		assert.include((await run('https://github.com/o/r/blob/main/a%2Fq.json x', true)).err, 'only a local session may load URLs');
	});

	test.each([
		['https://raw.githubusercontent.com/o/r/main/a', { Authorization: 'Bearer t' }],
		['https://github.com/o/r', {}],
		['https://raw.githubusercontent.com.example.com/a', {}]
	])('the login for GitHub at %s', (url, headers) => {
		assert.deepStrictEqual(gitHubLogin(new URL(url), { GH_TOKEN: 't' }), headers);
		assert.deepStrictEqual(gitHubLogin(new URL(url), {}), {});
	});

	test('a refused URL for the code is reported as such', async() => {
		const { out, err } = await run('@dependencies ftp://example.org/a.R');
		assert.strictEqual(out, '');
		assert.strictEqual(err, 'refusing ftp://example.org/a.R: only https is allowed\n');
	});

	test('without respecting protocols everything is code', async() => {
		const { out, err } = await run('@files "file://$/all.json"', false, false);
		assert.strictEqual(err, '');
		assert.notInclude(out, 'all.json');
	});

	test.each(['http://example.org/q.json', 'ftp://example.org/q.json', 'https://localhost/q.json', 'https://169.254.169.254/q.json'])('%s is refused', async url => {
		assert.include((await run(`@linter ${url} x`)).err, `refusing ${url}`);
	});
}));
