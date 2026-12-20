import type { AstIdMap, ParentInformation } from '../../r-bridge/lang-4.x/ast/model/processing/decorate';
import { NodeId } from '../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { RoleInParent } from '../../r-bridge/lang-4.x/ast/model/processing/role';
import { RNode } from '../../r-bridge/lang-4.x/ast/model/model';
import { RAccess } from '../../r-bridge/lang-4.x/ast/model/nodes/r-access';
import { RArgument } from '../../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { RBinaryOp } from '../../r-bridge/lang-4.x/ast/model/nodes/r-binary-op';
import { RExpressionList } from '../../r-bridge/lang-4.x/ast/model/nodes/r-expression-list';
import { EmptyArgument, RFunctionCall } from '../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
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
import { BuiltInOperators } from '../environments/default-builtin-config/base-operators';
import { REnvironment, type REnvironmentInformation } from '../environments/environment';
import { type BrandedIdentifier, type BrandedNamespace, Identifier, type IdentifierDefinition, ReferenceType } from '../environments/identifier';
import { Resolve } from '../environments/resolve-helper';
import { attachNamedIn, loadNodesForNamespace, type LibraryProcessorConfig } from './process/functions/call/built-in/built-in-library';
import { MatchArgs } from '../graph/match-args';
import { ExitPointType } from '../info';
import type { DataflowProcessorInformation } from '../processor';

type AstNode = RNode<ParentInformation>;
type Frame = NodeId | undefined;
type BuiltIns = Pick<FlowrAnalyzerContext['env'], 'builtInFunctionOf' | 'builtInDefinitionsOf' | 'statedDefinitionsOf'>;
/** The program being analyzed, with the packages attached where the question is asked. */
type AnalyzedProgram = Pick<DataflowProcessorInformation<unknown>, 'ctx' | 'environment' | 'names'>;

/** The expressions a value may come from, `undefined` for one that is missing. */
type Expressions = readonly (AstNode | undefined)[];

/** What an assignment, a parameter, or a call like `assign("f", return)` writes. */
interface NameWrite {
	readonly target:           AstNode
	readonly value:            AstNode | undefined
	/** whether it binds like `<<-` */
	readonly superAssignment?: boolean
	/** whether it is handed more than a name and a value, like the environment to write to */
	readonly elsewhere?:       boolean
}

/** A name with the function it is bound in. */
interface BoundName {
	readonly name:  BrandedIdentifier
	readonly frame: Frame
}

/** An assignment or a parameter binding a name. */
interface Binding {
	readonly node:  AstNode
	/** the function it binds the name in (`undefined` for the global frame or a `<<-`) */
	readonly frame: Frame
}

/** Where the program binds and reads its names. */
interface NameUses {
	readonly bindings: DefaultMap<BrandedIdentifier, Binding[]>
	readonly reads:    DefaultMap<BrandedIdentifier, AstNode[]>
}

/** What the assignment or parameter at `node` writes. */
function writeOf(node: AstNode | undefined): NameWrite | undefined {
	if(RParameter.is(node)) {
		return { target: node.name, value: node.defaultValue };
	}
	const assignment = RBinaryOp.is(node) ? BuiltInOperators.assignment(node.operator) : undefined;
	if(!RBinaryOp.is(node) || assignment === undefined) {
		return undefined;
	}
	const { superAssignment, swapSourceAndTarget } = assignment;
	return swapSourceAndTarget ? { target: node.rhs, value: node.lhs, superAssignment } : { target: node.lhs, value: node.rhs, superAssignment };
}

/** What a `call` of the assignment `builtIn` writes, like `assign("f", return)`. */
function writeOfCall(call: RFunctionCall<ParentInformation>, builtIn: AttachedBuiltIn | undefined): NameWrite | undefined {
	if(builtIn?.processorName !== BuiltInProcName.Assignment) {
		return undefined;
	}
	const { sig = [], swapSourceAndTarget, superAssignment } = builtIn.config ?? {};
	const formals = sig.map(([name]) => name);
	const bound = MatchArgs.toNames(call.arguments, formals);
	const [first, second] = formals.map(f => bound.get(f)?.value);
	const [target, value] = swapSourceAndTarget ? [second, first] : [first, second];
	return target === undefined ? undefined : { target, value, superAssignment, elsewhere: bound.size > 2 };
}

function nameOf(target: AstNode | undefined): BrandedIdentifier | undefined {
	return RSymbol.is(target) ? Identifier.getName(target.content) : RString.is(target) ? target.content.str : undefined;
}

