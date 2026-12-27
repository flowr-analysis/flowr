import { BuiltInProcName } from '../../dataflow/environments/built-in-proc-name';
import { EdgeType } from '../../dataflow/graph/edge';
import { Dataflow } from '../../dataflow/graph/df-helper';
import { RParameter } from '../../r-bridge/lang-4.x/ast/model/nodes/r-parameter';
import { RSymbol } from '../../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import { prettyPrint, type LintingResult, LintingResultCertainty, type LintingRule, LintingRuleCertainty, type LintQuickFixReplacement } from '../linter-format';
import { FunctionSemantics } from '../../dataflow/fn/function-semantics';
import { SourceLocation } from '../../util/range';
import type { MergeableRecord } from '../../util/objects';
import { Q } from '../../search/flowr-search-builder';
import { F, FlowrFilter } from '../../search/flowr-search-filters';
import { RType } from '../../r-bridge/lang-4.x/ast/model/type';
import { LintingRuleTag } from '../linter-tags';
import { isNotUndefined } from '../../util/assert';
import { type DataflowGraphVertexFunctionCall, DfgVertex } from '../../dataflow/graph/vertex';
import { getArgumentStringValue } from '../../dataflow/eval/resolve/resolve-argument';
import type { DataflowGraph } from '../../dataflow/graph/graph';
import type { AstIdMap, ParentInformation } from '../../r-bridge/lang-4.x/ast/model/processing/decorate';
import type { ReadonlyFlowrAnalysisProvider } from '../../project/flowr-analyzer';
import { valueSetGuard } from '../../dataflow/eval/values/general';
import { Resolve } from '../../dataflow/environments/resolve-helper';
import { RNode } from '../../r-bridge/lang-4.x/ast/model/model';
import { RFunctionDefinition } from '../../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';
import { EmptyArgument, RFunctionCall, type RNamedFunctionCall } from '../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { RLogical } from '../../r-bridge/lang-4.x/ast/model/nodes/r-logical';
import type { NodeId } from '../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { callsBuiltIn } from '../linter-util';
import { RArgument } from '../../r-bridge/lang-4.x/ast/model/nodes/r-argument';

const ConditionConstructors: ReadonlySet<string> = new Set(['simpleCondition', 'simpleError', 'simpleWarning', 'simpleMessage', 'errorCondition', 'warningCondition']);

/** whether the call builds a condition object, for which `stop` ignores `call.`: a constructor, or a class naming `condition` */
function isConditionObject(signaled: RNamedFunctionCall<ParentInformation>, graph: DataflowGraph, data: ReadonlyFlowrAnalysisProvider): boolean {
	if(callsBuiltIn(graph, signaled.info.id, ConditionConstructors)) {
		return true;
	}
	const vertex = graph.getVertex(signaled.info.id);
	const classes = DfgVertex.isFunctionCall(vertex) ? getArgumentStringValue(data.flowrConfig.solver.variables, graph, vertex, undefined, 'class', true, data.inspectContext()) : undefined;
	return classes?.values().some(c => c.has('condition')) ?? false;
}

/** whether `stop` is handed a condition, built in place, held by a variable, or caught by the handler around it as in `error = function(e) stop(e)` */
function signalsCondition(signaled: RNode<ParentInformation> | undefined, graph: DataflowGraph, idMap: AstIdMap, data: ReadonlyFlowrAnalysisProvider): boolean {
	if(!RSymbol.is(signaled)) {
		return RFunctionCall.isNamed(signaled) && isConditionObject(signaled, graph, data);
	}
	return Dataflow.targetsOf(graph, signaled.info.id, EdgeType.Reads).some(read => {
		const [parameter, , handler, handling] = RNode.iterateParents(idMap.get(read), idMap);
		if(RParameter.is(parameter)) {
			return RArgument.isNamed(handler) && DfgVertex.hasOrigin(graph.getVertex(handling.info.id), BuiltInProcName.Try);
		}
		return (Dataflow.valueSources(read, graph) ?? []).some(source => {
			const built = idMap.get(source);
			return RFunctionCall.isNamed(built) && isConditionObject(built, graph, data);
		});
	});
}

