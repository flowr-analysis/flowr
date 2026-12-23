import type { BaseQueryFormat, BaseQueryResult, BasicQueryData } from '../../base-query-format';
import Joi from 'joi';
import { queryHeader } from '../../query-print';
import type { ParsedQueryLine, QueryResults, SupportedQuery } from '../../query';
import { bold, italic, faint, color, Colors, type OutputFormatter, type Printable } from '../../../util/text/ansi';
import { RVersion, type VersionString } from '../../../util/r-version';
import { uniqueArray } from '../../../util/collections/arrays';
import { Identifier, type BrandedIdentifier, type BrandedNamespace } from '../../../dataflow/environments/identifier';
import { helpPageUrl } from '../signature-query/signature-query-executor';
import type { ReplOutput } from '../../../cli/repl/commands/repl-main';
import { VersionSelection, type FlowrConfig } from '../../../config';
import { type OrphanReason, assignmentsOf, declaredDependenciesOf, collectOrphanUsage, collectUsage, dateCutoff, DefaultExplodeLimit, defaultTargets, intersectSurvivors, isoDay, countRunnableCombinations, DefaultFixpointIterations, enforceArcConsistency, NoDisabledSources, orderedCandidatesOf, VersionSpace, type ConstraintSource, type CountFactor, type DerivedConstraint, type OrderedCandidates, type SurvivingEntries } from '../../../project/dependency-version-space';
import type { RVersionOrigin } from '../../../project/context/flowr-analyzer-context';
import type { Range } from 'semver';
import { compareByCodeUnit } from '../../../util/text/strings';
import { metaSince } from '../../query-meta';
import { compactRecord } from '../../../util/objects';
import { VisualizeFunctions } from '../dependencies-query/function-info/visualize-functions';
import type { AstIdMap } from '../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import type { NodeId } from '../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { SourceRange } from '../../../util/range';
import { Record } from '../../../util/record';
import { getOrSet } from '../../../util/collections/defaultmap';

/** flowR's curated builtin-library function to package map (e.g. `ggplot` to `ggplot2`), disambiguating an orphan call several packages re-export */
const BuiltinLibraryByFunction: ReadonlyMap<BrandedIdentifier, BrandedNamespace> = new Map(
	VisualizeFunctions.filter(f => f.package !== undefined).map(f => [f.name, f.package as BrandedNamespace])
);

/** the sources `query` disables: `clean` is sugar for disabling `declared`+`transitive`, `disabled` adds any others by name */
function disabledSources(query: GuessDepVersionsQuery): ReadonlySet<ConstraintSource> {
	if(!query.clean && !query.disabled?.length) {
		return NoDisabledSources;
	}
	return new Set([...(query.clean ? (['declared', 'transitive'] as const) : []), ...(query.disabled ?? [])]);
}

/** the `line:column` of a node (prefixed by its file when there is one), for pointing evidence at the code */
type Locator = (id: NodeId | undefined) => string | undefined;

function locatorOf(idMap: AstIdMap): Locator {
	return id => {
		const node = id === undefined ? undefined : idMap.get(id);
		const at = SourceRange.ownFromNode(node);
		return at === undefined ? undefined : `${node?.info.file ? node.info.file + ':' : ''}${at[0]}:${at[1]}`;
	};
}

/** collects and deduplicates provenance-carrying constraints, resolving their call site to a location */
class EvidenceCollector {
	private readonly seen = new Set<string>();
	public readonly list: GuessVersionEvidence[] = [];

	constructor(private readonly locate: Locator) {}

	public readonly add = (c: DerivedConstraint): void => {
		const key = `${c.source}|${c.origin}|${c.bound ?? ''}|${c.detail}`;
		if(this.seen.has(key)) {
			return;
		}
		this.seen.add(key);
		this.list.push(compactRecord({ ...c, location: this.locate(c.at) }));
	};
}

/** merge several guess-dep-versions queries into one: union the packages, keep the tightest (earliest date, smallest cap) */
function mergeQueries(queries: readonly GuessDepVersionsQuery[]): GuessDepVersionsQuery {
	if(queries.length === 1) {
		return queries[0];
	}
	const packages = new Set<BrandedNamespace>();
	let anyAll = false;
	let earliestDate: string | undefined, earliestTime = Infinity, anyDate: string | undefined;
	let maxCandidates: number | undefined;
	let maxIterations: number | undefined;
	let explode: GuessDepVersionsQuery['explode'];
	const disabled = new Set<ConstraintSource>();
	let anyClean = false;
	for(const q of queries) {
		if(q.packages) {
			for(const p of q.packages) {
				packages.add(p);
			}
		} else {
			anyAll = true;
		}
		if(q.date) {
			anyDate ??= q.date;
			const parsed = dateCutoff(q.date);
			if(parsed && parsed.getTime() < earliestTime) {
				earliestTime = parsed.getTime();
				earliestDate = q.date;
			}
		}
		if(q.maxCandidates !== undefined) {
			maxCandidates = maxCandidates === undefined ? q.maxCandidates : Math.min(maxCandidates, q.maxCandidates);
		}
		if(q.maxIterations !== undefined) {
			maxIterations = maxIterations === undefined ? q.maxIterations : Math.max(maxIterations, q.maxIterations);
		}
		explode ??= q.explode;
		anyClean ||= q.clean === true;
		for(const s of q.disabled ?? []) {
			disabled.add(s);
		}
	}
	// keep the tightest date, or any malformed date to report it
	const date = earliestDate ?? anyDate;
	return {
		type: 'guess-dep-versions',
		...(anyAll || packages.size === 0 ? {} : { packages: [...packages] }),
		...(date ? { date } : {}),
		...(maxCandidates !== undefined ? { maxCandidates } : {}),
		...(maxIterations !== undefined ? { maxIterations } : {}),
		...(explode ? { explode } : {}),
		...(anyClean ? { clean: true } : {}),
		...(disabled.size > 0 ? { disabled: [...disabled] } : {})
	};
}

/** format version range string from survivors and declared constraints, honest about gaps */
function rangeString(survivors: readonly string[], { nonContiguous, unsatisfiable }: { readonly nonContiguous: boolean, readonly unsatisfiable: boolean }, declaredRange: Range | undefined, declaredConstraints: readonly string[], cap: number): string {
	if(survivors.length === 0) {
		if(unsatisfiable) {
			return declaredConstraints.join(' ') || '<contradiction>';
		}
		return declaredRange ? declaredRange.raw : '*';
	}
	if(survivors.length === 1) {
		return survivors[0];
	}
	const min = survivors[0], max = survivors[survivors.length - 1];
	if(!nonContiguous) {
		return `>=${min} <=${max}`;
	}
	// a version between min and max was rejected, so `>=min <=max` would falsely imply it is acceptable: be explicit
	return survivors.length <= cap ? survivors.join(', ') : `${min}...${max} (${survivors.length} discrete)`;
}

