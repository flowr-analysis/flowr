_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-12-08, 12:57:55 UTC (v2.17.21), do not edit directly._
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

Given a script such as:

```r
library(dplyr)
lead(1:10, n = 1)
```

we can inspect the signature of the function it calls:

```json
[ { "type": "signature",   "package": "dplyr",   "function": "lead" } ]
```

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **signature** (6 ms)\
&nbsp;&nbsp;&nbsp;╰ **dplyr**::**lead** v1.2.1\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ **lead**(_x_, _n_ = _1L_, _default_ = _NULL_, _order_by_ = _NULL_, ...)\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ exported  _can-throw_\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ _source_  R/lead-lag.R:74  [https://github.com/cran/dplyr/blob/1.2.1/R/lead-lag.R#L74](https://github.com/cran/dplyr/blob/1.2.1/R/lead-lag.R#L74)\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ _docs_    [rdrr.io](https://rdrr.io/cran/dplyr/man/lead-lag.html)  [man v1.2.1](https://github.com/cran/dplyr/blob/1.2.1/man/lead-lag.Rd)\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ _calls_ (6): -, <, abort, shift, check_number_whole, check_dots_empty0

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"signature":{".meta":{},"databases":[{"scope":"current","version":2,"date":"2026-07-19"},{"scope":"base","version":2,"date":"2026-07-19"},{"scope":"history","version":2,"date":"2026-07-19"}],"packageCount":23765,"sourceCount":3,"function":{"name":"lead","package":"dplyr","version":"1.2.1","exported":true,"properties":["exported","can-throw"],"parameters":[{"name":"x","props":2},{"name":"n","props":0,"default":"1L"},{"name":"default","props":0,"default":"NULL"},{"name":"order_by","props":0,"default":"NULL"},{"name":"...","props":2}],"callees":["-","<","abort","shift","check_number_whole","check_dots_empty0"],"file":"R/lead-lag.R","line":74,"sourceUrl":"https://github.com/cran/dplyr/blob/1.2.1/R/lead-lag.R#L74","docUrl":"https://rdrr.io/cran/dplyr/man/lead-lag.html","manUrl":"https://github.com/cran/dplyr/blob/1.2.1/man/lead-lag.Rd"}},".meta":{}}
```

</details>

</details>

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
click ShardStatus href "https://github.com/flowr-analysis/flowr/tree/main/src/project/sigdb/reader.ts#L193" "the on#45;demand load state of one shard of a #60;code#62;SigDatabaseSet#60;/code#62;"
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
class SignatureFunctionView{
    guards?#58; StatedGuards
    name#58; BrandedIdentifier
    package#58; BrandedNamespace
    version?#58; string
    exported#58; boolean
    properties#58; string#91;#93;
    parameters#58; SignatureParameterView#91;#93;
    callees#58; BrandedIdentifier#91;#93;
    file?#58; string
    line?#58; number
    sourceUrl?#58; string
    docUrl?#58; string
    manUrl?#58; string
    s3generic?#58; boolean
    s3methods?#58; BrandedIdentifier#91;#93;
    s3method?#58; #123; generic#58; BrandedIdentifier, class#58; string, package#58; Bra...
    s4group?#58; #123; group#58; BrandedIdentifier, viaGroup?#58; boolean, members?#58;...
    callGraph?#58; string
    flowr?#58; SignatureFlowrView
    flowrOnly?#58; boolean
}
click SignatureFunctionView href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/signature-query/signature-query-format.ts#L76" "the detailed view of a single function within a package"
class SignatureMatchView{
    package#58; BrandedNamespace
    name#58; BrandedIdentifier
    exported#58; boolean
    version?#58; string
    file?#58; string
    line?#58; number
    sourceUrl?#58; string
    docUrl?#58; string
    manUrl?#58; string
    parameters?#58; BrandedIdentifier#91;#93;
    matchedParameters?#58; BrandedIdentifier#91;#93;
    flowrOnly?#58; boolean
}
click SignatureMatchView href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/signature-query/signature-query-format.ts#L184" "a compact hit from a wildcard function search"
class SignaturePackageMatch{
    name#58; BrandedNamespace
    base#58; boolean
    cran#58; boolean
    latest?#58; string
    versions?#58; string#91;#93;
    cranPage?#58; string
}
click SignaturePackageMatch href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/signature-query/signature-query-format.ts#L209" "a hit from a wildcard package search"
class SignatureDependencyView{
    type#58; string
    name#58; BrandedNamespace
    constraint?#58; string
}
click SignatureDependencyView href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/signature-query/signature-query-format.ts#L145" "one declared dependency of a package"
class StatedGuards{
    required?#58; BrandedIdentifier#91;#93;
    formals?#58; Readonly#60;Record#60;BrandedIdentifier, FormalClaim#62;#62;
    origin?#58; GuardOrigin
    because?#58; GuardReason#91;#93;
    methodOf?#58; #123; generic#58; string, class#58; string #125;
    dispatches?#58; BrandedIdentifier
    methods?#58; string#91;#93;
    calls?#58; string#91;#93;
}
click StatedGuards href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/fn/guards/built-in-guards.ts#L42" "What is known about a function without a program to read it from#58; #60;code#62;FunctionGuards#60;/code#62; without the clauses, which point at code."
class SignatureParameterView{
    name#58; BrandedIdentifier
    props#58; ArgProps
    default?#58; string
}
click SignatureParameterView href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/signature-query/signature-query-format.ts#L68" "one parameter of a function signature"
SignatureQueryResult --> SignatureDatabaseView : databases
SignatureQueryResult --> ShardStatus : shards?
SignatureQueryResult --> SignaturePackageView : package?
SignatureQueryResult --> SignatureFunctionView : function?
SignatureQueryResult --> SignatureMatchView : matches?
SignatureQueryResult --> SignaturePackageMatch : packages?
SignaturePackageView --> SignatureDependencyView : dependencies
SignaturePackageView --> SignatureFunctionView : functions
SignatureFunctionView --> StatedGuards : guards?
SignatureFunctionView --> SignatureParameterView : parameters
```

