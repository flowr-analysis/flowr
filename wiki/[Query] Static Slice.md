_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-12-24, 12:37:59 UTC (v2.17.23), do not edit directly._
<h2 id="Static Slice Query">Static Slice Query&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Query-API">overview</a>]</sup></h2>

Slice the dataflow graph reducing the code to just the parts relevant for the given criteria (backward and forward).\
_This query is requested with the type `static-slice`._\
Run in the REPL: `:query @static-slice ([<crit>;...->]<crit>;...)[fricIB] <code | file://path>`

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
This query replaces the old [`request-slice`](https://github.com/flowr-analysis/flowr/wiki/Interface#message-request-slice) message.

#### Between two points (dice)

While a slice answers "what affects this point?" (or "what does this point affect?"), a _dice_ answers the two-sided question: **which parts of the program carry information from A to B?**
With `from`, the query keeps the intersection of a forward slice seeded at `from` and a backward slice seeded at `criteria`,
so only the code that lies on some dependency path between them survives. As this fixes both directions, `direction` has no effect.
In the REPL, write `(from1;from2->to)`.

#### Provenance

With `provenance`, the result holds the nodes the criteria are computed from,
a cheaper and coarser version of the backward slice: it follows the dataflow back without telling apart the calls of a function
(it is not context-sensitive) and does not follow into the functions called (it is not interprocedural).
With `withinFunction` it stops at the boundary of the function definition the element is in.
		
<h3 id="Options">Options</h3>

Besides its `type`, the query takes:

| Option | Type | Required | Description |
|---|---|---|---|
| `criteria` | string[] | yes | The slicing criteria to use. |
| `direction` | "backward" \| "forward" | no | The direction to slice in. Defaults to backward slicing if unset. |
| `from` | string[] | no | Keep only what lies on a path from these criteria to the `criteria` (a dice), which fixes the direction. |
| `provenance` | boolean | no | Only follow the dataflow back: cheaper and coarser than a slice, as it neither tells the calls of a function apart nor follows into the functions called. |
| `withinFunction` | boolean | no | With `provenance`, stop at the function definition the criterion is in. |
| `removal` | boolean | no | Compute the removal slice instead: the code that only exists for the criteria, which can go while the rest keeps working. The result holds the removed statements, the reconstruction the program without them. |
| `name` | string | no | What to call this slice: the results are keyed by it instead of by the serialized query. |
| `noReconstruction` | boolean | no | Do not reconstruct the slice into readable code. |
| `noMagicComments` | boolean | no | Should the magic comments (force-including lines within the slice) be ignored? |
| `inlineSources` | boolean \| "banner" | no | Inline resolvable source() calls into the reconstruction so the result is a single self-contained R text; "banner" marks where each spliced file begins and ends with a banner comment naming it. |
| `inlineFull` | boolean \| "banner" | no | Inline all files into the reconstruction, in flowR's loading order and independent of whether they are sourced explicitly; "banner" precedes every file with a banner comment naming it. |
| `includeCallees` | boolean | no | If set (and slicing backward), continue the slice past a function-definition boundary, also including the definition's binding and call sites, if the callers can influence what the slice holds or it has a side effect like printing. |
| `perFile` | boolean | no | Reconstruct the slice as the project's files, reported in `reconstruct.files` in loading order with their paths, instead of only the entry file. |
| `reportPackages` | boolean | no | Also report the packages the slice calls into, i.e. what this selection needs installed rather than what the whole program loads. |

<h3 id="Aliases">Aliases</h3>

The following query types are no queries of their own. Each runs this query with the settings shown and reports only the part they ask for:

| Alias | Only another name for |
|---|---|
| `provenance` | [Static Slice Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Static-Slice): `{"type":"static-slice","provenance":true,"noReconstruction":true}`, for one `criterion`, only the ids, and `withinFunction` is called `restrictFdef` |
| `dice` | [Static Slice Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Static-Slice): `{"type":"static-slice"}`, between `from` and its `criteria`, here called `to` |

<h3 id="Result">Result</h3>

The query answers with <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/static-slice-query/static-slice-query-format.ts#L128"><code>StaticSliceQueryResult</code></a>:

| Field | Type | Meaning |
|---|---|---|
| `StaticSliceQueryResult.results` | `Record<string, StaticSliceResult>` | only contains the results of the slice steps to not repeat ourselves, this does not contain the reconstruction if you set the <code>noReconstruction</code> flag. The keys are the <code>name</code> each query was given, and the serialized query (i.e., the result of `JSON.stringify`) for the ones given none. Without a name, multiple slice queries with the same query configuration are therefore _not_ re-executed. |
| `StaticSliceResult.packages?` | `BrandedNamespace[]` |  |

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

x <- 1\
y <- x + 1

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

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

x <- 1\
y <- x + 1

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

```json
{"static-slice":{".meta":{},"results":{"3@z":{"slice":{"timesHitThreshold":0,"result":[8,9,10,"10-arg","8-arg","9-arg"],"slicedFor":[8],".meta":{}},"reconstruct":{"code":"x <- 1\ny <- x + 1","files":[{"code":"x <- 1\ny <- x + 1"}],"linesWithAutoSelected":0,".meta":{}}}}},".meta":{}}
```

</details>

</details>

<h4 id="Between_32_two_32_points_32__40_dice_41_">Between two points (dice)</h4>

With `from`, only the code carrying information from `x` on line 1 to `z` on line 3 is kept, so neither `y` nor the `print`.

```r
x <- 1
y <- 2
z <- x + y
print(z)
```

```json
[ { "type": "static-slice",   "from": [ "1@x" ],   "criteria": [ "3@z" ] } ]
```

 <details> <summary style="color:gray">Show Results</summary>

x <- 1\
z <- x + y

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

```json
{"static-slice":{".meta":{},"results":{"1@x->3@z":{"slice":{"timesHitThreshold":0,"result":[0,2,7,9,10,6],"slicedFor":[0,6],".meta":{}},"reconstruct":{"code":"x <- 1\nz <- x + y","files":[{"code":"x <- 1\nz <- x + y"}],"linesWithAutoSelected":0,".meta":{}}}}},".meta":{}}
```

</details>

</details>

<h4 id="Provenance_32_within_32_a_32_function">Provenance within a function</h4>

The `b` on line 3 is computed from `a + 1` and the parameter `a`. With `withinFunction`, the `2` of the call is left out.

```r
f <- function(a) {
  b <- a + 1
  b
}
f(2)
```

```json
[ { "type": "static-slice",   "criteria": [ "3@b" ],   "provenance": true,   "withinFunction": true,   "noReconstruction": true } ]
```

 <details> <summary style="color:gray">Show Results</summary>

Query: **static-slice** (19 ms)\
&nbsp;&nbsp;&nbsp;╰ Slice "3@b" \
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ Id List: {10, 5, 8, 7, 6, 1, 9}

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

```json
{"static-slice":{".meta":{},"results":{"3@b":{"slice":{"timesHitThreshold":0,"result":[10,5,8,7,6,1,9],"slicedFor":[10],".meta":{}}}}},".meta":{}}
```

</details>

</details>

<details>

<summary style="color:gray">Implementation Details</summary>

The Static Slice Query is executed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/static-slice-query/static-slice-query-format.ts#L63"><code><span title="Execute static slice queries, catching duplicates with the same fingerprint">executeStaticSliceQuery</span></code></a>.

</details>