/** what a guessed package is related to: the packages it shares a version with, and those its choice interacts with */
interface PackageRelations {
	readonly used:                boolean;
	readonly linkedWith?:         readonly BrandedNamespace[];
	readonly coupledWith?:        readonly string[];
	/** the undefined orphan functions that inferred this package (e.g. `ggplot()` inferring `ggplot2`), if any */
	readonly orphanFunctions?:    readonly BrandedIdentifier[];
	/** per such function, where the undefined call is and why it was pinned on this package */
	readonly orphanEvidence?:     readonly OrphanEvidenceView[];
	/** the other packages exporting those functions, each with the versions of it that would fit the calls */
	readonly orphanAlternatives?: readonly OrphanAlternativeView[];
}

/** build the reported guess for one package from its already-computed surviving versions and provenance */
function guessPackage(name: BrandedNamespace, cap: number, surviving: SurvivingEntries, evidence: EvidenceCollector, { used, linkedWith, coupledWith, orphanFunctions, orphanEvidence, orphanAlternatives }: PackageRelations): GuessedDependency {
	const { declaredRange, declaredConstraints, unsatisfiable } = surviving;
	const survivors = surviving.survivors.map(e => e.ver);
	const preSignature = surviving.preSignature.map(e => e.ver);
	// non-contiguous: the signature pass rejected a version that lies between the surviving min and max
	const nonContiguous = survivors.length > 1 && preSignature.some(v =>
		RVersion.compare(v, survivors[0]) > 0 && RVersion.compare(v, survivors[survivors.length - 1]) < 0 && !survivors.includes(v));
	const candidates = survivors.slice(0, cap);

	return compactRecord({
		package:            name,
		base:               surviving.base,
		declaredConstraints,
		range:              rangeString(survivors, { nonContiguous, unsatisfiable }, declaredRange, declaredConstraints, cap),
		minVersion:         survivors.length > 0 ? survivors[0] : undefined,
		maxVersion:         survivors.length > 0 ? survivors[survivors.length - 1] : undefined,
		candidateCount:     survivors.length,
		totalVersions:      surviving.total,
		constrained:        surviving.total !== undefined && survivors.length === surviving.total ? false : undefined,
		candidates:         candidates.length > 0 ? candidates : undefined,
		truncated:          survivors.length > cap ? true : undefined,
		evidence:           evidence.list,
		unsatisfiable:      unsatisfiable ? true : undefined,
		linkedWith:         linkedWith && linkedWith.length > 0 ? linkedWith : undefined,
		coupledWith:        coupledWith && coupledWith.length > 0 ? coupledWith : undefined,
		known:              surviving.known ? undefined : false,
		orphan:             orphanFunctions && orphanFunctions.length > 0 ? true : undefined,
		orphanFunctions:    orphanFunctions && orphanFunctions.length > 0 ? orphanFunctions : undefined,
		orphanEvidence:     orphanEvidence && orphanEvidence.length > 0 ? orphanEvidence : undefined,
		orphanAlternatives: orphanAlternatives && orphanAlternatives.length > 0 ? orphanAlternatives : undefined,
		used
	});
}

