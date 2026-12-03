import { AmbientStateName, EntryState, KeyedState } from '../dataflow/environments/ambient-state-name';
import { type CellRunner, RunnerFreshState, freshStateOf } from '../project/plugins/file-plugins/files/cell-runner';
import type { RValueTypes } from '../dataflow/environments/guard-facts';
import { ErrorTolerantValues, NonExecutableEvalValues } from '../project/plugins/file-plugins/files/flowr-rmarkdown-file';
import { type CellEffect, CellResource, type CellSymbol, type CellIndex, type HeldFunction, SymbolKind, resource } from './cell-facts-model';

/** What of a {@link CellSymbol} tells where the session holds it. */
export type KeySymbol = Pick<CellSymbol, 'resource' | 'name' | 'maybe'>;

/** What the session holds under a key: what it is (so nothing has to read it back from the key), its kind and types, the function definitions it holds, and `stacked` if `attach` put it on the search path more than once, so one `detach` leaves it. */
export interface SessionEntry {
	readonly resource: CellResource
	readonly name:     string
	readonly kind:     SymbolKind
	readonly types?:   RValueTypes
	readonly plain?:   true | RValueTypes
	readonly fns?:     readonly HeldFunction[]
	readonly stacked?: true
}

/** What a {@link SessionEntry} holds beyond what it stands for. */
export type SessionValue = Omit<SessionEntry, 'resource' | 'name' | 'stacked'>;

/** The session between cells: what is bound, by {@link SessionKey}, and to what. */
export type Session = Map<string, SessionEntry>;

/** the name a {@link CellEffect} binding any name stands for in the session, which no name of R is */
export const AnyName = '';

export const AnyValue = { kind: SymbolKind.Any } as const;

function keyOf(s: KeySymbol): string {
	return `${s.resource}${s.maybe === true ? '?' : ''} ${s.name}`;
}

/** the symbol an effect puts into the session or takes from it (not so for the one clearing all variables) */
function symbolOf(e: CellEffect): KeySymbol | undefined {
	if('binds' in e) {
		return e.binds;
	} else if('bindsAny' in e) {
		return { resource: e.bindsAny, name: AnyName };
	} else if('removes' in e) {
		return e.removes;
	}
	return undefined;
}

export const PlotState = resource(CellResource.State, 'plot');

/** the state of warnings being errors, which `options(warn = 2)` surely puts the session in */
export const WarnsAsErrorsState = resource(CellResource.State, AmbientStateName.bareName(AmbientStateName.warnsAsErrorsSurely));

export const WarnLevelState = resource(CellResource.State, 'option:warn');

/** the state of the working directory, which `setwd` changes */
export const WorkingDirectoryState = resource(CellResource.State, AmbientStateName.bareName(AmbientStateName.workingDirectory));

export const DeviceState = resource(CellResource.State, AmbientStateName.bareName(AmbientStateName.deviceOpener));

/** a package option of knitr, and the values that set it */
export interface KnitrOption {
	/** the state of the session the option being set puts it in */
	readonly state:  CellSymbol
	/** the values that set it (`eval = FALSE`) */
	readonly values: ReadonlySet<string>
}

/** what `opts_chunk$set` of a knitted cell sets for the cells after it: to run no chunk, or to keep knitting after an error */
export const ChunkOptions = {
	eval:  { state: resource(CellResource.State, 'opts_chunk:eval=FALSE'), values: NonExecutableEvalValues },
	error: { state: resource(CellResource.State, 'opts_chunk:error=TRUE'), values: ErrorTolerantValues }
} as const satisfies Record<string, KnitrOption>;

export type ChunkOption = keyof typeof ChunkOptions;

/** `knitr::knit_exit()` ends knitting after its chunk, so no chunk after it runs, whatever its options say */
export const KnitExitState = resource(CellResource.State, 'knit_exit');

