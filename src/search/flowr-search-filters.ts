import { type RType, ValidRTypes } from '../r-bridge/lang-4.x/ast/model/type';
import { FunctionSemantics } from '../dataflow/fn/function-semantics';
import { VertexType, DfgVertex, ValidVertexTypes } from '../dataflow/graph/vertex';
import type { AstIdMap, ParentInformation } from '../r-bridge/lang-4.x/ast/model/processing/decorate';
import type { FlowrSearchElement } from './flowr-search';
import { type Enrichment, enrichmentContent, EnrichmentElementContent } from './search-executor/search-enrichers';
import type { DataflowInformation } from '../dataflow/info';
import type { ReadonlyFlowrAnalysisProvider } from '../project/flowr-analyzer';
import type { BuiltInProcName } from '../dataflow/environments/built-in-proc-name';
import type { RoleInParent } from '../r-bridge/lang-4.x/ast/model/processing/role';
import { looselyCompareObjects } from '../util/objects';
import { searchLogger } from './search-logger';
import { callFnProps } from '../dataflow/environments/query-fn-props';
import type { CallProp, PropSelector, SemanticCallTag } from '../dataflow/environments/built-in-props';
import { RArgument } from '../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { guard } from '../util/assert';
import { RNode } from '../r-bridge/lang-4.x/ast/model/model';
import { Dataflow } from '../dataflow/graph/df-helper';
import { type BrandedIdentifier, Identifier } from '../dataflow/environments/identifier';

export type FlowrFilterName = keyof typeof FlowrFilters;
interface FlowrFilterWithArgs<Filter extends FlowrFilterName, Args extends FlowrFilterArgs<Filter>> {
	name: Filter;
	args: Args
}

export enum FlowrFilter {
	/**
	 * Drops search elements that represent empty arguments. Specifically, all nodes that are arguments and have an undefined name are skipped.
	 * This filter does not accept any arguments.
	 */
	DropEmptyArguments = 'drop-empty-arguments',
	/**
	 * Only returns search elements whose enrichment content has the structure and values of a given test.
	 * This filter accepts {@link MatchesEnrichmentArgs}, which includes the enrichment to match for,
	 * as well as the partial content to compare with, whose values may be regular expressions.
	 * To test for included function names in an enrichment like {@link Enrichment.CallTargets}, the helper function {@link Identifier.regex} can be used.
	 */
	MatchesEnrichment = 'matches-enrichment',
	/**
	 * Only returns search elements whose {@link FunctionOriginInformation} match a given pattern or value.
	 * This filter accepts {@link OriginKindArgs}, which includes the {@link DataflowGraphVertexFunctionCall.origin} to match for, whether to match for every or some origins, and whether to include non-function-calls in the filtered query.
	 */
	OriginKind = 'origin-kind',
	/**
	 * Only returns search element whose {@link RoleInParent} matches a given {@link RoleInParent}.
	 * This filter accepts an object containing a `roleInParent` argument of type {@link RoleInParent}.
	 */
	RoleInParent = 'role-in-parent',
	/**
	 * Only returns search elements whose file path matches the given regular expression.
	 * This filter accepts {@link FilePathFilterArgs}, which includes the file path regex to test against.
	 */
	FilePathFilter = 'file-path-filter',
	/**
	 * Only returns function calls carrying the given {@link CallProp}/{@link SemanticCallTag} properties, so that
	 * _every call that asks the user_ or _every call that closes a device_ can be searched for without naming a
	 * single function.
	 * This filter accepts {@link CallPropsArgs}.
	 */
	CallProps = 'call-props',
	/**
	 * Only returns the calls of one of the given built-in or package functions: `stop()` and `base::stop()` both call `stop`,
	 * but not if the analyzed code (re-)defines it.
	 * Calls of an alias (`s <- stop; s()`) are not included, see {@link Enrichment.CallTargets} for them.
	 * This filter accepts {@link CallsArgs}.
	 * @see {@link Dataflow.builtInOf}
	 */
	Calls = 'calls',
	/**
	 * Only returns elements that are, or are part of, a node of the given {@link RType}, e.g., everything within a function definition.
	 * This filter accepts {@link WithinArgs}.
	 */
	Within = 'within',
	/**
	 * Only returns elements that are quoted, i.e., not evaluated where they are written (`quote(x)`).
	 * This filter accepts {@link QuotedArgs}. Combine it with {@link FlowrFilterCombinator.not} to drop them.
	 */
	Quoted = 'quoted'
}

