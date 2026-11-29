_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-11-29, 15:32:23 UTC (v2.17.14), do not edit directly._
<h2 id="Cell Order Query">Cell Order Query&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Query-API">overview</a>]</sup></h2>

Checks in which orders the cells of a notebook run.\
_This query is requested with the type `cell-order`._

The cells are the chunks of an R Markdown or Quarto document, the code cells of a Jupyter notebook, or the `# %%` cells of a script, numbered from 0.
The query checks the given `order` (top to bottom by default), lists up to `orders` working orders, and with `changed` names the cells that may have to run again after these cells ran again or were edited.

```json
[ { "type": "cell-order",   "orders": 3,   "changed": [ 1 ] } ]
```

_Results (prettified and summarized):_

Query: **cell-order** (63 ms)\
&nbsp;&nbsp;&nbsp;╰ 0 -> 1 fails at cell 0 (needs total)\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ works: 1 -> 0\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ affected: 0

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"cell-order":{".meta":{},"results":[{"cells":[{"cell":{"head":1,"from":2,"to":2},"effects":[],"needs":[{"name":"total","resource":"variable","id":1,"range":[2,7,2,11],"unit":3,"anyOf":[{"resource":"variable","name":"total","kind":"any"}],"providers":[1]}],"lacks":[]},{"cell":{"head":3,"from":4,"to":4},"effects":[{"binds":{"resource":"variable","name":"total","kind":"value"},"range":[4,1,4,14],"unit":8,"id":4}],"needs":[],"lacks":[]}],"order":[0,1],"failures":[{"cell":0,"at":0,"missing":[{"name":"total","resource":"variable","id":1,"range":[2,7,2,11],"unit":3,"anyOf":[{"resource":"variable","name":"total","kind":"any"}],"providers":[1]}]}],"hazards":[],"orders":[[1,0]],"firstOrder":[1,0],"count":1,"more":false,"affected":[0]}]},".meta":{}}
```

</details>

<details>

<summary style="color:gray">Implementation Details</summary>

The Cell Order Query is executed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/cell-order-query/cell-order-query-format.ts#L80"><code>executeCellOrderQuery</code></a>.

</details>