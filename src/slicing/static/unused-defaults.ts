import type { NodeToSlice } from './slicer-types';
import { type DataflowGraph, FunctionArgument } from '../../dataflow/graph/graph';
import { DfgVertex, type DataflowGraphVertexFunctionCall, type DataflowGraphVertexInfo } from '../../dataflow/graph/vertex';
import { EdgeType } from '../../dataflow/graph/edge';
import { Dataflow } from '../../dataflow/graph/df-helper';
import { FunctionSemantics } from '../../dataflow/fn/function-semantics';
import { type BrandedIdentifier, Identifier } from '../../dataflow/environments/identifier';
import type { NodeId } from '../../r-bridge/lang-4.x/ast/model/processing/node-id';
import type { AstIdMap } from '../../r-bridge/lang-4.x/ast/model/processing/decorate';
import { RNode } from '../../r-bridge/lang-4.x/ast/model/model';
import { RoleInParent } from '../../r-bridge/lang-4.x/ast/model/processing/role';
import { RParameter } from '../../r-bridge/lang-4.x/ast/model/nodes/r-parameter';
import { RFunctionDefinition } from '../../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';
import { RSymbol } from '../../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import type { ReadOnlyFlowrAnalyzerContext } from '../../project/context/flowr-analyzer-context';
import { ArgProp, CallProp } from '../../dataflow/environments/built-in-props';
import { BuiltInProcName } from '../../dataflow/environments/built-in-proc-name';
import { DotsParameterName } from '../../util/arg-matching';
import { isNotUndefined } from '../../util/assert';
import { ReachSummaries } from '../../util/fixpoint';
import { Monoid } from '../../util/monoid';
import { DefaultMap, getOrSet } from '../../util/collections/defaultmap';
import { Record } from '../../util/record';

const NoNodes: ReadonlySet<NodeId> = new Set();
const NoEdges: ReadonlyMap<NodeId, EdgeType> = new Map();

/** A default with the parameter it is for and all nodes it consists of. */
interface ParameterDefault {
	readonly parameter: NodeId
	readonly name:      BrandedIdentifier
	readonly value:     NodeId
	readonly parts:     ReadonlySet<NodeId>
}

const Defaults = Symbol('defaults calls evaluate');

/** The defaults of parameters and what each call needs of them, which no slice changes, so all slices share it until the graph changes. */
class CallDefaults {
	private readonly graph:   DataflowGraph;
	private readonly idMap:   AstIdMap;
	private readonly ctx:     ReadOnlyFlowrAnalyzerContext;
	/** per function its defaults, none if it may evaluate them without reading their parameter */
	public readonly defaults: DefaultMap<NodeId, readonly ParameterDefault[]> = new DefaultMap(fn => this.defaultsOf(fn));
	/** per function the defaults it may evaluate without reading their parameter, which no edge leads to */
	public readonly lookedUp:  DefaultMap<NodeId, readonly NodeId[]> = new DefaultMap(fn => {
		const defaults = this.withDefault(fn);
		return defaults.length > 0 && this.looksUpDefaults(fn) ? defaults.map(p => p.defaultValue.info.id) : [];
	});
	/** per call the edges only there for what the defaults it never evaluates read */
	public readonly unusedOf:  DefaultMap<NodeId, ReadonlyMap<NodeId, EdgeType>> = new DefaultMap(call => this.unusedEdgesOfCall(call));
	private readonly given:    DefaultMap<NodeId, Map<NodeId, ReadonlySet<NodeId>>> = new DefaultMap(() => new Map<NodeId, ReadonlySet<NodeId>>());
	/** whether a function or one it calls works with the code of functions */
	private readonly reflects: ReachSummaries<NodeId, boolean>;

	constructor(graph: DataflowGraph, idMap: AstIdMap, ctx: ReadOnlyFlowrAnalyzerContext) {
		this.graph = graph;
		this.idMap = idMap;
		this.ctx = ctx;
		this.reflects = new ReachSummaries(
			fn => this.callsOf(fn).flatMap(([call]) => Dataflow.calleeIdsOf(graph, call)),
			fn => this.callsOf(fn).some(([, vertex]) => this.worksWithCode(vertex)),
			Monoid.any
		);
	}

