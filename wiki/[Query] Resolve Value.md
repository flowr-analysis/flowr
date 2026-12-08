_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-12-08, 11:22:21 UTC (v2.17.21), do not edit directly._
<h2 id="Resolve Value Query">Resolve Value Query&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Query-API">overview</a>]</sup></h2>

Provides access to flowR's value tracking (which is configurable)\
_This query is requested with the type `resolve-value`._\
Run in the REPL: `:query @resolve-value (<crit>;...) <code | file://path>`

Use this query to learn which values a variable or expression may have when the program runs, for example the file name a `read.csv` reads
or the package a `library(pkg)` loads, without running the code. flowR follows the variable to its definitions and evaluates what it can.
How far it follows values is set by <a href="https://github.com/flowr-analysis/flowr/wiki/Interface#configuring-flowr" title="Configuration Option (string): How to resolve variables and their values. (one of &quot;disabled&quot;, &quot;alias&quot;, &quot;builtin&quot;)"><code>solver.variables</code></a> of the [configuration](https://github.com/flowr-analysis/flowr/wiki/Interface).

The result has one entry per criterion, whose `values` is a <a href="https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/eval/values/r-value.ts#L28"><code><span title="describes the static case of we do not know which value">ValueSet</span></code></a> of every value possible there.
`set` with several `elements` means each of them is possible (like after an `if`), and <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/lattice.ts#L2"><code><span title="The Top symbol to represent the Top element of complete lattices (e.g. of abstract domains).">Top</span></code></a> means flowR cannot tell.
Each value has a `type` (`number`, `string`, `logical`, `vector`, `interval`, ...) and, if known, its `value`.

Using the example code `x <- 1
y <-2
print(x)
print(y)` (with newlines), the following query returns all values of `x` and `y`:

```json
[ { "type": "resolve-value",   "criteria": [ "3@x",    "4@y" ] } ]
```

(This can be shortened to `@resolve-value (3@x;4@y) "x <- 1\ny <-2\nprint(x)\nprint(y)"` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

_Results (prettified and summarized):_

Query: **resolve-value** (16 ms)\
&nbsp;&nbsp;&nbsp;╰ Values for {3@x, 4@y}\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ [1L, 1L], [2L, 2L]

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"resolve-value":{".meta":{},"results":{"{\"type\":\"resolve-value\",\"criteria\":[\"3@x\",\"4@y\"]}":{"values":[{"type":"set","elements":[{"type":"interval","start":{"type":"number","value":{"markedAsInt":true,"num":1,"complexNumber":false}},"end":{"type":"number","value":{"markedAsInt":true,"num":1,"complexNumber":false}},"startInclusive":true,"endInclusive":true}]},{"type":"set","elements":[{"type":"interval","start":{"type":"number","value":{"markedAsInt":true,"num":2,"complexNumber":false}},"end":{"type":"number","value":{"markedAsInt":true,"num":2,"complexNumber":false}},"startInclusive":true,"endInclusive":true}]}]}}},".meta":{}}
```

</details>

<details> <summary style="color:gray">Original Code</summary>

```r
x <- 1
y <-2
print(x)
print(y)
```

</details>
	
<h3 id="Options">Options</h3>

Besides its `type`, the query takes:

| Option | Type | Required | Description |
|---|---|---|---|
| `criteria` | string[] | yes | The slicing criteria to use. |

<h3 id="Result">Result</h3>

The query answers with <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/resolve-value-query/resolve-value-query-format.ts#L51"><code>ResolveValueQueryResult</code></a>, made up of the types below (click one to see its definition):

```mermaid
classDiagram
direction LR
class ResolveValueQueryResult{
    results#58; Record#60;string, #123; values#58; ResolveResult#91;#93; #125;#62;
}
click ResolveValueQueryResult href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/resolve-value-query/resolve-value-query-format.ts#L51" ""
class ResolveResult{
    = Lift#60;ValueSet#60;Value#91;#93;#62;#62;
}
click ResolveResult href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/eval/resolve/alias-tracking.ts#L46" ""
class Lift{
    = N | typeof Top | typeof Bottom
}
click Lift href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/eval/values/r-value.ts#L9" ""
class ValueSet{
    type#58; #39;set#39;
    elements#58; Elements
}
click ValueSet href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/eval/values/r-value.ts#L28" "describes the static case of we do not know which value"
class Value{
    = Lift#60; ValueInterval | ValueVector | ValueList | ValueSet ...
}
click Value href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/eval/values/r-value.ts#L65" ""
class ValueInterval{
    type#58; #39;interval#39;
    start#58; Limit
    startInclusive#58; boolean
    end#58; Limit
    endInclusive#58; boolean
}
click ValueInterval href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/eval/values/r-value.ts#L12" ""
class ValueVector{
    type#58; #39;vector#39;
    elements#58; Elements
    elementDomain#58; Domain
}
click ValueVector href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/eval/values/r-value.ts#L21" "An R vector with either a known set of elements or a known domain."
class ValueList{
    type#58; #39;list#39;
    elements#58; ValueListElement#91;#93;
}
click ValueList href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/eval/values/r-value.ts#L46" "An R list with known elements in their order, each of which may still be unknown (#96;list(a = f(), b = 2)#96;)."
class ValueNumber{
    type#58; #39;number#39;
    value#58; Num
}
click ValueNumber href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/eval/values/r-value.ts#L32" ""
class ValueString{
    type#58; #39;string#39;
    value#58; Str
}
click ValueString href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/eval/values/r-value.ts#L36" ""
ResolveValueQueryResult --> ResolveResult : results
ResolveResult --> Lift
ResolveResult --> ValueSet
ResolveResult --> Value
Value --> Lift
Value --> ValueInterval
Value --> ValueVector
Value --> ValueList
Value --> ValueSet
Value --> ValueNumber
Value --> ValueString
```

<details><summary style="color:gray">What the fields mean</summary>

| Type | Field | Meaning |
|---|---|---|
| `ValueVector` | `elementDomain` | if we do not know the amount of elements, we can still know the domain |

</details>

<h3 id="Examples">Examples</h3>

<h4 id="Value_32_of_32_a_32_variable">Value of a variable</h4>

The value of `x` at the criterion, as flowR resolves it. Here `1`.

```r
x <- 1
print(x)
```

```json
[ { "type": "resolve-value",   "criteria": [ "2@x" ] } ]
```

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **resolve-value** (10 ms)\
&nbsp;&nbsp;&nbsp;╰ Values for {2@x}\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ [1L, 1L]

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"resolve-value":{".meta":{},"results":{"{\"type\":\"resolve-value\",\"criteria\":[\"2@x\"]}":{"values":[{"type":"set","elements":[{"type":"interval","start":{"type":"number","value":{"markedAsInt":true,"num":1,"complexNumber":false}},"end":{"type":"number","value":{"markedAsInt":true,"num":1,"complexNumber":false}},"startInclusive":true,"endInclusive":true}]}]}}},".meta":{}}
```

</details>

</details>

<h4 id="Values_32_of_32_both_32_branches">Values of both branches</h4>

When `x` depends on a branch, the answer holds every value it may have, here `1` and `2`.

```r
if(a) x <- 1 else x <- 2
print(x)
```

```json
[ { "type": "resolve-value",   "criteria": [ "2@x" ] } ]
```

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **resolve-value** (14 ms)\
&nbsp;&nbsp;&nbsp;╰ Values for {2@x}\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ { [2L, 2L],[1L, 1L] }

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"resolve-value":{".meta":{},"results":{"{\"type\":\"resolve-value\",\"criteria\":[\"2@x\"]}":{"values":[{"type":"set","elements":[{"type":"interval","start":{"type":"number","value":{"markedAsInt":true,"num":2,"complexNumber":false}},"end":{"type":"number","value":{"markedAsInt":true,"num":2,"complexNumber":false}},"startInclusive":true,"endInclusive":true},{"type":"interval","start":{"type":"number","value":{"markedAsInt":true,"num":1,"complexNumber":false}},"end":{"type":"number","value":{"markedAsInt":true,"num":1,"complexNumber":false}},"startInclusive":true,"endInclusive":true}]}]}}},".meta":{}}
```

</details>

</details>

<details>

<summary style="color:gray">Implementation Details</summary>

The Resolve Value Query is executed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/resolve-value-query/resolve-value-query-format.ts#L22"><code><span title="Executes a resolve-value query.">executeResolveValueQuery</span></code></a>.

</details>