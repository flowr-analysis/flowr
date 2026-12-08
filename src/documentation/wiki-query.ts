import { RBaseGuardsVersion } from '../data/r-base-guards.generated';
import type { RShell } from '../r-bridge/shell';
import { CloneAlgorithm } from '../clones/clone-detector';
import { FlowrAnalyzerBuilder } from '../project/flowr-analyzer-builder';
import { FlowrAnalyzer } from '../project/flowr-analyzer';
import { defaultDependencyCategories, type DefaultDependencyCategoryName, type DependencyCategorySettings } from '../queries/catalog/dependencies-query/dependencies-query-format';
import { Constant, Unknown } from '../queries/catalog/dependencies-query/dependency-values';
import { printDfGraphForCode } from './doc-util/doc-dfg';
import { executeQueries, QueriesSchema } from '../queries/query';
import { FlowrGithubBaseRef, FlowrGithubGroupName, FlowrWikiBaseRef, getFilePathMd } from './doc-util/doc-files';
import {
	assertAllQueriesDocumented,
	linkToQueryOfName,
	queryPages,
	registerActiveQuery,
	registerQueryDocumentation,
	showQuery,
	sliceQueryShorthand,
	tocForQueryType,
	type ShowQueryOptions
} from './doc-util/doc-query';
import { describeSchema } from '../util/schema';
import { markdownFormatter } from '../util/text/ansi';
import { exampleQueryCode } from './data/query/example-query-code';
import { block, details } from './doc-util/doc-structure';
import { EntityFacet } from '../dataflow/environments/entity-facet';
import { EntityFactsOf } from '../dataflow/environments/default-builtin-config';
import { codeBlock } from './doc-util/doc-code';
import { getReplCommand } from './doc-util/doc-cli-option';
import { NewIssueUrl } from './doc-util/doc-issue';
import { CallTargets } from '../queries/catalog/call-context-query/identify-link-to-last-call-relation';
import { Q } from '../search/flowr-search-builder';
import { VertexType } from '../dataflow/graph/vertex';
import { printCfgCode } from './doc-util/doc-cfg';
import { documentReplSession } from './doc-util/doc-repl';
import type { SlicingCriterion, SlicingCriteria } from '../slicing/criterion/parse';
import { escapeNewline } from './doc-util/doc-escape';
import { DefaultAssumedRVersion } from '../config';
import { type DocMakerArgs, DocMaker } from './wiki-mk/doc-maker';
import type { GeneralDocContext } from './wiki-mk/doc-context';
import type { ArgProp, CallProp } from '../dataflow/environments/built-in-props';
import { SliceDirection } from '../util/slice-direction';
import { AbsintQueryInferences, type AbsintQueryType } from '../queries/catalog/absint-query/absint-query-format';
import { warnMissingSigDb } from './doc-util/doc-sigdb';
import { predefinedTaintAnalyses, type AnyPredefinedTaintAnalysisName } from '../taint-analysis/predefined/predefined';
import { CfgSimplificationPasses, DefaultCfgSimplificationOrder } from '../control-flow/cfg-simplification';
import { DataColumnsContext } from '../queries/catalog/data-columns-query/data-columns-query-format';
import { AmbientAccessKind } from '../dataflow/graph/ambient-access';
import { InputTraceType, InputType } from '../queries/catalog/input-sources-query/input-types';
import { FileRole } from '../project/context/flowr-file';
import { uniqueArray } from '../util/collections/arrays';

/** the criterion mode of a query inspecting functions, answering only for the function defined in the first line */
async function functionFilterExample(shell: RShell, ctx: GeneralDocContext, code: string, type: 'inspect-higher-order' | 'inspect-recursion' | 'inspect-fn-props', showCode = true): Promise<string> {
	return `With \`filter\`, the query answers only for the functions defined at the given criteria, here the one in the first line:
${await showQuery(shell, code, [{ type, filter: ['1@function'] }], { showCode, shorthand: sliceQueryShorthand(['1@function'], escapeNewline(code)), ctx })}`;
}

/** a table of the values of an enum with what each of them means, read off the documentation of its members */
function enumTable(ctx: GeneralDocContext, enumName: string, values: Readonly<Record<string, string>>, header = 'Value'): string {
	return `| ${header} | Meaning |\n|---|---|\n${Object.entries(values).map(([key, value]) => `| \`${value}\` | ${ctx.doc(`${enumName}::${key}`).replaceAll('\n', ' ')} |`).join('\n')}\n`;
}

registerActiveQuery('call-context', 'Finds all calls in a set of files that matches specified criteria.', async(shell, ctx) => `
Use this query to find the calls of the functions you are interested in, for example every call reading data.
Unlike a text search, it works on the ${ctx.linkPage('wiki/Dataflow Graph', 'dataflow graph')}: it ignores names in comments and strings,
and it can tell a call of a library function from one of a function the script defines under the same name.

\`callName\` is a regular expression, so without anchors \`read\` also matches \`spread\` (set \`callNameExact\` to add \`^\` and \`$\` for you).
\`callTargets\` restricts what the call may resolve to:

${enumTable(ctx, 'CallTargets', CallTargets)}

The result groups the calls found by the \`kind\` and \`subkind\` you give each query (\`.\` if you give none), as \`kinds[kind].subkinds[subkind]\`,
so several queries naming the same kind and subkind land in one list. Each entry is a call, with its \`id\`, its \`name\`, and (with \`callTargets\`) the functions it \`calls\`.

The following query, on the example code of the ${ctx.linkPage('wiki/Query API', 'Query API overview', 'why-queries')}, files the calls of \`mean\` under \`visualize\` and \`text\`,
the calls whose name starts with \`read_\` and that do not resolve to a local definition under \`input\` and \`csv-file\`,
and links every call of \`points\` to the last call of \`plot\` before it (with \`linkTo\`):

${
	await showQuery(shell, exampleQueryCode, [
		{ type: 'call-context', callName: '^mean$', kind: 'visualize', subkind: 'text' },
		{ type: 'call-context', callName: '^read_', kind: 'input', subkind: 'csv-file', callTargets: CallTargets.OnlyGlobal },
		{ type: 'call-context', callName: '^points$', kind: 'visualize', subkind: 'plot', linkTo: { type: 'link-to-last-call', callName: '^plot$' } }
	], { showCode: false, ctx })
}

To state common arguments like the kind only once, wrap the queries in a ${linkToQueryOfName('compound')}.
With \`includeAliases\`, a call of a variable bound to the function (\`f <- mean; f(x)\`) counts too, and \`aliasRoots\` names the binding it stems from:

${
	await (async() => {
		const code = `
foo <- my_test_function
foo()
if(u) bar <- foo
bar()
my_test_function()
`.trim();
		return details('Alias Example', `Consider the following code: ${codeBlock('r', code)}\nNow let's say we want to query _all_ uses of the \`my_test_function\`:` + await showQuery(shell, code, [
			{ type: 'call-context', callName: '^my_test_function', includeAliases: true }
		], { showCode: false, ctx }));
	})()
}
		`);

registerActiveQuery('dataflow', 'Returns the dataflow graph of the given code.', async(shell, ctx) => {
	const exampleCode = 'x + 1';
	return `
This query returns the ${ctx.linkPage('wiki/Dataflow Graph', 'dataflow graph')} flowR builds for the code, to work on it yourself,
for example to visualize it or to run an analysis flowR has no query for.
\`graph\` holds the vertices (definitions, uses, calls, function definitions, values) and the edges between them, as explained on the
${ctx.linkPage('wiki/Dataflow Graph', 'dataflow graph')} page. Serialized, it is the graph's JSON form, which ${ctx.link('DataflowGraph')}'s \`fromJson\` reads back.
If you only want to look at the graph, the ${linkToQueryOfName('dataflow-lens')} gives a smaller view, and \`environments: false\` drops the environments, which make up most of the answer.

For the code \`${exampleCode}\`:
${
	await showQuery(shell, exampleCode, [{ type: 'dataflow' }], { showCode: true, ctx })
}
		`;
});

registerActiveQuery('call-graph', 'Returns the call graph of the given code.', async(shell, ctx) => {
	const exampleCode = 'x + 1';
	return `
This query returns the ${ctx.linkPage('wiki/Dataflow Graph', 'call graph', 'perspectives-cg')} of the code: which function
definitions and calls may call which others. Use it to find what a function reaches, or, with \`reportUnreachable\`, the calls no top-level code ever runs.

For the code \`${exampleCode}\`:
${
	await showQuery(shell, exampleCode, [{ type: 'call-graph' }], { showCode: true, ctx })
}
		`;
});

registerActiveQuery('does-call', 'Checks whether a function calls another function matching given constraints.', async(shell, ctx) => {
	const exampleCode = 'f <- function(x) { eval(x) };\nf("1 + 1")';
	return `
Use this query to ask whether running some code can end up in a call of interest, for example whether a function may reach \`eval\` or \`system\`.
\`call\` names where to start (a call or a function definition), and the query follows the ${linkToQueryOfName('call-graph')} from there, through every function it may call.
\`calls\` states what to look for: a \`name\` (a regular expression unless \`nameExact\` is set) or a node \`calls-id\`, combined with \`and\` (each of them is reached somewhere),
\`or\` (any of them), and \`one-of\` (exactly one of them at the same call).

The result has one entry per query, keyed by its \`queryId\` (or the query itself if it has none): \`false\` if nothing reached matches, and otherwise an object
whose \`call\` repeats the id the search started from.

Using the example code:
${codeBlock('r', exampleCode)}
the following query checks whether the call to \`f\` calls \`eval\`:
${
	await showQuery(shell, exampleCode, [{ type: 'does-call', queryId: 'calls-eval', call: '2@f', calls: { type: 'name', name: 'eval', nameExact: true } }], { showCode: true, shorthand: '(2@f:"eval")', ctx })
}
		`;
});

registerActiveQuery('files', 'Returns the files matching the given criteria.', async(shell, ctx) => `
This query lists the files of the analysis, for example the files of an R package, each with its \`path\`, its \`roles\`, and its \`content\`
(the parsed form where flowR understands the file, like the fields of a \`DESCRIPTION\`).
Use \`roles\` and \`matchesPathRegex\` to pick out files, for example only the tests. The roles a file can have:

${details('File roles', enumTable(ctx, 'FileRole', FileRole, 'Role'))}

For a package with a \`DESCRIPTION\` and one script:
${
	await showQuery(shell, 'file://R/main.R', [{ type: 'files' }], { showCode: false, ctx, files:    [
		{ name: 'DESCRIPTION', content: 'Package: example\nVersion: 0.1.0\nTitle: An Example\nLicense: MIT' },
		{ name: 'R/main.R', content: 'x <- 1' }
	] })
}
		`);

registerActiveQuery('project', 'Returns information about the analyzed project', async(shell, ctx) => {
	const exampleCode = 'x + 1';
	return `
This query summarizes the analyzed project: its name, version, authors, and licenses (read from a \`DESCRIPTION\` file if there is one),
what kind of project it is, and how many files of which ${linkToQueryOfName('files', 'role')} it has.

${
	await showQuery(shell, exampleCode, [{ type: 'project' }], { showCode: true, ctx })
}
		`;
});

