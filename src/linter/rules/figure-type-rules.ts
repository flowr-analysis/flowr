import {
	ConnectedScatter,
	type FigureAxis,
	type FigureType,
	Histogram,
	LinePlot
} from '../../taint-analysis/predefined/figure-type-analysis';
import { Nominal, type variableTypeDomain } from '../../taint-analysis/predefined/variable-type-analysis';
import type { AbstractValue } from '../../abstract-interpretation/domains/abstract-domain';

export interface FigureTypeRule {
	readonly id:         string
	readonly figure:     readonly FigureType[]
	readonly axis:       FigureAxis
	readonly variable:   AbstractValue<typeof variableTypeDomain>
	readonly severity:   'error' | 'warning'
	readonly message:    string
	readonly suggestion: string
}

export const FigureTypeRules: readonly FigureTypeRule[] = [
	{
		id:         'line-over-nominal',
		figure:     [LinePlot, ConnectedScatter],
		axis:       'x',
		variable:   Nominal,
		severity:   'error',
		message:    'Line plot over nominal values',
		suggestion: 'use a bar plot instead'
	},
	{
		id:         'histogram-of-nominal',
		figure:     [Histogram],
		axis:       'x',
		variable:   Nominal,
		severity:   'error',
		message:    'Histogram of nominal values',
		suggestion: 'use a bar plot of the counts instead'
	}
];
