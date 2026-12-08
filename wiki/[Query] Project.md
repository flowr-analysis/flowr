_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-12-08, 11:22:21 UTC (v2.17.21), do not edit directly._
<h2 id="Project Query">Project Query&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Query-API">overview</a>]</sup></h2>

Returns information about the analyzed project\
_This query is requested with the type `project`._

This query summarizes the analyzed project: its name, version, authors, and licenses (read from a `DESCRIPTION` file if there is one),
what kind of project it is, and how many files of which [role](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Files) it has.

```json
[ { "type": "project" } ]
```

(This can be shortened to `@project` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

_Results (prettified and summarized):_

Query: **project** (2 ms)\
&nbsp;&nbsp;&nbsp;╰ Kind: unknown\
&nbsp;&nbsp;&nbsp;╰ Dataflow not performed (run `:df#`, then re-run this query, or pass "withDf": true)

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"project":{".meta":{},"files":[],"roleCounts":{"description":0,"namespace":0,"news":0,"vignette":0,"test":0,"install":0,"data":0,"documentation":0,"license":0,"virtual-env":0,"manifest":0,"startup":0,"environment":0,"source":0,"other":0},"kind":"unknown","dfaPerformed":false},".meta":{}}
```

</details>

<details> <summary style="color:gray">Original Code</summary>

```r
x + 1
```

</details>
	
<h3 id="Options">Options</h3>

Besides its `type`, the query takes:

| Option | Type | Required | Description |
|---|---|---|---|
| `withDf` | boolean | no | Whether to include Dataflow information in the result. (default: `false`) |
| `showFiles` | boolean | no | Whether to include the list of files in the result. (default: `false`) |

<h3 id="Result">Result</h3>

The query answers with <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/project-query/project-query-format.ts#L140"><code>ProjectQueryResult</code></a>, made up of the types below (click one to see its definition):

```mermaid
classDiagram
direction LR
class ProjectQueryResult{
    name?#58; string
    authors?#58; RAuthorInfo#91;#93;
    files#58; (string | #39;#60;inline#62;#39;)#91;#93;
    roleCounts?#58; Record#60;FileRole, number#62;
    roleFiles?#58; Record#60;FileRole, string#91;#93;#62;
    licenses?#58; RLicenseElementInfo#91;#93;
    encoding?#58; string
    version?#58; string
    rVersion?#58; string
    kind?#58; ProjectKind
    dependencies?#58; ProjectDependencyStats
    dfaPerformed#58; boolean
}
click ProjectQueryResult href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/project-query/project-query-format.ts#L140" ""
class RAuthorInfo{
    name#58; string#91;#93;
    email?#58; string
    roles#58; AuthorRole#91;#93;
    orcid?#58; string
    comment?#58; string#91;#93;
}
click RAuthorInfo href "https://github.com/flowr-analysis/flowr/tree/main/src/util/r-author.ts#L24" "Information about an author. See #60;code#62;parseRAuthorString#60;/code#62; for parsing R #96;Authors@R#96; strings, and #60;code#62;rAuthorInfoToReadable#60;/code#62; for printing them."
class RLicenseElementInfo{
    = RLicenseInfo | RLicenseExceptionInfo | RLicenseCombinatio...
}
click RLicenseElementInfo href "https://github.com/flowr-analysis/flowr/tree/main/src/util/r-license.ts#L32" "The structured representation of an R license element. This can be a license, an exception, a combination of licenses, or no license."
class ProjectDependencyStats{
    imports#58; number
    depends#58; number
    suggests#58; number
    linkingTo#58; number
    runtime#58; number
    base#58; number
    covered#58; number
    first#58; #123; name#58; BrandedNamespace, base#58; boolean, dbVersion?#58; stri...
    rVersion?#58; string
}
click ProjectDependencyStats href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/project-query/project-query-format.ts#L119" "Statistics on the project#39;s declared dependencies, cross#45;referenced with the signature database."
class RLicenseInfo{
    type#58; #39;license#39;
    license#58; string
    versionConstraint?#58; Range
}
click RLicenseInfo href "https://github.com/flowr-analysis/flowr/tree/main/src/util/r-license.ts#L6" ""
class RLicenseExceptionInfo{
    type#58; #39;exception#39;
    exception#58; string
}
click RLicenseExceptionInfo href "https://github.com/flowr-analysis/flowr/tree/main/src/util/r-license.ts#L12" ""
class RLicenseCombinationInfo{
    type#58; #39;combination#39;
    combination#58; #39;and#39; | #39;or#39; | #39;with#39;
    elements#58; #91;left#58; RLicenseElementInfo, right#58; RLicenseElementInfo#93;
}
click RLicenseCombinationInfo href "https://github.com/flowr-analysis/flowr/tree/main/src/util/r-license.ts#L17" ""
class NoLicenseInfo{
    type#58; #39;no#45;license#39;
}
click NoLicenseInfo href "https://github.com/flowr-analysis/flowr/tree/main/src/util/r-license.ts#L23" ""
ProjectQueryResult --> RAuthorInfo : authors?
ProjectQueryResult --> RLicenseElementInfo : licenses?
ProjectQueryResult --> ProjectDependencyStats : dependencies?
RLicenseElementInfo --> RLicenseInfo
RLicenseElementInfo --> RLicenseExceptionInfo
RLicenseElementInfo --> RLicenseCombinationInfo
RLicenseElementInfo --> NoLicenseInfo
RLicenseCombinationInfo --> RLicenseElementInfo : elements
```

<details><summary style="color:gray">What the fields mean</summary>

| Type | Field | Meaning |
|---|---|---|
| `ProjectQueryResult` | `name?` | The name of the project, if available. |
| `ProjectQueryResult` | `authors?` | The authors of the project. |
| `ProjectQueryResult` | `files` | The files considered part of the project. |
| `ProjectQueryResult` | `roleCounts?` | The counts of files by their role in the project. |
| `ProjectQueryResult` | `roleFiles?` | The lists of files by their role in the project. |
| `ProjectQueryResult` | `licenses?` | The licenses of the project. |
| `ProjectQueryResult` | `encoding?` | The encoding of the project files. |
| `ProjectQueryResult` | `version?` | The version of the project, if available. |
| `ProjectQueryResult` | `rVersion?` | The R version the project targets, e.g. the `r_version` of an `rproject.toml`. |
| `ProjectQueryResult` | `kind?` | The classified kind of the project (e.g. package, script, shiny app). |
| `ProjectQueryResult` | `dependencies?` | Statistics on the project's declared dependencies, if a `DESCRIPTION` file is available. |
| `ProjectQueryResult` | `dfaPerformed` | Determines whether dataflow analysis already happened. |
| `RAuthorInfo` | `name` | The name (components) of the author. |
| `RAuthorInfo` | `email?` | The email of the author, if available. |
| `RAuthorInfo` | `roles` | The roles of the author in the project. |
| `RAuthorInfo` | `orcid?` | The ORCID of the author, if available. |
| `RAuthorInfo` | `comment?` | Any additional comments about the author. |
| `ProjectDependencyStats` | `imports` | Number of packages in the `Imports` field. |
| `ProjectDependencyStats` | `depends` | Number of packages in the `Depends` field (excluding the `R` version pseudo-package). |
| `ProjectDependencyStats` | `suggests` | Number of packages in the `Suggests` field. |
| `ProjectDependencyStats` | `linkingTo` | Number of packages in the `LinkingTo` field. |
| `ProjectDependencyStats` | `runtime` | Number of unique runtime dependencies (`Imports`, `Depends`, and `LinkingTo` combined). |
| `ProjectDependencyStats` | `base` | How many of the runtime dependencies are base or recommended R packages. |
| `ProjectDependencyStats` | `covered` | How many of the non-base runtime dependencies are covered by the loaded signature database(s). |
| `ProjectDependencyStats` | `first` | The first few runtime dependencies with the version the signature database resolved them to, if any. |
| `ProjectDependencyStats` | `rVersion?` | The required R version derived from the `Depends` field, if declared. |

</details>

<h3 id="Examples">Examples</h3>

<h4 id="Summary_32_of_32_the_32_project">Summary of the project</h4>

Describes the analyzed project. With a `DESCRIPTION` file it is a package, and the answer holds its name, its version, and how many files have each role.

File `R/demo.R`:

```r
x <- 1
```

File `DESCRIPTION`:

```text
Package: demo
Version: 0.1.0
```

```json
[ { "type": "project" } ]
```

(This can be shortened to `@project` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **project** (1 ms)\
&nbsp;&nbsp;&nbsp;╰ Project Name: demo\
&nbsp;&nbsp;&nbsp;╰ Kind: package\
&nbsp;&nbsp;&nbsp;╰ Version: 0.1.0\
&nbsp;&nbsp;&nbsp;╰ File Role Counts:\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ description: 1\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ source:      1\
&nbsp;&nbsp;&nbsp;╰ Dataflow not performed (run `:df#`, then re-run this query, or pass "withDf": true)

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"project":{".meta":{},"name":"demo","files":[],"authors":[],"version":"0.1.0","roleCounts":{"description":1,"namespace":0,"news":0,"vignette":0,"test":0,"install":0,"data":0,"documentation":0,"license":0,"virtual-env":0,"manifest":0,"startup":0,"environment":0,"source":1,"other":0},"kind":"package","dfaPerformed":false},".meta":{}}
```

</details>

</details>

<h4 id="Listing_32_the_32_files">Listing the files</h4>

The `showFiles` option adds the files of the project to the answer, by role.

File `R/demo.R`:

```r
x <- 1
```

File `DESCRIPTION`:

```text
Package: demo
Version: 0.1.0
```

```json
[ { "type": "project",   "showFiles": true } ]
```

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **project** (0 ms)\
&nbsp;&nbsp;&nbsp;╰ Project Name: demo\
&nbsp;&nbsp;&nbsp;╰ Kind: package\
&nbsp;&nbsp;&nbsp;╰ Version: 0.1.0\
&nbsp;&nbsp;&nbsp;╰ File Role Counts:\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ description: 1 [DESCRIPTION]\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ source:      1 [demo.R]\
&nbsp;&nbsp;&nbsp;╰ Dataflow not performed (run `:df#`, then re-run this query, or pass "withDf": true)

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"project":{".meta":{},"name":"demo","files":[],"authors":[],"version":"0.1.0","roleFiles":{"description":["DESCRIPTION"],"namespace":[],"news":[],"vignette":[],"test":[],"install":[],"data":[],"documentation":[],"license":[],"virtual-env":[],"manifest":[],"startup":[],"environment":[],"source":["demo.R"],"other":[]},"kind":"package","dfaPerformed":false},".meta":{}}
```

</details>

</details>

<details>

<summary style="color:gray">Implementation Details</summary>

The Project Query is executed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/project-query/project-query-format.ts#L62"><code><span title="Executes the given project queries.">executeProjectQuery</span></code></a>.

</details>