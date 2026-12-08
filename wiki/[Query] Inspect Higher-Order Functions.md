_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-12-08, 11:22:21 UTC (v2.17.21), do not edit directly._
<h2 id="Inspect Higher-Order Functions Query">Inspect Higher-Order Functions Query&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Query-API">overview</a>]</sup></h2>

Determine whether functions are higher-order functions\
_This query is requested with the type `inspect-higher-order`._\
Run in the REPL: `:query @inspect-higher-order [(<crit>;...)] <code | file://path>`

A function is higher-order if it takes a function as an argument or returns one, like `lapply` or a function factory.
Use this query to find such functions, for example because analyzing a call of them needs to know which function is handed over.
A parameter the body itself calls (`function(g) g()`, `function(g) lapply(x, g)`) counts, without any call site having to hand a function over,
while an identity like `function(x) x` does not count, as it only returns a function if it is given one.

The result maps the id of every function definition to `true` if it is higher-order and `false` otherwise.

For the code `f <- function() function(x) x; f()`, `f` returns a function and is higher-order, while the function it returns is not:

```json
[ { "type": "inspect-higher-order" } ]
```

(This can be shortened to `@inspect-higher-order` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

_Results (prettified and summarized):_

Query: **inspect-higher-order**\
&nbsp;&nbsp;- Function **5** (1.17-29) is not a higher-order function\
&nbsp;&nbsp;- Function **7** (1.6-29) is a higher-order function

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"inspect-higher-order":{".meta":{},"higherOrder":{"5":false,"7":true}},".meta":{}}
```

</details>

<details> <summary style="color:gray">Original Code</summary>

```r
f <- function() function(x) x; f()
```

</details>
	
With `filter`, the query answers only for the functions defined at the given criteria, here the one in the first line:

```json
[ { "type": "inspect-higher-order",   "filter": [ "1@function" ] } ]
```

(This can be shortened to `@inspect-higher-order (1@function) "f <- function() function(x) x; f()"` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

_Results (prettified and summarized):_

Query: **inspect-higher-order**\
&nbsp;&nbsp;- Function **7** (1.6-29) is a higher-order function

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"inspect-higher-order":{".meta":{},"higherOrder":{"7":true}},".meta":{}}
```

</details>

<h3 id="Options">Options</h3>

Besides its `type`, the query takes:

| Option | Type | Required | Description |
|---|---|---|---|
| `filter` | string[] | no | If given, only function definitions that match one of the given slicing criteria are considered. Each criterion can be either `line:column`, `line@variable-name`, or `$id`, where the latter directly specifies the node id of the function definition to be considered. |

<h3 id="Result">Result</h3>

The query answers with <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/inspect-higher-order-query/inspect-higher-order-query-format.ts#L41"><code>InspectHigherOrderQueryResult</code></a>:

```mermaid
classDiagram
direction LR
class InspectHigherOrderQueryResult{
    higherOrder#58; Record#60;NodeId, boolean#62;
}
click InspectHigherOrderQueryResult href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/inspect-higher-order-query/inspect-higher-order-query-format.ts#L41" ""
```

<h3 id="Examples">Examples</h3>

<h4 id="Functions_32_returning_32_functions">Functions returning functions</h4>

A function returning another function is higher-order. Here `f` is.

```r
f <- function() function(x) x
g <- function(x) x
```

```json
[ { "type": "inspect-higher-order" } ]
```

(This can be shortened to `@inspect-higher-order` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **inspect-higher-order**\
&nbsp;&nbsp;- Function **5** (1.17-29) is not a higher-order function\
&nbsp;&nbsp;- Function **7** (1.6-29) is a higher-order function\
&nbsp;&nbsp;- Function **14** (2.6-18) is not a higher-order function

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"inspect-higher-order":{".meta":{},"higherOrder":{"5":false,"7":true,"14":false}},".meta":{}}
```

</details>

</details>

<h4 id="One_32_function_32_by_32_criterion">One function by criterion</h4>

The `filter` reports only the definition at the criterion, here `f`.

```r
f <- function() function(x) x
g <- function(x) x
```

```json
[ { "type": "inspect-higher-order",   "filter": [ "1@function" ] } ]
```

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **inspect-higher-order**\
&nbsp;&nbsp;- Function **7** (1.6-29) is a higher-order function

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"inspect-higher-order":{".meta":{},"higherOrder":{"7":true}},".meta":{}}
```

</details>

</details>

<details>

<summary style="color:gray">Implementation Details</summary>

The Inspect Higher-Order Functions Query is executed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/benchmark/slicer.ts#L126"><code>executor</code></a>.

</details>