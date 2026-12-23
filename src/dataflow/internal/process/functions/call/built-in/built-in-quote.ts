import { MatchArgs } from '../../../../../graph/match-args';
import { RArgument } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import type { DataflowProcessorInformation } from '../../../../../processor';
import type { FnSig } from '../../../../../environments/built-in-props';
import { FunctionSemantics } from '../../../../../fn/function-semantics';
import type { DataflowInformation } from '../../../../../info';
import { markArgumentsAsNonStandardEvaluation, processKnownFunctionCall } from '../known-call-handling';
import type { ParentInformation } from '../../../../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import { EmptyArgument, type PotentiallyEmptyRArgument } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import type { RSymbol } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import { NodeId } from '../../../../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { VertexType, DfgVertex } from '../../../../../graph/vertex';
import { dataflowLogger } from '../../../../../logger';
import { Dataflow } from '../../../../../graph/df-helper';
import type { NodesByName, BrandedIdentifier, IdentifierReference } from '../../../../../environments/identifier';
import { EdgeType } from '../../../../../graph/edge';
import { BuiltInProcName } from '../../../../../environments/built-in-proc-name';
import { FunctionArgument } from '../../../../../graph/graph';
import { Unquote } from '../nse';
import { linkInputs } from '../../../../linker';
import { REnvironment } from '../../../../../environments/environment';
import { wrapArgumentsUnnamed } from '../argument/make-argument';
import { synthesizeTargets } from './built-in-get';
import { getOrSet } from '../../../../../../util/collections/defaultmap';

interface QuoteConfig {
	quoteArgumentsWithIndex: number
	/** quote every argument, not only the one at {@link quoteArgumentsWithIndex}, as `expression(a, b)` does */
	quoteAll?:               boolean
	envArgIndex?:            number
	/** which unquote escape the function supports, {@link Unquote.None} if unset */
	unquote?:                Unquote
	/** the argument names the symbol to quote, `as.name("x")` stands for `quote(x)` */
	namesSymbol?:            boolean
	readonly sig?:           FnSig
}

/** Process a call to `quote` or similar nse/substitution functions. */
export function processQuote<OtherInfo>(
	name: RSymbol<OtherInfo & ParentInformation>,
	args: readonly PotentiallyEmptyRArgument<OtherInfo & ParentInformation>[],
	rootId: NodeId,
	data: DataflowProcessorInformation<OtherInfo & ParentInformation>,
	config: QuoteConfig
): DataflowInformation {
	const formals = config.sig?.map(([formal]) => formal) ?? [];
	const bound = MatchArgs.toNames(args, formals);
	/* where the argument for the `i`-th formal is given, `substitute(env = l, expr = a)` names them in any order */
	const givenAt = (i: number) => {
		const at = args.findIndex(a => a !== EmptyArgument && a === bound.get(formals[i]));
		return at < 0 ? i : at;
	};
	let quotedAt = givenAt(config.quoteArgumentsWithIndex);
	if(config.namesSymbol) {
		const named = RArgument.valueOf(args[0]);
		const symbols = named === undefined ? [] : synthesizeTargets(named, name, rootId, data);
		if(symbols.length !== 1) {
			return processKnownFunctionCall({ name, args, rootId, data, origin: 'default', sig: config.sig }).information;
		}
		quotedAt = args.length;
		args = [...args, ...wrapArgumentsUnnamed(symbols, data.completeAst.idMap)];
	}
	const envAt = config.envArgIndex === undefined ? -1 : givenAt(config.envArgIndex);
	const startEnv = data.environment;
	let lastEnv = startEnv;
	const quoted = (index: number) => index === quotedAt || config.quoteAll === true;
	const { information, processedArguments, fnRef } = processKnownFunctionCall({
		keepArgumentGraphs: true,
		name, args, rootId, data, origin:             BuiltInProcName.Quote, sig:                config.sig,
		patchData(data: DataflowProcessorInformation<OtherInfo & ParentInformation>, index: number): DataflowProcessorInformation<OtherInfo & ParentInformation> {
			if(quoted(index)) {
				lastEnv = index === quotedAt ? data.environment : lastEnv;
				return { ...data, environment: REnvironment.cleanOf(data.environment) };
			} else {
				return { ...data, environment: lastEnv };
			}
		}
	});

	const others = processedArguments.filter((p, i) => p !== undefined && !quoted(i)) as DataflowInformation[];
	const inRefs: IdentifierReference[] = [fnRef, ...others.flatMap(p => p.in)];
	const quotedArg = args[quotedAt];
	const evaluated = FunctionSemantics.call.nse.unquoted(RArgument.valueOf(quotedArg), config.unquote ?? Unquote.None);
	const quotedProcessed = processedArguments[quotedAt];
	if(config.quoteAll === true) {
		markArgumentsAsNonStandardEvaluation(information.graph, rootId, processedArguments, processedArguments.flatMap((p, i) => p !== undefined && i !== quotedAt ? [i] : []));
	}
	if(quotedProcessed) {
		markArgumentsAsNonStandardEvaluation(information.graph, rootId, processedArguments, [quotedAt], { evaluated });
		if(evaluated) {
			/* the argument was processed in a clean env, so the escaped reads need linking by hand */
			const escaped = [...quotedProcessed.in, ...quotedProcessed.unknownReferences].filter(r => evaluated.has(r.nodeId));
			linkInputs(escaped, lastEnv, inRefs, information.graph, false);
			escaped.forEach(({ nodeId }) => information.graph.addEdge(rootId, nodeId, EdgeType.Reads));
		}
	}

	const envProcessed = processedArguments[envAt];
	if(envProcessed && quotedProcessed) {
		applyEnvListReplacement(information, envProcessed, quotedProcessed);
	}

	return {
		...information,
		environment:       startEnv,
		in:                inRefs,
		out:               others.flatMap(p => p.out),
		hooks:             others.flatMap(p => p.hooks),
		unknownReferences: others.flatMap(p => p.unknownReferences)
	};
}

/** The uses within `expr`, by name, to match a `substitute` env list against. */
function usesByName(expr: DataflowInformation): NodesByName {
	const useMap = new Map<BrandedIdentifier, NodeId[]>();
	for(const vType of [VertexType.Use, VertexType.FunctionCall]) {
		for(const [useId] of expr.graph.verticesOfType(vType)) {
			const name = NodeId.recoverBareName(useId, expr.graph.idMap);
			if(name) {
				getOrSet(useMap, name, () => []).push(useId);
			}
		}
	}
	return useMap;
}

/** `substitute(expr, list(a = 1))` replaces the listed names within `expr`. */
function applyEnvListReplacement(information: DataflowInformation, env: DataflowInformation, expr: DataflowInformation): void {
	let useMap: NodesByName | undefined = undefined;
	try {
		/* traverse the env processed DFG to find list calls (prefix-aware handling) */
		Dataflow.visitDfg(env.graph, env.entryPoint, (vtx) => {
			if(!DfgVertex.isFunctionCall(vtx)) {
				return;
			}
			if(!DfgVertex.hasOrigin(vtx, BuiltInProcName.List)) {
				return true;
			}
			useMap ??= usesByName(expr);
			for(const field of vtx.args.filter(FunctionArgument.isNamed)) {
				for(const useId of useMap.get(field.name) ?? []) {
					information.graph.addEdge(useId, field.nodeId, EdgeType.Reads);
				}
			}
			return true;
		});
	} catch(e) {
		dataflowLogger.warn('Failed to apply substitute-style env list replacement in quote-like call', { error: e });
	}
}
