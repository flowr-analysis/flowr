_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-12-08, 11:22:21 UTC (v2.17.21), do not edit directly._
<h2 id="Ambient Access Query">Ambient Access Query&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Query-API">overview</a>]</sup></h2>

What code reads and writes of the global state\
_This query is requested with the type `ambient-access`._\
Run in the REPL: `:query @ambient-access [(<crit>;...)] <code | file://path>`

This query reports what code reads and writes of the global state, such as options, environment variables,
the working directory, open devices, or the search path, as the pseudo variables of <a href="https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/environments/ambient-state-name.ts#L59"><code><span title="Graphics parameters, options and other global state, tracked as global pseudo variables (#...) so readers link to the calls that set them.">AmbientStateName</span></code></a>
(`#option:digits`, `#env:A`, ...). A call counts with what the functions it calls access, so `f()` above writes `digits`.
Use it to find out what a script or function depends on beyond its arguments, or leaves behind for the code after it,
for example before moving code into a function or running it in parallel.
The same is available in code as `Dataflow.sideEffects.ambientAccess`.

Each answer lists the state by how the code accesses it, named after <a href="https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/graph/ambient-access.ts#L9"><code><span title="How code accesses a part of the global state, see AmbientAccess .">AmbientAccessKind</span></code></a>:

| Field | Meaning |
|---|---|
| `reads` | the code may read the state |
| `writes` | the code may change the state |
| `assumed` | the state is only assumed changed by a body flowR cannot see, like `#rng` for `function(f) f()` |
| `kills` | the code ends the state, like `dev.off()` the active device or `sink()` the last diversion |
| `variables` | the global variables the functions the code calls may bind, by `x <<- 1` reaching the global frame or `assign("x", 1, envir = .GlobalEnv)`, with the ids of these definitions; the graph does not know them for a single call |
| `draws` | the calls tagged <code>SemanticCallTag.Graphics</code> (`plot`, `lines`, `par`, ...), which write the canvas only if `semantics.ambient.drawingWritesDevice` is set; the graph does not know them for a single call |

Without criteria, the query answers for every file and for the whole project (`<project>`):

```json
[ { "type": "ambient-access" } ]
```

(This can be shortened to `@ambient-access` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

_Results (prettified and summarized):_

Query: **ambient-access** (18 ms)\
&nbsp;&nbsp;&nbsp;╰ **<file 1>**: reads: #option:*, #option:digits, #options, #sink writes: #env, #env:A, #option:digits, #options, #sink:output\
&nbsp;&nbsp;&nbsp;╰ **<project>**: reads: #option:*, #option:digits, #options, #sink writes: #env, #env:A, #option:digits, #options, #sink:output

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"ambient-access":{".meta":{},"results":{"<file 1>":{"reads":["#option:*","#option:digits","#options","#sink"],"writes":["#env","#env:A","#option:digits","#options","#sink:output"],"assumed":[],"kills":[],"variables":[],"draws":[]},"<project>":{"reads":["#option:*","#option:digits","#options","#sink"],"writes":["#env","#env:A","#option:digits","#options","#sink:output"],"assumed":[],"kills":[],"variables":[],"draws":[]}}},".meta":{}}
```

</details>

<details> <summary style="color:gray">Original Code</summary>

```r
f <- function() options(digits = 3)
f()
Sys.setenv(A = "1")
```

</details>
	
With slicing criteria, it answers for each criterion with all the code its node spans, so `3^` asks for the statement on line 3.
Set `functions` to also learn what calling each function accesses:

```json
[ { "type": "ambient-access",   "criteria": [ "2^" ],   "functions": true } ]
```

(This can be shortened to `@ambient-access (2^) "f <- function() options(digits = 3)\nf()\nSys.setenv(A = "1")"` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

_Results (prettified and summarized):_

Query: **ambient-access** (12 ms)\
&nbsp;&nbsp;&nbsp;╰ **2^**: reads: #option:*, #option:digits, #options, #sink writes: #option:digits, #options, #sink:output\
&nbsp;&nbsp;&nbsp;╰ **function 7**: reads: #option:*, #option:digits writes: #option:digits, #options

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"ambient-access":{".meta":{},"results":{"2^":{"reads":["#option:*","#option:digits","#options","#sink"],"writes":["#option:digits","#options","#sink:output"],"assumed":[],"kills":[],"variables":[],"draws":[]}},"functions":{"7":{"reads":["#option:*","#option:digits"],"writes":["#option:digits","#options"],"assumed":[],"kills":[],"variables":[],"draws":[]}}},".meta":{}}
```

</details>

<h3 id="Options">Options</h3>

Besides its `type`, the query takes:

| Option | Type | Required | Description |
|---|---|---|---|
| `criteria` | string[] | no | The code to ask for, each slicing criterion with all the code its node spans. Without, every file and the whole project. |
| `functions` | boolean | no | Also answer for every function definition the code writes. |
| `includeCallees` | boolean | no | Whether what the called functions access counts as well (default true). |

<h3 id="Result">Result</h3>

The query answers with <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/ambient-access-query/ambient-access-query-format.ts#L91"><code>AmbientAccessQueryResult</code></a>, made up of the types below (click one to see its definition):

