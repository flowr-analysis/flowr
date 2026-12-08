_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-12-08, 11:22:21 UTC (v2.17.21), do not edit directly._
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

Query: **cell-order** (54 ms)\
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
class OrderFailure{
    cell#58; CellIndex
    at#58; number
    missing#58; CellNeed#91;#93;
}
click OrderFailure href "https://github.com/flowr-analysis/flowr/tree/main/src/notebook/cell-session.ts#L199" "A cell that lacked something when it ran, #96;at#96; being its place in the order."
class OrderHazard{
    kind#58; HazardKind
    cell#58; CellIndex
    need#58; CellNeed
    providers#58; CellIndex#91;#93;
}
click OrderHazard href "https://github.com/flowr-analysis/flowr/tree/main/src/notebook/order-hazards.ts#L14" ""
class CellRunState{
    cell#58; CellIndex
    state#58; RunState
    missing?#58; CellNeed#91;#93;
    below?#58; CellNeed
    from?#58; CellIndex
    instead?#58; CellIndex
    because?#58; CellIndex
}
click CellRunState href "https://github.com/flowr-analysis/flowr/tree/main/src/notebook/run-states.ts#L21" ""
class CellNextStep{
    cell#58; CellIndex
    mark#58; NextStep
    missing?#58; CellNeed#91;#93;
    stuck?#58; CellNeed#91;#93;
    stranded?#58; CellIndex#91;#93;
    changes?#58; NextStepChange#91;#93;
    unblocks?#58; CellIndex#91;#93;
}
click CellNextStep href "https://github.com/flowr-analysis/flowr/tree/main/src/notebook/next-steps.ts#L27" ""
class CellGraph{
    = DataflowGraph
}
click CellGraph href "https://github.com/flowr-analysis/flowr/tree/main/src/notebook/cell-graph.ts#L15" "A cell graph is the dataflow graph of what the cells of a notebook read of each other#58; the vertices that read what another cell provides, the vertices of the other cells that provide it, and a reads edge from each read to them. A cell that reads what it binds itself (#96;x #60;#45; x #43; 1#96;) gets a virtual self#45;loop#58; a reads edge from its read to its own binding. Like a #60;code#62;CallGraph#60;/code#62; it is a view of the dataflow graph, so whatever draws one draws the other."
class CellOrderTexts{
    failures#58; string#91;#93;
    hazards#58; string#91;#93;
    links#58; string#91;#93;
    states#58; (RunStateText #38; #123; cell#58; CellIndex #125;)#91;#93;
    nextSteps#58; #123; cell#58; CellIndex, mark#58; CellNextStep#91;#39;mark#39;#93;, note#58; stri...
}
click CellOrderTexts href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/cell-order-query/cell-order-query-format.ts#L55" "The answer in words, the cells called by the names of the query."
CellOrderQueryResult --> CellOrderAnswer : results
CellOrderAnswer --> CellFacts : cells
CellOrderAnswer --> CellIndex : order
CellOrderAnswer --> OrderFailure : failures
CellOrderAnswer --> OrderHazard : hazards
CellOrderAnswer --> CellIndex : orders?
CellOrderAnswer --> CellIndex : firstOrder?
CellOrderAnswer --> CellIndex : affected?
CellOrderAnswer --> CellRunState : states?
CellOrderAnswer --> CellNextStep : nextSteps?
CellOrderAnswer --> CellGraph : graph?
CellOrderAnswer --> CellOrderTexts : texts?
CellOrderAnswer --> CellIndex : lacking
CellOrderAnswer --> CellIndex : cycle?
OrderFailure --> CellIndex : cell
OrderHazard --> CellIndex : cell
OrderHazard --> CellIndex : providers
CellRunState --> CellIndex : cell
CellRunState --> CellIndex : from?
CellRunState --> CellIndex : instead?
CellRunState --> CellIndex : because?
CellNextStep --> CellIndex : cell
CellNextStep --> CellIndex : stranded?
CellNextStep --> CellIndex : unblocks?
CellOrderTexts --> CellIndex : states
CellOrderTexts --> CellIndex : nextSteps
CellOrderTexts --> CellNextStep : nextSteps
```

<details><summary style="color:gray">What the fields mean</summary>

| Type | Field | Meaning |
|---|---|---|
| `CellOrderAnswer` | `cells` | each cell with what it needs from the others and what it does |
| `CellOrderAnswer` | `failures` | the cells of <code>CellOrderAnswer#order</code> that need something no cell before them provides |
| `CellOrderAnswer` | `hazards` | reads whose value depends on how often and in which order cells ran: a cell building on its own result, or a name several cells bind |
| `CellOrderAnswer` | `orders?` | the working orders, each running as many cells as it can |
| `CellOrderAnswer` | `firstOrder?` | the first order that runs all cells, preferring the order of the notebook, if one of the first few does |
| `CellOrderAnswer` | `more?` | whether there are more working orders than listed |
| `CellOrderAnswer` | `states?` | for a session: what its runs mean for each cell that ran |
| `CellOrderAnswer` | `nextSteps?` | for a session: for each cell the mark of running it next (`safe`, `strands`, `blocked`, or `ran`, see <code>nextSteps</code> ), searched from the session the runs left, cells that may run again (as `runs` allows, or <code>CellOrderQuery#edited</code> ) counting as not run yet |
| `CellOrderAnswer` | `count` | how many orders run all cells, counting at most the configured `notebook.countedOrders` and searching at most `notebook.orderSearchSeconds` |
| `CellOrderAnswer` | `countCut?` | what ended the count early: `limit` (there are at least `count` orders) or `time` (there may be more), omitted if it counted all |
| `CellOrderAnswer` | `estimate?` | if the count was cut: how many orders run all cells, their exact number if <code>CellOrderAnswer#countExact</code> is given, else an estimate from `notebook.estimateProbes` random walks (see <code>estimateOrders</code> ) |
| `CellOrderAnswer` | `countExactLog10?` | `log10` of the exact number of orders that run all cells (see <code>countOrdersOverStates</code> ), `null` if none does, omitted unless every cell runs exactly once and the count over at most `notebook.countedStates` states of the session finished within `notebook.orderSearchSeconds` |
| `CellOrderAnswer` | `countExact?` | the exact number of orders that run all cells, in decimal, whenever <code>CellOrderAnswer#countExactLog10</code> is given |
| `CellOrderAnswer` | `boundLog10?` | `log10` of an upper bound on how many orders run all cells (see <code>boundOrders</code> ): `null` if none does (the cells need each other in a cycle, or a cell needs what no other cell binds), omitted unless every cell runs exactly once |
| `CellOrderAnswer` | `boundExact?` | whether <code>CellOrderAnswer#boundLog10</code> counts the orders that keep the precedences exactly rather than bounding them |
| `CellOrderAnswer` | `lacking` | the cells that lack what no cell binds (see <code>CellFacts#lacks</code> ): they fail in every order, which the orders do not show |
| `CellOrderAnswer` | `possible?` | how many orders there are at all as the cells run as often as assumed, omitted if they are endless (cells may run again) |
| `CellOrderAnswer` | `cycle?` | the cells that need each other so that no order runs them, and the move of one statement that mends it, if one does |
| `CellOrderAnswer` | `entry?` | for the files of a project: the file that says in which order they run, if there is one |
| `CellFacts` | `lacks` | what the cell reads and no other cell binds, before it binds it itself (`print(d); d <- 1`) or not at all. No order of the cells helps, but a run of the cell without it fails. |
| `CellFacts` | `bans?` | what the cell fails with if the session holds it (see <code>CellNeed.absent</code> ), as a warning once a cell before set `options(warn = 2)` |
| `OrderHazard` | `providers` | for <code>HazardKind.Accumulates</code> the cells that bind the name first, for <code>HazardKind.Competes</code> those binding it anew |
| `CellRunState` | `missing?` | for <code>RunState.Missing</code> : what the cell lacked when it last ran |
| `CellRunState` | `below?` | for <code>RunState.OutOfOrder</code> : what it used that running the notebook top to bottom gives it otherwise |
| `CellRunState` | `from?` | for <code>RunState.OutOfOrder</code> : the cell it used <code>CellRunState#below</code> of |
| `CellRunState` | `instead?` | for <code>RunState.OutOfOrder</code> : the cell it gets <code>CellRunState#below</code> of running the notebook top to bottom, if any |
| `CellRunState` | `because?` | for <code>RunState.Stale</code> : the cell it reads that changed, ran again, or is stale, for <code>RunState.Repeated</code> : the cell to run before it |
| `CellNextStep` | `missing?` | for <code>NextStep.Blocked</code> : what the cell lacks |
| `CellNextStep` | `stuck?` | for <code>NextStep.Strands</code> : the cells left that need what no cell can provide any more |
| `CellNextStep` | `stranded?` | for <code>NextStep.Strands</code> : the cells that no order can run any more |
| `CellNextStep` | `changes?` | for <code>NextStep.Safe</code> : what it binds anew that other cells read |
| `CellNextStep` | `unblocks?` | for <code>NextStep.Ran</code> : the blocked cells that running this cell again unblocks |
| `CellOrderTexts` | `failures` | for each cell of the order that lacks something |
| `CellOrderTexts` | `links` | for each cell that reads what others provide |
| `CellOrderTexts` | `states` | for each cell of the session that is not up to date |
| `CellOrderTexts` | `nextSteps` | for each cell of a session: its next-step mark and why |

</details>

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

_Results (prettified and summarized):_

Query: **cell-order** (36 ms)\
&nbsp;&nbsp;&nbsp;╰ 0 -> 1 fails at cell 0 (needs total)

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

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

_Results (prettified and summarized):_

Query: **cell-order** (27 ms)\
&nbsp;&nbsp;&nbsp;╰ 0 -> 1 fails at cell 0 (needs total)\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ affected: 0

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"cell-order":{".meta":{},"results":[{"cells":[{"cell":{"head":1,"from":2,"to":2},"effects":[],"needs":[{"name":"total","resource":"variable","id":1,"range":[2,7,2,11],"unit":3,"anyOf":[{"resource":"variable","name":"total","kind":"any"}],"providers":[1]}],"lacks":[],"bans":[]},{"cell":{"head":3,"from":4,"to":4},"effects":[{"binds":{"resource":"variable","name":"total","kind":"value"},"range":[4,1,4,14],"unit":8,"id":4}],"needs":[],"lacks":[],"bans":[]}],"order":[0,1],"failures":[{"cell":0,"at":0,"missing":[{"name":"total","resource":"variable","id":1,"range":[2,7,2,11],"unit":3,"anyOf":[{"resource":"variable","name":"total","kind":"any"}],"providers":[1]}]}],"hazards":[],"firstOrder":[1,0],"count":1,"countExactLog10":0,"countExact":"1","boundLog10":0,"boundExact":true,"lacking":[],"possible":2,"affected":[0]}]},".meta":{}}
```

</details>

</details>

<details>

<summary style="color:gray">Implementation Details</summary>

The Cell Order Query is executed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/cell-order-query/cell-order-query-format.ts#L126"><code>executeCellOrderQuery</code></a>.

</details>