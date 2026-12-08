_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-12-08, 11:22:21 UTC (v2.17.21), do not edit directly._
<h2 id="Config Query">Config Query&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Query-API">overview</a>]</sup></h2>

Returns the current configuration of flowR.\
_This query is requested with the type `config`._\
Run in the REPL: `:query @config [<path> | <glob>] | @config +<path>=<value> | @config +reset`

This query returns the configuration the analysis runs with, to check what flowR assumes, for example after loading a configuration file.
The [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page explains what each option does.
The result's `config` is the whole configuration (or, with `inspect`, the value at that path), and `specialization` names the <a href="https://github.com/flowr-analysis/flowr/tree/main/src/project/context/project-kind.ts#L10"><code><span title="The kind of project that flowR is analyzing, see FlowrAnalyzerFilesContext#projectKind .">ProjectKind</span></code></a>
whose settings flowR applied on top of it, if any.
With `update` you can change the configuration on the fly. This is mostly of interest for demonstrations, so better configure the analyzer when you build it.

```json
[ { "type": "config",   "update": { "ignoreSourceCalls": true } } ]
```

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **config** (0 ms)\
&nbsp;&nbsp;&nbsp;╰ Updated configuration:\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- ignoreSourceCalls=true\
&nbsp;&nbsp;&nbsp;╰ Specialized for project kind **unknown** (overrides linter.disabledRules)

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"config":{".meta":{},"config":{"logLevel":"fatal","ignoreSourceCalls":true,"ignoreLoadCalls":false,"semantics":{"environment":{"overwriteBuiltIns":{"loadDefaults":true,"definitions":[]}},"ambient":{"drawingWritesDevice":false}},"defaultPlugins":["file:description","versions:description","versions:sigdb","versions:library","versions:on-demand","versions:namespace","versions:renv","versions:rv","versions:uvr","versions:rig","versions:packrat","versions:session-info","loading-order:description","loading-order:implicit-sources","loading-order:rprofile","loading-order:included-files","meta:description","meta:rproject","meta:uvr","meta:rig","meta:rig-script","file-roles:vignette","file-roles:test","file-roles:inst","file:rmd","file:qmd","file:rnw","file:ipynb","file:namespace","file:news","file:rd-macros","file:rd","file:rd-index","file:rd-topics","file:rd-meta","file:datalist","file:sysdata","file:rda","file:license","file:virtualenv","file:rproject","file:uvr","file:rig","file:rprofile"],"repl":{"quickStats":false,"dfProcessorHeat":false,"hints":true,"plugins":["flowr:default"],"autoUseFileProtocol":true,"queryStats":true,"showPlugins":false},"project":{"resolveUnknownPathsOnDisk":true,"failOnInaccessiblePath":false,"assumeImplicitEcho":true},"notebook":{"inlineCells":"block","runsPerCell":{"code":"once","inline":"once"},"moves":"any","countedOrders":256,"countedStates":200000,"shownOrders":4,"downloadedOrders":100000,"orderSearchSeconds":5,"estimateProbes":1000},"linter":{"disabledRules":["software-has-license","software-has-tests"],"disabledTags":["cmd-check"]},"specializeConfig":{"package":{"project":{"assumeImplicitEcho":false},"solver":{"resolveSource":{"assumeFilesExist":true}},"linter":{"disabledRules":[],"disabledTags":[]}},"project":{"solver":{"resolveSource":{"assumeFilesExist":true}}},"shiny-app":{"project":{"implicitSources":["global.R","R/*.R","ui.R","server.R","app.R"]},"solver":{"resolveSource":{"assumeFilesExist":true}}},"script":{"inherit":"unknown"},"notebook":{"inherit":"unknown"},"unknown":{"linter":{"disabledRules":["software-has-license","software-has-tests"]}}},"engines":[],"defaultEngine":"tree-sitter","solver":{"variables":"alias","evalStrings":true,"trackEnvironments":true,"sigdb":{"enabled":true,"loadProjectDependencies":true,"eagerlyLoad":false,"eagerlyLoadExports":false,"blobCacheBudgetMb":16,"assumedRVersion":"auto","linkBaseR":false,"linkDescriptionDependencies":false,"linkBaseRCalls":false,"linkPackageCalls":false,"warmInBackground":false,"additionalPaths":[],"autoSync":false,"versionSelection":"newest","versionOverrides":{},"installedLibrary":{"enabled":false,"paths":[],"useEnvironment":true,"useProjectLibrary":true,"maxDepth":3,"packages":[]},"onDemand":{"enabled":false}},"versionManagement":{"linkedVersionGroups":[]},"resolveSource":{"dropPaths":"no","ignoreCapitalization":true,"inferWorkingDirectory":"active-script","searchPath":[],"repeatedSourceLimit":2,"assumeFilesExist":false,"unseenMethods":false},"transitiveSideEffectRounds":32,"maxOverlayDepth":4,"instrument":{},"slicer":{"threshold":50,"autoExtend":false}},"abstractInterpretation":{"wideningThreshold":4,"followCalls":true,"dataFrame":{"maxColNames":50,"readLoadedData":{"readExternalFiles":true,"maxReadLines":1000000}}},"incremental":{"alwaysIncremental":false,"parsing":{"activated":false,"heuristics":{"activated":true,"mtime":true,"linesFrom":500,"bytesFrom":50000,"alwaysWithEdits":false,"minFiles":1}},"dataflow":{"reuse":true,"activated":false,"checkpoints":2,"minStatements":0}},"gas":{"thresholds":{"memory":{"problematic":0.7,"critical":0.9},"timeMs":{"problematic":100000,"critical":120000}},"features":{}}},"specialization":{"kind":"unknown","overwrite":{"linter":{"disabledRules":["software-has-license","software-has-tests"]}}}},".meta":{}}
```

</details>

</details>

Please note that, in the REPL, a special syntax starting with `+` (which should be autocompleted) can be used to update the configuration on the fly:

```shell
$ docker run -it --rm eagleoutice/flowr # or npm run flowr 
flowR repl v2.17.21, R v4.6.2 (r-shell engine)
R> :query @config +solver.slicer.threshold=10000
```

<details>
<summary style='color:gray'>Output</summary>

```text
Query: config (0 ms)
   ╰ Updated configuration:
       - solver.slicer.threshold=10000
   ╰ Specialized for project kind unknown (overrides linter.disabledRules)
