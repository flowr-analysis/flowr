import path from 'path';
import type { SyntaxNode } from 'web-tree-sitter';
import { RBinaryOp } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-binary-op';
import type { ReadOnlyFlowrAnalyzerContext } from '../../../project/context/flowr-analyzer-context';
import { FileRole } from '../../../project/context/flowr-file';
import { rootDescriptionFile } from './package-files';
import { FlowrDescriptionFile } from '../../../project/plugins/file-plugins/files/flowr-description-file';
import type { NamespaceInfo } from '../../../project/plugins/file-plugins/files/flowr-namespace-file';
import type { ParentInformation, AstIdMap, NormalizedAst } from '../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import { RFunctionDefinition } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';
import type { DataflowGraph } from '../../../dataflow/graph/graph';
import { Dataflow } from '../../../dataflow/graph/df-helper';
import { isBaseRPackage } from '../../../util/r-base-packages';
import { RProject } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-project';
import { RNode } from '../../../r-bridge/lang-4.x/ast/model/model';
import type { BrandedIdentifier, BrandedNamespace } from '../../../dataflow/environments/identifier';
import type { NodeId } from '../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { prettyPrint, type LintingResult } from '../../linter-format';
export { at } from '../../linter-util';
import { SourceLocation } from '../../../util/range';
import { DfgVertex, type DataflowGraphVertexFunctionCall } from '../../../dataflow/graph/vertex';
import { symbolOrStringName } from '../../../dataflow/internal/process/functions/call/built-in/built-in-library';
import type { FlowrSearchElement } from '../../../search/flowr-search';

/** The DESCRIPTION fields declaring a package dependency. */
export const DependencyFields = ['Depends', 'Imports', 'Suggests', 'Enhances', 'LinkingTo'] as const;
export type DependencyField = typeof DependencyFields[number];

/** A linting result of a `cmd-check` rule. */
export interface CmdCheckResult extends LintingResult {
	readonly message: string
}

/** What the `cmd-check` rules need to know about the analyzed package. */
export interface PackageInfo {
	readonly name?:         string
	readonly description:   FlowrDescriptionFile | undefined
	/** the package names each dependency field declares (without `R` itself) */
	readonly declared:      ReadonlyMap<DependencyField, readonly BrandedNamespace[]>
	readonly namespace:     NamespaceInfo | undefined
	/** whether `file` (as a node's `info.file` gives it) lives in the `R/` folder */
	readonly isPackageCode: (file: string | undefined) => boolean
}

const DeclaredGetters = {
	Depends:   (d: FlowrDescriptionFile) => d.depends(),
	Imports:   (d: FlowrDescriptionFile) => d.imports(),
	Suggests:  (d: FlowrDescriptionFile) => d.suggests(),
	Enhances:  (d: FlowrDescriptionFile) => d.enhances(),
	LinkingTo: (d: FlowrDescriptionFile) => d.linkingTo()
} as const;

/** Roles of files that live in a package but are no code of its namespace. */
const NonNamespaceRoles = [FileRole.Test, FileRole.Vignette, FileRole.Install, FileRole.Startup, FileRole.Data] as const;

/** Collects the {@link PackageInfo} of the analyzed project; code without a file or DESCRIPTION counts as package code. */
export function packageInfo(ctx: ReadOnlyFlowrAnalyzerContext): PackageInfo {
	const descFile = rootDescriptionFile(ctx);
	const description = descFile === undefined ? undefined : FlowrDescriptionFile.from(descFile);
	const declared = new Map<DependencyField, string[]>(DependencyFields.map(f => [f, (description ? DeclaredGetters[f](description) ?? [] : []).map(p => p.name).filter(n => n !== 'R')]));
	const namespace = ctx.files.getFilesByRole(FileRole.Namespace)[0]?.content().current;
	const excluded = new Set(NonNamespaceRoles.flatMap(r => ctx.files.getFilesByRole(r).map(f => f.path())));
	const codeDirs = descFile === undefined ? [] : [path.join(path.dirname(descFile.path()), 'R') + path.sep];
	return {
		name:          description?.packageName(),
		description,
		declared,
		namespace,
		isPackageCode: file => file === undefined
			|| (!excluded.has(file) && (codeDirs.length === 0 || codeDirs.some(d => path.normalize(file).startsWith(d))))
	};
}

