_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-12-24, 18:31:43 UTC (v2.17.23), do not edit directly._
<h2 id="Taint Analysis Query">Taint Analysis Query&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Query-API">overview</a>]</sup></h2>

Returns the taint values inferred for every expression.\
_This query is requested with the type `taint`._

A taint analysis marks values by where they come from (user input, randomness, a normalization, a secret, ...), follows the marks through the program,
and reports where a marked value reaches a call it should not reach. Use this query to run one or more of the analyses flowR knows, named in `defs`:

`normalization-constant`, `normalization-reach`, `security`, `randomness`, `determinism`, `secret` (see [src/taint-analysis/predefined/predefined.ts](https://github.com/flowr-analysis/flowr/tree/main/src/taint-analysis/predefined/predefined.ts)).

The result's `results` maps each analysis to its `findings` (one per node where a marked value reaches what it should not), a `msg` describing them,
and the `domains` (the marks the analysis inferred for every node).

Set `recordProvenance` (`provenance:on` in the REPL) to also get the `provenance` of each analysis: a view on the [dataflow graph](https://github.com/flowr-analysis/flowr/wiki/Dataflow-Graph)
with the calls that shaped the marks and everything their inputs stem from. It answers why a value is marked, and the summary links a rendered graph for every finding.
The `msg` of each finding then lists the calls that explain it as well.

<h3 id="Options">Options</h3>

Besides its `type`, the query takes:

| Option | Type | Required | Description |
|---|---|---|---|
| `defs` | ("normalization-constant" \| "normalization-reach" \| "security" \| "randomness" \| "determinism" \| "secret")[] | yes | The taint analyses to run. |
| `recordProvenance` | boolean | no | Whether to record where the taints of the findings originate from. |

<h3 id="Result">Result</h3>

The query answers with <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/taint-query/taint-query-format.ts#L53"><code>TaintQueryResult</code></a>, made up of the types below (click one to see its definition):

```mermaid
classDiagram
direction LR
class TaintQueryResult{
    results#58; Map#60;Analyses#91;number#93;, TaintInferenceResult#62;
}
click TaintQueryResult href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/taint-query/taint-query-format.ts#L53" ""
class TaintInferenceResult{
    domains#58; StateAbstractDomain#60;AnyAbstractDomain#62;
    msg?#58; string
    findings#58; TaintFinding#91;#93;
    provenance?#58; #123; tracker#58; TaintProvenanceTracker, graph#58; TaintProvenance...
}
click TaintInferenceResult href "https://github.com/flowr-analysis/flowr/tree/main/src/taint-analysis/builder/taint-analysis.ts#L57" "Result of running a taint analysis, containing the final abstract domain state and any findings."
class AnyAbstractDomain{
    = AbstractDomain#60;unknown, unknown, unknown#62;
}
click AnyAbstractDomain href "https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/abstract-domain.ts#L254" "A type representing any abstract domain without additional information."
class TaintFinding{
    nodeId#58; NodeId
    loc?#58; SourceLocation
    msg?#58; string
}
click TaintFinding href "https://github.com/flowr-analysis/flowr/tree/main/src/taint-analysis/builder/taint-analysis.ts#L47" "A single finding produced by a taint analysis, i.e. an AST node whose inferred taint reached Bottom (e.g. a sink call)."
TaintQueryResult --> TaintInferenceResult : results
TaintInferenceResult --> AnyAbstractDomain : domains
TaintInferenceResult --> TaintFinding : findings
```

<h3 id="Examples">Examples</h3>

<h4 id="Constants_32_of_32_a_32_normalization">Constants of a normalization</h4>

The normalization analysis tracks how data is scaled. `scale` makes `y` a z-score, so its `mean` is known to be 0, and the finding points at that `mean`.

```r
y <- scale(1:3)
mean(y)
```

```json
[ { "type": "taint",   "defs": [ "normalization-constant" ] } ]
```

 <details> <summary style="color:gray">Show Results</summary>

Query: **taint** (17 ms)\
&nbsp;&nbsp;&nbsp;╰ **normalization-constant**:\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ mean calculated on normalized data yields a known result [2.1-7] \
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ 4: ⊤\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ 6: z-Score\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ 0: z-Score\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ 11: ⊥

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

```json
{"taint":{"results":[["normalization-constant",{"domains":{"0":"z-Score","4":"top","6":"z-Score","11":"bottom"},"findings":[{"nodeId":11,"loc":[2,1,2,7],"msg":"mean calculated on normalized data yields a known result [2.1-7]"}]}]],".meta":{}},".meta":{}}
```

</details>

</details>

<h4 id="Randomness">Randomness</h4>

The randomness analysis marks the values that depend on a random draw. Here `r` is random, and the finding points at `write.csv`, where it is written out.

```r
r <- runif(3)
write.csv(r, "r.csv")
```

```json
[ { "type": "taint",   "defs": [ "randomness" ] } ]
```

 <details> <summary style="color:gray">Show Results</summary>

Query: **taint** (15 ms)\
&nbsp;&nbsp;&nbsp;╰ **randomness**:\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ Randomness reached write/graphics function 'write.csv' [2.1-21] \
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ 4: Random\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ 0: Random\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ 11: ⊥

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

```json
{"taint":{"results":[["randomness",{"domains":{"0":"Random","4":"Random","11":"bottom"},"findings":[{"nodeId":11,"loc":[2,1,2,21],"msg":"Randomness reached write/graphics function 'write.csv' [2.1-21]"}]}]],".meta":{}},".meta":{}}
```

</details>

</details>

<details>

<summary style="color:gray">Implementation Details</summary>

The Taint Analysis Query is executed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/taint-query/taint-query-format.ts#L22"><code><span title="Executes the given taint queries using the provided analyzer.">executeTaintQuery</span></code></a>.

</details>