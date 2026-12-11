import { describe, expect, test } from 'vitest';
import { EventEmitter } from 'events';
import type readline from 'readline';
import { FlowrConfig } from '../../../../src/config';
import { ghostHintClearSequence, ghostHintEnabled, installGhostHint, ghostHintShowSequence } from '../../../../src/cli/repl/ghost-hint';
import { completionSuggestion, replCompleter } from '../../../../src/cli/repl/core';
import { label } from '../../_helper/label';

describe('REPL ghost hint', () => {
	const tty = { isTTY: true };
	const notTty = { isTTY: false };
	const config = (hints: boolean) => FlowrConfig.amend(FlowrConfig.default(), c => {
		c.repl.hints = hints;
	});

	function harness(columns = 200, suggest?: (line: string) => string) {
		const stdin = Object.assign(new EventEmitter(), { isTTY: true });
		const writes: string[] = [];
		const stdout = { isTTY: true, columns, write: (s: string) => (writes.push(s), true) };
		const rl = { line: '' };
		const cfg = config(true);
		const controller = installGhostHint(rl as unknown as readline.Interface, cfg, { hint: 'HINT', suggest }, { stdin, stdout });
		return { stdin, writes, rl, controller, cfg };
	}

	test(label('is enabled only on an interactive, color-capable terminal with hints on', [], ['other']), () => {
		expect(ghostHintEnabled(config(true), {}, tty, tty)).toBe(true);
		expect(ghostHintEnabled(config(false), {}, tty, tty)).toBe(false);
		expect(ghostHintEnabled(config(true), {}, notTty, tty)).toBe(false);
		expect(ghostHintEnabled(config(true), {}, tty, notTty)).toBe(false);
		expect(ghostHintEnabled(config(true), { NO_COLOR: '1' }, tty, tty)).toBe(false);
		expect(ghostHintEnabled(config(true), { TERM: 'dumb' }, tty, tty)).toBe(false);
	});

	test(label('draws dimmed and restores the cursor, clearing to end of line', [], ['other']), () => {
		expect(ghostHintShowSequence('hi')).toBe('\x1b7\x1b[2mhi\x1b[0m\x1b8');
		expect(ghostHintClearSequence).toBe('\x1b[0K');
	});

	test(label('shows on the empty prompt, hides on input, and re-shows when cleared back to empty', [], ['other']), () => {
		const { stdin, writes, rl, controller } = harness();
		controller.show();
		expect(writes.at(-1)).toContain('HINT');

		rl.line = ':';
		stdin.emit('keypress');
		expect(writes.at(-1)).toBe(ghostHintClearSequence);

		rl.line = '';
		stdin.emit('keypress');
		expect(writes.at(-1)).toContain('HINT');
	});

	test(label('erases the hint on submit (Enter) and does not redraw it', [], ['other']), () => {
		const { stdin, writes, controller } = harness();
		controller.show();
		expect(writes.at(-1)).toContain('HINT');
		stdin.emit('keypress', undefined, { name: 'return' });
		expect(writes.at(-1)).toBe(ghostHintClearSequence);
	});

	test(label('previews the best completion inline while typing', [], ['other']), () => {
		const { stdin, writes, rl } = harness(200, line => line === ':que' ? 'ry ' : '');
		rl.line = ':que';
		stdin.emit('keypress');
		expect(writes.at(-1)).toBe(ghostHintShowSequence('ry '));
	});

	test(label('never draws when it would not fit the terminal width', [], ['other']), () => {
		const { writes, controller } = harness(4);
		controller.show();
		expect(writes).toHaveLength(0);
	});

	test(label('stops drawing immediately when hints are turned off in the (mutated) config', [], ['other']), () => {
		const { writes, controller, cfg } = harness();
		(cfg.repl as { hints: boolean }).hints = false;
		controller.show();
		expect(writes).toHaveLength(0);
	});

	test(label('suggests the remaining text of the best completion', [], ['other']), () => {
		const cfg = config(true);
		expect(completionSuggestion(':hel', cfg)).toBe('p ');
		expect(completionSuggestion(':query ', cfg)).toBe('help ');
		expect(completionSuggestion('hel', cfg)).toBe('');
	});

	test(label('Tab offers every matching option and completes only when one remains', [], ['other']), () => {
		const cfg = config(true);
		// ambiguous prefixes keep the full menu instead of committing the first item
		expect(replCompleter(':', cfg)[0].length).toBeGreaterThan(1);
		expect(replCompleter(':', cfg)[0]).toContain(':help ');
		expect(replCompleter(':query ', cfg)[0].length).toBeGreaterThan(1);
		expect(replCompleter(':query ', cfg)[0]).toContain('help ');
		expect(replCompleter('', cfg)[0].length).toBeGreaterThan(1);
		// a unique prefix still resolves to a single completion
		expect(replCompleter(':bench', cfg)).toEqual([[':benchmark '], ':bench']);
		// `?<type>` documents a query and is completed just like `@<type>` runs it
		expect(replCompleter(':query ?', cfg)[0].length).toBeGreaterThan(1);
		expect(replCompleter(':query ?guess-dep-version', cfg)).toEqual([['?guess-dep-versions '], '?guess-dep-version']);
	});

	test(label('names without a prefix match complete fuzzily', [], ['other']), () => {
		const cfg = config(true);
		expect(replCompleter(':query @ent', cfg)).toEqual([['@inspect-entity '], '@ent']);
		expect(replCompleter(':query @ENT', cfg)).toEqual([['@inspect-entity '], '@ENT']);
		expect(replCompleter(':query ?ent', cfg)).toEqual([['?inspect-entity '], '?ent']);
		expect(replCompleter(':query @insent', cfg)[0]).toContain('@inspect-entity ');
		expect(replCompleter(':query @zzz', cfg)[0]).toEqual([]);
		expect(replCompleter(':mark', cfg)).toEqual([[':benchmark '], ':mark']);
		expect(replCompleter(':bnchmrk', cfg)).toEqual([[':benchmark '], ':bnchmrk']);
		// a prefix match still wins, and there is no text to ghost behind a fuzzy one
		expect(replCompleter(':query @inspect-ent', cfg)[0]).toEqual(['@inspect-entity ']);
		expect(completionSuggestion(':query @ent', cfg)).toBe('');
	});

	test(label('the file path protocol is offered by Tab completion but never ghosted', [], ['other']), () => {
		const cfg = config(true);
		// `file://` is highlighted as a URL by terminals, so ghosting it is misleading -- suppressed
		expect(completionSuggestion(':dataflow ', cfg)).toBe('');
		expect(replCompleter(':dataflow ', cfg)[0]).toContain('file://');   // ...but Tab still offers it
		expect(completionSuggestion(':help ', cfg)).toBe('');
		expect(completionSuggestion(':version ', cfg)).toBe('');
	});

	test(label('completes :signature subcommands, then a path for add', [], ['other']), () => {
		const cfg = config(true);
		// the bare command offers every subcommand (via the :sig alias too)
		for(const kw of [':signature ', ':sig ']) {
			const subs = replCompleter(kw, cfg)[0];
			expect(subs).toEqual(expect.arrayContaining(['query ', 'add ', 'download ', 'help ']));
		}
		// a unique prefix ghosts the rest
		expect(completionSuggestion(':signature qu', cfg)).toBe('ery ');
		// `add` takes a path: Tab offers file:// but it is never ghosted; watch:// makes no sense (ingest once)
		expect(replCompleter(':signature add ', cfg)[0]).toEqual(['file://']);
		expect(completionSuggestion(':signature add ', cfg)).toBe('');
	});
	test(label('completes the R name a plain line ends in', [], ['other']), () => {
		const cfg = FlowrConfig.default();
		expect(replCompleter('Vie', cfg)[0]).toContain('View');
		expect(replCompleter('x <- pengu', cfg)).toEqual([['penguins  data set of datasets', 'penguins_raw  data set of datasets'], 'pengu']);
		expect(completionSuggestion('summary(mtc', cfg)).toBe('ars');
		expect(replCompleter('x <- pgns_raw', cfg)).toEqual([['penguins_raw'], 'pgns_raw']);
		/* a command line is not R */
		expect(replCompleter(':que', cfg)[0]).toContain(':query ');
	});
});
