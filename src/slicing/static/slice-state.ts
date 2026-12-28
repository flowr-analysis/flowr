import type { NodeToSlice } from './slicer-types';
import type { VisitingQueue } from './visiting-queue';
import type { UnusedDefaults } from './unused-defaults';
import type { NodeId } from '../../r-bridge/lang-4.x/ast/model/processing/node-id';
import type { ParentInformation } from '../../r-bridge/lang-4.x/ast/model/processing/decorate';
import type { RNode } from '../../r-bridge/lang-4.x/ast/model/model';
import type { ReadOnlyFlowrAnalyzerGasContext } from '../../project/context/flowr-analyzer-gas-context';

/** Where and when the seeds of a slice run. */
export interface SeedRun {
	/** the lowest nesting of the seeds: control dependencies further out are no part of the execution asked about */
	readonly nesting: number
	/** whether a seed or an unknown side effect may run at any time, so that nothing runs only after them */
	readonly anyTime: boolean
	/** the files only seeds bound, not unknown side effects, if they run at a certain time */
	readonly files:   ReadonlySet<NodeId>
}

/** A visit that left out what does not matter for the seeds. */
export interface PartialVisit {
	readonly visit:   NodeToSlice
	/** what it did not follow as that runs only after the seeds, `undefined` if it left out something else */
	readonly missed?: readonly NodeId[]
}

/** What a slice has visited so far and what it has to know about that to go on from there. */
export class SliceState {
	public readonly queue:            VisitingQueue;
	/** the defaults the slice does not need, only told apart backward */
	public readonly defaults?:        UnusedDefaults;
	/** the innermost blocks around what the slice holds */
	public readonly blocks:           Set<RNode<ParentInformation>>;
	/** the function definitions the slice holds */
	public readonly definitions:      Set<NodeId>;
	/** the dispatches within functions decided per call, as visited */
	public readonly dispatchVisits:   Map<NodeId, NodeToSlice>;
	/** per call of a function the dispatches it decides, until the slice holds that call */
	public readonly dispatchesOfCall: Map<NodeId, readonly NodeId[]>;
	/** to repeat once there are further seeds */
	public readonly leftOut:          PartialVisit[];
	public readonly run:              SeedRun;
	/** the statements the slice keeps although they run after the seeds */
	public readonly reached:          Set<NodeId>;
	/** the files of all nodes the slice asked about whether they run after the seeds */
	public readonly filesAsked:       Set<NodeId> = new Set();
	/** per control dependency the node that asked for it, `undefined` if several did */
	public readonly controls:         Map<NodeId, NodeId | undefined> = new Map();
	/** the functions whose holders are only in the slice as it did not start in their body */
	public readonly heldAsArgument:   Set<NodeId> = new Set();
	/** the innermost control dependency found to be further out than the seeds, and the outermost that is not */
	private innermostOutside:         number = -1;
	private outermostWithin:          number = Number.MAX_SAFE_INTEGER;

	constructor(queue: VisitingQueue, defaults: UnusedDefaults | undefined, run: SeedRun, from?: SliceState) {
		this.queue = queue;
		this.defaults = defaults;
		this.run = run;
		this.blocks = new Set(from?.blocks);
		this.definitions = new Set(from?.definitions);
		this.dispatchVisits = new Map(from?.dispatchVisits);
		this.dispatchesOfCall = new Map(from?.dispatchesOfCall);
		this.reached = new Set(from?.reached);
		this.leftOut = Array.from(from?.leftOut ?? []);
	}

	/** A state going on from here for the `run` of further seeds, which leaves this one as it is. */
	public fork(run: SeedRun, gas: ReadOnlyFlowrAnalyzerGasContext): SliceState {
		return new SliceState(this.queue.fork(gas), this.defaults?.fork(), run, this);
	}

	/** Whether a control dependency at `nest` is no further out than the seeds. */
	public isWithin(nest: number): boolean {
		if(nest < this.run.nesting) {
			this.innermostOutside = Math.max(this.innermostOutside, nest);
			return false;
		}
		this.outermostWithin = Math.min(this.outermostWithin, nest);
		return true;
	}

	/** Whether the slice would have come here for seeds with another `run` as well. */
	public decidesAlikeFor({ nesting, anyTime, files }: SeedRun): boolean {
		return anyTime === this.run.anyTime && this.innermostOutside < nesting && nesting <= this.outermostWithin
			&& this.filesAsked.values().every(file => files.has(file) === this.run.files.has(file));
	}

	/** Notes that `id` runs only if `control` lets it. */
	public controlledBy(id: NodeId, control: NodeId): void {
		this.controls.set(control, !this.controls.has(control) || this.controls.get(control) === id ? id : undefined);
	}
}
