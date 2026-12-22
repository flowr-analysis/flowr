_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-12-22, 18:10:28 UTC (v2.17.23), do not edit directly._
<h2 id="Function Info Query">Function Info Query&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Query-API">overview</a>]</sup></h2>

Reports where a function name comes from: which packages export it, their signature, and whether flowR itself has a built-in definition for it.\
_This query is requested with the type `function-info`._\
Run in the REPL: `:query @function-info <name> [<package>...]`

This query answers "where does this function come from?" for a bare name, for example to find the package to load for an unknown call.
It combines two sources flowR otherwise consults separately: the [signature database](https://github.com/flowr-analysis/flowr/wiki/Signature-Database) (which packages export
the name, and their signature/definition site) and flowR's own built-in configuration (whether flowR models the
name itself, and how).

Given a base-R name such as `sd`:

```json
[ { "type": "function-info",   "name": "sd" } ]
```

 <details> <summary style="color:gray">Show Results</summary>

Query: **function-info** (162 ms)\
&nbsp;&nbsp;&nbsp;╰ **stats** _(x, na.rm)_ _(R/sd.R:19)_\
&nbsp;&nbsp;&nbsp;╰ **posterior** _(x, ...)_ _(R/rvar-summaries-over-draws.R:192)_\
&nbsp;&nbsp;&nbsp;╰ **h2o** _(x, na.rm)_ _(R/frame.R:2998)_\
&nbsp;&nbsp;&nbsp;╰ **mosaic**\
&nbsp;&nbsp;&nbsp;╰ **elliptic** _(u, m, ...)_ _(R/elliptic.R:1447)_\
&nbsp;&nbsp;&nbsp;╰ **sn** _(R/sn-funct.R:5070)_\
&nbsp;&nbsp;&nbsp;╰ **actuar** _(x, ...)_ _(R/var-methods.R:12)_\
&nbsp;&nbsp;&nbsp;╰ **rapportools** _(R/univar.R:189)_\
&nbsp;&nbsp;&nbsp;╰ **circular** _(x, ...)_ _(R/sd.circular.R:2)_\
&nbsp;&nbsp;&nbsp;╰ **CVXR** _(x, ...)_ _(R/263_zzz_R_specific_masking.R:56)_\
&nbsp;&nbsp;&nbsp;╰ **NADA**\
&nbsp;&nbsp;&nbsp;╰ **fdth** _(x, ...)_ _(R/sd.R:2)_\
&nbsp;&nbsp;&nbsp;╰ **distr**\
&nbsp;&nbsp;&nbsp;╰ **ftsa** _(R/sd.R:1)_\
&nbsp;&nbsp;&nbsp;╰ **distrEx**\
&nbsp;&nbsp;&nbsp;╰ **BiocGenerics** _(R/var.R:-1)_\
&nbsp;&nbsp;&nbsp;╰ **Bolstad** _(x, ...)_ _(R/sd.R:6)_\
&nbsp;&nbsp;&nbsp;╰ **crunch** _(x, na.rm)_ _(R/univariate.R:65)_\
&nbsp;&nbsp;&nbsp;╰ **MAINT.Data**\
&nbsp;&nbsp;&nbsp;╰ **spant** _(x, na.rm)_ _(R/mrs_data_proc.R:3140)_\
&nbsp;&nbsp;&nbsp;... 38 more (repl.query.limits.bullets)

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

_As the code is pretty long, we inhibit pretty printing and syntax highlighting (JSON, hiding built-in):_