	private unusedEdgesOfCall(call: NodeId): ReadonlyMap<NodeId, EdgeType> {
		const given = Dataflow.calleeIdsOf(this.graph, call).map(fn => this.givenBy(call, fn)).filter(g => g.size > 0);
		if(given.length === 0) {
			return NoEdges;
		}
		const unused = new Map<NodeId, EdgeType>();
		for(const part of given.values().flatMap(g => g.values())) {
			for(const target of Dataflow.targetsOf(this.graph, part, EdgeType.DefinedByOnCall)) {
				/* the call binds it for every other read as well, which may be in a function called further down */
				if(!unused.has(target) && Dataflow.sourcesOf(this.graph, target, EdgeType.DefinedByOnCall).every(read => given.some(g => g.has(read)))) {
					unused.set(target, EdgeType.DefinesOnCall);
				}
			}
		}
		return unused;
	}

	/** The nodes of the defaults of `fn` that `call` never evaluates, as it certainly gives the argument. */
	public givenBy(call: NodeId, fn: NodeId): ReadonlySet<NodeId> {
		const defaults = this.defaults.get(fn);
		return defaults.length === 0 ? NoNodes : getOrSet(this.given.get(call), fn, () => {
			const vertex = this.graph.getVertex(call);
			const definition = this.idMap.get(fn);
			if(!FunctionSemantics.call.sites.handsOwnArguments(vertex) || !RFunctionDefinition.is(definition)) {
				return NoNodes;
			}
			const formals = FunctionSemantics.call.sites.formals(definition).filter(isNotUndefined);
			const bound = FunctionSemantics.call.match.toSpec(vertex.args, Object.fromEntries(formals.map(f => [f, f])));
			/* dots may stand for any number of arguments, only one named as the formal binds no matter what they are */
			const dots = vertex.args.some(a => this.standsForMany(call, FunctionArgument.getReference(a)));
			return new Set(defaults.values().filter(({ name }) => {
				const given = vertex.args.find(a => FunctionArgument.getId(a) === bound.get(name)?.[0]);
				return given !== undefined && FunctionArgument.getReference(given) !== undefined && (!dots || FunctionArgument.hasName(given, name));
			}).flatMap(d => d.parts.values()));
		});
	}

	/** Whether the argument is `...`, or the list `do.call(f, l)` hands on without telling what it holds. */
	private standsForMany(call: NodeId, arg: NodeId | undefined): boolean {
		const node = arg === undefined ? undefined : this.idMap.get(arg);
		return RSymbol.is(node) && node.content === DotsParameterName || arg !== undefined && Dataflow.sourcesOf(this.graph, call, EdgeType.Returns).some(by => {
			const applying = this.graph.getVertex(by);
			return DfgVertex.isFunctionCall(applying) && DfgVertex.hasOrigin(applying, BuiltInProcName.Apply)
				&& applying.args.some(a => FunctionArgument.isNotEmpty(a) && ((FunctionArgument.getReference(a) === arg || Dataflow.hasEdge(this.graph, a.nodeId, arg, EdgeType.Reads))));
		});
	}

	/** The defaults of `fn`, none if it may evaluate them without reading their parameter. */
	private defaultsOf(fn: NodeId): readonly ParameterDefault[] {
		return this.lookedUp.get(fn).length > 0 ? [] : this.withDefault(fn).map(({ name, defaultValue }) =>
			({ parameter: name.info.id, name: Identifier.getName(name.content), value: defaultValue.info.id, parts: RNode.collectAllIds(defaultValue) }));
	}

	private withDefault(fn: NodeId) {
		const definition = this.idMap.get(fn);
		return RFunctionDefinition.is(definition) ? definition.parameters.filter(RParameter.isWithDefault) : [];
	}

