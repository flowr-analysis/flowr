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
}

/** Told what the analysis does next and how far it is. It runs synchronously within the analysis, so it must be fast. */
export type AnalysisProgressListener = (phase: AnalysisPhase, progress?: AnalysisProgress) => void;
