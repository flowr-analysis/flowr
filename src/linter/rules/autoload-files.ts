import { type LintingResult, type LintingRule, LintingPrettyPrintContext, LintingResultCertainty, LintingRuleCertainty  } from '../linter-format';
import { FileRole, FlowrInlineTextFile, FlowrTextFile } from '../../project/context/flowr-file';
import { LintingRuleTag } from '../linter-tags';
import type { MergeableRecord } from '../../util/objects';
import { dirname, isAbsolute, join, normalize } from 'path';
import type { FlowrAnalyzer } from '../../project/flowr-analyzer';

export interface AutoloadFilesResult extends LintingResult {
	readonly filePath: string;
}

export interface AutoloadFilesConfig extends MergeableRecord {
	readonly allowEmptyFiles:     boolean
	readonly allowInvalidFiles:   boolean
	readonly allowedFilePatterns: (string | RegExp)[]
}

export const AUTOLOAD_FILES = {
	createSearch:        () => undefined as never,
	processSearchResult: async(_elements, config, data) => {
		const ctx = data.inspectContext();
		const patterns = config.allowedFilePatterns.map(p => typeof p === 'string' ? new RegExp(p) : p);
		let startupFiles = ctx.files.getFilesByRole(FileRole.Startup).filter(f => !patterns.some(p => p.exec(f.path())));
		if(config.allowEmptyFiles) {
			// when allowing empty files, just ignore them in our search
			startupFiles = startupFiles.filter(f => f.content().toString().trim().length > 0);
		}
		const foundPaths = new Set<string>(); // for deduplicating results
		const ret: { results: AutoloadFilesResult[], '.meta': MergeableRecord } = { results: [], '.meta': {} };
		if(startupFiles.length <= 0) {
			return ret;
		}

		// "top-level" startup files
		for(const file of startupFiles) {
			const path = file.path();
			if(!foundPaths.has(path)) {
				foundPaths.add(path);
				ret.results.push({
					certainty:  LintingResultCertainty.Certain,
					filePath:   path,
					involvedId: undefined,
					loc:        undefined
				});
			}
		}

		// use dependency query to find files that are sourced by our top-level startup files (and recursively)
		const analyzer = await (data as FlowrAnalyzer).fork({ lazy: true, forkDataflow: false, decoupleFiles: false });
		try {
			/* the files of the main analyzer, as copies where possible, since a file shared with this short-lived analyzer would notify it of every later change */
			for(const file of ctx.files.getAllFiles()) {
				analyzer.addFile(file instanceof FlowrInlineTextFile ? file.copy() : file instanceof FlowrTextFile ? file.path() : file);
			}
			for(const file of startupFiles) {
				analyzer.addRequest({ request: 'file', content: file.path() });
			}
			const deps = await analyzer.query([{ type: 'dependencies', enabledCategories: ['source'] }]);
			const idMap = (await analyzer.dataflow()).graph.idMap;
			if(idMap === undefined) {
				return ret;
			}

			for(const sourced of deps.dependencies.source) {
				if(sourced.value === undefined || sourced.nodeId === undefined) {
					continue;
				}
				const node = idMap.get(sourced.nodeId);
				if(node === undefined) {
					continue;
				}
				const path = isAbsolute(sourced.value) || node.info.file === undefined ? normalize(sourced.value) : join(dirname(node.info.file), sourced.value);
				const certainty = analyzer.inspectContext().files.hasFile(path) ? LintingResultCertainty.Certain : !config.allowInvalidFiles ? LintingResultCertainty.Uncertain : undefined;
				if(certainty !== undefined && !foundPaths.has(path)) {
					foundPaths.add(path);
					ret.results.push({
						certainty,
						filePath:   path,
						involvedId: undefined,
						loc:        undefined
					});
				}
			}
		} finally {
			analyzer.close();
		}

		return ret;
	},
	prettyPrint: {
		[LintingPrettyPrintContext.Query]: (result) => `File \`${result.filePath}\``,
		[LintingPrettyPrintContext.Full]:  (result) => `File \`${result.filePath}\` will be executed automatically when running scripts in this project; ensure that it contains no malicious code.`
	},
	info: {
		name:          'Autoload Files',
		description:   'Finds code in a project that will be executed automatically through autoload files like .RProfile',
		tags:          [LintingRuleTag.Security, LintingRuleTag.Smell],
		certainty:     LintingRuleCertainty.OverApproximative,
		defaultConfig: () => ({
			allowEmptyFiles:     true,
			allowInvalidFiles:   false,
			allowedFilePatterns: []
		}),
		version: '1.0.0'
	}
} as const satisfies LintingRule<AutoloadFilesResult, MergeableRecord, AutoloadFilesConfig, never, never>;
