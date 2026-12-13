/**
 * The `FunctionSemantics` facade wires these together, so a sibling here has to call the backing function directly; going through `FunctionSemantics` would make `src/dataflow/fn/function-semantics.ts` import its own importers.
 * @lintIgnore use-instead
 */
import type { SigNativeRoutineInfo } from '../../project/sigdb/schema';
import { type DataflowGraph, FunctionArgument } from '../graph/graph';
import { FunctionSemantics } from './function-semantics';
import { Dataflow } from '../graph/df-helper';
import { EdgeType } from '../graph/edge';
import {
	type DataflowGraphVertexFunctionCall,
	type DataflowGraphVertexFunctionDefinition,
	type DataflowGraphVertexInfo,
	DfgVertex
} from '../graph/vertex';
import { type ArgProps, type FnSig, ArgProp } from '../environments/built-in-props';
import { reflectiveRolesOf, type BuiltInLookup } from './frame-reflection';
import { builtInLookup } from '../environments/query-fn-props';
import type { ReadOnlyFlowrAnalyzerContext } from '../../project/context/flowr-analyzer-context';
import { NodeId } from '../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { RSymbol } from '../../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import { RString } from '../../r-bridge/lang-4.x/ast/model/nodes/r-string';
import type { BrandedIdentifier } from '../environments/identifier';
import { RLogical } from '../../r-bridge/lang-4.x/ast/model/nodes/r-logical';
import { BuiltInProcName } from '../environments/built-in-proc-name';
import { happensInEveryBranch } from '../info';
import { getOrSet } from '../../util/collections/defaultmap';

/** What a call states about one of its arguments, paired with the node that argument is. */
type ArgumentProps = readonly (readonly [props: ArgProps, argument: NodeId])[];

/** What a function does with its formals, as an {@link ArgProp} bitfield keyed by the id of each formal's name. */
export type FunctionArgumentRoles = Record<NodeId, ArgProps>;

/** How far a value is followed back: enough for `y <- x; y`, not a whole slice. */
export const DefaultDepth = 6;

/** What to ask for beyond the definitions themselves, see {@link argumentRolesOfFunctions}. */
export interface ArgumentRolesOptions {
	/** how to ask what a built-in states, so a configured or overwritten one answers */
	readonly ctx?:      ReadOnlyFlowrAnalyzerContext
	/** the native routines of the analyzed package, which flowR cannot read off its compiled code itself */
	readonly natives?:  readonly SigNativeRoutineInfo[]
	/** how far a value is followed back through names and calls (default {@link DefaultDepth}) */
	readonly maxDepth?: number
}

/**
 * What each definition in `ids` does with its formals, as {@link ArgProps}.
 * @useInstead {@link FunctionSemantics.argumentRoles}
 */
export function argumentRolesOfFunctions(this: void, ids: Iterable<NodeId>, graph: DataflowGraph, options: ArgumentRolesOptions = {}): Record<NodeId, FunctionArgumentRoles> {
	const state = roleStateOf(graph, options);
	const all: Record<NodeId, FunctionArgumentRoles> = {};
	for(const id of ids) {
		const roles = rolesOf(id, state);
		if(Object.keys(roles).length > 0) {
			all[id] = roles;
		}
	}
	return all;
}

/** What one run carries along, so the built-in lookups are shared between the definitions it answers. */
export interface LookupState {
	readonly graph: DataflowGraph
	/** what flowR states about a built-in, answered once per name */
	readonly info:  BuiltInLookup
}

/** @see {@link LookupState}; also how far a value is followed back, for the walks that need to know. */
interface RoleState extends LookupState {
	readonly maxDepth:   number
	/** What {@link rolesOfCall} answered for a call, as the walks ask the same calls over and over and matching arguments to formals is the expensive part. */
	readonly args:       Map<NodeId, ArgumentProps>
	/** what {@link identityFrom} found per node and depth; lives for the one run as well */
	readonly identities: Map<NodeId, ReadonlySet<NodeId>[]>
	/** what {@link sameValueAs} answered per node, which every walk through the node asks again */
	readonly sameValue:  Map<NodeId, readonly [branches: readonly NodeId[], steps: readonly NodeId[]]>
}

