_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-12-24, 12:37:59 UTC (v2.17.23), do not edit directly._
<h2 id="Origin Query">Origin Query&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Query-API">overview</a>]</sup></h2>

Retrieve the origin of a variable, function call, ...\
_This query is requested with the type `origin`._\
Run in the REPL: `:query @origin (<criterion>)[f] <code | file://path>`

Use this query to find out where something comes from: the definitions a variable read may refer to, or the functions a call may run.
The result maps the criterion to a list of <a href="https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/origin/dfg-get-origin.ts#L71"><code>Origin</code></a>s, each with the `id` of the node it points to and a `type`
(a number of <a href="https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/origin/dfg-get-origin.ts#L10"><code>OriginType</code></a>): a read or write of a variable names its definitions, a call names the function definitions it may call
(for a built-in function, its name `fn` and the processor `proc` flowR handles it with), and a constant names itself.
Several origins mean that each of them is possible, like the two definitions of `x` after an `if` that may overwrite it.

With `direction: "forward"`, the query asks the other way round, for the _aliases_ of the element: everything that later holds the same value because it was assigned or passed on, like `g` after `g <- x`.
Use this to find every name a value lives on under, for example to see whether changing `x` affects what `h` holds. Other than the origins, the aliases are transitive:
with `x <- 1; g <- x; h <- g`, both `g` and `h` are aliases of `x`.
		
<h3 id="Options">Options</h3>

Besides its `type`, the query takes:

| Option | Type | Required | Description |
|---|---|---|---|
| `criterion` | string | yes | The slicing criterion of the node whose origin to find. |
| `direction` | "backward" \| "forward" | no | `backward` (default) asks where the value comes from, `forward` for its aliases, everything that later holds the same value. |

<h3 id="Aliases">Aliases</h3>

The following query types are no queries of their own. Each runs this query with the settings shown and reports only the part they ask for:

| Alias | Only another name for |
|---|---|
| `aliases` | [Origin Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Origin): `{"type":"origin","direction":"forward"}`, for several elements at once, given as `criteria` (answered with locations) or as `id` |

<h3 id="Result">Result</h3>

The query answers with <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/origin-query/origin-query-format.ts#L49"><code>OriginQueryResult</code></a>, made up of the types below (click one to see its definition):

```mermaid
classDiagram
direction LR
class OriginQueryResult{
    results#58; Record#60;string, Origin#91;#93; | undefined#62;
}
click OriginQueryResult href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/origin-query/origin-query-format.ts#L49" ""
class Origin{
    = SimpleOrigin | FunctionCallOrigin | BuiltInFunctionOrigin
}
click Origin href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/origin/dfg-get-origin.ts#L71" ""
class SimpleOrigin{
    type#58; OriginType.ReadVariableOrigin | OriginType.WriteVariableO...
    id#58; NodeId
}
click SimpleOrigin href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/origin/dfg-get-origin.ts#L31" "An origin that indicates that the definition is read, written, or simply a constant. These origins only reference the #39;direct#39; dependencies. There is no transitivity."
class FunctionCallOrigin{
    type#58; OriginType.FunctionCallOrigin
    id#58; NodeId
}
click FunctionCallOrigin href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/origin/dfg-get-origin.ts#L53" "Determines the (transitive) origin of a function call (i.e., all anonymous function definitions within the program that can be called)."
OriginQueryResult --> Origin : results
Origin --> SimpleOrigin
Origin --> FunctionCallOrigin
```

<h3 id="Examples">Examples</h3>

<h4 id="Where_32_a_32_read_32_comes_32_from">Where a read comes from</h4>

The origin of `x` read on line 2 points at the assignment on line 1.

```r
x <- 1
print(x)
```

```json
[ { "type": "origin",   "criterion": "2@x" } ]
```

 <details> <summary style="color:gray">Show Results</summary>

Query: **origin** (16 ms)\
&nbsp;&nbsp;&nbsp;╰ Origins for {2@x}\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ {"type":0,"id":0}

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

```json
{"origin":{".meta":{},"results":{"2@x":[{"type":0,"id":0}]}},".meta":{}}
```

</details>

</details>

<h4 id="The_32_origin_32_of_32_a_32_call">The origin of a call</h4>

For the call `f()`, the origins are the function definition it calls (type 2) and the definition of `f` it reads (type 0).

```r
f <- function() 1
f()
```

```json
[ { "type": "origin",   "criterion": "2@f" } ]
```

 <details> <summary style="color:gray">Show Results</summary>

Query: **origin** (31 ms)\
&nbsp;&nbsp;&nbsp;╰ Origins for {2@f}\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ {"type":2,"id":3}, {"type":0,"id":0}

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

```json
{"origin":{".meta":{},"results":{"2@f":[{"type":2,"id":3},{"type":0,"id":0}]}},".meta":{}}
```

</details>

</details>

<h4 id="The_32_aliases_32_of_32_a_32_value">The aliases of a value</h4>

Forward, the answer holds what is later bound to the value of `x`: the parameter `a` of the call, its use in the body, and `y`.

```r
f <- function(a) a
x <- 1
y <- x
f(x)
```

```json
[ { "type": "origin",   "criterion": "2@x",   "direction": "forward" } ]
```

 <details> <summary style="color:gray">Show Results</summary>

Query: **origin** (58 ms)\
&nbsp;&nbsp;&nbsp;╰ Origins for {2@x}\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ {"type":1,"id":1}, {"type":0,"id":3}, {"type":1,"id":10}

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

```json
{"origin":{".meta":{},"results":{"2@x":[{"type":1,"id":1},{"type":0,"id":3},{"type":1,"id":10}]}},".meta":{}}
```

</details>

</details>

<details>

<summary style="color:gray">Implementation Details</summary>

The Origin Query is executed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/origin-query/origin-query-format.ts#L18"><code><span title="Execute origin queries, catching duplicates with the same fingerprint">executeOriginQuery</span></code></a>.

</details>