```mermaid
classDiagram
direction LR
class AmbientAccessQueryResult{
    results#58; Record#60;string, AmbientAccessSummary#62;
    functions?#58; Record#60;NodeId, AmbientAccessSummary#62;
}
click AmbientAccessQueryResult href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/ambient-access-query/ambient-access-query-format.ts#L91" ""
class AmbientAccessSummary{
    part#58; AmbientFamilyName
    access#58; AmbientVerb
    when?#58; AmbientCondition
    unless?#58; AmbientCondition
    names#58; AmbientMembers#91;#93;
    orStarts?#58; #39;device#39; | #39;plot#39;
}
click AmbientAccessSummary href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/environments/ambient-effect.ts#L264" "One access of a built#45;in to a part, as #60;code#62;ambientSummaryOf#60;/code#62; lists it; #60;code#62;AmbientWording#60;/code#62; words it."
class AmbientFamilyName{
    = AmbientPart | KeyedState
}
click AmbientFamilyName href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/environments/ambient-effect.ts#L43" "A part of the global state, see #60;code#62;AmbientEffect#60;/code#62; ."
class AmbientCondition{
    = | #39;no#45;arguments#39; /#42;#42; every argument is an unnamed string ...
}
click AmbientCondition href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/environments/ambient-effect.ts#L67" "What the arguments of a call decide an #60;code#62;AmbientEffect#60;/code#62; on, which with unknown arguments may hold or not."
class AmbientMembers{
    = AmbientKeys | #39;every#39; | #123; from#58; #39;resources#39;, formals#58; Bra...
}
click AmbientMembers href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/environments/ambient-effect.ts#L261" "How an access names the entries of its part it is about#58; as the configuration states them, or by the resource formals naming the files."
class AmbientKeys{
    = #123; /#42;#42; #42; The names of the named arguments, like #96;Sys.seten...
}
click AmbientKeys href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/internal/process/functions/call/built-in/built-in-ambient-keys.ts#L19" "Where a call names the entries of a #60;code#62;KeyedState#60;/code#62; it sets, declared in the built#45;in configuration. An entry we cannot name is the #60;code#62;UnknownKey#60;/code#62; ."
AmbientAccessQueryResult --> AmbientAccessSummary : results
AmbientAccessQueryResult --> AmbientAccessSummary : functions?
AmbientAccessSummary --> AmbientFamilyName : part
AmbientAccessSummary --> AmbientCondition : when?
AmbientAccessSummary --> AmbientCondition : unless?
AmbientAccessSummary --> AmbientMembers : names
AmbientMembers --> AmbientKeys
```

<details><summary style="color:gray">What the fields mean</summary>

| Type | Field | Meaning |
|---|---|---|
| `AmbientAccessQueryResult` | `results` | per criterion, or without criteria per file path (`<file n>` for code given as text) and for the <code>AmbientProjectKey</code> |
| `AmbientAccessQueryResult` | `functions?` | per function definition the analyzed code writes, if asked for with `functions` |
| `AmbientAccessSummary` | `when?` | the access happens only if this holds, see <code>AmbientEffect#when</code> |
| `AmbientAccessSummary` | `unless?` | the access happens only unless this holds, see <code>AmbientEffect#unless</code> |
| `AmbientAccessSummary` | `names` | how the call names the entries it is about, empty for all of the part or the active instance |
| `AmbientAccessSummary` | `orStarts?` | see <code>AmbientEffect#orStarts</code> |

</details>

<h3 id="Examples">Examples</h3>

<h4 id="Global_32_state_32_of_32_the_32_project">Global state of the project</h4>

Lists the global state the code reads and writes, such as options. Here it writes the `digits` option.

```r
options(digits = 3)
```

```json
[ { "type": "ambient-access" } ]
```

(This can be shortened to `@ambient-access` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **ambient-access** (9 ms)\
&nbsp;&nbsp;&nbsp;╰ **<file 1>**: writes: #option:digits, #options\
&nbsp;&nbsp;&nbsp;╰ **<project>**: writes: #option:digits, #options

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"ambient-access":{".meta":{},"results":{"<file 1>":{"reads":[],"writes":["#option:digits","#options"],"assumed":[],"kills":[],"variables":[],"draws":[]},"<project>":{"reads":[],"writes":["#option:digits","#options"],"assumed":[],"kills":[],"variables":[],"draws":[]}}},".meta":{}}
```

</details>

</details>

<h4 id="Per_32_function_32_definition">Per function definition</h4>

The `functions` option also reports what calling each function accesses. Here the options set by `f`.

```r
f <- function() options(digits = 3)
f()
```

```json
[ { "type": "ambient-access",   "functions": true } ]
```

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **ambient-access** (9 ms)\
&nbsp;&nbsp;&nbsp;╰ **<file 1>**: reads: #option:*, #option:digits, #options, #sink writes: #option:digits, #options, #sink:output\
&nbsp;&nbsp;&nbsp;╰ **<project>**: reads: #option:*, #option:digits, #options, #sink writes: #option:digits, #options, #sink:output\
&nbsp;&nbsp;&nbsp;╰ **function 7**: reads: #option:*, #option:digits writes: #option:digits, #options

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"ambient-access":{".meta":{},"results":{"<file 1>":{"reads":["#option:*","#option:digits","#options","#sink"],"writes":["#option:digits","#options","#sink:output"],"assumed":[],"kills":[],"variables":[],"draws":[]},"<project>":{"reads":["#option:*","#option:digits","#options","#sink"],"writes":["#option:digits","#options","#sink:output"],"assumed":[],"kills":[],"variables":[],"draws":[]}},"functions":{"7":{"reads":["#option:*","#option:digits"],"writes":["#option:digits","#options"],"assumed":[],"kills":[],"variables":[],"draws":[]}}},".meta":{}}
```

</details>

</details>

<details>

<summary style="color:gray">Implementation Details</summary>

The Ambient Access Query is executed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/ambient-access-query/ambient-access-query-format.ts#L22"><code><span title="Executes AmbientAccessQuery s, sharing one pass over the call graph between all scopes they ask for.">executeAmbientAccessQuery</span></code></a>.

</details>