import { CellMoves, type CellRuns, RunsPerCell, mayMove, repeats } from './runs-per-cell';
import { CellRunner, RunnerFreshState, freshStateOf } from '../project/plugins/file-plugins/files/cell-runner';
import { uniqueArray } from '../util/collections/arrays';
import { UnionFind } from '../util/collections/union-find';
import { log10BigInt, log10Factorial } from '../util/numbers';
import seedrandom from 'seedrandom';
import { AnyValue, KeptStates, type KeySymbol, KnitSkips, type Session, SessionKey } from './cell-states';
import { type CellEffect, type CellFacts, type CellIndex, type CellNeed, CellResource, type CellSymbol, SymbolKind, variable } from './cell-facts-model';
import { bindingOf, keysOf, missingIn, run, wantedSymbols } from './cell-session';
import { getOrSet } from '../util/collections/defaultmap';
import { countOrders, mayComplete, ranMust, runsOf } from './order-search';

/** The exact number of orders that run every cell once (see {@link countOrdersOverStates}), `log10` of it (`null` if there is none), and how many states the count went through. */
export interface ExactOrderCount {
	readonly count:  bigint
	readonly log10:  number | null
	/** the count as a number, if it is below 2^53 */
	readonly exact?: number
	readonly states: number
}

/** Who reads and who writes each key of the session (see {@link sessionAccess}). */
export interface SessionAccess {
	readonly readers: ReadonlyMap<string, ReadonlySet<CellIndex>>
	readonly writers: ReadonlyMap<string, ReadonlySet<CellIndex>>
	/** for each key, the cells that read it through their needs alone, with those needs */
	readonly byNeeds: ReadonlyMap<string, ReadonlyMap<CellIndex, readonly CellNeed[]>>
	/** what each key stands for */
	readonly symbols: ReadonlyMap<string, KeySymbol>
}

/** Collects who reads and who writes what of the session, see {@link sessionAccess}. */
class AccessCollector {
	public readonly readers = new Map<string, Set<CellIndex>>();
	public readonly writers = new Map<string, Set<CellIndex>>();
	public readonly byNeeds = new Map<string, Map<CellIndex, CellNeed[]>>();
	public readonly symbols = new Map<string, KeySymbol>();
	/** the reads no need alone is behind */
	private readonly otherwise = new Map<string, Set<CellIndex>>();

	private keyOf(symbol: KeySymbol): string {
		const key = SessionKey.of(symbol);
		this.symbols.set(key, symbol);
		return key;
	}

	/** the cell reads the symbol, whatever else it does */
	public read(cell: CellIndex, symbol: KeySymbol): void {
		const key = this.keyOf(symbol);
		getOrSet(this.readers, key, () => new Set()).add(cell);
		getOrSet(this.otherwise, key, () => new Set()).add(cell);
	}

	/** the cell reads the symbol for the need */
	public readFor(cell: CellIndex, symbol: KeySymbol, need: CellNeed): void {
		const key = this.keyOf(symbol);
		getOrSet(this.readers, key, () => new Set()).add(cell);
		const byCell = getOrSet(this.byNeeds, key, () => new Map<CellIndex, CellNeed[]>());
		getOrSet(byCell, cell, () => []).push(need);
	}

	public write(cell: CellIndex, symbol: KeySymbol): void {
		getOrSet(this.writers, this.keyOf(symbol), () => new Set()).add(cell);
	}

	/** the cell writes the symbol and reads it, as removing what is not there (or binding what is) changes nothing */
	public touch(cell: CellIndex, symbol: KeySymbol): void {
		this.write(cell, symbol);
		this.read(cell, symbol);
	}

	/** what a cell reads for needs alone does not count where it reads it for more */
	public finish(): SessionAccess {
		this.otherwise.forEach((cells, key) => cells.forEach(i => this.byNeeds.get(key)?.delete(i)));
		return this;
	}
}

