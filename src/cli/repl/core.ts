/**
 * Basically a helper file to allow the main 'flowr' script (located in the source root) to provide its repl
 * @module
 */
import { prompt, rawPrompt } from './prompt';
import { analyzeInput } from './repl-input';
import { extractWatchPath, respectsProtocols, watchProtocol } from './path-input';
import * as readline from 'readline';
import { GhostHint } from './ghost-hint';
import { StatusLine } from './status-line';
import { tryExecuteRShellCommand } from './commands/repl-execute';
import os from 'os';
import path from 'path';
import fs from 'fs';
import { unescapeRString } from '../../dataflow/eval/values/string/string-constants';
import { closingQuote, splitAtEscapeSensitive } from '../../util/text/args';
import { ColorEffect, Colors, FontStyles } from '../../util/text/ansi';
import { getCommand, getCommandNames } from './commands/repl-commands';
import { getValidOptionsForCompletion, scripts } from '../common/scripts-info';
import { fileProtocol } from '../../r-bridge/retriever';
import { type ReplOutput, standardReplOutput } from './commands/repl-main';
import type { MergeableRecord } from '../../util/objects';
import { log, LogLevel } from '../../util/log';
import type { FlowrConfig } from '../../config';
import { queryAliases, SupportedQueries, type SupportedQuery } from '../../queries/query';
import { type CommandCompletions, describeCompletion } from './completion';
import { describeAlias } from '../../queries/query-alias';
import { signatureCommand, replSignatureCompleter } from './commands/repl-signature';
import type { FlowrAnalyzer } from '../../project/flowr-analyzer';
import { matchByPrefixOrSubsequence } from '../../util/text/strings';
import type { RType } from '../../r-bridge/lang-4.x/ast/model/type';
import { instrumentDataflowCount } from '../../dataflow/instrument/instrument-dataflow-count';
import { exitSafe } from '../../util/proc';
import { DefaultBuiltinConfig } from '../../dataflow/environments/default-builtin-config';
import { Identifier } from '../../dataflow/environments/identifier';
import { datasetsOf } from '../../util/r-datasets';
import { SigDbIssues } from '../../project/sigdb/issues';
import { NoCodeError } from '../../project/no-code-error';
import { LibraryFunctions } from '../../queries/catalog/dependencies-query/function-info/library-functions';
import { signatureQueryCompleter } from '../../queries/catalog/signature-query/signature-query-executor';
import { uniqueArray, uniqueArrayMerge } from '../../util/collections/arrays';
import { getOrSet } from '../../util/collections/defaultmap';

let _replCompleterKeywords: string[] | undefined = undefined;
function replCompleterKeywords() {
	if(_replCompleterKeywords === undefined) {
		_replCompleterKeywords = Array.from(getCommandNames(), s => `:${s}`);
	}
	return _replCompleterKeywords;
}
const defaultHistoryFile = path.join(os.tmpdir(), '.flowrhistory');

/** Lines like `[REPL Stats] ...` are printed by the repl itself, so they only reach the prompt when output is pasted back in, maybe with the prompt. */
function isReplStatsLine(line: string): boolean {
	const text = line.trimStart();
	return (text.startsWith(rawPrompt) ? text.slice(rawPrompt.length).trimStart() : text).startsWith('[REPL Stats]');
}

/** {@link computeCompletions} runs on every key, so no failure of it may end the repl. */
function completionsOrNone(line: string, config: FlowrConfig): ReturnType<typeof computeCompletions> {
	try {
		return computeCompletions(line, config);
	} catch(e) {
		log.warn(`Failed to complete '${line}': ${(e as Error).message}`);
		return [[], line];
	}
}

/**
 * Every completion for `line`, the fragment of it they replace, the labels saying what each does, and the
 * display-only hints; {@link replCompleter} and {@link completionSuggestion} are the two views the terminal needs.
 */
