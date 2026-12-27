import { RNode } from '../../r-bridge/lang-4.x/ast/model/model';
import { NodeId } from '../../r-bridge/lang-4.x/ast/model/processing/node-id';
import type { AstIdMap, ParentInformation } from '../../r-bridge/lang-4.x/ast/model/processing/decorate';
import { RAccess } from '../../r-bridge/lang-4.x/ast/model/nodes/r-access';
import { RArgument } from '../../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { RFunctionCall } from '../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { RFunctionDefinition } from '../../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';
import { RString } from '../../r-bridge/lang-4.x/ast/model/nodes/r-string';
import { RSymbol } from '../../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import { type BrandedIdentifier, type ClassName, Identifier } from '../environments/identifier';
import { DefaultMap } from '../../util/collections/defaultmap';
import type { DataflowGraph } from '../graph/graph';
import { DfgVertex, VertexType } from '../graph/vertex';
import { EdgeType } from '../graph/edge';
import { Dataflow } from '../graph/df-helper';
import { type ClassDeclaration, ClassSystem, MemberVisibility } from './class-declaration';

/** The name an R6 method sees the methods of the classes its class inherits from by. */
const Super: BrandedIdentifier = 'super';

/** What a method of a reference class calls the one it overrides by. */
const CallSuper: BrandedIdentifier = 'callSuper';

/** A declaration binding its instance for its methods (R6, reference classes), with the values its lists of members give them. */
interface InstanceClass {
	readonly declared: ClassDeclaration
	readonly members:  ReadonlyMap<BrandedIdentifier, readonly RNode<ParentInformation>[]>
	readonly parents:  Set<NodeId>
	readonly children: Set<NodeId>
}

/** What a read of a member of the instance a method is called on reaches. */
export interface InstanceMember {
	/** the functions it may be, one per class that may be the one of the instance */
	readonly methods: readonly NodeId[]
	/** whether reading the member runs them already, as for an active binding of R6 */
	readonly active:  boolean
}

/** The members given by the `list(...)` arguments of a class-declaring call (`public`, `private`, `active`, `methods`). */
function membersGiven(call: RFunctionCall<ParentInformation>): ReadonlyMap<BrandedIdentifier, readonly RNode<ParentInformation>[]> {
	const members = new DefaultMap<BrandedIdentifier, RNode<ParentInformation>[]>(() => []);
	for(const list of call.arguments.map(RArgument.valueOf)) {
		if(!RFunctionCall.isNamed(list, 'list')) {
			continue;
		}
		for(const member of list.arguments) {
			if(RArgument.isNamed(member) && member.value !== undefined) {
				members.get(Identifier.getName(member.name.content)).push(member.value);
			}
		}
	}
	return new Map(members.entries());
}

/** The name a field access reads, `undefined` if it is computed. */
function fieldOf(access: RAccess<ParentInformation>): string | undefined {
	const field = access.operator === '$' || (access.operator === '[[' && access.access.length === 1) ? RArgument.valueOf(access.access[0]) : undefined;
	return RString.is(field) ? field.content.str : RSymbol.is(field) && access.operator === '$' ? Identifier.getName(field.content) : undefined;
}

/**
 * What the methods of R6 and reference classes reach through the instance they are called on (`self$m()`, `private$m()`, `super$m()`, `.self$m()`).
 * The class of the instance is the one declaring the method or one inheriting from it, so every override is a candidate as well.
 */
export class InstanceMethods {
	private readonly graph:         DataflowGraph;
	private readonly definitionsOf: (id: NodeId) => Iterable<NodeId>;
	private known:                  ReadonlyMap<NodeId, InstanceClass> | undefined;

	/**
	 * @param graph         - The graph of the program
	 * @param definitionsOf - The functions a member given by name (`list(run = run_impl)`) may be
	 */
	constructor(graph: DataflowGraph, definitionsOf: (id: NodeId) => Iterable<NodeId>) {
		this.graph = graph;
		this.definitionsOf = definitionsOf;
	}

	/** What the access `id` reads off the instance of the method it is written in, `undefined` if it is no such access or the member is no function the program gives. */
	public memberReadBy(id: NodeId): InstanceMember | undefined {
		const idMap = this.graph.idMap;
		const access = idMap?.get(id);
		if(idMap === undefined || !RAccess.is(access) || !RSymbol.is(access.accessed)) {
			return undefined;
		}
		const instance = Identifier.getName(access.accessed.content);
		const name = fieldOf(access);
		const declaring = name === undefined ? undefined : this.classAround(access, instance, idMap);
		if(name === undefined || declaring === undefined || this.isBoundWithin(Dataflow.targetsOf(this.graph, access.accessed.info.id, EdgeType.Reads), declaring, idMap)) {
			return undefined;
		}
		return this.functionsOf(name, instance === Super ? this.inherited(this.classes().get(declaring)?.parents, name) : this.ofAnyInstance(declaring, name));
	}

