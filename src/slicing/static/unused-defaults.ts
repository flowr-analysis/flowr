import type { NodeToSlice } from './slicer-types';
import { type DataflowGraph, FunctionArgument, type ReadonlyOutgoingEdges } from '../../dataflow/graph/graph';
import { DfgVertex, type DataflowGraphVertexFunctionCall, type DataflowGraphVertexFunctionDefinition, type DataflowGraphVertexInfo } from '../../dataflow/graph/vertex';
import { EdgeType } from '../../dataflow/graph/edge';
import { Dataflow } from '../../dataflow/graph/df-helper';
import { FunctionSemantics } from '../../dataflow/fn/function-semantics';
import { type BrandedIdentifier, Identifier } from '../../dataflow/environments/identifier';
import type { NodeId } from '../../r-bridge/lang-4.x/ast/model/processing/node-id';
import type { AstIdMap, ParentInformation } from '../../r-bridge/lang-4.x/ast/model/processing/decorate';
import { RNode } from '../../r-bridge/lang-4.x/ast/model/model';
import { RParameter } from '../../r-bridge/lang-4.x/ast/model/nodes/r-parameter';
import { RFunctionDefinition } from '../../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';
import { RSymbol } from '../../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import type { ReadOnlyFlowrAnalyzerContext } from '../../project/context/flowr-analyzer-context';
import { ArgProp, CallProp, SemanticCallTag } from '../../dataflow/environments/built-in-props';
import { DotsParameterName } from '../../util/arg-matching';
import { isNotUndefined } from '../../util/assert';
import { ReachSummaries } from '../../util/fixpoint';
import { Monoid } from '../../util/monoid';
import { getOrSet } from '../../util/collections/defaultmap';

const NoDefaults: ReadonlyMap<NodeId, NodeId> = new Map();

/**
 * The defaults of parameters a backward slice does not need, as every call it holds of their function gives the argument:
 * with `f <- function(x = y) x`, `f(3)` never evaluates `y`. A default counts as unused until {@link UnusedDefaults#release}
 * finds a call that may evaluate it, the nodes which met it before are to be visited again then.
 */
export class UnusedDefaults {
	private readonly graph:    DataflowGraph;
	private readonly idMap:    AstIdMap;
	private readonly ctx:      ReadOnlyFlowrAnalyzerContext;
	/** the functions the slice starts in, whose calls it does not know */
	private readonly opened:   ReadonlySet<NodeId>;
	private readonly callers:  Map<NodeId, Set<NodeId | undefined>> = new Map();
	private readonly parts:    Map<NodeId, ReadonlyMap<NodeId, NodeId>> = new Map();
	private readonly bound:    Map<NodeId, readonly (readonly [part: NodeId, definition: NodeId])[]> = new Map();
	private readonly unnamed:  Map<NodeId, readonly NodeId[]> = new Map();
	private readonly used:     Set<NodeId> = new Set();
	/** whether a function or one it calls works with the code of functions */
	private readonly reflects: ReachSummaries<NodeId, boolean>;
	private readonly waiting:  Map<NodeId, Set<NodeToSlice>> = new Map();

	constructor(graph: DataflowGraph, idMap: AstIdMap, ctx: ReadOnlyFlowrAnalyzerContext, opened: ReadonlySet<NodeId>) {
		this.ctx = ctx;
		this.graph = graph;
		this.idMap = idMap;
		this.opened = opened;
		this.reflects = new ReachSummaries(
			fn => this.callsOf(fn).flatMap(([call]) => Dataflow.calleeIdsOf(graph, call)),
			fn => this.callsOf(fn).some(([, vertex]) => this.worksWithCode(vertex)),
			Monoid.any
		);
	}

	/** The slice runs the function `fn` by `call`, `undefined` if the arguments are not those of a call. */
	public enter(fn: NodeId, call: NodeId | undefined): void {
		getOrSet(this.callers, fn, () => new Set<NodeId | undefined>()).add(call);
	}