/** Executes a guess-dep-versions query. */
export async function executeGuessDepVersionsQuery(
	{ analyzer }: BasicQueryData, queries: readonly GuessDepVersionsQuery[]
): Promise<GuessDepVersionsQueryResult> {
	const start = Date.now();
	const query = mergeQueries(queries);

	const ctx = analyzer.inspectContext();
	const deps = ctx.deps;
	const sources = deps.signatureSources();
	if(sources.length === 0) {
		return {
			...metaSince(start),
			dependencies: [],
			message:      'No signature database is loaded; version guessing needs the signature database (see the Signature Database wiki).'
		};
	}

	let message: string | undefined;
	let cutoff: Date | undefined;
	if(query.date) {
		cutoff = dateCutoff(query.date);
		if(!cutoff) {
			message = `could not parse date '${query.date}', expected YYYY.MM.DD; ignoring the date bound`;
		}
	}
	// bound base packages by R only when the version is genuinely known; in `auto` mode with nothing detected, base tries every R release
	const rVersion = ctx.rVersionKnown ? (ctx.meta.getRVersion() ?? ctx.resolvedRVersion) : undefined;
	const rVersionOrigin = rVersion !== undefined ? ctx.rVersionOrigin : undefined;

	// the analyzed package guesses versions for its dependencies, not for itself
	const self = ctx.meta.getNamespace();
	const graph = (await analyzer.dataflow()).graph;
	const locate = locatorOf((await analyzer.normalize()).idMap);
	const usage = collectUsage(graph, deps);
	// fold orphan calls (`ggplot()` with ggplot2 neither declared nor loaded) into usage; a package the project does
	// not already know is flagged for downstream attachment (see collectOrphanUsage)
	const known = new Set<BrandedNamespace>([...deps.getDependencies().map(d => d.name), ...deps.declaredPackageNames()]);
	const orphans = collectOrphanUsage(graph, deps, usage, pkg => known.has(pkg), { self, builtinLibraryOf: name => BuiltinLibraryByFunction.get(name) });
	const sorted = (query.packages && query.packages.length > 0 ? [...query.packages] : defaultTargets(deps, usage)).filter(name => name !== self).sort();

	const disabled = disabledSources(query);
	const space = new VersionSpace({ deps, usage, cutoff, rVersion, disabled });
	const maxIterations = query.maxIterations ?? DefaultFixpointIterations;
	const transitive = space.refineTransitive(sorted, maxIterations);

	const cap = query.maxCandidates ?? DefaultCandidateCap;
	const explodeOrder = query.explode?.order ?? 'newest';

	const guessedAll = sorted.map(name => {
		const evidence = new EvidenceCollector(locate);
		const surviving = space.survivors(name, transitive.get(name) ?? [], evidence.add);
		return { name, evidence, surviving };
	});

	const initial = new Map(guessedAll.map(g => [g.name, g.surviving.survivors]));
	const { survivors: pruned, blockers } = query.clean || disabled.has('indirect')
		? { survivors: initial, blockers: new Map<BrandedNamespace, Map<BrandedNamespace, string>>() }
		: enforceArcConsistency(space, initial, maxIterations);
	guessedAll.forEach(g => {
		g.surviving = { ...g.surviving, survivors: pruned.get(g.name) ?? g.surviving.survivors };
		const max = g.surviving.survivors.at(-1)?.ver;
		for(const [partner, constraint] of blockers.get(g.name) ?? []) {
			if(max !== undefined) {
				g.evidence.add({ source: 'indirect', origin: `${partner} ${constraint}`, detail: `${g.name} capped by ${partner}`, bound: `<=${max}` });
			}
		}
	});

	// linked packages share one version: base/R group and configured groups; intersect survivor sets to keep them consistent
	const groups: readonly (readonly BrandedNamespace[])[] = [
		guessedAll.filter(g => g.surviving.base).map(g => g.name),
		...(ctx.config.solver.versionManagement?.linkedVersionGroups ?? [])
	];
	const linkedGroups: BrandedNamespace[][] = [];
	const linkedWith = new Map<BrandedNamespace, BrandedNamespace[]>();
	for(const group of groups) {
		const members = guessedAll.filter(g => group.includes(g.name));
		if(members.length > 1) {
			const shared = intersectSurvivors(members.map(m => m.surviving.survivors));
			for(const m of members) {
				m.surviving = { ...m.surviving, survivors: shared };
			}
			linkedGroups.push(members.map(m => m.name));
			for(const m of members) {
				linkedWith.set(m.name, members.filter(o => o !== m).map(o => o.name));
			}
		}
	}

	// a package is a counted factor only when a *real* constraint bears on it (declared/transitive/signature/indirect);
	// date/available narrowing alone must not promote an otherwise any-version package into the product, or a tighter
	// date cutoff could paradoxically grow the count by turning more packages into factors. A partial constraint does
	// count: it does not narrow the package on its own, but it does couple it to the package that declares it
	const reallyConstrained = (g: typeof guessedAll[number]): boolean => g.evidence.list.some(e => e.source === 'declared' || e.source === 'transitive' || e.source === 'signature' || e.source === 'indirect');
	// one factor per linked group (its members share a version) plus every other constrained package
	const grouped = new Set(linkedGroups.flat());
	const representatives = [
		...linkedGroups.map(group => guessedAll.find(g => group.includes(g.name))).filter(g => g !== undefined),
		...guessedAll.filter(g => !grouped.has(g.name) && (g.surviving.total ?? 0) > 0 && reallyConstrained(g))
	];
	const factors: CountFactor[] = representatives.map(g => ({ name: g.name, survivors: g.surviving.survivors.map(e => e.ver) }));
	const { total: runnableCombinations, couplings } = countRunnableCombinations(space, factors);
	const possibleCombinations = representatives.reduce((p, g) => p * (g.surviving.total ?? 1), 1);
	// the baseline the guess narrows down from: what the project already declares, before usage and interdependencies
	const anyDeclared = !disabled.has('declared') && representatives.some(g => g.surviving.declaredConstraints.length > 0);
	const declaredCombinations = anyDeclared ? representatives.reduce((p, g) => p * g.surviving.declared, 1) : undefined;
	// a coupled package's version is not free: report the partners, flagging one that only some versions impose
	const coupledWith = new Map<BrandedNamespace, string[]>();
	for(const c of couplings) {
		for(const [pkg, partner] of [[c.a, c.b], [c.b, c.a]]) {
			getOrSet(coupledWith, pkg, () => []).push(c.always ? partner : `${partner} (partial)`);
		}
	}

	// the packages an orphan could have meant instead, resolved in a space of their own so that reporting them
	// does not turn them into dependencies of the project; built only when an orphan actually had a choice
	const altSpace = orphans.alternativeUsage.size > 0
		? new VersionSpace({ deps, usage: orphans.alternativeUsage, cutoff, rVersion, disabled }) : undefined;
	const orphanAlternatives = (pkg: BrandedNamespace): OrphanAlternativeView[] => (orphans.alternatives.get(pkg) ?? []).map(alt => {
		const s = (altSpace as VersionSpace).survivors(alt, []);
		const versions = s.survivors.map(e => e.ver);
		return compactRecord({
			package:        alt,
			range:          rangeString(versions, { nonContiguous: false, unsatisfiable: s.unsatisfiable }, s.declaredRange, s.declaredConstraints, cap),
			minVersion:     versions[0],
			maxVersion:     versions[versions.length - 1],
			candidateCount: versions.length,
			totalVersions:  s.total
		});
	});

	const dependencies: GuessedDependency[] = [];
	const ordered: OrderedCandidates[] = [];
	for(const g of guessedAll) {
		const orphanCalls = [...orphans.attributed.get(g.name) ?? []].sort(([a], [b]) => compareByCodeUnit(a, b));
		dependencies.push(guessPackage(g.name, cap, g.surviving, g.evidence, {
			used:               usage.has(g.name),
			linkedWith:         linkedWith.get(g.name),
			coupledWith:        coupledWith.get(g.name),
			orphanFunctions:    orphanCalls.map(([fn]) => fn),
			orphanEvidence:     orphanCalls.map(([fn, call]) => compactRecord({ function: fn, location: locate(call.at), reason: call.reason, exporters: call.exporters })),
			orphanAlternatives: orphanAlternatives(g.name)
		}));
		const oc = query.explode ? orderedCandidatesOf(space.resolve(g.name).src, g.name, g.surviving, Record.get(query.explode.prefer, g.name), explodeOrder) : undefined;
		if(oc) {
			ordered.push(oc);
		}
	}

	const assignments = query.explode
		? [...assignmentsOf(ordered, query.explode.limit ?? DefaultExplodeLimit, declaredDependenciesOf(space))]
			.map(a => compactRecord({ versions: Object.fromEntries(a.versions), unverified: a.unverified }))
		: undefined;

	return compactRecord({
		...metaSince(start),
		dependencies,
		dateCutoff:       cutoff ? isoDay(cutoff) : undefined,
		rVersion,
		rVersionOrigin,
		versionSelection: ctx.config.solver.sigdb.versionSelection,
		runnableCombinations,
		possibleCombinations,
		declaredCombinations,
		linkedGroups:     linkedGroups.length > 0 ? linkedGroups : undefined,
		assignments,
		message
	});
}

/**
 * Guesses the possible version range of every dependency of a project by combining what the project *declares*
 * (a `DESCRIPTION` range, an `rproject.toml` entry, a lockfile pin, and their transitive constraints) with what
 * the code actually *does* (which package functions it calls and with which arguments, matched against the
 * {@link https://github.com/flowr-analysis/flowr/wiki/Signature-Database|signature database}). A named argument
 * a function only gained in some version raises the lower bound ("this parameter only existed from version X.Y,
 * so it must be at least X.Y"); an optional `date` caps every guess to releases available at that point in time,
 * and base-R packages are additionally bounded by the assumed/declared R version.
 */
