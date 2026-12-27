import { assert, describe, test } from 'vitest';
import { Q } from '../../../src/search/flowr-search-builder';
import { VertexType } from '../../../src/dataflow/graph/vertex';
import { Enrichment } from '../../../src/search/search-executor/search-enrichers';
import { flowrSearchToAscii, flowrSearchToMermaid } from '../../../src/search/flowr-search-printer';

describe('Search Printer', () => {
	test('leaves out arguments that are not given', () => {
		const search = Q.filter(VertexType.FunctionCall).to(Enrichment.CallTargets);
		assert.notInclude(flowrSearchToAscii(search), 'undefined');
		assert.notInclude(flowrSearchToMermaid(search), 'undefined');
	});
});
