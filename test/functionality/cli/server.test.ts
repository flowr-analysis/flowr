import { withShell } from '../_helper/shell';
import { FakeServer, fakeSend, withSocket } from '../_helper/net';
import type { FlowrHelloResponseMessage } from '../../../src/cli/repl/server/messages/message-hello';
import type {
	ExecuteEndMessage,
	ExecuteIntermediateResponseMessage,
	ExecuteRequestMessage
} from '../../../src/cli/repl/server/messages/message-repl';
import {
	type FileAnalysisRequestMessage,
	type FileAnalysisResponseMessageCompact,
	type FileAnalysisResponseMessageJson,
	type FileAnalysisResponseMessageNQuads,
	requestAnalysisMessage
} from '../../../src/cli/repl/server/messages/message-analysis';
import { jsonReplacer } from '../../../src/util/json';
import { extractCfg } from '../../../src/control-flow/control-flow-graph';
import { sanitizeAnalysisResults } from '../../../src/cli/repl/server/connection';
import type { Query } from '../../../src/queries/query';
import { Q } from '../../../src/search/flowr-search-builder';
import type { QueryRequestMessage, QueryResponseMessage } from '../../../src/cli/repl/server/messages/message-query';
import type { SliceRequestMessage, SliceResponseMessage } from '../../../src/cli/repl/server/messages/message-slice';
import type { FlowrErrorMessage } from '../../../src/cli/repl/server/messages/message-error';
import { afterAll, assert, describe, test, vi } from 'vitest';
import { uncompact } from '../../../src/cli/repl/server/compact';
import { getPlatform } from '../../../src/util/os';
import { FlowrAnalyzerBuilder } from '../../../src/project/flowr-analyzer-builder';
import { retrieveVersionInformation } from '../../../src/util/version';
import { FlowrFile } from '../../../src/project/context/flowr-file';
import { analyze } from '../_helper/analyzer';
import { FlowRServer, serverLog } from '../../../src/cli/repl/server/server';
import { FlowrAnalyzer } from '../../../src/project/flowr-analyzer';
import { limitRegexes } from '../../../src/cli/repl/server/timed-regex';
import { FlowrConfig } from '../../../src/config';
import { validateMessage } from '../../../src/cli/repl/server/validate';
import { TreeSitterExecutor } from '../../../src/r-bridge/lang-4.x/tree-sitter/tree-sitter-executor';