registerActiveQuery('normalized-ast', 'Returns the normalized AST of the given code.', async(shell, ctx) => {
	const exampleCode = 'x + 1';
	return `
This query returns the ${ctx.linkPage('wiki/Normalized AST', 'normalized AST')} of the code, flowR's syntax tree in which every node carries
a unique \`id\` (the ids all other queries report) and its location. Use it to work on the syntax yourself.
\`normalized.ast\` is the root of the tree. To look up nodes by id instead of walking the tree, use the ${linkToQueryOfName('id-map')}.

For the code \`${exampleCode}\`:
${
	await showQuery(shell, exampleCode, [{ type: 'normalized-ast' }], { showCode: true, ctx })
}
		`;
});

registerActiveQuery('dataflow-cluster', 'Calculates and returns all the clusters present in the dataflow graph.', async(shell, ctx) => {
	const exampleA = 'x <- 1; x';
	const exampleB = 'x <- 1; y';
	return `
This query splits the ${ctx.linkPage('wiki/Dataflow Graph', 'dataflow graph')} into its connected parts, following edges in both directions.
Code in different clusters does not exchange data, so a script made of several clusters does several unrelated things, which you may want to split up
(or which may hint at a variable used before it is defined).
The code \`${exampleA}\` forms one cluster, as the \`x\` read is the one defined, while \`${exampleB}\` forms two, as \`y\` has nothing to do with \`x\`.

Each cluster lists its \`members\` and whether it \`hasUnknownSideEffects\`.

${details('Example <code>' + exampleA + '</code>', await showQuery(shell, exampleA, [{ type: 'dataflow-cluster' }], { showCode: false, ctx }))}
${details('Example <code>' + exampleB + '</code>', await showQuery(shell, exampleB, [{ type: 'dataflow-cluster' }], { showCode: false, ctx }))}

On the example code of the ${ctx.linkPage('wiki/Query API', 'Query API overview', 'why-queries')}:
${
	await showQuery(shell, exampleQueryCode, [{ type: 'dataflow-cluster' }], { showCode: false, ctx })
}
		`;
});

registerActiveQuery('resolve-value', 'Provides access to flowR\'s value tracking (which is configurable)', async(shell, ctx) => {
	const exampleCode = 'x <- 1\ny <-2\nprint(x)\nprint(y)';
	const criteria = ['3@x', '4@y'] as SlicingCriteria;
	return `
Use this query to learn which values a variable or expression may have when the program runs, for example the file name a \`read.csv\` reads
or the package a \`library(pkg)\` loads, without running the code. flowR follows the variable to its definitions and evaluates what it can.
How far it follows values is set by ${ctx.linkConfig('solver.variables', true)} of the ${ctx.linkPage('wiki/Interface', 'configuration')}.

The result has one entry per criterion, whose \`values\` is a ${ctx.link('ValueSet')} of every value possible there.
\`set\` with several \`elements\` means each of them is possible (like after an \`if\`), and ${ctx.link('Top')} means flowR cannot tell.
Each value has a \`type\` (\`number\`, \`string\`, \`logical\`, \`vector\`, \`interval\`, ...) and, if known, its \`value\`.

Using the example code \`${exampleCode}\` (with newlines), the following query returns all values of \`x\` and \`y\`:
${
	await showQuery(shell, exampleCode, [{ type: 'resolve-value', criteria: criteria }], { showCode: true, shorthand: sliceQueryShorthand(criteria, escapeNewline(exampleCode)), ctx })
}
		`;
});

registerActiveQuery('inspect-higher-order', 'Determine whether functions are higher-order functions', async(shell, ctx) => {
	const exampleCode = 'f <- function() function(x) x; f()';
	return `
A function is higher-order if it takes a function as an argument or returns one, like \`lapply\` or a function factory.
Use this query to find such functions, for example because analyzing a call of them needs to know which function is handed over.
A parameter the body itself calls (\`function(g) g()\`, \`function(g) lapply(x, g)\`) counts, without any call site having to hand a function over,
while an identity like \`function(x) x\` does not count, as it only returns a function if it is given one.

The result maps the id of every function definition to \`true\` if it is higher-order and \`false\` otherwise.

For the code \`${exampleCode}\`, \`f\` returns a function and is higher-order, while the function it returns is not:
${
	await showQuery(shell, exampleCode, [{ type: 'inspect-higher-order' }], { showCode: true, ctx })
}

${await functionFilterExample(shell, ctx, exampleCode, 'inspect-higher-order', false)}
		`;
});

registerActiveQuery('inspect-recursion', 'Determine whether functions are recursive', async(shell, ctx) => {
	const exampleCode = 'fact <- function(n) { if(n <= 1) 1 else n * fact(n - 1) }';
	return `
A function is recursive if a call of it may end up calling it again, directly like \`fact\` below or through other functions.
Use this query to find such functions, for example to see where an analysis has to approximate or where deep inputs may overflow the stack.
A function that only *may* call itself, on some paths or through an indirect call, counts as recursive too.

The result maps the id of every function definition to \`true\` if it is recursive and \`false\` otherwise.

For the code \`${exampleCode}\`:
${
	await showQuery(shell, exampleCode, [{ type: 'inspect-recursion' }], { showCode: true, ctx })
}

${await functionFilterExample(shell, ctx, exampleCode, 'inspect-recursion')}
		`;
});

registerActiveQuery('ambient-access', 'What code reads and writes of the global state', async(shell, ctx) => {
	const exampleCode = 'f <- function() options(digits = 3)\nf()\nSys.setenv(A = "1")';
	return `
This query reports what code reads and writes of the global state, such as options, environment variables,
the working directory, open devices, or the search path, as the pseudo variables of ${ctx.link('AmbientStateName')}
(\`#option:digits\`, \`#env:A\`, ...). A call counts with what the functions it calls access, so \`f()\` above writes \`digits\`.
Use it to find out what a script or function depends on beyond its arguments, or leaves behind for the code after it,
for example before moving code into a function or running it in parallel.
The same is available in code as \`Dataflow.sideEffects.ambientAccess\`.

Each answer lists the state by how the code accesses it, named after ${ctx.link('AmbientAccessKind')}:

${enumTable(ctx, 'AmbientAccessKind', { Read: AmbientAccessKind.Read, Write: AmbientAccessKind.Write, Assumed: AmbientAccessKind.Assumed, Kill: AmbientAccessKind.Kill }, 'Field')}| \`variables\` | ${ctx.doc('AmbientAccess::variables').replaceAll('\n', ' ')} |
| \`draws\` | ${ctx.doc('AmbientAccess::draws').replaceAll('\n', ' ')} |

Without criteria, the query answers for every file and for the whole project (\`<project>\`):
${
	await showQuery(shell, exampleCode, [{ type: 'ambient-access' }], { showCode: true, ctx })
}

With slicing criteria, it answers for each criterion with all the code its node spans, so \`3^\` asks for the statement on line 3.
Set \`functions\` to also learn what calling each function accesses:
${
	await showQuery(shell, exampleCode, [{ type: 'ambient-access', criteria: ['2^'], functions: true }], { showCode: false, shorthand: sliceQueryShorthand(['2^'], escapeNewline(exampleCode)), ctx })
}
		`;
});

registerActiveQuery('inspect-fn-props', 'Determine what functions and their formals do', async(shell, ctx) => {
	const exampleCode = 'f <- function(x, xs, FUN, opt) { if(missing(opt)) print(length(xs)); lapply(xs, FUN); x }';
	return `
Per function definition this states what each formal is used for, as ${ctx.link('ArgProp')} bits, and what the
function itself does, as ${ctx.link('CallProp')} bits: the very scheme flowR states its built-ins and the
signature database stores its parameters with. Use it to learn how a function treats what it is given, for example
which arguments it evaluates, which it only quotes (non-standard evaluation), which it calls, and whether calling it has side effects.

R hands arguments over as promises, so whether a parameter is evaluated at all is part of the answer:
${ctx.linkE<typeof ArgProp>('ArgProp', 'Forced')} says every call forces it,
${ctx.linkE<typeof ArgProp>('ArgProp', 'Lazy')} that none can, and neither of the two that it depends on the
path taken, on the caller, or on a function flowR could not resolve. A function forcing every one of its
parameters is ${ctx.linkE<typeof CallProp>('CallProp', 'Strict')} in turn. A read that only hands the parameter
on is decided by the function receiving it, resolved through the call graph, while a read in a nested
definition, in a loop, or under a condition leaves it open.

A formal is an alias only if the function *always* returns it (\`return(x)\` under an \`if\` does not count),
every other bit is the one the calls in the body state for what they are handed, and a formal carrying none at
all is left out. A body reading its own call or frame (\`match.call()\`, \`nargs()\`,
\`as.list(environment())\`) reaches every formal without naming one, so they all carry \`nse\`.
What the function itself does is read off its body: what its calls do it does too, a dispatching body is a
generic, and one whose result always comes from a call returning invisibly returns invisibly in turn.

The result holds both per function definition, \`roles\` for the formals and \`props\` for the function itself. Use \`only\` to skip the half you do not need, as each takes a walk of its own.

Using the example code \`${exampleCode}\` the following query returns what every identified function and formal does:
${
	await showQuery(shell, exampleCode, [{ type: 'inspect-fn-props' }], { showCode: true, ctx })
}

${await functionFilterExample(shell, ctx, exampleCode, 'inspect-fn-props')}
		`;
});

