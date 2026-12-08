_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-12-08, 11:22:21 UTC (v2.17.21), do not edit directly._
<h2 id="Input Sources Query">Input Sources Query&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Query-API">overview</a>]</sup></h2>

Classify the input sources of function calls\
_This query is requested with the type `input-sources`._\
Run in the REPL: `:query @input-sources (<criterion>) <code | file://path>`

Given a [slicing criterion](https://github.com/flowr-analysis/flowr/wiki/Terminology#slicing-criterion) to a call, this query traces each of its arguments back to where its data comes from
and classifies it: a parameter of the enclosing function, a file, the network, user input, randomness, a constant, and so on.
Use it to check what a sensitive call like `system` or `eval` is fed with, or whether a result depends on anything outside the script.

The result maps each criterion to a list of <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/input-sources-query/simple-input-classifier.ts#L1129"><code><span title="Object attached to an input source">InputSource</span></code></a>s, one per source found, each with the `types` of the source
and the `trace` of how its data gets to the call (`alias`, `pure`, `known`, `unknown`, see <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/input-sources-query/input-types.ts#L61"><code>InputTraceType</code></a>).

<details><summary>Input types</summary>

| Type | Meaning |
|---|---|
| `param` |  |
| `file` |  |
| `tempfile` | Temporary file paths produced by tempfile()/tempdir() and equivalents; a sub-type of <code>File</code> |
| `glob` | Paths matched on disk at run time by list.files()/Sys.glob() and equivalents; a sub-type of <code>File</code> . Such a read finds no missing input, only an empty answer. |
| `net` |  |
| `rand` |  |
| `system` | Calls to system/system2 and similar |
| `ffi` | Calls to .C / Fortran interfaces (foreign function interfaces) |
| `lang` | Language objects (quote/substitute/etc.) |
| `options` | Global options / option accessors (options, getOption) |
| `cmdline` | What the program was invoked with (commandArgs and equivalents): neither missing nor resolvable, it is chosen when the program is called. Carries <code>Options</code> too, the command line being ambient state. |
| `user` | Interactive user input (file choosers, prompts, dialogs, menu selections) |
| `const` |  |
| `scope` | Read from environment/call scope |
| `dconst` | Pure calculations from constants that lead to a constant |
| `unknown` |  |

</details>

For example, consider the following code:

```r
f <- function(x) {
	x <- x * 2
	print(x)
}
```

If you are interested in the input-sources of the `print` call, you can use:

```json
[ { "type": "input-sources",   "criterion": "3@print" } ]
```

(This can be shortened to `@input-sources (3@print) "f <- function(x) {\n	x <- x * 2\n	print(x)\n}"` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

_Results (prettified and summarized):_

Query: **input-sources** (71 ms)\
&nbsp;&nbsp;&nbsp;╰ Input Sources for 3@print\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ 3.15 (id: 11), type: ["param","const","dconst"], trace: alias

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"input-sources":{".meta":{},"results":{"3@print":[{"id":11,"types":["param","const","dconst"],"trace":"alias"}]}},".meta":{}}
```

</details>

Some objects are handed to the code by a framework rather than defined in it, like the `input` of a shiny
server function. The <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/input-sources-query/simple-input-classifier.ts#L1180"><code><span title="Objects provided by a framework rather than by the code itself, like shiny's input.">InputClassifierConfig::<b>linkedObjects</b></span></code></a> configuration lists them, so that reads
of such an object (and of its fields) classify as user input instead of stopping at a <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/input-sources-query/input-types.ts#L27"><code>InputType::<b>Parameter</b></code></a>:

```r
server <- function(input, output, session) {
	system(paste("convert", input$file))
}
```

```json
[ { "type": "input-sources",   "criterion": "2@system" } ]
```

(This can be shortened to `@input-sources (2@system) "server <- function(input, output, session) {\n	system(paste("convert", input$file))\n}"` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

_Results (prettified and summarized):_

Query: **input-sources** (20 ms)\
&nbsp;&nbsp;&nbsp;╰ Input Sources for 2@system\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ 2.16-43 (id: 18), type: ["const","param","dconst"], trace: known

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"input-sources":{".meta":{},"results":{"2@system":[{"id":18,"types":["const","param","dconst"],"trace":"known"}]}},".meta":{}}
```

</details>

Every <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/input-sources-query/simple-input-classifier.ts#L992"><code><span title="An object that a framework hands to its users without any visible definition, like the input of a shiny server function. Reads of such an object (and of its fields) are classified as its given type, so traces link up to the framework instead of stopping at an opaque parameter.">LinkedInputObject</span></code></a> names the object, the <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/input-sources-query/input-types.ts#L26"><code><span title="Lattice flattening until we have a taint engine :) Please note that the classifier considers this basis with a set-lift, joining differing lattice elements.     [ Unknown ]  |  [Param] [File] [Net] [User], ...  | | | |  | [TempFile] | |  +---------+------+------+- ...  |  [ DerivedConstant ]  |  [ Constant ]  ">InputType</span></code></a> to use for it, and optionally
the parameters the binding function has to declare as well (<a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/input-sources-query/simple-input-classifier.ts#L1001"><code><span title="If given, the object only counts as linked if the function binding it declares all of these parameters as well (e.g., shiny's function(input, output, session)). Without this, every input would be treated as the framework's.">LinkedInputObject::<b>withParams</b></span></code></a>). Shiny's
`input` only counts as such if the function also takes an `output`, so that an ordinary function with a
parameter named `input` is left alone. Where the framework is handed the function instead of the code naming it,
a <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/input-sources-query/simple-input-classifier.ts#L1024"><code><span title="A call a framework is given a function through, binding its parameters *by position* - which is how R passes them, so this catches a shinyApp(ui, function(i, o, s)) that no name-based rule can.">LinkedInputEntryPoint</span></code></a> is exact: it says which object goes to which parameter *by position*, just
like R does, so `shinyApp(ui, function(i, o, s))` works no matter what those parameters are called.
With <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/input-sources-query/simple-input-classifier.ts#L1007"><code><span title="how the framework declares the entries of this object, so a read of input$n links to the textInput('n', ...) defining it">LinkedInputObject::<b>declaredBy</b></span></code></a> a read even links back to its definition: the `textInput("n", ...)`
behind an `input$n` shows up as <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/input-sources-query/simple-input-classifier.ts#L1143"><code><span title="where the framework entry this source reads is declared, e.g. the textInput('n', ...) behind an input$n">InputSource::<b>declaredAt</b></span></code></a>.

You do not have to pass any of this per query: the <a href="https://github.com/flowr-analysis/flowr/wiki/Interface#configuring-flowr" title="Configuration Option (object): Further frameworks the input-sources analysis should know about; entries are added to flowR&#39;s defaults."><code>inputSources</code></a> section of flowR's
[configuration file](https://github.com/flowr-analysis/flowr/wiki/Interface) carries the same shape and is *added* to what flowR already
knows, so your framework joins shiny instead of replacing it (and `specializeConfig` can scope it to one
<a href="https://github.com/flowr-analysis/flowr/tree/main/src/project/context/project-kind.ts#L10"><code><span title="The kind of project that flowR is analyzing, see FlowrAnalyzerFilesContext#projectKind .">ProjectKind</span></code></a>). Functions may be written as plain `fn` or namespaced `pkg::fn` strings; a bare call
only counts as the namespaced one while that package is attached, exactly as R would resolve it.

```json
{
  "inputSources": {
    "user": [
      "myframework::read_form"
    ],
    "linkedObjects": [
      {
        "name": "ctx",
        "type": "user",
        "declaredBy": {
          "calls": [
            "myframework::field"
          ],
          "argName": "id",
          "argIdx": 0
        }
      }
    ],
    "linkedEntryPoints": [
      {
        "call": "myframework::serve",
        "argName": "handler",
        "argIdx": 0,
        "params": [
          "ctx",
          null
        ]
      }
    ]
  }
}
```

<h3 id="Options">Options</h3>

Besides its `type`, the query takes:

| Option | Type | Required | Description |
|---|---|---|---|
| `criterion` | string \| string[] | yes | The slicing criterion or array of criteria to use. |
| `config` | object | no |  |

<h3 id="Result">Result</h3>

The query answers with <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/input-sources-query/input-sources-query-format.ts#L64"><code>InputSourcesQueryResult</code></a>, made up of the types below (click one to see its definition):

```mermaid
classDiagram
direction LR
class InputSourcesQueryResult{
    results#58; Record#60;string, InputSources#62;
}
click InputSourcesQueryResult href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/input-sources-query/input-sources-query-format.ts#L64" ""
class InputSources{
    = InputSource#91;#93;
}
click InputSources href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/input-sources-query/simple-input-classifier.ts#L1147" "The input sources of a criterion, each classified with an #60;code#62;InputSource#60;/code#62; object."
class InputSource{
    id#58; NodeId
    types#58; InputType#91;#93;
    trace#58; InputTraceType
    cds?#58; InputType#91;#93;
    name?#58; BrandedIdentifier
    value?#58; ConstantValue
    declaredAt?#58; NodeId#91;#93;
}
click InputSource href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/input-sources-query/simple-input-classifier.ts#L1129" "Object attached to an input source"
class ConstantValue{
    = string | number | boolean | null
}
click ConstantValue href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/input-sources-query/simple-input-classifier.ts#L1123" "Scalar R constant values representable in TypeScript. #96;null#96; corresponds to R#39;s #96;NULL#96;. NA values are not included (they have no direct TS equivalent)."
InputSourcesQueryResult --> InputSources : results
InputSources --> InputSource
InputSource --> ConstantValue : value?
```

<details><summary style="color:gray">What the fields mean</summary>

| Type | Field | Meaning |
|---|---|---|
| `InputSourcesQueryResult` | `results` | For each query key, a list of classified input sources (each with id and all traces) |
| `InputSource` | `cds?` | if the trace is affected by control dependencies, they are classified too, this is a duplicate free array |
| `InputSource` | `name?` | Argument name when this source originates from a named argument of the criterion function call, or the accessed field when it originates from a <code>LinkedInputObject</code> (e.g. `n` for `input$n`). |
| `InputSource` | `value?` | the concrete scalar value when the source is a constant or a pure alias of one |
| `InputSource` | `declaredAt?` | where the framework entry this source reads is declared, e.g. the `textInput("n", ...)` behind an `input$n` |

</details>

<h3 id="Examples">Examples</h3>

<h4 id="Where_32_a_32_value_32_comes_32_from">Where a value comes from</h4>

For the criterion, the answer lists the input sources it depends on. Look for the file read of `d`.

```r
d <- read.csv("data.csv")
print(d)
```

```json
[ { "type": "input-sources",   "criterion": "2@d" } ]
```

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **input-sources** (25 ms)\
&nbsp;&nbsp;&nbsp;╰ Input Sources for 2@d\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ 2.7 (id: 7), type: ["file"], trace: alias

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"input-sources":{".meta":{},"results":{"2@d":[{"id":7,"types":["file"],"trace":"alias"}]}},".meta":{}}
```

</details>

</details>

<h4 id="A_32_reader_32_of_32_your_32_own">A reader of your own</h4>

`config` adds functions to an input type. Here `load_data` counts as a file read, without it the source of `d` would be `unknown`.

```r
d <- load_data("x.rds")
print(d)
```

```json
[ { "type": "input-sources",   "criterion": "2@d",   "config": { "file": [ "load_data" ] } } ]
```

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **input-sources** (19 ms)\
&nbsp;&nbsp;&nbsp;╰ Input Sources for 2@d\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ 2.7 (id: 7), type: ["file"], trace: alias

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"input-sources":{".meta":{},"results":{"2@d":[{"id":7,"types":["file"],"trace":"alias"}]}},".meta":{}}
```

</details>

</details>

<details>

<summary style="color:gray">Implementation Details</summary>

The Input Sources Query is executed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/input-sources-query/input-sources-query-executor.ts#L24"><code><span title="Execute an input sources query">executeInputSourcesQuery</span></code></a>.

</details>