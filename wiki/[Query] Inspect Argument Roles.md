_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-12-08, 11:22:21 UTC (v2.17.21), do not edit directly._
<h2 id="Inspect Argument Roles Query">Inspect Argument Roles Query&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Query-API">overview</a>]</sup></h2>

Determine what functions and their formals do\
_This query is requested with the type `inspect-fn-props`._\
Run in the REPL: `:query @inspect-fn-props [(<crit>;...)] <code | file://path>`

Per function definition this states what each formal is used for, as <a href="https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/environments/built-in-props.ts#L12"><code><span title="What a single argument of a call is used for, as a bitmask ( ArgProp.Forced / ArgProp.NoDefault lead, being the two bits the signature database can also state).">ArgProp</span></code></a> bits, and what the
function itself does, as <a href="https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/environments/built-in-props.ts#L56"><code><span title="The properties of the behavior of a call, as a bitmask.">CallProp</span></code></a> bits: the very scheme flowR states its built-ins and the
signature database stores its parameters with. Use it to learn how a function treats what it is given, for example
which arguments it evaluates, which it only quotes (non-standard evaluation), which it calls, and whether calling it has side effects.

R hands arguments over as promises, so whether a parameter is evaluated at all is part of the answer:
<a href="https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/environments/built-in-props.ts#L14"><code><span title="evaluated whenever the call happens, even if the result goes unused, like x in force(x)">ArgProp::<b>Forced</b></span></code></a> says every call forces it,
<a href="https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/environments/built-in-props.ts#L42"><code><span title="never evaluated, the definite counterpart of ArgProp.Forced : no path of the body reads it">ArgProp::<b>Lazy</b></span></code></a> that none can, and neither of the two that it depends on the
path taken, on the caller, or on a function flowR could not resolve. A function forcing every one of its
parameters is <a href="https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/environments/built-in-props.ts#L85"><code>CallProp::<b>Strict</b></code></a> in turn. A read that only hands the parameter
on is decided by the function receiving it, resolved through the call graph, while a read in a nested
definition, in a loop, or under a condition leaves it open.

A formal is an alias only if the function *always* returns it (`return(x)` under an `if` does not count),
every other bit is the one the calls in the body state for what they are handed, and a formal carrying none at
all is left out. A body reading its own call or frame (`match.call()`, `nargs()`,
`as.list(environment())`) reaches every formal without naming one, so they all carry `nse`.
What the function itself does is read off its body: what its calls do it does too, a dispatching body is a
generic, and one whose result always comes from a call returning invisibly returns invisibly in turn.

The result holds both per function definition, `roles` for the formals and `props` for the function itself. Use `only` to skip the half you do not need, as each takes a walk of its own.

Using the example code `f <- function(x, xs, FUN, opt) { if(missing(opt)) print(length(xs)); lapply(xs, FUN); x }` the following query returns what every identified function and formal does:

```json
[ { "type": "inspect-fn-props" } ]
```

(This can be shortened to `@inspect-fn-props` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

_Results (prettified and summarized):_

Query: **inspect-fn-props**\
&nbsp;&nbsp;- Function **32** (1.6-89) x: forced, alias, required, xs: forced, value, shape, FUN: forced, callee, guarded, opt: presence, lazy [prints]

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"inspect-fn-props":{".meta":{},"roles":{"32":{"1":262149,"3":25,"5":524801,"7":17408}},"props":{"32":{"props":0,"tags":["prints"]}}},".meta":{}}
```

</details>

<details> <summary style="color:gray">Original Code</summary>

```r
f <- function(x, xs, FUN, opt) { if(missing(opt)) print(length(xs)); lapply(xs, FUN); x }
```

</details>
	
With `filter`, the query answers only for the functions defined at the given criteria, here the one in the first line:

```json
[ { "type": "inspect-fn-props",   "filter": [ "1@function" ] } ]
```

(This can be shortened to `@inspect-fn-props (1@function) "f <- function(x, xs, FUN, opt) { if(missing(opt)) print(length(xs)); lapply(xs, FUN); x }"` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

_Results (prettified and summarized):_

Query: **inspect-fn-props**\
&nbsp;&nbsp;- Function **32** (1.6-89) x: forced, alias, required, xs: forced, value, shape, FUN: forced, callee, guarded, opt: presence, lazy [prints]

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"inspect-fn-props":{".meta":{},"roles":{"32":{"1":262149,"3":25,"5":524801,"7":17408}},"props":{"32":{"props":0,"tags":["prints"]}}},".meta":{}}
```

