import type { AstIdMap, ParentInformation } from '../../r-bridge/lang-4.x/ast/model/processing/decorate';
import { NodeId } from '../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { RoleInParent } from '../../r-bridge/lang-4.x/ast/model/processing/role';
import { RNode } from '../../r-bridge/lang-4.x/ast/model/model';
import { RAccess } from '../../r-bridge/lang-4.x/ast/model/nodes/r-access';
import { RArgument } from '../../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { RBinaryOp } from '../../r-bridge/lang-4.x/ast/model/nodes/r-binary-op';
import { RExpressionList } from '../../r-bridge/lang-4.x/ast/model/nodes/r-expression-list';
import { RFunctionCall } from '../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { RFunctionDefinition } from '../../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';
import { RIfThenElse } from '../../r-bridge/lang-4.x/ast/model/nodes/r-if-then-else';
import { RParameter } from '../../r-bridge/lang-4.x/ast/model/nodes/r-parameter';
import { RString } from '../../r-bridge/lang-4.x/ast/model/nodes/r-string';
import { RSymbol } from '../../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import { RUnaryOp } from '../../r-bridge/lang-4.x/ast/model/nodes/r-unary-op';
import type { FlowrAnalyzerContext } from '../../project/context/flowr-analyzer-context';
import { isNotUndefined } from '../../util/assert';
import { DefaultMap, getOrSet } from '../../util/collections/defaultmap';
import type { AttachedBuiltIn } from '../environments/built-in';
import { BuiltInProcName } from '../environments/built-in-proc-name';
import { ArgProp } from '../environments/built-in-props';
import { REnvironment, type REnvironmentInformation } from '../environments/environment';
import { type BrandedIdentifier, type BrandedNamespace, Identifier, type IdentifierDefinition, ReferenceType } from '../environments/identifier';
import { Resolve } from '../environments/resolve-helper';
import { attachNamedIn, loadNodesForNamespace, symbolOrStringName } from './process/functions/call/built-in/built-in-library';
import { MatchArgs } from '../graph/match-args';
import { ExitPointType } from '../info';
import type { DataflowProcessorInformation } from '../processor';
import { limits } from '../limits';

type AstNode = RNode<ParentInformation>;
type Frame = NodeId | undefined;
type BuiltIns = Pick<FlowrAnalyzerContext['env'], 'builtInFunctionOf' | 'builtInDefinitionsOf' | 'statedDefinitionsOf'>;
/** The program being analyzed, with the packages attached where the question is asked. */
type AnalyzedProgram = Pick<DataflowProcessorInformation<unknown>, 'ctx' | 'environment' | 'names'>;
/** The expressions a value may come from, `undefined` for one that is missing. */
type Expressions = readonly (AstNode | undefined)[];

/** What an assignment, a parameter, or a call like `assign("f", return)` writes. */
interface NameWrite {
	readonly target:  AstNode
	readonly value:   AstNode | undefined
	/** whether it writes to a frame further out, like `<<-` */
	readonly outside: boolean
	/** whether the name may hold something else afterward, as for `l$f <- return` or with an environment to write to */
	readonly partial: boolean
}

/** A write with the function it binds its name in, `undefined` for the global frame. */
interface Binding extends NameWrite {
	readonly frame: Frame
}

/** What `node` writes, with the assignment it calls if that goes by another name. */
function writeOf(node: AstNode | undefined, env: BuiltIns, assignment?: AttachedBuiltIn): NameWrite | undefined {
	if(RParameter.is(node)) {
		return { target: node.name, value: node.defaultValue, outside: false, partial: false };
	}
	const name = RBinaryOp.is(node) ? node.operator : RFunctionCall.calledName(node);
	const builtIn = name === undefined ? undefined : assignment ?? env.builtInFunctionOf(name);
	if(builtIn?.processorName !== BuiltInProcName.Assignment) {
		return undefined;
	}
	const { sig = [], swapSourceAndTarget, superAssignment } = builtIn.config ?? {};
	const formals = sig.map(([name]) => name);
	const bound = RFunctionCall.is(node) ? MatchArgs.toNames(node.arguments, formals) : undefined;
	const [first, second] = RBinaryOp.is(node) ? [node.lhs, node.rhs] : formals.map(f => bound?.get(f)?.value);
	const [target, value] = swapSourceAndTarget ? [second, first] : [first, second];
	const elsewhere = bound !== undefined && bound.size > 2;
	return target && { target, value, outside: elsewhere || superAssignment === true, partial: elsewhere || RAccess.is(target) };
}

