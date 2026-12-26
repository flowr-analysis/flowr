_<span title="an overview of flowR's search API">Generated</span> from '[wiki-search.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-search.ts "src/documentation/wiki-search.ts")' on 2026-12-26, 07:26:13 UTC (v2.17.23, R v4.6.2), do not edit directly._

This page briefly summarizes flowR's search API which provides a set of functions to search for nodes in the [Dataflow Graph](https://github.com/flowr-analysis/flowr/wiki/Dataflow-Graph) and the
[Normalized AST](https://github.com/flowr-analysis/flowr/wiki/Normalized-AST) of a given R code (the search will always consider both, with respect to your search query).
Please see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page for more information on how to access this API.
Within code, you can execute a search using the <a href="https://github.com/flowr-analysis/flowr/tree/main/src/search/flowr-search-executor.ts#L24"><code><span title="Run a search with the given search query and data.">runSearch</span></code></a> function.

For an initial motivation, let's have a look at the following example:

```ts
Q.get({"name":"x"})
```

<details style="color:gray"> <summary>Search Visualization</summary>

```mermaid
flowchart LR
0("<b>get</b>(filter: #123;#34;name#34;#58;#34;x#34;#125;)<br/>_generator_")
```

In the code:

```r
x <- x * x
```

<details style="color:gray"> <summary>JSON Representation</summary>

```json
{"generator":{"type":"generator","name":"get","args":{"filter":{"name":"x"}}},"search":[]}
```

</details>

</details>

 <details> <summary style="color:gray">Show Results</summary>

The query returns the following vetices (all references to `x` in the code):
<b>0 ('x')</b> at L1.1, <b>1 ('x')</b> at L1.6, <b>2 ('x')</b> at L1.10

The search ran (including parsing and normalization and the query) within the generation environment.

The returned results are highlighted thick and blue within the dataflow graph:

```mermaid
flowchart LR
    1(["`*#91;RSymbol#93;* **x**
      *1.6* (**id: 1**)`"])
    style 1 stroke:teal,stroke-width:7px,stroke-opacity:.8; 
    2(["`*#91;RSymbol#93;* **x**
      *1.10* (**id: 2**)`"])
    style 2 stroke:teal,stroke-width:7px,stroke-opacity:.8; 
    3[["`*#91;RBinaryOp#93;* base#58;#58;**#42;**
      *1.6-10* (**id: 3**)
    arg: (1, 2)`"]]
    built-in:_42_["`Built-In:
#42;`"]
    style built-in:_42_ stroke:gray,fill:gray,stroke-width:2px,opacity:.8;
    0["`*#91;RSymbol#93;* **x**
      *1.1* (**id: 0**, v: 3)`"]
    style 0 stroke:teal,stroke-width:7px,stroke-opacity:.8; 
    4[["`*#91;RBinaryOp#93;* base#58;#58;**#60;#45;**
      *1.1-10* (**id: 4**)
    arg: (0, 3)`"]]
    built-in:_60_-["`Built-In:
#60;#45;`"]
    style built-in:_60_- stroke:gray,fill:gray,stroke-width:2px,opacity:.8;
    1 -.->|"flow"| 2
    linkStyle 0 stroke:gray,color:gray;
    2 -.->|"flow"| 3
    linkStyle 1 stroke:gray,color:gray;
    3 -->|"reads, arg"| 1
    3 -->|"reads, arg"| 2
    3 -.->|"flow"| 0
    linkStyle 4 stroke:gray,color:gray;
    3 -.->|"reads, calls"| built-in:_42_
    linkStyle 5 stroke:gray;
    0 -->|"defined-by, flow"| 4
    0 -->|"defined-by"| 3
    4 -->|"reads, arg"| 3
    4 -->|"returns, arg"| 0
    4 -.->|"reads, calls"| built-in:_60_-
    linkStyle 10 stroke:gray;
```

(The analysis ran (parse and normalize with the [r-shell](https://github.com/flowr-analysis/flowr/wiki/Engines) engine) in the generation environment. No [signature database](https://github.com/flowr-analysis/flowr/wiki/Signature-Database) is mounted, so `library()` attaches no exports (base-R names are still qualified, e.g., `stats::acf`).)

</details>

This returns all references to the variable `x` in the code.
However, the search API is not limited to simple variable references and can do much more.

For example, let's have every definition of `x` in the code but the first one:

```ts
Q.get({"name":"x"}).filter(VertexType.VariableDefinition).skip(1)
```

<details style="color:gray"> <summary>Search Visualization</summary>

```mermaid
flowchart LR
0("<b>get</b>(filter: #123;#34;name#34;#58;#34;x#34;#125;)<br/>_generator_") --> 1["<b>filter</b>(filter: #34;vdef#34;)<br/>_transformer_"] --> 2["<b>skip</b>(count: 1)<br/>_transformer_"]
```

In the code:

```r
x <- x * x
print(x)
x <- y <- 3
print(x)
x <- 2
```

<details style="color:gray"> <summary>JSON Representation</summary>

```json
{"generator":{"type":"generator","name":"get","args":{"filter":{"name":"x"}}},"search":[{"type":"transformer","name":"filter","args":{"filter":"vdef"}},{"type":"transformer","name":"skip","args":{"count":1}}]}
```

</details>

</details>

 <details> <summary style="color:gray">Show Results</summary>

The query returns the following vetices (all references to `x` in the code):
<b>9 ('x')</b> at L3.1, <b>18 ('x')</b> at L5.1

The search ran (including parsing and normalization and the query) within the generation environment.

The returned results are highlighted thick and blue within the dataflow graph:

```mermaid
flowchart LR
    1(["`*#91;RSymbol#93;* **x**
      *1.6* (**id: 1**)`"])
    2(["`*#91;RSymbol#93;* **x**
      *1.10* (**id: 2**)`"])
    3[["`*#91;RBinaryOp#93;* base#58;#58;**#42;**
      *1.6-10* (**id: 3**)
    arg: (1, 2)`"]]
    built-in:_42_["`Built-In:
#42;`"]
    style built-in:_42_ stroke:gray,fill:gray,stroke-width:2px,opacity:.8;
    0["`*#91;RSymbol#93;* **x**
      *1.1* (**id: 0**, v: 3)`"]
    4[["`*#91;RBinaryOp#93;* base#58;#58;**#60;#45;**
      *1.1-10* (**id: 4**)
    arg: (0, 3)`"]]
    built-in:_60_-["`Built-In:
#60;#45;`"]
    style built-in:_60_- stroke:gray,fill:gray,stroke-width:2px,opacity:.8;
    6(["`*#91;RSymbol#93;* **x**
      *2.7* (**id: 6**)`"])
    8[["`*#91;RFunctionCall#93;* base#58;#58;**print**
      *2.1-8* (**id: 8**)
    arg: (6)`"]]
    built-in:print["`Built-In:
print`"]
    style built-in:print stroke:gray,fill:gray,stroke-width:2px,opacity:.8;
    11{{"`*#91;RNumber#93;* **3**
      *3.11* (**id: 11**)`"}}
    10["`*#91;RSymbol#93;* **y**
      *3.6* (**id: 10**, v: 11)`"]
    12[["`*#91;RBinaryOp#93;* base#58;#58;**#60;#45;**
      *3.6-11* (**id: 12**)
    arg: (10, 11)`"]]
    9["`*#91;RSymbol#93;* **x**
      *3.1* (**id: 9**, v: 12)`"]
    style 9 stroke:teal,stroke-width:7px,stroke-opacity:.8; 
    13[["`*#91;RBinaryOp#93;* base#58;#58;**#60;#45;**
      *3.1-11* (**id: 13**)
    arg: (9, 12)`"]]
    15(["`*#91;RSymbol#93;* **x**
      *4.7* (**id: 15**)`"])
    17[["`*#91;RFunctionCall#93;* base#58;#58;**print**
      *4.1-8* (**id: 17**)
    arg: (15)`"]]
    19{{"`*#91;RNumber#93;* **2**
      *5.6* (**id: 19**)`"}}
    18["`*#91;RSymbol#93;* **x**
      *5.1* (**id: 18**, v: 19)`"]
    style 18 stroke:teal,stroke-width:7px,stroke-opacity:.8; 
    20[["`*#91;RBinaryOp#93;* base#58;#58;**#60;#45;**
      *5.1-6* (**id: 20**)
    arg: (18, 19)`"]]
    1 -.->|"flow"| 2
    linkStyle 0 stroke:gray,color:gray;
    2 -.->|"flow"| 3
    linkStyle 1 stroke:gray,color:gray;
    3 -->|"reads, arg"| 1
    3 -->|"reads, arg"| 2
    3 -.->|"flow"| 0
    linkStyle 4 stroke:gray,color:gray;
    3 -.->|"reads, calls"| built-in:_42_
    linkStyle 5 stroke:gray;
    0 -->|"defined-by, flow"| 4
    0 -->|"defined-by"| 3
    4 -->|"reads, arg"| 3
    4 -->|"returns, arg"| 0
    4 -.->|"reads, calls"| built-in:_60_-
    linkStyle 10 stroke:gray;
    4 -.->|"flow"| 6
    linkStyle 11 stroke:gray,color:gray;
    6 -->|"reads"| 0
    6 -.->|"flow"| 8
    linkStyle 13 stroke:gray,color:gray;
    8 -->|"reads, returns, arg"| 6
    8 -.->|"reads, calls"| built-in:print
    linkStyle 15 stroke:gray;
    8 -.->|"flow"| 11
    linkStyle 16 stroke:gray,color:gray;
    11 -.->|"flow"| 10
    linkStyle 17 stroke:gray,color:gray;
    10 -->|"defined-by, flow"| 12
    10 -->|"defined-by"| 11
    12 -->|"reads, arg"| 11
    12 -->|"returns, arg"| 10
    12 -.->|"flow"| 9
    linkStyle 22 stroke:gray,color:gray;
    12 -.->|"reads, calls"| built-in:_60_-
    linkStyle 23 stroke:gray;
    9 -->|"defined-by, flow"| 13
    9 -->|"defined-by"| 12
    13 -->|"reads, arg"| 12
    13 -->|"returns, arg"| 9
    13 -.->|"reads, calls"| built-in:_60_-
    linkStyle 28 stroke:gray;
    13 -.->|"flow"| 15
    linkStyle 29 stroke:gray,color:gray;
    15 -->|"reads"| 9
    15 -.->|"flow"| 17
    linkStyle 31 stroke:gray,color:gray;
    17 -->|"reads, returns, arg"| 15
    17 -.->|"reads, calls"| built-in:print
    linkStyle 33 stroke:gray;
    17 -.->|"flow"| 19
    linkStyle 34 stroke:gray,color:gray;
    19 -.->|"flow"| 18
    linkStyle 35 stroke:gray,color:gray;
    18 -->|"defined-by, flow"| 20
    18 -->|"defined-by"| 19
    20 -->|"reads, arg"| 19
    20 -->|"returns, arg"| 18
    20 -.->|"reads, calls"| built-in:_60_-
    linkStyle 40 stroke:gray;
```

(The analysis ran (parse and normalize with the [r-shell](https://github.com/flowr-analysis/flowr/wiki/Engines) engine) in the generation environment. No [signature database](https://github.com/flowr-analysis/flowr/wiki/Signature-Database) is mounted, so `library()` attaches no exports (base-R names are still qualified, e.g., `stats::acf`).)

</details>

In summary, every search has two parts. It is initialized with a _generator_ (such as `Q.var('x')`)
and can be further refined with _transformers_ or _modifiers_.
Such queries can be constructed starting from the <a href="https://github.com/flowr-analysis/flowr/tree/main/src/search/flowr-search-builder.ts#L157"><code><span title="This is the root object to use for creating searches. See the FlowrSearchGenerator for the available methods. After the query is generated, you can use what is provided by the FlowrSearchBuilder to further refine the search.">Q</span></code></a> object (backed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/search/flowr-search-builder.ts#L37"><code><span title="This object holds all the methods to generate search queries. For compatibility, please use the Q identifier object to access these methods.">FlowrSearchGenerator</span></code></a>) and
are fully serializable so you can use them when communicating with the [Query API](https://github.com/flowr-analysis/flowr/wiki/Query-API).
The one exception are regular expressions in the arguments of a filter, which report an error instead of selecting something else.

## Composing Filters and Enrichments

A filter is a vertex type, a node type, or one of the named filters below. Combine them with <a href="https://github.com/flowr-analysis/flowr/tree/main/src/search/flowr-search-filters.ts#L204"><code>FlowrFilterCombinator</code></a> (`F.and`, `F.or`, `F.xor`, and `F.not`).

For example, these are all calls of `stop` that are part of a function:

```ts
Q.all().filter({"name":"calls","args":{"names":["stop"]}}).filter({"name":"within","args":{"type":"RFunctionDefinition"}})
```

<details style="color:gray"> <summary>Search Visualization</summary>

```mermaid
flowchart LR
0("<b>all</b>()<br/>_generator_") --> 1["<b>filter</b>(filter: #123;#34;name#34;#58;#34;calls#34;,#34;args#34;#58;#123;#34;names#34;#58;#91;#34;stop#34;#93;#125;#125;)<br/>_transformer_"] --> 2["<b>filter</b>(filter: #123;#34;name#34;#58;#34;within#34;,#34;args#34;#58;#123;#34;type#34;#58;#34;RFunctionDefinition#34;#125;#125;)<br/>_transformer_"]
```

In the code:

```r
if(u) stop("a")
f <- function(x) stop(x)
```

<details style="color:gray"> <summary>JSON Representation</summary>

```json
{"generator":{"type":"generator","name":"all"},"search":[{"type":"transformer","name":"filter","args":{"filter":{"name":"calls","args":{"names":["stop"]}}}},{"type":"transformer","name":"filter","args":{"filter":{"name":"within","args":{"type":"RFunctionDefinition"}}}}]}
```

</details>

</details>

 <details> <summary style="color:gray">Show Results</summary>

The query returns the following vetices (all references to `x` in the code):
<b>13 ('stop')</b> at L2.18-21

The search ran (including parsing and normalization and the query) within the generation environment.

The returned results are highlighted thick and blue within the dataflow graph:

```mermaid
flowchart LR
    0(["`*#91;RSymbol#93;* **u**
      *1.4* (**id: 0**)`"])
    2{{"`*#91;RString#93;* **#34;a#34;**
      *1.12-14* (**id: 2**)`"}}
    4[["`*#91;RFunctionCall#93;* base#58;#58;**stop**
      *1.7-15* (**id: 4**, 6+)
    arg: (2)`"]]
    built-in:stop["`Built-In:
stop`"]
    style built-in:stop stroke:gray,fill:gray,stroke-width:2px,opacity:.8;
    6[["`*#91;RIfThenElse#93;* base#58;#58;**if**
      *1.1-15* (**id: 6**)
    arg: (0, 4, #91;empty#93;)`"]]
    built-in:if["`Built-In:
if`"]
    style built-in:if stroke:gray,fill:gray,stroke-width:2px,opacity:.8;
    15["`*#91;RFunctionDefinition#93;* **function**
      *2.6-24* (**id: 15**)`"]

subgraph "flow-15" [function 15]
    8["`*#91;RSymbol#93;* **x**
      *2.15* (**id: 8**, v: )`"]
    11(["`*#91;RSymbol#93;* **x**
      *2.23* (**id: 11**)`"])
    13[["`*#91;RFunctionCall#93;* base#58;#58;**stop**
      *2.18-24* (**id: 13**)
    arg: (11)`"]]
    style 13 stroke:teal,stroke-width:7px,stroke-opacity:.8; 
    built-in:stop["`Built-In:
stop`"]
    style built-in:stop stroke:gray,fill:gray,stroke-width:2px,opacity:.8;
end
    7["`*#91;RSymbol#93;* **f**
      *2.1* (**id: 7**, 6-, v: 15)`"]
    16[["`*#91;RBinaryOp#93;* base#58;#58;**#60;#45;**
      *2.1-24* (**id: 16**, 6-)
    arg: (7, 15)`"]]
    built-in:_60_-["`Built-In:
#60;#45;`"]
    style built-in:_60_- stroke:gray,fill:gray,stroke-width:2px,opacity:.8;
    0 -.->|"branch (when: true)"| 2
    linkStyle 0 stroke:gray,color:gray;
    0 -.->|"branch (when: false)"| 6
    linkStyle 1 stroke:gray,color:gray;
    2 -.->|"flow"| 4
    linkStyle 2 stroke:gray,color:gray;
    4 -->|"arg"| 2
    4 -.->|"reads, calls"| built-in:stop
    linkStyle 4 stroke:gray;
    6 -->|"returns, arg"| 4
    6 -->|"reads, arg"| 0
    6 -.->|"reads, calls"| built-in:if
    linkStyle 7 stroke:gray;
    6 -.->|"flow"| 15
    linkStyle 8 stroke:gray,color:gray;
    8 -.->|"flow"| 11
    linkStyle 0 stroke:gray,color:gray;
    11 -->|"reads"| 8
    11 -.->|"flow"| 13
    linkStyle 2 stroke:gray,color:gray;
    13 -->|"reads, arg"| 11
    13 -.->|"reads, calls"| built-in:stop
    linkStyle 4 stroke:gray;
15 -.-|function| flow-15

    15 -.->|"flow"| 7
    linkStyle 15 stroke:gray,color:gray;
    7 -->|"defined-by, flow"| 16
    7 -->|"defined-by"| 15
    16 -->|"reads, arg"| 15
    16 -->|"returns, arg"| 7
    16 -.->|"reads, calls"| built-in:_60_-
    linkStyle 20 stroke:gray;
```

(The analysis ran (parse and normalize with the [r-shell](https://github.com/flowr-analysis/flowr/wiki/Engines) engine) in the generation environment. No [signature database](https://github.com/flowr-analysis/flowr/wiki/Signature-Database) is mounted, so `library()` attaches no exports (base-R names are still qualified, e.g., `stats::acf`).)

</details>

An enrichment attaches further information to all elements at once. `.with` keeps the elements, `.to` continues with the nodes the enrichment found.
This continues with the functions that are called:

```ts
Q.all().filter(VertexType.FunctionCall).with("call-targets", undefined).map("enrichment", "call-targets")
```

<details style="color:gray"> <summary>Search Visualization</summary>

```mermaid
flowchart LR
0("<b>all</b>()<br/>_generator_") --> 1["<b>filter</b>(filter: #34;fcall#34;)<br/>_transformer_"] --> 2["<b>with</b>(info: #34;call#45;targets#34;)<br/>_transformer_"] --> 3["<b>map</b>(mapper: #34;enrichment#34;, args: #34;call#45;targets#34;)<br/>_transformer_"]
```

In the code:

```r
f <- function(x) x
f(2)
```

<details style="color:gray"> <summary>JSON Representation</summary>

```json
{"generator":{"type":"generator","name":"all"},"search":[{"type":"transformer","name":"filter","args":{"filter":"fcall"}},{"type":"transformer","name":"with","args":{"info":"call-targets"}},{"type":"transformer","name":"map","args":{"mapper":"enrichment","args":"call-targets"}}]}
```

</details>

</details>

 <details> <summary style="color:gray">Show Results</summary>

The query returns the following vetices (all references to `x` in the code):
<b>5 ('function')</b> at L1.6-13

The search ran (including parsing and normalization and the query) within the generation environment.

The returned results are highlighted thick and blue within the dataflow graph:

```mermaid
flowchart LR
    5["`*#91;RFunctionDefinition#93;* **function**
      *1.6-18* (**id: 5**)`"]
    style 5 stroke:teal,stroke-width:7px,stroke-opacity:.8; 

subgraph "flow-5" [function 5]
    1["`*#91;RSymbol#93;* **x**
      *1.15* (**id: 1**, v: )`"]
    3(["`*#91;RSymbol#93;* **x**
      *1.18* (**id: 3**)`"])
end
    0["`*#91;RSymbol#93;* **f**
      *1.1* (**id: 0**, v: 5)`"]
    6[["`*#91;RBinaryOp#93;* base#58;#58;**#60;#45;**
      *1.1-18* (**id: 6**)
    arg: (0, 5)`"]]
    built-in:_60_-["`Built-In:
#60;#45;`"]
    style built-in:_60_- stroke:gray,fill:gray,stroke-width:2px,opacity:.8;
    8{{"`*#91;RNumber#93;* **2**
      *2.3* (**id: 8**, 10+)`"}}
    %% Environment of 10 [level: 0]:
    %% Built-in
    %% 1----------------------------------------
    %%   f: {**f** (id: 0, type: Function, def. @6)}
    10[["`*#91;RFunctionCall#93;* **f**
      *2.1-4* (**id: 10**)
    arg: (8)`"]]
    1 -.->|"flow"| 3
    linkStyle 0 stroke:gray,color:gray;
    1 -->|"def-by-on-call"| 8
    3 -->|"reads"| 1
5 -.-|function| flow-5

    5 -.->|"flow"| 0
    linkStyle 4 stroke:gray,color:gray;
    0 -->|"defined-by, flow"| 6
    0 -->|"defined-by"| 5
    6 -->|"reads, arg"| 5
    6 -->|"returns, arg"| 0
    6 -.->|"reads, calls"| built-in:_60_-
    linkStyle 9 stroke:gray;
    6 -.->|"flow"| 8
    linkStyle 10 stroke:gray,color:gray;
    8 -.->|"flow"| 10
    linkStyle 11 stroke:gray,color:gray;
    8 -->|"def-on-call"| 1
    10 -->|"reads, arg"| 8
    10 -->|"reads"| 0
    10 -->|"returns"| 3
    10 -->|"calls"| 5
```

(The analysis ran (parse and normalize with the [r-shell](https://github.com/flowr-analysis/flowr/wiki/Engines) engine) in the generation environment. No [signature database](https://github.com/flowr-analysis/flowr/wiki/Signature-Database) is mounted, so `library()` attaches no exports (base-R names are still qualified, e.g., `stats::acf`).)

</details>

## File Path Filtering

Many convenience functions and the `get` generator support filtering by file path using the `filePathRegex` parameter.
This is useful when you want to search for nodes only in specific files.
Additionally, inline code (code without a file path) is treated as having an empty path `""` for regex matching purposes.

The <a href="https://github.com/flowr-analysis/flowr/tree/main/src/search/flowr-search-builder.ts#L37"><code><span title="This object holds all the methods to generate search queries. For compatibility, please use the Q identifier object to access these methods.">FlowrSearchGenerator</span></code></a> provides several convenience functions for searching variables with file path filtering.
<a href="https://github.com/flowr-analysis/flowr/tree/main/src/search/flowr-search-builder.ts#L130"><code><span title="Short form of get with only the name filter: get({name}).">FlowrSearchGenerator::<b>var</b></span></code></a> and other functions like <a href="https://github.com/flowr-analysis/flowr/tree/main/src/search/flowr-search-builder.ts#L77"><code><span title="Returns all elements that match the given filters . You may pass a negative line number to count from the back. Please note that this is currently only working for single files, it approximates over the nodes, and it is not to be used for 'production'.">FlowrSearchGenerator::<b>get</b></span></code></a>
also allow you to pass in a regex to only match files that fit your specified pattern! 

We offer the following generators:

- <a href="https://github.com/flowr-analysis/flowr/tree/main/src/search/flowr-search-builder.ts#L71"><code><span title="Returns all elements (nodes/dataflow vertices) from the given data without any (or with a filename filter).">FlowrSearchGenerator::<b>all</b></span></code></a>\
Returns all elements (nodes/dataflow vertices) from the given data without any (or with a filename filter).
- <a href="https://github.com/flowr-analysis/flowr/tree/main/src/search/flowr-search-builder.ts#L89"><code><span title="Returns all elements that match the given criteria (e.g., criterion('2@x', '3@<-'), to retrieve the first use of x in the second line and the first <- assignment in the third line). This will throw an error, if any criteria cannot be resolved to an id.">FlowrSearchGenerator::<b>criterion</b></span></code></a>\
Returns all elements that match the given
<code>criteria</code>
(e.g., `criterion('2@x', '3@<-')`,
to retrieve the first use of `x` in the second line and the first `<-` assignment in the third line).
This will throw an error, if any criteria cannot be resolved to an id.
- <a href="https://github.com/flowr-analysis/flowr/tree/main/src/search/flowr-search-builder.ts#L146"><code><span title="Taking all elements into account, only returns the elements that match the given filter. Alternative to Q.all().filter()">FlowrSearchGenerator::<b>filter</b></span></code></a>\
Taking all elements into account, only returns the elements that match the given filter.
Alternative to Q.all().filter()
- <a href="https://github.com/flowr-analysis/flowr/tree/main/src/search/flowr-search-builder.ts#L44"><code><span title="Initialize a search query with the given elements. <b>This is not intended to serialize well</b> wrt. the nodes, see FlowrSearchGenerator.criterion for a serializable alternative (passing the ids with $id).">FlowrSearchGenerator::<b>from</b></span></code></a>\
Initialize a search query with the given elements.
<b>This is not intended to serialize well</b> wrt. the nodes,
see
<code>FlowrSearchGenerator.criterion</code>
for a serializable alternative (passing the ids with `$id`).
- <a href="https://github.com/flowr-analysis/flowr/tree/main/src/search/flowr-search-builder.ts#L59"><code><span title="Initializes a new search query based on the results of the given JSON query or queries. Internally, the SupportedQuery#flattenInvolvedNodes function is used to flatten the resulting nodes of the query. Please note that, due to the fact that not every query involves dataflow nodes, the search may not contain any elements at all for certain queries. Keep in mind that the query runs when the search i...">FlowrSearchGenerator::<b>fromQuery</b></span></code></a>\
Initializes a new search query based on the results of the given JSON query or queries.
Internally, the
<code>SupportedQuery#flattenInvolvedNodes</code>
function is used to flatten the resulting nodes of the query.
Please note that, due to the fact that not every query involves dataflow nodes, the search may not contain any elements at all for certain queries.
Keep in mind that the query runs when the search is executed, which may be expensive (a `code-clones` query indexes
the whole project), and that the `certainty` is only passed on to queries that report their involved nodes by certainty.
- <a href="https://github.com/flowr-analysis/flowr/tree/main/src/search/flowr-search-builder.ts#L77"><code><span title="Returns all elements that match the given filters . You may pass a negative line number to count from the back. Please note that this is currently only working for single files, it approximates over the nodes, and it is not to be used for 'production'.">FlowrSearchGenerator::<b>get</b></span></code></a>\
Returns all elements that match the given
<code>filters</code>
.
You may pass a negative line number to count from the back.
Please note that this is currently only working for single files, it approximates over the nodes, and it is not to be used for "production".
- <a href="https://github.com/flowr-analysis/flowr/tree/main/src/search/flowr-search-builder.ts#L139"><code><span title="Short form of get with only the id filter: get({id}).">FlowrSearchGenerator::<b>id</b></span></code></a>\
Short form of
<code>get</code>
with only the
<code>id</code>
filter:
`get({id})`.
- <a href="https://github.com/flowr-analysis/flowr/tree/main/src/search/flowr-search-builder.ts#L101"><code><span title="Short form of get with only the line and column filters: get({line, column}). Please use locFuzzy for a fuzzy location search.">FlowrSearchGenerator::<b>loc</b></span></code></a>\
Short form of
<code>get</code>
with only the
<code>line</code>
and
<code>column</code>
filters:
`get({line, column})`. Please use
<code>locFuzzy</code>
for a fuzzy location search.
- <a href="https://github.com/flowr-analysis/flowr/tree/main/src/search/flowr-search-builder.ts#L111"><code><span title="Fuzzy variant of loc that matches any node whose source range contains the given position.">FlowrSearchGenerator::<b>locFuzzy</b></span></code></a>\
Fuzzy variant of
<code>loc</code>
that matches any node whose source range contains the given position.
- <a href="https://github.com/flowr-analysis/flowr/tree/main/src/search/flowr-search-builder.ts#L67"><code><span title="Initializes a new search query based on the results of the given tree-sitter syntax query. Please note that this search generator is incompatible with the RShell parser and only works when using flowR with the TreeSitterExecutor .">FlowrSearchGenerator::<b>syntax</b></span></code></a>\
Initializes a new search query based on the results of the given tree-sitter syntax query.
Please note that this search generator is incompatible with the
<code>RShell</code>
parser and only works when using flowR with the
<code>TreeSitterExecutor</code>
.
- <a href="https://github.com/flowr-analysis/flowr/tree/main/src/search/flowr-search-builder.ts#L130"><code><span title="Short form of get with only the name filter: get({name}).">FlowrSearchGenerator::<b>var</b></span></code></a>\
Short form of
<code>get</code>
with only the
<code>name</code>
filter:
`get({name})`.
- <a href="https://github.com/flowr-analysis/flowr/tree/main/src/search/flowr-search-builder.ts#L121"><code><span title="Short form of get with only the name and line filters: get({name, line}).">FlowrSearchGenerator::<b>varInLine</b></span></code></a>\
Short form of
<code>get</code>
with only the
<code>name</code>
and
<code>line</code>
filters:
`get({name, line})`.

Likewise, we have a palette of _transformers_ and _modifiers_:

- <a href="https://github.com/flowr-analysis/flowr/tree/main/src/search/flowr-search-builder.ts#L288"><code><span title="Construct the final search (this may happen automatically with most search handlers).">FlowrSearchBuilder::<b>build</b></span></code></a>\
Construct the final search (this may happen automatically with most search handlers).
- <a href="https://github.com/flowr-analysis/flowr/tree/main/src/search/flowr-search-builder.ts#L199"><code><span title="only returns the elements that match the given filter.">FlowrSearchBuilder::<b>filter</b></span></code></a>\
only returns the elements that match the given filter.
- <a href="https://github.com/flowr-analysis/flowr/tree/main/src/search/flowr-search-builder.ts#L205"><code><span title="first either returns the first element of the search or nothing, if no elements are present.">FlowrSearchBuilder::<b>first</b></span></code></a>\
first either returns the first element of the search or nothing, if no elements are present.
- <a href="https://github.com/flowr-analysis/flowr/tree/main/src/search/flowr-search-builder.ts#L216"><code><span title="index returns the element at the given index if it exists">FlowrSearchBuilder::<b>index</b></span></code></a>\
index returns the element at the given index if it exists
- <a href="https://github.com/flowr-analysis/flowr/tree/main/src/search/flowr-search-builder.ts#L211"><code><span title="last either returns the last element of the search or nothing, if no elements are present.">FlowrSearchBuilder::<b>last</b></span></code></a>\
last either returns the last element of the search or nothing, if no elements are present.
- <a href="https://github.com/flowr-analysis/flowr/tree/main/src/search/flowr-search-builder.ts#L260"><code><span title="Maps the elements of the search to new values using the given mapper function.">FlowrSearchBuilder::<b>map</b></span></code></a>\
Maps the elements of the search to new values using the given mapper function.
- <a href="https://github.com/flowr-analysis/flowr/tree/main/src/search/flowr-search-builder.ts#L271"><code><span title="merge combines the search results with those of another search.">FlowrSearchBuilder::<b>merge</b></span></code></a>\
merge combines the search results with those of another search.
- <a href="https://github.com/flowr-analysis/flowr/tree/main/src/search/flowr-search-builder.ts#L243"><code><span title="select returns only the elements at the given indices.">FlowrSearchBuilder::<b>select</b></span></code></a>\
select returns only the elements at the given indices.
- <a href="https://github.com/flowr-analysis/flowr/tree/main/src/search/flowr-search-builder.ts#L236"><code><span title="skip returns all elements of the search except the first count ones.">FlowrSearchBuilder::<b>skip</b></span></code></a>\
skip returns all elements of the search except the first `count` ones.
- <a href="https://github.com/flowr-analysis/flowr/tree/main/src/search/flowr-search-builder.ts#L223"><code><span title="tail returns all elements of the search except the first one.">FlowrSearchBuilder::<b>tail</b></span></code></a>\
tail returns all elements of the search except the first one.
- <a href="https://github.com/flowr-analysis/flowr/tree/main/src/search/flowr-search-builder.ts#L229"><code><span title="take returns the first count elements of the search.">FlowrSearchBuilder::<b>take</b></span></code></a>\
take returns the first `count` elements of the search.
- <a href="https://github.com/flowr-analysis/flowr/tree/main/src/search/flowr-search-builder.ts#L266"><code><span title="A convenience function that combines with and the Mapper.Enrichment mapper to immediately add an enrichment and then map to its value(s).">FlowrSearchBuilder::<b>to</b></span></code></a>\
A convenience function that combines
<code>with</code>
and the
<code>Mapper.Enrichment</code>
mapper to immediately add an enrichment and then map to its value(s).
- <a href="https://github.com/flowr-analysis/flowr/tree/main/src/search/flowr-search-builder.ts#L279"><code><span title="Removes duplicate elements based on the ids of the elements.">FlowrSearchBuilder::<b>unique</b></span></code></a>\
Removes duplicate elements based on the ids of the elements.
- <a href="https://github.com/flowr-analysis/flowr/tree/main/src/search/flowr-search-builder.ts#L254"><code><span title="Adds the given enrichment to each element of the search. Added enrichments can later be retrieved using the enrichmentContent function.">FlowrSearchBuilder::<b>with</b></span></code></a>\
Adds the given enrichment to each element of the search.
Added enrichments can later be retrieved using the
<code>enrichmentContent</code>
function.

Every search (and consequently the search pipeline) works with an array of <a href="https://github.com/flowr-analysis/flowr/tree/main/src/search/flowr-search.ts#L16"><code><span title="Yes, for now we do technically not need a wrapper around the RNode, but this allows us to attach caches etc. just for the respective search.">FlowrSearchElement</span></code></a> (neatly wrapped in <a href="https://github.com/flowr-analysis/flowr/tree/main/src/search/flowr-search.ts#L70"><code><span title="Intentionally, we abstract away from an array to avoid the use of conventional typescript operations">FlowrSearchElements</span></code></a>).
Hence, even operations such as `.first` or `.last` return an array of elements (albeit with a single or no element).
The search API does its best to stay typesafe wrt. to the return type and the transformers in use. 
In addition, it offers optimizer passes to optimize the search pipeline before execution.
A search never has to know of them, they do not change what it finds, and the config options `optimize.simplifySearches` and `optimize.filterEarly` turn them off.
They are executed with `.build` which may happen automatically, whenever you want to run a search using <a href="https://github.com/flowr-analysis/flowr/tree/main/src/search/flowr-search-executor.ts#L24"><code><span title="Run a search with the given search query and data.">runSearch</span></code></a>.
