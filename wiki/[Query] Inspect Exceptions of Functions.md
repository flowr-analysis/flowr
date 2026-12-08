_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-12-08, 11:22:21 UTC (v2.17.21), do not edit directly._
<h2 id="Inspect Exceptions of Functions Query">Inspect Exceptions of Functions Query&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Query-API">overview</a>]</sup></h2>

Determine whether functions throw exceptions (known to flowR)\
_This query is requested with the type `inspect-exception`._\
Run in the REPL: `:query @inspect-exception [(<crit>;...)] <code | file://path>`

Use this query to find the functions that may raise an error, for example to see which calls need a `tryCatch`.
An error counts if it comes from a call flowR knows to raise one (like `stop`), in the function itself or in a function it calls,
and if no handler around it catches it (like the `tryCatch` with an `error` handler below).

The result's `exceptions` maps the id of every function definition to the points that may raise an error, each with the `id` of the raising call
and, as `cds`, the [control dependencies](https://github.com/flowr-analysis/flowr/wiki/Dataflow-Graph) under which it is reached. An empty list means the function raises no error flowR knows of.

For the following code, `mayFail` raises an error if `x` is negative, while `safeFail` catches it:

```r
mayFail <- function(x) {
  if(x < 0) stop("Negative value!")
  else sqrt(x)
}
safeFail <- function(x) {
  tryCatch(
    mayFail(x),
    error = function(e) { NA }
  )
}
```

```json
[ { "type": "inspect-exception" } ]
```

(This can be shortened to `@inspect-exception` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

_Results (prettified and summarized):_

Query: **inspect-exception**\
&nbsp;&nbsp;- Function **20** (1.12-4.1) throws exceptions:\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- Exception maybe thrown at id **11** "stop" (2.13-35, cds: true:2.3-3.14)\
&nbsp;&nbsp;- Function **40** (8.13-30) does not throw exceptions.\
&nbsp;&nbsp;- Function **44** (5.13-10.1) does not throw exceptions.

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"inspect-exception":{".meta":{},"exceptions":{"20":[{"id":11,"cds":[{"id":18,"when":true}]}],"40":[],"44":[]}},".meta":{}}
```

</details>

<h3 id="Options">Options</h3>

Besides its `type`, the query takes:

| Option | Type | Required | Description |
|---|---|---|---|
| `filter` | string[] | no | If given, only function definitions that match one of the given slicing criteria are considered. Each criterion can be either `line:column`, `line@variable-name`, or `$id`, where the latter directly specifies the node id of the function definition to be considered. |

<h3 id="Result">Result</h3>

The query answers with <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/inspect-exceptions-query/inspect-exception-query-format.ts#L37"><code>InspectExceptionQueryResult</code></a>, made up of the types below (click one to see its definition):

```mermaid
classDiagram
direction LR
class InspectExceptionQueryResult{
    exceptions#58; ExceptionsByFunction
}
click InspectExceptionQueryResult href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/inspect-exceptions-query/inspect-exception-query-format.ts#L37" ""
class ExceptionsByFunction{
    = Record#60;NodeId, ExceptionPoint#91;#93;#62;
}
click ExceptionsByFunction href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/fn/exceptions-of-function.ts#L24" "The exceptions each function may raise, keyed by the id of its definition."
class ExceptionPoint{
    id#58; NodeId
    cds?#58; ControlDependency#91;#93;
}
click ExceptionPoint href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/fn/exceptions-of-function.ts#L18" ""
class ControlDependency{
    id#58; NodeId
    when?#58; boolean
    byIteration?#58; boolean
    byPromise?#58; boolean
    file?#58; string
}
click ControlDependency href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/info.ts#L22" "A control dependency links a vertex to the control flow element which may have an influence on its execution. Within #96;if(p) a else b#96;, #96;a#96; and #96;b#96; have a control dependency on the #96;if#96; (which in turn decides based on #96;p#96;)."
InspectExceptionQueryResult --> ExceptionsByFunction : exceptions
ExceptionsByFunction --> ExceptionPoint
ExceptionPoint --> ControlDependency : cds?
```

<details><summary style="color:gray">What the fields mean</summary>

| Type | Field | Meaning |
|---|---|---|
| `InspectExceptionQueryResult` | `exceptions` | If a function throws exceptions, the Ids of the throwing functions (at least the functions flowr knows about). An empty array means the function does not throw any exceptions. |
| `ControlDependency` | `id` | The id of the node that causes the control dependency to be active (e.g., the condition of an if) |
| `ControlDependency` | `when?` | when does this control dependency trigger (if the condition is true or false)? |
| `ControlDependency` | `byIteration?` | whether this control dependency was created due to iteration (e.g., a loop) |
| `ControlDependency` | `byPromise?` | whether this control dependency is a promise's: what stands under it runs only once the call `id` forces it, see <code>ControlFlow.withinPromise</code> |
| `ControlDependency` | `file?` | any file-exist assumptions made |

</details>

<h3 id="Examples">Examples</h3>

<h4 id="Functions_32_that_32_throw">Functions that throw</h4>

Lists every function definition and whether it throws. Here `f` throws and `g` does not.

```r
f <- function(x) stop("no")
g <- function(x) x
```

```json
[ { "type": "inspect-exception" } ]
```

(This can be shortened to `@inspect-exception` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **inspect-exception**\
&nbsp;&nbsp;- Function **8** (1.6-27) throws exceptions:\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- Exception always thrown at id **6** "stop" (1.18-27, cds: none)\
&nbsp;&nbsp;- Function **15** (2.6-18) does not throw exceptions.

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"inspect-exception":{".meta":{},"exceptions":{"8":[{"id":6}],"15":[]}},".meta":{}}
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
[ { "type": "inspect-exception",   "filter": [ "1@function" ] } ]
```

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **inspect-exception**\
&nbsp;&nbsp;- Function **8** (1.6-27) throws exceptions:\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- Exception always thrown at id **6** "stop" (1.18-27, cds: none)

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"inspect-exception":{".meta":{},"exceptions":{"8":[{"id":6}]}},".meta":{}}
```

</details>

</details>

<details>

<summary style="color:gray">Implementation Details</summary>

The Inspect Exceptions of Functions Query is executed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/inspect-exceptions-query/inspect-exception-query-format.ts#L18"><code><span title="Execute exception function inspection queries on the given analyzer.">executeExceptionQuery</span></code></a>.

</details>