/**
 * The cells that may read and that may write each key of the session, `undefined` for an effect it does not know. A cell
 * reads all {@link missingIn} and {@link run} look up: its needs, lacks, bans and what they do not count `unless`, as
 * {@link wantedSymbols} looks them up with the names any binding binds, knitr's chunk options and `knit_exit`, the package
 * options keeping state, and what its effects read (the name `when` binds, the `alias`, and what a binding of a `part`,
 * of the search path, or a removal finds). A soft need is no read unless some need or effect of the cell belongs to a
 * function body or binds a function a call returned (`of`): it never stops the cell nor what the cell does, and only
 * decides through the functions it binds (see {@link liveDefinitions}) which of those count. A cell writes what it binds
 * or removes, `rm(list = ls())` any name of the global environment, and the state its runner gives it afresh.
 */
export function sessionAccess(facts: readonly CellFacts[]): SessionAccess | undefined {
	const access = new AccessCollector();
	const clearing: CellIndex[] = [];
	for(const [i, f] of facts.entries()) {
		if(f.cell.runner === CellRunner.Knitr) {
			KnitSkips.forEach(s => access.read(i, s));
		}
		if(RunnerFreshState[f.cell.runner ?? CellRunner.Session].length > 0) {
			KeptStates.forEach(s => access.read(i, s));
		}
		const needs = [...f.needs, ...f.lacks, ...f.bans ?? []];
		const partly = needs.some(n => n.of !== undefined) || f.effects.some(e => e.of !== undefined || 'fns' in e && e.fns?.some(h => h.of !== undefined));
		for(const need of needs.filter(n => partly || n.soft !== true)) {
			for(const want of [...need.anyOf, ...need.unless ?? []]) {
				wantedSymbols(want).forEach(s => access.readFor(i, s, need));
			}
		}
		for(const e of f.effects) {
			if('binds' in e) {
				access.write(i, e.binds);
				if(e.part !== undefined || e.binds.resource === CellResource.Attached) {
					access.read(i, e.binds);
				}
				if(e.when !== undefined) {
					access.read(i, e.when);
				}
				if(e.alias !== undefined) {
					access.read(i, variable(e.alias, SymbolKind.Any));
				}
			} else if('bindsAny' in e || 'removes' in e) {
				access.touch(i, SessionKey.symbolOf(e) as KeySymbol);
			} else if('clears' in e) {
				clearing.push(i);
			} else {
				return undefined;
			}
		}
	}
	/* what a cell may remove of all the session has: any name of the global environment, and state its runner gives it afresh */
	for(const key of access.readers.keys()) {
		const symbol = access.symbols.get(key) as KeySymbol;
		if(symbol.resource === CellResource.Variable) {
			clearing.forEach(i => access.write(i, symbol));
		} else if(symbol.resource === CellResource.State) {
			facts.forEach((f, i) => {
				if(freshStateOf(f.cell.runner, symbol.name) !== undefined) {
					access.write(i, symbol);
				}
			});
		}
	}
	return access.finish();
}

/** The cells of a notebook that may interact through the session, see {@link interactionGroups}, each in the order of the notebook. */
export type CellGroup = readonly CellIndex[];

/** The groups of cells that interact (see {@link interactionGroups}), and for each cell the session keys it reads. */
export interface InteractionGroups {
	readonly groups: readonly CellGroup[]
	readonly reads:  readonly ReadonlySet<string>[]
}

/**
 * The cells that may interact through the session, in groups (each in the order of the notebook), `undefined` for an
 * effect it does not know: a key (see {@link sessionAccess}) ties the cells that read it to those that write it, and a
 * key no cell reads ties no cell, as nothing a cell runs or misses depends on it. So a cell runs and acts on the keys of
 * its group alone, and the orders of the notebook are the interleavings of those of its groups (as
 * {@link countOrdersOverStates} splits the cells left in each state). With the groups come the keys each cell reads.
 */
export function interactionGroups(facts: readonly CellFacts[]): InteractionGroups | undefined {
	const access = sessionAccess(facts);
	if(access === undefined) {
		return undefined;
	}
	const tied = new UnionFind(facts.length);
	const reads = facts.map(() => new Set<string>());
	for(const [key, read] of access.readers) {
		read.forEach(i => reads[i].add(key));
		const written = access.writers.get(key);
		if(written !== undefined) {
			const [first, ...rest] = [...read, ...written];
			rest.forEach(i => tied.join(i, first));
		}
	}
	return { groups: tied.groups(), reads };
}

