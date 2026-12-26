import type { FlowrAnalyzerGasContext, GasOutcome } from './flowr-analyzer-gas-context';
import type { InvalidationEvent, InvalidationEventReceiver } from '../cache/flowr-cache';
import { isSameStructure } from '../../util/objects';

/** How {@link ReadOnlyFlowrAnalyzerDerivedContext#derive} keeps what it computes. */
export interface DeriveOptions {
	/**
	 * What exactly the key is asked for (e.g., the arguments of a query), compared by structure. As there may be any number of these,
	 * such an answer is only kept for as long as someone uses it, see {@link ReadOnlyFlowrAnalyzerDerivedContext#holdAnswers}.
	 */
	readonly asked: unknown
}

/** Read-only access to what is derived from the current analysis, exposed via `ctx.derived`. */
export interface ReadOnlyFlowrAnalyzerDerivedContext {
	readonly name: string;
	/**
	 * A value computed from the current analysis once per `key` (e.g. the function computing it), shared by
	 * every query and linter rule asking for it until the analysis is invalidated.
	 * Keep in mind that:
	 * - the key is compared by identity, so use a module-level function or object, not a fresh closure per call
	 * - everyone gets the same value, so treat it as read-only
	 * - the value is kept in memory until the analysis changes, so derive small summaries, not copies of the graph;
	 *   with {@link DeriveOptions#asked} it is only kept for as long as someone uses it
	 * - `compute` runs against the configured gas bounds only (with `asked`, against those of whoever asks first), and a result computed
	 *   under pressure is returned but not kept
	 * - a failed computation is not kept, the next caller runs it again
	 * @example
	 * ```ts
	 * const pdgs = await analyzer.derive(computePdgs, async() => computePdgs(await analyzer.dataflow()));
	 * ```
	 */
	derive<T>(key: object, compute: () => Promise<T>): Promise<T>;
	derive<T extends object>(key: object, compute: () => Promise<T>, options: DeriveOptions): Promise<T>;
	/**
	 * Keeps every answer given within `run` (see {@link DeriveOptions#asked}) until it ends, for work whose parts ask the same one after the other.
	 * The linter runs all rules of one `linter` query like this.
	 */
	holdAnswers<T>(run: () => Promise<T>): Promise<T>;
}

interface Answer {
	readonly key:     object
	readonly asked:   unknown
	readonly outcome: Promise<GasOutcome<WeakRef<object>>>
	/** set once the answer is there */
	value?:           WeakRef<object>
}

/** How many answers are remembered at most, which bounds how many a question is compared with. */
const MaxAnswers = 128;

/** Owns whatever is computed from the current analysis on demand and shared until that changes, see {@link ReadOnlyFlowrAnalyzerDerivedContext}. */
export class FlowrAnalyzerDerivedContext implements ReadOnlyFlowrAnalyzerDerivedContext, InvalidationEventReceiver {
	public readonly name = 'flowr-analyzer-derived-context';
	private readonly gas: FlowrAnalyzerGasContext;
	private values = new Map<object, Promise<unknown>>();
	private answers:      Answer[] = [];
	/** keeps the answers alive while `holding` runs are in progress */
	private readonly held = new Set<object>();
	private holding = 0;

	constructor(gas: FlowrAnalyzerGasContext) {
		this.gas = gas;
	}

	/** Forget everything, computations in progress still answer those who wait for them. */
	public reset(): void {
		this.values = new Map();
		this.answers = [];
		this.held.clear();
	}

	public receive(_event: InvalidationEvent): void {
		this.reset();
	}

	public derive<T>(key: object, compute: () => Promise<T>, options?: DeriveOptions): Promise<T> {
		return options === undefined ? this.valueOf(key, compute) : this.answerTo(key, options.asked, compute as () => Promise<T & object>);
	}

	public async holdAnswers<T>(run: () => Promise<T>): Promise<T> {
		this.holding++;
		try {
			return await run();
		} finally {
			if(--this.holding === 0) {
				this.held.clear();
			}
		}
	}

	private valueOf<T>(key: object, compute: () => Promise<T>): Promise<T> {
		const store = this.values;
		const known = store.get(key) as Promise<T> | undefined;
		if(known !== undefined) {
			return known;
		}
		/* shared by every later caller, so it runs against a contingent of its own rather than the asking one,
		 * and a result computed under gas pressure (which may be incomplete) is handed out but not kept */
		function forget() {
			if(store.get(key) === computed) {
				store.delete(key);
			}
		}
		const computed: Promise<T> = this.gas.withFreshGas(compute).then(({ value, degraded }) => {
			if(degraded) {
				forget();
			}
			return value;
		});
		store.set(key, computed);
		computed.catch(forget);
		return computed;
	}

	private async answerTo<T extends object>(key: object, asked: unknown, compute: () => Promise<T>): Promise<T> {
		const store = this.answers = this.answers.filter(a => a.value === undefined || a.value.deref() !== undefined).slice(-MaxAnswers);
		const known = store.find(a => a.key === key && isSameStructure(a.asked, asked));
		if(known !== undefined) {
			const { value, degraded } = await known.outcome;
			const answer = value.deref() as T | undefined;
			/* whoever asked first was short on gas, which says nothing about who asks now */
			return answer === undefined || degraded ? compute() : this.hold(answer);
		}
		const running = this.gas.observeGas(compute);
		const added: Answer = { key, asked, outcome: running.then(({ value, degraded }) => ({ value: new WeakRef(value), degraded })) };
		/* a failure is thrown to whoever asked first, others need not be waiting for it */
		added.outcome.catch(() => undefined);
		store.push(added);
		let keep = false;
		try {
			const { value, degraded } = await running;
			keep = !degraded;
			added.value = new WeakRef(value);
			return keep ? this.hold(value) : value;
		} finally {
			if(!keep) {
				this.answers = this.answers.filter(a => a !== added);
			}
		}
	}

	private hold<T extends object>(answer: T): T {
		if(this.holding > 0) {
			this.held.add(answer);
		}
		return answer;
	}
}