/** the package options of knitr (`opts_knit`) that keep state of a chunk for the next, see {@link RunnerFreshState} */
export const KnitOptions: Readonly<Record<string, KnitrOption>> = Object.fromEntries(Object.values(RunnerFreshState).flat().flatMap(f => f.keptBy ?? [])
	.map(o => [o, { state: resource(CellResource.State, `opts_knit:${o}=TRUE`), values: ErrorTolerantValues }]));

/** what sets knitr to skip chunks, or to go on after an error, and the end of knitting */
export const KnitSkips: readonly CellSymbol[] = [ChunkOptions.eval.state, ChunkOptions.error.state, KnitExitState];

/** the states of the package options of knitr that keep state of a chunk for the next */
export const KeptStates: readonly CellSymbol[] = Object.values(KnitOptions).map(o => o.state);

/**
 * Where the session holds what a {@link CellSymbol} stands for. The key is a string for the cost of a map, but only
 * ever built here and never taken apart: what a key stands for is in its {@link SessionEntry}, or in the symbol it came from.
 */
export const SessionKey = {
	/**
	 * the key of the symbol
	 * @example `SessionKey.of(variable('x', SymbolKind.Any))` is the key of the global variable `x`
	 */
	of: keyOf,
	/** the key of the effect, if it binds, binds any name, or removes something */
	ofEffect(this: void, e: CellEffect): string | undefined {
		const symbol = symbolOf(e);
		return symbol === undefined ? undefined : keyOf(symbol);
	},
	/** the key of the effect, if it binds, or binds any name */
	ofPut(this: void, e: CellEffect): string | undefined {
		return 'removes' in e ? undefined : SessionKey.ofEffect(e);
	},
	/** what the effect puts into the session or removes from it */
	symbolOf,
	/** the entry that holds the symbol, to which `value` adds what the entry holds */
	entry(this: void, s: KeySymbol, value: SessionValue = AnyValue): readonly [string, SessionEntry] {
		return [keyOf(s), { ...value, resource: s.resource, name: s.name }];
	},
	/**
	 * Puts the symbol into the session holding `value`, and returns its key. Attaching what the session holds already stacks it,
	 * so that one `detach` leaves it.
	 */
	put(this: void, session: Session, s: KeySymbol, value: SessionValue = AnyValue): string {
		const key = keyOf(s);
		const stacked = s.resource === CellResource.Attached && session.has(key);
		session.set(key, { ...value, resource: s.resource, name: s.name, ...stacked ? { stacked: true } as const : {} });
		return key;
	},
	/** the keys of {@link KnitSkips} */
	knitSkips: KnitSkips.map(keyOf)
};


export const KnitrOptions = new Map<string, Readonly<Record<string, KnitrOption>>>([['opts_chunk', ChunkOptions], ['opts_knit', KnitOptions]]);

/** Whether the cell starts with the state `name` afresh, as its runner gives each cell (see {@link RunnerFreshState}), unless the options set in `session` keep it. */
export function startsAfresh(runner: CellRunner | undefined, name: string, session: Session = new Map()): boolean {
	const fresh = freshStateOf(runner, name);
	return fresh !== undefined && !(fresh.keptBy ?? []).some(o => session.has(keyOf(KnitOptions[o].state)));
}

/** A part of the global state a notebook depends on across cells (see {@link trackedState}), as the session holds it. */
export interface TrackedState {
	/** the file, or other state, it stands for */
	readonly symbol: CellSymbol
	/** the package a search path entry is */
	readonly entry?: string
}

/**
 * The global state a notebook depends on across cells: a keyed entry (`option:digits`), a file, the random seed,
 * or the working directory. The coarse rest (all options, every file, the output stream) would tie every cell to every other.
 */
export function trackedState(state: AmbientStateName): TrackedState | undefined {
	const bare = AmbientStateName.bareName(state);
	if(state === AmbientStateName.rng || state === AmbientStateName.workingDirectory) {
		return { symbol: resource(CellResource.State, bare) };
	}
	const entry = AmbientStateName.entryOf(state);
	if(entry === undefined || entry.unnamed || entry.state === EntryState.Sink) {
		return undefined;
	} else if(entry.state === EntryState.File) {
		return { symbol: resource(CellResource.File, entry.key) };
	}
	return {
		symbol: resource(CellResource.State, bare),
		...entry.state === KeyedState.SearchPath ? { entry: entry.key } : {}
	};
}

