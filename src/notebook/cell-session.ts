import type { NodeId } from '../r-bridge/lang-4.x/ast/model/processing/node-id';
import { CellRunner, RunnerFreshState } from '../project/plugins/file-plugins/files/cell-runner';
import type { SourceRange } from '../util/range';
import { AnyName, type ChunkOption, ChunkOptions, type KeySymbol, KnitExitState, KnitOptions, type Session, type SessionEntry, SessionKey, startsAfresh } from './cell-states';
import { type CellEffect, type CellFacts, type CellIndex, type CellNeed, CellResource, type CellSymbol, type NotebookCell, SymbolKind, clearsName, lookups, matches, takes, variable } from './cell-facts-model';

/** The key of what the session binds that satisfies `need`, if it binds any: the name itself, or for a variable whatever binds any name (`load`). */
export function bindingOf(session: Session, need: Pick<CellNeed, 'anyOf'>): string | undefined {
	for(const want of need.anyOf) {
		for(const key of keysOf(want)) {
			const have = session.get(key);
			if(have !== undefined && matches(want.kind, have.kind ?? SymbolKind.Any) && takes(want, have)) {
				return key;
			}
		}
	}
	return undefined;
}

/** the symbols the session may hold what is wanted as: where {@link lookups} finds it, and for a variable what binds any name there */
export function wantedSymbols(want: CellSymbol): readonly KeySymbol[] {
	return lookups(want).flatMap(resource => [
		{ resource, name: want.name, maybe: want.maybe },
		...want.resource === CellResource.Variable ? [{ resource, name: AnyName }] : []
	]);
}

/** the session keys that may bind what is wanted, in the order {@link bindingOf} tries them */
export function keysOf(want: CellSymbol): readonly string[] {
	return wantedSymbols(want).map(SessionKey.of);
}

/** whether the session binds what the need wants (or, for an absent need, does not), or what it does not count without */
export function satisfied(session: Session, need: CellNeed): boolean {
	const binds = bindingOf(session, need) !== undefined;
	if(binds !== (need.absent === true)) {
		return true;
	}
	return need.unless !== undefined && bindingOf(session, { anyOf: need.unless }) !== undefined;
}

/** the function definitions a cell running in the session calls: those a need that counts is bound to, as the call of the name resolves to whatever it is bound to then */
export function liveDefinitions(session: Session, needs: readonly CellNeed[]): ReadonlySet<NodeId> {
	const live = new Set<NodeId>();
	for(let grew = true; grew;) {
		const before = live.size;
		for(const need of needs) {
			if(need.of !== undefined && !live.has(need.of)) {
				continue;
			}
			const key = bindingOf(session, need);
			session.get(key === undefined ? '' : key)?.fns?.forEach(h => live.add(h.fn));
		}
		grew = live.size > before;
	}
	return live;
}

/** whether the need or effect counts as the cell runs, as it is no part of a function body or the cell calls that function (see {@link liveDefinitions}) */
export function counts(live: ReadonlySet<NodeId>): (n: { readonly of?: NodeId }) => boolean {
	return n => n.of === undefined || live.has(n.of);
}

/** whether no need or effect hangs on a function body, so all of them count whatever the cell calls */
function hangsOnNothing(needs: readonly CellNeed[], effects: readonly CellEffect[] = []): boolean {
	const heldOf = (e: CellEffect) => 'binds' in e && e.fns?.some(h => h.of !== undefined) === true;
	return needs.every(n => n.of === undefined) && effects.every(e => e.of === undefined && !heldOf(e));
}

/** the needs of a cell running in the session: a read of a function body counts only if the cell calls that function */
export function liveNeeds(session: Session, needs: readonly CellNeed[]): readonly CellNeed[] {
	return hangsOnNothing(needs) ? needs : needs.filter(counts(liveDefinitions(session, needs)));
}

