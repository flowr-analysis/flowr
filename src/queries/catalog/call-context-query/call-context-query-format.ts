import type { BaseQueryFormat, BaseQueryResult } from '../../base-query-format';
import type { NodeId } from '../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { executeCallContextQueries } from './call-context-query-executor';
import type { OutputFormatter } from '../../../util/text/ansi';
import Joi from 'joi';
import { asciiCallContext, queryHeader } from '../../query-print';
import { CallTargets } from './identify-link-to-last-call-relation';
import type { DataflowGraph } from '../../../dataflow/graph/graph';
import type { DataflowGraphVertexInfo } from '../../../dataflow/graph/vertex';
import type { CascadeAction } from './cascade-action';
import type { NoInfo } from '../../../r-bridge/lang-4.x/ast/model/model';
import type { ReadonlyFlowrAnalysisProvider } from '../../../project/flowr-analyzer';
import type { Identifier } from '../../../dataflow/environments/identifier';
import type { ReplOutput } from '../../../cli/repl/commands/repl-main';
import type { FlowrConfig } from '../../../config';
import type { ParsedQueryLine } from '../../query';
import { queryLineCode } from '../../../cli/repl/parser/slice-query-parser';
import { namesFile } from '../../../cli/repl/path-input';
import { RString } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-string';

export interface FileFilter<FilterType> {
	/** Regex that a node's file attribute must match to be considered */
	readonly filter:                 FilterType;
	/** If `fileFilter` is set, but a nodes `file` attribute is `undefined`, should we include it in the results? Defaults to `true`. */
	readonly includeUndefinedFiles?: boolean;
}

export interface DefaultCallContextQueryFormat<RegexType extends CallNameTypes> extends BaseQueryFormat {
	readonly type:                   'call-context';
	/** The function name to match: a string (interpreted as a regex unless {@link callNameExact} is set), a RegExp, or an array of strings (always matched exactly). */
	readonly callName:               RegexType;
	/** For a string {@link callName}, match it literally instead of as a regex. For a RegExp, add `^` and `$` anchors. Arrays always match exactly, regardless of this flag. */
	readonly callNameExact?:         boolean;
	/** kind may be a step or anything that you attach to the call, this can be used to group calls together (e.g., linking `ggplot` to `visualize`). Defaults to `.` */
	readonly kind?:                  string;
	/** subkinds are used to uniquely identify the respective call type when grouping the output (e.g., the normalized name, linking `ggplot` to `plot`). Defaults to `.` */
	readonly subkind?:               string;
	/**
	 * Call targets the function may have. This defaults to {@link CallTargets#Any}.
	 * Request this specifically to gain all call targets we can resolve.
	 */
	readonly callTargets?:           CallTargets;
	/** Only keep calls that resolve to (or are explicitly qualified with) this package, e.g. `bar` to find `bar::foo` / `foo()` after `library(bar)`. */
	readonly callTargetNamespace?:   string;
	/** Consider a case like `f <- function_of_interest`, do you want uses of `f` to be included in the results? */
	readonly includeAliases?:        boolean;
	/** Should we ignore default values for parameters in the results? */
	readonly ignoreParameterValues?: boolean;
	/** Filter that, when set, a node's file attribute must match to be considered */
	readonly fileFilter?:            FileFilter<RegexType>;
}

export type CallNameTypes = RegExp | string | string[];
/**
 * Links the current call to the last call of the given kind.
 * This way, you can link a call like `points` to the latest graphics plot etc.
 * For now, this uses the static Control-Flow-Graph produced by flowR as the FD over-approximation is still not stable (see #1005).
 * In short, this means that we are unable to detect origins over function call boundaries but plan on being more precise in the future.
 * @see LinkToNestedCall
 */
export interface LinkToLastCall<CallName extends CallNameTypes = CallNameTypes> extends BaseQueryFormat {
	readonly type:       'link-to-last-call';
	/** Regex regarding the function name of the last call. Similar to {@link DefaultCallContextQueryFormat#callName}, strings are interpreted as a `RegExp`. */
	readonly callName:   CallName;
	/** Should we ignore this (source) call? Currently, there is no well working serialization for this. */
	readonly ignoreIf?:  (id: NodeId, graph: DataflowGraph) => boolean;
	/** Should we continue searching after the link was created? Currently, there is no well working serialization for this. */
	readonly cascadeIf?: (target: DataflowGraphVertexInfo, from: NodeId, graph: DataflowGraph) => CascadeAction;
}