	/**
	 * The defaults of `fn` its body may evaluate without naming their parameters: by the values in its frame (`as.list(environment())`),
	 * which are only there for the arguments a call omits, or by evaluating what it takes from the code of a function (`eval(formals(f)$x)`).
	 */
	public evaluatedUnnamed(fn: NodeId, current: NodeToSlice): readonly NodeId[] {
		return getOrSet(this.unnamed, fn, () => {
			const definition = this.idMap.get(fn);
			const calls = RFunctionDefinition.is(definition) && definition.parameters.some(RParameter.isWithDefault) ? this.callsOf(fn) : [];
			const infos = calls.map(([, { name }]) => this.ctx.env.builtInFunctionOf(name)?.config);
			const evaluates = infos.some(i => ((i?.frame ?? 0) & ArgProp.Value) !== 0) || (infos.some(i => i?.tags?.includes(SemanticCallTag.Eval)) && this.reflects.of(fn));
			return evaluates ? (definition as RFunctionDefinition<ParentInformation>).parameters.filter(RParameter.isWithDefault).map(p => p.defaultValue.info.id) : [];
		}).filter(id => !this.holds(fn, id, current));
	}

	/** Whether the node `id` is part of a default of `fn` that is unused so far, `current` then waits for it. */
	public holds(fn: NodeId, id: NodeId, current: NodeToSlice): boolean {
		const parameter = this.partsOf(fn).get(id);
		if(parameter === undefined || this.used.has(parameter)) {
			return false;
		}
		getOrSet(this.waiting, parameter, () => new Set<NodeToSlice>()).add(current);
		return true;
	}

	/** The edges of `current` only there for unused defaults: from a parameter to its default, and from a call to what the defaults of its function read. */
	public edgesToHold(current: NodeToSlice, vertex: DataflowGraphVertexInfo, edges: ReadonlyOutgoingEdges): ReadonlyMap<NodeId, EdgeType> {
		const held = new Map<NodeId, EdgeType>();
		if(DfgVertex.isVariableDefinition(vertex)) {
			const fn = FunctionSemantics.call.sites.parameterAt(current.id, this.graph)?.[0].info.id;
			for(const target of fn === undefined ? [] : edges.keys()) {
				if(this.partsOf(fn as NodeId).get(target) === current.id && this.holds(fn as NodeId, target, current)) {
					held.set(target, EdgeType.DefinedBy);
				}
			}
		} else if(DfgVertex.isFunctionCall(vertex)) {
			const callees = Dataflow.calleeIdsOf(this.graph, current.id);
			for(const fn of callees) {
				for(const [part, target] of this.boundByCallsOf(fn)) {
					if(edges.has(target) && this.holds(fn, part, current)) {
						held.set(target, EdgeType.DefinesOnCall);
					}
				}
			}
			/* the call binds it for every other read as well, which may be in a function called further down */
			for(const target of held.keys()) {
				if(Dataflow.sourcesOf(this.graph, target, EdgeType.DefinedByOnCall).some(read => !callees.some(fn => this.holds(fn, read, current)))) {
					held.delete(target);
				}
			}
		}
		return held;
	}

	/** Marks the defaults the calls known by now may evaluate as used and returns the nodes that waited for them. */
	public release(): NodeToSlice[] {
		const released: NodeToSlice[] = [];
		for(const [parameter, nodes] of this.waiting) {
			if(!this.isGiven(parameter)) {
				this.used.add(parameter);
				this.waiting.delete(parameter);
				nodes.forEach(n => released.push(n));
			}
		}
		return released;
	}

	/** Whether all calls of the function known by now give an argument for the `parameter`, `false` if there are none. */
	private isGiven(parameter: NodeId): boolean {
		const [definition, at] = FunctionSemantics.call.sites.parameterAt(parameter, this.graph) ?? [];
		if(definition === undefined || at === undefined || this.opened.has(definition.info.id)) {
			return false;
		}
		const callers = this.callers.get(definition.info.id);
		const formals = FunctionSemantics.call.sites.formals(definition).filter(isNotUndefined);
		return callers !== undefined && callers.values().every(call => call !== undefined && this.gives(call, formals, formals[at]));
	}