export function computeCompletions(line: string, config: FlowrConfig): [string[], string, ReadonlyMap<string, string>?, (readonly string[])?] {
	const splitLine = splitAtEscapeSensitive(line, false).map(arg => arg.trim()).filter(arg => arg.length > 0);
	// did we just type a space (and are starting a new arg right now)?
	const startingNewArg = line.endsWith(' ');

	// if we typed a command fully already, autocomplete the arguments
	if(splitLine.length > 1 || startingNewArg) {
		const commandNameColon = replCompleterKeywords().find(k => splitLine[0] === k);
		if(commandNameColon) {
			let completions: string[] = [];
			let currentArg = startingNewArg ? '' : splitLine[splitLine.length - 1];
			let labels: ReadonlyMap<string, string> | undefined;
			let hints: readonly string[] | undefined;
			let preFiltered = false;

			const commandName = commandNameColon.slice(1);
			const cmd = getCommand(commandName);
			if(cmd?.script === true) {
				// autocomplete script arguments
				const options = scripts[commandName as keyof typeof scripts].options;
				completions = completions.concat(getValidOptionsForCompletion(options, splitLine).map(o => `${o} `));
			} else if(commandName.startsWith('query')) {
				const { completions: queryCompletions, argumentPart: splitArg, labels: queryLabels, hints: queryHints, preFiltered: queryPreFiltered } = replQueryCompleter(splitLine, startingNewArg, config);
				if(splitArg !== undefined) {
					currentArg = splitArg;
				}
				completions = completions.concat(queryCompletions);
				labels = queryLabels;
				hints = queryHints;
				preFiltered = queryPreFiltered ?? false;
			} else if(cmd === signatureCommand) {
				const { completions: sigCompletions, argumentPart: splitArg, preFiltered: sigPreFiltered } = replSignatureCompleter(splitLine, startingNewArg);
				if(splitArg !== undefined) {
					currentArg = splitArg;
				}
				completions = completions.concat(sigCompletions);
				preFiltered = sigPreFiltered ?? false;
			} else if(cmd?.isCodeCommand) {
				completions.push(fileProtocol);
				completions.push(watchProtocol);
			}

			// prefix matches when any exist, else fuzzy (subsequence) matches, so e.g. `+sg` still completes to `+specializeConfig`
			return [preFiltered ? completions : matchByPrefixOrSubsequence(completions, currentArg), currentArg, labels, hints?.filter(h => h.startsWith(currentArg))];
		}
	}

	/* a plain R line, which runs in R: the name typed last completes to what R finds without the script binding it */
	if(line.trim().length > 0 && !line.trimStart().startsWith(':')) {
		return completeRName(line);
	}
	// if no command is already typed, just return all commands that match
	const command = line.trimStart();
	return [matchByPrefixOrSubsequence(replCompleterKeywords().map(k => `${k} `), command), command];
}

/** the most names a plain R line is offered, the first ones in order */
const MaxRNames = 40;

/** the functions flowR knows and the data sets R always finds (`penguins`), by name, with the packages they come from */
let rNames: ReadonlyMap<string, readonly string[]> | undefined;

/** what precedes the package named by a loader call, as `library(` or `base::require("` */
const LoadsPackage = new RegExp(`(?<![\\w.$@])(?:${LibraryFunctions.filter(l => l.package === 'base' && l.resolveValue !== undefined && l.argName !== 'what').map(l => l.name).join('|')})\\(\\s*["']?$`);

/** whether the end of `line` is within a string or a comment, where nothing names an R object */
function endsInText(line: string): boolean {
	for(let at = 0; at < line.length; at++) {
		if(line[at] === '#') {
			return true;
		} else if('"\'`'.includes(line[at])) {
			const end = closingQuote(line, at);
			if(end === undefined) {
				return true;
			}
			at = end;
		}
	}
	return false;
}

/**
 * Completes the name `line` ends in, as `Vi` to `View`, from {@link rNames}, only from the package named in
 * `base::pri`, and the package `library(dp` loads, those flowR models first. Nothing after `$` or `@`, which name a column or slot, within a number, a string, or a comment.
 */
