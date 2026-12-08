_<span title="an overview of flowR's linter">Generated</span> from '[wiki-linter.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-linter.ts "src/documentation/wiki-linter.ts")' on 2026-12-08, 11:22:21 UTC (v2.17.21), do not edit directly._
<h2 id="notebook-cell-order">Notebook Cell Order&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Linter">overview</a>]</sup></h2>

<span title="This rule is used to detect bugs in the code. Everything that affects the semantics of the code, such as incorrect function calls, wrong arguments, etc. is to be considered a bug. Otherwise, it may be a smell or a style issue."><a href='https://github.com/flowr-analysis/flowr/wiki/Linter#bug'>![bug](https://img.shields.io/badge/bug-red) </a></span> <span title="This rule may provide quickfixes to automatically fix the issues it detects."><a href='https://github.com/flowr-analysis/flowr/wiki/Linter#quickfix'>![quickfix](https://img.shields.io/badge/quickfix-brightgreen) </a></span> <span title="This rule is used to detect issues that are related to the reproducibility of the code. For example, missing or incorrect random seeds, or missing data."><a href='https://github.com/flowr-analysis/flowr/wiki/Linter#reproducibility'>![reproducibility](https://img.shields.io/badge/reproducibility-teal) </a></span>

This rule is a <code>best-effort</code> rule with version <span title="The version of the rule. A version lower than 1.0.0 is considered to denote an in-development or unstable rule. Version numbers should generally be increased according to the SemVer standard, with fixes to its behavior increasing the patch version, small behavior changes or default configuration changes increasing the minor version, and major behavior changes or non-backwards-compatible changes to its configuration object increasing the major version."><code>1.0.0</code></span>.
 
Finds notebook cells that read what only a cell further down provides, so the notebook fails or behaves differently when run top to bottom, and offers to move the providing cell up.\
_This linting rule is implemented in <a href="https://github.com/flowr-analysis/flowr/tree/main/src/linter/rules/notebook-cell-order.ts#L63">src/linter/rules/notebook-cell-order.ts</a>._

### Examples

```r
# %%
print(total)
# %%
total <- 1 + 2
```

The linting query can be used to run this rule on the above example:

```json
[ { "type": "linter",   "rules": [ { "name": "notebook-cell-order",     "config": {} } ] } ]
```

_Results (prettified and summarized):_

Query: **linter** (28 ms)\
&nbsp;&nbsp;&nbsp;╰ **Notebook Cell Order** (notebook-cell-order):\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ certain:\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ `total` at 2.7-11 (2 quick fix(es) available)

More examples are the test cases in [test/functionality/linter/lint-notebook-cell-order.test.ts](https://github.com/flowr-analysis/flowr/tree/main/test/functionality/linter/lint-notebook-cell-order.test.ts).