/** The name a symbol or string holds, or the variable an access is made on (the `l` of `l$f[[1]]`). */
function nameOf(node: AstNode | undefined): BrandedIdentifier | undefined {
	return RAccess.is(node) ? nameOf(node.accessed) : symbolOrStringName(node);
}

/** The processors whose calls decide what of their arguments runs, or bind names in the frame of the caller. */
const SteeringProcessors: ReadonlySet<BuiltInProcName | undefined> = new Set([BuiltInProcName.IfThenElse, BuiltInProcName.ForLoop, BuiltInProcName.WhileLoop,
	BuiltInProcName.RepeatLoop, BuiltInProcName.ExpressionList, BuiltInProcName.Assignment, BuiltInProcName.Quote]);

/** Those that look up names their arguments do not read, or run code they hold. */
const LookupProcessors: ReadonlySet<BuiltInProcName | undefined> = new Set([BuiltInProcName.Get, BuiltInProcName.Eval]);

/** How a call of the built-in leaves what it is in, `undefined` if it does not. */
function jumpOf(builtIn: AttachedBuiltIn | undefined): ExitPointType | undefined {
	return builtIn?.processorName === BuiltInProcName.Default && builtIn.config?.cfgUnless === undefined ? builtIn.config?.cfg : undefined;
}

function isSteering(builtIn: AttachedBuiltIn | undefined): boolean {
	return jumpOf(builtIn) !== undefined || SteeringProcessors.has(builtIn?.processorName);
}

function needsProcessor(builtIn: AttachedBuiltIn | undefined): boolean {
	return isSteering(builtIn) || LookupProcessors.has(builtIn?.processorName);
}

/** The built-in a definition stands for, be it one itself or the export of an attached package that flowR defines. */
function builtInOf(definition: IdentifierDefinition, env: BuiltIns): AttachedBuiltIn | undefined {
	if(definition.type === ReferenceType.BuiltInFunction) {
		return typeof definition.processor === 'function' ? definition : undefined;
	} else if(definition.type !== ReferenceType.Function || definition.name === undefined || !NodeId.isBuiltIn(definition.nodeId)
		|| Identifier.getNamespace(definition.name) === undefined) {
		return undefined;
	}
	/* a name the NAMESPACE imports is bound as one of the package itself, so ask for the export it is as well */
	const [pkg, fn] = NodeId.toPkgFn(definition.nodeId) ?? [];
	/* an alias binds the export under a name no built-in lookup finds, but attaching it carried what the configuration states about the exported name along */
	return env.builtInFunctionOf(definition.name) ?? (pkg === undefined || fn === undefined ? undefined : env.builtInFunctionOf(Identifier.make(fn, pkg)))
		?? ('processor' in definition ? definition : undefined);
}

const NamesNoValue: ReadonlySet<RoleInParent | undefined> = new Set([RoleInParent.FunctionCallName, RoleInParent.ExpressionListGrouping, RoleInParent.ParameterName, RoleInParent.ArgumentName]);

/** Whether `node` names a construct steering control as a value, like the `return` of `f <- return`, be its package attached or not; `known` holds the answers by name. */
function namesSteering(node: AstNode, env: BuiltIns, known: Map<string, boolean>): boolean {
	const name = RSymbol.is(node) ? node.content : RString.is(node) ? node.content.str : undefined;
	return name !== undefined && !NamesNoValue.has(node.info.role)
		&& getOrSet(known, Identifier.toString(name), () => env.builtInDefinitionsOf(name).some(d => needsProcessor(builtInOf(d, env))));
}

