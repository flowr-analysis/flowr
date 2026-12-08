_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-12-08, 11:22:21 UTC (v2.17.21), do not edit directly._
<h2 id="Code Clones Query">Code Clones Query&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Query-API">overview</a>]</sup></h2>

Finds code clones in all analyzed files with a configurable selection of AST, token, and fingerprint based algorithms.\
_This query is requested with the type `code-clones`._\
Run in the REPL: `:query @code-clones [baxter|gst|winnowing ...] [<code>]`

Two functions that compute the same thing under different names are clones of each other, and the query finds such pairs. Given this R code:

```r
normalize <- function(v) {
  m <- mean(v)
  (v - m) / sd(v)
}
scale_it <- function(values) {
  mu <- mean(values)
  (values - mu) / sd(values)
}
```

The following query reports them:

```json
[ { "type": "code-clones",   "algorithms": [ "gst",    "winnowing" ] } ]
```

_Results (prettified and summarized):_

Query: **code-clones** (51 ms)\
&nbsp;&nbsp;&nbsp;╰ 2 clone pairs in 1 file\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ [gst 1.00] **normalize** _<input 0>:1.14-4.1_ ~ **scale_it** _<input 0>:5.13-8.1_\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ [winnowing 1.00] **normalize** _<input 0>:1.14-4.1_ ~ **scale_it** _<input 0>:5.13-8.1_

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"code-clones":{".meta":{},"pairs":[{"algorithm":"gst","similarity":1,"containment":[1,1],"a":{"file":"<input 0>","id":23,"loc":[1,14,4,1,"<input 0>"],"name":"normalize"},"b":{"file":"<input 0>","id":48,"loc":[5,13,8,1,"<input 0>"],"name":"scale_it"},"matches":[{"a":[1,14,3,16],"b":[5,13,7,27]}]},{"algorithm":"winnowing","similarity":1,"containment":[1,1],"a":{"file":"<input 0>","id":23,"loc":[1,14,4,1,"<input 0>"],"name":"normalize"},"b":{"file":"<input 0>","id":48,"loc":[5,13,8,1,"<input 0>"],"name":"scale_it"},"matches":[{"a":[2,3,3,16],"b":[6,3,7,20]}]}],"stats":{"files":1,"units":{"gst":2,"winnowing":2},"comparisons":{"gst":1,"winnowing":1}}},".meta":{}}
```

</details>

This query reports pairs of code fragments that are clones of each other, that is, code that was copied and possibly
adapted. It runs over all files of the analysis, for example a whole folder or package, with three published algorithms:

| algorithm | compares | after |
|-----------|----------|-------|
| `baxter` | all AST subtrees above a mass threshold, hashed by structure (ignoring identifiers and constants) and compared with `2S / (2S + L + R)` | Baxter et al., [Clone Detection Using Abstract Syntax Trees](https://doi.org/10.1109/ICSM.1998.738528), ICSM 1998 |
| `gst` | the token strings of functions or files with Greedy String Tiling | as in [JPlag](https://github.com/jplag/JPlag), see Prechelt et al., [Finding Plagiarisms among a Set of Programs with JPlag](https://doi.org/10.3217/jucs-008-11-1016), 2002 |
| `winnowing` | k-gram fingerprints selected by robust winnowing, reported with the matched passages | Schleimer et al., [Winnowing: Local Algorithms for Document Fingerprinting](https://doi.org/10.1145/872757.872770), SIGMOD 2003, the algorithm behind MOSS |

Before the detection, the query presents the code in one of three perspectives, chosen with `perspective`:

- `syntax` shows the code as written.
- `canonical` (the default) rewrites syntactic sugar and newer R features into one core form. Pipes become calls, `\(x)` becomes `function(x)`, right and equal assignments become `<-`, `(e)` and `{e}` become `e`, `x[["a"]]` becomes `x$a`, `T` and `F` become `TRUE` and `FALSE`, and a tail `return(e)` becomes `e`. Every rewritten node keeps the id of the node it stems from, so all findings point to the original source.
- `dataflow` additionally inlines temporaries that are used exactly once along the [dataflow graph](https://github.com/flowr-analysis/flowr/wiki/Dataflow-Graph), so `t <- f(x)` followed by `g(t)` looks like `g(f(x))`. It only inlines where this cannot change what the code computes, and it is the only perspective that needs the dataflow analysis.

With `exportIndex`, the query also returns the clone index of the analyzed files (their normalized ASTs).
A later query can pass such indices as `against` to search new code in a corpus of pre-analyzed projects without analyzing them again.
Use `config` to tune the thresholds of each algorithm, and its `maxPairs` to limit the number of reported pairs, as `n` copies of the same function already form `n(n-1)/2` pairs.

Each entry of `pairs` is a <a href="https://github.com/flowr-analysis/flowr/tree/main/src/clones/clone-detector.ts#L109"><code><span title="Two fragments an algorithm found to be clones.">ClonePair</span></code></a>: the `algorithm` that found it, the two fragments `a` and `b` (each with its `file`, `id`, location `loc`,
and `name` if it is a named function), their `similarity` from 0 to 1, how much of each is found in the other (`containment`),
and for the token-based algorithms the matched regions (`matches`). `stats` counts the files, units, and comparisons per algorithm.

In code, passing the query on its own to <a href="https://github.com/flowr-analysis/flowr/tree/main/src/project/flowr-analyzer.ts#L433"><code>FlowrAnalyzer::<b>query</b></code></a> returns its result directly:

```typescript
const { pairs } = await analyzer.query({ type: 'code-clones', algorithms: ['gst', 'winnowing'] });
for(const { algorithm, similarity, a, b } of pairs) {
	console.log(`${algorithm} (${similarity.toFixed(2)}): ${a.name ?? a.file} ~ ${b.name ?? b.file}`);
}
```

> [!NOTE]
> The [linter](https://github.com/flowr-analysis/flowr/wiki/Linter) offers the same detection as its `code-clones` rule, which is not active by default. In the REPL, `:query @code-clones gst winnowing <code>` runs the query with the given algorithms.

<h3 id="Options">Options</h3>

Besides its `type`, the query takes:

| Option | Type | Required | Description |
|---|---|---|---|
| `algorithms` | ("baxter" \| "gst" \| "winnowing")[] | no | The clone detection algorithms to run (default: gst). |
| `perspective` | "syntax" \| "canonical" \| "dataflow" | no | How the code is presented to the algorithms: as written (syntax), with sugar and newer R features rewritten (canonical, default), or additionally with single-use temporaries inlined along the dataflow (dataflow). |
| `config` | object | no | Thresholds and options of the algorithms, merged into the defaults. |
| `exportIndex` | boolean | no | Also return the clone index of the analyzed files, to search against it later. |
| `against` | object[] | no | Previously exported clone indices to search the analyzed files against. They must use the same perspective as the query. |

<h3 id="Result">Result</h3>

The query answers with <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/code-clones-query/code-clones-query-format.ts#L65"><code>CodeClonesQueryResult</code></a>, made up of the types below (click one to see its definition):

```mermaid
classDiagram
direction LR
class CodeClonesQueryResult{
    pairs#58; ClonePair#91;#93;
    stats#58; CloneDetectionStats
    index?#58; SerializedCloneIndex
}
click CodeClonesQueryResult href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/code-clones-query/code-clones-query-format.ts#L65" ""
class ClonePair{
    algorithm#58; CloneAlgorithm
    similarity#58; number
    containment?#58; #91;aInB#58; number, bInA#58; number#93;
    a#58; CloneFragment
    b#58; CloneFragment
    matches?#58; #123; a#58; SourceRange, b#58; SourceRange #125;#91;#93;
}
click ClonePair href "https://github.com/flowr-analysis/flowr/tree/main/src/clones/clone-detector.ts#L109" "Two fragments an algorithm found to be clones."
class CloneDetectionStats{
    files#58; number
    units#58; Partial#60;Record#60;CloneAlgorithm, number#62;#62;
    comparisons#58; Partial#60;Record#60;CloneAlgorithm, number#62;#62;
    timing#58; Partial#60;Record#60;CloneAlgorithm, number#62;#62;
}
click CloneDetectionStats href "https://github.com/flowr-analysis/flowr/tree/main/src/clones/clone-detector.ts#L121" ""
class SerializedCloneIndex{
    format#58; #39;flowr#45;clone#45;index#39;
    version#58; 1
    perspective#58; ClonePerspective
    files#58; (Omit#60;CloneAst, #39;inline#39;#62; #38; #123; inline?#58; #123; replace#58; #91;NodeId...
}
click SerializedCloneIndex href "https://github.com/flowr-analysis/flowr/tree/main/src/clones/clone-index.ts#L21" "The JSON form of a #60;code#62;CloneIndex#60;/code#62; ."
class CloneFragment{
    file#58; string
    id#58; NodeId
    loc#58; SourceLocation
    name?#58; string
    external?#58; true
}
click CloneFragment href "https://github.com/flowr-analysis/flowr/tree/main/src/clones/clone-detector.ts#L98" "One side of a clone."
class SourceRange{
    = #91; /#42;#42; inclusive start position #42;/ startLine#58; Line, startC...
}
click SourceRange href "https://github.com/flowr-analysis/flowr/tree/main/src/util/range.ts#L35" "#42;#42;Please note#42;#42; that for multi#45;file projects we also have a #60;code#62;source location#60;/code#62; type that includes the file name. Describe the start and end #60;code#62;source position#60;/code#62; of an element. Every source range is also a valid #60;code#62;source location#60;/code#62; (one without a file), so all readers below accept either."
class CloneAst{
    file#58; string
    root#58; Node
    inline?#58; InlinePlan
}
click CloneAst href "https://github.com/flowr-analysis/flowr/tree/main/src/clones/clone-ast.ts#L52" "The normalized AST of one file and, for the #96;dataflow#96; perspective, the temporaries to inline in it."
class RNodeWithParent{
    = RNode#60;OtherInfo #38; ParentInformation#62;
}
click RNodeWithParent href "https://github.com/flowr-analysis/flowr/tree/main/src/r-bridge/lang-4.x/ast/model/processing/decorate.ts#L74" ""
class SourceLocation{
    = #91;...r#58; SourceRange, f?#58; string#93;
}
click SourceLocation href "https://github.com/flowr-analysis/flowr/tree/main/src/util/range.ts#L49" "A source location consisting of a source range and an optional file name."
class Node{
    = RNode#60;ParentInformation#62;
}
click Node href "https://github.com/flowr-analysis/flowr/tree/main/src/clones/clone-ast.ts#L19" ""
CodeClonesQueryResult --> ClonePair : pairs
CodeClonesQueryResult --> CloneDetectionStats : stats
CodeClonesQueryResult --> SerializedCloneIndex : index?
ClonePair --> CloneFragment : a
ClonePair --> CloneFragment : b
ClonePair --> SourceRange : matches?
SerializedCloneIndex --> CloneAst : files
SerializedCloneIndex --> RNodeWithParent : files
CloneFragment --> SourceLocation : loc
CloneAst --> Node : root
SourceLocation --> SourceRange
```

<details><summary style="color:gray">What the fields mean</summary>

| Type | Field | Meaning |
|---|---|---|
| `ClonePair` | `similarity` | the symmetric similarity in [0, 1] |
| `ClonePair` | `containment?` | how much of `a` is found in `b` and vice versa |
| `ClonePair` | `matches?` | the matched regions of the token-based algorithms |
| `CloneDetectionStats` | `units` | compared units (subtrees for `baxter`) per algorithm |
| `CloneDetectionStats` | `comparisons` | pairs that passed the lossless filters and were compared in full |
| `CloneFragment` | `name?` | the function name, if the fragment is a named function |
| `CloneFragment` | `external?` | set for fragments of the `against` index, whose ids belong to another analysis |

</details>

<h3 id="Examples">Examples</h3>

<h4 id="Clones_32_of_32_two_32_functions">Clones of two functions</h4>

Two functions computing the same thing under different names are reported as a pair.

```r
f <- function(x) (x - mean(x)) / sd(x)
g <- function(v) (v - mean(v)) / sd(v)
```

```json
[ { "type": "code-clones" } ]
```

(This can be shortened to `@code-clones` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **code-clones** (5 ms)\
&nbsp;&nbsp;&nbsp;╰ 1 clone pair in 1 file\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ [gst 1.00] **f** _<input 0>:1.6-38_ ~ **g** _<input 0>:2.6-38_

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"code-clones":{".meta":{},"pairs":[{"algorithm":"gst","similarity":1,"containment":[1,1],"a":{"file":"<input 0>","id":18,"loc":[1,6,1,38,"<input 0>"],"name":"f"},"b":{"file":"<input 0>","id":38,"loc":[2,6,2,38,"<input 0>"],"name":"g"},"matches":[{"a":[1,6,1,37],"b":[2,6,2,37]}]}],"stats":{"files":1,"units":{"gst":2},"comparisons":{"gst":1}}},".meta":{}}
```

