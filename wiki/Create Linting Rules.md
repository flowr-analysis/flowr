_<span title="an overview of flowR's creating linting rules">Generated</span> from '[wiki-create-linting-rules.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-create-linting-rules.ts "src/documentation/wiki-create-linting-rules.ts")' on 2026-12-11, 10:47:48 UTC (v2.17.22, R v4.5.0), do not edit directly._

# Create Linting Rules

This page explains how to add a new linting rule to flowR. For an overview of the linter and the existing linting rules, see [Linter](https://github.com/flowr-analysis/flowr/wiki/Linter).

## Step 1: Create the new rule file

To add a new linting rule, create a dedicated rule file next to the existing rule implementations. The file name should correspond to the exported linting rule object, for example `my-new-rule.ts` for a rule object named `MY_NEW_RULE`.
Existing rules such as <a href="https://github.com/flowr-analysis/flowr/tree/main/src/linter/rules/deprecated-functions.ts#L150"><code>DEPRECATED_FUNCTIONS</code></a> can be used as references.
Before implementing a new linting rule, open a corresponding [linting rule issue](https://github.com/flowr-analysis/flowr/issues/new?template=linting-rule.yaml) using the accompanying issue template.

## Step 2: Define the types for the rule

For new rules, the central interface is <a href="https://github.com/flowr-analysis/flowr/tree/main/src/linter/linter-format.ts#L52"><code><span title="The base interface for a linting rule, which contains all of its relevant settings. The registry of valid linting rules is stored in LintingRules .">LintingRule</span></code></a>. Its type parameters are documented directly as part of the interface.

## Step 3: Define the rule itself

A new linting rule must implement the <a href="https://github.com/flowr-analysis/flowr/tree/main/src/linter/linter-format.ts#L52"><code><span title="The base interface for a linting rule, which contains all of its relevant settings. The registry of valid linting rules is stored in LintingRules .">LintingRule</span></code></a> interface. It consists of the following main parts:

- <a href="https://github.com/flowr-analysis/flowr/tree/main/src/linter/linter-format.ts#L60"><code><span title="Creates a flowR search that will then be executed and whose results will be passed to processSearchResult . The analyzer the rule runs on is handed in as well, so a search built from flowR's built-ins can read the ones its FlowrConfig registered rather than the defaults. In the future, additional optimizations and transformations may be applied to the search between this function and processSearch...">LintingRule::<b>createSearch</b></span></code></a> Creates a flowR search that will then be executed and whose results will be passed to
<code>processSearchResult</code>
.
The analyzer the rule runs on is handed in as well, so a search built from flowR's built-ins can read the ones
its
<code>FlowrConfig</code>
registered rather than the defaults.
In the future, additional optimizations and transformations may be applied to the search between this function and
<code>processSearchResult</code>
.
Note that, while the passed
<code>FlowrAnalysisProvider</code>
is non-readonly, adding additional files to it should be avoided, and it should be
<code>forked</code>
instead where possible.
- <a href="https://github.com/flowr-analysis/flowr/tree/main/src/linter/linter-format.ts#L66"><code><span title="Processes the search results of the search created through createSearch . This function is expected to return the linting results from this rule for the given search, ie usually the given script file. Note that, while the passed FlowrAnalysisProvider is non-readonly, adding additional files to it should be avoided, and it should be forked instead where possible.">LintingRule::<b>processSearchResult</b></span></code></a> Processes the search results of the search created through
<code>createSearch</code>
.
This function is expected to return the linting results from this rule for the given search, ie usually the given script file.
Note that, while the passed
<code>FlowrAnalysisProvider</code>
is non-readonly, adding additional files to it should be avoided, and it should be
<code>forked</code>
instead where possible.
- <a href="https://github.com/flowr-analysis/flowr/tree/main/src/linter/linter-format.ts#L74"><code><span title="A set of functions used to pretty-print the given linting result. By default, the LintingResult#certainty and whether any LintingResult#quickFix values are available is automatically printed alongside this information.">LintingRule::<b>prettyPrint</b></span></code></a> A set of functions used to pretty-print the given linting result.
By default, the
<code>LintingResult#certainty</code>
and whether any
<code>LintingResult#quickFix</code>
values are available is automatically printed alongside this information.
- <a href="https://github.com/flowr-analysis/flowr/tree/main/src/linter/linter-format.ts#L75"><code>LintingRule::<b>info</b></code></a> 

The <a href="https://github.com/flowr-analysis/flowr/tree/main/src/linter/linter-format.ts#L75"><code>LintingRule::<b>info</b></code></a> field has type <a href="https://github.com/flowr-analysis/flowr/tree/main/src/linter/linter-format.ts#L16"><code>LinterRuleInformation</code></a> and contains:

  - <a href="https://github.com/flowr-analysis/flowr/tree/main/src/linter/linter-format.ts#L18"><code><span title="Human-Readable name of the linting rule.">LinterRuleInformation::<b>name</b></span></code></a> Human-Readable name of the linting rule.
  - <a href="https://github.com/flowr-analysis/flowr/tree/main/src/linter/linter-format.ts#L26"><code><span title="A short list of tags that describe and categorize the linting rule.">LinterRuleInformation::<b>tags</b></span></code></a> A short list of tags that describe and categorize the linting rule.
  - <a href="https://github.com/flowr-analysis/flowr/tree/main/src/linter/linter-format.ts#L28"><code><span title="The linting rule's certainty in terms of the rule's calculations' precision and recall.">LinterRuleInformation::<b>certainty</b></span></code></a> The linting rule's certainty in terms of the rule's calculations' precision and recall.
  - <a href="https://github.com/flowr-analysis/flowr/tree/main/src/linter/linter-format.ts#L33"><code><span title="A short description of the linting rule. This is used to display the rule in the UI and to provide a brief overview of what the rule does.">LinterRuleInformation::<b>description</b></span></code></a> A short description of the linting rule.
This is used to display the rule in the UI and to provide a brief overview of what the rule does.
  - <a href="https://github.com/flowr-analysis/flowr/tree/main/src/linter/linter-format.ts#L24"><code><span title="The default config for this linting rule, derived from the analyzer's context so that a rule reading flowR's built-ins answers for the ones the FlowrConfig actually registered. This config is combined with the user config when executing the rule.">LinterRuleInformation::<b>defaultConfig</b></span></code></a> The default config for this linting rule, derived from the analyzer's context so that a rule reading
flowR's built-ins answers for the ones the
<code>FlowrConfig</code>
actually registered.
This config is combined with the user config when executing the rule.
  - <a href="https://github.com/flowr-analysis/flowr/tree/main/src/linter/linter-format.ts#L45"><code><span title="The version of the rule. A version lower than 1.0.0 is considered to denote an in-development or unstable rule. Version numbers should generally be increased according to the SemVer standard, with fixes to its behavior increasing the patch version, small behavior changes or default configuration changes increasing the minor version, and major behavior changes or non-backwards-compatible changes to...">LinterRuleInformation::<b>version</b></span></code></a> The version of the rule. A version lower than 1.0.0 is considered to denote an in-development or unstable rule.
Version numbers should generally be increased according to the SemVer standard, with fixes to its behavior increasing the patch version, small behavior changes or default configuration changes increasing the minor version, and major behavior changes or non-backwards-compatible changes to its configuration object increasing the major version.

The following example shows the basic structure of a linting rule:

```ts
const MY_NEW_RULE = {
    createSearch: (_config) => Q.all(),

    processSearchResult: (_elements, _config, _data) => ({ results: [], '.meta': {} }),

    prettyPrint: {
        query: (_result, _metadata) => 'my-rule finding',
        full:  (_result, _metadata) => 'My Rule reported a finding that should be reviewed.'
    },

    info: {
        name:          'My Rule',
        description:   'Detects something.',
        tags:          [],
        certainty:     LintingRuleCertainty.BestEffort,
        defaultConfig: () => ({}),
        version:       '0.0.1'
    }
} as const satisfies LintingRule<MyRuleResult, MyRuleMetadata, MyRuleConfig>;
```

<i>Defined at <a href="https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-create-linting-rules.ts#L21">src/documentation/wiki-create-linting-rules.ts#L21</a></i>

## Step 4: Register the rule

After implementing the rule, register it by adding it to <a href="https://github.com/flowr-analysis/flowr/tree/main/src/linter/linter-rules.ts#L58"><code><span title="The registry of currently supported linting rules. A linting rule can be executed on a dataflow pipeline result using executeLintingRule .">LintingRules</span></code></a>.

## Step 5: Add the rule to the linter wiki generation

After registering the rule, add its entry to <a href="https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-linter.ts#L73"><code><span title="what the wiki shows for each linting rule: its configuration and implementation types, its tests, and an example with findings">LintingRuleExamples</span></code></a>: the names of its configuration and implementation types, its test file, and an example that produces a finding (and a quick fix, if the rule offers one). The compiler asks for an entry for every rule, and a test runs every example to check that it shows what it should. These entries generate the linter overview and the individual wiki pages for linting rules, which can then be inspected through [Linter](https://github.com/flowr-analysis/flowr/wiki/Linter).

## Step 6: Add tests for the rule

New linting rules should be covered by tests following the existing linter test pattern. The test file should be named `lint-<my-new-rule>.test.ts`. Existing linter tests can be used as references for the expected structure.

The wiki page of the rule shows only its example from <a href="https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-linter.ts#L73"><code><span title="what the wiki shows for each linting rule: its configuration and implementation types, its tests, and an example with findings">LintingRuleExamples</span></code></a> and links the test file, so adding tests leaves the wiki unchanged.
For general information on creating and regenerating wiki pages, see [FAQ](https://github.com/flowr-analysis/flowr/wiki/FAQ), especially the FAQ entry on creating new wiki pages. The linter overview and the generated rule documentation can then be inspected through [Linter](https://github.com/flowr-analysis/flowr/wiki/Linter). 