export interface GuessDepVersionsQuery extends BaseQueryFormat {
	readonly type:           'guess-dep-versions';
	/** restrict the guess to these packages; omit to guess for every declared and used dependency */
	readonly packages?:      readonly BrandedNamespace[];
	/** only consider versions released on or before this day, written `YYYY.MM.DD` (also `YYYY` or `YYYY.MM`) */
	readonly date?:          string;
	/** cap the number of candidate versions listed per dependency in the result (default {@link DefaultCandidateCap}) */
	readonly maxCandidates?: number;
	/** bound both fixpoint loops (mutual transitive refinement and arc consistency), default {@link DefaultFixpointIterations} */
	readonly maxIterations?: number;
	/** ignore the project's declared constraints (`DESCRIPTION` ranges, lockfile pins, transitive requirements); guess purely from code usage and the date/R bounds */
	readonly clean?:         boolean;
	/** exclude these evidence sources from consideration entirely (repl: `--disabled` followed by their one-letter codes, e.g. `--disabled ds` for declared+signature) */
	readonly disabled?:      readonly ConstraintSource[];
	/** also explode the guessed space into concrete per-dependency version assignments (see {@link GuessExplodeOptions}) */
	readonly explode?:       GuessExplodeOptions;
}

/** how to explode the guessed constraint space into concrete version assignments */
export interface GuessExplodeOptions {
	/** iterate each dependency's versions newest-first (default) or oldest-first */
	readonly order?:  'newest' | 'oldest';
	/** a version to prefer per dependency when it survives the constraints (package name to version) */
	readonly prefer?: Readonly<Record<BrandedNamespace, VersionString>>;
	/** cap the number of combinations considered; the ones that cannot be loaded together are skipped, not returned */
	readonly limit?:  number;
}

/** one concrete version choice per resolvable dependency (`package -> version`) */
export interface VersionAssignmentView {
	readonly versions:    Readonly<Record<string, VersionString>>;
	/** see {@link VersionAssignment.unverified}: requirements on packages this assignment does not choose */
	readonly unverified?: readonly string[];
}

/** the default cap on how many surviving candidate versions are listed per dependency */
export const DefaultCandidateCap = 16;

/** where a single bound on a dependency's version came from (the {@link DerivedConstraint} source, from the resolver) */
export type GuessEvidenceSource = ConstraintSource;

/**
 * The resolver's {@link DerivedConstraint} with its {@link DerivedConstraint.at|call site} resolved to a readable
 * location, so the evidence answers not only "it must be `>= 4.2.0` because it calls `filter(.by=)`" but also where.
 */
export interface GuessVersionEvidence extends DerivedConstraint {
	/** the location of the call that carried the evidence, e.g. `12:3` or `helper.R:12:3` */
	readonly location?: string;
}

/** why a package is reported as an orphan: the call that would be undefined without it, and how it was picked */
export interface OrphanEvidenceView {
	/** the undefined function that is called, e.g. `ggplot` */
	readonly function:  string;
	/** where it is called, e.g. `12:3` */
	readonly location?: string;
	/** why this package and not another exporter of the name */
	readonly reason:    OrphanReason;
	/** how many packages export the name */
	readonly exporters: number;
}

/** one package an orphan call could have meant instead, with the versions of it that fit those calls */
export interface OrphanAlternativeView {
	readonly package:        string;
	/** the version range of this package that would accept the orphan calls, in the notation {@link GuessedDependency.range} uses */
	readonly range:          string;
	readonly minVersion?:    string;
	readonly maxVersion?:    string;
	readonly candidateCount: number;
	readonly totalVersions:  number;
}

/** the guessed version range of one dependency */
export interface GuessedDependency {
	readonly package:             string;
	/** whether this is an R-core / base package (then its version *is* the R version) */
	readonly base:                boolean;
	/** the raw version constraints declared for the package (`>= 1.0.0`, a lockfile pin, ...) */
	readonly declaredConstraints: readonly string[];
	/** the resulting range, e.g. `>=1.0.0 <=1.1.4`, an exact `1.1.4`, or `*` when nothing constrains it */
	readonly range:               string;
	readonly minVersion?:         VersionString;
	readonly maxVersion?:         VersionString;
	/** how many candidate versions survived every constraint */
	readonly candidateCount:      number;
	/** how many versions the database carries in total for the package (the history the candidates are drawn from) */
	readonly totalVersions?:      number;
	/** the surviving candidate versions, ascending (capped, see {@link GuessDepVersionsQuery.maxCandidates}) */
	readonly candidates?:         readonly VersionString[];
	/** whether the listed {@link candidates} were capped */
	readonly truncated?:          boolean;
	readonly evidence:            readonly GuessVersionEvidence[];
	/** set when the constraints contradict each other so that no version can satisfy them all */
	readonly unsatisfiable?:      boolean;
	/** the other packages this one shares a version with, so its range is not independent of theirs */
	readonly linkedWith?:         readonly BrandedNamespace[];
	/**
	 * The other packages whose version requirements this one's version choice interacts with, so the two cannot be
	 * picked independently (`A 0.2.5` requiring `B == 0.2.1` while `A 0.3.0` requires `B == 0.3.2`). A partner marked
	 * `(partial)` only requires (or is required by) this package in some of their versions.
	 */
	readonly coupledWith?:        readonly string[];
	/**
	 * Whether the analyzed code actually uses this package (a declared-but-never-used dependency is unconstrained):
	 * either a direct call, or the project's own NAMESPACE registering an S3 method for a class this package OWNS
	 * (see `PackageSignatureSource.classOwner`), e.g. tseries's `S3method("as.irts","zoo")` marks `zoo` used with
	 * no direct `zoo::`/`library(zoo)` call.
	 */
	readonly used?:               boolean;
	/**
	 * Set to `false` when the signature database has no record of the package at all (e.g. a Bioconductor package),
	 * distinguishing it from one the database carries but cannot constrain. Such a package has no `minVersion`/`maxVersion`
	 * and never appears in {@link GuessDepVersionsQueryResult.assignments}, so a consumer should resolve it by other means.
	 */
	readonly known?:              boolean;
	/**
	 * Set to `false` when nothing narrowed the package: every version the database holds survives, so the range
	 * merely restates what is available. Its {@link minVersion}/{@link maxVersion} then say nothing about the code
	 * (an era read off the minimum would be the database's oldest release, not the script's), which a range that
	 * happens to end at the newest version does not reveal on its own.
	 */
	readonly constrained?:        boolean;
	/**
	 * Set when this package was inferred purely from *orphan* calls: bare calls (`ggplot()`) that flowR could not
	 * resolve and that no loaded package defines, but whose name is exported by exactly this one package in the
	 * signature database. The symbol would be undefined were the package not loaded, so a downstream handler may
	 * attach `library(package)`. See {@link orphanFunctions} for the calls that implicated it.
	 */
	readonly orphan?:             boolean;
	/** the undefined orphan function names that inferred this package (only set when {@link orphan}), e.g. `['ggplot']` */
	readonly orphanFunctions?:    readonly BrandedIdentifier[];
	/** per {@link orphanFunctions} entry, where the undefined call is and why it was pinned on this package */
	readonly orphanEvidence?:     readonly OrphanEvidenceView[];
	/**
	 * The other packages that export the {@link orphanFunctions}, each with the versions of it that would fit the
	 * calls. Attributing an orphan is a guess: the most downloaded exporter wins, and these are the ones it beat,
	 * so whoever reads the result can pick another. Ordered as the guess ranked them, best first.
	 */
	readonly orphanAlternatives?: readonly OrphanAlternativeView[];
}

