import { Mermaid } from './mermaid';
import { type DataflowFunctionFlowInformation, type DataflowGraph, FunctionArgument, UnknownSideEffect } from '../../dataflow/graph/graph';
import { NodeId } from '../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { Identifier, type IdentifierDefinition, type IdentifierReference, ReferenceTypeReverseMapping } from '../../dataflow/environments/identifier';
import { EmptyArgument } from '../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { type DFControlFlowEdge, ControlFlowEdgeTypes, DfEdge, EdgeType } from '../../dataflow/graph/edge';
import { DfgVertex, type DataflowGraphVertexInfo, VertexType } from '../../dataflow/graph/vertex';
import type { IEnvironment } from '../../dataflow/environments/environment';
import { MermaidDefaultMarkStyle, type MermaidMarkdownMark, type MermaidMarkStyle } from './info';
import { SourceRange } from '../range';
import { RNode } from '../../r-bridge/lang-4.x/ast/model/model';
import { DataflowInformation } from '../../dataflow/info';
import { Dataflow } from '../../dataflow/graph/df-helper';
import { RExpressionList } from '../../r-bridge/lang-4.x/ast/model/nodes/r-expression-list';

/** Internal representation of a mermaid graph in flowR */
export interface MermaidGraph {
	nodeLines:           string[]
	edgeLines:           string[]
	includeEnvironments: boolean
	mark:                ReadonlySet<MermaidMarkdownMark> | undefined
	markStyle:           MermaidMarkStyle
	/** in the form of from-\>to because I am lazy, see {@link encodeEdge} */
	presentEdges:        Set<string>
	presentVertices:     Set<NodeId>
	// keep for sub-flows
	rootGraph:           DataflowGraph
	/** if given, the dataflow graph will only focus on the "important" parts */
	simplified?:         boolean
	/** show the edge-free base-R qualification (`acf` as `stats::acf`); `false` when the signature database is disabled */
	qualifyBaseR?:       boolean
	/** an additional line shown in the vertex with the given id as mermaid markdown */
	annotate?:           (id: NodeId) => string | undefined
}

function subflowToMermaid(nodeId: NodeId, subflow: DataflowFunctionFlowInformation | undefined, mermaid: MermaidGraph, idPrefix = ''): void {
	if(subflow === undefined) {
		return;
	}
	const id = Mermaid.escapeId(nodeId);
	const subflowId = Mermaid.escapeId(`${idPrefix}flow-${nodeId}`);
	if(mermaid.simplified) {
		// get parent
		const idMap = mermaid.rootGraph.idMap;
		const node = idMap?.get(nodeId);
		const nodeLexeme = RNode.lexeme(node) ?? 'function';
		const location = SourceRange.getStartLine(node?.location) ? ` (L. ${SourceRange.getStartLine(node?.location)})` : '';
		mermaid.nodeLines.push(`\nsubgraph "${subflowId}" ["${Mermaid.escape(nodeLexeme)}${location}"]`);
	} else {
		mermaid.nodeLines.push(`\nsubgraph "${subflowId}" [function ${id}]`);
	}
	const subgraph = graphToMermaidGraph(subflow.graph, {
		graph:               mermaid.rootGraph,
		rootGraph:           mermaid.rootGraph,
		idPrefix,
		includeEnvironments: mermaid.includeEnvironments,
		mark:                mermaid.mark,
		prefix:              null,
		simplified:          mermaid.simplified,
		qualifyBaseR:        mermaid.qualifyBaseR,
		annotate:            mermaid.annotate
	});
	mermaid.nodeLines.push(...subgraph.nodeLines);
	mermaid.edgeLines.push(...subgraph.edgeLines);
	for(const present of subgraph.presentEdges) {
		mermaid.presentEdges.add(present);
	}
	for(const [color, pool] of [['purple', subflow.in], ['green', subflow.out], ['orange', subflow.unknownReferences]]) {
		for(const out of pool as IdentifierReference[]) {
			if(!mermaid.mark?.has(out.nodeId)) {
				// in/out/active for unmarked
				mermaid.nodeLines.push(`    style ${idPrefix}${Mermaid.escapeId(out.nodeId)} stroke:${color as string},stroke-width:4px; `);
			}
		}
	}

	mermaid.nodeLines.push('end');
	mermaid.edgeLines.push(`${idPrefix}${id} -.-|function| ${subflowId}\n`);
	/* mark edge as present */
	const edgeId = encodeEdge(idPrefix + id, subflowId, new Set(['function']));
	mermaid.presentEdges.add(edgeId);
}