/** Where a program binds its names, collected on demand and kept for one analysis only. */
export class ProgramNames {
	private bindings: DefaultMap<BrandedIdentifier, Binding[]> | undefined;
	private readonly bindingAt = new Map<NodeId, Binding>();
	/** whether the program uses a construct steering control as a value, as otherwise no name stands for one */
	private steers = false;
	/** the symbols reading each name, and the strings handed over, as `do.call("f", l)` looks one up */
	private reads:    DefaultMap<BrandedIdentifier, AstNode[]> | undefined;
	/** the search path with every package the program attaches anywhere */
	private loaded:   REnvironmentInformation | undefined;

	constructor(public readonly idMap: AstIdMap, private readonly ctx: FlowrAnalyzerContext) {}

	private get index(): DefaultMap<BrandedIdentifier, Binding[]> {
		return this.bindings ??= this.collect(new DefaultMap(() => []), this.idMap);
	}

	/** All bindings of `name`. */
	public bindingsOf(name: BrandedIdentifier): readonly Binding[] {
		return this.index.get(name);
	}

	/** The binding the assignment or parameter at `id` makes. */
	public boundAt(id: NodeId): Binding | undefined {
		return this.index && this.bindingAt.get(id);
	}

	/** Whether a name of the program may stand for a construct steering control. */
	public maySteer(): boolean {
		return this.index && this.steers;
	}

	/** The reads of `name` that see what `frame` binds. */
	public readsOf(name: BrandedIdentifier, frame: Frame): readonly AstNode[] {
		if(this.reads === undefined) {
			this.reads = new DefaultMap(() => []);
			for(const node of this.idMap.values()) {
				const parent = RNode.directParent(node, this.idMap);
				const name = RSymbol.is(node) || (RString.is(node) && RArgument.is(parent)) ? nameOf(node) : undefined;
				if(name !== undefined && writeOf(parent, this.ctx.env)?.target !== node) {
					this.reads.get(name).push(node);
				}
			}
		}
		return this.reads.get(name).filter(r => isVisibleAt(frame, r, this.idMap));
	}

	/** What the packages the program attaches anywhere state about the bare `name`, for a body analyzed before they are attached. */
	public attachedAnywhere(name: Identifier): readonly IdentifierDefinition[] {
		if(Identifier.getNamespace(name) !== undefined || this.ctx.env.statedDefinitionsOf(name) === undefined) {
			return [];
		}
		this.loaded ??= this.attachLoads(this.ctx.env.makeCleanEnv(), this.idMap);
		return Resolve.byNameAndType(name, this.loaded, ReferenceType.Function) ?? [];
	}

	/** The loads anywhere in the program that attach `pkg`, as far as {@link attachedAnywhere} was asked for. */
	public loadsOf(pkg: BrandedNamespace): readonly NodeId[] {
		return this.loaded === undefined ? [] : loadNodesForNamespace(this.loaded, pkg);
	}

	/** Takes in the nodes of a file the program sources, which the {@link idMap} has to hold already. */
	public include(sourced: AstIdMap): void {
		this.bindings &&= this.collect(this.bindings, sourced);
		this.reads = undefined;
		this.loaded &&= this.attachLoads(this.loaded, sourced);
	}

	private attachLoads(environment: REnvironmentInformation, nodes: AstIdMap): REnvironmentInformation {
		return nodes.values().reduce((env, node) => attachNamedIn(node, env, this.ctx), environment);
	}

