_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-12-08, 11:22:21 UTC (v2.17.21), do not edit directly._
<h2 id="Aliases Query">Aliases Query&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Query-API">overview</a>]</sup></h2>

Returns all aliases of a given identifier.\
_This query is requested with the type `aliases`._

Two variables are aliases if they hold the same value because one was assigned from the other, like `g <- x`.
Use this query to find every name a value lives on under, for example to see whether changing `x` affects what `h` holds.
Ask either by slicing `criteria` or by node `id`. The `result` lists one pair per element asked for: a criterion with the source locations of its aliases,
or an id with the ids of its aliases.

In the following code, `2@g` resolves to the node id 3, so the query below asks for the aliases of `x` by criterion and for those of `g` by id:

```r
x <- 1
g <- x
h <- g
```

```json
[ { "type": "aliases",   "criteria": [ "1@x" ],   "id": [ 3 ] } ]
```

_Results (prettified and summarized):_

Query: **aliases**\
1@x\
&nbsp;&nbsp;&nbsp;╰ has aliases [2,1,2,1], [3,6,3,6], [3,1,3,1]\
3\
&nbsp;&nbsp;&nbsp;╰ has aliases [6]

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"aliases":{".meta":{},"result":[["1@x",[[2,1,2,1],[3,6,3,6],[3,1,3,1]]],[3,[6]]]},".meta":{}}
```

</details>

<h3 id="Options">Options</h3>

Besides its `type`, the query takes:

| Option | Type | Required | Description |
|---|---|---|---|
| `criteria` | string[] | no | The slicing criteria of the nodes we want to find the alias for. |
| `id` | number[] | no | The NodeId of the nodes we want to find the alias for. |

<h3 id="Result">Result</h3>

The query answers with <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/aliases-query/aliases-query-format.ts#L15"><code>AliasesQueryResult</code></a>, made up of the types below (click one to see its definition):

```mermaid
classDiagram
direction LR
class AliasesQueryResult{
    result#58; (#91;SlicingCriterion, SourceLocation#91;#93;#93; | #91;NodeId, NodeId#91;#93;...
}
click AliasesQueryResult href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/aliases-query/aliases-query-format.ts#L15" ""
class SlicingCriterion{
    = #96;$#123;number#125;#58;$#123;number#125;$#123;FileFilterSuffix#125;#96; | #96;$#123;number#125;~$#123;n...
}
click SlicingCriterion href "https://github.com/flowr-analysis/flowr/tree/main/src/slicing/criterion/parse.ts#L16" "see #60;code#62;SlicingCriterion.tryParse#60;/code#62; for what each of these formats resolves to"
class SourceLocation{
    = #91;...r#58; SourceRange, f?#58; string#93;
}
click SourceLocation href "https://github.com/flowr-analysis/flowr/tree/main/src/util/range.ts#L49" "A source location consisting of a source range and an optional file name."
class FileFilterSuffix{
    = #39;#39; | #96;($#123;string#125;)#96;
}
click FileFilterSuffix href "https://github.com/flowr-analysis/flowr/tree/main/src/slicing/criterion/parse.ts#L13" "An optional #96;(file#45;regex)#96; suffix restricting a criterion to nodes stemming from a matching file."
class SourceRange{
    = #91; /#42;#42; inclusive start position #42;/ startLine#58; Line, startC...
}
click SourceRange href "https://github.com/flowr-analysis/flowr/tree/main/src/util/range.ts#L35" "#42;#42;Please note#42;#42; that for multi#45;file projects we also have a #60;code#62;source location#60;/code#62; type that includes the file name. Describe the start and end #60;code#62;source position#60;/code#62; of an element. Every source range is also a valid #60;code#62;source location#60;/code#62; (one without a file), so all readers below accept either."
AliasesQueryResult --> SlicingCriterion : result
AliasesQueryResult --> SourceLocation : result
SlicingCriterion --> FileFilterSuffix
SourceLocation --> SourceRange
```

<h3 id="Examples">Examples</h3>

<h4 id="Names_32_bound_32_to_32_the_32_same_32_value">Names bound to the same value</h4>

The aliases of `x` are the names later bound to the same value. Here `g`.

```r
x <- 1
g <- x
```

```json
[ { "type": "aliases",   "criteria": [ "1@x" ] } ]
```

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **aliases**\
1@x\
&nbsp;&nbsp;&nbsp;╰ has aliases [2,1,2,1]

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"aliases":{".meta":{},"result":[["1@x",[[2,1,2,1]]]]},".meta":{}}
```

</details>

</details>

<h4 id="Aliases_32_through_32_a_32_call">Aliases through a call</h4>

Passing `x` to `f` binds the parameter `a` to the same value, so `a` and its use in the body are aliases of `x`.

```r
f <- function(a) a
x <- 1
f(x)
```

```json
[ { "type": "aliases",   "criteria": [ "2@x" ] } ]
```

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **aliases**\
2@x\
&nbsp;&nbsp;&nbsp;╰ has aliases [1,15,1,15], [1,18,1,18]

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"aliases":{".meta":{},"result":[["2@x",[[1,15,1,15],[1,18,1,18]]]]},".meta":{}}
```

</details>

</details>

<details>

<summary style="color:gray">Implementation Details</summary>

The Aliases Query is executed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/aliases-query/aliases-query-executor.ts#L80"><code><span title="Executes the given alias queries using the provided analyzer.">executeAliasesQuery</span></code></a>.

</details>