registerActiveQuery('inspect-fn-guards', 'Infer what functions ask of the calls they return from', async(shell, ctx) => {
	const exampleCode = 'f <- function(x, n, type = c("a", "b")) {\n  type <- match.arg(type)\n  if(!is.numeric(x) || x < 0) stop("invalid x")\n  if(length(x) < n) stop("x is too short")\n  sum(x)\n}';
	const predicateConfig = `new FlowrAnalyzerBuilder().amendConfig(c => {
	c.semantics.environment.overwriteBuiltIns.definitions = [{
		type: 'function', names: ['is_text'], processor: BuiltInProcName.DefaultReadAllArgs,
		config: { guards: { is_text: { predicate: { yes: RValueType.Character, exact: true } } } }
	}];
})`;
	return `
This query works out the *contract* of every function of a program: what a call has to fulfill to return normally, read off the checks in the body.
In the example below, \`f\` stops unless \`x\` is a non-negative number at least \`n\` long, and \`match.arg\` only lets \`type\` be \`"a"\` or \`"b"\`.
The query states exactly that: per formal what a call has to give and what holds of it, and what relates several formals, like \`length(x) >= n\`:

${await showQuery(shell, exampleCode, [{ type: 'inspect-fn-guards' }], { showCode: true, ctx })}

### Where the contracts are used

- the \`call-contracts\` linting rule reports a call that cannot fulfill the contract of what it calls, like \`f(-1)\` or \`f("a")\`
- the ${linkToQueryOfName('inspect-fn-props')} reports the formals a call has to supply (${ctx.linkE<typeof ArgProp>('ArgProp', 'Required')}) and those a condition reads (${ctx.linkE<typeof ArgProp>('ArgProp', 'Guarded')})
- the ${linkToQueryOfName('signature')} and the [signature browser](https://flowr-analysis.github.io/flowr/wiki/sigdb/) show the contracts of the functions of R and of packages
- the playground shows the contract of the function under the cursor

### Reading the result

The result maps each function the program defines to its ${ctx.link('FunctionGuards')} (see the result format below).
The most telling part is its \`formals\`, what the conditions together claim of each formal as a ${ctx.link('FormalClaim')}:

| field | a normal return makes sure that |
|---|---|
| \`types\` | \`typeof(x)\` is one of these |
| \`unclassedTypes\` | the same, but only for an \`x\` without a class (a classed one may bring its own method) |
| \`values\`, \`partial\` | \`x\` is one of these strings, or with \`partial\` abbreviates one (\`match.arg\`) |
| \`classes\` | \`x\` inherits from one of these |
| \`bounds\` | \`x\` (\`value\`), \`length(x)\`, \`nchar(x)\`, \`nrow(x)\`, ... lie in this range |
| \`whole\`, \`notNA\`, \`callable\` | \`trunc(x) == x\`, \`!anyNA(x)\`, \`x\` is or names a function |
| \`resolves\` | a name built from \`x\`, like \`paste0("f_", x)\`, exists |
| \`cases\` | what holds in each case a branch on \`x\` tells apart, like \`if(is.logical(center)) ... else ...\` |

With the \`builtIns\` option, the result's \`builtIns\` additionally holds the contracts of the functions of R and of the packages flowR knows, by name.

### What counts as a check

- \`stop\`, \`rlang::abort\`, and every other function that always fails, reached under \`if\`, \`&&\`, \`||\`, and \`switch\`, taking an earlier \`return\` into account: \`if(a) return(1); if(!is.numeric(x)) stop()\` asks \`a || is.numeric(x)\`
- \`stopifnot\`, \`assertthat::assert_that\`, \`match.arg\`, \`rlang::arg_match\`, and the \`assert_*\` functions of \`checkmate\`
- what R fails on by itself, like \`strsplit\` for anything but a character vector
- names that have to resolve, like \`do.call(paste0("f_", x), list())\`, and a \`UseMethod\` without a default method
- the methods a dispatch may run: a generic asks what its \`default\` method (or that of an implicit class like \`matrix\`) asks, unless \`is.object(x)\`
- the contracts of the functions a body surely calls, in terms of what it hands them, and predicates of the program like \`is_count <- function(v) is.numeric(v) && v >= 0\`

### Teaching flowR about more functions

A contract can only be as good as what flowR knows about the functions a body calls. There are three places to add that knowledge:

1. **A predicate or check of your own code base, without changing flowR.** Describe it in the configuration of the analyzer (the same \`overwriteBuiltIns\` works in a configuration file). With this, \`f <- function(x) { stopifnot(is_text(x)); x }\` claims that \`x\` is a character vector:

${codeBlock('ts', predicateConfig)}

   Besides \`predicate\`, the guard facts can state \`asks\` (what the function fails on per formal), \`required\` (formals a call has to give), \`check\` (the function fails unless its argument passes, like \`checkmate::assert_numeric\`), \`asserts\` (it fails unless every argument is \`TRUE\`, like \`stopifnot\`), and \`returns\`. All of them are typed in \`src/dataflow/environments/guard-facts.ts\`.
2. **A function of R or a package that flowR should know for everyone.** Add its guard facts to the built-in configuration: \`src/dataflow/environments/default-builtin-config/guards.ts\` for functions of base R and packages, \`guards-primitive-ops.ts\` for the operators and math primitives. For example \`'which': { asks: { x: fails(is('is.logical'), 'argument to \\'which\\' is not logical') } }\` makes every \`which(x)\` ask for a logical \`x\`.
3. **The closures of the base packages.** Their contracts are read off R itself with \`npx ts-node --transpile-only scripts/gen-base-guards.ts\`, which writes \`src/data/r-base-guards.generated.ts\` (currently from R ${RBaseGuardsVersion}). Rerun it after changing what flowR knows, as the base contracts are built on top of that knowledge.

### Limits

Every condition the query reports is *necessary*: a call that breaks one fails in R. What flowR cannot state exactly (a loop body, a variable with several definitions, a function it does not know) weakens a condition or drops it, it never makes one stronger than what the code asks for.

- A condition speaks of the value at the check, so a formal overwritten before it is read as what it was overwritten with.
- A default value claims nothing: \`function(n = 5L)\` still takes \`n = 1.5\`. Only \`match.arg\` and \`rlang::arg_match\` read the default, as the values they allow.
- What R fails on depends on the R version flowR assumes (\`solver.sigdb.assumedRVersion\`, else R ${RBaseGuardsVersion}): a condition of \`if\` longer than one only fails since R 4.2.0, an operand of \`&&\` longer than one since R 4.3.0.
- A missing argument handed on to another function written in R is only required if that function needs it, as R hands it on as a promise: \`matpoints(x)\` passes its missing \`y\` to \`matplot\`, which checks \`missing(y)\`.
		`;
});

registerActiveQuery('inspect-exception', 'Determine whether functions throw exceptions (known to flowR)', async(shell, ctx) => {
	const exampleCode = `mayFail <- function(x) {
  if(x < 0) stop("Negative value!")
  else sqrt(x)
}
safeFail <- function(x) {
  tryCatch(
    mayFail(x),
    error = function(e) { NA }
  )
}`;
	return `
Use this query to find the functions that may raise an error, for example to see which calls need a \`tryCatch\`.
An error counts if it comes from a call flowR knows to raise one (like \`stop\`), in the function itself or in a function it calls,
and if no handler around it catches it (like the \`tryCatch\` with an \`error\` handler below).

The result's \`exceptions\` maps the id of every function definition to the points that may raise an error, each with the \`id\` of the raising call
and, as \`cds\`, the ${ctx.linkPage('wiki/Dataflow Graph', 'control dependencies')} under which it is reached. An empty list means the function raises no error flowR knows of.

For the following code, \`mayFail\` raises an error if \`x\` is negative, while \`safeFail\` catches it:
${codeBlock('r', exampleCode)}
${
	await showQuery(shell, exampleCode, [{ type: 'inspect-exception' }], { showCode: false, ctx })
}
		`;
});

registerActiveQuery('origin', 'Retrieve the origin of a variable, function call, ...', async(shell, ctx) => {
	const exampleCode = 'x <- 1\nprint(x)';
	const criterion = '2@x';
	return `
Use this query to find out where something comes from: the definitions a variable read may refer to, or the functions a call may run.
The result maps the criterion to a list of ${ctx.link('Origin')}s, each with the \`id\` of the node it points to and a \`type\`
(a number of ${ctx.link('OriginType')}): a read or write of a variable names its definitions, a call names the function definitions it may call
(for a built-in function, its name \`fn\` and the processor \`proc\` flowR handles it with), and a constant names itself.
Several origins mean that each of them is possible, like the two definitions of \`x\` after an \`if\` that may overwrite it.

Using the example code \`${exampleCode}\` (with the \`print(x)\` in the second line), the following query returns the origins of \`x\` in the code:
${
	await showQuery(shell, exampleCode, [{ type: 'origin', criterion: criterion }], { showCode: true, shorthand: sliceQueryShorthand([criterion], escapeNewline(exampleCode)), ctx })
}
		`;
});

registerActiveQuery('search', 'Provides access to flowR\'s search API', async(shell, ctx) => {
	const exampleCode = 'x + 1';
	return `
This query runs a search of the ${ctx.linkPage('wiki/Search API', 'Search API')}, for when you want to pick out nodes by a combination of criteria
(like all uses of a variable within a function) that no other query offers. Build the search with \`Q\` of the Search API, which also explains every step.
The result holds one entry per search, with the \`ids\` of the nodes found and the \`search\` that found them.

Using the example code \`${exampleCode}\`, the following query returns all uses of 'x' in the code:
${
	await showQuery(shell, exampleCode, [{ type: 'search', search: Q.var('x').filter(VertexType.Use).build() }], { showCode: true, ctx })
}
		`;
});

registerActiveQuery('happens-before', 'Check whether one normalized AST node happens before another in the CFG.', async(shell, ctx) => {
	const exampleCode = 'x <- 1\ny <- 2';
	return `
Use this query to ask whether one piece of code runs before another, for example whether a file is written before it is read.
It answers on the ${ctx.linkPage('wiki/Control Flow Graph', 'control flow graph')}, with one ${ctx.link('Ternary')} per query, keyed by its two criteria:
\`always\` if every path reaching \`b\` passes \`a\` first, \`never\` if none does, and \`maybe\` if it depends on the path taken
(or a criterion does not resolve to a node).

For the following code, the first assignment always happens before the second:

${codeBlock('r', exampleCode)}

${
	await showQuery(shell, exampleCode, [{ type: 'happens-before', a: '1@x', b: '2@y' }], { showCode: true, ctx })
}
		`;
});

registerActiveQuery('id-map', 'Returns the id-map of the normalized AST of the given code.', async(shell, ctx) => {
	const exampleCode = 'x + 1';
	return `
This query returns every node of the ${ctx.linkPage('wiki/Normalized AST', 'normalized AST')} by its id, for when you have ids from another query
and want to know what they stand for. Each node carries its \`type\`, its \`lexeme\` (the text in the code), its \`location\`, and its children.
If you only need the locations, the ${linkToQueryOfName('location-map')} is much smaller.

Using the example code \`${exampleCode}\`, the following query returns all nodes from the code:
${
	await showQuery(shell, exampleCode, [{ type: 'id-map' }], { showCode: true, ctx })
}
		`;
});

registerActiveQuery('config', 'Returns the current configuration of flowR.', async(shell, ctx) => `
This query returns the configuration the analysis runs with, to check what flowR assumes, for example after loading a configuration file.
The ${ctx.linkPage('wiki/Interface', 'Interface')} wiki page explains what each option does.
The result's \`config\` is the whole configuration (or, with \`inspect\`, the value at that path), and \`specialization\` names the ${ctx.link('ProjectKind')}
whose settings flowR applied on top of it, if any.
With \`update\` you can change the configuration on the fly. This is mostly of interest for demonstrations, so better configure the analyzer when you build it.
${
	await showQuery(shell, '', [{ type: 'config', update: { ignoreSourceCalls: true } }], { showCode: false, collapseResult: true, ctx })
}

Please note that, in the REPL, a special syntax starting with \`+\` (which should be autocompleted) can be used to update the configuration on the fly:

${
	await documentReplSession(shell, [{ command: ':query @config +solver.slicer.threshold=10000', description: 'Set the slicing threshold to 10,000.' }])
}

In the REPL you can also read a single option by its \`.\`-separated path, or several at once with a glob, where \`*\` covers
one path segment and \`**\` any number. This only reads, setting a value still names exactly one key.

${
	await documentReplSession(shell, [
		{ command: ':query @config **.enabled', description: 'Read every `enabled` option, wherever it sits in the configuration.' },
		{ command: ':query @config solver.*', description: 'Read the direct children of `solver` (use `solver.**` for the whole subtree).' }
	])
}

The options under \`repl\` are probably the most useful to change on the fly. For example, setting ${ctx.linkConfig('repl.quickStats', true)}
enables quick statistics after each REPL command. Likewise, ${ctx.linkConfig('repl.dfProcessorHeat', true)} enables the dataflow processor heatmap after each REPL command.
`);