/** A set of cells, bit `i` standing for cell `i`, which stays small and hashes fast as a key of the states a search goes through. */
export type CellSet = bigint;

/** the cells of a set of cells */
export function* cellsIn(set: CellSet): Generator<CellIndex> {
	for(let i = 0; set !== 0n; i++, set >>= 1n) {
		if((set & 1n) === 1n) {
			yield i;
		}
	}
}

/** the set of the one cell `i` */
export const cellBit = (i: CellIndex): CellSet => 1n << BigInt(i);

/** the set of the cells in `order` */
export function setOfCells(order: Iterable<CellIndex>): CellSet {
	let set = 0n;
	for(const cell of order) {
		set |= cellBit(cell);
	}
	return set;
}

/** whether the set holds the cell */
export function holdsCell(set: CellSet, i: CellIndex): boolean {
	return ((set >> BigInt(i)) & 1n) === 1n;
}

/** the text of the entry, the same for entries of the same content whatever order their properties were built in */
function canonicalText(entry: SessionEntry): string {
	return JSON.stringify(entry, (_, value: unknown) => {
		if(typeof value !== 'object' || value === null || Array.isArray(value)) {
			return value;
		}
		return Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b)));
	});
}

/** the numbers of an entry fit this many below the number of its key, so that the pair is one number of at most 53 bits */
const EntriesPerKey = 2 ** 32;

/**
 * A value of the session and the key it is held under by number, the same for the same content, each turned into text once.
 * @example
 * ```ts
 * const numbers = new EntryNumbers();
 * numbers.numberOf(entry) === numbers.numberOf({ ...entry }); // true
 * ```
 */
export class EntryNumbers {
	private readonly numbers = new WeakMap<SessionEntry, number>();
	private readonly texts = new Map<string, number>();
	private readonly keys = new Map<string, number>();
	/** the numbers of the entries a state holds, kept to be reused by {@link stateKeyOf} */
	public readonly held: number[] = [];

	/** the number of the entry */
	public numberOf(entry: SessionEntry): number {
		let n = this.numbers.get(entry);
		if(n === undefined) {
			const text = canonicalText(entry);
			n = this.texts.get(text) ?? this.texts.size;
			this.texts.set(text, n);
			this.numbers.set(entry, n);
		}
		return n;
	}

	/** the number of the entry held under the key, which tells it from the same entry held under another key */
	public numberOfHeld(key: string, entry: SessionEntry): number {
		let k = this.keys.get(key);
		if(k === undefined) {
			k = this.keys.size;
			this.keys.set(key, k);
		}
		return k * EntriesPerKey + this.numberOf(entry);
	}
}

/** What a state of a search over the orders of cells is made of. */
export interface SearchState {
	/** the cells that ran, or those left */
	readonly cells:      CellSet
	/** the cell that ran last, where the next cell may move to depends on it */
	readonly last?:      CellIndex
	readonly session:    Session
	/** whether the key of the session decides what the rest of an order does, given the cells left, all keys do if omitted */
	readonly readLater?: (key: string, left: CellSet) => boolean
}

/** The key of a state: two paths that lead to the same key have the same orders to go on with. */
export function stateKeyOf(numbers: EntryNumbers, state: SearchState): string {
	const held = numbers.held;
	held.length = 0;
	for(const [key, entry] of state.session) {
		if(state.readLater === undefined || state.readLater(key, state.cells)) {
			held.push(numbers.numberOfHeld(key, entry));
		}
	}
	held.sort((a, b) => a - b);
	const last = state.last === undefined ? '' : String(state.last);
	return `${state.cells.toString(36)} ${last} ${held.join(',')}`;
}