describe('flowr', () => {
	/* the tests of other files share the process */
	afterAll(() => limitRegexes(0));

	test('a message is used the way it was validated', () => {
		const message = { type: 'request-file-analysis', id: '0', content: 'x', cfg: 'false' };
		const result = validateMessage(message, requestAnalysisMessage);
		assert.deepStrictEqual(result, { type: 'success', message: { type: 'request-file-analysis', id: '0', content: 'x', cfg: false } });
	});

	const skip = getPlatform() !== 'linux';
	describe('Server', { concurrent: false }, withShell(shell => {
		test.skipIf(skip)('Correct Hello Message', withSocket(shell, async socket => {
			const messages = socket.getMessages();
			assert.strictEqual(messages.length, 1, 'Expected exactly one message to hello the client');

			const hello = messages[0] as FlowrHelloResponseMessage;
			const knownVersion = await retrieveVersionInformation(shell);

			assert.deepStrictEqual(hello, {
				type:       'hello',
				clientName: 'client-0',
				versions:   {
					r:      knownVersion.r,
					flowr:  knownVersion.flowr,
					engine: knownVersion.engine
				}
			}, 'Expected hello message to have the predefined format');
		}));

		test.skipIf(skip)('Messages do not have to arrive one per chunk', withSocket(shell, async socket => {
			const message = (id: string) => `${JSON.stringify({ type: 'request-repl-execution', ansi: false, id, expression: ':parse "€"' })}\n`;
			const all = Buffer.from(message('0') + message('1'));
			const withinEuro = all.lastIndexOf(Buffer.from('€')) + 1;
			socket.send(all.subarray(0, withinEuro));
			socket.send(all.subarray(withinEuro));
			await vi.waitFor(() => assert.deepStrictEqual(socket.getMessages().filter(m => m.type === 'end-repl-execution').map(m => m.id), ['0', '1']), 20_000);
			const results = socket.getMessages().filter(m => m.type === 'response-repl-execution') as ExecuteIntermediateResponseMessage[];
			assert.isTrue(['0', '1'].every(id => results.some(m => m.id === id && m.result.includes('€'))));
		}));

		test.skipIf(skip).each([
			{ type: 'call-context', callName: '^(a+)+$' },
			{ type: 'call-context', callName: '^(?=a)(a|aa)+$' },
			{ type: 'does-call', call: '1@x', calls: { type: 'name', name: '^(a{1,20}){1,20}$' } },
			{ type: 'search', search: Q.get({ name: '^(a+)+$', nameIsRegex: true }).build() }
		] as Query[])('No regular expression blocks the server: %j', query => withSocket(shell, async socket => {
			fakeSend<FileAnalysisRequestMessage>(socket, { type: 'request-file-analysis', id: '0', filetoken: 'x', content: `x <- function() ${'a'.repeat(42)}b()\nx()` });
			await socket.waitForMessage('response-file-analysis');
			fakeSend<QueryRequestMessage>(socket, { type: 'request-query', id: '1', filetoken: 'x', query: [query] });
			fakeSend<QueryRequestMessage>(socket, { type: 'request-query', id: '2', filetoken: 'x', query: [{ type: 'call-context', callName: '^a+b$' }] });
			await vi.waitFor(() => assert.strictEqual(socket.getMessages().at(-1)?.id, '2'), 20_000);
			const [attack, usual] = socket.getMessages().slice(-2) as QueryResponseMessage[];
			assert.include(JSON.stringify(attack.results), 'takes too long');
			assert.notInclude(JSON.stringify(usual.results), 'takes too long');
		})());

		test.skipIf(skip)('The limit for regular expressions can be disabled, and is absent without a server', withSocket(shell, () => {
			const isPlain = () => new RegExp('a+').constructor === /a+/.constructor;
			assert.isFalse(isPlain());
			new FlowRServer({ [shell.name]: shell }, shell.name, false, FlowrConfig.setInConfig(FlowrConfig.default(), 'server.regexTimeout', 0), new FakeServer());
			assert.isTrue(isPlain());
			return Promise.resolve();
		}));

		test.skipIf(skip)('N-Quads hold the results of every step, whatever parsed the code', async() => {
			await withSocket(new TreeSitterExecutor(), async socket => {
				fakeSend<FileAnalysisRequestMessage>(socket, { type: 'request-file-analysis', id: '0', format: 'n-quads', content: 'x <- 1' });
				await socket.waitForMessage('response-file-analysis');
				const { results } = socket.getMessages().at(-1) as FileAnalysisResponseMessageNQuads;
				assert.include(results.parse, '"binary_operator"');
				assert.isNotEmpty(results.normalize);
				assert.isNotEmpty(results.dataflow);
			})();
		});

		test.skipIf(skip)('Process simple REPL Message', withSocket(shell, async socket => {
			fakeSend<ExecuteRequestMessage>(socket, {
				type:       'request-repl-execution',
				ansi:       false,
				id:         '0',
				expression: '1 + 1'
			});

			await socket.waitForMessage('end-repl-execution');

			const messages = socket.getMessages();

			assert.deepStrictEqual(messages[1] as ExecuteIntermediateResponseMessage, {
				type:   'response-repl-execution',
				id:     '0',
				stream: 'stdout',
				result: '[1] 2\n'
			}, 'response message should contain request id, result should be not in standard error (no failure), and it should be the correct result');

			assert.deepStrictEqual(messages[2] as ExecuteEndMessage, {
				type: 'end-repl-execution',
				id:   '0',
			}, 'the end message should have the same id as the response (and come after the response)');

		}));


		test.skipIf(skip)('Analyze a simple expression', withSocket(shell, async socket => {
			fakeSend<FileAnalysisRequestMessage>(socket, {
				type:      'request-file-analysis',
				id:        '42',
				filetoken: 'super-token',
				filename:  'x',
				content:   '1 + 1'
			});
			await socket.waitForMessage('response-file-analysis');
			const messages = socket.getMessages(['hello', 'response-file-analysis']);

			const response = messages[1] as FileAnalysisResponseMessageJson;

			// we are testing the server and not the slicer here!
			const analyzer = await new FlowrAnalyzerBuilder()
				.setParser(shell)
				.build();
			analyzer.addRequest('1 + 1');
			const results = sanitizeAnalysisResults(await analyzer.parse(), await analyzer.normalize(), await analyzer.dataflow());

			// cfg should not be set as we did not request it
			assert.isUndefined(response.cfg, 'Expected the cfg to be undefined as we did not request it');
			assert.strictEqual(response.id, '42', 'Expected the second message to have the same id as the request');


			// this is hideous and only to unify the ids
			const expected = JSON.stringify(results, jsonReplacer)
				.replace(/,?[\s\n]*("id":\d+|"timing":\s*\d+|"file(Path)?":\s*"[^"]*"|\/tmp\/tmp-[a-zA-Z0-9-]*\.[rR]|<inline>)/g, '')
				.replaceAll(FlowrFile.INLINE_PATH, '');
			const got = JSON.stringify(response.results, jsonReplacer)
				.replace(/,?[\s\n]*("id":\d+|"timing":\s*\d+|"file(Path)?":\s*"[^"]*"|\/tmp\/tmp-[a-zA-Z0-9-]*\.[rR]|<inline>)/g, '')
				.replaceAll(FlowrFile.INLINE_PATH, '');

			assert.strictEqual(got, expected, 'Expected the second message to have the same results as the slicer');
		}));

		test.skipIf(skip)('Analyze a simple expression (Compact)', withSocket(shell, async socket => {
			fakeSend<FileAnalysisRequestMessage>(socket, {
				type:      'request-file-analysis',
				id:        '42',
				filetoken: 'super-token',
				format:    'compact',
				filename:  'x',
				content:   '1 + 1'
			});
			await socket.waitForMessage('response-file-analysis');
			const messages = socket.getMessages(['hello', 'response-file-analysis']);

			const response = messages[1] as FileAnalysisResponseMessageCompact;

			// we are testing the server and not the slicer here!
			const analyzer = await new FlowrAnalyzerBuilder()
				.setParser(shell)
				.build();
			analyzer.addRequest('1 + 1');
			const results = sanitizeAnalysisResults(await analyzer.parse(), await analyzer.normalize(), await analyzer.dataflow());

			// cfg should not be set as we did not request it
			assert.isUndefined(response.cfg, 'Expected the cfg to be undefined as we did not request it');

			assert.strictEqual(response.id, '42', 'Expected the second message to have the same id as the request');

			const unpacked = uncompact(response.results);

			// this is hideous and only to unify the ids
			const expected = JSON.stringify(results, jsonReplacer)
				.replace(/,?[\s\n]*("id":\d+|"timing":\s*\d+|"file(Path)?":\s*"[^"]*"|\/tmp\/tmp-[a-zA-Z0-9-]*\.[rR]|<inline>)/g, '')
				.replaceAll(FlowrFile.INLINE_PATH, '');
			const got = JSON.stringify(unpacked, jsonReplacer)
				.replace(/,?[\s\n]*("id":\d+|"timing":\s*\d+|"file(Path)?":\s*"[^"]*"|\/tmp\/tmp-[a-zA-Z0-9-]*\.[rR]|<inline>)/g, '')
				.replaceAll(FlowrFile.INLINE_PATH, '');

			assert.strictEqual(got, expected, 'Expected the second message to have the same results as the slicer');
		}));


		test.skipIf(skip)('Analyze the CFG', withSocket(shell, async socket => {
			fakeSend<FileAnalysisRequestMessage>(socket, {
				type:      'request-file-analysis',
				id:        '42',
				filetoken: 'super-token',
				filename:  'x',
				content:   'a;b',
				cfg:       true
			});
			await socket.waitForMessage('response-file-analysis');
			const messages = socket.getMessages(['hello', 'response-file-analysis']);

			const response = messages[1] as FileAnalysisResponseMessageJson;

			const gotCfg = response.cfg;
			assert.isDefined(gotCfg, 'Expected the cfg to be defined as we requested it');
			/* the response carries the analysis as plain json, so the graph to compare against is analyzed here */
			const expectedCfg = extractCfg(await (await analyze(shell, 'a;b')).dataflow());
			assert.equal(JSON.stringify(gotCfg?.graph, jsonReplacer), JSON.stringify(expectedCfg.graph, jsonReplacer), 'Expected the cfg to be the same as the one extracted from the results');
		}));

		test.skipIf(skip)('Process a Query', withSocket(shell, async socket => {
			fakeSend<FileAnalysisRequestMessage>(socket, {
				type:      'request-file-analysis',
				id:        '42',
				filetoken: 'super-token',
				filename:  'x',
				content:   'print(17)'
			});
			await socket.waitForMessage('response-file-analysis');

			/* request a query */
			fakeSend<QueryRequestMessage>(socket, {
				type:      'request-query',
				id:        '21',
				filetoken: 'super-token',
				query:     [{ type: 'call-context', callName: 'print' }]
			});

			await socket.waitForMessage('response-query');
			const messages = socket.getMessages(['hello', 'response-file-analysis', 'response-query']);
			const response = messages[2] as QueryResponseMessage;

			assert.exists(response.results['call-context'], 'Expected the query to return at least one result');
			assert.exists(response.results['.meta'], 'Expected the query to return at least one result');
			assert.equal(response.results['call-context']['kinds']['.']['subkinds']['.'].length, 1, 'We should find one call to print!');
		}));

		test.skipIf(skip)('Process a Slice', withSocket(shell, async socket => {
			fakeSend<FileAnalysisRequestMessage>(socket, {
				type:      'request-file-analysis',
				id:        '42',
				filetoken: 'super-token',
				filename:  'x',
				content:   'x <- 1\ny <- 2\nx + 1'
			});
			await socket.waitForMessage('response-file-analysis');
			fakeSend<SliceRequestMessage>(socket, {
				type:      'request-slice',
				id:        '21',
				filetoken: 'super-token',
				criterion: ['3@x']
			});
			await socket.waitForMessage('response-slice');
			const response = socket.getMessages(['hello', 'response-file-analysis', 'response-slice'])[2] as SliceResponseMessage;
			assert.strictEqual(response.results.reconstruct.code, 'x <- 1\nx');
		}));

		test.skipIf(skip)('A failed re-analysis keeps the token, empty content and requests are validated', withSocket(shell, async socket => {
			fakeSend<FileAnalysisRequestMessage>(socket, { type: 'request-file-analysis', id: '0', filetoken: 'x', content: 'x <- 1\nx + 1' });
			await socket.waitForMessage('response-file-analysis');
			fakeSend<FileAnalysisRequestMessage>(socket, { type: 'request-file-analysis', id: '1', filetoken: 'x', filepath: '/nonexistent/zz.R' });
			fakeSend<SliceRequestMessage>(socket, { type: 'request-slice', id: '2', filetoken: 'x', criterion: ['2@x'], noMagicComments: true });
			fakeSend<SliceRequestMessage>(socket, { type: 'request-slice', id: '3', filetoken: 'x', criterion: [] });
			fakeSend<FileAnalysisRequestMessage>(socket, { type: 'request-file-analysis', id: '4', content: '' });
			await vi.waitFor(() => assert.strictEqual(socket.getMessages().at(-1)?.id, '4'), 20_000);
			const [failed, sliced, noCriteria, empty] = socket.getMessages().slice(-4);
			assert.deepStrictEqual([failed.type, sliced.type, noCriteria.type, empty.type], ['error', 'response-slice', 'error', 'response-file-analysis']);
			assert.notInclude((noCriteria as FlowrErrorMessage).reason, 'Report a Bug');
		}));

		test.skipIf(skip)('Invalidate a file token', withSocket(shell, async socket => {
			/* analyze and drop the very same token in one request */
			fakeSend<FileAnalysisRequestMessage>(socket, {
				type:            'request-file-analysis',
				id:              '42',
				filetoken:       'super-token',
				filename:        'x',
				content:         'print(17)',
				invalidateToken: 'super-token'
			});
			await socket.waitForMessage('response-file-analysis');

			const analysis = socket.getMessages(['hello', 'response-file-analysis'])[1] as FileAnalysisResponseMessageJson;
			assert.strictEqual(analysis.id, '42', 'Expected the analysis response to carry the request id');
			assert.exists(analysis.results.dataflow, 'Expected the analysis to still produce results before the token is dropped');

			/* as the token is dropped after the response, it must no longer be queryable */
			fakeSend<QueryRequestMessage>(socket, {
				type:      'request-query',
				id:        '21',
				filetoken: 'super-token',
				query:     [{ type: 'call-context', callName: 'print' }]
			});
			await socket.waitForMessage('error');
			const error = socket.getMessages(['hello', 'response-file-analysis', 'error'])[2] as FlowrErrorMessage;
			assert.strictEqual(error.id, '21', 'Expected the error to carry the query id');
			assert.match(error.reason, /never been analyzed/, 'Expected the token to be dropped after the response');

			/* a request carrying only invalidateToken needs no file and is answered with empty results */
			fakeSend<FileAnalysisRequestMessage>(socket, {
				type:            'request-file-analysis',
				id:              '43',
				invalidateToken: 'super-token'
			});
			await vi.waitFor(() => assert.strictEqual(socket.getMessages().at(-1)?.id, '43'), 20_000);
			const dropOnly = socket.getMessages(['hello', 'response-file-analysis', 'error', 'response-file-analysis'])[3] as FileAnalysisResponseMessageJson;
			assert.strictEqual(dropOnly.id, '43', 'Expected the invalidation response to carry the request id');
			assert.strictEqual(Object.keys(dropOnly.results).length, 0, 'Expected the drop-only request to be answered with empty results');
		}));

		test.skipIf(skip)('An answer that cannot be stringified is logged, reported, and does not affect the next one', withSocket(shell, async socket => {
			fakeSend<FileAnalysisRequestMessage>(socket, { type: 'request-file-analysis', id: '0', filetoken: 'x', content: 'x <- 1' });
			await socket.waitForMessage('response-file-analysis');
			const circular: Record<string, unknown> = {};
			circular.self = circular;
			const logged = vi.spyOn(serverLog, 'error');
			const query = vi.spyOn(FlowrAnalyzer.prototype, 'query').mockResolvedValueOnce(circular as never).mockResolvedValueOnce(circular as never);
			try {
				fakeSend<QueryRequestMessage>(socket, { type: 'request-query', id: '1', filetoken: 'x', query: [{ type: 'call-context', callName: 'x' }] });
				fakeSend<SliceRequestMessage>(socket, { type: 'request-slice', id: '2', filetoken: 'x', criterion: ['1@x'] });
				fakeSend<QueryRequestMessage>(socket, { type: 'request-query', id: '3', filetoken: 'x', query: [{ type: 'call-context', callName: 'x' }] });
				await socket.waitForMessage('response-query');
				const messages = socket.getMessages(['hello', 'response-file-analysis', 'error', 'error', 'response-query']);
				assert.deepStrictEqual(messages.slice(2).map(m => m.id), ['1', '2', '3']);
				assert.isTrue(messages.slice(2, 4).every(m => (m as FlowrErrorMessage).reason.includes('circular')));
				assert.strictEqual(logged.mock.calls.filter(([m]) => String(m).includes('circular')).length, 2);
			} finally {
				query.mockRestore();
				logged.mockRestore();
			}
		}));

		test.skipIf(skip)('Many requests in quick succession do not crash', withSocket(shell, async socket => {
			/* fire an analysis and a burst of slices/queries for the same token without awaiting in between */
			fakeSend<FileAnalysisRequestMessage>(socket, {
				type:      'request-file-analysis',
				id:        'a',
				filetoken: 'super-token',
				filename:  'x',
				content:   'x <- 1\ny <- x + 2\nprint(y)'
			});
			const burst = 12;
			for(let i = 0; i < burst; i++) {
				if(i % 2 === 0) {
					fakeSend<SliceRequestMessage>(socket, {
						type:      'request-slice',
						id:        `s${i}`,
						filetoken: 'super-token',
						criterion: ['3@y']
					});
				} else {
					fakeSend<QueryRequestMessage>(socket, {
						type:      'request-query',
						id:        `q${i}`,
						filetoken: 'super-token',
						query:     [{ type: 'call-context', callName: 'print' }]
					});
				}
			}

			/* wait until every request produced its response (hello + analysis + burst) */
			const expected = 2 + burst;
			for(let waited = 0; socket.getMessages().length < expected && waited < 100; waited++) {
				await new Promise(resolve => setTimeout(resolve, 100));
			}

			const messages = socket.getMessages();
			assert.strictEqual(messages.length, expected, `expected ${expected} messages, got ${messages.length}`);
			assert.isUndefined(messages.find(m => m.type === 'error'), 'no request may fail when they arrive in quick succession');
		}));
	}));
});
