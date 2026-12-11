_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-12-08, 15:58:37 UTC (v2.17.21), do not edit directly._
<h2 id="Cell Order Query">Cell Order Query&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Query-API">overview</a>]</sup></h2>

Checks in which orders the cells of a notebook run.\
_This query is requested with the type `cell-order`._

A notebook only works if its cells run in an order in which each cell finds what it reads. This query tells you whether the cells work top to bottom,
which other orders work, and, after you ran some cells, which cells are stale or safe to run next.
Use it to catch a notebook that only works because its cells once ran in another order.

The cells are the chunks of an R Markdown or Quarto document, the code cells of a Jupyter notebook, or the `# %%` cells of a script, numbered from 0.
The query checks the given `order` (top to bottom by default), lists up to `orders` working orders, and with `changed` names the cells that may have to run again after these cells ran again or were edited.
The orders listed run without an error: a cell that lacks what no cell provides (`y <- x + 1` where nothing binds `x`) runs in none of them, so they end before it.
A cell that surely warns (`as.numeric("a")`, `log(-1)`, `rm(x)` without `x`, or a function whose body surely does, unless a handler such as `suppressWarnings` catches it) fails after a cell that set `options(warn = 2)`.
The answer's `count` counts the orders that run all cells up to `notebook.countedOrders` within `notebook.orderSearchSeconds`. If that cut the count short (`countCut`), `estimate` gives their exact number if it is known (below), and otherwise estimates it from `notebook.estimateProbes` random walks through the orders (Knuth's estimator, seeded, so the same each time). If every cell runs exactly once, `countExact` (in decimal) and `countExactLog10` (`null` if no order runs) give their exact number, counted over the states of the session rather than the orders (remembering the count from each state, keyed by the cells left and the part of the session they read, and splitting the cells left into parts that do not interact, whose orders interleave freely), as long as that takes at most `notebook.countedStates` states and `notebook.orderSearchSeconds`. Otherwise they are omitted.
With a `session` (the cells in the order they ran), the answer also holds `states` (which cells are missing, out of order, repeated, edited, or stale) and `nextSteps`: for every cell the mark of running it next. `safe` keeps some order that runs the cells left, `strands` runs but leaves no such order (a dead end), `blocked` cannot run now as a read is unavailable (with alternative providers, any one suffices), and `ran` is a cell that is done (running it again may `unblocks` others). A safe step that redefines what a cell not run yet reads says so in `changes`. The search starts from the session the runs left and treats cells that may run again (by `runs`, or `edited`) as not run yet. With `names`, `texts.nextSteps` gives each mark in words.
With knitr, no chunk after one calling `knitr::knit_exit()` runs.
A cell evaluating code flowR cannot see (`eval(parse(text = paste0(name, " <- 1")))`) may bind any name, as a `load` of unknown names does, so a cell reading a name nothing else binds needs it. `evalBindsAny: false` (or `notebook.evalBindsAny` of the configuration) turns this off. Other analyses, as the linter rules, do not assume it unless the configuration says so.
What may not run, as code in a branch or in a loop that may run no round, is not needed for a cell to run, and a removal there (`if (cond) rm(x)`) removes nothing for sure. A branch no value can take (`if (runif(1) > 2)`) and a loop over no element (`for (i in seq_len(0))`) do not run at all, as far as the values are the same in every order of the cells (no cell binds `runif` or a name the condition reads twice).

What runs the cells decides what each cell starts with, which `runner` sets: `knitr` (the default for R Markdown, Quarto, and knitr Sweave, as RStudio runs inline chunks) starts each chunk with a new plot and in the directory of the document, so `abline(h = 1)` in a chunk after `plot(1:10)` fails (unless `opts_knit$set(global.device = TRUE)`) and a `setwd` holds only for its own chunk.
`session` (the default for `# %%` scripts, R console transcripts, and Sweave) runs the cells in one R session as a console does, keeping the plot, the graphics device, and the working directory, and evaluates no chunk options. `jupyter` starts each cell with a new plot.

In the following script, the first cell reads `total` before the second defines it, so top to bottom fails, while running the second cell first works:

```json
[ { "type": "cell-order",   "orders": 3,   "changed": [ 1 ],   "session": [ 1 ] } ]
```

_Results (prettified and summarized):_

