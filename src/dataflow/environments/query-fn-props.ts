/**
 * `FunctionSemantics` wires the call helpers together and this file sits below it, so `CallProps` is used directly here; reaching for `FunctionSemantics.call.props` would make `src/dataflow/fn/function-semantics.ts` import its own importers.
 * @lintIgnore use-instead
 */
import { compareByCodeUnit } from '../../util/text/strings';
import { isNotUndefined } from '../../util/assert';
import { type ArgProps, type BuiltInFnInfo, CallProp, fnInfoFromSignature, type FnSig, PropagatedProps, PureCarriedProps, type PropSelector, type StatedProps, CallProps } from './built-in-props';
import { FunctionSemantics } from '../fn/function-semantics';
import type { BuiltIns } from './built-in';
import type { BuiltInDefinition, BuiltInDefinitions } from './built-in-config';
import { DefaultBuiltinConfig } from './default-builtin-config';
import { type Environment, type REnvironmentInformation, REnvironment } from './environment';
import { type BrandedIdentifier, type IdentifierDefinition, type BrandedNamespace, Identifier, PkgName, ReferenceType } from './identifier';
import { NodeId } from '../../r-bridge/lang-4.x/ast/model/processing/node-id';
import type { PackageSignatureSource } from '../../project/sigdb/reader';
import type { DecodedFunction } from '../../project/sigdb/decode';
import { type SignatureDb, signatureDbOf } from '../../project/sigdb/signature-db';
import { Resolve } from './resolve-helper';
import { Ambient, withImpliedAmbient, type AmbientEffects, type AmbientFamilyName, type AmbientVerb } from './ambient-effect';
import type { ReadOnlyFlowrAnalyzerContext } from '../../project/context/flowr-analyzer-context';
import type { DataflowInformation } from '../info';
import { DfgVertex } from '../graph/vertex';
import { Dataflow } from '../graph/df-helper';
import { EdgeType } from '../graph/edge';
import type { DataflowGraph } from '../graph/graph';
import { AttachedBasePackageSet, baseRExportOwner } from '../../util/r-base-packages';
import { DefaultMap } from '../../util/collections/defaultmap';
import { BoundedMap } from '../../util/collections/bounded-map';
import { CacheScope, GlobalCaches } from '../../util/global-caches';
import { builtInGuards, type StatedGuards } from '../fn/guards/built-in-guards';

/** Where to look up what flowR knows about a function, in that order: the name as it resolves here, the built-in definitions, and the signature database for the rest. */
export interface FnPropsSource {
	/** resolve the name here first, so a definition in the analyzed code shadows the built-in as it does in R */
	readonly environment?: REnvironmentInformation
	/** consulted when there is no environment at hand */
	readonly builtIns?:    BuiltIns
	/** fills in what the built-in definitions do not state, for namespaced names */
	readonly signatures?:  PackageSignatureSource
	/** the package version to ask the signature database for (its latest by default) */
	readonly version?:     string
}

/** What flowR states about the package export `definition` binds, `undefined` if it binds none or if flowR states nothing about it. */
function statedBuiltIn(definition: IdentifierDefinition, environment: REnvironmentInformation): readonly IdentifierDefinition[] | undefined {
	const pkgFn = definition.type === ReferenceType.Function ? NodeId.toPkgFn(definition.nodeId) : undefined;
	if(pkgFn === undefined) {
		return undefined;
	}
	const [pkg, fn] = pkgFn;
	const builtIn = REnvironment.findBuiltIn(environment.current);
	const known = (builtIn.namespaces?.get(pkg)?.get(fn) ?? builtIn.memory.get(fn))
		?.filter(d => d.type === ReferenceType.BuiltInFunction && Identifier.getNamespace(d.name ?? '') === pkg);
	return known?.length ? known : undefined;
}