function completeRName(line: string): [string[], string, ReadonlyMap<string, string>] {
	rNames ??= (() => {
		const found = new Map<string, string[]>();
		const add = (name: string, pkg: string) => getOrSet(found, name, () => []).push(pkg);
		datasetsOf('datasets').forEach(name => add(String(name), 'datasets'));
		DefaultBuiltinConfig.forEach(d => d.names.forEach(id => add(String(Identifier.getName(id)), String(Identifier.getNamespace(id) ?? ''))));
		return found;
	})();
	const known = rNames;
	const loaded = /[\w.]*$/.exec(line)?.[0] ?? '';
	const loader = LoadsPackage.exec(line.slice(0, line.length - loaded.length));
	if(loader !== null && !endsInText(line.slice(0, loader.index))) {
		const packages = signatureQueryCompleter([loaded], false).completions.map(p => p.trimEnd());
		const named = uniqueArray([...known.values()].flat()).filter(pkg => pkg !== '').sort();
		return [uniqueArrayMerge(named, packages).filter(pkg => pkg !== loaded && pkg.startsWith(loaded)).slice(0, MaxRNames), loaded, new Map()];
	}
	const typed = /(?:([A-Za-z][\w.]*):::?)?((?<![\w.$@])[A-Za-z.][\w.]*)$/.exec(line);
	if(typed === null || endsInText(line) || /^\.\d/.test(typed[2])) {
		return [[], '', new Map()];
	}
	const [, pkg, fragment] = typed;
	const inPackage = [...known.keys()].filter(name => pkg === undefined || known.get(name)?.includes(pkg));
	/* most names are not flowR's to know, so only a close fuzzy match may replace what is typed, and none in a named package */
	const isClose = (name: string) => name.startsWith(fragment)
		|| (pkg === undefined && name[0].toLowerCase() === fragment[0].toLowerCase() && name.length <= 2 * fragment.length);
	const found = matchByPrefixOrSubsequence(inPackage, fragment).filter(isClose)
		.sort((a, b) => a.length - b.length || a.localeCompare(b)).slice(0, MaxRNames);
	const what = (name: string) => known.get(name)?.includes('datasets') ? 'data set of datasets' : 'flowR built-in';
	return [found, fragment, new Map(found.map(name => [name, `${name}  ${what(name)}`]))];
}

/**
 * Used by the repl to provide automatic completions for a given (partial) input line. Returns every matching
 * option, so Tab shows the full menu and only completes when a single option remains (standard readline behavior).
 */
export function replCompleter(line: string, config: FlowrConfig): [string[], string] {
	const [completions, fragment, labels] = completionsOrNone(line, config);
	if(labels === undefined || completions.length <= 1) {
		return [completions, fragment];
	}
	return [completions.map(c => labels.get(c) ?? c), fragment];
}

/**
 * The remaining text of the best (first) completion, i.e. what the inline ghost previews as you type; empty when
 * there is nothing to suggest. Independent of {@link replCompleter}: the ghost hints the best match even when Tab
 * would still offer several.
 */
export function completionSuggestion(line: string, config: FlowrConfig): string {
	if(line.length === 0) {
		return '';
	}
	const [completions, fragment, , hints] = completionsOrNone(line, config);
	// prefer an insertable completion; otherwise preview a display-only hint (e.g. a `<string>` type placeholder)
	const best = completions[0] ?? hints?.[0];
	if(best === undefined || !best.startsWith(fragment) || best.length <= fragment.length) {
		return '';
	} else if(best === fileProtocol || best === watchProtocol) {
		return '';
	}
	return best.slice(fragment.length);
}

