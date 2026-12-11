_<span title="an overview of flowR's linter">Generated</span> from '[wiki-linter.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-linter.ts "src/documentation/wiki-linter.ts")' on 2026-12-08, 11:22:21 UTC (v2.17.21), do not edit directly._
<h2 id="project-entry-point">Project Entry Point&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Linter">overview</a>]</sup></h2>

<span title="This rule is used to detect issues that do not directly affect the semantics of the code, but are still considered bad practice."><a href='https://github.com/flowr-analysis/flowr/wiki/Linter#smell'>![smell](https://img.shields.io/badge/smell-yellow) </a></span> <span title="This rule may provide quickfixes to automatically fix the issues it detects."><a href='https://github.com/flowr-analysis/flowr/wiki/Linter#quickfix'>![quickfix](https://img.shields.io/badge/quickfix-brightgreen) </a></span> <span title="This rule is used to detect issues that are related to the reproducibility of the code. For example, missing or incorrect random seeds, or missing data."><a href='https://github.com/flowr-analysis/flowr/wiki/Linter#reproducibility'>![reproducibility](https://img.shields.io/badge/reproducibility-teal) </a></span>

This rule is a <code>best-effort</code> rule with version <span title="The version of the rule. A version lower than 1.0.0 is considered to denote an in-development or unstable rule. Version numbers should generally be increased according to the SemVer standard, with fixes to its behavior increasing the patch version, small behavior changes or default configuration changes increasing the minor version, and major behavior changes or non-backwards-compatible changes to its configuration object increasing the major version."><code>1.0.0</code></span>.
 
Finds projects whose scripts read what other scripts define but that have no entry file (such as a main.R, a makefile, or _targets.R) that runs them in an order that works, and suggests a main.R that sources them in one.\
_This linting rule is implemented in <a href="https://github.com/flowr-analysis/flowr/tree/main/src/linter/rules/project-entry-point.ts#L34">src/linter/rules/project-entry-point.ts</a>._

### Examples

A project with the code `R/code.R`:

```r
print(total)
```

and the files

`R/setup.R`:

```r
total <- 1 + 2
```

The linting query can be used to run this rule on the above example:

```json
[ { "type": "linter",   "rules": [ { "name": "project-entry-point",     "config": {} } ] } ]
```

_Results (prettified and summarized):_

Query: **linter** (24 ms)\
&nbsp;&nbsp;&nbsp;╰ **Project Entry Point** (project-entry-point):\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ uncertain:\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ 2 files at [/pkg/R/code.R:1.7-11](file:///pkg/R/code.R:1:7) (1 quick fix(es) available)

More examples are the test cases in [test/functionality/linter/lint-project-entry-point.test.ts](https://github.com/flowr-analysis/flowr/tree/main/test/functionality/linter/lint-project-entry-point.test.ts).