/** `definitions` with every package export replaced by what flowR states about it, the array itself if none is one. */
function withStatedBuiltIns(definitions: readonly IdentifierDefinition[], environment: REnvironmentInformation): readonly IdentifierDefinition[] {
	let replaced: IdentifierDefinition[] | undefined;
	for(const [at, definition] of definitions.entries()) {
		const stated = statedBuiltIn(definition, environment);
		if(stated === undefined) {
			replaced?.push(definition);
		} else {
			replaced ??= definitions.slice(0, at);
			replaced.push(...stated);
		}
	}
	return replaced ?? definitions;
}

/** The definitions `name` resolves to as a function in `environment`, each package export replaced by what flowR states about it. */
export function statedFunctions(name: Identifier, environment: REnvironmentInformation): readonly IdentifierDefinition[] | undefined {
	const resolved = Resolve.byNameAndType(name, environment, ReferenceType.Function);
	return resolved === undefined ? undefined : withStatedBuiltIns(resolved, environment);
}

function ofDefinitions(definitions: readonly IdentifierDefinition[] | undefined): BuiltInFnInfo | undefined {
	let stated: StatedProps = {};
	let frame: ArgProps | undefined;
	/* everything else a definition states, the first one stating a field answering it */
	let rest: Omit<BuiltInFnInfo, 'props' | 'tags' | 'frame'> = {};
	for(const d of definitions ?? []) {
		if(d.type !== ReferenceType.BuiltInFunction || d.config === undefined) {
			continue;
		}
		const { props, tags, frame: own, ...others }: BuiltInFnInfo = d.config;
		rest = { ...definedOf(others), ...rest };
		stated = FunctionSemantics.call.props.join(stated, { props, tags });
		frame = own === undefined ? frame : (frame ?? 0) | own;
	}
	return Object.keys(rest).length === 0 && frame === undefined && !FunctionSemantics.call.props.hasAny(stated) ? undefined : { ...rest, ...stated, ...frame === undefined ? {} : { frame } };
}

/** The fields of `of` holding a value, so spreading it over another object keeps what that one states. */
function definedOf<T extends object>(of: T): Partial<T> {
	return Object.fromEntries(Object.entries(of).filter(([, v]) => v !== undefined)) as Partial<T>;
}

/** What flowR knows about the function `name`: what the built-in definitions state, filled up with what the signature database knows (see {@link fnInfoFromSignature}). */
export function queryFnProps(name: Identifier, { environment, builtIns, signatures, version }: FnPropsSource): BuiltInFnInfo | undefined {
	let info: BuiltInFnInfo | undefined;
	if(environment !== undefined) {
		const stated = statedFunctions(name, environment);
		if(stated?.some(d => d.type !== ReferenceType.BuiltInFunction)) {
			return undefined;
		}
		info = ofDefinitions(stated);
	} else if(builtIns !== undefined) {
		info = ofDefinitions(builtIns.builtInMemory.get(Identifier.getName(name)));
	}
	const pkg = Identifier.getNamespace(name);
	const known = signatures === undefined || pkg === undefined ? undefined : inferFnProps(signatures, pkg, Identifier.getName(name), version);
	return known === undefined ? info : { ...info, sig: info?.sig ?? known.sig, ...CallProps.join(info, known) };
}

/** How to ask what flowR states about a built-in, answering every name once. */
export function builtInLookup(ctx?: ReadOnlyFlowrAnalyzerContext): (name: Identifier) => BuiltInFnInfo | undefined {
	const environment = ctx?.env.makeCleanEnv();
	/* keyed by namespace and name, as `stats::filter` and `dplyr::filter` are not the same function */
	const known = new DefaultMap<BrandedNamespace | undefined, Map<BrandedIdentifier, BuiltInFnInfo | undefined>>(() => new Map());
	return name => {
		const key = Identifier.getName(name);
		const bucket = known.get(Identifier.getNamespace(name));
		if(!bucket.has(key)) {
			bucket.set(key, environment === undefined ? BuiltInIndex.default().get(name) : queryFnProps(name, { environment }));
		}
		return bucket.get(key);
	};
}