/** The name a function definition is bound to by a plain assignment (`f <- function() ...`). */
export function boundName(def: RNode<ParentInformation>, idMap: AstIdMap): BrandedIdentifier | undefined {
	const parent = RNode.directParent(def, idMap);
	if(!RBinaryOp.is(parent) || parent.rhs !== def || !['<-', '=', '<<-'].includes(parent.operator)) {
		return undefined;
	}
	return symbolOrStringName(parent.lhs);
}

/** Every node of the normalized project, each once (unlike the values of the id map). */
export function projectNodes(ast: NormalizedAst): RNode<ParentInformation>[] {
	const nodes: RNode<ParentInformation>[] = [];
	RProject.visitAst(ast.ast, n => {
		nodes.push(n);
	});
	return nodes;
}

/** a function definition and the name it is bound to */
export interface NamedDefinition {
	readonly name: BrandedIdentifier
	readonly def:  RFunctionDefinition<ParentInformation>
}

/** The function definitions bound to `name` at the top level of the analyzed code. */
export function topLevelDefinitions(
	elements: readonly FlowrSearchElement<ParentInformation>[],
	idMap: AstIdMap,
	name: (n: BrandedIdentifier) => boolean
): NamedDefinition[] {
	const result: NamedDefinition[] = [];
	for(const { node } of elements) {
		if(!RFunctionDefinition.is(node)) {
			continue;
		}
		const bound = boundName(node, idMap);
		if(bound !== undefined && name(bound) && RNode.strictlyEnclosingFunction(node.info.id, idMap) === undefined) {
			result.push({ name: bound, def: node });
		}
	}
	return result;
}

/** The packages `R CMD check` takes as declared without a DESCRIPTION entry: the base packages but `methods` and `stats4`. */
export function isStandardPackage(pkg: BrandedNamespace): boolean {
	return isBaseRPackage(pkg) && pkg !== 'methods' && pkg !== 'stats4';
}

/** The row of the first error node of a tree-sitter tree, `undefined` if it parsed or no node is to blame. */
export function firstErrorRow(root: SyntaxNode): number | undefined {
	if(!root.hasError) {
		return undefined;
	}
	const stack = [root];
	for(let node = stack.pop(); node !== undefined; node = stack.pop()) {
		if(node.isError || node.isMissing) {
			return node.startPosition.row;
		}
		stack.push(...node.children.toReversed());
	}
	return undefined;
}

/** The pretty printers of a rule: `query` describes a result, the full one is its message and location. */
export function printer<R extends CmdCheckResult>(query: (r: R) => string) {
	return prettyPrint<R>(r => `${query(r)} at ${SourceLocation.format(r.loc)}`, r => `${r.message} at ${SourceLocation.format(r.loc)}`);
}

/** a call of package code, named by the built-in it resolves to */
export interface PackageCall {
	readonly id:     NodeId
	readonly name:   BrandedIdentifier
	readonly node:   RNode<ParentInformation>
	readonly vertex: DataflowGraphVertexFunctionCall
}

/** The calls (by name, if given) of package code among the `elements` which resolve to a built-in. */
export function* packageCalls(
	elements: readonly FlowrSearchElement<ParentInformation>[],
	graph: DataflowGraph,
	pkg: PackageInfo,
	names?: ReadonlySet<BrandedIdentifier>
): Generator<PackageCall> {
	for(const { node } of elements) {
		const id = node.info.id;
		const vertex = graph.getVertex(id);
		if(!DfgVertex.isFunctionCall(vertex) || !pkg.isPackageCode(node.info.file)) {
			continue;
		}
		const name = Dataflow.builtInNameOf(graph, id);
		if(name !== undefined && (names === undefined || names.has(name))) {
			yield { id, name, node, vertex };
		}
	}
}

/** the extensions R reads as data sets from a package's `data` directory, including the compressed forms */
export const DataSetExtensions: readonly string[] = ['R', 'r', 'RData', 'rdata', 'rda', 'TXT', 'CSV',
	...['tab', 'txt', 'csv'].flatMap(e => [e, ...['gz', 'bz2', 'xz'].map(c => `${e}.${c}`)])];
export const DataFile = new RegExp(`\\.(${DataSetExtensions.map(e => e.replaceAll('.', '\\.')).join('|')})$`);
