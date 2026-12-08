_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-12-08, 15:58:37 UTC (v2.17.21), do not edit directly._
<h2 id="Inspect Function Guards Query">Inspect Function Guards Query&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Query-API">overview</a>]</sup></h2>

Infer what functions ask of the calls they return from\
_This query is requested with the type `inspect-fn-guards`._\
Run in the REPL: `:query @inspect-fn-guards [(<crit>;...)] <code | file://path>`

This query works out the *contract* of every function of a program: what a call has to fulfill to return normally, read off the checks in the body.
For example, a function that stops unless `x` is a non-negative number at least `n` long, and whose `match.arg` only lets `type` be `"a"` or `"b"`, has exactly that stated:
per formal what a call has to give and what holds of it, and what relates several formals, like `length(x) >= n`.

### Where the contracts are used

- the `call-contracts` linting rule reports a call that cannot fulfill the contract of what it calls, like `f(-1)` or `f("a")`
- the [Inspect Argument Roles Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Inspect-Argument-Roles) reports the formals a call has to supply (<a href="https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/environments/built-in-props.ts#L50"><code><span title="a call leaving it out fails, as the body reads it on every way through; only inferred (see FunctionSemantics.guards )">ArgProp::<b>Required</b></span></code></a>) and those a condition reads (<a href="https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/environments/built-in-props.ts#L52"><code><span title="a call fails on some of what it could hold, as there are guards on it; only inferred (see FunctionSemantics.guards )">ArgProp::<b>Guarded</b></span></code></a>)
- the [Signature Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Signature) and the [signature browser](https://flowr-analysis.github.io/flowr/wiki/sigdb/) show the contracts of the functions of R and of packages
- the playground shows the contract of the function under the cursor

### Reading the result

The result maps each function the program defines to its <a href="https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/fn/guards/function-guards.ts#L87"><code><span title="What a function asks for of the calls it can return from, see guardsOfFunctions .">FunctionGuards</span></code></a> (see the result format below).
The most telling part is its `formals`, what the conditions together claim of each formal as a <a href="https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/fn/guards/guard-claims.ts#L18"><code><span title="What a call that returns normally has made sure of one of the formals of a function, each read off the guards. A field left out claims nothing.">FormalClaim</span></code></a>:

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

### What counts as a check

- `stop`, `rlang::abort`, and every other function that always fails, reached under `if`, `&&`, `||`, and `switch`, taking an earlier `return` into account: `if(a) return(1); if(!is.numeric(x)) stop()` asks `a || is.numeric(x)`
- `stopifnot`, `assertthat::assert_that`, `match.arg`, `rlang::arg_match`, and the `assert_*` functions of `checkmate`
- what R fails on by itself, like `strsplit` for anything but a character vector
- names that have to resolve, like `do.call(paste0("f_", x), list())`, and a `UseMethod` without a default method
- the methods a dispatch may run: a generic asks what its `default` method (or that of an implicit class like `matrix`) asks, unless `is.object(x)`
- the contracts of the functions a body surely calls, in terms of what it hands them, and predicates of the program like `is_count <- function(v) is.numeric(v) && v >= 0`

### Teaching flowR about more functions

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

### Limits

Every condition the query reports is *necessary*: a call that breaks one fails in R. What flowR cannot state exactly (a loop body, a variable with several definitions, a function it does not know) weakens a condition or drops it, it never makes one stronger than what the code asks for.

- A condition speaks of the value at the check, so a formal overwritten before it is read as what it was overwritten with.
- A default value claims nothing: `function(n = 5L)` still takes `n = 1.5`. Only `match.arg` and `rlang::arg_match` read the default, as the values they allow.
- What R fails on depends on the R version flowR assumes (`solver.sigdb.assumedRVersion`, else R 4.6.1): a condition of `if` longer than one only fails since R 4.2.0, an operand of `&&` longer than one since R 4.3.0.
- A missing argument handed on to another function written in R is only required if that function needs it, as R hands it on as a promise: `matpoints(x)` passes its missing `y` to `matplot`, which checks `missing(y)`.
		
<h3 id="Options">Options</h3>

Besides its `type`, the query takes:

| Option | Type | Required | Description |
|---|---|---|---|
| `filter` | string[] | no | If given, only function definitions that match one of the given slicing criteria are considered. Each criterion can be either `line:column`, `line@variable-name`, or `$id`, where the latter directly specifies the node id of the function definition to be considered. |
| `kind` | "explicit" \| "implicit" | no | Keep only the conditions the function checks itself, or only those R checks for it. |
| `onlyPure` | boolean | no | Keep only the conditions failing before any side effect. |
| `formals` | string[] | no | Keep only what is said about the formals written as one of these names. |
| `builtIns` | string[] | no | Also state what these functions of R ask for, written `name` or `pkg::name`. |
| `natives` | object[] | no | The native routines of the analyzed package (as the signature database records them), whose contracts the calls to them inherit. |

<h3 id="Result">Result</h3>

The query answers with <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/inspect-fn-guards-query/inspect-fn-guards-query-format.ts#L85"><code>InspectFnGuardsQueryResult</code></a>, made up of the types below (click one to see its definition):

```mermaid
classDiagram
direction LR
class InspectFnGuardsQueryResult{
    guards#58; Record#60;NodeId, FunctionGuards#62;
    builtIns?#58; Record#60;string, StatedGuards#62;
}
click InspectFnGuardsQueryResult href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/inspect-fn-guards-query/inspect-fn-guards-query-format.ts#L85" ""
class FunctionGuards{
    clauses#58; GuardClause#91;#93;
    formals#58; Readonly#60;Record#60;BrandedIdentifier, FormalClaim#62;#62;
    relations#58; ClaimedRelation#91;#93;
    conditional#58; ConditionalClaim#91;#93;
    conditions#58; Readonly#60;Record#60;BrandedIdentifier, string#91;#93;#62;#62;
    required#58; BrandedIdentifier#91;#93;
    requires#58; string
    pure#58; string
    returns?#58; FormalClaim
    passes?#58; BrandedIdentifier
}
click FunctionGuards href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/fn/guards/function-guards.ts#L87" "What a function asks for of the calls it can return from, see #60;code#62;guardsOfFunctions#60;/code#62; ."
class StatedGuards{
    required?#58; BrandedIdentifier#91;#93;
    formals?#58; Readonly#60;Record#60;BrandedIdentifier, FormalClaim#62;#62;
    origin?#58; GuardOrigin
    because?#58; GuardReason#91;#93;
    methodOf?#58; #123; generic#58; string, class#58; string #125;
    dispatches?#58; BrandedIdentifier
    methods?#58; string#91;#93;
    calls?#58; string#91;#93;
}
click StatedGuards href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/fn/guards/built-in-guards.ts#L42" "What is known about a function without a program to read it from#58; #60;code#62;FunctionGuards#60;/code#62; without the clauses, which point at code."
class GuardClause{
    requires#58; GuardTerm
    rendered#58; string
    at#58; NodeId
    kind#58; #39;explicit#39; | #39;implicit#39;
    pure#58; boolean
    via?#58; NodeId#91;#93;
    message?#58; string
    under?#58; GuardTerm#91;#93;
}
click GuardClause href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/fn/guards/function-guards.ts#L67" "One condition every normal return of a function has passed; if it does not hold, the call fails."
InspectFnGuardsQueryResult --> FunctionGuards : guards
InspectFnGuardsQueryResult --> StatedGuards : builtIns?
FunctionGuards --> GuardClause : clauses
```

<h3 id="Examples">Examples</h3>

<h4 id="What_32_a_32_function_32_asks_32_of_32_its_32_calls">What a function asks of its calls</h4>

The conditions a call has to meet so that the function does not fail. The `requires` line joins the `x >= 0` that `f` checks with what `<` and `sqrt` need of `x`.

```r
f <- function(x) {
  if(x < 0) stop("negative")
  sqrt(x)
}
```

```json
[ { "type": "inspect-fn-guards" } ]
```

(This can be shortened to `@inspect-fn-guards` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

 <details> <summary style="color:gray">Show Results</summary>

Query: **inspect-fn-guards**\
&nbsp;&nbsp;- Function **19** (1.6-4.1) requires (!is.function(x) && !is.environment(x) && !is.symbol(x) && !is.call(x) || is.object(x)) && x >= 0 && !identical(oldClass(x), "factor") && !identical(oldClass(x), c("ordered", "factor")) && !identical(oldClass(x), "Date") && !identical(oldClass(x), c("POSIXct", "POSIXt")) && !identical(oldClass(x), c("POSIXlt", "POSIXt")) && !identical(oldClass(x), "difftime") && (is.numeric(x) || is.logical(x) || is.complex(x) || is.object(x))\
&nbsp;&nbsp;&nbsp;&nbsp;x (required): logical, integer, double, or complex, unless classed\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;checked by: x >= 0

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

_As the code is pretty long, we inhibit pretty printing and syntax highlighting (JSON, hiding built-in):_

```text
{"inspect-fn-guards":{".meta":{},"guards":{"19":{"requires":"(!is.function(x) && !is.environment(x) && !is.symbol(x) && !is.call(x) || is.object(x)) && x >= 0 && !identical(oldClass(x), \"factor\") && !identical(oldClass(x), c(\"ordered\", \"factor\")) && !identical(oldClass(x), \"Date\") && !identical(oldClass(x), c(\"POSIXct\", \"POSIXt\")) && !identical(oldClass(x), c(\"POSIXlt\", \"POSIXt\")) && !identical(oldClass(x), \"difftime\") && (is.numeric(x) || is.logical(x) || is.complex(x) || is.object(x))","pure":"(!is.function(x) && !is.environment(x) && !is.symbol(x) && !is.call(x) || is.object(x)) && x >= 0 && !identical(oldClass(x), \"factor\") && !identical(oldClass(x), c(\"ordered\", \"factor\")) && !identical(oldClass(x), \"Date\") && !identical(oldClass(x), c(\"POSIXct\", \"POSIXt\")) && !identical(oldClass(x), c(\"POSIXlt\", \"POSIXt\")) && !identical(oldClass(x), \"difftime\") && (is.numeric(x) || is.logical(x) || is.complex(x) || is.object(x))","clauses":[{"requires":{"kind":"call","fn":"||","known":true,"args":[{"value":{"kind":"call","fn":"&&","known":true,"args":[{"value":{"kind":"call","fn":"&&","known":true,"args":[{"value":{"kind":"call","fn":"&&","known":true,"args":[{"value":{"kind":"call","fn":"!","known":true,"args":[{"value":{"kind":"call","fn":"is.function","known":true,"args":[{"value":{"kind":"formal","name":"x"}}]}}]}},{"value":{"kind":"call","fn":"!","known":true,"args":[{"value":{"kind":"call","fn":"is.environment","known":true,"args":[{"value":{"kind":"formal","name":"x"}}]}}]}}]}},{"value":{"kind":"call","fn":"!","known":true,"args":[{"value":{"kind":"call","fn":"is.symbol","known":true,"args":[{"value":{"kind":"formal","name":"x"}}]}}]}}]}},{"value":{"kind":"call","fn":"!","known":true,"args":[{"value":{"kind":"call","fn":"is.call","known":true,"args":[{"value":{"kind":"formal","name":"x"}}]}}]}}]}},{"value":{"kind":"call","fn":"is.object","known":true,"args":[{"value":{"kind":"formal","name":"x"}}]}}]},"rendered":"!is.function(x) && !is.environment(x) && !is.symbol(x) && !is.call(x) || is.object(x)","at":7,"kind":"implicit","message":"comparison (<) is possible only for atomic and list types","pure":true},{"requires":{"kind":"call","fn":">=","args":[{"value":{"kind":"formal","name":"x"}},{"value":{"kind":"constant","lexeme":"0","value":0}}],"pkg":"base","known":true},"rendered":"x >= 0","at":11,"kind":"explicit","message":"negative","pure":true,"under":[{"kind":"call","fn":"<","args":[{"value":{"kind":"formal","name":"x"}},{"value":{"kind":"constant","lexeme":"0","value":0}}],"pkg":"base","known":true}]},{"requires":{"kind":"call","fn":"!","known":true,"args":[{"value":{"kind":"call","fn":"identical","known":true,"args":[{"value":{"kind":"call","fn":"oldClass","known":true,"args":[{"value":{"kind":"formal","name":"x"}}]}},{"value":{"kind":"constant","lexeme":"\"factor\"","value":"factor"}}]}}]},"rendered":"!identical(oldClass(x), \"factor\")","at":17,"kind":"implicit","pure":true},{"requires":{"kind":"call","fn":"!","known":true,"args":[{"value":{"kind":"call","fn":"identical","known":true,"args":[{"value":{"kind":"call","fn":"oldClass","known":true,"args":[{"value":{"kind":"formal","name":"x"}}]}},{"value":{"kind":"call","fn":"c","known":true,"args":[{"value":{"kind":"constant","lexeme":"\"ordered\"","value":"ordered"}},{"value":{"kind":"constant","lexeme":"\"factor\"","value":"factor"}}]}}]}}]},"rendered":"!identical(oldClass(x), c(\"ordered\", \"factor\"))","at":17,"kind":"implicit","pure":true},{"requires":{"kind":"call","fn":"!","known":true,"args":[{"value":{"kind":"call","fn":"identical","known":true,"args":[{"value":{"kind":"call","fn":"oldClass","known":true,"args":[{"value":{"kind":"formal","name":"x"}}]}},{"value":{"kind":"constant","lexeme":"\"Date\"","value":"Date"}}]}}]},"rendered":"!identical(oldClass(x), \"Date\")","at":17,"kind":"implicit","pure":true},{"requires":{"kind":"call","fn":"!","known":true,"args":[{"value":{"kind":"call","fn":"identical","known":true,"args":[{"value":{"kind":"call","fn":"oldClass","known":true,"args":[{"value":{"kind":"formal","name":"x"}}]}},{"value":{"kind":"call","fn":"c","known":true,"args":[{"value":{"kind":"constant","lexeme":"\"POSIXct\"","value":"POSIXct"}},{"value":{"kind":"constant","lexeme":"\"POSIXt\"","value":"POSIXt"}}]}}]}}]},"rendered":"!identical(oldClass(x), c(\"POSIXct\", \"POSIXt\"))","at":17,"kind":"implicit","pure":true},{"requires":{"kind":"call","fn":"!","known":true,"args":[{"value":{"kind":"call","fn":"identical","known":true,"args":[{"value":{"kind":"call","fn":"oldClass","known":true,"args":[{"value":{"kind":"formal","name":"x"}}]}},{"value":{"kind":"call","fn":"c","known":true,"args":[{"value":{"kind":"constant","lexeme":"\"POSIXlt\"","value":"POSIXlt"}},{"value":{"kind":"constant","lexeme":"\"POSIXt\"","value":"POSIXt"}}]}}]}}]},"rendered":"!identical(oldClass(x), c(\"POSIXlt\", \"POSIXt\"))","at":17,"kind":"implicit","pure":true},{"requires":{"kind":"call","fn":"!","known":true,"args":[{"value":{"kind":"call","fn":"identical","known":true,"args":[{"value":{"kind":"call","fn":"oldClass","known":true,"args":[{"value":{"kind":"formal","name":"x"}}]}},{"value":{"kind":"constant","lexeme":"\"difftime\"","value":"difftime"}}]}}]},"rendered":"!identical(oldClass(x), \"difftime\")","at":17,"kind":"implicit","pure":true},{"requires":{"kind":"call","fn":"||","known":true,"args":[{"value":{"kind":"call","fn":"||","known":true,"args":[{"value":{"kind":"call","fn":"||","known":true,"args":[{"value":{"kind":"call","fn":"is.numeric","known":true,"args":[{"value":{"kind":"formal","name":"x"}}]}},{"value":{"kind":"call","fn":"is.logical","known":true,"args":[{"value":{"kind":"formal","name":"x"}}]}}]}},{"value":{"kind":"call","fn":"is.complex","known":true,"args":[{"value":{"kind":"formal","name":"x"}}]}}]}},{"value":{"kind":"call","fn":"is.object","known":true,"args":[{"value":{"kind":"formal","name":"x"}}]}}]},"rendered":"is.numeric(x) || is.logical(x) || is.complex(x) || is.object(x)","at":17,"kind":"implicit","message":"non-numeric argument to mathematical function","pure":true}],"conditions":{"x":["x >= 0"]},"formals":{"x":{"unclassedTypes":["logical","integer","double","complex"]}},"relations":[],"conditional":[],"required":["x"]}}},".meta":{}}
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
[ { "type": "inspect-fn-guards",   "kind": "explicit" } ]
```

 <details> <summary style="color:gray">Show Results</summary>

Query: **inspect-fn-guards**\
&nbsp;&nbsp;- Function **19** (1.6-4.1) requires x >= 0\
&nbsp;&nbsp;&nbsp;&nbsp;x (required): logical, integer, double, or complex, unless classed\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;checked by: x >= 0

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

```json
{"inspect-fn-guards":{".meta":{},"guards":{"19":{"requires":"x >= 0","pure":"x >= 0","clauses":[{"requires":{"kind":"call","fn":">=","args":[{"value":{"kind":"formal","name":"x"}},{"value":{"kind":"constant","lexeme":"0","value":0}}],"pkg":"base","known":true},"rendered":"x >= 0","at":11,"kind":"explicit","message":"negative","pure":true,"under":[{"kind":"call","fn":"<","args":[{"value":{"kind":"formal","name":"x"}},{"value":{"kind":"constant","lexeme":"0","value":0}}],"pkg":"base","known":true}]}],"conditions":{"x":["x >= 0"]},"formals":{"x":{"unclassedTypes":["logical","integer","double","complex"]}},"relations":[],"conditional":[],"required":["x"]}}},".meta":{}}
```

</details>

</details>

<details>

<summary style="color:gray">Implementation Details</summary>

The Inspect Function Guards Query is executed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/inspect-fn-guards-query/inspect-fn-guards-query-format.ts#L53"><code><span title="Execute function-guard inspection queries on the given analyzer.">executeFnGuardsQuery</span></code></a>.

</details>