/** A set of cells, bit `i` standing for cell `i`, which stays small and hashes fast as a key of the states a count goes through. */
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

/** what a reader sees of a value of the session: its kind and types, if it holds no function (`undefined` if it does, as then what counts may change) */
export const plainValue = (v: Pick<CellSymbol, 'kind' | 'types' | 'plain'> & { readonly fns?: readonly unknown[] }) => (v.fns ?? []).length > 0 ? undefined
	: `${v.kind ?? SymbolKind.Any} ${v.types ?? ''} ${v.types === undefined ? '' : v.plain === true ? 'plain' : v.plain ?? ''}`;

/** the plain value (see {@link plainValue}) an effect binds, `undefined` if it binds none, a function, or an alias */
function plainValueOf(e: CellEffect): string | undefined {
	if('binds' in e) {
		return e.alias === undefined ? plainValue({ ...e.binds, fns: e.fns }) : undefined;
	}
	return 'bindsAny' in e ? plainValue(AnyValue) : undefined;
}

/** the plain value (see {@link plainValue}) the cell writes under the key of the symbol whenever it writes there, `undefined` if it may write another, a function, or remove the key */
export function writesPlainly(f: CellFacts, symbol: KeySymbol): string | undefined {
	if(symbol.resource === CellResource.State && freshStateOf(f.cell.runner, symbol.name) !== undefined) {
		return undefined;
	}
	const key = SessionKey.of(symbol);
	let value: string | undefined;
	for(const e of f.effects) {
		const written = SessionKey.ofEffect(e);
		/* `rm(list = ls())` writes any name of the global environment */
		const touches = written === undefined ? symbol.resource === CellResource.Variable : written === key;
		if(!touches) {
			continue;
		}
		const now = plainValueOf(e);
		if(now === undefined || value !== undefined && value !== now) {
			return undefined;
		}
		value = now;
	}
	return value;
}

/** whether the cell, wherever it touches the key, only takes it away (a removal, `rm(list = ls())`, or state its runner gives it afresh), so that it never puts it there */
export function onlyRemoves(f: CellFacts, key: string): boolean {
	return f.effects.every(e => SessionKey.ofPut(e) !== key);
}

/** the count of orders after visiting `states` states, with the count as a number if it is one exactly */
function exactCount(count: bigint, states: number): ExactOrderCount {
	return {
		count,
		log10: count === 0n ? null : log10BigInt(count),
		...count < 2n ** 53n ? { exact: Number(count) } : {},
		states
	};
}

/** the set of the cells */
function setOf(cells: Iterable<CellIndex>): CellSet {
	let set = 0n;
	for(const i of cells) {
		set |= cellBit(i);
	}
	return set;
}

/** What ties the cells to a key of the session, see {@link countOrdersOverStates}. */
interface Tie {
	readonly key:      string
	readonly readers:  CellSet
	readonly writers:  CellSet
	/** who writes which plain value there */
	readonly plainly:  ReadonlyMap<string, CellSet>
	readonly byNeeds?: ReadonlyMap<CellIndex, readonly CellNeed[]>
	/** who only removes it */
	readonly removing: CellSet
}

/** What {@link countOrdersOverStates} is asked for. */
interface StateCountLimits {
	/** the most states the count goes through */
	readonly states: number
	/** when the count has to be done by, in milliseconds since the epoch */
	readonly end:    number
	readonly moves:  CellMoves
	/** whether the cells left split into parts that do not interact */
	readonly apart:  boolean
}

/** The keys that tie cells, with who writes which plain value there, as far as the cells that read them go. */
function tiesOf(facts: readonly CellFacts[], access: SessionAccess, readersOf: ReadonlyMap<string, CellSet>): Tie[] {
	const ties: Tie[] = [];
	for(const [key, cells] of access.writers) {
		const readers = readersOf.get(key);
		const symbol = access.symbols.get(key);
		if(readers === undefined || symbol === undefined) {
			continue;
		}
		const plainly = new Map<string, CellSet>();
		for(const i of cells) {
			const value = writesPlainly(facts[i], symbol);
			if(value !== undefined) {
				plainly.set(value, (plainly.get(value) ?? 0n) | cellBit(i));
			}
		}
		ties.push({
			key,
			readers,
			writers:  setOf(cells),
			plainly,
			byNeeds:  access.byNeeds.get(key),
			removing: setOf(cells.values().filter(i => onlyRemoves(facts[i], key)))
		});
	}
	return ties;
}

