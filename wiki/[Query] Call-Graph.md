_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-12-23, 14:13:28 UTC (v2.17.23), do not edit directly._
<h2 id="Call-Graph Query">Call-Graph Query&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Query-API">overview</a>]</sup></h2>

Returns the call graph of the given code.\
_This query is requested with the type `call-graph`._

This query returns the [call graph](https://github.com/flowr-analysis/flowr/wiki/Dataflow-Graph#perspectives-cg) of the code: which function
definitions and calls may call which others. Use it to find what a function reaches, or, with `reportUnreachable`, the calls no top-level code ever runs.
		
<h3 id="Options">Options</h3>

Besides its `type`, the query takes:

| Option | Type | Required | Description |
|---|---|---|---|
| `expandLibraryInternals` | boolean | no | Expand library/built-in leaf calls into their internal callees via the signature database (default false). |
| `reportUnreachable` | boolean | no | Also report the calls that top-level execution never reaches (default false). |

<h3 id="Result">Result</h3>

The query answers with <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/call-graph-query/call-graph-query-format.ts#L21"><code>CallGraphQueryResult</code></a>, made up of the types below (click one to see its definition):

```mermaid
classDiagram
direction LR
class CallGraphQueryResult{
    graph#58; CallGraph
    unreachable?#58; NodeId#91;#93;
}
click CallGraphQueryResult href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/call-graph-query/call-graph-query-format.ts#L21" ""
class CallGraph{
    = DataflowGraph#60; Required#60;DataflowGraphVertexFunctionCall |...
}
click CallGraph href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/graph/call-graph.ts#L28" "A call graph is a dataflow graph where all vertices are function calls."
class DataflowGraphVertexFunctionCall{
    16 fields
}
click DataflowGraphVertexFunctionCall href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/graph/vertex.ts#L59" "Arguments required to construct a vertex which represents the call to a function in the #60;code#62;dataflow graph#60;/code#62; ."
class DataflowGraphVertexFunctionDefinition{
    tag#58; VertexType.FunctionDefinition
    subflow#58; DataflowFunctionFlowInformation
    exitPoints#58; ExitPoint#91;#93;
    params#58; Record#60;NodeId, boolean#62;
    environment?#58; REnvironmentInformation
    mode?#58; FunctionDispatch#91;#93;
    returnEnvState?#58; REnvironmentInformation
    handsBack?#58; NodeId
    envOps?#58; DeferredEnvOp#91;#93;
    framed?#58; true
}
click DataflowGraphVertexFunctionDefinition href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/graph/vertex.ts#L133" "Arguments required to construct a vertex which represents the definition of a function in the #60;code#62;dataflow graph#60;/code#62; ."
CallGraphQueryResult --> CallGraph : graph
CallGraph --> DataflowGraphVertexFunctionCall
CallGraph --> DataflowGraphVertexFunctionDefinition
```

<h3 id="Examples">Examples</h3>

<h4 id="Calls_32_between_32_functions">Calls between functions</h4>

The call graph holds the function definitions and the calls between them. Look for the body of `g` calling `f()`, which leads to the definition of `f`.

```r
f <- function() 1
g <- function() f()
g()
```

```json
[ { "type": "call-graph" } ]
```

(This can be shortened to `@call-graph` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

 <details> <summary style="color:gray">Show Results</summary>

Query: **call-graph** (20 ms)\
&nbsp;&nbsp;&nbsp;╰ [Call Graph](https://mermaid.live/view#base64:eyJjb2RlIjoiZmxvd2NoYXJ0IFREXG4gICAgM1tcImAqIzkxO1JGdW5jdGlvbkRlZmluaXRpb24jOTM7KiAqKmZ1bmN0aW9uKipcbiAgICAgICoxLjYtMTcqICgqKmlkOiAzKiopYFwiXVxuXG5zdWJncmFwaCBcImZsb3ctM1wiIFtmdW5jdGlvbiAzXVxuICAgIHN0eWxlIDEgc3Ryb2tlOnB1cnBsZSxzdHJva2Utd2lkdGg6NHB4OyBcbmVuZFxuICAgJSUgTm8gZWRnZXMgZm91bmQgZm9yIDNcbiAgICA0W1tcImAqIzkxO1JCaW5hcnlPcCM5MzsqIGJhc2UjNTg7IzU4OyoqIzYwOyM0NTsqKlxuICAgICAgKjEuMS0xNyogKCoqaWQ6IDQqKilcbiAgICBhcmc6ICgwLCAzKWBcIl1dXG4gICAgYnVpbHQtaW46YXNzaWduW1wiYEJ1aWx0LUluOlxuYXNzaWduYFwiXVxuICAgIHN0eWxlIGJ1aWx0LWluOmFzc2lnbiBzdHJva2U6Z3JheSxmaWxsOmdyYXksc3Ryb2tlLXdpZHRoOjJweCxvcGFjaXR5Oi44O1xuICAgIGJ1aWx0LWluOmZ1bmN0aW9uW1wiYEJ1aWx0LUluOlxuZnVuY3Rpb25gXCJdXG4gICAgc3R5bGUgYnVpbHQtaW46ZnVuY3Rpb24gc3Ryb2tlOmdyYXksZmlsbDpncmF5LHN0cm9rZS13aWR0aDoycHgsb3BhY2l0eTouODtcbiAgICA5W1wiYCojOTE7UkZ1bmN0aW9uRGVmaW5pdGlvbiM5MzsqICoqZnVuY3Rpb24qKlxuICAgICAgKjIuNi0xOSogKCoqaWQ6IDkqKilgXCJdXG5cbnN1YmdyYXBoIFwiZmxvdy05XCIgW2Z1bmN0aW9uIDldXG4gICAgJSUgRW52aXJvbm1lbnQgb2YgNyBbbGV2ZWw6IDFdOlxuICAgICUlIEJ1aWx0LWluXG4gICAgJSUgMS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAgICAlJSAyLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICAgIDdbW1wiYCojOTE7UkZ1bmN0aW9uQ2FsbCM5MzsqICoqZioqXG4gICAgICAqMi4xNy0xOSogKCoqaWQ6IDcqKilgXCJdXVxuZW5kXG4gICAgJSUgRW52aXJvbm1lbnQgb2YgNyBbbGV2ZWw6IDFdOlxuICAgICUlIEJ1aWx0LWluXG4gICAgJSUgMS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAgICAlJSAyLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICAgIDdbW1wiYCojOTE7UkZ1bmN0aW9uQ2FsbCM5MzsqICoqZioqXG4gICAgICAqMi4xNy0xOSogKCoqaWQ6IDcqKilgXCJdXVxuICAgIDEwW1tcImAqIzkxO1JCaW5hcnlPcCM5MzsqIGJhc2UjNTg7IzU4OyoqIzYwOyM0NTsqKlxuICAgICAgKjIuMS0xOSogKCoqaWQ6IDEwKiopXG4gICAgYXJnOiAoNSwgOSlgXCJdXVxuICAgICUlIEVudmlyb25tZW50IG9mIDEyIFtsZXZlbDogMF06XG4gICAgJSUgQnVpbHQtaW5cbiAgICAlJSAxLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICAgICUlICAgZjogeyoqZioqIChpZDogMCwgdHlwZTogRnVuY3Rpb24sIGRlZi4gQDQpfVxuICAgICUlICAgZzogeyoqZyoqIChpZDogNSwgdHlwZTogRnVuY3Rpb24sIGRlZi4gQDEwKX1cbiAgICAxMltbXCJgKiM5MTtSRnVuY3Rpb25DYWxsIzkzOyogKipnKipcbiAgICAgICozLjEtMyogKCoqaWQ6IDEyKiopYFwiXV1cbjMgLS4tfGZ1bmN0aW9ufCBmbG93LTNcblxuICAgIDQgLS4tPnxcImNhbGxzXCJ8IGJ1aWx0LWluOmFzc2lnblxuICAgIGxpbmtTdHlsZSAxIHN0cm9rZTpncmF5O1xuICAgIDQgLS4tPnxcImNhbGxzXCJ8IGJ1aWx0LWluOmZ1bmN0aW9uXG4gICAgbGlua1N0eWxlIDIgc3Ryb2tlOmdyYXk7XG4gICAgNyAtLT58XCJjYWxsc1wifCAzXG45IC0uLXxmdW5jdGlvbnwgZmxvdy05XG5cbiAgICA5IC0tPnxcImNhbGxzXCJ8IDdcbiAgICAxMCAtLi0+fFwiY2FsbHNcInwgYnVpbHQtaW46YXNzaWduXG4gICAgbGlua1N0eWxlIDYgc3Ryb2tlOmdyYXk7XG4gICAgMTAgLS4tPnxcImNhbGxzXCJ8IGJ1aWx0LWluOmZ1bmN0aW9uXG4gICAgbGlua1N0eWxlIDcgc3Ryb2tlOmdyYXk7XG4gICAgMTIgLS0+fFwiY2FsbHNcInwgOVxuICAgIDEyIC0tPnxcImNhbGxzXCJ8IDciLCJtZXJtYWlkIjoie1wiYXV0b1N5bmNcIjp0cnVlfSJ9)

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

_As the code is pretty long, we inhibit pretty printing and syntax highlighting (JSON, hiding built-in):_

```text
{"call-graph":{".meta":{},"graph":{"rootVertices":[3,4,9,7,10,12],"vertexInformation":[[3,{"tag":"fdef","id":3,"environment":{"current":{"id":179,"parent":"<BuiltInEnvironment>","memory":[],"globalEnv":true},"level":0},"params":{},"subflow":{"unknownReferences":[],"in":[{"nodeId":1,"cds":[],"type":8}],"out":[],"entryPoint":1,"graph":[1],"environment":{"current":{"id":162,"parent":{"id":161,"parent":"<BuiltInEnvironment>","memory":[],"globalEnv":true},"memory":[]},"level":1},"hooks":[]},"exitPoints":[{"type":0,"nodeId":1}],"handsBack":1}],[4,{"tag":"fcall","id":4,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":3,"type":32}],"origin":["builtin:assign"]}],[9,{"tag":"fdef","id":9,"environment":{"current":{"id":180,"parent":"<BuiltInEnvironment>","memory":[],"globalEnv":true},"level":0},"params":{},"subflow":{"unknownReferences":[],"in":[],"out":[],"entryPoint":7,"graph":[7],"environment":{"current":{"id":166,"parent":{"id":165,"parent":"<BuiltInEnvironment>","memory":[],"globalEnv":true},"memory":[]},"level":1},"hooks":[]},"exitPoints":[{"type":0,"nodeId":7}],"handsBack":7}],[7,{"tag":"fcall","id":7,"environment":{"current":{"id":181,"parent":{"id":165,"parent":"<BuiltInEnvironment>","memory":[],"globalEnv":true},"memory":[]},"level":1},"name":"f","onlyBuiltin":false,"args":[],"origin":["function"]}],[10,{"tag":"fcall","id":10,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":5,"type":32},{"nodeId":9,"type":32}],"origin":["builtin:assign"]}],[12,{"tag":"fcall","id":12,"environment":{"current":{"id":182,"parent":"<BuiltInEnvironment>","memory":[["f",[{"nodeId":0,"name":"f","type":2,"definedAt":4,"value":[3],"handsBack":1}]],["g",[{"nodeId":5,"name":"g","type":2,"definedAt":10,"value":[9],"handsBack":7}]]],"globalEnv":true},"level":0},"name":"g","onlyBuiltin":false,"args":[],"origin":["function"]}]],"edgeInformation":[[4,[["built-in:assign",{"types":4}],["built-in:function",{"types":4}]]],[9,[[7,{"types":4}]]],[7,[[3,{"types":4}]]],[10,[["built-in:assign",{"types":4}],["built-in:function",{"types":4}]]],[12,[[9,{"types":4}],[7,{"types":4}]]]],"_unknownSideEffects":[]}},".meta":{}}
```

</details>

</details>

<h4 id="Calls_32_that_32_never_32_run">Calls that never run</h4>

`reportUnreachable` also lists the calls top-level execution never reaches, here the `print` inside `f`.

```r
f <- function() print(1)
```

```json
[ { "type": "call-graph",   "reportUnreachable": true } ]
```

 <details> <summary style="color:gray">Show Results</summary>

Query: **call-graph** (11 ms)\
&nbsp;&nbsp;&nbsp;╰ [Call Graph](https://mermaid.live/view#base64:eyJjb2RlIjoiZmxvd2NoYXJ0IFREXG4gICAgJSUgRW52aXJvbm1lbnQgb2YgNiBbbGV2ZWw6IDBdOlxuICAgICUlIEJ1aWx0LWluXG4gICAgJSUgMS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAgICAlJSAgICNzaW5rOm91dHB1dDogeyoqI3Npbms6b3V0cHV0KiogKGlkOiA0LCB0eXBlOiBWYXJpYWJsZSwgY2RzOiB7fSwgZGVmLiBANCl9XG4gICAgNltcImAqIzkxO1JGdW5jdGlvbkRlZmluaXRpb24jOTM7KiAqKmZ1bmN0aW9uKipcbiAgICAgICoxLjYtMjQqICgqKmlkOiA2KiopYFwiXVxuXG5zdWJncmFwaCBcImZsb3ctNlwiIFtmdW5jdGlvbiA2XVxuICAgIDRbW1wiYCojOTE7UkZ1bmN0aW9uQ2FsbCM5MzsqIGJhc2UjNTg7IzU4OyoqcHJpbnQqKlxuICAgICAgKjEuMTctMjQqICgqKmlkOiA0KiopXG4gICAgYXJnOiAoMilgXCJdXVxuICAgIGJ1aWx0LWluOmRbXCJgQnVpbHQtSW46XG5kYFwiXVxuICAgIHN0eWxlIGJ1aWx0LWluOmQgc3Ryb2tlOmdyYXksZmlsbDpncmF5LHN0cm9rZS13aWR0aDoycHgsb3BhY2l0eTouODtcbiAgICBzdHlsZSA0IHN0cm9rZTpwdXJwbGUsc3Ryb2tlLXdpZHRoOjRweDsgXG4gICAgc3R5bGUgNCBzdHJva2U6cHVycGxlLHN0cm9rZS13aWR0aDo0cHg7IFxuICAgIHN0eWxlIDQgc3Ryb2tlOnB1cnBsZSxzdHJva2Utd2lkdGg6NHB4OyBcbiAgICBzdHlsZSA0IHN0cm9rZTpwdXJwbGUsc3Ryb2tlLXdpZHRoOjRweDsgXG4gICAgc3R5bGUgNCBzdHJva2U6cHVycGxlLHN0cm9rZS13aWR0aDo0cHg7IFxuICAgIHN0eWxlIDQgc3Ryb2tlOnB1cnBsZSxzdHJva2Utd2lkdGg6NHB4OyBcbiAgICBzdHlsZSA0IHN0cm9rZTpwdXJwbGUsc3Ryb2tlLXdpZHRoOjRweDsgXG4gICAgc3R5bGUgNCBzdHJva2U6cHVycGxlLHN0cm9rZS13aWR0aDo0cHg7IFxuICAgIHN0eWxlIDQgc3Ryb2tlOnB1cnBsZSxzdHJva2Utd2lkdGg6NHB4OyBcbiAgICBzdHlsZSA0IHN0cm9rZTpwdXJwbGUsc3Ryb2tlLXdpZHRoOjRweDsgXG5lbmRcbiAgICA0W1tcImAqIzkxO1JGdW5jdGlvbkNhbGwjOTM7KiBiYXNlIzU4OyM1ODsqKnByaW50KipcbiAgICAgICoxLjE3LTI0KiAoKippZDogNCoqKVxuICAgIGFyZzogKDIpYFwiXV1cbiAgICA3W1tcImAqIzkxO1JCaW5hcnlPcCM5MzsqIGJhc2UjNTg7IzU4OyoqIzYwOyM0NTsqKlxuICAgICAgKjEuMS0yNCogKCoqaWQ6IDcqKilcbiAgICBhcmc6ICgwLCA2KWBcIl1dXG4gICAgYnVpbHQtaW46YXNzaWduW1wiYEJ1aWx0LUluOlxuYXNzaWduYFwiXVxuICAgIHN0eWxlIGJ1aWx0LWluOmFzc2lnbiBzdHJva2U6Z3JheSxmaWxsOmdyYXksc3Ryb2tlLXdpZHRoOjJweCxvcGFjaXR5Oi44O1xuICAgIGJ1aWx0LWluOmZ1bmN0aW9uW1wiYEJ1aWx0LUluOlxuZnVuY3Rpb25gXCJdXG4gICAgc3R5bGUgYnVpbHQtaW46ZnVuY3Rpb24gc3Ryb2tlOmdyYXksZmlsbDpncmF5LHN0cm9rZS13aWR0aDoycHgsb3BhY2l0eTouODtcbiAgICA0IC0uLT58XCJjYWxsc1wifCBidWlsdC1pbjpkXG4gICAgbGlua1N0eWxlIDAgc3Ryb2tlOmdyYXk7XG42IC0uLXxmdW5jdGlvbnwgZmxvdy02XG5cbiAgICA2IC0tPnxcImNhbGxzXCJ8IDRcbiAgICA3IC0uLT58XCJjYWxsc1wifCBidWlsdC1pbjphc3NpZ25cbiAgICBsaW5rU3R5bGUgMyBzdHJva2U6Z3JheTtcbiAgICA3IC0uLT58XCJjYWxsc1wifCBidWlsdC1pbjpmdW5jdGlvblxuICAgIGxpbmtTdHlsZSA0IHN0cm9rZTpncmF5OyIsIm1lcm1haWQiOiJ7XCJhdXRvU3luY1wiOnRydWV9In0=)\
&nbsp;&nbsp;&nbsp;╰ Unreachable calls: {4}

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

_As the code is pretty long, we inhibit pretty printing and syntax highlighting (JSON, hiding built-in):_

```text
{"call-graph":{".meta":{},"graph":{"rootVertices":[6,4,7],"vertexInformation":[[6,{"tag":"fdef","id":6,"environment":{"current":{"id":195,"parent":"<BuiltInEnvironment>","memory":[["#sink:output",[{"nodeId":4,"name":"#sink:output","type":4,"definedAt":4,"cds":[]}]]],"globalEnv":true},"level":0},"params":{},"subflow":{"unknownReferences":[],"in":[{"nodeId":4,"name":"print","type":2},{"nodeId":4,"name":"#option:digits","type":4,"cds":[]},{"nodeId":4,"name":"#option:width","type":4,"cds":[]},{"nodeId":4,"name":"#option:max.print","type":4,"cds":[]},{"nodeId":4,"name":"#option:digits.secs","type":4,"cds":[]},{"nodeId":4,"name":"#option:useFancyQuotes","type":4,"cds":[]},{"nodeId":4,"name":"#option:scipen","type":4,"cds":[]},{"nodeId":4,"name":"#option:OutDec","type":4,"cds":[]},{"nodeId":4,"name":"#option:*","type":4,"cds":[]},{"nodeId":4,"name":"#sink","type":4,"cds":[]}],"out":[],"entryPoint":4,"cfgEntry":2,"graph":[2,4],"environment":{"current":{"id":189,"parent":{"id":188,"parent":"<BuiltInEnvironment>","memory":[["#sink:output",[{"nodeId":4,"name":"#sink:output","type":4,"definedAt":4,"cds":[]}]]],"globalEnv":true},"memory":[]},"level":1},"hooks":[]},"exitPoints":[{"type":0,"nodeId":4}],"handsBack":2}],[4,{"tag":"fcall","id":4,"name":"print","onlyBuiltin":true,"args":[{"nodeId":2,"type":32}],"origin":["builtin:d"]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}]],"edgeInformation":[[6,[[4,{"types":4}]]],[4,[["built-in:d",{"types":4}]]],[7,[["built-in:assign",{"types":4}],["built-in:function",{"types":4}]]]],"_unknownSideEffects":[]},"unreachable":[4]},".meta":{}}
```

</details>

</details>

<details>

<summary style="color:gray">Implementation Details</summary>

The Call-Graph Query is executed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/call-graph-query/call-graph-query-executor.ts#L8"><code><span title="Executes the given call graph queries.">executeCallGraphQuery</span></code></a>.

</details>