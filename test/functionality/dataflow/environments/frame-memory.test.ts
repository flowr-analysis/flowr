import { assert, describe, test } from 'vitest';
import { FlowrAnalyzerBuilder } from '../../../../src/project/flowr-analyzer-builder';
import { requestFromInput } from '../../../../src/r-bridge/retriever';
import { FlowrConfig } from '../../../../src/config';
import { Frame } from '../../../../src/dataflow/environments/frame-memory';
import type { BrandedIdentifier, IdentifierDefinition } from '../../../../src/dataflow/environments/identifier';

describe('frame memory', { sequential: true }, () => {
	/** an overlay reads through to what it was forked from, a copy does not */
	function forksIntoOverlay(): boolean {
		const bindings = new Map<BrandedIdentifier, IdentifierDefinition[]>(Array.from({ length: 100 }, (_, i) => [`x${i}`, []]));
		const fork = Frame.of(bindings).forWrite();
		bindings.set('late', []);
		return fork.has('late');
	}

	test.each([[0, false], [4, true], [undefined, true]])('solver.maxOverlayDepth of %s', async(depth, overlays) => {
		const analyzer = await new FlowrAnalyzerBuilder().setEngine('tree-sitter').setConfig(FlowrConfig.setInConfig(FlowrConfig.default(), 'solver.maxOverlayDepth', depth)).build();
		analyzer.addRequest(requestFromInput('x <- 1'));
		await analyzer.dataflow();
		assert.strictEqual(forksIntoOverlay(), overlays);
	});
});