/** What filters may ask besides the element itself. */
export interface FlowrFilterData {
	readonly idMap:    AstIdMap
	readonly dataflow: DataflowInformation
}
export type FlowrFilterFunction <T> = (e: FlowrSearchElement<ParentInformation>, args: T, data: FlowrFilterData) => boolean;

export const ValidFlowrFilters: Set<string> = new Set(Object.values(FlowrFilter));
export const ValidFlowrFiltersReverse = Object.fromEntries(Object.entries(FlowrFilter).map(([k, v]) => [v, k]));

export const FlowrFilters = {
	[FlowrFilter.DropEmptyArguments]: ((e: FlowrSearchElement<ParentInformation>, _args: never) => {
		return !RArgument.is(e.node) || e.node.name !== undefined;
	}) satisfies FlowrFilterFunction<never>,
	[FlowrFilter.MatchesEnrichment]: ((e: FlowrSearchElement<ParentInformation>, args: MatchesEnrichmentArgs<Enrichment>) => {
		const content = enrichmentContent(e, args.enrichment);
		return content && looselyCompareObjects(content, args.test, args.arrayMatch, searchLogger);
	}) satisfies FlowrFilterFunction<MatchesEnrichmentArgs<Enrichment>>,
	[FlowrFilter.OriginKind]: ((e: FlowrSearchElement<ParentInformation>, args: OriginKindArgs, data: FlowrFilterData) => {
		const dfgNode = data.dataflow.graph.getVertex(e.node.info.id);
		if(!dfgNode || !DfgVertex.isFunctionCall(dfgNode)) {
			return args.keepNonFunctionCalls ?? false;
		}
		const match = typeof args.origin === 'string' ?
			(origin: string) => args.origin === origin :
			(origin: string) => (args.origin as RegExp).test(origin);
		const origins = Array.isArray(dfgNode.origin) ? dfgNode.origin : [dfgNode.origin];
		return args.matchType === 'every' ? origins.every(match) : origins.some(match);
	}) satisfies FlowrFilterFunction<OriginKindArgs>,
	[FlowrFilter.RoleInParent]: ((e: FlowrSearchElement<ParentInformation>, { roleInParent }) => {
		return e.node.info.role === roleInParent;
	}) satisfies FlowrFilterFunction<{ roleInParent: RoleInParent }>,
	[FlowrFilter.FilePathFilter]: ((e: FlowrSearchElement<ParentInformation>, args: FilePathFilterArgs) => {
		const file = e.node.info.file;
		const rx = args.filePathRegex instanceof RegExp ? args.filePathRegex : new RegExp(args.filePathRegex);
		return rx.test(file ?? '');
	}) satisfies FlowrFilterFunction<FilePathFilterArgs>,
	[FlowrFilter.CallProps]: ((e: FlowrSearchElement<ParentInformation>, args: CallPropsArgs, data: FlowrFilterData) => {
		const props = callFnProps(e.node.info.id, data.dataflow);
		return args.matchType === 'every' ? FunctionSemantics.call.props.hasAll(props, args.props) : FunctionSemantics.call.props.hasAny(props, args.props);
	}) satisfies FlowrFilterFunction<CallPropsArgs>,
	[FlowrFilter.Calls]: ((e: FlowrSearchElement<ParentInformation>, args: CallsArgs, { dataflow: { graph } }: FlowrFilterData) => {
		const called = DfgVertex.isFunctionCall(graph.getVertex(e.node.info.id)) ? Dataflow.builtInNameOf(graph, e.node.info.id) : undefined;
		return called !== undefined && args.names.includes(called);
	}) satisfies FlowrFilterFunction<CallsArgs>,
	[FlowrFilter.Within]: ((e: FlowrSearchElement<ParentInformation>, args: WithinArgs, { idMap }: FlowrFilterData) => {
		return RNode.findEnclosing(e.node.info.id, idMap, n => n.type === args.type) !== undefined;
	}) satisfies FlowrFilterFunction<WithinArgs>,
	[FlowrFilter.Quoted]: ((e: FlowrSearchElement<ParentInformation>, args: QuotedArgs | undefined, data: FlowrFilterData) => {
		const { graph } = data.dataflow;
		return args?.within ? Dataflow.isWithinQuoted(e.node.info.id, graph) : graph.isQuoted(e.node.info.id);
	}) satisfies FlowrFilterFunction<QuotedArgs | undefined>
} as const;

export type FlowrFilterArgs<F extends FlowrFilter> = typeof FlowrFilters[F] extends FlowrFilterFunction<infer Args> ? Args : never;

