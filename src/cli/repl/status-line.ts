import path from 'path';
import type { FlowrConfig } from '../../config';
import type { AnalysisPhase, AnalysisProgress, AnalysisProgressListener } from '../../project/analysis-progress';
import type { ReplOutput } from './commands/repl-main';
import { isCapableTerminal } from './ghost-hint';
import { bold, color, Colors, faint, FontStyles, formatter, stripAnsi } from '../../util/text/ansi';

/** How long the line stays as it is while the phase does not change. */
const RedrawAfterMs = 100;

const BarWidth = 16;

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

/** The share of the phase that is done in percent, `undefined` if it is not known. */
function percentOf({ done, total }: AnalysisProgress): number | undefined {
	return done === undefined || !total ? undefined : Math.min(100, Math.floor(100 * done / total));
}

/** The line for `phase` in at most `columns` characters: the less space there is, the fewer of its parts are shown. */
function renderStatus(phase: AnalysisPhase, progress: AnalysisProgress, done: readonly AnalysisPhase[], elapsedMs: number, columns: number): string {
	const percent = percentOf(progress);
	const filled = Math.round(BarWidth * (percent ?? 0) / 100);
	const past = done.map(p => `${color('✔', Colors.Green)} ${faint(p)} `).join('');
	const current = color(`▶ ${phase}`, Colors.Cyan, formatter, { style: FontStyles.Bold });
	const bar = percent === undefined ? '' : ` ${color('━'.repeat(filled), Colors.Cyan)}${faint('─'.repeat(BarWidth - filled))}`;
	const share = percent === undefined ? '' : ` ${bold(`${percent}%`.padStart(4))}`;
	const where = progress.file === undefined ? '' : ` ${path.basename(progress.file)}${progress.line === undefined ? '' : `:${progress.line}`}`;
	const time = faint(` ${(elapsedMs / 1000).toFixed(1)}s`);
	const layouts = [past + current + bar + share + where + time, current + bar + share + where + time, current + bar + share + time, current + share, current];
	return layouts.find(l => stripAnsi(l).length <= columns) ?? '';
}

/**
 * A status line redrawn in place with the phases done, the current one, and how far it is, `undefined` if `repl.fancyOut` is off
 * or the terminal can not show it. The analysis blocks the event loop, so the line is drawn as part of the reports and not by a timer.
 */
export function createStatusLine(config: FlowrConfig, io: StatusLineIO = { stdout: process.stdout, env: process.env, now: Date.now }): StatusLine | undefined {
	if(!config.repl.fancyOut || !isCapableTerminal(io.env, io.stdout)) {
		return undefined;
	}
	const taskbar = showsTaskbarProgress(io.env);
	const start = io.now();
	let shown = false;
	const past: AnalysisPhase[] = [];
	let lastPhase: AnalysisPhase | undefined;
	let lastDraw = 0;

	function clear() {
		if(shown) {
			io.stdout.write(clearSequence + (taskbar ? '\x1b]9;4;0\x07' : ''));
			shown = false;
		}
	}
	return {
		report(phase, progress = {}) {
			const now = io.now();
			if(phase === lastPhase && now - lastDraw < RedrawAfterMs) {
				return;
			}
			if(phase !== lastPhase && lastPhase !== undefined && !past.includes(lastPhase)) {
				past.push(lastPhase);
			}
			lastPhase = phase;
			lastDraw = now;
			const percent = percentOf(progress);
			/* one column stays free, as a wrapped line could not be cleared */
			const text = renderStatus(phase, progress, past.filter(p => p !== phase), now - start, (io.stdout.columns ?? 80) - 1);
			io.stdout.write(clearSequence + text + (taskbar ? `\x1b]9;4;${percent === undefined ? '3' : `1;${percent}`}\x07` : ''));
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