Query: **cell-order** (49 ms)\
&nbsp;&nbsp;&nbsp;╰ 0 -> 1 fails at cell 0 (needs total)\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ works: 1 -> 0\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ cell 1: up to date\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ next: cell 0: safe\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ next: cell 1: ran\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ affected: 0

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"cell-order":{".meta":{},"results":[{"cells":[{"cell":{"head":1,"from":2,"to":2},"effects":[],"needs":[{"name":"total","resource":"variable","id":1,"range":[2,7,2,11],"unit":3,"anyOf":[{"resource":"variable","name":"total","kind":"any"}],"providers":[1]}],"lacks":[],"bans":[]},{"cell":{"head":3,"from":4,"to":4},"effects":[{"binds":{"resource":"variable","name":"total","kind":"value"},"range":[4,1,4,14],"unit":8,"id":4}],"needs":[],"lacks":[],"bans":[]}],"order":[0,1],"failures":[{"cell":0,"at":0,"missing":[{"name":"total","resource":"variable","id":1,"range":[2,7,2,11],"unit":3,"anyOf":[{"resource":"variable","name":"total","kind":"any"}],"providers":[1]}]}],"hazards":[],"orders":[[1,0]],"firstOrder":[1,0],"count":1,"countExactLog10":0,"countExact":"1","boundLog10":0,"boundExact":true,"lacking":[],"possible":2,"more":false,"affected":[0],"states":[{"cell":1,"state":"up to date"}],"nextSteps":[{"cell":0,"mark":"safe"},{"cell":1,"mark":"ran"}]}]},".meta":{}}
```

</details>

<details> <summary style="color:gray">Original Code</summary>

```r
# %%
print(total)
# %%
total <- 1 + 2
```

</details>
	
<h3 id="Options">Options</h3>

Besides its `type`, the query takes:

| Option | Type | Required | Description |
|---|---|---|---|
| `order` | number[] | no | The order of the cells to check, top to bottom if omitted. |
| `orders` | number | no | How many working orders to list. |
| `session` | number[] | no | The cells in the order a session ran them, to find which cells are stale, out of order, or lacked something. |
| `edited` | number[] | no | Cells whose code changed since they last ran in the session. |
| `changed` | number[] | no | Cells that ran again or changed, to find which cells this affects. |
| `cells` | object[] | no | The cells as line ranges, if not those of the analyzed notebook. |
| `graph` | boolean | no | Whether to return the cell graph: the dataflow graph of what the cells read of each other. |
| `files` | boolean \| "every" | no | Whether the units are the files of the project (each notebook as one) rather than the cells of a notebook; every makes each file a unit, also those another file sources. |
| `names` | string[] | no | What to call the cells, to have the answer in words as well. |
| `runs` | "once" \| "at-most-once" \| "at-least-once" \| "any" \| object | no | How often an order runs each cell (once, at-most-once, at-least-once, any), for all cells or for code cells and inline code apart; notebook.runsPerCell of the configuration if omitted. |
| `moves` | "any" \| "never-jump-back" \| "never-jump-ahead" \| "blocks" | no | Which cell an order may run next after the last one (any, never-jump-back, never-jump-ahead, blocks); notebook.moves of the configuration if omitted. |
| `evalBindsAny` | boolean | no | Whether an eval of code flowR cannot see may bind any name; overrides notebook.evalBindsAny of the configuration, true if both are omitted. |
| `runner` | "session" \| "knitr" \| "jupyter" | no | What runs the cells: knitr (each chunk starts with a fresh plot and the directory of the document), a session (an R console keeping both across cells), or jupyter; the runner of the format by default. |

<h3 id="Result">Result</h3>

The query answers with <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/cell-order-query/cell-order-query-format.ts#L122"><code>CellOrderQueryResult</code></a>, made up of the types below (click one to see its definition):

```mermaid
classDiagram
direction LR
class CellOrderQueryResult{
    results#58; CellOrderAnswer#91;#93;
}
click CellOrderQueryResult href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/cell-order-query/cell-order-query-format.ts#L122" ""
class CellOrderAnswer{
    cells#58; CellFacts#91;#93;
    order#58; CellIndex#91;#93;
    failures#58; OrderFailure#91;#93;
    hazards#58; OrderHazard#91;#93;
    orders?#58; (CellIndex#91;#93;)#91;#93;
    firstOrder?#58; CellIndex#91;#93;
    more?#58; boolean
    affected?#58; CellIndex#91;#93;
    states?#58; CellRunState#91;#93;
    nextSteps?#58; CellNextStep#91;#93;
    graph?#58; CellGraph
    texts?#58; CellOrderTexts
    count#58; number
    countCut?#58; #39;limit#39; | #39;time#39;
    estimate?#58; number
    countExactLog10?#58; number | null
    countExact?#58; string
    boundLog10?#58; number | null
    boundExact?#58; boolean
    lacking#58; CellIndex#91;#93;
    possible?#58; number
    cycle?#58; #123; cells#58; CellIndex#91;#93;, split?#58; CellSplit #125;
    entry?#58; string
}
click CellOrderAnswer href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/cell-order-query/cell-order-query-format.ts#L67" ""
class CellFacts{
    cell#58; NotebookCell
    needs#58; CellNeed#91;#93;
    lacks#58; CellNeed#91;#93;
    bans?#58; CellNeed#91;#93;
    effects#58; CellEffect#91;#93;
}
click CellFacts href "https://github.com/flowr-analysis/flowr/tree/main/src/notebook/cell-facts-model.ts#L141" ""
class CellIndex{
    = number
}
click CellIndex href "https://github.com/flowr-analysis/flowr/tree/main/src/notebook/cell-facts-model.ts#L77" "The index of a code cell, counting from 0 the cells that run (so not those with #96;eval = FALSE#96;)."
CellOrderQueryResult --> CellOrderAnswer : results
CellOrderAnswer --> CellFacts : cells
CellOrderAnswer --> CellIndex : order
CellOrderAnswer --> CellIndex : orders?
CellOrderAnswer --> CellIndex : firstOrder?
CellOrderAnswer --> CellIndex : affected?
CellOrderAnswer --> CellIndex : lacking
CellOrderAnswer --> CellIndex : cycle?
```

<h3 id="Examples">Examples</h3>

<h4 id="Running_32_the_32_cells_32_top_32_to_32_bottom">Running the cells top to bottom</h4>

The first cell prints `total` before the second assigns it, so this order fails.

```r
# %%
print(total)
# %%
total <- 1 + 2
```

```json
[ { "type": "cell-order" } ]
```

(This can be shortened to `@cell-order` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

 <details> <summary style="color:gray">Show Results</summary>

Query: **cell-order** (20 ms)\
&nbsp;&nbsp;&nbsp;╰ 0 -> 1 fails at cell 0 (needs total)

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

```json
{"cell-order":{".meta":{},"results":[{"cells":[{"cell":{"head":1,"from":2,"to":2},"effects":[],"needs":[{"name":"total","resource":"variable","id":1,"range":[2,7,2,11],"unit":3,"anyOf":[{"resource":"variable","name":"total","kind":"any"}],"providers":[1]}],"lacks":[],"bans":[]},{"cell":{"head":3,"from":4,"to":4},"effects":[{"binds":{"resource":"variable","name":"total","kind":"value"},"range":[4,1,4,14],"unit":8,"id":4}],"needs":[],"lacks":[],"bans":[]}],"order":[0,1],"failures":[{"cell":0,"at":0,"missing":[{"name":"total","resource":"variable","id":1,"range":[2,7,2,11],"unit":3,"anyOf":[{"resource":"variable","name":"total","kind":"any"}],"providers":[1]}]}],"hazards":[],"firstOrder":[1,0],"count":1,"countExactLog10":0,"countExact":"1","boundLog10":0,"boundExact":true,"lacking":[],"possible":2}]},".meta":{}}
```

</details>

</details>

<h4 id="Cells_32_a_32_change_32_affects">Cells a change affects</h4>

The `changed` option names the cells that ran again or were edited, and the answer lists the cells this affects. Cell 1 assigns `total`, so the cell 0 printing it is affected.

```r
# %%
print(total)
# %%
total <- 1 + 2
```

```json
[ { "type": "cell-order",   "changed": [ 1 ] } ]
```

 <details> <summary style="color:gray">Show Results</summary>

Query: **cell-order** (18 ms)\
&nbsp;&nbsp;&nbsp;╰ 0 -> 1 fails at cell 0 (needs total)\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ affected: 0

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

```json
{"cell-order":{".meta":{},"results":[{"cells":[{"cell":{"head":1,"from":2,"to":2},"effects":[],"needs":[{"name":"total","resource":"variable","id":1,"range":[2,7,2,11],"unit":3,"anyOf":[{"resource":"variable","name":"total","kind":"any"}],"providers":[1]}],"lacks":[],"bans":[]},{"cell":{"head":3,"from":4,"to":4},"effects":[{"binds":{"resource":"variable","name":"total","kind":"value"},"range":[4,1,4,14],"unit":8,"id":4}],"needs":[],"lacks":[],"bans":[]}],"order":[0,1],"failures":[{"cell":0,"at":0,"missing":[{"name":"total","resource":"variable","id":1,"range":[2,7,2,11],"unit":3,"anyOf":[{"resource":"variable","name":"total","kind":"any"}],"providers":[1]}]}],"hazards":[],"firstOrder":[1,0],"count":1,"countExactLog10":0,"countExact":"1","boundLog10":0,"boundExact":true,"lacking":[],"possible":2,"affected":[0]}]},".meta":{}}
```

</details>

</details>

<details>

<summary style="color:gray">Implementation Details</summary>

The Cell Order Query is executed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/cell-order-query/cell-order-query-format.ts#L126"><code>executeCellOrderQuery</code></a>.

</details>