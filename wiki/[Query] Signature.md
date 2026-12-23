_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-12-23, 17:08:00 UTC (v2.17.23), do not edit directly._
<h2 id="Signature Query">Signature Query&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Query-API">overview</a>]</sup></h2>

Inspects the signature database: packages, function signatures, source and documentation links.\
_This query is requested with the type `signature`._\
Run in the REPL: `:query @signature [<pkg>[@<version>]] [<pkg>::<fn> | <fn>] [--param <name>[,...]] [--required <n>] [<name>(<arg>, [<role>], *) [<prop>]] [--cg] [--cg-max <n>] [--help]`

This query is the read-side interface to flowR's [signature database](https://github.com/flowr-analysis/flowr/wiki/Signature-Database), the very same database
that resolves `library()` and `::` calls during the dataflow analysis. It lets you ask what flowR actually _knows_ about a package
or a function, without needing R or a network connection.

What you get back depends on how specific you are:

| Given | Result |
| ----- | :----- |
| nothing | a summary of the loaded databases |
| `package` | the full package view: version, CRAN links, dependencies, exports |
| `package` + `function` | the full function view: parameters, definition site, source and documentation links, S3 relations |
| a glob in either (`gg*`, `geom_*`) | the set of matching packages or functions |

Without `version`, the release that flowR resolved for the analyzed script is used, so the signature you see is the one the analysis actually assumed.

`parameters` and `requiredParameters` filter by the _shape_ of a function, which helps to find
functions you only half-remember: `{ package: '*', parameters: ['data', 'mapping'] }` finds every known function taking both of these.
A search answers with `matches` (or `packages` without a `function`), capped and then marked `truncated`.
When nothing is found, `message` says why and `suggestions` offers names close to the one asked for.

