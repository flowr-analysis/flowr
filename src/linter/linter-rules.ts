import { LintingRuleTag } from './linter-tags';
import { DEPRECATED_FUNCTIONS } from './rules/deprecated-functions';
import type { LintingRule } from './linter-format';
import { FILE_PATH_VALIDITY } from './rules/file-path-validity';
import { ABSOLUTE_FILE_PATHS } from './rules/absolute-file-paths';
import { UNUSED_DEFINITIONS } from './rules/unused-definitions';
import { DEAD_CODE } from './rules/dead-code';
import { SEEDED_RANDOMNESS } from './rules/seeded-randomness';
import { NAMING_CONVENTION } from './rules/naming-convention';
import { DATAFRAME_ACCESS_VALIDATION } from './rules/dataframe-access-validation';
import { USELESS_LOOP } from './rules/useless-loop';
import { NETWORK_FUNCTIONS } from './rules/network-functions';
import { STOP_CALL } from './rules/stop-call';
import { ROXYGEN_ARGUMENTS } from './rules/roxygen-arguments';
import { PROBLEMATIC_INPUTS } from './rules/problematic-inputs';
import { SOFTWARE_HAS_LICENSE } from './rules/software-has-license';
import { SOFTWARE_HAS_TESTS } from './rules/software-has-tests';
import { NO_LEAKED_CREDENTIALS } from './rules/no-leaked-credentials';
import { UNDEFINED_SYMBOL } from './rules/undefined-symbol';
import { UNUSED_IMPORT } from './rules/unused-import';
import { NOTEBOOK_CELL_ORDER } from './rules/notebook-cell-order';
import { PROJECT_ENTRY_POINT } from './rules/project-entry-point';
import { SYNTACTICALLY_VALID } from './rules/syntactically-valid';
import { UNCLOSED_CONNECTION } from './rules/unclosed-connection';
import { OVERWRITTEN_FILE } from './rules/overwritten-file';
import { UNESCAPED_ARGUMENTS } from './rules/unescaped-arguments';
import { NAMESPACE_ACCESS } from './rules/namespace-access';
import { CLASS_STRING_COMPARISON } from './rules/cmd-check/class-string-comparison';
import { DESCRIPTION_METADATA } from './rules/cmd-check/description-metadata';
import { DOCUMENTATION_MISMATCH } from './rules/cmd-check/documentation-mismatch';
import { NON_ASCII_CODE } from './rules/cmd-check/non-ascii-code';
import { TRUE_FALSE_ABBREVIATION } from './rules/cmd-check/true-false-abbreviation';
import { BOGUS_RETURN } from './rules/cmd-check/bogus-return';
import { PACKAGE_HOOKS } from './rules/cmd-check/package-hooks';
import { PACKAGE_STRUCTURE } from './rules/cmd-check/package-structure';
import { GLOBAL_ENVIRONMENT_MODIFICATION } from './rules/cmd-check/global-environment-modification';
import { NAMESPACE_TAMPERING } from './rules/cmd-check/namespace-tampering';
import { S3_METHOD_CONSISTENCY } from './rules/cmd-check/s-three-method-consistency';
import { FOREIGN_FUNCTION_CALLS } from './rules/cmd-check/foreign-function-calls';
import { DEPENDENCY_DECLARATION } from './rules/cmd-check/dependency-declaration';
import { CALL_ARGUMENTS } from './rules/cmd-check/call-arguments';
import { COMPILED_CODE } from './rules/cmd-check/compiled-code';
import { PACKAGE_METAFILES } from './rules/cmd-check/package-metafiles';
import { RD_FILES } from './rules/cmd-check/rd-files';
import { PACKAGE_DATA } from './rules/cmd-check/package-data';
import { PACKAGE_RUNTIME } from './rules/cmd-check/package-runtime';
import { SECRET_EXFILTRATION } from './rules/secret-exfiltration';
import { PROCESS_STATE_IN_SESSION } from './rules/process-state-in-session';
import { INTERACTIVE_FUNCTIONS } from './rules/interactive-functions';
import { CODE_CLONES } from './rules/code-clones';
import { AUTOLOAD_FILES } from './rules/autoload-files';
import { CALL_CONTRACTS } from './rules/call-contracts';

/**
 * The registry of currently supported linting rules.
 * A linting rule can be executed on a dataflow pipeline result using {@link executeLintingRule}.
 * Entries are getters: import cycles may load this module before what it registers, and a plain property would keep the `undefined` it saw then.
 */