/**
 * What flowR states about `name` as an export of a package the code attached itself (`library(ggplot2)`), innermost first; R attaches its own base packages on start.
 * This answers for a call {@link callFnProps} settles on the built-ins of R alone when no signature database tells the exports of the package.
 */
export function attachedPackageFnProps(name: Identifier, env: Environment): BuiltInFnInfo | undefined {
	/* an environment like `emptyenv()` reaches no global one, and with it no search path */
	if(!REnvironment.findGlobal(env).globalEnv) {
		return undefined;
	}
	for(const pkg of REnvironment.attachedPackages(env)) {
		const info = AttachedBasePackageSet.has(pkg) ? undefined : BuiltInIndex.default().get(Identifier.make(Identifier.getName(name), pkg));
		if(info !== undefined) {
			return info;
		}
	}
	return undefined;
}

/** What flowR states about the call `id` makes, together with the name the call resolved to. */
export function callFnProps(id: NodeId, graph: DataflowGraph, fallback?: REnvironmentInformation): (BuiltInFnInfo & { name: Identifier }) | undefined;
export function callFnProps(id: NodeId, info: Pick<DataflowInformation, 'graph' | 'environment'>): (BuiltInFnInfo & { name: Identifier }) | undefined;
export function callFnProps(id: NodeId, from: DataflowGraph | Pick<DataflowInformation, 'graph' | 'environment'>, fallback?: REnvironmentInformation): (BuiltInFnInfo & { name: Identifier }) | undefined {
	const [graph, environment] = 'graph' in from ? [from.graph, from.environment] : [from, fallback];
	const vertex = graph.getVertex(id);
	if(!DfgVertex.isFunctionCall(vertex)) {
		return undefined;
	}
	/* what the call resolved to decides, as a definition in the analyzed code shadows the built-in; a call flowR settled on the built-ins keeps no environment, and a later redefinition must not speak for it */
	const known = vertex.environment ?? environment;
	const name = Dataflow.qualify(id, graph, false) ?? vertex.name;
	return { name, ...known === undefined ? BuiltInIndex.default().get(name) : queryFnProps(name, { environment: vertex.onlyBuiltin ? { level: 0, current: REnvironment.findBuiltIn(known.current) } : known }) };
}

/** Whether `id` is quoted only by calls shipping it to a worker (`future(expr)`, `%dopar%`), which still runs it. */
export function quotedForWorker(id: NodeId, graph: DataflowGraph, index: BuiltInIndex): boolean {
	const quoting = Dataflow.sourcesOf(graph, id, EdgeType.NonStandardEvaluation);
	return quoting.length > 0 && quoting.every(s => Dataflow.targetsOf(graph, s, EdgeType.Calls).some(t =>
		NodeId.isBuiltIn(t) && ((index.propsOf(NodeId.fromBuiltIn(t)) ?? 0) & CallProp.Concurrent) !== 0));
}

/**
 * What the signature database implies for a package function: what its own entry states (see {@link fnInfoFromSignature}) plus the {@link PropagatedProps} of everything it calls, transitively,
 * each callee as `builtIns` states it (flowR's default built-ins unless a configured lookup like {@link builtInLookup} is given).
 */
export function inferFnProps(src: PackageSignatureSource, pkg: BrandedNamespace, name: BrandedIdentifier, version?: string, builtIns?: (name: Identifier) => BuiltInFnInfo | undefined): BuiltInFnInfo | undefined {
	const fn = src.functionByName(pkg, name, version);
	return fn === undefined ? undefined : propsOfSignature(src, fn, pkg, version, builtIns);
}

