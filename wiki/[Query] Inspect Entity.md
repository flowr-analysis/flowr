_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-12-08, 12:57:55 UTC (v2.17.21), do not edit directly._
<h2 id="Inspect Entity Query">Inspect Entity Query&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Query-API">overview</a>]</sup></h2>

Lists the plots and tables the code builds and what each of them shows.\
_This query is requested with the type `inspect-entity`._\
Run in the REPL: `:query @inspect-entity [(<crit>;...)] <code | file://path>`

An _entity_ is a plot, several plots arranged into one figure (a _composite_), or a table.
For each entity, the query reports its _facets_: the things a reader sees, like the title, the label and the limits of an axis, the colors, the legend, or the caption of a table.
Every value comes with the code it was written as, and with the value itself whenever flowR can tell it (it follows variables and constants, see the [Resolve Value Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Resolve-Value)). A value flowR cannot tell is shown as its code in angle brackets, a value set by a mapping such as `aes(colour = cyl)` names a column and is marked with a `~`.
The query also reports what the entity draws (its _marks_, more than one for a combined plot), the labels placed into it, its scales, the comments directly above it (like `# Figure 1`), the graphics device it is drawn on, and the file it ends up in.

Plots are those the [Dependencies Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Dependencies) finds as visualizations, together with what it links to them. Tables are the calls building one, together with the calls they flow into.
None of this is hard-coded in the query: the built-in definition of each function names the facet each of its formals sets, and the tags saying what it draws, in `EntityFactsOf` of the default built-in configuration. Adding a plotting or table package means adding its functions there.

```json
[ { "type": "inspect-entity" } ]
```

(This can be shortened to `@inspect-entity` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **inspect-entity** (29 ms)\
&nbsp;&nbsp;&nbsp;**plot**  _ggplot (node 25) as p on pdf to cars.pdf_\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_shown:_ node 55\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_layers:_ ggplot + aes\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_data:_ mtcars\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_columns:_ wt, mpg, cyl\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_x:_ ~wt\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_y:_ ~mpg\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_color:_ ~factor(cyl)\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_comment:_ Figure 1: weight against mileage\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_defaults:_ x-label "wt", y-label "mpg", legend-title "factor(cyl)", legend-position "right"\
&nbsp;&nbsp;&nbsp;**table**  _kable (node 71) _\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_layers:_ kable\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_data:_ mtcars\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_caption:_ "The first cars"

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"inspect-entity":{".meta":{},"entities":[{"id":25,"kind":"plot","function":"ggplot","name":"p","layers":[{"id":25,"function":"ggplot"},{"id":23,"function":"aes"}],"data":["mtcars"],"columns":["wt","mpg","cyl"],"marks":[],"facets":{"x":[{"id":13,"code":"wt","mapped":true}],"y":[{"id":15,"code":"mpg","mapped":true}],"color":[{"id":21,"code":"factor(cyl)","mapped":true}],"x-label":[{"id":13,"code":"wt","value":"wt","default":true}],"y-label":[{"id":15,"code":"mpg","value":"mpg","default":true}],"legend-title":[{"id":21,"code":"factor(cyl)","value":"factor(cyl)","default":true}],"legend-position":[{"id":25,"code":"\"right\"","value":"right","default":true}]},"comments":["Figure 1: weight against mileage"],"device":{"id":7,"function":"pdf","file":"cars.pdf"},"file":"cars.pdf","shown":55,"parts":[25,7,57,55,23]},{"id":71,"kind":"table","function":"kable","layers":[{"id":71,"function":"kable"}],"data":["mtcars"],"marks":[],"facets":{"caption":[{"id":69,"code":"\"The first cars\"","value":"The first cars"}]},"parts":[71]}]},".meta":{}}
```

</details>

<details> <summary style="color:gray">Original Code</summary>

```r
library(ggplot2)
pdf("cars.pdf")
# Figure 1: weight against mileage
p <- ggplot(mtcars, aes(wt, mpg, colour = factor(cyl))) +
  geom_point() + geom_smooth() +
  labs(title = "Heavier cars use more fuel", x = "Weight", y = "Miles per gallon") +
  xlim(1, 6)
