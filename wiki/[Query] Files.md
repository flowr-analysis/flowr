_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-12-08, 11:22:21 UTC (v2.17.21), do not edit directly._
<h2 id="Files Query">Files Query&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Query-API">overview</a>]</sup></h2>

Returns the files matching the given criteria.\
_This query is requested with the type `files`._\
Run in the REPL: `:query @files [role:<r1>,<r2>,...] <code | file://path>`

This query lists the files of the analysis, for example the files of an R package, each with its `path`, its `roles`, and its `content`
(the parsed form where flowR understands the file, like the fields of a `DESCRIPTION`).
Use `roles` and `matchesPathRegex` to pick out files, for example only the tests. The roles a file can have:

<details><summary>File roles</summary>

| Role | Meaning |
|---|---|
| `description` | The `DESCRIPTION` file in R packages, this is the only currently supported special file. |
| `namespace` | The `NAMESPACE` file in R packages, currently not specially supported. |
| `news` | The `NEWS` file in R packages |
| `vignette` | Vignette files, e.g., R Markdown files in the `vignettes/` folder |
| `test` | Test source files, e.g., files in the `tests/` folder |
| `install` | Files below an `inst/` folder, which R installs verbatim into the package root (resources/scripts, e.g., `inst/REFERENCES.R`, `inst/CITATION`, `inst/extdata/...`). These are not part of the package namespace source, so tooling may want to treat them separately. |
| `data` | Data files: a `data/datalist`, a package's system data (`R/sysdata.rda`, or the `R/sysdata.rdx` of an installed package), and any other data file, which has no special support. |
| `documentation` | Manual pages (`man/*.Rd`) and an installed package's `help/AnIndex`, i.e. what documents a name. |
| `license` | Signals separate license files, but please note, that DESCRIPTION files may contain license info too |
| `virtual-env` | Files describing a project's virtual/pinned package environment, e.g., `renv.lock`, `rv.lock`, `uvr.lock` or rig's `rproj.lock`. |
| `manifest` | A project manifest that is no `DESCRIPTION`, e.g. the `rproject.toml` of an rv project, the `uvr.toml` of a uvr project or the `rproj.toml` of a rig project. |
| `startup` | R sources evaluated at startup, before any project code (`.Rprofile`, `Rprofile.site`). These commonly bootstrap a package manager, e.g. by sourcing `packrat/init.R` or `renv/activate.R`. |
| `environment` | Environment-variable definitions read at startup (`.Renviron`, `Renviron.site`). These are `KEY=value` files, not R source, so they are labeled but not parsed as R. |
| `source` | Catch-all for any file that provides usable R source code to incorporate into the analysis. Please note, that the loading order/inclusion and even potential relevance of these source files is determined by the loading order plugins (cf. <code>PluginType.LoadingOrder</code> ) in the <code>FlowrAnalyzerLoadingOrderContext</code> . |
| `other` | Other special files that are not specifically supported by flowR but may be interesting for some analyses. |

</details>

For a package with a `DESCRIPTION` and one script:

```json
[ { "type": "files" } ]
```

(This can be shortened to `@files` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

_Results (prettified and summarized):_

Query: **files**\
&nbsp;&nbsp;&nbsp;╰ Found 2 files\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ **DESCRIPTION** [role: description]:\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;"Package",\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;"example"\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;]\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;],\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;"Version",\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;... (truncated)\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ **R/main.R** string [role: source]:\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;"x <- 1"

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"files":{".meta":{},"files":[{"roles":["description"],"content":[["Package",["example"]],["Version",["0.1.0"]],["Title",["An Example"]],["License",["MIT"]]],"path":"DESCRIPTION"},{"roles":["source"],"content":"x <- 1","path":"R/main.R"}]},".meta":{}}
```

</details>

<h3 id="Options">Options</h3>

Besides its `type`, the query takes:

| Option | Type | Required | Description |
|---|---|---|---|
| `roles` | ("description" \| "namespace" \| "news" \| "vignette" \| "test" \| "install" \| "data" \| "documentation" \| "license" \| "virtual-env" \| "manifest" \| "startup" \| "environment" \| "source" \| "other")[] | no | Optional roles of the files to query. If not provided, all roles are considered. |
| `matchesPathRegex` | string | no | An optional regular expression to match the file paths against. |

<h3 id="Result">Result</h3>

The query answers with <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/files-query/files-query-format.ts#L60"><code>FilesQueryResult</code></a>, made up of the types below (click one to see its definition):

```mermaid
classDiagram
direction LR
class FilesQueryResult{
    files#58; FileQueryInfo#91;#93;
}
click FilesQueryResult href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/files-query/files-query-format.ts#L60" ""
class FileQueryInfo{
    roles?#58; FileRole#91;#93;
    path#58; string
    content#58; T
}
click FileQueryInfo href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/files-query/files-query-format.ts#L54" ""
FilesQueryResult --> FileQueryInfo : files
```

<h3 id="Examples">Examples</h3>

<h4 id="The_32_files_32_of_32_the_32_analysis">The files of the analysis</h4>

Without roles or a path, the answer lists every file of the project with its roles and content, here `analysis.R` and `DESCRIPTION`.

File `analysis.R`:

```r
x <- 1
```

File `DESCRIPTION`:

```text
Package: demo
Version: 0.1.0
```

```json
[ { "type": "files" } ]
```

(This can be shortened to `@files` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **files**\
&nbsp;&nbsp;&nbsp;╰ Found 2 files\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ **analysis.R** string [role: source]:\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;"x <- 1"\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ **DESCRIPTION** [role: description]:\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;"Package",\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;"demo"\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;]\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;],\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;"Version",\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;... (truncated)

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"files":{".meta":{},"files":[{"roles":["source"],"content":"x <- 1","path":"analysis.R"},{"roles":["description"],"content":[["Package",["demo"]],["Version",["0.1.0"]]],"path":"DESCRIPTION"}]},".meta":{}}
```

</details>

</details>

<h4 id="Files_32_by_32_path">Files by path</h4>

`matchesPathRegex` keeps the files whose path matches the regular expression, here only `analysis.R`.

File `analysis.R`:

```r
x <- 1
```

File `DESCRIPTION`:

```text
Package: demo
Version: 0.1.0
```

```json
[ { "type": "files",   "matchesPathRegex": "\\.R$" } ]
```

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **files**\
&nbsp;&nbsp;&nbsp;╰ Found 1 file\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ **analysis.R** string [role: source]:\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;"x <- 1"

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"files":{".meta":{},"files":[{"roles":["source"],"content":"x <- 1","path":"analysis.R"}]},".meta":{}}
```

</details>

</details>

<details>

<summary style="color:gray">Implementation Details</summary>

The Files Query is executed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/files-query/files-query-format.ts#L15"><code><span title="Executes the given files queries using the provided analyzer.">executeFileQuery</span></code></a>.

</details>