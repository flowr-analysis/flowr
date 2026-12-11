export const quiet = /^(silent|error|warn)$/.test(process.env.npm_config_loglevel ?? '');

/** Logs a line unless npm runs quietly */
export function info(message: string): void {
	if(!quiet) {
		console.log(message);
	}
}
