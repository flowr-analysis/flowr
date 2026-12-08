_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-12-08, 11:22:21 UTC (v2.17.21), do not edit directly._
<h2 id="Call-Graph Query">Call-Graph Query&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Query-API">overview</a>]</sup></h2>

Returns the call graph of the given code.\
_This query is requested with the type `call-graph`._

This query returns the [call graph](https://github.com/flowr-analysis/flowr/wiki/Dataflow-Graph#perspectives-cg) of the code: which function
definitions and calls may call which others. Use it to find what a function reaches, or, with `reportUnreachable`, the calls no top-level code ever runs.

For the code `x + 1`:

```json
[ { "type": "call-graph" } ]
```

(This can be shortened to `@call-graph` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

_Results (prettified and summarized):_

Query: **call-graph** (16 ms)\
&nbsp;&nbsp;&nbsp;╰ [Call Graph](https://mermaid.live/view#base64:eyJjb2RlIjoiZmxvd2NoYXJ0IFREXG4gICAgMltbXCJgKiM5MTtSQmluYXJ5T3AjOTM7KiBiYXNlIzU4OyM1ODsqKiM0MzsqKlxuICAgICAgKjEuMS01KiAoKippZDogMioqKVxuICAgIGFyZzogKDAsIDEpYFwiXV1cbiAgICBidWlsdC1pbjpkW1wiYEJ1aWx0LUluOlxuZGBcIl1cbiAgICBzdHlsZSBidWlsdC1pbjpkIHN0cm9rZTpncmF5LGZpbGw6Z3JheSxzdHJva2Utd2lkdGg6MnB4LG9wYWNpdHk6Ljg7XG4gICAgMiAtLi0+fFwiY2FsbHNcInwgYnVpbHQtaW46ZFxuICAgIGxpbmtTdHlsZSAwIHN0cm9rZTpncmF5OyIsIm1lcm1haWQiOiJ7XCJhdXRvU3luY1wiOnRydWV9In0=)

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"call-graph":{".meta":{},"graph":{"rootVertices":[2],"vertexInformation":[[2,{"tag":"fcall","id":2,"name":"+","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[["built-in:d",{"types":4}]]]],"_unknownSideEffects":[]}},".meta":{}}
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
click CallGraph href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/graph/call-graph.ts#L24" "A call graph is a dataflow graph where all vertices are function calls."
class DataflowGraphVertexFunctionCall{
    15 fields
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
    envOps?#58; DeferredEnvOp#91;#93;
    framed?#58; true
}
click DataflowGraphVertexFunctionDefinition href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/graph/vertex.ts#L131" "Arguments required to construct a vertex which represents the definition of a function in the #60;code#62;dataflow graph#60;/code#62; ."
class DataflowFunctionFlowInformation{
    graph#58; Set#60;NodeId#62;
}
click DataflowFunctionFlowInformation href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/graph/graph.ts#L29" "Describes the information we store per function body."
class ExitPoint{
    type#58; ExitPointType
    nodeId#58; NodeId
    jump?#58; NodeId
    cds?#58; ControlDependency#91;#93;
}
click ExitPoint href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/info.ts#L113" "An exit point describes the position which ends the current control flow structure. This may be as innocent as the last expression or explicit with a #96;return#96;/#96;break#96;/#96;next#96;."
class REnvironmentInformation{
    current#58; Environment
    level#58; number
}
click REnvironmentInformation href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/environments/environment.ts#L737" "A ( #60;code#62;scoped#60;/code#62; ) mapping of names to their definitions ( #60;code#62;BuiltIns#60;/code#62; )."
class FunctionDispatch{
    = typeof FunctionDispatch#91;keyof typeof FunctionDispatch#93;
}
click FunctionDispatch href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/graph/vertex.ts#L153" ""
class DeferredEnvOp{
    id#58; NodeId
    kind#58; EnvOpKind
    names#58; NodeId#91;#93;
    literals#58; BrandedIdentifier#91;#93;
    envir#58; NodeId
    value?#58; NodeId
    returns#58; boolean
    generations?#58; number
}
click DeferredEnvOp href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/graph/vertex.ts#L170" "A call in a function body working on a variable in an environment, where the name or the environment is only known once the function is called#58; given by a parameter, or named by a free variable."
class ControlDependency{
    id#58; NodeId
    when?#58; boolean
    byIteration?#58; boolean
    byPromise?#58; boolean
    file?#58; string
}
click ControlDependency href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/info.ts#L22" "A control dependency links a vertex to the control flow element which may have an influence on its execution. Within #96;if(p) a else b#96;, #96;a#96; and #96;b#96; have a control dependency on the #96;if#96; (which in turn decides based on #96;p#96;)."
CallGraphQueryResult --> CallGraph : graph
CallGraph --> DataflowGraphVertexFunctionCall
CallGraph --> DataflowGraphVertexFunctionDefinition
DataflowGraphVertexFunctionCall --> REnvironmentInformation : environment
DataflowGraphVertexFunctionCall --> REnvironmentInformation : newEnvParent?
DataflowGraphVertexFunctionDefinition --> DataflowFunctionFlowInformation : subflow
DataflowGraphVertexFunctionDefinition --> ExitPoint : exitPoints
DataflowGraphVertexFunctionDefinition --> REnvironmentInformation : environment?
DataflowGraphVertexFunctionDefinition --> FunctionDispatch : mode?
DataflowGraphVertexFunctionDefinition --> REnvironmentInformation : returnEnvState?
DataflowGraphVertexFunctionDefinition --> DeferredEnvOp : envOps?
ExitPoint --> ControlDependency : cds?
```

<details><summary style="color:gray">What the fields mean</summary>

| Type | Field | Meaning |
|---|---|---|
| `CallGraphQueryResult` | `graph` | Please be aware that this is the graph in its JSON representation, use <code>DataflowGraph#fromJson</code> if the result is serialized |
| `CallGraphQueryResult` | `unreachable?` | the calls no top-level execution reaches, only present if <code>CallGraphQuery#reportUnreachable</code> was set |
| `DataflowGraphVertexFunctionDefinition` | `subflow` | The static subflow of the function definition, constructed within <code>processFunctionDefinition</code> . |
| `DataflowGraphVertexFunctionDefinition` | `exitPoints` | All exit points of the function definitions. In other words: last expressions/return calls |
| `DataflowGraphVertexFunctionDefinition` | `params` | Maps each param to whether it is read, this is an estimate! |
| `DataflowGraphVertexFunctionDefinition` | `environment?` | The environment in which the function is defined (this is only attached if the DFG deems it necessary). |
| `DataflowGraphVertexFunctionDefinition` | `mode?` | If the function is a (potential) S3/S4/S7 dispatch Please note that flowR may create these flags *on use* (e.g. `s3` as otherwise any func with a `.` would be considered S3). |
| `DataflowGraphVertexFunctionDefinition` | `returnEnvState?` | If this function statically returns a tracked environment, stores the envState it returns. |
| `DataflowGraphVertexFunctionDefinition` | `envOps?` | The calls of the body whose environment operation depends on the call of the function, see <code>DeferredEnvOp</code> . |
| `DataflowGraphVertexFunctionDefinition` | `framed?` | Whether a call of the closure reads writes into the frame it holds, see <code>InGraphIdentifierDefinition#closureFrame</code> . |
| `ExitPoint` | `type` | What kind of exit point is this one? May be used to filter for exit points of specific causes. |
| `ExitPoint` | `nodeId` | The id of the node which causes the exit point! |
| `ExitPoint` | `jump?` | The jump this exit stands for, when <code>nodeId</code> is a construct it leaves through |
| `ExitPoint` | `cds?` | Control dependencies which influence if the exit point triggers (e.g., if the `return` is contained within an `if` statement). |
| `REnvironmentInformation` | `current` | The currently active environment (the stack is represented by the <code>IEnvironment#parent</code> chain). |
| `REnvironmentInformation` | `level` | nesting level of the environment, will be `0` for the global/root environment |
| `DeferredEnvOp` | `names` | the expressions giving the names by their value |
| `DeferredEnvOp` | `literals` | the names written down as they are, as `rm` takes its `...` |
| `DeferredEnvOp` | `value?` | the value a definition binds |
| `DeferredEnvOp` | `returns` | whether a read hands back what it reads, as `get` does and `exists` does not |
| `DeferredEnvOp` | `generations?` | for an operation on the frame of a caller handed on to the callers of the caller, how many calls up that frame lies |
| `ControlDependency` | `id` | The id of the node that causes the control dependency to be active (e.g., the condition of an if) |
| `ControlDependency` | `when?` | when does this control dependency trigger (if the condition is true or false)? |
| `ControlDependency` | `byIteration?` | whether this control dependency was created due to iteration (e.g., a loop) |
| `ControlDependency` | `byPromise?` | whether this control dependency is a promise's: what stands under it runs only once the call `id` forces it, see <code>ControlFlow.withinPromise</code> |
| `ControlDependency` | `file?` | any file-exist assumptions made |

</details>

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

_Results (prettified and summarized):_

Query: **call-graph** (19 ms)\
&nbsp;&nbsp;&nbsp;╰ [Call Graph](https://mermaid.live/view#base64:eyJjb2RlIjoiZmxvd2NoYXJ0IFREXG4gICAgM1tcImAqIzkxO1JGdW5jdGlvbkRlZmluaXRpb24jOTM7KiAqKmZ1bmN0aW9uKipcbiAgICAgICoxLjYtMTcqICgqKmlkOiAzKiopYFwiXVxuXG5zdWJncmFwaCBcImZsb3ctM1wiIFtmdW5jdGlvbiAzXVxuICAgIHN0eWxlIDEgc3Ryb2tlOnB1cnBsZSxzdHJva2Utd2lkdGg6NHB4OyBcbmVuZFxuICAgJSUgTm8gZWRnZXMgZm91bmQgZm9yIDNcbiAgICA0W1tcImAqIzkxO1JCaW5hcnlPcCM5MzsqIGJhc2UjNTg7IzU4OyoqIzYwOyM0NTsqKlxuICAgICAgKjEuMS0xNyogKCoqaWQ6IDQqKilcbiAgICBhcmc6ICgwLCAzKWBcIl1dXG4gICAgYnVpbHQtaW46YXNzaWduW1wiYEJ1aWx0LUluOlxuYXNzaWduYFwiXVxuICAgIHN0eWxlIGJ1aWx0LWluOmFzc2lnbiBzdHJva2U6Z3JheSxmaWxsOmdyYXksc3Ryb2tlLXdpZHRoOjJweCxvcGFjaXR5Oi44O1xuICAgIGJ1aWx0LWluOmZ1bmN0aW9uW1wiYEJ1aWx0LUluOlxuZnVuY3Rpb25gXCJdXG4gICAgc3R5bGUgYnVpbHQtaW46ZnVuY3Rpb24gc3Ryb2tlOmdyYXksZmlsbDpncmF5LHN0cm9rZS13aWR0aDoycHgsb3BhY2l0eTouODtcbiAgICA5W1wiYCojOTE7UkZ1bmN0aW9uRGVmaW5pdGlvbiM5MzsqICoqZnVuY3Rpb24qKlxuICAgICAgKjIuNi0xOSogKCoqaWQ6IDkqKilgXCJdXG5cbnN1YmdyYXBoIFwiZmxvdy05XCIgW2Z1bmN0aW9uIDldXG4gICAgJSUgRW52aXJvbm1lbnQgb2YgNyBbbGV2ZWw6IDFdOlxuICAgICUlIEJ1aWx0LWluXG4gICAgJSUgMS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAgICAlJSAyLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICAgIDdbW1wiYCojOTE7UkZ1bmN0aW9uQ2FsbCM5MzsqICoqZioqXG4gICAgICAqMi4xNy0xOSogKCoqaWQ6IDcqKilgXCJdXVxuZW5kXG4gICAgJSUgRW52aXJvbm1lbnQgb2YgNyBbbGV2ZWw6IDFdOlxuICAgICUlIEJ1aWx0LWluXG4gICAgJSUgMS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAgICAlJSAyLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICAgIDdbW1wiYCojOTE7UkZ1bmN0aW9uQ2FsbCM5MzsqICoqZioqXG4gICAgICAqMi4xNy0xOSogKCoqaWQ6IDcqKilgXCJdXVxuICAgIDEwW1tcImAqIzkxO1JCaW5hcnlPcCM5MzsqIGJhc2UjNTg7IzU4OyoqIzYwOyM0NTsqKlxuICAgICAgKjIuMS0xOSogKCoqaWQ6IDEwKiopXG4gICAgYXJnOiAoNSwgOSlgXCJdXVxuICAgICUlIEVudmlyb25tZW50IG9mIDEyIFtsZXZlbDogMF06XG4gICAgJSUgQnVpbHQtaW5cbiAgICAlJSAxLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICAgICUlICAgZjogeyoqZioqIChpZDogMCwgdHlwZTogRnVuY3Rpb24sIGRlZi4gQDQpfVxuICAgICUlICAgZzogeyoqZyoqIChpZDogNSwgdHlwZTogRnVuY3Rpb24sIGRlZi4gQDEwKX1cbiAgICAxMltbXCJgKiM5MTtSRnVuY3Rpb25DYWxsIzkzOyogKipnKipcbiAgICAgICozLjEtMyogKCoqaWQ6IDEyKiopYFwiXV1cbjMgLS4tfGZ1bmN0aW9ufCBmbG93LTNcblxuICAgIDQgLS4tPnxcImNhbGxzXCJ8IGJ1aWx0LWluOmFzc2lnblxuICAgIGxpbmtTdHlsZSAxIHN0cm9rZTpncmF5O1xuICAgIDQgLS4tPnxcImNhbGxzXCJ8IGJ1aWx0LWluOmZ1bmN0aW9uXG4gICAgbGlua1N0eWxlIDIgc3Ryb2tlOmdyYXk7XG4gICAgNyAtLT58XCJjYWxsc1wifCAzXG45IC0uLXxmdW5jdGlvbnwgZmxvdy05XG5cbiAgICA5IC0tPnxcImNhbGxzXCJ8IDdcbiAgICAxMCAtLi0+fFwiY2FsbHNcInwgYnVpbHQtaW46YXNzaWduXG4gICAgbGlua1N0eWxlIDYgc3Ryb2tlOmdyYXk7XG4gICAgMTAgLS4tPnxcImNhbGxzXCJ8IGJ1aWx0LWluOmZ1bmN0aW9uXG4gICAgbGlua1N0eWxlIDcgc3Ryb2tlOmdyYXk7XG4gICAgMTIgLS0+fFwiY2FsbHNcInwgOVxuICAgIDEyIC0tPnxcImNhbGxzXCJ8IDciLCJtZXJtYWlkIjoie1wiYXV0b1N5bmNcIjp0cnVlfSJ9)

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

_As the code is pretty long, we inhibit pretty printing and syntax highlighting (JSON, hiding built-in):_

```text
{"call-graph":{".meta":{},"graph":{"rootVertices":[3,4,9,7,10,12],"vertexInformation":[[3,{"tag":"fdef","id":3,"environment":{"current":{"id":144,"parent":"<BuiltInEnvironment>","memory":[],"globalEnv":true},"level":0},"params":{},"subflow":{"unknownReferences":[],"in":[{"nodeId":1,"cds":[],"type":8}],"out":[],"entryPoint":1,"graph":[1],"environment":{"current":{"id":128,"parent":{"id":127,"parent":"<BuiltInEnvironment>","memory":[],"globalEnv":true},"memory":[]},"level":1},"hooks":[]},"exitPoints":[{"type":0,"nodeId":1}]}],[4,{"tag":"fcall","id":4,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":3,"type":32}],"origin":["builtin:assign"]}],[9,{"tag":"fdef","id":9,"environment":{"current":{"id":145,"parent":"<BuiltInEnvironment>","memory":[],"globalEnv":true},"level":0},"params":{},"subflow":{"unknownReferences":[],"in":[],"out":[],"entryPoint":7,"graph":[7],"environment":{"current":{"id":132,"parent":{"id":131,"parent":"<BuiltInEnvironment>","memory":[],"globalEnv":true},"memory":[]},"level":1},"hooks":[]},"exitPoints":[{"type":0,"nodeId":7}]}],[7,{"tag":"fcall","id":7,"environment":{"current":{"id":146,"parent":{"id":131,"parent":"<BuiltInEnvironment>","memory":[],"globalEnv":true},"memory":[]},"level":1},"name":"f","onlyBuiltin":false,"args":[],"origin":["function"]}],[10,{"tag":"fcall","id":10,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":5,"type":32},{"nodeId":9,"type":32}],"origin":["builtin:assign"]}],[12,{"tag":"fcall","id":12,"environment":{"current":{"id":147,"parent":"<BuiltInEnvironment>","memory":[["f",[{"nodeId":0,"name":"f","type":2,"definedAt":4,"value":[3]}]],["g",[{"nodeId":5,"name":"g","type":2,"definedAt":10,"value":[9]}]]],"globalEnv":true},"level":0},"name":"g","onlyBuiltin":false,"args":[],"origin":["function"]}]],"edgeInformation":[[4,[["built-in:assign",{"types":4}],["built-in:function",{"types":4}]]],[9,[[7,{"types":4}]]],[7,[[3,{"types":4}]]],[10,[["built-in:assign",{"types":4}],["built-in:function",{"types":4}]]],[12,[[9,{"types":4}],[7,{"types":4}]]]],"_unknownSideEffects":[]}},".meta":{}}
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

_Results (prettified and summarized):_

Query: **call-graph** (9 ms)\
&nbsp;&nbsp;&nbsp;╰ [Call Graph](https://mermaid.live/view#base64:eyJjb2RlIjoiZmxvd2NoYXJ0IFREXG4gICAgJSUgRW52aXJvbm1lbnQgb2YgNiBbbGV2ZWw6IDBdOlxuICAgICUlIEJ1aWx0LWluXG4gICAgJSUgMS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAgICAlJSAgICNzaW5rOm91dHB1dDogeyoqI3Npbms6b3V0cHV0KiogKGlkOiA0LCB0eXBlOiBWYXJpYWJsZSwgY2RzOiB7fSwgZGVmLiBANCl9XG4gICAgNltcImAqIzkxO1JGdW5jdGlvbkRlZmluaXRpb24jOTM7KiAqKmZ1bmN0aW9uKipcbiAgICAgICoxLjYtMjQqICgqKmlkOiA2KiopYFwiXVxuXG5zdWJncmFwaCBcImZsb3ctNlwiIFtmdW5jdGlvbiA2XVxuICAgIDRbW1wiYCojOTE7UkZ1bmN0aW9uQ2FsbCM5MzsqIGJhc2UjNTg7IzU4OyoqcHJpbnQqKlxuICAgICAgKjEuMTctMjQqICgqKmlkOiA0KiopXG4gICAgYXJnOiAoMilgXCJdXVxuICAgIGJ1aWx0LWluOmRbXCJgQnVpbHQtSW46XG5kYFwiXVxuICAgIHN0eWxlIGJ1aWx0LWluOmQgc3Ryb2tlOmdyYXksZmlsbDpncmF5LHN0cm9rZS13aWR0aDoycHgsb3BhY2l0eTouODtcbiAgICBzdHlsZSA0IHN0cm9rZTpwdXJwbGUsc3Ryb2tlLXdpZHRoOjRweDsgXG4gICAgc3R5bGUgNCBzdHJva2U6cHVycGxlLHN0cm9rZS13aWR0aDo0cHg7IFxuICAgIHN0eWxlIDQgc3Ryb2tlOnB1cnBsZSxzdHJva2Utd2lkdGg6NHB4OyBcbiAgICBzdHlsZSA0IHN0cm9rZTpwdXJwbGUsc3Ryb2tlLXdpZHRoOjRweDsgXG4gICAgc3R5bGUgNCBzdHJva2U6cHVycGxlLHN0cm9rZS13aWR0aDo0cHg7IFxuICAgIHN0eWxlIDQgc3Ryb2tlOnB1cnBsZSxzdHJva2Utd2lkdGg6NHB4OyBcbiAgICBzdHlsZSA0IHN0cm9rZTpwdXJwbGUsc3Ryb2tlLXdpZHRoOjRweDsgXG4gICAgc3R5bGUgNCBzdHJva2U6cHVycGxlLHN0cm9rZS13aWR0aDo0cHg7IFxuICAgIHN0eWxlIDQgc3Ryb2tlOnB1cnBsZSxzdHJva2Utd2lkdGg6NHB4OyBcbiAgICBzdHlsZSA0IHN0cm9rZTpwdXJwbGUsc3Ryb2tlLXdpZHRoOjRweDsgXG5lbmRcbiAgICA0W1tcImAqIzkxO1JGdW5jdGlvbkNhbGwjOTM7KiBiYXNlIzU4OyM1ODsqKnByaW50KipcbiAgICAgICoxLjE3LTI0KiAoKippZDogNCoqKVxuICAgIGFyZzogKDIpYFwiXV1cbiAgICA3W1tcImAqIzkxO1JCaW5hcnlPcCM5MzsqIGJhc2UjNTg7IzU4OyoqIzYwOyM0NTsqKlxuICAgICAgKjEuMS0yNCogKCoqaWQ6IDcqKilcbiAgICBhcmc6ICgwLCA2KWBcIl1dXG4gICAgYnVpbHQtaW46YXNzaWduW1wiYEJ1aWx0LUluOlxuYXNzaWduYFwiXVxuICAgIHN0eWxlIGJ1aWx0LWluOmFzc2lnbiBzdHJva2U6Z3JheSxmaWxsOmdyYXksc3Ryb2tlLXdpZHRoOjJweCxvcGFjaXR5Oi44O1xuICAgIGJ1aWx0LWluOmZ1bmN0aW9uW1wiYEJ1aWx0LUluOlxuZnVuY3Rpb25gXCJdXG4gICAgc3R5bGUgYnVpbHQtaW46ZnVuY3Rpb24gc3Ryb2tlOmdyYXksZmlsbDpncmF5LHN0cm9rZS13aWR0aDoycHgsb3BhY2l0eTouODtcbiAgICA0IC0uLT58XCJjYWxsc1wifCBidWlsdC1pbjpkXG4gICAgbGlua1N0eWxlIDAgc3Ryb2tlOmdyYXk7XG42IC0uLXxmdW5jdGlvbnwgZmxvdy02XG5cbiAgICA2IC0tPnxcImNhbGxzXCJ8IDRcbiAgICA3IC0uLT58XCJjYWxsc1wifCBidWlsdC1pbjphc3NpZ25cbiAgICBsaW5rU3R5bGUgMyBzdHJva2U6Z3JheTtcbiAgICA3IC0uLT58XCJjYWxsc1wifCBidWlsdC1pbjpmdW5jdGlvblxuICAgIGxpbmtTdHlsZSA0IHN0cm9rZTpncmF5OyIsIm1lcm1haWQiOiJ7XCJhdXRvU3luY1wiOnRydWV9In0=)\
&nbsp;&nbsp;&nbsp;╰ Unreachable calls: {4}

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

_As the code is pretty long, we inhibit pretty printing and syntax highlighting (JSON, hiding built-in):_

```text
{"call-graph":{".meta":{},"graph":{"rootVertices":[6,4,7],"vertexInformation":[[6,{"tag":"fdef","id":6,"environment":{"current":{"id":159,"parent":"<BuiltInEnvironment>","memory":[["#sink:output",[{"nodeId":4,"name":"#sink:output","type":4,"definedAt":4,"cds":[]}]]],"globalEnv":true},"level":0},"params":{},"subflow":{"unknownReferences":[],"in":[{"nodeId":4,"name":"print","type":2},{"nodeId":4,"name":"#option:digits","type":4,"cds":[]},{"nodeId":4,"name":"#option:width","type":4,"cds":[]},{"nodeId":4,"name":"#option:max.print","type":4,"cds":[]},{"nodeId":4,"name":"#option:digits.secs","type":4,"cds":[]},{"nodeId":4,"name":"#option:useFancyQuotes","type":4,"cds":[]},{"nodeId":4,"name":"#option:scipen","type":4,"cds":[]},{"nodeId":4,"name":"#option:OutDec","type":4,"cds":[]},{"nodeId":4,"name":"#option:*","type":4,"cds":[]},{"nodeId":4,"name":"#sink","type":4,"cds":[]}],"out":[],"entryPoint":4,"cfgEntry":2,"graph":[2,4],"environment":{"current":{"id":154,"parent":{"id":153,"parent":"<BuiltInEnvironment>","memory":[["#sink:output",[{"nodeId":4,"name":"#sink:output","type":4,"definedAt":4,"cds":[]}]]],"globalEnv":true},"memory":[]},"level":1},"hooks":[]},"exitPoints":[{"type":0,"nodeId":4}]}],[4,{"tag":"fcall","id":4,"name":"print","onlyBuiltin":true,"args":[{"nodeId":2,"type":32}],"origin":["builtin:d"]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}]],"edgeInformation":[[6,[[4,{"types":4}]]],[4,[["built-in:d",{"types":4}]]],[7,[["built-in:assign",{"types":4}],["built-in:function",{"types":4}]]]],"_unknownSideEffects":[]},"unreachable":[4]},".meta":{}}
```

</details>

</details>

<details>

<summary style="color:gray">Implementation Details</summary>

The Call-Graph Query is executed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/call-graph-query/call-graph-query-executor.ts#L8"><code><span title="Executes the given call graph queries.">executeCallGraphQuery</span></code></a>.

</details>