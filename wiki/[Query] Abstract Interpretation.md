_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-12-08, 12:57:55 UTC (v2.17.21), do not edit directly._
<h2 id="Abstract Interpretation Query">Abstract Interpretation Query&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Query-API">overview</a>]</sup></h2>

Returns the abstract values inferred for every expression or at specific locations.\
_This query is requested with the type `absint`._\
Run in the REPL: `:query @absint <inference> [(<crit>;...)] <code | file://path>`

This query runs flowR's abstract interpretation, which works out what values may arise at every point of the program without running it.
The `inference` names what to infer, of which flowR currently offers `df-shape`:
the shape of the data frames, that is, the names of their columns (`colnames`), the number of columns (`cols`), and the number of rows (`rows`).
Use it, for example, to spot an access to a column a data frame does not have (as the `dataframe-access-validation` [linting rule](https://github.com/flowr-analysis/flowr/wiki/Linter) does)
or to know the columns to offer in an editor (as the [Data Columns Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Data-Columns) does).

The numbers are intervals `[min, max]` (with `Infinity` for no upper bound), and the column names a pair of the names a data frame surely has
and those it may have. A value flowR knows nothing about shows as the top of the lattice, a place no data frame can reach as its bottom.
Without `criteria` the `result` maps every node to the state after it, with `criteria` it maps each criterion to the shape at that node:

```json
[ { "type": "absint",   "inference": "df-shape",   "criteria": [ "1@df",    "2@small" ] } ]
```

(This can be shortened to `@absint (1@df;2@small) "df <- data.frame(id = 1:3, name = c("a", "b", "c"))\nsmall <- df[df$id > 1, "id", drop = FALSE]"` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

_Results (prettified and summarized):_

Query: **absint** (2 ms)\
&nbsp;&nbsp;&nbsp;╰ 1@df: (colnames: [{"id", "name"}, {}], cols: [2, 2], rows: [3, 3])\
&nbsp;&nbsp;&nbsp;╰ 2@small: (colnames: [{"id"}, {}], cols: [1, 1], rows: [0, 3])

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"absint":{".meta":{},"result":[["1@df",{"colnames":{"must":["id","name"],"may":[]},"cols":[2,2],"rows":[3,3]}],["2@small",{"colnames":{"must":["id"],"may":[]},"cols":[1,1],"rows":[0,3]}]]},".meta":{}}
```

</details>

<details> <summary style="color:gray">Original Code</summary>

```r
df <- data.frame(id = 1:3, name = c("a", "b", "c"))
small <- df[df$id > 1, "id", drop = FALSE]
```

</details>
	
<h3 id="Options">Options</h3>

Besides its `type`, the query takes:

| Option | Type | Required | Description |
|---|---|---|---|
| `inference` | "df-shape" | yes | The type of abstract interpretation inference. |
| `criteria` | string[] | no | The slicing criteria of the nodes to get the inferred abstract values for. Without them, the answer is the state at the end of the program, given per node (as `$id`) if batched with queries naming criteria. |

<h3 id="Result">Result</h3>

The query answers with <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/absint-query/absint-query-format.ts#L72"><code>AbsintQueryResult</code></a>, made up of the types below (click one to see its definition):

```mermaid
classDiagram
direction LR
class AbsintQueryResult{
    result#58; AbsintQueryStateDomain#60;AbsintType#62; | Map#60;SlicingCriterion...
}
click AbsintQueryResult href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/absint-query/absint-query-format.ts#L72" ""
class AbsintQueryStateDomain{
    = typeof AbsintQueryInferences#91;AbsintType#93; extends #123; domain...
}
click AbsintQueryStateDomain href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/absint-query/absint-query-format.ts#L97" ""
class SlicingCriterion{
    = #96;$#123;number#125;#58;$#123;number#125;$#123;FileFilterSuffix#125;#96; | #96;$#123;number#125;~$#123;n...
}
click SlicingCriterion href "https://github.com/flowr-analysis/flowr/tree/main/src/slicing/criterion/parse.ts#L16" "see #60;code#62;SlicingCriterion.tryParse#60;/code#62; for what each of these formats resolves to"
class AbsintQueryDomain{
    = typeof AbsintQueryInferences#91;AbsintType#93; extends #123; domain...
}
click AbsintQueryDomain href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/absint-query/absint-query-format.ts#L100" ""
class StateDomain{
    = unknown
}
click StateDomain href "https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/state-domain.ts#L5" "An interface for state#45;like domains that store abstract values for AST nodes."
class AbsintQueryDomains{
    = ReturnType#60;typeof AbsintQueryInferences#91;AbsintType#93;#91;#39;crea...
}
click AbsintQueryDomains href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/absint-query/absint-query-format.ts#L94" "The abstract domains of the analysis performed by an abstract interpretation query"
class FileFilterSuffix{
    = #39;#39; | #96;($#123;string#125;)#96;
}
click FileFilterSuffix href "https://github.com/flowr-analysis/flowr/tree/main/src/slicing/criterion/parse.ts#L13" "An optional #96;(file#45;regex)#96; suffix restricting a criterion to nodes stemming from a matching file."
class AbsintAnalysis{
    domains#58; Required#60;Domains#62;
    semantics#58; DomainSemantics#60;Domains#62;
    reductions?#58; ProductReduction#60;Partial#60;Domains#62;#62;#91;#93;
    collapseOnBottom?#58; boolean
}
click AbsintAnalysis href "https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/absint-inference.ts#L51" "Represents an abstract interpretation analysis with the given domains, abstract semantics, and reduction functions."
class DomainSemantics{
    #91;Key in keyof Domains#93;#58; AbstractSemantics#60;StateDomain#60;Domains#91;Key#93;#62;#62;
}
click DomainSemantics href "https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/absint-inference.ts#L43" "Represents the abstract semantics for each abstract domain in an analysis."
class ProductReduction{
    = (value#58; Product) =#62; Product
}
click ProductReduction href "https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/partial-product-domain.ts#L16" "A reduction function of a reduced product domain refining the abstract value based on the values of its sub abstract domains."
AbsintQueryResult --> AbsintQueryStateDomain : result
AbsintQueryResult --> SlicingCriterion : result
AbsintQueryResult --> AbsintQueryDomain : result
AbsintQueryStateDomain --> StateDomain
AbsintQueryStateDomain --> AbsintQueryDomains
SlicingCriterion --> FileFilterSuffix
AbsintQueryDomain --> AbsintQueryDomains
AbsintQueryDomains --> AbsintAnalysis
AbsintAnalysis --> DomainSemantics : semantics
AbsintAnalysis --> ProductReduction : reductions?
DomainSemantics --> StateDomain : #91;Key in keyof Domains#93;
```

<details><summary style="color:gray">What the fields mean</summary>

| Type | Field | Meaning |
|---|---|---|
| `AbsintAnalysis` | `domains` | The value abstract domains inferred by the analysis, mapping each domain name to an instance of the respective abstract domain |
| `AbsintAnalysis` | `semantics` | The abstract semantics to apply for each of the abstract domains of the analysis |
| `AbsintAnalysis` | `reductions?` | Optional reduction functions of the reduced product domain, refining the inferred abstract values based on the values of the other abstract domains |
| `AbsintAnalysis` | `collapseOnBottom?` | Whether a node inferred as Bottom collapses the whole state to Bottom (default), or stays a regular entry, e.g. to mark the findings of a taint analysis |

</details>

<h3 id="Examples">Examples</h3>

<h4 id="The_32_shape_32_of_32_a_32_data_32_frame">The shape of a data frame</h4>

The `df-shape` inference tracks the columns and rows of data frames. Without criteria, the answer is the state at the end of the program: `d` has the one column `a` and three rows.

```r
d <- data.frame(a = 1:3)
```

```json
[ { "type": "absint",   "inference": "df-shape" } ]
```

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **absint** (1 ms)\
&nbsp;&nbsp;&nbsp;╰ $7: (colnames: [{"a"}, {}], cols: [1, 1], rows: [3, 3])\
&nbsp;&nbsp;&nbsp;╰ $0: (colnames: [{"a"}, {}], cols: [1, 1], rows: [3, 3])

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"absint":{".meta":{},"result":{"domain":{"colnames":{"must":[],"may":"top"},"cols":[0,null],"rows":[0,null]}}},".meta":{}}
```

</details>

</details>

<h4 id="The_32_shape_32_at_32_a_32_chosen_32_point">The shape at a chosen point</h4>

`criteria` restricts the answer to the nodes named, here the `d` that `print` reads.

```r
d <- data.frame(a = 1:3)
print(d)
```

```json
[ { "type": "absint",   "inference": "df-shape",   "criteria": [ "2@d" ] } ]
```

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **absint** (1 ms)\
&nbsp;&nbsp;&nbsp;╰ 2@d: (colnames: [{"a"}, {}], cols: [1, 1], rows: [3, 3])

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"absint":{".meta":{},"result":[["2@d",{"colnames":{"must":["a"],"may":[]},"cols":[1,1],"rows":[3,3]}]]},".meta":{}}
```

</details>

</details>

<details>

<summary style="color:gray">Implementation Details</summary>

The Abstract Interpretation Query is executed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/absint-query/absint-query-format.ts#L25"><code><span title="Executes the given abstract interpretation queries using the provided analyzer.">executeAbsintQuery</span></code></a>.

</details>