function replQueryCompleter(splitLine: readonly string[], startingNewArg: boolean, config: FlowrConfig): CommandCompletions {
	const nonEmpty = splitLine.slice(1);
	/* `?<type>` documents a query instead of running it, and completes to the same names */
	const asking = !startingNewArg && nonEmpty.length === 1 && nonEmpty[0].startsWith('?');
	const queryShorts = asking ? Object.keys(SupportedQueries).map(q => `?${q}`)
		: ['help'].concat(Object.keys(SupportedQueries).map(q => `@${q}`));
	const typingName = nonEmpty.length === 1 && !startingNewArg
		&& (!queryShorts.includes(nonEmpty[0]) || queryShorts.some(q => q.startsWith(nonEmpty[0]) && q !== nonEmpty[0]));
	if(asking || nonEmpty.length === 0 || typingName) {
		const sign = asking ? '?' : '@';
		return {
			completions: queryShorts.map(q => `${q} `),
			labels:      new Map(queryAliases().map(([alias, aliasOf]) => [`${sign}${alias} `, describeCompletion(`${sign}${alias} `, `alias of ${describeAlias(aliasOf)}`)]))
		};
	} else {
		const q = nonEmpty[0].slice(1);
		const queryElement = SupportedQueries[q as keyof typeof SupportedQueries] as SupportedQuery;
		if(queryElement?.completer) {
			return queryElement.completer(nonEmpty.slice(1), startingNewArg, config);
		}
	}

	return { completions: [] };
}

/** Produces default readline options for the flowR REPL */
export function makeDefaultReplReadline(config: FlowrConfig, historyFile: string | undefined = defaultHistoryFile): readline.ReadLineOptions {
	return {
		input:                   process.stdin,
		output:                  process.stdout,
		tabSize:                 4,
		terminal:                true,
		history:                 historyFile ? loadReplHistory(historyFile) : [],
		removeHistoryDuplicates: true,
		completer:               (c: string) => replCompleter(c, config)
	};
}

/**
 * Undoes a wrapping of the whole code in quotes, as `:query \@dependencies "library(x)"` writes it. Double quotes
 * undo their escapes as R does, so `\n` separates statements; an escape R rejects, e.g. in a Windows path, is kept as written.
 */
export function unwrapQuotedInput(code: string): string {
	const quote = code[0];
	if((quote !== '"' && quote !== '\'') || closingQuote(code) !== code.length - 1) {
		return code;
	}
	const inner = code.slice(1, -1);
	return quote === '"' ? unescapeRString(inner) ?? inner : inner;
}

/** Handles a string input for the REPL, returning the parsed string and any remaining input. */
export function handleString(code: string) {
	return { rCode: code.length === 0 ? undefined : unwrapQuotedInput(code), remaining: [] };
}

/** Convert a statement containing {@link watchProtocol} into one using {@link fileProtocol} so it can be executed. */
export function toFileStatement(statement: string): string {
	return statement.replaceAll(watchProtocol, fileProtocol);
}

/** What the REPL needs of a watcher, met by `fs.watch` and by the polling fallback alike. */
export interface ReplWatcher {
	close(): void
	on(event: 'error', listener: (err: Error) => void): unknown
}
let activeWatcher: ReplWatcher | undefined;

/** Stop the active watcher. Pass `notify = false` when silently switching to a new watch target. */
export function stopWatching(output: ReplOutput, notify = true): void {
	if(activeWatcher !== undefined) {
		try {
			activeWatcher.close();
		} catch{ /* already closed */ }
		activeWatcher = undefined;
		if(notify) {
			output.stdout('Watch mode stopped.');
		}
	}
}

/** Newest modification time and entry count below `watchPath`, changing whenever a file in it is written, added, or removed. */
function watchSignature(watchPath: string): string {
	try {
		const stat = fs.statSync(watchPath);
		if(!stat.isDirectory()) {
			return `${stat.mtimeMs}`;
		}
		const entries = fs.readdirSync(watchPath, { recursive: true, withFileTypes: true });
		let newest = stat.mtimeMs;
		for(const entry of entries) {
			newest = Math.max(newest, fs.statSync(path.join(entry.parentPath, entry.name)).mtimeMs);
		}
		return `${newest}/${entries.length}`;
	} catch{
		return 'missing';
	}
}

