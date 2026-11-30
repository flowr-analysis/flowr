import { RBasePackageStore } from '../data/r-base-packages.generated';
import { RBasePrimitives } from '../data/r-base-primitives.generated';
import { compareRVersions } from './r-version-order';
import { memoize } from './collections/defaultmap';
import type { BrandedIdentifier, BrandedNamespace } from '../dataflow/environments/identifier';

/**
 * The base packages R attaches to the search path on startup, so their exports are usable without a `library` call.
 *
 * This is what a plain R session attaches, which the code we read never states: `R_DEFAULT_PACKAGES`,
 * `--default-packages` and `options(defaultPackages=)` each change the set without leaving a trace in it.
 * A project that changes it says so through `solver.assumeAttachedPackages`; see {@link attachedBasePackages}
 * for the version-aware view, as a release cannot attach a package it did not ship.
 */
export const AttachedBasePackages: readonly BrandedNamespace[] = ['base', 'stats', 'graphics', 'grDevices', 'utils', 'datasets', 'methods'];
/** The data sets of `datasets` (R 4.6), always in scope as lazy data, which its namespace does not export. */
export const BaseDatasets: ReadonlySet<BrandedIdentifier> = new Set([
	'ability.cov', 'airmiles', 'AirPassengers', 'airquality', 'anscombe', 'attenu', 'attitude', 'austres', 'beaver1', 'beaver2', 'BJsales',
	'BJsales.lead', 'BOD', 'cars', 'ChickWeight', 'chickwts', 'co2', 'CO2', 'crimtab', 'discoveries', 'DNase', 'esoph', 'euro', 'euro.cross',
	'eurodist', 'EuStockMarkets', 'faithful', 'fdeaths', 'Formaldehyde', 'freeny', 'freeny.x', 'freeny.y', 'gait', 'HairEyeColor',
	'Harman23.cor', 'Harman74.cor', 'Indometh', 'infert', 'InsectSprays', 'iris', 'iris3', 'islands', 'JohnsonJohnson', 'LakeHuron', 'ldeaths',
	'lh', 'LifeCycleSavings', 'Loblolly', 'longley', 'lynx', 'mdeaths', 'morley', 'mtcars', 'nhtemp', 'Nile', 'nottem', 'npk',
	'occupationalStatus', 'Orange', 'OrchardSprays', 'penguins', 'penguins_raw', 'PlantGrowth', 'precip', 'presidents', 'pressure', 'Puromycin',
	'quakes', 'randu', 'rivers', 'rock', 'Seatbelts', 'sleep', 'stack.loss', 'stack.x', 'stackloss', 'state.abb', 'state.area', 'state.center',
	'state.division', 'state.name', 'state.region', 'state.x77', 'sunspot.m2014', 'sunspot.month', 'sunspot.year', 'sunspots', 'swiss',
	'Theoph', 'Titanic', 'ToothGrowth', 'treering', 'trees', 'UCBAdmissions', 'UKDriverDeaths', 'UKgas', 'USAccDeaths', 'USArrests',
	'UScitiesD', 'USJudgeRatings', 'USPersonalExpenditure', 'uspop', 'VADeaths', 'volcano', 'warpbreaks', 'women', 'WorldPhones', 'WWWusage'
]);
/** The exports of the attached base packages that are no functions, as R holds them as values (`pi`, `.Machine`). */
export const BaseValues: ReadonlySet<BrandedIdentifier> = new Set([
	'T', 'F', 'pi', 'letters', 'LETTERS', 'month.abb', 'month.name', 'R.version', 'R.version.string', 'version', '.Machine', '.Platform', '.Library', '.Library.site',
	'.leap.seconds', '.Last.value', '.GlobalEnv', '.BaseNamespaceEnv', '.Options', '.Device', '.Devices', 'p.adjust.methods', 'osVersion', 'blues9', 'colorspaces', 'Hershey'
]);
/** {@link AttachedBasePackages} for membership tests, which happen far more often than iteration. */
export const AttachedBasePackageSet: ReadonlySet<BrandedNamespace> = new Set(AttachedBasePackages);

/** clamp `rVersion` to the newest R release the store knows about (so a future R version stays answerable) */
function effective(rVersion: string): string {
	return compareRVersions(rVersion, RBasePackageStore.newestRVersion) > 0 ? RBasePackageStore.newestRVersion : rVersion;
}

