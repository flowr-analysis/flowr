_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-12-24, 19:45:45 UTC (v2.17.23), do not edit directly._
<h2 id="Inspect Function Query">Inspect Function Query&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Query-API">overview</a>]</sup></h2>

Reports what flowR knows about the functions of a program: recursion, higher-order functions, exceptions, what they and their formals do, and what they ask of their calls.\
_This query is requested with the type `inspect-function`._\
Run in the REPL: `:query @inspect-function [(<crit>;...)] <code | file://path>`

Use this query to learn about the functions a program defines. By default it reports everything, `report` keeps only the parts you name, which also saves the time for the others.
Each part has its own field in the result, by the id of the function definition:

| `report` | field | tells |
|---|---|---|
| `recursive` | `recursive` | whether a call of the function may end up calling it again |
| `higher-order` | `higherOrder` | whether it takes or returns a function |
| `exceptions` | `exceptions` | where it may raise an error |
| `props` | `roles`, `props` | what each formal is used for, and what the function itself does |
| `guards` | `guards`, `builtIns` | what a call has to fulfill to return normally |

With `filter`, the query answers only for the functions defined at the given criteria, here the one in the first line:

```json
[ { "type": "inspect-function",   "report": [ "props" ],   "filter": [ "1@function" ] } ]
```

_Results (prettified and summarized):_