print(p)
dev.off()
library(knitr)
kable(head(mtcars), caption = "The first cars")
```

</details>
	
</details>

Use the query to find a figure or table by what it shows, for example the plot titled "fuel" in a long analysis (see the examples below),
or to check that every figure has a title, axis labels, and alt text. Each of the result's `entities` is an <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/inspect-entity-query/inspect-entity-query-format.ts#L71"><code><span title="A plot or table the code builds, and what it shows.">Entity</span></code></a>.

The facets, and the functions and formals setting them by default:

<details><summary>All facets</summary>

| Facet | Set by |
|---|---|
| `title` | `plot(main)`, `plot.default(main)`, `points(main)`, `xyplot(main)`, `stripchart(main)`, `matpoints(main)`, `lines(main)`, `abline(main)`, and 56 more |
| `subtitle` | `plot(sub)`, `plot.default(sub)`, `points(sub)`, `xyplot(sub)`, `stripchart(sub)`, `matpoints(sub)`, `lines(sub)`, `abline(sub)`, and 38 more |
| `caption` | `labs(caption)`, `ggscatter(caption)`, `ggline(caption)`, `ggbarplot(caption)`, `ggboxplot(caption)`, `ggviolin(caption)`, `gghistogram(caption)`, `ggdensity(caption)`, and 18 more |
| `note` | `xtable(notes)`, `kable(notes)`, `kbl(notes)`, `datatable(notes)`, `pander(notes)`, `tt(notes)`, `modelsummary(notes)`, `gt(notes)`, and 8 more |
| `alt` | `labs(alt)` |
| `reference` | `xtable(label)`, `kable(label)`, `kbl(label)`, `datatable(label)`, `pander(label)`, `tt(label)`, `modelsummary(label)`, `gt(label)`, and 5 more |
| `x-label` | `scale_x_time(name)`, `scale_x_datetime(name)`, `scale_x_reverse(name)`, `scale_x_log10(name)`, `scale_x_discrete(name)`, `scale_x_continuous(name)`, `scale_x_binned(name)`, `scale_x_date(name)`, and 46 more |
| `y-label` | `scale_y_time(name)`, `scale_y_continuous(name)`, `scale_y_datetime(name)`, `scale_y_sqrt(name)`, `scale_y_binned(name)`, `scale_y_discrete(name)`, `scale_y_reverse(name)`, `scale_y_log10(name)`, and 46 more |
| `x-ticks` | `scale_x_time(breaks)`, `scale_x_datetime(breaks)`, `scale_x_reverse(breaks)`, `scale_x_log10(breaks)`, `scale_x_discrete(breaks)`, `scale_x_continuous(breaks)`, `scale_x_binned(breaks)`, `scale_x_date(breaks)`, and 1 more |
| `y-ticks` | `scale_y_time(breaks)`, `scale_y_continuous(breaks)`, `scale_y_datetime(breaks)`, `scale_y_sqrt(breaks)`, `scale_y_binned(breaks)`, `scale_y_discrete(breaks)`, `scale_y_reverse(breaks)`, `scale_y_log10(breaks)`, and 1 more |
| `x-tick-labels` | `scale_x_time(labels)`, `scale_x_datetime(labels)`, `scale_x_reverse(labels)`, `scale_x_log10(labels)`, `scale_x_discrete(labels)`, `scale_x_continuous(labels)`, `scale_x_binned(labels)`, `scale_x_date(labels)`, and 6 more |
| `y-tick-labels` | `scale_y_time(labels)`, `scale_y_continuous(labels)`, `scale_y_datetime(labels)`, `scale_y_sqrt(labels)`, `scale_y_binned(labels)`, `scale_y_discrete(labels)`, `scale_y_reverse(labels)`, `scale_y_log10(labels)`, and 2 more |
| `x-limits` | `scale_x_time(limits)`, `scale_x_datetime(limits)`, `scale_x_reverse(limits)`, `scale_x_log10(limits)`, `scale_x_discrete(limits)`, `scale_x_continuous(limits)`, `scale_x_binned(limits)`, `scale_x_date(limits)`, and 48 more |
| `y-limits` | `scale_y_time(limits)`, `scale_y_continuous(limits)`, `scale_y_datetime(limits)`, `scale_y_sqrt(limits)`, `scale_y_binned(limits)`, `scale_y_discrete(limits)`, `scale_y_reverse(limits)`, `scale_y_log10(limits)`, and 48 more |
| `ticks` | `axis(at)` |
| `tick-labels` | `axis(labels)` |
| `side` | `mtext(side)`, `axis(side)` |
| `legend` | `scale_linewidth_ordinal(labels)`, `scale_fill_steps(labels)`, `scale_color_gradient2(labels)`, `scale_size_manual(labels)`, `scale_colour_discrete(labels)`, `scale_color_identity(labels)`, `scale_fill_fermenter(labels)`, `scale_alpha_manual(labels)`, and 172 more |
| `legend-title` | `scale_linewidth_ordinal(name)`, `scale_fill_steps(name)`, `scale_color_gradient2(name)`, `scale_size_manual(name)`, `scale_colour_discrete(name)`, `scale_color_identity(name)`, `scale_fill_fermenter(name)`, `scale_alpha_manual(name)`, and 187 more |
| `legend-position` | `legend(x)`, `legend(y)`, `theme(legend.position)`, `theme_update(legend.position)`, `theme_replace(legend.position)`, `ggscatter(legend)`, `ggline(legend)`, `ggbarplot(legend)`, and 8 more |
| `label` | `text(labels)`, `mtext(text)`, `aes(label)`, `annotate(label)`, `geom_point(label)`, `geom_jitter(label)`, `geom_count(label)`, `geom_pointrange(label)`, and 47 more |
| `x` | `text(x)`, `aes(x)`, `annotate(x)`, `geom_point(x)`, `geom_jitter(x)`, `geom_count(x)`, `geom_pointrange(x)`, `geom_qq(x)`, and 53 more |
| `y` | `text(y)`, `aes(y)`, `annotate(y)`, `geom_point(y)`, `geom_jitter(y)`, `geom_count(y)`, `geom_pointrange(y)`, `geom_qq(y)`, and 53 more |
| `color` | `plot(col)`, `plot(border)`, `plot.default(col)`, `plot.default(border)`, `points(col)`, `points(border)`, `xyplot(col)`, `xyplot(border)`, and 175 more |
| `fill` | `plot(bg)`, `plot.default(bg)`, `points(bg)`, `xyplot(bg)`, `stripchart(bg)`, `matpoints(bg)`, `lines(bg)`, `abline(bg)`, and 88 more |
| `size` | `plot(cex)`, `plot.default(cex)`, `points(cex)`, `xyplot(cex)`, `stripchart(cex)`, `matpoints(cex)`, `lines(cex)`, `abline(cex)`, and 80 more |
| `shape` | `plot(pch)`, `plot.default(pch)`, `points(pch)`, `xyplot(pch)`, `stripchart(pch)`, `matpoints(pch)`, `lines(pch)`, `abline(pch)`, and 81 more |
| `alpha` | `aes(alpha)`, `annotate(alpha)`, `geom_point(alpha)`, `geom_jitter(alpha)`, `geom_count(alpha)`, `geom_pointrange(alpha)`, `geom_qq(alpha)`, `stat_summary(alpha)`, and 45 more |
| `line-type` | `plot(lty)`, `plot.default(lty)`, `points(lty)`, `xyplot(lty)`, `stripchart(lty)`, `matpoints(lty)`, `lines(lty)`, `abline(lty)`, and 81 more |
| `line-width` | `plot(lwd)`, `plot.default(lwd)`, `points(lwd)`, `xyplot(lwd)`, `stripchart(lwd)`, `matpoints(lwd)`, `lines(lwd)`, `abline(lwd)`, and 80 more |
| `group` | `aes(group)` |
| `plot-type` | `plot(type)`, `plot.default(type)`, `points(type)`, `xyplot(type)`, `stripchart(type)`, `matpoints(type)`, `lines(type)`, `abline(type)`, and 6 more |
| `panels-by` | `qplot(facets)`, `quickplot(facets)`, `facet_wrap(facets)`, `facet_grid(rows)`, `facet_grid(cols)` |
| `panels` | `par(mfrow)`, `par(mfcol)`, `layout(mat)`, `facet_wrap(nrow)`, `facet_wrap(ncol)`, `ggarrange(ncol)`, `ggarrange(nrow)`, `grid.arrange(ncol)`, and 5 more |
| `panel-label` | `labs(tag)`, `ggarrange(labels)`, `grid.arrange(labels)`, `plot_grid(labels)`, `wrap_plots(labels)`, `plot_annotation(tag_levels)` |
| `column-labels` | `xtable(col.names)`, `xtable(colnames)`, `kable(col.names)`, `kable(colnames)`, `kbl(col.names)`, `kbl(colnames)`, `datatable(col.names)`, `datatable(colnames)`, and 23 more |

</details>

<h3 id="Options">Options</h3>

Besides its `type`, the query takes:

| Option | Type | Required | Description |
|---|---|---|---|
| `filter` | string[] | no | Keep the entities built by a call at one of these slicing criteria. |
| `kinds` | ("plot" \| "composite" \| "table")[] | no | Keep only these kinds: plot, composite (several plots arranged into one), or table. |
| `name` | string | no | Keep the entities assigned to a variable matching this regular expression. |
| `match` | object | no | Keep the entities where every facet given (`comment` for the comments above, `any` for all text) matches its regular expression, ignoring case, e.g. `{ "title": "mpg" }`. |
| `facets` | ("title" \| "subtitle" \| "caption" \| "note" \| "alt" \| "reference" \| "x-label" \| "y-label" \| "x-ticks" \| "y-ticks" \| "x-tick-labels" \| "y-tick-labels" \| "x-limits" \| "y-limits" \| "ticks" \| "tick-labels" \| "side" \| "legend" \| "legend-title" \| "legend-position" \| "label" \| "x" \| "y" \| "color" \| "fill" \| "size" \| "shape" \| "alpha" \| "line-type" \| "line-width" \| "group" \| "plot-type" \| "panels-by" \| "panels" \| "panel-label" \| "column-labels")[] | no | Report only these facets. |

<h3 id="Result">Result</h3>

The query answers with <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/inspect-entity-query/inspect-entity-query-format.ts#L126"><code>InspectEntityQueryResult</code></a>, made up of the types below (click one to see its definition):

```mermaid
classDiagram
direction LR
class InspectEntityQueryResult{
    entities#58; Entity#91;#93;
}
click InspectEntityQueryResult href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/inspect-entity-query/inspect-entity-query-format.ts#L126" ""
class Entity{
    id#58; NodeId
    kind#58; EntityKind
    function#58; string
    name?#58; string
    layers#58; EntityLayer#91;#93;
    data?#58; string#91;#93;
    columns?#58; string#91;#93;
    marks#58; SemanticCallTag#91;#93;
    facets#58; EntityFacetValues
    labels?#58; EntityLabel#91;#93;
    scales?#58; EntityScale#91;#93;
    panels?#58; NodeId#91;#93;
    comments?#58; string#91;#93;
    device?#58; EntityDevice
    file?#58; string
    shown?#58; NodeId
    extends?#58; NodeId
    parts#58; NodeId#91;#93;
}
click Entity href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/inspect-entity-query/inspect-entity-query-format.ts#L71" "A plot or table the code builds, and what it shows."
class EntityLayer{
    id#58; NodeId
    function#58; string
}
click EntityLayer href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/inspect-entity-query/inspect-entity-query-format.ts#L62" "A call building an entity, as the #96;geom#95;point()#96; layer of a ggplot."
class EntityFacetValues{
    #91;F in EntityFacet#93;?#58; FacetValue#91;#93;
}
click EntityFacetValues href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/inspect-entity-query/inspect-entity-query-format.ts#L68" "Every #60;code#62;FacetValue#60;/code#62; the calls building an entity give for each facet, in the order of the calls."
class EntityLabel{
    text#58; FacetValue
    x?#58; FacetValue
    y?#58; FacetValue
}
click EntityLabel href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/inspect-entity-query/inspect-entity-query-format.ts#L38" "Text placed into a plot, like #96;text(2, 3, #34;peak#34;)#96; or #96;annotate(#34;text#34;, x = 2, y = 3, label = #34;peak#34;)#96;."
class EntityScale{
    id#58; NodeId
    function#58; string
    continuous#58; boolean
}
click EntityScale href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/inspect-entity-query/inspect-entity-query-format.ts#L45" "A scale of a plot, like #96;scale#95;x#95;log10()#96;."
class EntityDevice{
    id#58; NodeId
    function#58; string
    file?#58; string
}
click EntityDevice href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/inspect-entity-query/inspect-entity-query-format.ts#L53" "The graphics device a plot is drawn on, like #96;pdf(#34;a.pdf#34;)#96;."
class FacetValue{
    id#58; NodeId
    code#58; string
    value?#58; unknown
    mapped?#58; true
    default?#58; true
    overridden?#58; true
}
click FacetValue href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/inspect-entity-query/inspect-entity-query-format.ts#L22" "The value of an argument setting a facet. When flowR cannot tell the value, the code stands for it."
InspectEntityQueryResult --> Entity : entities
Entity --> EntityLayer : layers
Entity --> EntityFacetValues : facets
Entity --> EntityLabel : labels?
Entity --> EntityScale : scales?
Entity --> EntityDevice : device?
EntityFacetValues --> FacetValue : #91;F in EntityFacet#93;?
EntityLabel --> FacetValue : text
EntityLabel --> FacetValue : x?
EntityLabel --> FacetValue : y?
```

<details><summary style="color:gray">What the fields mean</summary>

| Type | Field | Meaning |
|---|---|---|
| `Entity` | `id` | the call creating it, like `ggplot(...)` |
| `Entity` | `function` | the function creating it, like `ggplot` or `kable` |
| `Entity` | `name?` | the variable it is assigned to |
| `Entity` | `layers` | the calls telling something about it, as `ggplot`, `geom_point`, `labs`, after the setters it reads, as `par` or `theme_set` |
| `Entity` | `data?` | the variables it reads, like the data frame it shows |
| `Entity` | `columns?` | the columns its mappings name, like `cyl` in `aes(colour = cyl)` |
| `Entity` | `marks` | what it draws; a plot drawing more than one kind of mark combines them |
| `Entity` | `panels?` | for a composite, the plots it arranges |
| `Entity` | `comments?` | the comments directly above the statement creating it, without the `#` |
| `Entity` | `file?` | the file it ends up in, through a device, a copy of one (`dev.copy`), or `ggsave` |
| `Entity` | `shown?` | For a plot object, like a ggplot, built step by step and shown at several places, each place shows a version of its own with the parts reaching it: the node showing this version, the statement echoing it, `print(p)` or `ggsave("a.png", p)`. Missing for a plot never shown or drawn at once. |
| `Entity` | `extends?` | the <code>Entity#shown</code> node of the version this one adds to |
| `Entity` | `parts` | every call building it, the creating one first |
| `EntityScale` | `continuous` | whether it maps numbers (`true`) or categories (`false`) |
| `EntityDevice` | `id` | the call opening it |
| `EntityDevice` | `file?` | the file it writes, if it writes one |
| `FacetValue` | `id` | the argument |
| `FacetValue` | `code` | the code of the argument |
| `FacetValue` | `value?` | the value R computes for it: a string, number, logical, or a vector of them; missing if flowR cannot tell |
| `FacetValue` | `mapped?` | set by a mapping like `aes(colour = cyl)`, so the code names a column of the data instead of a value |
| `FacetValue` | `default?` | no argument sets it, R uses this value by default (the `id` is then the call it is the default of) |
| `FacetValue` | `overridden?` | a later value replaces it, as `labs(title = "B")` replaces an earlier `labs(title = "A")`, an argument of `plot` what `par` set, or `theme_update` what `theme_set` set |

