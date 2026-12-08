_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-12-08, 11:22:21 UTC (v2.17.21), do not edit directly._
<h2 id="Control-Flow Query">Control-Flow Query&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Query-API">overview</a>]</sup></h2>

Provides the control-flow of the program.\
_This query is requested with the type `control-flow`._

This query returns the [control flow graph](https://github.com/flowr-analysis/flowr/wiki/Control-Flow-Graph) of the code: in which order its parts may run.
Use it for analyses that depend on order rather than on data, like whether something happens before something else (the [Happens-Before Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Happens-Before) answers that one directly).
`controlFlow` holds the `graph` (vertices and edges) and the `entryPoints` and `exitPoints` of the code.
`config.simplificationPasses` sets the passes run on the graph, from `unique-cf-sets`, `analyze-dead-code`, `remove-dead-code`, `to-basic-blocks`
(by default `unique-cf-sets`).

For a script reading `if(TRUE) 1 else 2`, the following query returns the CFG:

```json
[ { "type": "control-flow" } ]
```

(This can be shortened to `@control-flow` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **control-flow**\
&nbsp;&nbsp;&nbsp;╰ CFG: https://mermaid.live/view#base64:eyJjb2RlIjoiZmxvd2NoYXJ0IFREXG4gICAgbjAoW1wiYFJMb2dpY2FsICgwKVxuKipUUlVFKipgXCJdKVxuICAgIG4xW1wiYFJOdW1iZXIgKDEpXG4qKjEqKmBcIl1cbiAgICBuNVtcImBSSWZUaGVuRWxzZSAoNSlcbioqaWYoVFJVRSkgMSBlbHNlIDIqKmBcIl1cbiAgICBuMCAtLT58XCJmbG93cyB0b1wifCBuMVxuICAgIG4xIC0tPnxcImZsb3dzIHRvXCJ8IG41XG4gICAgc3R5bGUgbjAgc3Ryb2tlOmN5YW4sc3Ryb2tlLXdpZHRoOjYuNXB4OyAgICBzdHlsZSBuNSBzdHJva2U6Z3JlZW4sc3Ryb2tlLXdpZHRoOjYuNXB4OyIsIm1lcm1haWQiOiJ7XCJhdXRvU3luY1wiOnRydWV9In0=

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"control-flow":{".meta":{},"controlFlow":{"graph":{"roots":[0,1,5],"vtxInfos":[[0,[2,0]],[1,[1,1]],[5,[1,5]]],"bbChildren":[],"edgeInfos":[[0,[[1,0]]],[1,[[5,0]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[5],"returns":[],"breaks":[],"nexts":[]}},".meta":{}}
```

</details>

</details>

To group the vertices into basic blocks:

```json
[ { "type": "control-flow",   "config": { "simplificationPasses": [ "unique-cf-sets",     "to-basic-blocks" ] } } ]
```

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **control-flow**\
&nbsp;&nbsp;&nbsp;╰ CFG: https://mermaid.live/view#base64:eyJjb2RlIjoiZmxvd2NoYXJ0IFREXG4gICAgc3ViZ3JhcGggbmJiLTAgW0Jsb2NrIGJiLTBdXG4gICAgICAgIGRpcmVjdGlvbiBUQlxuICAgIG4wKFtcImBSTG9naWNhbCAoMClcbioqVFJVRSoqYFwiXSlcbiAgICBuMVtcImBSTnVtYmVyICgxKVxuKioxKipgXCJdXG4gICAgbjAgLS0+IG4xXG4gICAgbjVbXCJgUklmVGhlbkVsc2UgKDUpXG4qKmlmKFRSVUUpIDEgZWxzZSAyKipgXCJdXG4gICAgbjEgLS0+IG41XG4gICAgZW5kXG4gICAgc3R5bGUgbmJiLTAgc3Ryb2tlOmN5YW4sc3Ryb2tlLXdpZHRoOjYuNXB4OyAgICBzdHlsZSBuYmItMCBzdHJva2U6Z3JlZW4sc3Ryb2tlLXdpZHRoOjYuNXB4OyIsIm1lcm1haWQiOiJ7XCJhdXRvU3luY1wiOnRydWV9In0=

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"control-flow":{".meta":{},"controlFlow":{"returns":[],"entryPoints":["bb-0"],"exitPoints":["bb-0"],"breaks":[],"nexts":[],"graph":{"roots":["bb-0"],"vtxInfos":[["bb-0",[3,"bb-0",[[2,0],[1,1],[1,5]]]]],"bbChildren":[[0,"bb-0"],[1,"bb-0"],[5,"bb-0"]],"edgeInfos":[],"mayHaveBasicBlocks":true}}},".meta":{}}
```

</details>

</details>

this produces: 

```mermaid
flowchart LR
    subgraph nbb-0 [Block bb-0]
        direction LR
    n0(["`RLogical (0)
**TRUE**`"])
    n1["`RNumber (1)
**1**`"]
    n0 --> n1
    n5["`RIfThenElse (5)
**if(TRUE) 1 else 2**`"]
    n1 --> n5
    end
    style nbb-0 stroke:cyan,stroke-width:6.5px;    style nbb-0 stroke:green,stroke-width:6.5px;
```

_(The analysis ran (including the dataflow analysis, normalization, and parsing with the [r-shell](https://github.com/flowr-analysis/flowr/wiki/Engines) engine) within the generation environment.
We used the following simplifications: `unique-cf-sets`, `to-basic-blocks` .
	)_

If, on the other hand, you want to prune dead code edges:

```json
[ { "type": "control-flow",   "config": { "simplificationPasses": [ "unique-cf-sets",     "analyze-dead-code" ] } } ]
```

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **control-flow**\
&nbsp;&nbsp;&nbsp;╰ CFG: https://mermaid.live/view#base64:eyJjb2RlIjoiZmxvd2NoYXJ0IFREXG4gICAgbjAoW1wiYFJMb2dpY2FsICgwKVxuKipUUlVFKipgXCJdKVxuICAgIG4xW1wiYFJOdW1iZXIgKDEpXG4qKjEqKmBcIl1cbiAgICBuNVtcImBSSWZUaGVuRWxzZSAoNSlcbioqaWYoVFJVRSkgMSBlbHNlIDIqKmBcIl1cbiAgICBuMCAtLT58XCJmbG93cyB0b1wifCBuMVxuICAgIG4xIC0tPnxcImZsb3dzIHRvXCJ8IG41XG4gICAgc3R5bGUgbjAgc3Ryb2tlOmN5YW4sc3Ryb2tlLXdpZHRoOjYuNXB4OyAgICBzdHlsZSBuNSBzdHJva2U6Z3JlZW4sc3Ryb2tlLXdpZHRoOjYuNXB4OyIsIm1lcm1haWQiOiJ7XCJhdXRvU3luY1wiOnRydWV9In0=

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"control-flow":{".meta":{},"controlFlow":{"returns":[],"entryPoints":[0],"exitPoints":[5],"breaks":[],"nexts":[],"graph":{"roots":[0,1,5],"vtxInfos":[[0,[2,0]],[1,[1,1]],[5,[1,5]]],"bbChildren":[],"edgeInfos":[[0,[[1,0]]],[1,[[5,0]]]],"mayHaveBasicBlocks":false}}},".meta":{}}
```

</details>

</details>

this produces:

```mermaid
flowchart LR
    n0(["`RLogical (0)
**TRUE**`"])
    n1["`RNumber (1)
**1**`"]
    n5["`RIfThenElse (5)
**if(TRUE) 1 else 2**`"]
    n0 -->|"flows to"| n1
    n1 -->|"flows to"| n5
    style n0 stroke:cyan,stroke-width:6.5px;    style n5 stroke:green,stroke-width:6.5px;
```

_(The analysis ran (including the dataflow analysis, normalization, and parsing with the [r-shell](https://github.com/flowr-analysis/flowr/wiki/Engines) engine) within the generation environment.
We used the following simplifications: `unique-cf-sets`, `analyze-dead-code` .
	)_

Or, completely remove dead code:

```json
[ { "type": "control-flow",   "config": { "simplificationPasses": [ "unique-cf-sets",     "analyze-dead-code",     "remove-dead-code" ] } } ]
```

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **control-flow**\
&nbsp;&nbsp;&nbsp;╰ CFG: https://mermaid.live/view#base64:eyJjb2RlIjoiZmxvd2NoYXJ0IFREXG4gICAgbjAoW1wiYFJMb2dpY2FsICgwKVxuKipUUlVFKipgXCJdKVxuICAgIG4xW1wiYFJOdW1iZXIgKDEpXG4qKjEqKmBcIl1cbiAgICBuNVtcImBSSWZUaGVuRWxzZSAoNSlcbioqaWYoVFJVRSkgMSBlbHNlIDIqKmBcIl1cbiAgICBuMCAtLT58XCJmbG93cyB0b1wifCBuMVxuICAgIG4xIC0tPnxcImZsb3dzIHRvXCJ8IG41XG4gICAgc3R5bGUgbjAgc3Ryb2tlOmN5YW4sc3Ryb2tlLXdpZHRoOjYuNXB4OyAgICBzdHlsZSBuNSBzdHJva2U6Z3JlZW4sc3Ryb2tlLXdpZHRoOjYuNXB4OyIsIm1lcm1haWQiOiJ7XCJhdXRvU3luY1wiOnRydWV9In0=

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"control-flow":{".meta":{},"controlFlow":{"returns":[],"entryPoints":[0],"exitPoints":[5],"breaks":[],"nexts":[],"graph":{"roots":[0,1,5],"vtxInfos":[[0,[2,0]],[1,[1,1]],[5,[1,5]]],"bbChildren":[],"edgeInfos":[[0,[[1,0]]],[1,[[5,0]]]],"mayHaveBasicBlocks":false}}},".meta":{}}
```

</details>

</details>

this produces:

```mermaid
flowchart LR
    n0(["`RLogical (0)
**TRUE**`"])
    n1["`RNumber (1)
**1**`"]
    n5["`RIfThenElse (5)
**if(TRUE) 1 else 2**`"]
    n0 -->|"flows to"| n1
    n1 -->|"flows to"| n5
    style n0 stroke:cyan,stroke-width:6.5px;    style n5 stroke:green,stroke-width:6.5px;
```

_(The analysis ran (including the dataflow analysis, normalization, and parsing with the [r-shell](https://github.com/flowr-analysis/flowr/wiki/Engines) engine) within the generation environment.
We used the following simplifications: `unique-cf-sets`, `analyze-dead-code`, `remove-dead-code` .
	)_

<h3 id="Options">Options</h3>

Besides its `type`, the query takes:

| Option | Type | Required | Description |
|---|---|---|---|
| `config` | object | no | Optional configuration for the control flow query. |

<h3 id="Result">Result</h3>

The query answers with <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/control-flow-query/control-flow-query-format.ts#L31"><code>ControlFlowQueryResult</code></a>, made up of the types below (click one to see its definition):

```mermaid
classDiagram
direction LR
class ControlFlowQueryResult{
    controlFlow#58; ControlFlowInformation
}
click ControlFlowQueryResult href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/control-flow-query/control-flow-query-format.ts#L31" ""
class ControlFlowInformation{
    returns#58; NodeId#91;#93;
    breaks#58; NodeId#91;#93;
    nexts#58; NodeId#91;#93;
    entryPoints#58; NodeId#91;#93;
    exitPoints#58; NodeId#91;#93;
    graph#58; ControlFlowGraph#60;Vertex#62;
}
click ControlFlowInformation href "https://github.com/flowr-analysis/flowr/tree/main/src/control-flow/control-flow-graph.ts#L803" "Summarizes the control information of a program"
ControlFlowQueryResult --> ControlFlowInformation : controlFlow
```

<details><summary style="color:gray">What the fields mean</summary>

| Type | Field | Meaning |
|---|---|---|
| `ControlFlowInformation` | `returns` | all active 'return'(-like) unconditional jumps |
| `ControlFlowInformation` | `breaks` | all active 'break'(-like) unconditional jumps |
| `ControlFlowInformation` | `nexts` | all active 'next'(-like) unconditional jumps |
| `ControlFlowInformation` | `entryPoints` | intended to construct a hammock graph, with 0 exit points representing a block that should not be part of the CFG (like a comment) |
| `ControlFlowInformation` | `exitPoints` | See <code>entryPoints</code> |
| `ControlFlowInformation` | `graph` | the control flow graph summarizing the flow information |

</details>

<h3 id="Examples">Examples</h3>

<h4 id="The_32_branches_32_of_32_an_32_if">The branches of an if</h4>

The control flow graph branches at the condition of the `if`: one edge leads to `x <- 1`, the other to `x <- 2`, and both meet again before `print`.

```r
if(a) x <- 1 else x <- 2
print(x)
```

```json
[ { "type": "control-flow" } ]
```

(This can be shortened to `@control-flow` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **control-flow**\
&nbsp;&nbsp;&nbsp;╰ CFG: https://mermaid.live/view#base64:eyJjb2RlIjoiZmxvd2NoYXJ0IFREXG4gICAgbjAoW1wiYFJTeW1ib2wgKDApXG4qKmEqKmBcIl0pXG4gICAgbjIoW1wiYFJOdW1iZXIgKDIpXG4qKjEqKmBcIl0pXG4gICAgbjEoW1wiYFJTeW1ib2wgKDEpXG4qKngqKmBcIl0pXG4gICAgbjNbXCJgUkJpbmFyeU9wICgzKVxuKip4ICM2MDsjNDU7IDEqKmBcIl1cbiAgICBuNihbXCJgUk51bWJlciAoNilcbioqMioqYFwiXSlcbiAgICBuNShbXCJgUlN5bWJvbCAoNSlcbioqeCoqYFwiXSlcbiAgICBuN1tcImBSQmluYXJ5T3AgKDcpXG4qKnggIzYwOyM0NTsgMioqYFwiXVxuICAgIG45W1wiYFJJZlRoZW5FbHNlICg5KVxuKippZihhKSB4ICM2MDsjNDU7IDEgZWxzZSB4ICM2MDsjNDU7IDIqKmBcIl1cbiAgICBuMTEoW1wiYFJTeW1ib2wgKDExKVxuKip4KipgXCJdKVxuICAgIG4xM1tcImBSRnVuY3Rpb25DYWxsICgxMylcbioqcHJpbnQoeCkqKmBcIl1cbiAgICBuMyAtLT58XCJmbG93cyB0b1wifCBuOVxuICAgIG4yIC0tPnxcImZsb3dzIHRvXCJ8IG4xXG4gICAgbjEgLS0+fFwiZmxvd3MgdG9cInwgbjNcbiAgICBuOSAtLT58XCJmbG93cyB0b1wifCBuMTFcbiAgICBuNyAtLT58XCJmbG93cyB0b1wifCBuOVxuICAgIG42IC0tPnxcImZsb3dzIHRvXCJ8IG41XG4gICAgbjUgLS0+fFwiZmxvd3MgdG9cInwgbjdcbiAgICBuMCAtLi0+fFwiYnJhbmNoIG9uIGEgKDApIGlmIFRcInwgbjJcbiAgICBuMCAtLi0+fFwiYnJhbmNoIG9uIGEgKDApIGlmIEZcInwgbjZcbiAgICBuMTEgLS0+fFwiZmxvd3MgdG9cInwgbjEzXG4gICAgc3R5bGUgbjAgc3Ryb2tlOmN5YW4sc3Ryb2tlLXdpZHRoOjYuNXB4OyAgICBzdHlsZSBuMTMgc3Ryb2tlOmdyZWVuLHN0cm9rZS13aWR0aDo2LjVweDsiLCJtZXJtYWlkIjoie1wiYXV0b1N5bmNcIjp0cnVlfSJ9

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"control-flow":{".meta":{},"controlFlow":{"graph":{"roots":[0,2,1,3,6,5,7,9,11,13],"vtxInfos":[[0,[2,0]],[2,[2,2]],[1,[2,1]],[3,[1,3]],[6,[2,6]],[5,[2,5]],[7,[1,7]],[9,[1,9]],[11,[2,11]],[13,[1,13]]],"bbChildren":[],"edgeInfos":[[3,[[9,0]]],[2,[[1,0]]],[1,[[3,0]]],[9,[[11,0]]],[7,[[9,0]]],[6,[[5,0]]],[5,[[7,0]]],[0,[[2,{"id":9,"when":true}],[6,{"id":9,"when":false}]]],[11,[[13,0]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[13],"returns":[],"breaks":[],"nexts":[]}},".meta":{}}
```

</details>

</details>

<h4 id="Basic_32_blocks">Basic blocks</h4>

`simplificationPasses` runs only the passes named. `to-basic-blocks` merges the two statements, which always run one after the other, into one block.

```r
x <- 1
y <- 2
```

```json
[ { "type": "control-flow",   "config": { "simplificationPasses": [ "to-basic-blocks" ] } } ]
```

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **control-flow**\
&nbsp;&nbsp;&nbsp;╰ CFG: https://mermaid.live/view#base64:eyJjb2RlIjoiZmxvd2NoYXJ0IFREXG4gICAgc3ViZ3JhcGggbmJiLTEgW0Jsb2NrIGJiLTFdXG4gICAgICAgIGRpcmVjdGlvbiBUQlxuICAgIG4xKFtcImBSTnVtYmVyICgxKVxuKioxKipgXCJdKVxuICAgIG4wKFtcImBSU3ltYm9sICgwKVxuKip4KipgXCJdKVxuICAgIG4xIC0tPiBuMFxuICAgIG4yW1wiYFJCaW5hcnlPcCAoMilcbioqeCAjNjA7IzQ1OyAxKipgXCJdXG4gICAgbjAgLS0+IG4yXG4gICAgbjQoW1wiYFJOdW1iZXIgKDQpXG4qKjIqKmBcIl0pXG4gICAgbjIgLS0+IG40XG4gICAgbjMoW1wiYFJTeW1ib2wgKDMpXG4qKnkqKmBcIl0pXG4gICAgbjQgLS0+IG4zXG4gICAgbjVbXCJgUkJpbmFyeU9wICg1KVxuKip5ICM2MDsjNDU7IDIqKmBcIl1cbiAgICBuMyAtLT4gbjVcbiAgICBlbmRcbiAgICBzdHlsZSBuYmItMSBzdHJva2U6Y3lhbixzdHJva2Utd2lkdGg6Ni41cHg7ICAgIHN0eWxlIG5iYi0xIHN0cm9rZTpncmVlbixzdHJva2Utd2lkdGg6Ni41cHg7IiwibWVybWFpZCI6IntcImF1dG9TeW5jXCI6dHJ1ZX0ifQ==

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"control-flow":{".meta":{},"controlFlow":{"graph":{"roots":["bb-1"],"vtxInfos":[["bb-1",[3,"bb-1",[[2,1],[2,0],[1,2],[2,4],[2,3],[1,5]]]]],"bbChildren":[[1,"bb-1"],[0,"bb-1"],[2,"bb-1"],[4,"bb-1"],[3,"bb-1"],[5,"bb-1"]],"edgeInfos":[],"mayHaveBasicBlocks":true},"entryPoints":["bb-1"],"exitPoints":["bb-1"],"returns":[],"breaks":[],"nexts":[]}},".meta":{}}
```

</details>

</details>

<details>

<summary style="color:gray">Implementation Details</summary>

The Control-Flow Query is executed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/control-flow-query/control-flow-query-format.ts#L12"><code><span title="Executes the control flow query with the given simplification passes.">executeControlFlowQuery</span></code></a>.

</details>