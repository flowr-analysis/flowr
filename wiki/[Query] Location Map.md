_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-12-08, 11:22:21 UTC (v2.17.21), do not edit directly._
<h2 id="Location Map Query">Location Map Query&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Query-API">overview</a>]</sup></h2>

Returns a simple mapping of ids to their location in the source file\
_This query is requested with the type `location-map`._\
Run in the REPL: `:query @location-map [(<crit>;...)] [token|full|statement] <code | file://path>`

Most queries answer with node ids. This query tells you where in the source each id is, for example to highlight the nodes of a slice in an editor,
without the size of the full [Id-Map Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Id-Map). `span` chooses whether a location covers just the node's token, its whole subtree, or its top-level statement.

Consider you have the following code:

```r
x + 1
x * 2
```

The following query then gives you the aforementioned mapping:

```json
[ { "type": "location-map" } ]
```

(This can be shortened to `@location-map` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

_Results (prettified and summarized):_

Query: **location-map** (30 ms)\
&nbsp;&nbsp;&nbsp;╰ File List:\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ 0: `@inline`\
&nbsp;&nbsp;&nbsp;╰ Id List: {<span title="['0','1','2','3','4','5','2-arg','5-arg','0-arg','1-arg','3-arg','4-arg']">0, 1, 2, 3, 4, 5, 2-arg, ... (see JSON)</span>}

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"location-map":{".meta":{},"map":{"files":{"0":"@inline"},"ids":{"0":[0,[1,1,1,1]],"1":[0,[1,5,1,5]],"2":[0,[1,3,1,3]],"3":[0,[2,1,2,1]],"4":[0,[2,5,2,5]],"5":[0,[2,3,2,3]],"2-arg":[0,[1,3,1,3]],"5-arg":[0,[2,3,2,3]],"0-arg":[0,[1,1,1,1]],"1-arg":[0,[1,5,1,5]],"3-arg":[0,[2,1,2,1]],"4-arg":[0,[2,5,2,5]]}}},".meta":{}}
```

</details>

The query also accepts a list of slice criteria to filter the results to only include the locations of specific nodes. For example:

```json
[ { "type": "location-map",   "ids": [ "1@x",    "2@x" ] } ]
```

(This can be shortened to `@location-map (1@x;2@x) "x + 1\nx * 2"` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

_Results (prettified and summarized):_

Query: **location-map** (6 ms)\
&nbsp;&nbsp;&nbsp;╰ File List:\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ 0: `@inline`\
&nbsp;&nbsp;&nbsp;╰ Id List: {0, 3}

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"location-map":{".meta":{},"map":{"files":{"0":"@inline"},"ids":{"0":[0,[1,1,1,1]],"3":[0,[2,1,2,1]]}}},".meta":{}}
```

</details>

`map.files` maps each file id to its path, and `map.ids` maps each node id to its location,
as a <a href="https://github.com/flowr-analysis/flowr/tree/main/src/util/range.ts#L35"><code><span title="**Please note** that for multi-file projects we also have a source location type that includes the file name. Describe the start and end source position of an element. Every source range is also a valid source location (one without a file), so all readers below accept either.">SourceRange</span></code></a> paired with the file id: `[file-id, [start-line, start-column, end-line, end-column]]`.

<h3 id="Options">Options</h3>

Besides its `type`, the query takes:

| Option | Type | Required | Description |
|---|---|---|---|
| `ids` | string[] | no | Optional list of ids to filter the results by. |
| `span` | "token" \| "full" \| "statement" | no | How much of the source the reported range covers: the token itself (default), the whole subtree of the node, or the top-level statement it belongs to. |

<h3 id="Result">Result</h3>

The query answers with <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/location-map-query/location-map-query-format.ts#L94"><code>LocationMapQueryResult</code></a>, made up of the types below (click one to see its definition):

```mermaid
classDiagram
direction LR
class LocationMapQueryResult{
    map#58; #123; files#58; Record#60;FileId, FilePath#62;; ids#58; Record#60;NodeId, #91;F...
}
click LocationMapQueryResult href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/location-map-query/location-map-query-format.ts#L94" ""
class FilePath{
    = string
}
click FilePath href "https://github.com/flowr-analysis/flowr/tree/main/src/project/context/flowr-file.ts#L9" "Just a readable alias for file paths, mostly for documentation purposes. We separate #60;code#62;PathLike#60;/code#62; types from string paths that are used for project paths."
class SourceRange{
    = #91; /#42;#42; inclusive start position #42;/ startLine#58; Line, startC...
}
click SourceRange href "https://github.com/flowr-analysis/flowr/tree/main/src/util/range.ts#L35" "#42;#42;Please note#42;#42; that for multi#45;file projects we also have a #60;code#62;source location#60;/code#62; type that includes the file name. Describe the start and end #60;code#62;source position#60;/code#62; of an element. Every source range is also a valid #60;code#62;source location#60;/code#62; (one without a file), so all readers below accept either."
LocationMapQueryResult --> FilePath : map
LocationMapQueryResult --> SourceRange : map
```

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

_Results (prettified and summarized):_

Query: **location-map** (5 ms)\
&nbsp;&nbsp;&nbsp;╰ File List:\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ 0: `@inline`\
&nbsp;&nbsp;&nbsp;╰ Id List: {<span title="['0','1','2','3','4','5','2-arg','5-arg','0-arg','1-arg','3-arg','4-arg']">0, 1, 2, 3, 4, 5, 2-arg, ... (see JSON)</span>}

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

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

_Results (prettified and summarized):_

Query: **location-map** (6 ms)\
&nbsp;&nbsp;&nbsp;╰ File List:\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ 0: `@inline`\
&nbsp;&nbsp;&nbsp;╰ Id List: {3}

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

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

_Results (prettified and summarized):_

Query: **location-map** (7 ms)\
&nbsp;&nbsp;&nbsp;╰ File List:\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ 0: `@inline`\
&nbsp;&nbsp;&nbsp;╰ Id List: {5}

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"location-map":{".meta":{},"map":{"files":{"0":"@inline"},"ids":{"5":[0,[1,1,3,1]]}}},".meta":{}}
```

</details>

</details>

<details>

<summary style="color:gray">Implementation Details</summary>

The Location Map Query is executed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/location-map-query/location-map-query-format.ts#L43"><code><span title="Executes a location map query">executeLocationMapQuery</span></code></a>.

</details>