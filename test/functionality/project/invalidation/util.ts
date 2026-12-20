import { assert } from 'vitest';
import { FlowrAnalyzerBuilder } from '../../../../src/project/flowr-analyzer-builder';
import { FlowrInlineTextFile } from '../../../../src/project/context/flowr-file';
import { TreeSitterExecutor } from '../../../../src/r-bridge/lang-4.x/tree-sitter/tree-sitter-executor';
import { FlowrAnalyzerPackageVersionsSigDbPlugin, SigDbPluginName } from '../../../../src/project/plugins/package-version-plugins/flowr-analyzer-package-versions-sigdb-plugin';
import { controlledSigDb } from '../../_helper/linter';
import type { FlowrAnalyzer } from '../../../../src/project/flowr-analyzer';

export const inline = (path: string, content: string) => new FlowrInlineTextFile(path, content);
export const request = (content: string) => ({ request: 'file', content } as const);

/** `incremental` turns on incremental parsing and resuming the dataflow */
export async function build(incremental = false): Promise<FlowrAnalyzer> {
	return new FlowrAnalyzerBuilder().setParser(new TreeSitterExecutor())
		.configure('incremental.alwaysIncremental', incremental)
		.configure('incremental.dataflow.activated', incremental).build();
}
/** a new analyzer over inline files, `requests` are the ones analyzed */
export async function fresh(files: Record<string, string>, requests: readonly string[]): Promise<FlowrAnalyzer> {
	const a = await build();
	a.addFile(...Object.entries(files).map(([p, c]) => inline(p, c)));
	a.addRequest(...requests.map(request));
	return a;
}
/** like {@link fresh}, but with a signature database that knows `dplyr::filter` and `ggplot2::ggplot`, so that a `library()` resolves */
export async function freshWithPackages(files: Record<string, string>, requests: readonly string[]): Promise<FlowrAnalyzer> {
	const a = await new FlowrAnalyzerBuilder().setParser(new TreeSitterExecutor())
		.unregisterPlugins(SigDbPluginName)
		.registerPlugins(new FlowrAnalyzerPackageVersionsSigDbPlugin(controlledSigDb({ dplyr: ['filter'], ggplot2: ['ggplot'] }))).build();
	a.addFile(...Object.entries(files).map(([p, c]) => inline(p, c)));
	a.addRequest(...requests.map(request));
	return a;
}
/** the dataflow graph of the analysis in a comparable form */
export async function graphOf(a: FlowrAnalyzer): Promise<unknown> {
	return (await a.dataflow()).graph.withoutEnvironments().toJSON();
}
/** the modified analyzer must answer like one that never saw the earlier state */
export async function assertLikeFresh(a: FlowrAnalyzer, files: Record<string, string>, requests: readonly string[]): Promise<void> {
	assert.deepStrictEqual(await graphOf(a), await graphOf(await fresh(files, requests)));
}
