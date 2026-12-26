import path from 'path';
import type { FlowrConfig } from '../../config';
import { AnalysisPhase, AnalysisProgress, type AnalysisProgressListener } from '../../project/analysis-progress';
import type { ReplOutput } from './commands/repl-main';
import { TaskbarProgress, Terminal, type TerminalOutput } from './terminal';
import { arraySum } from '../../util/collections/arrays';
import { printAsMs } from '../../util/text/time';
import { bold, color, Colors, faint, FontStyles, formatter, stripAnsi } from '../../util/text/ansi';

/** How long the line stays as it is while the phase does not change. */
const RedrawAfterMs = 100;

const BarWidth = 16;
const OverviewWidth = 60;
const HottestPlaces = 3;

const PhaseColors: Record<AnalysisPhase, Colors> = {
	[AnalysisPhase.Parse]:     Colors.Red,
	[AnalysisPhase.Normalize]: Colors.Green,
	[AnalysisPhase.Packages]:  Colors.Yellow,
	[AnalysisPhase.Dataflow]:  Colors.Blue,
	[AnalysisPhase.Linking]:   Colors.Magenta,
	[AnalysisPhase.Effects]:   Colors.Cyan,
	/* bright black is a gray that light and dark terminals show */
	[AnalysisPhase.Evaluate]:  Colors.Black
};

function inPhaseColor(text: string, phase: AnalysisPhase): string {
	return color(text, PhaseColors[phase], formatter, { bright: phase === AnalysisPhase.Evaluate });
}

function inSeconds(ms: number): string {
	return `${(ms / 1000).toFixed(1)}s`;
}

const hideHint = ' · :query @config +repl.fancyOut=false to hide';

export interface StatusLineIO {
	readonly stdout: TerminalOutput
	readonly env:    NodeJS.ProcessEnv
	now(this: void): number
}

/** The single line telling what flowR is busy with, see {@link StatusLine.create}. */
export interface StatusLine {
	readonly report: AnalysisProgressListener
	/** `output`, but removing the status line before anything is printed */
	wrap(output: ReplOutput): ReplOutput
	clear(): void
	/** How much each phase contributed so far as a stacked bar with its legend, `undefined` without several phases */
	overview(): string | undefined
}

/** What exactly a phase works on, e.g. ` a.R:12`, empty if it is not known. */
function placeOf(phase: AnalysisPhase, { task, file, line }: AnalysisProgress): string {
	return phase === AnalysisPhase.Evaluate && task !== undefined ? ` ${task}` : file === undefined ? '' : ` ${path.basename(file)}${line === undefined ? '' : `:${line}`}`;
}

/** A bar of the share of every phase in the total time, what its colors stand for, and the places that took the longest. */
function renderOverview(times: ReadonlyMap<AnalysisPhase, number>, places: ReadonlyMap<string, number>, total: number): string {
	const phases = Object.values(AnalysisPhase).flatMap(phase => times.has(phase) ? [[phase, times.get(phase) ?? 0] as const] : []);
	let end = 0;
	const bar = phases.map(([phase, ms]) => {
		const start = Math.round(OverviewWidth * end / total);
		end += ms;
		return inPhaseColor('█'.repeat(Math.round(OverviewWidth * end / total) - start), phase);
	});
	const legend = phases.map(([phase, ms]) => [phase, ms, Math.round(100 * ms / total)] as const).filter(([,, percent]) => percent > 0)
		.map(([phase, ms, percent]) => `${inPhaseColor('■', phase)} ${phase} ${inSeconds(ms)} ${faint(`(${percent}%)`)}`);
	const hottest = [...places].sort(([, a], [, b]) => b - a).slice(0, HottestPlaces).map(([place, ms]) => `${place} ${faint(`(${printAsMs(ms, 0)})`)}`);
	return [bar.join(''), legend.join('  '), ...hottest.length > 0 ? [`${bold('hottest:')} ${hottest.join(', ')}`] : []].join('\n');
}