export type StopCallResult = LintingResult;

/** `call. = FALSE` added before the closing parenthesis, or a literal `call. = TRUE` turned into it */
function callFalseFix(call: RFunctionCall<ParentInformation>): LintQuickFixReplacement[] | undefined {
	const args = call.arguments.filter(a => a !== EmptyArgument);
	const given = RArgument.findNamed(args, 'call.');
	if(given !== undefined) {
		const loc = SourceLocation.fromNode(given.value);
		return loc !== undefined && RLogical.is(given.value) ? [{ type: 'replace', loc, description: 'Set `call.` to `FALSE`', replacement: 'FALSE' }] : undefined;
	}
	const loc = SourceLocation.fromNode(call);
	if(loc === undefined) {
		return undefined;
	}
	const [, , endLine, endColumn] = SourceLocation.getRange(loc);
	return [{ type: 'replace', loc: SourceLocation.from([endLine, endColumn, endLine, endColumn - 1], SourceLocation.getFile(loc)), description: 'Add `call. = FALSE`', replacement: args.length === 0 ? 'call. = FALSE' : ', call. = FALSE' }];
}

export type StopCallConfig = MergeableRecord;

export interface StopCallMetadata extends MergeableRecord {
	consideredNodes: number
}

export const STOP_CALL = {
	/* a call that hands over `stop` itself, like `do.call(stop, args)`, states its arguments elsewhere and is no such node */
	createSearch:        () => Q.filter(F.is(RType.FunctionCall).and({ name: FlowrFilter.Calls, args: { names: ['stop'] } })),
	processSearchResult: async(elements, _config, data) => {
		const dataflow = await data.dataflow();
		const { idMap } = await data.normalize();
		const meta: StopCallMetadata = { consideredNodes: elements.getElements().length };
		return {
			results:
				elements.getElements()
					.filter(element => {
						const fCall = dataflow.graph.getVertex(element.node.info.id) as DataflowGraphVertexFunctionCall;
						if(RNode.findEnclosing(element.node.info.id, idMap, RFunctionDefinition.is) === undefined) {
							return false;
						}
						// filter out function calls with argument "call." set to false
						const stopParamMap = { '...': '...', 'call.': 'call.', 'domain': 'domain' } as const;
						const mapping = FunctionSemantics.call.match.toSpec(fCall.args, stopParamMap);
						const signaled = idMap.get(mapping.get('...')?.[0] as NodeId);
						if(signalsCondition(signaled, dataflow.graph, idMap, data)) {
							return false;
						}
						for(const argId of mapping.get('call.') ?? []) {
							const res = Resolve.toValue(argId, { graph: dataflow.graph, environment: fCall.environment, ctx: data.inspectContext() });
							const values = valueSetGuard(res);
							if(values?.type === 'set' && values.elements.length !== 0 && values.elements[0].type === 'logical') {
								return values.elements[0].value;
							}
						}
						return true;
					})
					.map(element => ({
						certainty:  LintingResultCertainty.Uncertain,
						involvedId: element.node.info.id,
						loc:        SourceLocation.fromNode(element.node),
						quickFix:   callFalseFix(element.node as RFunctionCall<ParentInformation>)
					}))
					.filter(element => isNotUndefined(element.loc)),
			'.meta': meta
		};
	},
	prettyPrint: prettyPrint(
		result => `\`stop()\` without \`call. = FALSE\` at ${SourceLocation.format(result.loc)}`,
		result => `\`stop()\` at ${SourceLocation.format(result.loc)} is called without \`call. = FALSE\`, so the error message names the call it was raised in, which is usually not intended. Pass \`call. = FALSE\` to leave it out.`
	),
	info: {
		name:          'Stop Without Call',
		tags:          [LintingRuleTag.Smell, LintingRuleTag.QuickFix],
		certainty:     LintingRuleCertainty.BestEffort,
		description:   'Finds `stop()` calls that do not set `call.` to `FALSE`.',
		defaultConfig: () => ({}),
		version:       '1.0.0'
	}
} as const satisfies LintingRule<StopCallResult, StopCallMetadata, StopCallConfig>;
