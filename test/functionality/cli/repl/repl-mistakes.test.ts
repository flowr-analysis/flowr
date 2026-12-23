import { afterAll, assert, beforeAll, describe, test } from 'vitest';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { completionSuggestion, computeCompletions, handleString, replCompleter, replProcessAnswer } from '../../../../src/cli/repl/core';
import { FlowrConfig } from '../../../../src/config';
import { FlowrAnalyzerBuilder } from '../../../../src/project/flowr-analyzer-builder';
import { FontStyles, markdownFormatter, voidFormatter } from '../../../../src/util/text/ansi';
import { withTreeSitter } from '../../_helper/shell';

describe('What users get wrong in the repl', withTreeSitter(parser => {
	let dir: string;
	beforeAll(() => {
		/* within a string of R code, a backslash escapes */
		dir = fs.mkdtempSync(path.join(os.tmpdir(), 'flowr-repl-')).replaceAll('\\', '/');
		fs.mkdirSync(path.join(dir, 'a b'));
		fs.mkdirSync(path.join(dir, 'empty'));
		fs.writeFileSync(path.join(dir, 'a b', 'q.json'), '[{ "type": "dependencies" }]');
		fs.writeFileSync(path.join(dir, 'null.json'), 'null');
		fs.mkdirSync(path.join(dir, 'pipe.json'));
		fs.writeFileSync(path.join(dir, 'typeless.json'), '{ "query": "x" }');
	});
	afterAll(() => fs.rmSync(dir, { recursive: true, force: true }));

	async function run(line: string): Promise<{ out: string, err: string, succeeded: boolean }> {
		const analyzer = await new FlowrAnalyzerBuilder().setParser(parser).build();
		const lines = { out: [] as string[], err: [] as string[] };
		const succeeded = await replProcessAnswer(analyzer, { formatter: voidFormatter, stdout: m => lines.out.push(m), stderr: m => lines.err.push(m), allowClipboard: false }, line.replaceAll('$', dir), false);
		return { out: lines.out.join('\n'), err: lines.err.join('\n'), succeeded };
	}

	test.each<[line: string, expected: string]>([
		[':df#',                                        'No R code to analyze'],
		[':query @dependencies',                        'No R code to analyze'],
		[':df# file://$/none.R',                        'Path does not exist'],
		[':query @dependencies file://$/none.R',        'Path does not exist'],
		[':query $/pipe.json x <- 1',                   'is not a regular file'],
		[`:df! ${'1+'.repeat(400)}1`,                   'can be drawn as text'],
		[':df# file:///',                               'refusing to analyze all of'],
		[':df# $/empty',                                'No R code found in'],
		[':df# x <- (',                                 'syntax errors'],
		[':query @linter rules:nope x <- 1',            'Invalid linting rule name(s): nope'],
		[':query {linter} x <- 1',                      'JSON'],
		[':query "[null]" x <- 1',                      'Unknown query type null'],
		[':query @linter tags:nope x <- 1',             'Invalid linting rule tag(s): nope'],
		[':query $/typeless.json x <- 1',               'needs a "type"'],
		[':query @dependencies x <- (',                 'syntax errors'],
		[':query @does-call (9@x:"f") x <- 1',          'match no element of the program'],
		[':query @taint x <- 1',                        'Name what to look for with'],
		[':query @taint definitions:nope x <- 1',       'Unknown taint definition names: nope'],
		[':query $/null.json x <- 1',                   'it must hold a query object'],
		...['origin', 'provenance', 'input-sources', 'inspect-entity', 'inspect-fn-props', 'inspect-fn-guards', 'ambient-access', 'dependencies', 'location-map'].map(q => [`:query @${q} (9@x) x <- 1`, 'match no element of the program'] as [string, string]),
		[':query @absint df-shape (9@x) x <- 1',        'match no element of the program']
	])('%s gets a plain answer', async(line, expected) => {
		const { out, err } = await run(line);
		assert.include(`${out}\n${err}`, expected);
		assert.notMatch(`${out}\n${err}`, /report a bug|issues\/new|rules failed/i);
	});

	test.each<[line: string, code: string | undefined]>([
		['"x <- \\"\\x41\\""', 'x <- "A"'],
		['"x <- 1\\ny"', 'x <- 1\ny'],
		['"C:\\Users"', 'C:\\Users'],
		['"a\tb"', 'a\tb'],
		['\'x <- 1\'', 'x <- 1'],
		['"a" + "b"', '"a" + "b"'],
		['', undefined]
	])('%j is the code written', (line, code) => {
		assert.strictEqual(handleString(line).rCode, code);
	});

	test(':parse keeps the quotes that belong to the code', async() => {
		const { out } = await run(':parse "a" + "b"');
		assert.notInclude(out, 'errors');
	});

	test.each([':help;;:help', ':help; ;:help', ':help;', ':help\t', ':df#\tx <- 1', ':query @linter rules:,deprecated-functions x <- 1'])('%s ignores empty items', async line => {
		assert.strictEqual((await run(line)).err, '');
	});

	test.each([[':help', true], [':nosuchcmd', false], [':nosuchcmd; :help', false], [':df#', false], [':query @linter rules:nope x <- 1', false]])('%s succeeds: %s', async(line, expected) => {
		assert.strictEqual((await run(line)).succeeded, expected);
	});

	test('a missing operand is named as such', async() => {
		assert.include((await run(':parse 1 +')).out, 'Line 1: missing identifier');
	});

	test('a failure outside of a command is reported, and the statements after it still run', async() => {
		const analyzer = await new FlowrAnalyzerBuilder().setParser(parser).build();
		analyzer.parserInformation = () => {
			throw new Error('broken parser');
		};
		const out: string[] = [];
		const err: string[] = [];
		await replProcessAnswer(analyzer, { formatter: voidFormatter, stdout: m => out.push(m), stderr: m => err.push(m), allowClipboard: false }, 'x <- 1; :help', false);
		assert.include(err.join(), 'broken parser');
		assert.include(out.join(), ':query');
	});

	test('a failing completion suggests nothing', () => {
		/* stands for any defect in a completer */
		const line = { length: 1 } as unknown as string;
		assert.throws(() => computeCompletions(line, FlowrConfig.default()));
		assert.deepStrictEqual(replCompleter(line, FlowrConfig.default()), [[], line]);
		assert.strictEqual(completionSuggestion(line, FlowrConfig.default()), '');
	});

	test('markdown output takes every style', () => {
		assert.strictEqual(markdownFormatter.format('x', { style: FontStyles.Underline }), 'x');
		assert.strictEqual(markdownFormatter.format('x', { style: [FontStyles.Bold, FontStyles.Italic] }), '**_x_**');
	});

	test.each([
		[':df# "x <- \\"a;:b\\""'],
		[':df# ~x'],
		[':df# source("$/empty")']
	])('%s is code', async line => {
		const { out, err } = await run(line);
		assert.strictEqual(err, '');
		assert.notInclude(out, 'looks like a path');
	});

	test.each([':query $/a\\ b/q.json library(x)', ':query $/"a b"/q.json library(x)', ':query @dependencies $/a\\ b/q.json library(x)'])('%s reads the file', async line => {
		const { out, err } = await run(line);
		assert.strictEqual(err, '');
		assert.include(out, 'Libraries');
	});

	test('a configured list replaces the one before', async() => {
		const { out } = await run(':query @config +linter.disabledTags=[]; :query @config linter.disabledTags');
		assert.include(out, 'linter.disabledTags=[]');
	});

	test('a package without the function is named', async() => {
		assert.include((await run(':query @function-info paste nosuchpkg')).out, 'No definition known in nosuchpkg');
	});

	test('completions keep what was typed', () => {
		const complete = (line: string) => computeCompletions(line, FlowrConfig.default());
		assert.isTrue(complete(':query @origin (1@"a b")')[0].every(c => c.startsWith('(1@"a b")')));
		assert.deepStrictEqual(complete(':query @config  +')[0], complete(':query @config +')[0]);
		assert.deepStrictEqual(complete('   :query @c')[0], complete(':query @c')[0]);
		assert.notInclude(complete('stats::sd')[0], 'TukeyHSD');
		assert.deepStrictEqual(complete('x <- abc')[0], []);
	});

	test.each([['library(dp', 'dplyr'], ['x <- 1; base::require("ggpl', 'ggplot2'], ["requireNamespace('dplyr", undefined]])('%s completes to the package', (line, expected) => {
		const [packages] = computeCompletions(line, FlowrConfig.default());
		assert.strictEqual(packages[0], expected);
		assert.notInclude(packages, 'dput');
	});

	test.each(['# library(dp', 'mylibrary(dpu', 'library(dplyr, dpu'])('%s names no package', line => {
		assert.notInclude(computeCompletions(line, FlowrConfig.default())[0], 'dplyr');
	});
}));
