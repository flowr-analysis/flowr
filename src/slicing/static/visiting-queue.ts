import { type Fingerprint, fingerprint } from './fingerprint';
import type { NodeToSlice, SliceResult } from './slicer-types';
import type { REnvironmentInformation } from '../../dataflow/environments/environment';
import type { DataflowGraph } from '../../dataflow/graph/graph';
import { NodeId } from '../../r-bridge/lang-4.x/ast/model/processing/node-id';
import type { ReadOnlyFlowrAnalyzerGasContext } from '../../project/context/flowr-analyzer-gas-context';
import { GasFeatureKey, GasLevel, GasWikiRef } from '../../gas';
import { slicerLogger } from '../slicer-logger';

const enum SeenAs {
	Normal     = 1,
	SideEffect = 2,
	Control    = 4
}

export class VisitingQueue {
	private readonly threshold:     number;
	private timesHitThreshold:      number;
	private readonly seen:          Map<NodeId, Map<Fingerprint, number>> = new Map();
	/** the queue this one went on from, which is not changed anymore */
	private readonly before?:       VisitingQueue;
	private readonly seenByCache:   Set<NodeId>              = new Set();
	/** how often each node was added */
	private readonly idThreshold:   Map<NodeId, number>;
	private readonly queue:         NodeToSlice[] = [];
	private readonly cache?:        Map<Fingerprint, Set<NodeId>> = new Map();
	// the set of potential additions holds nodes which may be added if a second edge deems them relevant (e.g., found with the `defined-by-on-call` edge)
	// additionally it holds which node id added the addition so we can separate their inclusion on the structure
	public potentialAdditions:      Map<NodeId, [NodeId, NodeToSlice]>;
	private readonly graph?:        Pick<DataflowGraph, 'hasVertex' | 'isRoot'>;
	private readonly global?:       readonly [REnvironmentInformation, Fingerprint];
	private readonly gas?:          ReadOnlyFlowrAnalyzerGasContext;
	private stoppedEarly            = false;
	/** how many nodes pass between two gas checks, see {@link ReadOnlyFlowrAnalyzerGasContext#checkEvery} */
	private readonly gasCheckEvery: number;
	private untilGasCheck           = 0;
	/** entries dequeued, see {@link SliceProgress} */
	private visited                 = 0;

	constructor(threshold: number, cache?: Map<Fingerprint, Set<NodeId>>, graph?: Pick<DataflowGraph, 'hasVertex' | 'isRoot'>, gas?: ReadOnlyFlowrAnalyzerGasContext, global?: readonly [REnvironmentInformation, Fingerprint], before?: VisitingQueue) {
		this.threshold = threshold;
		this.cache     = cache;
		this.graph = graph;
		this.global = global;
		this.gas = gas;
		this.gasCheckEvery = gas?.checkEvery() ?? 0;
		this.before = before;
		this.idThreshold = new Map(before?.idThreshold);
		this.potentialAdditions = new Map(before?.potentialAdditions);
		this.timesHitThreshold = before?.timesHitThreshold ?? 0;
	}

	/** A queue which has seen what this one has, within its own `gas`. This one must not change anymore. */
	public fork(gas: ReadOnlyFlowrAnalyzerGasContext): VisitingQueue {
		/* a node added as often as allowed is never looked up again, and these hold most of what was seen */
		for(const [id, times] of this.idThreshold) {
			if(times > this.threshold) {
				this.seen.delete(id);
			}
		}
		return new VisitingQueue(this.threshold, this.cache, this.graph, gas, this.global, this);
	}

	/** Adds a seed, which is visited no matter how often the slice met it already. */
	public addSeed(target: NodeId, env: REnvironmentInformation, envFingerprint: Fingerprint): void {
		if((this.idThreshold.get(target) ?? 0) > this.threshold) {
			this.queue.push({ id: target, baseEnvironment: env, envFingerprint, onlyForSideEffects: false });
		} else {
			this.add(target, env, envFingerprint, false);
		}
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

		const idCounter = this.idThreshold.get(target) ?? 0;
		if(idCounter > this.threshold) {
			this.timesHitThreshold++;
			return;
		}

		/* we do not include the in call part in the fingerprint as it is 'deterministic' from the source position */
		const seenAs = onlyForSideEffects ? SeenAs.SideEffect : onlyForControl ? SeenAs.Control : SeenAs.Normal;
		let seenIn = this.seen.get(target);
		if(seenIn === undefined) {
			seenIn = new Map();
			this.seen.set(target, seenIn);
		}
		const seenBefore = seenIn.get(envFingerprint) ?? this.before?.seen.get(target)?.get(envFingerprint) ?? 0;
		if((seenBefore & seenAs) !== 0) {
			return;
		}
		seenIn.set(envFingerprint, seenBefore | seenAs);

		if(this.cache !== undefined) {
			const cached = this.cache.get(fingerprint(target, envFingerprint, onlyForSideEffects));
			if(cached) {
				this.seenByCache.add(target);
				for(const id of cached) {
					this.queue.push({ id, baseEnvironment: env, envFingerprint, onlyForSideEffects });
				}
			}
		}
		this.idThreshold.set(target, idCounter + 1);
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
		return this.idThreshold.has(id);
	}

	public status(): Readonly<Pick<SliceResult, 'timesHitThreshold' | 'result' | 'stoppedEarly' | 'progress'>> {
		return {
			timesHitThreshold: this.timesHitThreshold,
			result:            new Set([...this.idThreshold.keys(), ...this.seenByCache]),
			...(this.stoppedEarly ? { stoppedEarly: true, progress: { visited: this.visited, frontier: this.queue.length } } : {})
		};
	}
}