function printArg(arg: FunctionArgument | undefined): string {
	if(arg === undefined) {
		return '??';
	} else if(arg === EmptyArgument) {
		return '[empty]';
	} else if(FunctionArgument.isNamed(arg)) {
		const deps = arg.cds ? ', ' + arg.cds.map(c => c.id + (c.when ? '+' : '-')).join(', ') : '';
		return `${arg.name} (${arg.nodeId}${deps})`;
	} else if(FunctionArgument.isPositional(arg)) {
		const deps = arg.cds ? ' (' + arg.cds.map(c => c.id + (c.when ? '+' : '-')).join(', ') + ')' : '';
		return `${arg.nodeId}${deps}`;
	} else {
		return '??';
	}
}
function displayFunctionArgMapping(argMapping: readonly FunctionArgument[]): string {
	const result = [];
	for(const arg of argMapping) {
		result.push(Mermaid.escape(printArg(arg)));
	}
	return result.length === 0 ? '' : `\n    arg: (${result.join(', ')})`;
}
function encodeEdge(from: string, to: string, types: Set<EdgeType | 'function'>): string {
	return `${from}->${to}["${Array.from(types).join(':')}"]`;
}

/**
 * Renders the (mermaid-escaped) node name with only the *lexeme* -- what the source actually wrote -- in bold.
 * When the displayed name was extended by package qualification (e.g. the code wrote `acf` but we show
 * `stats::acf`), the added `stats::` prefix stays non-bold so it is visually distinct from the written token. A
 * namespace written in the source (`stats::acf` verbatim) is part of the lexeme and is therefore bold as a whole.
 */
function boldLexeme(lexeme: string, display: string): string {
	if(display !== lexeme && display.endsWith(lexeme)) {
		const addedPrefix = display.slice(0, display.length - lexeme.length);   // the qualification we added, e.g. `stats::`
		return `${Mermaid.escape(addedPrefix)}**${Mermaid.escape(lexeme)}**`;
	}
	return `**${Mermaid.escape(display)}**`;
}

/** Translates a vertex tag to the corresponding mermaid node brackets. */
export function mermaidNodeBrackets(tag: DataflowGraphVertexInfo['tag']): { open: string, close: string } {
	let open: string;
	let close: string;
	if(tag === VertexType.FunctionDefinition || tag === VertexType.VariableDefinition) {
		open = '[';
		close = ']';
	} else if(tag === VertexType.FunctionCall) {
		open = '[[';
		close = ']]';
	} else if(tag === 'value') {
		open = '{{';
		close = '}}';
	} else {
		open = '([';
		close = '])';
	}
	return { open, close };
}

/** Prints an identifier definition in a human-readable format. */
export function printIdentifier(id: IdentifierDefinition): string {
	return `**${id.name ? Identifier.toString(id.name) : 'undefined'}** (id: ${id.nodeId}, type: ${ReferenceTypeReverseMapping.get(id.type)},${id.cds ? ' cds: {' + id.cds.map(c => c.id + (c.when ? '+' : '-')).join(',') + '},' : ''} def. @${id.definedAt})`;
}

function environmentLevel(env: IEnvironment | undefined): number {
	return env === undefined || env.builtInEnv ? 0 : environmentLevel(env.parent) + 1;
}

