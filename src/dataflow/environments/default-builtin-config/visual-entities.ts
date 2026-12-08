import { sig, Forced } from './shared-signatures';
import { fn, pkg } from './define-helpers';
import { Identifier, PkgName, type BrandedIdentifier } from '../identifier';
import { BuiltInProcName } from '../built-in-proc-name';
import { type BuiltInFnInfo, SemanticCallTag, type SemanticCallTags } from '../built-in-props';
import type { AnyBuiltInDefinition, BuiltInDefinitions } from '../built-in-config';
import { EntityFacet as F, type EntityFacets } from '../entity-facet';
import { GgPlotImplicitAddons } from './shared-configs';
import { compactRecord } from '../../../util/objects';

/** What a function tells about the plot or table it builds or adds to, see {@link EntityFacets}. */
export interface EntityFacts {
	readonly facets:   EntityFacets
	/** what it draws or builds, like {@link SemanticCallTag.DrawsLines} or {@link SemanticCallTag.BuildsTable} */
	readonly tags?:    SemanticCallTags
	/** see {@link BuiltInFnInfo#facetFormals} */
	readonly formals?: readonly BrandedIdentifier[]
}

const T = SemanticCallTag;

/** the graphical parameters base graphics calls take through their `...` (see `?par`) */
const BaseFacets: EntityFacets = { main: F.Title, sub: F.Subtitle, xlab: F.LabelX, ylab: F.LabelY, xlim: F.LimitsX, ylim: F.LimitsY, col: F.Color, border: F.Color, bg: F.Fill, pch: F.Shape, cex: F.Size, lty: F.LineType, lwd: F.LineWidth };
const PlotFacets: EntityFacets = { ...BaseFacets, type: F.PlotType };
/** the aesthetics a ggplot layer takes as fixed values, as `geom_point(colour = "red")` */
const LayerFacets: EntityFacets = { colour: F.Color, color: F.Color, fill: F.Fill, size: F.Size, shape: F.Shape, alpha: F.Alpha, linetype: F.LineType, linewidth: F.LineWidth, label: F.Label, x: F.X, y: F.Y };
const TitleFacets: EntityFacets = { title: F.Title, subtitle: F.Subtitle, caption: F.Caption };
const ArrangeFacets: EntityFacets = { ncol: F.Panels, nrow: F.Panels, labels: F.PanelLabel, legend: F.LegendPosition, top: F.Title };
const TableFacets: EntityFacets = { caption: F.Caption, label: F.Reference, 'col.names': F.ColumnLabels, colnames: F.ColumnLabels, title: F.Title, notes: F.Note };

/** The tags saying what a plot draws. */
export const MarkTags: ReadonlySet<SemanticCallTag> = new Set([T.DrawsPoints, T.DrawsLines, T.DrawsBars, T.DrawsAreas, T.DrawsDistribution, T.DrawsTiles, T.DrawsPie, T.DrawsMap, T.DrawsText]);

/** What `plot(type = )` draws per letter (see `?plot.default`); `n` draws nothing. */
export const PlotTypeMarks: Readonly<Record<string, SemanticCallTags>> = {
	p: [T.DrawsPoints], l: [T.DrawsLines], b: [T.DrawsPoints, T.DrawsLines], o: [T.DrawsPoints, T.DrawsLines],
	c: [T.DrawsLines], s: [T.DrawsLines], S: [T.DrawsLines], h: [T.DrawsBars]
};

/** the same facts for each of the names */
function each(names: readonly BrandedIdentifier[], facts: EntityFacts): [BrandedIdentifier, EntityFacts][] {
	return names.map(n => [n, facts]);
}

/** The facts of a ggplot scale, read off its name: the axis it belongs to (`scale_x_log10`) and whether it maps numbers or categories. */
function scaleFacts(name: string): EntityFacts {
	const axis = /^scale_([xy])_/.exec(name)?.[1];
	const continuous = /continuous|gradient|viridis_[bc]|distiller|fermenter|steps|binned|log10|sqrt|reverse|date|time|area|radius|^scale_(size|alpha|linewidth)$/.test(name);
	const tags = [continuous ? T.ContinuousScale : T.DiscreteScale];
	if(axis === undefined) {
		return { tags, facets: { name: F.LegendTitle, labels: F.Legend } };
	}
	const facets = axis === 'x' ? { name: F.LabelX, breaks: F.TicksX, labels: F.TickLabelsX, limits: F.LimitsX } : { name: F.LabelY, breaks: F.TicksY, labels: F.TickLabelsY, limits: F.LimitsY };
	return { tags, facets, formals: ['name', 'breaks', 'minor_breaks', 'n.breaks', 'labels', 'limits'] };
}

