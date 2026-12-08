import type { BrandedIdentifier } from './identifier';

/**
 * A facet is one thing a reader sees on a plot or table: its title, the label of its x axis, the colors of its points, its caption.
 * A built-in definition names, per formal, the facet the argument sets (`main` of `plot` sets the {@link EntityFacet.Title}), so the
 * inspect-entity query can read every facet off the calls building an entity without knowing any plotting function itself.
 * Plots and tables share the facets they have in common, a caption is a caption on either.
 */
export enum EntityFacet {
	Title          = 'title',
	Subtitle       = 'subtitle',
	Caption        = 'caption',
	/** text below the entity, like the footnote or the source of a table */
	Note           = 'note',
	/** the text a screen reader reads out instead of the image */
	Alt            = 'alt',
	/** the name a document refers to the entity by, like the LaTeX `label` of `xtable` */
	Reference      = 'reference',
	LabelX         = 'x-label',
	LabelY         = 'y-label',
	/** where the ticks of the x axis sit */
	TicksX         = 'x-ticks',
	TicksY         = 'y-ticks',
	/** what the ticks of the x axis read */
	TickLabelsX    = 'x-tick-labels',
	TickLabelsY    = 'y-tick-labels',
	LimitsX        = 'x-limits',
	LimitsY        = 'y-limits',
	/** ticks on the axis the {@link EntityFacet.Side} of the same call names, as `at` of `axis(side, at)` */
	Ticks          = 'ticks',
	/** tick labels on the axis the {@link EntityFacet.Side} of the same call names */
	TickLabels     = 'tick-labels',
	/** a side of the plot as base graphics count them: 1 bottom, 2 left, 3 top, 4 right */
	Side           = 'side',
	/** the entries of the legend */
	Legend         = 'legend',
	LegendTitle    = 'legend-title',
	LegendPosition = 'legend-position',
	/** text placed into the plot at the {@link EntityFacet.X} and {@link EntityFacet.Y} of the same call, or on the {@link EntityFacet.Side} it names */
	Label          = 'label',
	/** where something is drawn horizontally; inside `aes` the column mapped to the x axis */
	X              = 'x',
	Y              = 'y',
	Color          = 'color',
	Fill           = 'fill',
	Size           = 'size',
	Shape          = 'shape',
	Alpha          = 'alpha',
	LineType       = 'line-type',
	LineWidth      = 'line-width',
	Group          = 'group',
	/** the letter `type` of `plot` takes, which decides whether it draws points, lines or both */
	PlotType       = 'plot-type',
	/** the variables splitting a plot into panels, as `facets` of `facet_wrap` */
	PanelsBy       = 'panels-by',
	/** how many rows or columns of panels there are, as `ncol` of `ggarrange` or `mfrow` of `par` */
	Panels         = 'panels',
	/** the tag of each panel, as `labels` of `ggarrange` or `tag` of `labs` */
	PanelLabel     = 'panel-label',
	ColumnLabels   = 'column-labels'
}

/** Per formal of a function, the facet its argument sets. The key `...` covers every argument going to the dots. */
export type EntityFacets = Readonly<Record<BrandedIdentifier, EntityFacet>>;

/** What a facet tied to a {@link EntityFacet.Side} becomes on the x axis (sides 1 and 3) and on the y axis (sides 2 and 4). */
export const SideFacets: Readonly<Partial<Record<EntityFacet, readonly [x: EntityFacet, y: EntityFacet]>>> = {
	[EntityFacet.Ticks]:      [EntityFacet.TicksX, EntityFacet.TicksY],
	[EntityFacet.TickLabels]: [EntityFacet.TickLabelsX, EntityFacet.TickLabelsY],
	[EntityFacet.Label]:      [EntityFacet.LabelX, EntityFacet.LabelY]
};
