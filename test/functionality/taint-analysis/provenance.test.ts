import { assert, describe, test } from 'vitest';
import { FlowrAnalyzerBuilder } from '../../../src/project/flowr-analyzer-builder';
import { executeQueries } from '../../../src/queries/query';
import { TaintQueryDefinition, type TaintQuery } from '../../../src/queries/catalog/taint-query/taint-query-format';
import type { AnyPredefinedTaintAnalysisName } from '../../../src/taint-analysis/predefined/predefined';
import { describeTaint, TaintProvenanceGraph } from '../../../src/taint-analysis/provenance/taint-provenance-graph';
import type { TaintInferenceResult } from '../../../src/taint-analysis/builder/taint-analysis';
import { assertUnreachable, isNotUndefined } from '../../../src/util/assert';
import { FlowrConfig } from '../../../src/config';

async function runQueries(code: string, queries: readonly TaintQuery[]) {
	const analyzer = await new FlowrAnalyzerBuilder().setEngine('tree-sitter').build();
	analyzer.addRequest(code);
	return (await executeQueries({ analyzer }, queries)).taint.results;
}

async function inferWithProvenance(code: string, def: AnyPredefinedTaintAnalysisName = 'normalization-constant'): Promise<Required<Pick<TaintInferenceResult, 'provenance'>> & TaintInferenceResult> {
	const result = (await runQueries(code, [{ type: 'taint', defs: [def], recordProvenance: true }])).get(def);
	assert.isDefined(result?.provenance);
	return result as Required<Pick<TaintInferenceResult, 'provenance'>> & TaintInferenceResult;
}

/** The origins of the first finding as `depth: code => taint` */
async function originsOf(code: string, def?: AnyPredefinedTaintAnalysisName): Promise<string[]> {
	const { findings, provenance } = await inferWithProvenance(code, def);
	return TaintProvenanceGraph.origins(provenance.graph, findings[0].nodeId).map(o => `${o.depth}: ${o.code} => ${o.value.toString()}`);
}

