/**
 * Keeps the regular expressions of a client (e.g., `^(a+)+$`) from blocking the server for everyone.
 * @module
 */
import vm from 'vm';

/** Anything faster is the usual match, of which there are many */
const SlowMs = 1;

const guarded = globalThis as { flowrTimedMatch?: () => void };
const runMatch = new vm.Script('flowrTimedMatch()');

/** Compiles regular expressions so that matching them blocks for at most `limit` milliseconds before others get their turn. */
export function timedRegex(limit: number): (source: string, flags?: string) => RegExp {
	let left = limit;

	/** Every way to match ends up in `exec`, and a timeout of `vm` is the only thing to interrupt one. */
	class TimedRegExp extends RegExp {
		public override exec(text: string): RegExpExecArray | null {
			let result: RegExpExecArray | null = null;
			guarded.flowrTimedMatch = () => {
				result = super.exec(text);
			};
			const start = performance.now();
			try {
				if(left > 0) {
					runMatch.runInThisContext({ timeout: Math.ceil(left) });
				}
			} catch(e) {
				if((e as NodeJS.ErrnoException).code !== 'ERR_SCRIPT_EXECUTION_TIMEOUT') {
					throw e;
				}
				left = 0;
			}
			const took = performance.now() - start;
			if(took > SlowMs) {
				left -= took;
				setImmediate(() => {
					left = limit;
				});
			}
			if(left <= 0) {
				throw new Error(`matching the regular expression /${this.source}/ takes too long`);
			}
			return result;
		}
	}

	/* without any of these there is only one way to match */
	return (source, flags) => /[*+?{|]/.test(source) ? new TimedRegExp(source, flags) : new RegExp(source, flags);
}
