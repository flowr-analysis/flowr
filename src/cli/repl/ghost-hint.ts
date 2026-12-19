import type readline from 'readline';
import type { EventEmitter } from 'events';
import type { FlowrConfig } from '../../config';
import { Terminal, type TerminalOutput, type TerminalStream } from './terminal';
import { AnsiControl, ansiFormatter, faint } from '../../util/text/ansi';

export interface GhostHintIO {
	stdin:  EventEmitter & TerminalStream;
	stdout: TerminalOutput;
}

export interface GhostHintOptions {
	hint?:    string;
	suggest?: (line: string) => string;
}

export interface GhostHintController {
	show(): void;
	clear(): void;
}

const DefaultHint = ':help · Tab completes · :query @config +repl.hints=false to hide';

const noopController: GhostHintController = { show: () => {}, clear: () => {} };

/**
 * The dim text on the prompt that tells what could come next.
 * @helper api
 */
export const GhostHint = {
	name:          'GhostHint',
	Default:       DefaultHint,
	ClearSequence: AnsiControl.EraseToLineEnd,
	/** Draws the dimmed `hint` and restores the cursor to where it was. */
	showSequence(this: void, hint: string): string {
		return AnsiControl.SaveCursor + faint(hint, ansiFormatter) + AnsiControl.RestoreCursor;
	},
	/** Whether hints may be shown: enabled in the config and on an interactive TTY (see {@link Terminal.isCapable}). */
	isEnabled(
		this:   void,
		config: FlowrConfig,
		env: NodeJS.ProcessEnv = process.env,
		stdout: TerminalStream = process.stdout,
		stdin: TerminalStream = process.stdin
	): boolean {
		return Boolean(config.repl.hints && stdin.isTTY && Terminal.isCapable(env, stdout));
	},
	/**
	 * Installs an opt-out ghost hint on the REPL prompt: a dim placeholder on the empty prompt and, as the user
	 * types, a dim preview of the best Tab-completion. A no-op on non-interactive terminals (see
	 * {@link GhostHint.isEnabled}) and whenever the text would not fit the line, so it can never wrap or corrupt output.
	 */
	install(
		this: void,
		rl: readline.Interface,
		config: FlowrConfig,
		{ hint = DefaultHint, suggest }: GhostHintOptions = {},
		io: GhostHintIO = { stdin: process.stdin, stdout: process.stdout }
	): GhostHintController {
		if(!GhostHint.isEnabled(config, process.env, io.stdout, io.stdin)) {
			return noopController;
		}
		const state = rl as unknown as { line?: string, cursor?: number };
		const getLine = () => state.line ?? '';
		const cursorAtEnd = () => state.cursor === undefined || state.cursor === getLine().length;
		const fits = (text: string) => getLine().length + text.length + 6 < (io.stdout.columns ?? 80);

		let shown = false;
		function clear() {
			if(shown) {
				io.stdout.write(GhostHint.ClearSequence);
				shown = false;
			}
		}
		function render(text: string) {
			clear();
			if(text && fits(text)) {
				io.stdout.write(GhostHint.showSequence(text));
				shown = true;
			}
		}
		function update() {
			if(!config.repl.hints) {
				clear();
				return;
			}
			const line = getLine();
			if(line.length === 0) {
				render(hint);
			} else if(cursorAtEnd()) {
				render(suggest?.(line) ?? '');
			} else {
				clear();
			}
		}

		io.stdin.prependListener('keypress', clear);
		io.stdin.on('keypress', (_s: string, key?: { name?: string }) => {
			if(!isSubmitKey(key)) {
				update();
			}
		});
		return { show: update, clear };
	}
} as const;

function isSubmitKey(key?: { name?: string }): boolean {
	return key?.name === 'return' || key?.name === 'enter';
}