export interface GuessDepVersionsQueryResult extends BaseQueryResult {
	readonly dependencies:          readonly GuessedDependency[];
	/** the effective date cutoff that was applied (ISO `YYYY-MM-DD`), if any */
	readonly dateCutoff?:           string;
	/** the R version the guess assumed when bounding base-R packages, if known */
	readonly rVersion?:             string;
	/**
	 * Where {@link rVersion} comes from. An `engine` version is the R installation running the analysis, which
	 * bounds the guess without saying anything about the analyzed code, unlike a `config` pin or project `metadata`.
	 */
	readonly rVersionOrigin?:       RVersionOrigin;
	/** the configured version-selection policy the sample illustrates (newest by default; see `solver.sigdb.versionSelection`) */
	readonly versionSelection?:     VersionSelection;
	/** version tuples that satisfy every interdependency (the base/R hub counted against each dependency) */
	readonly runnableCombinations?: number;
	/** the whole version space those tuples are drawn from (product of each counted factor's total versions) */
	readonly possibleCombinations?: number;
	/**
	 * The tuples the *declared* constraints alone leave, i.e. what the project already pins down before code usage and
	 * interdependencies are taken into account. Set only when something is declared and the `declared` source is active,
	 * so `runnableCombinations` relative to it says how much the guess added.
	 */
	readonly declaredCombinations?: number;
	/** groups of packages interlinked to one shared version (the base/R group plus any configured groups), so their versions are not independent */
	readonly linkedGroups?:         readonly (readonly string[])[];
	/** concrete version assignments, present when {@link GuessDepVersionsQuery.explode} was requested (most-preferred first) */
	readonly assignments?:          readonly VersionAssignmentView[];
	/** a note, e.g. when the signature database is unavailable */
	readonly message?:              string;
}

/** parse a repl line: `[(clean[:<=YYYY])] [pkg ...] [--date YYYY.MM.DD] [--max N] [--iterations N] [--disabled <letters>] [--explode [--oldest] [--limit N] [--prefer pkg=ver ...]]` */
function guessDepVersionsLineParser(_output: ReplOutput, line: readonly string[], _config: FlowrConfig): ParsedQueryLine<'guess-dep-versions'> {
	const packages: string[] = [];
	const codeParts: string[] = [];
	let date: string | undefined;
	let maxCandidates: number | undefined;
	let maxIterations: number | undefined;
	let clean = false;
	let explode = false;
	let order: 'newest' | 'oldest' | undefined;
	let limit: number | undefined;
	const prefer: Record<string, string> = {};
	const disabled = new Set<GuessEvidenceSource>();
	// an optional parenthesised clause `(clean)`, `(<=2025)`, or `(clean:<=2025)`: `clean` drops declared constraints, a (`<=`-prefixed) date caps the window
	const tokens = line.slice();
	const open = tokens.findIndex(t => t.startsWith('('));
	const close = open < 0 ? -1 : tokens.findIndex((t, i) => i >= open && t.endsWith(')'));
	if(open >= 0 && close >= open) {
		const clause = tokens.slice(open, close + 1).join(' ').replace(/^\(|\)$/g, '');
		for(const part of clause.split(/[:,]/).map(s => s.trim()).filter(s => s.length > 0)) {
			if(part === 'clean') {
				clean = true;
			} else {
				date = part.replace(/^<=/, '').trim(); // `<=2025` or a bare `2025`/`2025.06` cap
			}
		}
		tokens.splice(open, close - open + 1);
	}
	for(let i = 0; i < tokens.length; i++) {
		const tok = tokens[i];
		if(tok.length === 0) {
			continue;
		}
		if(tok === '--date') {
			date = tokens[++i];
		} else if(tok === '--max') {
			maxCandidates = Number(tokens[++i]);
		} else if(tok === '--iterations' || tok === '--iter') {
			maxIterations = Number(tokens[++i]);
		} else if(tok === '--explode') {
			explode = true;
		} else if(tok === '--oldest') {
			order = 'oldest';
		} else if(tok === '--newest') {
			order = 'newest';
		} else if(tok === '--limit') {
			limit = Number(tokens[++i]);
		} else if(tok === '--prefer') {
			const [pkg, ver] = (tokens[++i] ?? '').split('=');
			if(pkg && ver) {
				prefer[pkg] = ver;
			}
		} else if(tok === '--only') {
			packages.push(...(tokens[++i] ?? '').split(',').map(s => s.trim()).filter(s => s.length > 0));
		} else if(tok === '--disabled') {
			for(const ch of tokens[++i] ?? '') {
				const source = letterToSource[ch];
				if(source) {
					disabled.add(source);
				}
			}
		} else if(!tok.startsWith('--')) {
			// every bare token is the code to analyse (a `file://`/`watch://` target, a bare path the repl
			// auto-prepends `file://` to, or inline R code); package filters are the explicit `--only` flag, so nothing is guessed
			codeParts.push(tok);
		}
	}
	const explodeOpts = explode ? {
		explode: {
			...(order ? { order } : {}),
			...(limit !== undefined && !Number.isNaN(limit) ? { limit } : {}),
			...(Object.keys(prefer).length > 0 ? { prefer } : {})
		}
	} : {};
	return {
		rCode: codeParts.length > 0 ? codeParts.join(' ') : undefined,
		query: [{
			type: 'guess-dep-versions',
			...(packages.length > 0 ? { packages } : {}),
			...(date ? { date } : {}),
			...(maxCandidates !== undefined && !Number.isNaN(maxCandidates) ? { maxCandidates } : {}),
			...(maxIterations !== undefined && !Number.isNaN(maxIterations) ? { maxIterations } : {}),
			...(clean ? { clean } : {}),
			...(disabled.size > 0 ? { disabled: [...disabled] } : {}),
			...explodeOpts
		}]
	};
}

