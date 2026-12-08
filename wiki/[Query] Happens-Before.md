_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-12-08, 11:22:21 UTC (v2.17.21), do not edit directly._
<h2 id="Happens-Before Query">Happens-Before Query&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Query-API">overview</a>]</sup></h2>

Check whether one normalized AST node happens before another in the CFG.\
_This query is requested with the type `happens-before`._

Use this query to ask whether one piece of code runs before another, for example whether a file is written before it is read.
It answers on the [control flow graph](https://github.com/flowr-analysis/flowr/wiki/Control-Flow-Graph), with one <a href="https://github.com/flowr-analysis/flowr/tree/main/src/util/logic.ts#L2"><code>Ternary</code></a> per query, keyed by its two criteria:
`always` if every path reaching `b` passes `a` first, `never` if none does, and `maybe` if it depends on the path taken
(or a criterion does not resolve to a node).

For the following code, the first assignment always happens before the second:

```r
x <- 1
y <- 2
```

```json
[ { "type": "happens-before",   "a": "1@x",   "b": "2@y" } ]
```

_Results (prettified and summarized):_

Query: **happens-before** (13 ms)\
&nbsp;&nbsp;&nbsp;╰ **1@x** happens before **2@y**: always

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"happens-before":{".meta":{},"results":{"1@x<2@y":"always"}},".meta":{}}
```

</details>

<details> <summary style="color:gray">Original Code</summary>

```r
x <- 1
y <- 2
```

</details>
	
<h3 id="Options">Options</h3>

Besides its `type`, the query takes:

| Option | Type | Required | Description |
|---|---|---|---|
| `a` | string | yes | The first slicing criterion. |
| `b` | string | yes | The second slicing criterion. |

<h3 id="Result">Result</h3>

The query answers with <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/happens-before-query/happens-before-query-format.ts#L48"><code>HappensBeforeQueryResult</code></a>:

```mermaid
classDiagram
direction LR
class HappensBeforeQueryResult{
    results#58; Record#60;string, Ternary#62;
}
click HappensBeforeQueryResult href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/happens-before-query/happens-before-query-format.ts#L48" ""
```

<h3 id="Examples">Examples</h3>

<h4 id="Assignment_32_before_32_its_32_use">Assignment before its use</h4>

The answer tells whether the first criterion always runs before the second. Here `x` is set before it is read.

```r
x <- 1
y <- x
```

```json
[ { "type": "happens-before",   "a": "1@x",   "b": "2@y" } ]
```

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **happens-before** (11 ms)\
&nbsp;&nbsp;&nbsp;╰ **1@x** happens before **2@y**: always

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"happens-before":{".meta":{},"results":{"1@x<2@y":"always"}},".meta":{}}
```

</details>

</details>

<h4 id="The_32_reverse_32_order">The reverse order</h4>

Asking the other way round gives the reverse answer, as the read on line 2 never happens before the definition on line 1.

```r
x <- 1
y <- x
```

```json
[ { "type": "happens-before",   "a": "2@y",   "b": "1@x" } ]
```

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **happens-before** (9 ms)\
&nbsp;&nbsp;&nbsp;╰ **2@y** happens before **1@x**: never

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"happens-before":{".meta":{},"results":{"2@y<1@x":"never"}},".meta":{}}
```

</details>

</details>

<details>

<summary style="color:gray">Implementation Details</summary>

The Happens-Before Query is executed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/happens-before-query/happens-before-query-format.ts#L16"><code><span title="Execute happens-before queries on the given analyzer. This checks, whether for two given slicing criteria a and b, a happens before b in the control flow graph.">executeHappensBefore</span></code></a>.

</details>