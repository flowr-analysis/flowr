import { sig, Forced } from './shared-signatures';
import { fn, pkg, stats } from './define-helpers';
import { Identifier, PkgName, type BrandedIdentifier } from '../identifier';
import { BuiltInProcName } from '../built-in-proc-name';
import { CallProp, SemanticCallTag, type SemanticCallTags } from '../built-in-props';
import type { AnyBuiltInDefinition, BuiltInDefinitions } from '../built-in-config';
import { EntityFacet as F, type EntityFacets, type EntityFacts, type FacetDefaults } from '../entity-facet';
import { GgPlotImplicitAddons } from './shared-configs';
import { compactRecord } from '../../../util/objects';

const T = SemanticCallTag;

/** the ink R draws points and lines with unless told otherwise (see `?par`) */
const PointInk: FacetDefaults = { [F.PlotType]: 'p', [F.Color]: 'black', [F.Shape]: 1, [F.Size]: 1 };
const LineInk: FacetDefaults = { [F.Color]: 'black', [F.LineType]: 'solid', [F.LineWidth]: 1 };

/** the graphical parameters `par` sets for every later plot on the device, and a single call takes through its `...` */
const ParFacets: EntityFacets = { col: F.Color, bg: F.Fill, pch: F.Shape, cex: F.Size, lty: F.LineType, lwd: F.LineWidth };
/** what base graphics calls take besides the {@link ParFacets} (see `?plot.default`) */
const BaseFacets: EntityFacets = { ...ParFacets, main: F.Title, sub: F.Subtitle, xlab: F.LabelX, ylab: F.LabelY, xlim: F.LimitsX, ylim: F.LimitsY, border: F.Color };
const PlotFacets: EntityFacets = { ...BaseFacets, type: F.PlotType };
/** the aesthetics a ggplot layer takes as fixed values, as `geom_point(colour = "red")` */
const LayerFacets: EntityFacets = { colour: F.Color, color: F.Color, fill: F.Fill, size: F.Size, shape: F.Shape, alpha: F.Alpha, linetype: F.LineType, linewidth: F.LineWidth, label: F.Label, x: F.X, y: F.Y };
const TitleFacets: EntityFacets = { title: F.Title, subtitle: F.Subtitle, caption: F.Caption };
const ArrangeFacets: EntityFacets = { ncol: F.Panels, nrow: F.Panels, labels: F.PanelLabel, legend: F.LegendPosition, top: F.Title };
/** the arguments of the plots of ggpubr, `x` and `y` name columns of the data */
const PubrFacets: EntityFacets = { ...TitleFacets, x: F.X, y: F.Y, xlab: F.LabelX, ylab: F.LabelY, xlim: F.LimitsX, ylim: F.LimitsY, color: F.Color, fill: F.Fill, 'legend.title': F.LegendTitle, legend: F.LegendPosition };
const PubrFormals = ['data', 'x', 'y'];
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
	const facets: EntityFacets = axis === undefined ? { name: F.LegendTitle, labels: F.Legend }
		: axis === 'x' ? { name: F.LabelX, breaks: F.TicksX, labels: F.TickLabelsX, limits: F.LimitsX } : { name: F.LabelY, breaks: F.TicksY, labels: F.TickLabelsY, limits: F.LimitsY };
	return { tags: [continuous ? T.ContinuousScale : T.DiscreteScale], facets, formals: ['name', 'breaks', 'minor_breaks', 'n.breaks', 'labels', 'limits'] };
}

/** Per package, operators that only style a table and hand it on, so the calls after them still build it. */
const TableStyling = {
	[PkgName.KableExtra]: ['kable_styling', 'kable_classic', 'kable_paper', 'kable_minimal', 'row_spec', 'column_spec', 'collapse_rows', 'pack_rows', 'scroll_box'],
	[PkgName.Gt]:         ['fmt_number', 'fmt_percent', 'tab_options', 'tab_style', 'cols_align', 'cols_hide'],
	[PkgName.Flextable]:  ['autofit', 'theme_vanilla', 'theme_booktabs', 'colformat_double'],
	[PkgName.GtSummary]:  ['add_p', 'add_overall', 'bold_labels']
} as const satisfies Partial<Record<PkgName, readonly BrandedIdentifier[]>>;

