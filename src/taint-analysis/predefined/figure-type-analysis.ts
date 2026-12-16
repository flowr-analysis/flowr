import { Bottom, Top } from '../../abstract-interpretation/domains/lattice';
import { FiniteDomainBuilder } from '../builder/domain';
import { TaintAnalysisDefinition } from '../builder/taint-analysis-definition';
import { type BrandedIdentifier, Identifier } from '../../dataflow/environments/identifier';
import type { TaintMapping } from '../taint-mapping';
import { BuiltInIndex, type BuiltInEntry } from '../../dataflow/environments/query-fn-props';
import { SemanticCallTag } from '../../dataflow/environments/built-in-props';
import { EntityFacet } from '../../dataflow/environments/entity-facet';
import { PlotTypeMarks } from '../../dataflow/environments/default-builtin-config/visual-entities';
import { Ambient, AmbientPart, AmbientVerb } from '../../dataflow/environments/ambient-effect';
import { AbstractDomain, type AbstractValue } from '../../abstract-interpretation/domains/abstract-domain';
import type { FunctionParameterLocation } from '../../abstract-interpretation/data-frame/arguments';
import { TaintFnCategory } from '../function-categories';

// Derived from the R Graph Gallery {@link https://r-graph-gallery.com/}
export const Distribution = Symbol('Distribution');
export const Correlation = Symbol('Correlation');
export const Ranking = Symbol('Ranking');
export const PartOfAWhole = Symbol('Part of a whole');
export const Evolution = Symbol('Evolution');
export const MapFamily = Symbol('Map');
export const Flow = Symbol('Flow');

export const Violin = Symbol('Violin');
export const Density = Symbol('Density');
export const Histogram = Symbol('Histogram');
export const Boxplot = Symbol('Boxplot');
export const Ridgeline = Symbol('Ridgeline');
export const Beeswarm = Symbol('Beeswarm');

export const Scatter = Symbol('Scatter');
export const Heatmap = Symbol('Heatmap');
export const Correlogram = Symbol('Correlogram');
export const Bubble = Symbol('Bubble');
export const ConnectedScatter = Symbol('Connected scatter');
export const Density2d = Symbol('Density 2d');

export const Barplot = Symbol('Barplot');
export const SpiderRadar = Symbol('Spider / Radar');
export const Wordcloud = Symbol('Wordcloud');
export const Parallel = Symbol('Parallel');
export const Lollipop = Symbol('Lollipop');
export const CircularBarplot = Symbol('Circular Barplot');
export const Table = Symbol('Table');

export const GroupedStackedBarplot = Symbol('Grouped and Stacked barplot');
export const Treemap = Symbol('Treemap');
export const Doughnut = Symbol('Doughnut');
export const PieChart = Symbol('Pie chart');
export const Dendrogram = Symbol('Dendrogram');
export const CircularPacking = Symbol('Circular packing');
export const Waffle = Symbol('Waffle');

export const LinePlot = Symbol('Line plot');
export const Area = Symbol('Area');
export const StackedArea = Symbol('Stacked area');
export const Streamchart = Symbol('Streamchart');
export const TimeSeries = Symbol('Time Series');

export const MapPlot = Symbol('Map plot');
export const Choropleth = Symbol('Choropleth');
export const HexbinMap = Symbol('Hexbin map');
export const Cartogram = Symbol('Cartogram');
export const Connection = Symbol('Connection');
export const BubbleMap = Symbol('Bubble map');

export const ChordDiagram = Symbol('Chord diagram');
export const Network = Symbol('Network');
export const Sankey = Symbol('Sankey');
export const ArcDiagram = Symbol('Arc diagram');
export const EdgeBundling = Symbol('Edge bundling');

export const FigureTypeFamilies = [
	[Distribution, [Violin, Density, Histogram, Boxplot, Ridgeline, Beeswarm]],
	[Correlation, [Scatter, Heatmap, Correlogram, Bubble, ConnectedScatter, Density2d]],
	[Ranking, [Barplot, SpiderRadar, Wordcloud, Parallel, Lollipop, CircularBarplot, Table]],
	[PartOfAWhole, [GroupedStackedBarplot, Treemap, Doughnut, PieChart, Dendrogram, CircularPacking, Waffle]],
	[Evolution, [LinePlot, Area, StackedArea, Streamchart, TimeSeries]],
	[MapFamily, [MapPlot, Choropleth, HexbinMap, Cartogram, Connection, BubbleMap]],
	[Flow, [ChordDiagram, Network, Sankey, ArcDiagram, EdgeBundling]]
] as const;

type FigureTypeElement = typeof FigureTypeFamilies[number][0] | typeof FigureTypeFamilies[number][1][number];

function buildFigureTypeDomain() {
	const builder = new FiniteDomainBuilder<Top, Bottom, [Top, Bottom, ...FigureTypeElement[]]>();
	for(const [family, figures] of FigureTypeFamilies) {
		builder.addLeqOrder(family, Top);
		builder.addLeqOrder(Bottom, [...figures]);
		for(const figure of figures) {
			builder.addLeqOrder(figure, family);
		}
	}
	return builder.build();
}

export const figureTypeDomain = buildFigureTypeDomain();

export type FigureType = AbstractValue<typeof figureTypeDomain>;

/**
 * Looks up a figure type by its name.
 * @param name - The name of the figure type
 * @returns The figure type with the given name, or `undefined` if there is none
 */
export const figureTypeByName = (name: string): FigureType | undefined =>
	FigureTypeFamilies.flatMap(([family, members]): FigureType[] => [family, ...members]).find(type => type.description === name);

