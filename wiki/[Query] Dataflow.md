_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-12-24, 12:37:59 UTC (v2.17.23), do not edit directly._
<h2 id="Dataflow Query">Dataflow Query&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Query-API">overview</a>]</sup></h2>

Returns the dataflow graph of the given code.\
_This query is requested with the type `dataflow`._

This query returns the [dataflow graph](https://github.com/flowr-analysis/flowr/wiki/Dataflow-Graph) flowR builds for the code, to work on it yourself,
for example to visualize it or to run an analysis flowR has no query for.
`graph` holds the vertices (definitions, uses, calls, function definitions, values) and the edges between them, as explained on the
[dataflow graph](https://github.com/flowr-analysis/flowr/wiki/Dataflow-Graph) page. Serialized, it is the graph's JSON form, which <a href="https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/graph/graph.ts#L164"><code><span title="The dataflow graph holds the dataflow information found within the given AST: directed edges ( EdgeType ) are hoisted into a flat adjacency list, while vertices ( DataflowGraphVertexArgument ) nest hierarchically (a function-definition vertex contains its subgraph's node ids).">DataflowGraph</span></code></a>'s `fromJson` reads back.
If you only want to look at the graph, `simplified` gives a smaller view, and `environments: false` drops the environments, which make up most of the answer.

#### A simplified view

The graph quickly grows too large to read. With `simplified`, the result also has a `simplifiedGraph` of the same form, keeping only what is usually interesting when looking at it by hand:

* only vertices tagged as a use, a variable definition, a function definition, or a function call (value vertices are dropped),
* without the environment captured at each vertex (control dependencies are kept),
* and without the vertices for plain operators and keywords (`<-`, `=`, `+`, `|>`, `if`, `function`, ...).

Edges survive only if both of their endpoints do. This is a presentation aid, not a semantic one: the simplified graph is not a sound basis for slicing.

#### Clusters

With `clusters`, the result also has the connected parts of the graph, following edges in both directions.
Code in different clusters does not exchange data, so a script made of several clusters does several unrelated things, which you may want to split up
(or which may hint at a variable used before it is defined).
The code `x <- 1; x` forms one cluster, as the `x` read is the one defined, while `x <- 1; y` forms two, as `y` has nothing to do with `x`.
		
<h3 id="Options">Options</h3>

Besides its `type`, the query takes:

| Option | Type | Required | Description |
|---|---|---|---|
| `environments` | boolean | no | Whether to include the environments of the vertices and function definitions (default: true). They make up most of the answer, so leave them out if only the graph itself is of interest. |
| `simplified` | boolean | no | Also return the graph reduced to definitions, uses, and calls, which is easier to read (default: false). |
| `clusters` | boolean | no | Also return the connected parts of the graph (default: false). |

<h3 id="Aliases">Aliases</h3>

The following query types are no queries of their own. Each runs this query with the settings shown and reports only the part they ask for:

| Alias | Only another name for |
|---|---|
| `dataflow-lens` | [Dataflow Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Dataflow): `{"type":"dataflow","simplified":true}` |
| `dataflow-cluster` | [Dataflow Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Dataflow): `{"type":"dataflow","clusters":true}` |

<h3 id="Result">Result</h3>

The query answers with <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/dataflow-query/dataflow-query-format.ts#L42"><code>DataflowQueryResult</code></a>:

| Field | Type | Meaning |
|---|---|---|
| `DataflowQueryResult.graph` | `DataflowGraph` | Please be aware that this is the graph in its JSON representation, use <code>DataflowGraph#fromJson</code> if the result is serialized |
| `DataflowQueryResult.simplifiedGraph?` | `DataflowGraph` | The graph reduced to definitions, uses, and calls, if the query asked for it |
| `DataflowQueryResult.clusters?` | `DataflowGraphClusters` | All clusters of the graph, if the query asked for them |
| `DataflowGraphClusters` | `DataflowGraphCluster[]` |  |
| `DataflowGraphCluster.startNode` | `NodeId` | The node which started the cluster, as this is theoretically picked random, there are just two guarantees you can rely on:  1. The node is part of the `members` as well 2. At one point during the clustering, the node wsa considered as a starting point  In general, this is more of a debugging aid/representative of the cluster. |
| `DataflowGraphCluster.members` | `NodeId[]` | All nodes that are part of this cluster |
| `DataflowGraphCluster.hasUnknownSideEffects` | `boolean` | If the cluster contains unknown side effects |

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

Query: **dataflow** (22 ms)\
&nbsp;&nbsp;&nbsp;╰ [Dataflow Graph](https://mermaid.live/view#base64:eyJjb2RlIjoiZmxvd2NoYXJ0IFREXG4gICAgMXt7XCJgKiM5MTtSTnVtYmVyIzkzOyogKioxKipcbiAgICAgICoxLjYqICgqKmlkOiAxKiopYFwifX1cbiAgICAwW1wiYCojOTE7UlN5bWJvbCM5MzsqICoqeCoqXG4gICAgICAqMS4xKiAoKippZDogMCoqLCB2OiAxKWBcIl1cbiAgICAyW1tcImAqIzkxO1JCaW5hcnlPcCM5MzsqIGJhc2UjNTg7IzU4OyoqIzYwOyM0NTsqKlxuICAgICAgKjEuMS02KiAoKippZDogMioqKVxuICAgIGFyZzogKDAsIDEpYFwiXV1cbiAgICBidWlsdC1pbjpfNjBfLVtcImBCdWlsdC1JbjpcbiM2MDsjNDU7YFwiXVxuICAgIHN0eWxlIGJ1aWx0LWluOl82MF8tIHN0cm9rZTpncmF5LGZpbGw6Z3JheSxzdHJva2Utd2lkdGg6MnB4LG9wYWNpdHk6Ljg7XG4gICAgNChbXCJgKiM5MTtSU3ltYm9sIzkzOyogKip4KipcbiAgICAgICoyLjYqICgqKmlkOiA0KiopYFwiXSlcbiAgICAzW1wiYCojOTE7UlN5bWJvbCM5MzsqICoqeSoqXG4gICAgICAqMi4xKiAoKippZDogMyoqLCB2OiA0KWBcIl1cbiAgICA1W1tcImAqIzkxO1JCaW5hcnlPcCM5MzsqIGJhc2UjNTg7IzU4OyoqIzYwOyM0NTsqKlxuICAgICAgKjIuMS02KiAoKippZDogNSoqKVxuICAgIGFyZzogKDMsIDQpYFwiXV1cbiAgICAxIC0uLT58XCJmbG93XCJ8IDBcbiAgICBsaW5rU3R5bGUgMCBzdHJva2U6Z3JheSxjb2xvcjpncmF5O1xuICAgIDAgLS0+fFwiZGVmaW5lZC1ieSwgZmxvd1wifCAyXG4gICAgMCAtLT58XCJkZWZpbmVkLWJ5XCJ8IDFcbiAgICAyIC0tPnxcInJlYWRzLCBhcmdcInwgMVxuICAgIDIgLS0+fFwicmV0dXJucywgYXJnXCJ8IDBcbiAgICAyIC0uLT58XCJyZWFkcywgY2FsbHNcInwgYnVpbHQtaW46XzYwXy1cbiAgICBsaW5rU3R5bGUgNSBzdHJva2U6Z3JheTtcbiAgICAyIC0uLT58XCJmbG93XCJ8IDRcbiAgICBsaW5rU3R5bGUgNiBzdHJva2U6Z3JheSxjb2xvcjpncmF5O1xuICAgIDQgLS0+fFwicmVhZHNcInwgMFxuICAgIDQgLS4tPnxcImZsb3dcInwgM1xuICAgIGxpbmtTdHlsZSA4IHN0cm9rZTpncmF5LGNvbG9yOmdyYXk7XG4gICAgMyAtLT58XCJkZWZpbmVkLWJ5LCBmbG93XCJ8IDVcbiAgICAzIC0tPnxcImRlZmluZWQtYnlcInwgNFxuICAgIDUgLS0+fFwicmVhZHMsIGFyZ1wifCA0XG4gICAgNSAtLT58XCJyZXR1cm5zLCBhcmdcInwgM1xuICAgIDUgLS4tPnxcInJlYWRzLCBjYWxsc1wifCBidWlsdC1pbjpfNjBfLVxuICAgIGxpbmtTdHlsZSAxMyBzdHJva2U6Z3JheTsiLCJtZXJtYWlkIjoie1wiYXV0b1N5bmNcIjp0cnVlfSJ9)

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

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

Query: **dataflow** (65 ms)\
&nbsp;&nbsp;&nbsp;╰ [Dataflow Graph](https://mermaid.live/view#base64:eyJjb2RlIjoiZmxvd2NoYXJ0IFREXG4gICAgNVtcImAqIzkxO1JGdW5jdGlvbkRlZmluaXRpb24jOTM7KiAqKmZ1bmN0aW9uKipcbiAgICAgICoxLjYtMTgqICgqKmlkOiA1KiopYFwiXVxuXG5zdWJncmFwaCBcImZsb3ctNVwiIFtmdW5jdGlvbiA1XVxuICAgIDFbXCJgKiM5MTtSU3ltYm9sIzkzOyogKip4KipcbiAgICAgICoxLjE1KiAoKippZDogMSoqLCB2OiApYFwiXVxuICAgIDMoW1wiYCojOTE7UlN5bWJvbCM5MzsqICoqeCoqXG4gICAgICAqMS4xOCogKCoqaWQ6IDMqKilgXCJdKVxuZW5kXG4gICAgMFtcImAqIzkxO1JTeW1ib2wjOTM7KiAqKmYqKlxuICAgICAgKjEuMSogKCoqaWQ6IDAqKiwgdjogNSlgXCJdXG4gICAgNltbXCJgKiM5MTtSQmluYXJ5T3AjOTM7KiBiYXNlIzU4OyM1ODsqKiM2MDsjNDU7KipcbiAgICAgICoxLjEtMTgqICgqKmlkOiA2KiopXG4gICAgYXJnOiAoMCwgNSlgXCJdXVxuICAgIGJ1aWx0LWluOl82MF8tW1wiYEJ1aWx0LUluOlxuIzYwOyM0NTtgXCJdXG4gICAgc3R5bGUgYnVpbHQtaW46XzYwXy0gc3Ryb2tlOmdyYXksZmlsbDpncmF5LHN0cm9rZS13aWR0aDoycHgsb3BhY2l0eTouODtcbiAgICAxIC0uLT58XCJmbG93XCJ8IDNcbiAgICBsaW5rU3R5bGUgMCBzdHJva2U6Z3JheSxjb2xvcjpncmF5O1xuICAgIDMgLS0+fFwicmVhZHNcInwgMVxuNSAtLi18ZnVuY3Rpb258IGZsb3ctNVxuXG4gICAgNSAtLi0+fFwiZmxvd1wifCAwXG4gICAgbGlua1N0eWxlIDMgc3Ryb2tlOmdyYXksY29sb3I6Z3JheTtcbiAgICAwIC0tPnxcImRlZmluZWQtYnksIGZsb3dcInwgNlxuICAgIDAgLS0+fFwiZGVmaW5lZC1ieVwifCA1XG4gICAgNiAtLT58XCJyZWFkcywgYXJnXCJ8IDVcbiAgICA2IC0tPnxcInJldHVybnMsIGFyZ1wifCAwXG4gICAgNiAtLi0+fFwicmVhZHMsIGNhbGxzXCJ8IGJ1aWx0LWluOl82MF8tXG4gICAgbGlua1N0eWxlIDggc3Ryb2tlOmdyYXk7IiwibWVybWFpZCI6IntcImF1dG9TeW5jXCI6dHJ1ZX0ifQ==)

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

```json
{"dataflow":{".meta":{},"graph":{"rootVertices":[5,0,6],"vertexInformation":[[1,{"tag":"vdef","id":1,"source":[]}],[3,{"tag":"use","id":3}],[5,{"tag":"fdef","id":5,"params":{"1":true},"subflow":{"unknownReferences":[],"in":[],"out":[],"entryPoint":3,"cfgEntry":1,"graph":[1,3],"hooks":[]},"exitPoints":[{"type":0,"nodeId":3}],"handsBack":1}],[0,{"tag":"vdef","id":0,"source":[5]}],[6,{"tag":"fcall","id":6,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":5,"type":32}],"origin":["builtin:assign"]}]],"edgeInformation":[[3,[[1,{"types":1}]]],[1,[[3,{"types":4096}]]],[6,[[5,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}]]],[5,[[0,{"types":4096}]]],[0,[[6,{"types":4098}],[5,{"types":2}]]]],"_unknownSideEffects":[]}},".meta":{}}
```

</details>

</details>

<h4 id="A_32_simplified_32_view">A simplified view</h4>

With `simplified`, the answer also holds a graph without the syntax, like `<-` and `+`. Named functions like `sqrt` are kept.

```r
x <- 1 + 2
y <- sqrt(x)
```

```json
[ { "type": "dataflow",   "simplified": true } ]
```

 <details> <summary style="color:gray">Show Results</summary>

Query: **dataflow** (19 ms)\
&nbsp;&nbsp;&nbsp;╰ [Dataflow Graph](https://mermaid.live/view#base64:eyJjb2RlIjoiZmxvd2NoYXJ0IFREXG4gICAgMXt7XCJgKiM5MTtSTnVtYmVyIzkzOyogKioxKipcbiAgICAgICoxLjYqICgqKmlkOiAxKiopYFwifX1cbiAgICAye3tcImAqIzkxO1JOdW1iZXIjOTM7KiAqKjIqKlxuICAgICAgKjEuMTAqICgqKmlkOiAyKiopYFwifX1cbiAgICAzW1tcImAqIzkxO1JCaW5hcnlPcCM5MzsqIGJhc2UjNTg7IzU4OyoqIzQzOyoqXG4gICAgICAqMS42LTEwKiAoKippZDogMyoqKVxuICAgIGFyZzogKDEsIDIpYFwiXV1cbiAgICBidWlsdC1pbjpfNDNfW1wiYEJ1aWx0LUluOlxuIzQzO2BcIl1cbiAgICBzdHlsZSBidWlsdC1pbjpfNDNfIHN0cm9rZTpncmF5LGZpbGw6Z3JheSxzdHJva2Utd2lkdGg6MnB4LG9wYWNpdHk6Ljg7XG4gICAgMFtcImAqIzkxO1JTeW1ib2wjOTM7KiAqKngqKlxuICAgICAgKjEuMSogKCoqaWQ6IDAqKiwgdjogMylgXCJdXG4gICAgNFtbXCJgKiM5MTtSQmluYXJ5T3AjOTM7KiBiYXNlIzU4OyM1ODsqKiM2MDsjNDU7KipcbiAgICAgICoxLjEtMTAqICgqKmlkOiA0KiopXG4gICAgYXJnOiAoMCwgMylgXCJdXVxuICAgIGJ1aWx0LWluOl82MF8tW1wiYEJ1aWx0LUluOlxuIzYwOyM0NTtgXCJdXG4gICAgc3R5bGUgYnVpbHQtaW46XzYwXy0gc3Ryb2tlOmdyYXksZmlsbDpncmF5LHN0cm9rZS13aWR0aDoycHgsb3BhY2l0eTouODtcbiAgICA3KFtcImAqIzkxO1JTeW1ib2wjOTM7KiAqKngqKlxuICAgICAgKjIuMTEqICgqKmlkOiA3KiopYFwiXSlcbiAgICA5W1tcImAqIzkxO1JGdW5jdGlvbkNhbGwjOTM7KiBiYXNlIzU4OyM1ODsqKnNxcnQqKlxuICAgICAgKjIuNi0xMiogKCoqaWQ6IDkqKilcbiAgICBhcmc6ICg3KWBcIl1dXG4gICAgYnVpbHQtaW46c3FydFtcImBCdWlsdC1JbjpcbnNxcnRgXCJdXG4gICAgc3R5bGUgYnVpbHQtaW46c3FydCBzdHJva2U6Z3JheSxmaWxsOmdyYXksc3Ryb2tlLXdpZHRoOjJweCxvcGFjaXR5Oi44O1xuICAgIDVbXCJgKiM5MTtSU3ltYm9sIzkzOyogKip5KipcbiAgICAgICoyLjEqICgqKmlkOiA1KiosIHY6IDkpYFwiXVxuICAgIDEwW1tcImAqIzkxO1JCaW5hcnlPcCM5MzsqIGJhc2UjNTg7IzU4OyoqIzYwOyM0NTsqKlxuICAgICAgKjIuMS0xMiogKCoqaWQ6IDEwKiopXG4gICAgYXJnOiAoNSwgOSlgXCJdXVxuICAgIDEgLS4tPnxcImZsb3dcInwgMlxuICAgIGxpbmtTdHlsZSAwIHN0cm9rZTpncmF5LGNvbG9yOmdyYXk7XG4gICAgMiAtLi0+fFwiZmxvd1wifCAzXG4gICAgbGlua1N0eWxlIDEgc3Ryb2tlOmdyYXksY29sb3I6Z3JheTtcbiAgICAzIC0tPnxcInJlYWRzLCBhcmdcInwgMVxuICAgIDMgLS0+fFwicmVhZHMsIGFyZ1wifCAyXG4gICAgMyAtLi0+fFwiZmxvd1wifCAwXG4gICAgbGlua1N0eWxlIDQgc3Ryb2tlOmdyYXksY29sb3I6Z3JheTtcbiAgICAzIC0uLT58XCJyZWFkcywgY2FsbHNcInwgYnVpbHQtaW46XzQzX1xuICAgIGxpbmtTdHlsZSA1IHN0cm9rZTpncmF5O1xuICAgIDAgLS0+fFwiZGVmaW5lZC1ieSwgZmxvd1wifCA0XG4gICAgMCAtLT58XCJkZWZpbmVkLWJ5XCJ8IDNcbiAgICA0IC0tPnxcInJlYWRzLCBhcmdcInwgM1xuICAgIDQgLS0+fFwicmV0dXJucywgYXJnXCJ8IDBcbiAgICA0IC0uLT58XCJyZWFkcywgY2FsbHNcInwgYnVpbHQtaW46XzYwXy1cbiAgICBsaW5rU3R5bGUgMTAgc3Ryb2tlOmdyYXk7XG4gICAgNCAtLi0+fFwiZmxvd1wifCA3XG4gICAgbGlua1N0eWxlIDExIHN0cm9rZTpncmF5LGNvbG9yOmdyYXk7XG4gICAgNyAtLT58XCJyZWFkc1wifCAwXG4gICAgNyAtLi0+fFwiZmxvd1wifCA5XG4gICAgbGlua1N0eWxlIDEzIHN0cm9rZTpncmF5LGNvbG9yOmdyYXk7XG4gICAgOSAtLT58XCJyZWFkcywgYXJnXCJ8IDdcbiAgICA5IC0uLT58XCJmbG93XCJ8IDVcbiAgICBsaW5rU3R5bGUgMTUgc3Ryb2tlOmdyYXksY29sb3I6Z3JheTtcbiAgICA5IC0uLT58XCJyZWFkcywgY2FsbHNcInwgYnVpbHQtaW46c3FydFxuICAgIGxpbmtTdHlsZSAxNiBzdHJva2U6Z3JheTtcbiAgICA1IC0tPnxcImRlZmluZWQtYnksIGZsb3dcInwgMTBcbiAgICA1IC0tPnxcImRlZmluZWQtYnlcInwgOVxuICAgIDEwIC0tPnxcInJlYWRzLCBhcmdcInwgOVxuICAgIDEwIC0tPnxcInJldHVybnMsIGFyZ1wifCA1XG4gICAgMTAgLS4tPnxcInJlYWRzLCBjYWxsc1wifCBidWlsdC1pbjpfNjBfLVxuICAgIGxpbmtTdHlsZSAyMSBzdHJva2U6Z3JheTsiLCJtZXJtYWlkIjoie1wiYXV0b1N5bmNcIjp0cnVlfSJ9)\
&nbsp;&nbsp;&nbsp;╰ [Simplified Graph](https://mermaid.live/view#base64:eyJjb2RlIjoiZmxvd2NoYXJ0IFREXG4gICAgMFtcImAqKngqKiAoTC4gMSlcbipSU3ltYm9sKmBcIl1cbiAgICUlIE5vIGVkZ2VzIGZvdW5kIGZvciAwXG4gICAgNyhbXCJgKip4KiogKEwuIDIpXG4qUlN5bWJvbCpgXCJdKVxuICAgIDlbW1wiYGJhc2UjNTg7IzU4Oyoqc3FydCoqIChMLiAyKVxuKlJGdW5jdGlvbkNhbGwqYFwiXV1cbiAgICA1W1wiYCoqeSoqIChMLiAyKVxuKlJTeW1ib2wqYFwiXVxuICAgIDcgLS0+fFwicmVhZHNcInwgMFxuICAgIDkgLS0+fFwicmVhZHMsIGFyZ1wifCA3XG4gICAgNSAtLT58XCJkZWZpbmVkLWJ5XCJ8IDkiLCJtZXJtYWlkIjoie1wiYXV0b1N5bmNcIjp0cnVlfSJ9)

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

```json
{"dataflow":{".meta":{},"graph":{"rootVertices":[1,2,3,0,4,7,9,5,10],"vertexInformation":[[1,{"tag":"value","id":1}],[2,{"tag":"value","id":2}],[3,{"tag":"fcall","id":3,"name":"+","onlyBuiltin":true,"args":[{"nodeId":1,"type":32},{"nodeId":2,"type":32}],"origin":["builtin:d"]}],[0,{"tag":"vdef","id":0,"source":[3]}],[4,{"tag":"fcall","id":4,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":3,"type":32}],"origin":["builtin:assign"]}],[7,{"tag":"use","id":7}],[9,{"tag":"fcall","id":9,"name":"sqrt","onlyBuiltin":true,"args":[{"nodeId":7,"type":32}],"origin":["builtin:d"]}],[5,{"tag":"vdef","id":5,"source":[9]}],[10,{"tag":"fcall","id":10,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":5,"type":32},{"nodeId":9,"type":32}],"origin":["builtin:assign"]}]],"edgeInformation":[[3,[[1,{"types":65}],[2,{"types":65}],[0,{"types":4096}],["built-in:+",{"types":5}]]],[1,[[2,{"types":4096}]]],[2,[[3,{"types":4096}]]],[4,[[3,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[7,{"types":4096}]]],[0,[[4,{"types":4098}],[3,{"types":2}]]],[9,[[7,{"types":65}],[5,{"types":4096}],["built-in:sqrt",{"types":5}]]],[7,[[0,{"types":1}],[9,{"types":4096}]]],[10,[[9,{"types":65}],[5,{"types":72}],["built-in:<-",{"types":5}]]],[5,[[10,{"types":4098}],[9,{"types":2}]]]],"_unknownSideEffects":[]},"simplifiedGraph":{"rootVertices":[0,7,9,5],"vertexInformation":[[0,{"tag":"vdef","id":0,"source":[3]}],[7,{"tag":"use","id":7}],[9,{"tag":"fcall","id":9,"name":"sqrt","onlyBuiltin":true,"args":[{"nodeId":7,"type":32}],"origin":["builtin:d"]}],[5,{"tag":"vdef","id":5,"source":[9]}]],"edgeInformation":[[9,[[7,{"types":65}],[5,{"types":4096}]]],[7,[[0,{"types":1}],[9,{"types":4096}]]],[5,[[9,{"types":2}]]]],"_unknownSideEffects":[]}},".meta":{}}
```

</details>

</details>

<h4 id="Clusters_32_of_32_independent_32_statements">Clusters of independent statements</h4>

With `clusters`, the vertices that dataflow connects are grouped. Here `a` and its `print` form one cluster, and the unused `b` a second one.

```r
a <- 1
b <- 2
print(a)
```

```json
[ { "type": "dataflow",   "clusters": true } ]
```

 <details> <summary style="color:gray">Show Results</summary>

Query: **dataflow** (18 ms)\
&nbsp;&nbsp;&nbsp;╰ [Dataflow Graph](https://mermaid.live/view#base64:eyJjb2RlIjoiZmxvd2NoYXJ0IFREXG4gICAgMXt7XCJgKiM5MTtSTnVtYmVyIzkzOyogKioxKipcbiAgICAgICoxLjYqICgqKmlkOiAxKiopYFwifX1cbiAgICAwW1wiYCojOTE7UlN5bWJvbCM5MzsqICoqYSoqXG4gICAgICAqMS4xKiAoKippZDogMCoqLCB2OiAxKWBcIl1cbiAgICAyW1tcImAqIzkxO1JCaW5hcnlPcCM5MzsqIGJhc2UjNTg7IzU4OyoqIzYwOyM0NTsqKlxuICAgICAgKjEuMS02KiAoKippZDogMioqKVxuICAgIGFyZzogKDAsIDEpYFwiXV1cbiAgICBidWlsdC1pbjpfNjBfLVtcImBCdWlsdC1JbjpcbiM2MDsjNDU7YFwiXVxuICAgIHN0eWxlIGJ1aWx0LWluOl82MF8tIHN0cm9rZTpncmF5LGZpbGw6Z3JheSxzdHJva2Utd2lkdGg6MnB4LG9wYWNpdHk6Ljg7XG4gICAgNHt7XCJgKiM5MTtSTnVtYmVyIzkzOyogKioyKipcbiAgICAgICoyLjYqICgqKmlkOiA0KiopYFwifX1cbiAgICAzW1wiYCojOTE7UlN5bWJvbCM5MzsqICoqYioqXG4gICAgICAqMi4xKiAoKippZDogMyoqLCB2OiA0KWBcIl1cbiAgICA1W1tcImAqIzkxO1JCaW5hcnlPcCM5MzsqIGJhc2UjNTg7IzU4OyoqIzYwOyM0NTsqKlxuICAgICAgKjIuMS02KiAoKippZDogNSoqKVxuICAgIGFyZzogKDMsIDQpYFwiXV1cbiAgICA3KFtcImAqIzkxO1JTeW1ib2wjOTM7KiAqKmEqKlxuICAgICAgKjMuNyogKCoqaWQ6IDcqKilgXCJdKVxuICAgIDlbW1wiYCojOTE7UkZ1bmN0aW9uQ2FsbCM5MzsqIGJhc2UjNTg7IzU4OyoqcHJpbnQqKlxuICAgICAgKjMuMS04KiAoKippZDogOSoqKVxuICAgIGFyZzogKDcpYFwiXV1cbiAgICBidWlsdC1pbjpwcmludFtcImBCdWlsdC1JbjpcbnByaW50YFwiXVxuICAgIHN0eWxlIGJ1aWx0LWluOnByaW50IHN0cm9rZTpncmF5LGZpbGw6Z3JheSxzdHJva2Utd2lkdGg6MnB4LG9wYWNpdHk6Ljg7XG4gICAgMSAtLi0+fFwiZmxvd1wifCAwXG4gICAgbGlua1N0eWxlIDAgc3Ryb2tlOmdyYXksY29sb3I6Z3JheTtcbiAgICAwIC0tPnxcImRlZmluZWQtYnksIGZsb3dcInwgMlxuICAgIDAgLS0+fFwiZGVmaW5lZC1ieVwifCAxXG4gICAgMiAtLT58XCJyZWFkcywgYXJnXCJ8IDFcbiAgICAyIC0tPnxcInJldHVybnMsIGFyZ1wifCAwXG4gICAgMiAtLi0+fFwicmVhZHMsIGNhbGxzXCJ8IGJ1aWx0LWluOl82MF8tXG4gICAgbGlua1N0eWxlIDUgc3Ryb2tlOmdyYXk7XG4gICAgMiAtLi0+fFwiZmxvd1wifCA0XG4gICAgbGlua1N0eWxlIDYgc3Ryb2tlOmdyYXksY29sb3I6Z3JheTtcbiAgICA0IC0uLT58XCJmbG93XCJ8IDNcbiAgICBsaW5rU3R5bGUgNyBzdHJva2U6Z3JheSxjb2xvcjpncmF5O1xuICAgIDMgLS0+fFwiZGVmaW5lZC1ieSwgZmxvd1wifCA1XG4gICAgMyAtLT58XCJkZWZpbmVkLWJ5XCJ8IDRcbiAgICA1IC0tPnxcInJlYWRzLCBhcmdcInwgNFxuICAgIDUgLS0+fFwicmV0dXJucywgYXJnXCJ8IDNcbiAgICA1IC0uLT58XCJyZWFkcywgY2FsbHNcInwgYnVpbHQtaW46XzYwXy1cbiAgICBsaW5rU3R5bGUgMTIgc3Ryb2tlOmdyYXk7XG4gICAgNSAtLi0+fFwiZmxvd1wifCA3XG4gICAgbGlua1N0eWxlIDEzIHN0cm9rZTpncmF5LGNvbG9yOmdyYXk7XG4gICAgNyAtLT58XCJyZWFkc1wifCAwXG4gICAgNyAtLi0+fFwiZmxvd1wifCA5XG4gICAgbGlua1N0eWxlIDE1IHN0cm9rZTpncmF5LGNvbG9yOmdyYXk7XG4gICAgOSAtLT58XCJyZWFkcywgcmV0dXJucywgYXJnXCJ8IDdcbiAgICA5IC0uLT58XCJyZWFkcywgY2FsbHNcInwgYnVpbHQtaW46cHJpbnRcbiAgICBsaW5rU3R5bGUgMTcgc3Ryb2tlOmdyYXk7IiwibWVybWFpZCI6IntcImF1dG9TeW5jXCI6dHJ1ZX0ifQ==)\
&nbsp;&nbsp;&nbsp;╰ Found 2 clusters\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰  {9, 7, 0, 2, 1} ([marked](https://mermaid.live/view#base64:eyJjb2RlIjoiZmxvd2NoYXJ0IFREXG4gICAgMXt7XCJgKiM5MTtSTnVtYmVyIzkzOyogKioxKipcbiAgICAgICoxLjYqICgqKmlkOiAxKiopYFwifX1cbiAgICBzdHlsZSAxIHN0cm9rZTp0ZWFsLHN0cm9rZS13aWR0aDo3cHgsc3Ryb2tlLW9wYWNpdHk6Ljg7IFxuICAgIDBbXCJgKiM5MTtSU3ltYm9sIzkzOyogKiphKipcbiAgICAgICoxLjEqICgqKmlkOiAwKiosIHY6IDEpYFwiXVxuICAgIHN0eWxlIDAgc3Ryb2tlOnRlYWwsc3Ryb2tlLXdpZHRoOjdweCxzdHJva2Utb3BhY2l0eTouODsgXG4gICAgMltbXCJgKiM5MTtSQmluYXJ5T3AjOTM7KiBiYXNlIzU4OyM1ODsqKiM2MDsjNDU7KipcbiAgICAgICoxLjEtNiogKCoqaWQ6IDIqKilcbiAgICBhcmc6ICgwLCAxKWBcIl1dXG4gICAgc3R5bGUgMiBzdHJva2U6dGVhbCxzdHJva2Utd2lkdGg6N3B4LHN0cm9rZS1vcGFjaXR5Oi44OyBcbiAgICBidWlsdC1pbjpfNjBfLVtcImBCdWlsdC1JbjpcbiM2MDsjNDU7YFwiXVxuICAgIHN0eWxlIGJ1aWx0LWluOl82MF8tIHN0cm9rZTpncmF5LGZpbGw6Z3JheSxzdHJva2Utd2lkdGg6MnB4LG9wYWNpdHk6Ljg7XG4gICAgNHt7XCJgKiM5MTtSTnVtYmVyIzkzOyogKioyKipcbiAgICAgICoyLjYqICgqKmlkOiA0KiopYFwifX1cbiAgICAzW1wiYCojOTE7UlN5bWJvbCM5MzsqICoqYioqXG4gICAgICAqMi4xKiAoKippZDogMyoqLCB2OiA0KWBcIl1cbiAgICA1W1tcImAqIzkxO1JCaW5hcnlPcCM5MzsqIGJhc2UjNTg7IzU4OyoqIzYwOyM0NTsqKlxuICAgICAgKjIuMS02KiAoKippZDogNSoqKVxuICAgIGFyZzogKDMsIDQpYFwiXV1cbiAgICA3KFtcImAqIzkxO1JTeW1ib2wjOTM7KiAqKmEqKlxuICAgICAgKjMuNyogKCoqaWQ6IDcqKilgXCJdKVxuICAgIHN0eWxlIDcgc3Ryb2tlOnRlYWwsc3Ryb2tlLXdpZHRoOjdweCxzdHJva2Utb3BhY2l0eTouODsgXG4gICAgOVtbXCJgKiM5MTtSRnVuY3Rpb25DYWxsIzkzOyogYmFzZSM1ODsjNTg7KipwcmludCoqXG4gICAgICAqMy4xLTgqICgqKmlkOiA5KiopXG4gICAgYXJnOiAoNylgXCJdXVxuICAgIHN0eWxlIDkgc3Ryb2tlOnRlYWwsc3Ryb2tlLXdpZHRoOjdweCxzdHJva2Utb3BhY2l0eTouODsgXG4gICAgYnVpbHQtaW46cHJpbnRbXCJgQnVpbHQtSW46XG5wcmludGBcIl1cbiAgICBzdHlsZSBidWlsdC1pbjpwcmludCBzdHJva2U6Z3JheSxmaWxsOmdyYXksc3Ryb2tlLXdpZHRoOjJweCxvcGFjaXR5Oi44O1xuICAgIDEgLS4tPnxcImZsb3dcInwgMFxuICAgIGxpbmtTdHlsZSAwIHN0cm9rZTpncmF5LGNvbG9yOmdyYXk7XG4gICAgMCAtLT58XCJkZWZpbmVkLWJ5LCBmbG93XCJ8IDJcbiAgICAwIC0tPnxcImRlZmluZWQtYnlcInwgMVxuICAgIDIgLS0+fFwicmVhZHMsIGFyZ1wifCAxXG4gICAgMiAtLT58XCJyZXR1cm5zLCBhcmdcInwgMFxuICAgIDIgLS4tPnxcInJlYWRzLCBjYWxsc1wifCBidWlsdC1pbjpfNjBfLVxuICAgIGxpbmtTdHlsZSA1IHN0cm9rZTpncmF5O1xuICAgIDIgLS4tPnxcImZsb3dcInwgNFxuICAgIGxpbmtTdHlsZSA2IHN0cm9rZTpncmF5LGNvbG9yOmdyYXk7XG4gICAgNCAtLi0+fFwiZmxvd1wifCAzXG4gICAgbGlua1N0eWxlIDcgc3Ryb2tlOmdyYXksY29sb3I6Z3JheTtcbiAgICAzIC0tPnxcImRlZmluZWQtYnksIGZsb3dcInwgNVxuICAgIDMgLS0+fFwiZGVmaW5lZC1ieVwifCA0XG4gICAgNSAtLT58XCJyZWFkcywgYXJnXCJ8IDRcbiAgICA1IC0tPnxcInJldHVybnMsIGFyZ1wifCAzXG4gICAgNSAtLi0+fFwicmVhZHMsIGNhbGxzXCJ8IGJ1aWx0LWluOl82MF8tXG4gICAgbGlua1N0eWxlIDEyIHN0cm9rZTpncmF5O1xuICAgIDUgLS4tPnxcImZsb3dcInwgN1xuICAgIGxpbmtTdHlsZSAxMyBzdHJva2U6Z3JheSxjb2xvcjpncmF5O1xuICAgIDcgLS0+fFwicmVhZHNcInwgMFxuICAgIDcgLS4tPnxcImZsb3dcInwgOVxuICAgIGxpbmtTdHlsZSAxNSBzdHJva2U6Z3JheSxjb2xvcjpncmF5O1xuICAgIDkgLS0+fFwicmVhZHMsIHJldHVybnMsIGFyZ1wifCA3XG4gICAgOSAtLi0+fFwicmVhZHMsIGNhbGxzXCJ8IGJ1aWx0LWluOnByaW50XG4gICAgbGlua1N0eWxlIDE3IHN0cm9rZTpncmF5OyIsIm1lcm1haWQiOiJ7XCJhdXRvU3luY1wiOnRydWV9In0=))\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰  {5, 4, 3} ([marked](https://mermaid.live/view#base64:eyJjb2RlIjoiZmxvd2NoYXJ0IFREXG4gICAgMXt7XCJgKiM5MTtSTnVtYmVyIzkzOyogKioxKipcbiAgICAgICoxLjYqICgqKmlkOiAxKiopYFwifX1cbiAgICAwW1wiYCojOTE7UlN5bWJvbCM5MzsqICoqYSoqXG4gICAgICAqMS4xKiAoKippZDogMCoqLCB2OiAxKWBcIl1cbiAgICAyW1tcImAqIzkxO1JCaW5hcnlPcCM5MzsqIGJhc2UjNTg7IzU4OyoqIzYwOyM0NTsqKlxuICAgICAgKjEuMS02KiAoKippZDogMioqKVxuICAgIGFyZzogKDAsIDEpYFwiXV1cbiAgICBidWlsdC1pbjpfNjBfLVtcImBCdWlsdC1JbjpcbiM2MDsjNDU7YFwiXVxuICAgIHN0eWxlIGJ1aWx0LWluOl82MF8tIHN0cm9rZTpncmF5LGZpbGw6Z3JheSxzdHJva2Utd2lkdGg6MnB4LG9wYWNpdHk6Ljg7XG4gICAgNHt7XCJgKiM5MTtSTnVtYmVyIzkzOyogKioyKipcbiAgICAgICoyLjYqICgqKmlkOiA0KiopYFwifX1cbiAgICBzdHlsZSA0IHN0cm9rZTp0ZWFsLHN0cm9rZS13aWR0aDo3cHgsc3Ryb2tlLW9wYWNpdHk6Ljg7IFxuICAgIDNbXCJgKiM5MTtSU3ltYm9sIzkzOyogKipiKipcbiAgICAgICoyLjEqICgqKmlkOiAzKiosIHY6IDQpYFwiXVxuICAgIHN0eWxlIDMgc3Ryb2tlOnRlYWwsc3Ryb2tlLXdpZHRoOjdweCxzdHJva2Utb3BhY2l0eTouODsgXG4gICAgNVtbXCJgKiM5MTtSQmluYXJ5T3AjOTM7KiBiYXNlIzU4OyM1ODsqKiM2MDsjNDU7KipcbiAgICAgICoyLjEtNiogKCoqaWQ6IDUqKilcbiAgICBhcmc6ICgzLCA0KWBcIl1dXG4gICAgc3R5bGUgNSBzdHJva2U6dGVhbCxzdHJva2Utd2lkdGg6N3B4LHN0cm9rZS1vcGFjaXR5Oi44OyBcbiAgICA3KFtcImAqIzkxO1JTeW1ib2wjOTM7KiAqKmEqKlxuICAgICAgKjMuNyogKCoqaWQ6IDcqKilgXCJdKVxuICAgIDlbW1wiYCojOTE7UkZ1bmN0aW9uQ2FsbCM5MzsqIGJhc2UjNTg7IzU4OyoqcHJpbnQqKlxuICAgICAgKjMuMS04KiAoKippZDogOSoqKVxuICAgIGFyZzogKDcpYFwiXV1cbiAgICBidWlsdC1pbjpwcmludFtcImBCdWlsdC1JbjpcbnByaW50YFwiXVxuICAgIHN0eWxlIGJ1aWx0LWluOnByaW50IHN0cm9rZTpncmF5LGZpbGw6Z3JheSxzdHJva2Utd2lkdGg6MnB4LG9wYWNpdHk6Ljg7XG4gICAgMSAtLi0+fFwiZmxvd1wifCAwXG4gICAgbGlua1N0eWxlIDAgc3Ryb2tlOmdyYXksY29sb3I6Z3JheTtcbiAgICAwIC0tPnxcImRlZmluZWQtYnksIGZsb3dcInwgMlxuICAgIDAgLS0+fFwiZGVmaW5lZC1ieVwifCAxXG4gICAgMiAtLT58XCJyZWFkcywgYXJnXCJ8IDFcbiAgICAyIC0tPnxcInJldHVybnMsIGFyZ1wifCAwXG4gICAgMiAtLi0+fFwicmVhZHMsIGNhbGxzXCJ8IGJ1aWx0LWluOl82MF8tXG4gICAgbGlua1N0eWxlIDUgc3Ryb2tlOmdyYXk7XG4gICAgMiAtLi0+fFwiZmxvd1wifCA0XG4gICAgbGlua1N0eWxlIDYgc3Ryb2tlOmdyYXksY29sb3I6Z3JheTtcbiAgICA0IC0uLT58XCJmbG93XCJ8IDNcbiAgICBsaW5rU3R5bGUgNyBzdHJva2U6Z3JheSxjb2xvcjpncmF5O1xuICAgIDMgLS0+fFwiZGVmaW5lZC1ieSwgZmxvd1wifCA1XG4gICAgMyAtLT58XCJkZWZpbmVkLWJ5XCJ8IDRcbiAgICA1IC0tPnxcInJlYWRzLCBhcmdcInwgNFxuICAgIDUgLS0+fFwicmV0dXJucywgYXJnXCJ8IDNcbiAgICA1IC0uLT58XCJyZWFkcywgY2FsbHNcInwgYnVpbHQtaW46XzYwXy1cbiAgICBsaW5rU3R5bGUgMTIgc3Ryb2tlOmdyYXk7XG4gICAgNSAtLi0+fFwiZmxvd1wifCA3XG4gICAgbGlua1N0eWxlIDEzIHN0cm9rZTpncmF5LGNvbG9yOmdyYXk7XG4gICAgNyAtLT58XCJyZWFkc1wifCAwXG4gICAgNyAtLi0+fFwiZmxvd1wifCA5XG4gICAgbGlua1N0eWxlIDE1IHN0cm9rZTpncmF5LGNvbG9yOmdyYXk7XG4gICAgOSAtLT58XCJyZWFkcywgcmV0dXJucywgYXJnXCJ8IDdcbiAgICA5IC0uLT58XCJyZWFkcywgY2FsbHNcInwgYnVpbHQtaW46cHJpbnRcbiAgICBsaW5rU3R5bGUgMTcgc3Ryb2tlOmdyYXk7IiwibWVybWFpZCI6IntcImF1dG9TeW5jXCI6dHJ1ZX0ifQ==))

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

```json
{"dataflow":{".meta":{},"graph":{"rootVertices":[1,0,2,4,3,5,7,9],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[4,{"tag":"value","id":4}],[3,{"tag":"vdef","id":3,"source":[4]}],[5,{"tag":"fcall","id":5,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:assign"]}],[7,{"tag":"use","id":7}],[9,{"tag":"fcall","id":9,"name":"print","onlyBuiltin":true,"args":[{"nodeId":7,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[4,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[4,{"types":65}],[3,{"types":72}],["built-in:<-",{"types":5}],[7,{"types":4096}]]],[4,[[3,{"types":4096}]]],[3,[[5,{"types":4098}],[4,{"types":2}]]],[9,[[7,{"types":73}],["built-in:print",{"types":5}]]],[7,[[0,{"types":1}],[9,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[9,{"reads":["#option:digits","#option:width","#option:max.print","#option:digits.secs","#option:useFancyQuotes","#option:scipen","#option:OutDec","#option:*","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"clusters":[{"startNode":9,"members":[9,7,0,2,1],"hasUnknownSideEffects":false},{"startNode":5,"members":[5,4,3],"hasUnknownSideEffects":false}]},".meta":{}}
```

</details>

</details>

<details>

<summary style="color:gray">Implementation Details</summary>

The Dataflow Query is executed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/dataflow-query/dataflow-query-format.ts#L14"><code><span title="Executes the given dataflow queries.">executeDataflowQuery</span></code></a>.

</details>