/** The variable an access is made on, like the `l` of `l$f[[1]]`. */
function accessedRoot(target: AstNode | undefined): AstNode | undefined {
	return RAccess.is(target) ? accessedRoot(target.accessed) : target;
}

/** The name the `write` at `node` binds. */
function boundBy(node: AstNode, write: NameWrite | undefined, idMap: AstIdMap): BoundName | undefined {
	const name = nameOf(write?.target);
	return name === undefined ? undefined : { name, frame: write?.superAssignment || write?.elsewhere ? undefined : RNode.findEnclosing(node.info.id, idMap, RFunctionDefinition.is) };
}

/** Whether what `frame` binds is visible at `node`. */
function isVisibleAt(frame: Frame, node: AstNode, idMap: AstIdMap): boolean {
	return frame === undefined || RNode.iterateParents(node, idMap).some(p => p.info.id === frame);
}

function enclosingFunction(node: AstNode, idMap: AstIdMap): RFunctionDefinition<ParentInformation> | undefined {
	return RNode.iterateParents(node, idMap).find(RFunctionDefinition.is);
}

/** The processors whose calls decide what of their arguments runs, or bind names in the frame of the caller. */
const SteeringProcessors: ReadonlySet<BuiltInProcName | undefined> = new Set([BuiltInProcName.IfThenElse, BuiltInProcName.ForLoop, BuiltInProcName.WhileLoop,
	BuiltInProcName.RepeatLoop, BuiltInProcName.ExpressionList, BuiltInProcName.Assignment, BuiltInProcName.Quote]);

/** How a call of the built-in leaves what it is in, `undefined` if it does not. */
function jumpOf(builtIn: AttachedBuiltIn | undefined): ExitPointType | undefined {
	return builtIn?.processorName === BuiltInProcName.Default && builtIn.config?.cfgUnless === undefined ? builtIn.config?.cfg : undefined;
}

function isSteering(builtIn: AttachedBuiltIn | undefined): boolean {
	return jumpOf(builtIn) !== undefined || SteeringProcessors.has(builtIn?.processorName);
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
		&& getOrSet(known, Identifier.toString(name), () => env.builtInDefinitionsOf(name).some(d => isSteering(builtInOf(d, env))));
}

/** A call loading packages, with how it does. */
interface PackageLoad {
	readonly call:   RFunctionCall<ParentInformation>
	readonly config: LibraryProcessorConfig
}

/** The load of packages that `node` is, if it is one. */
function loadOf(node: AstNode, env: BuiltIns): PackageLoad | undefined {
	const builtIn = RFunctionCall.isNamed(node) ? env.builtInFunctionOf(node.functionName.content) : undefined;
	return builtIn?.processorName === BuiltInProcName.Library && RFunctionCall.isNamed(node) ? { call: node, config: builtIn.config ?? {} } : undefined;
}

/** Whether `node` is the name an assignment or a parameter binds. */
function isBound(node: AstNode, idMap: AstIdMap): boolean {
	return writeOf(RNode.directParent(node, idMap))?.target === node;
}

/** Whether a parameter of a function around the symbol binds its name. */
function readsParameter(symbol: RSymbol<ParentInformation>, idMap: AstIdMap): boolean {
	const name = Identifier.getName(symbol.content);
	return RNode.iterateParents(symbol, idMap).some(p => RFunctionDefinition.is(p) && p.parameters.some(q => q.name.content === name));
}

/** Where a program binds and reads its names, collected on demand and kept for one analysis only. */
export class ProgramNames {
	/** for each name, the frames binding it */
	private frames: Map<BrandedIdentifier, Set<Frame>> | undefined;
	/** `false` if the program uses no construct steering control as a value, as then no name stands for one */
	private uses:   NameUses | false | undefined;
	/** the search path with every package the program attaches anywhere */
	private loaded: REnvironmentInformation | undefined;

	private readonly env: BuiltIns;

	constructor(public readonly idMap: AstIdMap, private readonly ctx: FlowrAnalyzerContext) {
		this.env = ctx.env;
	}

	/** The frames binding `name`. */
	public framesOf(name: BrandedIdentifier): ReadonlySet<Frame> | undefined {
		this.frames ??= this.collectFrames(new Map(), this.idMap);
		return this.frames.get(name);
	}