export type PlotChannels = Readonly<Partial<Record<EntityFacet, FunctionParameterLocation<never>>>>;

const DataDraws: ReadonlySet<SemanticCallTag> = new Set([
	SemanticCallTag.DrawsPoints, SemanticCallTag.DrawsLines, SemanticCallTag.DrawsBars, SemanticCallTag.DrawsDistribution,
	SemanticCallTag.DrawsAreas, SemanticCallTag.DrawsTiles, SemanticCallTag.DrawsPie, SemanticCallTag.DrawsMap
]);

const DataChannels: ReadonlySet<EntityFacet> = new Set([
	EntityFacet.X, EntityFacet.Y, EntityFacet.Color, EntityFacet.Fill, EntityFacet.Size, EntityFacet.Shape, EntityFacet.Alpha, EntityFacet.LineType, EntityFacet.Group
]);

const FigureTypeOfDraws: readonly (readonly [FigureType, readonly SemanticCallTag[]])[] = [
	[Scatter, [SemanticCallTag.DrawsPoints]],
	[LinePlot, [SemanticCallTag.DrawsLines]],
	[ConnectedScatter, [SemanticCallTag.DrawsPoints, SemanticCallTag.DrawsLines]],
	[Barplot, [SemanticCallTag.DrawsBars]],
	[Distribution, [SemanticCallTag.DrawsDistribution]],
	[Area, [SemanticCallTag.DrawsAreas]],
	[Heatmap, [SemanticCallTag.DrawsTiles]],
	[PieChart, [SemanticCallTag.DrawsPie]],
	[MapFamily, [SemanticCallTag.DrawsMap]]
];

const dataDrawsOf = (tags: readonly SemanticCallTag[] | undefined): readonly SemanticCallTag[] =>
	(tags ?? []).filter(tag => DataDraws.has(tag));

const figureTypeOfDraws = (drawn: Iterable<SemanticCallTag>): FigureType => {
	const draws = new Set(drawn);
	return FigureTypeOfDraws.find(([, of]) => of.length === draws.size && of.every(tag => draws.has(tag)))?.[0] ?? Top;
};

const drawsOfFigureType = (figure: FigureType): readonly SemanticCallTag[] | undefined =>
	FigureTypeOfDraws.find(([of]) => of === figure)?.[1];

const drawsOfPlotType = (value: unknown): readonly SemanticCallTag[] | undefined =>
	typeof value === 'string' && Object.hasOwn(PlotTypeMarks, value) ? dataDrawsOf(PlotTypeMarks[value]) : undefined;

const startsFigure = (entry: BuiltInEntry): boolean =>
	Ambient.list(entry.ambient).some(effect => effect.family === AmbientPart.Plot && effect.access === AmbientVerb.Resets);

const formalOf = (entry: BuiltInEntry, formal: BrandedIdentifier): FunctionParameterLocation<never> => {
	const formals = entry.entity?.formals ?? entry.sig?.map(([name]) => name) ?? [];
	return { pos: formals.indexOf(formal), name: formal };
};

const plotTypeFormalOf = (entry: BuiltInEntry): BrandedIdentifier | undefined =>
	Object.entries(entry.entity?.facets ?? {}).find(([, facet]) => facet === EntityFacet.PlotType)?.[0];

export const plotChannelsOf = (called: Identifier): PlotChannels | undefined => {
	const entry = BuiltInIndex.default().get(called);
	if(entry === undefined) {
		return undefined;
	}
	const facets = entry.entity?.facets ?? {};
	const channels = Object.entries(facets).filter(([, facet]) => DataChannels.has(facet));
	return channels.length === 0 ? undefined : Object.fromEntries(channels.map(([formal, facet]) => [facet, formalOf(entry, formal)]));
};

const figureStarters = BuiltInIndex.default().entries.filter(startsFigure).map(entry => Identifier.getName(entry.name));

function figureTypeSource(entry: BuiltInEntry): TaintMapping<typeof figureTypeDomain> | undefined {
	const drawn = dataDrawsOf(entry.tags);
	if(drawn.length === 0) {
		return undefined;
	}
	const starts = startsFigure(entry);
	const typeFormal = plotTypeFormalOf(entry);
	if(starts && typeFormal === undefined) {
		return { identifier: entry.name, taint: figureTypeOfDraws(drawn) };
	}
	const byDefault = entry.entity?.defaults?.[EntityFacet.PlotType];
	return {
		identifier: entry.name,
		condition:  {
			argValues:    typeFormal === undefined ? [] : [{ ...formalOf(entry, typeFormal), default: typeof byDefault === 'string' ? byDefault : '' }],
			readsCallsTo: starts ? undefined : figureStarters,
			conditionFn:  ([value], figures) => {
				const draws = typeFormal === undefined || value === '' ? drawn : drawsOfPlotType(value);
				if(draws === undefined) {
					return Top;
				}
				if(starts) {
					return figureTypeOfDraws(draws);
				}
				const before = figures.length === 0 ? undefined : drawsOfFigureType(AbstractDomain.joinAll(figures).value);
				return before === undefined ? Top : figureTypeOfDraws([...before, ...draws]);
			}
		}
	};
}

const figureTypeSources = BuiltInIndex.default().entries.flatMap(entry => {
	const source = figureTypeSource(entry);
	return source === undefined ? [] : [source];
});

export const figureTypeAnalysis = TaintAnalysisDefinition.create('figure-type', figureTypeDomain)
	.on(TaintFnCategory.pureAlias)
	.from(...figureTypeSources)
	.through()
	.to()
	.report(f => `Figure created [${f.locString}]`);