</details>

<h3 id="Examples">Examples</h3>

<h4 id="A_32_base_32_plot">A base plot</h4>

The title, axis label and limits `plot` sets, the line `lines` adds (making the plot a combined one), and the legend.

```r
plot(cars, main = "Stopping", xlab = "Speed", xlim = c(0, 30))
lines(lowess(cars))
legend("topleft", legend = c("cars", "trend"))
```

```json
[ { "type": "inspect-entity" } ]
```

(This can be shortened to `@inspect-entity` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **inspect-entity** (9 ms)\
&nbsp;&nbsp;&nbsp;**plot** "Stopping" _plot (node 17) _\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_layers:_ plot + lines + legend\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_marks:_ points and lines\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_data:_ cars\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_x-label:_ "Speed"\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_x-limits:_ [0,30]\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_legend-position:_ "topleft"\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_legend:_ ["cars","trend"]\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_defaults:_ plot-type "p", color "black", shape 1, size 1, line-type "solid", line-width 1

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"inspect-entity":{".meta":{},"entities":[{"id":17,"kind":"plot","function":"plot","layers":[{"id":17,"function":"plot"},{"id":24,"function":"lines"},{"id":36,"function":"legend"}],"data":["cars"],"marks":["draws-points","draws-lines"],"facets":{"title":[{"id":4,"code":"\"Stopping\"","value":"Stopping"}],"x-label":[{"id":7,"code":"\"Speed\"","value":"Speed"}],"x-limits":[{"id":15,"code":"c(0, 30)","value":[0,30]}],"legend-position":[{"id":26,"code":"\"topleft\"","value":"topleft"}],"legend":[{"id":34,"code":"c(\"cars\", \"trend\")","value":["cars","trend"]}],"plot-type":[{"id":17,"code":"\"p\"","value":"p","default":true}],"color":[{"id":17,"code":"\"black\"","value":"black","default":true}],"shape":[{"id":17,"code":"1","value":1,"default":true}],"size":[{"id":17,"code":"1","value":1,"default":true}],"line-type":[{"id":24,"code":"\"solid\"","value":"solid","default":true}],"line-width":[{"id":24,"code":"1","value":1,"default":true}]},"parts":[17,24,36]}]},".meta":{}}
```

</details>

</details>

<h4 id="A_32_ggplot_32_shown_32_twice">A ggplot shown twice</h4>

Each place showing the plot shows a version with the layers reaching it: the second extends the first and its title overrides the first one. The data, the columns mapped, and the values R uses by default are listed too.

```r
library(ggplot2)
p <- ggplot(mpg, aes(displ, hwy)) + geom_point() + labs(title = "A")
p
p + labs(title = "B")
```

```json
[ { "type": "inspect-entity" } ]
```

(This can be shortened to `@inspect-entity` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **inspect-entity** (14 ms)\
&nbsp;&nbsp;&nbsp;**plot** "A" _ggplot (node 15) as p_\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_shown:_ node 26\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_layers:_ ggplot + aes + geom_point + labs\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_marks:_ points\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_data:_ mpg\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_columns:_ displ, hwy\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_x:_ ~displ\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_y:_ ~hwy\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_defaults:_ x-label "displ", y-label "hwy", legend-position "right", color "black", shape 19, size 1.5\
&nbsp;&nbsp;&nbsp;**plot** "A" (overridden) "B" _ggplot (node 15) _\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_shown:_ node 33\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_extends:_ "A" (node 26)\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_layers:_ ggplot + aes + geom_point + labs + labs\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_marks:_ points\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_data:_ mpg\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_columns:_ displ, hwy\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_x:_ ~displ\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_y:_ ~hwy\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_defaults:_ x-label "displ", y-label "hwy", legend-position "right", color "black", shape 19, size 1.5

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"inspect-entity":{".meta":{},"entities":[{"id":15,"kind":"plot","function":"ggplot","name":"p","layers":[{"id":15,"function":"ggplot"},{"id":13,"function":"aes"},{"id":17,"function":"geom_point"},{"id":23,"function":"labs"}],"data":["mpg"],"columns":["displ","hwy"],"marks":["draws-points"],"facets":{"x":[{"id":9,"code":"displ","mapped":true}],"y":[{"id":11,"code":"hwy","mapped":true}],"title":[{"id":21,"code":"\"A\"","value":"A"}],"x-label":[{"id":9,"code":"displ","value":"displ","default":true}],"y-label":[{"id":11,"code":"hwy","value":"hwy","default":true}],"legend-position":[{"id":15,"code":"\"right\"","value":"right","default":true}],"color":[{"id":17,"code":"\"black\"","value":"black","default":true}],"shape":[{"id":17,"code":"19","value":19,"default":true}],"size":[{"id":17,"code":"1.5","value":1.5,"default":true}]},"shown":26,"parts":[15,17,23,26,13]},{"id":15,"kind":"plot","function":"ggplot","layers":[{"id":15,"function":"ggplot"},{"id":13,"function":"aes"},{"id":17,"function":"geom_point"},{"id":23,"function":"labs"},{"id":32,"function":"labs"}],"data":["mpg"],"columns":["displ","hwy"],"marks":["draws-points"],"facets":{"x":[{"id":9,"code":"displ","mapped":true}],"y":[{"id":11,"code":"hwy","mapped":true}],"title":[{"id":21,"code":"\"A\"","value":"A","overridden":true},{"id":30,"code":"\"B\"","value":"B"}],"x-label":[{"id":9,"code":"displ","value":"displ","default":true}],"y-label":[{"id":11,"code":"hwy","value":"hwy","default":true}],"legend-position":[{"id":15,"code":"\"right\"","value":"right","default":true}],"color":[{"id":17,"code":"\"black\"","value":"black","default":true}],"shape":[{"id":17,"code":"19","value":19,"default":true}],"size":[{"id":17,"code":"1.5","value":1.5,"default":true}]},"shown":33,"extends":26,"parts":[15,17,23,32,33,13]}]},".meta":{}}
```