function roleStateOf(graph: DataflowGraph, { ctx, maxDepth = DefaultDepth }: ArgumentRolesOptions): RoleState {
	return { graph, info: builtInLookup(ctx), maxDepth, args: new Map(), identities: new Map(), sameValue: new Map() };
}

function rolesOf(id: NodeId, state: RoleState): FunctionArgumentRoles {
	const definition = state.graph.getVertex(id);
	if(!DfgVertex.isFunctionDefinition(definition)) {
		return {};
	}
	// an exit reached only on some path does not make the formal the result, so it is not followed
	const unconditional = definition.exitPoints.filter(e => happensInEveryBranch(e.cds)).map(e => e.nodeId);
	const returned = identityOf(unconditional, state);
	const stated = statedRoles(definition, state);
	/* reflection flowR could not follow reaches every formal alike */
	const reflective = reflectiveRolesOf(definition, state.graph, { known: state.info });
	const roles: FunctionArgumentRoles = {};
	for(const formal of Object.keys(definition.params)) {
		const at = NodeId.normalize(formal);
		const props = (stated.get(at) ?? 0) | (returned.has(at) ? ArgProp.Alias : 0) | reflective;
		if(props !== 0) {
			roles[formal] = props;
		}
	}
	return roles;
}

/** The bits of a call that say nothing about the value: the alias walk and the parameter list answer these. */
const NotStatedByACall = ArgProp.Alias | ArgProp.NoDefault;

/** What `nodes` always yield, following identity-preserving steps only: `if(c) x else x` is `x`, `if(c) x else y` neither. */
function identityOf(nodes: readonly NodeId[], state: RoleState): Set<NodeId> {
	return intersect(nodes.map(node => identityFrom(node, state)));
}

/**
 * The nodes `node` always has the value of, itself included, following at most {@link RoleState#maxDepth} steps.
 * A cycle (functions returning what the others return) needs no care: how a node is found never has to pass another one twice, as
 * the shorter way there finds it as well, so what is found depends on the node and the depth alone, and each is worked out once.
 */
function identityFrom(node: NodeId, state: RoleState, depth = 0): ReadonlySet<NodeId> {
	if(depth > state.maxDepth) {
		return new Set([node]);
	}
	const byDepth = getOrSet(state.identities, node, () => []);
	if(byDepth[depth] !== undefined) {
		return byDepth[depth];
	}
	const [branches, steps] = sameValueAs(node, state);
	const walk = (next: NodeId) => identityFrom(next, state, depth + 1);
	const found = new Set<NodeId>([node]);
	for(const reached of [...steps.map(walk), intersect(branches.map(walk))]) {
		for(const id of reached) {
			found.add(id);
		}
	}
	return byDepth[depth] = found;
}

/** What every one of the sets holds; nothing at all when there is not a single set. */
function intersect(sets: readonly ReadonlySet<NodeId>[]): Set<NodeId> {
	return sets.length === 0 ? new Set() : sets.slice(1).reduce<Set<NodeId>>((acc, s) => acc.intersection(s), new Set(sets[0]));
}

/** The nodes the value of `node` may be, split into the branches it picks one of and the steps it always takes. */
function sameValueAs(node: NodeId, state: RoleState): readonly [branches: readonly NodeId[], steps: readonly NodeId[]] {
	return getOrSet(state.sameValue, node, () => sameValueAsUncached(node, state));
}

