import fs from 'fs';
import os from 'os';
import path from 'path';
import { afterAll, assert, beforeAll, describe, test } from 'vitest';
import { withTreeSitter } from '../_helper/shell';
import { FlowrAnalyzerBuilder } from '../../../src/project/flowr-analyzer-builder';
import { RNode } from '../../../src/r-bridge/lang-4.x/ast/model/model';

/** What the code says when it names the package (`rlang::abort("no")`) holds as well when the NAMESPACE imports the name and the code does not. */
describe('What the NAMESPACE imports is the function of that package', withTreeSitter(parser => {
	let root: string;
	beforeAll(() => {
		root = fs.mkdtempSync(path.join(os.tmpdir(), 'flowr-namespace-imports-'));
	});
	afterAll(() => fs.rmSync(root, { recursive: true, force: true }));

	/** whether the (first) function of the package raises an error, calls itself, and takes a function */
	async function answersFor(namespace: string, code: string): Promise<[raises: boolean, recursive: boolean, higherOrder: boolean]> {
		const dir = fs.mkdtempSync(path.join(root, 'p'));
		fs.mkdirSync(path.join(dir, 'R'));
		fs.writeFileSync(path.join(dir, 'DESCRIPTION'), 'Package: p\nVersion: 1.0\nImports: rlang, cli, purrr\n');
		fs.writeFileSync(path.join(dir, 'NAMESPACE'), namespace);
		fs.writeFileSync(path.join(dir, 'R', 'a.R'), code);
		const analyzer = await new FlowrAnalyzerBuilder().setParser(parser).build();
		analyzer.addRequest({ request: 'project', content: dir });
		const { idMap } = await analyzer.normalize();
		const result = await analyzer.query([{ type: 'inspect-exception' }, { type: 'inspect-recursion' }, { type: 'inspect-higher-order' }]);
		const id = Object.keys(result['inspect-recursion'].recursive).find(i => RNode.lexeme(idMap.get(Number(i)))?.includes('function(x'));
		assert.isDefined(id);
		return [(result['inspect-exception'].exceptions[id as unknown as number] ?? []).length > 0, result['inspect-recursion'].recursive[id as unknown as number], result['inspect-higher-order'].higherOrder[id as unknown as number]];
	}

	test.each([
		['importFrom(rlang, abort)', 'abort("no")', 'rlang::abort("no")', [true, false, false]],
		['importFrom(cli, cli_abort)', 'cli_abort("no")', 'cli::cli_abort("no")', [true, false, false]],
		['importFrom(purrr, map)', 'map(x, f)', 'purrr::map(x, f)', [false, true, false]],
		['importFrom(purrr, map)', 'map(x, g)', 'purrr::map(x, g)', [false, false, true]]
	] as const)('%s', async(namespace, imported, named, expected) => {
		const of = (body: string) => `f <- function(x${body.includes('g') ? ', g' : ''}) ${body}\n`;
		assert.deepStrictEqual(await answersFor('', of(named)), [...expected], 'naming the package');
		assert.deepStrictEqual(await answersFor(namespace, of(imported)), [...expected], 'importing the name');
	});

	test('a definition of the package itself is still called', async() => {
		const [, recursive] = await answersFor('importFrom(rlang, abort)', 'f <- function(x) abort(x)\nabort <- function(m) f(m)\n');
		assert.isTrue(recursive);
	});
}));
