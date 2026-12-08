_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-12-08, 11:22:21 UTC (v2.17.21), do not edit directly._
<h2 id="Dice Query">Dice Query&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Query-API">overview</a>]</sup></h2>

Reduces the code to the parts that carry information from a given start point to a given end point.\
_This query is requested with the type `dice`._\
Run in the REPL: `:query @dice (<crit>;...->crit;...)[icIB] <code | file://path>`

While the [Static Slice Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Static-Slice) answers "what affects this point?" (or "what does this point affect?"),
a _dice_ answers the two-sided question: **which parts of the program carry information from A to B?**
It is the intersection of a forward slice seeded at `from` and a backward slice seeded at `to`,
so only the code that lies on some dependency path between the two criteria survives.

Both `from` and `to` are arrays of [slicing criteria](https://github.com/flowr-analysis/flowr/wiki/Terminology#slicing-criterion), just like for the [Static Slice Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Static-Slice).
Unlike that query, there is no `direction` property: the direction is already fixed by the `from`&rarr;`to` pairing.

Consider the following code:

```r
x <- 1
y <- 2
z <- x + y
w <- z * 2
print(z)
```

Asking what connects the definition of `x` to the definition of `z` drops `y <- 2` (it never depends on `x`)
as well as `w <- z * 2` and `print(z)` (they are not on a path _into_ the `to` criterion):

```json
[ { "type": "dice",   "from": [ "1@x" ],   "to": [ "3@z" ] } ]
```

(This can be shortened to `@dice (1@x->3@z) "x <- 1\ny <- 2\nz <- x + y\nw <- z * 2\nprint(z)"` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

_Results (prettified and summarized):_

x <- 1\
z <- x + y

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"dice":{".meta":{},"results":{"1@x->3@z":{"slice":{"timesHitThreshold":0,"result":[0,2,7,9,10,6],"slicedFor":[0,6],".meta":{}},"reconstruct":{"code":"x <- 1\nz <- x + y","files":[{"code":"x <- 1\nz <- x + y"}],"linesWithAutoSelected":0,".meta":{}}}}},".meta":{}}
```

</details>

Besides `from` and `to`, it takes the same options as the [Static Slice Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Static-Slice), as both share the
`SliceQueryOptions` of [`./src/queries/catalog/slice-query-options.ts`](https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/slice-query-options.ts), and it answers in the same form:
`slice.result` holds the ids kept and `reconstruct.code` the code they make up.

<details><summary>Multiple Criteria per Side</summary>

Each side accepts several criteria, which are seeded together:

```json
[ { "type": "dice",   "from": [ "1@x",    "2@y" ],   "to": [ "5@print" ] } ]
```

_Results (prettified and summarized):_

x <- 1\
y <- 2\
z <- x + y\
print(z)

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"dice":{".meta":{},"results":{"1@x,2@y->5@print":{"slice":{"timesHitThreshold":0,"result":[0,3,5,8,9,10,6,17,19,2,7],"slicedFor":[0,3,19],".meta":{}},"reconstruct":{"code":"x <- 1\ny <- 2\nz <- x + y\nprint(z)","files":[{"code":"x <- 1\ny <- 2\nz <- x + y\nprint(z)"}],"linesWithAutoSelected":0,".meta":{}}}}},".meta":{}}
```

</details>

</details>
		
<h3 id="Options">Options</h3>

Besides its `type`, the query takes:

| Option | Type | Required | Description |
|---|---|---|---|
| `from` | string[] | yes | Slicing criteria for the start of the dice (forward slice seeds). |
| `to` | string[] | yes | Slicing criteria for the end of the dice (backward slice seeds). |
| `name` | string | no | What to call this slice: the results are keyed by it instead of by the serialized query. |
| `noReconstruction` | boolean | no | Do not reconstruct the slice into readable code. |
| `noMagicComments` | boolean | no | Should the magic comments (force-including lines within the slice) be ignored? |
| `inlineSources` | boolean \| "banner" | no | Inline resolvable source() calls into the reconstruction so the result is a single self-contained R text; "banner" marks where each spliced file begins and ends with a banner comment naming it. |
| `inlineFull` | boolean \| "banner" | no | Inline all files into the reconstruction, in flowR's loading order and independent of whether they are sourced explicitly; "banner" precedes every file with a banner comment naming it. |
| `includeCallees` | boolean | no | If set (and slicing backward), continue the slice past a function-definition boundary, also including the definition's binding and call sites. |
| `perFile` | boolean | no | Reconstruct the slice as the project's files, reported in `reconstruct.files` in loading order with their paths, instead of only the entry file. |
| `reportPackages` | boolean | no | Also report the packages the slice calls into, i.e. what this selection needs installed rather than what the whole program loads. |

<h3 id="Result">Result</h3>

The query answers with <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/dice-query/dice-query-format.ts#L58"><code>DiceQueryResult</code></a>:

```mermaid
classDiagram
direction LR
class DiceQueryResult{
    results#58; Record#60;string, #123; slice#58; #123; timesHitThreshold#58; number; resu...
}
click DiceQueryResult href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/dice-query/dice-query-format.ts#L58" ""
```

<h3 id="Examples">Examples</h3>

<h4 id="Between_32_two_32_points">Between two points</h4>

Keeps the statements carrying information from `x` on line 1 to `z` on line 3.

```r
x <- 1
y <- 2
z <- x + y
print(z)
```

```json
[ { "type": "dice",   "from": [ "1@x" ],   "to": [ "3@z" ] } ]
```

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

x <- 1\
z <- x + y

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"dice":{".meta":{},"results":{"1@x->3@z":{"slice":{"timesHitThreshold":0,"result":[0,2,7,9,10,6],"slicedFor":[0,6],".meta":{}},"reconstruct":{"code":"x <- 1\nz <- x + y","files":[{"code":"x <- 1\nz <- x + y"}],"linesWithAutoSelected":0,".meta":{}}}}},".meta":{}}
```

</details>

</details>

<h4 id="Several_32_start_32_criteria">Several start criteria</h4>

Both `x` and `y` seed the dice, so the statement computing `z` is kept.

```r
x <- 1
y <- 2
z <- x + y
print(z)
```

```json
[ { "type": "dice",   "from": [ "1@x",    "2@y" ],   "to": [ "3@z" ] } ]
```

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

x <- 1\
y <- 2\
z <- x + y

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"dice":{".meta":{},"results":{"1@x,2@y->3@z":{"slice":{"timesHitThreshold":0,"result":[0,3,5,8,9,10,6,2,7],"slicedFor":[0,3,6],".meta":{}},"reconstruct":{"code":"x <- 1\ny <- 2\nz <- x + y","files":[{"code":"x <- 1\ny <- 2\nz <- x + y"}],"linesWithAutoSelected":0,".meta":{}}}}},".meta":{}}
```

</details>

</details>

<details>

<summary style="color:gray">Implementation Details</summary>

The Dice Query is executed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/dice-query/dice-query-format.ts#L20"><code><span title="Execute dice queries. Each dice computes the intersection of a forward slice from from and a backward slice from to, yielding only those program points that lie on a path from the start criteria to the end criteria.">executeDiceQuery</span></code></a>.

</details>