	private collect(bindings: DefaultMap<BrandedIdentifier, Binding[]>, nodes: AstIdMap): DefaultMap<BrandedIdentifier, Binding[]> {
		const { env } = this.ctx;
		const known = new Map<string, boolean>();
		const add = (node: AstNode, write: NameWrite | undefined) => {
			const name = nameOf(write?.target);
			if(write !== undefined && name !== undefined && !this.bindingAt.has(node.info.id)) {
				const binding = { ...write, frame: write.outside ? undefined : RNode.findEnclosing(node.info.id, this.idMap, RFunctionDefinition.is) };
				this.bindingAt.set(node.info.id, binding);
				bindings.get(name).push(binding);
			}
		};
		/* an assignment may go by another name itself, like `a` in `a <- assign; a("f", return)` */
		const assignments = new Map<Identifier, AttachedBuiltIn>();
		for(const node of nodes.values()) {
			const write = writeOf(node, env);
			add(node, write);
			const assigned = RSymbol.is(write?.value) ? env.builtInFunctionOf(write.value.content) : undefined;
			if(assigned?.processorName === BuiltInProcName.Assignment) {
				assignments.set(nameOf(write?.target) ?? '', assigned);
			}
			this.steers ||= namesSteering(node, env, known) && writeOf(RNode.directParent(node, this.idMap), env)?.target !== node && !this.readsParameter(node);
		}
		for(const node of assignments.size === 0 ? [] : nodes.values()) {
			const assignment = assignments.get(RFunctionCall.calledName(node) ?? '');
			add(node, assignment && writeOf(node, env, assignment));
		}
		return bindings;
	}

	private readsParameter(node: AstNode): boolean {
		return RSymbol.is(node) && RNode.iterateParents(node, this.idMap).some(p => RFunctionDefinition.is(p) && p.parameters.some(q => q.name.content === node.content));
	}
}

/** Whether the program binds `name` in a frame enclosing the function the call is in, which a built-in found there leaves out */
function mayBeShadowed(name: BrandedIdentifier, call: NodeId, { names }: AnalyzedProgram): boolean {
	const bindings = names.bindingsOf(name).filter(b => !b.partial);
	if(bindings.length === 0 || RExpressionList.isImplicit(names.idMap.get(call))) {
		return false;
	}
	const own = names.idMap.get(RNode.findEnclosing(call, names.idMap, RFunctionDefinition.is) ?? '');
	return bindings.some(b => isVisibleAt(b.frame, own, names.idMap));
}

/** Whether the function the call is in, or one around it, surely made `name` a function of its own by then. */
function isShadowed(name: BrandedIdentifier, call: NodeId, { names }: AnalyzedProgram): boolean {
	const node = names.idMap.get(call);
	return node !== undefined && isFunctionBefore(names.bindingsOf(name), node, names.idMap);
}

/** Whether what `frame` binds is visible at `node`. */
function isVisibleAt(frame: Frame, node: AstNode | undefined, idMap: AstIdMap): boolean {
	return frame === undefined || RNode.iterateParents(node, idMap).some(p => p.info.id === frame);
}

/** Whether a statement of a function around `node` made one of the `bindings` a function before, which hides what the search path holds. A global one may be gone by the time a body runs. */
function isFunctionBefore(bindings: readonly Binding[], node: AstNode, idMap: AstIdMap): boolean {
	return bindings.some(({ value, frame, partial }) => {
		const write = RFunctionDefinition.is(value) && frame !== undefined && !partial ? RNode.directParent(value, idMap) : undefined;
		const block = write && RNode.directParent(write, idMap);
		return RExpressionList.is(block) && isVisibleAt(block.info.id, node, idMap) && RNode.precedesInBlock(write, node, idMap);
	});
}

/** What a call of `name` in a function body means by the packages the program attaches later, unless it binds the name itself. */
function attachedLater(name: Identifier, { names }: AnalyzedProgram): readonly IdentifierDefinition[] {
	const attached = names.attachedAnywhere(name);
	return attached.length > 0 && names.bindingsOf(Identifier.getName(name)).every(b => b.partial) ? attached : [];
}

