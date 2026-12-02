import { Bottom, Top } from '../../abstract-interpretation/domains/lattice';
import { FiniteDomainBuilder } from '../builder/domain';
import { TaintAnalysisDefinition } from '../builder/taint-analysis-definition';
import { Identifier, PkgName } from '../../dataflow/environments/identifier';
import { type TaintMapping, type TaintParameterLocation, TaintMapper } from '../taint-mapping';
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

export type FigureAxis = 'x' | 'y';
export type FigureAxes = Readonly<Partial<Record<FigureAxis, TaintParameterLocation>>>;

interface FigureFunctionBase {
	readonly identifier: Identifier
	readonly axes:       FigureAxes
}

export type FigureFunction = FigureFunctionBase & (
	| { readonly figure: FigureType }
	| { readonly figureByArg: { readonly arg: FunctionParameterLocation<string>, readonly values: Readonly<Partial<Record<string, FigureType>>> } }
	| { readonly transforms: readonly (readonly [FigureType, FigureType])[] }
);

const xyAxes: FigureAxes = { x: { pos: 0, name: 'x' }, y: { pos: 1, name: 'y' } };

export const FigureFunctions: readonly FigureFunction[] = [
	{ identifier: ['hist', PkgName.Graphics], figure: Histogram, axes: { x: { pos: 0, name: 'x' } } },
	{ identifier: ['barplot', PkgName.Graphics], figure: Barplot, axes: { x: { pos: 3, name: 'names.arg' }, y: { pos: 0, name: 'height' } } },
	{
		identifier:  ['plot', PkgName.Base],
		figureByArg: { arg: { pos: 2, name: 'type', default: 'p' }, values: { p: Scatter, l: LinePlot, b: ConnectedScatter, c: ConnectedScatter, o: ConnectedScatter, s: Top, h: Top, n: Top } },
		axes:        xyAxes
	},
	{ identifier: ['points', PkgName.Graphics], transforms: [[Scatter, Scatter], [LinePlot, ConnectedScatter]], axes: xyAxes },
	{ identifier: ['lines', PkgName.Graphics], transforms: [[Scatter, ConnectedScatter]], axes: xyAxes }
];

export const figureAxesOf = (called: Identifier): FigureAxes | undefined =>
	FigureFunctions.find(f => TaintMapper.matches(f.identifier, called))?.axes;

const highLevelPlotNames = FigureFunctions.filter(f => !('transforms' in f)).map(f => Identifier.getName(f.identifier));

function figureTypeSource(f: FigureFunction): TaintMapping<typeof figureTypeDomain> {
	if('figure' in f) {
		return { identifier: f.identifier, taint: f.figure };
	}
	if('figureByArg' in f) {
		const { arg, values } = f.figureByArg;
		return { identifier: f.identifier, condition: { argValues: [arg], conditionFn: ([value]) => typeof value === 'string' ? values[value] ?? Top : Top } };
	}
	const { transforms } = f;
	return {
		identifier: f.identifier,
		condition:  {
			readsCallsTo: highLevelPlotNames,
			conditionFn:  (_args, plots) => {
				if(plots.length === 0) {
					return Top;
				}
				const plot = AbstractDomain.joinAll(plots).value;
				return transforms.find(([from]) => from === plot)?.[1] ?? Top;
			}
		}
	};
}

export const figureTypeAnalysis = TaintAnalysisDefinition.create('figure-type', figureTypeDomain)
	.on(TaintFnCategory.pureAlias)
	.from(...FigureFunctions.map(figureTypeSource))
	.through()
	.to()
	.report(f => `Figure created [${f.locString}]`);