registerActiveQuery('absint', 'Returns the abstract values inferred for every expression or at specific locations.', async(shell, ctx) => {
	const criteria: SlicingCriteria = ['1@df', '2@small'];
	const inference: AbsintQueryType = 'df-shape';
	const exampleCode = 'df <- data.frame(id = 1:3, name = c("a", "b", "c"))\nsmall <- df[df$id > 1, "id", drop = FALSE]';
	return `
This query runs flowR's abstract interpretation, which works out what values may arise at every point of the program without running it.
The \`inference\` names what to infer, of which flowR currently offers ${Object.keys(AbsintQueryInferences).map(k => `\`${k}\``).join(', ')}:
the shape of the data frames, that is, the names of their columns (\`colnames\`), the number of columns (\`cols\`), and the number of rows (\`rows\`).
Use it, for example, to spot an access to a column a data frame does not have (as the \`dataframe-access-validation\` ${ctx.linkPage('wiki/Linter', 'linting rule')} does)
or to know the columns to offer in an editor (as the ${linkToQueryOfName('data-columns')} does).

The numbers are intervals \`[min, max]\` (with \`Infinity\` for no upper bound), and the column names a pair of the names a data frame surely has
and those it may have. A value flowR knows nothing about shows as the top of the lattice, a place no data frame can reach as its bottom.
Without \`criteria\` the \`result\` maps every node to the state after it, with \`criteria\` it maps each criterion to the shape at that node:
${
	await showQuery(shell, exampleCode, [{ type: 'absint', inference: inference, criteria: criteria }], { showCode: true, shorthand: sliceQueryShorthand(criteria, escapeNewline(exampleCode)), ctx })
}
`;
});

registerActiveQuery('taint', 'Returns the taint values inferred for every expression.', async(shell, ctx) => {
	const defs: AnyPredefinedTaintAnalysisName[] = ['normalization-constant'];
	const exampleCode = 'x <- c(1, 2, 3, 4, 5)\ny <- scale(x)\nz <- mean(y)';
	return `
A taint analysis marks values by where they come from (user input, randomness, a normalization, a secret, ...), follows the marks through the program,
and reports where a marked value reaches a call it should not reach. Use this query to run one or more of the analyses flowR knows, named in \`defs\`:

${Object.keys(predefinedTaintAnalyses).map(name => `\`${name}\``).join(', ')} (see ${ctx.linkCode('src/taint-analysis/predefined/predefined.ts')}).

The result's \`results\` maps each analysis to its \`findings\` (one per node where a marked value reaches what it should not), a \`msg\` describing them,
and the \`domains\` (the marks the analysis inferred for every node).
The following query runs the analysis finding summary statistics whose result is known in advance, like the mean of values just centered with \`scale\`:
${
	await showQuery(shell, exampleCode, [{ type: 'taint', defs: defs }], { showCode: true, ctx })
}
`;
});

registerQueryDocumentation('compound', {
	name:             'Compound Query',
	type:             'virtual',
	shortDescription: 'Combines multiple queries of the same type into one, specifying common arguments.',
	buildExplanation: async(shell: RShell, ctx: GeneralDocContext) => {
		return `
A compound query states several queries of the same type that share some arguments, so you write the shared ones only once.
flowR expands it into the individual queries before running them, so the result is exactly that of the individual queries, under the type in \`query\`.
It takes the following properties:

1. **Query** (\`query\`): the type of the queries to combine.
2. **Common Arguments** (\`commonArguments\`): the arguments every query gets, any argument the query type takes.
3. **Arguments** (\`arguments\`): one object per query with its own arguments, which win over the common ones.

For example, the following compound query combines two ${linkToQueryOfName('call-context', 'call-context queries')} for \`mean\` and \`print\`, both
filed under the kind \`visualize\` and the subkind \`text\` (on the example code of the ${ctx.linkPage('wiki/Query API', 'Query API overview', 'why-queries')}):

${
	await showQuery(shell, exampleQueryCode, [{ type: 'compound', query: 'call-context', commonArguments: { kind: 'visualize', subkind: 'text' }, arguments: [{ callName: '^mean$' }, { callName: '^print$' }] }], { showCode: false, ctx })
}

In this specific scenario, the following query would be equivalent:

${
	await showQuery(shell, exampleQueryCode, [{ type: 'call-context', callName: '^(mean|print)$', kind: 'visualize', subkind: 'text' }], { showCode: false, collapseResult: true, ctx })
}

However, compound queries become more useful whenever common arguments can not be expressed as a union in one of their properties.
Additionally, you can still overwrite default arguments.
In the following, we (by default) want all calls to not resolve to a local definition, except for those to \`print\` for which we explicitly
want to resolve to a local definition:

${
	await showQuery(shell, exampleQueryCode, [{ type: 'compound', query: 'call-context', commonArguments: { kind: 'visualize', subkind: 'text', callTargets: CallTargets.OnlyGlobal }, arguments: [{ callName: '^mean$' }, { callName: '^print$', callTargets: CallTargets.OnlyLocal }] }], { showCode: false, ctx })
}

Now, the results no longer contain calls to \`plot\` that are not defined locally.

		`;
	}
});

registerActiveQuery('static-slice', 'Slice the dataflow graph reducing the code to just the parts relevant for the given criteria (backward and forward).', async(shell, ctx) => {
	const exampleCode = 'x <- 1\ny <- 2\nz <- 3\nx';
	const criteria = ['3@z', '4@x'] as SlicingCriteria;
	const sourceExample = 'source("library.R")\nprint(greeting)';
	const sourceCriteria = ['2@print'] as SlicingCriteria;
	return `
A slice reduces a program to the parts that matter for the points you are interested in.
The backward slice (the default) keeps everything that may influence the value at the given [slicing criteria](${FlowrWikiBaseRef}/Terminology#slicing-criterion),
use it to understand where a result comes from or to extract the code that computes it.
The forward slice (\`direction: "forward"\`) keeps everything the criteria may influence, use it to see what a change may break.
A criterion names a variable or a call (a call stands for the value it returns).

The result has one entry per query, keyed by its \`name\` (or the query itself if it has none):
\`slice.result\` holds the ids of every node in the slice, \`slice.slicedFor\` the ids the criteria resolved to,
and \`reconstruct.code\` the slice as R code (left out with \`noReconstruction\`, which saves time if you only need the ids).
\`slice.timesHitThreshold\` counts how often the slice stopped following a path at ${ctx.linkConfig('solver.slicer.threshold', true)}, so a non-zero count means the slice may miss code.

For the following code, the slice for the use of \`x\` in the last line and for \`z\` keeps only those two lines and the definition of \`x\`:
${codeBlock('r', exampleCode)}

${
	await showQuery(shell, exampleCode, [{ type: 'static-slice', criteria: criteria }], { showCode: false, shorthand: sliceQueryShorthand(criteria, escapeNewline(exampleCode)), ctx })
}

The forward slice for the definition of \`x\` keeps it and its use:

${
	await showQuery(shell, exampleCode, [{ type: 'static-slice', criteria: ['1@x'], direction: SliceDirection.Forward }], { showCode: false, shorthand: sliceQueryShorthand(['1@x'], escapeNewline(exampleCode), true), ctx })
}

If your program pulls in other files with \`source(...)\`, \`inlineSources\` puts the slice of each sourced file in place of its \`source()\` call,
so the slice becomes one self-contained R script (cyclic or unresolvable \`source()\` calls are kept as they are and reported in
\`reconstruct.inlineWarnings\`). With the ${getReplCommand('query')} REPL command you append an \`i\` to the
criteria (or \`fi\` with a forward slice), for example (with a faked \`library.R\` providing \`greeting\`):
${
	await showQuery(shell, sourceExample, [{ type: 'static-slice', criteria: sourceCriteria, inlineSources: true }], {
		showCode:  false,
		shorthand: sliceQueryShorthand(sourceCriteria, escapeNewline(sourceExample), false, true),
		ctx,
		files:     [{ name: 'library.R', content: 'greeting <- "hello"\nunused <- 123' }]
	})
}

\`noMagicComments\` ignores the ${ctx.linkPage('wiki/Interface', 'magic comments', 'slice-magic-comments')} that force lines into a slice.
To slice between two points rather than from one, use the ${linkToQueryOfName('dice')}.
This query replaces the old ${ctx.linkPage('wiki/Interface', '`request-slice`', 'message-request-slice')} message.
		`;
});

registerActiveQuery('provenance', 'Calculate the provenance of a given variable, optionally restricted to its enveloping fdef', async(shell, ctx) => {
	const exampleCode = 'x <- 1\ny <- 2\nz <- 3\nx';
	const criterion: SlicingCriterion = '4@x';
	return `
Given a [slicing criterion](${FlowrWikiBaseRef}/Terminology#slicing-criterion), this query returns the nodes the element is computed from,
a cheaper and coarser version of a backward ${linkToQueryOfName('static-slice')}: it follows the dataflow back without telling apart the calls of a function
(it is not context-sensitive) and does not follow into the functions called (it is not interprocedural).
With \`restrictFdef\` it stops at the boundary of the function definition the element is in, so you get the provenance within that function only.
The result maps the criterion to the ids of the nodes found.

For the \`x\` in the last line of the following code:
${codeBlock('r', exampleCode)}

${
	await showQuery(shell, exampleCode, [{ type: 'provenance', criterion }], { showCode: false, shorthand: sliceQueryShorthand([criterion], escapeNewline(exampleCode)), ctx })
}
`;
});

registerActiveQuery('input-sources', 'Classify the input sources of function calls', async(shell, ctx) => {
	const exampleCode = `
f <- function(x) {
	x <- x * 2
	print(x)
}`.trim();
	const criterion: SlicingCriterion = '3@print';
	const shinyCode = `
server <- function(input, output, session) {
	system(paste("convert", input$file))
}`.trim();
	const shinyCriterion: SlicingCriterion = '2@system';
	return `
Given a [slicing criterion](${FlowrWikiBaseRef}/Terminology#slicing-criterion) to a call, this query traces each of its arguments back to where its data comes from
and classifies it: a parameter of the enclosing function, a file, the network, user input, randomness, a constant, and so on.
Use it to check what a sensitive call like \`system\` or \`eval\` is fed with, or whether a result depends on anything outside the script.

The result maps each criterion to a list of ${ctx.link('InputSource')}s, one per source found, each with the \`types\` of the source
and the \`trace\` of how its data gets to the call (${Object.values(InputTraceType).map(t => `\`${t}\``).join(', ')}, see ${ctx.link('InputTraceType')}).

${details('Input types', enumTable(ctx, 'InputType', InputType, 'Type'))}

