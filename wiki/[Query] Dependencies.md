_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-12-08, 11:22:21 UTC (v2.17.21), do not edit directly._
<h2 id="Dependencies Query">Dependencies Query&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Query-API">overview</a>]</sup></h2>

Returns all direct dependencies (in- and outputs) of a given R script\
_This query is requested with the type `dependencies`._\
Run in the REPL: `:query @dependencies (<crit>;...) <code | file://path>`

This query answers what a script needs and what it produces: the packages it loads, the files it sources and reads, what it writes and plots,
and what it does with its data in between. Use it to find out what to install or provide before running a script, or which files and figures it creates.
It works with a [Call-Context Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Call-Context) for every function known to create a dependency, and then follows the arguments of each call through the
[dataflow graph](https://github.com/flowr-analysis/flowr/wiki/Dataflow-Graph) to find the file or package they name.
Loaded libraries are resolved against the [signature database](https://github.com/flowr-analysis/flowr/wiki/Signature-Database), so a bare `filter` only counts as a transformation if it belongs to `dplyr`.

The query reports one list of entries per category, each entry a call and the `value` it reads or writes, like the
file of a `read.csv`:

| Category | Functions known | For example | Value where none is named |
|----------|----------------:|-------------|---------------------------|
| **Inputs** | | | |
| `library` (Libraries) | 22 | `library`, `require`, `loadNamespace`, `requireNamespace` | `unknown` |
| `remote` (Remote Installs) | 38 | `install.packages`, `install`, `install_cran`, `install_version` | `unknown` |
| `source` (Sourced Files) | 4 | `source`, `sys.source`, `source_url`, `source_gist` | `unknown` |
| `read` (Read Data) | 235 | `dbConnect`, `scan`, `read.dcf`, `readRenviron` | `unknown` |
| **Outputs** | | | |
| `write` (Outputs) | 216 | `dump`, `open`, `seek`, `open.connection` | `stdout` |
| `visualize` (Visualizations) | 584 | `ggplot`, `ggplotly`, `ggMarginal`, `ggcorrplot` |  |
| **What the script does with data** | | | |
| `transform` (Data Transformations) | 148 | `subset`, `transform`, `filter`, `filter_out` |  |
| `statistics` (Statistics) | 74 | `lm`, `glm`, `nls`, `lmer` |  |
| `test` (Tests) | 14 | `test_that`, `describe`, `it`, `test_file` |  |
| **What only works in an interactive session** | | | |
| `interactive` (Interactive Use) | 12 | `View`, `edit`, `de`, `data.entry` |  |

What the `value` of an entry tells, and the fields that say more:

| Entry | How to tell | Meaning |
|-------|-------------|---------|
| a file, package, or URL | `value` names it | the call reads or writes it, like `"data.csv"` |
| inline data | `value` is `constant` | The value resolved, but to data given inline rather than to a path (`matrix(0, 2, 2)`, `data.frame(a = 1)`). |
| an unknown resource | `value` is `unknown` | The value could not be resolved, e.g. a path assembled at runtime. Such a dependency may be missing or fetchable. |
| console output | `value` is `stdout` or `stderr` | `print` and `cat` write to `stdout`, `message` and `warning` to `stderr` |
| auto-printed output | `implicit` is set | the output is not written by a call asking for it: R echoes the top-level statement on its own |
| through a call of the program | `via` is set | Set on a call of a function of the program that does what this entry reports, transitively: the call of `report()` writes what the `cat()` in its body writes. It names the entry within the called function. The <code>value</code> is the one of this call, `save("a.csv")` writes `a.csv` even if other calls of `save` name other files. |
| part of another output | its id is in another entry's `parts` | The other statements that build this output: for a plot, the addons drawn onto it and, when it lands in a file, the device opener and closer around it. Answers *which statements produce this output* without rebuilding it from <code>linkedIds</code> . A part is reported as an entry of its own as well, so to count plots rather than graphics calls, count the entries no other entry lists in its parts. |

For example, for the following script:

```r

source("sample.R")
foo <- loadNamespace("bar")

data <- read.csv("data.csv")

#' @importFrom ggplot2 ggplot geom_point aes
ggplot(data, aes(x=x, y=y)) + geom_point()

better::write.csv(data, "data2.csv")
print("hello world!")
```

```json
[ { "type": "dependencies" } ]
```

(This can be shortened to `@dependencies` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **dependencies** (11 ms)\
&nbsp;&nbsp;&nbsp;**Libraries** _(2)_\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;**bar** _via loadNamespace (node 8)_\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;**better** _via :: (node 32)_\
&nbsp;&nbsp;&nbsp;**Sourced Files** _(1)_\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;**sample.R** _via source (node 3)_\
&nbsp;&nbsp;&nbsp;**Read Data** _(1)_\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;**data.csv** _via read.csv (node 14)_\
&nbsp;&nbsp;&nbsp;**Outputs** _(1)_\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;**stdout** _via print (node 41)_\
&nbsp;&nbsp;&nbsp;**Visualizations** _(2)_\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_<unresolved>_ _via ggplot (node 28)_\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_<unresolved>_ _via geom_point (node 30, linked 28)_

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"dependencies":{".meta":{},"library":[{"nodeId":8,"functionName":"loadNamespace","value":"bar"},{"nodeId":32,"functionName":"::","value":"better"}],"remote":[],"source":[{"nodeId":3,"functionName":"source","value":"sample.R"}],"read":[{"nodeId":14,"functionName":"read.csv","assignedTo":"data","value":"data.csv"}],"write":[{"nodeId":41,"functionName":"print","value":"stdout"}],"visualize":[{"nodeId":28,"functionName":"ggplot","inputVariables":["data","x","y"],"parts":[30]},{"nodeId":30,"functionName":"geom_point","linkedIds":[28],"inputVariables":["data","x","y"]}],"transform":[],"test":[],"statistics":[],"interactive":[]},".meta":{}}
```

</details>

</details>

### Choosing what to look for

The dependency extraction is a set of heuristics, so it may miss or misjudge a call (please tell us in a [new issue](https://github.com/flowr-analysis/flowr/issues/new/choose)).
The options let you adapt it, and the examples below show each of them:

- `enabledCategories` reports only the categories named, which is also faster.
- `<category>Functions` (like `readFunctions`) adds functions to the ones a category knows, for example a reader your project defines.
  Each entry names the function (`name`, optionally its `package`) and the argument holding the file or package, by position (`argIdx`) and name (`argName`).
  With `resolveValue`, flowR resolves that argument along the dataflow, so `read.csv(path)` reports the file `path` holds instead of `path` itself
  (`"library"` additionally reads a bare name as a package, like `library(dplyr)`).
- `ignoreDefaultFunctions` drops the functions flowR knows, so only those you give count.
- `additionalCategories` adds categories of your own, each with its `functions` and a `defaultValue` for calls that name nothing.
  Giving it the name of a built-in category adds the functions to that category instead.
- `assumedPackages` also reports the packages R attaches on start (like `stats` for a bare `sd`), as `implicit` `library` entries
  without a `nodeId` (no single call stands for "R attached this") but with the calls that need them as `linkedIds`.
  `base` is reported as well, additionally marked `alwaysAttached`: the others can be dropped by `R_DEFAULT_PACKAGES` or `options(defaultPackages = )`,
  while `base` is always there, so it is never something to suggest a `library` call for.
- `focus` asks which code takes part in the dependencies at the given criteria: `.meta.focus` lists every node the dependency depends on and every node
  that depends on it, so an editor can gray out the rest. In the REPL, the criteria go in parentheses, as with <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span> `@dependencies (3@read.csv)`.

### How data flows through a call

The `read`, `write`, `visualize`, and `transform` entries additionally state how data flows through the call,
resolved with the [dataflow graph](https://github.com/flowr-analysis/flowr/wiki/Dataflow-Graph) instead of the syntax:
* `inputVariables` (for `write`, `visualize`, and `transform`) are the variables the result is computed from, through every call
  in between. What an argument's role in the signature excludes (a file, a flag, a callee) is no input, nor is what a call quotes or
  looks up in a data mask: `df` for `df |> filter(x > 1)`, both `a` and `b` for `left_join(a, b)`. An addon to a plot draws its data.
* `assignedTo` (for `read`, `visualize`, and `transform`) is the variable the result is stored in, following every call that hands
  it on (a pipe into a call, parentheses, a `+` adding to a plot) up to `<-`, `=` or `->`: `small` for `small <- filter(df, x > 1)`, and
  nothing for `f(filter(df, x > 1))`.
* Every plot additionally carries its `title` (from `ggtitle`, `labs(title = )` or `main =`) and the file it is written to as `savedTo`
  (by `ggsave`, which names its `plot` or saves `last_plot()`, or by the graphics device open when it is drawn).

The `transform` category holds every built-in labeled `SemanticCallTag.Transforms` in the built-in configuration, and as every such built-in names its package,
`filter` is only a transformation when it resolves to `dplyr` and never for the time-series `stats::filter`.

```json
[ { "type": "dependencies",   "enabledCategories": [ "transform",    "visualize" ] } ]
```

_Results (prettified and summarized):_

Query: **dependencies** (7 ms)\
&nbsp;&nbsp;&nbsp;**Visualizations** _(3)_\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_<unresolved>_ _via ggplot (node 38)_\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_<unresolved>_ _via geom_point (node 40, linked 38)_\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_<unresolved>_ _via ggtitle (node 45, linked 38)_\
&nbsp;&nbsp;&nbsp;**Data Transformations** _(2)_\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_<unresolved>_ _via filter (node 16)_\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_<unresolved>_ _via select (node 24)_

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"dependencies":{".meta":{},"library":[],"remote":[],"source":[],"read":[],"write":[],"visualize":[{"nodeId":38,"functionName":["ggplot","ggplot2",false],"inputVariables":["small"],"assignedTo":"p","parts":[40,45],"title":"Small"},{"nodeId":40,"functionName":["geom_point","ggplot2",false],"linkedIds":[38],"assignedTo":"p","inputVariables":["small"]},{"nodeId":45,"functionName":["ggtitle","ggplot2",false],"linkedIds":[38],"assignedTo":"p","inputVariables":["small"]}],"transform":[{"nodeId":16,"functionName":["filter","dplyr",false],"inputVariables":["measurements"]},{"nodeId":24,"functionName":["select","dplyr",false],"inputVariables":["measurements"],"assignedTo":"small"}],"test":[],"statistics":[],"interactive":[]},".meta":{}}
```

</details>

<details> <summary style="color:gray">Original Code</summary>

```r

library(dplyr)
library(ggplot2)
small <- measurements |> filter(x > 1) |> select(x, y)
p <- ggplot(small, aes(x, y)) + geom_point() + ggtitle("Small")
ggsave("small.png", plot = p)
```

</details>
	
To learn more about the plots and tables a script builds (their titles, axes, legends, ...), use the [Inspect Entity Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Inspect-Entity).
To learn which versions of the packages the script needs, use the [Guess Dependency Versions Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Guess-Dependency-Versions).
		
<h3 id="Options">Options</h3>

Besides its `type`, the query takes:

| Option | Type | Required | Description |
|---|---|---|---|
| `ignoreDefaultFunctions` | boolean | no | Should the set of functions that are detected by default be ignored/skipped? Defaults to false. |
| `libraryFunctions` | object[] | no | The set of library functions to search for. |
| `remoteFunctions` | object[] | no | The set of remote functions to search for. |
| `sourceFunctions` | object[] | no | The set of source functions to search for. |
| `readFunctions` | object[] | no | The set of read functions to search for. |
| `writeFunctions` | object[] | no | The set of write functions to search for. |
| `visualizeFunctions` | object[] | no | The set of visualize functions to search for. |
| `transformFunctions` | object[] | no | The set of transform functions to search for. |
| `testFunctions` | object[] | no | The set of test functions to search for. |
| `statisticsFunctions` | object[] | no | The set of statistics functions to search for. |
| `interactiveFunctions` | object[] | no | The set of interactive functions to search for. |
| `enabledCategories` | string[] | no | A set of flags that determines what types of dependencies are searched for. If unset, all dependency types are searched for. |
| `focus` | string[] | no | Focus on the dependencies at these slicing criteria: the result names every node taking part in them in `.meta.focus`. |
| `assumedPackages` | boolean | no | Also report the base packages R attaches on startup (e.g. `stats` for a bare `sd()`) that the code uses but never asks for explicitly, as `library` entries marked `implicit`. `base` is reported too, additionally marked `alwaysAttached`. Defaults to false. |
| `additionalCategories` | object | no | A set of additional, user-supplied dependency categories, whose results will be included in the query return value. Using the name of a built-in category extends it instead of replacing it. |

<h3 id="Result">Result</h3>

The query answers with <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/dependencies-query/dependencies-query-format.ts#L259"><code>DependenciesQueryResult</code></a>, made up of the types below (click one to see its definition):

```mermaid
classDiagram
direction LR
class DependenciesQueryResult{
    #39;.meta#39;#58; DependenciesQueryMeta
    #91;C in DefaultDependencyCategoryName#93;#58; DependencyInfo#91;#93;
    #91;S in string#93;?#58; DependencyInfo#91;#93;
}
click DependenciesQueryResult href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/dependencies-query/dependencies-query-format.ts#L259" ""
class DependenciesQueryMeta{
    focus?#58; NodeId#91;#93;
}
click DependenciesQueryMeta href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/dependencies-query/dependencies-query-format.ts#L254" ""
class DependencyInfo{
    nodeId?#58; NodeId
    alwaysAttached?#58; boolean
    functionName#58; Identifier
    linkedIds?#58; NodeId#91;#93;
    via?#58; NodeId
    parts?#58; NodeId#91;#93;
    argumentId?#58; NodeId
    lexemeOfArgument?#58; string
    value?#58; string
    inputVariables?#58; BrandedIdentifier#91;#93;
    assignedTo?#58; BrandedIdentifier
    title?#58; string
    savedTo?#58; string
    implicit?#58; boolean
    versionConstraints?#58; Range#91;#93;
    derivedRange?#58; Range
    namespaceInfo?#58; NamespaceInfo
    packageName?#58; string
    revision?#58; string
}
click DependencyInfo href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/dependencies-query/dependencies-query-format.ts#L261" ""
class Identifier{
    = BrandedIdentifier | #91;id#58; BrandedIdentifier, namespace#58; Br...
}
click Identifier href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/environments/identifier.ts#L21" "Refers to an identifier by its name."
class NamespaceInfo{
    exportedSymbols#58; BrandedIdentifier#91;#93;
    exportedS4Methods#58; BrandedIdentifier#91;#93;
    exportedS4Classes#58; BrandedIdentifier#91;#93;
    exportS3Generics#58; Map#60;BrandedIdentifier, string#91;#93;#62;
    s3MethodFunctions?#58; Map#60;string, string#62;
    exportedPatterns#58; string#91;#93;
    importedPackages#58; Map#60;BrandedNamespace, BrandedIdentifier#91;#93; | #39;all#39;#62;
    loadsWithSideEffects#58; boolean
    dynLibs?#58; DynLibDirective#91;#93;
    callable#58; BrandedIdentifier#91;#93;
    conditional?#58; Map#60;RNode#60;ParentInformation#62;, NamespaceInfo#62;
}
click NamespaceInfo href "https://github.com/flowr-analysis/flowr/tree/main/src/project/plugins/file-plugins/files/flowr-namespace-file.ts#L20" ""
class DynLibDirective{
    library#58; string
    registration#58; boolean
    prefix#58; string
    suffix#58; string
    symbols#58; #123; rName#58; string, routine#58; string #125;#91;#93;
}
click DynLibDirective href "https://github.com/flowr-analysis/flowr/tree/main/src/project/plugins/file-plugins/files/flowr-namespace-file.ts#L49" "One #96;useDynLib(lib, ...)#96; directive, as R#39;s #96;parseNamespaceFile#96; reads it#58; #96;useDynLib(pkg, foo, bar = baz)#96; binds the R names #96;foo#96; and #96;bar#96; to the native routines #96;foo#96; and #96;baz#96;; with #96;.registration = TRUE#96;, every registered routine is bound, prefixed by #96;.fixes#96; (#96;useDynLib(pkg, .registration = TRUE, .fixes = #34;C#95;#34;)#96; binds #96;C#95;foo#96;)."
class RNode{
    = RExpressionList#60;Info#62; | RFunctions#60;Info#62; | ROther#60;Info#62; |...
}
click RNode href "https://github.com/flowr-analysis/flowr/tree/main/src/r-bridge/lang-4.x/ast/model/model.ts#L237" "The #96;RNode#96; type is the union of all possible nodes in the R#45;ast. It should be used whenever you either not care what kind of node you are dealing with or if you want to handle all possible nodes. #60;p#62; All other subtypes (like #60;code#62;RLoopConstructs#60;/code#62; ) listed above can be used to restrict the kind of node. They do not have to be exclusive, some nodes can appear in multiple subtypes."
class ParentInformation{
    id#58; NodeId
    parent#58; NodeId | undefined
}
click ParentInformation href "https://github.com/flowr-analysis/flowr/tree/main/src/r-bridge/lang-4.x/ast/model/processing/decorate.ts#L67" ""
class RExpressionList{
    type#58; RType.ExpressionList
    grouping#58; undefined | #91;start#58; RSymbol#60;Info#62;, end#58; RSymbol#60;Info#62;#93;
}
click RExpressionList href "https://github.com/flowr-analysis/flowr/tree/main/src/r-bridge/lang-4.x/ast/model/nodes/r-expression-list.ts#L9" "Holds a list of expressions (and hence may be the root of an AST, summarizing all expressions in a file). The #96;grouping#96; property holds information on if the expression list is structural or created by a wrapper like #96;#123;#125;#96; or #96;()#96;."
class Info{
    graph#58; DataflowGraph
    idMap#58; AstIdMap
}
click Info href "https://github.com/flowr-analysis/flowr/tree/main/src/linter/rules/secret-exfiltration.ts#L86" ""
DependenciesQueryResult --> DependenciesQueryMeta : #39;.meta#39;
DependenciesQueryResult --> DependencyInfo : #91;C in DefaultDependencyCategoryName#93;
DependenciesQueryResult --> DependencyInfo : #91;S in string#93;?
DependencyInfo --> Identifier : functionName
DependencyInfo --> NamespaceInfo : namespaceInfo?
NamespaceInfo --> DynLibDirective : dynLibs?
NamespaceInfo --> RNode : conditional?
NamespaceInfo --> ParentInformation : conditional?
RNode --> RExpressionList
RNode --> Info
RExpressionList --> Info : grouping
```

<details><summary style="color:gray">What the fields mean</summary>

| Type | Field | Meaning |
|---|---|---|
| `DependenciesQueryMeta` | `focus?` | the nodes taking part in the dependencies the query <code>focuses</code> on |
| `DependencyInfo` | `functionName` | the called name; an <code>Identifier</code> , so a namespaced call like `maps::map` keeps its package |
| `DependencyInfo` | `via?` | Set on a call of a function of the program that does what this entry reports, transitively: the call of `report()` writes what the `cat()` in its body writes. It names the entry within the called function. The <code>value</code> is the one of this call, `save("a.csv")` writes `a.csv` even if other calls of `save` name other files. |
| `DependencyInfo` | `parts?` | The other statements that build this output: for a plot, the addons drawn onto it and, when it lands in a file, the device opener and closer around it. Answers *which statements produce this output* without rebuilding it from <code>linkedIds</code> . A part is reported as an entry of its own as well, so to count plots rather than graphics calls, count the entries no other entry lists in its parts. |
| `DependencyInfo` | `argumentId?` | the argument the value was read from, under the id the <code>InputSourcesQuery</code> reports it with: ask that query about <code>nodeId</code> and this entry of its answer says whether the value is a glob, a prompt, ... |
| `DependencyInfo` | `lexemeOfArgument?` | the lexeme is presented whenever the specific info is <code>Unknown</code> or <code>Constant</code> |
| `DependencyInfo` | `value?` | The library name, file, source, destination etc. being sourced, read from, or written to. |
| `DependencyInfo` | `inputVariables?` | The variables the result of the call is computed from, resolved through the dataflow graph: `df` for `df \|> filter(x > 1)` (where `x` names a column) and `a`, `b` for `left_join(a, b)`; an addon to a plot draws its data. Reported for the `write`, `visualize` and `transform` categories. |
| `DependencyInfo` | `assignedTo?` | The variable the result of the call is assigned to, following every call that hands it on (a pipe into a call, `( )`, a `+` adding to a plot) up to `<-`, `=` or `->`. Reported for the `read`, `visualize` and `transform` categories. |
| `DependencyInfo` | `title?` | for a plot, the title its `ggtitle`, `labs(title = )` or `main =` states |
| `DependencyInfo` | `savedTo?` | for a plot, the file it is written to by `ggsave` or by a graphics device open when it is drawn |
| `DependencyInfo` | `implicit?` | the output is not written by a call asking for it: R echoes the top-level statement on its own |
| `DependencyInfo` | `packageName?` | the package the dependency provides, when the <code>value</code> names it only implicitly (a `user/repo` slug, a clone url) |
| `DependencyInfo` | `revision?` | the revision such a reference pins, the `v1.2` of `user/repo@v1.2` |
| `NamespaceInfo` | `exportedS4Methods` | Names listed by `exportMethods()`: S4 methods the package registered for one of its classes, which is a different claim than an ordinary export (the package answers a generic, it does not define the function). As R's `loadNamespace`, this keeps only the non-primitive generics: a method on a primitive such as `+` or `[` binds nothing in the namespace, so `pkg::"+"` does not exist and the call stays with base. |
| `NamespaceInfo` | `exportedS4Classes` | Classes listed by `exportClasses()`: the S4 classes the package owns. Separated like <code>exportedS4Methods</code> . |
| `NamespaceInfo` | `s3MethodFunctions?` | For `S3method(generic, class, fun)`, the function registered as the method `generic.class` when it is not named so. |
| `NamespaceInfo` | `dynLibs?` | the `useDynLib()` directives, with the R names they bind to native routines (absent when there are none) |
| `NamespaceInfo` | `conditional?` | Present only in complex parsed NAMESPACE files. Maps conditions to the parts they gate. |
| `DynLibDirective` | `library` | the shared library, usually the package's own name |
| `DynLibDirective` | `registration` | whether `.registration` is `TRUE` |
| `DynLibDirective` | `prefix` | the prefix of `.fixes` (its first element), `''` when not given |
| `DynLibDirective` | `suffix` | the suffix of `.fixes` (its second element), `''` when not given |
| `DynLibDirective` | `symbols` | the routines named explicitly: `{ rName: 'bar', routine: 'baz' }` for `bar = baz`, prefix and suffix applied to `rName` |
| `ParentInformation` | `id` | uniquely identifies an AST-Node |
| `ParentInformation` | `parent` | Links to the parent node, using an id so that the AST stays serializable |
| `RExpressionList` | `grouping` | encodes wrappers like `{}` or `()` |

</details>

<h3 id="Examples">Examples</h3>

<h4 id="Only_32_some_32_categories">Only some categories</h4>

`enabledCategories` restricts the answer to the categories named, here the libraries and the files read.

```r
library(dplyr)
read.csv("data.csv")
```

```json
[ { "type": "dependencies",   "enabledCategories": [ "library",    "read" ] } ]
```

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **dependencies** (7 ms)\
&nbsp;&nbsp;&nbsp;**Libraries** _(1)_\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;**dplyr** _1.2.1_ _via library (node 3)_\
&nbsp;&nbsp;&nbsp;**Read Data** _(1)_\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;**data.csv** _via read.csv (node 7)_

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

_As the code is pretty long, we inhibit pretty printing and syntax highlighting (JSON, hiding built-in):_

```text
{"dependencies":{".meta":{},"library":[{"nodeId":3,"functionName":"library","value":"dplyr","versionConstraints":[],"derivedRange":{"options":{},"loose":false,"includePrerelease":false,"raw":"=1.2.1","set":[[{"options":{},"loose":false,"operator":"","semver":{"options":{},"loose":false,"includePrerelease":false,"raw":"1.2.1","major":1,"minor":2,"patch":1,"prerelease":[],"build":[],"version":"1.2.1"},"value":"1.2.1"}]],"formatted":"1.2.1","str":"=1.2.1"},"namespaceInfo":{"exportedSymbols":["[.fun_list","[.grouped_df","[.rowwise_df","[[<-.grouped_df","[<-.grouped_df","[<-.rowwise_df","$<-.grouped_df","across","add_count","add_count_","add_count.data.frame","add_count.default","add_rownames","add_tally","add_tally_","all_equal","all_vars","anti_join","anti_join.data.frame","any_vars","arrange","arrange_","arrange_all","arrange_at","arrange_if","arrange.data.frame","as_join_by.character","as_join_by.default","as_join_by.dplyr_join_by","as_join_by.list","as_tibble.grouped_df","as_tibble.rowwise_df","as.data.frame.grouped_df","as.tbl","auto_copy","auto_copy.data.frame","between","bind_cols","bind_rows","c_across","case_match","case_when","cbind.grouped_df","check_dbplyr","coalesce","collapse","collapse.data.frame","collect","collect.data.frame","combine","common_by","common_by.character","common_by.default","common_by.list","common_by.NULL","compute","compute.data.frame","consecutive_id","copy_to","copy_to.DBIConnection","count","count_","count.data.frame","cross_join","cross_join.data.frame","cumall","cumany","cume_dist","cummean","cur_column","cur_data","cur_data_all","cur_group","cur_group_id","cur_group_rows","db_analyze","db_begin","db_commit","db_create_index","db_create_indexes","db_create_table","db_data_type","db_desc","db_drop_table","db_explain","db_has_table","db_insert_into","db_list_tables","db_query_fields","db_query_rows","db_rollback","db_save_query","db_write_table","dense_rank","desc","dim_desc","distinct","distinct_","distinct_all","distinct_at","distinct_if","distinct_prepare","distinct.data.frame","do","do_","do.data.frame","do.grouped_df","do.NULL","do.rowwise_df","dplyr_col_modify","dplyr_col_modify.data.frame","dplyr_col_modify.grouped_df","dplyr_col_modify.rowwise_df","dplyr_reconstruct","dplyr_reconstruct.data.frame","dplyr_reconstruct.grouped_df","dplyr_reconstruct.rowwise_df","dplyr_row_slice","dplyr_row_slice.data.frame","dplyr_row_slice.grouped_df","dplyr_row_slice.rowwise_df","explain","filter","filter_","filter_all","filter_at","filter_bullets.dplyr:::filter_incompatible_size","filter_bullets.dplyr:::filter_incompatible_type","filter_if","filter_out","filter_out.data.frame","filter.data.frame","filter.ts","first","full_join","full_join.data.frame","funs","funs_","group_by","group_by_","group_by_all","group_by_at","group_by_drop_default","group_by_drop_default.default","group_by_drop_default.grouped_df","group_by_if","group_by_prepare","group_by.data.frame","group_cols","group_data","group_data.data.frame","group_data.grouped_df","group_data.rowwise_df","group_data.tbl_df","group_indices","group_indices_","group_indices.data.frame","group_keys","group_keys.data.frame","group_map","group_map.data.frame","group_modify","group_modify.data.frame","group_modify.grouped_df","group_nest","group_nest.data.frame","group_nest.grouped_df","group_rows","group_size","group_size.data.frame","group_split","group_split.data.frame","group_split.grouped_df","group_split.rowwise_df","group_trim","group_trim.data.frame","group_trim.grouped_df","group_vars","group_vars.data.frame","group_walk","grouped_df","groups","groups.data.frame","ident","if_all","if_any","if_else","inner_join","inner_join.data.frame","intersect.data.frame","is_grouped_df","is.grouped_df","is.src","is.tbl","join_by","lag","last","last_dplyr_warnings","lead","left_join","left_join.data.frame","make_tbl","min_rank","mutate","mutate_","mutate_all","mutate_at","mutate_bullets.dplyr:::error_incompatible_combine","mutate_bullets.dplyr:::mutate_constant_recycle_error","mutate_bullets.dplyr:::mutate_incompatible_size","mutate_bullets.dplyr:::mutate_mixed_null","mutate_bullets.dplyr:::mutate_not_vector","mutate_each","mutate_each_","mutate_if","mutate.data.frame","n","n_distinct","n_groups","n_groups.data.frame","na_if","names<-.grouped_df","names<-.rowwise_df","near","nest_by","nest_by.data.frame","nest_by.grouped_df","nest_join","nest_join.data.frame","new_grouped_df","new_rowwise_df","nth","ntile","order_by","percent_rank","pick","print.all_vars","print.any_vars","print.dplyr_join_by","print.dplyr_sel_vars","print.fun_list","print.last_dplyr_warnings","print.src","progress_estimated","pull","pull.data.frame","rbind.grouped_df","rbind.rowwise_df","recode","recode_default.default","recode_default.factor","recode_factor","recode_values","recode.character","recode.factor","recode.numeric","reframe","reframe.data.frame","relocate","relocate.data.frame","rename","rename_","rename_all","rename_at","rename_if","rename_with","rename_with.data.frame","rename.data.frame","replace_values","replace_when","right_join","right_join.data.frame","row_number","rows_append","rows_append.data.frame","rows_delete","rows_delete.data.frame","rows_insert","rows_insert.data.frame","rows_patch","rows_patch.data.frame","rows_update","rows_update.data.frame","rows_upsert","rows_upsert.data.frame","rowwise","rowwise.data.frame","rowwise.grouped_df","same_src","same_src.data.frame","sample_frac","sample_frac.data.frame","sample_frac.default","sample_n","sample_n.data.frame","sample_n.default","select","select_","select_all","select_at","select_if","select.data.frame","select.list","semi_join","semi_join.data.frame","setdiff.data.frame","setequal.data.frame","show_query","slice","slice_","slice_head","slice_head.data.frame","slice_max","slice_max.data.frame","slice_min","slice_min.data.frame","slice_sample","slice_sample.data.frame","slice_tail","slice_tail.data.frame","slice.data.frame","sql","sql_escape_ident","sql_escape_string","sql_join","sql_select","sql_semi_join","sql_set_op","sql_subquery","sql_translate_env","src","src_df","src_local","src_mysql","src_postgres","src_sqlite","src_tbls","summarise","summarise_","summarise_all","summarise_at","summarise_bullets.dplyr:::reframe_incompatible_size","summarise_bullets.dplyr:::summarise_incompatible_size","summarise_bullets.dplyr:::summarise_mixed_null","summarise_bullets.dplyr:::summarise_unsupported_type","summarise_each","summarise_each_","summarise_if","summarise.data.frame","summarise.grouped_df","summarise.rowwise_df","summarize","summarize_","summarize_all","summarize_at","summarize_each","summarize_each_","summarize_if","symdiff","symdiff.data.frame","symdiff.default","tally","tally_","tally.data.frame","tbl","tbl_df","tbl_nongroup_vars","tbl_ptype","tbl_ptype.default","tbl_sum.grouped_df","tbl_sum.rowwise_df","tbl_vars","tbl_vars.data.frame","tbl.DBIConnection","top_frac","top_n","transmute","transmute_","transmute_all","transmute_at","transmute_if","transmute.data.frame","ungroup","ungroup.data.frame","ungroup.grouped_df","ungroup.rowwise_df","union_all","union_all.data.frame","union_all.default","union.data.frame","validate_grouped_df","validate_rowwise_df","vars","when_all","when_any","with_groups","with_order","wrap_dbplyr_obj","%>%","add_row","all_of","any_of","as_data_frame","as_label","as_tibble","contains","data_frame","ends_with","enexpr","enexprs","enquo","enquos","ensym","ensyms","everything","expr","glimpse","intersect","last_col","lst","matches","num_range","one_of","quo","quo_name","quos","setdiff","setequal","starts_with","sym","syms","tibble","tribble","type_sum","union","where","id","select_vars_","rename_vars_","changes","location","eval_tbls2","eval_tbls","compare_tbls2","compare_tbls","bench_tbls","current_vars","select_var","rename_vars","select_vars","failwith"],"exportedS4Methods":[],"exportedS4Classes":[],"exportS3Generics":[["add_count",["data.frame","default"]],["anti_join",["data.frame"]],["arrange",["data.frame"]],["as_tibble",["grouped_df","rowwise_df"]],["auto_copy",["data.frame"]],["collapse",["data.frame"]],["collect",["data.frame"]],["common_by",["character","default","list","NULL"]],["compute",["data.frame"]],["copy_to",["DBIConnection"]],["count",["data.frame"]],["cross_join",["data.frame"]],["distinct",["data.frame"]],["do",["data.frame","grouped_df","NULL","rowwise_df"]],["dplyr_col_modify",["data.frame","grouped_df","rowwise_df"]],["dplyr_reconstruct",["data.frame","grouped_df","rowwise_df"]],["dplyr_row_slice",["data.frame","grouped_df","rowwise_df"]],["filter_out",["data.frame"]],["filter",["data.frame","ts"]],["full_join",["data.frame"]],["group_by_drop_default",["default","grouped_df"]],["group_by",["data.frame"]],["group_data",["data.frame","grouped_df","rowwise_df","tbl_df"]],["group_indices",["data.frame"]],["group_keys",["data.frame"]],["group_map",["data.frame"]],["group_modify",["data.frame","grouped_df"]],["group_nest",["data.frame","grouped_df"]],["group_size",["data.frame"]],["group_split",["data.frame","grouped_df","rowwise_df"]],["group_trim",["data.frame","grouped_df"]],["group_vars",["data.frame"]],["groups",["data.frame"]],["inner_join",["data.frame"]],["intersect",["data.frame"]],["left_join",["data.frame"]],["mutate",["data.frame"]],["n_groups",["data.frame"]],["nest_by",["data.frame","grouped_df"]],["nest_join",["data.frame"]],["pull",["data.frame"]],["recode",["character","factor","numeric"]],["reframe",["data.frame"]],["relocate",["data.frame"]],["rename_with",["data.frame"]],["rename",["data.frame"]],["right_join",["data.frame"]],["rows_append",["data.frame"]],["rows_delete",["data.frame"]],["rows_insert",["data.frame"]],["rows_patch",["data.frame"]],["rows_update",["data.frame"]],["rows_upsert",["data.frame"]],["rowwise",["data.frame","grouped_df"]],["same_src",["data.frame"]],["sample_frac",["data.frame","default"]],["sample_n",["data.frame","default"]],["select",["data.frame","list"]],["semi_join",["data.frame"]],["setdiff",["data.frame"]],["setequal",["data.frame"]],["slice_head",["data.frame"]],["slice_max",["data.frame"]],["slice_min",["data.frame"]],["slice_sample",["data.frame"]],["slice_tail",["data.frame"]],["slice",["data.frame"]],["summarise",["data.frame","grouped_df","rowwise_df"]],["symdiff",["data.frame","default"]],["tally",["data.frame"]],["tbl_ptype",["default"]],["tbl_vars",["data.frame"]],["tbl",["DBIConnection"]],["transmute",["data.frame"]],["ungroup",["data.frame","grouped_df","rowwise_df"]],["union_all",["data.frame","default"]],["union",["data.frame"]]],"exportedPatterns":[],"importedPackages":[["magrittr",["%>%"]],["tibble",["add_row","as_data_frame","as_tibble","data_frame","lst","tibble","tribble"]],["tidyselect",["all_of","any_of","contains","ends_with","everything","last_col","matches","num_range","one_of","starts_with","where"]],["rlang",["as_label","enexpr","enexprs","enquo","enquos","ensym","ensyms","expr","quo","quo_name","quos","sym","syms"]],["pillar",["glimpse","type_sum"]],["generics",["intersect","setdiff","setequal","union"]]],"loadsWithSideEffects":false,"callable":["[.fun_list","[.grouped_df","[.rowwise_df","[[<-.grouped_df","[<-.grouped_df","[<-.rowwise_df","$<-.grouped_df","across","add_count","add_count_","add_count.data.frame","add_count.default","add_rownames","add_tally","add_tally_","all_equal","all_vars","anti_join","anti_join.data.frame","any_vars","arrange","arrange_","arrange_all","arrange_at","arrange_if","arrange.data.frame","as_join_by.character","as_join_by.default","as_join_by.dplyr_join_by","as_join_by.list","as_tibble.grouped_df","as_tibble.rowwise_df","as.data.frame.grouped_df","as.tbl","auto_copy","auto_copy.data.frame","between","bind_cols","bind_rows","c_across","case_match","case_when","cbind.grouped_df","check_dbplyr","coalesce","collapse","collapse.data.frame","collect","collect.data.frame","combine","common_by","common_by.character","common_by.default","common_by.list","common_by.NULL","compute","compute.data.frame","consecutive_id","copy_to","copy_to.DBIConnection","count","count_","count.data.frame","cross_join","cross_join.data.frame","cumall","cumany","cume_dist","cummean","cur_column","cur_data","cur_data_all","cur_group","cur_group_id","cur_group_rows","db_analyze","db_begin","db_commit","db_create_index","db_create_indexes","db_create_table","db_data_type","db_desc","db_drop_table","db_explain","db_has_table","db_insert_into","db_list_tables","db_query_fields","db_query_rows","db_rollback","db_save_query","db_write_table","dense_rank","desc","dim_desc","distinct","distinct_","distinct_all","distinct_at","distinct_if","distinct_prepare","distinct.data.frame","do","do_","do.data.frame","do.grouped_df","do.NULL","do.rowwise_df","dplyr_col_modify","dplyr_col_modify.data.frame","dplyr_col_modify.grouped_df","dplyr_col_modify.rowwise_df","dplyr_reconstruct","dplyr_reconstruct.data.frame","dplyr_reconstruct.grouped_df","dplyr_reconstruct.rowwise_df","dplyr_row_slice","dplyr_row_slice.data.frame","dplyr_row_slice.grouped_df","dplyr_row_slice.rowwise_df","explain","filter","filter_","filter_all","filter_at","filter_bullets.dplyr:::filter_incompatible_size","filter_bullets.dplyr:::filter_incompatible_type","filter_if","filter_out","filter_out.data.frame","filter.data.frame","filter.ts","first","full_join","full_join.data.frame","funs","funs_","group_by","group_by_","group_by_all","group_by_at","group_by_drop_default","group_by_drop_default.default","group_by_drop_default.grouped_df","group_by_if","group_by_prepare","group_by.data.frame","group_cols","group_data","group_data.data.frame","group_data.grouped_df","group_data.rowwise_df","group_data.tbl_df","group_indices","group_indices_","group_indices.data.frame","group_keys","group_keys.data.frame","group_map","group_map.data.frame","group_modify","group_modify.data.frame","group_modify.grouped_df","group_nest","group_nest.data.frame","group_nest.grouped_df","group_rows","group_size","group_size.data.frame","group_split","group_split.data.frame","group_split.grouped_df","group_split.rowwise_df","group_trim","group_trim.data.frame","group_trim.grouped_df","group_vars","group_vars.data.frame","group_walk","grouped_df","groups","groups.data.frame","ident","if_all","if_any","if_else","inner_join","inner_join.data.frame","intersect.data.frame","is_grouped_df","is.grouped_df","is.src","is.tbl","join_by","lag","last","last_dplyr_warnings","lead","left_join","left_join.data.frame","make_tbl","min_rank","mutate","mutate_","mutate_all","mutate_at","mutate_bullets.dplyr:::error_incompatible_combine","mutate_bullets.dplyr:::mutate_constant_recycle_error","mutate_bullets.dplyr:::mutate_incompatible_size","mutate_bullets.dplyr:::mutate_mixed_null","mutate_bullets.dplyr:::mutate_not_vector","mutate_each","mutate_each_","mutate_if","mutate.data.frame","n","n_distinct","n_groups","n_groups.data.frame","na_if","names<-.grouped_df","names<-.rowwise_df","near","nest_by","nest_by.data.frame","nest_by.grouped_df","nest_join","nest_join.data.frame","new_grouped_df","new_rowwise_df","nth","ntile","order_by","percent_rank","pick","print.all_vars","print.any_vars","print.dplyr_join_by","print.dplyr_sel_vars","print.fun_list","print.last_dplyr_warnings","print.src","progress_estimated","pull","pull.data.frame","rbind.grouped_df","rbind.rowwise_df","recode","recode_default.default","recode_default.factor","recode_factor","recode_values","recode.character","recode.factor","recode.numeric","reframe","reframe.data.frame","relocate","relocate.data.frame","rename","rename_","rename_all","rename_at","rename_if","rename_with","rename_with.data.frame","rename.data.frame","replace_values","replace_when","right_join","right_join.data.frame","row_number","rows_append","rows_append.data.frame","rows_delete","rows_delete.data.frame","rows_insert","rows_insert.data.frame","rows_patch","rows_patch.data.frame","rows_update","rows_update.data.frame","rows_upsert","rows_upsert.data.frame","rowwise","rowwise.data.frame","rowwise.grouped_df","same_src","same_src.data.frame","sample_frac","sample_frac.data.frame","sample_frac.default","sample_n","sample_n.data.frame","sample_n.default","select","select_","select_all","select_at","select_if","select.data.frame","select.list","semi_join","semi_join.data.frame","setdiff.data.frame","setequal.data.frame","show_query","slice","slice_","slice_head","slice_head.data.frame","slice_max","slice_max.data.frame","slice_min","slice_min.data.frame","slice_sample","slice_sample.data.frame","slice_tail","slice_tail.data.frame","slice.data.frame","sql","sql_escape_ident","sql_escape_string","sql_join","sql_select","sql_semi_join","sql_set_op","sql_subquery","sql_translate_env","src","src_df","src_local","src_mysql","src_postgres","src_sqlite","src_tbls","summarise","summarise_","summarise_all","summarise_at","summarise_bullets.dplyr:::reframe_incompatible_size","summarise_bullets.dplyr:::summarise_incompatible_size","summarise_bullets.dplyr:::summarise_mixed_null","summarise_bullets.dplyr:::summarise_unsupported_type","summarise_each","summarise_each_","summarise_if","summarise.data.frame","summarise.grouped_df","summarise.rowwise_df","summarize","summarize_","summarize_all","summarize_at","summarize_each","summarize_each_","summarize_if","symdiff","symdiff.data.frame","symdiff.default","tally","tally_","tally.data.frame","tbl","tbl_df","tbl_nongroup_vars","tbl_ptype","tbl_ptype.default","tbl_sum.grouped_df","tbl_sum.rowwise_df","tbl_vars","tbl_vars.data.frame","tbl.DBIConnection","top_frac","top_n","transmute","transmute_","transmute_all","transmute_at","transmute_if","transmute.data.frame","ungroup","ungroup.data.frame","ungroup.grouped_df","ungroup.rowwise_df","union_all","union_all.data.frame","union_all.default","union.data.frame","validate_grouped_df","validate_rowwise_df","vars","when_all","when_any","with_groups","with_order","wrap_dbplyr_obj","%>%","add_row","all_of","any_of","as_data_frame","as_label","as_tibble","contains","data_frame","ends_with","enexpr","enexprs","enquo","enquos","ensym","ensyms","everything","expr","glimpse","intersect","last_col","lst","matches","num_range","one_of","quo","quo_name","quos","setdiff","setequal","starts_with","sym","syms","tibble","tribble","type_sum","union","where","id","select_vars_","rename_vars_","changes","location","eval_tbls2","eval_tbls","compare_tbls2","compare_tbls","bench_tbls","current_vars","select_var","rename_vars","select_vars","failwith"]}}],"remote":[],"source":[],"read":[{"nodeId":7,"functionName":"read.csv","value":"data.csv"}],"write":[],"visualize":[],"transform":[],"test":[],"statistics":[],"interactive":[]},".meta":{}}
```

</details>

</details>

<h4 id="Teaching_32_it_32_a_32_reader_32_of_32_your_32_own">Teaching it a reader of your own</h4>

A `<category>Functions` entry adds functions to the defaults of a category: `load_data` reads the file its first argument names.

```r
load_data("lab.csv")
```

```json
[ { "type": "dependencies",   "enabledCategories": [ "read" ],   "readFunctions": [ { "name": "load_data",     "argIdx": 0 } ] } ]
```

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **dependencies** (1 ms)\
&nbsp;&nbsp;&nbsp;**Read Data** _(1)_\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;**lab.csv** _via load_data (node 3)_

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"dependencies":{".meta":{},"library":[],"remote":[],"source":[],"read":[{"nodeId":3,"functionName":"load_data","value":"lab.csv"}],"write":[],"visualize":[],"transform":[],"test":[],"statistics":[],"interactive":[]},".meta":{}}
```

</details>

</details>

<h4 id="Replacing_32_the_32_defaults">Replacing the defaults</h4>

With `ignoreDefaultFunctions`, only the functions given count: here `load_pkg` loads a library, but `library` does not. `resolveValue` resolves the argument through the variable `pkg`.

```r
pkg <- "dplyr"
load_pkg(pkg)
library(ggplot2)
```

```json
[ { "type": "dependencies",   "ignoreDefaultFunctions": true,   "enabledCategories": [ "library" ],   "libraryFunctions": [ { "name": "load_pkg",     "argIdx": 0,     "resolveValue": true } ] } ]
```

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **dependencies** (17 ms)\
&nbsp;&nbsp;&nbsp;**Libraries** _(1)_\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;**dplyr** _1.2.1_ _via load_pkg (node 6)_

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

_As the code is pretty long, we inhibit pretty printing and syntax highlighting (JSON, hiding built-in):_

```text
{"dependencies":{".meta":{},"library":[{"nodeId":6,"functionName":"load_pkg","value":"dplyr","versionConstraints":[],"derivedRange":{"options":{},"loose":false,"includePrerelease":false,"raw":"=1.2.1","set":[[{"options":{},"loose":false,"operator":"","semver":{"options":{},"loose":false,"includePrerelease":false,"raw":"1.2.1","major":1,"minor":2,"patch":1,"prerelease":[],"build":[],"version":"1.2.1"},"value":"1.2.1"}]],"formatted":"1.2.1","str":"=1.2.1"},"namespaceInfo":{"exportedSymbols":["[.fun_list","[.grouped_df","[.rowwise_df","[[<-.grouped_df","[<-.grouped_df","[<-.rowwise_df","$<-.grouped_df","across","add_count","add_count_","add_count.data.frame","add_count.default","add_rownames","add_tally","add_tally_","all_equal","all_vars","anti_join","anti_join.data.frame","any_vars","arrange","arrange_","arrange_all","arrange_at","arrange_if","arrange.data.frame","as_join_by.character","as_join_by.default","as_join_by.dplyr_join_by","as_join_by.list","as_tibble.grouped_df","as_tibble.rowwise_df","as.data.frame.grouped_df","as.tbl","auto_copy","auto_copy.data.frame","between","bind_cols","bind_rows","c_across","case_match","case_when","cbind.grouped_df","check_dbplyr","coalesce","collapse","collapse.data.frame","collect","collect.data.frame","combine","common_by","common_by.character","common_by.default","common_by.list","common_by.NULL","compute","compute.data.frame","consecutive_id","copy_to","copy_to.DBIConnection","count","count_","count.data.frame","cross_join","cross_join.data.frame","cumall","cumany","cume_dist","cummean","cur_column","cur_data","cur_data_all","cur_group","cur_group_id","cur_group_rows","db_analyze","db_begin","db_commit","db_create_index","db_create_indexes","db_create_table","db_data_type","db_desc","db_drop_table","db_explain","db_has_table","db_insert_into","db_list_tables","db_query_fields","db_query_rows","db_rollback","db_save_query","db_write_table","dense_rank","desc","dim_desc","distinct","distinct_","distinct_all","distinct_at","distinct_if","distinct_prepare","distinct.data.frame","do","do_","do.data.frame","do.grouped_df","do.NULL","do.rowwise_df","dplyr_col_modify","dplyr_col_modify.data.frame","dplyr_col_modify.grouped_df","dplyr_col_modify.rowwise_df","dplyr_reconstruct","dplyr_reconstruct.data.frame","dplyr_reconstruct.grouped_df","dplyr_reconstruct.rowwise_df","dplyr_row_slice","dplyr_row_slice.data.frame","dplyr_row_slice.grouped_df","dplyr_row_slice.rowwise_df","explain","filter","filter_","filter_all","filter_at","filter_bullets.dplyr:::filter_incompatible_size","filter_bullets.dplyr:::filter_incompatible_type","filter_if","filter_out","filter_out.data.frame","filter.data.frame","filter.ts","first","full_join","full_join.data.frame","funs","funs_","group_by","group_by_","group_by_all","group_by_at","group_by_drop_default","group_by_drop_default.default","group_by_drop_default.grouped_df","group_by_if","group_by_prepare","group_by.data.frame","group_cols","group_data","group_data.data.frame","group_data.grouped_df","group_data.rowwise_df","group_data.tbl_df","group_indices","group_indices_","group_indices.data.frame","group_keys","group_keys.data.frame","group_map","group_map.data.frame","group_modify","group_modify.data.frame","group_modify.grouped_df","group_nest","group_nest.data.frame","group_nest.grouped_df","group_rows","group_size","group_size.data.frame","group_split","group_split.data.frame","group_split.grouped_df","group_split.rowwise_df","group_trim","group_trim.data.frame","group_trim.grouped_df","group_vars","group_vars.data.frame","group_walk","grouped_df","groups","groups.data.frame","ident","if_all","if_any","if_else","inner_join","inner_join.data.frame","intersect.data.frame","is_grouped_df","is.grouped_df","is.src","is.tbl","join_by","lag","last","last_dplyr_warnings","lead","left_join","left_join.data.frame","make_tbl","min_rank","mutate","mutate_","mutate_all","mutate_at","mutate_bullets.dplyr:::error_incompatible_combine","mutate_bullets.dplyr:::mutate_constant_recycle_error","mutate_bullets.dplyr:::mutate_incompatible_size","mutate_bullets.dplyr:::mutate_mixed_null","mutate_bullets.dplyr:::mutate_not_vector","mutate_each","mutate_each_","mutate_if","mutate.data.frame","n","n_distinct","n_groups","n_groups.data.frame","na_if","names<-.grouped_df","names<-.rowwise_df","near","nest_by","nest_by.data.frame","nest_by.grouped_df","nest_join","nest_join.data.frame","new_grouped_df","new_rowwise_df","nth","ntile","order_by","percent_rank","pick","print.all_vars","print.any_vars","print.dplyr_join_by","print.dplyr_sel_vars","print.fun_list","print.last_dplyr_warnings","print.src","progress_estimated","pull","pull.data.frame","rbind.grouped_df","rbind.rowwise_df","recode","recode_default.default","recode_default.factor","recode_factor","recode_values","recode.character","recode.factor","recode.numeric","reframe","reframe.data.frame","relocate","relocate.data.frame","rename","rename_","rename_all","rename_at","rename_if","rename_with","rename_with.data.frame","rename.data.frame","replace_values","replace_when","right_join","right_join.data.frame","row_number","rows_append","rows_append.data.frame","rows_delete","rows_delete.data.frame","rows_insert","rows_insert.data.frame","rows_patch","rows_patch.data.frame","rows_update","rows_update.data.frame","rows_upsert","rows_upsert.data.frame","rowwise","rowwise.data.frame","rowwise.grouped_df","same_src","same_src.data.frame","sample_frac","sample_frac.data.frame","sample_frac.default","sample_n","sample_n.data.frame","sample_n.default","select","select_","select_all","select_at","select_if","select.data.frame","select.list","semi_join","semi_join.data.frame","setdiff.data.frame","setequal.data.frame","show_query","slice","slice_","slice_head","slice_head.data.frame","slice_max","slice_max.data.frame","slice_min","slice_min.data.frame","slice_sample","slice_sample.data.frame","slice_tail","slice_tail.data.frame","slice.data.frame","sql","sql_escape_ident","sql_escape_string","sql_join","sql_select","sql_semi_join","sql_set_op","sql_subquery","sql_translate_env","src","src_df","src_local","src_mysql","src_postgres","src_sqlite","src_tbls","summarise","summarise_","summarise_all","summarise_at","summarise_bullets.dplyr:::reframe_incompatible_size","summarise_bullets.dplyr:::summarise_incompatible_size","summarise_bullets.dplyr:::summarise_mixed_null","summarise_bullets.dplyr:::summarise_unsupported_type","summarise_each","summarise_each_","summarise_if","summarise.data.frame","summarise.grouped_df","summarise.rowwise_df","summarize","summarize_","summarize_all","summarize_at","summarize_each","summarize_each_","summarize_if","symdiff","symdiff.data.frame","symdiff.default","tally","tally_","tally.data.frame","tbl","tbl_df","tbl_nongroup_vars","tbl_ptype","tbl_ptype.default","tbl_sum.grouped_df","tbl_sum.rowwise_df","tbl_vars","tbl_vars.data.frame","tbl.DBIConnection","top_frac","top_n","transmute","transmute_","transmute_all","transmute_at","transmute_if","transmute.data.frame","ungroup","ungroup.data.frame","ungroup.grouped_df","ungroup.rowwise_df","union_all","union_all.data.frame","union_all.default","union.data.frame","validate_grouped_df","validate_rowwise_df","vars","when_all","when_any","with_groups","with_order","wrap_dbplyr_obj","%>%","add_row","all_of","any_of","as_data_frame","as_label","as_tibble","contains","data_frame","ends_with","enexpr","enexprs","enquo","enquos","ensym","ensyms","everything","expr","glimpse","intersect","last_col","lst","matches","num_range","one_of","quo","quo_name","quos","setdiff","setequal","starts_with","sym","syms","tibble","tribble","type_sum","union","where","id","select_vars_","rename_vars_","changes","location","eval_tbls2","eval_tbls","compare_tbls2","compare_tbls","bench_tbls","current_vars","select_var","rename_vars","select_vars","failwith"],"exportedS4Methods":[],"exportedS4Classes":[],"exportS3Generics":[["add_count",["data.frame","default"]],["anti_join",["data.frame"]],["arrange",["data.frame"]],["as_tibble",["grouped_df","rowwise_df"]],["auto_copy",["data.frame"]],["collapse",["data.frame"]],["collect",["data.frame"]],["common_by",["character","default","list","NULL"]],["compute",["data.frame"]],["copy_to",["DBIConnection"]],["count",["data.frame"]],["cross_join",["data.frame"]],["distinct",["data.frame"]],["do",["data.frame","grouped_df","NULL","rowwise_df"]],["dplyr_col_modify",["data.frame","grouped_df","rowwise_df"]],["dplyr_reconstruct",["data.frame","grouped_df","rowwise_df"]],["dplyr_row_slice",["data.frame","grouped_df","rowwise_df"]],["filter_out",["data.frame"]],["filter",["data.frame","ts"]],["full_join",["data.frame"]],["group_by_drop_default",["default","grouped_df"]],["group_by",["data.frame"]],["group_data",["data.frame","grouped_df","rowwise_df","tbl_df"]],["group_indices",["data.frame"]],["group_keys",["data.frame"]],["group_map",["data.frame"]],["group_modify",["data.frame","grouped_df"]],["group_nest",["data.frame","grouped_df"]],["group_size",["data.frame"]],["group_split",["data.frame","grouped_df","rowwise_df"]],["group_trim",["data.frame","grouped_df"]],["group_vars",["data.frame"]],["groups",["data.frame"]],["inner_join",["data.frame"]],["intersect",["data.frame"]],["left_join",["data.frame"]],["mutate",["data.frame"]],["n_groups",["data.frame"]],["nest_by",["data.frame","grouped_df"]],["nest_join",["data.frame"]],["pull",["data.frame"]],["recode",["character","factor","numeric"]],["reframe",["data.frame"]],["relocate",["data.frame"]],["rename_with",["data.frame"]],["rename",["data.frame"]],["right_join",["data.frame"]],["rows_append",["data.frame"]],["rows_delete",["data.frame"]],["rows_insert",["data.frame"]],["rows_patch",["data.frame"]],["rows_update",["data.frame"]],["rows_upsert",["data.frame"]],["rowwise",["data.frame","grouped_df"]],["same_src",["data.frame"]],["sample_frac",["data.frame","default"]],["sample_n",["data.frame","default"]],["select",["data.frame","list"]],["semi_join",["data.frame"]],["setdiff",["data.frame"]],["setequal",["data.frame"]],["slice_head",["data.frame"]],["slice_max",["data.frame"]],["slice_min",["data.frame"]],["slice_sample",["data.frame"]],["slice_tail",["data.frame"]],["slice",["data.frame"]],["summarise",["data.frame","grouped_df","rowwise_df"]],["symdiff",["data.frame","default"]],["tally",["data.frame"]],["tbl_ptype",["default"]],["tbl_vars",["data.frame"]],["tbl",["DBIConnection"]],["transmute",["data.frame"]],["ungroup",["data.frame","grouped_df","rowwise_df"]],["union_all",["data.frame","default"]],["union",["data.frame"]]],"exportedPatterns":[],"importedPackages":[["magrittr",["%>%"]],["tibble",["add_row","as_data_frame","as_tibble","data_frame","lst","tibble","tribble"]],["tidyselect",["all_of","any_of","contains","ends_with","everything","last_col","matches","num_range","one_of","starts_with","where"]],["rlang",["as_label","enexpr","enexprs","enquo","enquos","ensym","ensyms","expr","quo","quo_name","quos","sym","syms"]],["pillar",["glimpse","type_sum"]],["generics",["intersect","setdiff","setequal","union"]]],"loadsWithSideEffects":false,"callable":["[.fun_list","[.grouped_df","[.rowwise_df","[[<-.grouped_df","[<-.grouped_df","[<-.rowwise_df","$<-.grouped_df","across","add_count","add_count_","add_count.data.frame","add_count.default","add_rownames","add_tally","add_tally_","all_equal","all_vars","anti_join","anti_join.data.frame","any_vars","arrange","arrange_","arrange_all","arrange_at","arrange_if","arrange.data.frame","as_join_by.character","as_join_by.default","as_join_by.dplyr_join_by","as_join_by.list","as_tibble.grouped_df","as_tibble.rowwise_df","as.data.frame.grouped_df","as.tbl","auto_copy","auto_copy.data.frame","between","bind_cols","bind_rows","c_across","case_match","case_when","cbind.grouped_df","check_dbplyr","coalesce","collapse","collapse.data.frame","collect","collect.data.frame","combine","common_by","common_by.character","common_by.default","common_by.list","common_by.NULL","compute","compute.data.frame","consecutive_id","copy_to","copy_to.DBIConnection","count","count_","count.data.frame","cross_join","cross_join.data.frame","cumall","cumany","cume_dist","cummean","cur_column","cur_data","cur_data_all","cur_group","cur_group_id","cur_group_rows","db_analyze","db_begin","db_commit","db_create_index","db_create_indexes","db_create_table","db_data_type","db_desc","db_drop_table","db_explain","db_has_table","db_insert_into","db_list_tables","db_query_fields","db_query_rows","db_rollback","db_save_query","db_write_table","dense_rank","desc","dim_desc","distinct","distinct_","distinct_all","distinct_at","distinct_if","distinct_prepare","distinct.data.frame","do","do_","do.data.frame","do.grouped_df","do.NULL","do.rowwise_df","dplyr_col_modify","dplyr_col_modify.data.frame","dplyr_col_modify.grouped_df","dplyr_col_modify.rowwise_df","dplyr_reconstruct","dplyr_reconstruct.data.frame","dplyr_reconstruct.grouped_df","dplyr_reconstruct.rowwise_df","dplyr_row_slice","dplyr_row_slice.data.frame","dplyr_row_slice.grouped_df","dplyr_row_slice.rowwise_df","explain","filter","filter_","filter_all","filter_at","filter_bullets.dplyr:::filter_incompatible_size","filter_bullets.dplyr:::filter_incompatible_type","filter_if","filter_out","filter_out.data.frame","filter.data.frame","filter.ts","first","full_join","full_join.data.frame","funs","funs_","group_by","group_by_","group_by_all","group_by_at","group_by_drop_default","group_by_drop_default.default","group_by_drop_default.grouped_df","group_by_if","group_by_prepare","group_by.data.frame","group_cols","group_data","group_data.data.frame","group_data.grouped_df","group_data.rowwise_df","group_data.tbl_df","group_indices","group_indices_","group_indices.data.frame","group_keys","group_keys.data.frame","group_map","group_map.data.frame","group_modify","group_modify.data.frame","group_modify.grouped_df","group_nest","group_nest.data.frame","group_nest.grouped_df","group_rows","group_size","group_size.data.frame","group_split","group_split.data.frame","group_split.grouped_df","group_split.rowwise_df","group_trim","group_trim.data.frame","group_trim.grouped_df","group_vars","group_vars.data.frame","group_walk","grouped_df","groups","groups.data.frame","ident","if_all","if_any","if_else","inner_join","inner_join.data.frame","intersect.data.frame","is_grouped_df","is.grouped_df","is.src","is.tbl","join_by","lag","last","last_dplyr_warnings","lead","left_join","left_join.data.frame","make_tbl","min_rank","mutate","mutate_","mutate_all","mutate_at","mutate_bullets.dplyr:::error_incompatible_combine","mutate_bullets.dplyr:::mutate_constant_recycle_error","mutate_bullets.dplyr:::mutate_incompatible_size","mutate_bullets.dplyr:::mutate_mixed_null","mutate_bullets.dplyr:::mutate_not_vector","mutate_each","mutate_each_","mutate_if","mutate.data.frame","n","n_distinct","n_groups","n_groups.data.frame","na_if","names<-.grouped_df","names<-.rowwise_df","near","nest_by","nest_by.data.frame","nest_by.grouped_df","nest_join","nest_join.data.frame","new_grouped_df","new_rowwise_df","nth","ntile","order_by","percent_rank","pick","print.all_vars","print.any_vars","print.dplyr_join_by","print.dplyr_sel_vars","print.fun_list","print.last_dplyr_warnings","print.src","progress_estimated","pull","pull.data.frame","rbind.grouped_df","rbind.rowwise_df","recode","recode_default.default","recode_default.factor","recode_factor","recode_values","recode.character","recode.factor","recode.numeric","reframe","reframe.data.frame","relocate","relocate.data.frame","rename","rename_","rename_all","rename_at","rename_if","rename_with","rename_with.data.frame","rename.data.frame","replace_values","replace_when","right_join","right_join.data.frame","row_number","rows_append","rows_append.data.frame","rows_delete","rows_delete.data.frame","rows_insert","rows_insert.data.frame","rows_patch","rows_patch.data.frame","rows_update","rows_update.data.frame","rows_upsert","rows_upsert.data.frame","rowwise","rowwise.data.frame","rowwise.grouped_df","same_src","same_src.data.frame","sample_frac","sample_frac.data.frame","sample_frac.default","sample_n","sample_n.data.frame","sample_n.default","select","select_","select_all","select_at","select_if","select.data.frame","select.list","semi_join","semi_join.data.frame","setdiff.data.frame","setequal.data.frame","show_query","slice","slice_","slice_head","slice_head.data.frame","slice_max","slice_max.data.frame","slice_min","slice_min.data.frame","slice_sample","slice_sample.data.frame","slice_tail","slice_tail.data.frame","slice.data.frame","sql","sql_escape_ident","sql_escape_string","sql_join","sql_select","sql_semi_join","sql_set_op","sql_subquery","sql_translate_env","src","src_df","src_local","src_mysql","src_postgres","src_sqlite","src_tbls","summarise","summarise_","summarise_all","summarise_at","summarise_bullets.dplyr:::reframe_incompatible_size","summarise_bullets.dplyr:::summarise_incompatible_size","summarise_bullets.dplyr:::summarise_mixed_null","summarise_bullets.dplyr:::summarise_unsupported_type","summarise_each","summarise_each_","summarise_if","summarise.data.frame","summarise.grouped_df","summarise.rowwise_df","summarize","summarize_","summarize_all","summarize_at","summarize_each","summarize_each_","summarize_if","symdiff","symdiff.data.frame","symdiff.default","tally","tally_","tally.data.frame","tbl","tbl_df","tbl_nongroup_vars","tbl_ptype","tbl_ptype.default","tbl_sum.grouped_df","tbl_sum.rowwise_df","tbl_vars","tbl_vars.data.frame","tbl.DBIConnection","top_frac","top_n","transmute","transmute_","transmute_all","transmute_at","transmute_if","transmute.data.frame","ungroup","ungroup.data.frame","ungroup.grouped_df","ungroup.rowwise_df","union_all","union_all.data.frame","union_all.default","union.data.frame","validate_grouped_df","validate_rowwise_df","vars","when_all","when_any","with_groups","with_order","wrap_dbplyr_obj","%>%","add_row","all_of","any_of","as_data_frame","as_label","as_tibble","contains","data_frame","ends_with","enexpr","enexprs","enquo","enquos","ensym","ensyms","everything","expr","glimpse","intersect","last_col","lst","matches","num_range","one_of","quo","quo_name","quos","setdiff","setequal","starts_with","sym","syms","tibble","tribble","type_sum","union","where","id","select_vars_","rename_vars_","changes","location","eval_tbls2","eval_tbls","compare_tbls2","compare_tbls","bench_tbls","current_vars","select_var","rename_vars","select_vars","failwith"]}}],"remote":[],"source":[],"read":[],"write":[],"visualize":[],"transform":[],"test":[],"statistics":[],"interactive":[]},".meta":{}}
```

</details>

</details>

<h4 id="A_32_category_32_of_32_your_32_own">A category of your own</h4>

`additionalCategories` adds categories next to the built-in ones, here every call of `Sys.time` as a `clock` dependency. Naming a built-in category extends it instead.

```r
Sys.time()
```

```json
[ { "type": "dependencies",   "enabledCategories": [ "clock" ],   "additionalCategories": { "clock": { "queryDisplayName": "Clock",     "functions": [ { "name": "Sys.time" } ],     "defaultValue": "now" } } } ]
```

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **dependencies** (2 ms)\
&nbsp;&nbsp;&nbsp;**Clock** _(1)_\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;**now** _via Sys.time (node 1)_

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"dependencies":{".meta":{},"library":[],"remote":[],"source":[],"read":[],"write":[],"visualize":[],"transform":[],"test":[],"statistics":[],"interactive":[],"clock":[{"nodeId":1,"functionName":"Sys.time","value":"now"}]},".meta":{}}
```

</details>

</details>

<h4 id="What_32_R_32_attaches_32_on_32_its_32_own">What R attaches on its own</h4>

With `assumedPackages`, a bare `sd` reports the `stats` package R attaches on start, as an `implicit` library entry.

```r
sd(1:3)
```

```json
[ { "type": "dependencies",   "assumedPackages": true,   "enabledCategories": [ "library" ] } ]
```

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **dependencies** (1 ms)\
&nbsp;&nbsp;&nbsp;**Libraries** _(2)_\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;**base** _always attached by R, used at 3_\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;**stats** _attached by R at startup, used at 5_

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"dependencies":{".meta":{},"library":[{"functionName":"<attached>","value":"base","implicit":true,"alwaysAttached":true,"linkedIds":[3]},{"functionName":"<attached>","value":"stats","implicit":true,"linkedIds":[5]}],"remote":[],"source":[],"read":[],"write":[],"visualize":[],"transform":[],"test":[],"statistics":[],"interactive":[]},".meta":{}}
```

</details>

</details>

<h4 id="The_32_lines_32_behind_32_a_32_dependency">The lines behind a dependency</h4>

`focus` names, in `.meta.focus`, every node taking part in the dependencies at the given criteria, here the file written in line 2 and the read flowing into it.

```r
d <- read.csv("in.csv")
write.csv(d, "out.csv")
```

```json
[ { "type": "dependencies",   "focus": [ "2@write.csv" ] } ]
```

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **dependencies** (7 ms)\
&nbsp;&nbsp;&nbsp;**Read Data** _(1)_\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;**in.csv** _via read.csv (node 4)_\
&nbsp;&nbsp;&nbsp;**Outputs** _(1)_\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;**out.csv** _via write.csv (node 11)_\
&nbsp;&nbsp;&nbsp;**focus** _the lines taking part:_ 1, 2

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"dependencies":{".meta":{"focus":[11,7,9,0,5,4,2]},"library":[],"remote":[],"source":[],"read":[{"nodeId":4,"functionName":"read.csv","assignedTo":"d","value":"in.csv"}],"write":[{"nodeId":11,"functionName":"write.csv","inputVariables":["d"],"value":"out.csv"}],"visualize":[],"transform":[],"test":[],"statistics":[],"interactive":[]},".meta":{}}
```

</details>

</details>

<details>

<summary style="color:gray">Implementation Details</summary>

The Dependencies Query is executed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/dependencies-query/dependencies-query-executor.ts#L40"><code><span title="Executes a dependencies query.">executeDependenciesQuery</span></code></a>.

</details>