function printEnvironmentToLines(env: IEnvironment | undefined): string[] {
	if(env === undefined) {
		return ['??'];
	} else if(env.builtInEnv) {
		return ['Built-in'];
	}
	const lines = [...printEnvironmentToLines(env.parent), `${environmentLevel(env)}${'-'.repeat(40)}`];
	/* what a package attaches are hundreds of names that say nothing about the code, so they show as the packages they come from */
	const attached = new Set<string>();
	const own = [...env.memory.entries()].filter(([, defs]) => {
		const packages = defs.map(d => NodeId.toPkgFn(d.nodeId)?.[0]);
		if(packages.length === 0 || packages.includes(undefined)) {
			return true;
		}
		packages.forEach(p => attached.add(p as string));
		return false;
	});
	const longestName = Math.max(...own.map(([name]) => name.length));
	for(const [name, defs] of own) {
		lines.push(`  ${`${name}:`.padEnd(longestName + 1, ' ')} {${defs.map(printIdentifier).join(', ')}}`);
	}
	if(attached.size > 0) {
		lines.push(`  and what ${[...attached].sort().join(', ')} attach`);
	}
	return lines;
}

/** label a built-in node: a package export shows as `pkg::fn` (`built-in:stats:acf` becomes `stats::acf`), everything else as its bare name */
function builtInDisplayName(builtInId: NodeId): string {
	const pkgFn = NodeId.toPkgFn(builtInId);
	if(pkgFn !== undefined) {
		return `${pkgFn[0]}::${pkgFn[1]}`;
	}
	return NodeId.isBuiltIn(builtInId) ? NodeId.fromBuiltIn(builtInId) : String(builtInId);
}