/** The count of {@link countOrdersOverStates}, with what it remembers of the states it went through. */
class StateCounter {
	private readonly facts:     readonly CellFacts[];
	private readonly each:      readonly RunsPerCell[];
	private readonly limits:    StateCountLimits;
	private readonly access:    SessionAccess | undefined;
	private readonly all:       CellSet;
	/** who reads each key (everyone, without the keys) */
	private readonly readersOf: ReadonlyMap<string, CellSet>;
	private readonly tieOf:     ReadonlyMap<string, Tie>;
	private readonly ties:      readonly Tie[];
	private readonly split:     boolean;
	private readonly order:     CellIndex[] = [];
	/** the count from each state */
	private readonly known = new Map<string, bigint>();
	/** a value of the session by number, the same for the same text, each value turned into text once */
	private readonly numbers = new WeakMap<object, number>();
	private readonly texts = new Map<string, number>();
	private steps = 0;
	private over = false;

	constructor(facts: readonly CellFacts[], each: readonly RunsPerCell[], limits: StateCountLimits) {
		this.facts = facts;
		this.each = each;
		this.limits = limits;
		this.all = (1n << BigInt(facts.length)) - 1n;
		this.access = sessionAccess(facts);
		this.readersOf = new Map(this.access?.readers.entries().map(([key, cells]) => [key, setOf(cells)]));
		this.ties = this.access === undefined ? [] : tiesOf(facts, this.access, this.readersOf);
		this.tieOf = new Map(this.ties.map(t => [t.key, t]));
		this.split = limits.apart && limits.moves === CellMoves.Any && this.access !== undefined;
	}

	/** the number of orders of all cells, `undefined` if the count went through too many states or took too long */
	public total(): ExactOrderCount | undefined {
		const total = this.count(this.all, new Map());
		return this.over ? undefined : exactCount(total, this.known.size);
	}

	/** whether every write left of the key puts back the plain value (see {@link writesPlainly}), or any plain value if none is given */
	private keeps(key: string, left: CellSet, value?: string): boolean {
		const tie = this.tieOf.get(key);
		if(tie === undefined) {
			return true;
		}
		const plain = value === undefined ? tie.plainly.values().reduce((a, b) => a | b, 0n) : tie.plainly.get(value) ?? 0n;
		return (tie.writers & left & ~plain) === 0n;
	}

	/**
	 * A need is met for good once the session binds what it wants to a plain value every write left puts back, and every
	 * key it may bind holds no function, now or after a write left. Then it stays met whatever runs, and as no function
	 * hangs on it, it decides nothing else (see liveDefinitions): the cells left that write its keys no longer matter to
	 * the cell that needs it, as a clause the assignment satisfies no longer ties its variables in a model counter.
	 * A need of the cell being absent (see CellNeed.absent) is never met for good, as a write may break it.
	 */
	private metForGood(need: CellNeed, left: CellSet, session: Session): boolean {
		const key = need.absent === true ? undefined : bindingOf(session, need);
		const held = key === undefined ? undefined : session.get(key);
		const value = held === undefined ? undefined : plainValue(held);
		if(key === undefined || value === undefined || !this.keeps(key, left, value)) {
			return false;
		}
		return need.anyOf.every(want => keysOf(want).every(k => {
			const entry = session.get(k);
			return (entry === undefined || plainValue(entry) !== undefined) && this.keeps(k, left);
		}));
	}

	/** whether the key ties no cell left: the session holds a plain value every write left puts back, or nothing and every write left only takes it away */
	private settled(tie: Tie, left: CellSet, session: Session): boolean {
		const written = tie.writers & left;
		const held = session.get(tie.key);
		if(held === undefined) {
			return (written & ~tie.removing) === 0n;
		}
		const value = plainValue(held);
		return value !== undefined && (written & ~(tie.plainly.get(value) ?? 0n)) === 0n;
	}