export interface MatchesEnrichmentArgs<E extends Enrichment> {
	enrichment:  E,
	/**
	 * The object to test the enrichment value against, which should be a partial {@link EnrichmentElementContent} with each value to test for replaced by a {@link RegExp} or value to match against. The test will pass if the partial structure matches and the enrichment value at each {@link RegExp}, string or primitive location matches the corresponding regular expression. For array entries, {@link arrayMatch} determines whether every element in the array has to match the given expected value, or only some.
	 */
	test:        Record<string, unknown>,
	/**
	 * For array entries, the expected value in {@link test} is compared against each array entry in the real value. This property determines whether every element in the array has to match, or only some. If unset, this defaults to `some`.
	 */
	arrayMatch?: 'some' | 'every'
}
export interface OriginKindArgs {
	origin:                BuiltInProcName | RegExp;
	matchType?:            'some' | 'every';
	keepNonFunctionCalls?: boolean
}
export interface FilePathFilterArgs {
	filePathRegex: string | RegExp
}
export interface CallPropsArgs {
	/** the properties to look for, e.g. `[SemanticCallTag.User, CallProp.Pure]` */
	props:      PropSelector;
	/** whether a call has to carry every one of {@link props} or just one of them (the default) */
	matchType?: 'some' | 'every'
}

export interface CallsArgs {
	/** the plain names of the functions, e.g. `['stop', 'warning']` */
	names: readonly BrandedIdentifier[]
}
export interface WithinArgs {
	type: RType
}
export interface QuotedArgs {
	/** whether being part of something quoted counts as well, by default only the quoted element itself does */
	within?: boolean
}

type ValidFilterTypes<F extends FlowrFilter = FlowrFilter> = FlowrFilterName | FlowrFilterWithArgs<F, FlowrFilterArgs<F>> | RType | VertexType;
/** By default, we provide filter for every {@link RType} and {@link VertexType}. */
export type FlowrFilterExpression<F extends FlowrFilter = FlowrFilter> = FlowrFilterCombinator | ValidFilterTypes<F>;

interface BooleanBinaryNode<Composite> {
	readonly type:  'and' | 'or' | 'xor';
	readonly left:  Composite;
	readonly right: Composite;
}
interface BooleanUnaryNode<Composite> {
	readonly type:    'not';
	readonly operand: Composite;
}

type LeafRType = { readonly type: 'r-type', readonly value: RType };
type LeafVertexType = { readonly type: 'vertex-type', readonly value: VertexType };
type LeafSpecial<F extends FlowrFilter = FlowrFilter> = { readonly type: 'special', readonly value: FlowrFilterName | FlowrFilterWithArgs<F, FlowrFilterArgs<F>> };

type Leaf = LeafRType | LeafVertexType | LeafSpecial;

type BooleanNode = BooleanBinaryNode<BooleanNode>
	| BooleanUnaryNode<BooleanNode>
	| Leaf;

type BooleanNodeOrCombinator = BooleanNode | FlowrFilterCombinator;

/**
 * @see {@link FlowrFilterCombinator.is}
 * @see {@link prepareFilter}
 * @see {@link binaryTreeToString}
 */
export class FlowrFilterCombinator {
	private tree: BooleanNode;

	protected constructor(init: BooleanNodeOrCombinator) {
		this.tree = this.unpack(init);
	}

	public static is<F extends FlowrFilter = FlowrFilter>(value: BooleanNodeOrCombinator | ValidFilterTypes<F>): FlowrFilterCombinator {
		if(typeof value === 'string' && ValidFlowrFilters.has(value)) {
			return new this({ type: 'special', value: value as FlowrFilter });
		} else if(typeof value === 'object') {
			const name = (value as FlowrFilterWithArgs<F, FlowrFilterArgs<F>>)?.name;
			if(name && ValidFlowrFilters.has(name)) {
				return new this({ type: 'special', value: value as FlowrFilterWithArgs<F, FlowrFilterArgs<F>> } as LeafSpecial<F>);
			} else {
				return new this(value as BooleanNodeOrCombinator);
			}
		} else if(ValidRTypes.has(value)) {
			return new this({ type: 'r-type', value: value as RType });
		} else if(ValidVertexTypes.has(value)) {
			return new this({ type: 'vertex-type', value: value as VertexType });
		} else {
			throw new Error(`Invalid filter value: ${value}`);
		}
	}

	public static and<FLeft extends FlowrFilter = FlowrFilter, FRight extends FlowrFilter = FlowrFilter>(left: BooleanNodeOrCombinator | ValidFilterTypes<FLeft>, right: BooleanNodeOrCombinator | ValidFilterTypes<FRight>): FlowrFilterCombinator {
		return FlowrFilterCombinator.is(left).and(right);
	}

