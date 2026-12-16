import type { BrandedIdentifier } from './identifier';
import { uniqueArrayMerge } from '../../util/collections/arrays';

export enum MeasurementLevel {
	Nominal = 'nominal',
	Ordinal = 'ordinal',
	Interval = 'interval',
	Ratio = 'ratio'
}

export interface MeasurementCase {
	readonly when:   Readonly<Record<BrandedIdentifier, string>>
	readonly yields: MeasurementLevel
}

export interface MeasurementByArguments {
	readonly defaults?: Readonly<Record<BrandedIdentifier, string>>
	readonly cases:     readonly MeasurementCase[]
}

export type ScaleFacts =
	| { readonly yields: MeasurementLevel }
	| { readonly yieldsBy: MeasurementByArguments }
	| { readonly keeps: BrandedIdentifier };

export const formalsDecidingWith = (by: MeasurementByArguments): readonly BrandedIdentifier[] =>
	uniqueArrayMerge(Object.keys(by.defaults ?? {}), by.cases.flatMap(c => Object.keys(c.when)));

const keyOf = (value: unknown): string | undefined =>
	typeof value === 'string' ? value : typeof value === 'boolean' ? (value ? 'TRUE' : 'FALSE') : undefined;

const matches = (when: MeasurementCase['when'], values: ReadonlyMap<BrandedIdentifier, unknown>): boolean | undefined => {
	let known = true;
	for(const [formal, wanted] of Object.entries(when)) {
		const key = keyOf(values.get(formal));
		if(key === undefined) {
			known = false;
		} else if(key !== wanted) {
			return false;
		}
	}
	return known ? true : undefined;
};

export const levelYieldedWith = (by: MeasurementByArguments, values: ReadonlyMap<BrandedIdentifier, unknown>): MeasurementLevel | undefined => {
	for(const c of by.cases) {
		const match = matches(c.when, values);
		if(match !== false) {
			return match ? c.yields : undefined;
		}
	}
	return undefined;
};
