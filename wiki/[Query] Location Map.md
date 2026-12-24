_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-12-24, 12:37:59 UTC (v2.17.23), do not edit directly._
<h2 id="Location Map Query">Location Map Query&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Query-API">overview</a>]</sup></h2>

Returns a simple mapping of ids to their location in the source file\
_This query is requested with the type `location-map`._\
Run in the REPL: `:query @location-map [(<crit>;...)] [token|full|statement] <code | file://path>`

Most queries answer with node ids. This query tells you where in the source each id is, for example to highlight the nodes of a slice in an editor,
without the size of the full [Normalized AST Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Normalized-AST). `span` chooses whether a location covers just the node's token, its whole subtree, or its top-level statement.

`ids` filters the result to the locations of specific nodes.
`map.files` maps each file id to its path, and `map.ids` maps each node id to its location,
as a <a href="https://github.com/flowr-analysis/flowr/tree/main/src/util/range.ts#L35"><code><span title="**Please note** that for multi-file projects we also have a source location type that includes the file name. Describe the start and end source position of an element. Every source range is also a valid source location (one without a file), so all readers below accept either.">SourceRange</span></code></a> paired with the file id: `[file-id, [start-line, start-column, end-line, end-column]]`.

<h3 id="Options">Options</h3>

Besides its `type`, the query takes:

| Option | Type | Required | Description |
|---|---|---|---|
| `ids` | string[] | no | Optional list of ids to filter the results by. |
| `span` | "token" \| "full" \| "statement" | no | How much of the source the reported range covers: the token itself (default), the whole subtree of the node, or the top-level statement it belongs to. |

<h3 id="Result">Result</h3>

The query answers with <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/location-map-query/location-map-query-format.ts#L95"><code>LocationMapQueryResult</code></a>:

| Field | Type | Meaning |
|---|---|---|
| `LocationMapQueryResult.map` | `{ files: Record<FileId, FilePath>; ids: Record<NodeId, [F...` |  |
| `FilePath` | `string` | Just a readable alias for file paths, mostly for documentation purposes. We separate <code>PathLike</code> types from string paths that are used for project paths. |
| `SourceRange` | `[ /** inclusive start position */ startLine: Line, startC...` | **Please note** that for multi-file projects we also have a <code>source location</code> type that includes the file name. Describe the start and end <code>source position</code> of an element. Every source range is also a valid <code>source location</code> (one without a file), so all readers below accept either. |

<h3 id="Examples">Examples</h3>

<h4 id="Where_32_the_32_ids_32_live">Where the ids live</h4>

Without `ids`, the answer maps every node id to its file and range.

```r
x <- 1
y <- 2
```

```json
[ { "type": "location-map" } ]
```

(This can be shortened to `@location-map` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

 <details> <summary style="color:gray">Show Results</summary>

Query: **location-map** (24 ms)\
&nbsp;&nbsp;&nbsp;╰ File List:\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ 0: `@inline`\
&nbsp;&nbsp;&nbsp;╰ Id List: {<span title="['0','1','2','3','4','5','2-arg','5-arg','0-arg','1-arg','3-arg','4-arg']">0, 1, 2, 3, 4, 5, 2-arg, ... (see JSON)</span>}

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

```json
{"location-map":{".meta":{},"map":{"files":{"0":"@inline"},"ids":{"0":[0,[1,1,1,1]],"1":[0,[1,6,1,6]],"2":[0,[1,3,1,4]],"3":[0,[2,1,2,1]],"4":[0,[2,6,2,6]],"5":[0,[2,3,2,4]],"2-arg":[0,[1,3,1,4]],"5-arg":[0,[2,3,2,4]],"0-arg":[0,[1,1,1,1]],"1-arg":[0,[1,6,1,6]],"3-arg":[0,[2,1,2,1]],"4-arg":[0,[2,6,2,6]]}}},".meta":{}}
```

</details>

</details>

<h4 id="Only_32_some_32_ids">Only some ids</h4>

`ids` keeps only the ids of the criteria named, here the `y` on line 2.

```r
x <- 1
y <- 2
```

```json
[ { "type": "location-map",   "ids": [ "2@y" ] } ]
```

 <details> <summary style="color:gray">Show Results</summary>

Query: **location-map** (8 ms)\
&nbsp;&nbsp;&nbsp;╰ File List:\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ 0: `@inline`\
&nbsp;&nbsp;&nbsp;╰ Id List: {3}

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

```json
{"location-map":{".meta":{},"map":{"files":{"0":"@inline"},"ids":{"3":[0,[2,1,2,1]]}}},".meta":{}}
```

</details>

</details>

<h4 id="The_32_whole_32_statement">The whole statement</h4>

`span` reports the statement a node belongs to, so the range of `a` covers the whole function.

```r
f <- function(a) {
  a
}
```

```json
[ { "type": "location-map",   "ids": [ "2@a" ],   "span": "statement" } ]
```

 <details> <summary style="color:gray">Show Results</summary>

Query: **location-map** (54 ms)\
&nbsp;&nbsp;&nbsp;╰ File List:\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ 0: `@inline`\
&nbsp;&nbsp;&nbsp;╰ Id List: {5}

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

```json
{"location-map":{".meta":{},"map":{"files":{"0":"@inline"},"ids":{"5":[0,[1,1,3,1]]}}},".meta":{}}
```

</details>

</details>

<details>

<summary style="color:gray">Implementation Details</summary>

The Location Map Query is executed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/location-map-query/location-map-query-format.ts#L43"><code><span title="Executes a location map query">executeLocationMapQuery</span></code></a>.

</details>