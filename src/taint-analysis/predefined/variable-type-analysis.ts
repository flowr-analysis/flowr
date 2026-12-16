import { Bottom, Top } from '../../abstract-interpretation/domains/lattice';
import { FiniteDomainBuilder } from '../builder/domain';
import { TaintAnalysisDefinition } from '../builder/taint-analysis-definition';
import { type BrandedIdentifier, Identifier, PkgName } from '../../dataflow/environments/identifier';
import type { TaintMapping } from '../taint-mapping';
import { MeasurementLevel, type ScaleFacts, formalsDecidingWith, levelYieldedWith } from '../../dataflow/environments/scale-facts';
import { BuiltInIndex } from '../../dataflow/environments/query-fn-props';
import { namesWithScaleFacts, scaleFactsOf } from '../../dataflow/environments/default-builtin-config/scales';
import { formalsOfR } from '../../dataflow/environments/default-builtin-config/r-formals';
import type { FunctionParameterLocation } from '../../abstract-interpretation/data-frame/arguments';
import type { AbstractValue } from '../../abstract-interpretation/domains/abstract-domain';
import { TaintFnCategory } from '../function-categories';

export const Qualitative = Symbol('Qualitative');
export const Quantitative = Symbol('Quantitative');
export const Nominal = Symbol('Nominal');
export const Ordinal = Symbol('Ordinal');
export const Discrete = Symbol('Discrete');
export const Continuous = Symbol('Continuous');
export const Interval = Symbol('Interval');
export const Ratio = Symbol('Ratio');
export const DiscreteInterval = Symbol('Discrete Interval');
export const DiscreteRatio = Symbol('Discrete Ratio');
export const ContinuousInterval = Symbol('Continuous Interval');
export const ContinuousRatio = Symbol('Continuous Ratio');

const VariableTypes = [
	Qualitative, Quantitative, Nominal, Ordinal, Discrete, Continuous, Interval, Ratio,
	DiscreteInterval, DiscreteRatio, ContinuousInterval, ContinuousRatio
] as const;

type VariableTypeLatticeElements = typeof VariableTypes;

export const variableTypeByName = (name: string): typeof VariableTypes[number] | undefined =>
	VariableTypes.find(type => type.description === name);

export const variableTypeDomain = new FiniteDomainBuilder<Top, Bottom, [Top, Bottom, ...VariableTypeLatticeElements]>()
	.addLeqOrder(Bottom, [Nominal, Ordinal, DiscreteInterval, DiscreteRatio, ContinuousInterval, ContinuousRatio])
	.addLeqOrder(Nominal, Qualitative)
	.addLeqOrder(Ordinal, Qualitative)
	.addLeqOrder(DiscreteInterval, [Discrete, Interval])
	.addLeqOrder(DiscreteRatio, [Discrete, Ratio])
	.addLeqOrder(ContinuousInterval, [Continuous, Interval])
	.addLeqOrder(ContinuousRatio, [Continuous, Ratio])
	.addLeqOrder(Discrete, Quantitative)
	.addLeqOrder(Continuous, Quantitative)
	.addLeqOrder(Interval, Quantitative)
	.addLeqOrder(Ratio, Quantitative)
	.addLeqOrder(Qualitative, Top)
	.addLeqOrder(Quantitative, Top)
	.build();

export type VariableType = AbstractValue<typeof variableTypeDomain>;

const VariableTypeOfLevel: Readonly<Record<MeasurementLevel, VariableType>> = {
	[MeasurementLevel.Nominal]:  Nominal,
	[MeasurementLevel.Ordinal]:  Ordinal,
	[MeasurementLevel.Interval]: Interval,
	[MeasurementLevel.Ratio]:    Ratio
};

const formalOf = (id: Identifier, formal: BrandedIdentifier): FunctionParameterLocation<never> => {
	const formals = BuiltInIndex.default().get(id)?.sig?.map(([name]) => name)
		?? formalsOfR(String(Identifier.getNamespace(id) ?? PkgName.Base), String(Identifier.getName(id)));
	return { pos: formals?.indexOf(formal) ?? -1, name: formal };
};

function variableTypeMapping(id: Identifier, facts: ScaleFacts): TaintMapping<typeof variableTypeDomain> {
	if('yields' in facts) {
		return { identifier: id, taint: VariableTypeOfLevel[facts.yields] };
	}
	if('yieldsBy' in facts) {
		const by = facts.yieldsBy;
		const formals = formalsDecidingWith(by);
		return {
			identifier: id,
			condition:  {
				argValues:   formals.map(formal => ({ ...formalOf(id, formal), default: by.defaults?.[formal] })),
				conditionFn: values => {
					const level = levelYieldedWith(by, new Map(formals.map((formal, i) => [formal, values[i]])));
					return level === undefined ? Top : VariableTypeOfLevel[level];
				}
			}
		};
	}
	return { identifier: id, condition: { argDefinition: [formalOf(id, facts.keeps)], conditionFn: (_args, [taint]) => taint?.value } };
}

const mappingsOf = (keeps: boolean): TaintMapping<typeof variableTypeDomain>[] => namesWithScaleFacts().flatMap(id => {
	const facts = scaleFactsOf(id);
	return facts === undefined || ('keeps' in facts) !== keeps ? [] : [variableTypeMapping(id, facts)];
});

export const variableTypeAnalysis = TaintAnalysisDefinition.create('variable-type', variableTypeDomain)
	.on(TaintFnCategory.pureAlias)
	.from(...mappingsOf(false))
	.through(...mappingsOf(true))
	.to()
	.report(f => `Variable type inferred [${f.locString}]`);
