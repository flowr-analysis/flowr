/**
 * The decoration module is tasked with taking an R-ast given by a {@link RNode} and
 *
 * 1. assigning a unique id to each node (see {@link IdGenerator})
 * 2. transforming the AST into a doubly linked tree using the ids (so it stays serializable)
 *
 * The main entry point is {@link decorateAst}.
 * @module
 */

import type { NoInfo, RNode } from '../model';
import { guardNesting } from '../../../../../util/assert';
import type { SourceRange } from '../../../../../util/range';
import { BiMap } from '../../../../../util/collections/bimap';
import type { MergeableRecord } from '../../../../../util/objects';
import { RoleInParent } from './role';
import { RType } from '../type';
import { foldAstStateful } from './stateful-fold';
import type { NodeId } from './node-id';
import type { RBinaryOp } from '../nodes/r-binary-op';
import { RPipe } from '../nodes/r-pipe';
import { EmptyArgument, type RFunctionCall } from '../nodes/r-function-call';
import type { RExpressionList } from '../nodes/r-expression-list';
import type { RParameter } from '../nodes/r-parameter';
import type { RArgument } from '../nodes/r-argument';
import type { RProject } from '../nodes/r-project';

/**
 * A function that given an RNode returns a (guaranteed) unique id for it
 * @param data - the node to generate an id for
 * @returns    a unique id for the given node
 */
export type IdGenerator<OtherInfo> = (data: RProject<OtherInfo> | RNode<OtherInfo>) => NodeId;

/** The simplest id generator which just increments a number on each call. */
export function deterministicCountingIdGenerator(id = 0): () => NodeId {
	return () => id++;
}

/** Generates ids with a fixed source path, and the location if given, as prefix and an incrementing counter. */
export function sourcedDeterministicCountingIdGenerator(path: string, location?: SourceRange): () => NodeId {
	let id = 0;
	/* without a location the ids carry only `path`, as in `eval::13-0`, where the path already names the `eval` call */
	const prefix = location === undefined ? path : `${path}:${location[0]}:${location[1]}`;
	return () => `${prefix}-${id++}`;
}

export interface ParentContextInfo extends MergeableRecord {
	role:  RoleInParent
	/**
	 * The nesting of the node in the AST
	 *
	 * The root node has a nesting of 0, contexts listed in ${@link nestForElement} will increase the nesting
	 */
	nest:  number
	/**
	 * 0-based index of the child in the parent (code semantics, e.g., for an if-then-else, the condition will be 0, the then-case will be 1, ...)
	 *
	 * The index is adaptive, that means that if the name of an argument exists, it will have index 0, and the value will have index 1.
	 * But if the argument is unnamed, its value will get the index 0 instead.
	 */
	index: number
}

const defaultParentContext: Omit<ParentContextInfo, 'nest'> = { role: RoleInParent.Root, index: 0 };

export interface ParentInformation extends ParentContextInfo {
	/** uniquely identifies an AST-Node */
	id:     NodeId
	/** Links to the parent node, using an id so that the AST stays serializable */
	parent: NodeId | undefined
}

export type RNodeWithParent<OtherInfo = NoInfo> = RNode<OtherInfo & ParentInformation>;

export type AstIdMap<OtherInfo = NoInfo> = BiMap<NodeId, RNodeWithParent<OtherInfo>>;

/** Contains the normalized AST as a doubly linked tree and a map from ids to nodes so that parent links can be chased easily. */
export interface NormalizedAst<OtherInfo = ParentInformation, Node = RProject<OtherInfo & ParentInformation>> {
	/** Bidirectional mapping of ids to the corresponding nodes and the other way */
	idMap:     AstIdMap<OtherInfo>
	/** The root of the AST with parent information */
	ast:       Node
	/** marks whether the AST contains potential syntax errors */
	hasError?: boolean
}

/** Node types for which the nesting score will be increased */
export const nestForElement: ReadonlySet<RType> = new Set([
	RType.FunctionDefinition, RType.ForLoop, RType.WhileLoop, RType.RepeatLoop, RType.IfThenElse,
]);

