import { assert, describe, test } from 'vitest';
import { withTreeSitter } from '../_helper/shell';
import { type LintingRuleNames, LintingRules } from '../../../src/linter/linter-rules';
import {
	type LintingResult, type LintingRule,
	LintingPrettyPrintContext,
	LintingRuleCertainty, LintingResults
} from '../../../src/linter/linter-format';
import type { MergeableRecord } from '../../../src/util/objects';
import { Q } from '../../../src/search/flowr-search-builder';
import { LintingRuleTag } from '../../../src/linter/linter-tags';
import { executeLintingRule } from '../../../src/linter/linter-executor';
import { FlowrAnalyzerBuilder } from '../../../src/project/flowr-analyzer-builder';

describe('flowR linter', withTreeSitter(parser => {
	test('Error Handling', async() => {
		// Add a new dummy rule that always throws to the ruleset
		(LintingRules as Record<string, unknown>)['dummy'] = {
			createSearch:        () => Q.all(),
			processSearchResult: () => {
				throw new Error('Hello World');
			},
			prettyPrint: {
				[LintingPrettyPrintContext.Query]: _ => 'Dummy Rule',
				[LintingPrettyPrintContext.Full]:  _ => 'Dummy Rule'
			},
			info: {
				name:          'dummy',
				certainty:     LintingRuleCertainty.Exact,
				description:   'Always Throws',
				tags:          [LintingRuleTag.Experimental],
				defaultConfig: () => ({}),
				version:       '0.0.0'
			}
		} as const satisfies LintingRule<LintingResult, MergeableRecord, MergeableRecord>;

		/* the rule set is shared by every test file of the worker, so the dummy must not outlive this test */
		try {
			const analyzer = await new FlowrAnalyzerBuilder()
				.setParser(parser)
				.build();
			analyzer.addRequest('x <- "hi"');

			const result = await executeLintingRule('dummy' as unknown as LintingRuleNames, analyzer, undefined);

			assert(LintingResults.isError(result), 'Dummy Rule should always return Error');
			assert(LintingResults.stringifyError(result).includes('Hello World'));
		} finally {
			delete (LintingRules as Record<string, unknown>)['dummy'];
		}
	});
}));
