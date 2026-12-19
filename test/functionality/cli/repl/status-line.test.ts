import { assert, describe, test } from 'vitest';
import { FlowrConfig } from '../../../../src/config';
import { createStatusLine } from '../../../../src/cli/repl/status-line';
import { AnalysisPhase, type AnalysisProgressListener } from '../../../../src/project/analysis-progress';
import { FlowrAnalyzerBuilder } from '../../../../src/project/flowr-analyzer-builder';
import { requestFromInput } from '../../../../src/r-bridge/retriever';
import { stripAnsi, voidFormatter } from '../../../../src/util/text/ansi';
import { uniqueArray } from '../../../../src/util/collections/arrays';
import { withTreeSitter } from '../../_helper/shell';

const hint = ' · :query @config +repl.fancyOut=false to hide';

function harness({ env = {}, isTTY = true, columns = 80, fancyOut = true, quickStats = false }: { quickStats?: boolean, env?: NodeJS.ProcessEnv, isTTY?: boolean, columns?: number, fancyOut?: boolean } = {}) {
	const writes: string[] = [];
	const clock = { time: 0 };
	const config = FlowrConfig.amend(FlowrConfig.default(), c => {
		c.repl.fancyOut = fancyOut;
		c.repl.quickStats = quickStats;
	});
	const status = createStatusLine(config, { env, now: () => clock.time, stdout: { isTTY, columns, write: s => writes.push(s) } });
	return { status, writes, clock, text: () => writes.map(w => stripAnsi(w.replace('\r\x1b[2K', '')).replace(hint, '')) };
}