function vertexToMermaid(info: DataflowGraphVertexInfo, mermaid: MermaidGraph, id: NodeId, idPrefix: string, mark: ReadonlySet<NodeId> | undefined, includeOnlyIds: ReadonlySet<NodeId> | undefined): void {
	const fCall = DfgVertex.isFunctionCall(info);
	const { open, close } = mermaidNodeBrackets(info.tag);
	const origId = id;
	id = Mermaid.escapeId(id);

	// a vertex with a built-in id (e.g. a base-R export attached via `linkBaseR`) has no AST node, so it would
	// otherwise render as a bogus `?? *??-??* (id: built-in:...)` box; draw it as the gray Built-In placeholder
	// instead -- the same node an edge to it produces, which also dedups the two renderings
	if(NodeId.isBuiltIn(origId)) {
		if(!mermaid.presentVertices.has(id)) {
			mermaid.nodeLines.push(`    ${idPrefix}${id}["\`Built-In:\n${Mermaid.escape(builtInDisplayName(origId))}\`"]`);
			mermaid.nodeLines.push(`    style ${idPrefix}${id} stroke:gray,fill:gray,stroke-width:2px,opacity:.8;`);
			mermaid.presentVertices.add(id);
		}
		return;
	}

	if(info.environment && mermaid.includeEnvironments) {
		if(info.environment.level > 0 || info.environment.current.memory.size !== 0) {
			mermaid.nodeLines.push(
				`    %% Environment of ${id} [level: ${info.environment.level}]:`,
				printEnvironmentToLines(info.environment.current).map(x => `    %% ${x}`).join('\n'));
		}
	}

	const node = mermaid.rootGraph.idMap?.get(info.id);
	const annotation = mermaid.annotate?.(origId);
	const annotationLine = annotation === undefined ? '' : `\n    ${annotation}`;
	const lexeme = node?.lexeme ?? (RExpressionList.is(node) ? node?.grouping?.[0]?.lexeme : '') ?? '??';

	let display = lexeme;
	if(fCall && DfgVertex.isFunctionCall(info)) {
		const q = Identifier.toQualified(Dataflow.origin(mermaid.rootGraph, origId), info.name, mermaid.qualifyBaseR !== false);
		const qs = q !== undefined ? Identifier.toString(q) : undefined;
		if(qs !== undefined && qs !== lexeme) {
			display = qs;
		}
	}

	if(mermaid.simplified) {
		const location = SourceRange.getStartLine(node?.location) ? ` (L. ${SourceRange.getStartLine(node?.location)})` : '';
		const escapedName = (node ? boldLexeme(lexeme, display) : '**??**') + location + (node ? `\n*${node.type}*` : '');
		mermaid.nodeLines.push(`    ${idPrefix}${id}${open}"\`${escapedName}${annotationLine}\`"${close}`);
	} else {
		const escapedName = node ? `*${Mermaid.escape(`[${node.type}]`)}* ${boldLexeme(lexeme, display)}` : '??';
		const deps = info.cds ? ', ' + info.cds.map(c => Mermaid.escapeId(c.id) + (c.when ? '+' : '-')).join(', ') : '';
		const lnks = info.link?.origin ? ', links: ' + info.link.origin.map(o => Mermaid.escapeId(o)).join(', ') : '';
		const source = DfgVertex.isVariableDefinition(info) ? info.source : undefined;
		const sources = source ? ', v: ' + source.map(s => Mermaid.escapeId(s)).join(', ') : '';
		const n = SourceRange.fromNode(node) ?? (RExpressionList.is(node) ? node?.grouping?.[0].location : undefined);
		mermaid.nodeLines.push(`    ${idPrefix}${id}${open}"\`${escapedName}\n      *${SourceRange.format(n)}* (**id: ${id}**${deps}${lnks}${sources})${
			fCall ? displayFunctionArgMapping(info.args) : '' + (DfgVertex.isFunctionDefinition(info) && info.mode && info.mode.length > 0 ? Mermaid.escape(JSON.stringify(info.mode)) : '')
		}${annotationLine}\`"${close}`);
	}
	if(mark?.has(origId) || mark?.has(id)) {
		mermaid.nodeLines.push(`    style ${idPrefix}${id} ${mermaid.markStyle.vertex} `);
	}
	if(mermaid.rootGraph.unknownSideEffects.values().some(l => NodeId.normalize(UnknownSideEffect.id(l)) === NodeId.normalize(origId))) {
		mermaid.nodeLines.push(`    style ${idPrefix}${id} stroke:red,stroke-width:5px; `);
	}
	if(DfgVertex.isFunctionDefinition(info)) {
		subflowToMermaid(origId, info.subflow, mermaid, idPrefix);
	}
	const edges = mermaid.rootGraph.outgoingEdges(NodeId.normalize(origId));
	if(edges === undefined) {
		mermaid.nodeLines.push('   %% No edges found for ' + id);
		return;
	}
	for(const [originalTarget, edge] of edges) {
		if(includeOnlyIds && !includeOnlyIds.has(originalTarget)) {
			continue;
		}

		const target = Mermaid.escapeId(originalTarget);
		const edgeTypes = typeof edge.types == 'number' ? new Set(DfEdge.splitTypes(edge)) : edge.types;
		const carriesControlFlow = edgeTypes.has(EdgeType.FlowEdge) || edgeTypes.has(EdgeType.ControlEdge);
		/* an edge that carries dataflow as well stays a dataflow edge, it just says the control flow goes there too */
		const onlyControlFlow = carriesControlFlow && !edgeTypes.values().some(t => typeof t === 'number' && (t & ~ControlFlowEdgeTypes) !== 0);
		if(mermaid.simplified && onlyControlFlow) {
			/* a simplified view is about the dataflow, and the control flow is a graph of its own */
			continue;
		}
		const edgeId = encodeEdge(idPrefix + id, idPrefix + target, edgeTypes);
		if(!mermaid.presentEdges.has(edgeId)) {
			mermaid.presentEdges.add(edgeId);
			const style = NodeId.isBuiltIn(target) || onlyControlFlow ? '-.->' : '-->';
			const names = [...edgeTypes].map(e => typeof e === 'number' ? edgeName(e) : e).join(', ');
			const cd = edgeTypes.has(EdgeType.ControlEdge) ? (edge as DFControlFlowEdge).cd : undefined;
			const when = cd === undefined ? '' : ` (when: ${cd.when ?? 'any'})`;
			const assumedFile = cd?.file ? `, from: ${Mermaid.escape(cd.file)}` : '';
			mermaid.edgeLines.push(`    ${idPrefix}${id} ${style}|"${names}${when}${assumedFile}"| ${idPrefix}${target}`);
			if(mermaid.mark?.has(id + '->' + target)) {
				// who invented this syntax?!
				mermaid.edgeLines.push(`    linkStyle ${mermaid.presentEdges.size - 1} ${mermaid.markStyle.edge}`);
			}
			if(onlyControlFlow) {
				mermaid.edgeLines.push(`    linkStyle ${mermaid.presentEdges.size - 1} stroke:gray,color:gray;`);
			}
			if(NodeId.isBuiltIn(target)) {
				mermaid.edgeLines.push(`    linkStyle ${mermaid.presentEdges.size - 1} stroke:gray;`);
				if(!mermaid.presentVertices.has(target)) {
					mermaid.nodeLines.push(`    ${idPrefix}${target}["\`Built-In:\n${Mermaid.escape(builtInDisplayName(originalTarget))}\`"]`);
					mermaid.nodeLines.push(`    style ${idPrefix}${target} stroke:gray,fill:gray,stroke-width:2px,opacity:.8;`);
					mermaid.presentVertices.add(target);
				}
			}
		}
	}
}

