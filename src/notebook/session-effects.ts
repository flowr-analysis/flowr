import { SemanticCallTag } from '../dataflow/environments/built-in-props';
import { RNode } from '../r-bridge/lang-4.x/ast/model/model';
import { NodeId } from '../r-bridge/lang-4.x/ast/model/processing/node-id';
import { type DataflowGraphVertexFunctionCall, type DataflowGraphVertexInfo, DfgVertex, VertexType } from '../dataflow/graph/vertex';
import { Identifier } from '../dataflow/environments/identifier';
import { KnitrOptionSetter } from '../dataflow/environments/default-builtin-config';
import { BuiltInProcName } from '../dataflow/environments/built-in-proc-name';
import { RString } from '../r-bridge/lang-4.x/ast/model/nodes/r-string';
import { RSymbol } from '../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import { RLogical } from '../r-bridge/lang-4.x/ast/model/nodes/r-logical';
import { RAccess } from '../r-bridge/lang-4.x/ast/model/nodes/r-access';
import { EmptyArgument, RFunctionCall } from '../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { RArgument } from '../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { type DataflowGraph, FunctionArgument, UnknownSideEffect } from '../dataflow/graph/graph';
import { DfEdge, EdgeType } from '../dataflow/graph/edge';
import { EnvironmentParent } from '../dataflow/environments/environment-parent';
import type { NormalizedAst, ParentInformation } from '../r-bridge/lang-4.x/ast/model/processing/decorate';
import { CellRunner } from '../project/plugins/file-plugins/files/cell-runner';
import { datasetShape } from '../util/r-datasets';
import { KnitExitState, type KnitrOption, KnitrOptions } from './cell-states';
import { Dataflow } from '../dataflow/graph/df-helper';
import { OriginType } from '../dataflow/origin/dfg-get-origin';
import { type CellEffect, CellResource, resource } from './cell-facts-model';
import { stringsOf } from './frame-columns';
import type { CellFactsCollector } from './cell-facts-collector';

/** a function call vertex as the graph holds it */
type CallVertex = Extract<DataflowGraphVertexInfo, DataflowGraphVertexFunctionCall>;

/**
 * Whether `ls()` lists every name of the global environment, those starting with a dot only with `all.names = TRUE`,
 * and `undefined` for a call listing only some (`ls(pattern = "^a")`).
 */
function listsAll(c: CellFactsCollector, node: RNode<ParentInformation> | undefined): { readonly hidden: boolean } | undefined {
	if(!RFunctionCall.is(node) || !c.tagged(node.info.id, SemanticCallTag.ListsNames)) {
		return undefined;
	}
	const all = c.argOf(node.info.id, ['all.names']);
	const sorted = c.argOf(node.info.id, ['sorted']);
	const known = (all === undefined ? 0 : 1) + (sorted === undefined ? 0 : 1);
	if(known !== node.arguments.length) {
		return undefined;
	}
	return { hidden: c.flagOf(all) === true };
}

/**
 * The names `attach` brings in, which flowR links to the call: the names of the list it is given (`attach(list(a = 1))`),
 * the bindings of the environment (`attach(e)`), or the columns of the data set R ships (`attach(mtcars)`).
 */
function attachedNames(graph: DataflowGraph, ast: NormalizedAst, call: NodeId): string[] {
	return graph.ingoingEdges(call)?.entries().filter(([, e]) => DfEdge.includesType(e, EdgeType.Reads)).flatMap(([from]) => {
		const node = ast.idMap.get(from);
		const parent = node === undefined ? undefined : RNode.directParent(node, ast.idMap);
		if(RArgument.isNamed(parent)) {
			return [String(Identifier.getName(parent.name.content))];
		} else if(DfgVertex.isVariableDefinition(graph.getVertex(from))) {
			return [NodeId.recoverBareName(from, ast.idMap) ?? ''];
		}
		return RSymbol.is(node) ? datasetShape(Identifier.getName(node.content))?.columns ?? [] : [];
	}).filter(n => n !== '').toArray() ?? [];
}

/** The effects of what binds or removes names of the session as a whole: `load`, `attach`, `rm`, code evaluated unseen, and what knitr is told to do. */
export class SessionEffects {
	private readonly c:              CellFactsCollector;
	private readonly unknownEffects: ReadonlySet<NodeId>;