/** {@link inferFnProps} for an already decoded entry, so a lookup that found one does not repeat it. */
function propsOfSignature(src: PackageSignatureSource, fn: DecodedFunction, pkg: BrandedNamespace, version?: string, builtIns: (name: Identifier) => BuiltInFnInfo | undefined = name => BuiltInIndex.default().get(name)): BuiltInFnInfo {
	const own = fnInfoFromSignature(fn);
	let props = own;
	const carried = CallProps.hasAny(own, CallProp.Pure) ? PureCarriedProps : PropagatedProps;
	for(const callee of src.transitiveCallees(pkg, fn.name, version) ?? fn.callees) {
		/* the database names a callee `pkg::name`, the lookup asks for it split */
		props = FunctionSemantics.call.props.join(props, FunctionSemantics.call.props.filter(builtIns(Identifier.parse(callee)), carried));
	}
	return { sig: own.sig, ...props };
}

/** Everything flowR knows about one function, no matter which of its sources knows it; see {@link fnInfo}. */
export interface FnInfo extends BuiltInFnInfo {
	/** the identifier the answer is for, with the namespace filled in when an unqualified ask resolved to a package */
	readonly name:       Identifier
	/** the package the answer is for, `undefined` when the name resolves to no package at all */
	readonly package?:   BrandedNamespace
	/** the package version the answer is for, i.e. the one the analysis assumes; see {@link SignatureDb.versionOf} */
	readonly version?:   string
	/** the formal names in order, empty when neither source declares any */
	readonly parameters: readonly BrandedIdentifier[]
	/** whether flowR's own built-in definitions state anything about the name */
	readonly builtIn:    boolean
	/** whether flowR's value solver can fold a call of it to a constant */
	readonly foldable:   boolean
	/** the signature database entry: where the function is defined, its callees, its help topic */
	readonly entry?:     DecodedFunction
	/** what a call has to fulfill to return normally: what the signature database states, else flowR's table of the base packages */
	readonly contract?:  StatedGuards
}

/** What {@link fnInfo} leaves out of its answer: everything is there unless named here. */
export interface FnInfoOptions {
	/** the package version to answer for, the one the analysis assumes by default */
	readonly version?: string
	readonly omit?:    readonly (keyof FnInfo)[]
}

/** The one place to ask what flowR knows about a function by name: one of its own built-ins, a package function the signature database carries, or both. */
export function fnInfo(name: Identifier, ctx: ReadOnlyFlowrAnalyzerContext, { version, omit = [] }: FnInfoOptions = {}): FnInfo | undefined {
	const db = signatureDbOf(ctx.deps);
	const { pkg, qualified, entry } = fnEntry(name, ctx, version);
	/* an unqualified ask keeps its form, the built-in layer has a search path of its own */
	const stated = queryFnProps(name, { environment: ctx.env.makeCleanEnv() });
	const assumed = pkg === undefined ? undefined : version ?? db.versionOf(pkg);
	const known = entry === undefined || pkg === undefined ? undefined : propsOfSignature(db.sources(), entry, pkg, assumed);
	if(stated === undefined && known === undefined) {
		return undefined;
	}
	/* the same identifier the built-in layer was asked with, so both halves of the answer describe one function */
	const definition = ctx.env.builtInFunctionOf(name);
	const sig = nonEmpty(stated?.sig) ?? nonEmpty(known?.sig);
	/* the database keeps every formal, a `sig` only the ones flowR models, so it answers first, but an entry that records none must not hide the formals the built-in does state */
	const parameters = nonEmpty(entry?.signature)?.map(p => p.name) ?? sig?.map(([param]) => param) ?? [];
	const contract = entry?.guards ?? builtInGuards(Identifier.getName(qualified), pkg);
	const info: FnInfo = {
		...stated,
		name:     qualified,
		package:  pkg,
		version:  assumed,
		sig,
		parameters,
		...CallProps.join(stated, known),
		builtIn:  definition !== undefined || stated !== undefined,
		foldable: definition?.evalHandler !== undefined,
		...entry === undefined ? {} : { entry },
		...contract === undefined ? {} : { contract }
	};
	return omit.length === 0 ? info : Object.fromEntries(Object.entries(info).filter(([field]) => !omit.includes(field as keyof FnInfo))) as unknown as FnInfo;
}

