import type { FlowrAnalyzerGasContext, GasOutcome } from './flowr-analyzer-gas-context';
import type { InvalidationEvent, InvalidationEventReceiver } from '../cache/flowr-cache';
import { BoundedMap } from '../../util/collections/bounded-map';
import { getOrSet } from '../../util/collections/defaultmap';
import { structuralKey } from '../../util/objects';

/** How {@link ReadOnlyFlowrAnalyzerDerivedContext#derive} keeps what it computes. */
export interface DeriveOptions {
	/**
	 * What exactly the key is asked for (e.g., the arguments of a query), compared by structure with functions by identity.
	 * What cannot be compared like this (e.g., class instances) is computed anew each time.
	 */
	readonly asked?: unknown
	/** compute it again, replacing what is kept */
	readonly anew?:  boolean
}

/** Read-only access to what is derived from the current analysis, exposed via `ctx.derived`. */
export interface ReadOnlyFlowrAnalyzerDerivedContext {
	readonly name: string;
	/**
	 * A value computed from the current analysis once per `key` and {@link DeriveOptions#asked|what is asked of it},
	 * shared by everyone asking for it until the analysis is invalidated.
	 * Keep in mind that:
	 * - the key is compared by identity, so use a module-level function or object, not a fresh closure per call
	 * - everyone gets the same value, so treat it as read-only
	 * - a key keeps only so many answers, so asking for ever new things does not pile them up
	 * - without `asked`, `compute` runs against the configured gas bounds only, with it against those of whoever asks first
	 * - a result computed under gas pressure or a failed computation is not kept: whoever asks next, or was already waiting for it,
	 *   computes it again
	 * @example
	 * ```ts
	 * const pdgs = await analyzer.derive(computePdgs, async() => computePdgs(await analyzer.dataflow()));
	 * ```
	 */
	derive<T>(key: object, compute: () => Promise<T>, options?: DeriveOptions): Promise<T>;
	/**
	 * {@link derive} for a question made of independent parts: each part is kept on its own,
	 * and `compute` works out all those not known yet at once, answering in their order.
	 */
	deriveEach<P, T>(
		key: object,
		parts: readonly P[],
		compute: (missing: readonly P[]) => Promise<readonly T[]>
	): Promise<T[]>;
	/** What {@link derive} already computed for the `key`, without computing it. */
	peek<T>(key: object, asked?: unknown): T | undefined;
}

/** One computation, which everyone asking the same waits for. */
interface DerivedAnswer<T = unknown> {
	readonly outcome: Promise<GasOutcome<T>>
	/** set once the answer is there to be kept */
	value?:           T
}

/** How many answers a key keeps, before it starts over. */
const MaxAnswersPerKey = 64;

/**
 * Owns whatever is computed from the current analysis on demand and shared until that changes: the control flow graphs, the call graph,
 * answers to queries, summaries of the program. See {@link ReadOnlyFlowrAnalyzerDerivedContext}.
 *
 * What belongs here follows from the analysis alone (and the configuration, a change of which invalidates it).
 * Inputs of the analysis belong to the other contexts, which is also why there is no plugin type for this one:
 * whoever needs a value brings the function computing it. For the same reason, a fork does not take over anything.
 */
export class FlowrAnalyzerDerivedContext implements ReadOnlyFlowrAnalyzerDerivedContext, InvalidationEventReceiver {
	public readonly name = 'flowr-analyzer-derived-context';
	private readonly gas: FlowrAnalyzerGasContext;
	/** per key, the answers by the structural key of what was asked */
	private answers = new Map<object, BoundedMap<string, DerivedAnswer>>();
	private readonly identities = new WeakMap<object, string>();
	private identified = 0;

	constructor(gas: FlowrAnalyzerGasContext) {
		this.gas = gas;
	}

	/** Forget everything, computations in progress still answer those who wait for them. */
	public reset(): void {
		this.answers = new Map();
	}

	public receive(_event: InvalidationEvent): void {
		this.reset();
	}

	public async derive<T>(key: object, compute: () => Promise<T>, { asked, anew }: DeriveOptions = {}): Promise<T> {
		const computeOne = async() => [await compute()];
		const run = () => asked === undefined
			? this.gas.withFreshGas(computeOne)
			: this.gas.observeGas(computeOne);
		const [value] = await this.share<T>(key, [this.idOf(asked)], run, anew);
		return value;
	}

	public deriveEach<P, T>(key: object, parts: readonly P[], compute: (missing: readonly P[]) => Promise<readonly T[]>): Promise<T[]> {
		const ids = parts.map(part => this.idOf(part));
		return this.share(key, ids, missing => {
			const missingParts = missing.map(i => parts[i]);
			return this.gas.observeGas(() => compute(missingParts));
		});
	}

	public peek<T>(key: object, asked?: unknown): T | undefined {
		const id = this.idOf(asked);
		if(id === undefined) {
			return undefined;
		}
		return this.answers.get(key)?.get(id)?.value as T | undefined;
	}

	private idOf(asked: unknown): string | undefined {
		return structuralKey(asked, f => getOrSet(this.identities, f, () => `#${this.identified++}`));
	}

	/**
	 * The one way anything is computed here: answers known under one of the `ids` are waited for, `run` computes the others at once.
	 * An `undefined` id is neither looked up nor kept.
	 */
	private async share<T>(
		key: object,
		ids: readonly (string | undefined)[],
		run: (missing: readonly number[]) => Promise<GasOutcome<readonly T[]>>,
		anew = false
	): Promise<T[]> {
		const known = getOrSet(this.answers, key, () => new BoundedMap<string, DerivedAnswer>(MaxAnswersPerKey));
		const answers = ids.map(id => id === undefined || anew ? undefined : known.get(id) as DerivedAnswer<T> | undefined);
		const missing = [...ids.keys()].filter(i => answers[i] === undefined);
		if(missing.length > 0) {
			const batch = run(missing);
			for(const [at, i] of missing.entries()) {
				const answer: DerivedAnswer<T> = {
					outcome: batch.then(({ value, degraded }) => ({ value: value[at], degraded }))
				};
				answers[i] = answer;
				const id = ids[i];
				if(id !== undefined) {
					FlowrAnalyzerDerivedContext.keep(known, id, answer);
				}
			}
		}
		const outcomes = await Promise.all((answers as DerivedAnswer<T>[]).map(
			/* whether someone else's computation failed is not our failure, we try ourselves */
			(answer, i) => missing.includes(i) ? answer.outcome : answer.outcome.catch(() => undefined)
		));
		/* neither does it say anything about us if whoever computed these was short on gas */
		const again = [...ids.keys()].filter(i => outcomes[i] === undefined || (outcomes[i].degraded && !missing.includes(i)));
		if(again.length > 0) {
			const { value, degraded } = await run(again);
			for(const [at, i] of again.entries()) {
				outcomes[i] = { value: value[at], degraded };
			}
		}
		return (outcomes as GasOutcome<T>[]).map(outcome => outcome.value);
	}

	/** Remembers the answer under `id`, and forgets it again if it fails or may be incomplete. */
	private static keep<T>(known: BoundedMap<string, DerivedAnswer>, id: string, answer: DerivedAnswer<T>): void {
		known.set(id, answer);
		const forget = () => {
			if(known.get(id) === answer) {
				known.delete(id);
			}
		};
		void answer.outcome.then(({ value, degraded }) => {
			if(degraded) {
				forget();
			} else {
				answer.value = value;
			}
		}, forget);
	}
}