	/** the parts of the cells left that do not interact, each cell that ties no other one by itself */
	private parts(left: CellSet, session: Session): CellSet[] {
		let groups: CellSet[] = [];
		const met = new Map<CellNeed, boolean>();
		const metNow = (need: CellNeed) => met.get(need) ?? met.set(need, this.metForGood(need, left, session)).get(need);
		for(const tie of this.ties) {
			let read = tie.readers & left;
			const written = tie.writers & left;
			if(read === 0n || written === 0n || this.settled(tie, left, session)) {
				continue;
			}
			/* a cell reading the key only for needs met for good is no longer tied by it */
			tie.byNeeds?.forEach((needs, i) => {
				if((read & cellBit(i)) !== 0n && needs.every(metNow)) {
					read &= ~cellBit(i);
				}
			});
			if(read !== 0n) {
				let part = read | written;
				const apart: CellSet[] = [];
				for(const group of groups) {
					if((group & part) === 0n) {
						apart.push(group);
					} else {
						part |= group;
					}
				}
				groups = [...apart, part];
			}
		}
		const tied = groups.reduce((a, b) => a | b, 0n);
		return [...groups, ...cellsIn(left & ~tied).map(cellBit)];
	}

	private numberOf(value: object): number {
		let n = this.numbers.get(value);
		if(n === undefined) {
			const text = JSON.stringify(value);
			n = this.texts.get(text) ?? this.texts.size;
			this.texts.set(text, n);
			this.numbers.set(value, n);
		}
		return n;
	}

	/** a key no cell left reads cannot change what the rest of an order does, so the state forgets it */
	private readLater(key: string, left: CellSet): boolean {
		return ((this.readersOf.get(key) ?? (this.access === undefined ? this.all : 0n)) & left) !== 0n;
	}

	private stateKey(left: CellSet, session: Session, last: CellIndex | undefined): string {
		const held = session.entries()
			.filter(([key]) => this.readLater(key, left))
			.map(([key, value]) => `${key}\u0000${this.numberOf(value)}`)
			.toArray()
			.sort();
		return `${left.toString(36)} ${last ?? ''} ${held.join('\u0001')}`;
	}

	/** the orders of the cells left, as the cells of each part choose their places among those before */
	private countParts(parts: readonly CellSet[], session: Session): bigint {
		/* the small parts first, as one with no order makes the count 0 at once */
		const sized = parts.map(cells => ({ cells, size: BigInt(cellsIn(cells).reduce(n => n + 1, 0)) })).sort((a, b) => Number(a.size - b.size));
		let found = 1n;
		let ran = 0n;
		for(const { cells, size } of sized) {
			for(let k = 1n; k <= size; k++) {
				found = found * (ran + k) / k;
			}
			ran += size;
			found *= this.count(cells, session);
			if(found === 0n) {
				break;
			}
		}
		return found;
	}

	/** the orders of the cells left by the cell they run next, `undefined` once the count is over */
	private countNext(left: CellSet, session: Session): bigint | undefined {
		if(!mayComplete(this.facts, this.each, session, new Set(cellsIn(this.all & ~left)))) {
			return 0n;
		}
		let found = 0n;
		for(const i of cellsIn(left)) {
			/* the clock is read now and then only, it costs more than a step */
			this.over ||= ++this.steps % 64 === 0 && Date.now() > this.limits.end;
			if(this.over) {
				return undefined;
			}
			if(mayMove(this.limits.moves, this.order, i) && missingIn(session, this.facts[i]).every(n => n.soft)) {
				const next = new Map(session);
				run(next, this.facts[i]);
				this.order.push(i);
				found += this.count(left & ~cellBit(i), next);
				this.order.pop();
			}
		}
		return found;
	}

