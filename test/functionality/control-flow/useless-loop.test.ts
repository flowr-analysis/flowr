import { assert, describe, test } from 'vitest';
import { withTreeSitter } from '../_helper/shell';
import { extractCfg } from '../../../src/control-flow/control-flow-graph';
import { onlyLoopsOnce } from '../../../src/control-flow/useless-loop';
import { SlicingCriterion } from '../../../src/slicing/criterion/parse';
import { analyze } from '../_helper/analyzer';


describe('One Iteration Loop Detection', withTreeSitter(shell => {
	function checkLoop(name: string, code: string, node: SlicingCriterion, expectedLoopsOnlyOnce: boolean) {
		test(name, async() => {
			const analyzer = await analyze(shell, code.trim());
			const dataflow = await analyzer.dataflow();
			const normalize = await analyzer.normalize();
			const cfg = extractCfg(dataflow);

			const actual = onlyLoopsOnce(
				SlicingCriterion.parse(node, normalize.idMap),
				dataflow.graph, cfg,
				normalize,
				analyzer.inspectContext(),
			);
			assert(actual === expectedLoopsOnlyOnce, `Expected to ${expectedLoopsOnlyOnce ? 'loop only once' : 'loop multiple times'}`);
		});
	}

	describe('Simple Cases', () => {
		checkLoop('for (i in c(1))', 'for(i in c(1)) { print(i) }',  '1@for',    true);
		checkLoop('for (i in 1:1)',  'for(i in 1:1)  { print(i) }',  '1@for',    true);

		checkLoop('Always Break',    'repeat { print(42); break; }', '1@repeat', true);
		checkLoop('Simple For with Alias', 'x <- c(1); for(i in x) { print(i) }', '1@for', true);
	});

	describe('Nested Branches', () => {
		checkLoop('Conditional break followed by unconditional', 'repeat { if(x) { break } \n break  }', '1@repeat', true);
		checkLoop('Branch before break', 'repeat { if(u) {} \n break  }', '1@repeat', true);
		checkLoop('Only one is conditional', 'repeat { if(u) { break } \n break  }', '1@repeat', true);
		checkLoop('One does not', 'repeat { if(FALSE) { break } \n break  }', '1@repeat', true);
		checkLoop('Always true', 'repeat { if(u) { break } \n if(TRUE) { break }  }', '1@repeat', true);
		checkLoop('Always false', 'repeat { if(FALSE) { break } \n if(TRUE) { break }  }', '1@repeat', true);
		checkLoop('Both false', 'repeat { if(FALSE) { break } \n if(FALSE) { break }  }', '1@repeat', false);
	});

	describe('Nested Loops', () => {
		checkLoop('Nested in if', 'if(u) { for(i in c(1)) { print(i) } }', '1@for', true);
		checkLoop('Nested in if with break', 'if(u) { for(i in c(1,2)) { print(i); break } }', '1@for', true);

		checkLoop('inner break leaves only the inner loop', 'for(i in 1:3) {\n repeat { break }\n print(i) }', '1@for', false);
		checkLoop('inner return leaves the outer loop too', 'f <- function() for(i in 1:3) {\n repeat { return(1) }\n print(i) }', '1@for', true);
		checkLoop('Nested for, inner breaks 1', 'for(i in 1:10) {\n for(j in 1:10) { break; } }', '2@for', true);
		checkLoop('Nested for, inner breaks 2', 'for(i in 1:10) {\n for(j in 1:10) { break; } }', '1@for', false);

		checkLoop('Nested for, both break 1', 'for(i in 1:10) {\n break; \n for(j in 1:10) { break; } }', '1@for', true);
		checkLoop('Nested for, both break 2', 'for(i in 1:10) { \n for(j in 1:10) { break; } \n break; }', '2@for', true);

		checkLoop('Deeply Nested', 'for(i in 1:10) { repeat { while(TRUE) { break; } } }', '1@while', true);
		checkLoop('Deeply Nested with condition', 'for(i in 1:10) { repeat { while(TRUE) { if(TRUE) { break; } } } }', '1@while', true);
		checkLoop('Deeply Nested with condition', 'for(i in 1:10) { repeat { while(TRUE) { if(FALSE) { break; } } } }', '1@while', false);
	});

	describe('Stopped Loop', () => {
		const loopVariants = ['while (TRUE)', 'repeat', 'for (i in 1:10)', 'for (i in c(1,2))'];
		const stopVariants = ['break', 'return(42)', 'stop(42)', 'stopifnot(FALSE)'];

		for(const loop of loopVariants) {
			for(const stop of stopVariants) {
				const code = `${loop} { print(42); ${stop} }`;
				checkLoop(code, code, `1@${loop.split(' ')[0]}`, true);
			}
		}
	});

	describe('Branches', () => {
		const loopVariants = ['while (TRUE)', 'repeat', 'for (i in 1:10)', 'for (i in c(1,2))'];
		const stopVariants = ['break', 'return(42)', 'stop(42)', 'stopifnot(FALSE)'];
		const branchVariants = ['if (TRUE) { %s }', 'if (u) { %s } else { %s }', 'if (FALSE) {} else { %s }'];


		for(const loop of loopVariants) {
			for(const stop of stopVariants) {
				for(const branch of branchVariants) {
					const code = `${loop} { print(42); ${branch.replaceAll('%s', stop)} }`;
					checkLoop(code, code, `1@${loop.split(' ')[0]}`, true);
				}
			}
		}
	});

	// Negative Tests
	describe('Negative', () => {
		checkLoop('Normal For',     'for (i in c(1,2)) { print(42); }',                                    '1@for',    false);
		checkLoop('Empty For',     'for (i in c(1,2)) {  }',                                               '1@for',    false);
		checkLoop('repeat',         'repeat { print(42); }',                                               '1@repeat', false);
		checkLoop('while',          'while(TRUE) { print(42) }',                                           '1@while',  false);
		checkLoop('stopifnot(TRUE)', 'while(TRUE) { stopifnot(TRUE) }',                                    '1@while',  false);
		checkLoop('unknown while',  'while(x) { print(42) }',                                              '1@while',  false);

		checkLoop('break after next',  'repeat { next; break }',                                           '1@repeat',  false);

		checkLoop('Useful Loop before uselss', 'for (i in c(1,2)) { print(42); }\nrepeat { break; }',      '1@for',    false);
		checkLoop('Useful Loop after  uselss', 'repeat { break; }\nfor (i in c(1,2)) { print(42); }',      '2@for',    false);

		checkLoop('false break', 'for (i in c(1,2)) { if (FALSE) { break } }',                             '1@for',    false);
		checkLoop('nested condition', 'for (i in c(1,2)) { if (TRUE) { if (FALSE) { break } } }',          '1@for',    false);

		describe('Branches', () => {
			const loopVariants = ['while (TRUE)', 'repeat', 'for (i in 1:10)', 'for (i in c(1,2))'];
			const stopVariants = ['break', 'return(42)', 'stop(42)', 'stopifnot(FALSE)'];
			const branchVariants = ['if (FALSE)', 'if (u)'];

			for(const loop of loopVariants) {
				for(const stop of stopVariants) {
					for(const branch of branchVariants) {
						const code = `${loop} { print(42); ${branch} { ${stop} } }`;
						checkLoop(code, code, `1@${loop.split(' ')[0]}`, false);
					}
				}
			}
		});
	});

}));