describe('REPL status line', () => {
	test('it is on by default, but only drawn on a capable terminal', () => {
		assert.isTrue(FlowrConfig.default().repl.fancyOut);
		assert.isDefined(harness().status);
		assert.isUndefined(harness({ fancyOut: false }).status);
		assert.isUndefined(harness({ isTTY: false }).status);
		assert.isUndefined(harness({ env: { NO_COLOR: '1' } }).status);
		assert.isUndefined(harness({ env: { TERM: 'dumb' } }).status);
	});

	test('a new phase is drawn at once, progress within it only after a while', () => {
		const { status, clock, text } = harness();
		const file = '/some dir/a.R';
		status?.report(AnalysisPhase.Parse, { file });
		status?.report(AnalysisPhase.Dataflow, { file, line: 1, done: 1, total: 80 });
		status?.report(AnalysisPhase.Dataflow, { file, line: 2, done: 2, total: 80 });
		clock.time = 1500;
		status?.report(AnalysisPhase.Dataflow, { file, line: 40, done: 40, total: 80 });
		assert.deepStrictEqual(text(), [
			'▶ parse a.R 0.0s',
			'✔ parse 0.0s ▶ dataflow ────────────────   1% a.R:1 0.0s',
			'✔ parse 0.0s ▶ dataflow ━━━━━━━━────────  50% a.R:40 1.5s'
		]);
	});

	test.each([[60, '✔ parse 0.0s ▶ dataflow ━━━━━━━━────────  50% a.R:40 0.0s'], [50, '▶ dataflow ━━━━━━━━────────  50% a.R:40 0.0s'], [40, '▶ dataflow ━━━━━━━━────────  50% 0.0s'], [20, '▶ dataflow  50%'], [12, '▶ dataflow'], [5, '']])('it never wraps with %i columns', (columns, expected) => {
		const { status, text } = harness({ columns });
		status?.report(AnalysisPhase.Parse);
		status?.report(AnalysisPhase.Dataflow, { file: 'a.R', line: 40, done: 40, total: 80 });
		assert.strictEqual(text()[1], expected);
	});

	test('a phase keeps the time it took, also if it is left and entered again', () => {
		const { status, clock, text } = harness({ columns: 120 });
		const phases: [AnalysisPhase, number][] = [[AnalysisPhase.Parse, 500], [AnalysisPhase.Dataflow, 1000], [AnalysisPhase.Parse, 500], [AnalysisPhase.Evaluate, 2000]];
		for(const [phase, ms] of phases) {
			status?.report(phase);
			clock.time += ms;
		}
		assert.strictEqual(text().at(-1), '✔ parse 1.0s ✔ dataflow 1.0s ▶ evaluate 0.0s');
		const [bar, legend] = stripAnsi(status?.overview() ?? '').split('\n');
		assert.strictEqual(bar, '█'.repeat(60));
		assert.strictEqual(legend, '■ parse 1.0s (25%)  ■ dataflow 1.0s (25%)  ■ evaluate 2.0s (50%)');
	});

	test('the overview names the places that took the longest', () => {
		const { status, clock } = harness({ quickStats: true });
		for(const [line, ms] of [[1, 10], [2, 400], [3, 20], [2, 100], [4, 30]]) {
			status?.report(AnalysisPhase.Dataflow, { file: '/a/b.R', line });
			clock.time += ms;
		}
		status?.report(AnalysisPhase.Evaluate, { task: '@linter' });
		clock.time += 1;
		const [, legend, hottest] = stripAnsi(status?.overview() ?? '').split('\n');
		assert.strictEqual(legend, '■ dataflow 0.6s (100%)');
		assert.strictEqual(hottest, 'hottest: dataflow b.R:2 (500\u2009ms), dataflow b.R:4 (30\u2009ms), dataflow b.R:3 (20\u2009ms)');
	});

	test('there is no overview if nothing was analyzed', () => {
		assert.isUndefined(harness().status?.overview());
	});

	test('it names the query it works for, also after the analysis the query asked for', () => {
		const { status, text } = harness();
		status?.report(AnalysisPhase.Evaluate, { task: '@linter' });
		status?.report(AnalysisPhase.Parse);
		status?.report(AnalysisPhase.Evaluate);
		status?.report(AnalysisPhase.Evaluate, { task: 'dead-code', done: 1, total: 4 });
		assert.deepStrictEqual(text(), ['▶ evaluate @linter 0.0s', '▶ parse 0.0s', '✔ parse 0.0s ▶ evaluate @linter 0.0s', '✔ parse 0.0s ▶ evaluate ━━━━────────────  25% dead-code 0.0s']);
	});

	test('it says how to hide it if there is the space to', () => {
		const drawn = [120, 40].map(columns => {
			const { status, writes } = harness({ columns });
			status?.report(AnalysisPhase.Parse);
			return stripAnsi(writes[0]).includes(hint);
		});
		assert.deepStrictEqual(drawn, [true, false]);
	});

	test('it is removed before anything is printed, and only once', () => {
		const { status, writes } = harness();
		const wrapped = status?.wrap({ formatter: voidFormatter, stdout: m => writes.push(m), stderr: m => writes.push(m) });
		status?.report(AnalysisPhase.Parse);
		wrapped?.stdout('result');
		status?.clear();
		assert.deepStrictEqual(writes.slice(1), ['\r\x1b[2K', 'result']);
	});

	test('only terminals known to show the progress are sent it', () => {
		for(const [env, expected] of [[{}, false], [{ WT_SESSION: 'x' }, true]] as const) {
			const { status, writes } = harness({ env });
			status?.report(AnalysisPhase.Parse);
			status?.report(AnalysisPhase.Dataflow, { done: 1, total: 2 });
			status?.clear();
			assert.deepStrictEqual(['3;0', '1;50', '0;0'].map((code, i) => writes[i].includes(`\x1b]9;4;${code}\x07`)), [expected, expected, expected]);
		}
	});
});

describe('Analysis progress', withTreeSitter(parser => {
	test('an analysis reports its phases in order, and the line of each call', async() => {
		const analyzer = await new FlowrAnalyzerBuilder().setParser(parser).build();
		const reports: Parameters<AnalysisProgressListener>[] = [];
		analyzer.context().progress = (...args) => reports.push(args);
		analyzer.addRequest(requestFromInput('x <- 1\nprint(x)\ny <- x'));
		await analyzer.dataflow();
		const phases = reports.map(([phase]) => phase).filter((p, i, all) => p !== AnalysisPhase.Evaluate && p !== all[i - 1]);
		assert.deepStrictEqual(uniqueArray(phases), [AnalysisPhase.Parse, AnalysisPhase.Normalize, AnalysisPhase.Packages, AnalysisPhase.Dataflow, AnalysisPhase.Linking, AnalysisPhase.Effects]);
		assert.deepStrictEqual(reports.filter(([phase, at]) => phase === AnalysisPhase.Dataflow && at !== undefined).map(([, at]) => at), [{ file: undefined, line: 2, done: 2, total: 3 }]);
		assert.isTrue(reports.every(([, at]) => at?.done === undefined || at.total === undefined || at.done <= at.total));
		assert.strictEqual(reports.at(-1)?.[0], AnalysisPhase.Evaluate);
	});
}));