	private count(left: CellSet, session: Session): bigint {
		if(left === 0n) {
			return 1n;
		}
		const key = this.stateKey(left, session, this.limits.moves === CellMoves.Any ? undefined : this.order.at(-1));
		const have = this.known.get(key);
		if(have !== undefined || this.over) {
			return have ?? 0n;
		}
		const parts = this.split ? this.parts(left, session) : [left];
		const found = parts.length > 1 ? this.countParts(parts, session) : this.countNext(left, session);
		if(found === undefined) {
			return 0n;
		}
		this.over ||= this.known.size >= this.limits.states;
		this.known.set(key, found);
		return found;
	}
}

/**
 * Counts exactly the orders that run every cell once, as {@link countOrders} does without a limit, by a search over the
 * states of the session that remembers the count from each state, as model counters do with their components:
 * - The orders from a state are the sum, over each cell that may run next, of those from the state it leads to, as
 *   {@link missingIn} and {@link run} look at the session and nothing else, and {@link mayMove} at the last cell (with
 *   `moves`). A state from which some cell never may run (see {@link mayComplete}) has none.
 * - A state is the cells left and of the session only the keys they read (see {@link sessionAccess}), as no other key
 *   decides what they do; so on a fixed order of needs the states are the downsets of the needs.
 * - With `apart` (and `moves` allowing any), the cells left split into parts that do not interact: a key ties those left
 *   that read it to those left that write it, unless it is settled (the session holds it, and every write left puts back
 *   what a reader sees there, see {@link writesPlainly}, as a second `library(dplyr)` does, or the session does not hold it
 *   and every write left only takes it away, see {@link onlyRemoves}). Nor does it tie a cell that reads it only for needs
 *   met for good (the session binds what they want to a plain value no write left changes, and none of their keys holds a
 *   function now or later): they stay met whatever runs, as the needs of a call to a function any of several loaded packages
 *   may provide do once one of them is loaded. No cell of one part then sees
 *   what a cell of another does, so an order is valid iff its restriction to each part is (Mazurkiewicz traces), and the
 *   orders are the ways to interleave the parts, `n! / (n_1! ··· n_k!)`, times the product of their orders. As this holds
 *   in each state, cells that only read what a cell before set up count over the sum of their states, not their product.
 *
 * `undefined` unless every cell runs exactly once, or once the count went through more than `states` states or took
 * longer than `seconds`, so that the caller falls back to a bound (see {@link boundOrders}).
 */
export function countOrdersOverStates(facts: readonly CellFacts[], states: number, seconds = Infinity, runs: RunsPerCell | CellRuns = RunsPerCell.Once, moves = CellMoves.Any, apart = true): ExactOrderCount | undefined {
	const each = runsOf(facts, runs);
	if(each.some(r => r !== RunsPerCell.Once)) {
		return undefined;
	}
	if(!mayComplete(facts, each)) {
		return exactCount(0n, 0);
	} else if(facts.length === 0) {
		/* an order runs some cell, as {@link countOrders} counts them */
		return exactCount(0n, 1);
	}
	return new StateCounter(facts, each, { states, end: Date.now() + seconds * 1000, moves, apart }).total();
}

/**
 * Estimates how many orders run every cell `runs` asks for, moving as `moves` allows, as Knuth's estimator of the size of
 * a backtrack tree does: each of up to `probes` walks (for at most `seconds`) follows a random path of the orders and
 * counts each complete order on it as many times as there are paths like it (the product of the choices along the way).
 * The mean is unbiased, and the walks are the same for the same `seed`. `undefined` if a cell may run again, as there
 * are infinitely many orders then, or if no walk ran.
 */
export function estimateOrders(facts: readonly CellFacts[], probes: number, seconds = Infinity, runs: RunsPerCell | CellRuns = RunsPerCell.Once, moves = CellMoves.Any, seed = 1): number | undefined {
	const each = runsOf(facts, runs);
	if(each.some(repeats)) {
		return undefined;
	}
	const end = Date.now() + seconds * 1000;
	const random = seedrandom(String(seed));
	let total = 0, walks = 0;
	/* a walk cut short by the time would bias the estimate, so it does not count */
	walking: for(; walks < probes && Date.now() <= end; walks++) {
		const order: CellIndex[] = [];
		const session: Session = new Map();
		let sum = 0;
		for(let weight = 1; ;) {
			if(Date.now() > end) {
				break walking;
			}
			if(order.length > 0 && ranMust(each, order)) {
				sum += weight;
			}
			const next = facts.keys().filter(i => !order.includes(i) && mayMove(moves, order, i) && missingIn(session, facts[i]).every(n => n.soft)).toArray();
			if(next.length === 0) {
				break;
			}
			const i = next[Math.floor(random() * next.length)];
			run(session, facts[i]);
			order.push(i);
			weight *= next.length;
		}
		total += sum;
	}
	return walks === 0 ? undefined : total / walks;
}

