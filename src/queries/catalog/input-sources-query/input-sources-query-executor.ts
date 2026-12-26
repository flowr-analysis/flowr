import type { BasicQueryData } from '../../base-query-format';
import { metaSince } from '../../query-meta';
import { defaultInputClassifierConfig, type InputSourcesQuery, type InputSourcesQueryResult } from './input-sources-query-format';
import { log } from '../../../util/log';
import { SlicingCriterion } from '../../../slicing/criterion/parse';
import type { ParentInformation } from '../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import { DefaultMap } from '../../../util/collections/defaultmap';
import { RFunctionDefinition } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';
import { RNode } from '../../../r-bridge/lang-4.x/ast/model/model';
import { Dataflow } from '../../../dataflow/graph/df-helper';
import {
	type InputClassifierConfig,
	type InputClassifierFunctionIdentifiers,
	type InputSources,
	InputClassifier,
	classifyInput
} from './simple-input-classifier';
import type { ReadonlyFlowrAnalysisProvider } from '../../../project/flowr-analyzer';
import { runSearch } from '../../../search/flowr-search-executor';
import type { FlowrSearchLike } from '../../../search/flowr-search-builder';
import { Record } from '../../../util/record';
import { Identifier, type BrandedNamespace } from '../../../dataflow/environments/identifier';
import { AttachedBasePackages } from '../../../util/r-base-packages';
import { type REnvironmentInformation, REnvironment } from '../../../dataflow/environments/environment';

/** Execute an input sources query */
export async function executeInputSourcesQuery({ analyzer }: BasicQueryData, queries: readonly InputSourcesQuery[]): Promise<InputSourcesQueryResult> {
	const start = Date.now();
	const results: Record<string, InputSources> = {};
	const nast = await analyzer.normalize();
	const df = await analyzer.dataflow();
	const defaultConfig = await analyzer.derive(resolveDefaultConfig, () => resolveDefaultConfig(analyzer));
	const packages = unqualifiedPackages(analyzer, df.environment);

	for(const query of queries) {
		const criteria: readonly SlicingCriterion[] = Array.isArray(query.criterion)
			? (query.criterion as readonly SlicingCriterion[])
			: [(query.criterion as SlicingCriterion)];
		const config = { ...defaultConfig, ...(await resolveSearches(analyzer, query.config ?? {})) };
		const whole = new InputClassifier(df.graph, config, undefined, packages, df.environment);
		/* within a function, only what the function itself computes counts */
		const within = new DefaultMap((fdef: RFunctionDefinition<ParentInformation>) => whole.reducedTo(Dataflow.reduceGraph(df.graph, RNode.collectAllIds(fdef))));

		for(const criterion of criteria) {
			if(results[criterion]) {
				log.warn(`Duplicate key for input-sources query: ${criterion}, skipping...`);
				continue;
			}
			const criterionId = SlicingCriterion.tryParse(criterion, nast.idMap) ?? criterion;
			const provenanceNode = nast.idMap.get(criterionId);
			const fdef = RFunctionDefinition.rootFunctionDefinition(provenanceNode, nast.idMap);
			results[criterion] = classifyInput(criterionId, fdef ? within.get(fdef) : whole);
		}
	}

	return { ...metaSince(start), results };
}

/** The default classifier config with the configured entries added, its searches (e.g. linter rules) resolved. */
async function resolveDefaultConfig(analyzer: ReadonlyFlowrAnalysisProvider): Promise<InputClassifierConfig<InputClassifierFunctionIdentifiers>> {
	const ctx = analyzer.inspectContext();
	return addAll(
		await resolveSearches(analyzer, defaultInputClassifierConfig(ctx)),
		await resolveSearches(analyzer, ctx.config.inputSources ?? {})
	);
}

/**
 * The packages whose exports are usable without a namespace: those R has on its search path at the end of the
 * program, the ones the project declares, and the base packages R attaches on startup.
 */
function unqualifiedPackages(analyzer: ReadonlyFlowrAnalysisProvider, environment: REnvironmentInformation): ReadonlySet<BrandedNamespace> {
	return new Set([
		...REnvironment.attachedPackages(environment.current),
		...analyzer.inspectContext().deps.getDependencies().map(d => d.name),
		...AttachedBasePackages
	]);
}

/** every entry of `extra` appended to the matching list of `base`, so configured entries extend the defaults instead of replacing them */
function addAll(base: InputClassifierConfig<InputClassifierFunctionIdentifiers>, extra: InputClassifierConfig<InputClassifierFunctionIdentifiers>): InputClassifierConfig<InputClassifierFunctionIdentifiers> {
	const result = { ...base };
	for(const [key, value] of Record.entries(extra)) {
		if(value !== undefined) {
			result[key] = [...(base[key] ?? []), ...value] as never;
		}
	}
	return result;
}

/** Config fields that hold structured values (not function searches) and are carried over verbatim. */
const StructuredConfigKeys = ['linkedObjects', 'linkedEntryPoints', 'narrowing', 'templates'] as const;
function isStructuredConfigKey(key: PropertyKey): key is typeof StructuredConfigKeys[number] {
	return (StructuredConfigKeys as readonly PropertyKey[]).includes(key);
}

async function resolveSearches(analyzer: ReadonlyFlowrAnalysisProvider, config: InputClassifierConfig): Promise<InputClassifierConfig<InputClassifierFunctionIdentifiers>> {
	/* structured (non-search) fields are carried over as-is; everything else is a resolvable function search */
	const result: InputClassifierConfig<InputClassifierFunctionIdentifiers> = {};
	for(const key of StructuredConfigKeys) {
		if(config[key] !== undefined) {
			result[key] = config[key] as never;
		}
	}

	for(const [key, value] of Record.entries(config)) {
		if(isStructuredConfigKey(key)) {
			continue;
		} else if(value === undefined || Array.isArray(value)) {
			// entries may be written as `pkg::fn` strings in the configuration, which only mean the namespaced function once parsed
			result[key] = (value as InputClassifierFunctionIdentifiers | undefined)?.map(e => typeof e === 'string' ? Identifier.parse(String(e)) : e);
		} else {
			const searchResult = await runSearch(value as FlowrSearchLike, analyzer);
			result[key] = searchResult.getElements().map(element => element.node.info.id);
		}
	}
	return result;
}