	constructor(collector: CellFactsCollector) {
		this.c = collector;
		this.unknownEffects = new Set(collector.graph.unknownSideEffects.values().map(UnknownSideEffect.id));
	}

	/** collects the effects of the calls of the notebook */
	public collect(): void {
		for(const [id, vertex] of this.c.graph.vertices(true)) {
			this.loadsAndAttaches(id, vertex);
			const removesGlobally = !this.c.bodies.has(id) || EnvironmentParent.inGlobal(vertex, this.c.ast, this.c.graph, this.c.shadowed) === true;
			if(DfgVertex.isFunctionCall(vertex) && DfgVertex.hasOrigin(vertex, BuiltInProcName.Rm) && removesGlobally) {
				this.removals(id, vertex);
			}
		}
		const knitrCalls = this.c.graph.verticesOfType(VertexType.FunctionCall)
			.filter(([id]) => this.c.cells[this.c.locate.cellOf(id)]?.runner === CellRunner.Knitr);
		for(const [id, vertex] of knitrCalls) {
			this.knitr(id, vertex);
		}
	}

	/** whether the call loads a file, by name or as a value given to the apply family */
	private callsLoad(id: NodeId, vertex: DataflowGraphVertexInfo): boolean {
		return DfgVertex.hasOrigin(vertex, BuiltInProcName.Load) || this.c.readsBuiltIn(id, vertex, 'load');
	}

	/** the effects of `load`, `attach`, evaluated unseen code, and the sources flowR cannot see into */
	private loadsAndAttaches(id: NodeId, vertex: DataflowGraphVertexInfo): void {
		const { bodies, ast } = this.c;
		const unseen = this.unknownEffects.has(id);
		const loads = DfgVertex.hasOrigin(vertex, BuiltInProcName.Load) || this.c.readsBuiltIn(id, vertex, 'load') && this.c.loadsGlobally(vertex);
		/* evaluating code flowR cannot see (`eval(parse(text = sprintf("%s_n = 1", x)))`) may bind any name, as a load does */
		const evaluatesUnseen = this.c.options.evalBindsAny === true && DfgVertex.hasOrigin(vertex, BuiltInProcName.Eval) && unseen;
		const into = this.bindsInto(loads || evaluatesUnseen, vertex);
		if(unseen && bodies.has(id) && this.callsLoad(id, vertex) && this.c.loadsGlobally(vertex)) {
			this.c.loadsInBodies.push(id);
		}
		const unknown = unseen && !bodies.has(id) && !EnvironmentParent.inOther(vertex, ast, this.c.graph, this.c.shadowed);
		if(unknown && this.c.sources(id, vertex)) {
			this.c.addSource(id);
		} else if(unseen && bodies.has(id) && !EnvironmentParent.inOther(vertex, ast, this.c.graph, this.c.shadowed) && this.c.sources(id, vertex)) {
			this.c.sourcesInBodies.push(id);
		}
		if(unknown && into !== undefined) {
			this.c.effect(id, { bindsAny: into, ...evaluatesUnseen ? { maybe: true } as const : {} });
		} else if(into === CellResource.Attached) {
			for(const name of attachedNames(this.c.graph, ast, id)) {
				this.c.effectOf(id, { binds: resource(CellResource.Attached, name), ...this.c.attachedWhen(id, name) });
			}
		}
	}

	/** the kind of names a call binds any of, if it does */
	private bindsInto(bindsVariables: boolean, vertex: DataflowGraphVertexInfo): CellResource.Variable | CellResource.Attached | undefined {
		if(bindsVariables) {
			return CellResource.Variable;
		}
		return DfgVertex.hasOrigin(vertex, BuiltInProcName.Attach) ? CellResource.Attached : undefined;
	}

