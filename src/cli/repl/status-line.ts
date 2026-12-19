import path from 'path';
import type { FlowrConfig } from '../../config';
import type { AnalysisPhase, AnalysisProgressListener } from '../../project/analysis-progress';
import type { ReplOutput } from './commands/repl-main';
import { isCapableTerminal } from './ghost-hint';

/** How long the line stays as it is while the phase does not change. */
const RedrawAfterMs = 200;

const clearSequence = '\r\x1b[2K';

export interface StatusLineIO {
	readonly stdout: { isTTY?: boolean, columns?: number, write(s: string): unknown }
	readonly env:    NodeJS.ProcessEnv
	now(this: void): number
}

/** The single line telling what flowR is busy with, see {@link createStatusLine}. */
export interface StatusLine {
	readonly report: AnalysisProgressListener
	/** `output`, but removing the status line before anything is printed */
	wrap(output: ReplOutput): ReplOutput
	clear(): void
}

/** Whether the terminal shows the `OSC 9;4` progress (e.g., in its task bar). Others may take the sequence for a notification. */
function showsTaskbarProgress(env: NodeJS.ProcessEnv): boolean {
	return Boolean(env.WT_SESSION) || env.ConEmuANSI === 'ON' || env.TERM_PROGRAM === 'ghostty';
}

/**
 * A status line redrawn in place with the phase, file, and line the analysis is at, `undefined` if `repl.fancyOut` is off
 * or the terminal can not show it. The analysis blocks the event loop, so the line is drawn as part of the reports and not by a timer.
 */
export function createStatusLine(config: FlowrConfig, io: StatusLineIO = { stdout: process.stdout, env: process.env, now: Date.now }): StatusLine | undefined {
	if(!config.repl.fancyOut || !isCapableTerminal(io.env, io.stdout)) {
		return undefined;
	}
	const taskbar = showsTaskbarProgress(io.env);
	const start = io.now();
	let shown = false;
	let lastPhase: AnalysisPhase | undefined;
	let lastDraw = 0;

	function clear() {
		if(shown) {
			io.stdout.write(clearSequence + (taskbar ? '\x1b]9;4;0\x07' : ''));
			shown = false;
		}
	}
	return {
		report(phase, file, line) {
			const now = io.now();
			if(phase === lastPhase && now - lastDraw < RedrawAfterMs) {
				return;
			}
			lastPhase = phase;
			lastDraw = now;
			const where = file === undefined ? '' : ` ${path.basename(file)}${line === undefined ? '' : `:${line}`}`;
			/* one column stays free, as a wrapped line could not be cleared */
			const text = `[${((now - start) / 1000).toFixed(1)}s] ${phase}${where}`.slice(0, (io.stdout.columns ?? 80) - 1);
			io.stdout.write(`${clearSequence}\x1b[2m${text}\x1b[0m${taskbar && !shown ? '\x1b]9;4;3\x07' : ''}`);
			shown = true;
		},
		wrap: output => ({
			...output,
			stdout: msg => {
				clear();
				output.stdout(msg);
			},
			stderr: msg => {
				clear();
				output.stderr(msg);
			}
		}),
		clear
	};
}