</details>

</details>

<h4 id="Searching_32_by_32_title">Searching by title</h4>

`match` takes a regular expression per facet (`any` for every text) and keeps only the entities matching all of them.

```r
hist(rnorm(9), main = "Noise")
plot(cars, main = "Stopping")
```

```json
[ { "type": "inspect-entity",   "match": { "title": "stop" } } ]
```

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **inspect-entity** (7 ms)\
&nbsp;&nbsp;&nbsp;**plot** "Stopping" _plot (node 16) _\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_layers:_ plot\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_marks:_ points\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_data:_ cars\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_defaults:_ plot-type "p", color "black", shape 1, size 1

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"inspect-entity":{".meta":{},"entities":[{"id":16,"kind":"plot","function":"plot","layers":[{"id":16,"function":"plot"}],"data":["cars"],"marks":["draws-points"],"facets":{"title":[{"id":14,"code":"\"Stopping\"","value":"Stopping"}],"plot-type":[{"id":16,"code":"\"p\"","value":"p","default":true}],"color":[{"id":16,"code":"\"black\"","value":"black","default":true}],"shape":[{"id":16,"code":"1","value":1,"default":true}],"size":[{"id":16,"code":"1","value":1,"default":true}]},"parts":[16]}]},".meta":{}}
```

</details>

</details>

<h4 id="Only_32_tables_44__32_only_32_captions">Only tables, only captions</h4>

`kinds` keeps the tables, `facets` reports only their captions.

```r
knitr::kable(cars, caption = "Cars")
plot(cars)
```

```json
[ { "type": "inspect-entity",   "kinds": [ "table" ],   "facets": [ "caption" ] } ]
```

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **inspect-entity** (8 ms)\
&nbsp;&nbsp;&nbsp;**table**  _kable (node 6) _\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_layers:_ kable\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_data:_ cars\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_caption:_ "Cars"

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"inspect-entity":{".meta":{},"entities":[{"id":6,"kind":"table","function":"kable","layers":[{"id":6,"function":"kable"}],"data":["cars"],"marks":[],"facets":{"caption":[{"id":4,"code":"\"Cars\"","value":"Cars"}]},"parts":[6]}]},".meta":{}}
```

</details>

</details>

<details>

<summary style="color:gray">Implementation Details</summary>

The Inspect Entity Query is executed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/inspect-entity-query/inspect-entity-query-executor.ts#L296"><code><span title="Executes the InspectEntityQuery : plots come from the visualizations of the dependencies query, tables from the calls tagged as building one.">executeInspectEntityQuery</span></code></a>.

</details>