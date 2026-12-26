import { type LintingRuleConfig, type LintingRuleMetadata, type LintingRuleNames, getLintingRule } from './linter-rules';
import type { LintingResult, LintingResults } from './linter-format';
import type { AstIdMap } from '../r-bridge/lang-4.x/ast/model/processing/decorate';
import { runSearch } from '../search/flowr-search-executor';
import type { DeepPartial } from 'ts-essentials';
import { deepMergeObject } from '../util/objects';
import type { FlowrAnalysisProvider } from '../project/flowr-analyzer';
import { SecureMode } from '../util/secure-mode';

/**
 * Rule options that are compiled to regular expressions. As a crafted regex can take exponential time to match (ReDoS),
 * the {@link SecureMode} ignores them in a given rule config, keeping the rule's defaults. Add every new option of this kind.
 */
const RegexRuleOptions: { readonly [N in LintingRuleNames]?: readonly (keyof LintingRuleConfig<N>)[] } = {
	'absolute-file-paths':   ['absolutePathRegex'],
	'autoload-files':        ['allowedFilePatterns'],
	'naming-convention':     ['ignorePrefix'],
	'problematic-inputs':    ['consider', 'pipeCommandFunctions'],
	'no-leaked-credentials': ['credentialNamePattern', 'credentialValuePattern', 'credentialCallPattern'],
	'secret-exfiltration':   ['credentialNamePattern', 'credentialValuePattern', 'secretFiles', 'trustedFiles']
};

/** The given rule config without the {@link RegexRuleOptions} if the secure mode is enabled. */
function withoutUntrustedRegexes<Name extends LintingRuleNames>(ruleName: Name, config: DeepPartial<LintingRuleConfig<Name>> | undefined): DeepPartial<LintingRuleConfig<Name>> | undefined {
	const keys = RegexRuleOptions[ruleName] as readonly string[] | undefined;
	if(!config || !keys || !SecureMode.isEnabled()) {
		return config;
	}
	return Object.fromEntries(Object.entries(config).filter(([k]) => !keys.includes(k))) as DeepPartial<LintingRuleConfig<Name>>;
}

/** the finding with the file it is in, which a rule pointing at a node of the program leaves to that node */
function locatedIn<Result extends LintingResult>(found: Result, idMap: AstIdMap): Result {
	if(found.loc === undefined) {
		return found;
	}
	const file = found.loc[4] ?? idMap.get([found.involvedId ?? []].flat()[0])?.info.file;
	return file === found.loc[4] ? found : { ...found, loc: [found.loc[0], found.loc[1], found.loc[2], found.loc[3], file] };
}

/** Executes a specific linting rule on the given analysis provider input. */
export async function executeLintingRule<Name extends LintingRuleNames>(ruleName: Name, input: FlowrAnalysisProvider, lintingRuleConfig?: DeepPartial<LintingRuleConfig<Name>>): Promise<LintingResults<Name>> {
	try {
		const rule = getLintingRule(ruleName);
		const fullConfig = deepMergeObject<LintingRuleConfig<Name>>(rule.info.defaultConfig(input.inspectContext()), withoutUntrustedRegexes(ruleName, lintingRuleConfig));

		const ruleSearch = rule.createSearch(fullConfig, input);

		const searchStart = Date.now();
		const searchResult = ruleSearch !== undefined ? await runSearch(ruleSearch, input) : undefined as never;
		const searchTime = Date.now() - searchStart;

		const processStart = Date.now();
		const result = await rule.processSearchResult(searchResult, fullConfig, input);
		const processTime = Date.now() - processStart;

		const { idMap } = await input.normalize();
		return {
			...result,
			results: result.results.map(found => locatedIn(found, idMap)),
			'.meta': { ...(result['.meta'] as LintingRuleMetadata<Name> ?? {}), searchTimeMs: searchTime, processTimeMs: processTime }
		};
	} catch(e) {
		/* a project without any code (e.g. a package of data only) has nothing to lint, which is no error of the rule */
		if(!input.inspectContext().files.hasRequests()) {
			return { results: [], '.meta': { searchTimeMs: 0, processTimeMs: 0 } } as unknown as LintingResults<Name>;
		}
		return { error: e };
	}
}