	public static or<FLeft extends FlowrFilter = FlowrFilter, FRight extends FlowrFilter = FlowrFilter>(left: BooleanNodeOrCombinator | ValidFilterTypes<FLeft>, right: BooleanNodeOrCombinator | ValidFilterTypes<FRight>): FlowrFilterCombinator {
		return FlowrFilterCombinator.is(left).or(right);
	}

	public static xor<FLeft extends FlowrFilter = FlowrFilter, FRight extends FlowrFilter = FlowrFilter>(left: BooleanNodeOrCombinator | ValidFilterTypes<FLeft>, right: BooleanNodeOrCombinator | ValidFilterTypes<FRight>): FlowrFilterCombinator {
		return FlowrFilterCombinator.is(left).xor(right);
	}

	public static not<F extends FlowrFilter = FlowrFilter>(value: BooleanNodeOrCombinator | ValidFilterTypes<F>): FlowrFilterCombinator {
		return FlowrFilterCombinator.is(value).not();
	}

	public and<F extends FlowrFilter = FlowrFilter>(right: BooleanNodeOrCombinator | ValidFilterTypes<F>): this {
		return this.binaryRight('and', right);
	}

	public or<F extends FlowrFilter = FlowrFilter>(right: BooleanNodeOrCombinator | ValidFilterTypes<F>): this {
		return this.binaryRight('or', right);
	}

	public xor<F extends FlowrFilter = FlowrFilter>(right: BooleanNodeOrCombinator | ValidFilterTypes<F>): this {
		return this.binaryRight('xor', right);
	}

	private binaryRight<F extends FlowrFilter = FlowrFilter>(op: BooleanBinaryNode<BooleanNode>['type'], right: BooleanNodeOrCombinator | ValidFilterTypes<F>): this {
		this.tree = { type: op, left: this.tree, right: this.unpack(FlowrFilterCombinator.is(right)) };
		return this;
	}

	public not(): this {
		this.tree = { type: 'not', operand: this.tree };
		return this;
	}

	private unpack(val: BooleanNodeOrCombinator): BooleanNode {
		if(val instanceof FlowrFilterCombinator) {
			return val.tree;
		}
		/* a combinator that was serialized is a plain object */
		return isBinaryTree(val) ? val.tree : val;
	}

	public get(): BooleanNode {
		return this.tree;
	}
}
export const F = FlowrFilterCombinator;

/** Converts the given binary tree to a string representation. */
export function binaryTreeToString(tree: BooleanNode): string {
	const res = treeToStringImpl(tree, 0);
	// drop outer parens
	if(res.startsWith('(') && res.endsWith(')')) {
		return res.slice(1, -1);
	} else {
		return res;
	}
}

const typeToSymbol: Record<BooleanBinaryNode<BooleanNode>['type'] | BooleanUnaryNode<BooleanNode>['type'], string> = {
	'and': '∧',
	'or':  '∨',
	'xor': '⊕',
	'not': '¬'
};

function treeToStringImpl(tree: BooleanNode, depth: number): string {
	if(tree.type === 'r-type' || tree.type === 'vertex-type' || tree.type === 'special') {
		return typeof tree.value === 'string' ? tree.value : `${tree.value.name}@${JSON.stringify(tree.value.args)}`;
	}
	if(tree.type === 'not') {
		return `${typeToSymbol[tree.type]}${treeToStringImpl(tree.operand, depth)}`;
	}
	const left  = treeToStringImpl(tree.left,  depth + 1);
	const right = treeToStringImpl(tree.right, depth + 1);
	return `(${left} ${typeToSymbol[tree.type]} ${right})`;
}

/**
 * Checks whether the given value is a binary tree combinator.
 * @see {@link FlowrFilterCombinator}
 */
export function isBinaryTree(tree: unknown): tree is { tree: BooleanNode } {
	return typeof tree === 'object' && tree !== null && 'tree' in tree;
}

/** A filter expression resolved to the function testing one element. */
export type PreparedFilter = (element: FlowrSearchElement<ParentInformation>, data: FlowrFilterData) => boolean;

/** JSON turns a regular expression into `{}`, which would silently match something else. */
function isLostRegExp(value: unknown): boolean {
	if(typeof value !== 'object' || value === null || value instanceof RegExp || Array.isArray(value)) {
		return false;
	}
	const values = Object.values(value);
	return values.length === 0 || values.some(isLostRegExp);
}

