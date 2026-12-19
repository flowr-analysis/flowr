/**
 * Handling of repl inputs that name a file, shared by every command that takes R code.
 * @module
 */
import fs from 'fs';
import { fileProtocol } from '../../r-bridge/retriever';
import type { FlowrConfig } from '../../config';
import type { ReplOutput } from './commands/repl-main';
import { ansiInfo, bold } from '../../util/text/ansi';
import { isUrl } from '../../util/text/strings';
import { closingQuote } from '../../util/text/args';

/** Prefix of an input that is to be re-analyzed whenever the file changes, the counterpart of {@link fileProtocol}. */
export const watchProtocol = 'watch://';

/** What a backslash outside of quotes escapes, anything else keeps it as the separator of a Windows path. */
const ShellEscapable = /[\s'"()[\]{}&;!]/;

/**
 * Undoes the quoting a shell allows anywhere in a path, so `/a/"b c"/d.R`, `'/a/b c'/d.R`, and `/a/b\ c/d.R` are all `/a/b c/d.R`.
 * A quote that is never closed stands for itself.
 * @param firstWord - Stop at the first space that is neither quoted nor escaped
 */
function unquotePath(text: string, firstWord = false): string {
	let path = '';
	for(let i = 0; i < text.length; i++) {
		const c = text[i];
		const end = c === '"' || c === '\'' ? closingQuote(text, i) : undefined;
		if(end !== undefined) {
			const quoted = text.slice(i + 1, end);
			path += c === '"' ? quoted.replaceAll('\\"', '"') : quoted;
			i = end;
		} else if(c === '\\' && ShellEscapable.test(text[i + 1] ?? '')) {
			path += text[++i];
		} else if(firstWord && /\s/.test(c)) {
			break;
		} else {
			path += c;
		}
	}
	return path;
}

/** The path `input` names without its quoting, `undefined` if it starts with a string that is R code, as in `'/a' == x`. */
function pathOf(input: string): string | undefined {
	const path = unquotePath(input);
	const startsAsString = (input[0] === '\'' || input[0] === '"') && closingQuote(input) !== input.length - 1;
	return startsAsString && !fs.existsSync(path.replace(fileProtocol, '')) ? undefined : path;
}

/** The unquoted path `input` names, with the {@link fileProtocol} or as it looks like a path, `undefined` for any other input. */
export function filePathOf(input: string): string | undefined {
	const path = pathOf(input);
	return pathOfFileProtocol(input) ?? (path !== undefined && looksLikePath(path, input) ? path : undefined);
}

/** The unquoted path of an input that uses the {@link fileProtocol}, `undefined` for any other input. */
export function pathOfFileProtocol(input: string): string | undefined {
	const path = pathOf(input);
	return path?.startsWith(fileProtocol) ? path.slice(fileProtocol.length) : undefined;
}

/**
 * The path of the first `watch://<path>` in `statement` without its quoting, `undefined` if there is none.
 * As for the {@link fileProtocol}, spaces need no quotes if all that follows is the path of an existing file.
 */
export function extractWatchPath(statement: string): string | undefined {
	const at = statement.indexOf(watchProtocol);
	if(at < 0) {
		return undefined;
	}
	const quoted = /['"]/.test(statement[at - 1] ?? '') && closingQuote(statement, at - 1) !== undefined;
	const rest = statement.slice(quoted ? at - 1 : at);
	const whole = unquotePath(rest).slice(watchProtocol.length);
	return (fs.existsSync(whole) ? whole : unquotePath(rest, true).slice(watchProtocol.length)) || undefined;
}

/** Whether `path`, written as `input`, looks like a filesystem path the user likely meant to load via {@link fileProtocol}. */
function looksLikePath(path: string, input: string): boolean {
	if(path.startsWith(watchProtocol)) {
		return false;
	}
	if(/^(~\/|\.{0,2}\/|[a-zA-Z]:[\\/])/.test(path)) {
		return true;
	}
	// a path-like token (a separator, no R-code punctuation unless quoted) that actually exists on disk
	return (path === input ? /^[^\s()]+\/[^\s()]+$/.test(path) : path.includes('/')) && fs.existsSync(path);
}

/** The URL `input` is, quoted or not, `undefined` for any other input. */
export function urlOf(input: string): string | undefined {
	const url = pathOf(input);
	return url !== undefined && isUrl(url) ? url : undefined;
}

/** Whether the repl config lets protocols and paths name what to load, see {@link FlowrConfig.repl.respectProtocols}. */
export function respectsProtocols(config: FlowrConfig): boolean {
	return config.repl.respectProtocols !== false;
}

/** Whether `input`, quoted or not, names a file: with a protocol or because it looks like a path. */
export function namesFile(input: string, config: FlowrConfig): boolean {
	if(!respectsProtocols(config)) {
		return false;
	}
	const path = pathOf(input);
	return path !== undefined && (path.startsWith(fileProtocol) || path.startsWith(watchProtocol) || isUrl(path) || looksLikePath(path, input));
}

/** The input to analyze: one that looks like a path, quoted or not, gets the {@link fileProtocol}, unless the repl config says not to. */
export function handlePathLikeInput(output: ReplOutput, input: string, config: FlowrConfig): string {
	const given = pathOfFileProtocol(input);
	if(given !== undefined) {
		return fileProtocol + given;
	}
	const path = pathOf(input);
	if(path === undefined || !looksLikePath(path, input)) {
		return input;
	}
	const asFile = fileProtocol + path;
	if(config.repl.autoUseFileProtocol) {
		output.stdout(ansiInfo(`'${path}' looks like a path, analyzing ${bold(asFile, output.formatter)} (${bold('repl.autoUseFileProtocol', output.formatter)} is set).`));
		return asFile;
	}
	output.stdout(ansiInfo(`'${path}' looks like a path. To analyze it, use ${bold(asFile, output.formatter)} (or ${bold(watchProtocol + path, output.formatter)} to re-run on changes), or re-enable ${bold('repl.autoUseFileProtocol', output.formatter)} to have flowR do this for you. Use ${bold(':help', output.formatter)} for more.`));
	return input;
}
