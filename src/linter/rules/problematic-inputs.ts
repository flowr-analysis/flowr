import { sharedRegex } from '../../util/text/regex';
import { type LintingResult, type LintingRule, prettyPrint, LintingRuleCertainty, LintingResultCertainty } from '../linter-format';
import type { MergeableRecord } from '../../util/objects';
import { Q } from '../../search/flowr-search-builder';
import { SourceLocation } from '../../util/range';
import { LintingRuleTag } from '../linter-tags';
import {
	type InputClassifierConfig,
	type InputSources,
	InputType
} from '../../queries/catalog/input-sources-query/simple-input-classifier';
import { SlicingCriterion } from '../../slicing/criterion/parse';
import type { NodeId } from '../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { type DataflowGraph, FunctionArgument } from '../../dataflow/graph/graph';
import { type DataflowGraphVertexInfo, DfgVertex, VertexType } from '../../dataflow/graph/vertex';
import { Dataflow } from '../../dataflow/graph/df-helper';
import { Enrichment, enrichmentContent } from '../../search/search-executor/search-enrichers';
import type { ReadOnlyFlowrAnalyzerContext } from '../../project/context/flowr-analyzer-context';
import { ArgProp, CallProp, SemanticCallTag } from '../../dataflow/environments/built-in-props';
import { Identifier, type BrandedIdentifier } from '../../dataflow/environments/identifier';
import { uniqueArray } from '../../util/collections/arrays';
import { escapeRegex } from '../../util/text/strings';
import { type BuiltInIndex, quotedForWorker } from '../../dataflow/environments/query-fn-props';
import { boundArgumentIndex } from '../../dataflow/eval/resolve/resolve-argument';
import { NodeValue } from '../../dataflow/eval/resolve/node-value';
import { Resolve } from '../../dataflow/environments/resolve-helper';

/** what runs a command, and what evaluates code beyond looking up a name (`get`) or calling a function it is handed (`do.call`) */
function defaultConsider(index: BuiltInIndex): readonly ConsiderSpec[] {
	const evaluates = index.with(SemanticCallTag.Eval).filter(n => ((index.propsOf(n) ?? 0) & CallProp.Pure) === 0 && !index.get(n)?.sig?.some(([, p]) => (p & ArgProp.Callee) !== 0));
	const constants = [InputType.Constant, InputType.DerivedConstant];
	return [
		...index.with(SemanticCallTag.Process).map(n => ({ pattern: `^${escapeRegex(Identifier.getName(n))}$` })),
		/* evaluating a known value (`source("a.R")`) is harmless, only `eval` additionally has its code argument inspected */
		...evaluates.map(n => {
			const name = Identifier.getName(n);
			return { pattern: `^${escapeRegex(name)}$`, allowedInputTypes: constants, ...name === 'eval' ? { resolveSourceArgs: true } : {} };
		})
	].concat({ pattern: '^fread$' });
}

const defaultPipeCommandFunctions: readonly PipeCommandFunctionSpec[] = [
	{ pattern: /^pdf$/,        argIdx: 0, argName: 'file' },
	{ pattern: /^postscript$/, argIdx: 0, argName: 'file' },
	{ pattern: /^bitmap$/,     argIdx: 0, argName: 'file' }
];

export interface PipeCommandFunctionSpec {
	pattern:           string | RegExp
	argIdx:            number
	argName:           string
	allowedValues?:    string | RegExp
	disallowedValues?: string | RegExp
}

export interface ConsiderSpec {
	pattern:            string | RegExp
	allowedInputTypes?: InputType[]
	allowedValues?:     string | RegExp
	disallowedValues?:  string | RegExp
	resolveSourceArgs?: boolean
}

function normalizePatternList(cfg: string | string[] | ConsiderSpec | ConsiderSpec[] | undefined): { pattern: RegExp, allowedInputTypes?: InputType[], allowedValues?: RegExp, disallowedValues?: RegExp, resolveSourceArgs?: boolean }[] {
	const raw = (Array.isArray(cfg) ? cfg : cfg !== undefined ? [cfg] : []).map(s => typeof s === 'string' ? { pattern: s } : s);
	return raw.map(s => ({
		pattern:           typeof s.pattern === 'string' ? sharedRegex(s.pattern) : s.pattern,
		allowedInputTypes: s.allowedInputTypes,
		allowedValues:     typeof s.allowedValues === 'string' ? sharedRegex(s.allowedValues) : s.allowedValues,
		disallowedValues:  typeof s.disallowedValues === 'string' ? sharedRegex(s.disallowedValues) : s.disallowedValues,
		resolveSourceArgs: s.resolveSourceArgs
	}));
}