/** Polls `watchPath`, used when the system has no file watchers to spare (e.g., the inotify limit is reached). */
function pollWatch(watchPath: string, onChange: () => void): ReplWatcher {
	let last = watchSignature(watchPath);
	const timer = setInterval(() => {
		const now = watchSignature(watchPath);
		if(now !== last) {
			last = now;
			onChange();
		}
	}, 250);
	timer.unref();
	const watcher: ReplWatcher = {
		close: () => clearInterval(timer),
		on:    () => watcher
	};
	return watcher;
}

/** `watchImpl` is injectable so tests can pass a fake `fs.watch`, failing over to polling if it cannot watch. */
export function startWatching(
	watchPath: string,
	output: ReplOutput,
	onFire: () => void,
	watchImpl: typeof fs.watch = fs.watch
): ReplWatcher {
	const faint = (s: string) => output.formatter.format(s, { style: FontStyles.Faint });
	const isDir = fs.existsSync(watchPath) && fs.statSync(watchPath).isDirectory();
	let debounce: ReturnType<typeof setTimeout> | undefined;
	let watcher: ReplWatcher;
	/* many editors save by replacing the file, while its watcher stays with the replaced one */
	let moved = false;
	const onChange = () => {
		clearTimeout(debounce);
		debounce = setTimeout(() => {
			if(moved) {
				moved = false;
				watcher.close();
				watcher = watch();
			}
			output.stdout(faint(`\nChange detected in '${watchPath}', re-running...`));
			onFire();
		}, 50);
	};
	let onError: (err: Error) => void = () => {};
	function watch(): ReplWatcher {
		try {
			const created = watchImpl(watchPath, { recursive: isDir }, event => {
				moved ||= event === 'rename' && !isDir;
				onChange();
			});
			created.on('error', e => onError(e));
			created.unref();
			return created;
		} catch{
			return pollWatch(watchPath, onChange);
		}
	}
	watcher = watch();
	output.stdout(faint(`Watching ${isDir ? 'folder' : 'file'} '${watchPath}'. Press Ctrl+C or enter another command to stop.`));
	return {
		close: () => {
			clearTimeout(debounce);
			watcher.close();
		},
		on: (_, listener) => onError = listener
	};
}

/** Runs the statement, with a {@link StatusLine.create|status line} if its output goes to the terminal. */
async function executeStatement(output: ReplOutput, statement: string, analyzer: FlowrAnalyzer, allowRSessionAccess: boolean, remote: boolean): Promise<boolean> {
	const status = output === standardReplOutput ? StatusLine.create(analyzer.flowrConfig) : undefined;
	if(status === undefined) {
		return runStatement(output, statement, analyzer, allowRSessionAccess, remote);
	}
	const ctx = analyzer.context();
	ctx.progress = status.report;
	try {
		return await runStatement(status.wrap(output), statement, analyzer, allowRSessionAccess, remote, status);
	} finally {
		ctx.progress = undefined;
		status.clear();
	}
}

