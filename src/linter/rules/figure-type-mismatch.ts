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
import type { AbstractValue } from '../../abstract-interpretation/domains/abstract-domain';
import { type FigureAxis, figureAxesOf, figureTypeAnalysis, figureTypeDomain } from '../../taint-analysis/predefined/figure-type-analysis';
import { variableTypeAnalysis, variableTypeDomain } from '../../taint-analysis/predefined/variable-type-analysis';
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

type FigureType = AbstractValue<typeof figureTypeDomain>;
type VariableType = AbstractValue<typeof variableTypeDomain>;
type AxisTypes = Partial<Record<FigureAxis, VariableType>>;

function applies(rule: FigureTypeRule, figure: FigureType, axes: AxisTypes): boolean {
	const variable = axes[rule.axis];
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
		const axisTypes = new Map<NodeId, AxisTypes>();
		await data.taint().add(figureTypeAnalysis, variableTypeAnalysis).withHook(({ name, call, node, value, projectArg }) => {
			if(name === figureTypeAnalysis.name) {
				if(value.value !== Top) {
					figures.set(call.id, value.value as FigureType);
				}
				return;
			}
			const axes = name === variableTypeAnalysis.name ? figureAxesOf(taintCallName(call, node)) : undefined;
			if(axes === undefined) {
				return;
			}
			const args = getVertexArguments(call, idMap);
			const types: AxisTypes = {};
			for(const [axis, location] of Object.entries(axes) as [FigureAxis, NonNullable<typeof axes[FigureAxis]>][]) {
				const id = RArgument.valueOf(getFunctionArgument(args, location, info))?.info.id;
				const type = id === undefined ? undefined : projectArg(id)?.value as VariableType | undefined;
				if(type !== undefined) {
					types[axis] = type;
				}
			}
			axisTypes.set(call.id, types);
		}).run();

		const results: FigureTypeMismatchResult[] = [...figures].flatMap(([id, figure]) => {
			const axes = axisTypes.get(id);
			if(axes === undefined) {
				return [];
			}
			const node = idMap.get(id);
			return FigureTypeRules.filter(rule => applies(rule, figure, axes)).map(rule => ({
				involvedId: id,
				loc:        SourceLocation.fromNode(node) ?? SourceLocation.invalid(),
				certainty:  LintingResultCertainty.Certain,
				function:   node?.lexeme ?? '',
				rule:       rule.id,
				severity:   rule.severity,
				message:    rule.message,
				suggestion: rule.suggestion
			}));
		});
		return { results, '.meta': { figureCalls: figures.size } };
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