/**
 * Allows to link nested calls to their parent calls.
 * This way, you can link an `assert_equal` call to the parent `test_that` call etc:
 * ```r
 * test_that("my test", {
 *    assert_equal(1 + 1, 2)
 * })
 * ```
 */
export interface LinkToNestedCall<CallName extends CallNameTypes = CallNameTypes> extends BaseQueryFormat {
	readonly type:      'link-to-nested-call';
	/** Regex regarding the function name of the last call. Similar to {@link DefaultCallContextQueryFormat#callName}, strings are interpreted as a `RegExp`. */
	readonly callName:  CallName;
	/** Should we ignore this (source) call? Currently, there is no well working serialization for this. */
	readonly ignoreIf?: (id: NodeId, graph: DataflowGraph) => boolean;
}

export type LinkTo<CallName extends CallNameTypes = CallNameTypes, AttachLinkInfo = NoInfo> = (LinkToLastCall<CallName> | LinkToNestedCall<CallName>) & { attachLinkInfo?: AttachLinkInfo };

export interface SubCallContextQueryFormat<CallName extends CallNameTypes = CallNameTypes, AttachLinkInfo = NoInfo> extends DefaultCallContextQueryFormat<CallName> {
	readonly linkTo?: LinkTo<CallName, AttachLinkInfo> | readonly LinkTo<CallName, AttachLinkInfo>[];
}

export interface CallContextQuerySubKindResult {
	/** The id of the call vertex identified within the supplied dataflow graph */
	readonly id:          NodeId;
	/** The name of the function call */
	readonly name:        Identifier;
	/**
	 * Ids of functions which are called by the respective function call,
	 * this will only be populated whenever you explicitly state the {@link DefaultCallContextQueryFormat#callTargets}.
	 * An empty array means that the call targets only non-local functions.
	 */
	readonly calls?:      readonly NodeId[];
	/** ids attached by the linkTo query, if you attached information with the `attachLinkInfo` field you can find it here */
	readonly linkedIds?:  readonly (NodeId | { id: NodeId, info: object })[];
	/** (Direct) alias locations this call stems from */
	readonly aliasRoots?: readonly NodeId[];
}

export type CallContextQueryKindResult = Record<string, {
	/** maps each subkind to the results found, to be freely in the result form, this is mutable */
	subkinds: Record<string, CallContextQuerySubKindResult[]>
}>;

export interface CallContextQueryResult extends BaseQueryResult {
	readonly kinds: CallContextQueryKindResult;
}

export type CallContextQuery<CallName extends CallNameTypes = CallNameTypes, AttachLinkInfo = NoInfo> = DefaultCallContextQueryFormat<CallName> | SubCallContextQueryFormat<CallName, AttachLinkInfo>;

const CallContextQueryLinkTo = Joi.alternatives([
	Joi.object({
		type:           Joi.string().valid('link-to-last-call').required().description('The type of the linkTo sub-query.'),
		callName:       Joi.alternatives(Joi.string(), Joi.array().items(Joi.string())).required().description('Test regarding the function name of the last call. Similar to `callName`, strings are interpreted as a regular expression, and string arrays are checked for containment.'),
		ignoreIf:       Joi.function().optional().description('Should we ignore this (source) call? Currently, there is no well working serialization for this.'),
		cascadeIf:      Joi.function().optional().description('Should we continue searching after the link was created? Currently, there is no well working serialization for this.'),
		attachLinkInfo: Joi.object().optional().description('Additional information to attach to the link.')
	}).description('Links the current call to the last call of the given kind. This way, you can link a call like `points` to the latest graphics plot etc.'),
	Joi.object({
		type:           Joi.string().valid('link-to-nested-call').required().description('The type of the linkTo sub-query.'),
		callName:       Joi.alternatives(Joi.string(), Joi.array().items(Joi.string())).required().description('Test regarding the function name of the last call. Similar to `callName`, strings are interpreted as a regular expression, and string arrays are checked for containment.'),
		ignoreIf:       Joi.function().optional().description('Should we ignore this (source) call? Currently, there is no well working serialization for this.'),
		attachLinkInfo: Joi.object().optional().description('Additional information to attach to the link.')
	}).description('Allows to link nested calls to their parent calls. This way, you can link an `assert_equal` call to the parent `test_that` call etc.')
]);

