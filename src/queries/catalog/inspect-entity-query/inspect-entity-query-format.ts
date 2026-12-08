import Joi from 'joi';
import { type BaseQueryFormat, type BaseQueryResult, filterLineParser } from '../../base-query-format';
import type { QueryResults, SupportedQuery } from '../../query';
import { bold, faint } from '../../../util/text/ansi';
import { queryHeader } from '../../query-print';
import type { NodeId } from '../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import type { SlicingCriterion } from '../../../slicing/criterion/parse';
import { SemanticCallTag } from '../../../dataflow/environments/built-in-props';
import { EntityFacet } from '../../../dataflow/environments/entity-facet';
import { executeInspectEntityQuery } from './inspect-entity-query-executor';

/** What the code builds. */
export enum EntityKind {
	/** a single plot, however many layers it has */
	Plot      = 'plot',
	/** several plots arranged into one figure, as `ggarrange(p1, p2)` does */
	Composite = 'composite',
	Table     = 'table'
}

/** The value of an argument setting a facet. When flowR cannot tell the value, the code stands for it. */
export interface FacetValue {
	/** the argument */
	readonly id:          NodeId
	/** the code of the argument */
	readonly code:        string
	/** the value R computes for it: a string, number, logical, or a vector of them; missing if flowR cannot tell */
	readonly value?:      unknown
	/** set by a mapping like `aes(colour = cyl)`, so the code names a column of the data instead of a value */
	readonly mapped?:     true
	/** no argument sets it, R uses this value by default (the `id` is then the call it is the default of) */
	readonly default?:    true
	/** a later value replaces it, as `labs(title = "B")` replaces an earlier `labs(title = "A")`, an argument of `plot` what `par` set, or `theme_update` what `theme_set` set */
	readonly overridden?: true
}

/** Text placed into a plot, like `text(2, 3, "peak")` or `annotate("text", x = 2, y = 3, label = "peak")`. */
export interface EntityLabel {
	readonly text: FacetValue
	readonly x?:   FacetValue
	readonly y?:   FacetValue
}

/** A scale of a plot, like `scale_x_log10()`. */
export interface EntityScale {
	readonly id:         NodeId
	readonly function:   string
	/** whether it maps numbers (`true`) or categories (`false`) */
	readonly continuous: boolean
}

/** The graphics device a plot is drawn on, like `pdf("a.pdf")`. */
export interface EntityDevice {
	/** the call opening it */
	readonly id:       NodeId
	readonly function: string
	/** the file it writes, if it writes one */
	readonly file?:    string
}

/** A call building an entity, as the `geom_point()` layer of a ggplot. */
export interface EntityLayer {
	readonly id:       NodeId
	readonly function: string
}

/** Every {@link FacetValue} the calls building an entity give for each facet, in the order of the calls. */
export type EntityFacetValues = { readonly [F in EntityFacet]?: readonly FacetValue[] };

/** A plot or table the code builds, and what it shows. */
export interface Entity {
	/** the call creating it, like `ggplot(...)` */
	readonly id:        NodeId
	readonly kind:      EntityKind
	/** the function creating it, like `ggplot` or `kable` */
	readonly function:  string
	/** the variable it is assigned to */
	readonly name?:     string
	/** the calls telling something about it, as `ggplot`, `geom_point`, `labs`, after the setters it reads, as `par` or `theme_set` */
	readonly layers:    readonly EntityLayer[]
	/** the variables it reads, like the data frame it shows */
	readonly data?:     readonly string[]
	/** the columns its mappings name, like `cyl` in `aes(colour = cyl)` */
	readonly columns?:  readonly string[]
	/** what it draws; a plot drawing more than one kind of mark combines them */
	readonly marks:     readonly SemanticCallTag[]
	readonly facets:    EntityFacetValues
	readonly labels?:   readonly EntityLabel[]
	readonly scales?:   readonly EntityScale[]
	/** for a composite, the plots it arranges */
	readonly panels?:   readonly NodeId[]
	/** the comments directly above the statement creating it, without the `#` */
	readonly comments?: readonly string[]
	readonly device?:   EntityDevice
	/** the file it ends up in, through a device, a copy of one (`dev.copy`), or `ggsave` */
	readonly file?:     string
	/**
	 * For a plot object, like a ggplot, built step by step and shown at several places, each place shows a version of its own with the parts reaching it:
	 * the node showing this version, the statement echoing it, `print(p)` or `ggsave("a.png", p)`. Missing for a plot never shown or drawn at once.
	 */
	readonly shown?:    NodeId
	/** the {@link Entity#shown} node of the version this one adds to */
	readonly extends?:  NodeId
	/** every call building it, the creating one first */
	readonly parts:     readonly NodeId[]
}