/** Per function name, what it tells about the plot or table it builds. To support another plotting or table package, add its functions here. */
export const EntityFactsOf: Readonly<Record<BrandedIdentifier, EntityFacts>> = Object.fromEntries<EntityFacts>([
	...GgPlotImplicitAddons.filter(n => n.startsWith('scale_') && n !== 'scale_type').map((n): [BrandedIdentifier, EntityFacts] => [n, scaleFacts(n)]),
	/* base graphics and lattice */
	...each(['plot', 'plot.default', 'xyplot', 'stripchart', 'points', 'matpoints'], { facets: PlotFacets, tags: [T.DrawsPoints] }),
	...each(['matplot', 'lines', 'abline', 'segments', 'arrows', 'matlines', 'contour', 'curve'], { facets: PlotFacets, tags: [T.DrawsLines] }),
	...each(['hist', 'boxplot', 'density', 'bwplot', 'histogram'], { facets: { ...BaseFacets, names: F.TickLabelsX }, tags: [T.DrawsDistribution] }),
	...each(['image', 'heatmap', 'filled.contour', 'levelplot'], { facets: BaseFacets, tags: [T.DrawsTiles] }),
	...each(['polygon', 'rect'], { facets: BaseFacets, tags: [T.DrawsAreas] }),
	['barplot', { facets: { ...BaseFacets, 'names.arg': F.TickLabelsX, 'legend.text': F.Legend }, tags: [T.DrawsBars] }],
	['dotchart', { facets: { ...BaseFacets, labels: F.TickLabelsY }, tags: [T.DrawsPoints] }],
	['pie', { facets: { ...BaseFacets, labels: F.Legend }, tags: [T.DrawsPie] }],
	['map', { facets: BaseFacets, tags: [T.DrawsMap] }],
	['text', { facets: { ...BaseFacets, x: F.X, y: F.Y, labels: F.Label }, tags: [T.DrawsText], formals: ['x', 'y', 'labels'] }],
	['mtext', { facets: { ...BaseFacets, text: F.Label, side: F.Side }, tags: [T.DrawsText], formals: ['text', 'side'] }],
	['title', { facets: BaseFacets }],
	['axis', { facets: { ...BaseFacets, side: F.Side, at: F.Ticks, labels: F.TickLabels } }],
	['legend', { facets: { x: F.LegendPosition, legend: F.Legend, title: F.LegendTitle, fill: F.Fill, col: F.Color, pch: F.Shape, lty: F.LineType } }],
	['par', { facets: { mfrow: F.Panels, mfcol: F.Panels } }],
	['layout', { facets: { mat: F.Panels } }],
	/* ggplot2 */
	['aes', { facets: { ...LayerFacets, group: F.Group }, tags: [T.MapsAesthetics] }],
	['labs', { facets: { ...TitleFacets, alt: F.Alt, tag: F.PanelLabel, x: F.LabelX, y: F.LabelY, colour: F.LegendTitle, color: F.LegendTitle, fill: F.LegendTitle } }],
	['ggtitle', { facets: { label: F.Title, subtitle: F.Subtitle } }],
	['xlab', { facets: { label: F.LabelX } }],
	['ylab', { facets: { label: F.LabelY } }],
	['xlim', { facets: { '...': F.LimitsX } }],
	['ylim', { facets: { '...': F.LimitsY } }],
	['lims', { facets: { x: F.LimitsX, y: F.LimitsY } }],
	...each(['coord_cartesian', 'coord_flip'], { facets: { xlim: F.LimitsX, ylim: F.LimitsY } }),
	['theme', { facets: { 'legend.position': F.LegendPosition } }],
	['facet_wrap', { facets: { facets: F.PanelsBy, nrow: F.Panels, ncol: F.Panels } }],
	['facet_grid', { facets: { rows: F.PanelsBy, cols: F.PanelsBy } }],
	['annotate', { facets: LayerFacets, tags: [T.DrawsText] }],
	...each(['geom_point', 'geom_jitter', 'geom_count', 'geom_pointrange'], { facets: LayerFacets, tags: [T.DrawsPoints] }),
	...each(['geom_line', 'geom_path', 'geom_step', 'geom_smooth', 'geom_abline', 'geom_hline', 'geom_vline', 'geom_segment', 'geom_curve',
		'geom_errorbar', 'geom_freqpoly', 'geom_function'], { facets: LayerFacets, tags: [T.DrawsLines] }),
	...each(['geom_bar', 'geom_col'], { facets: LayerFacets, tags: [T.DrawsBars] }),
	...each(['geom_histogram', 'geom_boxplot', 'geom_violin', 'geom_density', 'geom_dotplot'], { facets: LayerFacets, tags: [T.DrawsDistribution] }),
	...each(['geom_area', 'geom_ribbon', 'geom_polygon', 'geom_rect'], { facets: LayerFacets, tags: [T.DrawsAreas] }),
	...each(['geom_tile', 'geom_raster', 'geom_hex', 'geom_bin_2d'], { facets: LayerFacets, tags: [T.DrawsTiles] }),
	...each(['geom_sf', 'geom_map'], { facets: LayerFacets, tags: [T.DrawsMap] }),
	...each(['geom_text', 'geom_label'], { facets: LayerFacets, tags: [T.DrawsText] }),
	...each(['ggarrange', 'grid.arrange', 'plot_grid', 'wrap_plots'], { facets: ArrangeFacets, tags: [T.ArrangesPlots] }),
	/* tables */
	...each(['kable', 'kbl', 'xtable', 'datatable', 'pander', 'tt', 'modelsummary', 'gt', 'flextable', 'huxtable', 'tbl_summary'], { facets: TableFacets, tags: [T.BuildsTable] }),
	['stargazer', { facets: { ...TableFacets, 'column.labels': F.ColumnLabels }, tags: [T.BuildsTable] }],
	['tab_header', { facets: TitleFacets, formals: ['data', 'title', 'subtitle'] }],
	['tab_caption', { facets: TitleFacets, formals: ['data', 'caption'] }],
	['tab_source_note', { facets: { source_note: F.Note }, formals: ['data', 'source_note'] }],
	['tab_footnote', { facets: { footnote: F.Note }, formals: ['data', 'footnote'] }],
	['cols_label', { facets: { '...': F.ColumnLabels } }],
	['set_caption', { facets: { caption: F.Caption, value: F.Caption }, formals: ['x', 'caption'] }],
	['set_header_labels', { facets: { '...': F.ColumnLabels, values: F.ColumnLabels } }],
	['add_footer_lines', { facets: { values: F.Note }, formals: ['x', 'values'] }],
	['footnote', { facets: { general: F.Note }, formals: ['kable_input', 'general'] }],
	['add_header_above', { facets: { header: F.ColumnLabels }, formals: ['kable_input', 'header'] }],
	['modify_caption', { facets: { caption: F.Caption }, formals: ['x', 'caption'] }],
	['set_label', { facets: { value: F.Reference }, formals: ['ht', 'value'] }]
] satisfies [BrandedIdentifier, EntityFacts][]);

