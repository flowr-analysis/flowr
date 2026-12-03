import { AmbientStateName, KeyedState, UnknownKey } from '../dataflow/environments/ambient-state-name';
import { type CellRunner, RunnerFreshState, freshStateOf } from '../project/plugins/file-plugins/files/cell-runner';
import type { RValueTypes } from '../dataflow/environments/guard-facts';
import { ErrorTolerantValues, NonExecutableEvalValues } from '../project/plugins/file-plugins/files/flowr-rmarkdown-file';
import { type CellEffect, CellResource, type CellSymbol, type HeldFunction, SymbolKind, resource } from './cell-facts-model';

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

export const stacks = (session: Session, symbol: KeySymbol) => symbol.resource === CellResource.Attached && session.has(keyOf(symbol)) ? { stacked: true } as const : {};

export const PlotState = resource(CellResource.State, 'plot');

/** the state of warnings being errors, which `options(warn = 2)` surely puts the session in */
export const WarnsAsErrorsState = resource(CellResource.State, AmbientStateName.warnsAsErrorsSurely.slice(1));

export const WarnLevelState = resource(CellResource.State, 'option:warn');

export const DeviceState = resource(CellResource.State, AmbientStateName.deviceOpener.slice(1));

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
	entry(this: void, s: KeySymbol, value: Pick<SessionEntry, 'kind'> = AnyValue): readonly [string, SessionEntry] {
		return [keyOf(s), { ...value, resource: s.resource, name: s.name }];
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
	if(state === AmbientStateName.rng || state === AmbientStateName.workingDirectory) {
		return { symbol: resource(CellResource.State, state.slice(1)) };
	}
	const entry = AmbientStateName.entryOf(state);
	if(entry === undefined || entry.key.split(':').at(-1) === UnknownKey || entry.state === 'sink') {
		return undefined;
	} else if(entry.state === 'file') {
		return { symbol: resource(CellResource.File, entry.key) };
	}
	return {
		symbol: resource(CellResource.State, state.slice(1)),
		...entry.state === KeyedState.SearchPath ? { entry: entry.key } : {}
	};
}
