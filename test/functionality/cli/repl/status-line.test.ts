import { assert, describe, test } from 'vitest';
import { FlowrConfig } from '../../../../src/config';
import { createStatusLine } from '../../../../src/cli/repl/status-line';
import { AnalysisPhase, type AnalysisProgressListener } from '../../../../src/project/analysis-progress';
import { FlowrAnalyzerBuilder } from '../../../../src/project/flowr-analyzer-builder';
import { requestFromInput } from '../../../../src/r-bridge/retriever';
import { stripAnsi, voidFormatter } from '../../../../src/util/text/ansi';
import { uniqueArray } from '../../../../src/util/collections/arrays';
import { withTreeSitter } from '../../_helper/shell';

function harness({ env = {}, isTTY = true, columns = 80, fancyOut = true }: { env?: NodeJS.ProcessEnv, isTTY?: boolean, columns?: number, fancyOut?: boolean } = {}) {
	const writes: string[] = [];
	const clock = { time: 0 };
	const config = FlowrConfig.amend(FlowrConfig.default(), c => {
		c.repl.fancyOut = fancyOut;
	});
	const status = createStatusLine(config, { env, now: () => clock.time, stdout: { isTTY, columns, write: s => writes.push(s) } });
	return { status, writes, clock, text: () => writes.map(w => stripAnsi(w.replace('\r\x1b[2K', ''))) };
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

	test('a new phase is drawn at once, a new line only after a while', () => {
		const { status, clock, text } = harness();
		status?.report(AnalysisPhase.Parse, '/some dir/a.R');
		status?.report(AnalysisPhase.Dataflow, '/some dir/a.R', 1);
		status?.report(AnalysisPhase.Dataflow, '/some dir/a.R', 2);
		clock.time = 1500;
		status?.report(AnalysisPhase.Dataflow, '/some dir/a.R', 42);
		assert.deepStrictEqual(text(), ['[0.0s] parsing a.R', '[0.0s] dataflow a.R:1', '[1.5s] dataflow a.R:42']);
	});

	test('it never wraps', () => {
		const { status, text } = harness({ columns: 12 });
		status?.report(AnalysisPhase.Dataflow, 'a-long-file-name.R', 1);
		assert.strictEqual(text()[0].length, 11);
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
			status?.clear();
			assert.strictEqual(writes[0].includes('\x1b]9;4;3\x07'), expected);
			assert.strictEqual(writes[1].includes('\x1b]9;4;0\x07'), expected);
		}
	});
});

describe('Analysis progress', withTreeSitter(parser => {
	test('an analysis reports its phases in order, and the line of each call', async() => {
		const analyzer = await new FlowrAnalyzerBuilder().setParser(parser).build();
		const reports: Parameters<AnalysisProgressListener>[] = [];
		analyzer.context().progress = (...args) => reports.push(args);
		analyzer.addRequest(requestFromInput('x <- 1\nprint(x)'));
		await analyzer.dataflow();
		const phases = reports.map(([phase]) => phase).filter((p, i, all) => p !== AnalysisPhase.Evaluate && p !== all[i - 1]);
		assert.deepStrictEqual(uniqueArray(phases), [AnalysisPhase.Parse, AnalysisPhase.Normalize, AnalysisPhase.Packages, AnalysisPhase.Dataflow, AnalysisPhase.Linking]);
		assert.deepStrictEqual(reports.filter(([phase, , line]) => phase === AnalysisPhase.Dataflow && line !== undefined).map(([, , line]) => line), [2]);
		assert.strictEqual(reports.at(-1)?.[0], AnalysisPhase.Evaluate);
	});
}));
