_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-12-24, 18:31:43 UTC (v2.17.23), do not edit directly._
<h2 id="Search Query">Search Query&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Query-API">overview</a>]</sup></h2>

Provides access to flowR's search API\
_This query is requested with the type `search`._

This query runs a search of the [Search API](https://github.com/flowr-analysis/flowr/wiki/Search-API), for when you want to pick out nodes by a combination of criteria
(like all uses of a variable within a function) that no other query offers. Build the search with `Q` of the Search API, which also explains every step.
		
<h3 id="Options">Options</h3>

Besides its `type`, the query takes:

| Option | Type | Required | Description |
|---|---|---|---|
| `search` | object | yes | The search to execute, built with the search API, e.g., `Q.var('x').build()`. |

<h3 id="Result">Result</h3>

The query answers with <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/search-query/search-query-format.ts#L30"><code>SearchQueryResult</code></a>, made up of the types below (click one to see its definition):

```mermaid
classDiagram
direction LR
class SearchQueryResult{
    results#58; #123; ids#58; NodeId#91;#93;, search#58; FlowrSearch #125;#91;#93;
}
click SearchQueryResult href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/search-query/search-query-format.ts#L30" ""
class FlowrSearch{
    generator#58; FlowrSearchGeneratorNode
    search#58; FlowrSearchTransformerNode#91;#93;
}
click FlowrSearch href "https://github.com/flowr-analysis/flowr/tree/main/src/search/flowr-search-builder.ts#L159" "The search query is a combination of a generator and a list of transformers and allows this view to pass such queries in a serialized form."
class FlowrSearchGeneratorNode{
    = #123; #91;K in GeneratorNames#93;#58; FlowrSearchGeneratorNodeBase#60;K, ...
}
click FlowrSearchGeneratorNode href "https://github.com/flowr-analysis/flowr/tree/main/src/search/search-executor/search-generators.ts#L21" "This is a union of all possible generator node types"
class FlowrSearchTransformerNode{
    = #123; #91;K in TransformerNames#93;#58; FlowrSearchTransformerNodeBase...
}
click FlowrSearchTransformerNode href "https://github.com/flowr-analysis/flowr/tree/main/src/search/search-executor/search-transformer.ts#L14" "This is a union of all possible transformer node types"
SearchQueryResult --> FlowrSearch : results
FlowrSearch --> FlowrSearchGeneratorNode : generator
FlowrSearch --> FlowrSearchTransformerNode : search
```

<h3 id="Examples">Examples</h3>

<h4 id="Uses_32_of_32_a_32_variable">Uses of a variable</h4>

The search starts from the name `x` and keeps only its uses. Look for the read in the second line.

```r
x <- 1
y <- x
```

```json
[ { "type": "search",   "search": { "generator": { "type": "generator",     "name": "get",     "args": { "filter": { "name": "x" } } },    "search": [ { "type": "transformer",      "name": "filter",      "args": { "filter": "use" } } ] } } ]
```

 <details> <summary style="color:gray">Show Results</summary>

Query: **search** (11 ms)\
&nbsp;&nbsp;&nbsp;╰ [query](https://mermaid.live/view#base64:eyJjb2RlIjoiZmxvd2NoYXJ0IExSXG4wKFwiPGI+Z2V0PC9iPihmaWx0ZXI6ICMxMjM7IzM0O25hbWUjMzQ7IzU4OyMzNDt4IzM0OyMxMjU7KTxici8+X2dlbmVyYXRvcl9cIikgLS0+IDFbXCI8Yj5maWx0ZXI8L2I+KGZpbHRlcjogIzM0O3VzZSMzNDspPGJyLz5fdHJhbnNmb3JtZXJfXCJdIiwibWVybWFpZCI6IntcImF1dG9TeW5jXCI6dHJ1ZX0ifQ==): {4}

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

```json
{"search":{".meta":{},"results":[{"ids":[4],"search":{"generator":{"type":"generator","name":"get","args":{"filter":{"name":"x"}}},"search":[{"type":"transformer","name":"filter","args":{"filter":"use"}}]}}]},".meta":{}}
```

</details>

</details>

<h4 id="Definitions_32_of_32_a_32_variable">Definitions of a variable</h4>

Filtering by variable definitions keeps the places `y` is assigned to, both lines.

```r
y <- 1
y <- 2
```

```json
[ { "type": "search",   "search": { "generator": { "type": "generator",     "name": "get",     "args": { "filter": { "name": "y" } } },    "search": [ { "type": "transformer",      "name": "filter",      "args": { "filter": "vdef" } } ] } } ]
```

 <details> <summary style="color:gray">Show Results</summary>

Query: **search** (11 ms)\
&nbsp;&nbsp;&nbsp;╰ [query](https://mermaid.live/view#base64:eyJjb2RlIjoiZmxvd2NoYXJ0IExSXG4wKFwiPGI+Z2V0PC9iPihmaWx0ZXI6ICMxMjM7IzM0O25hbWUjMzQ7IzU4OyMzNDt5IzM0OyMxMjU7KTxici8+X2dlbmVyYXRvcl9cIikgLS0+IDFbXCI8Yj5maWx0ZXI8L2I+KGZpbHRlcjogIzM0O3ZkZWYjMzQ7KTxici8+X3RyYW5zZm9ybWVyX1wiXSIsIm1lcm1haWQiOiJ7XCJhdXRvU3luY1wiOnRydWV9In0=): {0, 3}

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

```json
{"search":{".meta":{},"results":[{"ids":[0,3],"search":{"generator":{"type":"generator","name":"get","args":{"filter":{"name":"y"}}},"search":[{"type":"transformer","name":"filter","args":{"filter":"vdef"}}]}}]},".meta":{}}
```

</details>

</details>

<details>

<summary style="color:gray">Implementation Details</summary>

The Search Query is executed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/search-query/search-query-format.ts#L14"><code><span title="Executes the given search queries using the provided analyzer.">executeSearch</span></code></a>.

</details>