</details>

<details> <summary style="color:gray">Original Code</summary>

```r
f <- function(x, xs, FUN, opt) { if(missing(opt)) print(length(xs)); lapply(xs, FUN); x }
```

</details>
	
<h3 id="Options">Options</h3>

Besides its `type`, the query takes:

| Option | Type | Required | Description |
|---|---|---|---|
| `filter` | string[] | no | If given, only function definitions that match one of the given slicing criteria are considered. Each criterion can be either `line:column`, `line@variable-name`, or `$id`, where the latter directly specifies the node id of the function definition to be considered. |
| `natives` | object[] | no | The native routines of the analyzed package (as the signature database records them), whose purity and concurrency the calls to them inherit. |
| `maxDepth` | number | no | How far a value is followed back through names and calls when deciding what a formal stands for (default 6). |
| `only` | "arguments" \| "function" | no | Infer only what the formals do, or only what the function itself does; both are inferred when this is left out. |
| `formals` | string[] | no | Keep only the formals written as one of these names. |
| `props` | ("Forced" \| "NoDefault" \| "Alias" \| "Value" \| "Shape" \| "Flag" \| "Resource" \| "Written" \| "Nse" \| "Callee" \| "Presence" \| "Bounds" \| "Atomic" \| "Handle" \| "Lazy" \| "Injectable" \| "Deparsed" \| "Optional" \| "Required" \| "Guarded" \| "Pure" \| "MayPure" \| "Throws" \| "Invisible" \| "Generic" \| "Method" \| "Scope" \| "NonDet" \| "Ambient" \| "Configures" \| "Ffi" \| "Lang" \| "Strict" \| "Concurrent" \| "Primitive" \| "Random" \| "File" \| "TempFile" \| "Network" \| "Process" \| "User" \| "Interactive" \| "CommandLine" \| "Glob" \| "Graphics" \| "Console" \| "Database" \| "Opens" \| "Closes" \| "Reads" \| "Writes" \| "Prints" \| "Narrows" \| "Edits" \| "Statistics" \| "Transforms" \| "Deprecated" \| "Eval" \| "Html" \| "JavaScript" \| "LoadsPackage" \| "AttachesPackage" \| "ChecksPackage" \| "DetachesPackage" \| "Declares" \| "Frames" \| "AsksExistence" \| "GetsIfPresent" \| "ListsNames" \| "ShowsValue" \| "SetDifference" \| "EndsDocument" \| "RecordsPlot" \| "SetsParentEnv" \| "DrawsPoints" \| "DrawsLines" \| "DrawsBars" \| "DrawsAreas" \| "DrawsDistribution" \| "DrawsTiles" \| "DrawsPie" \| "DrawsMap" \| "DrawsText" \| "MapsAesthetics" \| "ArrangesPlots" \| "BuildsTable" \| "ContinuousScale" \| "DiscreteScale")[] | no | Keep only these properties, named as the ArgProp/CallProp/SemanticCallTag members they are. |

<h3 id="Result">Result</h3>

The query answers with <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/inspect-fn-props-query/inspect-fn-props-query-format.ts#L112"><code>InspectFnPropsQueryResult</code></a>, made up of the types below (click one to see its definition):