const evidenceColor: Record<GuessEvidenceSource, Colors> = {
	declared:   Colors.Cyan,
	transitive: Colors.Blue,
	signature:  Colors.Magenta,
	date:       Colors.Yellow,
	'base-r':   Colors.Green,
	available:  Colors.White,
	indirect:   Colors.Red
};

/** priority when several sources state the same bound: the lowest-ranked stays active, the rest gray out */
const sourceRank: Record<GuessEvidenceSource, number> = {
	declared:   0,
	transitive: 1,
	indirect:   2,
	'base-r':   3,
	date:       4,
	signature:  5,
	available:  6
};

/** a one-letter marker per evidence source (shown instead of a bullet, so the source is legible without color) */
const evidenceLetter: Record<GuessEvidenceSource, string> = {
	declared:   'd',
	transitive: 't',
	signature:  's',
	date:       'D',
	'base-r':   'b',
	available:  '#',
	indirect:   'i'
};

/** inverse of {@link evidenceLetter}, decoding a `--disabled` flag's letters back to sources */
const letterToSource: Record<string, GuessEvidenceSource> = Object.fromEntries(
	(Object.entries(evidenceLetter) as [GuessEvidenceSource, string][]).map(([source, letter]) => [letter, source])
);

/** the tightest bound among a function's signature constraints for the given operator: highest `>=` or lowest `<=` */
function tightestBound(evs: readonly DerivedConstraint[], op: '>=' | '<='): string | undefined {
	let best: string | undefined, bestVer: string | undefined;
	for(const e of evs) {
		if(!e.bound?.startsWith(op)) {
			continue;
		}
		const ver = e.bound.slice(op.length).trim();
		if(bestVer === undefined || (op === '>=' ? RVersion.compare(ver, bestVer) > 0 : RVersion.compare(ver, bestVer) < 0)) {
			bestVer = ver;
			best = e.bound;
		}
	}
	return best;
}

/** a version-valued bound like `>=1.2.0` or `>= 3.1.0` (space-tolerant) split into operator and version (dates such as `<=2021-05-31` are not version bounds) */
function versionBound(bound: string | undefined): { op: '>=' | '<=', ver: string } | undefined {
	const m = /^(>=|<=)\s*(\d[\w.-]*)$/.exec(bound ?? '');
	if(!m || !RVersion.parse(m[2])) {
		return undefined;
	}
	return { op: m[1] === '>=' ? '>=' : '<=', ver: m[2] };
}

/**
 * Order the bounds the way they are read: enforced before partial (which narrow nothing), lower bounds before upper
 * ones, and the tightest of each first, so the bound that actually decides the range heads its group.
 */
function compareBounds(a: DerivedConstraint, b: DerivedConstraint): number {
	if(Boolean(a.partial) !== Boolean(b.partial)) {
		return a.partial ? 1 : -1;
	}
	const va = versionBound(a.bound), vb = versionBound(b.bound);
	if(va === undefined || vb === undefined) {
		return va === vb ? 0 : va === undefined ? 1 : -1;   // a non-version bound (a date, `*`) sorts last
	}
	if(va.op !== vb.op) {
		return va.op === '>=' ? -1 : 1;
	}
	return va.op === '>=' ? RVersion.compare(vb.ver, va.ver) : RVersion.compare(va.ver, vb.ver);
}

/** whether a dependency's version is actually narrowed (not every database version survives); a fully redundant one is unconstrained */
function isConstrained(dep: GuessedDependency): boolean {
	return dep.constrained !== false;
}

/** the assumed R version with where it came from, as a detected one bounds the guess without describing the code */
function rVersionText(out: GuessDepVersionsQueryResult, formatter: OutputFormatter): string {
	return italic(out.rVersion as string, formatter) + (out.rVersionOrigin ? ' ' + faint(`(${out.rVersionOrigin})`, formatter) : '');
}

