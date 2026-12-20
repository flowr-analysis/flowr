import fs from 'fs';
import type { ReadOnlyFlowrAnalyzerFilesContext } from './context/flowr-analyzer-files-context';

/** There is no R code to analyze: none was given, or only a path without any. This is a mistake of the user and no bug. */
export class NoCodeError extends Error {
	constructor(files: ReadOnlyFlowrAnalyzerFilesContext) {
		const roots = files.getRequestedRoots();
		const missing = roots.filter(p => !fs.existsSync(p));
		const quoted = (paths: readonly string[]) => paths.map(p => `'${p}'`).join(', ');
		super(missing.length > 0 ? `Path does not exist: ${quoted(missing)}`
			: roots.length > 0 ? `No R code found in ${quoted(roots)}`
				: 'No R code to analyze, please give some or a file, as in file://<path>');
		this.name = 'NoCodeError';
	}
}
