_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-12-08, 11:22:21 UTC (v2.17.21), do not edit directly._
<h2 id="Call-Context Query">Call-Context Query&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Query-API">overview</a>]</sup></h2>

Finds all calls in a set of files that matches specified criteria.\
_This query is requested with the type `call-context`._

Use this query to find the calls of the functions you are interested in, for example every call reading data.
Unlike a text search, it works on the [dataflow graph](https://github.com/flowr-analysis/flowr/wiki/Dataflow-Graph): it ignores names in comments and strings,
and it can tell a call of a library function from one of a function the script defines under the same name.

`callName` is a regular expression, so without anchors `read` also matches `spread` (set `callNameExact` to add `^` and `$` for you).
`callTargets` restricts what the call may resolve to:

| Value | Meaning |
|---|---|
| `global` | call targets a function that is not defined locally in the script (e.g., the call targets a library function) |
| `must-include-global` | call targets a function that is defined locally or globally, but must include a global function |
| `local` | call targets a function that is defined locally |
| `must-include-local` | call targets a function that is defined locally or globally, but must include a local function |
| `any` | call targets a function that is defined locally or globally |

The result groups the calls found by the `kind` and `subkind` you give each query (`.` if you give none), as `kinds[kind].subkinds[subkind]`,
so several queries naming the same kind and subkind land in one list. Each entry is a call, with its `id`, its `name`, and (with `callTargets`) the functions it `calls`.

The following query, on the example code of the [Query API overview](https://github.com/flowr-analysis/flowr/wiki/Query-API#why-queries), files the calls of `mean` under `visualize` and `text`,
the calls whose name starts with `read_` and that do not resolve to a local definition under `input` and `csv-file`,
and links every call of `points` to the last call of `plot` before it (with `linkTo`):

```json
[ { "type": "call-context",   "callName": "^mean$",   "kind": "visualize",   "subkind": "text" },  { "type": "call-context",   "callName": "^read_",   "kind": "input",   "subkind": "csv-file",   "callTargets": "global" },  { "type": "call-context",   "callName": "^points$",   "kind": "visualize",   "subkind": "plot",   "linkTo": { "type": "link-to-last-call",    "callName": "^plot$" } } ]
```

_Results (prettified and summarized):_

Query: **call-context** (2 ms)\
&nbsp;&nbsp;&nbsp;╰ **input** (2 hits):\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ **csv-file** (2 hits): _`read_csv('data.csv')`_ (L.6) with 1 call (UNKNOWN: built-in (info: undefined)), _`read_csv('data2.csv')`_ (L.7) with 1 call (UNKNOWN: built-in (info: undefined))\
&nbsp;&nbsp;&nbsp;╰ **visualize** (3 hits):\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ **text** (2 hits): _`mean(data$x)`_ (L.9), _`mean(data2$k)`_ (L.19)\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ **plot** (1 hit): _`points(data2$x, data2$y)`_ (L.17) with 1 link (_`plot(data2$x, data2$y)`_ (L.16))

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"call-context":{".meta":{},"kinds":{"input":{"subkinds":{"csv-file":[{"id":16,"name":"read_csv","calls":["built-in"]},{"id":22,"name":"read_csv","calls":["built-in"]}]}},"visualize":{"subkinds":{"text":[{"id":31,"name":"mean"},{"id":87,"name":"mean"}],"plot":[{"id":79,"name":"points","linkedIds":[67]}]}}}},".meta":{}}
```

</details>

To state common arguments like the kind only once, wrap the queries in a [Compound Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Compound).
With `includeAliases`, a call of a variable bound to the function (`f <- mean; f(x)`) counts too, and `aliasRoots` names the binding it stems from:

<details><summary>Alias Example</summary>

Consider the following code: 
```r
foo <- my_test_function
foo()
if(u) bar <- foo
bar()
my_test_function()
```

Now let's say we want to query _all_ uses of the `my_test_function`:

```json
[ { "type": "call-context",   "callName": "^my_test_function",   "includeAliases": true } ]
```

_Results (prettified and summarized):_

Query: **call-context** (2 ms)\
&nbsp;&nbsp;&nbsp;╰ **.** (3 hits):\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ **.** (3 hits): _`foo()`_ (L.2) with 1 alias root (_`my_test_function`_ (L.1)), _`bar()`_ (L.4) with 1 alias root (_`my_test_function`_ (L.1)), _`my_test_function()`_ (L.5)

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"call-context":{".meta":{},"kinds":{".":{"subkinds":{".":[{"id":4,"name":"foo","aliasRoots":[1]},{"id":12,"name":"bar","aliasRoots":[1]},{"id":14,"name":"my_test_function"}]}}}},".meta":{}}
```

</details>

</details>
		
<h3 id="Options">Options</h3>

Besides its `type`, the query takes:

| Option | Type | Required | Description |
|---|---|---|---|
| `callName` | string | yes | Regex regarding the function name! |
| `callNameExact` | boolean | no | Should we automatically add the `^` and `$` anchors to the regex to make it an exact match? |
| `kind` | string | no | The kind of the call, this can be used to group calls together (e.g., linking `plot` to `visualize`). Defaults to `.` |
| `subkind` | string | no | The subkind of the call, this can be used to uniquely identify the respective call type when grouping the output (e.g., the normalized name, linking `ggplot` to `plot`). Defaults to `.` |
| `callTargets` | "global" \| "must-include-global" \| "local" \| "must-include-local" \| "any" | no | Call targets the function may have. This defaults to `any`. Request this specifically to gain all call targets we can resolve. |
| `callTargetNamespace` | string | no | Only keep calls that resolve to (or are explicitly qualified with) this package (e.g. `bar` to find `bar::foo`). |
| `ignoreParameterValues` | boolean | no | Should we ignore default values for parameters in the results? |
| `includeAliases` | boolean | no | Consider a case like `f <- function_of_interest`, do you want uses of `f` to be included in the results? |
| `fileFilter` | object | no | Filter that, when set, a node's file attribute must match to be considered |
| `linkTo` | object \| object[] | no | Links the current call to the last call of the given kind. This way, you can link a call like `points` to the latest graphics plot etc. |

<h3 id="Result">Result</h3>

The query answers with <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/call-context-query/call-context-query-format.ts#L110"><code>CallContextQueryResult</code></a>, made up of the types below (click one to see its definition):

```mermaid
classDiagram
direction LR
class CallContextQueryResult{
    kinds#58; CallContextQueryKindResult
}
click CallContextQueryResult href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/call-context-query/call-context-query-format.ts#L110" ""
class CallContextQueryKindResult{
    = Record#60;string, #123; /#42;#42; maps each subkind to the results fou...
}
click CallContextQueryKindResult href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/call-context-query/call-context-query-format.ts#L105" ""
class CallContextQuerySubKindResult{
    id#58; NodeId
    name#58; Identifier
    calls?#58; NodeId#91;#93;
    linkedIds?#58; (NodeId | #123; id#58; NodeId, info#58; object #125;)#91;#93;
    aliasRoots?#58; NodeId#91;#93;
}
click CallContextQuerySubKindResult href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/call-context-query/call-context-query-format.ts#L88" ""
class Identifier{
    = BrandedIdentifier | #91;id#58; BrandedIdentifier, namespace#58; Br...
}
click Identifier href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/environments/identifier.ts#L21" "Refers to an identifier by its name."
CallContextQueryResult --> CallContextQueryKindResult : kinds
CallContextQueryKindResult --> CallContextQuerySubKindResult
CallContextQuerySubKindResult --> Identifier : name
```

<details><summary style="color:gray">What the fields mean</summary>

| Type | Field | Meaning |
|---|---|---|
| `CallContextQuerySubKindResult` | `id` | The id of the call vertex identified within the supplied dataflow graph |
| `CallContextQuerySubKindResult` | `name` | The name of the function call |
| `CallContextQuerySubKindResult` | `calls?` | Ids of functions which are called by the respective function call, this will only be populated whenever you explicitly state the <code>DefaultCallContextQueryFormat#callTargets</code> . An empty array means that the call targets only non-local functions. |
| `CallContextQuerySubKindResult` | `linkedIds?` | ids attached by the linkTo query, if you attached information with the `attachLinkInfo` field you can find it here |
| `CallContextQuerySubKindResult` | `aliasRoots?` | (Direct) alias locations this call stems from |

</details>

<h3 id="Examples">Examples</h3>

<h4 id="Calls_32_of_32_a_32_function_44__32_grouped">Calls of a function, grouped</h4>

`kind` and `subkind` group the matching calls in the answer, here the `plot` calls under `visualize`.

```r
plot(1:10)
hist(1:3)
```

```json
[ { "type": "call-context",   "callName": "plot",   "kind": "visualize",   "subkind": "plot" } ]
```

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **call-context** (0 ms)\
&nbsp;&nbsp;&nbsp;╰ **visualize** (1 hit):\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ **plot** (1 hit): _`plot(1:10)`_ (L.1)

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"call-context":{".meta":{},"kinds":{"visualize":{"subkinds":{"plot":[{"id":5,"name":"plot"}]}}}},".meta":{}}
```

</details>

</details>

<h4 id="Exact_32_names_32_only">Exact names only</h4>

The `callName` is a regular expression, so `plot` would also match `replot`. With `callNameExact` only `plot` counts.

```r
plot(1)
replot(2)
```

```json
[ { "type": "call-context",   "callName": "plot",   "callNameExact": true } ]
```

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **call-context** (0 ms)\
&nbsp;&nbsp;&nbsp;╰ **.** (1 hit):\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ **.** (1 hit): _`plot(1)`_ (L.1)

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"call-context":{".meta":{},"kinds":{".":{"subkinds":{".":[{"id":3,"name":"plot"}]}}}},".meta":{}}
```