function sameValueAsUncached(node: NodeId, state: RoleState): [branches: NodeId[], steps: NodeId[]] {
	const graph = state.graph;
	const vertex = graph.getVertex(node);
	const replaced = replacedWith(vertex, graph);
	if(replaced !== undefined) {
		/* `x$a <- v` has the value `v` itself, the `x` it leaves behind is neither what it was nor `v` */
		return [[], DfgVertex.isFunctionCall(vertex) ? replaced : []];
	}
	const returns = takesApart(vertex) ? [] : Dataflow.targetsOf(graph, node, EdgeType.Returns);
	if(DfgVertex.isFunctionCall(vertex)) {
		const alias = argumentsWith(vertex, state, ArgProp.Alias);
		if(missesItsElse(vertex, state)) {
			/* the other path hands back an invisible `NULL`, so what the branch yields is not what the call does */
			return [[], []];
		}
		return returns.length > 1 ? [returns, alias] : [[], [...returns, ...alias]];
	} else if(returns.length > 0) {
		return returns.length > 1 ? [returns, []] : [[], returns];
	} else if(DfgVertex.isUse(vertex)) {
		const origins = (Dataflow.origin(graph, node) ?? []).map(o => o.id).filter(other => other !== node);
		return origins.length > 1 ? [origins, []] : [[], origins];
	} else if(DfgVertex.isVariableDefinition(vertex)) {
		/* what the name was given, a call included: what that yields in turn is for the next step to say */
		return [[], Dataflow.targetsOf(graph, node, EdgeType.DefinedBy)];
	}
	return [[], []];
}

/** What a replacement puts into the variable (the `v` of `x$a <- v`), for the replacement as well as for the variable it binds; `undefined` for anything else. */
function replacedWith(vertex: DataflowGraphVertexInfo | undefined, graph: DataflowGraph): NodeId[] | undefined {
	const bound = DfgVertex.isVariableDefinition(vertex) ? [vertex.id]
		: DfgVertex.isFunctionCall(vertex) && DfgVertex.hasOrigin(vertex, BuiltInProcName.Replacement) ? Dataflow.targetsOf(graph, vertex.id, EdgeType.Returns) : [];
	const sources = bound.flatMap(b => Dataflow.targetsOf(graph, b, EdgeType.DefinedBy));
	const put = sources.filter(s => !DfgVertex.hasOrigin(graph.getVertex(s), BuiltInProcName.Replacement));
	return put.length < sources.length ? put : undefined;
}

/** Whether the call is an `if` that may skip its branch: no `else` was written and the condition is no `TRUE`. */
function missesItsElse(vertex: DataflowGraphVertexFunctionCall, state: RoleState): boolean {
	if(!DfgVertex.hasOrigin(vertex, BuiltInProcName.IfThenElse) || FunctionArgument.isNotEmpty(vertex.args[2])) {
		return false;
	}
	const condition = vertex.args[0];
	return !FunctionArgument.isNotEmpty(condition) || !RLogical.isTrue(state.graph.idMap?.get(condition.nodeId));
}

/** Whether the call hands back a part of what it was given (`x$a`, `x[1]`, `pkg::name`) rather than the thing. */
function takesApart(vertex: DataflowGraphVertexInfo | undefined): boolean {
	return DfgVertex.isFunctionCall(vertex)
		&& (DfgVertex.hasOrigin(vertex, BuiltInProcName.Access) || DfgVertex.hasOrigin(vertex, BuiltInProcName.NamespaceAccess));
}