<details><summary style="color:gray">What the fields mean</summary>

| Type | Field | Meaning |
|---|---|---|
| `SignatureQueryResult` | `shards?` | per-shard load state of the sharded sources (which shards this session has opened and unpacked); summary only |
| `SignatureQueryResult` | `builtInCount?` | how many names flowR's own built-in configuration states, which every lookup falls back to when no loaded database records the name (so this stays non-zero even with no database mounted at all); summary only |
| `SignatureQueryResult` | `package?` | set when a single package was requested and found |
| `SignatureQueryResult` | `function?` | set when a single function was requested and found |
| `SignatureQueryResult` | `matches?` | function hits from a wildcard search |
| `SignatureQueryResult` | `searched?` | how many functions the search examined against the filters (only interesting when it exceeds the hit count) |
| `SignatureQueryResult` | `latestOnly?` | whether the search covered only the latest version of each package, so historical releases were skipped |
| `SignatureQueryResult` | `packages?` | package hits from a wildcard package search (no function given) |
| `SignatureQueryResult` | `truncated?` | whether the match list was capped |
| `SignatureQueryResult` | `message?` | a not-found / disabled note, with optional near-match suggestions |
| `SignatureQueryResult` | `builtInSuggestions?` | near-match suggestions that only flowR's built-in configuration states, kept apart from <code>suggestions</code> so a name the database records is never confused with one it does not |
| `ShardStatus` | `id` | the shard id, e.g. `current-top` (its `base`/`current`/`history` prefix is the scope it belongs to) |
| `ShardStatus` | `compressed` | whether the shard ships only as a compressed `.br`/`.zst` bundle (so it must be unpacked to be read) |
| `ShardStatus` | `accessed` | whether this session has opened (mounted) the shard |
| `ShardStatus` | `unpacked` | whether the shard's decompressed cache exists on disk (unpacked, this session or an earlier one) |
| `SignaturePackageView` | `resolved?` | the version the analyzer resolved the package to, if it differs from <code>version</code> |
| `SignaturePackageView` | `cranUrl?` | the CRAN source tarball url, when known |
| `SignaturePackageView` | `cranPage?` | the CRAN package landing page (`cran.r-project.org/package=<pkg>`), for CRAN packages |
| `SignaturePackageView` | `repoUrl?` | the package's read-only CRAN GitHub mirror (`github.com/cran/<pkg>`), for CRAN packages |
| `SignaturePackageView` | `coreVersions?` | for a base package: the R releases it was part of core, ascending |
| `SignaturePackageView` | `attaches?` | The packages that end up on the search path together with this one, its `Depends` and a meta-package's core set, and theirs in turn, so that <code>exportsTotal</code> is not mistaken for everything `library(<name>)` brings into scope. Only what the database states; the analysis itself answers with `Dataflow.library.attaches`. |
| `SignatureFunctionView` | `guards?` | what a call of this function of R has to fulfill, see <code>FunctionSemantics.builtInGuards</code> |
| `SignatureFunctionView` | `sourceUrl?` | deep link to the definition on the read-only GitHub mirror of the sources (CRAN, or R's own for a base package) |
| `SignatureFunctionView` | `docUrl?` | best-effort documentation link (R's own manual for base R, rdrr.io for CRAN), when the name maps to a documentable topic |
| `SignatureFunctionView` | `manUrl?` | link to the `.Rd` help source *at the queried version*, which <code>docUrl</code> cannot offer (it serves the current release alone) |
| `SignatureFunctionView` | `s3generic?` | whether the function looks like an S3 generic (has `<generic>.<class>` dispatch targets in the same package) |
| `SignatureFunctionView` | `s3methods?` | the `<generic>.<class>` dispatch targets found in the same package |
| `SignatureFunctionView` | `s3method?` | when the function is an S3 method, the generic it dispatches for (`print.rema` is `print` in `base`, class `rema`); lazily computed |
| `SignatureFunctionView` | `s4group?` | The S4 group generic the name belongs to (`sin` is in `Math`, `+` in `Arith`). `viaGroup` says the view was answered by the package's entry for the group rather than by one for the name itself: a `setMethod('Math', 'cls', ...)` answers every member of the group at once, and that is what a `sin(x)` call on such a class dispatches to. A member is often documented only under its `sin,cls-method` Rd alias, which is why such a name can carry `no-doc` and still have a help page. `members` lists every name the group entry answers for, present whenever the entry found is the group itself, with `Ops` flattened to its operators (see <code>groupGenericMembers</code> ). |
| `SignatureFunctionView` | `callGraph?` | a mermaid.live link visualizing the transitive call graph from this function (only when requested with `--cg`) |
| `SignatureFunctionView` | `flowr?` | what flowR itself states about the function, from the built-in environment of the analysis |
| `SignatureFunctionView` | `flowrOnly?` | whether the whole view comes from flowR's built-in definition because the database has no entry: the primitives and operators (`+`, `[`, `if`) that appear in no package's sources, and anything a flowR configuration adds. |
| `SignatureMatchView` | `docUrl?` | best-effort documentation link, see <code>SignatureFunctionView.docUrl</code> |
| `SignatureMatchView` | `manUrl?` | link to the `.Rd` help source at the queried version, see <code>SignatureFunctionView.manUrl</code> |
| `SignatureMatchView` | `parameters?` | a preview of the function's parameters (the ones a parameter/required filter matched first), when such a filter is active |
| `SignatureMatchView` | `matchedParameters?` | the subset of <code>parameters</code> that the `--param` filter actually matched, so the renderer can highlight them |
| `SignatureMatchView` | `flowrOnly?` | whether the hit comes from flowR's built-in configuration instead of a signature database, which is what a search falls back to when no database records the name (see <code>SignatureFunctionView.flowrOnly</code> ). Such a hit states no version, location, or export status: flowR's configuration records none of those. |
| `SignaturePackageMatch` | `versions?` | the versions matching the version spec (present only for a versioned search) |
| `StatedGuards` | `required?` | see <code>FunctionGuards.required</code> |
| `StatedGuards` | `formals?` | see <code>FunctionGuards.formals</code> |
| `StatedGuards` | `origin?` | where they come from and which R they hold for, see <code>GuardOrigin</code> |
| `StatedGuards` | `because?` | why each part of <code>StatedGuards.requires</code> is in effect |
| `StatedGuards` | `methodOf?` | the S3 generic it is a method of, written `pkg::name`, and the class it is the method for |
| `StatedGuards` | `dispatches?` | for an S3 generic, the formal it dispatches on |
| `StatedGuards` | `methods?` | for an S3 generic, its methods, each written `pkg::name` |
| `StatedGuards` | `calls?` | every function the conditions call, written `pkg::name` where the package is known, the base packages R attaches on startup included, which the conditions leave out |
| `SignatureParameterView` | `props` | bitfield of <code>ArgProp</code> : what the database states about the parameter, `0` when it states nothing |

</details>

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

_Results (prettified and summarized):_

Query: **signature** (31 ms)\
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

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"signature":{".meta":{},"databases":[{"scope":"current","version":2,"date":"2026-07-19"},{"scope":"base","version":2,"date":"2026-07-19"},{"scope":"history","version":2,"date":"2026-07-19"}],"packageCount":23765,"sourceCount":3,"function":{"name":"sd","package":"stats","version":"4.5.3","exported":true,"properties":["exported"],"parameters":[{"name":"x","props":2},{"name":"na.rm","props":0,"default":"FALSE"}],"callees":["sqrt","is.vector","is.factor","as.double","var"],"guards":{"requires":"is.vector(x) || is.factor(x) || !is.function(x) && !is.environment(x) && !is.symbol(x) && !is.call(x) && !is.expression(x) || is.object(x)","calls":["base::is.vector","base::is.factor","base::!","base::is.function","base::is.environment","base::is.symbol","base::is.call","base::is.expression","base::is.object"],"required":["x"],"formals":{"x":{"unclassedTypes":["NULL","logical","integer","double","complex","character","raw","list","pairlist","expression","other"]}},"because":[{"requires":"is.vector(x) || is.factor(x) || !is.function(x) && !is.environment(x) && !is.symbol(x) && !is.call(x) && !is.expression(x) || is.object(x)","kind":"implicit","fails":"as.double(x)","formals":["x"],"message":"cannot coerce to vector","loc":{"fn":"stats::sd","line":2,"column":51}}],"origin":{"source":"base-table","r":"4.6.1","date":"2026-11-17","pkg":"stats","version":"4.6.1"}},"file":"R/sd.R","line":19,"sourceUrl":"https://github.com/wch/r-source/blob/R-4-5-branch/src/library/stats/R/sd.R#L19","docUrl":"https://stat.ethz.ch/R-manual/R-devel/library/stats/html/sd.html","manUrl":"https://github.com/wch/r-source/blob/R-4-5-branch/src/library/stats/man/sd.Rd","flowr":{"props":["pure"],"args":[{"name":"x","roles":["forced","value"]},{"name":"na.rm","roles":["forced","value"]}]}}},".meta":{}}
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

_Results (prettified and summarized):_

Query: **signature** (2 ms)\
&nbsp;&nbsp;&nbsp;╰ **23765** packages across 3 sources\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ **2909** names come from flowR's built-in configuration _(the [flowR built-in] fallback, answered even when no database records them)_\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ current v2_ (2026-07-19)_\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ base v2_ (2026-07-19)_\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ history v2_ (2026-07-19)_\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ _shards_: 5/5 accessed, 5/5 unpacked\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ _base_: base-current accessed, base-full accessed\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ _current_: current-top accessed, current-rest accessed\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ _history_: history-rest accessed

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"signature":{".meta":{},"databases":[{"scope":"current","version":2,"date":"2026-07-19"},{"scope":"base","version":2,"date":"2026-07-19"},{"scope":"history","version":2,"date":"2026-07-19"}],"packageCount":23765,"sourceCount":3,"shards":[{"id":"base-current","compressed":true,"accessed":true,"unpacked":true},{"id":"base-full","compressed":true,"accessed":true,"unpacked":true},{"id":"current-top","compressed":true,"accessed":true,"unpacked":true},{"id":"current-rest","compressed":true,"accessed":true,"unpacked":true},{"id":"history-rest","compressed":true,"accessed":true,"unpacked":true}],"builtInCount":2909},".meta":{}}
```

</details>

</details>

<details>

<summary style="color:gray">Implementation Details</summary>

The Signature Query is executed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/signature-query/signature-query-executor.ts#L910"><code><span title="Executes the signature query. With no package it summarizes the loaded databases. A glob in package/function or a multi-version version triggers a wildcard search (matching packages or functions). Otherwise a single exact package (optionally at an exact version) yields its full view, or the detailed function view.">executeSignatureQuery</span></code></a>.

</details>