/** Whether the statement ran without anything to complain about. */
async function runStatement(replOutput: ReplOutput, statement: string, analyzer: FlowrAnalyzer, allowRSessionAccess: boolean, remote: boolean, status?: StatusLine): Promise<boolean> {
	let succeeded = true;
	const output: ReplOutput = {
		...replOutput,
		stderr: msg => {
			succeeded = false;
			replOutput.stderr(msg);
		}
	};
	const time = Date.now();
	const heatMap = new Map<RType, number>();
	analyzer.context().instrument = analyzer.inspectContext().config.repl.dfProcessorHeat ? instrumentDataflowCount(heatMap, map => map.clear()) : undefined;
	if(statement.startsWith(':')) {
		const command = statement.slice(1).split(/\s/)[0].toLowerCase();
		const bold = (s: string) => output.formatter.format(s, { style: FontStyles.Bold });
		const failure = (text: string) => output.formatter.format(text, { color: Colors.Red, effect: ColorEffect.Foreground, style: FontStyles.Bold });
		function reportFailure(e: unknown) {
			if(e instanceof NoCodeError) {
				output.stderr(failure(e.message));
				return;
			}
			output.stderr(`${bold(`Failed to execute command ${command}`)}: ${(e as Error)?.message}. Using the ${bold('--verbose')} flag on startup may provide additional information.\n`);
			if(log.settings.minLevel < LogLevel.Fatal) {
				console.error(e);
			}
		}
		try {
			const processor = getCommand(command);
			if(processor?.localOnly && remote) {
				output.stderr(`the command '${command}' is only available in a local session, not to clients of the server\n`);
			} else if(processor) {
				const remainingLine = statement.slice(command.length + 2).trim();
				if(processor.isCodeCommand) {
					const args = processor.argsParser(remainingLine);
					if(args.rCode) {
						if(!await analyzeInput({ output, analyzer, remote }, args.rCode)) {
							return false;
						}
					}
					const before = analyzer.peekNormalize()?.idMap;
					await processor.fn({ output, analyzer, remainingArgs: args.remaining, remote });
					const normalized = analyzer.peekNormalize();
					if(normalized?.hasError && normalized.idMap !== before) {
						output.stderr(failure('The code has syntax errors, what they affect is not part of the result (see :parse, or enable engine.tree-sitter.lax).'));
					}
				} else {
					await processor.fn({ output, analyzer, remainingLine, allowRSessionAccess });
				}
			} else {
				output.stderr(`the command '${command}' is unknown, try ${bold(':help')} for more information\n`);
			}
		} catch(e) {
			reportFailure(e);
		}
	} else {
		await tryExecuteRShellCommand({ output, analyzer, remainingLine: statement, allowRSessionAccess });
	}

	/* the paths are no business of a client of the server */
	for(const issue of remote ? [] : SigDbIssues.takeNew()) {
		replOutput.stderr(output.formatter.format(`Signature database: ${issue}`, { color: Colors.Yellow, effect: ColorEffect.Foreground }));
	}

	/* the stats go where the answers go, a terminal or a page alike */
	const stat = (text: string) => output.stdout(`${output.formatter.format(text, { style: FontStyles.Italic, effect: ColorEffect.Foreground, color: Colors.White })}`);
	if(analyzer.inspectContext().config.repl.quickStats) {
		/* a browser has no memory usage of the process to tell */
		const memoryUsage = typeof process === 'undefined' || typeof process.memoryUsage !== 'function' ? undefined : process.memoryUsage();
		const inMB = (bytes: number) => `${Math.round(bytes / 1024 / 1024)} MB`;
		stat(`[REPL Stats] Processed in ${Date.now() - time}ms${memoryUsage === undefined ? '' : `, using ${inMB(memoryUsage.rss)} (heap: ${inMB(memoryUsage.heapUsed)} of ${inMB(memoryUsage.heapTotal)})`}`);
		const overview = status?.overview();
		if(overview !== undefined) {
			output.stdout(overview);
		}
	}
	if(heatMap.size > 0 && analyzer.inspectContext().config.repl.dfProcessorHeat) {
		const sorted = Array.from(heatMap.entries()).sort((a, b) => b[1] - a[1]);
		stat('[REPL Stats] Dataflow Processor Heatmap:');
		const longestKey = Math.max(...Array.from(heatMap.keys(), k => k.length));
		const longestValue = Math.max(...Array.from(heatMap.values(), v => v.toString().length));
		for(const [rType, count] of sorted) {
			stat(` - ${(rType + ':').padEnd(longestKey + 1, ' ')} ${count.toString().padStart(longestValue, ' ')}`);
		}
	}
	return succeeded;
}

