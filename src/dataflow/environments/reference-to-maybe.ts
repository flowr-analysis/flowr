import { type IdentifierDefinition, type IdentifierReference, Identifier } from './identifier';
import type { DataflowGraph } from '../graph/graph';
import { NodeId } from '../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { type ControlDependency, withCds } from '../info';
import { REnvironment, type REnvironmentInformation } from './environment';
import { DfgVertex } from '../graph/vertex';
import { RFunctionDefinition } from '../../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';

/** copy of the definition with the given cds attached, marking it as maybe */
export function withAppliedCds(definition: IdentifierDefinition, defaultCd: readonly ControlDependency[] | undefined): IdentifierDefinition {
	return { ...definition, cds: withCds(definition.cds, defaultCd) };
}

/**
 * Attaches the given control dependencies to the definition of `name` made by `nodeId`, in whatever frame it is (`<<-` skips a local binding of the name).
 * Definitions of the same name made elsewhere survive whenever the conditional definition does not happen.
 * Copy-on-write: definitions are replaced, never mutated in place, so previously cloned
 * environments (e.g., snapshots stored in the dataflow graph) keep their state.
 */
export function applyCdsToDefinitions(environments: REnvironmentInformation, name: Identifier, nodeId: NodeId, defaultCd: readonly ControlDependency[] | undefined): void {
	const key = Identifier.getName(name);
	const isMade = (d: IdentifierDefinition) => d.nodeId === nodeId && !NodeId.isBuiltIn(d.definedAt) && (defaultCd !== undefined || d.cds === undefined);
	for(const frame of REnvironment.frames(environments.current)) {
		const defs = frame.memory.get(key);
		if(defs?.some(isMade)) {
			frame.writableMemory.set(key, defs.map(d => isMade(d) ? withAppliedCds(d, defaultCd) : d));
			frame.cache?.delete(key);
		}
	}
}

function addCds(target: { cds?: readonly ControlDependency[] }, cds: readonly ControlDependency[] | undefined): void {
	target.cds = withCds(target.cds, cds);
}

/** What is nested in an argument or operand and resolved at once never receives the conditions of the branch holding it, so take them from there */
export function addEnclosingCds(graph: DataflowGraph, id: NodeId): void {
	const vertex = graph.getVertex(id);
	if(vertex === undefined || vertex.cds?.some(cd => cd.byPromise !== true)) {
		return;
	}
	for(let node = graph.idMap?.get(id); node?.info.parent !== undefined;) {
		node = graph.idMap?.get(node.info.parent);
		if(node === undefined || RFunctionDefinition.is(node)) {
			return;
		}
		const cds = graph.getVertex(node.info.id)?.cds?.filter(cd => cd.byPromise !== true);
		if(cds?.length) {
			addCds(vertex, cds);
			return;
		}
	}
}

/**
 * Marks the reference as maybe (i.e., as controlled by a set of {@link IdentifierReference#cds|control dependencies}).
 * With `includeDefs`, the cds are also attached (copy-on-write) to the definition the reference
 * itself made, see {@link applyCdsToDefinitions}.
 */
export function makeReferenceMaybe(ref: IdentifierReference, graph: DataflowGraph, environments: REnvironmentInformation, includeDefs: boolean, defaultCd: ControlDependency[] | undefined = undefined): IdentifierReference {
	if(includeDefs && ref.name) {
		applyCdsToDefinitions(environments, ref.name, ref.nodeId, defaultCd);
	}
	const node = graph.getVertex(ref.nodeId);
	if(node) {
		addCds(node, defaultCd);
	}
	if(ref.cds === undefined) {
		return { ...ref, cds: defaultCd ? Array.from(defaultCd) : [] };
	}
	return defaultCd ? { ...ref, cds: withCds(ref.cds, defaultCd) } : ref;
}

/**
 * Marks all references as maybe (i.e., as controlled by a set of {@link IdentifierReference#cds|control dependencies}).
 * @see {@link makeReferenceMaybe}
 */
export function makeAllMaybe(references: readonly IdentifierReference[] | undefined, graph: DataflowGraph, environments: REnvironmentInformation, includeDefs: boolean, applyCds: ControlDependency[] | undefined = undefined): IdentifierReference[] {
	return references?.map(ref => makeReferenceMaybe(ref, graph, environments, includeDefs, applyCds)) ?? [];
}

/** apply the given cds to all elements in the graph and also transform the given references similar to {@link makeAllMaybe}. */
export function applyCdsToAllInGraphButConstants(graph: DataflowGraph, references: readonly IdentifierReference[], cds: readonly ControlDependency[]): void {
	for(const [,v] of graph.vertices(true)) {
		if(!DfgVertex.isValue(v)) {
			addCds(v, cds);
		}
	}
	for(const ref of references) {
		addCds(ref, cds);
	}
}

/**
 * apply the given cds to all given references, but not to the graph. This is useful if we want to mark the references as maybe without marking all other nodes in the graph as maybe.
 */
export function applyCdToReferences(references: readonly IdentifierReference[], cds: readonly ControlDependency[]): void {
	if(cds.length > 0) {
		for(const ref of references) {
			addCds(ref, cds);
		}
	}
}
