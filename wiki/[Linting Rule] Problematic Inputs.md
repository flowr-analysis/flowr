_<span title="an overview of flowR's linter">Generated</span> from '[wiki-linter.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-linter.ts "src/documentation/wiki-linter.ts")' on 2026-12-04, 08:17:41 UTC (v2.17.20), do not edit directly._
<h2 id="problematic-inputs">Problematic Inputs&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Linter">overview</a>]</sup></h2>

<span title="This rule is used to detect issues that do not directly affect the semantics of the code, but are still considered bad practice."><a href='https://github.com/flowr-analysis/flowr/wiki/Linter#smell'>![smell](https://img.shields.io/badge/smell-yellow) </a></span> <span title="This rule is used to detect issues that are related to the performance of the code. For example, inefficient algorithms, unnecessary computations, or unoptimized data structures."><a href='https://github.com/flowr-analysis/flowr/wiki/Linter#performance'>![performance](https://img.shields.io/badge/performance-teal) </a></span> <span title="This rule is used to detect issues that are related to the readability of the code. For example, complex expressions, long lines, or inconsistent formatting."><a href='https://github.com/flowr-analysis/flowr/wiki/Linter#readability'>![readability](https://img.shields.io/badge/readability-teal) </a></span> <span title="This rule is used to detect security-critical. For example, missing input validation."><a href='https://github.com/flowr-analysis/flowr/wiki/Linter#security'>![security](https://img.shields.io/badge/security-teal) </a></span>

This rule is a <code>best-effort</code> rule with version <span title="The version of the rule. A version lower than 1.0.0 is considered to denote an in-development or unstable rule. Version numbers should generally be increased according to the SemVer standard, with fixes to its behavior increasing the patch version, small behavior changes or default configuration changes increasing the minor version, and major behavior changes or non-backwards-compatible changes to its configuration object increasing the major version."><code>1.0.0</code></span>.
 
Finds dynamic calls (e.g. eval, system) with non-constant inputs, and graphics-device calls (pdf, postscript) where a filename starts with '|' indicating a pipe command injection.\
_This linting rule is implemented in <a href="https://github.com/flowr-analysis/flowr/tree/main/src/linter/rules/problematic-inputs.ts#L153">src/linter/rules/problematic-inputs.ts</a>._

### Configuration

Linting rules can be configured by passing a configuration object to the linter query as shown in the example below.
The `problematic-inputs` rule accepts the following configuration options:

- <a href="https://github.com/flowr-analysis/flowr/tree/main/src/linter/rules/problematic-inputs.ts#L146"><code>consider</code></a>

- <a href="https://github.com/flowr-analysis/flowr/tree/main/src/linter/rules/problematic-inputs.ts#L150"><code>pipeCommandFunctions</code></a>

- <a href="https://github.com/flowr-analysis/flowr/tree/main/src/linter/rules/problematic-inputs.ts#L148"><code><span title="report a considered call without ConsiderSpec.allowedInputTypes even if it only receives constants (system('ls')), off by default">reportConstantCommands</span></code></a>\
report a considered call without
<code>ConsiderSpec.allowedInputTypes</code>
even if it only receives constants (`system("ls")`), off by default

### Examples

```r

function(x) {
	eval(x)
}
```

The linting query can be used to run this rule on the above example:

```json
[ { "type": "linter",   "rules": [ { "name": "problematic-inputs",     "config": {} } ] } ]
```

_Results (prettified and summarized):_

Query: **linter** (60 ms)\
&nbsp;&nbsp;&nbsp;╰ **Problematic Inputs** (problematic-inputs):\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ certain:\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ Use of configured dynamic call at 3.2-8 with inputs 5 (type: [param], trace: pure)

More examples are the test cases in [test/functionality/linter/lint-problematic-inputs.test.ts](https://github.com/flowr-analysis/flowr/tree/main/test/functionality/linter/lint-problematic-inputs.test.ts).