/** The roles the calls inside a definition give to what they are handed, as one mask per node reached. */
function statedRoles(definition: DataflowGraphVertexFunctionDefinition, state: RoleState): Map<NodeId, ArgProps> {
	const formals = formalsByName(definition, state);
	const roles = new Map<NodeId, ArgProps>();
	function add(node: NodeId, props: ArgProps, byName: ReadonlyMap<BrandedIdentifier, NodeId> = formals): void {
		/* forcing `if(c) a else b` evaluates only one of `a` and `b`, so neither is forced for certain */
		const always = (props & ArgProp.Forced) === 0 ? undefined : identityFrom(node, state);
		const written = writtenFormal(node, byName, state, true);
		for(const formal of aliasTargets(node, byName, state)) {
			const own = always === undefined || always.has(formal) || formal === written ? props : props & ~ArgProp.Forced;
			roles.set(formal, (roles.get(formal) ?? 0) | own);
		}
	}
	for(const [node, vertex] of Dataflow.callsIn(definition, state.graph)) {
		/* a formal the body calls is what it is used as, whether or not any built-in says so */
		for(const callee of calledNames(node, vertex, state)) {
			add(callee, ArgProp.Callee);
		}
		const notStated = happensInEveryBranch(vertex.cds) ? NotStatedByACall : NotStatedByACall | ArgProp.Forced;
		for(const [props, argument] of rolesOfCall(vertex, state)) {
			const stated = props & ~notStated;
			if(stated !== 0) {
				for(const meant of handedInstead(argument, state) ?? [argument]) {
					add(meant, stated);
				}
			}
		}
	}
	/* what a closure calls is a function as well (`lapply(x, function(i) f(i))`), everything else it does it may never do. The closure may have a parameter of the same name, so only what it reads counts */
	const unnamed: ReadonlyMap<BrandedIdentifier, NodeId> = new Map();
	for(const [node, vertex] of callsInClosures(definition, state.graph)) {
		for(const callee of calledNames(node, vertex, state)) {
			add(callee, ArgProp.Callee, unnamed);
		}
		for(const [props, argument] of rolesOfCall(vertex, state)) {
			if((props & ArgProp.Callee) !== 0) {
				for(const meant of handedInstead(argument, state) ?? [argument]) {
					add(meant, ArgProp.Callee, unnamed);
				}
			}
		}
	}
	return roles;
}

/** The calls within the functions defined in the body of `definition`, at any depth. */
function* callsInClosures(definition: DataflowGraphVertexFunctionDefinition, graph: DataflowGraph): Generator<[NodeId, DataflowGraphVertexFunctionCall]> {
	const pending = [definition];
	for(let around = pending.pop(); around !== undefined; around = pending.pop()) {
		for(const id of around.subflow.graph) {
			const closure = graph.getVertex(id);
			if(DfgVertex.isFunctionDefinition(closure) && closure.id !== around.id) {
				pending.push(closure);
				yield* Dataflow.callsIn(closure, graph);
			}
		}
	}
}

/**
 * What a call is handed where the graph holds something else in the place of the argument: the `print` of `lapply(x, print)` is a call of its own in the graph, the one
 * `lapply` makes, but what `lapply` is handed is the function and not what that call yields. `undefined` for any other argument.
 */
function handedInstead(argument: NodeId, state: RoleState): NodeId[] | undefined {
	const idMap = state.graph.idMap;
	const node = idMap?.get(argument);
	/* `exists("x")` is handed the text: the graph puts the variable of that name in its place, which is what the lookup finds */
	if(RSymbol.is(node) && node.info.parent !== undefined && RString.is(idMap?.get(node.info.parent))) {
		return [];
	}
	const vertex = state.graph.getVertex(argument);
	return DfgVertex.isFunctionCall(vertex) && RSymbol.is(node) ? calledNames(argument, vertex, state) : undefined;
}

/** What the call reads to find the function it calls: the name it is written with, so `h()` after `h <- g` names `g`. */
function calledNames(id: NodeId, vertex: DataflowGraphVertexFunctionCall, state: RoleState): NodeId[] {
	const handed = new Set<NodeId>();
	for(const argument of vertex.args) {
		if(FunctionArgument.isNotEmpty(argument)) {
			handed.add(argument.nodeId);
			if(FunctionArgument.isNamed(argument) && argument.valueId !== undefined) {
				handed.add(argument.valueId);
			}
		}
	}
	return Dataflow.nameReadsOf(id, state.graph).filter(target => !handed.has(target) && !NodeId.isBuiltIn(target));
}

