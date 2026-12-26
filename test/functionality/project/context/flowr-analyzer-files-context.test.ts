import { assert, describe, test } from 'vitest';
import { FlowrAnalyzerBuilder } from '../../../../src/project/flowr-analyzer-builder';
import { FlowrInlineTextFile } from '../../../../src/project/context/flowr-file';
import { FlowrConfig } from '../../../../src/config';
import { TreeSitterExecutor } from '../../../../src/r-bridge/lang-4.x/tree-sitter/tree-sitter-executor';

/* windows joins paths with backslashes, so lookups must not depend on the separator a file was added with */
describe('file lookup is independent of the path separator', () => {
	async function files(...paths: readonly string[]) {
		const analyzer = await new FlowrAnalyzerBuilder().setEngine('tree-sitter').build();
		for(const p of paths) {
			analyzer.addFile(new FlowrInlineTextFile(p, 'x'));
		}
		return analyzer.inspectContext().files;
	}
	test('forward slashes looked up with backslashes', async() => {
		const ctx = await files('/pkg/R/survey.csv');
		assert.isTrue(ctx.hasCached('\\pkg\\R\\survey.csv'));
		assert.isDefined(ctx.getFileByPath('\\pkg\\R\\survey.csv'));
		assert.strictEqual(ctx.exists('\\pkg\\R\\Survey.csv', true), '/pkg/R/survey.csv');
	});
	test('backslashes looked up with forward slashes', async() => {
		const ctx = await files('C:\\pkg\\R\\survey.csv');
		assert.isTrue(ctx.hasCached('C:/pkg/R/survey.csv'));
		assert.strictEqual(ctx.exists('C:/pkg/R/SURVEY.csv', true), 'C:\\pkg\\R\\survey.csv');
	});
});

describe('requests', () => {
	test('a missing file is reported plainly', async() => {
		const analyzer = await new FlowrAnalyzerBuilder().setEngine('tree-sitter').build();
		assert.throws(() => analyzer.inspectContext().files.resolveRequest({ request: 'file', content: 'nosuch.R' }), /^File nosuch\.R not found in context\.$/);
	});
});

describe('builder', () => {
	test('leaves the config of the caller alone and takes the last engine', async() => {
		const config = FlowrConfig.default();
		const before = FlowrConfig.clone(config);
		const analyzer = await new FlowrAnalyzerBuilder().setParser(new TreeSitterExecutor()).setConfig(config)
			.configure('solver.evalStrings', false).setEngine('r-shell').setEngine('tree-sitter').build();
		assert.deepStrictEqual(config, before);
		assert.isFalse(analyzer.flowrConfig.solver.evalStrings);
		assert.strictEqual(analyzer.parserInformation().name, 'tree-sitter');
	});
});