/** The line for `phase` in at most `columns` characters: the less space there is, the fewer of its parts are shown. */
function renderStatus(phase: AnalysisPhase, progress: AnalysisProgress, times: ReadonlyMap<AnalysisPhase, number>, columns: number): string {
	const percent = AnalysisProgress.percent(progress);
	const filled = Math.round(BarWidth * (percent ?? 0) / 100);
	const done = [...times].filter(([p]) => p !== phase && p !== AnalysisPhase.Evaluate);
	const past = (withTime: boolean) => done.map(([p, ms]) => `${color('✔', Colors.Green)} ${faint(withTime ? `${p} ${inSeconds(ms)}` : p)} `).join('');
	const current = color(`▶ ${phase}`, Colors.Cyan, formatter, { style: FontStyles.Bold });
	const bar = percent === undefined ? '' : ` ${color('━'.repeat(filled), Colors.Cyan)}${faint('─'.repeat(BarWidth - filled))}`;
	const share = percent === undefined ? '' : ` ${bold(`${percent}%`.padStart(4))}`;
	const where = placeOf(phase, progress);
	const time = faint(` ${inSeconds(times.get(phase) ?? 0)}`);
	const now = current + bar + share + where + time;
	const layouts = [past(true) + now + faint(hideHint), past(true) + now, past(false) + now, now, current + bar + share + time, current + share, current];
	return layouts.find(l => stripAnsi(l).length <= columns) ?? '';
}

/**
 * Tells on the terminal what the analysis currently does, and how long each of its phases took.
 * @helper api
 */
export const StatusLine = {
	name: 'StatusLine',
	/**
	 * A status line redrawn in place with the phases done, the current one, and how far it is, `undefined` if `repl.fancyOut` is off
	 * or the terminal can not show it. The analysis blocks the event loop, so the line is drawn as part of the reports and not by a timer.
	 */
	create(this: void, config: FlowrConfig, io: StatusLineIO = { stdout: process.stdout, env: process.env, now: Date.now }): StatusLine | undefined {
		if(!config.repl.fancyOut || !Terminal.isCapable(io.env, io.stdout)) {
			return undefined;
		}
		const taskbar = Terminal.showsTaskbarProgress(io.env);
		let shown = false;
		const times = new Map<AnalysisPhase, number>();
		/** the time per place, only of interest for the {@link StatusLine#overview} */
		const places = new Map<string, number>();
		let lastPlace = '';
		let lastReport = io.now();
		let lastPhase: AnalysisPhase | undefined;
		let lastDraw = 0;
		let task: string | undefined;

		function clear() {
			if(shown) {
				io.stdout.write(Terminal.ClearLine + (taskbar ? Terminal.taskbarProgress(TaskbarProgress.Hidden) : ''));
				shown = false;
			}
		}
		const clearBefore = (write: (msg: string) => void) => (msg: string) => {
			clear(); write(msg);
		};
		/** What passed since the last report belongs to the phase it announced. */
		function account(now: number) {
			if(lastPhase !== undefined) {
				times.set(lastPhase, (times.get(lastPhase) ?? 0) + now - lastReport);
				if(lastPlace && now > lastReport) {
					const place = lastPhase + lastPlace;
					places.set(place, (places.get(place) ?? 0) + now - lastReport);
				}
			}
			lastReport = now;
		}
		return {
			report(phase, progress = {}) {
				const now = io.now();
				account(now);
				const newTask = progress.task !== undefined && progress.task !== task;
				task = progress.task ?? task;
				lastPlace = config.repl.quickStats ? placeOf(phase, { ...progress, task }) : '';
				if(phase === lastPhase && !newTask && now - lastDraw < RedrawAfterMs) {
					return;
				}
				lastPhase = phase;
				lastDraw = now;
				const percent = AnalysisProgress.percent(progress);
				/* one column stays free, as a wrapped line could not be cleared */
				const text = renderStatus(phase, { ...progress, task }, times, (io.stdout.columns ?? 80) - 1);
				io.stdout.write(Terminal.ClearLine + text + (taskbar ? Terminal.taskbarProgress(percent === undefined ? TaskbarProgress.Busy : TaskbarProgress.Percent, percent) : ''));
				shown = true;
			},
			wrap: output => ({
				...output,
				stdout: clearBefore(msg => output.stdout(msg)),
				stderr: clearBefore(msg => output.stderr(msg))
			}),
			clear,
			overview() {
				account(io.now());
				const total = arraySum([...times.values()]);
				return times.size > 1 && total > 0 ? renderOverview(times, places, total) : undefined;
			}
		};
	}
} as const;
