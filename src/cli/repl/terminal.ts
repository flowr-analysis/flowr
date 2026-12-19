import { AnsiCursor, terminalCommand } from '../../util/text/ansi';

/** A stream that may belong to a terminal. */
export interface TerminalStream {
	/** whether a user sits at the other end, not set for a file or a pipe */
	readonly isTTY?: boolean
}

/** The stream drawn on. */
export interface TerminalOutput extends TerminalStream {
	readonly columns?: number
	write(s: string): unknown
}

/** The states of the `OSC 9;4` progress a terminal shows, e.g., in its task bar. */
export const enum TaskbarProgress {
	Hidden  = 0,
	Percent = 1,
	/** busy for an unknown time */
	Busy    = 3
}

/**
 * What the terminal of the user can show, and how to ask for it.
 * @helper api
 */
export const Terminal = {
	name:      'Terminal',
	/** Returns to the start of the current line and empties it. */
	ClearLine: `\r${AnsiCursor.EraseLine}`,
	/** Whether `stdout` is an interactive terminal that may be drawn on (honoring `NO_COLOR`/`TERM=dumb`). */
	isCapable(this: void, env: NodeJS.ProcessEnv, stdout: TerminalStream): boolean {
		return Boolean(stdout.isTTY && !env.NO_COLOR && env.TERM !== 'dumb');
	},
	/** Whether the terminal shows the {@link TaskbarProgress}. Others may take the sequence for a notification. */
	showsTaskbarProgress(this: void, env: NodeJS.ProcessEnv): boolean {
		return Boolean(env.WT_SESSION) || env.ConEmuANSI === 'ON' || env.TERM_PROGRAM === 'ghostty';
	},
	/** The sequence that sets the progress the task bar shows. */
	taskbarProgress(this: void, state: TaskbarProgress, percent = 0): string {
		return terminalCommand(`9;4;${state};${percent}`);
	}
} as const;