/** The package and signature {@link fnInfo} answers for `name`, without the props of everything its entry calls, which are costly to collect. */
export function fnSignature(name: Identifier, ctx: ReadOnlyFlowrAnalyzerContext): Pick<FnInfo, 'package' | 'sig'> | undefined {
	const { pkg, entry } = fnEntry(name, ctx);
	const stated = queryFnProps(name, { environment: ctx.env.makeCleanEnv() });
	const known = entry === undefined || pkg === undefined ? undefined : fnInfoFromSignature(entry);
	if(stated === undefined && known === undefined) {
		return undefined;
	}
	return { package: pkg, sig: nonEmpty(stated?.sig) ?? nonEmpty(known?.sig) };
}

/** The package {@link fnInfo} answers `name` for and the signature database entry it finds there, without the props of everything the entry calls, for a caller after the formals or the entry alone. */
export function fnEntry(name: Identifier, ctx: ReadOnlyFlowrAnalyzerContext, version?: string): { readonly pkg?: BrandedNamespace, readonly qualified: Identifier, readonly entry?: DecodedFunction } {
	const db = signatureDbOf(ctx.deps);
	const available = db.available();
	const [bare, , internal] = Identifier.toArray(name);
	const pkg = packageOfFunction(name, ctx);
	const qualified = pkg === undefined ? name : Identifier.make(bare, pkg, internal === true);
	/* the identifier says how far to reach, `::` to the exports and `:::` past them */
	const entry = pkg === undefined || !available ? undefined : db.functionOf(qualified, version);
	return { pkg, qualified, entry };
}

/** The array itself, `undefined` when it holds nothing, so an empty one does not count as an answer. */
function nonEmpty<T extends { readonly length: number }>(of: T | undefined): T | undefined {
	return of !== undefined && of.length > 0 ? of : undefined;
}

/** The package {@link fnEntry} looks `name` up in: the one it names, else the one exporting it, without decoding its entry. */
export function packageOfFunction(name: Identifier, ctx: ReadOnlyFlowrAnalyzerContext): BrandedNamespace | undefined {
	const [bare, namespace] = Identifier.toArray(name);
	return namespace ?? packageExporting(bare, ctx);
}

/** The package an unqualified `name` is answered for: a dependency exporting it, else an attached base package, asking only those rather than every package of the database. */
function packageExporting(name: BrandedIdentifier, ctx: ReadOnlyFlowrAnalyzerContext): BrandedNamespace | undefined {
	if(!ctx.deps.hasSignatureDatabase()) {
		return baseRExportOwner(name);
	}
	/* a `library()` the analysis meets adds a dependency, which may answer a name anew */
	const dependencies = ctx.deps.dependenciesChanged;
	let known = ExportingPerContext.get(ctx.deps);
	if(known?.dependencies !== dependencies) {
		known = { dependencies, owners: new BoundedMap(MaxOwnersPerContext) };
		ExportingPerContext.set(ctx.deps, known);
	}
	if(!known.owners.has(name)) {
		known.owners.set(name, exportingPackage(name, ctx));
	}
	return known.owners.get(name);
}

/** what {@link packageExporting} answered per dependencies context, as long as its dependencies did not change */
let ExportingPerContext = new WeakMap<object, { readonly dependencies: number, readonly owners: Map<BrandedIdentifier, BrandedNamespace | undefined> }>();
/** bounds the names {@link ExportingPerContext} keeps per context, as they are the names the analyzed code uses */
const MaxOwnersPerContext = 65_536;
GlobalCaches.register('exporting-per-context', CacheScope.Analysis, () => undefined, () => {
	ExportingPerContext = new WeakMap();
});

