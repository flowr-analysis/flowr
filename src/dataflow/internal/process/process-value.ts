import { type DataflowInformation, ExitPointType } from '../../info';
import type { DataflowProcessorInformation } from '../../processor';
import type { RNodeWithParent } from '../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import { DataflowGraph } from '../../graph/graph';
import { VertexType } from '../../graph/vertex';
import { type Identifier, ReferenceType } from '../../environments/identifier';
import type { NodeId } from '../../../r-bridge/lang-4.x/ast/model/processing/node-id';

/** Processes a value node in the AST for dataflow analysis. For example, literals like numbers. */
export function processValue<OtherInfo>({ info: { id } }: RNodeWithParent, { cds, completeAst: { idMap }, environment }: DataflowProcessorInformation<OtherInfo>): DataflowInformation {
	return {
		unknownReferences: [],
		in:                [{ nodeId: id, name: undefined, cds, type: ReferenceType.Constant }],
		out:               [],
		environment,
		graph:             new DataflowGraph(idMap).addVertex({ tag: VertexType.Value, id, cds }, undefined),
		exitPoints:        [{ nodeId: id, type: ExitPointType.Default, cds }],
		entryPoint:        id,
		hooks:             []
	};
}

/** The information of a single read of `name` at `id`. */
export function processUse<OtherInfo>(id: NodeId, name: Identifier, { cds, completeAst: { idMap }, environment, ctx }: DataflowProcessorInformation<OtherInfo>): DataflowInformation {
	return {
		unknownReferences: [{ nodeId: id, name, cds, type: ReferenceType.Unknown }],
		in:                [],
		out:               [],
		environment,
		graph:             new DataflowGraph(idMap).addVertex({ tag: VertexType.Use, id, cds }, ctx.env.cleanEnv),
		entryPoint:        id,
		exitPoints:        [{ nodeId: id, type: ExitPointType.Default, cds }],
		hooks:             []
	};
}
