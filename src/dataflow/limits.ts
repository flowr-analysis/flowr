import type { FlowrConfig } from '../config';

/** Where the dataflow analysis stops looking for a more precise answer, each with its default and what it bounds. Past any of them, it settles for a coarser one that covers more. */
export const DataflowLimits = {
	depth:        [8, 'How many levels of calls, or of values holding each other, are followed.'],
	alternatives: [64, 'How many possibilities are told apart, such as the calls a value may be seen from, the strings it may be, or the methods of a generic. More count as one unknown, and more pairs of reads and writes of an environment are linked in the order the program runs them.'],
	steps:        [4096, 'How much one question may look at, such as the nodes a search visits.'],
	states:       [50_000, 'How much the walks shared by all calls remember, which bounds the memory of the analysis.']
} as const;

/** The limits in `solver.limits` of the {@link FlowrConfig}, see {@link DataflowLimits} for what each of them bounds. */
export type DataflowLimitValues = { -readonly [Limit in keyof typeof DataflowLimits]: number };

/** The limits {@link FlowrConfig.default} starts from. */
export const DefaultLimits = Object.fromEntries(Object.entries(DataflowLimits).map(([limit, [value]]) => [limit, value])) as Readonly<DataflowLimitValues>;

/** The limits the config of the running analysis states, see {@link useLimitsOf}. */
export const limits: Readonly<DataflowLimitValues> = { ...DefaultLimits };

/** Has everything from here on keep to the limits of `config`, with the defaults for those it does not state. */
export function useLimitsOf(config: FlowrConfig | undefined): void {
	for(const limit of Object.keys(DefaultLimits) as (keyof DataflowLimitValues)[]) {
		(limits as DataflowLimitValues)[limit] = config?.solver.limits?.[limit] ?? DefaultLimits[limit];
	}
}