/** whether a cell before set the chunk option for the knitted cell, unless its own header sets it */
export function chunkOption(session: Session, cell: NotebookCell, option: ChunkOption): boolean {
	if(cell.runner !== CellRunner.Knitr) {
		return false;
	}
	if(option === 'eval' && session.has(SessionKey.of(KnitExitState))) {
		return true;
	}
	return cell.sets?.includes(option) !== true && session.has(SessionKey.of(ChunkOptions[option].state));
}

/** whether knitting goes on after the knitted cell fails, as its options or a cell before say `error = TRUE` */
export function continues(session: Session, cell: NotebookCell): boolean {
	return cell.tolerant === true || chunkOption(session, cell, 'error');
}

/** what a cell needs, with what it must not find if it has any and with what it lacks if asked to */
function wantedBy(facts: CellFacts, withLacks: boolean): readonly CellNeed[] {
	if(facts.bans === undefined && !withLacks) {
		return facts.needs;
	}
	return [...facts.needs, ...facts.bans ?? [], ...withLacks ? facts.lacks : []];
}

/** what the cell misses when it runs in the session: nothing if knitr does not run it, and only softly if knitting goes on after it fails */
export function missingIn(session: Session, facts: CellFacts, withLacks = false): CellNeed[] {
	if(chunkOption(session, facts.cell, 'eval')) {
		return [];
	}
	const missing = liveNeeds(session, wantedBy(facts, withLacks)).filter(n => !satisfied(session, n));
	return continues(session, facts.cell) ? missing.map(n => ({ ...n, soft: true })) : missing;
}

/** Whether the code `a` is done before `b` starts, `a` being anywhere if not known. */
export function doneBefore(a: SourceRange | undefined, b: SourceRange): boolean {
	return a === undefined || a[2] < b[0] || a[2] === b[0] && a[3] < b[1];
}

/** a need with the place the code reading it is at */
type PlacedNeed = CellNeed & { readonly range: SourceRange };

/** whether the effect is done before the code of each need that fails starts, or, if knitting goes on after a failure, is in another unit of expressions than it */
function doneBeforeFailures(e: CellEffect, failing: readonly PlacedNeed[], tolerant: boolean): boolean {
	return failing.every(n => {
		if(tolerant && n.unit !== undefined && n.unit !== e.unit) {
			return true;
		}
		return doneBefore(e.range, n.range);
	});
}

/** the binding of the session the effect makes, and its key, unless it binds only what the session does not hold */
function bind(session: Session, e: Extract<CellEffect, { binds: CellSymbol }>, live: (n: { readonly of?: NodeId }) => boolean): string | undefined {
	if(e.when !== undefined && !session.has(SessionKey.of(e.when))) {
		return undefined;
	}
	const alias = e.alias === undefined ? undefined : session.get(SessionKey.of(variable(e.alias, SymbolKind.Any)));
	const kept = e.part === undefined ? [] : session.get(SessionKey.of(e.binds))?.fns?.filter(h => e.part === true || h.at !== e.part) ?? [];
	const placed = alias === undefined ? e.fns?.filter(live) : alias.fns;
	const typed = e.binds.types === undefined ? {} : { types: e.binds.types, plain: e.binds.plain };
	return SessionKey.put(session, e.binds, { kind: e.binds.kind, ...typed, fns: [...kept, ...placed ?? []] });
}

/** the options of knitr that keep state for the next chunk, which the session holds */
function keptOptionsIn(session: Session): Session {
	return new Map(Object.values(KnitOptions).filter(o => session.has(SessionKey.of(o.state))).map(o => SessionKey.entry(o.state)));
}

/**
 * Runs the cell in the session as run `at`, noting in `by` which run bound what. A cell lacking what it needs stops at the
 * first read it lacks, doing nothing it is not done with before, and with knitr's `error = TRUE` goes on with the next unit of expressions.
 */
