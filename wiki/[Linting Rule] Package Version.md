_<span title="an overview of flowR's linter">Generated</span> from '[wiki-linter.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-linter.ts "src/documentation/wiki-linter.ts")' on 2026-12-09, 12:30:54 UTC (v2.17.23), do not edit directly._
<h2 id="package-version">Package Version&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Linter">overview</a>]</sup></h2>

<span title="This rule is used to detect issues that do not directly affect the semantics of the code, but are still considered bad practice."><a href='https://github.com/flowr-analysis/flowr/wiki/Linter#smell'>![smell](https://img.shields.io/badge/smell-yellow) </a></span> <span title="This signals the use of deprecated functions or features."><a href='https://github.com/flowr-analysis/flowr/wiki/Linter#deprecated'>![deprecated](https://img.shields.io/badge/deprecated-teal) </a></span> <span title="This rule is used to detect issues that are related to the reproducibility of the code. For example, missing or incorrect random seeds, or missing data."><a href='https://github.com/flowr-analysis/flowr/wiki/Linter#reproducibility'>![reproducibility](https://img.shields.io/badge/reproducibility-teal) </a></span>

This rule is a <code>best-effort</code> rule with version <span title="The version of the rule. A version lower than 1.0.0 is considered to denote an in-development or unstable rule. Version numbers should generally be increased according to the SemVer standard, with fixes to its behavior increasing the patch version, small behavior changes or default configuration changes increasing the minor version, and major behavior changes or non-backwards-compatible changes to its configuration object increasing the major version."><code>1.0.0</code></span>.
 
Finds uses of package versions the configuration excludes, for packages loaded directly or as a dependency. A constraint may name functions, then only code using one of them is reported. Requires a signature database. The result is uncertain if the project does not declare which version it uses.\
_This linting rule is implemented in <a href="https://github.com/flowr-analysis/flowr/tree/main/src/linter/rules/package-version.ts#L58">src/linter/rules/package-version.ts</a>._

### Configuration

Linting rules can be configured by passing a configuration object to the linter query as shown in the example below.
The `package-version` rule accepts the following configuration options:

- <a href="https://github.com/flowr-analysis/flowr/tree/main/src/linter/rules/package-version.ts#L43"><code><span title="The package versions to report, either whenever the package is loaded or only when certain functions of it are used.">excludePackages</span></code></a>\
The package versions to report, either whenever the package is loaded or only when certain functions of it are used.

### Examples

```r
library(dplyr)
all_equal(first, second)
```

The linting query can be used to run this rule on the above example:

```json
[ { "type": "linter",   "rules": [ { "name": "package-version",     "config": { "excludePackages": [ { "name": "dplyr",        "relation": ">=",        "version": "1.1.0",        "functions": [ "all_equal" ] } ] } } ] } ]
```

_Results (prettified and summarized):_

Query: **linter** (11 ms)\
&nbsp;&nbsp;&nbsp;╰ **Package Version** (package-version):\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ uncertain:\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ `dplyr::all_equal` at 2.1-24

More examples are the test cases in [test/functionality/linter/lint-package-version.test.ts](https://github.com/flowr-analysis/flowr/tree/main/test/functionality/linter/lint-package-version.test.ts).