/**
 * Lists the plots and tables the code builds and what each shows: titles, axis labels, ticks, limits, legends, aesthetics,
 * the marks drawn, free labels, scales, alt text, captions, the comments above it and the device it is drawn on.
 * The filters narrow the answer, e.g. `match: { title: 'mpg' }` keeps the entities whose title mentions mpg.
 */
export interface InspectEntityQuery extends BaseQueryFormat {
	readonly type:    'inspect-entity';
	/** keep the entities built by a call at one of these criteria */
	readonly filter?: readonly SlicingCriterion[];
	readonly kinds?:  readonly EntityKind[];
	/** keep the entities assigned to a variable matching this regular expression */
	readonly name?:   string;
	/** keep the entities where every facet given here (`comment` for the comments, `any` for all text) matches its regular expression, ignoring case */
	readonly match?:  Readonly<Partial<Record<EntityFacet | 'comment' | 'any', string>>>;
	/** report only these facets */
	readonly facets?: readonly EntityFacet[];
}

export interface InspectEntityQueryResult extends BaseQueryResult {
	readonly entities: readonly Entity[]
}

/** The value as JSON, a mapping as `~` and the code it maps, and the code in angle brackets when flowR cannot tell the value, marked if it is a default or overridden. */
export function showFacetValue({ value, code, mapped, default: byDefault, overridden }: FacetValue): string {
	const shown = mapped ? `~${code}` : value === undefined ? `<${code}>` : JSON.stringify(value);
	return byDefault ? `${shown} (default)` : overridden ? `${shown} (overridden)` : shown;
}

/** What each mark tag reads as, `points and lines` for a plot combining both. */
const MarkNames: Readonly<Partial<Record<SemanticCallTag, string>>> = {
	[SemanticCallTag.DrawsPoints]:       'points', [SemanticCallTag.DrawsLines]:        'lines', [SemanticCallTag.DrawsBars]:         'bars', [SemanticCallTag.DrawsAreas]:        'areas',
	[SemanticCallTag.DrawsDistribution]: 'distribution', [SemanticCallTag.DrawsTiles]:        'tiles', [SemanticCallTag.DrawsPie]:          'pie', [SemanticCallTag.DrawsMap]:          'map', [SemanticCallTag.DrawsText]:         'text'
};

/** The lines describing an entity below its heading, as `[what, text]`, empty texts included, naming the version it extends among `entities` and nodes by `at`. */
export function entityLines(e: Entity, entities: readonly Entity[] = [], at: (id: NodeId) => string = id => `node ${id}`): [string, string][] {
	const shown = (vs: readonly FacetValue[] = []) => vs.map(showFacetValue).join(', ');
	const base = e.extends === undefined ? undefined : entities.find(o => o.shown === e.extends);
	const facets = Object.entries(e.facets).filter(([f]) => f !== EntityFacet.Title);
	const set = facets.map(([f, vs]): [string, string] => [f, shown(vs.filter(v => !v.default))]);
	const byDefault = facets.flatMap(([f, vs]) => vs.filter(v => v.default).map(v => `${f} ${showFacetValue({ ...v, default: undefined })}`));
	return [
		['shown', e.shown === undefined ? '' : at(e.shown)],
		['extends', e.extends === undefined ? '' : `${base?.facets[EntityFacet.Title]?.map(showFacetValue).join(' ') || base?.function || ''} (${at(e.extends)})`],
		['layers', e.layers.map(l => l.function).join(' + ')],
		['marks', e.marks.map(m => MarkNames[m] ?? m).join(' and ')],
		['data', e.data?.join(', ') ?? ''],
		['columns', e.columns?.join(', ') ?? ''],
		...set,
		...(e.labels ?? []).map(({ text, x, y }): [string, string] => ['free label', x || y ? `${showFacetValue(text)} at ${shown([x, y].filter(v => v !== undefined))}` : showFacetValue(text)]),
		...(e.scales ?? []).map((s): [string, string] => ['scale', `${s.function} (${s.continuous ? 'continuous' : 'discrete'})`]),
		['panels', e.panels?.join(', ') ?? ''],
		...(e.comments ?? []).map((c): [string, string] => ['comment', c]),
		['defaults', byDefault.join(', ')]
	];
}