```mermaid
classDiagram
direction LR
class InspectFnPropsQueryResult{
    roles#58; Record#60;NodeId, FunctionArgumentRoles#62;
    props#58; Record#60;NodeId, StatedProps#62;
}
click InspectFnPropsQueryResult href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/inspect-fn-props-query/inspect-fn-props-query-format.ts#L112" ""
class FunctionArgumentRoles{
    = Record#60;NodeId, ArgProps#62;
}
click FunctionArgumentRoles href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/fn/argument-roles.ts#L32" "What a function does with its formals, as an #60;code#62;ArgProp#60;/code#62; bitfield keyed by the id of each formal#39;s name."
class StatedProps{
    props?#58; CallProps
    tags?#58; SemanticCallTags
}
click StatedProps href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/environments/built-in-props.ts#L210" "The stated properties of a call, including the #60;code#62;CallProp#60;/code#62; bitfield and #60;code#62;SemanticCallTag#60;/code#62; array."
class ArgProps{
    = number
}
click ArgProps href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/environments/built-in-props.ts#L203" "a bitfield of #60;code#62;ArgProp#60;/code#62;"
class CallProps{
    = number
}
click CallProps href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/environments/built-in-props.ts#L205" "a bitfield of #60;code#62;CallProp#60;/code#62;"
class SemanticCallTags{
    = SemanticCallTag#91;#93;
}
click SemanticCallTags href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/environments/built-in-props.ts#L207" "the #60;code#62;SemanticCallTag#60;/code#62; entries of a call, in the order they were stated"
InspectFnPropsQueryResult --> FunctionArgumentRoles : roles
InspectFnPropsQueryResult --> StatedProps : props
FunctionArgumentRoles --> ArgProps
StatedProps --> CallProps : props?
StatedProps --> SemanticCallTags : tags?
```

<details><summary style="color:gray">What the fields mean</summary>

| Type | Field | Meaning |
|---|---|---|
| `InspectFnPropsQueryResult` | `roles` | per function definition, the <code>ArgProp</code> mask of the formals that carry one, strictness included |
| `InspectFnPropsQueryResult` | `props` | per function definition, what its body states about the function itself |
| `StatedProps` | `props?` | the bitfield of <code>CallProp</code> |
| `StatedProps` | `tags?` | the array of <code>SemanticCallTag</code> |

</details>

<h3 id="Examples">Examples</h3>

<h4 id="Roles_32_of_32_the_32_formals">Roles of the formals</h4>

For each function, the roles of its formals and the properties of the function itself. Here `f` always evaluates `x` and `y` and uses their values, and `f` is pure.

```r
f <- function(x, y) x + y
```

```json
[ { "type": "inspect-fn-props" } ]
```

(This can be shortened to `@inspect-fn-props` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **inspect-fn-props**\
&nbsp;&nbsp;- Function **9** (1.6-25) x: forced, value, atomic, required, guarded, y: forced, value, atomic, required, guarded [pure, strict]

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"inspect-fn-props":{".meta":{},"roles":{"9":{"1":790537,"3":790537}},"props":{"9":{"props":4097}}},".meta":{}}
```

</details>

</details>

<h4 id="Only_32_some_32_formals">Only some formals</h4>

The `formals` option keeps only the formals with these names, here `y`.

```r
f <- function(x, y) x + y
```

```json
[ { "type": "inspect-fn-props",   "formals": [ "y" ] } ]
```

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **inspect-fn-props**\
&nbsp;&nbsp;- Function **9** (1.6-25) y: forced, value, atomic, required, guarded [pure, strict]

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"inspect-fn-props":{".meta":{},"roles":{"9":{"3":790537}},"props":{"9":{"props":4097}}},".meta":{}}
```

</details>

</details>

<details>

<summary style="color:gray">Implementation Details</summary>

The Inspect Argument Roles Query is executed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/inspect-fn-props-query/inspect-fn-props-query-format.ts#L65"><code><span title="Execute function-property inspection queries on the given analyzer.">executeFnPropsQuery</span></code></a>.

</details>