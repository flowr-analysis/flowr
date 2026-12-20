import type { ReplCommand } from './repl-main';
import { log } from '../../../util/log';
import { exitSafe } from '../../../util/proc';

export const quitCommand: ReplCommand = {
	description:   'End the repl',
	isCodeCommand: false,
	aliases:       ['q', 'exit'],
	usageExample:  ':quit',
	script:        false,
	/* it would end the server for everyone */
	localOnly:     true,
	fn:            () => {
		log.info('bye');
		exitSafe(0);
		/* exiting waits for the output, until then nothing after a `:quit` may run */
		return new Promise<void>(() => {});
	}
};