/** The functions an expression may evaluate to. */
export interface FunctionValues {
	/** the built-ins steering control (`return`, `while`, `<-`, ...) */
	readonly steering: readonly AttachedBuiltIn[]
	/** whether it evaluates to nothing besides {@link steering} */
	readonly certain:  boolean
	/** whether there was too much to look at, so any function may be missing */
	readonly cutShort: boolean
}

interface Found {
	readonly builtIns:    Set<AttachedBuiltIn>
	readonly definitions: Set<RFunctionDefinition<ParentInformation>>
	/** whether something else was found, too */
	unknown:              boolean
	/** if a string stands for the function it names, where that name is looked up */
	readonly lookedUpAt?: AstNode
}

const nothingFound = (lookedUpAt?: AstNode): Found => ({ builtIns: new Set(), definitions: new Set(), unknown: false, lookedUpAt });

function include(found: Found, other: Found): void {
	for(const b of other.builtIns) {
		found.builtIns.add(b);
	}
	for(const d of other.definitions) {
		found.definitions.add(d);
	}
	found.unknown ||= other.unknown;
}

/**
 * Finds the functions an expression may evaluate to, independent of the order the program runs in. Function bodies are analyzed before
 * their calls are linked, so the dataflow graph cannot tell this yet.
 */
class FunctionValueSearch {
	private steps = 0;
	/** what is being answered right now, so that recursive functions end */
	private readonly active = new Set<NodeId>();
	private readonly knownCalls = new Map<NodeId, readonly RFunctionCall<ParentInformation>[]>();
	private readonly env:        BuiltIns;
	/** what the search path holds without anything the program binds */
	private readonly searchPath: REnvironmentInformation;

	constructor(private readonly program: AnalyzedProgram) {
		this.env = program.ctx.env;
		this.searchPath = REnvironment.cleanOf(program.environment);
	}

	/** Whether the search gave up, so that it may have missed any function. */
	public isCutShort(): boolean {
		return this.steps > limits.steps;
	}

	public search(start: Expressions, found: Found): Found {
		const todo = [...start];
		const seen = new Set<NodeId>();
		while(todo.length > 0) {
			const node = todo.pop();
			if(node === undefined || ++this.steps > limits.steps) {
				found.unknown = true;
			} else if(!seen.has(node.info.id)) {
				seen.add(node.info.id);
				todo.push(...this.step(node, found));
			}
		}
		return found;
	}

	/** Notes what `node` is in `found`, or returns the expressions it takes its value from. */
	private step(node: AstNode, found: Found): Expressions {
		if(RSymbol.is(node)) {
			return this.valuesNamed(node.content, node, found);
		} else if(found.lookedUpAt !== undefined && RString.is(node)) {
			return this.valuesNamed(node.content.str, found.lookedUpAt, found);
		} else if(RAccess.is(node)) {
			/* any element may be meant */
			found.unknown = true;
			return [node.accessed];
		} else if(RFunctionDefinition.is(node)) {
			found.definitions.add(node);
			return [];
		} else if(RExpressionList.is(node)) {
			return [node.children.at(-1)];
		} else if(RIfThenElse.is(node)) {
			return [node.then, node.otherwise];
		} else if(RFunctionCall.is(node)) {
			return this.resultsOfCall(node, found);
		}
		return [writeOf(node, this.env)?.value];
	}

	private valuesNamed(name: Identifier, at: AstNode, found: Found): Expressions {
		const { names } = this.program;
		const bindings = Identifier.getNamespace(name) === undefined ? names.bindingsOf(Identifier.getName(Identifier.boundAs(name))).filter(b => isVisibleAt(b.frame, at, names.idMap)) : [];
		const isHidden = bindings.some(isParameterBinding) || isFunctionBefore(bindings, at, names.idMap);
		const attached = isHidden ? [] : this.definitionsOf(name);
		/* the package may not be attached yet where the function runs */
		const later = isHidden || attached.length > 0 ? [] : names.attachedAnywhere(name);
		found.unknown ||= later.length > 0 || bindings.length + attached.length === 0;
		for(const definition of [...attached, ...later]) {
			const builtIn = builtInOf(definition, this.env);
			if(builtIn !== undefined) {
				found.builtIns.add(builtIn);
			}
			/* a package may be attached in some branches only */
			found.unknown ||= builtIn === undefined || definition.cds !== undefined;
		}
		return bindings.flatMap(b => this.valuesBoundBy(b, found));
	}

