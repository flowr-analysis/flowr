import { describe } from 'vitest';
import { LintingResultCertainty } from '../../../src/linter/linter-format';
import { SigDatabase } from '../../../src/project/sigdb/reader';
import { assertLinter } from '../_helper/linter';
import { withTreeSitter } from '../_helper/shell';
import { expFn, ver } from '../_helper/sigdb';
import { SigDbBuilder } from '../../../src/project/sigdb/build';
import { DepType } from '../../../src/project/sigdb/schema';
import { Version } from '../../../src/linter/rules/package-version';

function attachDb(): SigDatabase {
	const b = new SigDbBuilder();
	b.addPackage('carrier', { latest: '2.1.3' });
	b.addVersion('carrier', '2.1.3', ver([expFn('carried')]));
	b.addPackage('hidden', { latest: '2.0.2' });
	b.addVersion('hidden', '2.0.2', ver([expFn('hiddenfn')]));
	b.addPackage('dependent', { latest: '1.0.0' });
	b.addVersion('dependent', '1.0.0', { ...ver([expFn('dependentfn')]),
		dependencies: [{ name: 'carrier', type: DepType.Depends }, { name: 'hidden', type: DepType.Suggests }] });
	b.addPackage('dplyr', { latest: '3.1.0' });
	b.addVersion('dplyr', '3.1.0', ver([expFn('mutate')]));
	b.addPackage('tidyverse', { latest: '2.0.0' });
	b.addVersion('tidyverse', '2.0.0', { ...ver([expFn('tidyverse_update')]),
		dependencies: [{ name: 'dplyr', type: DepType.Imports }] });
	return SigDatabase.fromMemory(b.build({ date: '2026-05-23', generated: 0 }));
}


describe('flowR linter', withTreeSitter(parser => {
	describe('package version', () => {
		describe('simple package constraints', () => {
			assertLinter('nothing loaded', parser, 'a <- "Hello"',
				'package-version', [],
				undefined, { excludePackages: [{ name: 'dplyr', relation: Version.Equal, version: '3.1.0' }], sigDb: attachDb() });
			assertLinter('excluded package used', parser, 'library(dplyr)',
				'package-version', [{ package: { name: 'dplyr' }, constraint: { name: 'dplyr', relation: Version.Equal, version: '3.1.0' }, certainty: LintingResultCertainty.Certain, loc: undefined }],
				undefined, { excludePackages: [{ name: 'dplyr', relation: Version.Equal, version: '3.1.0' }], sigDb: attachDb() });
			assertLinter('package with non-excluded version used', parser, 'library(dplyr)',
				'package-version', [],
				undefined, { excludePackages: [{ name: 'dplyr', relation: Version.Equal, version: '1.0.1' }], sigDb: undefined });
			assertLinter('several excluded packages used, package with non-excluded version', parser, 'library(carrier)\nlibrary(hidden)\nlibrary(dependent)\nlibrary(tidyverse)\nlibrary(dplyr)',
				'package-version', [{ package: { name: 'hidden' }, constraint: { name: 'hidden', relation: Version.Greater, version: '2.0.0' }, certainty: LintingResultCertainty.Certain, loc: undefined },
					{ package: { name: 'dependent' }, constraint: { name: 'dependent', relation: Version.LesserEqual, version: '1.0.1' }, certainty: LintingResultCertainty.Certain, loc: undefined },
					{ package: { name: 'tidyverse' }, constraint: { name: 'tidyverse', relation: Version.Lesser, version: '2.1.1' }, certainty: LintingResultCertainty.Certain, loc: undefined }],
				undefined, { excludePackages: [{ name: 'dplyr', relation: Version.Lesser, version: '3.0.1' }, { name: 'hidden', relation: Version.Greater, version: '2.0.0' }, { name: 'tidyverse', relation: Version.Lesser, version: '2.1.1' }, { name: 'dependent', relation: Version.LesserEqual, version: '1.0.1' }], sigDb: attachDb() });
		});
		describe('dependend on constrained packages', () => {
			assertLinter('constrained dependency 1', parser, 'library(carrier)\nlibrary(hidden)\nlibrary(dependent)\nlibrary(dplyr)\nlibrary(tidyverse)',
				'package-version', [{ package: { name: 'dplyr' }, constraint: { name: 'dplyr', relation: Version.Equal, version: '3.1.0' }, certainty: LintingResultCertainty.Certain, loc: undefined }, { package: { name: 'tidyverse' }, constraint: { name: 'dplyr', relation: Version.Equal, version: '3.1.0' }, certainty: LintingResultCertainty.Certain, loc: undefined }],
				undefined, { excludePackages: [{ name: 'dplyr', relation: Version.Equal, version: '3.1.0' }], sigDb: attachDb() });
			assertLinter('constrained dependency 2', parser, 'library(tidyverse)',
				'package-version', [{ package: { name: 'tidyverse' }, constraint: { name: 'dplyr', relation: Version.Equal, version: '3.1.0' }, certainty: LintingResultCertainty.Certain, loc: undefined }],
				undefined, { excludePackages: [{ name: 'dplyr', relation: Version.Equal, version: '3.1.0' }], sigDb: attachDb() });
		});
	});
}));
