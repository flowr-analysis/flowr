_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-12-08, 11:22:21 UTC (v2.17.21), do not edit directly._
<h2 id="Data Columns Query">Data Columns Query&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Query-API">overview</a>]</sup></h2>

Returns the columns of a data frame that can be written at a position, as an editor offers them to complete.\
_This query is requested with the type `data-columns`._\
Run in the REPL: `:query @data-columns (<line:col>;...) <code | file://path>`

Editors complete names, and within code that works on a data frame the names worth offering are often its columns:
after `df$`, but also in every argument a call evaluates within its data, as `filter`, `mutate`, `subset`, `with`, or `aes` do.
flowR knows which arguments a call evaluates that way (they are _quoted_ in the dataflow graph), so this works for every such call,
not just for a fixed list of them. The data frame is another argument of that call, the left side of a pipe into it, or, for a layer
like `geom_point(aes(...))`, an argument of what it is added to. Its columns come from the [Abstract Interpretation Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Abstract-Interpretation) of data frame shapes,
which also knows the data sets R finds as lazy data, like `penguins` of `datasets` or `starwars` of `dplyr` (once loaded, or as `dplyr::starwars`).

Consider the following code, with the cursor just after the `bi` (line 2, column 34):

```r
library(dplyr)
penguins |> filter(year > 2008, bi)
```

The query asks for the columns at that position. For each position, `columns` lists every column that may be written there (those surely present first),
`context` says how they are written (`access` or `masked`, see <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/data-columns-query/data-columns-query-format.ts#L196"><code><span title="How the columns can be written at the position.">DataColumnsContext</span></code></a>),
and `frames` names each data frame in reach with the columns it surely has (`must`), may have (`may`), and whether there are no others (`exact`):

```json
[ { "type": "data-columns",   "positions": [ "2:34" ] } ]
```

(This can be shortened to `@data-columns (2:34) "library(dplyr)\npenguins |> filter(year > 2008, bi)"` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

_Results (prettified and summarized):_

Query: **data-columns** (5 ms)\
&nbsp;&nbsp;&nbsp;╰ **2:34** (masked of penguins): species, island, bill_len, bill_dep, flipper_len, body_mass, sex, year

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"data-columns":{".meta":{},"results":{"2:34":{"context":"masked","columns":["species","island","bill_len","bill_dep","flipper_len","body_mass","sex","year"],"frames":[{"id":5,"lexeme":"penguins","must":["species","island","bill_len","bill_dep","flipper_len","body_mass","sex","year"],"may":[],"exact":true}]}}},".meta":{}}
```

</details>

The position has to fall within a node. An editor completing a name not typed yet, as in `filter(penguins, )`, inserts a placeholder name at the cursor first.
		
<h3 id="Options">Options</h3>

Besides its `type`, the query takes:

| Option | Type | Required | Description |
|---|---|---|---|
| `positions` | string[] | yes | The positions to ask about, as `line:column` of the cursor. |
| `file` | string | no | The file the positions are in, if the analysis holds more than one. |

<h3 id="Result">Result</h3>

The query answers with <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/data-columns-query/data-columns-query-format.ts#L226"><code>DataColumnsQueryResult</code></a>, made up of the types below (click one to see its definition):

```mermaid
classDiagram
direction LR
class DataColumnsQueryResult{
    results#58; Record#60;string, DataColumnsAt#62;
}
click DataColumnsQueryResult href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/data-columns-query/data-columns-query-format.ts#L226" ""
class DataColumnsAt{
    context?#58; DataColumnsContext
    columns#58; string#91;#93;
    frames#58; DataColumnsFrame#91;#93;
}
click DataColumnsAt href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/data-columns-query/data-columns-query-format.ts#L218" "The columns that can be written at one position."
class DataColumnsFrame{
    id#58; NodeId
    lexeme?#58; string
    must#58; string#91;#93;
    may#58; string#91;#93;
    exact#58; boolean
}
click DataColumnsFrame href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/data-columns-query/data-columns-query-format.ts#L204" "One data frame whose columns can be written at a position."
DataColumnsQueryResult --> DataColumnsAt : results
DataColumnsAt --> DataColumnsFrame : frames
```

<details><summary style="color:gray">What the fields mean</summary>

| Type | Field | Meaning |
|---|---|---|
| `DataColumnsQueryResult` | `results` | the columns at each position asked about, by the position as given |
| `DataColumnsAt` | `context?` | how the columns are written there, absent where no data frame is in reach |
| `DataColumnsAt` | `columns` | every column of the <code>frames</code> , those they surely have first |
| `DataColumnsFrame` | `id` | the node of the data frame, e.g. the `penguins` of `filter(penguins, ...)` |
| `DataColumnsFrame` | `lexeme?` | the code of the node, if it has any of its own |
| `DataColumnsFrame` | `must` | the columns it surely has |
| `DataColumnsFrame` | `may` | the columns it may have as well |
| `DataColumnsFrame` | `exact` | whether it has no other columns than these |

</details>

<h3 id="Examples">Examples</h3>

<h4 id="Columns_32_in_32_a_32_pipe">Columns in a pipe</h4>

Columns offered at the cursor after `bi` inside `filter`. Check that the answer includes `bill_len`.

```r
library(dplyr)
penguins |> filter(year > 2008, bi)
```

```json
[ { "type": "data-columns",   "positions": [ "2:34" ] } ]
```

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **data-columns** (3 ms)\
&nbsp;&nbsp;&nbsp;╰ **2:34** (masked of penguins): species, island, bill_len, bill_dep, flipper_len, body_mass, sex, year

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"data-columns":{".meta":{},"results":{"2:34":{"context":"masked","columns":["species","island","bill_len","bill_dep","flipper_len","body_mass","sex","year"],"frames":[{"id":5,"lexeme":"penguins","must":["species","island","bill_len","bill_dep","flipper_len","body_mass","sex","year"],"may":[],"exact":true}]}}},".meta":{}}
```

</details>

</details>

<h4 id="Columns_32_after_32_a_32_dollar_32_sign">Columns after a dollar sign</h4>

Columns of the data frame at the cursor after `ma` in `starwars$ma`.

```r
starwars <- dplyr::starwars
starwars$ma
```

```json
[ { "type": "data-columns",   "positions": [ "2:12" ] } ]
```

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **data-columns** (4 ms)\
&nbsp;&nbsp;&nbsp;╰ **2:12** (access of starwars): name, height, mass, hair_color, skin_color, eye_color, birth_year, sex, gender, homeworld, species, films, vehicles, starships

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"data-columns":{".meta":{},"results":{"2:12":{"context":"access","columns":["name","height","mass","hair_color","skin_color","eye_color","birth_year","sex","gender","homeworld","species","films","vehicles","starships"],"frames":[{"id":3,"lexeme":"starwars","must":["name","height","mass","hair_color","skin_color","eye_color","birth_year","sex","gender","homeworld","species","films","vehicles","starships"],"may":[],"exact":true}]}}},".meta":{}}
```

</details>

</details>

<details>

<summary style="color:gray">Implementation Details</summary>

The Data Columns Query is executed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/data-columns-query/data-columns-query-format.ts#L141"><code><span title="Executes data columns queries: the data frame shape inference runs once for all of them.">executeDataColumnsQuery</span></code></a>.

</details>