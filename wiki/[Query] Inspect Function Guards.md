_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-12-08, 11:22:21 UTC (v2.17.21), do not edit directly._
<h2 id="Inspect Function Guards Query">Inspect Function Guards Query&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Query-API">overview</a>]</sup></h2>

Infer what functions ask of the calls they return from\
_This query is requested with the type `inspect-fn-guards`._\
Run in the REPL: `:query @inspect-fn-guards [(<crit>;...)] <code | file://path>`

This query works out the *contract* of every function of a program: what a call has to fulfill to return normally, read off the checks in the body.
In the example below, `f` stops unless `x` is a non-negative number at least `n` long, and `match.arg` only lets `type` be `"a"` or `"b"`.
The query states exactly that: per formal what a call has to give and what holds of it, and what relates several formals, like `length(x) >= n`:

```json
[ { "type": "inspect-fn-guards" } ]
```

(This can be shortened to `@inspect-fn-guards` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

_Results (prettified and summarized):_

Query: **inspect-fn-guards**\
&nbsp;&nbsp;- Function **53** (1.6-6.1) requires succeeds(match.arg(type, c("a", "b"))) && (!is.function(x) && !is.environment(x) && !is.symbol(x) && !is.call(x) || is.object(x)) && is.numeric(x) && x >= 0 && (!is.function(n) && !is.environment(n) && !is.symbol(n) && !is.call(n) || is.object(n) || is.object(length(x))) && length(x) >= n\
&nbsp;&nbsp;&nbsp;&nbsp;x (required): integer or double, unless classed, value >= 0\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;checked by: is.numeric(x), x >= 0, length(x) >= n\
&nbsp;&nbsp;&nbsp;&nbsp;n (required): (anything but function, environment, symbol, or language, unless classed) unless is.object(length(x))\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;checked by: length(x) >= n\
&nbsp;&nbsp;&nbsp;&nbsp;between x and n: length(x) >= n\
&nbsp;&nbsp;&nbsp;&nbsp;type: NULL or character, one of a, b (or a prefix)\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;checked by: succeeds(match.arg(type, c("a", "b")))

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

_As the code is pretty long, we inhibit pretty printing and syntax highlighting (JSON, hiding built-in):_

```text
{"inspect-fn-guards":{".meta":{},"guards":{"53":{"requires":"succeeds(match.arg(type, c(\"a\", \"b\"))) && (!is.function(x) && !is.environment(x) && !is.symbol(x) && !is.call(x) || is.object(x)) && is.numeric(x) && x >= 0 && (!is.function(n) && !is.environment(n) && !is.symbol(n) && !is.call(n) || is.object(n) || is.object(length(x))) && length(x) >= n","pure":"succeeds(match.arg(type, c(\"a\", \"b\"))) && (!is.function(x) && !is.environment(x) && !is.symbol(x) && !is.call(x) || is.object(x)) && is.numeric(x) && x >= 0 && (!is.function(n) && !is.environment(n) && !is.symbol(n) && !is.call(n) || is.object(n) || is.object(length(x))) && length(x) >= n","clauses":[{"requires":{"kind":"call","fn":"succeeds","known":true,"args":[{"value":{"kind":"call","fn":"match.arg","args":[{"value":{"kind":"formal","name":"type"}},{"value":{"kind":"call","fn":"c","args":[{"value":{"kind":"constant","lexeme":"\"a\"","value":"a"}},{"value":{"kind":"constant","lexeme":"\"b\"","value":"b"}}],"pkg":"base","known":true}}],"pkg":"base","known":true}}]},"rendered":"succeeds(match.arg(type, c(\"a\", \"b\")))","at":19,"kind":"explicit","pure":true},{"requires":{"kind":"call","fn":"||","known":true,"args":[{"value":{"kind":"call","fn":"&&","known":true,"args":[{"value":{"kind":"call","fn":"&&","known":true,"args":[{"value":{"kind":"call","fn":"&&","known":true,"args":[{"value":{"kind":"call","fn":"!","known":true,"args":[{"value":{"kind":"call","fn":"is.function","known":true,"args":[{"value":{"kind":"formal","name":"x"}}]}}]}},{"value":{"kind":"call","fn":"!","known":true,"args":[{"value":{"kind":"call","fn":"is.environment","known":true,"args":[{"value":{"kind":"formal","name":"x"}}]}}]}}]}},{"value":{"kind":"call","fn":"!","known":true,"args":[{"value":{"kind":"call","fn":"is.symbol","known":true,"args":[{"value":{"kind":"formal","name":"x"}}]}}]}}]}},{"value":{"kind":"call","fn":"!","known":true,"args":[{"value":{"kind":"call","fn":"is.call","known":true,"args":[{"value":{"kind":"formal","name":"x"}}]}}]}}]}},{"value":{"kind":"call","fn":"is.object","known":true,"args":[{"value":{"kind":"formal","name":"x"}}]}}]},"rendered":"!is.function(x) && !is.environment(x) && !is.symbol(x) && !is.call(x) || is.object(x)","at":28,"kind":"implicit","message":"comparison (<) is possible only for atomic and list types","pure":true,"under":[{"kind":"call","fn":"is.numeric","args":[{"value":{"kind":"formal","name":"x"}}],"pkg":"base","known":true}]},{"requires":{"kind":"call","fn":"is.numeric","args":[{"value":{"kind":"formal","name":"x"}}],"pkg":"base","known":true},"rendered":"is.numeric(x)","at":33,"kind":"explicit","message":"invalid x","pure":true,"under":[{"kind":"call","fn":"||","known":true,"args":[{"value":{"kind":"call","fn":"!","known":true,"args":[{"value":{"kind":"call","fn":"is.numeric","args":[{"value":{"kind":"formal","name":"x"}}],"pkg":"base","known":true}}]}},{"value":{"kind":"call","fn":"<","args":[{"value":{"kind":"formal","name":"x"}},{"value":{"kind":"constant","lexeme":"0","value":0}}],"pkg":"base","known":true}}]}]},{"requires":{"kind":"call","fn":">=","args":[{"value":{"kind":"formal","name":"x"}},{"value":{"kind":"constant","lexeme":"0","value":0}}],"pkg":"base","known":true},"rendered":"x >= 0","at":33,"kind":"explicit","message":"invalid x","pure":true,"under":[{"kind":"call","fn":"||","known":true,"args":[{"value":{"kind":"call","fn":"!","known":true,"args":[{"value":{"kind":"call","fn":"is.numeric","args":[{"value":{"kind":"formal","name":"x"}}],"pkg":"base","known":true}}]}},{"value":{"kind":"call","fn":"<","args":[{"value":{"kind":"formal","name":"x"}},{"value":{"kind":"constant","lexeme":"0","value":0}}],"pkg":"base","known":true}}]}]},{"requires":{"kind":"call","fn":"||","known":true,"args":[{"value":{"kind":"call","fn":"||","known":true,"args":[{"value":{"kind":"call","fn":"&&","known":true,"args":[{"value":{"kind":"call","fn":"&&","known":true,"args":[{"value":{"kind":"call","fn":"&&","known":true,"args":[{"value":{"kind":"call","fn":"!","known":true,"args":[{"value":{"kind":"call","fn":"is.function","known":true,"args":[{"value":{"kind":"formal","name":"n"}}]}}]}},{"value":{"kind":"call","fn":"!","known":true,"args":[{"value":{"kind":"call","fn":"is.environment","known":true,"args":[{"value":{"kind":"formal","name":"n"}}]}}]}}]}},{"value":{"kind":"call","fn":"!","known":true,"args":[{"value":{"kind":"call","fn":"is.symbol","known":true,"args":[{"value":{"kind":"formal","name":"n"}}]}}]}}]}},{"value":{"kind":"call","fn":"!","known":true,"args":[{"value":{"kind":"call","fn":"is.call","known":true,"args":[{"value":{"kind":"formal","name":"n"}}]}}]}}]}},{"value":{"kind":"call","fn":"is.object","known":true,"args":[{"value":{"kind":"formal","name":"n"}}]}}]}},{"value":{"kind":"call","fn":"is.object","known":true,"args":[{"value":{"kind":"call","fn":"length","args":[{"value":{"kind":"formal","name":"x"}}],"pkg":"base","known":true}}]}}]},"rendered":"!is.function(n) && !is.environment(n) && !is.symbol(n) && !is.call(n) || is.object(n) || is.object(length(x))","at":41,"kind":"implicit","message":"comparison (<) is possible only for atomic and list types","pure":true},{"requires":{"kind":"call","fn":">=","args":[{"value":{"kind":"call","fn":"length","args":[{"value":{"kind":"formal","name":"x"}}],"pkg":"base","known":true}},{"value":{"kind":"formal","name":"n"}}],"pkg":"base","known":true},"rendered":"length(x) >= n","at":45,"kind":"explicit","message":"x is too short","pure":true,"under":[{"kind":"call","fn":"<","args":[{"value":{"kind":"call","fn":"length","args":[{"value":{"kind":"formal","name":"x"}}],"pkg":"base","known":true}},{"value":{"kind":"formal","name":"n"}}],"pkg":"base","known":true}]}],"conditions":{"type":["succeeds(match.arg(type, c(\"a\", \"b\")))"],"x":["is.numeric(x)","x >= 0","length(x) >= n"],"n":["length(x) >= n"]},"formals":{"x":{"unclassedTypes":["integer","double"],"bounds":{"value":[0,null]}},"type":{"types":["NULL","character"],"values":["a","b"],"partial":true}},"relations":[{"holds":"length(x) >= n","formals":["x","n"]}],"conditional":[{"formal":"n","claim":{"unclassedTypes":["NULL","logical","integer","double","complex","character","raw","list","pairlist","expression","other"]},"unless":"is.object(length(x))"}],"required":["x","n"]}}},".meta":{}}
```

</details>

<details> <summary style="color:gray">Original Code</summary>

```r
f <- function(x, n, type = c("a", "b")) {
  type <- match.arg(type)
  if(!is.numeric(x) || x < 0) stop("invalid x")
  if(length(x) < n) stop("x is too short")
  sum(x)
}
```

</details>
	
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
class FormalClaim{
    types?#58; string#91;#93;
    unclassedTypes?#58; string#91;#93;
    values?#58; (string | number | boolean)#91;#93;
    partial?#58; boolean
    classes?#58; string#91;#93;
    bounds?#58; Readonly#60;Record#60;string, ClaimedRange#62;#62;
    notNA?#58; boolean
    callable?#58; boolean
    whole?#58; boolean
    resolves?#58; ClaimedName#91;#93;
    cases?#58; FormalCase#91;#93;
}
click FormalClaim href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/fn/guards/guard-claims.ts#L18" "What a call that returns normally has made sure of one of the formals of a function, each read off the guards. A field left out claims nothing."
class ClaimedRelation{
    holds#58; string
    formals#58; BrandedIdentifier#91;#93;
    unless?#58; string
    unlessClaim?#58; #123; formal#58; BrandedIdentifier, claim#58; FormalClaim #125;
}
click ClaimedRelation href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/fn/guards/guard-claims.ts#L453" "A comparison relating what two formals hold, like #96;length(x) #62;= m#96;, which holds on a normal return unless something else let the call through."
class ConditionalClaim{
    formal#58; BrandedIdentifier
    claim#58; FormalClaim
    unless#58; string
}
click ConditionalClaim href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/fn/guards/guard-claims.ts#L497" "A claim on one formal that holds unless something else lets the call through, like #96;missing(package) || is.character(character.only)#96;."
class GuardOrigin{
    source#58; #39;base#45;table#39; | #39;sigdb#39; | #39;builtin#39;
    r#58; string
    date?#58; string
    pkg?#58; BrandedNamespace
    version?#58; string
}
click GuardOrigin href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/fn/guards/built-in-guards.ts#L30" "Where a #60;code#62;StatedGuards#60;/code#62; comes from#58; read off the closure of a function (by #96;scripts/gen#45;base#45;guards.ts#96; into the base table, or when the signature database was built), or stated by flowR for a function written in C. Another version of R may check less or more."
class GuardReason{
    requires#58; string
    kind#58; GuardClause#91;#39;kind#39;#93;
    fails#58; string
    brief?#58; string
    reads?#58; string
    formals?#58; BrandedIdentifier#91;#93;
    via?#58; string#91;#93;
    message?#58; string
    loc?#58; #123; fn#58; string, line#58; number, column#58; Column #125;
}
click GuardReason href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/fn/guards/built-in-guards.ts#L67" "Why a condition is in effect#58; the code that fails if it does not hold, see #60;code#62;GuardClause#60;/code#62; ."
class GuardTerm{
    = GuardFormal | GuardConstant | GuardFree | GuardCall
}
click GuardTerm href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/fn/guards/guard-term.ts#L112" "A boolean R expression over the formals of a function, which is all a guard needs#58; its boolean structure is in negation normal form, spelled with #96;#38;#38;#96;, #96;||#96;, and #96;!#96;, while everything below is what the code writes (see #60;code#62;GuardTerm.truth#60;/code#62; ). The one thing beyond plain R is #96;succeeds(e)#96;, stating that evaluating #96;e#96; does not raise an error."
InspectFnGuardsQueryResult --> FunctionGuards : guards
InspectFnGuardsQueryResult --> StatedGuards : builtIns?
FunctionGuards --> GuardClause : clauses
FunctionGuards --> FormalClaim : formals
FunctionGuards --> ClaimedRelation : relations
FunctionGuards --> ConditionalClaim : conditional
FunctionGuards --> FormalClaim : returns?
StatedGuards --> FormalClaim : formals?
StatedGuards --> GuardOrigin : origin?
StatedGuards --> GuardReason : because?
GuardClause --> GuardTerm : requires
GuardClause --> GuardTerm : under?
ClaimedRelation --> FormalClaim : unlessClaim?
ConditionalClaim --> FormalClaim : claim
GuardReason --> GuardClause : kind
```

<details><summary style="color:gray">What the fields mean</summary>

| Type | Field | Meaning |
|---|---|---|
| `InspectFnGuardsQueryResult` | `guards` | per function definition with anything to say about it, what it asks for |
| `InspectFnGuardsQueryResult` | `builtIns?` | what the functions <code>InspectFnGuardsQuery.builtIns</code> names ask for, those flowR knows nothing of left out |
| `FunctionGuards` | `clauses` | every condition found |
| `FunctionGuards` | `formals` | per formal, what the conditions say about it |
| `FunctionGuards` | `relations` | what the conditions say of formals relative to each other, like `length(x) >= m` |
| `FunctionGuards` | `conditional` | what the conditions say of a formal unless something else lets the call through |
| `FunctionGuards` | `conditions` | per formal, the conditions the function checks itself that read it (from `stopifnot`, `if` and `stop`, ...), in R syntax: what <code>FunctionGuards.formals</code> has no words for, like `x %% 2 == 0`, is here as well |
| `FunctionGuards` | `required` | the formals a call has to supply, as it fails otherwise |
| `FunctionGuards` | `requires` | all conditions in R syntax, an empty string if there are none |
| `FunctionGuards` | `pure` | the conditions that fail before any side effect in R syntax, an empty string if there are none: the tightest precondition that guarantees a clean failure |
| `FunctionGuards` | `returns?` | what holds of the value a call returns normally, said as of a formal |
| `FunctionGuards` | `passes?` | the formal every normal return hands back unchanged |
| `StatedGuards` | `required?` | see <code>FunctionGuards.required</code> |
| `StatedGuards` | `formals?` | see <code>FunctionGuards.formals</code> |
| `StatedGuards` | `origin?` | where they come from and which R they hold for, see <code>GuardOrigin</code> |
| `StatedGuards` | `because?` | why each part of <code>StatedGuards.requires</code> is in effect |
| `StatedGuards` | `methodOf?` | the S3 generic it is a method of, written `pkg::name`, and the class it is the method for |
| `StatedGuards` | `dispatches?` | for an S3 generic, the formal it dispatches on |
| `StatedGuards` | `methods?` | for an S3 generic, its methods, each written `pkg::name` |
| `StatedGuards` | `calls?` | every function the conditions call, written `pkg::name` where the package is known, the base packages R attaches on startup included, which the conditions leave out |
| `GuardClause` | `requires` | the condition, see <code>GuardTerm</code> |
| `GuardClause` | `rendered` | the condition in R syntax |
| `GuardClause` | `at` | what fails if the condition does not hold: a `stop`, a condition of a `stopifnot`, or the call that rejects its argument |
| `GuardClause` | `kind` | `explicit` if the function checks this itself, or `implicit` if R fails on it, as `"a" + 1` does |
| `GuardClause` | `pure` | the failure comes before anything else the function does beyond computing a value, so nothing is left to undo |
| `GuardClause` | `via?` | the calls this was inherited through, outermost first, if the condition is that of a function called |
| `GuardClause` | `message?` | what the failure says: the literal message of a `stop`, or what R typically says when it rejects a value |
| `GuardClause` | `under?` | what held on the way to the condition, outermost first, which <code>FunctionGuards.requires</code> only has as alternatives |
| `FormalClaim` | `types?` | the value has one of these types (see <code>RValueType</code> ) |
| `FormalClaim` | `unclassedTypes?` | the same, for a value without a class attribute, as those can bring methods of their own; only stated if it says more than <code>FormalClaim.types</code> |
| `FormalClaim` | `values?` | a character value holds only these, or abbreviates one of them if <code>FormalClaim.partial</code> is set, numbers and logicals are only stated for a value that is one |
| `FormalClaim` | `partial?` | the <code>FormalClaim.values</code> are matched partially, as `match.arg` does |
| `FormalClaim` | `classes?` | `class(x)` holds at least one of these, or `x` is an S4 object that `is` one, as `inherits` asks `is` for those |
| `FormalClaim` | `bounds?` | the bounds of what the formal measures: `value` for a number without a class attribute, only stated if the formal is one, else `length`, `nchar`, `nrow`, `ncol`, `NROW`, or `NCOL`, which are taken to be whole numbers, as an S3 method of `length` returning anything else breaks its contract |
| `FormalClaim` | `notNA?` | no element is `NA` |
| `FormalClaim` | `callable?` | must be usable as a function: being one, naming one, or being bound to a name another function can be found by |
| `FormalClaim` | `whole?` | every element is a whole number, as `trunc(x) == x` asks |
| `FormalClaim` | `resolves?` | what the formal has to complete into a name that exists, like `paste0("f_", x)` |
| `FormalClaim` | `cases?` | what holds in each of the cases a branch on the formal tells apart, like `if(is.logical(center)) ... else ...` |
| `ClaimedRelation` | `holds` | the comparison in R syntax |
| `ClaimedRelation` | `formals` | the formals it relates |
| `ClaimedRelation` | `unless?` | what lets a call through instead, in R syntax |
| `ClaimedRelation` | `unlessClaim?` | the same, as a claim, if it speaks of a single formal |
| `ConditionalClaim` | `unless` | what lets a call through instead, in R syntax |
| `GuardOrigin` | `r` | the R version the closure was read off, or for `builtin` the one the stated facts are taken for |
| `GuardOrigin` | `date?` | when it was read off, as an ISO date, absent if unknown |
| `GuardOrigin` | `pkg?` | the package the function is of, and its version |
| `GuardReason` | `requires` | the condition in R syntax |
| `GuardReason` | `kind` | see <code>GuardClause.kind</code> |
| `GuardReason` | `fails` | the code that fails, as it is written |
| `GuardReason` | `brief?` | the same, shortened to what a reader needs next to the message: `stop(...)` for a call raising it, or the `if (cond) ...` whose condition R rejects |
| `GuardReason` | `reads?` | the condition in words, where it uses notation of flowR's own, see <code>readingOf</code> |
| `GuardReason` | `formals?` | the formals the condition speaks of |
| `GuardReason` | `via?` | the calls the condition is inherited through, outermost first, by the function they call, written `pkg::name` where the package is known |
| `GuardReason` | `message?` | see <code>GuardClause.message</code> |
| `GuardReason` | `loc?` | Where the failing code is: the function it is written in (`pkg::name` where the package is known, a helper for a condition inherited through <code>GuardReason.via</code> ) and its line and column counted from the line that function's definition starts on, in the code analyzed. For the base table that is the closure as R prints it, since base R keeps no source references. |

</details>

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

_Results (prettified and summarized):_

Query: **inspect-fn-guards**\
&nbsp;&nbsp;- Function **19** (1.6-4.1) requires (!is.function(x) && !is.environment(x) && !is.symbol(x) && !is.call(x) || is.object(x)) && x >= 0 && !identical(oldClass(x), "factor") && !identical(oldClass(x), c("ordered", "factor")) && !identical(oldClass(x), "Date") && !identical(oldClass(x), c("POSIXct", "POSIXt")) && !identical(oldClass(x), c("POSIXlt", "POSIXt")) && !identical(oldClass(x), "difftime") && (is.numeric(x) || is.logical(x) || is.complex(x) || is.object(x))\
&nbsp;&nbsp;&nbsp;&nbsp;x (required): logical, integer, double, or complex, unless classed\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;checked by: x >= 0

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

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

_Results (prettified and summarized):_

Query: **inspect-fn-guards**\
&nbsp;&nbsp;- Function **19** (1.6-4.1) requires x >= 0\
&nbsp;&nbsp;&nbsp;&nbsp;x (required): logical, integer, double, or complex, unless classed\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;checked by: x >= 0

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"inspect-fn-guards":{".meta":{},"guards":{"19":{"requires":"x >= 0","pure":"x >= 0","clauses":[{"requires":{"kind":"call","fn":">=","args":[{"value":{"kind":"formal","name":"x"}},{"value":{"kind":"constant","lexeme":"0","value":0}}],"pkg":"base","known":true},"rendered":"x >= 0","at":11,"kind":"explicit","message":"negative","pure":true,"under":[{"kind":"call","fn":"<","args":[{"value":{"kind":"formal","name":"x"}},{"value":{"kind":"constant","lexeme":"0","value":0}}],"pkg":"base","known":true}]}],"conditions":{"x":["x >= 0"]},"formals":{"x":{"unclassedTypes":["logical","integer","double","complex"]}},"relations":[],"conditional":[],"required":["x"]}}},".meta":{}}
```

</details>

</details>

<details>

<summary style="color:gray">Implementation Details</summary>

The Inspect Function Guards Query is executed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/inspect-fn-guards-query/inspect-fn-guards-query-format.ts#L53"><code><span title="Execute function-guard inspection queries on the given analyzer.">executeFnGuardsQuery</span></code></a>.

</details>