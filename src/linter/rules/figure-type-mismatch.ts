import { prettyPrint, type LintingResult, LintingResultCertainty, type LintingRule, LintingRuleCertainty } from '../linter-format';
import type { MergeableRecord } from '../../util/objects';
import { Q } from '../../search/flowr-search-builder';
import { SourceLocation } from '../../util/range';
import { LintingRuleTag } from '../linter-tags';
import type { NodeId } from '../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { RArgument } from '../../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { getFunctionArgument, getVertexArguments } from '../../abstract-interpretation/data-frame/arguments';
import type { ResolveInfo } from '../../dataflow/eval/resolve/alias-tracking';
import { VariableResolve } from '../../config';
import { taintCallName } from '../../taint-analysis/taint-visitor';
import { Top } from '../../abstract-interpretation/domains/lattice';
import { Identifier } from '../../dataflow/environments/identifier';
import { type FigureType, figureTypeAnalysis, figureTypeDomain, plotChannelsOf } from '../../taint-analysis/predefined/figure-type-analysis';
import type { EntityFacet } from '../../dataflow/environments/entity-facet';
import { type VariableType, variableTypeAnalysis, variableTypeDomain } from '../../taint-analysis/predefined/variable-type-analysis';
import { type FigureTypeRule, FigureTypeRules } from './figure-type-rules';

export interface FigureTypeMismatchResult extends LintingResult {
	function:   string
	rule:       string
	severity:   FigureTypeRule['severity']
	message:    string
	suggestion: string
}

export type FigureTypeMismatchConfig = MergeableRecord;

export interface FigureTypeMismatchMetadata extends MergeableRecord {
	figureCalls: number
}

type ChannelTypes = Partial<Record<EntityFacet, VariableType>>;

function applies(rule: FigureTypeRule, figure: FigureType, channels: ChannelTypes): boolean {
	const variable = channels[rule.channel];
	return variable !== undefined
		&& rule.figure.some(type => figureTypeDomain.create(figure).leq(figureTypeDomain.create(type)))
		&& variableTypeDomain.create(variable).leq(variableTypeDomain.create(rule.variable));
}

export const FIGURE_TYPE_MISMATCH = {
	createSearch:        () => Q.from([]),
	processSearchResult: async(_elements, _config, data) => {
		const idMap = (await data.normalize()).idMap;
		const info: ResolveInfo = { graph: (await data.dataflow()).graph, idMap, full: true, resolve: VariableResolve.Alias, ctx: data.inspectContext() };
		const figures = new Map<NodeId, FigureType>();
		const channelTypes = new Map<NodeId, ChannelTypes>();
		const names = new Map<NodeId, string>();
		await data.taint().add(figureTypeAnalysis, variableTypeAnalysis).withHook(({ name, call, node, value, projectArg }) => {
			if(name === figureTypeAnalysis.name) {
				figures.set(call.id, value.value as FigureType);
				names.set(call.id, Identifier.toString(taintCallName(call, node)));
				return;
			}
			const channels = name === variableTypeAnalysis.name ? plotChannelsOf(taintCallName(call, node)) : undefined;
			if(channels === undefined) {
				return;
			}
			const args = getVertexArguments(call, idMap);
			const types: ChannelTypes = {};
			for(const [channel, location] of Object.entries(channels) as [EntityFacet, NonNullable<typeof channels[EntityFacet]>][]) {
				const id = RArgument.valueOf(getFunctionArgument(args, location, info))?.info.id;
				types[channel] = (id === undefined ? undefined : projectArg(id)?.value as VariableType | undefined) ?? Top;
			}
			channelTypes.set(call.id, types);
		}).run();

		const known = [...figures].filter(([, figure]) => figure !== Top);
		const results: FigureTypeMismatchResult[] = known.flatMap(([id, figure]) => {
			const channels = channelTypes.get(id);
			if(channels === undefined) {
				return [];
			}
			const node = idMap.get(id);
			return FigureTypeRules.filter(rule => applies(rule, figure, channels)).map(rule => ({
				involvedId: id,
				loc:        SourceLocation.fromNode(node) ?? SourceLocation.invalid(),
				certainty:  LintingResultCertainty.Certain,
				function:   names.get(id) ?? node?.lexeme ?? '',
				rule:       rule.id,
				severity:   rule.severity,
				message:    rule.message,
				suggestion: rule.suggestion
			}));
		});
		return { results, '.meta': { figureCalls: known.length } };
	},
	prettyPrint: prettyPrint(
		result => `${result.message} at ${SourceLocation.format(result.loc)}, ${result.suggestion}`
	),
	info: {
		name:          'Figure Type Mismatch',
		tags:          [LintingRuleTag.Smell],
		certainty:     LintingRuleCertainty.BestEffort,
		description:   'Finds plots whose figure type does not fit the type of the variables on their axes.',
		defaultConfig: () => ({}),
		version:       '0.1.0'
	}
} as const satisfies LintingRule<FigureTypeMismatchResult, FigureTypeMismatchMetadata, FigureTypeMismatchConfig>;