async function replProcessStatement(output: ReplOutput, statement: string, analyzer: FlowrAnalyzer, allowRSessionAccess: boolean, remote: boolean): Promise<boolean> {
	const watches = statement.includes(watchProtocol) && respectsProtocols(analyzer.flowrConfig);
	if(watches && remote) {
		output.stderr(`${watchProtocol} is only available in a local session, not to clients of the server\n`);
		return false;
	}
	stopWatching(output, !watches);

	if(watches) {
		const watchPath = extractWatchPath(statement);
		const effective = toFileStatement(statement);
		/* a watched file is analyzed again on every change, which the incremental dataflow analysis continues from the analysis before */
		if(watchPath !== undefined && !analyzer.inspectContext().config.incremental.dataflow.activated) {
			analyzer.updateConfig({ incremental: { dataflow: { activated: true } } });
		}
		const succeeded = await executeStatement(output, effective, analyzer, allowRSessionAccess, remote);
		if(watchPath) {
			try {
				activeWatcher = startWatching(watchPath, output, () => {
					analyzer.context().files.getFileByPath(watchPath)?.invalidate();
					void reportingFailure(output, () => executeStatement(output, effective, analyzer, allowRSessionAccess, remote));
				});
				activeWatcher.on('error', (err: Error) => {
					output.stderr(`Watch error for '${watchPath}': ${err.message}`);
					stopWatching(output, false);
				});
			} catch(e) {
				output.stderr(`Cannot watch '${watchPath}': ${(e as Error).message}`);
				return false;
			}
		}
		return succeeded;
	}

	return executeStatement(output, statement, analyzer, allowRSessionAccess, remote);
}

/**
 * This function interprets the given `expr` as a REPL command (see {@link repl} for more on the semantics).
 * @param analyzer            - The flowR analyzer to use.
 * @param output              - Defines two methods that every function in the repl uses to output its data.
 * @param allowRSessionAccess - If true, allows the execution of arbitrary R code.
 * @param remote              - If true, the expression comes from a (untrusted) client of the server, which may not use {@link ReplBaseCommand#localOnly} commands.
 * @returns whether every statement ran without an error
 */
export async function replProcessAnswer(analyzer: FlowrAnalyzer, output: ReplOutput, expr: string, allowRSessionAccess: boolean, remote = false): Promise<boolean> {
	const statements = splitAtEscapeSensitive(expr, false, /^;[\s;]*(?::|$)/).map(s => s.replace(/^[\s;]+/, '').trimEnd()).filter(Boolean);

	let succeeded = true;
	for(const statement of statements) {
		succeeded = await reportingFailure(output, () => replProcessStatement(output, statement, analyzer, allowRSessionAccess, remote)) && succeeded;
	}
	return succeeded;
}

/** Whatever goes wrong in `run`, the repl and the server go on. */
async function reportingFailure(output: ReplOutput, run: () => Promise<boolean>): Promise<boolean> {
	try {
		return await run();
	} catch(e) {
		log.error(`Failed to process the input: ${(e as Error)?.stack ?? String(e)}`);
		output.stderr(`Failed to process the input: ${(e as Error)?.message ?? String(e)}`);
		return false;
	}
}

/** Options for the {@link repl} function. */
export interface FlowrReplOptions extends MergeableRecord {
	/** The flowR analyzer to use. */
	readonly analyzer:             FlowrAnalyzer
	/**
	 * A potentially customized readline interface to be used for the repl to *read* from the user, we write the output with the {@link ReplOutput | `output` } interface.
	 * If you want to provide a custom one but use the same `completer`, refer to {@link replCompleter}.
	 */
	readonly rl?:                  readline.Interface
	/** Defines two methods that every function in the repl uses to output its data. */
	readonly output?:              ReplOutput
	/** The file to use for loading and persisting the repl's history. Passing an empty string neither reads nor writes it. */
	readonly historyFile?:         string
	/** If true, allows the execution of arbitrary R code. This is a security risk, as it allows the execution of arbitrary R code. */
	readonly allowRSessionAccess?: boolean
}