/** An upper bound on the orders that run every cell once (see {@link boundOrders}): `log10` of it, and whether it is their exact number as far as the precedences go. */
export interface OrderBound {
	readonly log10: number
	readonly exact: boolean
}

/** the most steps (downsets times cells) the exact count of the orders of a part of the precedences takes, past which it bounds them instead */
export const MaxDownsetSteps = 250_000;

/** For each cell, the cells it has to run after in every order that runs (see {@link precedences}). */
export type Precedences = readonly (readonly CellIndex[])[];

/**
 * The cells each cell has to run after in every order that runs all cells once without a cell missing what is not soft,
 * or `undefined` if no such order exists, as a cell needs what no other cell binds. A need tells so only if it counts
 * whenever the cell runs (not soft, no part of a function body, not one the cell needs absent or that something else
 * excuses) and the cell cannot be skipped or go on after failing (knitr's `eval`, `error`, or `knit_exit` set by a cell):
 * the session starts empty and only the effects of cells put a key there, so if just one other cell has an effect that
 * may put a key the need looks up, that cell ran before. A need several cells may satisfy adds nothing.
 */
export function precedences(facts: readonly CellFacts[]): Precedences | undefined {
	const putters = new Map<string, Set<CellIndex>>();
	for(const [i, f] of facts.entries()) {
		for(const e of f.effects) {
			const key = SessionKey.ofPut(e);
			if(key !== undefined) {
				getOrSet(putters, key, () => new Set()).add(i);
			}
		}
	}
	const knitSkips = SessionKey.knitSkips.some(k => putters.has(k));
	const after: CellIndex[][] = facts.map(() => []);
	for(const [j, f] of facts.entries()) {
		if(f.cell.tolerant === true || f.cell.runner === CellRunner.Knitr && knitSkips) {
			continue;
		}
		for(const need of f.needs) {
			if(need.soft === true || need.of !== undefined || need.absent === true || need.unless !== undefined) {
				continue;
			}
			const by = new Set(need.anyOf.flatMap(keysOf).flatMap(k => [...putters.get(k) ?? []]).filter(i => i !== j));
			if(by.size === 0) {
				return undefined;
			} else if(by.size === 1) {
				after[j].push(by.values().next().value as CellIndex);
			}
		}
	}
	return after.map(a => uniqueArray(a));
}

/** the linear extensions of the precedences among the `cells` (which `before` relates only among themselves): exactly by their downsets, if there are few enough */
export function countExtensions(cells: readonly CellIndex[], before: Precedences): bigint | undefined {
	const at = new Map(cells.map((c, k) => [c, k]));
	const pre = cells.map(c => before[c].map(p => 1n << BigInt(at.get(p) as number)).reduce((a, b) => a | b, 0n));
	let layer = new Map<bigint, bigint>([[0n, 1n]]), steps = 0;
	for(let size = 0; size < cells.length; size++) {
		steps += layer.size * cells.length;
		if(steps > MaxDownsetSteps) {
			return undefined;
		}
		const next = new Map<bigint, bigint>();
		for(const [down, ways] of layer) {
			for(let k = 0; k < cells.length; k++) {
				const bit = 1n << BigInt(k);
				if((down & bit) === 0n && (pre[k] & down) === pre[k]) {
					const to = down | bit;
					next.set(to, (next.get(to) ?? 0n) + ways);
				}
			}
		}
		layer = next;
	}
	return layer.values().next().value ?? 0n;
}

