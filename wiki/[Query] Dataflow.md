_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-12-08, 11:22:21 UTC (v2.17.21), do not edit directly._
<h2 id="Dataflow Query">Dataflow Query&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Query-API">overview</a>]</sup></h2>

Returns the dataflow graph of the given code.\
_This query is requested with the type `dataflow`._

This query returns the [dataflow graph](https://github.com/flowr-analysis/flowr/wiki/Dataflow-Graph) flowR builds for the code, to work on it yourself,
for example to visualize it or to run an analysis flowR has no query for.
`graph` holds the vertices (definitions, uses, calls, function definitions, values) and the edges between them, as explained on the
[dataflow graph](https://github.com/flowr-analysis/flowr/wiki/Dataflow-Graph) page. Serialized, it is the graph's JSON form, which <a href="https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/graph/graph.ts#L159"><code><span title="The dataflow graph holds the dataflow information found within the given AST: directed edges ( EdgeType ) are hoisted into a flat adjacency list, while vertices ( DataflowGraphVertexArgument ) nest hierarchically (a function-definition vertex contains its subgraph's node ids).">DataflowGraph</span></code></a>'s `fromJson` reads back.
If you only want to look at the graph, the [Dataflow Lens Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Dataflow-Lens) gives a smaller view, and `environments: false` drops the environments, which make up most of the answer.

For the code `x + 1`:

```json
[ { "type": "dataflow" } ]
```

(This can be shortened to `@dataflow` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

_Results (prettified and summarized):_

Query: **dataflow** (10 ms)\
&nbsp;&nbsp;&nbsp;╰ [Dataflow Graph](https://mermaid.live/view#base64:eyJjb2RlIjoiZmxvd2NoYXJ0IFREXG4gICAgMChbXCJgKiM5MTtSU3ltYm9sIzkzOyogKip4KipcbiAgICAgICoxLjEqICgqKmlkOiAwKiopYFwiXSlcbiAgICAxe3tcImAqIzkxO1JOdW1iZXIjOTM7KiAqKjEqKlxuICAgICAgKjEuNSogKCoqaWQ6IDEqKilgXCJ9fVxuICAgIDJbW1wiYCojOTE7UkJpbmFyeU9wIzkzOyogYmFzZSM1ODsjNTg7KiojNDM7KipcbiAgICAgICoxLjEtNSogKCoqaWQ6IDIqKilcbiAgICBhcmc6ICgwLCAxKWBcIl1dXG4gICAgYnVpbHQtaW46XzQzX1tcImBCdWlsdC1JbjpcbiM0MztgXCJdXG4gICAgc3R5bGUgYnVpbHQtaW46XzQzXyBzdHJva2U6Z3JheSxmaWxsOmdyYXksc3Ryb2tlLXdpZHRoOjJweCxvcGFjaXR5Oi44O1xuICAgIDAgLS4tPnxcImZsb3dcInwgMVxuICAgIGxpbmtTdHlsZSAwIHN0cm9rZTpncmF5LGNvbG9yOmdyYXk7XG4gICAgMSAtLi0+fFwiZmxvd1wifCAyXG4gICAgbGlua1N0eWxlIDEgc3Ryb2tlOmdyYXksY29sb3I6Z3JheTtcbiAgICAyIC0tPnxcInJlYWRzLCBhcmdcInwgMFxuICAgIDIgLS0+fFwicmVhZHMsIGFyZ1wifCAxXG4gICAgMiAtLi0+fFwicmVhZHMsIGNhbGxzXCJ8IGJ1aWx0LWluOl80M19cbiAgICBsaW5rU3R5bGUgNCBzdHJva2U6Z3JheTsiLCJtZXJtYWlkIjoie1wiYXV0b1N5bmNcIjp0cnVlfSJ9)

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"dataflow":{".meta":{},"graph":{"rootVertices":[0,1,2],"vertexInformation":[[0,{"tag":"use","id":0}],[1,{"tag":"value","id":1}],[2,{"tag":"fcall","id":2,"name":"+","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[0,{"types":65}],[1,{"types":65}],["built-in:+",{"types":5}]]],[0,[[1,{"types":4096}]]],[1,[[2,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[2,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]}},".meta":{}}
```

</details>

<details> <summary style="color:gray">Original Code</summary>

```r
x + 1
```

</details>
	
<h3 id="Options">Options</h3>

Besides its `type`, the query takes:

| Option | Type | Required | Description |
|---|---|---|---|
| `environments` | boolean | no | Whether to include the environments of the vertices and function definitions (default: true). They make up most of the answer, so leave them out if only the graph itself is of interest. |

<h3 id="Result">Result</h3>

The query answers with <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/dataflow-query/dataflow-query-format.ts#L28"><code>DataflowQueryResult</code></a>:

```mermaid
classDiagram
direction LR
class DataflowQueryResult{
    graph#58; DataflowGraph
}
click DataflowQueryResult href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/dataflow-query/dataflow-query-format.ts#L28" ""
```

<details><summary style="color:gray">What the fields mean</summary>

| Type | Field | Meaning |
|---|---|---|
| `DataflowQueryResult` | `graph` | Please be aware that this is the graph in its JSON representation, use <code>DataflowGraph#fromJson</code> if the result is serialized |

</details>

<h3 id="Examples">Examples</h3>

<h4 id="The_32_graph_32_of_32_two_32_statements">The graph of two statements</h4>

The graph links the read of `x` in the second line to its definition in the first.

```r
x <- 1
y <- x
```

```json
[ { "type": "dataflow" } ]
```

(This can be shortened to `@dataflow` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **dataflow** (9 ms)\
&nbsp;&nbsp;&nbsp;╰ [Dataflow Graph](https://mermaid.live/view#base64:eyJjb2RlIjoiZmxvd2NoYXJ0IFREXG4gICAgMXt7XCJgKiM5MTtSTnVtYmVyIzkzOyogKioxKipcbiAgICAgICoxLjYqICgqKmlkOiAxKiopYFwifX1cbiAgICAwW1wiYCojOTE7UlN5bWJvbCM5MzsqICoqeCoqXG4gICAgICAqMS4xKiAoKippZDogMCoqLCB2OiAxKWBcIl1cbiAgICAyW1tcImAqIzkxO1JCaW5hcnlPcCM5MzsqIGJhc2UjNTg7IzU4OyoqIzYwOyM0NTsqKlxuICAgICAgKjEuMS02KiAoKippZDogMioqKVxuICAgIGFyZzogKDAsIDEpYFwiXV1cbiAgICBidWlsdC1pbjpfNjBfLVtcImBCdWlsdC1JbjpcbiM2MDsjNDU7YFwiXVxuICAgIHN0eWxlIGJ1aWx0LWluOl82MF8tIHN0cm9rZTpncmF5LGZpbGw6Z3JheSxzdHJva2Utd2lkdGg6MnB4LG9wYWNpdHk6Ljg7XG4gICAgNChbXCJgKiM5MTtSU3ltYm9sIzkzOyogKip4KipcbiAgICAgICoyLjYqICgqKmlkOiA0KiopYFwiXSlcbiAgICAzW1wiYCojOTE7UlN5bWJvbCM5MzsqICoqeSoqXG4gICAgICAqMi4xKiAoKippZDogMyoqLCB2OiA0KWBcIl1cbiAgICA1W1tcImAqIzkxO1JCaW5hcnlPcCM5MzsqIGJhc2UjNTg7IzU4OyoqIzYwOyM0NTsqKlxuICAgICAgKjIuMS02KiAoKippZDogNSoqKVxuICAgIGFyZzogKDMsIDQpYFwiXV1cbiAgICAxIC0uLT58XCJmbG93XCJ8IDBcbiAgICBsaW5rU3R5bGUgMCBzdHJva2U6Z3JheSxjb2xvcjpncmF5O1xuICAgIDAgLS0+fFwiZGVmaW5lZC1ieSwgZmxvd1wifCAyXG4gICAgMCAtLT58XCJkZWZpbmVkLWJ5XCJ8IDFcbiAgICAyIC0tPnxcInJlYWRzLCBhcmdcInwgMVxuICAgIDIgLS0+fFwicmV0dXJucywgYXJnXCJ8IDBcbiAgICAyIC0uLT58XCJyZWFkcywgY2FsbHNcInwgYnVpbHQtaW46XzYwXy1cbiAgICBsaW5rU3R5bGUgNSBzdHJva2U6Z3JheTtcbiAgICAyIC0uLT58XCJmbG93XCJ8IDRcbiAgICBsaW5rU3R5bGUgNiBzdHJva2U6Z3JheSxjb2xvcjpncmF5O1xuICAgIDQgLS0+fFwicmVhZHNcInwgMFxuICAgIDQgLS4tPnxcImZsb3dcInwgM1xuICAgIGxpbmtTdHlsZSA4IHN0cm9rZTpncmF5LGNvbG9yOmdyYXk7XG4gICAgMyAtLT58XCJkZWZpbmVkLWJ5LCBmbG93XCJ8IDVcbiAgICAzIC0tPnxcImRlZmluZWQtYnlcInwgNFxuICAgIDUgLS0+fFwicmVhZHMsIGFyZ1wifCA0XG4gICAgNSAtLT58XCJyZXR1cm5zLCBhcmdcInwgM1xuICAgIDUgLS4tPnxcInJlYWRzLCBjYWxsc1wifCBidWlsdC1pbjpfNjBfLVxuICAgIGxpbmtTdHlsZSAxMyBzdHJva2U6Z3JheTsiLCJtZXJtYWlkIjoie1wiYXV0b1N5bmNcIjp0cnVlfSJ9)

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"dataflow":{".meta":{},"graph":{"rootVertices":[1,0,2,4,3,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[4,{"tag":"use","id":4}],[3,{"tag":"vdef","id":3,"source":[4]}],[5,{"tag":"fcall","id":5,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:assign"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[4,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[4,[[0,{"types":1}],[3,{"types":4096}]]],[5,[[4,{"types":65}],[3,{"types":72}],["built-in:<-",{"types":5}]]],[3,[[5,{"types":4098}],[4,{"types":2}]]]],"_unknownSideEffects":[]}},".meta":{}}
```

</details>

</details>

<h4 id="Without_32_the_32_environments">Without the environments</h4>

`environments: false` leaves out the environments that function definitions carry, which keeps the answer short.

```r
f <- function(x) x
```

```json
[ { "type": "dataflow",   "environments": false } ]
```

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **dataflow** (22 ms)\
&nbsp;&nbsp;&nbsp;╰ [Dataflow Graph](https://mermaid.live/view#base64:eyJjb2RlIjoiZmxvd2NoYXJ0IFREXG4gICAgNVtcImAqIzkxO1JGdW5jdGlvbkRlZmluaXRpb24jOTM7KiAqKmZ1bmN0aW9uKipcbiAgICAgICoxLjYtMTgqICgqKmlkOiA1KiopYFwiXVxuXG5zdWJncmFwaCBcImZsb3ctNVwiIFtmdW5jdGlvbiA1XVxuICAgIDFbXCJgKiM5MTtSU3ltYm9sIzkzOyogKip4KipcbiAgICAgICoxLjE1KiAoKippZDogMSoqLCB2OiApYFwiXVxuICAgIDMoW1wiYCojOTE7UlN5bWJvbCM5MzsqICoqeCoqXG4gICAgICAqMS4xOCogKCoqaWQ6IDMqKilgXCJdKVxuZW5kXG4gICAgMFtcImAqIzkxO1JTeW1ib2wjOTM7KiAqKmYqKlxuICAgICAgKjEuMSogKCoqaWQ6IDAqKiwgdjogNSlgXCJdXG4gICAgNltbXCJgKiM5MTtSQmluYXJ5T3AjOTM7KiBiYXNlIzU4OyM1ODsqKiM2MDsjNDU7KipcbiAgICAgICoxLjEtMTgqICgqKmlkOiA2KiopXG4gICAgYXJnOiAoMCwgNSlgXCJdXVxuICAgIGJ1aWx0LWluOl82MF8tW1wiYEJ1aWx0LUluOlxuIzYwOyM0NTtgXCJdXG4gICAgc3R5bGUgYnVpbHQtaW46XzYwXy0gc3Ryb2tlOmdyYXksZmlsbDpncmF5LHN0cm9rZS13aWR0aDoycHgsb3BhY2l0eTouODtcbiAgICAxIC0uLT58XCJmbG93XCJ8IDNcbiAgICBsaW5rU3R5bGUgMCBzdHJva2U6Z3JheSxjb2xvcjpncmF5O1xuICAgIDMgLS0+fFwicmVhZHNcInwgMVxuNSAtLi18ZnVuY3Rpb258IGZsb3ctNVxuXG4gICAgNSAtLi0+fFwiZmxvd1wifCAwXG4gICAgbGlua1N0eWxlIDMgc3Ryb2tlOmdyYXksY29sb3I6Z3JheTtcbiAgICAwIC0tPnxcImRlZmluZWQtYnksIGZsb3dcInwgNlxuICAgIDAgLS0+fFwiZGVmaW5lZC1ieVwifCA1XG4gICAgNiAtLT58XCJyZWFkcywgYXJnXCJ8IDVcbiAgICA2IC0tPnxcInJldHVybnMsIGFyZ1wifCAwXG4gICAgNiAtLi0+fFwicmVhZHMsIGNhbGxzXCJ8IGJ1aWx0LWluOl82MF8tXG4gICAgbGlua1N0eWxlIDggc3Ryb2tlOmdyYXk7IiwibWVybWFpZCI6IntcImF1dG9TeW5jXCI6dHJ1ZX0ifQ==)

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"dataflow":{".meta":{},"graph":{"rootVertices":[5,0,6],"vertexInformation":[[1,{"tag":"vdef","id":1,"source":[]}],[3,{"tag":"use","id":3}],[5,{"tag":"fdef","id":5,"params":{"1":true},"subflow":{"unknownReferences":[],"in":[],"out":[],"entryPoint":3,"cfgEntry":1,"graph":[1,3],"hooks":[]},"exitPoints":[{"type":0,"nodeId":3}]}],[0,{"tag":"vdef","id":0,"source":[5]}],[6,{"tag":"fcall","id":6,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":5,"type":32}],"origin":["builtin:assign"]}]],"edgeInformation":[[3,[[1,{"types":1}]]],[1,[[3,{"types":4096}]]],[6,[[5,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}]]],[5,[[0,{"types":4096}]]],[0,[[6,{"types":4098}],[5,{"types":2}]]]],"_unknownSideEffects":[]}},".meta":{}}
```

</details>

</details>

<details>

<summary style="color:gray">Implementation Details</summary>

The Dataflow Query is executed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/dataflow-query/dataflow-query-format.ts#L11"><code><span title="Executes the given dataflow queries.">executeDataflowQuery</span></code></a>.

</details>