/** Parses `<name> <code>`. Without a name, i.e. if there is only a file, the query has none either, which its validation then reports. */
function callContextLineParser(_output: ReplOutput, line: readonly string[], config: FlowrConfig): ParsedQueryLine<'call-context'> {
	const [name] = line;
	if(!name || (line.length === 1 && namesFile(name, config))) {
		return { query: { type: 'call-context' } as CallContextQuery };
	}
	return { query: { type: 'call-context', callName: RString.unquote(name) }, rCode: queryLineCode(line) };
}

export const CallContextQueryDefinition = {
	title:           'Call-Context Query',
	executor:        executeCallContextQueries,
	asciiSummarizer: async(formatter: OutputFormatter, analyzer: ReadonlyFlowrAnalysisProvider, queryResults: BaseQueryResult, result: string[]) => {
		const out = queryResults as CallContextQueryResult;
		result.push(
			queryHeader('call-context', formatter, out['.meta'].timing),
			asciiCallContext(formatter, out, (await analyzer.normalize()).idMap)
		);
		return true;
	},
	fromLine: callContextLineParser,
	syntax:   '@call-context <name regex> <code | file://path>',
	examples: [
		{
			title:       'Calls of a function, grouped',
			description: '`kind` and `subkind` group the matching calls in the answer, here the `plot` calls under `visualize`.',
			code:        'plot(1:10)\nhist(1:3)',
			query:       { type: 'call-context', callName: 'plot', kind: 'visualize', subkind: 'plot' }
		},
		{
			title:       'Exact names only',
			description: 'The `callName` is a regular expression, so `plot` would also match `replot`. With `callNameExact` only `plot` counts.',
			code:        'plot(1)\nreplot(2)',
			query:       { type: 'call-context', callName: 'plot', callNameExact: true }
		},
		{
			title:       'Linking a test to its assertions',
			description: 'A `link-to-nested-call` in `linkTo` links each matching call to the calls nested inside it. Here `test_that` lists the `expect_equal` it holds in `linkedIds`.',
			code:        'test_that("a", {\n  expect_equal(1, 1)\n})',
			query:       { type: 'call-context', callName: 'test_that', linkTo: { type: 'link-to-nested-call', callName: 'expect_equal' } }
		}
	],
	schema: Joi.object({
		type:                  Joi.string().valid('call-context').required().description('The type of the query.'),
		callName:              Joi.string().required().description('Regex regarding the function name!'),
		callNameExact:         Joi.boolean().optional().description('Should we automatically add the `^` and `$` anchors to the regex to make it an exact match?'),
		kind:                  Joi.string().optional().description('The kind of the call, this can be used to group calls together (e.g., linking `plot` to `visualize`). Defaults to `.`'),
		subkind:               Joi.string().optional().description('The subkind of the call, this can be used to uniquely identify the respective call type when grouping the output (e.g., the normalized name, linking `ggplot` to `plot`). Defaults to `.`'),
		callTargets:           Joi.string().valid(...Object.values(CallTargets)).optional().description('Call targets the function may have. This defaults to `any`. Request this specifically to gain all call targets we can resolve.'),
		callTargetNamespace:   Joi.string().optional().description('Only keep calls that resolve to (or are explicitly qualified with) this package (e.g. `bar` to find `bar::foo`).'),
		ignoreParameterValues: Joi.boolean().optional().description('Should we ignore default values for parameters in the results?'),
		includeAliases:        Joi.boolean().optional().description('Consider a case like `f <- function_of_interest`, do you want uses of `f` to be included in the results?'),
		fileFilter:            Joi.object({
			fileFilter:            Joi.string().required().description('Regex that a node\'s file attribute must match to be considered'),
			includeUndefinedFiles: Joi.boolean().optional().description('If `fileFilter` is set, but a nodes `file` attribute is `undefined`, should we include it in the results? Defaults to `true`.')
		}).optional().description('Filter that, when set, a node\'s file attribute must match to be considered'),
		linkTo: Joi.alternatives(CallContextQueryLinkTo, Joi.array().items(CallContextQueryLinkTo)).optional().description('Links the current call to the last call of the given kind. This way, you can link a call like `points` to the latest graphics plot etc.')
	}).description('Call context query used to find calls in the dataflow graph'),
	flattenInvolvedNodes: (queryResults: BaseQueryResult) => {
		const out = queryResults as CallContextQueryResult;
		return Object.values(out.kinds).flatMap(({ subkinds }) => Object.values(subkinds).flatMap(subkinds => subkinds.map(subkind => subkind.id)));
	}
} as const;
