import { describe } from 'vitest';
import { LintingResultCertainty } from '../../../src/linter/linter-format';
import { SigDatabase } from '../../../src/project/sigdb/reader';
import { assertLinter, assertLinterPackage } from '../_helper/linter';
import { withTreeSitter } from '../_helper/shell';
import { expFn, ver } from '../_helper/sigdb';
import { SigDbBuilder } from '../../../src/project/sigdb/build';
import { DepType, type SigVersionInfo } from '../../../src/project/sigdb/schema';
import { type PackageConstraint, type PackageVersionResult, VersionRelation } from '../../../src/linter/rules/package-version';
import type { SourceRange } from '../../../src/util/range';
import type { BrandedIdentifier, BrandedNamespace } from '../../../src/dataflow/environments/identifier';

function attachDb(): SigDatabase {
	const b = new SigDbBuilder();
	function add(name: string, version: string, exported: string, dependencies?: SigVersionInfo['dependencies']) {
		b.addPackage(name, { latest: version });
		b.addVersion(name, version, { ...ver([expFn(exported)]), dependencies });
	}
	add('carrier', '2.1.3', 'carried');
	add('hidden', '2.0.2', 'hiddenfn');
	add('dependent', '1.0.0', 'dependentfn', [{ name: 'carrier', type: DepType.Depends }, { name: 'hidden', type: DepType.Suggests }]);
	add('dplyr', '3.1.0', 'mutate');
	add('tidyverse', '2.0.0', 'tidyverse_update', [{ name: 'dplyr', type: DepType.Imports }]);
	add('dev', '1.0.0.9000', 'devfn');
	return SigDatabase.fromMemory(b.build({ date: '2026-05-23', generated: 0 }));
}

const versions: Readonly<Record<BrandedNamespace, string>> = { carrier: '2.1.3', hidden: '2.0.2', dependent: '1.0.0', dplyr: '3.1.0', tidyverse: '2.0.0', dev: '1.0.0.9000' };

function exclude(name: BrandedNamespace, relation: VersionRelation, version: string, ...functions: BrandedIdentifier[]): PackageConstraint {
	return functions.length > 0 ? { name, relation, version, functions } : { name, relation, version };
}

describe('flowR linter', withTreeSitter(parser => {
	describe('package version', () => {
		const found = (constraint: PackageConstraint, loc: SourceRange, pkg = constraint.name, fn?: string): Omit<PackageVersionResult, 'involvedId'> => ({
			certainty: LintingResultCertainty.Uncertain, constraint, version: versions[constraint.name], package: pkg, loc, ...(fn === undefined ? {} : { function: fn })
		});
		function check(name: string, code: string, excludePackages: PackageConstraint[], expected: Omit<PackageVersionResult, 'involvedId'>[]) {
			assertLinter(name, parser, code, 'package-version', expected, {}, { excludePackages, sigDb: attachDb() });
		}

		describe('loaded packages', () => {
			const dplyr = exclude('dplyr', VersionRelation.Equal, '3.1.0');
			check('nothing loaded', 'a <- "Hello"', [dplyr], []);
			check('excluded version', 'library(dplyr)', [dplyr], [found(dplyr, [1, 1, 1, 14])]);
			check('other version', 'library(dplyr)', [exclude('dplyr', VersionRelation.Equal, '1.0.1')], []);
			check('excluded dependency', 'library(carrier)\nlibrary(tidyverse)', [dplyr], [found(dplyr, [2, 1, 2, 18], 'tidyverse')]);
			check('suggested packages are not loaded', 'library(dependent)', [exclude('hidden', VersionRelation.Equal, '2.0.2')], []);
			const hidden = exclude('hidden', VersionRelation.Greater, '2.0.0'), dependent = exclude('dependent', VersionRelation.LesserEqual, '1.0.1'), tidyverse = exclude('tidyverse', VersionRelation.Lesser, '2.1.1');
			check('several constraints', 'library(carrier)\nlibrary(hidden)\nlibrary(dependent)\nlibrary(tidyverse)\nlibrary(dplyr)',
				[exclude('dplyr', VersionRelation.Lesser, '3.0.1'), hidden, tidyverse, dependent],
				[found(hidden, [2, 1, 2, 15]), found(dependent, [3, 1, 3, 18]), found(tidyverse, [4, 1, 4, 18])]);
			assertLinter('nothing is known without a signature database', parser, 'library(dplyr)', 'package-version', [], {}, { excludePackages: [dplyr], sigDb: false });
			assertLinterPackage('a declared version is certain', parser, 'dplyr::mutate(x)', 'package-version', [{ certainty: LintingResultCertainty.Certain, package: 'dplyr' }],
				{ files: { DESCRIPTION: 'Package: pkg\nVersion: 1.0\nImports: dplyr (>= 3.0.0)\n' }, excludePackages: [dplyr], sigDb: attachDb() });
		});

		describe('relations', () => {
			for(const [relation, version, holds] of [
				[VersionRelation.GreaterEqual, '3.0.5', true], [VersionRelation.GreaterEqual, '3.2.0', false], [VersionRelation.GreaterEqual, '3.1', true],
				[VersionRelation.LesserEqual, '3.0.5', false], [VersionRelation.LesserEqual, '3.1.0', true],
				[VersionRelation.Greater, '3.1.0', false], [VersionRelation.Greater, '3.0', true],
				[VersionRelation.Lesser, '3.10.0', true], [VersionRelation.Lesser, '2.9.9', false],
				[VersionRelation.Equal, '3.1', true]
			] as const) {
				const constraint = exclude('dplyr', relation, version);
				check(`3.1.0 ${relation} ${version}`, 'library(dplyr)', [constraint], holds ? [found(constraint, [1, 1, 1, 14])] : []);
			}
			const dev = exclude('dev', VersionRelation.Greater, '1.0.0');
			check('a development version is above its release', 'library(dev)', [dev], [found(dev, [1, 1, 1, 12])]);
		});

		describe('used functions', () => {
			const mutate = exclude('dplyr', VersionRelation.GreaterEqual, '3.0.0', 'mutate');
			const used = (loc: SourceRange) => found(mutate, loc, 'dplyr', 'mutate');
			check('only loaded', 'library(dplyr)', [mutate], []);
			check('called', 'library(dplyr)\nmutate(x)', [mutate], [used([2, 1, 2, 9])]);
			check('called by its namespace', 'dplyr::mutate(x)', [mutate], [used([1, 1, 1, 16])]);
			check('called within a function', 'library(dplyr)\nf <- function(x) mutate(x)', [mutate], [used([2, 18, 2, 26])]);
			check('passed on', 'library(dplyr)\nsapply(x, mutate)', [mutate], [used([2, 11, 2, 16])]);
			check('redefined', 'library(dplyr)\nmutate <- function(x) x\nmutate(1)', [mutate], []);
			check('of another package', 'library(carrier)\ncarried(x)', [mutate], []);
			check('other function', 'library(dplyr)\nmutate(x)', [exclude('dplyr', VersionRelation.GreaterEqual, '3.0.0', 'filter')], []);
			check('other version', 'library(dplyr)\nmutate(x)', [exclude('dplyr', VersionRelation.Lesser, '3.0.0', 'mutate')], []);
		});
	});
}));