	/** All bindings and reads, `undefined` if no name can stand for a construct steering control. */
	public usesOfSteering(): NameUses | undefined {
		this.uses ??= this.usesSteering(this.idMap) && this.collectUses({ bindings: new DefaultMap(() => []), reads: new DefaultMap(() => []) }, this.idMap);
		return this.uses || undefined;
	}

	/** What the packages the program attaches anywhere state about the bare `name`, for a body analyzed before they are attached. */
	public attachedAnywhere(name: Identifier): readonly IdentifierDefinition[] {
		if(Identifier.getNamespace(name) !== undefined || this.env.statedDefinitionsOf(name) === undefined) {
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
		if(this.frames !== undefined) {
			this.collectFrames(this.frames, sourced);
		}
		if(this.uses) {
			this.collectUses(this.uses, sourced);
		} else if(this.uses === false && this.usesSteering(sourced)) {
			this.uses = undefined;
		}
		if(this.loaded !== undefined) {
			this.loaded = this.attachLoads(this.loaded, sourced);
		}
	}

	private attachLoads(environment: REnvironmentInformation, nodes: AstIdMap): REnvironmentInformation {
		for(const node of nodes.values()) {
			const load = loadOf(node, this.env);
			if(load !== undefined) {
				environment = attachNamedIn(load.call, load.config, environment, this.ctx);
			}
		}
		return environment;
	}

	private collectFrames(frames: Map<BrandedIdentifier, Set<Frame>>, nodes: AstIdMap): Map<BrandedIdentifier, Set<Frame>> {
		for(const node of nodes.values()) {
			const bound = boundBy(node, writeOf(node), this.idMap);
			if(bound !== undefined) {
				getOrSet(frames, bound.name, () => new Set<Frame>()).add(bound.frame);
			}
		}
		return frames;
	}

	private collectUses(uses: NameUses, nodes: AstIdMap): NameUses {
		const assignments = new Map<Identifier, AttachedBuiltIn>();
		for(const node of nodes.values()) {
			const write = writeOf(node);
			this.collectWrite(uses, node, write);
			const assignment = RSymbol.is(write?.value) ? this.env.builtInFunctionOf(write.value.content) : undefined;
			const alias = assignment?.processorName === BuiltInProcName.Assignment ? nameOf(write?.target) : undefined;
			if(assignment !== undefined && alias !== undefined) {
				assignments.set(alias, assignment);
			}
			if(RSymbol.is(node) && !isBound(node, this.idMap)) {
				uses.reads.get(Identifier.getName(node.content)).push(node);
			}
		}
		for(const node of nodes.values()) {
			if(RFunctionCall.isNamed(node)) {
				const name = node.functionName.content;
				this.collectWrite(uses, node, writeOfCall(node, assignments.get(name) ?? this.env.builtInFunctionOf(name)));
			}
		}
		return uses;
	}

	private collectWrite(uses: NameUses, node: AstNode, write: NameWrite | undefined): void {
		/* a write to an element changes what the variable holds as well */
		const bound = boundBy(node, write && { ...write, target: accessedRoot(write.target) ?? write.target }, this.idMap);
		if(bound !== undefined) {
			uses.bindings.get(bound.name).push({ node, frame: bound.frame });
		}
	}

	private usesSteering(nodes: AstIdMap): boolean {
		const known = new Map<string, boolean>();
		return nodes.values().some(n => namesSteering(n, this.env, known) && !isBound(n, this.idMap) && !(RSymbol.is(n) && readsParameter(n, this.idMap)));
	}
}

/** Whether the program binds `name` in a frame enclosing the function the call is in, which a built-in found there leaves out */
function mayBeShadowed(name: BrandedIdentifier, call: NodeId, { names }: AnalyzedProgram): boolean {
	const { idMap } = names;
	const frames = names.framesOf(name);
	if(frames === undefined || RExpressionList.isImplicit(idMap.get(call))) {
		return false;
	}
	const own = RNode.findEnclosing(call, idMap, RFunctionDefinition.is);
	return frames.has(undefined) || (own !== undefined && RNode.iterateParents(idMap.get(own), idMap).some(p => frames.has(p.info.id)));
}

/** What a call of `name` in a function body means by the packages the program attaches later, unless it binds the name itself. */
function attachedLater(name: Identifier, { names }: AnalyzedProgram): readonly IdentifierDefinition[] {
	const attached = names.attachedAnywhere(name);
	return attached.length > 0 && names.framesOf(Identifier.getName(name)) === undefined ? attached : [];
}

/** The functions an expression may evaluate to. */
export interface FunctionValues {
	/** the built-ins steering control (`return`, `while`, `<-`, ...) */
	readonly steering: readonly AttachedBuiltIn[]
	/** whether it evaluates to nothing besides {@link steering} */
	readonly certain:  boolean
}

const NoFunctions: FunctionValues = { steering: [], certain: false };

interface Found {
	readonly builtIns:    Set<AttachedBuiltIn>
	readonly definitions: Set<RFunctionDefinition<ParentInformation>>
	/** whether something else was found, too */
	unknown:              boolean
	/** if a string stands for the function it names, where that name is looked up */
	readonly lookedUpAt?: AstNode
}

const nothingFound = (lookedUpAt?: AstNode): Found => ({ builtIns: new Set(), definitions: new Set(), unknown: false, lookedUpAt });

/** How many nodes answering one question may look at. */
const MaxSteps = 2000;

/**
 * Finds the functions an expression may evaluate to, independent of the order the program runs in. Function bodies are analyzed before
 * their calls are linked, so the dataflow graph cannot tell this yet.
 */
class FunctionValueSearch {
	private steps = 0;
	/** what is being answered right now, so that recursive functions end */
	private readonly active = new Set<NodeId>();
	private readonly knownCalls = new Map<NodeId, readonly RFunctionCall<ParentInformation>[]>();

