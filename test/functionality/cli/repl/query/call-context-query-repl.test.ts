import { describe } from 'vitest';
import { FlowrConfig } from '../../../../../src/config';
import { assertReplParser } from '../../../_helper/repl';
import { CallContextQueryDefinition, type CallContextQuery  } from '../../../../../src/queries/catalog/call-context-query/call-context-query-format';

describe('Call-Context Query REPL Parser', () => {
	const parser = CallContextQueryDefinition.fromLine;
	const noName = { query: { type: 'call-context' } as CallContextQuery };
	assertReplParser({ parser, label: 'empty line', line: [], expectedParse: noName });
	assertReplParser({ parser, label: 'only a file', line: ['"/some dir/a.R"'], expectedParse: noName });
	assertReplParser({ parser, label: 'only a file with a protocol', line: ['file://a.R'], expectedParse: noName });
	assertReplParser({ parser, label:  'only a file, but protocols are ignored', line:   ['file://a.R'], config: FlowrConfig.amend(FlowrConfig.default(), c => {
		c.repl.respectProtocols = false;
	}), expectedParse: { query: { type: 'call-context', callName: 'file://a.R' }, rCode: undefined } });
	assertReplParser({ parser, label: 'only a name, for the code analyzed before', line: ['mean'], expectedParse: { query: { type: 'call-context', callName: 'mean' }, rCode: undefined } });
	assertReplParser({ parser, label: 'a name and code', line: ['.*', 'mean(x)'], expectedParse: { query: { type: 'call-context', callName: '.*' }, rCode: 'mean(x)' } });
	assertReplParser({ parser, label: 'a quoted name and file', line: ['".*"', '"/some dir/a.R"'], expectedParse: { query: { type: 'call-context', callName: '.*' }, rCode: '"/some dir/a.R"' } });
});
