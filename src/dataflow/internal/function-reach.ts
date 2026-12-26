import { NodeId } from '../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { RString } from '../../r-bridge/lang-4.x/ast/model/nodes/r-string';
import type { DataflowGraph } from '../graph/graph';
import { DfEdge, EdgeType } from '../graph/edge';
import { DfgVertex } from '../graph/vertex';
import { BuiltInProcName } from '../environments/built-in-proc-name';
import { functionsNamedWhereWritten } from './linker';
import { DefaultMap } from '../../util/collections/defaultmap';

const ValueSteps = EdgeType.Reads | EdgeType.DefinedBy | EdgeType.DefinedByOnCall;

/**
 * Whether the walk for the function definitions reads evaluate to may go from `from` over an edge to `target`.
 * This has to allow every step `linkedStepsFrom` in the linker takes, more only cost time.
 */
function mayStep(graph: DataflowGraph, from: NodeId, edge: DfEdge, target: NodeId): boolean {
	const vertex = graph.getVertex(from);
	if(DfEdge.includesType(edge, EdgeType.Returns)
		|| (DfEdge.includesType(edge, EdgeType.Argument) && DfgVertex.hasAnyOrigin(vertex, [BuiltInProcName.List, BuiltInProcName.Vector]))
		|| (DfEdge.includesType(edge, EdgeType.Reads) && DfgVertex.hasOrigin(vertex, BuiltInProcName.Access) && DfgVertex.hasOrigin(graph.getVertex(target), BuiltInProcName.List))) {
		return true;
	}
	const mayHold = DfgVertex.isFunctionCall(vertex)
		? DfEdge.includesType(edge, EdgeType.Reads) && DfEdge.doesNotIncludeType(edge, EdgeType.Calls) && graph.getVertex(target)?.subflow !== undefined
		: DfEdge.includesType(edge, ValueSteps);
	/* what hands something back holds nothing else */
	const handedBack = DfgVertex.hasOrigin(vertex, BuiltInProcName.Vector) ? EdgeType.Returns | EdgeType.Argument : EdgeType.Returns;
	return mayHold && !graph.edgesFrom(from).values().some(e => DfEdge.includesType(e, handedBack));
}

/**
 * The vertices of a growing graph which may evaluate to a function it defines. Instead of walking from every vertex asked about, it goes
 * back from the functions once and keeps up with what the graph gains, so all questions together look at each edge about once.
 * What an edge the graph loses led to may still count.
 */
export class FunctionReach {
	private readonly graph:   DataflowGraph;
	private readonly reaching = new Set<NodeId>();
	/** what the graph gained or changed since the last question */
	private readonly changed: Set<NodeId>;
	/** the names of the definitions that are {@link reaching} a function, as a string may name one */
	private readonly names = new Set<string>();
	private readonly stringsByContent = new DefaultMap<string, NodeId[]>(() => []);
	/** the strings which name a definition where they are written, by the definition */
	private readonly stringsNaming = new DefaultMap<NodeId, NodeId[]>(() => []);

	constructor(graph: DataflowGraph) {
		this.graph = graph;
		this.changed = new Set(graph.vertices(true).map(([id]) => id));
		graph.trackChanges(this.changed);
	}

	/** Whether any of `ids` may evaluate to a function the graph defines. */
	public hasAny(ids: ReadonlySet<NodeId>): boolean {
		for(const id of this.changed) {
			this.changed.delete(id);
			if(!this.reaching.has(id)) {
				this.enterAll(this.reaches(id) ? [id] : []);
			} else if(DfgVertex.hasOrigin(this.graph.getVertex(id), BuiltInProcName.List)) {
				/* it may have become a list only now, which an access reading it steps to */
				this.reaching.delete(id);
				this.enterAll([id]);
			} else {
				/* what was a use may have become a definition */
				this.enterAll(this.namedAfter(id));
			}
		}
		return !this.reaching.isDisjointFrom(ids);
	}

	/** Stops keeping up with the graph, which may live on. */
	public release(): void {
		this.graph.trackChanges(undefined);
	}

	private reaches(id: NodeId): boolean {
		const vertex = this.graph.getVertex(id);
		/* a function of a package has a vertex as well */
		if(NodeId.isBuiltIn(id) || vertex?.subflow !== undefined) {
			return !NodeId.isBuiltIn(id);
		}
		const node = this.graph.idMap?.get(id);
		if(DfgVertex.isValue(vertex) && RString.is(node)) {
			this.stringsByContent.get(node.content.str).push(id);
			const named = functionsNamedWhereWritten(this.graph, node) ?? [];
			named.forEach(def => this.stringsNaming.get(def).push(id));
			return this.names.has(node.content.str) || named.some(def => this.reaching.has(def));
		}
		return this.graph.edgesFrom(id).entries().some(([target, edge]) => this.reaching.has(target) && mayStep(this.graph, id, edge, target));
	}

	/** The strings naming the vertex, which is new among those {@link reaching} a function, if it is a definition of a name that is new, too. */
	private namedAfter(id: NodeId): readonly NodeId[] {
		const name = DfgVertex.isVariableDefinition(this.graph.getVertex(id)) ? NodeId.recoverBareName(id, this.graph.idMap) : undefined;
		if(name === undefined || this.names.has(name)) {
			return [];
		}
		this.names.add(name);
		return this.stringsByContent.get(name);
	}

	private enterAll(ids: readonly NodeId[]): void {
		const entered = [...ids];
		while(entered.length > 0) {
			const at = entered.pop() as NodeId;
			if(this.reaching.has(at)) {
				continue;
			}
			this.reaching.add(at);
			this.namedAfter(at).concat(this.stringsNaming.get(at)).forEach(string => entered.push(string));
			for(const [from, edge] of this.graph.edgesTo(at)) {
				if(!this.reaching.has(from) && mayStep(this.graph, from, edge, at)) {
					entered.push(from);
				}
			}
		}
	}
}