	private readonly idMap:      AstIdMap;
	/** what the search path holds without anything the program binds */
	private readonly searchPath: REnvironmentInformation;

	constructor(private readonly program: AnalyzedProgram, private readonly uses: NameUses) {
		this.idMap = program.names.idMap;
		this.searchPath = REnvironment.cleanOf(program.environment);
	}

	/** @param byName - whether a string stands for the function it names, as for `do.call` */
	public valuesOf(node: AstNode | undefined, byName = false): FunctionValues {
		return this.summarize(this.search([node], nothingFound(byName ? node : undefined)));
	}

	/** What the name the assignment or parameter at `node` binds holds. */
	public heldBy(node: AstNode | undefined): FunctionValues {
		const found = nothingFound();
		return this.summarize(this.search(this.valuesBoundBy(node, found), found));
	}

	private summarize({ builtIns, definitions, unknown }: Found): FunctionValues {
		const steering = [...builtIns].filter(isSteering);
		return { steering, certain: !unknown && definitions.size === 0 && steering.length > 0 && steering.length === builtIns.size };
	}

	private search(start: Expressions, found: Found): Found {
		const todo = [...start];
		const seen = new Set<NodeId>();
		while(todo.length > 0) {
			const node = todo.pop();
			if(node === undefined || ++this.steps > MaxSteps) {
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
		return [writeOf(node)?.value];
	}

	private valuesNamed(name: Identifier, at: AstNode, found: Found): Expressions {
		const bindings = Identifier.getNamespace(name) === undefined ? this.uses.bindings.get(Identifier.getName(Identifier.boundAs(name))).filter(b => isVisibleAt(b.frame, at, this.idMap)) : [];
		const isParameter = bindings.some(b => RParameter.is(b.node));
		const attached = isParameter ? [] : this.definitionsOf(name);
		/* the package may not be attached yet where the function runs */
		const later = isParameter || attached.length > 0 ? [] : this.program.names.attachedAnywhere(name);
		found.unknown ||= later.length > 0;
		const definitions = [...attached, ...later];
		for(const definition of definitions) {
			const builtIn = builtInOf(definition, this.program.ctx.env);
			if(builtIn !== undefined) {
				found.builtIns.add(builtIn);
			}
			/* a package may be attached in some branches only */
			found.unknown ||= builtIn === undefined || definition.cds !== undefined;
		}
		found.unknown ||= bindings.length + definitions.length === 0;
		return bindings.flatMap(b => this.valuesBoundBy(b.node, found));
	}

	/** What `name` stands for if the program does not bind it, a name without its package only if that is attached. */
	private definitionsOf(name: Identifier): readonly IdentifierDefinition[] {
		if(Identifier.getNamespace(name) === undefined) {
			return Resolve.byNameAndType(name, this.searchPath, ReferenceType.Function) ?? [];
		}
		const builtIn = this.program.ctx.env.builtInFunctionOf(name);
		return builtIn === undefined ? [] : [builtIn];
	}

	private valuesBoundBy(node: AstNode | undefined, found: Found): Expressions {
		if(!RParameter.is(node)) {
			const write = RFunctionCall.is(node) ? [...this.calleesOf(node).builtIns].map(b => writeOfCall(node, b)).find(isNotUndefined) : writeOf(node);
			found.unknown ||= write?.elsewhere === true || RAccess.is(write?.target);
			return [write?.value];
		}
		/* a call we do not see may hand over anything */
		found.unknown = true;
		const fn = enclosingFunction(node, this.idMap);
		const handed = fn !== undefined ? this.callsOf(fn).flatMap(c => handedTo(node, c, fn)) : [];
		return [node.defaultValue, ...handed].filter(v => v !== undefined);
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
			const named = this.searchOnce(values[0], nothingFound(call));
			named.builtIns.forEach(b => found.builtIns.add(b));
			named.definitions.forEach(d => found.definitions.add(d));
			found.unknown ||= named.unknown;
			return [];
		}
		/* the values a `switch` picks from, or a list holds */
		const alternatives = builtIn.processorName === BuiltInProcName.List ? 0
			: builtIn.processorName === BuiltInProcName.Default ? builtIn.config?.alternativeArgsFrom : undefined;
		if(alternatives !== undefined) {
			found.unknown = true;
			return values.slice(alternatives).filter(isNotUndefined);
		}
		return [handedBackBy(call, builtIn)?.value];
	}

	private resultsOfDefinition(fn: RFunctionDefinition<ParentInformation>): readonly AstNode[] {
		const results: AstNode[] = [fn.body];
		RNode.visitAst(fn.body, node => {
			if(this.returns(node)) {
				results.push(...node.arguments.map(RArgument.valueOf).filter(v => v !== undefined));
			}
			return RFunctionDefinition.is(node);
		});
		return results;
	}

	private returns(node: AstNode | undefined): node is RFunctionCall<ParentInformation> {
		const name = RFunctionCall.calledName(node);
		return name !== undefined && this.definitionsOf(name).some(d => jumpOf(builtInOf(d, this.program.ctx.env)) === ExitPointType.Return);
	}

	/** The calls in the program that may call `fn`, following the closure to wherever it is handed. */
	private callsOf(fn: RFunctionDefinition<ParentInformation>): readonly RFunctionCall<ParentInformation>[] {
		const known = this.knownCalls.get(fn.info.id);
		if(known !== undefined) {
			return known;
		}
		/* a function reaching itself gets what was found so far */
		const calls: RFunctionCall<ParentInformation>[] = [];
		this.knownCalls.set(fn.info.id, calls);
		const todo: AstNode[] = [fn];
		const seen = new Set<NodeId>();
		for(let node = todo.pop(); node !== undefined && ++this.steps <= MaxSteps; node = todo.pop()) {
			const parent = RNode.directParent(node, this.idMap);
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
		const write = writeOf(parent);
		const bound = boundBy(parent, write, this.idMap);
		if(bound !== undefined) {
			return write?.value !== node ? [] : [...RParameter.is(parent) ? [] : [parent], ...this.readsOf(bound.name, bound.frame)];
		} else if(RExpressionList.is(parent)) {
			return parent.children.at(-1) === node ? [parent] : [];
		} else if(RIfThenElse.is(parent)) {
			return parent.condition === node ? [] : [parent];
		} else if(RFunctionDefinition.is(parent)) {
			return this.callsOf(parent);
		}
		const call = RArgument.is(parent) ? RNode.directParent(parent, this.idMap) : undefined;
		if(!RFunctionCall.is(call)) {
			return [];
		} else if(this.returns(call)) {
			const own = enclosingFunction(call, this.idMap);
			return own !== undefined ? this.callsOf(own) : [];
		}
		const { builtIns, definitions } = this.calleesOf(call);
		return [
			...[...builtIns].some(b => handedBackBy(call, b) === parent) ? [call] : [],
			...[...definitions].flatMap(d => [...matched(call, d)].filter(([, a]) => a === parent).flatMap(([name]) => this.readsOf(name, d.info.id)))
		];
	}

	private readsOf(name: BrandedIdentifier, frame: Frame): readonly AstNode[] {
		return this.uses.reads.get(name).filter(r => isVisibleAt(frame, r, this.idMap));
	}
}

/** The arguments of `call` by the parameters of `fn` they are bound to. */
function matched(call: RFunctionCall<ParentInformation>, fn: RFunctionDefinition<ParentInformation>): ReadonlyMap<BrandedIdentifier, RArgument<ParentInformation>> {
	return MatchArgs.toNames(call.arguments, fn.parameters.map(p => Identifier.getName(p.name.content)));
}

/** What `call` hands to the parameter of `fn`, which may be any of the arguments it hands on with `...`. */
function handedTo(parameter: RParameter<ParentInformation>, call: RFunctionCall<ParentInformation>, fn: RFunctionDefinition<ParentInformation>): Expressions {
	const bound = matched(call, fn);
	if(Identifier.isDotDotDotAccess(parameter.name.content)) {
		const named = new Set(fn.parameters.filter(p => p !== parameter).map(p => bound.get(Identifier.getName(p.name.content))));
		return call.arguments.filter(a => a !== EmptyArgument && !named.has(a)).map(RArgument.valueOf);
	}
	const own = bound.get(Identifier.getName(parameter.name.content));
	return own !== undefined ? [own.value] : call.arguments.map(RArgument.valueOf).filter(v => RSymbol.is(v) && Identifier.isDotDotDotAccess(v.content));
}

/** The argument a call of the built-in hands back, like the one of `identity`. */
function handedBackBy(call: RFunctionCall<ParentInformation>, { config }: AttachedBuiltIn): RArgument<ParentInformation> | undefined {
	const sig = config?.sig ?? [];
	const handedBack = sig.find(([, props]) => (props & ArgProp.Alias) !== 0)?.[0];
	return handedBack === undefined ? undefined : MatchArgs.toNames(call.arguments, sig.map(([name]) => name)).get(handedBack);
}

/** What the expression `node` may evaluate to. */
function valuesOf(node: AstNode | undefined, program: AnalyzedProgram): FunctionValues {
	const uses = program.names.usesOfSteering();
	return uses === undefined ? NoFunctions : new FunctionValueSearch(program, uses).valuesOf(node);
}

/** Like {@link valuesOf}, but a string names the function, as for `do.call`. */
function namedOrValuesOf(node: AstNode | undefined, program: AnalyzedProgram): FunctionValues {
	const uses = program.names.usesOfSteering();
	return uses === undefined ? NoFunctions : new FunctionValueSearch(program, uses).valuesOf(node, true);
}

/** What the variable or parameter bound at the node `definedAt` may hold, like `return` after `f <- return`. */
function heldBy(definedAt: NodeId, program: AnalyzedProgram): FunctionValues {
	const uses = program.names.usesOfSteering();
	return uses === undefined ? NoFunctions : new FunctionValueSearch(program, uses).heldBy(program.names.idMap.get(definedAt));
}

/** Whether `changed` binds a name that a call in `kept` may stand for. */
function rebindsCalled(kept: readonly RNode<ParentInformation>[], changed: readonly RNode<ParentInformation>[]): boolean {
	const bound = new Set<BrandedIdentifier>();
	RNode.visitAst(changed, node => {
		const name = nameOf(writeOf(node)?.target);
		if(name !== undefined) {
			bound.add(name);
		}
		return false;
	});
	let found = false;
	RNode.visitAst(bound.size === 0 ? [] : kept, node => {
		const called = RFunctionCall.isNamed(node) ? Identifier.getName(node.functionName.content) : RBinaryOp.is(node) || RUnaryOp.is(node) ? node.operator : undefined;
		found ||= called !== undefined && bound.has(called);
		return found;
	});
	return found;
}

/** Whether what the statements in `kept` do may depend on those in `changed` by the functions their calls stand for. */
function dependsOn(kept: readonly AstNode[], changed: readonly AstNode[], env: BuiltIns): boolean {
	let steers = false;
	const known = new Map<string, boolean>();
	/* a body sees the packages attached after it */
	let loads = false;
	RNode.visitAst(changed, node => loads ||= loadOf(node, env) !== undefined);
	RNode.visitAst(loads ? kept : [], node => steers ||= RFunctionDefinition.is(node));
	/* a construct used as a value may reach any call from anywhere */
	RNode.visitAst(changed.length === 0 ? [] : [...kept, ...changed], node => steers ||= namesSteering(node, env, known));
	return steers || rebindsCalled(kept, changed);
}

/**
 * What the names and expressions a program calls may stand for, by every binding and call it holds. A function body sees its enclosing
 * frames and its arguments only where it is called, so this tells what it may call there.
 * @helper dataflow
 */
export const NameBindings = {
	name: 'NameBindings',
	mayBeShadowed,
	attachedLater,
	valuesOf,
	namedOrValuesOf,
	heldBy,
	isSteering,
	builtInOf,
	jumpOf,
	dependsOn
} as const;