```

Set the slicing threshold to 10,000.

</details>

In the REPL you can also read a single option by its `.`-separated path, or several at once with a glob, where `*` covers
one path segment and `**` any number. This only reads, setting a value still names exactly one key.

```shell
$ docker run -it --rm eagleoutice/flowr # or npm run flowr 
flowR repl v2.17.21, R v4.6.2 (r-shell engine)
R> :query @config **.enabled
```

<details>
<summary style='color:gray'>Output</summary>

```text
Query: config (0 ms)
   ╰ Config:
       - solver.sigdb.enabled (boolean): true
           Resolve library()/use() exports from a signature database (default true); when false no database is consulted.
       - solver.sigdb.installedLibrary.enabled (boolean): false
           Recover packages no signature database knows from their installed copy (default false).
       - solver.sigdb.onDemand.enabled (boolean): false
           Fetch and recover the sources of packages no signature database knows when the analyzed code uses them (default false, accesses the network).
   ╰ Specialized for project kind unknown (overrides linter.disabledRules)
```

Read every `enabled` option, wherever it sits in the configuration.

</details>

```shell
R> :query @config solver.*
```

<details>
<summary style='color:gray'>Output</summary>

```text
Query: config (0 ms)
   ╰ Config:
       - solver.assumeAttachedPackages (array): undefined
           Packages to treat as attached without a `library()` call, so what the built-in configuration states about them applies to the analyzed code. The base packages R attaches on startup already resolve without it.
       - solver.evalStrings (boolean): true
           Should we include eval(parse(text="...")) calls in the dataflow graph?
       - solver.instrument (object)
           - dataflowExtractors: undefined (any)
       - solver.maxOverlayDepth (number): 4
           How many binding overlays may stack on one environment frame before a write flattens them (default 4); a pure performance knob, trading lookup cost against copy cost without changing any result.
       - solver.resolveSource (object)
           If lax source calls are active, flowR searches for sourced files much more freely, based on the configurations you give it. This option is only in effect if `ignoreSourceCalls` is set to false.
           - dropPaths:             "no" (string)
           - ignoreCapitalization:  true (boolean)
           - inferWorkingDirectory: "active-script" (string)
           - searchPath:            [] (array)
           - repeatedSourceLimit:   2 (number)
           - assumeFilesExist:      false (boolean)
           - unseenMethods:         false (boolean)
       - solver.sigdb (object)
           Resolving library exports from a signature database.
           - enabled:                     true (boolean)
           - loadProjectDependencies:     true (boolean)
           - eagerlyLoad:                 false (boolean)
           - eagerlyLoadExports:          false (boolean)
           - blobCacheBudgetMb:           16 (number)
           - assumedRVersion:             "auto" (string)
           - linkBaseR:                   false (boolean)
           - linkDescriptionDependencies: false (boolean)
           - linkBaseRCalls:              false (boolean)
           - linkPackageCalls:            false (boolean)
           - warmInBackground:            false (boolean)
           - additionalPaths:             [] (array)
           - autoSync:                    false (boolean)
           - versionSelection:            "newest" (string)
           - versionOverrides:            {} (object)
           ... and 2 more, inspect them with solver.sigdb.<key>
       - solver.slicer (object)
           The configuration for the slicer.
           - threshold:  50 (number)
           - autoExtend: false (boolean)
       - solver.trackEnvironments (boolean): true
           Track user-created environments (new.env, assign/get/local with envir=, dollar-assign, attach). When false, all envir-style calls fall through conservatively.
       - solver.transitiveSideEffectRounds (number): 32
           How many rounds the transitive side-effect fixpoint may run before it is cut off (default 32); the propagation stops on its own as soon as a round adds nothing.
       - solver.variables (string): "alias"
           How to resolve variables and their values.
       - solver.versionManagement (object)
           Policies for reasoning about dependency versions.
           - linkedVersionGroups: [] (array)
   ╰ Specialized for project kind unknown (overrides linter.disabledRules)
