import { normalizationKnownConstant, normalizationReach } from './normalization';
import type { TaintAnalysisDefinition, TaintAnalysisName, RunnableTaintAnalysisDefinition } from '../builder/taint-analysis-definition';
import { securityAnalysis } from './security-analysis';
import { randomnessAnalysis } from './randomness-analysis';
import { determinism } from './determinism';
import { secretAnalysis } from './secret-analysis';
import { figureTypeAnalysis } from './figure-type-analysis';
import { variableTypeAnalysis } from './variable-type-analysis';

export const predefinedTaintAnalyses = {
	'normalization-constant': normalizationKnownConstant,
	'normalization-reach':    normalizationReach,
	'security':               securityAnalysis,
	'randomness':             randomnessAnalysis,
	'determinism':            determinism,
	'secret':                 secretAnalysis,
	'figure-type':            figureTypeAnalysis,
	'variable-type':          variableTypeAnalysis
} as const satisfies AnalysisMap<['normalization-constant', 'normalization-reach', 'security', 'randomness', 'determinism', 'secret', 'figure-type', 'variable-type']>;

export type AnyPredefinedTaintAnalysisName = keyof typeof predefinedTaintAnalyses;
export type AllPredefinedTaintAnalysisNames = [AnyPredefinedTaintAnalysisName];

type AnalysisMap<Defs extends readonly string[] = string[]> = {
	[key in TaintAnalysisName<TaintAnalysisDefinition<Defs[number]> | RunnableTaintAnalysisDefinition<Defs[number]>>]: RunnableTaintAnalysisDefinition<key>;
};

