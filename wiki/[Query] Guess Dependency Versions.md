_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-12-08, 11:22:21 UTC (v2.17.21), do not edit directly._
<h2 id="Guess Dependency Versions Query">Guess Dependency Versions Query&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Query-API">overview</a>]</sup></h2>

Guesses the version range each dependency must have, from declared constraints and actual code usage.\
_This query is requested with the type `guess-dep-versions`._\
Run in the REPL: `:query @guess-dep-versions [<pkg> ...] [(clean | <=YYYY.MM.DD)] [--date YYYY.MM.DD] [--max <n>] [--iterations <n>] [--disabled <letters>] [--explode [--oldest] [--limit <n>] [--prefer <pkg>=<ver>]] <code | file://path>`

A script rarely says which version of a package it needs, but it shows you. If it passes an argument that a function only
gained in some release, it cannot run on anything older. This query turns that observation into a concrete version range per dependency.

It combines two sources of evidence:

1. what the project **declares**: a `DESCRIPTION` range, an `rproject.toml` entry, a lockfile pin, and everything these imply transitively, and
2. what the code **does**: which package functions it calls and with which arguments, matched against the [signature database](https://github.com/flowr-analysis/flowr/wiki/Signature-Database).

Every resulting bound carries its provenance, so the answer explains itself: each entry lists the `evidence` that produced it,
naming the function, the parameter, and the bound it implies.

Two things can raise a lower bound: calling a function that did not exist yet, or passing an argument that the
function only gained later. Consider a script calling `dplyr::across`:

```r
library(dplyr)
mutate(mtcars, across(everything(), round))
```

`across` was only introduced in dplyr 1.0.0, so the script cannot run on anything older. The result names the function
that produced the bound:

```json
[ { "type": "guess-dep-versions" } ]
```

(This can be shortened to `@guess-dep-versions` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **guess-dep-versions** (561 ms)\
&nbsp;&nbsp;&nbsp;╰ R _4.5.3_ _(config)_\
&nbsp;&nbsp;&nbsp;_evidence_: d declared  t transitive  s signature  D date  b base-r  # available  i indirect\
&nbsp;&nbsp;&nbsp;▶ **sample** _(newest)_: base@4.5.3, tidyselect@1.2.1 (works with all newest versions)\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_runnable combinations_: **0** _(0.0%)_\
&nbsp;&nbsp;&nbsp;**━ base** _[base]_  **>=0.62.1 <=4.5.3**  _(136/136 versions, db 0.62.1 - 4.5.3)_\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;b <=4.5.3 bounded by R 4.5.3\
&nbsp;&nbsp;&nbsp;**━ dplyr**  *****  _(0/47 versions, db 0.1 - 1.2.1)_\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;s >=1.0.0 [across](https://rdrr.io/cran/dplyr/man/across.html) (new, at 2:16)\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;s >=0.5.0 <=0.7.4 [everything](https://rdrr.io/cran/dplyr/man/everything.html) (new, at 2:23)\
&nbsp;&nbsp;&nbsp;**━ tidyselect** [orphan: attach library(tidyselect) for everything]  **>=1.2.0 <=1.2.1**  _(2/13 versions, db 0.1.1 - 1.2.1)_\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;! everything() at 2:23 resolves to no definition _(most downloaded of 3)_\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_or instead_: poorman >=0.1.10 <=0.2.7, rfoaas >=0.0.4 <=2.3.3\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;t >=1.2.0 required by dplyr 1.2.1

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"guess-dep-versions":{".meta":{},"dependencies":[{"package":"base","base":true,"declaredConstraints":[],"range":">=0.62.1 <=4.5.3","minVersion":"0.62.1","maxVersion":"4.5.3","candidateCount":136,"totalVersions":136,"constrained":false,"candidates":["0.62.1","0.62.2","0.62.3","0.62.4","0.63.1","0.63.2","0.63.3","0.64.0","0.64.1","0.64.2","0.65.0","0.65.1","0.90.0","0.90.1","0.99.0","0.99.0a"],"truncated":true,"evidence":[{"source":"available","origin":"signature database","detail":"data available from 0.62.1","bound":">=0.62.1"},{"source":"available","origin":"signature database","detail":"data available up to 4.5.3","bound":"<=4.5.3"},{"source":"base-r","origin":"R 4.5.3","detail":"base package bounded by R 4.5.3","bound":"<=4.5.3"}],"used":true},{"package":"dplyr","base":false,"declaredConstraints":[],"range":"*","candidateCount":0,"totalVersions":47,"evidence":[{"source":"available","origin":"signature database","detail":"data available from 0.1","bound":">=0.1"},{"source":"available","origin":"signature database","detail":"data available up to 1.2.1","bound":"<=1.2.1"},{"source":"signature","origin":"dplyr::everything","detail":"dplyr::everything exists only from 0.5.0","bound":">=0.5.0","function":"dplyr::everything","at":9,"location":"2:23"},{"source":"signature","origin":"dplyr::everything","detail":"dplyr::everything removed after 0.7.4","bound":"<=0.7.4","function":"dplyr::everything","at":9,"location":"2:23"},{"source":"signature","origin":"dplyr::across","detail":"dplyr::across exists only from 1.0.0","bound":">=1.0.0","function":"dplyr::across","at":13,"location":"2:16"}],"used":true},{"package":"tidyselect","base":false,"declaredConstraints":[],"range":">=1.2.0 <=1.2.1","minVersion":"1.2.0","maxVersion":"1.2.1","candidateCount":2,"totalVersions":13,"candidates":["1.2.0","1.2.1"],"evidence":[{"source":"available","origin":"signature database","detail":"data available from 0.1.1","bound":">=0.1.1"},{"source":"available","origin":"signature database","detail":"data available up to 1.2.1","bound":"<=1.2.1"},{"source":"transitive","origin":"dplyr 1.2.1","detail":"dplyr 1.2.1 requires tidyselect >= 1.2.0","bound":">= 1.2.0"}],"orphan":true,"orphanFunctions":["everything"],"orphanEvidence":[{"function":"everything","location":"2:23","reason":"most downloaded","exporters":3}],"orphanAlternatives":[{"package":"poorman","range":">=0.1.10 <=0.2.7","minVersion":"0.1.10","maxVersion":"0.2.7","candidateCount":10,"totalVersions":11},{"package":"rfoaas","range":">=0.0.4 <=2.3.3","minVersion":"0.0.4","maxVersion":"2.3.3","candidateCount":16,"totalVersions":16}],"used":true}],"rVersion":"4.5.3","rVersionOrigin":"config","versionSelection":"newest","runnableCombinations":0,"possibleCombinations":611},".meta":{}}
```

</details>

</details>

Each entry of `dependencies` describes one package, with the `range` guessed and the `evidence` behind it.
The options narrow the guess, for example to some `packages` or to the releases available at a `date`, and `explode` additionally lists concrete
version _combinations_ in `assignments`. As packages constrain each other, the guess is iterated until it settles (at most `maxIterations` times).

Packages can also be tied to one shared version (the base/R packages always are), and <a href="https://github.com/flowr-analysis/flowr/wiki/Interface#configuring-flowr" title="Configuration Option (array): Groups of packages that must resolve to the same version; version guessing intersects each group so its members stay mutually compatible (default [])."><code>solver.versionManagement.linkedVersionGroups</code></a>
declares further groups. Such a package reports its partners in `linkedWith`, because its range is then no longer independent of theirs.

What one dependency requires of another (`transitive` evidence) is read from *every* version of it still in play:

* all of them require it: the guess is narrowed, by the weakest of their bounds,
* only some do: the evidence carries `partial: true` and never narrows, as another version avoids it.

A partial requirement still ties the two together. `A 0.2.5` needing `B 0.2.1` and `A 0.3.0` needing `B 0.3.2`
shrinks neither range, yet the versions are not free. Each package lists its `coupledWith` partners, and
`runnableCombinations` counts the tuples those couplings admit, against the plain product `possibleCombinations`
and, where the project declares constraints, against `declaredCombinations` (what those alone leave, so the share
says how much the guess added).

> [!NOTE]
> This query needs the [signature database](https://github.com/flowr-analysis/flowr/wiki/Signature-Database), and specifically a database carrying the _history_ of a package,
> since bounding a version means comparing releases. Without one it returns no guesses and says so in its `message`.
> See the [Signature Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Signature) to inspect the signatures the guess is drawn from.

<h3 id="Options">Options</h3>

Besides its `type`, the query takes:

| Option | Type | Required | Description |
|---|---|---|---|
| `packages` | string[] | no | Restrict the guess to these packages; omit to guess for every declared and used dependency. |
| `date` | string | no | Only consider versions released on or before this day, written YYYY.MM.DD (also YYYY or YYYY.MM). |
| `maxCandidates` | number | no | Cap the number of candidate versions listed per dependency. |
| `maxIterations` | number | no | Bound both fixpoint loops (mutual transitive refinement and arc consistency). |
| `clean` | boolean | no | Ignore the project declared constraints (DESCRIPTION/lockfile/transitive); guess purely from code usage and the date/R bounds. |
| `disabled` | ("declared" \| "transitive" \| "signature" \| "date" \| "base-r" \| "available" \| "indirect")[] | no | Exclude these evidence sources from consideration entirely (repl: --disabled followed by their one-letter codes, e.g. --disabled ds for declared+signature). |
| `explode` | object | no | Also explode the guessed space into concrete per-dependency version assignments. |

<h3 id="Result">Result</h3>

The query answers with <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/guess-dep-versions-query/guess-dep-versions-query-format.ts#L508"><code>GuessDepVersionsQueryResult</code></a>, made up of the types below (click one to see its definition):

```mermaid
classDiagram
direction LR
class GuessDepVersionsQueryResult{
    dependencies#58; GuessedDependency#91;#93;
    dateCutoff?#58; string
    rVersion?#58; string
    rVersionOrigin?#58; RVersionOrigin
    versionSelection?#58; VersionSelection
    runnableCombinations?#58; number
    possibleCombinations?#58; number
    declaredCombinations?#58; number
    linkedGroups?#58; (string#91;#93;)#91;#93;
    assignments?#58; VersionAssignmentView#91;#93;
    message?#58; string
}
click GuessDepVersionsQueryResult href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/guess-dep-versions-query/guess-dep-versions-query-format.ts#L508" ""
class GuessedDependency{
    package#58; string
    base#58; boolean
    declaredConstraints#58; string#91;#93;
    range#58; string
    minVersion?#58; VersionString
    maxVersion?#58; VersionString
    candidateCount#58; number
    totalVersions?#58; number
    candidates?#58; VersionString#91;#93;
    truncated?#58; boolean
    evidence#58; GuessVersionEvidence#91;#93;
    unsatisfiable?#58; boolean
    linkedWith?#58; BrandedNamespace#91;#93;
    coupledWith?#58; string#91;#93;
    used?#58; boolean
    known?#58; boolean
    constrained?#58; boolean
    orphan?#58; boolean
    orphanFunctions?#58; BrandedIdentifier#91;#93;
    orphanEvidence?#58; OrphanEvidenceView#91;#93;
    orphanAlternatives?#58; OrphanAlternativeView#91;#93;
}
click GuessedDependency href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/guess-dep-versions-query/guess-dep-versions-query-format.ts#L440" "the guessed version range of one dependency"
class VersionAssignmentView{
    versions#58; Readonly#60;Record#60;string, VersionString#62;#62;
    unverified?#58; string#91;#93;
}
click VersionAssignmentView href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/guess-dep-versions-query/guess-dep-versions-query-format.ts#L395" "one concrete version choice per resolvable dependency (#96;package #45;#62; version#96;)"
class VersionString{
    = string
}
click VersionString href "https://github.com/flowr-analysis/flowr/tree/main/src/util/r-version.ts#L87" "A version written as its source string (e.g. #96;1.5#45;8#96;, #96;4.3.0#96;), as it appears in a #96;DESCRIPTION#96;, the signature database, or a bound. Distinct from a parsed #60;code#62;RVersion#60;/code#62; #58; use #60;code#62;RVersion.parse#60;/code#62; / #60;code#62;RVersion.compare#60;/code#62; to order these. An alias for #96;string#96; that documents intent #45;#45; prefer it over a bare #96;string#96; for version values."
class GuessVersionEvidence{
    location?#58; string
}
click GuessVersionEvidence href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/guess-dep-versions-query/guess-dep-versions-query-format.ts#L411" "The resolver#39;s #60;code#62;DerivedConstraint#60;/code#62; with its #60;code#62;call site#60;/code#62; resolved to a readable location, so the evidence answers not only #34;it must be #96;#62;= 4.2.0#96; because it calls #96;filter(.by=)#96;#34; but also where."
class OrphanEvidenceView{
    function#58; string
    location?#58; string
    reason#58; OrphanReason
    exporters#58; number
}
click OrphanEvidenceView href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/guess-dep-versions-query/guess-dep-versions-query-format.ts#L417" "why a package is reported as an orphan#58; the call that would be undefined without it, and how it was picked"
class OrphanAlternativeView{
    package#58; string
    range#58; string
    minVersion?#58; string
    maxVersion?#58; string
    candidateCount#58; number
    totalVersions#58; number
}
click OrphanAlternativeView href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/guess-dep-versions-query/guess-dep-versions-query-format.ts#L429" "one package an orphan call could have meant instead, with the versions of it that fit those calls"
class OrphanReason{
    = #39;builtin#39; | #39;sole exporter#39; | #39;most downloaded#39;
}
click OrphanReason href "https://github.com/flowr-analysis/flowr/tree/main/src/project/dependency-version-space.ts#L352" "why one orphan call was attributed to its package, given that several may export the name"
GuessDepVersionsQueryResult --> GuessedDependency : dependencies
GuessDepVersionsQueryResult --> VersionAssignmentView : assignments?
GuessedDependency --> VersionString : minVersion?
GuessedDependency --> VersionString : maxVersion?
GuessedDependency --> VersionString : candidates?
GuessedDependency --> GuessVersionEvidence : evidence
GuessedDependency --> OrphanEvidenceView : orphanEvidence?
GuessedDependency --> OrphanAlternativeView : orphanAlternatives?
VersionAssignmentView --> VersionString : versions
OrphanEvidenceView --> OrphanReason : reason
```

<details><summary style="color:gray">What the fields mean</summary>

| Type | Field | Meaning |
|---|---|---|
| `GuessDepVersionsQueryResult` | `dateCutoff?` | the effective date cutoff that was applied (ISO `YYYY-MM-DD`), if any |
| `GuessDepVersionsQueryResult` | `rVersion?` | the R version the guess assumed when bounding base-R packages, if known |
| `GuessDepVersionsQueryResult` | `rVersionOrigin?` | Where <code>rVersion</code> comes from. An `engine` version is the R installation running the analysis, which bounds the guess without saying anything about the analyzed code, unlike a `config` pin or project `metadata`. |
| `GuessDepVersionsQueryResult` | `versionSelection?` | the configured version-selection policy the sample illustrates (newest by default; see `solver.sigdb.versionSelection`) |
| `GuessDepVersionsQueryResult` | `runnableCombinations?` | version tuples that satisfy every interdependency (the base/R hub counted against each dependency) |
| `GuessDepVersionsQueryResult` | `possibleCombinations?` | the whole version space those tuples are drawn from (product of each counted factor's total versions) |
| `GuessDepVersionsQueryResult` | `declaredCombinations?` | The tuples the *declared* constraints alone leave, i.e. what the project already pins down before code usage and interdependencies are taken into account. Set only when something is declared and the `declared` source is active, so `runnableCombinations` relative to it says how much the guess added. |
| `GuessDepVersionsQueryResult` | `linkedGroups?` | groups of packages interlinked to one shared version (the base/R group plus any configured groups), so their versions are not independent |
| `GuessDepVersionsQueryResult` | `assignments?` | concrete version assignments, present when <code>GuessDepVersionsQuery.explode</code> was requested (most-preferred first) |
| `GuessDepVersionsQueryResult` | `message?` | a note, e.g. when the signature database is unavailable |
| `GuessedDependency` | `base` | whether this is an R-core / base package (then its version *is* the R version) |
| `GuessedDependency` | `declaredConstraints` | the raw version constraints declared for the package (`>= 1.0.0`, a lockfile pin, ...) |
| `GuessedDependency` | `range` | the resulting range, e.g. `>=1.0.0 <=1.1.4`, an exact `1.1.4`, or `*` when nothing constrains it |
| `GuessedDependency` | `candidateCount` | how many candidate versions survived every constraint |
| `GuessedDependency` | `totalVersions?` | how many versions the database carries in total for the package (the history the candidates are drawn from) |
| `GuessedDependency` | `candidates?` | the surviving candidate versions, ascending (capped, see <code>GuessDepVersionsQuery.maxCandidates</code> ) |
| `GuessedDependency` | `truncated?` | whether the listed <code>candidates</code> were capped |
| `GuessedDependency` | `unsatisfiable?` | set when the constraints contradict each other so that no version can satisfy them all |
| `GuessedDependency` | `linkedWith?` | the other packages this one shares a version with, so its range is not independent of theirs |
| `GuessedDependency` | `coupledWith?` | The other packages whose version requirements this one's version choice interacts with, so the two cannot be picked independently (`A 0.2.5` requiring `B == 0.2.1` while `A 0.3.0` requires `B == 0.3.2`). A partner marked `(partial)` only requires (or is required by) this package in some of their versions. |
| `GuessedDependency` | `used?` | Whether the analyzed code actually uses this package (a declared-but-never-used dependency is unconstrained): either a direct call, or the project's own NAMESPACE registering an S3 method for a class this package OWNS (see `PackageSignatureSource.classOwner`), e.g. tseries's `S3method("as.irts","zoo")` marks `zoo` used with no direct `zoo::`/`library(zoo)` call. |
| `GuessedDependency` | `known?` | Set to `false` when the signature database has no record of the package at all (e.g. a Bioconductor package), distinguishing it from one the database carries but cannot constrain. Such a package has no `minVersion`/`maxVersion` and never appears in <code>GuessDepVersionsQueryResult.assignments</code> , so a consumer should resolve it by other means. |
| `GuessedDependency` | `constrained?` | Set to `false` when nothing narrowed the package: every version the database holds survives, so the range merely restates what is available. Its <code>minVersion</code> / <code>maxVersion</code> then say nothing about the code (an era read off the minimum would be the database's oldest release, not the script's), which a range that happens to end at the newest version does not reveal on its own. |
| `GuessedDependency` | `orphan?` | Set when this package was inferred purely from *orphan* calls: bare calls (`ggplot()`) that flowR could not resolve and that no loaded package defines, but whose name is exported by exactly this one package in the signature database. The symbol would be undefined were the package not loaded, so a downstream handler may attach `library(package)`. See <code>orphanFunctions</code> for the calls that implicated it. |
| `GuessedDependency` | `orphanFunctions?` | the undefined orphan function names that inferred this package (only set when <code>orphan</code> ), e.g. `['ggplot']` |
| `GuessedDependency` | `orphanEvidence?` | per <code>orphanFunctions</code> entry, where the undefined call is and why it was pinned on this package |
| `GuessedDependency` | `orphanAlternatives?` | The other packages that export the <code>orphanFunctions</code> , each with the versions of it that would fit the calls. Attributing an orphan is a guess: the most downloaded exporter wins, and these are the ones it beat, so whoever reads the result can pick another. Ordered as the guess ranked them, best first. |
| `VersionAssignmentView` | `unverified?` | see <code>VersionAssignment.unverified</code> : requirements on packages this assignment does not choose |
| `GuessVersionEvidence` | `location?` | the location of the call that carried the evidence, e.g. `12:3` or `helper.R:12:3` |
| `OrphanEvidenceView` | `function` | the undefined function that is called, e.g. `ggplot` |
| `OrphanEvidenceView` | `location?` | where it is called, e.g. `12:3` |
| `OrphanEvidenceView` | `reason` | why this package and not another exporter of the name |
| `OrphanEvidenceView` | `exporters` | how many packages export the name |
| `OrphanAlternativeView` | `range` | the version range of this package that would accept the orphan calls, in the notation <code>GuessedDependency.range</code> uses |

</details>

<details>

<summary style="color:gray">Implementation Details</summary>

The Guess Dependency Versions Query is executed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/guess-dep-versions-query/guess-dep-versions-query-format.ts#L187"><code><span title="Executes a guess-dep-versions query.">executeGuessDepVersionsQuery</span></code></a>.

</details>