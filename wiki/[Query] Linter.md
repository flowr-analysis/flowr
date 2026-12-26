_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-12-24, 18:31:43 UTC (v2.17.23), do not edit directly._
<h2 id="Linter Query">Linter Query&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Query-API">overview</a>]</sup></h2>

Lints a given R script for common issues.\
_This query is requested with the type `linter`._\
Run in the REPL: `:query @linter [rules:<r1>,<r2>,...] [tags:<t1>,...] [format:<fmt>] <code | file://path>`

This query runs the rules of flowR's [linter](https://github.com/flowr-analysis/flowr/wiki/Linter) on the code, which report issues like files read that do not exist,
unused definitions, or code that cannot run. The [Linter](https://github.com/flowr-analysis/flowr/wiki/Linter) page lists every rule with what it finds.
Without `rules` or `tags`, the query runs the rules active by default, minus those <a href="https://github.com/flowr-analysis/flowr/wiki/Interface#configuring-flowr" title="Configuration Option (array): Linting rule names excluded from the default rule set (a rule requested explicitly via a linter query still runs). They add to what the kind of project disables, an empty list replaces that. Usually set per project kind via specializeConfig."><code>linter.disabledRules</code></a> names.
A rule in `rules` may also come with a configuration, as `{ "name": ..., "config": ... }`.

The result's `results` holds one entry per rule run: its `results` (one per finding, each with the `certainty` of the finding,
its location `loc`, the ids involved, and, where the rule knows one, a `quickFix`) and its `.meta` data, or an `error` if the rule failed.
With `format`, `formatted` additionally holds the findings as text, as SARIF (for example for GitHub code scanning), or as GitHub annotations.

