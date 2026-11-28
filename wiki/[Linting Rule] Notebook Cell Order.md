_<span title="an overview of flowR's linter">Generated</span> from '[wiki-linter.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-linter.ts "src/documentation/wiki-linter.ts")' on 2026-11-27, 08:55:28 UTC (v2.17.13), do not edit directly._
<h2 id="notebook-cell-order">Notebook Cell Order&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Linter">overview</a>]</sup></h2>

<span title="This rule is used to detect bugs in the code. Everything that affects the semantics of the code, such as incorrect function calls, wrong arguments, etc. is to be considered a bug. Otherwise, it may be a smell or a style issue."><a href='https://github.com/flowr-analysis/flowr/wiki/Linter#bug'>![bug](https://img.shields.io/badge/bug-red) </a></span> <span title="This rule may provide quickfixes to automatically fix the issues it detects."><a href='https://github.com/flowr-analysis/flowr/wiki/Linter#quickfix'>![quickfix](https://img.shields.io/badge/quickfix-brightgreen) </a></span> <span title="This rule is used to detect issues that are related to the reproducibility of the code. For example, missing or incorrect random seeds, or missing data."><a href='https://github.com/flowr-analysis/flowr/wiki/Linter#reproducibility'>![reproducibility](https://img.shields.io/badge/reproducibility-teal) </a></span>

This rule is a <code>best-effort</code> rule.
 
Finds notebook cells that read what only a cell further down provides, so the notebook fails or behaves differently when run top to bottom, and offers to move the providing cell up. It also notes cells whose result depends on reruns: one that reads and rebinds a name (`x <- x + 1`) and one reading a name several cells bind anew.\
_This linting rule is implemented in <a href="https://github.com/flowr-analysis/flowr/tree/main/src/linter/rules/notebook-cell-order.ts#L43">src/linter/rules/notebook-cell-order.ts</a>._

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

Query: **linter** (9 ms)\
&nbsp;&nbsp;&nbsp;╰ **Notebook Cell Order** (notebook-cell-order):\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ certain:\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ `total` at 2.7-11 (1 quick fix(es) available)

More examples are the test cases in [test/functionality/linter/lint-notebook-cell-order.test.ts](https://github.com/flowr-analysis/flowr/tree/main/test/functionality/linter/lint-notebook-cell-order.test.ts).