/** control flow edges are drawn all over the graph, so they get a short name to save space */
function edgeName(type: EdgeType): string {
	switch(type) {
		case EdgeType.FlowEdge:
			return 'flow';
		case EdgeType.ControlEdge:
			return 'branch';
		default:
			return DfEdge.typeToName(type);
	}
}

export interface MermaidGraphConfiguration {
	graph:                DataflowGraph,
	prefix?:              string | null,
	idPrefix?:            string,
	includeEnvironments?: boolean,
	mark?:                ReadonlySet<MermaidMarkdownMark>,
	markStyle?:           MermaidMarkStyle,
	rootGraph?:           DataflowGraph,
	presentEdges?:        Set<string>,
	simplified?:          boolean,
	includeOnlyIds?:      ReadonlySet<NodeId>, // If provided, only the given ids will be included in the mermaid graph
	/** show the edge-free base-R package qualification (`acf` as `stats::acf`); pass `false` when the signature database is disabled. Default `true`. */
	qualifyBaseR?:        boolean
	/** an additional line shown in the vertex with the given id as mermaid markdown */
	annotate?:            (id: NodeId) => string | undefined
	/** vertices to draw boxed together under a label, as the cells of a notebook; a vertex of no group is drawn outside of all */
	groups?:              readonly { readonly label: string, readonly ids: ReadonlySet<NodeId> }[]
}

// make the passing of root ids more performant again
function graphToMermaidGraph(
	rootIds: ReadonlySet<NodeId>,
	{ simplified, graph, prefix = 'flowchart TD', idPrefix = '', includeEnvironments = !simplified, mark, rootGraph, presentEdges = new Set<string>(), markStyle = MermaidDefaultMarkStyle, includeOnlyIds, qualifyBaseR = true, groups = [], annotate }: MermaidGraphConfiguration
): MermaidGraph {
	const mermaid: MermaidGraph = { nodeLines: prefix === null ? [] : [prefix], edgeLines: [], presentEdges, presentVertices: new Set(), mark, rootGraph: rootGraph ?? graph, includeEnvironments, markStyle, simplified, qualifyBaseR, annotate };
	const grouped = new Set(groups.flatMap(g => [...g.ids]));
	const draw = (keep: (id: NodeId) => boolean) => {
		for(const [id, info] of graph.vertices(true)) {
			if(rootIds.has(id) && keep(id)) {
				vertexToMermaid(info, mermaid, id, idPrefix, mark, includeOnlyIds);
			}
		}
	};
	for(const [at, { label, ids }] of groups.entries()) {
		/* an empty subgraph would show as a box of its own */
		if(ids.size === 0) {
			continue;
		}
		mermaid.nodeLines.push(`\nsubgraph "${idPrefix}group-${at}" ["${Mermaid.escape(label)}"]`);
		draw(id => ids.has(id));
		mermaid.nodeLines.push('end');
	}
	/* the groups stand one below the other in their order, as the cells of a notebook do, rather than side by side */
	const shown = groups.flatMap((g, at) => g.ids.size > 0 ? [`${idPrefix}group-${at}`] : []);
	const upwards = /flowchart\s+BT/.test(prefix ?? '');
	for(let at = 1; at < shown.length; at++) {
		mermaid.edgeLines.push(upwards ? `${shown[at]} ~~~ ${shown[at - 1]}` : `${shown[at - 1]} ~~~ ${shown[at]}`);
	}
	draw(id => !grouped.has(id));

	return mermaid;
}

