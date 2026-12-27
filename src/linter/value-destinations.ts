import type { DataflowGraph } from '../dataflow/graph/graph';
import { Dataflow } from '../dataflow/graph/df-helper';
import { DfgVertex } from '../dataflow/graph/vertex';
import { EdgeType } from '../dataflow/graph/edge';
import { Identifier, type BrandedIdentifier } from '../dataflow/environments/identifier';
import { getOrSet } from '../util/collections/defaultmap';
import { RNode } from '../r-bridge/lang-4.x/ast/model/model';
import { RAccess } from '../r-bridge/lang-4.x/ast/model/nodes/r-access';
import { RArgument } from '../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { RFunctionCall, EmptyArgument } from '../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { RFunctionDefinition } from '../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';
import type { AstIdMap, ParentInformation } from '../r-bridge/lang-4.x/ast/model/processing/decorate';
import { NodeId } from '../r-bridge/lang-4.x/ast/model/processing/node-id';

export enum ValueDestinationKind {
	/** assigned to a variable, or to a field of it */
	Variable = 'variable',
	/** given as a named argument */
	ArgumentName = 'argument-name',
	/** given as the last unnamed argument of a call */
	LastUnnamedArgument = 'last-unnamed-argument'
}

interface DestinationBase {
	/** of the variable (`cfg$password`), the argument, or the called function */
	readonly name:   BrandedIdentifier
	/** the definition, argument name, or call */
	readonly anchor: RNode<ParentInformation>
}

/** A name a value is stored under, or a call it is handed to. */
export type ValueDestination = DestinationBase & ({
	readonly kind:       ValueDestinationKind.Variable
	readonly definition: NodeId
} | {
	readonly kind: ValueDestinationKind.ArgumentName
} | {
	readonly kind: ValueDestinationKind.LastUnnamedArgument
	readonly call: RFunctionCall<ParentInformation>
});

/** What {@link ValueDestination.around} and {@link ValueDestination.finder} look at. */
export interface ValueDestinationInfo {
	readonly graph: DataflowGraph
	readonly idMap: AstIdMap
	/** functions whose result is built from their arguments, by plain and qualified name */
	readonly pure:  ReadonlySet<BrandedIdentifier>
}

/** the name of a defined variable, with the fields of an access it is written through (`cfg$password`) */
function definedName(node: RNode<ParentInformation>, idMap: AstIdMap): string {
	let name = NodeId.recoverBareName(node.info.id, idMap) ?? '';
	for(const parent of RNode.iterateParents(node, idMap)) {
		if(!RAccess.is(parent)) {
			break;
		}
		for(const arg of parent.access) {
			if(arg !== EmptyArgument && arg.value !== undefined) {
				name += '$' + (NodeId.recoverBareName(arg.value.info.id, idMap) ?? '');
			}
		}
	}
	return name;
}

/**
 * Where a value goes: the variables it is assigned to and the arguments it is given as.
 * @helper dataflow
 */
export const ValueDestination = {
	name: 'ValueDestination',
	/**
	 * The destinations in the expressions around the node, innermost first, without following any variable.
	 * The value is only carried on by calls which build their result from their arguments.
	 */
	around(this: void, node: RNode<ParentInformation>, { graph, idMap, pure }: ValueDestinationInfo): ValueDestination[] {
		const found: ValueDestination[] = [];
		let child = node;
		for(const current of [node, ...RNode.iterateParents(node, idMap)]) {
			if(RFunctionDefinition.is(current)) {
				break;
			}
			const fn = RFunctionCall.calledName(current) ?? '';
			const name = Identifier.getName(fn);
			/* `assign` and the like assign on their own, only what is defined within them is theirs */
			const known = Identifier.getNamespace(fn) === undefined ? name : Identifier.toString(fn);
			const opaque = RFunctionCall.is(current) && RArgument.is(child) && !pure.has(known);
			for(const def of Dataflow.sourcesOf(graph, current.info.id, EdgeType.DefinedBy)) {
				const anchor = idMap.get(def);
				if(anchor === undefined || !DfgVertex.isVariableDefinition(graph.getVertex(def))) {
					continue;
				}
				if(!opaque || RNode.iterateParents(anchor, idMap).some(p => p === current)) {
					found.push({ kind: ValueDestinationKind.Variable, name: definedName(anchor, idMap), anchor, definition: def });
				}
			}
			if(RArgument.isNamed(current) && current !== node) {
				found.push({ kind: ValueDestinationKind.ArgumentName, name: String(Identifier.getName(current.name.content)), anchor: current.name });
				break;
			} else if(RFunctionCall.is(current) && child === current.arguments.findLast(a => a !== EmptyArgument && a.name === undefined)) {
				found.push({ kind: ValueDestinationKind.LastUnnamedArgument, name, anchor: current, call: current });
			}
			if(opaque) {
				break;
			}
			child = current;
		}
		return found;
	},
	/**
	 * A search for the first destination of a value which `accepts`, following the reads of variables up to `maxHops` times.
	 * What is found beyond a variable is remembered, so that all values ending up in it share the walk.
	 */
	finder(
		this: void,
		info: ValueDestinationInfo,
		maxHops: number,
		accepts: (destination: ValueDestination) => boolean
	): (node: RNode<ParentInformation>) => ValueDestination | undefined {
		/* per number of hops taken */
		const beyond = Array.from({ length: maxHops }, () => new Map<NodeId, ValueDestination | null>());
		function find(node: RNode<ParentInformation>, hops: number): ValueDestination | undefined {
			for(const destination of ValueDestination.around(node, info)) {
				if(accepts(destination)) {
					return destination;
				} else if(destination.kind !== ValueDestinationKind.Variable || hops >= maxHops) {
					continue;
				}
				const found = getOrSet(beyond[hops], destination.definition, () => findFromReads(destination.definition, hops + 1) ?? null);
				if(found) {
					return found;
				}
			}
			return undefined;
		}
		function findFromReads(definition: NodeId, hops: number): ValueDestination | undefined {
			for(const read of Dataflow.sourcesOf(info.graph, definition, EdgeType.Reads)) {
				const node = info.idMap.get(read);
				const found = node && find(node, hops);
				if(found !== undefined) {
					return found;
				}
			}
			return undefined;
		}
		return node => find(node, 0);
	}
} as const;