For example, consider the following code:
${codeBlock('r', exampleCode)}
If you are interested in the input-sources of the \`print\` call, you can use:

${
	await showQuery(shell, exampleCode, [{ type: 'input-sources', criterion }], { showCode: false, shorthand: sliceQueryShorthand([criterion], escapeNewline(exampleCode)), ctx })
}

Some objects are handed to the code by a framework rather than defined in it, like the \`input\` of a shiny
server function. The ${ctx.link('InputClassifierConfig::linkedObjects')} configuration lists them, so that reads
of such an object (and of its fields) classify as user input instead of stopping at a ${ctx.link('InputType::Parameter')}:
${codeBlock('r', shinyCode)}

${
	await showQuery(shell, shinyCode, [{ type: 'input-sources', criterion: shinyCriterion }], { showCode: false, shorthand: sliceQueryShorthand([shinyCriterion], escapeNewline(shinyCode)), ctx })
}

Every ${ctx.link('LinkedInputObject')} names the object, the ${ctx.link('InputType')} to use for it, and optionally
the parameters the binding function has to declare as well (${ctx.link('LinkedInputObject::withParams')}). Shiny's
\`input\` only counts as such if the function also takes an \`output\`, so that an ordinary function with a
parameter named \`input\` is left alone. Where the framework is handed the function instead of the code naming it,
a ${ctx.link('LinkedInputEntryPoint')} is exact: it says which object goes to which parameter *by position*, just
like R does, so \`shinyApp(ui, function(i, o, s))\` works no matter what those parameters are called.
With ${ctx.link('LinkedInputObject::declaredBy')} a read even links back to its definition: the \`textInput("n", ...)\`
behind an \`input$n\` shows up as ${ctx.link('InputSource::declaredAt')}.

You do not have to pass any of this per query: the ${ctx.linkConfig('inputSources', true)} section of flowR's
${ctx.linkPage('wiki/Interface', 'configuration file')} carries the same shape and is *added* to what flowR already
knows, so your framework joins shiny instead of replacing it (and \`specializeConfig\` can scope it to one
${ctx.link('ProjectKind')}). Functions may be written as plain \`fn\` or namespaced \`pkg::fn\` strings; a bare call
only counts as the namespaced one while that package is attached, exactly as R would resolve it.

${codeBlock('json', JSON.stringify({ inputSources: {
	user:              ['myframework::read_form'],
	linkedObjects:     [{ name: 'ctx', type: 'user', declaredBy: { calls: ['myframework::field'], argName: 'id', argIdx: 0 } }],
	linkedEntryPoints: [{ call: 'myframework::serve', argName: 'handler', argIdx: 0, params: ['ctx', null] }]
} }, undefined, 2))}
`;
});

/** what a script takes in, what it puts out, and what it does with data in between, by category of the dependencies query */
const DependencyRoles: readonly (readonly [title: string, categories: readonly DefaultDependencyCategoryName[]])[] = [
	['Inputs', ['library', 'remote', 'source', 'read']],
	['Outputs', ['write', 'visualize']],
	['What the script does with data', ['transform', 'statistics', 'test']],
	['What only works in an interactive session', ['interactive']]
];

/** the categories and the values they report, generated from the categories the query knows */
function dependencyOverview(ctx: GeneralDocContext, categories: Record<DefaultDependencyCategoryName, DependencyCategorySettings>): string {
	const examples = (c: DefaultDependencyCategoryName) => uniqueArray(categories[c].functions.map(f => f.name)).slice(0, 4).map(f => `\`${f}\``).join(', ');
	const rows = DependencyRoles.map(([title, names]) => `| **${title}** | | | |\n` + names.map(c =>
		`| \`${c}\` (${categories[c].queryDisplayName ?? c}) | ${categories[c].functions.length} | ${examples(c)} | ${categories[c].defaultValue === undefined ? '' : `\`${categories[c].defaultValue}\``} |`).join('\n')).join('\n');
	return `
The query reports one list of entries per category, each entry a call and the \`value\` it reads or writes, like the
file of a \`read.csv\`:

| Category | Functions known | For example | Value where none is named |
|----------|----------------:|-------------|---------------------------|
${rows}

What the \`value\` of an entry tells, and the fields that say more:

| Entry | How to tell | Meaning |
|-------|-------------|---------|
| a file, package, or URL | \`value\` names it | the call reads or writes it, like \`"data.csv"\` |
| inline data | \`value\` is \`${Constant}\` | ${ctx.doc('Constant')} |
| an unknown resource | \`value\` is \`${Unknown}\` | ${ctx.doc('Unknown')} |
| console output | \`value\` is \`stdout\` or \`stderr\` | \`print\` and \`cat\` write to \`stdout\`, \`message\` and \`warning\` to \`stderr\` |
| auto-printed output | \`implicit\` is set | ${ctx.doc('DependencyInfo::implicit')} |
| through a call of the program | \`via\` is set | ${ctx.doc('DependencyInfo::via').replaceAll('\n', ' ')} |
| part of another output | its id is in another entry's \`parts\` | ${ctx.doc('DependencyInfo::parts').replaceAll('\n', ' ')} |
`;
}

registerActiveQuery('dependencies', 'Returns all direct dependencies (in- and outputs) of a given R script', async(shell, ctx) => {
	const transformCode = `
library(dplyr)
library(ggplot2)
small <- measurements |> filter(x > 1) |> select(x, y)
p <- ggplot(small, aes(x, y)) + geom_point() + ggtitle("Small")
ggsave("small.png", plot = p)
		`;
	const longerCode = `
source("sample.R")
foo <- loadNamespace("bar")

data <- read.csv("data.csv")

#' @importFrom ggplot2 ggplot geom_point aes
ggplot(data, aes(x=x, y=y)) + geom_point()

better::write.csv(data, "data2.csv")
print("hello world!")
		`;
	const categories = defaultDependencyCategories((await new FlowrAnalyzerBuilder().setParser(shell).build()).inspectContext());
	return `
This query answers what a script needs and what it produces: the packages it loads, the files it sources and reads, what it writes and plots,
and what it does with its data in between. Use it to find out what to install or provide before running a script, or which files and figures it creates.
It works with a ${linkToQueryOfName('call-context')} for every function known to create a dependency, and then follows the arguments of each call through the
${ctx.linkPage('wiki/Dataflow Graph', 'dataflow graph')} to find the file or package they name.
Loaded libraries are resolved against the ${ctx.linkPage('wiki/Signature Database', 'signature database')}, so a bare \`filter\` only counts as a transformation if it belongs to \`dplyr\`.

${dependencyOverview(ctx, categories)}

For example, for the following script:
${codeBlock('r', longerCode)}
${
	await showQuery(shell, longerCode, [{ type: 'dependencies' }], { showCode: false, collapseResult: true, ctx })
}

### Choosing what to look for

The dependency extraction is a set of heuristics, so it may miss or misjudge a call (please tell us in a [new issue](${NewIssueUrl})).
The options let you adapt it, and the examples below show each of them:

- \`enabledCategories\` reports only the categories named, which is also faster.
- \`<category>Functions\` (like \`readFunctions\`) adds functions to the ones a category knows, for example a reader your project defines.
  Each entry names the function (\`name\`, optionally its \`package\`) and the argument holding the file or package, by position (\`argIdx\`) and name (\`argName\`).
  With \`resolveValue\`, flowR resolves that argument along the dataflow, so \`read.csv(path)\` reports the file \`path\` holds instead of \`path\` itself
  (\`"library"\` additionally reads a bare name as a package, like \`library(dplyr)\`).
- \`ignoreDefaultFunctions\` drops the functions flowR knows, so only those you give count.
- \`additionalCategories\` adds categories of your own, each with its \`functions\` and a \`defaultValue\` for calls that name nothing.
  Giving it the name of a built-in category adds the functions to that category instead.
- \`assumedPackages\` also reports the packages R attaches on start (like \`stats\` for a bare \`sd\`), as \`implicit\` \`library\` entries
  without a \`nodeId\` (no single call stands for "R attached this") but with the calls that need them as \`linkedIds\`.
  \`base\` is reported as well, additionally marked \`alwaysAttached\`: the others can be dropped by \`R_DEFAULT_PACKAGES\` or \`options(defaultPackages = )\`,
  while \`base\` is always there, so it is never something to suggest a \`library\` call for.
- \`focus\` asks which code takes part in the dependencies at the given criteria: \`.meta.focus\` lists every node the dependency depends on and every node
  that depends on it, so an editor can gray out the rest. In the REPL, the criteria go in parentheses, as with ${ctx.replCmd('query')} \`@dependencies (3@read.csv)\`.

### How data flows through a call

The \`read\`, \`write\`, \`visualize\`, and \`transform\` entries additionally state how data flows through the call,
resolved with the ${ctx.linkPage('wiki/Dataflow Graph', 'dataflow graph')} instead of the syntax:
* \`inputVariables\` (for \`write\`, \`visualize\`, and \`transform\`) are the variables the result is computed from, through every call
  in between. What an argument's role in the signature excludes (a file, a flag, a callee) is no input, nor is what a call quotes or
  looks up in a data mask: \`df\` for \`df |> filter(x > 1)\`, both \`a\` and \`b\` for \`left_join(a, b)\`. An addon to a plot draws its data.
* \`assignedTo\` (for \`read\`, \`visualize\`, and \`transform\`) is the variable the result is stored in, following every call that hands
  it on (a pipe into a call, parentheses, a \`+\` adding to a plot) up to \`<-\`, \`=\` or \`->\`: \`small\` for \`small <- filter(df, x > 1)\`, and
  nothing for \`f(filter(df, x > 1))\`.
* Every plot additionally carries its \`title\` (from \`ggtitle\`, \`labs(title = )\` or \`main =\`) and the file it is written to as \`savedTo\`
  (by \`ggsave\`, which names its \`plot\` or saves \`last_plot()\`, or by the graphics device open when it is drawn).

The \`transform\` category holds every built-in labeled \`SemanticCallTag.Transforms\` in the built-in configuration, and as every such built-in names its package,
\`filter\` is only a transformation when it resolves to \`dplyr\` and never for the time-series \`stats::filter\`.
${
	await showQuery(shell, transformCode, [{ type: 'dependencies', enabledCategories: ['transform', 'visualize'] }], { showCode: true, collapseResult: false, ctx })
}

To learn more about the plots and tables a script builds (their titles, axes, legends, ...), use the ${linkToQueryOfName('inspect-entity')}.
To learn which versions of the packages the script needs, use the ${linkToQueryOfName('guess-dep-versions')}.
		`;
});

registerActiveQuery('linter', 'Lints a given R script for common issues.', async(shell, ctx) => {
	const exampleCode = 'read.csv("i_do_not_exist.csv")';
	return `
This query runs the rules of flowR's ${ctx.linkPage('wiki/Linter', 'linter')} on the code, which report issues like files read that do not exist,
unused definitions, or code that cannot run. The ${ctx.linkPage('wiki/Linter', 'Linter')} page lists every rule with what it finds.
Without \`rules\` or \`tags\`, the query runs the rules active by default, minus those ${ctx.linkConfig('linter.disabledRules', true)} names.
A rule in \`rules\` may also come with a configuration, as \`{ "name": ..., "config": ... }\`.

The result's \`results\` holds one entry per rule run: its \`results\` (one per finding, each with the \`certainty\` of the finding,
its location \`loc\`, the ids involved, and, where the rule knows one, a \`quickFix\`) and its \`.meta\` data, or an \`error\` if the rule failed.
With \`format\`, \`formatted\` additionally holds the findings as text, as SARIF (for example for GitHub code scanning), or as GitHub annotations.

For a script reading \`${exampleCode}\`, the following query returns all smells detected:
${
	await showQuery(shell, exampleCode, [{ type: 'linter' }], { showCode: false, ctx })
}

To run only some rules, name them:
${
	await showQuery(shell, exampleCode, [{ type: 'linter', rules: ['file-path-validity'] }], { showCode: false, shorthand: `rules:file-path-validity "${exampleCode}"`, ctx })
}

We welcome any feedback and suggestions for new rules on this (consider opening a [new issue](${NewIssueUrl})).
		`;
});

registerActiveQuery('control-flow', 'Provides the control-flow of the program.', async(shell, ctx) => {
	const exampleCode = 'if(TRUE) 1 else 2';
	return `
This query returns the ${ctx.linkPage('wiki/Control Flow Graph', 'control flow graph')} of the code: in which order its parts may run.
Use it for analyses that depend on order rather than on data, like whether something happens before something else (the ${linkToQueryOfName('happens-before')} answers that one directly).
\`controlFlow\` holds the \`graph\` (vertices and edges) and the \`entryPoints\` and \`exitPoints\` of the code.
\`config.simplificationPasses\` sets the passes run on the graph, from ${Object.keys(CfgSimplificationPasses).map(p => `\`${p}\``).join(', ')}
(by default ${DefaultCfgSimplificationOrder.map(p => `\`${p}\``).join(', ')}).

For a script reading \`${exampleCode}\`, the following query returns the CFG:
${
	await showQuery(shell, exampleCode, [{ type: 'control-flow' }], { showCode: false, collapseResult: true, ctx })
}

To group the vertices into basic blocks:
${
	await showQuery(shell, exampleCode, [{ type: 'control-flow', config: { simplificationPasses: ['unique-cf-sets', 'to-basic-blocks'] } }], { showCode: false, collapseResult: true, ctx })
}

this produces: 

${await printCfgCode(shell, exampleCode, { showCode: false, prefix: 'flowchart LR\n', simplifications: ['to-basic-blocks'], ctx })}


If, on the other hand, you want to prune dead code edges:
${
	await showQuery(shell, exampleCode, [{ type: 'control-flow', config: { simplificationPasses: ['unique-cf-sets', 'analyze-dead-code'] } }], { showCode: false, collapseResult: true, ctx })
}

this produces:

${await printCfgCode(shell, exampleCode, { showCode: false, prefix: 'flowchart LR\n', simplifications: ['analyze-dead-code'], ctx })}


Or, completely remove dead code:
${
	await showQuery(shell, exampleCode, [{ type: 'control-flow', config: { simplificationPasses: ['unique-cf-sets', 'analyze-dead-code', 'remove-dead-code'] } }], { showCode: false, collapseResult: true, ctx })
}

this produces:

${await printCfgCode(shell, exampleCode, { showCode: false, prefix: 'flowchart LR\n', simplifications: ['analyze-dead-code', 'remove-dead-code'], ctx })}

		`;
});