/** memoized per assumed R version, so the list is computed at most once per version (never per lookup) */
const basePackagesAt = memoize((rVersion: string): readonly string[] => {
	const eff = effective(rVersion);
	return Object.entries(RBasePackageStore.packages)
		.filter(([, [first, last]]) => compareRVersions(first, eff) <= 0 && compareRVersions(last, eff) >= 0)
		.map(([name]) => name);
});

/**
 * The base packages available at the assumed R version (all of them if omitted). A package counts as
 * available when that R release lies within the range it was part of core; e.g. `parallel` (added in R
 * 2.14.0) is absent for an assumed R 2.10, and long-merged packages like `ctest` are absent for modern R.
 *
 * The newest release is served from the precomputed {@link RBasePackageStore.current} array.
 * Every other version is computed once and memoized, so this never recomputes on repeated calls.
 */
export function baseRPackages(rVersion?: string): readonly BrandedNamespace[] {
	// fast path: no version, or the exact newest-release string, avoids the (regex-based) version compare entirely
	if(rVersion === undefined || rVersion === RBasePackageStore.newestRVersion || compareRVersions(rVersion, RBasePackageStore.newestRVersion) >= 0) {
		return RBasePackageStore.current;   // the current base set, precomputed at bundle time
	}
	return basePackagesAt(rVersion);
}

/**
 * The base packages attached at the assumed R version: {@link AttachedBasePackages} without the ones that
 * release did not ship yet, so an assumed R 1.8 does not resolve a name against a package that came later.
 * The order is kept, as it is the search-path order a shared export is decided by.
 */
export function attachedBasePackages(rVersion?: string): readonly BrandedNamespace[] {
	if(rVersion === undefined) {
		return AttachedBasePackages;
	}
	const shipped = new Set(baseRPackages(rVersion));
	return AttachedBasePackages.filter(p => shipped.has(p));
}

/** the base export to owning-package map, materialised once from the grouped store (never per lookup) */
let exportOwners: Map<BrandedIdentifier, BrandedNamespace> | undefined;

/**
 * Syntax of R that flowR reads as a call of its own name although R exports no function of that name: the native pipe
 * `x |> f()`, which the R parser turns into `f(x)`. R itself provides it, whatever is attached.
 */
const RSyntaxCalls: ReadonlySet<BrandedIdentifier> = new Set(['|>'] as BrandedIdentifier[]);

/** whether `name` is a base primitive or internal that the sigdb export lists do not carry, or syntax R reads as a call (`|>`) */
export function isBasePrimitive(name: BrandedIdentifier): boolean {
	return RBasePrimitives.has(name) || RSyntaxCalls.has(name);
}

/**
 * The base-R package that exports `name` (e.g. `sd` yields `stats`, `plot` yields `base`), or `undefined`.
 * Backed by the bundle-time store, so it needs no loaded database and no runtime resolution: the
 * export-to-package index is inverted from {@link RBasePackageStore.exportsByPackage} once on first use.
 * Base primitives/internals and base data constants (`is.na`, `.Machine`, ...) are not in the sigdb
 * export list, so they are answered from {@link RBasePrimitives} and owned by `base`.
 */
export function baseRExportOwner(name: BrandedIdentifier): BrandedNamespace | undefined {
	if(exportOwners === undefined) {
		exportOwners = new Map();
		for(const [pkg, names] of Object.entries(RBasePackageStore.exportsByPackage)) {
			for(const exported of names) {
				exportOwners.set(exported, pkg);
			}
		}
	}
	return exportOwners.get(name) ?? (isBasePrimitive(name) ? 'base' : undefined);
}

/** whether `name` is an R-core / base package at the assumed R version (see {@link baseRPackages}). */
export function isBaseRPackage(name: BrandedNamespace, rVersion?: string): boolean {
	// the store is `as const`, so it carries no string index signature; read it as a record for the dynamic lookup
	const range = (RBasePackageStore.packages as Record<BrandedNamespace, readonly [first: string, last: string] | undefined>)[name];
	if(range === undefined) {
		return false;
	}
	if(rVersion === undefined) {
		return true;
	}
	const eff = effective(rVersion);
	return compareRVersions(range[0], eff) <= 0 && compareRVersions(range[1], eff) >= 0;
}
