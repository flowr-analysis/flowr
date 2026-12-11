import { Q } from '../../search/flowr-search-builder';
import { isNotUndefined, isUndefined } from '../../util/assert';
import type { MergeableRecord } from '../../util/objects';
import { LintingResultCertainty, LintingRuleCertainty, prettyPrintAt, type LintingResult, type LintingRule } from '../linter-format';
import { LintingRuleTag } from '../linter-tags';
import { Dataflow } from '../../dataflow/graph/df-helper';
import { Enrichment } from '../../search/search-executor/search-enrichers';
import type { BrandedNamespace } from '../../dataflow/environments/identifier';

export enum Version {
	GreaterEqual = '>=',
	LesserEqual = '<=',
	Equal = '=',
	Greater = '>',
	Lesser = '<'
}

export interface PackageVersionResult extends LintingResult {
	package: {
		name: string
	},
	constraint: {
		name:     string,
		version:  string,
		relation: Version
	}
}

export interface PackageVersionConfig extends MergeableRecord {
	excludePackages: {
		name:     string,
		version:  string,
		relation: Version
	}[]
}

export type PackageVersionMetadata = MergeableRecord;

function doesRelationApply(sigVersion: string, constraintVersion: string, relation: Version): boolean {
	const sigVersionN = sigVersion.split('.').map(Number).filter(elem => {
		return !isNaN(elem);
	});
	const constraintVersionN = constraintVersion.split('.').map(Number).filter(elem => {
		return !isNaN(elem);
	});
	//Versions not in the right format
	if(sigVersionN.length !== 3 || constraintVersionN.length !== 3) {
		console.log('Version does not have the correct format');
		return true;
	}
	let result;
	switch(relation) {
		case Version.Equal:
			result = (sigVersionN[0] === constraintVersionN[0]) && (sigVersionN[1] === constraintVersionN[1]) && (sigVersionN[2] === constraintVersionN[2]);
			break;
		case Version.Greater:
			result = (sigVersionN[0] > constraintVersionN[0]) || (sigVersionN[0] === constraintVersionN[0]) && (sigVersionN[1] > constraintVersionN[1]) || (sigVersionN[0] === constraintVersionN[0]) && (sigVersionN[1] === constraintVersionN[1]) && (sigVersionN[2] > constraintVersionN[2]);
			break;
		case Version.GreaterEqual:
			result = (sigVersionN[0] >= constraintVersionN[0]) || (sigVersionN[0] === constraintVersionN[0]) && (sigVersionN[1] >= constraintVersionN[1]) || (sigVersionN[0] === constraintVersionN[0]) && (sigVersionN[1] === constraintVersionN[1]) && (sigVersionN[2] >= constraintVersionN[2]);
			break;
		case Version.Lesser:
			result = (sigVersionN[0] < constraintVersionN[0]) || (sigVersionN[0] === constraintVersionN[0]) && (sigVersionN[1] < constraintVersionN[1]) || (sigVersionN[0] === constraintVersionN[0]) && (sigVersionN[1] === constraintVersionN[1]) && (sigVersionN[2] < constraintVersionN[2]);
			break;
		default:
			result = (sigVersionN[0] <= constraintVersionN[0]) || (sigVersionN[0] === constraintVersionN[0]) && (sigVersionN[1] <= constraintVersionN[1]) || (sigVersionN[0] === constraintVersionN[0]) && (sigVersionN[1] === constraintVersionN[1]) && (sigVersionN[2] <= constraintVersionN[2]);
			break;
	}
	return result;
}


export const PACKAGE_VERSION = {
	createSearch:        () => Q.fromQuery([{ 'type': 'dependencies' }]),
	processSearchResult: (elements, config, data) => {
		const ctx = data.inspectContext();
		const sigDb = data.inspectContext().deps.signatures();
		const constraintMap = new Map<BrandedNamespace, ({ version: string, relation: Version })[]>();
		for(const packageConstraint of config.excludePackages) {
			const sConstraint = constraintMap.get(packageConstraint.name) ?? [];
			sConstraint.push({ version: packageConstraint.version, relation: packageConstraint.relation });
			constraintMap.set(packageConstraint.name, sConstraint);
		}
		const results: PackageVersionResult[] = [];
		const loadedPackages = elements.enrichmentContent(Enrichment.QueryData).queries['dependencies'].library.map(elem => {
			return elem.value;
		}).filter(isNotUndefined);

		for(const pkg of loadedPackages) {
			const loadedNamespaces = Dataflow.library.loads(ctx, pkg);
			for(const namespace of loadedNamespaces) {
				if(!constraintMap.has(namespace)) {
					continue;
				}
				const sigDbVersion = sigDb.versionOf(namespace);
				//namespace not loaded, this case should not happen
				if(isUndefined(sigDbVersion)) {
					continue;
				}
				const constraints = constraintMap.get(namespace) as { version: string, relation: Version }[];
				for(const con of constraints) {
					const packageConstraint = { name: String(namespace), version: con.version, relation: con.relation };
					if(doesRelationApply(sigDbVersion, packageConstraint.version, packageConstraint.relation)) {
						results.push({ package: { name: pkg }, constraint: { name: packageConstraint.name, version: packageConstraint.version, relation: packageConstraint.relation }, certainty: LintingResultCertainty.Certain, loc: undefined, involvedId: undefined });
					}
				}
			}
		}
		return { results, '.meta': undefined };
	},

	prettyPrint: prettyPrintAt(result => `Package \`${result.package.name}\` needs to be updated to a version that either is not or is not dependend on a package \`${result.constraint.relation}\` \`${result.constraint.name}\` \`${result.constraint.version}\``, () => ''),
	info:        {
		name:          'Package Version',
		description:   'Finds packages that have been loaded',
		tags:          [LintingRuleTag.Deprecated],
		certainty:     LintingRuleCertainty.Exact,
		defaultConfig: () => ({
			excludePackages: []
		})
	}
} as const satisfies LintingRule<PackageVersionResult, PackageVersionMetadata, PackageVersionConfig>;