</details>

</details>

<h4 id="Pipes_32_and_32_calls_32_alike">Pipes and calls alike</h4>

By default, pipes are rewritten to plain calls before the comparison, so `f` and `g` are a pair. With `perspective: 'syntax'` the code is compared as written and the two do not match.

```r
f <- function(d) nrow(head(d))
g <- function(d) d |> head() |> nrow()
```

```json
[ { "type": "code-clones" } ]
```

(This can be shortened to `@code-clones` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **code-clones** (4 ms)\
&nbsp;&nbsp;&nbsp;╰ 1 clone pair in 1 file\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ [gst 1.00] **f** _<input 0>:1.6-30_ ~ **g** _<input 0>:2.6-38_

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"code-clones":{".meta":{},"pairs":[{"algorithm":"gst","similarity":1,"containment":[1,1],"a":{"file":"<input 0>","id":11,"loc":[1,6,1,30,"<input 0>"],"name":"f"},"b":{"file":"<input 0>","id":26,"loc":[2,6,2,38,"<input 0>"],"name":"g"},"matches":[{"a":[1,6,1,29],"b":[2,6,2,36]}]}],"stats":{"files":1,"units":{"gst":2},"comparisons":{"gst":1}}},".meta":{}}
```

</details>

</details>

<details>

<summary style="color:gray">Implementation Details</summary>

The Code Clones Query is executed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/code-clones-query/code-clones-query-format.ts#L19"><code><span title="Builds the clone index of the analyzed files and runs the requested clone detectors on it.">executeCodeClonesQuery</span></code></a>.

</details>