	/** Whether the function may look its defaults up: `match.arg(x)` does, `as.list(environment())` holds them, and any function it calls may work with `formals` or `sys.function`. */
	private looksUpDefaults(fn: NodeId): boolean {
		return this.reflects.of(fn) || this.callsOf(fn).some(([, { name }]) => {
			const info = this.ctx.env.builtInFunctionOf(name)?.config;
			return ((info?.frame ?? 0) & ArgProp.Value) !== 0 || Record.get(info?.guards, Identifier.getName(name))?.check?.choicesFromDefault === true;
		});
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
}

/**
 * The defaults of parameters a backward slice does not need: with `f <- function(x = y) x`, the call `f(3)` never evaluates `y`.
 * Each call skips what only the defaults of the arguments it gives need, and a parameter waits for its default until a call omits it.
 */
export class UnusedDefaults {
	private readonly graph:   DataflowGraph;
	/** what no slice changes */
	private readonly calls:   CallDefaults;
	/** the functions the slice runs by calls it knows, and the parameters one of these calls omits */
	private readonly entered: Set<NodeId>;
	private readonly omitted: Set<NodeId>;
	private readonly waiting: Map<NodeId, { readonly fn: NodeId, readonly node: NodeToSlice }>;

	private constructor(graph: DataflowGraph, calls: CallDefaults, from?: UnusedDefaults) {
		this.graph = graph;
		this.calls = calls;
		this.entered = new Set(from?.entered);
		this.omitted = new Set(from?.omitted);
		this.waiting = new Map(from?.waiting);
	}

	/** For a slice that has not met any call yet. */
	public static of(graph: DataflowGraph, idMap: AstIdMap, ctx: ReadOnlyFlowrAnalyzerContext): UnusedDefaults {
		return new UnusedDefaults(graph, graph.derivedUntilChanged(Defaults, () => new CallDefaults(graph, idMap, ctx)));
	}

	/** For a slice going on from here. */
	public fork(): UnusedDefaults {
		return new UnusedDefaults(this.graph, this.calls, this);
	}

	/** Whether the node is part of the default of a parameter. */
	public static isWithinDefault(id: NodeId, idMap: AstIdMap): boolean {
		return RNode.findEnclosing(id, idMap, n => n.info.role === RoleInParent.ParameterDefaultValue) !== undefined;
	}

	/** The slice runs the function `fn` by `call` (`undefined` if flowR does not see with which arguments); returns the nodes of the defaults this never evaluates. */
	public enter(fn: NodeId, call: NodeId | undefined): ReadonlySet<NodeId> {
		const given = call === undefined ? NoNodes : this.calls.givenBy(call, fn);
		this.entered.add(fn);
		for(const { parameter, value } of this.calls.defaults.get(fn)) {
			if(!given.has(value)) {
				this.omitted.add(parameter);
			}
		}
		return given;
	}

	/** The defaults `fn` may evaluate without reading their parameter, which no edge leads to. */
	public lookedUpBy(fn: NodeId): readonly NodeId[] {
		return this.calls.lookedUp.get(fn);
	}

	/** The edges of `current` only there for defaults the slice does not need (so far): from a parameter to its default, and from a call to what the defaults it never evaluates read. */
	public unusedEdges(current: NodeToSlice, vertex: DataflowGraphVertexInfo): ReadonlyMap<NodeId, EdgeType> {
		if(DfgVertex.isFunctionCall(vertex)) {
			return this.calls.unusedOf.get(current.id);
		} else if(this.omitted.has(current.id)) {
			return NoEdges;
		}
		const fn = DfgVertex.isVariableDefinition(vertex) ? FunctionSemantics.call.sites.parameterAt(current.id, this.graph)?.[0].info.id : undefined;
		const own = fn === undefined ? undefined : this.calls.defaults.get(fn).find(d => d.parameter === current.id);
		if(fn === undefined || own === undefined) {
			return NoEdges;
		}
		this.waiting.set(current.id, { fn, node: current });
		return new Map([[own.value, EdgeType.DefinedBy]]);
	}

	/** To be asked once the slice knows no further calls: the parameters to visit again, as a call omits them or none of their function is known. */
	public release(): NodeToSlice[] {
		const released: NodeToSlice[] = [];
		for(const [parameter, { fn, node }] of this.waiting) {
			if(this.omitted.has(parameter) || !this.entered.has(fn)) {
				this.omitted.add(parameter);
				this.waiting.delete(parameter);
				released.push(node);
			}
		}
		return released;
	}
}
