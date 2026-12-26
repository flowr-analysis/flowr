import { CfgVertex, NoNeighbors, type ControlFlowGraph } from './control-flow-graph';
import type { NodeId } from '../r-bridge/lang-4.x/ast/model/processing/node-id';
import { isNotUndefined } from '../util/assert';

/** A set of small numbers with one bit each, not to be changed once it is shared. */
type BitSet = Uint32Array;

const BitsPerWord = 32;

function addBit(this: void, set: BitSet, bit: number): void {
	set[Math.floor(bit / BitsPerWord)] |= 1 << (bit % BitsPerWord);
}

function hasBit(this: void, set: BitSet | undefined, bit: number): boolean {
	return set !== undefined && (set[Math.floor(bit / BitsPerWord)] & (1 << (bit % BitsPerWord))) !== 0;
}

/** Whether the control flow leads from a source to another node, `undefined` if it is none of the sources asked for, see {@link reachabilityFrom}. */
export type Reaches = (source: NodeId, target: NodeId) => boolean | undefined;

/** Everything {@link visitCfgInOrder} goes on with from a node. */
function nextOf(this: void, graph: ControlFlowGraph, node: NodeId, hasBlocks: boolean): NodeId[] {
	const next = [...graph.childrenOf(node) ?? NoNeighbors, ...graph.successors(node)];
	const vertex = hasBlocks ? graph.getVertex(node) : undefined;
	return CfgVertex.isBlock(vertex) ? next.concat(CfgVertex.getBasicBlockElements(vertex).map(CfgVertex.getId)) : next;
}

function holdsAll(this: void, set: BitSet, of: BitSet): boolean {
	return set.every((word, i) => (of[i] & ~word) === 0);
}

/** What is in either set, which is one of the two if it holds the other already. */
function union(this: void, a: BitSet, b: BitSet): BitSet {
	if(holdsAll(a, b)) {
		return a;
	}
	return holdsAll(b, a) ? b : a.map((word, i) => word | b[i]);
}

/** A node on the path of the walk in {@link componentsOf}, and which of its successors were visited. */
interface VisitedNode {
	readonly node:       NodeId
	readonly index:      number
	readonly successors: readonly NodeId[]
	visitedSuccessors:   number
}

/** The nodes the control flow leads to from the sources, those of one loop together, each group in front of all that lead to it (Tarjan's algorithm). */
function componentsOf(this: void, sources: Iterable<NodeId>, successorsOf: (node: NodeId) => readonly NodeId[]): NodeId[][] {
	const components: NodeId[][] = [];
	/* the lowest index of a node in the same loop found so far */
	const lowLinks = new Map<NodeId, number>();
	const open: NodeId[] = [];
	const done = new Set<NodeId>();
	const path: VisitedNode[] = [];
	const enter = (node: NodeId) => {
		path.push({ node, index: lowLinks.size, successors: successorsOf(node), visitedSuccessors: 0 });
		open.push(node);
		lowLinks.set(node, lowLinks.size);
	};
	const lower = (node: NodeId, to: number) => lowLinks.set(node, Math.min(lowLinks.get(node) ?? to, to));
	for(const source of sources) {
		if(!lowLinks.has(source)) {
			enter(source);
		}
		while(path.length > 0) {
			const current = path[path.length - 1];
			if(current.visitedSuccessors < current.successors.length) {
				const successor = current.successors[current.visitedSuccessors++];
				const lowLink = lowLinks.get(successor);
				if(lowLink === undefined) {
					enter(successor);
				} else if(!done.has(successor)) {
					lower(current.node, lowLink);
				}
				continue;
			}
			path.pop();
			const lowLink = lowLinks.get(current.node) as number;
			if(lowLink === current.index) {
				const component = open.splice(open.lastIndexOf(current.node));
				component.forEach(node => done.add(node));
				components.push(component);
			} else {
				lower(path[path.length - 1].node, lowLink);
			}
		}
	}
	return components;
}

/**
 * Tells for each of the `sources` which nodes {@link visitCfgInOrder} reaches from it, the source included, with one walk for all of them.
 * Prefer this to a walk per source if there are many: it keeps a bit per source, and only where the control flow joins or passes one of them.
 */
export function reachabilityFrom(graph: ControlFlowGraph, sources: Iterable<NodeId>): Reaches {
	const hasBlocks = graph.mayHaveBasicBlocks();
	const successorsOf = (node: NodeId) => nextOf(graph, node, hasBlocks);
	const bitOf = new Map([...sources].map((source, i) => [source, i]));
	const reachedBy = new Map<NodeId, BitSet>();
	const none: BitSet = new Uint32Array(Math.ceil(bitOf.size / BitsPerWord));
	for(const component of componentsOf(bitOf.keys(), successorsOf).reverse()) {
		let reaching = component.reduce((all, node) => union(all, reachedBy.get(node) ?? none), none);
		const ownBits = component.map(node => bitOf.get(node)).filter(isNotUndefined);
		if(ownBits.length > 0) {
			reaching = reaching.slice();
			ownBits.forEach(bit => addBit(reaching, bit));
		}
		component.forEach(node => reachedBy.set(node, reaching));
		for(const successor of component.flatMap(successorsOf)) {
			reachedBy.set(successor, union(reachedBy.get(successor) ?? none, reaching));
		}
	}
	return (source, target) => {
		const bit = bitOf.get(source);
		return bit === undefined ? undefined : hasBit(reachedBy.get(target), bit);
	};
}