```

Read the direct children of `solver` (use `solver.**` for the whole subtree).

</details>

The options under `repl` are probably the most useful to change on the fly. For example, setting <a href="https://github.com/flowr-analysis/flowr/wiki/Interface#configuring-flowr" title="Configuration Option (boolean): Whether to show quick stats in the REPL after each evaluation."><code>repl.quickStats</code></a>
enables quick statistics after each REPL command. Likewise, <a href="https://github.com/flowr-analysis/flowr/wiki/Interface#configuring-flowr" title="Configuration Option (boolean): This instruments the dataflow processors to count how often each processor is called."><code>repl.dfProcessorHeat</code></a> enables the dataflow processor heatmap after each REPL command.

<h3 id="Options">Options</h3>

Besides its `type`, the query takes:

| Option | Type | Required | Description |
|---|---|---|---|
| `update` | object | no | An optional partial configuration to update the current configuration with before returning it. Only the provided fields will be updated, all other fields will remain unchanged. |
| `inspect` | string[] | no | An optional `.`-separated path (as a string array) to read a single configuration value instead of returning the whole configuration. |
| `reset` | boolean | no | If true, discard every prior update and revert to the config the analyzer was created with, before returning it. |

<h3 id="Result">Result</h3>

The query answers with <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/config-query/config-query-format.ts#L65"><code>ConfigQueryResult</code></a>, made up of the types below (click one to see its definition):

```mermaid
classDiagram
direction LR
class ConfigQueryResult{
    config#58; FlowrConfig
    specialization?#58; #123; kind#58; ProjectKind, overwrite#58; DeepPartial#60;FlowrConfig#62; #125;
}
click ConfigQueryResult href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/config-query/config-query-format.ts#L65" ""
class FlowrConfig{
    17 fields
}
click FlowrConfig href "https://github.com/flowr-analysis/flowr/tree/main/src/config.ts#L160" ""
ConfigQueryResult --> FlowrConfig : config
ConfigQueryResult --> FlowrConfig : specialization?
```

<details><summary style="color:gray">What the fields mean</summary>

| Type | Field | Meaning |
|---|---|---|
| `ConfigQueryResult` | `specialization?` | the project-kind specialization applied to <code>config</code> , if any (surfaced in the repl summary) |

</details>

<h3 id="Examples">Examples</h3>

<h4 id="Reading_32_one_32_value">Reading one value</h4>

`inspect` names a path in the configuration, and the summary shows only the value there, with its type and description. The JSON still holds the whole configuration.

```r
x <- 1
```

```json
[ { "type": "config",   "inspect": [ "solver",    "sigdb",    "enabled" ] } ]
```

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **config** (0 ms)\
&nbsp;&nbsp;&nbsp;╰ Config:\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- solver.sigdb.enabled _(boolean)_: true\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_Resolve library()/use() exports from a signature database (default true); when false no database is consulted._\
&nbsp;&nbsp;&nbsp;╰ Specialized for project kind **unknown** (overrides linter.disabledRules)

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"config":{".meta":{},"config":{"logLevel":"fatal","ignoreSourceCalls":false,"ignoreLoadCalls":false,"semantics":{"environment":{"overwriteBuiltIns":{"loadDefaults":true,"definitions":[]}},"ambient":{"drawingWritesDevice":false}},"defaultPlugins":["file:description","versions:description","versions:sigdb","versions:library","versions:on-demand","versions:namespace","versions:renv","versions:rv","versions:uvr","versions:rig","versions:packrat","versions:session-info","loading-order:description","loading-order:implicit-sources","loading-order:rprofile","loading-order:included-files","meta:description","meta:rproject","meta:uvr","meta:rig","meta:rig-script","file-roles:vignette","file-roles:test","file-roles:inst","file:rmd","file:qmd","file:rnw","file:ipynb","file:namespace","file:news","file:rd-macros","file:rd","file:rd-index","file:rd-topics","file:rd-meta","file:datalist","file:sysdata","file:rda","file:license","file:virtualenv","file:rproject","file:uvr","file:rig","file:rprofile"],"repl":{"quickStats":false,"dfProcessorHeat":false,"hints":true,"plugins":["flowr:default"],"autoUseFileProtocol":true,"queryStats":true,"showPlugins":false},"project":{"resolveUnknownPathsOnDisk":true,"failOnInaccessiblePath":false,"assumeImplicitEcho":true},"notebook":{"inlineCells":"block","runsPerCell":{"code":"once","inline":"once"},"moves":"any","countedOrders":256,"countedStates":200000,"shownOrders":4,"downloadedOrders":100000,"orderSearchSeconds":5,"estimateProbes":1000},"linter":{"disabledRules":["software-has-license","software-has-tests"],"disabledTags":["cmd-check"]},"specializeConfig":{"package":{"project":{"assumeImplicitEcho":false},"solver":{"resolveSource":{"assumeFilesExist":true}},"linter":{"disabledRules":[],"disabledTags":[]}},"project":{"solver":{"resolveSource":{"assumeFilesExist":true}}},"shiny-app":{"project":{"implicitSources":["global.R","R/*.R","ui.R","server.R","app.R"]},"solver":{"resolveSource":{"assumeFilesExist":true}}},"script":{"inherit":"unknown"},"notebook":{"inherit":"unknown"},"unknown":{"linter":{"disabledRules":["software-has-license","software-has-tests"]}}},"engines":[],"defaultEngine":"tree-sitter","solver":{"variables":"alias","evalStrings":true,"trackEnvironments":true,"sigdb":{"enabled":true,"loadProjectDependencies":true,"eagerlyLoad":false,"eagerlyLoadExports":false,"blobCacheBudgetMb":16,"assumedRVersion":"auto","linkBaseR":false,"linkDescriptionDependencies":false,"linkBaseRCalls":false,"linkPackageCalls":false,"warmInBackground":false,"additionalPaths":[],"autoSync":false,"versionSelection":"newest","versionOverrides":{},"installedLibrary":{"enabled":false,"paths":[],"useEnvironment":true,"useProjectLibrary":true,"maxDepth":3,"packages":[]},"onDemand":{"enabled":false}},"versionManagement":{"linkedVersionGroups":[]},"resolveSource":{"dropPaths":"no","ignoreCapitalization":true,"inferWorkingDirectory":"active-script","searchPath":[],"repeatedSourceLimit":2,"assumeFilesExist":false,"unseenMethods":false},"transitiveSideEffectRounds":32,"maxOverlayDepth":4,"instrument":{},"slicer":{"threshold":50,"autoExtend":false}},"abstractInterpretation":{"wideningThreshold":4,"followCalls":true,"dataFrame":{"maxColNames":50,"readLoadedData":{"readExternalFiles":true,"maxReadLines":1000000}}},"incremental":{"alwaysIncremental":false,"parsing":{"activated":false,"heuristics":{"activated":true,"mtime":true,"linesFrom":500,"bytesFrom":50000,"alwaysWithEdits":false,"minFiles":1}},"dataflow":{"reuse":true,"activated":false,"checkpoints":2,"minStatements":0}},"gas":{"thresholds":{"memory":{"problematic":0.7,"critical":0.9},"timeMs":{"problematic":100000,"critical":120000}},"features":{}}},"specialization":{"kind":"unknown","overwrite":{"linter":{"disabledRules":["software-has-license","software-has-tests"]}}}},".meta":{}}
```

