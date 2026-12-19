import { log } from '../../util/log';

/** process-wide as the databases are, each issue once no matter how many analyzers run into it */
const issues = new Set<string>();
let told = 0;

/**
 * What is wrong with the signature databases on disk, and how to get along with it.
 * @helper api
 */
export const SigDbIssues = {
	name: 'SigDbIssues',
	/** Something is wrong with the signature databases on disk, which the user has to know as it costs precision. */
	report(this: void, issue: string): void {
		if(!issues.has(issue)) {
			issues.add(issue);
			log.warn(`sigdb: ${issue}`);
		}
	},
	/** The issues reported since the last call, to show them where warnings are not (as in the repl). */
	takeNew(this: void): readonly string[] {
		const fresh = [...issues].slice(told);
		told = issues.size;
		return fresh;
	},
	/** What `read` makes of the first of these copies of the same content that is intact. */
	firstIntact<T>(this: void, copies: readonly string[], read: (copy: string) => T): T {
		for(const [i, copy] of copies.entries()) {
			try {
				return read(copy);
			} catch(e) {
				const problem = `${copy} can not be read (${(e as Error).message})`;
				if(i === copies.length - 1) {
					throw new Error(problem, { cause: e });
				}
				SigDbIssues.report(`${problem}, using ${copies[i + 1]} instead`);
			}
		}
		throw new Error('there is no copy to read');
	}
} as const;