Query: **inspect-function**\
&nbsp;&nbsp;- Function **32** (1.6-89) x: forced, alias, required, xs: forced, value, shape, FUN: forced, callee, guarded, opt: presence, lazy [prints]

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"inspect-function":{"roles":{"32":{"1":262149,"3":25,"5":524801,"7":17408}},"props":{"32":{"props":0,"tags":["prints"]}},".meta":{}},".meta":{}}
```

</details>

<details> <summary style="color:gray">Original Code</summary>

```r
f <- function(x, xs, FUN, opt) { if(missing(opt)) print(length(xs)); lapply(xs, FUN); x }
```

</details>
	
### Recursion

A function is recursive if a call of it may end up calling it again, directly like `fact` calling `fact` or through other functions.
Use this query to find such functions, for example to see where an analysis has to approximate or where deep inputs may overflow the stack.
A function that only *may* call itself, on some paths or through an indirect call, counts as recursive too.

### Higher-order functions

A function is higher-order if it takes a function as an argument or returns one, like `lapply` or a function factory.
Use this query to find such functions, for example because analyzing a call of them needs to know which function is handed over.
A parameter the body itself calls (`function(g) g()`, `function(g) lapply(x, g)`) counts, without any call site having to hand a function over,
while an identity like `function(x) x` does not count, as it only returns a function if it is given one.

### Exceptions

Use this query to find the functions that may raise an error, for example to see which calls need a `tryCatch`.
An error counts if it comes from a call flowR knows to raise one (like `stop`), in the function itself or in a function it calls,
and if no handler around it catches it (like the `tryCatch` with an `error` handler below).

The result's `exceptions` maps the id of every function definition to the points that may raise an error, each with the `id` of the raising call
and, as `cds`, the [control dependencies](https://github.com/flowr-analysis/flowr/wiki/Dataflow-Graph) under which it is reached. An empty list means the function raises no error flowR knows of.

### Properties

Per function definition this states what each formal is used for, as <a href="https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/environments/built-in-props.ts#L12"><code><span title="What a single argument of a call is used for, as a bitmask ( ArgProp.Forced / ArgProp.NoDefault lead, being the two bits the signature database can also state).">ArgProp</span></code></a> bits, and what the
function itself does, as <a href="https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/environments/built-in-props.ts#L56"><code><span title="The properties of the behavior of a call, as a bitmask.">CallProp</span></code></a> bits: the very scheme flowR states its built-ins and the
signature database stores its parameters with. Use it to learn how a function treats what it is given, for example
which arguments it evaluates, which it only quotes (non-standard evaluation), which it calls, and whether calling it has side effects.

R hands arguments over as promises, so whether a parameter is evaluated at all is part of the answer:
<a href="https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/environments/built-in-props.ts#L14"><code><span title="evaluated whenever the call happens, even if the result goes unused, like x in force(x)">ArgProp::<b>Forced</b></span></code></a> says every call forces it,
<a href="https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/environments/built-in-props.ts#L42"><code><span title="never evaluated, the definite counterpart of ArgProp.Forced : no path of the body reads it">ArgProp::<b>Lazy</b></span></code></a> that none can, and neither of the two that it depends on the
path taken, on the caller, or on a function flowR could not resolve. A function forcing every one of its
parameters is <a href="https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/environments/built-in-props.ts#L85"><code>CallProp::<b>Strict</b></code></a> in turn. A read that only hands the parameter
on is decided by the function receiving it, resolved through the call graph, while a read in a nested
definition, in a loop, or under a condition leaves it open.

A formal is an alias only if the function *always* returns it (`return(x)` under an `if` does not count),
every other bit is the one the calls in the body state for what they are handed, and a formal carrying none at
all is left out. A body reading its own call or frame (`match.call()`, `nargs()`,
`as.list(environment())`) reaches every formal without naming one, so they all carry `nse`.
What the function itself does is read off its body: what its calls do it does too, a dispatching body is a
generic, and one whose result always comes from a call returning invisibly returns invisibly in turn.

The result holds both per function definition, `roles` for the formals and `props` for the function itself. Use `only` to skip the half you do not need, as each takes a walk of its own.

### Guards

This works out the *contract* of every function of a program: what a call has to fulfill to return normally, read off the checks in the body.
For example, a function that stops unless `x` is a non-negative number at least `n` long, and whose `match.arg` only lets `type` be `"a"` or `"b"`, has exactly that stated:
per formal what a call has to give and what holds of it, and what relates several formals, like `length(x) >= n`.

#### Where the contracts are used

- the `call-contracts` linting rule reports a call that cannot fulfill the contract of what it calls, like `f(-1)` or `f("a")`
- the `props` above report the formals a call has to supply (<a href="https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/environments/built-in-props.ts#L50"><code><span title="a call leaving it out fails, as the body reads it on every way through; only inferred (see FunctionSemantics.guards )">ArgProp::<b>Required</b></span></code></a>) and those a condition reads (<a href="https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/environments/built-in-props.ts#L52"><code><span title="a call fails on some of what it could hold, as there are guards on it; only inferred (see FunctionSemantics.guards )">ArgProp::<b>Guarded</b></span></code></a>)
- the [Signature Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Signature) and the [signature browser](https://flowr-analysis.github.io/flowr/wiki/sigdb/) show the contracts of the functions of R and of packages
- the playground shows the contract of the function under the cursor

#### Reading the result

The result maps each function the program defines to its <a href="https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/fn/guards/function-guards.ts#L91"><code><span title="What a function asks for of the calls it can return from, see guardsOfFunctions .">FunctionGuards</span></code></a> (see the result format below).
The most telling part is its `formals`, what the conditions together claim of each formal as a <a href="https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/fn/guards/guard-claims.ts#L19"><code><span title="What a call that returns normally has made sure of one of the formals of a function, each read off the guards. A field left out claims nothing.">FormalClaim</span></code></a>:

| field | a normal return makes sure that |
|---|---|
| `types` | `typeof(x)` is one of these |
| `unclassedTypes` | the same, but only for an `x` without a class (a classed one may bring its own method) |
| `values`, `partial` | `x` is one of these strings, or with `partial` abbreviates one (`match.arg`) |
| `classes` | `x` inherits from one of these |
| `bounds` | `x` (`value`), `length(x)`, `nchar(x)`, `nrow(x)`, ... lie in this range |
| `whole`, `notNA`, `callable` | `trunc(x) == x`, `!anyNA(x)`, `x` is or names a function |
| `resolves` | a name built from `x`, like `paste0("f_", x)`, exists |
| `cases` | what holds in each case a branch on `x` tells apart, like `if(is.logical(center)) ... else ...` |

With the `builtIns` option, the result's `builtIns` additionally holds the contracts of the functions of R and of the packages flowR knows, by name.

#### What counts as a check

- `stop`, `rlang::abort`, and every other function that always fails, reached under `if`, `&&`, `||`, and `switch`, taking an earlier `return` into account: `if(a) return(1); if(!is.numeric(x)) stop()` asks `a || is.numeric(x)`
- `stopifnot`, `assertthat::assert_that`, `match.arg`, `rlang::arg_match`, and the `assert_*` functions of `checkmate`
- what R fails on by itself, like `strsplit` for anything but a character vector
- names that have to resolve, like `do.call(paste0("f_", x), list())`, and a `UseMethod` without a default method
- the methods a dispatch may run: a generic asks what its `default` method (or that of an implicit class like `matrix`) asks, unless `is.object(x)`
- the contracts of the functions a body surely calls, in terms of what it hands them, and predicates of the program like `is_count <- function(v) is.numeric(v) && v >= 0`

#### Teaching flowR about more functions

A contract can only be as good as what flowR knows about the functions a body calls. There are three places to add that knowledge:

1. **A predicate or check of your own code base, without changing flowR.** Describe it in the configuration of the analyzer (the same `overwriteBuiltIns` works in a configuration file). With this, `f <- function(x) { stopifnot(is_text(x)); x }` claims that `x` is a character vector:

```ts
new FlowrAnalyzerBuilder().amendConfig(c => {
	c.semantics.environment.overwriteBuiltIns.definitions = [{
		type: 'function', names: ['is_text'], processor: BuiltInProcName.DefaultReadAllArgs,
		config: { guards: { is_text: { predicate: { yes: RValueType.Character, exact: true } } } }
	}];
})
```

   Besides `predicate`, the guard facts can state `asks` (what the function fails on per formal), `required` (formals a call has to give), `check` (the function fails unless its argument passes, like `checkmate::assert_numeric`), `asserts` (it fails unless every argument is `TRUE`, like `stopifnot`), and `returns`. All of them are typed in `src/dataflow/environments/guard-facts.ts`.
2. **A function of R or a package that flowR should know for everyone.** Add its guard facts to the built-in configuration: `src/dataflow/environments/default-builtin-config/guards.ts` for functions of base R and packages, `guards-primitive-ops.ts` for the operators and math primitives. For example `'which': { asks: { x: fails(is('is.logical'), 'argument to \'which\' is not logical') } }` makes every `which(x)` ask for a logical `x`.
3. **The closures of the base packages.** Their contracts are read off R itself with `npx ts-node --transpile-only scripts/gen-base-guards.ts`, which writes `src/data/r-base-guards.generated.ts` (currently from R 4.6.1). Rerun it after changing what flowR knows, as the base contracts are built on top of that knowledge.

#### Limits

Every condition reported is *necessary*: a call that breaks one fails in R. What flowR cannot state exactly (a loop body, a variable with several definitions, a function it does not know) weakens a condition or drops it, it never makes one stronger than what the code asks for.

- A condition speaks of the value at the check, so a formal overwritten before it is read as what it was overwritten with.
- A default value claims nothing: `function(n = 5L)` still takes `n = 1.5`. Only `match.arg` and `rlang::arg_match` read the default, as the values they allow.
- What R fails on depends on the R version flowR assumes (`solver.sigdb.assumedRVersion`, else R 4.6.1): a condition of `if` longer than one only fails since R 4.2.0, an operand of `&&` longer than one since R 4.3.0.
- A missing argument handed on to another function written in R is only required if that function needs it, as R hands it on as a promise: `matpoints(x)` passes its missing `y` to `matplot`, which checks `missing(y)`.
		
<h3 id="Options">Options</h3>

Besides its `type`, the query takes:

| Option | Type | Required | Description |
|---|---|---|---|
| `report` | ("recursive" \| "higher-order" \| "exceptions" \| "props" \| "guards")[] | no | What to report about each function, everything if left out. |
| `filter` | string[] | no | If given, only function definitions that match one of the given slicing criteria are considered. Each criterion can be either `line:column`, `line@variable-name`, or `$id`, where the latter directly specifies the node id of the function definition to be considered. |
| `formals` | string[] | no | For `props` and `guards`, keep only what is said about the formals written as one of these names. |
| `natives` | object[] | no | For `props` and `guards`, the native routines of the analyzed package (as the signature database records them), whose purity, concurrency, and contracts the calls to them inherit. |
| `maxDepth` | number | no | For `props`, how far a value is followed back through names and calls when deciding what a formal stands for (default 6). |
| `only` | "arguments" \| "function" | no | For `props`, infer only what the formals do, or only what the function itself does; both are inferred when this is left out. |
| `props` | ("Forced" \| "NoDefault" \| "Alias" \| "Value" \| "Shape" \| "Flag" \| "Resource" \| "Written" \| "Nse" \| "Callee" \| "Presence" \| "Bounds" \| "Atomic" \| "Handle" \| "Lazy" \| "Injectable" \| "Deparsed" \| "Optional" \| "Required" \| "Guarded" \| "Pure" \| "MayPure" \| "Throws" \| "Invisible" \| "Generic" \| "Method" \| "Scope" \| "NonDet" \| "Ambient" \| "Configures" \| "Ffi" \| "Lang" \| "Strict" \| "Concurrent" \| "Primitive" \| "Random" \| "File" \| "TempFile" \| "Network" \| "Process" \| "User" \| "Interactive" \| "CommandLine" \| "Glob" \| "Graphics" \| "Console" \| "Database" \| "Opens" \| "Closes" \| "Reads" \| "Writes" \| "Prints" \| "Narrows" \| "Edits" \| "Statistics" \| "Transforms" \| "Deprecated" \| "Eval" \| "Html" \| "JavaScript" \| "LoadsPackage" \| "AttachesPackage" \| "ChecksPackage" \| "DetachesPackage" \| "Declares" \| "Frames" \| "AsksExistence" \| "GetsIfPresent" \| "ListsNames" \| "ShowsValue" \| "SetDifference" \| "EndsDocument" \| "RecordsPlot" \| "SetsParentEnv" \| "DrawsPoints" \| "DrawsLines" \| "DrawsBars" \| "DrawsAreas" \| "DrawsDistribution" \| "DrawsTiles" \| "DrawsPie" \| "DrawsMap" \| "DrawsText" \| "MapsAesthetics" \| "ArrangesPlots" \| "BuildsTable" \| "ContinuousScale" \| "DiscreteScale")[] | no | For `props`, keep only these properties, named as the ArgProp/CallProp/SemanticCallTag members they are. |
| `kind` | "explicit" \| "implicit" | no | For `guards`, keep only the conditions the function checks itself, or only those R checks for it. |
| `onlyPure` | boolean | no | For `guards`, keep only the conditions failing before any side effect. |
| `builtIns` | string[] | no | For `guards`, also state what these functions of R ask for, written `name` or `pkg::name`. |

<h3 id="Aliases">Aliases</h3>

The following query types are no queries of their own. Each runs this query with the settings shown and reports only the part they ask for:

| Alias | Only another name for |
|---|---|
| `inspect-exception` | [Inspect Function Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Inspect-Function): `{"type":"inspect-function","report":["exceptions"]}` |
| `inspect-higher-order` | [Inspect Function Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Inspect-Function): `{"type":"inspect-function","report":["higher-order"]}` |
| `inspect-recursion` | [Inspect Function Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Inspect-Function): `{"type":"inspect-function","report":["recursive"]}` |
| `inspect-fn-props` | [Inspect Function Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Inspect-Function): `{"type":"inspect-function","report":["props"]}` |
| `inspect-fn-guards` | [Inspect Function Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Inspect-Function): `{"type":"inspect-function","report":["guards"]}` |

<h3 id="Result">Result</h3>

The query answers with <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/inspect-function-query/inspect-function-query-format.ts#L50"><code><span title="Holds one part per FunctionReport asked for, by the id of the function definitions.">InspectFunctionQueryResult</span></code></a>, made up of the types below (click one to see its definition):

```mermaid
classDiagram
direction LR
class InspectFunctionQueryResult{
    recursive?#58; Record#60;NodeId, boolean#62;
    higherOrder?#58; Record#60;NodeId, boolean#62;
    exceptions?#58; ExceptionsByFunction
}
click InspectFunctionQueryResult href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/inspect-function-query/inspect-function-query-format.ts#L50" "Holds one part per #60;code#62;FunctionReport#60;/code#62; asked for, by the id of the function definitions."
class ExceptionsByFunction{
    = Record#60;NodeId, ExceptionPoint#91;#93;#62;
}
click ExceptionsByFunction href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/fn/exceptions-of-function.ts#L27" "The exceptions each function may raise, keyed by the id of its definition."
class ExceptionPoint{
    id#58; NodeId
    cds?#58; ControlDependency#91;#93;
}
click ExceptionPoint href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/fn/exceptions-of-function.ts#L21" ""
class ControlDependency{
    id#58; NodeId
    when?#58; boolean
    byIteration?#58; boolean
    byPromise?#58; boolean
    file?#58; string
}
click ControlDependency href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/info.ts#L22" "A control dependency links a vertex to the control flow element which may have an influence on its execution. Within #96;if(p) a else b#96;, #96;a#96; and #96;b#96; have a control dependency on the #96;if#96; (which in turn decides based on #96;p#96;)."
InspectFunctionQueryResult --> ExceptionsByFunction : exceptions?
ExceptionsByFunction --> ExceptionPoint
ExceptionPoint --> ControlDependency : cds?
```

<h3 id="Examples">Examples</h3>

<h4 id="Everything_32_about_32_a_32_function">Everything about a function</h4>

Without options, the answer holds all flowR knows about each function. Here `f` always evaluates `x`, may throw, and asks for a non-negative `x`.

```r
f <- function(x) {
  if(x < 0) stop("negative")
  sqrt(x)
}
```

```json
[ { "type": "inspect-function" } ]
```

(This can be shortened to `@inspect-function` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

 <details> <summary style="color:gray">Show Results</summary>

Query: **inspect-function**\
&nbsp;&nbsp;- Function **19** (1.6-4.1)\
&nbsp;&nbsp;&nbsp;&nbsp;is not recursive\
&nbsp;&nbsp;&nbsp;&nbsp;is not a higher-order function\
&nbsp;&nbsp;&nbsp;&nbsp;throws exceptions:\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- Exception maybe thrown at id **11** "stop" (2.13-28, cds: true:2.3-28)\
&nbsp;&nbsp;&nbsp;&nbsp;x: forced, value, atomic, required, guarded [pure, can throw, strict]\
&nbsp;&nbsp;&nbsp;&nbsp;requires (!is.function(x) && !is.environment(x) && !is.symbol(x) && !is.call(x) || is.object(x)) && x >= 0 && !identical(oldClass(x), "factor") && !identical(oldClass(x), c("ordered", "factor")) && !identical(oldClass(x), "Date") && !identical(oldClass(x), c("POSIXct", "POSIXt")) && !identical(oldClass(x), c("POSIXlt", "POSIXt")) && !identical(oldClass(x), "difftime") && (is.numeric(x) || is.logical(x) || is.complex(x) || is.object(x))\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;x (required): logical, integer, double, or complex, unless classed\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;checked by: x >= 0

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

_As the code is pretty long, we inhibit pretty printing and syntax highlighting (JSON, hiding built-in):_

```text
{"inspect-function":{"recursive":{"19":false},"higherOrder":{"19":false},"exceptions":{"19":[{"id":11,"cds":[{"id":13,"when":true}]}]},"roles":{"19":{"1":790537}},"props":{"19":{"props":4101}},"guards":{"19":{"requires":"(!is.function(x) && !is.environment(x) && !is.symbol(x) && !is.call(x) || is.object(x)) && x >= 0 && !identical(oldClass(x), \"factor\") && !identical(oldClass(x), c(\"ordered\", \"factor\")) && !identical(oldClass(x), \"Date\") && !identical(oldClass(x), c(\"POSIXct\", \"POSIXt\")) && !identical(oldClass(x), c(\"POSIXlt\", \"POSIXt\")) && !identical(oldClass(x), \"difftime\") && (is.numeric(x) || is.logical(x) || is.complex(x) || is.object(x))","pure":"(!is.function(x) && !is.environment(x) && !is.symbol(x) && !is.call(x) || is.object(x)) && x >= 0 && !identical(oldClass(x), \"factor\") && !identical(oldClass(x), c(\"ordered\", \"factor\")) && !identical(oldClass(x), \"Date\") && !identical(oldClass(x), c(\"POSIXct\", \"POSIXt\")) && !identical(oldClass(x), c(\"POSIXlt\", \"POSIXt\")) && !identical(oldClass(x), \"difftime\") && (is.numeric(x) || is.logical(x) || is.complex(x) || is.object(x))","clauses":[{"requires":{"kind":"call","fn":"||","known":true,"args":[{"value":{"kind":"call","fn":"&&","known":true,"args":[{"value":{"kind":"call","fn":"&&","known":true,"args":[{"value":{"kind":"call","fn":"&&","known":true,"args":[{"value":{"kind":"call","fn":"!","known":true,"args":[{"value":{"kind":"call","fn":"is.function","known":true,"args":[{"value":{"kind":"formal","name":"x"}}]}}]}},{"value":{"kind":"call","fn":"!","known":true,"args":[{"value":{"kind":"call","fn":"is.environment","known":true,"args":[{"value":{"kind":"formal","name":"x"}}]}}]}}]}},{"value":{"kind":"call","fn":"!","known":true,"args":[{"value":{"kind":"call","fn":"is.symbol","known":true,"args":[{"value":{"kind":"formal","name":"x"}}]}}]}}]}},{"value":{"kind":"call","fn":"!","known":true,"args":[{"value":{"kind":"call","fn":"is.call","known":true,"args":[{"value":{"kind":"formal","name":"x"}}]}}]}}]}},{"value":{"kind":"call","fn":"is.object","known":true,"args":[{"value":{"kind":"formal","name":"x"}}]}}]},"rendered":"!is.function(x) && !is.environment(x) && !is.symbol(x) && !is.call(x) || is.object(x)","at":7,"kind":"implicit","message":"comparison (<) is possible only for atomic and list types","pure":true},{"requires":{"kind":"call","fn":">=","args":[{"value":{"kind":"formal","name":"x"}},{"value":{"kind":"constant","lexeme":"0","value":0}}],"pkg":"base","known":true},"rendered":"x >= 0","at":11,"kind":"explicit","message":"negative","pure":true,"under":[{"kind":"call","fn":"<","args":[{"value":{"kind":"formal","name":"x"}},{"value":{"kind":"constant","lexeme":"0","value":0}}],"pkg":"base","known":true}]},{"requires":{"kind":"call","fn":"!","known":true,"args":[{"value":{"kind":"call","fn":"identical","known":true,"args":[{"value":{"kind":"call","fn":"oldClass","known":true,"args":[{"value":{"kind":"formal","name":"x"}}]}},{"value":{"kind":"constant","lexeme":"\"factor\"","value":"factor"}}]}}]},"rendered":"!identical(oldClass(x), \"factor\")","at":17,"kind":"implicit","pure":true},{"requires":{"kind":"call","fn":"!","known":true,"args":[{"value":{"kind":"call","fn":"identical","known":true,"args":[{"value":{"kind":"call","fn":"oldClass","known":true,"args":[{"value":{"kind":"formal","name":"x"}}]}},{"value":{"kind":"call","fn":"c","known":true,"args":[{"value":{"kind":"constant","lexeme":"\"ordered\"","value":"ordered"}},{"value":{"kind":"constant","lexeme":"\"factor\"","value":"factor"}}]}}]}}]},"rendered":"!identical(oldClass(x), c(\"ordered\", \"factor\"))","at":17,"kind":"implicit","pure":true},{"requires":{"kind":"call","fn":"!","known":true,"args":[{"value":{"kind":"call","fn":"identical","known":true,"args":[{"value":{"kind":"call","fn":"oldClass","known":true,"args":[{"value":{"kind":"formal","name":"x"}}]}},{"value":{"kind":"constant","lexeme":"\"Date\"","value":"Date"}}]}}]},"rendered":"!identical(oldClass(x), \"Date\")","at":17,"kind":"implicit","pure":true},{"requires":{"kind":"call","fn":"!","known":true,"args":[{"value":{"kind":"call","fn":"identical","known":true,"args":[{"value":{"kind":"call","fn":"oldClass","known":true,"args":[{"value":{"kind":"formal","name":"x"}}]}},{"value":{"kind":"call","fn":"c","known":true,"args":[{"value":{"kind":"constant","lexeme":"\"POSIXct\"","value":"POSIXct"}},{"value":{"kind":"constant","lexeme":"\"POSIXt\"","value":"POSIXt"}}]}}]}}]},"rendered":"!identical(oldClass(x), c(\"POSIXct\", \"POSIXt\"))","at":17,"kind":"implicit","pure":true},{"requires":{"kind":"call","fn":"!","known":true,"args":[{"value":{"kind":"call","fn":"identical","known":true,"args":[{"value":{"kind":"call","fn":"oldClass","known":true,"args":[{"value":{"kind":"formal","name":"x"}}]}},{"value":{"kind":"call","fn":"c","known":true,"args":[{"value":{"kind":"constant","lexeme":"\"POSIXlt\"","value":"POSIXlt"}},{"value":{"kind":"constant","lexeme":"\"POSIXt\"","value":"POSIXt"}}]}}]}}]},"rendered":"!identical(oldClass(x), c(\"POSIXlt\", \"POSIXt\"))","at":17,"kind":"implicit","pure":true},{"requires":{"kind":"call","fn":"!","known":true,"args":[{"value":{"kind":"call","fn":"identical","known":true,"args":[{"value":{"kind":"call","fn":"oldClass","known":true,"args":[{"value":{"kind":"formal","name":"x"}}]}},{"value":{"kind":"constant","lexeme":"\"difftime\"","value":"difftime"}}]}}]},"rendered":"!identical(oldClass(x), \"difftime\")","at":17,"kind":"implicit","pure":true},{"requires":{"kind":"call","fn":"||","known":true,"args":[{"value":{"kind":"call","fn":"||","known":true,"args":[{"value":{"kind":"call","fn":"||","known":true,"args":[{"value":{"kind":"call","fn":"is.numeric","known":true,"args":[{"value":{"kind":"formal","name":"x"}}]}},{"value":{"kind":"call","fn":"is.logical","known":true,"args":[{"value":{"kind":"formal","name":"x"}}]}}]}},{"value":{"kind":"call","fn":"is.complex","known":true,"args":[{"value":{"kind":"formal","name":"x"}}]}}]}},{"value":{"kind":"call","fn":"is.object","known":true,"args":[{"value":{"kind":"formal","name":"x"}}]}}]},"rendered":"is.numeric(x) || is.logical(x) || is.complex(x) || is.object(x)","at":17,"kind":"implicit","message":"non-numeric argument to mathematical function","pure":true}],"conditions":{"x":["x >= 0"]},"formals":{"x":{"unclassedTypes":["logical","integer","double","complex"]}},"relations":[],"conditional":[],"required":["x"]}},".meta":{}},".meta":{}}
```

</details>

</details>

<h4 id="Recursive_32_and_32_higher-order_32_functions">Recursive and higher-order functions</h4>

With `report`, the answer holds only what you ask for. Here `fact` calls itself, and `twice` takes a function.

```r
fact <- function(n) if(n <= 1) 1 else n * fact(n - 1)
twice <- function(g, x) g(g(x))
```

```json
[ { "type": "inspect-function",   "report": [ "recursive",    "higher-order" ] } ]
```

 <details> <summary style="color:gray">Show Results</summary>

Query: **inspect-function**\
&nbsp;&nbsp;- Function **19** (1.9-53)\
&nbsp;&nbsp;&nbsp;&nbsp;is recursive\
&nbsp;&nbsp;&nbsp;&nbsp;is not a higher-order function\
&nbsp;&nbsp;- Function **34** (2.10-31)\
&nbsp;&nbsp;&nbsp;&nbsp;is not recursive\
&nbsp;&nbsp;&nbsp;&nbsp;is a higher-order function

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

```json
{"inspect-function":{"recursive":{"19":true,"34":false},"higherOrder":{"19":false,"34":true},".meta":{}},".meta":{}}
```

</details>

</details>

<h4 id="One_32_function_32_by_32_criterion">One function by criterion</h4>

The `filter` reports only the function definitions at the criteria, here the `function` on line 1, which throws.

```r
f <- function(x) stop("no")
g <- function(x) x
```

```json
[ { "type": "inspect-function",   "report": [ "exceptions" ],   "filter": [ "1@function" ] } ]
```

 <details> <summary style="color:gray">Show Results</summary>

Query: **inspect-function**\
&nbsp;&nbsp;- Function **8** (1.6-27) throws exceptions:\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- Exception always thrown at id **6** "stop" (1.18-27, cds: none)

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

```json
{"inspect-function":{"exceptions":{"8":[{"id":6}]},".meta":{}},".meta":{}}
```

</details>

</details>

<h4 id="Only_32_the_32_checks_32_in_32_the_32_body">Only the checks in the body</h4>

With `kind: 'explicit'` only the conditions the function checks itself remain, here `x >= 0`.

```r
f <- function(x) {
  if(x < 0) stop("negative")
  sqrt(x)
}
```

```json
[ { "type": "inspect-function",   "report": [ "guards" ],   "kind": "explicit" } ]
```

 <details> <summary style="color:gray">Show Results</summary>

Query: **inspect-function**\
&nbsp;&nbsp;- Function **19** (1.6-4.1) requires x >= 0\
&nbsp;&nbsp;&nbsp;&nbsp;x (required): logical, integer, double, or complex, unless classed\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;checked by: x >= 0

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

```json
{"inspect-function":{"guards":{"19":{"requires":"x >= 0","pure":"x >= 0","clauses":[{"requires":{"kind":"call","fn":">=","args":[{"value":{"kind":"formal","name":"x"}},{"value":{"kind":"constant","lexeme":"0","value":0}}],"pkg":"base","known":true},"rendered":"x >= 0","at":11,"kind":"explicit","message":"negative","pure":true,"under":[{"kind":"call","fn":"<","args":[{"value":{"kind":"formal","name":"x"}},{"value":{"kind":"constant","lexeme":"0","value":0}}],"pkg":"base","known":true}]}],"conditions":{"x":["x >= 0"]},"formals":{"x":{"unclassedTypes":["logical","integer","double","complex"]}},"relations":[],"conditional":[],"required":["x"]}},".meta":{}},".meta":{}}
```

</details>

</details>

<details>

<summary style="color:gray">Implementation Details</summary>

The Inspect Function Query is executed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/inspect-function-query/inspect-function-query-format.ts#L74"><code><span title="Inspects the functions any of the queries asks for, the options besides filter and report are those of the first query.">executeInspectFunctionQuery</span></code></a>.

</details>