	/** the removals of a call of `rm`, by the names it is given or by `list` */
	private removals(id: NodeId, vertex: CallVertex): void {
		const ast = this.c.ast;
		const ignored = this.c.scoped.has(id) || EnvironmentParent.inOther(vertex, ast, this.c.graph, this.c.shadowed);
		const remove = (e: CellEffect) => ignored ? undefined : this.c.effectOf(id, e);
		for(const arg of vertex.args.filter(FunctionArgument.isPositional)) {
			const name = NodeId.recoverBareName(arg.nodeId, ast.idMap) ?? '';
			if(name !== '') {
				this.c.removed.add(arg.nodeId);
				remove({ removes: resource(CellResource.Variable, name) });
			}
		}
		const value = this.c.argOf(id, ['list']);
		const setdiff = RFunctionCall.is(value) && this.c.tagged(value.info.id, SemanticCallTag.SetDifference) ? value : undefined;
		const listed = listsAll(this.c, setdiff === undefined ? value : RArgument.valueOf(setdiff.arguments[0]));
		if(listed === undefined) {
			for(const name of stringsOf(value, this.c)) {
				remove({ removes: resource(CellResource.Variable, name) });
			}
			return;
		}
		remove({
			clears: true,
			...setdiff === undefined ? {} : { except: this.keptByRemoval(setdiff) },
			...listed.hidden ? { hidden: true } : {}
		});
	}

	/** the names a `setdiff(ls(), c("a", "b"))` given to `rm` keeps */
	private keptByRemoval(setdiff: RFunctionCall<ParentInformation>): string[] {
		return setdiff.arguments.slice(1).flatMap(a => {
			if(a === EmptyArgument) {
				return [];
			}
			return [...RNode.collectAllIds(a)]
				.map(i => this.c.ast.idMap.get(i))
				.filter(RString.is)
				.map(n => n.content.str);
		});
	}

	/** the effects of `knit_exit()` and of `opts_chunk$set(...)`-like calls of the knitr cells */
	private knitr(id: NodeId, vertex: CallVertex): void {
		const node = this.c.ast.idMap.get(id);
		if(this.c.tagged(id, SemanticCallTag.EndsDocument) && (vertex.cds?.length ?? 0) === 0 && !this.c.bodies.has(id)) {
			this.c.effect(id, { binds: KnitExitState });
		}
		const knitrOptions = this.optionsSetBy(node);
		if(!RFunctionCall.isUnnamed(node) || knitrOptions === undefined) {
			return;
		}
		for(const arg of node.arguments.flatMap(a => this.optionArguments(a))) {
			const name = arg === EmptyArgument ? undefined : String(arg.name?.content);
			const option = name !== undefined && Object.hasOwn(knitrOptions, name) ? knitrOptions[name] : undefined;
			if(option === undefined) {
				continue;
			}
			const value = RArgument.valueOf(arg);
			const flag = RLogical.is(value) || RSymbol.is(value) ? this.c.flagOf(value) : undefined;
			if(flag === undefined || option.values.has(flag ? 'TRUE' : 'FALSE')) {
				this.c.effect(id, { binds: option.state });
			} else if(!this.c.bodies.has(id)) {
				this.c.effect(id, { removes: option.state });
			}
		}
	}

	/** the options of knitr a call of `opts_chunk$set` or `opts_knit$set` sets, as the object it is called on is the one of knitr and no definition of the code */
	private optionsSetBy(node: RNode<ParentInformation> | undefined): Readonly<Record<string, KnitrOption>> | undefined {
		const fn = RFunctionCall.isUnnamed(node) ? node.calledFunction : undefined;
		if(!RAccess.isNamed(fn) || !RSymbol.is(fn.accessed) || fn.access[0].value?.lexeme !== KnitrOptionSetter) {
			return undefined;
		}
		const constant = Dataflow.origin(this.c.graph, fn.accessed.info.id)?.find(o => o.type === OriginType.ConstantOrigin && NodeId.isBuiltIn(o.id));
		const object = constant !== undefined && NodeId.isBuiltIn(constant.id) ? NodeId.fromBuiltIn(constant.id) : undefined;
		return object === undefined || this.c.shadowed.has(object) ? undefined : KnitrOptions.get(object);
	}

	/** the arguments setting options, those of a `list(...)` given without a name as well */
	private optionArguments(arg: RFunctionCall<ParentInformation>['arguments'][number]): typeof arg[] {
		const value = RArgument.valueOf(arg);
		return arg !== EmptyArgument && arg.name === undefined && RFunctionCall.is(value) && this.c.isCall(value.info.id, BuiltInProcName.List) ? [...value.arguments] : [arg];
	}
}
