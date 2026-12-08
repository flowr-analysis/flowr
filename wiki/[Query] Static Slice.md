_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-12-08, 11:22:21 UTC (v2.17.21), do not edit directly._
<h2 id="Static Slice Query">Static Slice Query&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Query-API">overview</a>]</sup></h2>

Slice the dataflow graph reducing the code to just the parts relevant for the given criteria (backward and forward).\
_This query is requested with the type `static-slice`._\
Run in the REPL: `:query @static-slice (<crit>;...)[fricIB] <code | file://path>`

A slice reduces a program to the parts that matter for the points you are interested in.
The backward slice (the default) keeps everything that may influence the value at the given [slicing criteria](https://github.com/flowr-analysis/flowr/wiki/Terminology#slicing-criterion),
use it to understand where a result comes from or to extract the code that computes it.
The forward slice (`direction: "forward"`) keeps everything the criteria may influence, use it to see what a change may break.
A criterion names a variable or a call (a call stands for the value it returns).

The result has one entry per query, keyed by its `name` (or the query itself if it has none):
`slice.result` holds the ids of every node in the slice, `slice.slicedFor` the ids the criteria resolved to,
and `reconstruct.code` the slice as R code (left out with `noReconstruction`, which saves time if you only need the ids).
`slice.timesHitThreshold` counts how often the slice stopped following a path at <a href="https://github.com/flowr-analysis/flowr/wiki/Interface#configuring-flowr" title="Configuration Option (number): The maximum number of iterations to perform on a single function call during slicing."><code>solver.slicer.threshold</code></a>, so a non-zero count means the slice may miss code.

For the following code, the slice for the use of `x` in the last line and for `z` keeps only those two lines and the definition of `x`:

```r
x <- 1
y <- 2
z <- 3
x
```

```json
[ { "type": "static-slice",   "criteria": [ "3@z",    "4@x" ] } ]
```

(This can be shortened to `@static-slice (3@z;4@x) "x <- 1\ny <- 2\nz <- 3\nx"` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

_Results (prettified and summarized):_

x <- 1\
z <- 3\
x

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"static-slice":{".meta":{},"results":{"3@z,4@x":{"slice":{"timesHitThreshold":0,"result":[6,9,0,2,1,8,7],"slicedFor":[6,9],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nz <- 3\nx","files":[{"code":"x <- 1\nz <- 3\nx"}],"linesWithAutoSelected":0,".meta":{}}}}},".meta":{}}
```

</details>

The forward slice for the definition of `x` keeps it and its use:

```json
[ { "type": "static-slice",   "criteria": [ "1@x" ],   "direction": "forward" } ]
```

(This can be shortened to `@static-slice (1@x)f "x <- 1\ny <- 2\nz <- 3\nx"` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

_Results (prettified and summarized):_

x <- 1\
x

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"static-slice":{".meta":{},"results":{"1@x":{"slice":{"timesHitThreshold":0,"result":[0,2,9],"slicedFor":[0],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nx","files":[{"code":"x <- 1\nx"}],"linesWithAutoSelected":0,".meta":{}}}}},".meta":{}}
```

</details>

If your program pulls in other files with `source(...)`, `inlineSources` puts the slice of each sourced file in place of its `source()` call,
so the slice becomes one self-contained R script (cyclic or unresolvable `source()` calls are kept as they are and reported in
`reconstruct.inlineWarnings`). With the <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span> REPL command you append an `i` to the
criteria (or `fi` with a forward slice), for example (with a faked `library.R` providing `greeting`):

```json
[ { "type": "static-slice",   "criteria": [ "2@print" ],   "inlineSources": true } ]
```

(This can be shortened to `@static-slice (2@print)i "source("library.R")\nprint(greeting)"` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

_Results (prettified and summarized):_

greeting <- "hello"\
print(greeting)

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"static-slice":{".meta":{},"results":{"2@print":{"slice":{"timesHitThreshold":0,"result":[7,5,"library.R:1:1-0",3,"library.R:1:1-2","library.R:1:1-1",1],"slicedFor":[7],"freeNames":[],".meta":{}},"reconstruct":{"code":"greeting <- \"hello\"\nprint(greeting)","linesWithAutoSelected":0,"inlineWarnings":[],".meta":{}}}}},".meta":{}}
```

</details>

`noMagicComments` ignores the [magic comments](https://github.com/flowr-analysis/flowr/wiki/Interface#slice-magic-comments) that force lines into a slice.
To slice between two points rather than from one, use the [Dice Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Dice).
This query replaces the old [`request-slice`](https://github.com/flowr-analysis/flowr/wiki/Interface#message-request-slice) message.
		
<h3 id="Options">Options</h3>

Besides its `type`, the query takes:

| Option | Type | Required | Description |
|---|---|---|---|
| `criteria` | string[] | yes | The slicing criteria to use. |
| `direction` | "backward" \| "forward" | no | The direction to slice in. Defaults to backward slicing if unset. |
| `removal` | boolean | no | Compute the removal slice instead: the code that only exists for the criteria, which can go while the rest keeps working. The result holds the removed statements, the reconstruction the program without them. |
| `name` | string | no | What to call this slice: the results are keyed by it instead of by the serialized query. |
| `noReconstruction` | boolean | no | Do not reconstruct the slice into readable code. |
| `noMagicComments` | boolean | no | Should the magic comments (force-including lines within the slice) be ignored? |
| `inlineSources` | boolean \| "banner" | no | Inline resolvable source() calls into the reconstruction so the result is a single self-contained R text; "banner" marks where each spliced file begins and ends with a banner comment naming it. |
| `inlineFull` | boolean \| "banner" | no | Inline all files into the reconstruction, in flowR's loading order and independent of whether they are sourced explicitly; "banner" precedes every file with a banner comment naming it. |
| `includeCallees` | boolean | no | If set (and slicing backward), continue the slice past a function-definition boundary, also including the definition's binding and call sites. |
| `perFile` | boolean | no | Reconstruct the slice as the project's files, reported in `reconstruct.files` in loading order with their paths, instead of only the entry file. |
| `reportPackages` | boolean | no | Also report the packages the slice calls into, i.e. what this selection needs installed rather than what the whole program loads. |

<h3 id="Result">Result</h3>

The query answers with <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/static-slice-query/static-slice-query-format.ts#L91"><code>StaticSliceQueryResult</code></a>, made up of the types below (click one to see its definition):

```mermaid
classDiagram
direction LR
class StaticSliceQueryResult{
    results#58; Record#60;string, StaticSliceResult#62;
}
click StaticSliceQueryResult href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/static-slice-query/static-slice-query-format.ts#L91" ""
class StaticSliceResult{
    packages?#58; BrandedNamespace#91;#93;
}
click StaticSliceResult href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/static-slice-query/static-slice-query-format.ts#L86" "One slice#58; the sliced ids, and the reconstructed code unless the query asked for #60;code#62;SliceQueryOptions#noReconstruction#60;/code#62; ."
StaticSliceQueryResult --> StaticSliceResult : results
```

<details><summary style="color:gray">What the fields mean</summary>

| Type | Field | Meaning |
|---|---|---|
| `StaticSliceQueryResult` | `results` | only contains the results of the slice steps to not repeat ourselves, this does not contain the reconstruction if you set the <code>noReconstruction</code> flag. The keys are the <code>name</code> each query was given, and the serialized query (i.e., the result of `JSON.stringify`) for the ones given none. Without a name, multiple slice queries with the same query configuration are therefore _not_ re-executed. |

</details>

<h3 id="Examples">Examples</h3>

<h4 id="Forward_32_slice">Forward slice</h4>

`direction` slices forward from the criterion, so the answer holds what depends on `x`: its definition and `y`, but not `z`.

```r
x <- 1
y <- x + 1
z <- 3
```

```json
[ { "type": "static-slice",   "criteria": [ "1@x" ],   "direction": "forward" } ]
```

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

x <- 1\
y <- x + 1

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"static-slice":{".meta":{},"results":{"1@x":{"slice":{"timesHitThreshold":0,"result":[0,2,4,6,7,3],"slicedFor":[0],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\ny <- x + 1","files":[{"code":"x <- 1\ny <- x + 1"}],"linesWithAutoSelected":0,".meta":{}}}}},".meta":{}}
```

</details>

</details>

<h4 id="Removal_32_slice">Removal slice</h4>

With `removal`, the slice holds the code that only exists for the criteria, here the line of `z`, and the reconstruction is the program without it.

```r
x <- 1
y <- x + 1
z <- 3
```

```json
[ { "type": "static-slice",   "criteria": [ "3@z" ],   "removal": true } ]
```

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

x <- 1\
y <- x + 1

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"static-slice":{".meta":{},"results":{"3@z":{"slice":{"timesHitThreshold":0,"result":[8,9,10,"10-arg","8-arg","9-arg"],"slicedFor":[8],".meta":{}},"reconstruct":{"code":"x <- 1\ny <- x + 1","files":[{"code":"x <- 1\ny <- x + 1"}],"linesWithAutoSelected":0,".meta":{}}}}},".meta":{}}
```

</details>

</details>

<details>

<summary style="color:gray">Implementation Details</summary>

The Static Slice Query is executed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/static-slice-query/static-slice-query-format.ts#L38"><code><span title="Execute static slice queries, catching duplicates with the same fingerprint">executeStaticSliceQuery</span></code></a>.

</details>