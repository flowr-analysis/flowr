import type { SigNativeRoutineInfo } from '../../../project/sigdb/schema';
import { FunctionSemantics } from '../../../dataflow/fn/function-semantics';
import type Joi from 'joi';
import { NodeId } from '../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import type { FunctionArgumentRoles } from '../../../dataflow/fn/argument-roles';
import type { StatedProps, ArgProps, PropMask } from '../../../dataflow/environments/built-in-props';
import type { DataflowGraph } from '../../../dataflow/graph/graph';
import type { ReadOnlyFlowrAnalyzerContext } from '../../../project/context/flowr-analyzer-context';

/** what one may ask of the properties of a function and its formals */
export interface FunctionPropsOptions {
	/** how far a value is followed back through names and calls (default {@link DefaultDepth}) */
	readonly maxDepth?: number
	/** infer only what the formals do (`arguments`) or only what the function does (`function`); both by default */
	readonly only?:     'arguments' | 'function'
	/** keep only the formals written as one of these names */
	readonly formals?:  readonly string[]
	/** keep only these properties, named as the {@link ArgProp}/{@link CallProp} members they are */
	readonly props?:    readonly string[]
	/** the native routines of the analyzed package, which flowR cannot read off its compiled code itself: a call of a pure one has no effect, one starting threads runs concurrently */
	readonly natives?:  readonly SigNativeRoutineInfo[]
}

/** what functions and their formals do */
export interface FunctionProps {
	/** per function definition, the {@link ArgProp} mask of the formals that carry one, strictness included */
	readonly roles: Record<NodeId, FunctionArgumentRoles>;
	/** per function definition, what its body states about the function itself */
	readonly props: Record<NodeId, StatedProps>;
}

/** every bit, for a query naming no properties to keep */
const AllProps = ~0;

/** The formals a query asks about, dropping the ones it does not name and the bits it does not want. */
function keepRoles(all: Record<NodeId, FunctionArgumentRoles>, graph: DataflowGraph, formals: ReadonlySet<string> | undefined, mask: ArgProps): Record<NodeId, FunctionArgumentRoles> {
	if(formals === undefined && mask === AllProps) {
		return all;
	}
	const kept: Record<NodeId, FunctionArgumentRoles> = {};
	for(const [id, roles] of Object.entries(all)) {
		const some: FunctionArgumentRoles = {};
		for(const [formal, props] of Object.entries(roles)) {
			const named = NodeId.recoverBareName(NodeId.normalize(formal), graph.idMap);
			if((formals === undefined || (named !== undefined && formals.has(named))) && (props & mask) !== 0) {
				some[formal] = props & mask;
			}
		}
		if(Object.keys(some).length > 0) {
			kept[id] = some;
		}
	}
	return kept;
}

/** The function properties a query asks about, dropping the ones it does not want. */
function keepProps(all: Record<NodeId, StatedProps>, mask: PropMask | undefined): Record<NodeId, StatedProps> {
	if(mask === undefined) {
		return all;
	}
	const kept: Record<NodeId, StatedProps> = {};
	for(const [id, stated] of Object.entries(all)) {
		const some = FunctionSemantics.call.props.filter(stated, mask);
		if(FunctionSemantics.call.props.hasAny(some)) {
			kept[id] = some;
		}
	}
	return kept;
}

/** What the given functions and their formals do, as far as the options ask for it. */
export function functionPropsOf(ids: readonly NodeId[], graph: DataflowGraph, ctx: ReadOnlyFlowrAnalyzerContext, { only, formals, props, maxDepth, natives }: FunctionPropsOptions): FunctionProps {
	const inferred = FunctionSemantics.props(ids, graph, { ctx, maxDepth, only, natives });
	return {
		roles: keepRoles(inferred.roles, graph, formals && new Set(formals), props ? FunctionSemantics.call.argument.mask(props) : AllProps),
		props: keepProps(inferred.props, props ? FunctionSemantics.call.props.mask(props) : undefined)
	};
}

/** refuses a query that can only answer with nothing: `formals` narrowing an answer that carries none, or `props` naming only properties the single half it asks for cannot state */
export function rejectEmptyAnswer<Q extends FunctionPropsOptions>(query: Q, helpers: Joi.CustomHelpers): Q | Joi.ErrorReport {
	const { only, formals, props } = query;
	if(only === 'function' && formals !== undefined) {
		return helpers.message({ custom: '`formals` narrows the formals, which `only: function` does not answer' });
	}
	const namesNone = props === undefined ? false :
		only === 'arguments' ? FunctionSemantics.call.argument.mask(props) === 0 :
			only === 'function' ? FunctionSemantics.call.props.isEmptyMask(FunctionSemantics.call.props.mask(props)) : false;
	if(namesNone) {
		return helpers.message({ custom: `\`props\` names no ${only === 'arguments' ? 'ArgProp' : 'CallProp'}, so nothing about ${only === 'arguments' ? 'a formal' : 'a function'} could come back` });
	}
	return query;
}
