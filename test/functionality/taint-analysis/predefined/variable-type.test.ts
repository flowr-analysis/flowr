import { describe, test } from 'vitest';
import { type TaintAnalysisExpectation, testPredefinedTaintAnalysis } from '../helper';
import { decorateLabelContext, label } from '../../_helper/label';
import { Nominal
} from '../../../../src/taint-analysis/predefined/variable-type-analysis';

function testVariableType(name: string, code: string, expectation: TaintAnalysisExpectation): void {
	test(decorateLabelContext(label(name), ['taint']), async() => {
		await testPredefinedTaintAnalysis(code, 'variable-type', expectation);
	});
}

describe('Taint Analysis Variable Type', () => {
	testVariableType('unrelated assignment', 'x <- 1', { '1@x': undefined });
	testVariableType('factor is nominal', 'x <- factor(y)', { '1@x': Nominal });
	testVariableType('as.factor is nominal', 'x <- as.factor(y)', { '1@x': Nominal });
	testVariableType('factor with levels is nominal', 'x <- factor(df$Fruit, levels = df$Fruit)', { '1@x': Nominal });
	testVariableType('the numeric coding of a factor stays nominal', 'x <- as.numeric(factor(y))', { '1@x': Nominal });
	testVariableType('the integer coding of a factor stays nominal', 'x <- as.integer(factor(y))', { '1@x': Nominal });
	testVariableType('nominal passes through an alias', 'x <- factor(y)\nz <- x', { '2@z': Nominal });
});
