import type { Line } from '../util/range';

/** What an analysis is currently busy with, as reported to an {@link AnalysisProgressListener}. */
export enum AnalysisPhase {
	Parse     = 'parsing',
	Normalize = 'normalizing',
	Packages  = 'loading packages',
	Dataflow  = 'dataflow',
	Linking   = 'linking calls and side effects',
	/** The core analysis is done, what is left is the work of whoever asked for it (e.g., a query). */
	Evaluate  = 'evaluating'
}

/** Told what the analysis does next, together with the file and line if known. It runs synchronously within the analysis, so it must be fast. */
export type AnalysisProgressListener = (phase: AnalysisPhase, file?: string, line?: Line) => void;