function bindFilter(name: FlowrFilterName, args: unknown): PreparedFilter {
	const { filePathRegex, origin, test } = (args ?? {}) as Partial<FilePathFilterArgs & OriginKindArgs & MatchesEnrichmentArgs<Enrichment>>;
	guard(![filePathRegex, origin, ...Object.values(test ?? {})].some(isLostRegExp),
		() => `The regular expression given to the filter ${name} got lost, as JSON cannot represent it. `
			+ `Use a string or a filter without one (e.g., ${FlowrFilter.Calls})`);
	const handler = FlowrFilters[name] as FlowrFilterFunction<unknown>;
	return (e, d) => handler(e, args, d);
}

const compileVisit = {
	and: ({ left, right }: BooleanBinaryNode<BooleanNode>): PreparedFilter => {
		const l = compileTree(left), r = compileTree(right);
		return (e, d) => l(e, d) && r(e, d);
	},
	or: ({ left, right }: BooleanBinaryNode<BooleanNode>): PreparedFilter => {
		const l = compileTree(left), r = compileTree(right);
		return (e, d) => l(e, d) || r(e, d);
	},
	xor: ({ left, right }: BooleanBinaryNode<BooleanNode>): PreparedFilter => {
		const l = compileTree(left), r = compileTree(right);
		return (e, d) => l(e, d) !== r(e, d);
	},
	not: ({ operand }: BooleanUnaryNode<BooleanNode>): PreparedFilter => {
		const o = compileTree(operand);
		return (e, d) => !o(e, d);
	},
	'r-type': ({ value }: LeafRType): PreparedFilter =>
		e => e.node.type === value,
	'vertex-type': ({ value }: LeafVertexType): PreparedFilter =>
		(e, d) => d.dataflow.graph.getVertex(e.node.info.id)?.tag === value,
	'special': ({ value }: LeafSpecial): PreparedFilter => {
		const name = typeof value === 'string' ? value : value.name;
		if(!FlowrFilters[name]) {
			throw new Error(`Couldn't find special filter with name ${name}`);
		}
		return bindFilter(name, typeof value === 'string' ? undefined : value.args);
	}
};

/** The only vertex type a filter accepts. */
export interface VertexTypeSelection {
	readonly type:  VertexType
	/** Whether the filter accepts every vertex of this type, so that nothing is left to test. */
	readonly exact: boolean
}

function vertexTypeOfTree(tree: BooleanNode): VertexTypeSelection | undefined {
	if(tree.type === 'vertex-type') {
		return { type: tree.value, exact: true };
	} else if(tree.type === 'and') {
		const type = (vertexTypeOfTree(tree.left) ?? vertexTypeOfTree(tree.right))?.type;
		return type && { type, exact: false };
	} else if(tree.type === 'special') {
		const { name, args } = typeof tree.value === 'string' ? { name: tree.value, args: undefined } : tree.value;
		const { keepNonFunctionCalls, matchType } = (args ?? {}) as Partial<OriginKindArgs & CallPropsArgs>;
		return name === FlowrFilter.Calls
			|| (name === FlowrFilter.OriginKind && !keepNonFunctionCalls)
			|| (name === FlowrFilter.CallProps && matchType !== 'every') ? { type: VertexType.FunctionCall, exact: false } : undefined;
	}
	return undefined;
}

/** The vertex type of everything that can satisfy the filter, `undefined` if it may accept others or nodes without a vertex. */
export function vertexTypeOf(filter: FlowrFilterExpression): VertexTypeSelection | undefined {
	return vertexTypeOfTree(FlowrFilterCombinator.is(filter).get());
}

function compileTree(tree: BooleanNode): PreparedFilter {
	/* we ensure that the types fit */
	return compileVisit[tree.type](tree as never);
}

/**
 * Resolve a filter expression to the function that tests one element.
 * Nothing here depends on the element, so a search over `n` elements should do this once instead of `n` times:
 * a bare {@link VertexType}/{@link RType} filter otherwise builds a {@link FlowrFilterCombinator} per element.
 */
export function prepareFilter<Filter extends FlowrFilter>(filter: FlowrFilterExpression<Filter>): PreparedFilter {
	return compileTree(FlowrFilterCombinator.is(filter).get());
}

/** Decides whether an element belongs to the result. */
export type ElementTest = (element: FlowrSearchElement<ParentInformation>) => boolean;

/** The test elements have to pass to satisfy all of the `filters`. */
export async function testFor(filters: readonly FlowrFilterExpression[], data: ReadonlyFlowrAnalysisProvider): Promise<ElementTest> {
	const shared = { dataflow: await data.dataflow(), idMap: (await data.normalize()).idMap };
	const tests = filters.map(f => prepareFilter(f));
	return element => tests.every(test => test(element, shared));
}