```text
{"function-info":{".meta":{},"name":"sd","packages":[{"package":"stats","exported":true,"parameters":["x","na.rm"],"file":"R/sd.R","line":19},{"package":"posterior","exported":true,"parameters":["x","..."],"file":"R/rvar-summaries-over-draws.R","line":192},{"package":"h2o","exported":true,"parameters":["x","na.rm"],"file":"R/frame.R","line":2998},{"package":"mosaic","exported":true,"parameters":[],"line":-1},{"package":"elliptic","exported":true,"parameters":["u","m","..."],"file":"R/elliptic.R","line":1447},{"package":"sn","exported":true,"parameters":[],"file":"R/sn-funct.R","line":5070},{"package":"actuar","exported":true,"parameters":["x","..."],"file":"R/var-methods.R","line":12},{"package":"rapportools","exported":true,"parameters":[],"file":"R/univar.R","line":189},{"package":"circular","exported":true,"parameters":["x","..."],"file":"R/sd.circular.R","line":2},{"package":"CVXR","exported":true,"parameters":["x","..."],"file":"R/263_zzz_R_specific_masking.R","line":56},{"package":"NADA","exported":true},{"package":"fdth","exported":true,"parameters":["x","..."],"file":"R/sd.R","line":2},{"package":"distr","exported":true},{"package":"ftsa","exported":true,"parameters":[],"file":"R/sd.R","line":1},{"package":"distrEx","exported":true},{"package":"BiocGenerics","exported":true,"parameters":[],"file":"R/var.R","line":-1},{"package":"Bolstad","exported":true,"parameters":["x","..."],"file":"R/sd.R","line":6},{"package":"crunch","exported":true,"parameters":["x","na.rm"],"file":"R/univariate.R","line":65},{"package":"MAINT.Data","exported":true},{"package":"spant","exported":true,"parameters":["x","na.rm"],"file":"R/mrs_data_proc.R","line":3140},{"package":"IRISSeismic","exported":true,"parameters":["x","na.rm"],"file":"R/Class-Trace.R","line":419},{"package":"DynTxRegime","exported":true,"parameters":["x","na.rm"],"file":"R/E_class_IQLearnFS_C.R","line":169},{"package":"ibmdbR","exported":true},{"package":"RSDA","exported":true,"parameters":["x","..."],"file":"R/symbolic_objects.R","line":405},{"package":"fastai","exported":true},{"package":"cmvnorm","exported":true,"parameters":["x","na.rm"],"file":"R/cmvnorm.R","line":276},{"package":"RadOnc","exported":true},{"package":"BayesTools","exported":true,"parameters":["x","..."],"file":"R/priors.R","line":2213},{"package":"distrRmetrics","exported":true},{"package":"rsolr","exported":true,"parameters":["x","na.rm"],"file":"R/SolrPromise-class.R","line":991},{"package":"spectrolab","exported":true,"parameters":["x","na.rm"],"file":"R/stats_function_overloads.R","line":121},{"package":"tf","exported":true,"parameters":["x","na.rm"],"file":"R/summarize.R","line":113},{"package":"fChange","exported":true,"parameters":["object","..."],"file":"R/generic_functions.R","line":263},{"package":"HistDat","exported":true,"parameters":[],"file":"R/histogram.R","line":175},{"package":"estimators","exported":true,"parameters":[],"file":"R/02_Weib.R","line":137},{"package":"BigDataStatMeth","exported":true,"parameters":["x","na.rm","..."],"file":"R/S3_aggregations.R","line":153},{"package":"ReMFPCA","exported":true,"parameters":["x","..."],"file":"R/mfdMethods.R","line":92},{"package":"rvec","exported":true,"parameters":["x","na.rm"],"file":"R/sd.R","line":32},{"package":"joker","exported":true,"parameters":[],"file":"R/02_Weib.R","line":239},{"package":"ibdsegments","exported":true,"parameters":["x","..."],"file":"R/distribution_methods.R","line":55},{"package":"descsuppR","exported":true,"parameters":["x","..."],"file":"R/tod.r","line":201},{"package":"tidyna","exported":true,"parameters":["x","na.rm","all_na","..."],"file":"R/aaa-utils.R","line":25},{"package":"ggInterval","exported":true,"parameters":["x","..."],"file":"R/utilities.R","line":296},{"package":"distspec","exported":true,"parameters":["x","..."],"file":"R/dist_spec.R","line":273},{"package":"SparkR","exported":true,"parameters":["x","na.rm"],"file":"R/generics.R","line":1309},{"package":"FLCore","exported":true,"parameters":["x","na.rm"],"file":"R/FLQuantDistr.R","line":95},{"package":"fdars","exported":true,"parameters":["fdataobj","..."],"file":"R/depth.R","line":713},{"package":"ANTsR","exported":true,"parameters":["x","na.rm","..."],"file":"R/zzz_Summary.R","line":246},{"package":"BumpyMatrix","exported":true,"parameters":["x","na.rm"],"file":"R/AtomicMatrix.R","line":266},{"package":"DuckDBDataFrame","exported":true,"parameters":["x","na.rm"],"file":"R/DuckDBTable-utils.R","line":1018},{"package":"IRanges","exported":true,"parameters":["x","na.rm"],"file":"R/AtomicList-utils.R","line":171},{"package":"S4Vectors","exported":true,"parameters":[],"file":"R/Rle-utils.R","line":-1},{"package":"SparseArray","exported":true,"parameters":["x","na.rm"],"file":"R/SparseArray-summarization.R","line":235},{"package":"certestats","exported":true,"parameters":["x","na.rm"],"file":"R/math_from_R_with_global_na.rm.R","line":112},{"package":"ftsatoo","exported":true,"parameters":["..."],"file":"R/sd.R","line":1},{"package":"matter","exported":true,"parameters":["x","na.rm"],"file":"R/stats.R","line":108},{"package":"zitools","exported":true,"parameters":["x","na.rm"],"file":"R/inherited_functions.R","line":308}],"builtin":[{"kind":"function","namespace":"stats","processor":"builtin:d-ra","assumePrimitive":true,"tags":[],"configKeys":["props","sig"]}]},".meta":{}}
```

