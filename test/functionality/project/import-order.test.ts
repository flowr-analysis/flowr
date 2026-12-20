import { afterAll, assert, describe, test, vi } from 'vitest';

/**
 * Registries and helper objects must be complete whichever module of flowR a program loads first,
 * even if import cycles load them before what they refer to.
 */
describe('Import order', () => {
	afterAll(() => {
		vi.resetModules();
	});

	test.each([
		['a query format', () => import('../../../src/queries/catalog/inspect-entity-query/inspect-entity-query-format')],
		['a linting rule', () => import('../../../src/linter/rules/undefined-symbol')],
		['a part of the function semantics', () => import('../../../src/dataflow/internal/process/functions/call/quoted')],
		['the graph helper', () => import('../../../src/dataflow/graph/graph-helper')],
		['the mermaid export', () => import('../../../src/util/mermaid/dfg')]
	])('everything is registered after loading %s first', { timeout: 60_000 }, async(_, load) => {
		vi.resetModules();
		await load();
		const { SupportedQueries } = await import('../../../src/queries/query');
		const { LintingRules } = await import('../../../src/linter/linter-rules');
		const { FunctionSemantics } = await import('../../../src/dataflow/fn/function-semantics');
		const { Dataflow } = await import('../../../src/dataflow/graph/df-helper');
		const { CallGraph } = await import('../../../src/dataflow/graph/call-graph');
		for(const registry of [SupportedQueries, LintingRules, FunctionSemantics, FunctionSemantics.call, Dataflow.visualize]) {
			assert.deepStrictEqual(Object.entries(registry).filter(([, value]) => value === undefined).map(([key]) => key), []);
		}
		for(const helper of [Dataflow, CallGraph]) {
			assert.isFunction(helper.reachable);
			assert.isFunction(helper.visualize.mermaid.url);
		}
	});
});
