import { describe } from "vitest";
import { LintingResultCertainty } from "../../../src/linter/linter-format";
import { PackageSignatureSource, SigDatabase } from "../../../src/project/sigdb/reader";
import { assertLinter, controlledSigDb } from "../_helper/linter";
import { withTreeSitter } from "../_helper/shell";
import { addPackages, expFn, namespacePackage, singlePackageSigDb, ver } from "../_helper/sigdb";
import { SigDbBuilder } from "../../../src/project/sigdb/build";
import { DepType } from "../../../src/project/sigdb/schema";
import { Version } from "../../../src/linter/rules/package-version";

/*function sigDbWithNames(pkg: string, names: Record<string, boolean>): PackageSignatureSource {
	const sigDb = singlePackageSigDb(pkg, Object.entries(names).map(([name, exported]) => ({ name, line: 1, exported, props: [], signature: [], callees: [] })));
    sigDb.functionByName
    return sigDb;
    }*/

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

/*function createSigDb(){
    const meta = { date: '2026-05-23', generated: 0 };
    const b = new SigDbBuilder();
            b.addPackage('ggplot2', { latest: '3.5.1', downloads: 100 });
            b.addVersion('ggplot2', '3.5.1', ver([
                /*{ name: 'aes', props: FnProp.Exported, params: [{ name: 'x' }], callees: ['c'], file: 'R/aes.R', line: 10 },
                { name: 'helper', props: 0, params: [], callees: [], file: 'R/util.R', line: 3 }*/
            /*]));
            const db = b.build(meta);
}*/

describe('flowR linter', withTreeSitter(parser => {
	describe('package version', () => {
		describe('simple package constraints', () => {
			assertLinter('no excluded packages used', parser, '',
				'package-version', [],
				undefined, { excludePackages: [{name: 'dplyr', relation: Version.Equal, version: '3.1.0'}], sigDb: undefined });
			assertLinter('excluded package used', parser, '',
				'package-version', [{name: 'dplyr', relation: Version.Equal, version: '3.1.0', certainty: LintingResultCertainty.Certain, loc: undefined}],
				undefined, { excludePackages: [{name: 'dplyr', relation: Version.Equal, version: '3.1.0'}], sigDb: attachDb() });
			assertLinter('several excluded packages used', parser, '',
				'package-version', [{name: 'dplyr', relation: Version.Equal, version: '3.1.0', certainty: LintingResultCertainty.Certain, loc: undefined}, { name: 'hidden', relation: Version.Greater, version: '2.0.0', certainty: LintingResultCertainty.Certain, loc: undefined }, { name: 'tidyverse', relation: Version.Lesser, version: '2.1.1', certainty: LintingResultCertainty.Certain, loc: undefined }, { name: 'dependent', relation: Version.LesserEqual, version: '1.0.1', certainty: LintingResultCertainty.Certain, loc: undefined }],
				undefined, { excludePackages: [{name: 'dplyr', relation: Version.Equal, version: '3.1.0' }, { name: 'hidden', relation: Version.Greater, version: '2.0.0' }, { name: 'tidyverse', relation: Version.Lesser, version: '2.1.1' }, { name: 'dependent', relation: Version.LesserEqual, version: '1.0.1' }], sigDb: attachDb() });
		});
		describe('dependend on constrained packages', () => {
			assertLinter('one level dependency', parser, '',
				'package-version', [{name: 'tidyverse', relation: Version.Equal, version: '2.0.0', certainty: LintingResultCertainty.Certain, loc: undefined}],
				undefined, { excludePackages: [{name: '', relation: Version.Equal, version: '3.1.0'}], sigDb: attachDb() });
		});
	});
}));