/**
 * Provides a never-ending repl (read-evaluate-print loop) processor that can be used to interact with a {@link RShell} as well as all flowR scripts.
 *
 * The repl allows for two kinds of inputs:
 * - Starting with a colon `:`, indicating a command (probe `:help`, and refer to {@link commands}) </li>
 * - Starting with anything else, indicating default R code to be directly executed. If you kill the underlying shell, that is on you! </li>
 *
 * It takes a single {@link FlowrReplOptions} object, which it destructures; see there for what each option does.
 * For the execution, this function makes use of {@link replProcessAnswer}.
 */
export async function repl(
	{
		analyzer,
		historyFile = defaultHistoryFile,
		rl = readline.createInterface(makeDefaultReplReadline(analyzer.flowrConfig, historyFile)),
		output = standardReplOutput,
		allowRSessionAccess = false
	}: FlowrReplOptions) {
	if(historyFile) {
		rl.on('history', h => {
			try {
				fs.writeFileSync(historyFile, h.filter(l => !isReplStatsLine(l)).join('\n'), { encoding: 'utf-8' });
			} catch(e) {
				log.warn(`Failed to write the repl history to ${historyFile}: ${(e as Error).message}`);
			}
		});
	}

	const ghostHint = GhostHint.install(rl, analyzer.flowrConfig, { suggest: line => completionSuggestion(line, analyzer.flowrConfig) });

	/* a paste or a pipe gives all of its lines at once, and the end of the input closes right after them, so they wait here for their turn */
	const lines: string[] = [];
	let closed = false;
	let wake = () => {};

	let sigintCount = 0;
	rl.on('SIGINT', () => {
		lines.length = 0;
		process.stdout.write('\n');
		if(activeWatcher !== undefined) {
			stopWatching(output);
			rl.setPrompt(prompt());
			sigintCount = 0;
		} else {
			sigintCount++;
			if(sigintCount >= 2) {
				stopWatching(output, false);
				exitSafe(0);
			} else {
				output.stdout('(Press Ctrl+C again or type :quit to exit)');
				setTimeout(() => {
					sigintCount = 0;
				}, 2000).unref();
			}
		}
		rl.prompt();
	});

	rl.on('line', line => {
		if(isReplStatsLine(line)) {
			// copied REPL output, not input: keep it out of the history and do not run it
			(rl as unknown as { history?: string[] }).history?.shift();
		} else {
			lines.push(line);
		}
		wake();
	});

	rl.on('close', () => {
		closed = true;
		wake();
	});

	// the incredible repl :D, we kill it with ':quit'

	while(!closed || lines.length > 0) {
		const answer = lines.shift();
		if(answer === undefined) {
			const watching = activeWatcher !== undefined;
			rl.setPrompt(watching ? '' : prompt());
			rl.prompt();
			if(!watching) {
				ghostHint.show();
			}
			await new Promise<void>(resolve => {
				wake = resolve;
			});
			continue;
		}
		ghostHint.clear();
		sigintCount = 0;
		if(!closed) {
			rl.pause();
		}
		await replProcessAnswer(analyzer, output, answer, allowRSessionAccess);
		if(!closed) {
			rl.resume();
		}
		// lets a Ctrl+C in before the next waiting line
		await new Promise(resolve => setImmediate(resolve));
	}
	stopWatching(output, false);
	exitSafe(0);
}

/** Loads the REPL history from the given file. */
export function loadReplHistory(historyFile: string): string[] | undefined {
	try {
		if(!fs.existsSync(historyFile)) {
			return undefined;
		}
		return fs.readFileSync(historyFile, { encoding: 'utf-8' }).split('\n').filter(l => !isReplStatsLine(l));
	} catch(e) {
		log.error(`Failed to load repl history from ${historyFile}: ${(e as Error)?.stack ?? String(e)}`);
		return undefined;
	}
}