export function run(session: Session, facts: CellFacts, at = -1, by = new Map<string, number>()): void {
	if(chunkOption(session, facts.cell, 'eval')) {
		return;
	}
	const knitted = facts.cell.runner === CellRunner.Knitr;
	const started = knitted ? keptOptionsIn(session) : session;
	const needs = facts.bans === undefined ? [...facts.needs, ...facts.lacks] : [...facts.needs, ...facts.lacks, ...facts.bans];
	const live = hangsOnNothing(needs, facts.effects) ? () => true : counts(liveDefinitions(session, needs));
	const failing = needs.filter((n): n is PlacedNeed => live(n) && !n.soft && n.range !== undefined && !satisfied(session, n));
	const tolerant = continues(session, facts.cell);
	for(const e of facts.effects) {
		if(!live(e) || !doneBeforeFailures(e, failing, tolerant)) {
			continue;
		}
		if('binds' in e) {
			const key = bind(session, e, live);
			if(key !== undefined) {
				by.set(key, at);
			}
		} else if('bindsAny' in e) {
			by.set(SessionKey.put(session, { resource: e.bindsAny, name: AnyName }), at);
		} else if(facts.cell.maybe) {
			continue;
		} else if('removes' in e) {
			const key = SessionKey.of(e.removes);
			if(!session.get(key)?.stacked) {
				session.delete(key);
			}
		} else {
			removeWhere(session, entry => entry.resource === CellResource.Variable && clearsName(e, entry.name));
		}
	}
	if(RunnerFreshState[facts.cell.runner ?? CellRunner.Session].length > 0) {
		const afresh = (name: string) => startsAfresh(facts.cell.runner, name, started) || startsAfresh(facts.cell.runner, name, session);
		removeWhere(session, entry => entry.resource === CellResource.State && afresh(entry.name));
	}
}

/** removes what the session holds that the test tells of */
function removeWhere(session: Session, test: (entry: SessionEntry) => boolean): void {
	const removed: string[] = [];
	for(const [key, entry] of session) {
		if(test(entry)) {
			removed.push(key);
		}
	}
	for(const key of removed) {
		session.delete(key);
	}
}

/** A cell that lacked something when it ran, `at` being its place in the order. */
export interface OrderFailure {
	readonly cell:    CellIndex
	readonly at:      number
	readonly missing: readonly CellNeed[]
}

/** Runs the cells in `order` in one fresh session and reports each cell that needs something the session lacks when it runs. */
export function checkOrder(facts: readonly CellFacts[], order: readonly CellIndex[]): OrderFailure[] {
	const session: Session = new Map();
	return order.flatMap((cell, at) => {
		const missing = missingIn(session, facts[cell]);
		run(session, facts[cell]);
		return missing.length > 0 ? [{ cell, at, missing }] : [];
	});
}

/** The session as a fresh one holds it after some cells ran, as {@link sessionsAlong} hands it out. */
export type OrderSession = ReadonlyMap<string, SessionEntry>;

/** The sessions along `order` in a fresh session: the one before the first cell, after the first, and so on, as {@link checkOrder} runs them. */
export function sessionsAlong(facts: readonly CellFacts[], order: readonly CellIndex[]): OrderSession[] {
	const session: Session = new Map();
	const along: OrderSession[] = [new Map(session)];
	for(const cell of order) {
		run(session, facts[cell]);
		along.push(new Map(session));
	}
	return along;
}

/**
 * Whether `order` runs without a cell missing what is not soft, as {@link checkOrder} tells, given that its first `start`
 * cells ran into `session` (see {@link sessionsAlong}) without; it stops at the first cell that misses something.
 */
export function runsFrom(facts: readonly CellFacts[], order: readonly CellIndex[], start = 0, session: OrderSession = new Map()): boolean {
	const now: Session = new Map(session);
	for(let at = start; at < order.length; at++) {
		if(missingIn(now, facts[order[at]]).some(n => !n.soft)) {
			return false;
		}
		run(now, facts[order[at]]);
	}
	return true;
}