function normalizePipeSpecs(cfg: PipeCommandFunctionSpec | PipeCommandFunctionSpec[] | undefined): Array<{ pattern: RegExp, argIdx: number, argName: string, allowedValues?: RegExp, disallowedValues?: RegExp }> {
	const raw = cfg === undefined ? defaultPipeCommandFunctions
		: Array.isArray(cfg) ? (cfg.length === 0 ? defaultPipeCommandFunctions : cfg)
			: [cfg];
	return raw.map(s => ({
		pattern:          typeof s.pattern === 'string' ? sharedRegex(s.pattern) : s.pattern,
		argIdx:           s.argIdx,
		argName:          s.argName,
		allowedValues:    typeof s.allowedValues === 'string' ? sharedRegex(s.allowedValues) : s.allowedValues,
		disallowedValues: typeof s.disallowedValues === 'string' ? sharedRegex(s.disallowedValues) : s.disallowedValues
	}));
}

function formatInputSources(inputs: InputSources, inline: boolean): string[] {
	return inputs.map(s => {
		const t = '[' + s.types.join(',') + ']';
		const c = s.cds ? ', cds: [' + s.cds.join(',') + ']' : '';
		return inline
			? `${s.id} (type: ${t}, trace: ${s.trace}${c})`
			: `- ${s.id}: type=${t}, trace=${s.trace}${c}`;
	});
}

function hasUnknownSource(sources: InputSources): boolean {
	return sources.some(s => s.types.includes(InputType.Unknown));
}

function isProblematicForAllowed(sources: InputSources, evalValues: string[], allowedTypes: InputType[], allowedValues?: RegExp, disallowedValues?: RegExp): boolean {
	if(sources.some(s => s.types.some(t => !allowedTypes.includes(t)))) {
		return true;
	}
	const values = sources.map(s => s.value).concat(evalValues);
	if(allowedValues !== undefined && values.every(v => v === undefined || !allowedValues.test(String(v)))) {
		return true;
	}
	if(disallowedValues !== undefined && values.some(v => v !== undefined && disallowedValues.test(String(v)))) {
		return true;
	}
	return false;
}

/** A path starting with `|` runs a command, so anything but a constant path, user input included, may start one. */
function getPipeCommandValue(values: readonly unknown[], allowedValues?: RegExp, disallowedValues?: RegExp): string | undefined {
	for(const value of values) {
		if(typeof value !== 'string' || !value.startsWith('|')) {
			continue;
		}
		if(allowedValues !== undefined && allowedValues.test(value)) {
			continue;
		}
		if(disallowedValues !== undefined && !disallowedValues.test(value)) {
			continue;
		}
		return value;
	}
	return undefined;
}

function resolveFileArgId(graph: DataflowGraph, vertex: DataflowGraphVertexInfo | undefined, argIdx: number, argName: string, ctx: ReadOnlyFlowrAnalyzerContext): NodeId | undefined {
	if(!DfgVertex.isFunctionCall(vertex)) {
		return undefined;
	}
	const arg = vertex.args[boundArgumentIndex(graph, vertex, argIdx, argName, ctx)];
	return arg === undefined ? undefined : FunctionArgument.getReference(arg);
}

export interface ProblematicInputsResult extends LintingResult {
	name:         BrandedIdentifier
	sources:      InputSources
	pipeCommand?: string
}

export interface ProblematicInputsConfig extends MergeableRecord {
	consider?:               string | string[] | ConsiderSpec | ConsiderSpec[]
	/** report a considered call without {@link ConsiderSpec.allowedInputTypes} even if it only receives constants (`system("ls")`), off by default */
	reportConstantCommands?: boolean
	inputFns?:               InputClassifierConfig
	pipeCommandFunctions?:   PipeCommandFunctionSpec | PipeCommandFunctionSpec[]
}