We welcome any feedback and suggestions for new rules on this (consider opening a [new issue](https://github.com/flowr-analysis/flowr/issues/new/choose)).
		
<h3 id="Options">Options</h3>

Besides its `type`, the query takes:

| Option | Type | Required | Description |
|---|---|---|---|
| `format` | "text" \| "sarif" \| "github" | no | Print the findings in a machine-readable format instead of the human-readable summary. |
| `rules` | ("deprecated-functions" \| "file-path-validity" \| "seeded-randomness" \| "absolute-file-paths" \| "unused-definitions" \| "naming-convention" \| "network-functions" \| "dataframe-access-validation" \| "dead-code" \| "useless-loop" \| "problematic-inputs" \| "stop-call" \| "roxygen-arguments" \| "software-has-license" \| "software-has-tests" \| "no-leaked-credentials" \| "undefined-symbol" \| "unused-import" \| "syntactically-valid" \| "unclosed-connection" \| "overwritten-file" \| "unescaped-arguments" \| "namespace-access" \| "class-string-comparison" \| "description-metadata" \| "documentation-mismatch" \| "non-ascii-code" \| "true-false-abbreviation" \| "bogus-return" \| "package-hooks" \| "global-environment-modification" \| "namespace-tampering" \| "s3-method-consistency" \| "foreign-function-calls" \| "dependency-declaration" \| "call-arguments" \| "package-structure" \| "compiled-code" \| "package-metafiles" \| "rd-files" \| "package-data" \| "package-runtime" \| "secret-exfiltration" \| "process-state-in-session" \| "code-clones" \| "call-contracts" \| "interactive-functions" \| "autoload-files" \| "notebook-cell-order" \| "project-entry-point" \| "package-version")[] | no | The rules to lint for. If unset, all rules will be included. |
| `tags` | ("bug" \| "deprecated" \| "documentation" \| "experimental" \| "performance" \| "robustness" \| "rver3" \| "rver4" \| "readability" \| "reproducibility" \| "security" \| "shiny" \| "smell" \| "style" \| "usability" \| "cmd-check" \| "quickfix")[] | no | Lint for every rule carrying one of these tags, e.g. cmd-check for the R CMD check rules. |

<h3 id="Result">Result</h3>

The query answers with <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/linter-query/linter-query-format.ts#L88"><code>LinterQueryResult</code></a>, made up of the types below (click one to see its definition):

```mermaid
classDiagram
direction LR
class LinterQueryResult{
    results#58; LintResultsByRule
    formatted?#58; string
}
click LinterQueryResult href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/linter-query/linter-query-format.ts#L88" ""
class LintResultsByRule{
    #91;L in LintingRuleNames#93;?#58; LintingResults#60;L#62;
}
click LintResultsByRule href "https://github.com/flowr-analysis/flowr/tree/main/src/linter/linter-output.ts#L14" "The linting results of every rule that ran, i.e. what a linter query returns."
class LintingResults{
    = LintingResultsSuccess#60;Name#62; | LintingResultsError
}
click LintingResults href "https://github.com/flowr-analysis/flowr/tree/main/src/linter/linter-format.ts#L168" "The results of executing a linting rule."
class LintingResultsSuccess{
    results#58; LintingRuleResult#60;Name#62;#91;#93;
    #39;.meta#39;#58; LintingRuleMetadata#60;Name#62; #38; #123; searchTimeMs#58; number; proce...
}
click LintingResultsSuccess href "https://github.com/flowr-analysis/flowr/tree/main/src/linter/linter-format.ts#L159" ""
LinterQueryResult --> LintResultsByRule : results
LintResultsByRule --> LintingResults : #91;L in LintingRuleNames#93;?
LintingResults --> LintingResultsSuccess
```

<h3 id="Examples">Examples</h3>

<h4 id="All_32_active_32_rules">All active rules</h4>

Without rules the query runs the rules active by default. Here the file path rule reports the missing file.

```r
read.csv("i_do_not_exist.csv")
```

```json
[ { "type": "linter" } ]
```

(This can be shortened to `@linter` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

 <details> <summary style="color:gray">Show Results</summary>

Query: **linter** (66 ms)\
&nbsp;&nbsp;&nbsp;╰ **File Path Validity** (file-path-validity):\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ certain:\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ Path `i_do_not_exist.csv` at 1.1-30\
&nbsp;&nbsp;&nbsp;╰ _+26 rules with no findings (:query* to see all)_

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

```json
{"linter":{"results":{"deprecated-functions":{"results":[],".meta":{"builtin":0,"sigdb":0}},"file-path-validity":{"results":[{"involvedId":3,"loc":[1,1,1,30],"filePath":"i_do_not_exist.csv","certainty":"certain"}],".meta":{"totalReads":1,"totalUnknown":0,"totalWritesBeforeAlways":0,"totalValid":0}},"seeded-randomness":{"results":[],".meta":{"consumerCalls":0,"callsWithFunctionProducers":0,"callsWithAssignmentProducers":0,"callsWithNonConstantProducers":0,"callsWithOtherBranchProducers":0}},"absolute-file-paths":{"results":[],".meta":{"totalConsidered":1,"totalUnknown":0}},"unused-definitions":{"results":[],".meta":{"totalConsidered":0}},"network-functions":{"results":[],".meta":{"totalCalls":0,"totalFunctionDefinitions":0}},"dataframe-access-validation":{"results":[],".meta":{"numOperations":0,"numAccesses":0,"totalAccessed":0}},"dead-code":{"results":[],".meta":{}},"useless-loop":{"results":[],".meta":{"numOfUselessLoops":0}},"problematic-inputs":{"results":[],".meta":{}},"stop-call":{"results":[],".meta":{"consideredNodes":0}},"roxygen-arguments":{"results":[],".meta":{}},"no-leaked-credentials":{"results":[],".meta":{"totalChecked":1}},"undefined-symbol":{"results":[],".meta":{"totalFunctionCalls":1,"totalVariableUses":0,"suppressed":{"installed":0,"loadedPackage":0,"enclosingScope":0,"nonStandardEval":0,"subscript":0,"unresolvedLibrary":0,"declaredGlobal":0,"notebookCell":0}}},"unused-import":{"results":[],".meta":{"totalConsidered":0,"totalUnresolved":0,"totalMultiPackage":0,"totalUnused":0}},"unclosed-connection":{"results":[],".meta":{"totalOpened":0,"totalClosed":0}},"overwritten-file":{"results":[],".meta":{"totalFiles":0}},"unescaped-arguments":{"results":[],".meta":{"totalCriticalArguments":0,"totalEscapedArguments":0}},"namespace-access":{"results":[],".meta":{"unresolved":0}},"secret-exfiltration":{"results":[],".meta":{"secretSinkCalls":0}},"process-state-in-session":{"results":[],".meta":{"sessionFunctions":0}},"call-contracts":{"results":[],".meta":{"checkedCalls":0}},"interactive-functions":{"results":[],".meta":{"totalCalls":0,"totalFunctionDefinitions":0}},"autoload-files":{"results":[],".meta":{}},"notebook-cell-order":{"results":[],".meta":{}},"project-entry-point":{"results":[],".meta":{}},"package-version":{"results":[],".meta":{}}},".meta":{}},".meta":{}}
```

</details>

</details>

<h4 id="Selected_32_rules">Selected rules</h4>

The `rules` option restricts the run to the named rules, here `unused-definitions`, which reports `y`.

```r
x <- 1
y <- 2
print(x)
```

```json
[ { "type": "linter",   "rules": [ "unused-definitions" ] } ]
```

 <details> <summary style="color:gray">Show Results</summary>

Query: **linter** (14 ms)\
&nbsp;&nbsp;&nbsp;╰ **Unused Definitions** (unused-definitions):\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ uncertain:\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ Definition of `y` at 2.1 (1 quick fix(es) available)

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

```json
{"linter":{"results":{"unused-definitions":{"results":[{"certainty":"uncertain","variableName":"y","involvedId":3,"loc":[2,1,2,1],"quickFix":[{"type":"remove","loc":[2,1,2,6],"description":"Remove unused definition of `y`"}]}],".meta":{"totalConsidered":2}}},".meta":{}},".meta":{}}
```

</details>

</details>

<details>

<summary style="color:gray">Implementation Details</summary>

The Linter Query is executed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/linter-query/linter-query-format.ts#L30"><code><span title="Executes the given linter queries using the provided analyzer. A query without an explicit rule list runs only the rules that are active by default.">executeLinterQuery</span></code></a>.

</details>