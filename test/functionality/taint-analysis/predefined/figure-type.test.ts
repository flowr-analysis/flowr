import { describe, test } from 'vitest';
import { type TaintAnalysisExpectation, testPredefinedTaintAnalysis } from '../helper';
import { decorateLabelContext, label } from '../../_helper/label';
import { Top } from '../../../../src/abstract-interpretation/domains/lattice';
import {
	Barplot, ConnectedScatter, Distribution, LinePlot, Scatter
} from '../../../../src/taint-analysis/predefined/figure-type-analysis';

function testFigureType(name: string, code: string, expectation: TaintAnalysisExpectation): void {
	test(decorateLabelContext(label(name), ['taint']), async() => {
		await testPredefinedTaintAnalysis(code, 'figure-type', expectation);
	});
}

describe('Taint Analysis Figure Type', () => {
	testFigureType('unrelated assignment', 'x <- 1', { '1@x': undefined });
	testFigureType('hist draws a distribution', 'p <- hist(x)', { '1@p': Distribution });
	testFigureType('boxplot draws a distribution', 'p <- boxplot(x)', { '1@p': Distribution });
	testFigureType('barplot creates a barplot', 'p <- barplot(x)', { '1@p': Barplot });
	testFigureType('plot defaults to a scatter plot', 'p <- plot(x, y)', { '1@p': Scatter });
	testFigureType('plot with type l creates a line plot', 'p <- plot(x, y, type = "l")', { '1@p': LinePlot });
	testFigureType('plot with type l given by position creates a line plot', 'p <- plot(x, y, "l")', { '1@p': LinePlot });
	testFigureType('plot with type h draws bars', 'p <- plot(x, y, type = "h")', { '1@p': Barplot });
	testFigureType('plot with type n draws nothing known', 'p <- plot(x, y, type = "n")', { '1@p': Top });
	testFigureType('plot with an unknown type is unknown', 'p <- plot(x, y, type = t)', { '1@p': Top });
	testFigureType('points on a scatter plot stays a scatter plot', `
		plot(x, y)
		points(x, y)`,
	{ '2@points': Scatter });
	testFigureType('points on a line plot are a connected scatter', `
		plot(x, y, type = "l")
		points(x, y)`,
	{ '2@points': ConnectedScatter });
	testFigureType('lines on a scatter plot are a connected scatter', `
		plot(x, y)
		lines(x, y)`,
	{ '2@lines': ConnectedScatter });
	testFigureType('figure type passes through an alias', `
		p <- hist(x)
		q <- p`,
	{ '2@q': Distribution });
});