</details>

</details>

Restrict `packages` once a name is exported by many packages on CRAN. A name flowR models itself, like `get`,
also reports the built-in's processor, its evaluation handler (if it folds to a constant), and the semantic tags
flowR states for it.

> [!NOTE]
> To find out what a script _uses_, reach for the [Dependencies Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Dependencies); to inspect a specific
> package/version in the database directly, reach for the [Signature Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Signature). In the REPL, `:signature info <name>` is a shorthand for this query.

<h3 id="Options">Options</h3>

Besides its `type`, the query takes:

| Option | Type | Required | Description |
|---|---|---|---|
| `name` | string | yes | The bare function/symbol name to look up. |
| `packages` | string[] | no | Restrict the package list to these names; every exporting package is considered when omitted. |

<h3 id="Result">Result</h3>

The query answers with <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/function-info-query/function-info-query-format.ts#L35"><code>FunctionInfoQueryResult</code></a>:

| Field | Type | Meaning |
|---|---|---|
| `FunctionInfoQueryResult.name` | `string` |  |
| `FunctionInfoQueryResult.packages` | `FunctionInfoPackageHit[]` | the packages the database knows to export <code>FunctionInfoQueryResult.name</code> , with their details |
| `FunctionInfoQueryResult.builtin` | `BuiltinModel[]` | flowR's own built-in definitions for the name, empty when it has none |
| `FunctionInfoPackageHit.package` | `string` |  |
| `FunctionInfoPackageHit.exported` | `boolean` |  |
| `FunctionInfoPackageHit.parameters?` | `string[]` |  |
| `FunctionInfoPackageHit.file?` | `string` |  |
| `FunctionInfoPackageHit.line?` | `number` |  |
| `BuiltinModel.kind` | `'function' \| 'constant' \| 'replacement'` |  |
| `BuiltinModel.namespace?` | `BrandedNamespace` | the package the entry names it under, e.g. `stats` for `sd`; `undefined` for an unqualified entry like most of `base` |
| `BuiltinModel.processor?` | `string` |  <code>BuiltInProcName</code> value, for a `function` entry |
| `BuiltinModel.assumePrimitive` | `boolean` |  |
| `BuiltinModel.evalHandler?` | `string` |  <code>BuiltInEvalName</code> value, when the entry folds calls to a constant |
| `BuiltinModel.tags` | `string[]` |  <code>SemanticCallTag</code> values the entry's config states, empty when it states none |
| `BuiltinModel.configKeys` | `string[]` | the config keys the entry declares |

