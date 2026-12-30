import { type RAstNodeBase, type Location, type NoInfo, RNode } from '../model';
import { RawRType, RType } from '../type';
import { type AssignmentKind, BuiltInOperators, type OperatorFacts } from '../../../../../dataflow/environments/default-builtin-config/base-operators';

/** Operators like `+`, `==`, `&&`, etc. */
export interface RBinaryOp<Info = NoInfo> extends RAstNodeBase<Info>, Location {
	readonly type: RType.BinaryOp;
	operator:      string;
	lhs:           RNode<Info>;
	rhs:           RNode<Info>;
}

/** What an assignment operator binds, whichever way its arrow points. */
export interface RAssignment<Info = NoInfo> {
	readonly target: RNode<Info>
	readonly value:  RNode<Info>
	readonly kind:   AssignmentKind
}

/**
 * Helper for working with {@link RBinaryOp} AST nodes.
 * @helper ast
 */
export const RBinaryOp = {
	...RNode,
	name: 'RBinaryOp',
	/**
	 * Type guard for {@link RBinaryOp} nodes.
	 * @lintIgnore node-is node-is-optional
	 */
	is<Info = NoInfo>(this: void, node: RNode<Info> | undefined): node is RBinaryOp<Info> {
		return node?.type === RType.BinaryOp;
	},
	/** Get the operator information for a binary operator node. */
	getOperatorInfo<Info = NoInfo>(node: RBinaryOp<Info>): OperatorFacts | undefined {
		return BuiltInOperators.byName[node.operator];
	},
	/** The target and value of an assignment (`x <- 1`, `1 ->> x`), `undefined` for any other node. */
	assignment<Info = NoInfo>(this: void, node: RNode<Info> | undefined): RAssignment<Info> | undefined {
		const facts = RBinaryOp.is(node) ? RBinaryOp.getOperatorInfo(node) : undefined;
		if(!RBinaryOp.is(node) || facts?.assigns === undefined) {
			return undefined;
		}
		const [target, value] = facts.stringUsedInRAst === RawRType.RightAssign ? [node.rhs, node.lhs] : [node.lhs, node.rhs];
		return { target, value, kind: facts.assigns };
	}
} as const;