/** `log10` of a bound on the linear extensions of the precedences among the `cells`: those of the chains of a greedy partition into chains, the longest path left first */
export function chainBound(cells: readonly CellIndex[], before: Precedences): number {
	const left = new Set(cells);
	const chains: number[] = [];
	while(left.size > 0) {
		/* cells in topological order, then the longest path among those left */
		const best = new Map<CellIndex, number>(), prev = new Map<CellIndex, CellIndex>();
		const done = new Set<CellIndex>(), topo: CellIndex[] = [];
		const visit = (c: CellIndex) => {
			const stack: [CellIndex, number][] = [[c, 0]];
			while(stack.length > 0) {
				const top = stack[stack.length - 1];
				const ps = before[top[0]];
				if(top[1] < ps.length) {
					const p = ps[top[1]++];
					if(left.has(p) && !done.has(p)) {
						done.add(p);
						stack.push([p, 0]);
					}
				} else {
					stack.pop();
					topo.push(top[0]);
				}
			}
		};
		for(const c of left) {
			if(!done.has(c)) {
				done.add(c);
				visit(c);
			}
		}
		let end = topo[0];
		for(const c of topo) {
			let length = 1;
			for(const p of before[c]) {
				if(left.has(p) && (best.get(p) as number) + 1 > length) {
					length = (best.get(p) as number) + 1;
					prev.set(c, p);
				}
			}
			best.set(c, length);
			if(length > (best.get(end) as number)) {
				end = c;
			}
		}
		chains.push(best.get(end) as number);
		for(let c: CellIndex | undefined = end; c !== undefined; c = prev.get(c)) {
			left.delete(c);
		}
	}
	return log10Factorial(cells.length) - chains.reduce((s, c) => s + log10Factorial(c), 0);
}

/**
 * An upper bound on how many orders run every cell once without a cell missing what is not soft, as {@link countOrders}
 * counts them with {@link RunsPerCell.Once} (moving as it likes; restricted moves only allow fewer): the orders of the
 * cells that keep the precedences every such order keeps (a cell needs what only one other cell may bind), counted
 * exactly over the downsets of each connected part of the precedences while they are few, else bounded by a partition
 * of the part into chains (`n!` over the product of the factorials of the chain lengths). Returns `log10` of the bound,
 * `-Infinity` if no order runs (the precedences form a cycle, or a cell needs what no other cell binds), and `exact` if
 * it is the number of orders that keep the precedences, which is still at least the number of orders that run.
 * `undefined` unless every cell runs exactly once.
 */
export function boundOrders(facts: readonly CellFacts[], runs: RunsPerCell | CellRuns = RunsPerCell.Once): OrderBound | undefined {
	if(runsOf(facts, runs).some(r => r !== RunsPerCell.Once)) {
		return undefined;
	}
	const before = precedences(facts);
	if(before === undefined) {
		return { log10: -Infinity, exact: true };
	}
	/* the connected parts of the precedences run interleaved in any way: the multinomial of their sizes times the orders of each */
	const connected = new UnionFind(facts.length);
	before.forEach((ps, j) => ps.forEach(p => connected.join(p, j)));
	const parts = connected.groups();
	/* a cycle: some cell never has all cells it runs after run before it */
	const indegree = before.map(ps => ps.length), queue = indegree.flatMap((d, i) => d === 0 ? [i] : []);
	const follows: CellIndex[][] = facts.map(() => []);
	before.forEach((ps, j) => ps.forEach(p => follows[p].push(j)));
	for(let k = 0; k < queue.length; k++) {
		follows[queue[k]].forEach(j => --indegree[j] === 0 ? queue.push(j) : undefined);
	}
	if(queue.length < facts.length) {
		return { log10: -Infinity, exact: true };
	}
	let log10 = log10Factorial(facts.length), exact = true;
	for(const cells of parts) {
		log10 -= log10Factorial(cells.length);
		if(cells.length < 3) {
			continue;
		}
		const counted = countExtensions(cells, before);
		if(counted === undefined) {
			exact = false;
			log10 += chainBound(cells, before);
		} else {
			log10 += log10BigInt(counted);
		}
	}
	return { log10: Math.min(log10, log10Factorial(facts.length)), exact };
}
