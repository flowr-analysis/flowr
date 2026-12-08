_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-12-08, 11:22:21 UTC (v2.17.21), do not edit directly._
<h2 id="Dataflow Lens Query">Dataflow Lens Query&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Query-API">overview</a>]</sup></h2>

Returns a simplified view on the dataflow graph, reduced to definitions, uses, and calls.\
_This query is requested with the type `dataflow-lens`._

The [Dataflow Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Dataflow) hands you the complete dataflow graph, which is precise but quickly grows too large to read.
The dataflow lens returns a _reduced_ view of that same graph, keeping only what is usually interesting when looking at it by hand:

* only vertices tagged as a use, a variable definition, a function definition, or a function call (value vertices are dropped),
* without the environment captured at each vertex (control dependencies are kept),
* and without the vertices for plain operators and keywords (`<-`, `=`, `+`, `|>`, `if`, `function`, ...).

Edges survive only if both of their endpoints do. The result's `simplifiedGraph` has the same form as the graph of the [Dataflow Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Dataflow).

```r
f <- function(a) a + 1
x <- 1
y <- f(x)
print(y)
```

```json
[ { "type": "dataflow-lens" } ]
```

(This can be shortened to `@dataflow-lens` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

_Results (prettified and summarized):_

Query: **dataflow-lens** (13 ms)\
&nbsp;&nbsp;&nbsp;╰ [Simplified Graph](https://mermaid.live/view#base64:eyJjb2RlIjoiZmxvd2NoYXJ0IFREXG4gICAgMFtcImAqKmYqKiAoTC4gMSlcbipSU3ltYm9sKmBcIl1cbiAgICUlIE5vIGVkZ2VzIGZvdW5kIGZvciAwXG4gICAgOVtcImAqKngqKiAoTC4gMilcbipSU3ltYm9sKmBcIl1cbiAgICUlIE5vIGVkZ2VzIGZvdW5kIGZvciA5XG4gICAgMTQoW1wiYCoqeCoqIChMLiAzKVxuKlJTeW1ib2wqYFwiXSlcbiAgICAxNltbXCJgKipmKiogKEwuIDMpXG4qUkZ1bmN0aW9uQ2FsbCpgXCJdXVxuICAgIDEyW1wiYCoqeSoqIChMLiAzKVxuKlJTeW1ib2wqYFwiXVxuICAgIDE5KFtcImAqKnkqKiAoTC4gNClcbipSU3ltYm9sKmBcIl0pXG4gICAgMjFbW1wiYGJhc2UjNTg7IzU4OyoqcHJpbnQqKiAoTC4gNClcbipSRnVuY3Rpb25DYWxsKmBcIl1dXG4gICAgMTQgLS0+fFwicmVhZHNcInwgOVxuICAgIDE2IC0tPnxcInJlYWRzLCBhcmdcInwgMTRcbiAgICAxNiAtLT58XCJyZWFkc1wifCAwXG4gICAgMTIgLS0+fFwiZGVmaW5lZC1ieVwifCAxNlxuICAgIDE5IC0tPnxcInJlYWRzXCJ8IDEyXG4gICAgMjEgLS0+fFwicmVhZHMsIHJldHVybnMsIGFyZ1wifCAxOSIsIm1lcm1haWQiOiJ7XCJhdXRvU3luY1wiOnRydWV9In0=)

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

_As the code is pretty long, we inhibit pretty printing and syntax highlighting (JSON, hiding built-in):_

```text
{"dataflow-lens":{".meta":{},"simplifiedGraph":{"rootVertices":[0,9,14,16,12,19,21],"vertexInformation":[[0,{"tag":"vdef","id":0,"source":[7]}],[9,{"tag":"vdef","id":9,"source":[10]}],[14,{"tag":"use","id":14,"cds":[{"id":16,"when":true,"byPromise":true}]}],[16,{"tag":"fcall","id":16,"environment":{"current":{"id":1342,"parent":"<BuiltInEnvironment>","memory":[],"globalEnv":true},"level":0},"name":"f","onlyBuiltin":false,"args":[{"nodeId":14,"type":32}],"origin":["function"]}],[12,{"tag":"vdef","id":12,"source":[16]}],[19,{"tag":"use","id":19}],[21,{"tag":"fcall","id":21,"name":"print","onlyBuiltin":true,"args":[{"nodeId":19,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[14,[[9,{"types":1}],[16,{"types":4096}]]],[16,[[14,{"types":65}],[0,{"types":1}],[12,{"types":4096}]]],[12,[[16,{"types":2}]]],[21,[[19,{"types":73}]]],[19,[[12,{"types":1}],[21,{"types":4096}]]]],"_unknownSideEffects":[]}},".meta":{}}
```

</details>

> [!NOTE]
> This is a presentation aid, not a semantic one: the reduced graph is not a sound basis for slicing.
> Use the [Dataflow Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Dataflow) if you need the complete graph, or the [Dataflow Cluster Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Dataflow-Cluster) if you want the graph partitioned instead of shrunk.

<h3 id="Options">Options</h3>

The query takes no options besides its `type`.

<h3 id="Result">Result</h3>

The query answers with <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/dataflow-lens-query/dataflow-lens-query-format.ts#L47"><code>DataflowLensQueryResult</code></a>:

```mermaid
classDiagram
direction LR
class DataflowLensQueryResult{
    simplifiedGraph#58; DataflowGraph
}
click DataflowLensQueryResult href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/dataflow-lens-query/dataflow-lens-query-format.ts#L47" ""
```

<details><summary style="color:gray">What the fields mean</summary>

| Type | Field | Meaning |
|---|---|---|
| `DataflowLensQueryResult` | `simplifiedGraph` | This is the simplified dataflow graph |

</details>

<h3 id="Examples">Examples</h3>

<h4 id="Operators_32_hidden">Operators hidden</h4>

The lens hides the syntax, like `<-` and `+`, and keeps the variables and the values. Look for `x` and `y` in the simplified graph.

```r
x <- 1 + 2
y <- x
```

```json
[ { "type": "dataflow-lens" } ]
```

(This can be shortened to `@dataflow-lens` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **dataflow-lens** (11 ms)\
&nbsp;&nbsp;&nbsp;╰ [Simplified Graph](https://mermaid.live/view#base64:eyJjb2RlIjoiZmxvd2NoYXJ0IFREXG4gICAgMFtcImAqKngqKiAoTC4gMSlcbipSU3ltYm9sKmBcIl1cbiAgICUlIE5vIGVkZ2VzIGZvdW5kIGZvciAwXG4gICAgNihbXCJgKip4KiogKEwuIDIpXG4qUlN5bWJvbCpgXCJdKVxuICAgIDVbXCJgKip5KiogKEwuIDIpXG4qUlN5bWJvbCpgXCJdXG4gICAgNiAtLT58XCJyZWFkc1wifCAwXG4gICAgNSAtLT58XCJkZWZpbmVkLWJ5XCJ8IDYiLCJtZXJtYWlkIjoie1wiYXV0b1N5bmNcIjp0cnVlfSJ9)

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"dataflow-lens":{".meta":{},"simplifiedGraph":{"rootVertices":[0,6,5],"vertexInformation":[[0,{"tag":"vdef","id":0,"source":[3]}],[6,{"tag":"use","id":6}],[5,{"tag":"vdef","id":5,"source":[6]}]],"edgeInformation":[[6,[[0,{"types":1}],[5,{"types":4096}]]],[5,[[6,{"types":2}]]]],"_unknownSideEffects":[]}},".meta":{}}
```

</details>

</details>

<h4 id="Calls_32_kept">Calls kept</h4>

Named functions are kept, so the calls `sqrt` and `abs` still show up in the simplified graph.

```r
y <- sqrt(abs(-4))
```

```json
[ { "type": "dataflow-lens" } ]
```

(This can be shortened to `@dataflow-lens` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **dataflow-lens** (8 ms)\
&nbsp;&nbsp;&nbsp;╰ [Simplified Graph](https://mermaid.live/view#base64:eyJjb2RlIjoiZmxvd2NoYXJ0IFREXG4gICAgNltbXCJgYmFzZSM1ODsjNTg7KiphYnMqKiAoTC4gMSlcbipSRnVuY3Rpb25DYWxsKmBcIl1dXG4gICAgOFtbXCJgYmFzZSM1ODsjNTg7KipzcXJ0KiogKEwuIDEpXG4qUkZ1bmN0aW9uQ2FsbCpgXCJdXVxuICAgIDBbXCJgKip5KiogKEwuIDEpXG4qUlN5bWJvbCpgXCJdXG4gICAgOCAtLT58XCJyZWFkcywgYXJnXCJ8IDZcbiAgICAwIC0tPnxcImRlZmluZWQtYnlcInwgOCIsIm1lcm1haWQiOiJ7XCJhdXRvU3luY1wiOnRydWV9In0=)

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"dataflow-lens":{".meta":{},"simplifiedGraph":{"rootVertices":[6,8,0],"vertexInformation":[[6,{"tag":"fcall","id":6,"name":"abs","onlyBuiltin":true,"args":[{"nodeId":4,"type":32}],"origin":["builtin:d"]}],[8,{"tag":"fcall","id":8,"name":"sqrt","onlyBuiltin":true,"args":[{"nodeId":6,"type":32}],"origin":["builtin:d"]}],[0,{"tag":"vdef","id":0,"source":[8]}]],"edgeInformation":[[6,[[8,{"types":4096}]]],[8,[[6,{"types":65}],[0,{"types":4096}]]],[0,[[8,{"types":2}]]]],"_unknownSideEffects":[]}},".meta":{}}
```

</details>

</details>

<details>

<summary style="color:gray">Implementation Details</summary>

The Dataflow Lens Query is executed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/dataflow-lens-query/dataflow-lens-query-format.ts#L25"><code><span title="Executes the given dataflow lens queries using the provided analyzer.">executeDataflowLensQuery</span></code></a>.

</details>