registerActiveQuery('location-map', 'Returns a simple mapping of ids to their location in the source file', async(shell, ctx) => {
	const exampleCode = 'x + 1\nx * 2';
	const criteria = ['1@x', '2@x'] as SlicingCriteria;
	return `
Most queries answer with node ids. This query tells you where in the source each id is, for example to highlight the nodes of a slice in an editor,
without the size of the full ${linkToQueryOfName('id-map')}. \`span\` chooses whether a location covers just the node's token, its whole subtree, or its top-level statement.

Consider you have the following code:

${codeBlock('r', exampleCode)}

The following query then gives you the aforementioned mapping:

${
	await showQuery(shell, exampleCode, [{ type: 'location-map' }], { showCode: false, ctx })
}

The query also accepts a list of slice criteria to filter the results to only include the locations of specific nodes. For example:

${
	await showQuery(shell, exampleCode, [{ type: 'location-map', ids: criteria }], { showCode: false, shorthand: sliceQueryShorthand(criteria, escapeNewline(exampleCode)), ctx })
}

\`map.files\` maps each file id to its path, and \`map.ids\` maps each node id to its location,
as a ${ctx.link('SourceRange')} paired with the file id: \`[file-id, [start-line, start-column, end-line, end-column]]\`.

		`;
});

registerActiveQuery('data-columns', 'Returns the columns of a data frame that can be written at a position, as an editor offers them to complete.', async(shell, ctx) => {
	const exampleCode = 'library(dplyr)\npenguins |> filter(year > 2008, bi)';
	return `
Editors complete names, and within code that works on a data frame the names worth offering are often its columns:
after \`df$\`, but also in every argument a call evaluates within its data, as \`filter\`, \`mutate\`, \`subset\`, \`with\`, or \`aes\` do.
flowR knows which arguments a call evaluates that way (they are _quoted_ in the dataflow graph), so this works for every such call,
not just for a fixed list of them. The data frame is another argument of that call, the left side of a pipe into it, or, for a layer
like \`geom_point(aes(...))\`, an argument of what it is added to. Its columns come from the ${linkToQueryOfName('absint')} of data frame shapes,
which also knows the data sets R finds as lazy data, like \`penguins\` of \`datasets\` or \`starwars\` of \`dplyr\` (once loaded, or as \`dplyr::starwars\`).

Consider the following code, with the cursor just after the \`bi\` (line 2, column 34):

${codeBlock('r', exampleCode)}

The query asks for the columns at that position. For each position, \`columns\` lists every column that may be written there (those surely present first),
\`context\` says how they are written (${Object.values(DataColumnsContext).map(c => `\`${c}\``).join(' or ')}, see ${ctx.link('DataColumnsContext')}),
and \`frames\` names each data frame in reach with the columns it surely has (\`must\`), may have (\`may\`), and whether there are no others (\`exact\`):

${
	await showQuery(shell, exampleCode, [{ type: 'data-columns', positions: ['2:34'] }], { showCode: false, shorthand: sliceQueryShorthand(['2:34'] as SlicingCriteria, escapeNewline(exampleCode)), ctx })
}

The position has to fall within a node. An editor completing a name not typed yet, as in \`filter(penguins, )\`, inserts a placeholder name at the cursor first.
		`;
});

registerActiveQuery('dice', 'Reduces the code to the parts that carry information from a given start point to a given end point.', async(shell, ctx) => {
	const exampleCode = 'x <- 1\ny <- 2\nz <- x + y\nw <- z * 2\nprint(z)';
	return `
While the ${linkToQueryOfName('static-slice')} answers "what affects this point?" (or "what does this point affect?"),
a _dice_ answers the two-sided question: **which parts of the program carry information from A to B?**
It is the intersection of a forward slice seeded at \`from\` and a backward slice seeded at \`to\`,
so only the code that lies on some dependency path between the two criteria survives.

Both \`from\` and \`to\` are arrays of [slicing criteria](${FlowrWikiBaseRef}/Terminology#slicing-criterion), just like for the ${linkToQueryOfName('static-slice')}.
Unlike that query, there is no \`direction\` property: the direction is already fixed by the \`from\`&rarr;\`to\` pairing.

Consider the following code:
${codeBlock('r', exampleCode)}

Asking what connects the definition of \`x\` to the definition of \`z\` drops \`y <- 2\` (it never depends on \`x\`)
as well as \`w <- z * 2\` and \`print(z)\` (they are not on a path _into_ the \`to\` criterion):

${
	await showQuery(shell, exampleCode, [{ type: 'dice', from: ['1@x'] as SlicingCriteria, to: ['3@z'] as SlicingCriteria }], { showCode: false, shorthand: `(1@x->3@z) "${escapeNewline(exampleCode)}"`, ctx })
}

Besides \`from\` and \`to\`, it takes the same options as the ${linkToQueryOfName('static-slice')}, as both share the
\`SliceQueryOptions\` of ${getFilePathMd('../queries/catalog/slice-query-options.ts')}, and it answers in the same form:
\`slice.result\` holds the ids kept and \`reconstruct.code\` the code they make up.

${
	details('Multiple Criteria per Side', 'Each side accepts several criteria, which are seeded together:' + await showQuery(shell, exampleCode, [{ type: 'dice', from: ['1@x', '2@y'] as SlicingCriteria, to: ['5@print'] as SlicingCriteria }], { showCode: false, ctx }))
}
		`;
});

registerActiveQuery('dataflow-lens', 'Returns a simplified view on the dataflow graph, reduced to definitions, uses, and calls.', async(shell, ctx) => {
	const exampleCode = 'f <- function(a) a + 1\nx <- 1\ny <- f(x)\nprint(y)';
	return `
The ${linkToQueryOfName('dataflow')} hands you the complete dataflow graph, which is precise but quickly grows too large to read.
The dataflow lens returns a _reduced_ view of that same graph, keeping only what is usually interesting when looking at it by hand:

* only vertices tagged as a use, a variable definition, a function definition, or a function call (value vertices are dropped),
* without the environment captured at each vertex (control dependencies are kept),
* and without the vertices for plain operators and keywords (\`<-\`, \`=\`, \`+\`, \`|>\`, \`if\`, \`function\`, ...).

Edges survive only if both of their endpoints do. The result's \`simplifiedGraph\` has the same form as the graph of the ${linkToQueryOfName('dataflow')}.

${codeBlock('r', exampleCode)}

${await showQuery(shell, exampleCode, [{ type: 'dataflow-lens' }], { showCode: false, ctx })}

${
	block('NOTE', `This is a presentation aid, not a semantic one: the reduced graph is not a sound basis for slicing.
Use the ${linkToQueryOfName('dataflow')} if you need the complete graph, or the ${linkToQueryOfName('dataflow-cluster')} if you want the graph partitioned instead of shrunk.`)
}
		`;
});

registerActiveQuery('signature', 'Inspects the signature database: packages, function signatures, source and documentation links.', async(shell, ctx) => {
	const exampleCode = 'library(dplyr)\nlead(1:10, n = 1)';
	return `
This query is the read-side interface to flowR's ${ctx.linkPage('wiki/Signature Database', 'signature database')}, the very same database
that resolves \`library()\` and \`::\` calls during the dataflow analysis. It lets you ask what flowR actually _knows_ about a package
or a function, without needing R or a network connection.

What you get back depends on how specific you are:

| Given | Result |
| ----- | :----- |
| nothing | a summary of the loaded databases |
| \`package\` | the full package view: version, CRAN links, dependencies, exports |
| \`package\` + \`function\` | the full function view: parameters, definition site, source and documentation links, S3 relations |
| a glob in either (\`gg*\`, \`geom_*\`) | the set of matching packages or functions |

Without \`version\`, the release that flowR resolved for the analyzed script is used, so the signature you see is the one the analysis actually assumed.

Given a script such as:
${codeBlock('r', exampleCode)}

we can inspect the signature of the function it calls:

${await showQuery(shell, exampleCode, [{ type: 'signature', package: 'dplyr', function: 'lead' }], { showCode: false, collapseResult: true, ctx })}

\`parameters\` and \`requiredParameters\` filter by the _shape_ of a function, which helps to find
functions you only half-remember: \`{ package: '*', parameters: ['data', 'mapping'] }\` finds every known function taking both of these.
A search answers with \`matches\` (or \`packages\` without a \`function\`), capped and then marked \`truncated\`.
When nothing is found, \`message\` says why and \`suggestions\` offers names close to the one asked for.

${
	block('NOTE', `The results depend on which database shards are mounted; with none available the query reports that no database is loaded rather than failing.
See the ${ctx.linkPage('wiki/Signature Database')} page for the storage format, the configuration under ${ctx.linkConfig('solver.sigdb', true)}, and how to obtain further shards.
To find out what a script _uses_, reach for the ${linkToQueryOfName('dependencies')}; to find out which versions it is compatible with, see the ${linkToQueryOfName('guess-dep-versions')}.`)
}
		`;
});