/** a version-combination count with thousands separators (exponential only past a trillion, where digits stop being useful) */
function formatCombinations(n: number): string {
	return n >= 1e12 ? n.toExponential(1) : String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/** a list, truncated with a `(+n)` tail once it gets long, so it stays on one readable line */
function truncatedList(items: readonly Printable[], shown = 4): string {
	return items.length > shown ? `${items.slice(0, shown).join(', ')} (+${items.length - shown})` : items.join(', ');
}

/** a short, readable phrase for one non-signature bound, its origin(s) folded in (so several packages sharing a bound collapse to one line) */
function nonSignaturePhrase(ev: DerivedConstraint, origins: readonly string[]): string {
	const b = ev.bound ? ev.bound.replace(/([<>]=?)\s+/g, '$1') + ' ' : '';
	// a partial bound holds for only some versions of its origin, so it never narrows: say so instead of implying it did
	const some = ev.partial ? 'some ' : '', not = ev.partial ? ' (not applied)' : '';
	switch(ev.source) {
		case 'declared':   return `${b}declared`;
		case 'transitive': return `${b}required by ${some}${origins.join(', ')}${ev.partial ? ' versions' : ''}${not}`;
		case 'date':       return `releases up to ${origins[0]}`;
		case 'base-r':     return `${b}bounded by ${origins[0]}`;
		case 'available':  return `${b}available in database`;
		case 'indirect':   return `${b}via ${origins.join(', ')}${not}`;
		default:           return b.trim();
	}
}

/** a version bound is dominated when a strictly tighter same-direction bound exists (a redundant `>=`/`<=`) */
function isDominated(bound: string | undefined, tightestGe: string | undefined, tightestLe: string | undefined): boolean {
	const b = versionBound(bound);
	if(!b) {
		return false;
	}
	return b.op === '>=' ? tightestGe !== undefined && RVersion.compare(b.ver, tightestGe) < 0
		: tightestLe !== undefined && RVersion.compare(b.ver, tightestLe) > 0;
}

export const GuessDepVersionsQueryDefinition = {
	title:           'Guess Dependency Versions Query',
	executor:        executeGuessDepVersionsQuery,
	asciiSummarizer: (formatter, _analyzer, queryResults, result, _query) => {
		const out = queryResults as QueryResults<'guess-dep-versions'>['guess-dep-versions'];
		result.push(queryHeader('guess-dep-versions', formatter, out['.meta'].timing));
		if(out.dateCutoff) {
			result.push(`   ╰ up to ${italic(out.dateCutoff, formatter)}${out.rVersion ? `, R ${rVersionText(out, formatter)}` : ''}`);
		} else if(out.rVersion) {
			result.push(`   ╰ R ${rVersionText(out, formatter)}`);
		}
		if(out.dependencies.some(d => d.evidence.length > 0)) {
			const legend = (Object.keys(evidenceLetter) as GuessEvidenceSource[]).map(s => `${color(evidenceLetter[s], evidenceColor[s], formatter)} ${s}`).join('  ');
			result.push(`   ${italic('evidence', formatter)}: ${legend}`);
		}
		if(out.message) {
			result.push(`   ╰ ${color(out.message, Colors.Red, formatter)}`);
		}
		const resolvable = out.dependencies.filter(d => d.totalVersions !== undefined && d.totalVersions > 0);
		// the sample illustrates the configured selection policy: the oldest satisfying version, else the newest
		const selection = out.versionSelection ?? VersionSelection.Newest;
		const pick = (d: GuessedDependency): VersionString | undefined => selection === VersionSelection.Oldest ? d.minVersion : d.maxVersion;
		const sample = resolvable.filter(d => pick(d)).map(d => `${d.package}@${pick(d)}`);
		if(sample.length > 0) {
			// only the newest-selection sample can claim "works with all newest versions"; the reference "newest" is the
			// newest release the date window allows (== each pick when a date cutoff is set), else the database's latest
			const latestChecks = selection !== VersionSelection.Newest ? [] : out.dependencies
				.map(d => ({ name: d.package, max: d.maxVersion, newest: out.dateCutoff !== undefined ? d.maxVersion : versionBound(tightestBound(d.evidence.filter(e => e.source === 'available'), '<='))?.ver }))
				.filter((c): c is { name: string, max: string, newest: string } => c.max !== undefined && c.newest !== undefined);
			const staleLatest = latestChecks.filter(c => c.max !== c.newest);
			const latestSuffix = latestChecks.length === 0 ? ''
				: staleLatest.length === 0
					? ' ' + color('(works with all newest versions)', Colors.Green, formatter)
					: ' ' + faint(`(newest excluded: ${staleLatest.map(c => `${c.name} ${c.newest}, use ${c.max}`).join('; ')})`, formatter);
			result.push(`   ${color('▶', Colors.Green, formatter)} ${bold('sample', formatter)} ${faint(`(${selection})`, formatter)}: ${sample.join(', ')}${latestSuffix}`);
			const runnable = out.runnableCombinations, possible = out.possibleCombinations;
			if(runnable !== undefined && possible !== undefined && possible > 0) {
				const share = (of: number) => {
					const pct = runnable / of * 100;
					return pct < 10 ? pct.toFixed(1) : String(Math.round(pct));
				};
				// against the whole database, and against what the project already declares (so: what the guess added)
				const declared = out.declaredCombinations;
				const ofDeclared = declared !== undefined && declared > 0 ? `, ${share(declared)}% of declared` : '';
				result.push(`     ${italic('runnable combinations', formatter)}: ${bold(formatCombinations(runnable), formatter)} ${faint(`(${share(possible)}%${ofDeclared})`, formatter)}`);
			}
		}
		// the packages locked to one shared version
		for(const group of out.linkedGroups ?? []) {
			const rep = out.dependencies.find(d => group.includes(d.package) && d.maxVersion !== undefined);
			result.push(`   ${italic('linked', formatter)}: ${group.join(' + ')}${rep?.maxVersion ? faint(' @ ' + rep.maxVersion, formatter) : ''}`);
		}
		for(const dep of out.dependencies) {
			const coupled = dep.coupledWith ?? [];
			const groupTag = (dep.base ? ' ' + italic('[base]', formatter)
				: dep.linkedWith ? ' ' + italic(`[linked: ${dep.linkedWith.join(', ')}]`, formatter) : '')
				+ (coupled.length > 0 ? ' ' + italic(`[coupled: ${truncatedList(coupled, 3)}]`, formatter) : '')
				+ (dep.orphan ? ' ' + color(`[orphan: attach library(${dep.package}) for ${truncatedList(dep.orphanFunctions ?? [], 3)}]`, Colors.Yellow, formatter) : '');
			const anyVersion = coupled.length > 0 ? '(any version on its own)' : '(any version)';
			const note = dep.known === false ? ' ' + color('(not in database)', Colors.Red, formatter)
				: dep.base ? '' : dep.used === false ? ' ' + faint('(not called)', formatter) : !isConstrained(dep) && dep.totalVersions ? ' ' + faint(anyVersion, formatter) : '';
			const tag = groupTag + note;
			const range = dep.unsatisfiable ? color('unsatisfiable', Colors.Red, formatter) : bold(dep.range, formatter);
			const count = dep.totalVersions !== undefined ? `${dep.candidateCount}/${dep.totalVersions} versions` : `${dep.candidateCount} candidate${dep.candidateCount === 1 ? '' : 's'}`;
			const avail = dep.evidence.filter(e => e.source === 'available');
			const dbGe = versionBound(tightestBound(avail, '>='))?.ver, dbLe = versionBound(tightestBound(avail, '<='))?.ver;
			const dbRange = dbGe !== undefined && dbLe !== undefined ? `, db ${dbGe} - ${dbLe}` : '';
			result.push(`   ${bold('━ ' + dep.package, formatter)}${tag}  ${range}  ${faint('(' + count + dbRange + ')', formatter)}`);
			for(const o of dep.orphanEvidence ?? []) {
				// why the package is inferred at all: the call is undefined without it, plus why it beat another exporter
				const where = o.location ? ` at ${o.location}` : '';
				const why = o.reason === 'sole exporter' ? ` ${faint(`(only ${dep.package})`, formatter)}`
					: o.reason === 'most downloaded' ? ` ${faint(`(most downloaded of ${o.exporters})`, formatter)}` : '';
				result.push(`      ${color('!', Colors.Yellow, formatter)} ${o.function}()${where} resolves to no definition${why}`);
			}
			if(dep.orphanAlternatives?.length) {
				// attributing an orphan is a guess, so name the exporters it beat and what each of them would fit
				const alts = dep.orphanAlternatives.map(a => `${a.package} ${a.range}`);
				result.push(`      ${italic('or instead', formatter)}: ${truncatedList(alts, 4)}`);
			}
			// only enforced evidence sets the tightest bound; a partial one narrows nothing and must not hide a real bound
			const enforced = dep.evidence.filter(e => !e.partial);
			const tightestGe = versionBound(tightestBound(enforced, '>='))?.ver;
			const tightestLe = versionBound(tightestBound(enforced.filter(e => versionBound(e.bound)), '<='))?.ver;
			const active: string[] = [], dominated: string[] = [];
			const nonSig = [...Map.groupBy(dep.evidence.filter(e => e.source !== 'signature' && e.source !== 'available'), e => `${e.source}|${e.bound ?? ''}|${e.partial ? 'p' : ''}`)]
				.map(([, evs]) => ({ ev: evs[0], origins: uniqueArray(evs.map(e => e.origin)) }))
				.sort((x, y) => compareBounds(x.ev, y.ev));
			const bestRankByBound = new Map<string, number>();
			for(const { ev } of nonSig) {
				const vb = versionBound(ev.bound);
				if(vb === undefined || isDominated(ev.bound, tightestGe, tightestLe)) {
					continue;
				}
				const key = vb.op + vb.ver, rank = sourceRank[ev.source];
				const prev = bestRankByBound.get(key);
				if(prev === undefined || rank < prev) {
					bestRankByBound.set(key, rank);
				}
			}
			for(const { ev, origins } of nonSig) {
				const phrase = nonSignaturePhrase(ev, origins);
				const vb = versionBound(ev.bound);
				const best = vb === undefined ? undefined : bestRankByBound.get(vb.op + vb.ver);
				const redundant = best !== undefined && sourceRank[ev.source] > best;
				if(isDominated(ev.bound, tightestGe, tightestLe) || redundant) {
					dominated.push(`      ${faint(evidenceLetter[ev.source] + ' ' + phrase, formatter)}`);
				} else {
					active.push(`      ${color(evidenceLetter[ev.source], evidenceColor[ev.source], formatter)} ${phrase}`);
				}
			}
			// signature evidence: bare names, grouped by bound, tightest first; non-tightest bounds are redundant (grayed)
			const sigMarker = color(evidenceLetter.signature, evidenceColor.signature, formatter);
			const sigRecords = [...Map.groupBy(dep.evidence.filter(e => e.source === 'signature'), e => e.function ?? e.origin)].map(([fn, evs]) => {
				const ge = tightestBound(evs, '>='), le = tightestBound(evs, '<=');
				const geVer = versionBound(ge)?.ver, leVer = versionBound(le)?.ver;
				const params = uniqueArray(evs.map(e => e.parameter).filter((pm): pm is string => pm !== undefined));
				const at = evs.find(e => e.location)?.location;
				const reasons = [evs.some(e => !e.parameter) ? 'new' : undefined, params.length > 0 ? `params: [${truncatedList(params)}]` : undefined,
					at ? `at ${at}` : undefined].filter(Boolean).join(', ');
				const name = Identifier.getName(Identifier.parse(fn));
				const url = helpPageUrl(dep.package, name, { base: dep.base, cran: !dep.base });
				const label = (url ? formatter.hyperlink(name, url, true) : name) + (reasons ? ` (${reasons})` : '');
				const redundant = !(geVer !== undefined && geVer === tightestGe) && !(leVer !== undefined && leVer === tightestLe);
				return { bounds: [ge, le].filter(Boolean).join(' '), label, redundant, geVer, leVer };
			}).sort((a, b) => RVersion.compare(b.geVer, a.geVer) || RVersion.compare(b.leVer, a.leVer));
			for(const [bounds, recs] of Map.groupBy(sigRecords, r => r.bounds)) {
				const body = `${bounds ? bounds + ' ' : ''}${recs.map(r => r.label).join(', ')}`;
				if(recs[0].redundant) {
					dominated.push(`      ${faint(evidenceLetter.signature + ' ' + body, formatter)}`);
				} else {
					active.push(`      ${sigMarker} ${body}`);
				}
			}
			result.push(...active, ...dominated);
		}
		if(out.assignments) {
			result.push(`   ${bold('assignments', formatter)}: ${out.assignments.length}`);
			const first = out.assignments[0];
			if(first) {
				result.push(`      ${italic('preferred', formatter)}: ${Object.entries(first.versions).map(([p, v]) => `${p}@${v}`).join(', ')}`);
			}
		}
		return true;
	},
	fromLine: guessDepVersionsLineParser,
	syntax:   '@guess-dep-versions [<pkg> ...] [(clean | <=YYYY.MM.DD)] [--date YYYY.MM.DD] [--max <n>] [--iterations <n>] [--disabled <letters>] [--explode [--oldest] [--limit <n>] [--prefer <pkg>=<ver>]] <code | file://path>',
	schema:   Joi.object({
		type:          Joi.string().valid('guess-dep-versions').required().description('The type of the query.'),
		packages:      Joi.array().items(Joi.string()).optional().description('Restrict the guess to these packages; omit to guess for every declared and used dependency.'),
		date:          Joi.string().optional().description('Only consider versions released on or before this day, written YYYY.MM.DD (also YYYY or YYYY.MM).'),
		maxCandidates: Joi.number().integer().min(0).optional().description('Cap the number of candidate versions listed per dependency.'),
		maxIterations: Joi.number().integer().min(0).optional().description('Bound both fixpoint loops (mutual transitive refinement and arc consistency).'),
		clean:         Joi.boolean().optional().description('Ignore the project declared constraints (DESCRIPTION/lockfile/transitive); guess purely from code usage and the date/R bounds.'),
		disabled:      Joi.array().items(Joi.string().valid('declared', 'transitive', 'signature', 'date', 'base-r', 'available', 'indirect')).optional()
			.description('Exclude these evidence sources from consideration entirely (repl: --disabled followed by their one-letter codes, e.g. --disabled ds for declared+signature).'),
		explode: Joi.object({
			order:  Joi.string().valid('newest', 'oldest').optional().description('Iterate each dependency newest-first (default) or oldest-first.'),
			prefer: Joi.object().pattern(Joi.string(), Joi.string()).optional().description('A version to prefer per dependency when it survives the constraints.'),
			limit:  Joi.number().integer().min(0).optional().description('Cap the number of version combinations considered. Combinations whose versions cannot be loaded together are skipped, so fewer assignments may come out.')
		}).optional().description('Also explode the guessed space into concrete per-dependency version assignments.')
	}).description('Guesses the possible version range of every dependency from declared constraints and signature-database usage.')
} as const satisfies SupportedQuery<'guess-dep-versions'>;