</details>

</details>

<h4 id="Updating_32_a_32_value">Updating a value</h4>

`update` changes the configuration, and the summary lists each key it changed with the new value.

```r
x <- 1
```

```json
[ { "type": "config",   "update": { "solver": { "sigdb": { "enabled": false } } } } ]
```

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **config** (0 ms)\
&nbsp;&nbsp;&nbsp;╰ Updated configuration:\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- solver.sigdb.enabled=false\
&nbsp;&nbsp;&nbsp;╰ Specialized for project kind **unknown** (overrides linter.disabledRules)

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"config":{".meta":{},"config":{"logLevel":"fatal","ignoreSourceCalls":false,"ignoreLoadCalls":false,"semantics":{"environment":{"overwriteBuiltIns":{"loadDefaults":true,"definitions":[]}},"ambient":{"drawingWritesDevice":false}},"defaultPlugins":["file:description","versions:description","versions:sigdb","versions:library","versions:on-demand","versions:namespace","versions:renv","versions:rv","versions:uvr","versions:rig","versions:packrat","versions:session-info","loading-order:description","loading-order:implicit-sources","loading-order:rprofile","loading-order:included-files","meta:description","meta:rproject","meta:uvr","meta:rig","meta:rig-script","file-roles:vignette","file-roles:test","file-roles:inst","file:rmd","file:qmd","file:rnw","file:ipynb","file:namespace","file:news","file:rd-macros","file:rd","file:rd-index","file:rd-topics","file:rd-meta","file:datalist","file:sysdata","file:rda","file:license","file:virtualenv","file:rproject","file:uvr","file:rig","file:rprofile"],"repl":{"quickStats":false,"dfProcessorHeat":false,"hints":true,"plugins":["flowr:default"],"autoUseFileProtocol":true,"queryStats":true,"showPlugins":false},"project":{"resolveUnknownPathsOnDisk":true,"failOnInaccessiblePath":false,"assumeImplicitEcho":true},"notebook":{"inlineCells":"block","runsPerCell":{"code":"once","inline":"once"},"moves":"any","countedOrders":256,"countedStates":200000,"shownOrders":4,"downloadedOrders":100000,"orderSearchSeconds":5,"estimateProbes":1000},"linter":{"disabledRules":["software-has-license","software-has-tests"],"disabledTags":["cmd-check"]},"specializeConfig":{"package":{"project":{"assumeImplicitEcho":false},"solver":{"resolveSource":{"assumeFilesExist":true}},"linter":{"disabledRules":[],"disabledTags":[]}},"project":{"solver":{"resolveSource":{"assumeFilesExist":true}}},"shiny-app":{"project":{"implicitSources":["global.R","R/*.R","ui.R","server.R","app.R"]},"solver":{"resolveSource":{"assumeFilesExist":true}}},"script":{"inherit":"unknown"},"notebook":{"inherit":"unknown"},"unknown":{"linter":{"disabledRules":["software-has-license","software-has-tests"]}}},"engines":[],"defaultEngine":"tree-sitter","solver":{"variables":"alias","evalStrings":true,"trackEnvironments":true,"sigdb":{"enabled":false,"loadProjectDependencies":true,"eagerlyLoad":false,"eagerlyLoadExports":false,"blobCacheBudgetMb":16,"assumedRVersion":"auto","linkBaseR":false,"linkDescriptionDependencies":false,"linkBaseRCalls":false,"linkPackageCalls":false,"warmInBackground":false,"additionalPaths":[],"autoSync":false,"versionSelection":"newest","versionOverrides":{},"installedLibrary":{"enabled":false,"paths":[],"useEnvironment":true,"useProjectLibrary":true,"maxDepth":3,"packages":[]},"onDemand":{"enabled":false}},"versionManagement":{"linkedVersionGroups":[]},"resolveSource":{"dropPaths":"no","ignoreCapitalization":true,"inferWorkingDirectory":"active-script","searchPath":[],"repeatedSourceLimit":2,"assumeFilesExist":false,"unseenMethods":false},"transitiveSideEffectRounds":32,"maxOverlayDepth":4,"instrument":{},"slicer":{"threshold":50,"autoExtend":false}},"abstractInterpretation":{"wideningThreshold":4,"followCalls":true,"dataFrame":{"maxColNames":50,"readLoadedData":{"readExternalFiles":true,"maxReadLines":1000000}}},"incremental":{"alwaysIncremental":false,"parsing":{"activated":false,"heuristics":{"activated":true,"mtime":true,"linesFrom":500,"bytesFrom":50000,"alwaysWithEdits":false,"minFiles":1}},"dataflow":{"reuse":true,"activated":false,"checkpoints":2,"minStatements":0}},"gas":{"thresholds":{"memory":{"problematic":0.7,"critical":0.9},"timeMs":{"problematic":100000,"critical":120000}},"features":{}}},"specialization":{"kind":"unknown","overwrite":{"linter":{"disabledRules":["software-has-license","software-has-tests"]}}}},".meta":{}}
```

</details>

</details>

<details>

<summary style="color:gray">Implementation Details</summary>

The Config Query is executed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/config-query/config-query-format.ts#L18"><code><span title="Executes the given configuration queries using the provided analyzer.">executeConfigQuery</span></code></a>.

</details>