/** Pins the R version so this page reports the same bounds, whatever R the machine regenerating it has. */
function guessDepVersionsExampleOptions(ctx: GeneralDocContext): ShowQueryOptions {
	return { showCode: false, collapseResult: true, ctx, prepare: b => b.configure('solver.sigdb.assumedRVersion', DefaultAssumedRVersion) };
}

registerActiveQuery('guess-dep-versions', 'Guesses the version range each dependency must have, from declared constraints and actual code usage.', async(shell, ctx) => {
	const exampleCode = 'library(dplyr)\nmutate(mtcars, across(everything(), round))';
	return `
A script rarely says which version of a package it needs, but it shows you. If it passes an argument that a function only
gained in some release, it cannot run on anything older. This query turns that observation into a concrete version range per dependency.

It combines two sources of evidence:

1. what the project **declares**: a \`DESCRIPTION\` range, an \`rproject.toml\` entry, a lockfile pin, and everything these imply transitively, and
2. what the code **does**: which package functions it calls and with which arguments, matched against the ${ctx.linkPage('wiki/Signature Database', 'signature database')}.

Every resulting bound carries its provenance, so the answer explains itself: each entry lists the \`evidence\` that produced it,
naming the function, the parameter, and the bound it implies.

Two things can raise a lower bound: calling a function that did not exist yet, or passing an argument that the
function only gained later. Consider a script calling \`dplyr::across\`:
${codeBlock('r', exampleCode)}

\`across\` was only introduced in dplyr 1.0.0, so the script cannot run on anything older. The result names the function
that produced the bound:

${await showQuery(shell, exampleCode, [{ type: 'guess-dep-versions' }], guessDepVersionsExampleOptions(ctx))}

Each entry of \`dependencies\` describes one package, with the \`range\` guessed and the \`evidence\` behind it.
The options narrow the guess, for example to some \`packages\` or to the releases available at a \`date\`, and \`explode\` additionally lists concrete
version _combinations_ in \`assignments\`. As packages constrain each other, the guess is iterated until it settles (at most \`maxIterations\` times).

Packages can also be tied to one shared version (the base/R packages always are), and ${ctx.linkConfig('solver.versionManagement.linkedVersionGroups', true)}
declares further groups. Such a package reports its partners in \`linkedWith\`, because its range is then no longer independent of theirs.

What one dependency requires of another (\`transitive\` evidence) is read from *every* version of it still in play:

* all of them require it: the guess is narrowed, by the weakest of their bounds,
* only some do: the evidence carries \`partial: true\` and never narrows, as another version avoids it.

A partial requirement still ties the two together. \`A 0.2.5\` needing \`B 0.2.1\` and \`A 0.3.0\` needing \`B 0.3.2\`
shrinks neither range, yet the versions are not free. Each package lists its \`coupledWith\` partners, and
\`runnableCombinations\` counts the tuples those couplings admit, against the plain product \`possibleCombinations\`
and, where the project declares constraints, against \`declaredCombinations\` (what those alone leave, so the share
says how much the guess added).

${
	block('NOTE', `This query needs the ${ctx.linkPage('wiki/Signature Database', 'signature database')}, and specifically a database carrying the _history_ of a package,
since bounding a version means comparing releases. Without one it returns no guesses and says so in its \`message\`.
See the ${linkToQueryOfName('signature')} to inspect the signatures the guess is drawn from.`)
}
		`;
});

registerActiveQuery('code-clones', 'Finds code clones in all analyzed files with a configurable selection of AST, token, and fingerprint based algorithms.', async(shell, ctx) => {
	const example = `normalize <- function(v) {
  m <- mean(v)
  (v - m) / sd(v)
}
scale_it <- function(values) {
  mu <- mean(values)
  (values - mu) / sd(values)
}`;
	return `
Two functions that compute the same thing under different names are clones of each other, and the query finds such pairs. Given this R code:

${codeBlock('r', example)}

The following query reports them:

${await showQuery(shell, example, [{ type: 'code-clones', algorithms: [CloneAlgorithm.Gst, CloneAlgorithm.Winnowing] }], { ctx })}

This query reports pairs of code fragments that are clones of each other, that is, code that was copied and possibly
adapted. It runs over all files of the analysis, for example a whole folder or package, with three published algorithms:

| algorithm | compares | after |
|-----------|----------|-------|
| \`baxter\` | all AST subtrees above a mass threshold, hashed by structure (ignoring identifiers and constants) and compared with \`2S / (2S + L + R)\` | Baxter et al., [Clone Detection Using Abstract Syntax Trees](https://doi.org/10.1109/ICSM.1998.738528), ICSM 1998 |
| \`gst\` | the token strings of functions or files with Greedy String Tiling | as in [JPlag](https://github.com/jplag/JPlag), see Prechelt et al., [Finding Plagiarisms among a Set of Programs with JPlag](https://doi.org/10.3217/jucs-008-11-1016), 2002 |
| \`winnowing\` | k-gram fingerprints selected by robust winnowing, reported with the matched passages | Schleimer et al., [Winnowing: Local Algorithms for Document Fingerprinting](https://doi.org/10.1145/872757.872770), SIGMOD 2003, the algorithm behind MOSS |

Before the detection, the query presents the code in one of three perspectives, chosen with \`perspective\`:

- \`syntax\` shows the code as written.
- \`canonical\` (the default) rewrites syntactic sugar and newer R features into one core form. Pipes become calls, \`\\(x)\` becomes \`function(x)\`, right and equal assignments become \`<-\`, \`(e)\` and \`{e}\` become \`e\`, \`x[["a"]]\` becomes \`x$a\`, \`T\` and \`F\` become \`TRUE\` and \`FALSE\`, and a tail \`return(e)\` becomes \`e\`. Every rewritten node keeps the id of the node it stems from, so all findings point to the original source.
- \`dataflow\` additionally inlines temporaries that are used exactly once along the ${ctx.linkPage('wiki/Dataflow Graph', 'dataflow graph')}, so \`t <- f(x)\` followed by \`g(t)\` looks like \`g(f(x))\`. It only inlines where this cannot change what the code computes, and it is the only perspective that needs the dataflow analysis.

With \`exportIndex\`, the query also returns the clone index of the analyzed files (their normalized ASTs).
A later query can pass such indices as \`against\` to search new code in a corpus of pre-analyzed projects without analyzing them again.
Use \`config\` to tune the thresholds of each algorithm, and its \`maxPairs\` to limit the number of reported pairs, as \`n\` copies of the same function already form \`n(n-1)/2\` pairs.

Each entry of \`pairs\` is a ${ctx.link('ClonePair')}: the \`algorithm\` that found it, the two fragments \`a\` and \`b\` (each with its \`file\`, \`id\`, location \`loc\`,
and \`name\` if it is a named function), their \`similarity\` from 0 to 1, how much of each is found in the other (\`containment\`),
and for the token-based algorithms the matched regions (\`matches\`). \`stats\` counts the files, units, and comparisons per algorithm.

In code, passing the query on its own to ${ctx.linkM(FlowrAnalyzer, 'query')} returns its result directly:

${codeBlock('typescript', `const { pairs } = await analyzer.query({ type: 'code-clones', algorithms: ['gst', 'winnowing'] });
for(const { algorithm, similarity, a, b } of pairs) {
	console.log(\`\${algorithm} (\${similarity.toFixed(2)}): \${a.name ?? a.file} ~ \${b.name ?? b.file}\`);
}`)}

${
	block('NOTE', `The ${ctx.linkPage('wiki/Linter', 'linter')} offers the same detection as its \`code-clones\` rule, which is not active by default. In the REPL, \`:query @code-clones gst winnowing <code>\` runs the query with the given algorithms.`)
}
`;
});

registerActiveQuery('function-info', 'Reports where a function name comes from: which packages export it, their signature, and whether flowR itself has a built-in definition for it.', async(shell, ctx) => `
This query answers "where does this function come from?" for a bare name, for example to find the package to load for an unknown call.
It combines two sources flowR otherwise consults separately: the ${ctx.linkPage('wiki/Signature Database', 'signature database')} (which packages export
the name, and their signature/definition site) and flowR's own built-in configuration (whether flowR models the
name itself, and how).

Given a base-R name such as \`sd\`:

${await showQuery(shell, '', [{ type: 'function-info', name: 'sd' }], { showCode: false, collapseResult: true, ctx })}

Restrict \`packages\` once a name is exported by many packages on CRAN. A name flowR models itself, like \`get\`,
also reports the built-in's processor, its evaluation handler (if it folds to a constant), and the semantic tags
flowR states for it:

${await showQuery(shell, '', [{ type: 'function-info', name: 'get' }], { showCode: false, collapseResult: true, ctx })}

${
	block('NOTE', `To find out what a script _uses_, reach for the ${linkToQueryOfName('dependencies')}; to inspect a specific
package/version in the database directly, reach for the ${linkToQueryOfName('signature')}. In the REPL, \`:signature info <name>\` is a shorthand for this query.`)
}
		`);

registerQueryDocumentation('cell-order', {
	type:             'active',
	shortDescription: 'Checks in which orders the cells of a notebook run.',
	buildExplanation: async(shell: RShell, ctx: GeneralDocContext) => {
		const exampleCode = '# %%\nprint(total)\n# %%\ntotal <- 1 + 2';
		return `
A notebook only works if its cells run in an order in which each cell finds what it reads. This query tells you whether the cells work top to bottom,
which other orders work, and, after you ran some cells, which cells are stale or safe to run next.
Use it to catch a notebook that only works because its cells once ran in another order.