> [!NOTE]
> The results depend on which database shards are mounted; with none available the query reports that no database is loaded rather than failing.
> See the [Signature Database](https://github.com/flowr-analysis/flowr/wiki/Signature-Database) page for the storage format, the configuration under <a href="https://github.com/flowr-analysis/flowr/wiki/Interface#configuring-flowr" title="Configuration Option (object): Resolving library exports from a signature database."><code>solver.sigdb</code></a>, and how to obtain further shards.
> To find out what a script _uses_, reach for the [Dependencies Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Dependencies); to find out which versions it is compatible with, see the [Guess Dependency Versions Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Guess-Dependency-Versions).

<h3 id="Options">Options</h3>

Besides its `type`, the query takes:

| Option | Type | Required | Description |
|---|---|---|---|
| `package` | string | no | The package to inspect (glob wildcards allowed); omit for a summary of the loaded databases, or, with a function, for the attached base package exporting it, else every package. |
| `function` | string | no | A function/symbol to inspect (glob wildcards allowed). |
| `version` | string | no | A version spec: an exact version, a glob (3.*), a semver range (>=3.0.0, 3.x), or a release-date bound (<=2026, >=2021.05 in YYYY.MM.DD). |
| `parameters` | string[] | no | Keep only functions that have a parameter matching every one of these names (glob wildcards allowed, position-independent). |
| `requiredParameters` | number | no | Keep only functions with exactly this many required (no-default) parameters, excluding `...`. |
| `flowr` | string | no | A spec over flowR's own built-in view: name(arg, [role], name[role], *) [prop], e.g. p*([alias]) [invisible]. |
| `callGraph` | boolean | no | For a single function, also render its transitive call graph as a mermaid.live link (`--cg`). |
| `callGraphMaxNodes` | number | no | How many nodes the rendered call graph may hold before the expansion stops (default 300, `--cg-max <n>`). |

<h3 id="Result">Result</h3>

The query answers with <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/signature-query/signature-query-format.ts#L226"><code>SignatureQueryResult</code></a>, made up of the types below (click one to see its definition):

```mermaid
classDiagram
direction LR
class SignatureQueryResult{
    databases#58; SignatureDatabaseView#91;#93;
    packageCount#58; number
    sourceCount#58; number
    shards?#58; ShardStatus#91;#93;
    builtInCount?#58; number
    package?#58; SignaturePackageView
    function?#58; SignatureFunctionView
    matches?#58; SignatureMatchView#91;#93;
    matchCount?#58; number
    searched?#58; number
    latestOnly?#58; boolean
    packages?#58; SignaturePackageMatch#91;#93;
    truncated?#58; boolean
    message?#58; string
    suggestions?#58; string#91;#93;
    builtInSuggestions?#58; string#91;#93;
}
click SignatureQueryResult href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/signature-query/signature-query-format.ts#L226" ""
class SignatureDatabaseView{
    scope#58; string
    version#58; number
    date#58; string
}
click SignatureDatabaseView href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/signature-query/signature-query-format.ts#L220" "metadata of one loaded signature database"
class ShardStatus{
    id#58; string
    compressed#58; boolean
    accessed#58; boolean
    unpacked#58; boolean
}
click ShardStatus href "https://github.com/flowr-analysis/flowr/tree/main/src/project/sigdb/reader.ts#L194" "the on#45;demand load state of one shard of a #60;code#62;SigDatabaseSet#60;/code#62;"
class SignaturePackageView{
    name#58; BrandedNamespace
    version#58; string
    resolved?#58; string
    base#58; boolean
    cran#58; boolean
    cranUrl?#58; string
    cranPage?#58; string
    repoUrl?#58; string
    releaseDate?#58; string
    exportsTotal#58; number
    functionCount#58; number
    constants#58; string#91;#93;
    internalCount#58; number
    deprecated#58; string#91;#93;
    coreVersions?#58; string#91;#93;
    dependencies#58; SignatureDependencyView#91;#93;
    attaches?#58; BrandedNamespace#91;#93;
    functions#58; SignatureFunctionView#91;#93;
}
click SignaturePackageView href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/signature-query/signature-query-format.ts#L152" "the full view of a package as stored in the signature database"
SignatureQueryResult --> SignatureDatabaseView : databases
SignatureQueryResult --> ShardStatus : shards?
SignatureQueryResult --> SignaturePackageView : package?
```

<h3 id="Examples">Examples</h3>

<h4 id="One_32_function">One function</h4>

With a package and a function, the answer is what the signature database records for it: here the parameters of `stats::sd`, the functions it calls, and what flowR knows about it.

```r
x <- 1
```

```json
[ { "type": "signature",   "package": "stats",   "function": "sd" } ]
```

 <details> <summary style="color:gray">Show Results</summary>

Query: **signature** (64 ms)\
&nbsp;&nbsp;&nbsp;╰ **stats**::**sd** v4.5.3\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ **sd**(_x_, _na.rm_ = _FALSE_)\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ _contracts of R 4.6.1, updated 2026-11-17_\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ _guard_   x: anything but function, environment, symbol, or language, unless classed\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ _requires_ is.vector(x) || is.factor(x) || !is.function(x) && !is.environment(x) && !is.symbol(x) && !is.call(x) && !is.expression(x) || is.object(x)\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ _because_  is.vector(x) || is.factor(x) || !is.function(x) && !is.environment(x) && !is.symbol(x) && !is.call(x) && !is.expression(x) || is.object(x): R fails in as.double(x)\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ exported\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ _source_  R/sd.R:19  [https://github.com/wch/r-source/blob/R-4-5-branch/src/library/stats/R/sd.R#L19](https://github.com/wch/r-source/blob/R-4-5-branch/src/library/stats/R/sd.R#L19)\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ _docs_    [rdrr.io](https://stat.ethz.ch/R-manual/R-devel/library/stats/html/sd.html)  [man v4.5.3](https://github.com/wch/r-source/blob/R-4-5-branch/src/library/stats/man/sd.Rd)\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ _flowR_   pure  _(x: forced+value, na.rm: forced+value)_\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ _calls_ (5): sqrt, is.vector, is.factor, as.double, var

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

```json
{"signature":{".meta":{},"databases":[{"scope":"current","version":2,"date":"2026-07-19"},{"scope":"base","version":2,"date":"2026-07-19"},{"scope":"history","version":2,"date":"2026-07-19"},{"scope":"current","version":2,"date":"2026-12-20"},{"scope":"history","version":2,"date":"2026-12-20"}],"packageCount":34369,"sourceCount":5,"function":{"name":"sd","package":"stats","version":"4.5.3","exported":true,"properties":["exported"],"parameters":[{"name":"x","props":2},{"name":"na.rm","props":0,"default":"FALSE"}],"callees":["sqrt","is.vector","is.factor","as.double","var"],"guards":{"requires":"is.vector(x) || is.factor(x) || !is.function(x) && !is.environment(x) && !is.symbol(x) && !is.call(x) && !is.expression(x) || is.object(x)","calls":["base::is.vector","base::is.factor","base::!","base::is.function","base::is.environment","base::is.symbol","base::is.call","base::is.expression","base::is.object"],"required":["x"],"formals":{"x":{"unclassedTypes":["NULL","logical","integer","double","complex","character","raw","list","pairlist","expression","other"]}},"because":[{"requires":"is.vector(x) || is.factor(x) || !is.function(x) && !is.environment(x) && !is.symbol(x) && !is.call(x) && !is.expression(x) || is.object(x)","kind":"implicit","fails":"as.double(x)","formals":["x"],"message":"cannot coerce to vector","loc":{"fn":"stats::sd","line":2,"column":51}}],"origin":{"source":"base-table","r":"4.6.1","date":"2026-11-17","pkg":"stats","version":"4.6.1"}},"file":"R/sd.R","line":19,"sourceUrl":"https://github.com/wch/r-source/blob/R-4-5-branch/src/library/stats/R/sd.R#L19","docUrl":"https://stat.ethz.ch/R-manual/R-devel/library/stats/html/sd.html","manUrl":"https://github.com/wch/r-source/blob/R-4-5-branch/src/library/stats/man/sd.Rd","flowr":{"props":["pure"],"args":[{"name":"x","roles":["forced","value"]},{"name":"na.rm","roles":["forced","value"]}]}}},".meta":{}}
```

</details>

</details>

<h4 id="Summary_32_of_32_the_32_databases">Summary of the databases</h4>

Without a package or function the answer lists the loaded signature databases.

```r
x <- 1
```

```json
[ { "type": "signature" } ]
```

(This can be shortened to `@signature` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

 <details> <summary style="color:gray">Show Results</summary>

Query: **signature** (7 ms)\
&nbsp;&nbsp;&nbsp;╰ **34369** packages across 5 sources\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ **2978** names come from flowR's built-in configuration _(the [flowR built-in] fallback, answered even when no database records them)_\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ current v2_ (2026-07-19)_\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ base v2_ (2026-07-19)_\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ history v2_ (2026-07-19)_\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ current v2_ (2026-12-20)_\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ history v2_ (2026-12-20)_\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ _shards_: 4/5 accessed, 5/5 unpacked\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ _base_: base-current accessed, base-full accessed\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ _current_: current-top accessed, current-rest unpacked\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ _history_: history-rest accessed

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

```json
{"signature":{".meta":{},"databases":[{"scope":"current","version":2,"date":"2026-07-19"},{"scope":"base","version":2,"date":"2026-07-19"},{"scope":"history","version":2,"date":"2026-07-19"},{"scope":"current","version":2,"date":"2026-12-20"},{"scope":"history","version":2,"date":"2026-12-20"}],"packageCount":34369,"sourceCount":5,"shards":[{"id":"base-current","compressed":true,"accessed":true,"unpacked":true},{"id":"base-full","compressed":true,"accessed":true,"unpacked":true},{"id":"current-top","compressed":true,"accessed":true,"unpacked":true},{"id":"current-rest","compressed":true,"accessed":false,"unpacked":true},{"id":"history-rest","compressed":true,"accessed":true,"unpacked":true}],"builtInCount":2978},".meta":{}}
```

</details>

</details>

<details>

<summary style="color:gray">Implementation Details</summary>

The Signature Query is executed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/signature-query/signature-query-executor.ts#L886"><code><span title="Executes the signature query. With no package it summarizes the loaded databases. A glob in package/function or a multi-version version triggers a wildcard search (matching packages or functions). Otherwise a single exact package (optionally at an exact version) yields its full view, or the detailed function view.">executeSignatureQuery</span></code></a>.

</details>