	/** What `name` stands for if the program does not bind it, a name without its package only if that is attached. */
	private definitionsOf(name: Identifier): readonly IdentifierDefinition[] {
		return Identifier.getNamespace(name) === undefined ? Resolve.byNameAndType(name, this.searchPath, ReferenceType.Function) ?? []
			: [this.env.builtInFunctionOf(name)].filter(isNotUndefined);
	}

	public valuesBoundBy(binding: Binding | undefined, found: Found): Expressions {
		if(binding === undefined || !isParameterBinding(binding)) {
			found.unknown ||= binding?.partial === true;
			return [binding?.value];
		}
		/* a call we do not see may hand over anything */
		found.unknown = true;
		const fn = this.program.names.idMap.get(binding.frame ?? '');
		const handed = RFunctionDefinition.is(fn) ? this.callsOf(fn).flatMap(c => this.applies(c) ? c.arguments.map(RArgument.valueOf) : handedTo(binding.target, c, fn)) : [];
		return [binding.value, ...handed].filter(isNotUndefined);
	}

	/** Searches on its own what `node` evaluates to, unless this is being answered already. */
	private searchOnce(node: AstNode, found: Found): Found {
		if(this.active.has(node.info.id)) {
			return { ...found, unknown: true };
		}
		this.active.add(node.info.id);
		this.search([node], found);
		this.active.delete(node.info.id);
		return found;
	}

	private calleesOf(call: RFunctionCall<ParentInformation>): Found {
		return this.searchOnce(call.named ? call.functionName : call.calledFunction, nothingFound());
	}

	private resultsOfCall(call: RFunctionCall<ParentInformation>, found: Found): Expressions {
		const { builtIns, definitions, unknown } = this.calleesOf(call);
		found.unknown ||= unknown;
		return [
			...[...definitions].flatMap(d => this.resultsOfDefinition(d)),
			...[...builtIns].flatMap(b => this.resultsOfBuiltIn(call, b, found))
		];
	}

	private resultsOfBuiltIn(call: RFunctionCall<ParentInformation>, builtIn: AttachedBuiltIn, found: Found): Expressions {
		const values = call.arguments.map(RArgument.valueOf);
		if(builtIn.processorName === BuiltInProcName.Get && builtIn.config?.returnsValue !== false && values[0] !== undefined) {
			/* `match.fun("return")` and `get(n)` look the name up */
			include(found, this.searchOnce(values[0], nothingFound(call)));
			return [];
		}
		/* the values a `switch` picks from, or a list holds */
		const alternatives = builtIn.processorName === BuiltInProcName.List ? 0
			: builtIn.processorName === BuiltInProcName.Default ? builtIn.config?.alternativeArgsFrom : undefined;
		if(alternatives !== undefined) {
			found.unknown = true;
			return values.slice(alternatives).filter(isNotUndefined);
		}
		return [aliasedArgument(call, builtIn)?.value];
	}

	private resultsOfDefinition(fn: RFunctionDefinition<ParentInformation>): readonly AstNode[] {
		const results: AstNode[] = [fn.body];
		RNode.visitAst(fn.body, node => {
			if(this.returns(node)) {
				results.push(...node.arguments.map(RArgument.valueOf).filter(isNotUndefined));
			}
			return RFunctionDefinition.is(node);
		});
		return results;
	}