function exportingPackage(name: BrandedIdentifier, ctx: ReadOnlyFlowrAnalyzerContext): BrandedNamespace | undefined {
	const db = signatureDbOf(ctx.deps);
	const src = db.sources();
	function mostUsed(pkgs: Iterable<BrandedNamespace>): BrandedNamespace | undefined {
		let best: BrandedNamespace | undefined;
		for(const pkg of pkgs) {
			if(db.rawFunctionOf(Identifier.make(name, pkg))?.exported === true && (best === undefined || src.downloads(pkg) > src.downloads(best) || (src.downloads(pkg) === src.downloads(best) && compareByCodeUnit(pkg, best) < 0))) {
				best = pkg;
			}
		}
		return best;
	}
	const attached = (pkg: BrandedNamespace) => pkg === PkgName.Base || AttachedBasePackageSet.has(pkg);
	return mostUsed(new Set(ctx.deps.getDependencies().map(d => d.name).filter(p => !attached(p))))
		?? mostUsed([...AttachedBasePackageSet].filter(p => p !== PkgName.Base))
		?? mostUsed([PkgName.Base])
		?? baseRExportOwner(name);
}

/** The identifiers a definition registers, with the suffixes of a replacement spelled out. */
export function builtInNames(definition: BuiltInDefinition): Identifier[] {
	return definition.type !== 'replacement' ? definition.names
		: definition.names.flatMap(n => definition.suffixes.map(s => Identifier.make(`${Identifier.getName(n)}${s}`, Identifier.getNamespace(n))));
}

/** One built-in as the {@link BuiltInIndex} sees it: the name it is registered under and everything flowR states about it, the {@link AmbientEffects} its tags imply included. */
export interface BuiltInEntry extends BuiltInFnInfo {
	/** the identifier the built-in is registered under, with a replacement's suffix spelled out */
	readonly name:     Identifier
	/** whether the value solver can fold a call of this built-in to a constant */
	readonly foldable: boolean
}

/** One parameter of a built-in, as {@link BuiltInIndex#params} reports it. */
export interface BuiltInParam {
	/** the built-in the parameter belongs to */
	readonly call:  Identifier
	/** the position it is declared at; a `...` parameter covers every position from here on */
	readonly index: number
	readonly name:  BrandedIdentifier
	readonly props: ArgProps
}

/** A {@link BuiltInEntry} while the index is built, carrying whether its definition replaces an earlier one. */
type IndexedEntry = BuiltInEntry & { readonly overrides?: boolean };

function entryOfDefinition(definition: BuiltInDefinition): readonly IndexedEntry[] {
	if(definition.type === 'constant') {
		return [];
	}
	const info = definedOf<BuiltInFnInfo>(withImpliedAmbient(definition.config) ?? {});
	const foldable = definition.type === 'function' && definition.evalHandler !== undefined;
	return builtInNames(definition).map(name => ({ ...info, name, foldable, overrides: definition.overrides }));
}

function entriesOfMemory(builtIns: BuiltIns): readonly IndexedEntry[] {
	const out: BuiltInEntry[] = [];
	/* the index says what flowR *knows*, not what is in scope, so the packages R does not attach on startup belong in it as much as the always-on built-ins do -- being gated changes when a name resolves, not whether flowR can answer for it */
	/* an entry of a package R does not attach keeps the package it belongs to, `config::get` is no `get` */
	for(const [pkg, memory] of [[undefined, builtIns.builtInMemory] as const, ...builtIns.packageMemory.entries()]) {
		for(const [registered, definitions] of memory) {
			for(const d of definitions) {
				if(d.type !== ReferenceType.BuiltInFunction) {
					continue;
				}
				const info: BuiltInFnInfo | undefined = d.config;
				const namespace = (d.name === undefined ? undefined : Identifier.getNamespace(d.name)) ?? pkg;
				const name = namespace === undefined ? d.name ?? registered : Identifier.make(registered, namespace);
				out.push({ ...definedOf(info ?? {}), name, foldable: d.evalHandler !== undefined });
			}
		}
	}
	return out;
}

