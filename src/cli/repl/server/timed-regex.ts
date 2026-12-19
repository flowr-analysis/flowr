/**
 * Keeps the regular expressions of a client (e.g., `^(a+)+$`) from blocking the server for everyone.
 * @module
 */
import vm from 'vm';

/** Anything faster is the usual match, of which there are many */
const SlowMs = 1;

const UnlimitedRegExp = RegExp;
const guarded = globalThis as { flowrTimedMatch?: () => void };
const runMatch = new vm.Script('flowrTimedMatch()');

/**
 * From now on, matching what `new RegExp` creates blocks this process for at most `limit` milliseconds before others get their turn, `0` removes the limit.
 * The literals, which no client can write, stay as they are.
 */
export function limitRegexes(limit: number): void {
	let left = limit;

	/** Every way to match ends up in `exec`, and a timeout of `vm` is the only thing to interrupt one. */
	class TimedRegExp extends UnlimitedRegExp {
		/** the timer costs more than most matches, and the same few names are asked for over and over */
		private readonly misses = new Set<string>();

		public override exec(text: string): RegExpExecArray | null {
			if(this.misses.has(text)) {
				return null;
			}
			let result: RegExpExecArray | null = null;
			/* without the start of the timer, which takes long on a busy machine, no matter the expression */
			let took = 0;
			guarded.flowrTimedMatch = () => {
				const start = performance.now();
				result = super.exec(text);
				took = performance.now() - start;
			};
			try {
				if(left > 0) {
					runMatch.runInThisContext({ timeout: Math.ceil(left) });
				}
			} catch(e) {
				if((e as NodeJS.ErrnoException).code !== 'ERR_SCRIPT_EXECUTION_TIMEOUT') {
					throw e;
				}
				took = left;
			}
			if(took > SlowMs) {
				left -= took;
				setImmediate(() => {
					left = limit;
				});
			}
			if(left <= 0) {
				throw new Error(`matching the regular expression /${this.source}/ takes too long`);
			}
			if(result === null && !this.global && !this.sticky) {
				this.misses.add(text);
			}
			return result;
		}
	}

	globalThis.RegExp = limit <= 0 ? UnlimitedRegExp : new Proxy(UnlimitedRegExp, {
		/* without any of these there is only one way to match */
		construct: (_, [source, flags]: [string, string?]) => /[*+?{|]/.test(source) ? new TimedRegExp(source, flags) : new UnlimitedRegExp(source, flags)
	});
}