const FacetNames = Object.values(EntityFacet);

export const InspectEntityQueryDefinition = {
	title:           'Inspect Entity Query',
	executor:        executeInspectEntityQuery,
	asciiSummarizer: (formatter, _analyzer, queryResults, result) => {
		const out = queryResults as QueryResults<'inspect-entity'>['inspect-entity'];
		result.push(queryHeader('inspect-entity', formatter, out['.meta'].timing));
		for(const e of out.entities) {
			const where = [e.name && `as ${e.name}`, e.device && `on ${e.device.function}`, e.file && `to ${e.file}`].filter(Boolean).join(' ');
			result.push(`   ${bold(e.kind, formatter)} ${(e.facets[EntityFacet.Title] ?? []).map(showFacetValue).join(' ')} ${faint(`${e.function} (node ${e.id}) ${where}`, formatter)}`);
			result.push(...entityLines(e, out.entities).filter(([, v]) => v !== '').map(([k, v]) => `     ${faint(`${k}:`, formatter)} ${v}`));
		}
		return true;
	},
	fromLine: filterLineParser('inspect-entity'),
	syntax:   '@inspect-entity [(<crit>;...)] <code | file://path>',
	schema:   Joi.object({
		type:   Joi.string().valid('inspect-entity').required().description('The type of the query.'),
		filter: Joi.array().items(Joi.string()).optional().description('Keep the entities built by a call at one of these slicing criteria.'),
		kinds:  Joi.array().items(Joi.string().valid(...Object.values(EntityKind))).min(1).optional().description('Keep only these kinds: plot, composite (several plots arranged into one), or table.'),
		name:   Joi.string().optional().description('Keep the entities assigned to a variable matching this regular expression.'),
		match:  Joi.object(Object.fromEntries([...FacetNames, 'comment', 'any'].map(k => [k, Joi.string()]))).optional().description('Keep the entities where every facet given (`comment` for the comments above, `any` for all text) matches its regular expression, ignoring case, e.g. `{ "title": "mpg" }`.'),
		facets: Joi.array().items(Joi.string().valid(...FacetNames)).min(1).optional().description('Report only these facets.')
	}).description('Lists the plots and tables the code builds and what each of them shows.'),
	examples: [
		{
			title:       'A base plot',
			description: 'The title, axis label and limits `plot` sets, the line `lines` adds (making the plot a combined one), and the legend.',
			code:        'plot(cars, main = "Stopping", xlab = "Speed", xlim = c(0, 30))\nlines(lowess(cars))\nlegend("topleft", legend = c("cars", "trend"))',
			query:       { type: 'inspect-entity' }
		},
		{
			title:       'A ggplot shown twice',
			description: 'Each place showing the plot shows a version with the layers reaching it: the second extends the first and its title overrides the first one. The data, the columns mapped, and the values R uses by default are listed too.',
			code:        'library(ggplot2)\np <- ggplot(mpg, aes(displ, hwy)) + geom_point() + labs(title = "A")\np\np + labs(title = "B")',
			query:       { type: 'inspect-entity' }
		},
		{
			title:       'Searching by title',
			description: '`match` takes a regular expression per facet (`any` for every text) and keeps only the entities matching all of them.',
			code:        'hist(rnorm(9), main = "Noise")\nplot(cars, main = "Stopping")',
			query:       { type: 'inspect-entity', match: { title: 'stop' } }
		},
		{
			title:       'Only tables, only captions',
			description: '`kinds` keeps the tables, `facets` reports only their captions.',
			code:        'knitr::kable(cars, caption = "Cars")\nplot(cars)',
			query:       { type: 'inspect-entity', kinds: [EntityKind.Table], facets: [EntityFacet.Caption] }
		}
	],
	flattenInvolvedNodes: (queryResults: BaseQueryResult): NodeId[] => (queryResults as InspectEntityQueryResult).entities.flatMap(e => e.parts)
} as const satisfies SupportedQuery<'inspect-entity'>;