export const PROBLEMATIC_INPUTS = {
	createSearch:        () => Q.filter(VertexType.FunctionCall).with(Enrichment.CallTargets),
	processSearchResult: async(elements, config, data) => {
		const df = await data.dataflow();
		const results: ProblematicInputsResult[] = [];
		const seen          = new Set<NodeId>();
		const tempFileAccept = [InputType.Constant, InputType.DerivedConstant, InputType.TempFile];
		const considerPats  = normalizePatternList(config.consider);
		const pipePats      = normalizePipeSpecs(config.pipeCommandFunctions);
		const considered = elements.getElements().flatMap(element => {
			const nid = element.node.info.id;
			if(Dataflow.isQuoted(nid, df.graph) && !quotedForWorker(nid, df.graph, data.inspectContext().env.builtInIndex)) {
				return [];
			}
			const names = enrichmentContent(element, Enrichment.CallTargets).targets.flatMap(t => typeof t === 'string' ? [Identifier.getName(Identifier.parse(t))] : []);
			const name = names.find(n => pipePats.some(s => s.pattern.test(n)) || considerPats.some(p => p.pattern.test(n))) ?? '';
			const pipeSpec = pipePats.find(s => s.pattern.test(name));
			const consider = pipeSpec === undefined ? considerPats.find(s => s.pattern.test(name)) : undefined;
			/* a pipe spec checks the file argument of the call, a considered call the call itself */
			const target = pipeSpec !== undefined ? resolveFileArgId(df.graph, df.graph.getVertex(nid), pipeSpec.argIdx, pipeSpec.argName, data.inspectContext())
				: consider !== undefined ? nid : undefined;
			return target === undefined ? [] : [{ element, nid, name, pipeSpec, consider, target, criterion: SlicingCriterion.fromId(target), call: SlicingCriterion.fromId(nid) }];
		});
		if(considered.length === 0) {
			return { results };
		}
		/* asked for all at once, as they share what they are computed from */
		const res = (await data.query({ type: 'input-sources', criterion: uniqueArray(considered.flatMap(c => [c.criterion, c.call])), config: config.inputFns })).results;
		for(const { element, nid, name, pipeSpec, consider, target, criterion, call } of considered) {
			if(seen.has(nid)) {
				continue;
			}
			const own = res[criterion] ?? [];
			/* a file argument that is an input itself (`pdf(readline())`) only shows as a source of the call */
			const sources = target === nid || own.some(s => s.id === target) ? own : own.concat((res[call] ?? []).filter(s => s.id === target));
			/* a constant path is one of the values it may hold (`if(a) "|lpr" else "a.pdf"`), not only the one all of them agree on */
			const pipeCommand = pipeSpec === undefined ? undefined : getPipeCommandValue([...sources.map(s => s.value), ...NodeValue.knownStringsOf(target, Resolve.info(df.graph, data.inspectContext()))], pipeSpec.allowedValues, pipeSpec.disallowedValues);
			const evalValues: string[] = [];
			if(consider?.resolveSourceArgs) {
				for(const source of sources) {
					const arg = source.value === undefined ? df.graph.idMap?.get(source.id)?.info?.fullLexeme : undefined;
					if(arg !== undefined) {
						evalValues.push(arg);
					}
				}
			}
			if(pipeCommand !== undefined || isProblematicForAllowed(sources, evalValues, consider?.allowedInputTypes ?? (!config.reportConstantCommands || pipeSpec !== undefined || sources.some(s => s.types.includes(InputType.TempFile)) ? tempFileAccept : []), consider?.allowedValues, consider?.disallowedValues)) {
				seen.add(nid);
				const uncertain = pipeCommand === undefined && hasUnknownSource(sources);
				results.push({
					involvedId: nid,
					certainty:  uncertain ? LintingResultCertainty.Uncertain : LintingResultCertainty.Certain,
					loc:        SourceLocation.fromNode(element.node) ?? SourceLocation.invalid(),
					name,
					sources,
					...(pipeCommand === undefined ? {} : { pipeCommand })
				});
			}
		}
		return { results };
	},
	prettyPrint: prettyPrint(
		result => {
			if(result.pipeCommand !== undefined) {
				return `Pipe command injection via '${result.pipeCommand}' in call to ${result.name} at ${SourceLocation.format(result.loc)}`;
			}
			const src = formatInputSources(result.sources ?? [], true).join(', ');
			return 'Use of configured dynamic call at ' + SourceLocation.format(result.loc) + (src ? ' with inputs ' + src : '');
		},
		result => {
			const lines = formatInputSources(result.sources ?? [], false);
			const tail  = lines.length ? '\nInputs:\n' + lines.join('\n') : '';
			return result.pipeCommand !== undefined
				? `Pipe command injection: '${result.pipeCommand}' passed as filename to ${result.name} at ${SourceLocation.format(result.loc)}${tail}`
				: 'Use of configured dynamic call at ' + SourceLocation.format(result.loc) + ' is potentially problematic' + tail;
		}
	),
	info: {
		name:          'Problematic Inputs',
		description:   'Finds dynamic calls (e.g. eval, system) with non-constant inputs, and graphics-device calls (pdf, postscript) where a filename starts with \'|\' indicating a pipe command injection.',
		tags:          [LintingRuleTag.Security, LintingRuleTag.Smell, LintingRuleTag.Readability, LintingRuleTag.Performance],
		certainty:     LintingRuleCertainty.BestEffort,
		defaultConfig: ctx => ({ consider: ctx.env.deriveFromIndex(defaultConsider), reportConstantCommands: false, pipeCommandFunctions: defaultPipeCommandFunctions }),
		version:       '1.0.0'
	}
} as const satisfies LintingRule<ProblematicInputsResult, never, ProblematicInputsConfig>;
