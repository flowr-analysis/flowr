import { assert, describe, test } from 'vitest';
import { withTreeSitter } from '../_helper/shell';
import { runQuery } from '../_helper/query';
import { LintingRules, type LintingRuleNames } from '../../../src/linter/linter-rules';
import { Record } from '../../../src/util/record';
import type { Query } from '../../../src/queries/query';

/* every JavaScript object inherits these, which are names like any other in R, so an analysis has to say the same for them as for another name */
const Inherited = ['constructor', 'valueOf', 'hasOwnProperty', 'isPrototypeOf', 'propertyIsEnumerable', 'toLocaleString'] as const;

/** The name as a formal, a function that is called (also with the arguments of an operator), a variable, a field, and an argument. */
const programFor = (name: string) => `
f <- function(x, sep) { if(!${name}(x, sep)) stop("no"); if(${name}(x, sep) == "a") stop("b"); 1 }
g <- function(${name}, y) { if(!is.numeric(${name}) || ${name} < 1) stop("n"); ${name} + y }
h <- function(x) { v <- ${name}(x); ${name} <- 3; plot(x, ${name} = "red"); rnorm(${name}) + v$${name} }
k <- function(x, ...) UseMethod("${name}")
m <- function(${name} = c("a", "b")) { ${name} <- match.arg(${name}); inherits(x, "${name}"); new("${name}") }
.onLoad <- function(libname, pkgname) { ${name}(pkgname); options(${name} = TRUE) }
g(${name} = 2, 3)
${name}(1, 2)
library(${name})
${name}::${name}(1, 2)
`;

const Queries: readonly Query[] = [
	{ type: 'inspect-fn-guards' }, { type: 'inspect-fn-props' }, { type: 'inspect-higher-order' }, { type: 'inspect-recursion' }, { type: 'inspect-exception' },
	{ type: 'inspect-entity' }, { type: 'dependencies' }, { type: 'call-graph' }, { type: 'dataflow' }
];

describe('Names every object has', withTreeSitter(parser => {
	/** what a query says about the program with `name`, as text */
	async function answer(query: Query, name: string): Promise<string> {
		const { result } = await runQuery(parser, programFor(name), query);
		assert.notProperty(result, 'error', `${query.type} for ${name}`);
		/* environments are numbered as they are made, over all analyses */
		return JSON.stringify(result, (key, value: unknown) => key === '.meta' || key.endsWith('TimeMs') ? undefined
			: typeof value === 'object' && value !== null && 'memory' in value && 'id' in value ? { ...value, id: undefined } : value instanceof Map || value instanceof Set ? [...value as Iterable<unknown>] : typeof value === 'bigint' ? value.toString() : value);
	}
	const queries = [
		...Queries.map(query => [query.type, query] as const),
		...Record.keys<LintingRuleNames>(LintingRules).map(rule => [`linter: ${rule}`, { type: 'linter', rules: [rule] }] as const)
	];
	describe.each(Inherited)('%s', name => {
		/* as long as the name, so that all locations are the same */
		const other = 'q'.repeat(name.length);
		test.each(queries)('%s', async(_, query) => {
			/* flowR's own names may hold the name as well (`s7-make-constructor`), so it is replaced on both sides */
			assert.strictEqual((await answer(query, name)).replaceAll(name, other), (await answer(query, other)).replaceAll(name, other));
		});
	});
	test('a call of toString is no operator', async() => {
		const { result } = await runQuery(parser, 'f <- function(x, sep) { if(!toString(x, sep)) stop("no"); 1 }', { type: 'inspect-fn-guards' });
		assert.deepStrictEqual(Object.values(result.guards).flatMap(g => g.clauses.filter(c => c.kind === 'explicit').map(c => c.rendered)), ['toString(x, sep)']);
	});
	test('a record only has what it was given', () => {
		const record = { a: 1 };
		assert.strictEqual(Record.get(record, 'a'), 1);
		assert.isUndefined(Record.get(undefined, 'a'));
		for(const name of [...Inherited, 'toString', '__proto__']) {
			assert.isUndefined(Record.get(record, name), name);
		}
	});
}));
