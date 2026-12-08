_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-12-08, 11:22:21 UTC (v2.17.21), do not edit directly._
<h2 id="Origin Query">Origin Query&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Query-API">overview</a>]</sup></h2>

Retrieve the origin of a variable, function call, ...\
_This query is requested with the type `origin`._\
Run in the REPL: `:query @origin (<criterion>) <code | file://path>`

Use this query to find out where something comes from: the definitions a variable read may refer to, or the functions a call may run.
The result maps the criterion to a list of <a href="https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/origin/dfg-get-origin.ts#L71"><code>Origin</code></a>s, each with the `id` of the node it points to and a `type`
(a number of <a href="https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/origin/dfg-get-origin.ts#L10"><code>OriginType</code></a>): a read or write of a variable names its definitions, a call names the function definitions it may call
(for a built-in function, its name `fn` and the processor `proc` flowR handles it with), and a constant names itself.
Several origins mean that each of them is possible, like the two definitions of `x` after an `if` that may overwrite it.

Using the example code `x <- 1
print(x)` (with the `print(x)` in the second line), the following query returns the origins of `x` in the code:

```json
[ { "type": "origin",   "criterion": "2@x" } ]
```

(This can be shortened to `@origin (2@x) "x <- 1\nprint(x)"` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

_Results (prettified and summarized):_

Query: **origin** (10 ms)\
&nbsp;&nbsp;&nbsp;╰ Origins for {2@x}\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ {"type":0,"id":0}

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"origin":{".meta":{},"results":{"2@x":[{"type":0,"id":0}]}},".meta":{}}
```

</details>

<details> <summary style="color:gray">Original Code</summary>

```r
x <- 1
print(x)
```

</details>
	
<h3 id="Options">Options</h3>

Besides its `type`, the query takes:

| Option | Type | Required | Description |
|---|---|---|---|
| `criterion` | string | yes | The slicing criterion of the node whose origin to find. |

<h3 id="Result">Result</h3>

The query answers with <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/origin-query/origin-query-format.ts#L43"><code>OriginQueryResult</code></a>, made up of the types below (click one to see its definition):

```mermaid
classDiagram
direction LR
class OriginQueryResult{
    results#58; Record#60;SlicingCriterion, Origin#91;#93; | undefined#62;
}
click OriginQueryResult href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/origin-query/origin-query-format.ts#L43" ""
class SlicingCriterion{
    = #96;$#123;number#125;#58;$#123;number#125;$#123;FileFilterSuffix#125;#96; | #96;$#123;number#125;~$#123;n...
}
click SlicingCriterion href "https://github.com/flowr-analysis/flowr/tree/main/src/slicing/criterion/parse.ts#L16" "see #60;code#62;SlicingCriterion.tryParse#60;/code#62; for what each of these formats resolves to"
class Origin{
    = SimpleOrigin | FunctionCallOrigin | BuiltInFunctionOrigin
}
click Origin href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/origin/dfg-get-origin.ts#L71" ""
class FileFilterSuffix{
    = #39;#39; | #96;($#123;string#125;)#96;
}
click FileFilterSuffix href "https://github.com/flowr-analysis/flowr/tree/main/src/slicing/criterion/parse.ts#L13" "An optional #96;(file#45;regex)#96; suffix restricting a criterion to nodes stemming from a matching file."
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
class BuiltInFunctionOrigin{
    type#58; OriginType.BuiltInFunctionOrigin
    id#58; NodeId
    proc#58; string
    fn#58; OriginIdentifier
}
click BuiltInFunctionOrigin href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/origin/dfg-get-origin.ts#L59" "This is similar to a #60;code#62;FunctionCallOrigin#60;/code#62; , but used for built#45;in functions that have no direct correspondence in the dataflow graph."
class OriginIdentifier{
    name#58; Identifier
}
click OriginIdentifier href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/origin/dfg-get-origin.ts#L67" ""
class Identifier{
    = BrandedIdentifier | #91;id#58; BrandedIdentifier, namespace#58; Br...
}
click Identifier href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/environments/identifier.ts#L21" "Refers to an identifier by its name."
OriginQueryResult --> SlicingCriterion : results
OriginQueryResult --> Origin : results
SlicingCriterion --> FileFilterSuffix
Origin --> SimpleOrigin
Origin --> FunctionCallOrigin
Origin --> BuiltInFunctionOrigin
BuiltInFunctionOrigin --> OriginIdentifier : fn
OriginIdentifier --> Identifier : name
```

<details><summary style="color:gray">What the fields mean</summary>

| Type | Field | Meaning |
|---|---|---|
| `BuiltInFunctionOrigin` | `id` | processor that is used to process the built-in function |

</details>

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

_Results (prettified and summarized):_

Query: **origin** (12 ms)\
&nbsp;&nbsp;&nbsp;╰ Origins for {2@x}\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ {"type":0,"id":0}

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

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

_Results (prettified and summarized):_

Query: **origin** (16 ms)\
&nbsp;&nbsp;&nbsp;╰ Origins for {2@f}\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ {"type":2,"id":3}, {"type":0,"id":0}

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"origin":{".meta":{},"results":{"2@f":[{"type":2,"id":3},{"type":0,"id":0}]}},".meta":{}}
```

</details>

</details>

<details>

<summary style="color:gray">Implementation Details</summary>

The Origin Query is executed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/origin-query/origin-query-format.ts#L16"><code><span title="Execute origin queries, catching duplicates with the same fingerprint">executeOriginQuery</span></code></a>.

</details>