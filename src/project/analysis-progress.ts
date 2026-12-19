import type { Line } from '../util/range';

/** What an analysis is currently busy with, as reported to an {@link AnalysisProgressListener}, in the order it happens. */
export enum AnalysisPhase {
	Parse     = 'parse',
	Normalize = 'normalize',
	Packages  = 'packages',
	Dataflow  = 'dataflow',
	/** Linking the calls to what they run */
	Linking   = 'linking',
	/** Propagating the side effects of the linked calls */
	Effects   = 'effects',
	/** The core analysis is done, what is left is the work of whoever asked for it (e.g., a query). */
	Evaluate  = 'evaluate'
}

/** How far an {@link AnalysisPhase} got, as far as it is known. */
export interface AnalysisProgress {
	readonly file?:  string
	readonly line?:  Line
	/** how many of the {@link total} units of work (files, lines, calls, ...) are done */
	readonly done?:  number
	readonly total?: number
	/** what the results are evaluated for, e.g. the query */
	readonly task?:  string
}

/**
 * Helper for the {@link AnalysisProgress} an analysis reports.
 * @helper api
 */
export const AnalysisProgress = {
	name: 'AnalysisProgress',
	/** The share of the phase that is done in percent, `undefined` if it is not known or there is just one unit of work. */
	percent(this: void, { done, total }: AnalysisProgress): number | undefined {
		return done === undefined || total === undefined || total <= 1 ? undefined : Math.min(100, Math.floor(100 * done / total));
	}
} as const;

/** Told what the analysis does next and how far it is. It runs synchronously within the analysis, so it must be fast. */
export type AnalysisProgressListener = (phase: AnalysisPhase, progress?: AnalysisProgress) => void;
