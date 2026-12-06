_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-12-06, 20:15:39 UTC (v2.17.20), do not edit directly._
<h2 id="Cell Order Query">Cell Order Query&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Query-API">overview</a>]</sup></h2>

Checks in which orders the cells of a notebook run.\
_This query is requested with the type `cell-order`._

The cells are the chunks of an R Markdown or Quarto document, the code cells of a Jupyter notebook, or the `# %%` cells of a script, numbered from 0.
The query checks the given `order` (top to bottom by default), lists up to `orders` working orders, and with `changed` names the cells that may have to run again after these cells ran again or were edited.
The orders listed run without an error: a cell that lacks what no cell provides (`y <- x + 1` where nothing binds `x`) runs in none of them, so they end before it.
A cell that surely warns (`as.numeric("a")`, `log(-1)`, `rm(x)` without `x`, or a function whose body surely does, unless a handler such as `suppressWarnings` catches it) fails after a cell that set `options(warn = 2)`.
The answer's `count` counts the orders that run all cells up to `notebook.countedOrders` within `notebook.orderSearchSeconds`; if that cut the count short (`countCut`), `estimate` gives their exact number if it is known (below), and otherwise estimates it from `notebook.estimateProbes` random walks through the orders (Knuth's estimator, seeded, so the same each time). If every cell runs exactly once, `countExact` (in decimal) and `countExactLog10` (`null` if no order runs) give their exact number, counted over the states of the session rather than the orders (remembering the count from each state, keyed by the cells left and the part of the session they read, and splitting the cells left into parts that do not interact, whose orders interleave freely), as long as that takes at most `notebook.countedStates` states and `notebook.orderSearchSeconds`; otherwise they are omitted.
With a `session` (the cells in the order they ran), the answer also holds `states` (which cells are missing, out of order, repeated, edited, or stale) and `nextSteps`: for every cell the mark of running it next. `safe` keeps some order that runs the cells left, `strands` runs but leaves no such order (a dead end), `blocked` cannot run now as a read is unavailable (with alternative providers, any one suffices), and `ran` is a cell that is done (running it again may `unblocks` others). A safe step that redefines what a cell not run yet reads says so in `changes`. The search starts from the session the runs left and treats cells that may run again (by `runs`, or `edited`) as not run yet; with `names`, `texts.nextSteps` gives each mark in words.
With knitr, no chunk after one calling `knitr::knit_exit()` runs.
A cell evaluating code flowR cannot see (`eval(parse(text = paste0(name, " <- 1")))`) may bind any name, as a `load` of unknown names does, so a cell reading a name nothing else binds needs it; `evalBindsAny: false` (or `notebook.evalBindsAny` of the configuration) turns this off. Other analyses, as the linter rules, do not assume it unless the configuration says so.
What may not run, as code in a branch or in a loop that may run no round, is not needed for a cell to run, and a removal there (`if (cond) rm(x)`) removes nothing for sure; a branch no value can take (`if (runif(1) > 2)`) and a loop over no element (`for (i in seq_len(0))`) do not run at all, as far as the values are the same in every order of the cells (no cell binds `runif` or a name the condition reads twice).

What runs the cells decides what each cell starts with, which `runner` sets: `knitr` (the default for R Markdown, Quarto, and knitr Sweave, as RStudio runs inline chunks) starts each chunk with a new plot and in the directory of the document, so `abline(h = 1)` in a chunk after `plot(1:10)` fails (unless `opts_knit$set(global.device = TRUE)`) and a `setwd` holds only for its own chunk;
`session` (the default for `# %%` scripts, R console transcripts, and Sweave) runs the cells in one R session as a console does, keeping the plot, the graphics device, and the working directory, and evaluates no chunk options; `jupyter` starts each cell with a new plot.

```json
[ { "type": "cell-order",   "orders": 3,   "changed": [ 1 ],   "session": [ 1 ] } ]
```

_Results (prettified and summarized):_

Query: **cell-order** (27 ms)\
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

<details>

<summary style="color:gray">Implementation Details</summary>

The Cell Order Query is executed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/cell-order-query/cell-order-query-format.ts#L126"><code>executeCellOrderQuery</code></a>.

</details>