The cells are the chunks of an R Markdown or Quarto document, the code cells of a Jupyter notebook, or the \`# %%\` cells of a script, numbered from 0.
The query checks the given \`order\` (top to bottom by default), lists up to \`orders\` working orders, and with \`changed\` names the cells that may have to run again after these cells ran again or were edited.
The orders listed run without an error: a cell that lacks what no cell provides (\`y <- x + 1\` where nothing binds \`x\`) runs in none of them, so they end before it.
A cell that surely warns (\`as.numeric("a")\`, \`log(-1)\`, \`rm(x)\` without \`x\`, or a function whose body surely does, unless a handler such as \`suppressWarnings\` catches it) fails after a cell that set \`options(warn = 2)\`.
The answer's \`count\` counts the orders that run all cells up to \`notebook.countedOrders\` within \`notebook.orderSearchSeconds\`. If that cut the count short (\`countCut\`), \`estimate\` gives their exact number if it is known (below), and otherwise estimates it from \`notebook.estimateProbes\` random walks through the orders (Knuth's estimator, seeded, so the same each time). If every cell runs exactly once, \`countExact\` (in decimal) and \`countExactLog10\` (\`null\` if no order runs) give their exact number, counted over the states of the session rather than the orders (remembering the count from each state, keyed by the cells left and the part of the session they read, and splitting the cells left into parts that do not interact, whose orders interleave freely), as long as that takes at most \`notebook.countedStates\` states and \`notebook.orderSearchSeconds\`. Otherwise they are omitted.
With a \`session\` (the cells in the order they ran), the answer also holds \`states\` (which cells are missing, out of order, repeated, edited, or stale) and \`nextSteps\`: for every cell the mark of running it next. \`safe\` keeps some order that runs the cells left, \`strands\` runs but leaves no such order (a dead end), \`blocked\` cannot run now as a read is unavailable (with alternative providers, any one suffices), and \`ran\` is a cell that is done (running it again may \`unblocks\` others). A safe step that redefines what a cell not run yet reads says so in \`changes\`. The search starts from the session the runs left and treats cells that may run again (by \`runs\`, or \`edited\`) as not run yet. With \`names\`, \`texts.nextSteps\` gives each mark in words.
With knitr, no chunk after one calling \`knitr::knit_exit()\` runs.
A cell evaluating code flowR cannot see (\`eval(parse(text = paste0(name, " <- 1")))\`) may bind any name, as a \`load\` of unknown names does, so a cell reading a name nothing else binds needs it. \`evalBindsAny: false\` (or \`notebook.evalBindsAny\` of the configuration) turns this off. Other analyses, as the linter rules, do not assume it unless the configuration says so.
What may not run, as code in a branch or in a loop that may run no round, is not needed for a cell to run, and a removal there (\`if (cond) rm(x)\`) removes nothing for sure. A branch no value can take (\`if (runif(1) > 2)\`) and a loop over no element (\`for (i in seq_len(0))\`) do not run at all, as far as the values are the same in every order of the cells (no cell binds \`runif\` or a name the condition reads twice).

What runs the cells decides what each cell starts with, which \`runner\` sets: \`knitr\` (the default for R Markdown, Quarto, and knitr Sweave, as RStudio runs inline chunks) starts each chunk with a new plot and in the directory of the document, so \`abline(h = 1)\` in a chunk after \`plot(1:10)\` fails (unless \`opts_knit$set(global.device = TRUE)\`) and a \`setwd\` holds only for its own chunk.
\`session\` (the default for \`# %%\` scripts, R console transcripts, and Sweave) runs the cells in one R session as a console does, keeping the plot, the graphics device, and the working directory, and evaluates no chunk options. \`jupyter\` starts each cell with a new plot.

In the following script, the first cell reads \`total\` before the second defines it, so top to bottom fails, while running the second cell first works:
${
	await showQuery(shell, exampleCode, [{ type: 'cell-order', orders: 3, changed: [1], session: [1] }], { showCode: true, ctx })
}
	`;
	}
});

registerQueryDocumentation('inspect-entity', {
	type:             'active',
	shortDescription: 'Lists the plots and tables the code builds and what each of them shows.',
	buildExplanation: async(shell: RShell, ctx: GeneralDocContext) => {
		const exampleCode = 'library(ggplot2)\npdf("cars.pdf")\n# Figure 1: weight against mileage\np <- ggplot(mtcars, aes(wt, mpg, colour = factor(cyl))) +\n  geom_point() + geom_smooth() +\n  labs(title = "Heavier cars use more fuel", x = "Weight", y = "Miles per gallon") +\n  xlim(1, 6)\nprint(p)\ndev.off()\nlibrary(knitr)\nkable(head(mtcars), caption = "The first cars")';
		const facetRows = Object.values(EntityFacet).map(facet => {
			const setBy = Object.entries(EntityFactsOf).flatMap(([fn, facts]) => Object.entries(facts.facets).filter(([, f]) => f === facet).map(([formal]) => `\`${fn}(${formal})\``));
			return [`\`${facet}\``, setBy.length > 8 ? `${setBy.slice(0, 8).join(', ')}, and ${setBy.length - 8} more` : setBy.join(', ')];
		});
		return `
An _entity_ is a plot, several plots arranged into one figure (a _composite_), or a table.
For each entity, the query reports its _facets_: the things a reader sees, like the title, the label and the limits of an axis, the colors, the legend, or the caption of a table.
Every value comes with the code it was written as, and with the value itself whenever flowR can tell it (it follows variables and constants, see the ${linkToQueryOfName('resolve-value')}). A value flowR cannot tell is shown as its code in angle brackets, a value set by a mapping such as \`aes(colour = cyl)\` names a column and is marked with a \`~\`.
The query also reports what the entity draws (its _marks_, more than one for a combined plot), the labels placed into it, its scales, the comments directly above it (like \`# Figure 1\`), the graphics device it is drawn on, and the file it ends up in.

Plots are those the ${linkToQueryOfName('dependencies')} finds as visualizations, together with what it links to them. Tables are the calls building one, together with the calls they flow into.
None of this is hard-coded in the query: the built-in definition of each function names the facet each of its formals sets, and the tags saying what it draws, in \`EntityFactsOf\` of the default built-in configuration. Adding a plotting or table package means adding its functions there.

${await showQuery(shell, exampleCode, [{ type: 'inspect-entity' }], { showCode: true, collapseResult: true, ctx })}

Use the query to find a figure or table by what it shows, for example the plot titled "fuel" in a long analysis (see the examples below),
or to check that every figure has a title, axis labels, and alt text. Each of the result's \`entities\` is an ${ctx.link('Entity')}.

The facets, and the functions and formals setting them by default:

${details('All facets', `| Facet | Set by |\n|---|---|\n${facetRows.map(([f, by]) => `| ${f} | ${by} |`).join('\n')}`)}
`;
	}
});

registerQueryDocumentation('aliases', {
	type:             'active',
	shortDescription: 'Returns all aliases of a given identifier.',
	buildExplanation: async(shell: RShell, ctx: GeneralDocContext) => {
		const exampleCode = 'x <- 1\ng <- x\nh <- g';
		const criteria = ['1@x'] as SlicingCriteria;
		const id = [3];
		return `
Two variables are aliases if they hold the same value because one was assigned from the other, like \`g <- x\`.
Use this query to find every name a value lives on under, for example to see whether changing \`x\` affects what \`h\` holds.
Ask either by slicing \`criteria\` or by node \`id\`. The \`result\` lists one pair per element asked for: a criterion with the source locations of its aliases,
or an id with the ids of its aliases.

In the following code, \`2@g\` resolves to the node id 3, so the query below asks for the aliases of \`x\` by criterion and for those of \`g\` by id:
${codeBlock('r', exampleCode)}
${
	await showQuery(shell, exampleCode, [{ type: 'aliases', criteria: criteria, id: id }], { ctx })
}
	`;
	}
});

/** https://github.com/flowr-analysis/flowr/wiki/Query-API */
export class WikiQuery extends DocMaker<'wiki/Query API.md'> {
	constructor() {
		super('wiki/Query API.md', module.filename, 'query API');
	}

	protected async text({ ctx, shell }: DocMakerArgs): Promise<string> {
		assertAllQueriesDocumented();
		/* the signature query documented here answers from the database, so its examples need one */
		warnMissingSigDb(this.getTarget());
		for(const [file, content] of Object.entries({
			...await queryPages(shell, ctx, 'active'),
			...await queryPages(shell, ctx, 'virtual')
		})) {
			this.writeSubFile(file, content);
		}
		return `
This page briefly summarizes flowR's query API, represented by the ${executeQueries.name} function in ${getFilePathMd('../queries/query.ts')}.
Please see the ${ctx.linkPage('wiki/Interface')} wiki page for more information on how to access this API.
In code, you run queries with ${ctx.linkM(FlowrAnalyzer, 'query')}.
Pass it a single query object, and it answers with the result of that query directly, which is the most common case and also the fastest, as there is nothing to group.
For queries that report one entry per query (e.g., the ${linkToQueryOfName('static-slice')}), the result is just that entry.
A failing single query throws an error.

${codeBlock('ts', 'const { slice, reconstruct } = await analyzer.query({ type: \'static-slice\', criteria: [\'3@x\'] });')}

Pass it a list of queries, and it answers with a record of the results by query type.
Queries of the same type run together, and a failing query type is reported as an error without affecting the others:

${codeBlock('ts', 'const results = await analyzer.query([{ type: \'id-map\' }, { type: \'dataflow\' }]);\nconst graph = results.dataflow.graph;')}

${
	block('NOTE', `
There are many ways to query a dataflow graph created by flowR.
For example, you can use the ${ctx.linkPage('wiki/Interface', '`request-query`', 'message-request-query')} message
with a running flowR server, or the ${getReplCommand('query')} command in the flowR ${ctx.linkPage('wiki/Interface', 'REPL', '-using-the-repl')}.

Also, check out the [${FlowrGithubGroupName}/sample-analyzer-project-query](${FlowrGithubBaseRef}/sample-analyzer-project-query) repository for a complete example project using the query API.
			`.trim())
}

## The Query Format

Queries are JSON arrays of query objects, each of which uses a \`type\` property to specify the query type.
In general, we separate two types of queries:

1. **Active Queries**: Are exactly what you would expect from a query (e.g., the ${linkToQueryOfName('call-context')}). They fetch information from the dataflow graph.
2. **Virtual Queries**: Are used to structure your queries (e.g., the ${linkToQueryOfName('compound')}).

We support the following **active** queries (which we refer to as a \`query\`):

${tocForQueryType('active')}

Similarly, we support the following **virtual** queries: 

${tocForQueryType('virtual')}

<details>


<summary>Detailed Query Format (Automatically Generated)</summary>

The schema of the query format:

${describeSchema(QueriesSchema(), markdownFormatter)}

</details>

### Why Queries?

First, consider that you have a file like the following (a simple, artificial example):

\`\`\`r
${exampleQueryCode}
\`\`\`

<details> <summary>Dataflow Graph of the Example</summary>

${await printDfGraphForCode(shell, exampleQueryCode, { showCode: false, ctx })}

</details>

&nbsp;

Additionally, consider that you are interested in all function calls which loads data with \`read_csv\`.
A simple \`regex\`-based query could look like this: \`^read_csv$\`.
However, this fails to incorporate
 
1. Syntax-based information (comments, strings, used as a variable, called as a higher-order function, ...)
2. Semantic information (e.g., \`read_csv\` is overwritten by a function with the same name)
3. Context information (e.g., calls like \`points\` may link to the current plot)

To solve this, flowR provides a query API which allows you to specify queries on the dataflow graph.
For the specific use-case stated, you could use the ${linkToQueryOfName('call-context')} to find all calls to \`read_csv\` which refer functions that are not overwritten.

Just as an example, the following ${linkToQueryOfName('call-context')} finds all calls to \`read_csv\` that are not overwritten:

${await showQuery(shell, exampleQueryCode, [{ type: 'call-context', callName: '^read_csv$', callTargets: CallTargets.OnlyGlobal, kind: 'input', subkind: 'csv-file' }], { showCode: false, ctx })}

Every query is explained in detail on its own wiki page, linked from the overviews above.
`;
	}
}
