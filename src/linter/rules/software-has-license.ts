import { type LintingResult, type LintingRule, prettyPrint, LintingRuleCertainty } from '../linter-format';
import type { MergeableRecord } from '../../util/objects';
import { at } from '../linter-util';
import { LintingRuleTag } from '../linter-tags';
import { FileRole } from '../../project/context/flowr-file';
import { FlowrDescriptionFile } from '../../project/plugins/file-plugins/files/flowr-description-file';

export interface SoftwareHasLicenseResult extends LintingResult {
	readonly message: string
}

export interface SoftwareHasLicenseConfig extends MergeableRecord {
	/** Whether to also inspect the DESCRIPTION file for a License field */
	readonly checkDescriptionFile: boolean
}

export type SoftwareHasLicenseMetadata = MergeableRecord;

export const SOFTWARE_HAS_LICENSE = {
	createSearch:        () => undefined as never,
	processSearchResult: (_elements, config, data) => {
		const ctx = data.inspectContext();
		const hasLicense = ctx.files.getFilesByRole(FileRole.License).length > 0 || (config.checkDescriptionFile
			&& ctx.files.getFilesByRole(FileRole.Description).some(f => FlowrDescriptionFile.from(f).license() !== undefined));
		const results: SoftwareHasLicenseResult[] = hasLicense ? [] : [{ ...at(undefined), message: 'No license found in the project' }];
		return { results, '.meta': {} };
	},
	prettyPrint: prettyPrint(
		(result: SoftwareHasLicenseResult) => result.message
	),
	info: {
		name:          'Software Has License',
		description:   'Finds software projects without a license (a LICENSE file or the License field of the DESCRIPTION).',
		tags:          [LintingRuleTag.Smell, LintingRuleTag.Documentation, LintingRuleTag.Usability],
		certainty:     LintingRuleCertainty.BestEffort,
		defaultConfig: () => ({ checkDescriptionFile: true }),
		version:       '1.0.0'
	}
} as const satisfies LintingRule<SoftwareHasLicenseResult, SoftwareHasLicenseMetadata, SoftwareHasLicenseConfig, never, never>;
