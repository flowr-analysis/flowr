import { assert, describe, test } from 'vitest';
import { FlowrNamespaceFile, type NamespaceInfo } from '../../../src/project/plugins/file-plugins/files/flowr-namespace-file';
import { FlowrInlineTextFile } from '../../../src/project/context/flowr-file';
import { label } from '../_helper/label';
import { FlowrAnalyzerBuilder } from '../../../src/project/flowr-analyzer-builder';

function parse(content: string): NamespaceInfo {
	return FlowrNamespaceFile.from(new FlowrInlineTextFile('NAMESPACE', content)).content().current;
}

describe('NAMESPACE files', () => {
	function testDirective(name: string, content: string, expected: Partial<{ exported: string[], s3: [string, string[]][], imported: [string, string[] | 'all'][] }>) {
		test(label(name, ['name-normal'], ['other']), () => {
			const info = parse(content);
			assert.deepStrictEqual(info.exportedSymbols, expected.exported ?? []);
			assert.deepStrictEqual([...info.exportS3Generics], expected.s3 ?? []);
			assert.deepStrictEqual([...info.importedPackages ?? []], expected.imported ?? []);
		});
	}

	testDirective('one export', 'export(a)', { exported: ['a'] });
	testDirective('several in one directive', 'export(a, b)', { exported: ['a', 'b'] });
	testDirective('quoted names', 'export("a", `b`)', { exported: ['a', 'b'] });

	testDirective('a directive over several lines with comments', 'export(a, # first\n  "b#c",\n  d) # done\nimport(dplyr)', { exported: ['a', 'b#c', 'd'], imported: [['dplyr', 'all']] });
	testDirective('a method for the generic of another package', 'S3method(dplyr::filter, foo)', { s3: [['filter', ['foo']]] });
	testDirective('one package', 'import(dplyr)', { imported: [['dplyr', 'all']] });
	testDirective('several packages', 'import(dplyr, tidyr)', { imported: [['dplyr', 'all'], ['tidyr', 'all']] });
	testDirective('a package minus some names', 'import(dplyr, except = c(filter, lag))', { imported: [['dplyr', 'all']] });
	testDirective('selected names', 'importFrom(magrittr, "%>%")', { imported: [['magrittr', ['%>%']]] });

	testDirective('a method by class', 'S3method(print, foo)', { s3: [['print', ['foo']]] });
	testDirective('a method naming its function', 'S3method(print, bar, print_bar_impl)', { s3: [['print', ['bar']]] });

	test.each([
		'export(a, "b")\nexportPattern("^api_")',
		'exportMethods(sin, Math, "+", "[")\nexportClasses(float32, "float64")',
		'S3method(print, foo)\nS3method(format, bar, fmt_bar)\nS3method(summary, baz, method = sum_baz)',
		'constructor(x)\nexport(a)',
		'import(dplyr, except = c(filter))\nimportFrom(magrittr, "%>%", "%<>%")\nimportClassesFrom(methods, ANY)',
		'useDynLib(pkg)\nuseDynLib(other, .registration = TRUE)'
	])('the AST and the plain-text parser agree on %j', async content => {
		const analyzer = await new FlowrAnalyzerBuilder().build();
		const ast = new FlowrNamespaceFile(new FlowrInlineTextFile('NAMESPACE', content), analyzer.context()).content();
		assert.deepStrictEqual(FlowrNamespaceFile.from(new FlowrInlineTextFile('NAMESPACE', content)).content(), ast);
	});
	test('an argument given by name binds by position, as R reads it', () => {
		assert.deepStrictEqual([...parse('S3method(summary, baz, method = sum_baz)').s3MethodFunctions ?? []], [['summary.baz', 'sum_baz']]);
	});
});
