import { RPath } from '../../util/files';
import { AbstractFlowrAnalyzerContext } from './abstract-flowr-analyzer-context';
import type { RParseRequest } from '../../r-bridge/retriever';
import { log } from '../../util/log';
import { arrayEqual } from '../../util/collections/arrays';
import { FlowrAnalyzerLoadingOrderPlugin } from '../plugins/loading-order-plugins/flowr-analyzer-loading-order-plugin';
import type { FlowrAnalyzerContext } from './flowr-analyzer-context';

/**
 * Read-only interface for the loading order context, which is used to determine the order in which script files are loaded in a project.
 *
 * This interface prevents you from modifying the available files, but allows you to inspect them (which is probably what you want when using the {@link FlowrAnalyzer}).
 * If you are a {@link FlowrAnalyzerLoadingOrderPlugin} and want to modify the available orders, you can use the {@link FlowrAnalyzerLoadingOrderContext} directly.
 */
export interface ReadOnlyFlowrAnalyzerLoadingOrderContext {
	/** The name of this context. */
	readonly name: string;
	/**
	 * Peek whether we have a loading order known or guessed, this does not trigger any plugin runs.
	 * If you want to get the current loading order, including potential recompoutations, use {@link getLoadingOrder} instead.
	 */
	peekLoadingOrder(): readonly RParseRequest[] | undefined;
	/** Get the current loading order of requests, potentially triggering a re-computation if new requests have been added since the last computation. */
	getLoadingOrder(): readonly RParseRequest[];
	/** Get all requests that have been added to this context, but for which no loading order is known or guessed. */
	getUnorderedRequests(): readonly RParseRequest[];
	/** Get the current guesses for the loading order, if any. These are populated by {@link FlowrAnalyzerLoadingOrderPlugin}s. */
	currentGuesses(): readonly (readonly RParseRequest[])[];
	/** Get the current known loading order, if any. This is populated by {@link FlowrAnalyzerLoadingOrderPlugin}s if they have a source of identifying the order definitively. */
	currentKnownOrder(): readonly RParseRequest[] | undefined;
}

const loadingOrderLog = log.getSubLogger({ name: 'loading-order' });

/** the same for every spelling of a path */
function keyOf({ request, content }: RParseRequest): string {
	return `${request}\u0000${request === 'file' ? RPath.of(content) : content}`;
}

/** A loading order stated by hand rather than by a plugin. */
interface GivenGuess {
	readonly guess:    readonly RParseRequest[];
	readonly certain?: boolean;
	/** the number of requests known when the guess was made */
	readonly known:    number;
}

/**
 * This context is responsible for managing the loading order of script files in a project, including guesses and known orders provided by {@link FlowrAnalyzerLoadingOrderPlugin}s.
 *
 * If you are interested in inspecting these orders, refer to {@link ReadOnlyFlowrAnalyzerLoadingOrderContext}.
 * Plugins, however, can use this context directly to modify order guesses.
 */
export class FlowrAnalyzerLoadingOrderContext extends AbstractFlowrAnalyzerContext<undefined, void, FlowrAnalyzerLoadingOrderPlugin> implements ReadOnlyFlowrAnalyzerLoadingOrderContext {
	public readonly name = 'flowr-analyzer-loading-order-context';

	private rerunRequired:  boolean;
	/** whether the orders known so far stem from a plugin run, so that the next one replaces them */
	private ordered = false;
	private runsPlugins = false;
	/** the guesses no plugin made */
	private readonly given: GivenGuess[] = [];

	constructor(ctx: FlowrAnalyzerContext, plugins: readonly FlowrAnalyzerLoadingOrderPlugin[] | undefined) {
		super(ctx, FlowrAnalyzerLoadingOrderPlugin.defaultPlugin(), plugins);
		this.rerunRequired = this.plugins.length > 0;
	}

	private knownOrder?:        readonly RParseRequest[];
	private readonly guesses:   (readonly RParseRequest[])[] = [];
	/** just the base collection of requests we know nothing about the order! */
	private readonly unordered: RParseRequest[] = [];
	/** what {@link unordered} already holds, so the same file is never analyzed (and reconstructed) twice */
	private readonly seen = new Set<string>();

	public reset(): void {
		this.knownOrder = undefined;
		this.guesses.length = 0;
		this.unordered.length = 0;
		this.seen.clear();
		this.ordered = false;
		this.given.length = 0;
		this.rerunRequired = this.plugins.length > 0;
	}

	/** Let the plugins order the requests anew, e.g. as a file they consult was added. */
	public requireRerun(): void {
		this.rerunRequired = true;
	}

	public fork(source: FlowrAnalyzerLoadingOrderContext): void {
		this.unordered.push(...source.unordered);
		this.seen.clear();
		for(const request of source.seen) {
			this.seen.add(request);
		}

		for(const guess of source.guesses) {
			this.guesses.push([...guess]);
		}

		if(source.knownOrder) {
			this.knownOrder = source.knownOrder.slice();
		}

		this.ordered = source.ordered;
		this.given.push(...source.given);
		this.rerunRequired = source.rerunRequired;
	}

	/**
	 * Registers `request` as unordered unless the same one is already there, reporting whether it was new.
	 * Project discovery and the implicit-source scan reach the same file from both ends, so a file otherwise
	 * lands in the loading order more than once and every later step repeats it.
	 */
	private register(request: RParseRequest): boolean {
		if(this.hasRequest(request)) {
			return false;
		}
		this.seen.add(keyOf(request));
		this.unordered.push(request);
		return true;
	}