describe('Taint Provenance', () => {
	test('is only recorded on request', async() => {
		const results = await runQueries('mean(scale(d))', [{ type: 'taint', defs: ['normalization-constant'] }]);
		assert.isUndefined(results.get('normalization-constant')?.provenance);
	});

	test('one requesting query records it for all', async() => {
		const results = await runQueries('mean(scale(d))', [
			{ type: 'taint', defs: ['normalization-constant'], recordProvenance: true },
			{ type: 'taint', defs: ['randomness'] }
		]);
		assert.isTrue(results.values().every(r => isNotUndefined(r.provenance)));
	});

	describe('Origins', () => {
		test.each<{ name: string, code: string, def?: AnyPredefinedTaintAnalysisName, expected: string[] }>([
			{
				name:     'through variables',
				code:     'x <- scale(d)\ny <- x\nmean(y)',
				expected: ['0: mean(y) => ⊥', '1: scale(d) => z-Score']
			},
			{
				name:     'of both branches, without the alias call',
				code:     'x <- scale(d, center=TRUE, scale=FALSE)\nif(u) { x <- scale(d) }\nz <- identity(x)\nmean(z)',
				expected: ['0: mean(z) => ⊥', '1: scale(d) => z-Score', '1: scale(d, center=TRUE, scale=FALSE) => Zero Centered']
			},
			{
				name:     'in a loop that feeds itself',
				code:     'x <- 0\nfor(i in 1:3) { x <- scale(x) }\nmean(x)',
				expected: ['0: mean(x) => ⊥', '1: scale(x) => z-Score']
			},
			{
				name:     'through a user-defined function',
				code:     'f <- function(a) { scale(a) }\nmean(f(d))',
				expected: ['0: mean(f(d)) => ⊥', '1: f(d) => z-Score', '2: scale(a) => z-Score']
			},
			{
				name:     'of another analysis',
				code:     'r <- runif(3)\nwrite.csv(r, "r.csv")',
				def:      'randomness',
				expected: ['0: write.csv(r, "r.csv") => ⊥', '1: runif(3) => Random']
			}
		])('$name', async({ code, def, expected }) => {
			assert.deepStrictEqual(await originsOf(code, def), expected);
		});
	});

	test('the report states why the finding is bottom', async() => {
		const { findings } = await inferWithProvenance('x <- scale(d)\nmean(x)');
		assert.deepStrictEqual(findings[0].msg?.split('\n'), [
			'mean calculated on normalized data yields a known result [2.1-7]',
			'╰ ⊥ because: call to mean(x) with input z-Score in line 2',
			'  ╰ z-Score because: call to scale(d) (center = TRUE, scale = TRUE) in line 1'
		]);
	});

	describe('Every analysis explains its findings', () => {
		test.each<{ def: AnyPredefinedTaintAnalysisName, code: string, expected: string[] }>([
			{
				def:      'normalization-reach',
				code:     'x <- scale(d, center=TRUE, scale=FALSE)\nsum(x)',
				expected: ['╰ ⊥ because: call to sum(x) with input Zero Centered in line 2', '  ╰ Zero Centered because: call to scale(d, center=TRUE, scale=FALSE) (center = TRUE, scale is not TRUE) in line 1']
			},
			{
				def:      'randomness',
				code:     'r <- runif(3)\nwrite.csv(r, "r.csv")',
				expected: ['╰ ⊥ because: call to write.csv(r, "r.csv") with input Random in line 2', '  ╰ Random because: call to runif(3) in line 1']
			},
			{
				def:      'security',
				code:     'x <- readline()\nsystem(x)',
				expected: ['╰ ⊥ because: call to system(x) with input User Input in line 2', '  ╰ User Input because: call to readline() in line 1']
			},
			{
				def:      'secret',
				code:     'k <- Sys.getenv("API_KEY")\nprint(k)',
				expected: ['╰ ⊥ because: call to print(k) with input Secret in line 2', '  ╰ Secret because: call to Sys.getenv("API_KEY") (named like a credential) in line 1']
			},
			{
				def:      'determinism',
				code:     'r <- runif(3)\nwrite.csv(r, "r.csv")',
				expected: ['╰ randomness: ⊥ because: call to write.csv(r, "r.csv") with input randomness: Random in line 2', '  ╰ randomness: Random because: call to runif(3) in line 1']
			}
		])('$def', async({ def, code, expected }) => {
			const { findings } = await inferWithProvenance(code, def);
			assert.deepStrictEqual(findings[0].msg?.split('\n').slice(1), expected);
		});
	});

	test('a composite analysis keeps what each component recorded', async() => {
		const { provenance: { graph } } = await inferWithProvenance('x <- readline()\nr <- runif(3)\nwrite.csv(r, x)', 'determinism');
		const taints = graph.vertices(true).flatMap(([, { taint }]) => taint.call ? [`${taint.code}: ${describeTaint(taint.value)}`] : []).toArray();
		assert.includeMembers(taints, ['readline(): security: User Input', 'runif(3): randomness: Random']);
	});

	test('the graph of a finding leaves out unrelated calls', async() => {
		const { findings, provenance: { graph } } = await inferWithProvenance('x <- scale(d)\nmean(x)\nsqrt(7)');
		const codes = (g: TaintProvenanceGraph) => g.vertices(true).map(([, { taint }]) => taint.code).toArray();
		assert.include(codes(graph), 'sqrt(7)');
		assert.notInclude(codes(TaintProvenanceGraph.ofFinding(graph, findings[0].nodeId)), 'sqrt(7)');
	});

	test('mermaid shows the taint of the vertices', async() => {
		const { provenance: { graph } } = await inferWithProvenance('mean(scale(d))');
		assert.include(TaintProvenanceGraph.toMermaid(graph, 'norm'), 'norm: **⊥**');
	});

	test.each([
		{ line: ['definitions:randomness', 'provenance:on', 'mean(x)'], recordProvenance: true },
		{ line: ['definitions:randomness', 'provenance:off', 'mean(x)'], recordProvenance: false },
		{ line: ['definitions:randomness', 'mean(x)'], recordProvenance: undefined }
	])('repl line $line', ({ line, recordProvenance }) => {
		const { query, rCode } = TaintQueryDefinition.fromLine({ stdout: assertUnreachable, stderr: assertUnreachable } as never, line, FlowrConfig.default());
		assert.strictEqual(([query].flat()[0] as TaintQuery).recordProvenance, recordProvenance);
		assert.strictEqual(rCode, 'mean(x)');
	});
});