export interface LabeledDiffGraph {
	label: string
	graph: DataflowGraph
	mark?: Set<MermaidMarkdownMark>
}

/** uses same id map but ensures, it is different from the rhs so that mermaid can work with that */
export function diffGraphsToMermaid(left: LabeledDiffGraph, right: LabeledDiffGraph, prefix: string): string {
	// we add the prefix ourselves
	const { string: leftGraph, mermaid } = DataflowMermaid.convert({ graph: left.graph, prefix: '', idPrefix: `l-${left.label}`, includeEnvironments: true, mark: left.mark });
	const { string: rightGraph } = DataflowMermaid.convert({ graph: right.graph, prefix: '', idPrefix: `r-${right.label}`, includeEnvironments: true, mark: right.mark, presentEdges: mermaid.presentEdges });

	return `${prefix}flowchart TD\nsubgraph "${left.label}"\n${leftGraph}\nend\nsubgraph "${right.label}"\n${rightGraph}\nend`;
}

/** Converts two dataflow graphs to a mermaid url that visualizes their differences. */
export function diffGraphsToMermaidUrl(left: LabeledDiffGraph, right: LabeledDiffGraph, prefix: string): string {
	return Mermaid.codeToUrl(diffGraphsToMermaid(left, right, prefix));
}

/**
 * The helper object for all things regarding the mermaid based visualization of dataflow graphs!
 * @helper output
 */
export const DataflowMermaid = {
	name: 'DataflowMermaid',
	/**
	 * Converts a dataflow graph to mermaid graph code that visualizes the graph.
	 * @see {@link DataflowMermaid.url} - render the given graph to a url to mermaid.live
	 */
	convert(this: void, config: MermaidGraphConfiguration): { string: string, mermaid: MermaidGraph } {
		const mermaid = graphToMermaidGraph(config.includeOnlyIds ?? config.graph.rootIds(), config);
		return { string: `${mermaid.nodeLines.join('\n')}\n${mermaid.edgeLines.join('\n')}`, mermaid };
	},
	/** This is a simplified version of {@link DataflowMermaid.convert} */
	raw(this: void, graph: DataflowGraph | DataflowInformation, includeEnvironments?: boolean, mark?: ReadonlySet<NodeId>, simplified = false, qualifyBaseR = true): string {
		graph = DataflowInformation.is(graph) ? graph.graph : graph;
		return DataflowMermaid.convert({ graph, includeEnvironments, mark, simplified, qualifyBaseR }).string;
	},
	/**
	 * Converts a dataflow graph to a mermaid url that visualizes the graph.
	 * This is basically a combination of {@link DataflowMermaid.raw} and {@link Mermaid.codeToUrl}.
	 * @param graph               - the dataflow graph to render
	 * @param includeEnvironments - whether to include the environment content in the output
	 * @param mark                - which vertices to highlight in the visualization
	 * @param simplified          - whether to show a simplified use of the graph with fewer details on the vertices and edges
	 * @param qualifyBaseR        - show the edge-free base-R qualification (`stats::acf`); `false` when the signature database is disabled
	 */
	url(this: void, graph: DataflowGraph | DataflowInformation, includeEnvironments?: boolean, mark?: ReadonlySet<NodeId>, simplified = false, qualifyBaseR = true): string {
		return Mermaid.codeToUrl(DataflowMermaid.raw(graph, includeEnvironments, mark, simplified, qualifyBaseR));
	}

} as const;