	/** Whether the `call` certainly hands a value to the formal `name`. */
	private gives(call: NodeId, formals: readonly BrandedIdentifier[], name: BrandedIdentifier): boolean {
		const vertex = this.graph.getVertex(call);
		if(!FunctionSemantics.call.sites.handsOwnArguments(vertex)) {
			return false;
		}
		const bound = FunctionSemantics.call.match.toSpec(vertex.args, Object.fromEntries(formals.map(f => [f, f]))).get(name);
		const given = vertex.args.find(a => FunctionArgument.getId(a) === bound?.[0]);
		if(bound === undefined || given === undefined || FunctionArgument.getReference(given) === undefined) {
			return false;
		}
		/* dots may stand for any number of arguments, only one named as the formal binds no matter what they are */
		return FunctionArgument.hasName(given, name) || !vertex.args.some(a => this.isDots(FunctionArgument.getReference(a)));
	}

	private isDots(arg: NodeId | undefined): boolean {
		const node = arg === undefined ? undefined : this.idMap.get(arg);
		return RSymbol.is(node) && node.content === DotsParameterName;
	}

	/** Whether the function may evaluate its defaults by looking them up: `match.arg(x)` does, and so may any function it calls that works with `formals` or `sys.function`. */
	private looksUpDefaults(fn: DataflowGraphVertexFunctionDefinition): boolean {
		return this.reflects.of(fn.id) || Dataflow.callsIn(fn, this.graph).some(([, { name }]) =>
			this.ctx.env.builtInFunctionOf(name)?.config?.guards?.[Identifier.getName(name)]?.check?.choicesFromDefault === true);
	}

	private callsOf(fn: NodeId): [NodeId, DataflowGraphVertexFunctionCall][] {
		const vertex = this.graph.getVertex(fn);
		return DfgVertex.isFunctionDefinition(vertex) ? Dataflow.callsIn(vertex, this.graph).toArray() : [];
	}

	/** Whether the call works with the code of a function, instead of capturing code it is handed, as `quote` does. */
	private worksWithCode({ name }: DataflowGraphVertexFunctionCall): boolean {
		const info = this.ctx.env.builtInFunctionOf(name)?.config;
		return ((info?.props ?? 0) & CallProp.Lang) !== 0 && info?.sig?.some(([, props]) => (props & ArgProp.Nse) !== 0) !== true;
	}

	/** The nodes of the defaults of `fn`, each with a definition the calls of `fn` bind it to. */
	private boundByCallsOf(fn: NodeId): readonly (readonly [part: NodeId, definition: NodeId])[] {
		return getOrSet(this.bound, fn, () => this.partsOf(fn).keys().flatMap(part =>
			Dataflow.targetsOf(this.graph, part, EdgeType.DefinedByOnCall).map(target => [part, target] as const)).toArray());
	}

	/** Every node of the defaults of `fn` with the parameter it is for, none if the function looks at its own defaults. */
	private partsOf(fn: NodeId): ReadonlyMap<NodeId, NodeId> {
		return getOrSet(this.parts, fn, () => {
			const definition = this.idMap.get(fn);
			const vertex = this.graph.getVertex(fn);
			const defaults = RFunctionDefinition.is(definition) ? definition.parameters.filter(RParameter.isWithDefault) : [];
			if(defaults.length === 0 || !DfgVertex.isFunctionDefinition(vertex)
				|| this.looksUpDefaults(vertex)) {
				return NoDefaults;
			}
			const parts = new Map<NodeId, NodeId>();
			for(const { defaultValue, name } of defaults) {
				RNode.collectAllIds(defaultValue).forEach(id => parts.set(id, name.info.id));
			}
			return parts;
		});
	}
}