	private returns(node: AstNode): node is RFunctionCall<ParentInformation> {
		const name = RFunctionCall.calledName(node);
		return name !== undefined && this.definitionsOf(name).some(d => jumpOf(builtInOf(d, this.env)) === ExitPointType.Return);
	}

	/** Whether `call` runs a function it is handed (`do.call`, `lapply`), with any of the values it is handed as well. */
	private applies(call: RFunctionCall<ParentInformation>): boolean {
		return this.calleesOf(call).builtIns.values().some(b => b.processorName === BuiltInProcName.Apply);
	}

	/** The calls in the program that may call `fn`, following the closure to wherever it is handed. */
	private callsOf(fn: AstNode): readonly RFunctionCall<ParentInformation>[] {
		const known = this.knownCalls.get(fn.info.id);
		if(known !== undefined) {
			return known;
		}
		/* a function reaching itself gets what was found so far */
		const calls: RFunctionCall<ParentInformation>[] = [];
		this.knownCalls.set(fn.info.id, calls);
		const todo = [fn];
		const seen = new Set<NodeId>();
		for(let node = todo.pop(); node !== undefined && ++this.steps <= limits.steps; node = todo.pop()) {
			const parent = RNode.directParent(node, this.program.names.idMap);
			if(seen.has(node.info.id) || parent === undefined) {
				continue;
			}
			seen.add(node.info.id);
			if(RFunctionCall.is(parent) && !RArgument.is(node)) {
				calls.push(parent);
			} else {
				todo.push(...this.usesThrough(node, parent));
			}
		}
		return calls;
	}

	/** Where the value of `node` goes on to from its `parent`. */
	private usesThrough(node: AstNode, parent: AstNode): readonly AstNode[] {
		const { names } = this.program;
		const binding = names.boundAt(parent.info.id);
		if(binding !== undefined) {
			return binding.value !== node ? [] : [...isParameterBinding(binding) ? [] : [parent], ...names.readsOf(nameOf(binding.target) ?? '', binding.frame)];
		} else if(RExpressionList.is(parent)) {
			return parent.children.at(-1) === node ? [parent] : [];
		} else if(RIfThenElse.is(parent)) {
			return parent.condition === node ? [] : [parent];
		} else if(RFunctionDefinition.is(parent)) {
			return this.callsOf(parent);
		}
		const call = RArgument.is(parent) ? RNode.directParent(parent, names.idMap) : undefined;
		if(!RFunctionCall.is(call)) {
			return [];
		} else if(this.applies(call)) {
			return [call.named ? call.functionName : call.calledFunction];
		} else if(this.returns(call)) {
			const own = RNode.iterateParents(call, names.idMap).find(RFunctionDefinition.is);
			return own !== undefined ? this.callsOf(own) : [];
		}
		const { builtIns, definitions } = this.calleesOf(call);
		return [
			...builtIns.values().some(b => aliasedArgument(call, b) === parent) ? [call] : [],
			...[...definitions].flatMap(d => [...matched(call, d)].filter(([, a]) => a === parent).flatMap(([name]) => names.readsOf(name, d.info.id)))
		];
	}
}

/** The arguments of `call` by the parameters of `fn` they are bound to. */
function matched(call: RFunctionCall<ParentInformation>, fn: RFunctionDefinition<ParentInformation>): ReadonlyMap<BrandedIdentifier, RArgument<ParentInformation>> {
	return MatchArgs.toNames(call.arguments, fn.parameters.map(p => Identifier.getName(p.name.content)));
}

/** What `call` hands to the `parameter` of `fn`, which may be any of the arguments it hands on with `...`. */
export function handedTo(parameter: AstNode, call: RFunctionCall<ParentInformation>, fn: RFunctionDefinition<ParentInformation>): Expressions {
	const bound = matched(call, fn);
	const name = nameOf(parameter) ?? '';
	if(Identifier.isDotDotDotAccess(name)) {
		const named = new Set([...bound].filter(([p]) => p !== name).map(([, a]) => a));
		return call.arguments.filter(RArgument.isNotEmpty).filter(a => !named.has(a)).map(a => a.value);
	}
	const own = bound.get(name);
	return own !== undefined ? [own.value] : call.arguments.map(RArgument.valueOf).filter(v => RSymbol.is(v) && Identifier.isDotDotDotAccess(v.content));
}