/** Per function name, what it tells about the plot or table it builds. To support another plotting or table package, add its functions here. */
export const EntityFactsOf: Readonly<Record<BrandedIdentifier, EntityFacts>> = Object.fromEntries<EntityFacts>([
	...GgPlotImplicitAddons.filter(n => n.startsWith('scale_') && n !== 'scale_type').map((n): [BrandedIdentifier, EntityFacts] => [n, scaleFacts(n)]),
	/* base graphics and lattice */
	/* given only `x`, `plot` dispatches on its class, so only a plot of `x` and `y` is labeled by their code */
	...each(['plot', 'plot.default'], { facets:   { ...PlotFacets, x: F.X, y: F.Y }, tags:     [T.DrawsPoints], formals:  ['x', 'y', 'type', 'xlim', 'ylim', 'log', 'main', 'sub', 'xlab', 'ylab', '...'],
		defaults: { ...PointInk, [F.LabelX]: { codeOf: 'x', with: 'y' }, [F.LabelY]: { codeOf: 'y' } } }),
	...each(['points'], { facets: { ...PlotFacets, x: F.X, y: F.Y }, tags: [T.DrawsPoints], defaults: PointInk }),
	...each(['xyplot', 'stripchart', 'matpoints'], { facets: PlotFacets, tags: [T.DrawsPoints] }),
	...each(['lines'], { facets: { ...PlotFacets, x: F.X, y: F.Y }, tags: [T.DrawsLines], defaults: LineInk }),
	...each(['abline', 'segments', 'arrows', 'curve'], { facets: PlotFacets, tags: [T.DrawsLines], defaults: LineInk }),
	...each(['matplot', 'matlines', 'contour'], { facets: PlotFacets, tags: [T.DrawsLines] }),
	['hist', { facets: { ...BaseFacets, x: F.X }, tags: [T.DrawsDistribution], defaults: { [F.Title]: { codeOf: 'x', prefix: 'Histogram of ' }, [F.LabelX]: { codeOf: 'x' } } }],
	/* see `?plot.density` and `?plot.stepfun`, a step function draws its jumps as points too, unless it has a thousand of them or more */
	['density', { facets: {}, plotted: { defaults: { ...LineInk, [F.PlotType]: 'l', [F.LabelY]: 'Density' } } }],
	['ecdf', { facets: {}, plotted: { tags: [T.DrawsLines, T.DrawsPoints], defaults: { [F.LabelX]: 'x', [F.LabelY]: 'Fn(x)', [F.Shape]: 19 } } }],
	...each(['boxplot', 'bwplot', 'histogram', 'densityplot'], { facets: { ...BaseFacets, names: F.TickLabelsX }, tags: [T.DrawsDistribution] }),
	...each(['image', 'heatmap', 'filled.contour', 'levelplot'], { facets: BaseFacets, tags: [T.DrawsTiles] }),
	...each(['polygon', 'rect'], { facets: BaseFacets, tags: [T.DrawsAreas] }),
	/* `legend` partially matches `legend.text` */
	['barplot', { facets: { ...BaseFacets, height: F.Y, 'names.arg': F.TickLabelsX, 'legend.text': F.Legend, legend: F.Legend }, tags: [T.DrawsBars] }],
	['barchart', { facets: BaseFacets, tags: [T.DrawsBars] }],
	['dotchart', { facets: { ...BaseFacets, labels: F.TickLabelsY }, tags: [T.DrawsPoints] }],
	['pie', { facets: { ...BaseFacets, labels: F.Legend }, tags: [T.DrawsPie] }],
	['map', { facets: BaseFacets, tags: [T.DrawsMap] }],
	['text', { facets: { ...BaseFacets, x: F.X, y: F.Y, labels: F.Label }, tags: [T.DrawsText], formals: ['x', 'y', 'labels'] }],
	['mtext', { facets: { ...BaseFacets, text: F.Label, side: F.Side }, tags: [T.DrawsText], formals: ['text', 'side'] }],
	['title', { facets: BaseFacets }],
	['axis', { facets: { ...BaseFacets, side: F.Side, at: F.Ticks, labels: F.TickLabels } }],
	['legend', { orElse: ['y', F.Legend], facets: { x: F.LegendPosition, y: F.LegendPosition, legend: F.Legend, title: F.LegendTitle, fill: F.Fill, col: F.Color, pch: F.Shape, lty: F.LineType } }],
	['par', { facets: { ...ParFacets, mfrow: F.Panels, mfcol: F.Panels } }],
	['layout', { facets: { mat: F.Panels } }],
	/* ggplot2 */
	['ggplot', { facets: {}, defaults: { [F.LegendPosition]: 'right' } }],
	['aes', { facets: { ...LayerFacets, group: F.Group }, tags: [T.MapsAesthetics] }],
	['labs', { facets: { ...TitleFacets, alt: F.Alt, tag: F.PanelLabel, x: F.LabelX, y: F.LabelY, colour: F.LegendTitle, color: F.LegendTitle, fill: F.LegendTitle, shape: F.LegendTitle, size: F.LegendTitle, alpha: F.LegendTitle, linetype: F.LegendTitle, linewidth: F.LegendTitle } }],
	...each(['guide_legend', 'guide_colourbar', 'guide_colorbar'], { facets: { title: F.LegendTitle } }),
	...each(['qplot', 'quickplot'], { facets: { main: F.Title, xlab: F.LabelX, ylab: F.LabelY, xlim: F.LimitsX, ylim: F.LimitsY, facets: F.PanelsBy } }),
	['ggtitle', { facets: { label: F.Title, subtitle: F.Subtitle } }],
	['xlab', { facets: { label: F.LabelX } }],
	['ylab', { facets: { label: F.LabelY } }],
	['xlim', { facets: { '...': F.LimitsX } }],
	['ylim', { facets: { '...': F.LimitsY } }],
	['lims', { facets: { x: F.LimitsX, y: F.LimitsY } }],
	...each(['coord_cartesian', 'coord_flip'], { facets: { xlim: F.LimitsX, ylim: F.LimitsY } }),
	...each(['theme', 'theme_update', 'theme_replace'], { facets: { 'legend.position': F.LegendPosition } }),
	['theme_set', { facets: {} }],
	['facet_wrap', { facets: { facets: F.PanelsBy, nrow: F.Panels, ncol: F.Panels } }],
	['facet_grid', { facets: { rows: F.PanelsBy, cols: F.PanelsBy } }],
	['annotate', { facets: LayerFacets, tags: [T.DrawsText] }],
	...each(['geom_point', 'geom_jitter'], { facets: LayerFacets, tags: [T.DrawsPoints], defaults: { [F.Color]: 'black', [F.Shape]: 19, [F.Size]: 1.5 } }),
	...each(['geom_count', 'geom_pointrange', 'geom_qq', 'stat_summary'], { facets: LayerFacets, tags: [T.DrawsPoints] }),
	...each(['geom_line', 'geom_path', 'geom_step'], { facets: LayerFacets, tags: [T.DrawsLines], defaults: { [F.Color]: 'black', [F.LineType]: 'solid', [F.LineWidth]: 0.5 } }),
	...each(['geom_smooth', 'geom_abline', 'geom_hline', 'geom_vline', 'geom_segment', 'geom_curve',
		'geom_errorbar', 'geom_errorbarh', 'geom_linerange', 'geom_freqpoly', 'geom_function', 'geom_rug', 'geom_qq_line', 'geom_quantile', 'geom_contour', 'geom_density_2d',
		'geom_density2d', 'stat_smooth', 'stat_ecdf', 'stat_function'], { facets: LayerFacets, tags: [T.DrawsLines] }),
	...each(['geom_bar', 'geom_col'], { facets: LayerFacets, tags: [T.DrawsBars] }),
	...each(['geom_histogram', 'geom_boxplot', 'geom_violin', 'geom_density', 'geom_dotplot'], { facets: LayerFacets, tags: [T.DrawsDistribution] }),
	...each(['geom_area', 'geom_ribbon', 'geom_polygon', 'geom_rect'], { facets: LayerFacets, tags: [T.DrawsAreas] }),
	...each(['geom_tile', 'geom_raster', 'geom_hex', 'geom_bin_2d', 'geom_bin2d'], { facets: LayerFacets, tags: [T.DrawsTiles] }),
	...each(['geom_sf', 'geom_map'], { facets: LayerFacets, tags: [T.DrawsMap] }),
	...each(['geom_text', 'geom_label', 'geom_sf_text', 'geom_sf_label'], { facets: LayerFacets, tags: [T.DrawsText] }),
	/* ggpubr */
	['ggscatter', { facets: PubrFacets, formals: PubrFormals, tags: [T.DrawsPoints] }],
	['ggline', { facets: PubrFacets, formals: PubrFormals, tags: [T.DrawsLines, T.DrawsPoints] }],
	['ggbarplot', { facets: PubrFacets, formals: PubrFormals, tags: [T.DrawsBars] }],
	...each(['ggboxplot', 'ggviolin', 'gghistogram', 'ggdensity'], { facets: PubrFacets, formals: PubrFormals, tags: [T.DrawsDistribution] }),
	...each(['ggarrange', 'grid.arrange', 'plot_grid', 'wrap_plots'], { facets: ArrangeFacets, tags: [T.ArrangesPlots] }),
	['plot_annotation', { facets: { ...TitleFacets, tag_levels: F.PanelLabel }, formals: ['title', 'subtitle', 'caption', 'tag_levels'] }],
	/* tables */
	['xtable', { facets: TableFacets, tags: [T.BuildsTable], formals: ['x', 'caption', 'label'] }],
	...each(['kable', 'kbl'], { facets: TableFacets, tags: [T.BuildsTable], formals: ['x', 'format', 'digits', 'row.names', 'col.names', 'align', 'caption', 'label', 'format.args', 'escape', '...'] }),
	...each(['datatable', 'pander', 'tt', 'modelsummary', 'gt', 'flextable', 'huxtable', 'tbl_summary'], { facets: TableFacets, tags: [T.BuildsTable] }),
	['stargazer', { facets: { ...TableFacets, 'column.labels': F.ColumnLabels }, tags: [T.BuildsTable] }],
	['tab_header', { facets: TitleFacets, formals: ['data', 'title', 'subtitle'] }],
	['tab_caption', { facets: TitleFacets, formals: ['data', 'caption'] }],
	['tab_source_note', { facets: { source_note: F.Note }, formals: ['data', 'source_note'] }],
	['tab_footnote', { facets: { footnote: F.Note }, formals: ['data', 'footnote'] }],
	...each(['cols_label', 'modify_header'], { facets: { '...': F.ColumnLabels } }),
	['tab_spanner', { facets: { label: F.ColumnLabels }, formals: ['data', 'label'] }],
	...each(Object.values(TableStyling).flat(), { facets: {} }),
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
/** The table builders and operators, the guides of ggplot2, the annotation of patchwork and the estimates `plot` has a method for no other definition covers, defined here so {@link EntityFactsOf} can describe them. */
export const TableDefinitions = [
	fn([...pkg(PkgName.Gt, 'gt'), ...pkg(PkgName.Flextable, 'flextable'), ...pkg(PkgName.Xtable, 'xtable'), ...pkg(PkgName.Dt, 'datatable'), ...pkg(PkgName.Pander, 'pander'),
		...pkg(PkgName.TinyTable, 'tt'), ...pkg(PkgName.ModelSummary, 'modelsummary'), ...pkg(PkgName.Huxtable, 'huxtable'), ...pkg(PkgName.GtSummary, 'tbl_summary'),
		...pkg(PkgName.KableExtra, 'kbl')], BuiltInProcName.Default, { libFn: true, sig: sig({ x: Forced.Value, '...': Forced.Value }) }),
	fn([...pkg(PkgName.Gt, 'tab_header', 'tab_caption', 'tab_source_note', 'tab_footnote', 'cols_label'), ...pkg(PkgName.Flextable, 'set_caption', 'set_header_labels', 'add_footer_lines'),
		...pkg(PkgName.Huxtable, 'set_label'), ...pkg(PkgName.KableExtra, 'footnote', 'add_header_above'), ...pkg(PkgName.GtSummary, 'modify_caption', 'modify_header'),
		...pkg(PkgName.Gt, 'tab_spanner'), ...Object.entries(TableStyling).flatMap(([p, names]) => pkg(p as PkgName, ...names))], BuiltInProcName.Default, TableOp),
	fn(pkg(PkgName.GgPlot2, 'guide_legend', 'guide_colourbar', 'guide_colorbar'), BuiltInProcName.Default, { libFn: true, sig: sig({ title: Forced.Value, '...': Forced.Value }) }),
	fn(stats('density', 'ecdf'), BuiltInProcName.Default, { props: CallProp.Pure, sig: sig({ x: Forced.Value, '...': Forced.Value }) }),
	fn(pkg(PkgName.Patchwork, 'plot_annotation'), BuiltInProcName.Default, { libFn: true, sig: sig({ title: Forced.Value, subtitle: Forced.Value, caption: Forced.Value, tag_levels: Forced.Value, '...': Forced.Value }) })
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
			config: compactRecord({ ...def.config, entity: facts, tags: facts.tags ? [...def.config?.tags ?? [], ...facts.tags] : def.config?.tags })
		});
	});
}