<h3 id="Examples">Examples</h3>

<h4 id="A_32_base_32_function">A base function</h4>

Reports where a name comes from: the packages exporting it, as the signature database records them, and the definitions flowR has built in. Here `get` comes from `base` and `config`, among others.

```r
x <- 1
```

```json
[ { "type": "function-info",   "name": "get" } ]
```

 <details> <summary style="color:gray">Show Results</summary>

Query: **function-info** (17 ms)\
&nbsp;&nbsp;&nbsp;╰ **base** _(x, pos, envir, mode, inherits)_ _(R/get.R:26)_\
&nbsp;&nbsp;&nbsp;╰ **config** _(value, config, file, use_parent)_ _(R/get.R:43)_\
&nbsp;&nbsp;&nbsp;╰ **BiocGenerics** _(R/get.R:-1)_\
&nbsp;&nbsp;&nbsp;╰ **crmPack**\
&nbsp;&nbsp;&nbsp;╰ **ale** _(obj, ...)_ _(R/000-startup.R:52)_\
&nbsp;&nbsp;&nbsp;╰ **AnnotationDbi** _(x, pos, envir, mode, inherits)_ _(R/Bimap-envirAPI.R:106)_\
&nbsp;&nbsp;&nbsp;╰ _flowR built-in_ **base::get** [function] _processor builtin:get, eval eval:get, eval_\
&nbsp;&nbsp;&nbsp;╰ _flowR built-in_ **config::get** [function] _processor builtin:d-ra, file, reads_

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

```json
{"function-info":{".meta":{},"name":"get","packages":[{"package":"base","exported":true,"parameters":["x","pos","envir","mode","inherits"],"file":"R/get.R","line":26},{"package":"config","exported":true,"parameters":["value","config","file","use_parent"],"file":"R/get.R","line":43},{"package":"BiocGenerics","exported":true,"parameters":[],"file":"R/get.R","line":-1},{"package":"crmPack","exported":true,"parameters":[],"line":-1},{"package":"ale","exported":true,"parameters":["obj","..."],"file":"R/000-startup.R","line":52},{"package":"AnnotationDbi","exported":true,"parameters":["x","pos","envir","mode","inherits"],"file":"R/Bimap-envirAPI.R","line":106}],"builtin":[{"kind":"function","namespace":"base","processor":"builtin:get","assumePrimitive":false,"evalHandler":"eval:get","tags":["eval"],"configKeys":["keepEnvironment","props","tags","sig","guards"]},{"kind":"function","namespace":"config","processor":"builtin:d-ra","assumePrimitive":false,"tags":["file","reads"],"configKeys":["libFn","tags","sig"]}]},".meta":{}}
```

</details>

</details>

<h4 id="A_32_name_32_nothing_32_records">A name nothing records</h4>

A name no package exports and flowR does not model gets neither a package nor a built-in.

```r
x <- 1
```

```json
[ { "type": "function-info",   "name": "my_helper" } ]
```

 <details> <summary style="color:gray">Show Results</summary>

Query: **function-info** (1 ms)\
&nbsp;&nbsp;&nbsp;╰ _No package or built-in definition known for my_helper_

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

```json
{"function-info":{".meta":{},"name":"my_helper","packages":[],"builtin":[]},".meta":{}}
```

</details>

</details>

<details>

<summary style="color:gray">Implementation Details</summary>

The Function Info Query is executed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/function-info-query/function-info-query-executor.ts#L12"><code><span title="Executes a function-info query: looks up name in the loaded signature database(s) (optionally restricted to packages) and in flowR's own built-in configuration, see builtinModelsOf .">executeFunctionInfoQuery</span></code></a>.

</details>