/** a table operator, like `tab_header(data, title)`, takes the table first and returns it changed */
const TableOp = { libFn: true, sig: sig({ data: Forced.Value, '...': Forced.Value }) } as const;
/** The table builders and operators no other definition covers, defined here so {@link EntityFactsOf} can describe them. */
export const TableDefinitions = [
	fn([...pkg(PkgName.Gt, 'gt'), ...pkg(PkgName.Flextable, 'flextable'), ...pkg(PkgName.Xtable, 'xtable'), ...pkg(PkgName.Dt, 'datatable'), ...pkg(PkgName.Pander, 'pander'),
		...pkg(PkgName.TinyTable, 'tt'), ...pkg(PkgName.ModelSummary, 'modelsummary'), ...pkg(PkgName.Huxtable, 'huxtable'), ...pkg(PkgName.GtSummary, 'tbl_summary'),
		...pkg(PkgName.KableExtra, 'kbl')], BuiltInProcName.Default, { libFn: true, sig: sig({ x: Forced.Value, '...': Forced.Value }) }),
	fn([...pkg(PkgName.Gt, 'tab_header', 'tab_caption', 'tab_source_note', 'tab_footnote', 'cols_label'), ...pkg(PkgName.Flextable, 'set_caption', 'set_header_labels', 'add_footer_lines'),
		...pkg(PkgName.Huxtable, 'set_label'), ...pkg(PkgName.KableExtra, 'footnote', 'add_header_above'), ...pkg(PkgName.GtSummary, 'modify_caption')], BuiltInProcName.Default, TableOp)
] as const satisfies AnyBuiltInDefinition[];

/** Adds the {@link EntityFactsOf} to the definitions, splitting a definition whose names have different facts. */
export function markEntities(definitions: BuiltInDefinitions): BuiltInDefinitions {
	return definitions.flatMap((def): BuiltInDefinitions => {
		if(def.type !== 'function') {
			return [def];
		}
		const groups = new Map<EntityFacts | undefined, Identifier[]>();
		for(const id of def.names as readonly Identifier[]) {
			const facts = EntityFactsOf[Identifier.getName(id)];
			groups.set(facts, [...groups.get(facts) ?? [], id]);
		}
		if(groups.size === 1 && groups.has(undefined)) {
			return [def];
		}
		return [...groups].map(([facts, names]) => facts === undefined ? { ...def, names } : {
			...def,
			names,
			config: compactRecord({ ...def.config, facets: facts.facets, facetFormals: facts.formals, tags: facts.tags ? [...def.config?.tags ?? [], ...facts.tags] : def.config?.tags })
		});
	});
}
