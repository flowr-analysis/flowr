_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-12-08, 11:22:21 UTC (v2.17.21), do not edit directly._
<h2 id="Inspect Recursive Functions Query">Inspect Recursive Functions Query&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Query-API">overview</a>]</sup></h2>

Determine whether functions are recursive\
_This query is requested with the type `inspect-recursion`._\
Run in the REPL: `:query @inspect-recursion [(<crit>;...)] <code | file://path>`

A function is recursive if a call of it may end up calling it again, directly like `fact` below or through other functions.
Use this query to find such functions, for example to see where an analysis has to approximate or where deep inputs may overflow the stack.
A function that only *may* call itself, on some paths or through an indirect call, counts as recursive too.

The result maps the id of every function definition to `true` if it is recursive and `false` otherwise.

For the code `fact <- function(n) { if(n <= 1) 1 else n * fact(n - 1) }`:

```json
[ { "type": "inspect-recursion" } ]
```

(This can be shortened to `@inspect-recursion` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

_Results (prettified and summarized):_

Query: **inspect-recursion**\
&nbsp;&nbsp;- Function **21** (1.9-57) is recursive

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"inspect-recursion":{".meta":{},"recursive":{"21":true}},".meta":{}}
```

</details>

<details> <summary style="color:gray">Original Code</summary>

```r
fact <- function(n) { if(n <= 1) 1 else n * fact(n - 1) }
```

</details>
	
With `filter`, the query answers only for the functions defined at the given criteria, here the one in the first line:

```json
[ { "type": "inspect-recursion",   "filter": [ "1@function" ] } ]
```

(This can be shortened to `@inspect-recursion (1@function) "fact <- function(n) { if(n <= 1) 1 else n * fact(n - 1) }"` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

_Results (prettified and summarized):_

Query: **inspect-recursion**\
&nbsp;&nbsp;- Function **21** (1.9-57) is recursive

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"inspect-recursion":{".meta":{},"recursive":{"21":true}},".meta":{}}
```

</details>

<details> <summary style="color:gray">Original Code</summary>

```r
fact <- function(n) { if(n <= 1) 1 else n * fact(n - 1) }
```

</details>
	
<h3 id="Options">Options</h3>

Besides its `type`, the query takes:

| Option | Type | Required | Description |
|---|---|---|---|
| `filter` | string[] | no | If given, only function definitions that match one of the given slicing criteria are considered. Each criterion can be either `line:column`, `line@variable-name`, or `$id`, where the latter directly specifies the node id of the function definition to be considered. |

<h3 id="Result">Result</h3>

The query answers with <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/inspect-recursion-query/inspect-recursion-query-format.ts#L29"><code>InspectRecursionQueryResult</code></a>:

```mermaid
classDiagram
direction LR
class InspectRecursionQueryResult{
    recursive#58; Record#60;NodeId, boolean#62;
}
click InspectRecursionQueryResult href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/inspect-recursion-query/inspect-recursion-query-format.ts#L29" ""
```

<h3 id="Examples">Examples</h3>

<h4 id="A_32_function_32_calling_32_itself">A function calling itself</h4>

A function whose body calls it again is recursive. Here `fact` is and `sq` is not.

```r
fact <- function(n) if(n <= 1) 1 else n * fact(n - 1)
sq <- function(x) x * x
```

```json
[ { "type": "inspect-recursion" } ]
```

(This can be shortened to `@inspect-recursion` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **inspect-recursion**\
&nbsp;&nbsp;- Function **19** (1.9-53) is recursive\
&nbsp;&nbsp;- Function **28** (2.7-23) is not recursive

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"inspect-recursion":{".meta":{},"recursive":{"19":true,"28":false}},".meta":{}}
```

</details>

</details>

<h4 id="One_32_function_32_by_32_criterion">One function by criterion</h4>

The `filter` reports only the definition at the criterion, here `fact` on line 1.

```r
fact <- function(n) if(n <= 1) 1 else n * fact(n - 1)
sq <- function(x) x * x
```

```json
[ { "type": "inspect-recursion",   "filter": [ "1@function" ] } ]
```

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **inspect-recursion**\
&nbsp;&nbsp;- Function **19** (1.9-53) is recursive

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"inspect-recursion":{".meta":{},"recursive":{"19":true}},".meta":{}}
```

</details>

</details>

<details>

<summary style="color:gray">Implementation Details</summary>

The Inspect Recursive Functions Query is executed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/benchmark/slicer.ts#L126"><code>executor</code></a>.

</details>