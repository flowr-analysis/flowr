import { Bottom, Top } from '../../abstract-interpretation/domains/lattice';
import { FiniteDomainBuilder } from '../builder/domain';
import { TaintAnalysisDefinition } from '../builder/taint-analysis-definition';
import { PkgName } from '../../dataflow/environments/identifier';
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

type VariableTypeLatticeElements = [
	typeof Qualitative, typeof Quantitative,
	typeof Nominal, typeof Ordinal,
	typeof Discrete, typeof Continuous, typeof Interval, typeof Ratio,
	typeof DiscreteInterval, typeof DiscreteRatio, typeof ContinuousInterval, typeof ContinuousRatio
];

const VariableTypes = [
	Qualitative, Quantitative, Nominal, Ordinal, Discrete, Continuous, Interval, Ratio,
	DiscreteInterval, DiscreteRatio, ContinuousInterval, ContinuousRatio
] as const;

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

export const variableTypeAnalysis = TaintAnalysisDefinition.create('variable-type', variableTypeDomain)
	.on(TaintFnCategory.pureAlias)
	.from({ identifier: [['factor', PkgName.Base], ['as.factor', PkgName.Base]], taint: Nominal })
	.through({
		identifier: [['as.numeric', PkgName.Base], ['as.integer', PkgName.Base]],
		condition:  { argDefinition: [{ pos: 0, name: 'x' }], conditionFn: (_args, [taint]) => taint?.value }
	})
	.to()
	.report(f => `Variable type inferred [${f.locString}]`);