</details>

</details>

<h4 id="Linking_32_a_32_test_32_to_32_its_32_assertions">Linking a test to its assertions</h4>

A `link-to-nested-call` in `linkTo` links each matching call to the calls nested inside it. Here `test_that` lists the `expect_equal` it holds in `linkedIds`.

```r
test_that("a", {
  expect_equal(1, 1)
})
```

```json
[ { "type": "call-context",   "callName": "test_that",   "linkTo": { "type": "link-to-nested-call",    "callName": "expect_equal" } } ]
```

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **call-context** (4 ms)\
&nbsp;&nbsp;&nbsp;╰ **.** (1 hit):\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ **.** (1 hit): _`test_that("a", {\\\
&nbsp;&nbsp;expect_equal(1, 1)\\\
})`_ (L.1) with 1 link (_`expect_equal(1, 1)`_ (L.2))

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"call-context":{".meta":{},"kinds":{".":{"subkinds":{".":[{"id":13,"name":"test_that","linkedIds":[10]}]}}}},".meta":{}}
```

</details>

</details>

<details>

<summary style="color:gray">Implementation Details</summary>

The Call-Context Query is executed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/call-context-query/call-context-query-executor.ts#L328"><code><span title="Multi-stage call context query resolve. 1. Resolve all calls in the DF graph that match the respective DefaultCallContextQueryFormat#callName regex. 2. If there is an alias attached, consider all call traces. 3. Identify their respective call targets, if DefaultCallContextQueryFormat#callTargets is set to be non-any. This happens during the main resolution! 4. Attach linkTo calls to the respective...">executeCallContextQueries</span></code></a>.

</details>