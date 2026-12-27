import { assert, describe, test } from 'vitest';
import { emptyGraph } from '../../../../src/dataflow/graph/dataflowgraph-builder';
import { EdgeType } from '../../../../src/dataflow/graph/edge';
import { mayRunDefinition } from '../../../../src/dataflow/internal/linker';
import { NodeId } from '../../../../src/r-bridge/lang-4.x/ast/model/processing/node-id';
import { defaultEnv } from '../../_helper/dataflow/environment-builder';

describe('Whether a call may run a definition of the program', () => {
	const mayRun = (target: NodeId) => mayRunDefinition(0, emptyGraph()
		.call(0, '-', [], { onlyBuiltIn: false })
		.defineFunction(target, [], { entryPoint: target, graph: new Set(), environment: defaultEnv() })
		.addEdge(0, target, EdgeType.Calls));

	test('it does if the program defines the function', () => {
		assert.isTrue(mayRun(1));
	});
	test('it does not if a package exports it, although the export is a function definition as well', () => {
		assert.isFalse(mayRun(NodeId.fromPkgFn('lubridate', '-')));
	});
});
