import { AmbientStateName, KeyedState } from '../../../../dataflow/environments/ambient-state-name';

/** What runs the cells of a notebook, which decides the state each cell starts afresh with, see {@link RunnerFreshState}. */
export enum CellRunner {
	/** one R session running cell after cell: a console, the `# %%` cells of a script, or `Sweave` */
	Session = 'session',
	/** knitr, which knits R Markdown, Quarto, and knitr Sweave documents */
	Knitr = 'knitr',
	Jupyter = 'jupyter'
}

/** Ambient state a runner gives each cell afresh (without its `#`, a keyed family as `par:`), unless one of the package options `keptBy` holds. */
export interface FreshState {
	readonly state:   string
	readonly keptBy?: readonly string[]
}

/**
 * The state each cell the runner runs starts afresh with, whatever the cells before it did. knitr gives each chunk a new plot on a new
 * device with default graphics parameters, unless `opts_knit$set(global.device = TRUE)` keeps one device for all chunks (and with it
 * the graphics parameters) or `global.par = TRUE` the graphics parameters, and runs it in the directory of the document (checked with
 * knitr 1.51, R Markdown, and Quarto). Jupyter gives each cell a new plot, a session keeps everything.
 */
export const RunnerFreshState: Readonly<Record<CellRunner, readonly FreshState[]>> = {
	[CellRunner.Knitr]: [
		{ state: AmbientStateName.plot.slice(1), keptBy: ['global.device'] },
		{ state: `${KeyedState.Par}:`, keptBy: ['global.device', 'global.par'] },
		{ state: AmbientStateName.workingDirectory.slice(1) }
	],
	[CellRunner.Jupyter]: [{ state: AmbientStateName.plot.slice(1) }],
	[CellRunner.Session]: []
};

/** What the runner gives a cell afresh of the state `name`, if anything. */
export const freshStateOf = (runner: CellRunner | undefined, name: string): FreshState | undefined =>
	RunnerFreshState[runner ?? CellRunner.Session].find(f => f.state.endsWith(':') ? name.startsWith(f.state) : name === f.state);