let defaultIndex: BuiltInIndex | undefined;

/** The one entry for a name several definitions state something about, the later definition winning wherever it states anything -- a definition that only adds a {@link FnSig} must not drop the props of the one before. */
function mergedEntry(known: BuiltInEntry, next: IndexedEntry): BuiltInEntry {
	return { ...known, ...plainEntry(next), foldable: next.foldable || known.foldable };
}

/** The entry alone, without what only the index build needs to know about it. */
function plainEntry({ overrides: _, ...entry }: IndexedEntry): BuiltInEntry {
	return entry;
}

/** How early R's default search path reaches a name, deciding which package an unqualified ask answers with. */
function searchPathRank(name: Identifier): number {
	const namespace = Identifier.getNamespace(name);
	return namespace === undefined ? 0 : namespace === PkgName.Base ? 1 : AttachedBasePackageSet.has(namespace) ? 2 : 3;
}

function selectorKey(kind: string, props: PropSelector, excluding: PropSelector | undefined): string {
	return `${kind}:${CallProps.key(props)}${excluding === undefined ? '' : `!${CallProps.key(excluding)}`}`;
}

/** The one place to ask what flowR's built-ins are: _every pure function_, _every call that reads a file_, _every parameter that names a resource_, _everything the value solver can fold_. */
export class BuiltInIndex {
	/** every built-in the index knows, one entry per namespace and name */
	public readonly entries: readonly BuiltInEntry[];
	/** the entry an unqualified name resolves to, the one R's default search path would find */
	private readonly byName = new Map<BrandedIdentifier, BuiltInEntry>();
	/** namespace to name to entry, so a qualified name is two lookups and no string built to ask */
	private readonly byNamespace = new Map<BrandedNamespace, Map<BrandedIdentifier, BuiltInEntry>>();
	private readonly cache = new Map<string, readonly Identifier[]>();
	public readonly derived = new Map<unknown, unknown>();

	private constructor(definitions: readonly IndexedEntry[]) {
		const unqualified = new Map<BrandedIdentifier, BuiltInEntry>();
		/* where each name was first seen, so the entries keep the order the definitions come in */
		const order: [Map<BrandedIdentifier, BuiltInEntry>, BrandedIdentifier][] = [];
		for(const e of definitions) {
			const name = Identifier.getName(e.name);
			const namespace = Identifier.getNamespace(e.name);
			let bucket = unqualified;
			if(namespace !== undefined) {
				bucket = this.byNamespace.get(namespace) ?? new Map<BrandedIdentifier, BuiltInEntry>();
				this.byNamespace.set(namespace, bucket);
			}
			const known = bucket.get(name);
			bucket.set(name, known === undefined || e.overrides ? plainEntry(e) : mergedEntry(known, e));
			if(known === undefined) {
				order.push([bucket, name]);
			}
		}
		this.entries = order.map(([bucket, name]) => bucket.get(name) as BuiltInEntry);
		for(const e of this.entries) {
			const name = Identifier.getName(e.name);
			const known = this.byName.get(name);
			if(known === undefined || searchPathRank(e.name) < searchPathRank(known.name)) {
				this.byName.set(name, e);
			}
		}
	}

	/** The index of flowR's own {@link DefaultBuiltinConfig}, computed on first use and shared from then on. */
	public static default(): BuiltInIndex {
		return defaultIndex ??= new BuiltInIndex(DefaultBuiltinConfig.flatMap(entryOfDefinition));
	}

	/** The index of a set of built-in definitions, e.g. the ones a flowR config adds. */
	public static of(definitions: BuiltInDefinitions): BuiltInIndex {
		return definitions === DefaultBuiltinConfig ? BuiltInIndex.default() : new BuiltInIndex(definitions.flatMap(entryOfDefinition));
	}

	/** The index of the built-ins an analysis registered, so a configured or overwritten built-in is what shows up. */
	public static ofEnvironment(builtIns: BuiltIns): BuiltInIndex {
		return new BuiltInIndex(entriesOfMemory(builtIns));
	}

