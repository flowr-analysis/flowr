/**
 * The goal of this module is simply to streamline the creation of new scripts.
 * @module
 */
import { scripts } from './scripts-info';
import commandLineUsage from 'command-line-usage';
import type { CommonOptions } from './options';
import commandLineArgs from 'command-line-args';
import { italic } from '../../util/text/ansi';
import { log, setVerbose } from '../../util/log';
import { exitSafe } from '../../util/proc';
import fs from 'fs';

/**
 * Just a helping data structure to allow the user to provide example usages of the respective script.
 * The subtitle will be displayed next to the title.
 */
export interface HelpContent {
	subtitle: string,
	examples: string[],
}

/**
 * Automatically generates a uniform help from a given script (see {@link scripts}).
 * Additionally, you can pass usage examples that may make use of the formatting instructions `{italic x}` and `{bold x}`.
 */
export function helpForOptions(script: keyof typeof scripts, content: HelpContent): string {
	return commandLineUsage([
		{ header: scripts[script].description, content: content.subtitle },
		{
			header:  'Synopsis',
			content: content.examples.map(e => `$ ${scripts[script].toolName} ${e}`)
		},
		{ header: 'Options', optionList: scripts[script].options }
	]);
}

/** Processes the command line arguments for a given script. */
export function processCommandLineArgs<T extends CommonOptions>(script: keyof typeof scripts, requireAdditionally: (keyof T)[], help: HelpContent): T {
	const options = commandLineArgs(scripts[script].options) as T;

	if(options.help) {
		console.log(helpForOptions(script, help));
		exitSafe(0);
	} else if(requireAdditionally.length > 0) {
		const keys = new Set(Object.keys(options));

		const missing = requireAdditionally.filter(k => !keys.has(k as string) || options[k] === undefined);
		if(missing.length > 0) {
			console.error(italic(`Missing required arguments: ${missing.join(', ')}. Showing help.`));
			console.log(helpForOptions(script, help));
			exitSafe(0);
		}
	}

	setVerbose(options.verbose === true);

	if(options.verbose) {
		log.info(`running with (debugging) options, ${JSON.stringify(options)}`);
	}
	return options;
}

/** Ends the script with a plain message if one of the paths given by the user does not exist. */
export function requireExistingPaths(...paths: readonly string[]): void {
	const missing = paths.find(p => !fs.existsSync(p));
	if(missing !== undefined) {
		console.error(`File ${missing} not found`);
		exitSafe(1);
	}
}