/** Which definitions an argument stands for: what a name refers to, not what a value is (collects *may*, not identity). */
function aliasTargets(node: NodeId, byName: ReadonlyMap<BrandedIdentifier, NodeId>, state: RoleState): Set<NodeId> {
	const found = new Set<NodeId>([node]);
	const queue: [NodeId, number][] = [[node, 0]];
	for(let at = 0; at < queue.length; at++) {
		const [current, depth] = queue[at];
		if(depth > state.maxDepth) {
			continue;
		}
		const [branches, steps] = sameValueAs(current, state);
		for(const next of [...branches, ...steps]) {
			if(!found.has(next)) {
				found.add(next);
				queue.push([next, depth + 1]);
			}
		}
	}
	const formal = writtenFormal(node, byName, state);
	if(formal !== undefined) {
		found.add(formal);
	}
	return found;
}

/**
 * The formal parameter a symbol argument names, as long as the name still holds it: a symbol nothing links
 * (`missing(a)`) is taken by its name, one that reads bindings is the formal only if it may read the formal
 * or, with `only`, if it reads nothing else. So in `v <- h(v); v + 1` the `v` of `v + 1` is not the formal.
 */
function writtenFormal(node: NodeId, byName: ReadonlyMap<BrandedIdentifier, NodeId>, state: RoleState, only = false): NodeId | undefined {
	const name = RSymbol.is(state.graph.idMap?.get(node)) ? NodeId.recoverBareName(node, state.graph.idMap) : undefined;
	const formal = name === undefined ? undefined : byName.get(name);
	if(formal === undefined) {
		return undefined;
	}
	if(!DfgVertex.isUse(state.graph.getVertex(node))) {
		/* the target of a replacement (`x[1] <- 2`) is the formal it changes a copy of */
		return formal;
	}
	const read = Dataflow.bindingsReadBy(node, state.graph);
	return read.length === 0 || (only ? read.every(t => t === formal) : read.includes(formal)) ? formal : undefined;
}

/** The formals of `definition` by name, for {@link writtenFormal}. */
function formalsByName(definition: DataflowGraphVertexFunctionDefinition, state: RoleState): Map<BrandedIdentifier, NodeId> {
	const byName = new Map<BrandedIdentifier, NodeId>();
	for(const formal of Object.keys(definition.params)) {
		const name = NodeId.recoverBareName(NodeId.normalize(formal), state.graph.idMap);
		if(name !== undefined) {
			byName.set(name, NodeId.normalize(formal));
		}
	}
	return byName;
}

/** The arguments of a call carrying any of `props`, as the nodes they are. */
function argumentsWith(vertex: DataflowGraphVertexFunctionCall, state: RoleState, props: ArgProps): NodeId[] {
	return rolesOfCall(vertex, state).filter(([had]) => (had & props) !== 0).map(([, argument]) => argument);
}

/** What the call states about each of its arguments, paired with the node the argument is (`...` bound by R's own matching). */
function rolesOfCall(vertex: DataflowGraphVertexFunctionCall, state: RoleState): ArgumentProps {
	const known = state.args.get(vertex.id);
	if(known !== undefined) {
		return known;
	}
	const found = matchArgumentProps(vertex, state);
	state.args.set(vertex.id, found);
	return found;
}

/** @see {@link rolesOfCall}, which answers from what this worked out once per call. */
function matchArgumentProps(vertex: DataflowGraphVertexFunctionCall, state: RoleState): ArgumentProps {
	const sig: FnSig | undefined = state.info(vertex.name)?.sig;
	if(sig === undefined) {
		return [];
	}
	const bound = FunctionSemantics.call.match.toSpec(vertex.args, Object.fromEntries(sig.map(([formal]) => [formal, formal])));
	/* a named argument is bound by the node naming it, while what the call was handed is the value below it */
	const values = new Map(vertex.args.filter(FunctionArgument.isNamed).map(a => [a.nodeId, a.valueId]));
	const found: [ArgProps, NodeId][] = [];
	for(const [formal, props] of sig) {
		if(props === 0) {
			continue;
		}
		const given = bound.get(formal) ?? [];
		for(const [i, argument] of given.entries()) {
			/* an alias on `...` is only the last argument */
			const had = formal === '...' && i < given.length - 1 ? props & ~ArgProp.Alias : props;
			found.push([had, values.get(argument) ?? argument]);
		}
	}
	return found;
}