	public hasRequest(request: RParseRequest): boolean {
		return this.seen.has(keyOf(request));
	}

	/** Forget the requests that `matches` holds for, the next run of the plugins orders what is left. */
	public removeRequests(matches: (request: RParseRequest) => boolean): void {
		this.given.forEach((g, i) => {
			this.given[i] = { ...g, known: this.unordered.slice(0, g.known).filter(r => !matches(r)).length };
		});
		const kept = this.unordered.filter(r => !matches(r));
		this.unordered.length = 0;
		this.seen.clear();
		kept.forEach(r => this.register(r));
		this.rerunRequired = true;
	}

	/**
	 * Add one or multiple requests to the context.
	 * These are considered unordered (i.e., ordered implicitly by the order of addition) until a plugin provides either a guess or a known order.
	 *
	 * This is a batched version of {@link addRequest}.
	 */
	public addRequests(requests: readonly RParseRequest[]): void {
		if(!requests.map(r => this.register(r)).some(Boolean)) {
			return;
		}
		if(this.knownOrder || this.guesses.length > 0) {
			loadingOrderLog.warn(`Adding requests ${requests.map(r => r.request).join(', ')} after known order!`);
			this.rerunRequired = true;
		}
	}

	/**
	 * Add a single request to the context.
	 * This is considered unordered (i.e., ordered implicitly by the order of addition) until a plugin provides either a guess or a known order.
	 *
	 * If you want to add multiple requests, consider using {@link addRequests} instead for efficiency.
	 */
	public addRequest(request: RParseRequest): void  {
		this.addRequests([request]);
	}

	/**
	 * Add a guess for the loading order. This is mostly for plugins to use.
	 * In case you have a certain order, use the `certain` flag to indicate this -- but please take care of *really* being certain!
	 */
	public addGuess(guess: readonly RParseRequest[], certain?: boolean): void {
		if(!this.runsPlugins) {
			this.given.push({ guess, certain, known: this.unordered.length });
		}
		if(certain) {
			if(this.knownOrder) {
				loadingOrderLog.warn(`Adding certain guess ${guess.map(g => g.request).join(', ')} after known order!`);
				if(!arrayEqual(this.knownOrder, guess)) {
					loadingOrderLog.error(`Certain guess ${guess.map(g => g.request).join(', ')} does not match known order ${this.knownOrder.map(g => g.request).join(', ')}`);
					this.guesses.push(guess);
				}
			} else {
				this.knownOrder = guess;
			}
		} else {
			this.guesses.push(guess);
		}
	}

	/**
	 * Move `requests` to the front of every order known so far, keeping their relative order.
	 * Use this for files R evaluates before anything else (e.g. `.Rprofile`), as it refines the
	 * existing orders instead of competing with them like {@link addGuess} would.
	 */
	public prependToOrder(requests: readonly RParseRequest[]): void {
		if(requests.length === 0) {
			return;
		}
		const front = (order: readonly RParseRequest[]) => [...requests, ...order.filter(r => !requests.includes(r))];
		if(this.knownOrder) {
			this.knownOrder = front(this.knownOrder);
		}
		for(let i = 0; i < this.guesses.length; i++) {
			this.guesses[i] = front(this.guesses[i]);
		}
		if(!this.knownOrder && this.guesses.length === 0) {
			this.addGuess(front(this.unordered));
		}
	}

	/**
	 * Drop `requests` from every order known so far. Use this for files another file already
	 * contains (e.g. the target of an Rmd `child` chunk), as it refines the existing orders instead
	 * of competing with them like {@link addGuess} would.
	 */
	public removeFromOrder(requests: readonly RParseRequest[]): void {
		if(requests.length === 0) {
			return;
		}
		const drop = new Set(requests);
		const without = (order: readonly RParseRequest[]) => order.filter(r => !drop.has(r));
		if(this.knownOrder) {
			this.knownOrder = without(this.knownOrder);
		}
		for(let i = 0; i < this.guesses.length; i++) {
			this.guesses[i] = without(this.guesses[i]);
		}
		if(!this.knownOrder && this.guesses.length === 0) {
			this.addGuess(without(this.unordered));
		}
	}

	public currentGuesses(): readonly (readonly RParseRequest[])[] {
		return this.guesses;
	}

	public currentKnownOrder(): readonly RParseRequest[] | undefined {
		return this.knownOrder;
	}

	public peekLoadingOrder(): readonly RParseRequest[] | undefined {
		return this.knownOrder ?? (this.guesses.length > 0 ? this.guesses[0] : undefined);
	}

	public getUnorderedRequests(): readonly RParseRequest[] {
		return this.unordered;
	}

	public getLoadingOrder(): readonly RParseRequest[] {
		if(this.rerunRequired) {
			this.ctx.files.updateImplicitSources();
			this.rerunRequired = false;
			this.runsPlugins = true;
			if(this.ordered) {
				this.knownOrder = undefined;
				this.guesses.length = 0;
				for(const { guess, certain, known } of this.given) {
					this.addGuess([...guess, ...this.unordered.slice(known).filter(r => !guess.includes(r))], certain);
				}
			}
			this.ordered = true;
			this.applyPlugins(undefined);
			this.runsPlugins = false;
		}

		return this.peekLoadingOrder() ?? this.unordered;
	}
}