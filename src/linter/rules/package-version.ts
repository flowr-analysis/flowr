import { Q } from '../../search/flowr-search-builder';
import { type LintingResult, LintingResultCertainty, type LintingRule, LintingRuleCertainty, prettyPrintAt } from '../linter-format';
import { LintingRuleTag } from '../linter-tags';
import type { MergeableRecord } from '../../util/objects';
import { SourceLocation } from '../../util/range';
import { RVersion, type VersionString } from '../../util/r-version';
import { Dataflow } from '../../dataflow/graph/df-helper';
import { type BrandedIdentifier, type BrandedNamespace, Identifier } from '../../dataflow/environments/identifier';
import { Enrichment } from '../../search/search-executor/search-enrichers';
import { Unknown } from '../../queries/catalog/dependencies-query/dependency-values';
import type { NodeId } from '../../r-bridge/lang-4.x/ast/model/processing/node-id';

/** How the version in use relates to the one a {@link PackageConstraint} names. */
export enum VersionRelation {
	GreaterEqual = '>=',
	LesserEqual = '<=',
	Equal = '=',
	Greater = '>',
	Lesser = '<'
}

/** Versions of a package that should not be used. */
export interface PackageConstraint {
	readonly name:       BrandedNamespace
	readonly relation:   VersionRelation
	readonly version:    VersionString
	/** Only exclude the versions for code using one of these functions. Without them, loading the package is enough. */
	readonly functions?: readonly BrandedIdentifier[]
}

export interface PackageVersionResult extends LintingResult {
	/** the package the code loads, which may only depend on the constrained one */
	readonly package:    BrandedNamespace
	/** the version of the constrained package the analysis assumes */
	readonly version:    VersionString
	readonly constraint: PackageConstraint
	/** the function used, if the constraint names functions */
	readonly function?:  BrandedIdentifier
}

export interface PackageVersionConfig extends MergeableRecord {
	/** The package versions to report, either whenever the package is loaded or only when certain functions of it are used. */
	excludePackages: readonly PackageConstraint[]
}

const Holds: Readonly<Record<VersionRelation, (order: number) => boolean>> = {
	[VersionRelation.GreaterEqual]: order => order >= 0,
	[VersionRelation.LesserEqual]:  order => order <= 0,
	[VersionRelation.Equal]:        order => order === 0,
	[VersionRelation.Greater]:      order => order > 0,
	[VersionRelation.Lesser]:       order => order < 0
};

/**
 * Flags the use of excluded package versions. A constraint without functions applies to everything that loads the
 * package, directly or as a dependency. One with functions applies to each use of them that resolves to the package.
 */
export const PACKAGE_VERSION = {
	createSearch:        () => Q.fromQuery({ type: 'dependencies', enabledCategories: ['library'] }),
	processSearchResult: async(elements, { excludePackages }, data) => {
		const ctx = data.inspectContext();
		const violated = excludePackages.flatMap(constraint => {
			const pkg = ctx.deps.getDependency(constraint.name);
			const version = pkg?.resolvedVersion;
			return version === undefined || !Holds[constraint.relation](RVersion.compare(version, constraint.version)) ? [] : [{
				constraint,
				version,
				/* without a declared version, the resolved one is a guess */
				certainty: pkg?.derivedRange === undefined ? LintingResultCertainty.Uncertain : LintingResultCertainty.Certain
			}];
		});
		if(violated.length === 0) {
			return { results: [], '.meta': {} };
		}
		const { idMap } = await data.normalize();
		const at = (id: NodeId | undefined) => ({ involvedId: id, loc: id === undefined ? undefined : SourceLocation.fromNode(idMap.get(id)) });
		const results: PackageVersionResult[] = [];

		const onLoad = violated.filter(v => v.constraint.functions === undefined);
		for(const { value, nodeId } of elements.enrichmentContent(Enrichment.QueryData).queries['dependencies'].library) {
			if(value !== undefined && value !== Unknown) {
				const loaded = new Set(Dataflow.library.loads(ctx, value));
				results.push(...onLoad.filter(v => loaded.has(v.constraint.name)).map(v => ({ ...v, package: value, ...at(nodeId) })));
			}
		}

		const onUse = violated.filter(v => v.constraint.functions !== undefined);
		const { graph } = await data.dataflow();
		for(const [id] of onUse.length === 0 ? [] : graph.vertices(true)) {
			const used = Dataflow.qualify(id, graph);
			const pkg = used === undefined ? undefined : Identifier.getNamespace(used);
			if(used === undefined || pkg === undefined) {
				continue;
			}
			const name = Identifier.getName(used);
			results.push(...onUse
				.filter(({ constraint: c }) => c.functions?.includes(name) && (c.name === pkg || c.name === Dataflow.library.reexports(ctx, pkg).get(name)))
				.map(v => ({ ...v, package: pkg, function: name, ...at(id) })));
		}
		return { results, '.meta': {} };
	},
	prettyPrint: prettyPrintAt(
		r => `\`${r.function === undefined ? r.package : Identifier.toString(Identifier.make(r.function, r.package))}\``,
		({ constraint: c, version }) => `uses \`${c.name}\` in version ${version}, but versions \`${c.relation} ${c.version}\` are excluded.`
	),
	info: {
		name:          'Package Version',
		tags:          [LintingRuleTag.Smell, LintingRuleTag.Deprecated, LintingRuleTag.Reproducibility],
		certainty:     LintingRuleCertainty.BestEffort,
		description:   'Finds uses of package versions the configuration excludes, for packages loaded directly or as a dependency. A constraint may name functions, then only code using one of them is reported. Requires a signature database. The result is uncertain if the project does not declare which version it uses.',
		defaultConfig: () => ({ excludePackages: [] }),
		version:       '1.0.0'
	}
} as const satisfies LintingRule<PackageVersionResult, MergeableRecord, PackageVersionConfig>;
