import { DefaultMap } from './collections/defaultmap';
import { ReachSummaries, unionOfSets } from './fixpoint';

/** How a {@link GrowingReach} walks. */
export interface ReachSteps<Node, End> {
	/** the nodes `node` leads to right now */
	readonly next: (node: Node) => readonly Node[]
	/** what a walk ends with at `node`, if it does */
	readonly end:  (node: Node) => End | undefined
}

/** A node which reaches `more` than its summary states. */
interface Gain<Node, End> {
	readonly node: Node
	readonly more: ReadonlySet<End>
}

/**
 * Where the walks from the nodes of a changing graph end.
 *
 * Report every node whose steps may have changed with {@link outdate}. If these nodes only lead to more, whatever they newly reach is handed to
 * the nodes leading to them, which gives what starting over would. If one leads to less, no summary tells what to take away: what it led to may
 * still count, until there is something to add as well, and then everything is summarized anew.
 */
export class GrowingReach<Node, End> {
	private readonly steps: ReachSteps<Node, End>;
	private readonly next =       new Map<Node, readonly Node[]>();
	private readonly previous =   new DefaultMap<Node, Node[]>(() => []);
	private readonly outdated =   new Set<Node>();
	private leadsToLess = false;
	private summaries:      ReachSummaries<Node, ReadonlySet<End>>;

	constructor(steps: ReachSteps<Node, End>) {
		this.steps = steps;
		this.summaries = this.summarize();
	}

	/** What the walks from `node` end with, taken together. */
	public of(node: Node): ReadonlySet<End> {
		if(this.outdated.size > 0) {
			this.catchUp();
		}
		return this.summaries.of(node);
	}

	/** The steps from `node` may have changed. */
	public outdate(node: Node): void {
		if(this.next.has(node)) {
			this.outdated.add(node);
		}
	}

	/** Forgets everything. */
	public reset(): void {
		this.next.clear();
		this.previous.clear();
		this.outdated.clear();
		this.leadsToLess = false;
		this.summaries = this.summarize();
	}

	private summarize(): ReachSummaries<Node, ReadonlySet<End>> {
		const next = (node: Node) => {
			const steps = this.steps.next(node);
			this.next.set(node, steps);
			this.addPrevious(node, steps);
			return steps;
		};
		return new ReachSummaries(next, node => this.endAt(node), { empty: new Set(), concat: unionOfSets });
	}

	private endAt(node: Node): ReadonlySet<End> | undefined {
		const end = this.steps.end(node);
		return end === undefined ? undefined : new Set([end]);
	}

	private addPrevious(node: Node, steps: readonly Node[]): void {
		for(const step of steps) {
			this.previous.get(step).push(node);
		}
	}

	private catchUp(): void {
		const gains: Gain<Node, End>[] = [];
		for(const node of this.outdated) {
			this.takeSteps(node, gains);
		}
		this.outdated.clear();
		if(gains.length > 0 && this.leadsToLess) {
			this.reset();
		} else {
			this.handBack(gains);
		}
	}

	/** Replaces the steps known from `node` by those it has now, and adds what it reaches by these to `gains`. */
	private takeSteps(node: Node, gains: Gain<Node, End>[]): void {
		const steps = this.steps.next(node);
		const gone = new Set(this.next.get(node));
		const added = steps.filter(step => !gone.delete(step));
		this.leadsToLess ||= gone.size > 0;
		this.next.set(node, steps);
		this.addPrevious(node, added);

		const known = this.summaries.of(node);
		const reached = added.map(step => this.summaries.of(step));
		reached.push(this.endAt(node) ?? new Set());
		for(const more of reached) {
			if(!more.isSubsetOf(known)) {
				gains.push({ node, more });
			}
		}
	}

	/** Adds the gains to the summaries, and what these gain by it to those of the nodes leading there. */
	private handBack(gains: Gain<Node, End>[]): void {
		for(let gain = gains.pop(); gain !== undefined; gain = gains.pop()) {
			if(!this.summaries.add(gain.node, gain.more)) {
				continue;
			}
			const more = this.summaries.of(gain.node);
			for(const node of this.previous.get(gain.node)) {
				gains.push({ node, more });
			}
		}
	}
}