/** The argument a call of the built-in hands back, like the one of `identity`. */
function aliasedArgument(call: RFunctionCall<ParentInformation>, { config }: AttachedBuiltIn): RArgument<ParentInformation> | undefined {
	const sig = config?.sig ?? [];
	const handedBack = sig.find(([, props]) => (props & ArgProp.Alias) !== 0)?.[0];
	return handedBack === undefined ? undefined : MatchArgs.toNames(call.arguments, sig.map(([name]) => name)).get(handedBack);
}

function isParameterBinding({ target }: Binding): boolean {
	return target.info.role === RoleInParent.ParameterName;
}

function functionsOf(program: AnalyzedProgram, search: (s: FunctionValueSearch) => Found): FunctionValues {
	if(!program.names.maySteer()) {
		return { steering: [], certain: false, cutShort: false };
	}
	const values = new FunctionValueSearch(program);
	const { builtIns, definitions, unknown } = search(values);
	const steering = [...builtIns].filter(needsProcessor);
	return { steering, certain: !unknown && definitions.size === 0 && steering.length > 0 && steering.length === builtIns.size, cutShort: values.isCutShort() };
}

/**
 * What the expression `node` may evaluate to.
 * @param byName - whether a string stands for the function it names, as for `do.call`
 */
function valuesOf(node: AstNode | undefined, program: AnalyzedProgram, byName = false): FunctionValues {
	return functionsOf(program, s => s.search([node], nothingFound(byName ? node : undefined)));
}

/** What the variable or parameter bound at the node `definedAt` may hold, like `return` after `f <- return`. */
function heldBy(definedAt: NodeId, program: AnalyzedProgram): FunctionValues {
	return functionsOf(program, s => {
		const found = nothingFound();
		return s.search(s.valuesBoundBy(program.names.boundAt(definedAt), found), found);
	});
}

/** Whether what the statements in `kept` do may depend on those in `changed` by the functions their calls stand for. */
function dependsOn(kept: readonly AstNode[], changed: readonly AstNode[], env: BuiltIns): boolean {
	const known = new Map<string, boolean>();
	const bound = new Set<BrandedIdentifier | undefined>();
	let loads = false;
	/* a construct used as a value may reach any call from anywhere */
	let depends = false;
	RNode.visitAst(changed, node => {
		bound.add(nameOf(writeOf(node, env)?.target));
		const name = RFunctionCall.calledName(node);
		loads ||= name !== undefined && env.builtInFunctionOf(name)?.processorName === BuiltInProcName.Library;
		depends ||= namesSteering(node, env, known);
		return depends;
	});
	bound.delete(undefined);
	RNode.visitAst(changed.length === 0 || depends ? [] : kept, node => {
		const called = RFunctionCall.calledName(node) ?? (RBinaryOp.is(node) || RUnaryOp.is(node) ? node.operator : undefined);
		/* a body sees the packages attached after it */
		depends ||= namesSteering(node, env, known) || (loads && RFunctionDefinition.is(node)) || (called !== undefined && bound.has(Identifier.getName(called)));
		return depends;
	});
	return depends;
}

/**
 * What the names and expressions a program calls may stand for, by every binding and call it holds. A function body sees its enclosing
 * frames and its arguments only where it is called, so this tells what it may call there.
 * @helper dataflow
 */
export const NameBindings = {
	name: 'NameBindings',
	mayBeShadowed,
	isShadowed,
	attachedLater,
	valuesOf,
	heldBy,
	isSteering,
	builtInOf,
	jumpOf,
	dependsOn
} as const;
