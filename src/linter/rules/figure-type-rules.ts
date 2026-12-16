import {
	ConnectedScatter,
	Distribution,
	type FigureType,
	LinePlot
} from '../../taint-analysis/predefined/figure-type-analysis';
import { EntityFacet } from '../../dataflow/environments/entity-facet';
import { Nominal, type variableTypeDomain } from '../../taint-analysis/predefined/variable-type-analysis';
import type { AbstractValue } from '../../abstract-interpretation/domains/abstract-domain';

export interface FigureTypeRule {
	readonly id:         string
	readonly figure:     readonly FigureType[]
	readonly channel:    EntityFacet
	readonly variable:   AbstractValue<typeof variableTypeDomain>
	readonly severity:   'error' | 'warning'
	readonly message:    string
	readonly suggestion: string
}

export const FigureTypeRules: readonly FigureTypeRule[] = [
	{
		id:         'line-over-nominal',
		figure:     [LinePlot, ConnectedScatter],
		channel:    EntityFacet.X,
		variable:   Nominal,
		severity:   'error',
		message:    'Line plot over nominal values',
		suggestion: 'use a bar plot instead'
	},
	{
		id:         'distribution-of-nominal',
		figure:     [Distribution],
		channel:    EntityFacet.X,
		variable:   Nominal,
		severity:   'error',
		message:    'Distribution plot of nominal values',
		suggestion: 'use a bar plot of the counts instead'
	}
];
