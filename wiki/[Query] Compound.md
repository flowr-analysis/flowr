_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-12-19, 09:20:55 UTC (v2.17.23), do not edit directly._
<h2 id="Compound Query">Compound Query&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Query-API">overview</a>]</sup></h2>

Combines multiple queries of the same type into one, specifying common arguments.\
_This query is requested with the type `compound`._

A compound query states several queries of the same type that share some arguments, so you write the shared ones only once.
flowR expands it into the individual queries before running them, so the result is exactly that of the individual queries, under the type in `query`.
It takes the following properties:

1. **Query** (`query`): the type of the queries to combine.
2. **Common Arguments** (`commonArguments`): the arguments every query gets, any argument the query type takes.
3. **Arguments** (`arguments`): one object per query with its own arguments, which win over the common ones.

For example, the following compound query combines two [call-context queries](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Call-Context) for `mean` and `print`, both
filed under the kind `visualize` and the subkind `text` (on the example code of the [Query API overview](https://github.com/flowr-analysis/flowr/wiki/Query-API#why-queries)):

```json
[ { "type": "compound",   "query": "call-context",   "commonArguments": { "kind": "visualize",    "subkind": "text" },   "arguments": [ { "callName": "^mean$" },    { "callName": "^print$" } ] } ]
```

_Results (prettified and summarized):_

Query: **call-context** (0 ms)\
&nbsp;&nbsp;&nbsp;╰ **visualize** (4 hits):\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ **text** (4 hits):\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ _`mean(data$x)`_ (L.9)\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ _`print(m)`_ (L.10)\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ _`mean(data2$k)`_ (L.19)\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ _`print(mean(data2$k))`_ (L.19)

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"call-context":{".meta":{},"kinds":{"visualize":{"subkinds":{"text":[{"id":31,"name":"mean"},{"id":36,"name":"print"},{"id":87,"name":"mean"},{"id":89,"name":"print"}]}}}},".meta":{}}
```

</details>

In this specific scenario, the following query would be equivalent:

```json
[ { "type": "call-context",   "callName": "^(mean|print)$",   "kind": "visualize",   "subkind": "text" } ]
```

 <details> <summary style="color:gray">Show Results</summary>

Query: **call-context** (0 ms)\
&nbsp;&nbsp;&nbsp;╰ **visualize** (4 hits):\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ **text** (4 hits):\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ _`mean(data$x)`_ (L.9)\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ _`print(m)`_ (L.10)\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ _`mean(data2$k)`_ (L.19)\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ _`print(mean(data2$k))`_ (L.19)

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

```json
{"call-context":{".meta":{},"kinds":{"visualize":{"subkinds":{"text":[{"id":31,"name":"mean"},{"id":36,"name":"print"},{"id":87,"name":"mean"},{"id":89,"name":"print"}]}}}},".meta":{}}
```

</details>

</details>

However, compound queries become more useful whenever common arguments can not be expressed as a union in one of their properties.
Additionally, you can still overwrite default arguments.
In the following, we (by default) want all calls to not resolve to a local definition, except for those to `print` for which we explicitly
want to resolve to a local definition:

```json
[ { "type": "compound",   "query": "call-context",   "commonArguments": { "kind": "visualize",    "subkind": "text",    "callTargets": "global" },   "arguments": [ { "callName": "^mean$" },    { "callName": "^print$",     "callTargets": "local" } ] } ]
```

_Results (prettified and summarized):_

Query: **call-context** (0 ms)\
&nbsp;&nbsp;&nbsp;╰ **visualize** (2 hits):\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ **text** (2 hits):\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ _`mean(data$x)`_ (L.9)\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ _`mean(data2$k)`_ (L.19)

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"call-context":{".meta":{},"kinds":{"visualize":{"subkinds":{"text":[{"id":31,"name":"mean","calls":["built-in:mean"]},{"id":87,"name":"mean","calls":["built-in:mean"]}]}}}},".meta":{}}
```

</details>

Now, the results no longer contain calls to `plot` that are not defined locally.

<details>

<summary style="color:gray">Implementation Details</summary>

The Compound Query is executed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/virtual-query/compound-query.ts#L30"><code><span title="Execute a single, virtual compound query in terms of unfolding the contained queries.">executeCompoundQueries</span></code></a>.

</details>