	/** answers are keyed by what was asked, as every caller asks the same handful of questions over and over */
	private cached(key: string, filter: (e: BuiltInEntry) => boolean): readonly Identifier[] {
		let found = this.cache.get(key);
		if(found === undefined) {
			this.cache.set(key, found = this.entries.filter(filter).map(e => e.name));
		}
		return found;
	}

	/** Every built-in carrying at least one property of `props`, like {@link SemanticCallTag.File} for the file calls. */
	public with(props: PropSelector, excluding?: PropSelector): readonly Identifier[] {
		return this.cached(selectorKey('with', props, excluding), e => CallProps.hasAny(e, props) && (excluding === undefined || !CallProps.hasAny(e, excluding)));
	}

	/** Every built-in carrying *every* property of `props`, for the questions a single one cannot answer, like {@link FileInputProps} for the calls that read a file rather than only write one. */
	public withAll(props: PropSelector, excluding?: PropSelector): readonly Identifier[] {
		return this.cached(selectorKey('all', props, excluding), e => CallProps.hasAny(e) && CallProps.hasAll(e, props) && (excluding === undefined || !CallProps.hasAny(e, excluding)));
	}

	/** Every built-in that states its props but carries none of `props`. */
	public without(props: PropSelector): readonly Identifier[] {
		return this.cached(`without:${FunctionSemantics.call.props.key(props)}`, e => FunctionSemantics.call.props.hasAny(e) && !FunctionSemantics.call.props.hasAny(e, props));
	}

	/** Every built-in flowR states computes a result and nothing else ({@link CallProp.Pure}). */
	public get pure(): readonly Identifier[] {
		return this.with(CallProp.Pure);
	}

	/** Every built-in stating one of the `verbs` on the part `family` of the global state, like the calls changing the installed packages. */
	public touching(family: AmbientFamilyName, verbs: readonly AmbientVerb[]): readonly Identifier[] {
		return this.cached(`touching:${family}:${verbs.join(',')}`, e => Ambient.list(e.ambient).some(a => a.family === family && verbs.includes(a.access)));
	}

	/** Every built-in the value solver can fold to a constant (the ones with a `evalHandler`). */
	public get foldable(): readonly Identifier[] {
		return this.cached('foldable', e => e.foldable);
	}

	/** Every parameter whose argument carries at least one bit of `props`, like {@link ArgProp.Resource}. */
	public params(props: ArgProps): BuiltInParam[] {
		return this.entries.flatMap(e => (e.sig ?? []).flatMap(([name, p], index) => (p & props) !== 0 ? [{ call: e.name, index, name, props: p }] : []));
	}

	/** What the index states about `name`. */
	public get(name: Identifier): BuiltInEntry | undefined {
		const namespace = Identifier.getNamespace(name);
		if(namespace === undefined) {
			return this.byName.get(Identifier.getName(name));
		}
		const found = this.byNamespace.get(namespace)?.get(Identifier.getName(name));
		/* the maps settled name and namespace, what is left is `::` asking for a name only `:::` states */
		return found !== undefined && (Identifier.accessesInternal(found.name) !== true || Identifier.accessesInternal(name) === true) ? found : undefined;
	}

	/** Every entry of the bare `name`, one per package defining it (`maps::map` and `purrr::map`), else the one naming no package. */
	public definitionsOf(name: BrandedIdentifier): readonly BuiltInEntry[] {
		const qualified = [...this.byNamespace.values()].map(names => names.get(name)).filter(isNotUndefined);
		const plain = this.byName.get(name);
		return qualified.length > 0 ? qualified : plain === undefined ? [] : [plain];
	}

	/** The {@link CallProp} bits of `name`, `undefined` when no built-in of that name states any. */
	public propsOf(name: Identifier): CallProps | undefined {
		return this.get(name)?.props;
	}
}
