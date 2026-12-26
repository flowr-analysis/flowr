import { assert, describe, test } from 'vitest';
import { withTreeSitter } from '../_helper/shell';
import { analyze } from '../_helper/analyzer';
import { executeLintingRule } from '../../../src/linter/linter-executor';
import type { LintingRuleNames } from '../../../src/linter/linter-rules';
import { detectPotentialCasings } from '../../../src/linter/rules/naming-convention';

/* R reads a name in backticks as the name itself, so a rule must find the same whether `@` is dropped or a backtick */
describe('names in backticks', withTreeSitter(parser => {
	async function findings(rule: LintingRuleNames, code: string) {
		const { results } = await executeLintingRule(rule, await analyze(parser, code)) as { results?: { certainty: string, loc?: readonly number[] }[] };
		return results?.map(r => `${r.certainty}@${r.loc?.[0]}`).sort();
	}
	test.each<[LintingRuleNames, string, number]>([
		['network-functions', '@POST@("http://example.com")', 1],
		['network-functions', 'library(@httr@)\n@GET@("http://example.com")', 1],
		['deprecated-functions', '@all_equal@(foo)', 1],
		['no-leaked-credentials', '@password_label@ <- "Password:"', 0],
		['roxygen-arguments', '#\' @param h this is a param\n@f@ <- function(h) h\n#\' @inheritParams f\n#\' @param t another\ng <- function(h, t) h + t', 0],
		['file-path-validity', '"a.csv" |> @read.csv@()', 1],
		['undefined-symbol', 'e <- new.env()\ne$@att3@ <- 4\nattach(e)\nprint(att3)', 0]
	])('%s: %s', async(rule, code, expected) => {
		const plain = await findings(rule, code.replaceAll('@', (_, at: number) => code.startsWith('@param', at) || code.startsWith('@inherit', at) ? '@' : ''));
		assert.lengthOf(plain ?? [], expected);
		assert.deepStrictEqual(await findings(rule, code.replaceAll('@', (_, at: number) => code.startsWith('@param', at) || code.startsWith('@inherit', at) ? '@' : '`')), plain);
	});

	test('the package of a library call', async() => {
		const { dependencies } = await (await analyze(parser, 'library(`dplyr`)')).query([{ type: 'dependencies' }]);
		assert.deepStrictEqual(dependencies.library.map(l => l.value), ['dplyr']);
	});

	test('a name that is only the ignored prefix has no casing', () => {
		assert.deepStrictEqual(detectPotentialCasings('g_', 'g_'), []);
	});
}));
