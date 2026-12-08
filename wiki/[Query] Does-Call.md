_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-12-08, 12:57:55 UTC (v2.17.21), do not edit directly._
<h2 id="Does-Call Query">Does-Call Query&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Query-API">overview</a>]</sup></h2>

Checks whether a function calls another function matching given constraints.\
_This query is requested with the type `does-call`._\
Run in the REPL: `:query @does-call (<criterion>:$<id>|"<name>") <code | file://path>`

Use this query to ask whether running some code can end up in a call of interest, for example whether a function may reach `eval` or `system`.
`call` names where to start (a call or a function definition), and the query follows the [Call-Graph Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Call-Graph) from there, through every function it may call.
`calls` states what to look for: a `name` (a regular expression unless `nameExact` is set) or a node `calls-id`, combined with `and` (each of them is reached somewhere),
`or` (any of them), and `one-of` (exactly one of them at the same call).

The result has one entry per query, keyed by its `queryId` (or the query itself if it has none): `false` if nothing reached matches, and otherwise an object
whose `call` repeats the id the search started from.

Using the example code:

```r
f <- function(x) { eval(x) };
f("1 + 1")
```

the following query checks whether the call to `f` calls `eval`:

```json
[ { "type": "does-call",   "queryId": "calls-eval",   "call": "2@f",   "calls": { "type": "name",    "name": "eval",    "nameExact": true } } ]
```

(This can be shortened to `@does-call (2@f:"eval")` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

_Results (prettified and summarized):_

Query: **does-call**\
&nbsp;&nbsp;- **calls-eval** found:\
&nbsp;&nbsp;&nbsp;&nbsp;- Call with id **15** (2.1)

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"does-call":{".meta":{},"results":{"calls-eval":{"call":15}}},".meta":{}}
```

</details>

<details> <summary style="color:gray">Original Code</summary>

```r
f <- function(x) { eval(x) };
f("1 + 1")
```

</details>
	
<h3 id="Options">Options</h3>

Besides its `type`, the query takes:

| Option | Type | Required | Description |
|---|---|---|---|
| `queryId` | string | no | An optional unique identifier for this query, to identify it in the output. |
| `call` | string | yes | The function from which calls are being made. This is a slicing criterion that resolves to a function definition node. |
| `calls` | object | yes | The constraints on which functions are being called. This can be a combination of name-based or id-based constraints, combined with logical operators (and, or, one-of). |
| `expandLibraryInternals` | boolean | no | Expand a reached library/built-in leaf call into its internal callees via the signature database and match constraints against those too (default false). |

<h3 id="Result">Result</h3>

The query answers with <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/does-call-query/does-call-query-format.ts#L160"><code>DoesCallQueryResult</code></a>, made up of the types below (click one to see its definition):

```mermaid
classDiagram
direction LR
class DoesCallQueryResult{
    results#58; Record#60;string, FindAllCallsResult | false#62;
}
click DoesCallQueryResult href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/does-call-query/does-call-query-format.ts#L160" ""
class FindAllCallsResult{
    call#58; NodeId
}
click FindAllCallsResult href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/does-call-query/does-call-query-format.ts#L156" ""
DoesCallQueryResult --> FindAllCallsResult : results
```

<details><summary style="color:gray">What the fields mean</summary>

| Type | Field | Meaning |
|---|---|---|
| `DoesCallQueryResult` | `results` | Results are either false (does not call) or an object with details on the calls made |

</details>

<h3 id="Examples">Examples</h3>

<h4 id="Calls_32_to_32_eval">Calls to eval</h4>

`call` names the function definition to inspect, here with `1@function`, and `calls` what it has to call. As `f` calls `eval`, the answer names the definition, otherwise it would be `false`.

```r
f <- function(s) eval(parse(text = s))
```

```json
[ { "type": "does-call",   "call": "1@function",   "calls": { "type": "name",    "name": "eval",    "nameExact": true } } ]
```

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **does-call**\
&nbsp;&nbsp;- **{"type":"does-call","call":"1@function","calls":{"type":"name","name":"eval","nameExact":true}}** found:\
&nbsp;&nbsp;&nbsp;&nbsp;- Call with id **12** (1.6-13)

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"does-call":{".meta":{},"results":{"{\"type\":\"does-call\",\"call\":\"1@function\",\"calls\":{\"type\":\"name\",\"name\":\"eval\",\"nameExact\":true}}":{"call":12}}},".meta":{}}
```

</details>

</details>

<h4 id="One_32_of_32_several_32_functions">One of several functions</h4>

`or` holds if the function calls at least one of the functions listed. Here `f` calls `cat`.

```r
f <- function(x) cat(x)
```

```json
[ { "type": "does-call",   "call": "1@function",   "calls": { "type": "or",    "calls": [ { "type": "name",      "name": "print",      "nameExact": true },     { "type": "name",      "name": "cat",      "nameExact": true } ] } } ]
```

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **does-call**\
&nbsp;&nbsp;- **{"type":"does-call","call":"1@function","calls":{"type":"or","calls":[{"type":"name","name":"print","nameExact":true},{"type":"name","name":"cat","nameExact":true}]}}** found:\
&nbsp;&nbsp;&nbsp;&nbsp;- Call with id **8** (1.6-13)

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"does-call":{".meta":{},"results":{"{\"type\":\"does-call\",\"call\":\"1@function\",\"calls\":{\"type\":\"or\",\"calls\":[{\"type\":\"name\",\"name\":\"print\",\"nameExact\":true},{\"type\":\"name\",\"name\":\"cat\",\"nameExact\":true}]}}":{"call":8}}},".meta":{}}
```

</details>

</details>

<details>

<summary style="color:gray">Implementation Details</summary>

The Does-Call Query is executed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/does-call-query/does-call-query-format.ts#L25"><code><span title="Execute does call queries on the given analyzer.">executeDoesCallQuery</span></code></a>.

</details>