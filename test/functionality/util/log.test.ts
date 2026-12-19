import { afterAll, assert, beforeAll, describe, test, vi } from 'vitest';
import fs from 'fs';
import os from 'os';
import path from 'path';
import vm from 'vm';
import { FlowrLogger, lazyLog, log, LogLevel, setLogLevel, setVerbose } from '../../../src/util/log';
import { setMinLevelOfAllLogs } from '../_helper/log';
import { dataflowLogger } from '../../../src/dataflow/logger';

describe('Logging', () => {
	let dir: string;
	let before: number;
	beforeAll(() => {
		before = log.settings.minLevel;
		dir = fs.mkdtempSync(path.join(os.tmpdir(), 'flowr-log-'));
	});
	afterAll(() => {
		setVerbose(false);
		setMinLevelOfAllLogs(before);
		fs.rmSync(dir, { recursive: true, force: true });
	});

	test('a message is only built if its level is enabled', () => {
		const logger = new FlowrLogger({ type: 'hidden', minLevel: LogLevel.Warn });
		const built: string[] = [];
		for(const level of ['debug', 'warn', 'error'] as const) {
			lazyLog(logger, level, () => {
				built.push(level);
				return level;
			});
		}
		assert.deepStrictEqual(built, ['warn', 'error']);
	});

	test('a lazy message names the place that logs it', () => {
		const logger = new FlowrLogger({ type: 'hidden' }).getSubLogger({ name: 'child' });
		const places: string[] = [];
		logger.attachTransport(entry => places.push(JSON.stringify(entry)));
		lazyLog(logger, 'warn', () => 'message');
		assert.include(places[0], 'log.test.ts');
	});

	test('a message from a folder called internal names its file', () => {
		const places: string[] = [];
		const logger = new FlowrLogger({ type: 'hidden' });
		logger.attachTransport(entry => places.push(JSON.stringify(entry)));
		const file = path.resolve('src/dataflow/internal/linker.ts');
		/* runs as if it was that file */
		(vm.runInThisContext('l => l.warn("message")', { filename: file }) as (l: FlowrLogger) => void)(logger);
		assert.include(places[0], 'src/dataflow/internal/linker.ts');
	});

	test('a config does not silence --verbose', () => {
		setVerbose(true);
		setLogLevel('fatal');
		assert.deepStrictEqual([log, dataflowLogger].map(l => l.settings.minLevel), [LogLevel.Trace, LogLevel.Trace]);
		setVerbose(false);
		setLogLevel('fatal');
		assert.deepStrictEqual([log, dataflowLogger].map(l => l.settings.minLevel), [LogLevel.Fatal, LogLevel.Fatal]);
	});

	test('the log file holds what loggers derived before report', async() => {
		const logger = new FlowrLogger({ type: 'hidden' });
		const child = logger.getSubLogger({ name: 'child' });
		const file = path.join(dir, 'flowr.log');
		logger.logToFile(file);
		child.warn('from the child');
		await vi.waitFor(() => assert.include(fs.readFileSync(file, 'utf-8'), 'from the child'));
	});
});