export interface NormalizedAstDecorationConfiguration<OtherInfo> {
	/** The id generator: must generate a unique id für each passed node */
	getId?: IdGenerator<OtherInfo>
}

/**
 * Covert the given AST into a doubly linked tree while assigning ids (so it stays serializable).
 * @param     getId   - The id generator: must generate a unique id für each passed node
 * @returns           A decorated AST based on the input and the id provider.
 * @typeParam OtherInfo - The original decoration of the ast nodes (probably is nothing as the id decoration is most likely the first step to be performed after extraction)
 */
export function decorateAst<OtherInfo = NoInfo>(
	project: RProject<OtherInfo>,
	{ getId = deterministicCountingIdGenerator(0) }: NormalizedAstDecorationConfiguration<OtherInfo>
): NormalizedAst<OtherInfo & ParentInformation> {
	const idMap: AstIdMap<OtherInfo> = new BiMap<NodeId, RNodeWithParent<OtherInfo>>();
	type Node = RNodeWithParent<OtherInfo>;
	type MaybeEmpty = Node | typeof EmptyArgument;
	let currentFile: string | undefined;

	/* the folds do not copy what they folded before, so that the idMap stays intact */
	function decorate(data: RNode<OtherInfo>, nest: number, children?: object, context?: Omit<ParentContextInfo, 'nest'>): Node {
		const id = getId(data);
		const decorated = { ...data, info: { ...data.info, id, parent: undefined, ...context, nest, file: currentFile }, ...children } as Node;
		idMap.set(id, decorated);
		return decorated;
	}
	const foldLeaf = (data: RNode<OtherInfo>, nest: number) => decorate(data, nest, undefined, defaultParentContext);
	const foldBinaryOp = (data: RBinaryOp<OtherInfo> | RPipe<OtherInfo>, lhs: Node, rhs: Node, nest: number) => {
		const node = decorate(data, nest, { lhs, rhs });
		const pipe = RPipe.is(data);
		adopt(lhs, node, pipe ? RoleInParent.PipeLhs : RoleInParent.BinaryOperationLhs);
		adopt(rhs, node, pipe ? RoleInParent.PipeRhs : RoleInParent.BinaryOperationRhs, 1);
		return node;
	};

	const folds = {
		down: (n: RProject<OtherInfo> | RNode<OtherInfo>, nesting: number): number => {
			return nestForElement.has(n.type) ? nesting + 1 : nesting;
		},
		foldNumber:  foldLeaf,
		foldString:  foldLeaf,
		foldLogical: foldLeaf,
		foldSymbol:  foldLeaf,
		foldAccess:  (data: RNode<OtherInfo>, accessed: Node, access: readonly MaybeEmpty[], nest: number) => {
			const node = decorate(data, nest, { accessed, access });
			adopt(accessed, node, RoleInParent.Accessed);
			adoptAll(access, node, RoleInParent.IndexAccess, 1);
			return node;
		},
		foldBinaryOp: foldBinaryOp,
		foldPipe:     foldBinaryOp,
		foldUnaryOp:  (data: RNode<OtherInfo>, operand: Node, nest: number) => {
			const node = decorate(data, nest, { operand });
			adopt(operand, node, RoleInParent.UnaryOperand);
			return node;
		},
		other: { foldComment: foldLeaf, foldLineDirective: foldLeaf },
		loop:  {
			foldFor: (data: RNode<OtherInfo>, variable: Node, vector: Node, body: Node, nest: number) => {
				const node = decorate(data, nest, { variable, vector, body });
				adopt(variable, node, RoleInParent.ForVariable);
				adopt(vector, node, RoleInParent.ForVector, 1);
				adopt(body, node, RoleInParent.ForBody, 2);
				return node;
			},
			foldRepeat: (data: RNode<OtherInfo>, body: Node, nest: number) => {
				const node = decorate(data, nest, { body });
				adopt(body, node, RoleInParent.RepeatBody);
				return node;
			},
			foldWhile: (data: RNode<OtherInfo>, condition: Node, body: Node, nest: number) => {
				const node = decorate(data, nest, { condition, body });
				adopt(condition, node, RoleInParent.WhileCondition);
				adopt(body, node, RoleInParent.WhileBody, 1);
				return node;
			},
			foldBreak: foldLeaf,
			foldNext:  foldLeaf
		},
		foldIfThenElse: (data: RNode<OtherInfo>, condition: Node, then: Node, otherwise: Node | undefined, nest: number) => {
			const node = decorate(data, nest, { condition, then, otherwise });
			adopt(condition, node, RoleInParent.IfCondition);
			adopt(then, node, RoleInParent.IfThen, 1);
			adopt(otherwise, node, RoleInParent.IfOtherwise, 2);
			return node;
		},
		foldExprList: (data: RExpressionList<OtherInfo>, grouping: [Node, Node] | undefined, children: readonly Node[], nest: number) => {
			const node = decorate(data, nest, { grouping, children });
			adoptAll(children, node, RoleInParent.ExpressionListChild, 0);
			/* the braces belong to their block, so walking up from one reaches the block and its statement */
			for(const brace of grouping ?? []) {
				adopt(brace, node, RoleInParent.ExpressionListGrouping);
			}
			return node;
		},
		functions: {
			foldFunctionDefinition: (data: RNode<OtherInfo>, parameters: readonly Node[], body: Node, nest: number) => {
				const node = decorate(data, nest, { parameters, body });
				adoptAll(parameters, node, RoleInParent.FunctionDefinitionParameter, 0);
				adopt(body, node, RoleInParent.FunctionDefinitionBody, parameters.length);
				return node;
			},
			foldFunctionCall: (data: RFunctionCall<OtherInfo>, name: Node, args: readonly MaybeEmpty[], nest: number) => {
				const node = decorate(data, nest, data.named ? { functionName: name, arguments: args } : { calledFunction: name, arguments: args });
				adopt(name, node, RoleInParent.FunctionCallName);
				adoptAll(args, node, RoleInParent.FunctionCallArgument, 1);
				return node;
			},
			foldArgument: (data: RArgument<OtherInfo>, name: Node | undefined, value: Node | undefined, nest: number) => {
				const node = decorate(data, nest, { name, value });
				adopt(name, node, RoleInParent.ArgumentName);
				adopt(value, node, RoleInParent.ArgumentValue, name ? 1 : 0);
				return node;
			},
			foldParameter: (data: RParameter<OtherInfo>, name: Node, defaultValue: Node | undefined, nest: number) => {
				const node = decorate(data, nest, { name, defaultValue });
				adopt(name, node, RoleInParent.ParameterName);
				adopt(defaultValue, node, RoleInParent.ParameterDefaultValue, 1);
				return node;
			}
		}
	};

	// we return the project by mapping over the files
	const decoratedProject: RProject<OtherInfo & ParentInformation> = {
		...project,
		files: project.files.map(file => {
			currentFile = file.filePath;
			const decoratedAst = guardNesting('AST decoration', file.filePath, () => foldAstStateful(file.root, 0, folds));
			decoratedAst.info.role = RoleInParent.Root;
			decoratedAst.info.index = 0;
			return { root: decoratedAst as RExpressionList<OtherInfo & ParentInformation>, filePath: file.filePath };
		}),
		info: { id: getId(project) }
	};

	return { ast: decoratedProject, idMap };
}

function adopt<OtherInfo>(child: RNodeWithParent<OtherInfo> | undefined, parent: RNodeWithParent<OtherInfo>, role: RoleInParent, index?: number): void {
	if(child === undefined) {
		return;
	}
	child.info.parent = parent.info.id;
	if(index !== undefined) {
		child.info.index = index;
	}
	child.info.role = role;
}

function adoptAll<OtherInfo>(children: readonly (RNodeWithParent<OtherInfo> | typeof EmptyArgument)[], parent: RNodeWithParent<OtherInfo>, role: RoleInParent, first: number): void {
	for(const [i, child] of children.entries()) {
		if(child !== EmptyArgument) {
			adopt(child, parent, role, first + i);
		}
	}
}