	/** The methods the named call `id` in a method of a reference class may run, which sees those of its instance by name, as `callSuper` the one it overrides. */
	public calledByName(id: NodeId): readonly NodeId[] {
		const idMap = this.graph.idMap;
		const call = idMap?.get(id);
		if(idMap === undefined || !RFunctionCall.isNamed(call) || !this.classes().values().some(c => c.declared.system === ClassSystem.RefClass)) {
			return [];
		}
		const called = Identifier.getName(call.functionName.content);
		let method: BrandedIdentifier | undefined;
		for(const around of RNode.iterateParents(call, idMap)) {
			if(RFunctionDefinition.is(around)) {
				const given = RNode.directParent(around, idMap);
				method = RArgument.isNamed(given) ? Identifier.getName(given.name.content) : undefined;
			}
			const cls = RFunctionCall.is(around) ? this.classes().get(around.info.id) : undefined;
			if(cls === undefined) {
				continue;
			} else if(method === undefined || cls.declared.system !== ClassSystem.RefClass || this.isBoundWithin(Dataflow.nameReadsOf(id, this.graph), around.info.id, idMap)) {
				return [];
			}
			const found = called === CallSuper ? this.functionsOf(method, this.inherited(cls.parents, method)) : this.functionsOf(called, this.ofAnyInstance(around.info.id, called));
			return found?.methods ?? [];
		}
		return [];
	}

	/** The functions among the values `found` for the member `name`. */
	private functionsOf(name: BrandedIdentifier, found: readonly (readonly [InstanceClass, RNode<ParentInformation>])[]): InstanceMember | undefined {
		const methods = new Set<NodeId>();
		let active = false;
		for(const [cls, value] of found) {
			for(const definition of RFunctionDefinition.is(value) ? [value.info.id] : RSymbol.is(value) ? this.definitionsOf(value.info.id) : []) {
				if(DfgVertex.isFunctionDefinition(this.graph.getVertex(definition))) {
					methods.add(definition);
					active ||= cls.declared.members.some(m => m.name === name && m.visibility === MemberVisibility.Active);
				}
			}
		}
		return methods.size === 0 ? undefined : { methods: [...methods], active };
	}

	/** The class whose method `node` is written in, if that binds `instance` for its methods. */
	private classAround(node: RNode<ParentInformation>, instance: BrandedIdentifier, idMap: AstIdMap): NodeId | undefined {
		let inMethod = false;
		for(const around of RNode.iterateParents(node, idMap)) {
			inMethod ||= RFunctionDefinition.is(around);
			const declared = RFunctionCall.is(around) ? this.classes().get(around.info.id)?.declared : undefined;
			if(declared !== undefined) {
				return inMethod && (declared.instanceBindings?.includes(instance) || (instance === Super && declared.system === ClassSystem.R6)) ? around.info.id : undefined;
			}
		}
		return undefined;
	}

	/** Whether a method of the class binds what is read itself, as a parameter or a variable. */
	private isBoundWithin(read: readonly NodeId[], declaring: NodeId, idMap: AstIdMap): boolean {
		return read.some(t => !NodeId.isBuiltIn(t) && RNode.findEnclosing(t, idMap, n => n.info.id === declaring) !== undefined);
	}

	/** The values of `name` in the nearest classes having it, starting with `from` and going up. */
	private inherited(from: Iterable<NodeId> | undefined, name: BrandedIdentifier): (readonly [InstanceClass, RNode<ParentInformation>])[] {
		const found: (readonly [InstanceClass, RNode<ParentInformation>])[] = [];
		const pending = new Set(from);
		/* a set also visits what is added to it on the way */
		for(const id of pending) {
			const cls = this.classes().get(id);
			const values = cls?.members.get(name);
			if(cls !== undefined && values !== undefined) {
				found.push(...values.map(v => [cls, v] as const));
			} else {
				for(const p of cls?.parents ?? []) {
					pending.add(p);
				}
			}
		}
		return found;
	}

	/** The values of `name` for an instance of the class or any one inheriting from it. */
	private ofAnyInstance(declaring: NodeId, name: BrandedIdentifier): (readonly [InstanceClass, RNode<ParentInformation>])[] {
		const found = this.inherited([declaring], name);
		const inheriting = new Set(this.classes().get(declaring)?.children);
		for(const id of inheriting) {
			const cls = this.classes().get(id);
			if(cls !== undefined) {
				found.push(...(cls.members.get(name) ?? []).map(v => [cls, v] as const));
				for(const c of cls.children) {
					inheriting.add(c);
				}
			}
		}
		return found;
	}

	/** The classes of the program that bind their instance, by the call declaring them. */
	private classes(): ReadonlyMap<NodeId, InstanceClass> {
		if(this.known !== undefined) {
			return this.known;
		}
		const known = new Map<NodeId, InstanceClass>();
		const byName = new DefaultMap<BrandedIdentifier | ClassName, NodeId[]>(() => []);
		for(const [id, { classDecl }] of this.graph.verticesOfType(VertexType.FunctionCall)) {
			const call = classDecl?.instanceBindings === undefined ? undefined : this.graph.idMap?.get(id);
			if(classDecl === undefined || !RFunctionCall.is(call)) {
				continue;
			}
			known.set(id, { declared: classDecl, members: membersGiven(call), parents: new Set(), children: new Set() });
			/* reference classes inherit by the name of the class, R6 classes by the variable holding the generator */
			if(classDecl.system === ClassSystem.R6) {
				for(const definition of Dataflow.sourcesOf(this.graph, id, EdgeType.DefinedBy)) {
					const name = NodeId.recoverBareName(definition, this.graph.idMap);
					if(name !== undefined) {
						byName.get(name).push(id);
					}
				}
			} else if(classDecl.name !== undefined) {
				byName.get(classDecl.name).push(id);
			}
		}
		for(const [id, { declared, parents }] of known) {
			for(const parent of (declared.system === ClassSystem.R6 ? declared.byVariable : declared.contains).flatMap(p => byName.get(p))) {
				if(parent !== id) {
					parents.add(parent);
					known.get(parent)?.children.add(id);
				}
			}
		}
		return this.known = known;
	}
}