export const LintingRules = {
	get 'deprecated-functions'() {
		return DEPRECATED_FUNCTIONS;
	},
	get 'file-path-validity'() {
		return FILE_PATH_VALIDITY;
	},
	get 'seeded-randomness'() {
		return SEEDED_RANDOMNESS;
	},
	get 'absolute-file-paths'() {
		return ABSOLUTE_FILE_PATHS;
	},
	get 'unused-definitions'() {
		return UNUSED_DEFINITIONS;
	},
	get 'naming-convention'() {
		return NAMING_CONVENTION;
	},
	get 'network-functions'() {
		return NETWORK_FUNCTIONS;
	},
	get 'dataframe-access-validation'() {
		return DATAFRAME_ACCESS_VALIDATION;
	},
	get 'dead-code'() {
		return DEAD_CODE;
	},
	get 'useless-loop'() {
		return USELESS_LOOP;
	},
	get 'problematic-inputs'() {
		return PROBLEMATIC_INPUTS;
	},
	get 'stop-call'() {
		return STOP_CALL;
	},
	get 'roxygen-arguments'() {
		return ROXYGEN_ARGUMENTS;
	},
	get 'software-has-license'() {
		return SOFTWARE_HAS_LICENSE;
	},
	get 'software-has-tests'() {
		return SOFTWARE_HAS_TESTS;
	},
	get 'no-leaked-credentials'() {
		return NO_LEAKED_CREDENTIALS;
	},
	get 'undefined-symbol'() {
		return UNDEFINED_SYMBOL;
	},
	get 'unused-import'() {
		return UNUSED_IMPORT;
	},
	get 'syntactically-valid'() {
		return SYNTACTICALLY_VALID;
	},
	get 'unclosed-connection'() {
		return UNCLOSED_CONNECTION;
	},
	get 'overwritten-file'() {
		return OVERWRITTEN_FILE;
	},
	get 'unescaped-arguments'() {
		return UNESCAPED_ARGUMENTS;
	},
	get 'namespace-access'() {
		return NAMESPACE_ACCESS;
	},
	get 'class-string-comparison'() {
		return CLASS_STRING_COMPARISON;
	},
	get 'description-metadata'() {
		return DESCRIPTION_METADATA;
	},
	get 'documentation-mismatch'() {
		return DOCUMENTATION_MISMATCH;
	},
	get 'non-ascii-code'() {
		return NON_ASCII_CODE;
	},
	get 'true-false-abbreviation'() {
		return TRUE_FALSE_ABBREVIATION;
	},
	get 'bogus-return'() {
		return BOGUS_RETURN;
	},
	get 'package-hooks'() {
		return PACKAGE_HOOKS;
	},
	get 'global-environment-modification'() {
		return GLOBAL_ENVIRONMENT_MODIFICATION;
	},
	get 'namespace-tampering'() {
		return NAMESPACE_TAMPERING;
	},
	get 's3-method-consistency'() {
		return S3_METHOD_CONSISTENCY;
	},
	get 'foreign-function-calls'() {
		return FOREIGN_FUNCTION_CALLS;
	},
	get 'dependency-declaration'() {
		return DEPENDENCY_DECLARATION;
	},
	get 'call-arguments'() {
		return CALL_ARGUMENTS;
	},
	get 'package-structure'() {
		return PACKAGE_STRUCTURE;
	},
	get 'compiled-code'() {
		return COMPILED_CODE;
	},
	get 'package-metafiles'() {
		return PACKAGE_METAFILES;
	},
	get 'rd-files'() {
		return RD_FILES;
	},
	get 'package-data'() {
		return PACKAGE_DATA;
	},
	get 'package-runtime'() {
		return PACKAGE_RUNTIME;
	},
	get 'secret-exfiltration'() {
		return SECRET_EXFILTRATION;
	},
	get 'process-state-in-session'() {
		return PROCESS_STATE_IN_SESSION;
	},
	get 'code-clones'() {
		return CODE_CLONES;
	},
	get 'call-contracts'() {
		return CALL_CONTRACTS;
	},
	get 'interactive-functions'() {
		return INTERACTIVE_FUNCTIONS;
	},
	get 'autoload-files'() {
		return AUTOLOAD_FILES;
	},
	get 'notebook-cell-order'() {
		return NOTEBOOK_CELL_ORDER;
	},
	get 'project-entry-point'() {
		return PROJECT_ENTRY_POINT;
	}
} as const;

export type LintingRuleNames = keyof typeof LintingRules;

const DigitWords = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];

/**
 * Where a rule is written, relative to `src/linter/rules` and without extension: the rule `foo-bar` is `FOO_BAR` in `foo-bar.ts`
 * (in `cmd-check/` for an {@link LintingRuleTag.CmdCheck} rule), with a `FooBarConfig`, and tested in `lint-foo-bar.test.ts` of the same
 * directory under `test/functionality/linter`. File names hold no digits, so they are spelled out: `s3-method-consistency` is `s-three-method-consistency`.
 */
export function lintingRuleFile(name: LintingRuleNames): string {
	const base = name.replace(/\d/g, digit => '-' + DigitWords[Number(digit)]);
	return (LintingRules[name].info.tags as readonly LintingRuleTag[]).includes(LintingRuleTag.CmdCheck) ? 'cmd-check/' + base : base;
}

/** the rule registered under the name, typed by what its name stands for */
export function getLintingRule<Name extends LintingRuleNames>(name: Name): LintingRule<LintingRuleResult<Name>, LintingRuleMetadata<Name>, LintingRuleConfig<Name>> {
	return LintingRules[name] as unknown as LintingRule<LintingRuleResult<Name>, LintingRuleMetadata<Name>, LintingRuleConfig<Name>>;
}

export type LintingRuleMetadata<Name extends LintingRuleNames> =
	typeof LintingRules[Name] extends LintingRule<infer _Result, infer Metadata, infer _Config, infer _Info, infer _Elements> ? Metadata : never;
export type LintingRuleResult<Name extends LintingRuleNames> =
	typeof LintingRules[Name] extends LintingRule<infer Result, infer _Metadata, infer _Config, infer _Info, infer _Elements> ? Result : never;
export type LintingRuleConfig<Name extends LintingRuleNames> = Name extends LintingRuleNames
	? typeof LintingRules[Name] extends LintingRule<infer _Result, infer _Metadata, infer Config, infer _Info, infer _Elements> ? Config : never
	: never;
