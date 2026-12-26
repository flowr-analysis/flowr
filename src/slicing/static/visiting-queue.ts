import { type Fingerprint, fingerprint } from './fingerprint';
import type { NodeToSlice, SliceResult } from './slicer-types';
import type { REnvironmentInformation } from '../../dataflow/environments/environment';
import type { DataflowGraph } from '../../dataflow/graph/graph';
import { NodeId } from '../../r-bridge/lang-4.x/ast/model/processing/node-id';
import type { ReadOnlyFlowrAnalyzerGasContext } from '../../project/context/flowr-analyzer-gas-context';
import { GasFeatureKey, GasLevel, GasWikiRef } from '../../gas';
import { slicerLogger } from '../slicer-logger';
import { getOrSet } from '../../util/collections/defaultmap';

const enum SeenAs {
	Normal     = 1,
	SideEffect = 2,
	Control    = 4
}

/** How often a node was added, and as what per environment. */
interface SeenNode {
	added:         number
	readonly seen: Map<Fingerprint, number>
}

export class VisitingQueue {
	private readonly threshold:     number;
	private timesHitThreshold:      number                   = 0;
	private readonly seen:          Map<NodeId, SeenNode>    = new Map();
	private readonly seenByCache:   Set<NodeId>              = new Set();
	private readonly queue:         NodeToSlice[] = [];
	private readonly cache?:        Map<Fingerprint, Set<NodeId>> = new Map();
	// the set of potential additions holds nodes which may be added if a second edge deems them relevant (e.g., found with the `defined-by-on-call` edge)
	// additionally it holds which node id added the addition so we can separate their inclusion on the structure
	public potentialAdditions:      Map<NodeId, [NodeId, NodeToSlice]> = new Map();
	private readonly graph?:        Pick<DataflowGraph, 'hasVertex' | 'isRoot'>;
	private readonly global?:       readonly [REnvironmentInformation, Fingerprint];
	private readonly gas?:          ReadOnlyFlowrAnalyzerGasContext;
	private stoppedEarly            = false;
	/** how many nodes pass between two gas checks, see {@link ReadOnlyFlowrAnalyzerGasContext#checkEvery} */
	private readonly gasCheckEvery: number;
	private untilGasCheck           = 0;
	/** entries dequeued, see {@link SliceProgress} */
	private visited                 = 0;

	constructor(threshold: number, cache?: Map<Fingerprint, Set<NodeId>>, graph?: Pick<DataflowGraph, 'hasVertex' | 'isRoot'>, gas?: ReadOnlyFlowrAnalyzerGasContext, global?: readonly [REnvironmentInformation, Fingerprint]) {
		this.threshold = threshold;
		this.cache     = cache;
		this.graph = graph;
		this.global = global;
		this.gas = gas;
		this.gasCheckEvery = gas?.checkEvery() ?? 0;
	}

	/**
	 * Adds a node to the queue if it has not been seen before.
	 * @param env                - the environment the node is traversed in
	 * @param envFingerprint     - the fingerprint of the environment
	 * @param onlyForSideEffects - whether the node is only used for its side effects
	 * @param onlyForControl     - whether the node is only used for what it decides
	 */
	public add(target: NodeId, env: REnvironmentInformation, envFingerprint: string, onlyForSideEffects: boolean, onlyForControl = false): void {
		/* a built-in without a vertex is R's own definition (`x <- 1` reads `built-in:<-`), a dead end the traversal
		 * would drop right back out of, so it only ever widened the result */
		if(NodeId.isBuiltIn(target) && this.graph?.hasVertex(target) === false) {
			return;
		}
		if(this.global !== undefined && this.graph?.isRoot(target)) {
			[env, envFingerprint] = this.global;
		}

		const node = getOrSet(this.seen, target, () => ({ added: 0, seen: new Map<Fingerprint, number>() }));
		if(node.added > this.threshold) {
			this.timesHitThreshold++;
			return;
		}

		/* we do not include the in call part in the fingerprint as it is 'deterministic' from the source position */
		const seenAs = onlyForSideEffects ? SeenAs.SideEffect : onlyForControl ? SeenAs.Control : SeenAs.Normal;
		const seenBefore = node.seen.get(envFingerprint) ?? 0;
		if((seenBefore & seenAs) !== 0) {
			return;
		}
		node.seen.set(envFingerprint, seenBefore | seenAs);

		if(this.cache !== undefined) {
			const cached = this.cache.get(fingerprint(target, envFingerprint, onlyForSideEffects));
			if(cached) {
				this.seenByCache.add(target);
				for(const id of cached) {
					this.queue.push({ id, baseEnvironment: env, envFingerprint, onlyForSideEffects });
				}
			}
		}
		node.added++;
		this.queue.push({ id: target, baseEnvironment: env, envFingerprint, onlyForSideEffects, onlyForControl });
	}

	public next(): NodeToSlice {
		this.visited++;
		return this.queue.pop() as NodeToSlice;
	}

	/** Whether there is anything left to visit, which the traversal is out of gas for as soon as it is exhausted. */
	public nonEmpty(): boolean {
		return this.queue.length > 0 && !this.outOfGas();
	}

	/**
	 * The traversal is synchronous, so a caller can only bound it from within. Gas is polled every
	 * {@link ReadOnlyFlowrAnalyzerGasContext#checkEvery} nodes, keeping even an enabled check off the per-node path.
	 */
	private outOfGas(): boolean {
		if(this.gas === undefined || this.untilGasCheck-- > 0) {
			return this.stoppedEarly;
		}
		this.untilGasCheck = this.gasCheckEvery - 1;
		if(!this.stoppedEarly && this.gas.checkGas(GasFeatureKey.Slicer) >= GasLevel.Critical) {
			this.stoppedEarly = true;
			slicerLogger.warn(`slicing ran out of gas, the slice is incomplete (${GasWikiRef})`);
		}
		return this.stoppedEarly;
	}

	/** Whether a node was left out for having been added more often than the threshold allows. */
	public hitThreshold(): boolean {
		return this.timesHitThreshold > 0;
	}

	public hasId(id: NodeId): boolean {
		return this.seen.has(id);
	}

	/** Every node added so far, see {@link hasId}. */
	public visitedIds(): readonly NodeId[] {
		return [...this.seen.keys()];
	}

	public status(): Readonly<Pick<SliceResult, 'timesHitThreshold' | 'result' | 'stoppedEarly' | 'progress'>> {
		return {
			timesHitThreshold: this.timesHitThreshold,
			result:            new Set([...this.seen.keys(), ...this.seenByCache]),
			...(this.stoppedEarly ? { stoppedEarly: true, progress: { visited: this.visited, frontier: this.queue.length } } : {})
		};
	}
}
