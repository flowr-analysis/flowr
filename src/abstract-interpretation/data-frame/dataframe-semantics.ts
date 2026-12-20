import { VariableResolve } from '../../config';
import { BuiltInProcName } from '../../dataflow/environments/built-in-proc-name';
import { Identifier, type BrandedIdentifier, type IdentifierString } from '../../dataflow/environments/identifier';
import { Dataflow } from '../../dataflow/graph/df-helper';
import { EdgeType } from '../../dataflow/graph/edge';
import { OriginType } from '../../dataflow/origin/dfg-get-origin';
import { RoleInParent } from '../../r-bridge/lang-4.x/ast/model/processing/role';
import { datasetShape } from '../../util/r-datasets';
import { Resolve } from '../../dataflow/environments/resolve-helper';
import type { ResolveInfo } from '../../dataflow/eval/resolve/alias-tracking';
import { DfgVertex, type DataflowGraphVertexFunctionCall, type DataflowGraphVertexUse } from '../../dataflow/graph/vertex';
import { toUnnamedArgument } from '../../dataflow/internal/process/functions/call/argument/make-argument';
import { findSource } from '../../dataflow/internal/process/functions/call/built-in/built-in-source';
import type { RNode } from '../../r-bridge/lang-4.x/ast/model/model';
import { RAccess, type RIndexAccess, type RNamedAccess } from '../../r-bridge/lang-4.x/ast/model/nodes/r-access';
import { RArgument } from '../../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { RBinaryOp } from '../../r-bridge/lang-4.x/ast/model/nodes/r-binary-op';
import { EmptyArgument, RFunctionCall, type PotentiallyEmptyRArgument } from '../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { RNumber } from '../../r-bridge/lang-4.x/ast/model/nodes/r-number';
import { RString } from '../../r-bridge/lang-4.x/ast/model/nodes/r-string';
import { RSymbol } from '../../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import { RUnaryOp } from '../../r-bridge/lang-4.x/ast/model/nodes/r-unary-op';
import { RLogical } from '../../r-bridge/lang-4.x/ast/model/nodes/r-logical';
import { RFunctionDefinition } from '../../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';
import { RValueType } from '../../dataflow/environments/guard-facts';
import { RIfThenElse } from '../../r-bridge/lang-4.x/ast/model/nodes/r-if-then-else';
import { RExpressionList } from '../../r-bridge/lang-4.x/ast/model/nodes/r-expression-list';
import type { ParentInformation } from '../../r-bridge/lang-4.x/ast/model/processing/decorate';
import type { NodeId } from '../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { requestFromInput, type RParseRequest } from '../../r-bridge/retriever';
import { isNotUndefined, isUndefined } from '../../util/assert';
import { Record } from '../../util/record';
import type { AbsintContext, AbstractSemantics } from '../abstract-semantics';
import type { StateDomain } from '../domains/state-domain';
import { ValueSemantics, type SemanticsDefinition } from '../value-semantics';
import { escapeRegExp, filterValidNames, getArgumentValue, getEffectiveArgs, getFunctionArgument, getFunctionArguments, matchedArguments, getUnresolvedSymbolsInExpression, hasCriticalArgument, isDataFrameArgument, isRNull, parseRequestContent, type FunctionParameterLocation } from './arguments';
import { DataFrameDomain } from './dataframe-domain';
import { unescapeSpecialChars } from './resolve-args';
import { applyDataFrameSemantics, ConstraintType, getConstraintType, JoinType } from './semantics';
import type { DataFrameOperation, DataFrameOperations } from './shape-inference';

/** see `scripts/gen-r-datasets.ts`, which keeps at most this many columns of a data set */
const MaxDatasetColumns = 200;

/** Represents the different types of data frames in R */
enum DataFrameType {
	DataFrame = 'data.frame',
	Tibble = 'tibble',
	DataTable = 'data.table'
}

/** The state abstract domain of the data frame shape analysis */
type DataFrameStateDomain = StateDomain<DataFrameDomain>;

/** A map storing the abstract data frame operations that the expressions of the analyzed program are mapped to. */
export type DataFrameOperationMap = Map<NodeId, readonly DataFrameOperation[]>;

/**
 * The abstract semantics of a data frame function, parameterized by an optional map to store the mapped abstract operations in.
 * @template Handler - Type of the semantics handler the data frame semantics are defined for
 */
type DataFrameCallSemantics<Handler extends keyof AbstractSemantics<DataFrameStateDomain>> =
	(operations?: DataFrameOperationMap) => AbstractSemantics<DataFrameStateDomain>[Handler];

/**
 * The declarative definition of the abstract semantics of the data frame domain,
 * with all semantics parameterized by an optional map to store the mapped abstract operations in (see {@link createDataFrameSemantics}).
 */
interface DataFrameSemanticsDefinition {
	readonly functionCalls:      Record<IdentifierString, DataFrameCallSemantics<'handleFunctionCall'>>;
	readonly accessCalls:        Record<IdentifierString, DataFrameCallSemantics<'handleAccessCall'>>;
	readonly replacementCall:    Record<IdentifierString, DataFrameCallSemantics<'handleReplacementCall'>>;
	readonly conditionSemantics: Record<IdentifierString, DataFrameCallSemantics<'handleConditionBranch'>>;
}

/**
 * Data frame function mapper for mapping a concrete data frame function to abstract data frame operations.
 * - `args` contains the function call arguments
 * - `params` contains the expected argument location for each parameter of the function
 * - `ctx` contains the context of the abstract interpretation analysis
 * - `info` contains the resolve information
 */
type DataFrameFunctionMapping<Params extends object> = (
	args: readonly PotentiallyEmptyRArgument<ParentInformation>[],
	params: Params,
	ctx: AbsintContext<DataFrameStateDomain>,
	info: ResolveInfo
) => DataFrameOperations;

/**
 * Data frame access mapper for mapping a data frame access operation to abstract data frame operations.
 * - `access` contains the R node of the access operation
 * - `ctx` contains the context of the abstract interpretation analysis
 * - `info` contains the resolve information
 */
type DataFrameAccessMapping = (
	access: RAccess<ParentInformation>,
	ctx: AbsintContext<DataFrameStateDomain>,
	info: ResolveInfo
) => DataFrameOperations;

/**
 * Data frame replacement mapper for mapping a data frame replacement function to abstract data frame operations.
 * - `node` contains the R node of the replacement function call (e.g. the call `colnames(df)` in `colnames(df) <- "id"`)
 * - `expression` contains the assigned expression of the replacement function
 * - `ctx` contains the context of the abstract interpretation analysis
 * - `info` contains the resolve information
 */
type DataFrameReplacementMapping = (
	node: RNode<ParentInformation>,
	expression: RNode<ParentInformation>,
	ctx: AbsintContext<DataFrameStateDomain>,
	info: ResolveInfo
) => DataFrameOperations;

/** Shared parameters of the `read.csv`/`read.delim` wrappers around `read.table`, which only differ in their separator. */
const ReadTableVariantParams = {
	fileName:   { pos: 0, name: 'file' },
	header:     { pos: 1, name: 'header', default: true },
	separator:  { pos: 2, name: 'sep', default: ',' },
	quote:      { pos: 3, name: 'quote', default: '"' },
	comment:    { pos: 6, name: 'comment.char', default: '' },
	skipLines:  { pos: -1, name: 'skip', default: 0 },
	checkNames: { pos: -1, name: 'check.names', default: true },
	noDupNames: { pos: -1, name: 'check.names', default: true },
	text:       { pos: -1, name: 'text' },
	critical:   [
		{ pos: -1, name: 'row.names' },
		{ pos: -1, name: 'col.names' },
		{ pos: -1, name: 'nrows', default: -1 },
		{ pos: -1, name: 'strip.white', default: false },
		{ pos: -1, name: 'blank.lines.skip', default: true },
		{ pos: -1, name: 'allow.escapes', default: false },
	]
};

/** Shared parameters of the readr `read_csv`/`read_tsv` wrappers around `read_delim`, which only differ in their separator. */
const ReadrDelimitedParams = {
	fileName:   { pos: 0, name: 'file' },
	header:     { pos: 1, name: 'col_names', default: true },
	separator:  { pos: -1, default: ',' },
	quote:      { pos: 8, name: 'quote', default: '"' },
	comment:    { pos: 9, name: 'comment', default: '' },
	skipLines:  { pos: 11, name: 'skip', default: 0 },
	checkNames: { pos: -1, default: false },
	noDupNames: { pos: -1, default: true },
	critical:   [
		{ pos: 3, name: 'col_select' },
		{ pos: 4, name: 'id' },
		{ pos: 10, name: 'trim_ws', default: true },
		{ pos: 12, name: 'n_max', default: Infinity },
		{ pos: 14, name: 'name_repair', default: 'unique' },
		{ pos: 18, name: 'skip_empty_rows', default: true }
	],
	noEmptyNames: true
};

/** Shared parameters of the dplyr `*_join` functions, which only differ in the sides they keep. */
const DplyrJoinParams = {
	dataFrame:      { pos: 0, name: 'x' },
	otherDataFrame: { pos: 1, name: 'y' },
	by:             { pos: 2, name: 'by' },
	joinAll:        { pos: -1, default: false },
	joinLeft:       { pos: -1, default: false },
	joinRight:      { pos: -1, default: false },
	critical:       [{ pos: -1, name: 'keep' }]
};

/**
 * The abstract semantics of the supported concrete data frame functions, access operations, and replacement functions,
 * mapping each supported function to the abstract data frame operations the function is composed of,
 * including information about the type of the returned data frame
 * and the location of all relevant function parameters (see {@link FunctionParameterLocation}).
 */
const DataFrameSemantics = {
	functionCalls: {
		'base::data.frame': applyFunctionCall(mapDataFrameCreate, {
			checkNames: { pos: -1, name: 'check.names', default: true },
			noDupNames: { pos: -1, name: 'check.names', default: true },
			special:    ['row.names', 'check.rows', 'check.names', 'fix.empty.names', 'stringsAsFactors'],
			critical:   [{ pos: -1, name: 'row.names' }]
		}, DataFrameType.DataFrame, true),
		'base::as.data.frame': applyFunctionCall(mapDataFrameConvert, {
			dataFrame: { pos: 0, name: 'x' },
			critical:  []
		}, DataFrameType.DataFrame, true),
		'utils::read.table': applyFunctionCall(mapDataFrameRead, {
			fileName:   { pos: 0, name: 'file' },
			header:     { pos: 1, name: 'header', default: false },
			separator:  { pos: 2, name: 'sep', default: '\\s' },
			quote:      { pos: 3, name: 'quote', default: '"\'' },
			skipLines:  { pos: 12, name: 'skip', default: 0 },
			checkNames: { pos: 13, name: 'check.names', default: true },
			noDupNames: { pos: 13, name: 'check.names', default: true },
			comment:    { pos: 17, name: 'comment.char', default: '#' },
			text:       { pos: 23, name: 'text' },
			critical:   [
				{ pos: 6, name: 'row.names' },
				{ pos: 7, name: 'col.names' },
				{ pos: 11, name: 'nrows', default: -1 },
				{ pos: 15, name: 'strip.white', default: false },
				{ pos: 16, name: 'blank.lines.skip', default: true },
				{ pos: 18, name: 'allow.escapes', default: false },
			]
		}, DataFrameType.DataFrame, true),
		'utils::read.csv': applyFunctionCall(mapDataFrameRead, {
			...ReadTableVariantParams,
			separator: { pos: 2, name: 'sep', default: ',' }
		}, DataFrameType.DataFrame, true),
		'utils::read.csv2': applyFunctionCall(mapDataFrameRead, {
			...ReadTableVariantParams,
			separator: { pos: 2, name: 'sep', default: ';' }
		}, DataFrameType.DataFrame, true),
		'utils::read.delim': applyFunctionCall(mapDataFrameRead, {
			...ReadTableVariantParams,
			separator: { pos: 2, name: 'sep', default: '\\t' }
		}, DataFrameType.DataFrame, true),
		'utils::read.delim2': applyFunctionCall(mapDataFrameRead, {
			...ReadTableVariantParams,
			separator: { pos: 2, name: 'sep', default: '\\t' }
		}, DataFrameType.DataFrame, true),
		'readr::read_table': applyFunctionCall(mapDataFrameRead, {
			fileName:     { pos: 0, name: 'file' },
			header:       { pos: 1, name: 'col_names', default: true },
			separator:    { pos: -1, default: '\\s' },
			quote:        { pos: -1, default: '"' },
			skipLines:    { pos: 5, name: 'skip', default: 0 },
			comment:      { pos: 9, name: 'comment', default: '' },
			checkNames:   { pos: -1, default: false },
			noDupNames:   { pos: -1, default: true },
			critical:     [{ pos: 6, name: 'n_max', default: Infinity }, { pos: 11, name: 'skip_empty_rows', default: true }],
			noEmptyNames: true
		}, DataFrameType.Tibble, true),
		'readr::read_csv': applyFunctionCall(mapDataFrameRead, {
			...ReadrDelimitedParams,
			separator: { pos: -1, default: ',' }
		}, DataFrameType.Tibble, true),
		'readr::read_csv2': applyFunctionCall(mapDataFrameRead, {
			...ReadrDelimitedParams,
			separator: { pos: -1, default: ';' }
		}, DataFrameType.Tibble, true),
		'readr::read_tsv': applyFunctionCall(mapDataFrameRead, {
			...ReadrDelimitedParams,
			separator: { pos: -1, default: '\\t' }
		}, DataFrameType.Tibble, true),
		'readr::read_delim': applyFunctionCall(mapDataFrameRead, {
			fileName:   { pos: 0, name: 'file' },
			separator:  { pos: 1, name: 'delim', default: '\t' },
			quote:      { pos: 2, name: 'quote', default: '"' },
			header:     { pos: 5, name: 'col_names', default: true },
			comment:    { pos: 12, name: 'comment', default: '' },
			skipLines:  { pos: 14, name: 'skip', default: 0 },
			checkNames: { pos: -1, default: false },
			noDupNames: { pos: -1, default: true },
			critical:   [
				{ pos: 3, name: 'escape_backslash', default: false },
				{ pos: 4, name: 'escape_double', default: true },
				{ pos: 7, name: 'col_select' },
				{ pos: 8, name: 'id' },
				{ pos: 13, name: 'trim_ws', default: false },
				{ pos: 15, name: 'n_max', default: Infinity },
				{ pos: 17, name: 'name_repair', default: 'unique' },
				{ pos: 21, name: 'skip_empty_rows', default: true }
			],
			noEmptyNames: true
		}, DataFrameType.Tibble, true),
		'base::cbind': applyFunctionCall(mapDataFrameBind, {
			special: ['deparse.level', 'make.row.names', 'stringsAsFactors', 'factor.exclude'],
			cols:    true
		}, DataFrameType.DataFrame),
		'base::rbind': applyFunctionCall(mapDataFrameBind, {
			special: ['deparse.level', 'make.row.names', 'stringsAsFactors', 'factor.exclude'],
			cols:    false
		}, DataFrameType.DataFrame),
		'utils::head': applyFunctionCall(mapDataFrameHeadTail, {
			dataFrame: { pos: 0, name: 'x' },
			amount:    { pos: 1, name: 'n', default: 6 }
		}, DataFrameType.DataFrame),
		'utils::tail': applyFunctionCall(mapDataFrameHeadTail, {
			dataFrame: { pos: 0, name: 'x' },
			amount:    { pos: 1, name: 'n', default: 6 },
			fromEnd:   true
		}, DataFrameType.DataFrame),
		'base::subset': applyFunctionCall(mapDataFrameSubset, {
			dataFrame: { pos: 0, name: 'x' },
			subset:    { pos: 1, name: 'subset' },
			select:    { pos: 2, name: 'select' },
			drop:      { pos: 3, name: 'drop', default: false }
		}, DataFrameType.DataFrame),
		'dplyr::filter': applyFunctionCall(mapDataFrameFilter, {
			dataFrame: { pos: 0, name: '.data' },
			special:   ['.by', '.preserve']
		}, DataFrameType.DataFrame, true),
		'dplyr::select': applyFunctionCall(mapDataFrameSelect, {
			dataFrame: { pos: 0, name: '.data' },
			special:   []
		}, DataFrameType.DataFrame, true),
		'dplyr::mutate': applyFunctionCall(mapDataFrameMutate, {
			dataFrame:  { pos: 0, name: '.data' },
			special:    ['.by', '.keep', '.before', '.after'],
			critical:   [{ pos: -1, name: '.keep' }],
			checkNames: false,
			noDupNames: false
		}, DataFrameType.DataFrame, true),
		'base::transform': applyFunctionCall(mapDataFrameMutate, {
			dataFrame:  { pos: 0, name: '_data' },
			special:    [],
			checkNames: true,
			noDupNames: true
		}, DataFrameType.DataFrame, true),
		'dplyr::group_by': applyFunctionCall(mapDataFrameGroupBy, {
			dataFrame: { pos: 0, name: '.data' },
			by:        { pos: 1 },
			special:   ['.add', '.drop']
		}, DataFrameType.Tibble, true),
		'dplyr::summarise': applyFunctionCall(mapDataFrameSummarize, {
			dataFrame: { pos: 0, name: '.data' },
			special:   ['.by', '.groups']
		}, DataFrameType.DataFrame, true),
		'dplyr::summarize': applyFunctionCall(mapDataFrameSummarize, {
			dataFrame: { pos: 0, name: '.data' },
			special:   ['.by', '.groups']
		}, DataFrameType.DataFrame, true),
		'dplyr::inner_join': applyFunctionCall(mapDataFrameJoin, { ...DplyrJoinParams }, DataFrameType.DataFrame, true),
		'dplyr::left_join':  applyFunctionCall(mapDataFrameJoin, {
			...DplyrJoinParams,
			joinLeft: { pos: -1, default: true }
		}, DataFrameType.DataFrame, true),
		'dplyr::right_join': applyFunctionCall(mapDataFrameJoin, {
			...DplyrJoinParams,
			joinRight: { pos: -1, default: true },
		}, DataFrameType.DataFrame, true),
		'dplyr::full_join': applyFunctionCall(mapDataFrameJoin, {
			...DplyrJoinParams,
			joinAll: { pos: -1, default: true }
		}, DataFrameType.DataFrame, true),
		'base::merge': applyFunctionCall(mapDataFrameJoin, {
			dataFrame:      { pos: 0, name: 'x' },
			otherDataFrame: { pos: 1, name: 'y' },
			by:             { pos: 2, name: 'by' },
			joinAll:        { pos: 5, name: 'all', default: false },
			joinLeft:       { pos: 6, name: 'all.x', default: false },
			joinRight:      { pos: 7, name: 'all.y', default: false },
			critical:       [{ pos: 3, name: 'by.x' }, { pos: 4, name: 'by.y' }]
		}, DataFrameType.DataFrame, true),
		'dplyr::relocate': applyFunctionCall(mapDataFrameIdentity, {
			dataFrame:         { pos: 0, name: '.data' },
			special:           ['.before', '.after'],
			disallowNamedArgs: true
		}, DataFrameType.DataFrame, true),
		'dplyr::arrange': applyFunctionCall(mapDataFrameIdentity, {
			dataFrame: { pos: 0, name: '.data' },
			special:   ['.by_group', '.locale']
		}, DataFrameType.DataFrame, true),

		/* Other functions that are not explicitly supported but always return data frames */
		'base::as.data.frame.matrix': applyEntryPoint(DataFrameType.DataFrame),  // S3 dispatch of `as.data.frame`
		'stats::anova':               applyEntryPoint(DataFrameType.DataFrame),
		'stats::AIC':                 applyEntryPoint(DataFrameType.DataFrame),
		'stats::BIC':                 applyEntryPoint(DataFrameType.DataFrame),
		'car::Anova':                 applyEntryPoint(DataFrameType.DataFrame),
		'car::Manova':                applyEntryPoint(DataFrameType.DataFrame),
		'dplyr::data_frame':          applyEntryPoint(DataFrameType.DataFrame),
		'dplyr::as_data_frame':       applyEntryPoint(DataFrameType.DataFrame),
		'dplyr::tbl':                 applyEntryPoint(DataFrameType.Tibble),
		'dplyr::as.tbl':              applyEntryPoint(DataFrameType.Tibble),
		'readr::read_fwf':            applyEntryPoint(DataFrameType.Tibble),
		'readr::read_log':            applyEntryPoint(DataFrameType.Tibble),
		'readxl::read_excel':         applyEntryPoint(DataFrameType.Tibble),
		'readxl::read_xls':           applyEntryPoint(DataFrameType.Tibble),
		'readxl::read_xlsx':          applyEntryPoint(DataFrameType.Tibble),
		'tibble::tibble':             applyEntryPoint(DataFrameType.Tibble),
		'tibble::tibble_row':         applyEntryPoint(DataFrameType.Tibble),
		'tibble::as_tibble':          applyEntryPoint(DataFrameType.Tibble),
		'tibble::tribble':            applyEntryPoint(DataFrameType.Tibble),
		'dplyr::tibble':              applyEntryPoint(DataFrameType.Tibble),  // re-export of `tibble::tibble`
		'dplyr::as_tibble':           applyEntryPoint(DataFrameType.Tibble),  // re-export of `tibble::as_tibble`
		'dplyr::tribble':             applyEntryPoint(DataFrameType.Tibble),  // re-export of `tibble::tribble`
		'data.table::data.table':     applyEntryPoint(DataFrameType.DataTable),
		'data.table::as.data.table':  applyEntryPoint(DataFrameType.DataTable),
		'data.table::fread':          applyEntryPoint(DataFrameType.DataTable),

		/* Other transformations that are not explicitly supported but return data frames if an argument is a data frame */
		'stats::na.omit':    applyUnknownCall({ pos: 0, name: 'object' }, DataFrameType.DataFrame),
		'base::unique':      applyUnknownCall({ pos: 0, name: 'x' }, DataFrameType.DataFrame),
		'base::droplevels':  applyUnknownCall({ pos: 0, name: 'x' }, DataFrameType.DataFrame),
		'stats::aggregate':  applyUnknownCall({ pos: 0, name: 'x' }, DataFrameType.DataFrame),
		'base::with':        applyUnknownCall({ pos: 0, name: 'data' }, DataFrameType.DataFrame),
		'base::within':      applyUnknownCall({ pos: 0, name: 'data' }, DataFrameType.DataFrame),
		'stats::reshape':    applyUnknownCall({ pos: 0, name: 'data' }, DataFrameType.DataFrame),
		'reshape2::melt':    applyUnknownCall({ pos: 0, name: 'data' }, DataFrameType.DataFrame),
		'data.table::melt':  applyUnknownCall({ pos: 0, name: 'data' }, DataFrameType.DataTable),
		'data.table::dcast': applyUnknownCall({ pos: 0, name: 'data' }, DataFrameType.DataTable),

		'tidyr::drop_na':                 applyUnknownCall({ pos: 0, name: 'data' }, DataFrameType.DataFrame),
		'tidyr::replace_na':              applyUnknownCall({ pos: 0, name: 'data' }, DataFrameType.DataFrame),
		'tidyr::pivot_longer':            applyUnknownCall({ pos: 0, name: 'data' }, DataFrameType.DataFrame),
		'tidyr::pivot_wider':             applyUnknownCall({ pos: 0, name: 'data' }, DataFrameType.DataFrame),
		'tidyr::separate':                applyUnknownCall({ pos: 0, name: 'data' }, DataFrameType.DataFrame),
		'tidyr::separate_wider_position': applyUnknownCall({ pos: 0, name: 'data' }, DataFrameType.DataFrame),
		'tidyr::separate_wider_delim':    applyUnknownCall({ pos: 0, name: 'data' }, DataFrameType.DataFrame),
		'tidyr::unite':                   applyUnknownCall({ pos: 0, name: 'data' }, DataFrameType.DataFrame),

		'dplyr::transmute':        applyUnknownCall({ pos: 0, name: '.data' }, DataFrameType.DataFrame, true),
		'dplyr::distinct':         applyUnknownCall({ pos: 0, name: '.data' }, DataFrameType.DataFrame, true),
		'dplyr::distinct_prepare': applyUnknownCall({ pos: 0, name: '.data' }, DataFrameType.DataFrame, true),
		'dplyr::group_by_prepare': applyUnknownCall({ pos: 0, name: '.data' }, DataFrameType.DataFrame, true),
		'dplyr::rename':           applyUnknownCall({ pos: 0, name: '.data' }, DataFrameType.DataFrame, true),
		'dplyr::rename_with':      applyUnknownCall({ pos: 0, name: '.data' }, DataFrameType.DataFrame, true),
		'dplyr::reframe':          applyUnknownCall({ pos: 0, name: '.data' }, DataFrameType.DataFrame, true),
		'dplyr::slice':            applyUnknownCall({ pos: 0, name: '.data' }, DataFrameType.DataFrame, true),
		'dplyr::slice_head':       applyUnknownCall({ pos: 0, name: '.data' }, DataFrameType.DataFrame, true),
		'dplyr::slice_tail':       applyUnknownCall({ pos: 0, name: '.data' }, DataFrameType.DataFrame, true),
		'dplyr::slice_min':        applyUnknownCall({ pos: 0, name: '.data' }, DataFrameType.DataFrame, true),
		'dplyr::slice_max':        applyUnknownCall({ pos: 0, name: '.data' }, DataFrameType.DataFrame, true),
		'dplyr::slice_sample':     applyUnknownCall({ pos: 0, name: '.data' }, DataFrameType.DataFrame, true),

		'dplyr::filter_if':     applyUnknownCall({ pos: 0, name: '.tbl' }, DataFrameType.Tibble, true),
		'dplyr::filter_at':     applyUnknownCall({ pos: 0, name: '.tbl' }, DataFrameType.Tibble, true),
		'dplyr::filter_all':    applyUnknownCall({ pos: 0, name: '.tbl' }, DataFrameType.Tibble, true),
		'dplyr::select_if':     applyUnknownCall({ pos: 0, name: '.tbl' }, DataFrameType.Tibble, true),
		'dplyr::select_at':     applyUnknownCall({ pos: 0, name: '.tbl' }, DataFrameType.Tibble, true),
		'dplyr::select_all':    applyUnknownCall({ pos: 0, name: '.tbl' }, DataFrameType.Tibble, true),
		'dplyr::mutate_if':     applyUnknownCall({ pos: 0, name: '.tbl' }, DataFrameType.Tibble, true),
		'dplyr::mutate_at':     applyUnknownCall({ pos: 0, name: '.tbl' }, DataFrameType.Tibble, true),
		'dplyr::mutate_all':    applyUnknownCall({ pos: 0, name: '.tbl' }, DataFrameType.Tibble, true),
		'dplyr::transmute_if':  applyUnknownCall({ pos: 0, name: '.tbl' }, DataFrameType.Tibble, true),
		'dplyr::transmute_at':  applyUnknownCall({ pos: 0, name: '.tbl' }, DataFrameType.Tibble, true),
		'dplyr::transmute_all': applyUnknownCall({ pos: 0, name: '.tbl' }, DataFrameType.Tibble, true),
		'dplyr::distinct_if':   applyUnknownCall({ pos: 0, name: '.tbl' }, DataFrameType.Tibble, true),
		'dplyr::distinct_at':   applyUnknownCall({ pos: 0, name: '.tbl' }, DataFrameType.Tibble, true),
		'dplyr::distinct_all':  applyUnknownCall({ pos: 0, name: '.tbl' }, DataFrameType.Tibble, true),
		'dplyr::group_by_if':   applyUnknownCall({ pos: 0, name: '.tbl' }, DataFrameType.Tibble, true),
		'dplyr::group_by_at':   applyUnknownCall({ pos: 0, name: '.tbl' }, DataFrameType.Tibble, true),
		'dplyr::group_by_all':  applyUnknownCall({ pos: 0, name: '.tbl' }, DataFrameType.Tibble, true),
		'dplyr::summarize_if':  applyUnknownCall({ pos: 0, name: '.tbl' }, DataFrameType.Tibble, true),
		'dplyr::summarise_if':  applyUnknownCall({ pos: 0, name: '.tbl' }, DataFrameType.Tibble, true),
		'dplyr::summarize_at':  applyUnknownCall({ pos: 0, name: '.tbl' }, DataFrameType.Tibble, true),
		'dplyr::summarise_at':  applyUnknownCall({ pos: 0, name: '.tbl' }, DataFrameType.Tibble, true),
		'dplyr::summarize_all': applyUnknownCall({ pos: 0, name: '.tbl' }, DataFrameType.Tibble, true),
		'dplyr::summarise_all': applyUnknownCall({ pos: 0, name: '.tbl' }, DataFrameType.Tibble, true),
		'dplyr::arrange_if':    applyUnknownCall({ pos: 0, name: '.tbl' }, DataFrameType.Tibble, true),
		'dplyr::arrange_at':    applyUnknownCall({ pos: 0, name: '.tbl' }, DataFrameType.Tibble, true),
		'dplyr::arrange_all':   applyUnknownCall({ pos: 0, name: '.tbl' }, DataFrameType.Tibble, true),
		'dplyr::rename_if':     applyUnknownCall({ pos: 0, name: '.tbl' }, DataFrameType.Tibble, true),
		'dplyr::rename_at':     applyUnknownCall({ pos: 0, name: '.tbl' }, DataFrameType.Tibble, true),
		'dplyr::rename_all':    applyUnknownCall({ pos: 0, name: '.tbl' }, DataFrameType.Tibble, true),

		'dplyr::semi_join':   applyUnknownCall({ pos: 0, name: 'x' }, DataFrameType.DataFrame, true),
		'dplyr::anti_join':   applyUnknownCall({ pos: 0, name: 'x' }, DataFrameType.DataFrame, true),
		'dplyr::nest_join':   applyUnknownCall({ pos: 0, name: 'x' }, DataFrameType.DataFrame, true),
		'dplyr::cross_join':  applyUnknownCall({ pos: 0, name: 'x' }, DataFrameType.DataFrame, true),
		'dplyr::ungroup':     applyUnknownCall({ pos: 0, name: 'x' }, DataFrameType.DataFrame, true),
		'dplyr::count':       applyUnknownCall({ pos: 0, name: 'x' }, DataFrameType.DataFrame, true),
		'dplyr::tally':       applyUnknownCall({ pos: 0, name: 'x' }, DataFrameType.DataFrame, true),
		'dplyr::add_count':   applyUnknownCall({ pos: 0, name: 'x' }, DataFrameType.DataFrame, true),
		'dplyr::add_tally':   applyUnknownCall({ pos: 0, name: 'x' }, DataFrameType.DataFrame, true),
		'dplyr::rows_insert': applyUnknownCall({ pos: 0, name: 'x' }, DataFrameType.DataFrame, true),
		'dplyr::rows_append': applyUnknownCall({ pos: 0, name: 'x' }, DataFrameType.DataFrame, true),
		'dplyr::rows_update': applyUnknownCall({ pos: 0, name: 'x' }, DataFrameType.DataFrame, true),
		'dplyr::rows_patch':  applyUnknownCall({ pos: 0, name: 'x' }, DataFrameType.DataFrame, true),
		'dplyr::rows_upsert': applyUnknownCall({ pos: 0, name: 'x' }, DataFrameType.DataFrame, true),
		'dplyr::rows_delete': applyUnknownCall({ pos: 0, name: 'x' }, DataFrameType.DataFrame, true),

		'dplyr::bind_cols': applyUnknownCall(undefined, DataFrameType.DataFrame, true),
		'dplyr::bind_rows': applyUnknownCall(undefined, DataFrameType.DataFrame, true),

		'tibble::add_column': applyUnknownCall({ pos: 0, name: '.data' }, DataFrameType.Tibble, true),
		'tibble::add_row':    applyUnknownCall({ pos: 0, name: '.data' }, DataFrameType.Tibble, true),
		'tibble::add_case':   applyUnknownCall({ pos: 0, name: '.data' }, DataFrameType.Tibble, true),
		'dplyr::add_row':     applyUnknownCall({ pos: 0, name: '.data' }, DataFrameType.Tibble, true),  // re-export of `tibble::add_row`

		/* Other functions that are not explicitly supported but modify their data frame argument in place */
		'stats::setNames': applyUnknownCall({ pos: 0, name: 'object' }, DataFrameType.DataFrame, false, ConstraintType.OperandModification),
		'base::unname':    applyUnknownCall({ pos: 0, name: 'obj' }, DataFrameType.DataFrame, false, ConstraintType.OperandModification)
	},
	accessCalls: {
		'base::$':  applyAccessCall(mapDataFrameAccess),
		'base::[':  applyAccessCall(mapDataFrameAccess),
		'base::[[': applyAccessCall(mapDataFrameAccess)
	},
	replacementCall: {
		'base::$<-':        applyReplacementCall(mapDataFrameAccessAssignment),
		'base::[<-':        applyReplacementCall(mapDataFrameAccessAssignment),
		'base::[[<-':       applyReplacementCall(mapDataFrameAccessAssignment),
		'base::names<-':    applyReplacementCall(mapDataFrameColNamesAssignment),
		'base::colnames<-': applyReplacementCall(mapDataFrameColNamesAssignment),
		'base::rownames<-': applyReplacementCall(mapDataFrameRowNamesAssignment),
		'base::dimnames<-': applyReplacementCall(mapDataFrameDimNamesAssignment)
	},
	conditionSemantics: {}
} satisfies DataFrameSemanticsDefinition;

/** the functions the shape inference knows to return a data frame, qualified as `pkg::name`, like `utils::read.csv` */
export const DataFrameFunctions: ReadonlySet<string> = new Set(Object.keys(DataFrameSemantics.functionCalls));

/** The options of the abstract semantics of the data frame shape inference (see {@link DataFrameShapeSemantics}). */
export interface DataFrameShapeSemanticsOptions {
	/** Whether the abstract data frame operations the expressions are mapped to should be stored (defaults to `true`) */
	readonly trackOperations?: boolean;
}

/**
 * The abstract semantics of the data frame shape inference, applying the abstract semantics defined for the supported
 * data frame functions, access operations, and replacement functions (see {@link DataFrameSemantics}).
 *
 * Besides the defined semantics, all other replacement functions applied to a data frame are over-approximated
 * by mapping the modified data frame operand to the `unknown` abstract operation.
 *
 * The semantics store the abstract data frame operations the expressions of the analyzed program are mapped to,
 * which can be retrieved with {@link getAbstractOperations} after the analysis was performed.
 */
export class DataFrameShapeSemantics extends ValueSemantics<DataFrameStateDomain> {
	/** The map storing the abstract data frame operations the expressions of the analyzed program are mapped to */
	private readonly operations?: DataFrameOperationMap;

	/**
	 * Creates the abstract semantics of the data frame shape inference.
	 * @param options - The options of the semantics, i.e. whether the mapped abstract operations should be stored
	 */
	constructor({ trackOperations = true }: DataFrameShapeSemanticsOptions = {}) {
		const operations = trackOperations ? new Map<NodeId, readonly DataFrameOperation[]>() : undefined;
		super(createDataFrameSemantics(operations));
		this.operations = operations;
	}

	/**
	 * Gets the mapped abstract data frame operations for an AST node (this only includes direct function calls, replacement calls, or access operations).
	 * This requires that the abstract interpretation visitor applying the semantics has been completed, or at least started.
	 * @param id - The ID of the node to get the mapped abstract operations for
	 * @returns  The mapped abstract data frame operations for the node, or `undefined` if no abstract operation was mapped for the node or storing mapped abstract operations is disabled via the options.
	 */
	public getAbstractOperations(id: NodeId | undefined): Readonly<DataFrameOperations> {
		return id !== undefined ? this.operations?.get(id) : undefined;
	}

	/**
	 * A symbol without a definition in the program that names a data set R finds as lazy data, such as `penguins`
	 * (from `datasets`), `starwars` once `dplyr` is loaded, or `dplyr::starwars`, has the shape of that data set.
	 */
	public handleVariableUse(state: DataFrameStateDomain, vertex: DataflowGraphVertexUse, ctx: AbsintContext<DataFrameStateDomain>): void {
		const node = ctx.getAstNode(vertex.id);

		if(!RSymbol.is(node) || node.info.role === RoleInParent.FunctionCallName || Dataflow.origin(ctx.dfg, vertex.id)?.some(origin => origin.type === OriginType.ReadVariableOrigin)) {
			return;
		}
		const loaded = loadedPackages(ctx);
		const shape = datasetShape(Identifier.getName(node.content), Identifier.getNamespace(node.content), pkg => loaded.has(String(pkg)) || ctx.context.deps.getDependency(pkg) !== undefined);

		if(shape !== undefined) {
			/* the table keeps at most the first columns of a very wide data set, which then are not all its names */
			const colnames = shape.columns.length < MaxDatasetColumns ? [...shape.columns] : undefined;
			applyDataFrameExpression(state, node, [{ operation: 'read', operand: undefined, source: `${shape.pkg}::${shape.name}`, colnames, rows: shape.rows }], ctx, this.operations);
		}
	}

	/**
	 * Applies the abstract semantics defined for the called replacement function, or over-approximates
	 * the modified data frame operand of any other replacement function by the `unknown` abstract operation.
	 */
	public override handleReplacementCall(state: DataFrameStateDomain, vertex: DataflowGraphVertexFunctionCall, ctx: AbsintContext<DataFrameStateDomain>, target: NodeId, source: NodeId): void {
		if(this.getSemantics('replacementCall', vertex, ctx) !== undefined) {
			super.handleReplacementCall(state, vertex, ctx, target, source);
		} else {
			applyUnknownAssignment(state, vertex, ctx, this.operations);
		}
	}
}

/** the packages the program names in a `library` call or the like, per dataflow graph */
const loadedOf = new WeakMap<object, ReadonlySet<string>>();

/** The packages the program loads by name, whose data sets R then finds as well (whether or not flowR knows anything else of them). */
function loadedPackages(ctx: AbsintContext<DataFrameStateDomain>): ReadonlySet<string> {
	let loaded = loadedOf.get(ctx.dfg);
	if(loaded === undefined) {
		const names = new Set<string>();
		for(const [, vertex] of ctx.dfg.vertices(true)) {
			if(DfgVertex.isFunctionCall(vertex) && DfgVertex.hasOrigin(vertex, BuiltInProcName.Library)) {
				for(const arg of vertex.args) {
					const value = arg === EmptyArgument ? undefined : ctx.getAstNode(arg.nodeId);
					const named = RArgument.is(value) ? value.value : value;
					if(RSymbol.is(named)) {
						names.add(String(Identifier.getName(named.content)));
					} else if(RString.is(named)) {
						names.add(named.content.str);
					}
				}
			}
		}
		loaded = names;
		loadedOf.set(ctx.dfg, loaded);
	}
	return loaded;
}

/**
 * Creates the declarative definition of the abstract semantics of the data frame domain (see {@link DataFrameSemantics}).
 * @param operations - An optional map to store the abstract data frame operations the expressions are mapped to
 * @returns          The definition of the abstract semantics of the data frame domain
 */
function createDataFrameSemantics(operations?: DataFrameOperationMap): SemanticsDefinition<DataFrameStateDomain> {
	return {
		functionCalls:      Record.mapProps(DataFrameSemantics.functionCalls, semantics => semantics(operations)),
		accessCalls:        Record.mapProps(DataFrameSemantics.accessCalls, semantics => semantics(operations)),
		replacementCall:    Record.mapProps(DataFrameSemantics.replacementCall, semantics => semantics(operations)),
		conditionSemantics: Record.mapProps(DataFrameSemantics.conditionSemantics, (semantics: DataFrameCallSemantics<'handleConditionBranch'>) => semantics(operations))
	};
}

/**
 * Creates the abstract semantics of a data frame function, by mapping calls of the function to abstract data frame operations and applying their semantics.
 * @param mapper                 - The mapper function mapping the arguments of the function call to abstract data frame operations
 * @param params                 - The expected location of all relevant function parameters, including all `critical` parameters whose presence makes the call unsupported
 * @param returnType             - The type of the data frame returned by the function
 * @param alwaysReturnsDataFrame - Whether the function always returns a data frame, so that unsuccessful mappings are over-approximated by the `unknown` operation
 * @returns                      The function call semantics applying the abstract data frame operations of the function
 */
function applyFunctionCall<Params extends object, Mapper extends DataFrameFunctionMapping<Params>>(
	mapper: Mapper,
	params: Params & { critical?: FunctionParameterLocation<unknown>[] },
	returnType: DataFrameType,
	alwaysReturnsDataFrame?: boolean
): DataFrameCallSemantics<'handleFunctionCall'> {
	return operations => (state, vertex, ctx) => {
		const resolveInfo = getResolveInfo(ctx);
		const node = ctx.getAstNode(vertex.id);

		if(!RFunctionCall.isNamed(node)) {
			return;
		}
		let result: DataFrameOperations;
		const args = matchedArguments(getFunctionArguments(node, ctx.dfg), params, resolveInfo);

		if(hasCriticalArgument(args, params.critical, resolveInfo)) {
			result = [{ operation: 'unknown', operand: undefined }];
		} else {
			result = mapper(args, params, ctx, resolveInfo) ?? (alwaysReturnsDataFrame ? [{ operation: 'unknown', operand: undefined }] : undefined);
		}
		applyDataFrameExpression(state, node, result, ctx, operations);
	};
}

/**
 * Creates the abstract semantics of a data frame function that is not explicitly supported but always returns a data frame, such as `tibble(id = 1:5)`.
 * @param returnType - The type of the data frame returned by the function
 * @returns          The function call semantics over-approximating the result of the function by the `unknown` operation
 */
function applyEntryPoint(returnType: DataFrameType): DataFrameCallSemantics<'handleFunctionCall'> {
	return applyFunctionCall(() => [{ operation: 'unknown', operand: undefined }], {}, returnType);
}

/**
 * Creates the abstract semantics of a data frame function that is not explicitly supported but returns or modifies a data frame, such as `na.omit(df)`.
 * @param dataFrame              - The expected location of the data frame parameter (if `undefined`, the first argument that is a data frame is used)
 * @param returnType             - The type of the data frame returned by the function
 * @param alwaysReturnsDataFrame - Whether the function always returns a data frame, so that unsuccessful mappings are over-approximated by the `unknown` operation
 * @param constraintType         - The optional constraint type to overwrite the default type of the `unknown` operation (e.g. for functions modifying their operand in place)
 * @returns                      The function call semantics over-approximating the result of the function by the `unknown` operation
 */
function applyUnknownCall(
	dataFrame: FunctionParameterLocation | undefined,
	returnType: DataFrameType,
	alwaysReturnsDataFrame?: boolean,
	constraintType?: Exclude<ConstraintType, ConstraintType.OperandPrecondition>
): DataFrameCallSemantics<'handleFunctionCall'> {
	return applyFunctionCall(mapDataFrameUnknown, { dataFrame, constraintType }, returnType, alwaysReturnsDataFrame);
}

/**
 * Creates the abstract semantics of a data frame access operation, by mapping the access to abstract data frame operations and applying their semantics.
 * @param mapper - The mapper function mapping the access operation to abstract data frame operations
 * @returns      The access call semantics applying the abstract data frame operations of the access operation
 */
function applyAccessCall(mapper: DataFrameAccessMapping): DataFrameCallSemantics<'handleAccessCall'> {
	return operations => (state, vertex, ctx) => {
		const node = ctx.getAstNode(vertex.id);

		if(!RAccess.is(node)) {
			return;
		}
		applyDataFrameExpression(state, node, mapper(node, ctx, getResolveInfo(ctx)), ctx, operations);
	};
}

/**
 * Creates the abstract semantics of a data frame replacement function, by mapping the replacement call to abstract data frame operations and applying their semantics.
 * @param mapper - The mapper function mapping the replacement call to abstract data frame operations
 * @returns      The replacement call semantics applying the abstract data frame operations of the replacement function
 */
function applyReplacementCall(mapper: DataFrameReplacementMapping): DataFrameCallSemantics<'handleReplacementCall'> {
	return operations => (state, vertex, ctx, target, source) => {
		const node = ctx.getAstNode(vertex.id);
		const expression = ctx.getAstNode(source);

		if(node === undefined || ctx.getAstNode(target) === undefined || expression === undefined) {
			return;
		}
		applyDataFrameExpression(state, node, mapper(node, expression, ctx, getResolveInfo(ctx)), ctx, operations);
	};
}

/**
 * Applies the abstract semantics of a replacement function that is not explicitly supported, such as `levels(df) <- c("A", "B")`,
 * by over-approximating the modified data frame operand with the `unknown` abstract operation.
 * @param state      - The abstract state to apply the semantics to
 * @param vertex     - The dataflow graph vertex of the replacement call
 * @param ctx        - The context of the abstract interpretation analysis
 * @param operations - An optional map to store the mapped abstract data frame operations in
 */
function applyUnknownAssignment(state: DataFrameStateDomain, vertex: DataflowGraphVertexFunctionCall, ctx: AbsintContext<DataFrameStateDomain>, operations?: DataFrameOperationMap): void {
	const node = ctx.getAstNode(vertex.id);
	const operand = node !== undefined ? getReplacementOperand(node, ctx) : undefined;

	if(node === undefined || operand === undefined) {
		return;
	}
	applyDataFrameExpression(state, node, [{
		operation: 'unknown',
		operand:   operand.value.info.id,
		type:      ConstraintType.OperandModification
	}], ctx, operations);
}

/** Creates the resolve information for resolving the arguments of a data frame function call. */
function getResolveInfo(ctx: AbsintContext<DataFrameStateDomain>): ResolveInfo {
	return { graph: ctx.dfg, idMap: ctx.ast.idMap, full: true, resolve: VariableResolve.Alias, ctx: ctx.context };
}

/**
 * Applies the semantics of abstract data frame operations to an abstract state,
 * by storing the inferred abstract value either at the modified operand or at the result of the expression, depending on the {@link ConstraintType} of the operation.
 * @param state         - The abstract state to apply the semantics to
 * @param node          - The R node of the expression the abstract operations were mapped from
 * @param operations    - The abstract data frame operations to apply
 * @param ctx           - The context of the abstract interpretation analysis
 * @param operationsMap - An optional map to store the mapped abstract data frame operations in
 */
function applyDataFrameExpression(state: DataFrameStateDomain, node: RNode<ParentInformation>, operations: DataFrameOperations, ctx: AbsintContext<DataFrameStateDomain>, operationsMap?: DataFrameOperationMap): void {
	if(operations === undefined) {
		return;
	}
	operationsMap?.set(node.info.id, operations);
	const maxColNames = ctx.context.config.abstractInterpretation.dataFrame.maxColNames;
	let value = DataFrameDomain.top(maxColNames);

	for(const { operation, operand, type, options, ...args } of operations) {
		const operandValue = operand !== undefined ? ctx.getAbstractValue(operand, state) : value;
		value = applyDataFrameSemantics(operation, operandValue ?? DataFrameDomain.top(maxColNames), args, options);
		const constraintType = type ?? getConstraintType(operation);

		if(operand !== undefined && constraintType === ConstraintType.OperandModification) {
			state.set(operand, value);

			for(const origin of ctx.getVariableOrigins(operand)) {
				state.set(origin, value);
			}
		} else if(constraintType === ConstraintType.ResultPostcondition) {
			state.set(node.info.id, value);
		}
	}
}

/** Maps a data frame creation function, such as `data.frame(id = 1:5, name = c("A", "B"))`, to abstract data frame operations. */
function mapDataFrameCreate(
	args: readonly PotentiallyEmptyRArgument<ParentInformation>[],
	params: {
		checkNames: FunctionParameterLocation<boolean>,
		noDupNames: FunctionParameterLocation<boolean>,
		special:    string[]
	},
	ctx: AbsintContext<DataFrameStateDomain>,
	info: ResolveInfo
): DataFrameOperations {
	const checkNames = getArgumentValue(args, params.checkNames, info);
	const noDupNames = getArgumentValue(args, params.noDupNames, info);
	args = getEffectiveArgs(args, params.special);

	const argNames = args.map(arg => Resolve.argument.toName(arg, info));
	const argLengths = args.map(arg => Resolve.argument.vectorLength(arg, info));
	const allVectors = argLengths.every(isNotUndefined);
	const rows = allVectors ? argLengths.reduce((max, length) => Math.max(max, length), 0) : undefined;
	let colnames: (string | undefined)[] | undefined = argNames;

	// over-approximate the column names if arguments are present but cannot be resolved to values
	if(!allVectors || typeof checkNames !== 'boolean' || typeof noDupNames !== 'boolean') {
		colnames = undefined;
	} else if(rows === 0) {
		colnames = [];
	} else {
		colnames = filterValidNames(colnames, checkNames, noDupNames);
	}
	return [{ operation: 'create', operand: undefined, colnames, rows }];
}

/** Maps a data frame conversion function, such as `as.data.frame(x)`, to abstract data frame operations. */
function mapDataFrameConvert(
	args: readonly PotentiallyEmptyRArgument<ParentInformation>[],
	params: { dataFrame: FunctionParameterLocation },
	ctx: AbsintContext<DataFrameStateDomain>,
	info: ResolveInfo
): DataFrameOperations {
	const dataFrame = getFunctionArgument(args, params.dataFrame, info);

	if(RArgument.isEmpty(dataFrame) || !RArgument.isWithValue(dataFrame)) {
		return [{ operation: 'unknown', operand: undefined }];
	}
	return [{ operation: 'identity', operand: dataFrame.value.info.id }];
}

/**
 * Maps a data frame read function, such as `read.csv("file.csv")`, to abstract data frame operations.
 * If reading external files is enabled in the configuration, the content of the read file or text is parsed to infer the column names and the number of rows.
 */
function mapDataFrameRead(
	args: readonly PotentiallyEmptyRArgument<ParentInformation>[],
	params: {
		fileName:      FunctionParameterLocation,
		text?:         FunctionParameterLocation,
		header:        FunctionParameterLocation<boolean>,
		separator:     FunctionParameterLocation<string>,
		quote:         FunctionParameterLocation<string>,
		comment:       FunctionParameterLocation<string>,
		skipLines:     FunctionParameterLocation<number>,
		checkNames:    FunctionParameterLocation<boolean>,
		noDupNames:    FunctionParameterLocation<boolean>,
		noEmptyNames?: boolean
	},
	ctx: AbsintContext<DataFrameStateDomain>,
	info: ResolveInfo
): DataFrameOperations {
	const fileNameArg = getFunctionArgument(args, params.fileName, info);
	const textArg = params.text ? getFunctionArgument(args, params.text, info) : undefined;
	const { source, request } = getRequestFromRead(fileNameArg, textArg, params, info);

	const header = getArgumentValue(args, params.header, info);
	const separator = getArgumentValue(args, params.separator, info);
	const quote = getArgumentValue(args, params.quote, info);
	const comment = getArgumentValue(args, params.comment, info);
	const skipLines = getArgumentValue(args, params.skipLines, info);
	const checkNames = getArgumentValue(args, params.checkNames, info);
	const noDupNames = getArgumentValue(args, params.noDupNames, info);

	const validArguments = typeof header === 'boolean' && typeof separator === 'string' && typeof quote === 'string' && typeof comment === 'string' &&
		typeof skipLines === 'number' && typeof checkNames === 'boolean' && typeof noDupNames === 'boolean';

	if(request === undefined || !info.ctx.config.abstractInterpretation.dataFrame.readLoadedData.readExternalFiles || !validArguments) {
		return [{ operation: 'read', operand: undefined, source, colnames: undefined, rows: undefined }];
	}
	const LineCommentRegex = new RegExp(`\\s*[${escapeRegExp(comment, true)}].*`);
	let firstLine = undefined as (string | undefined)[] | undefined;
	let firstLineNumber = 0;
	let rowCount = 0;

	const parseLine = (line: Buffer | string, lineNumber: number) => {
		const text = comment ? line.toString().replace(LineCommentRegex, '') : line.toString();

		if(text.length > 0 && lineNumber >= (skipLines ?? 0)) {
			if(firstLine === undefined) {
				firstLine = getEntriesFromCsvLine(text, separator, quote, comment);
				firstLineNumber = lineNumber;
			}
			if(!header || lineNumber > firstLineNumber) {
				rowCount++;
			}
		}
	};
	const allLines = parseRequestContent(request, parseLine, info.ctx.config.abstractInterpretation.dataFrame.readLoadedData.maxReadLines);
	let colnames: (string | undefined)[] | undefined;

	if(header) {
		colnames = filterValidNames(firstLine, checkNames, noDupNames, params.noEmptyNames);
	} else if(firstLine !== undefined) {
		colnames = Array(firstLine.length).fill(undefined);
	}
	return [{ operation: 'read', operand: undefined, source, colnames, rows: allLines ? rowCount : [rowCount, Infinity] }];
}

/** Maps a function adding columns or rows to a data frame, such as `cbind(df, id = 1:5)` or `rbind(df, c(1, "A"))`, to abstract data frame operations. */
function mapDataFrameBind(
	args: readonly PotentiallyEmptyRArgument<ParentInformation>[],
	params: { special: string[], cols: boolean },
	ctx: AbsintContext<DataFrameStateDomain>,
	info: ResolveInfo
): DataFrameOperations {
	args = getEffectiveArgs(args, params.special);
	const dataFrame = args.find(arg => isDataFrameArgument(arg, ctx));

	if(dataFrame === undefined) {
		return;
	} else if(args.length === 1) {
		return [{ operation: 'identity', operand: dataFrame.value.info.id }];
	}
	const result: DataFrameOperations = [];
	let operand: RNode<ParentInformation> | undefined = dataFrame.value;
	let added: (string | undefined)[] | undefined = [];

	for(const arg of args) {
		if(arg !== dataFrame && RArgument.isNotEmpty(arg)) {
			const otherDataFrame = ctx.getAbstractValue(arg.value);

			if(otherDataFrame !== undefined) {
				result.push({ operation: params.cols ? 'concatCols' : 'concatRows', operand: operand?.info.id, other: otherDataFrame });
				operand = undefined;
			// added columns/rows are top if argument cannot be resolved to constant (vector-like) value
			} else if(Resolve.argument.value(arg, info) !== undefined) {
				added?.push(params.cols ? Resolve.argument.toName(arg, info) : undefined);
			} else {
				added = undefined;
			}
		}
	}
	if(added === undefined || added.length > 0) {
		result.push(params.cols
			? { operation: 'addCols', operand: operand?.info.id, colnames: added }
			: { operation: 'addRows', operand: operand?.info.id, rows: added?.length });
	}
	return result;
}

/** Maps a function returning the first or last rows of a data frame, such as `head(df, 3)` or `tail(df, 3)`, to abstract data frame operations. */
function mapDataFrameHeadTail(
	args: readonly PotentiallyEmptyRArgument<ParentInformation>[],
	params: { dataFrame: FunctionParameterLocation, amount: FunctionParameterLocation<number>, fromEnd?: boolean },
	ctx: AbsintContext<DataFrameStateDomain>,
	info: ResolveInfo
): DataFrameOperations {
	const dataFrame = getFunctionArgument(args, params.dataFrame, info);

	if(!isDataFrameArgument(dataFrame, ctx)) {
		return;
	}
	const result: DataFrameOperations = [];
	const amount = getArgumentValue(args, params.amount, info);
	let rows: number | undefined = undefined;
	let cols: number | undefined = undefined;

	if(typeof amount === 'number') {
		rows = amount;
	} else if(Array.isArray(amount) && amount.length <= 2 && amount.every(value => typeof value === 'number')) {
		rows = amount[0];
		cols = amount[1];
	}
	const amountOfRows = rows !== undefined ? wholeAmount(rows, params.fromEnd) : undefined;
	if(rows !== undefined && rows < 0) {
		result.push({ operation: 'removeRows', operand: dataFrame.value.info.id, rows: amountOfRows });
	} else {
		/* `head`/`tail` take what the frame has, so asking for more than it holds is not asking for `NA` rows */
		result.push({ operation: 'subsetRows', operand: dataFrame.value.info.id, rows: amountOfRows, options: { atMost: true } });
	}

	if(cols !== undefined) {
		result.push({
			operation: cols >= 0 ? 'subsetCols' : 'removeCols',
			operand:   undefined,
			colnames:  unnamedColumns(wholeAmount(cols, params.fromEnd))
		});
	}
	return result;
}

/**
 * How many entries `head`/`tail` keep or drop for a fractional count. R rounds differently on each side: `head`
 * takes the floor of what it keeps and the ceiling of what it drops, while `tail` rounds either way (`fromEnd`).
 */
function wholeAmount(amount: number, fromEnd?: boolean): number {
	const size = Math.abs(amount);
	if(fromEnd) {
		return amount < 0 ? Math.floor(size) : Math.round(size);
	}
	return amount < 0 ? Math.ceil(size) : Math.floor(size);
}

/**
 * The most columns an answer names one by one. A count comes out of the analyzed source, so it may say anything
 * at all -- `head(df, c(2, 2e9))` asks for two billion -- and no answer is worth the memory of writing that out.
 */
const MaxNamedColumns = 4096;

/**
 * The `count` columns an operation names without knowing what they are called, or `undefined` when there are more
 * of them than {@link MaxNamedColumns}, which widens the answer instead of allocating for it.
 */
function unnamedColumns(count: number): undefined[] | undefined {
	return Number.isSafeInteger(count) && count >= 0 && count <= MaxNamedColumns ? Array(count).fill(undefined) : undefined;
}

/** Maps a function subsetting the rows and columns of a data frame, such as `subset(df, id > 1, select = c(id, name))`, to abstract data frame operations. */
function mapDataFrameSubset(
	args: readonly PotentiallyEmptyRArgument<ParentInformation>[],
	params: {
		dataFrame: FunctionParameterLocation,
		subset:    FunctionParameterLocation,
		select:    FunctionParameterLocation,
		drop:      FunctionParameterLocation<boolean>
	},
	ctx: AbsintContext<DataFrameStateDomain>,
	info: ResolveInfo
): DataFrameOperations {
	const dataFrame = getFunctionArgument(args, params.dataFrame, info);

	if(!isDataFrameArgument(dataFrame, ctx)) {
		return;
	} else if(args.length === 1) {
		return [{ operation: 'identity', operand: dataFrame.value.info.id }];
	}
	const result: DataFrameOperations = [];
	let operand: RNode<ParentInformation> | undefined = dataFrame.value;

	const filterArg = getFunctionArgument(args, params.subset, info);
	const filterValue = Resolve.argument.value(filterArg, info);
	const selectArg = getFunctionArgument(args, params.select, info);
	const dropArg = getFunctionArgument(args, params.drop, info);

	const condition = typeof filterValue === 'boolean' ? filterValue : undefined;
	const filterNames = getUnresolvedSymbolsInExpression(filterArg, info.graph);
	const { selectedCols, unselectedCols } = getSelectedColumns([selectArg], info);
	const accessedCols = [...filterNames, ...selectedCols ?? [], ...unselectedCols ?? []];

	const mixedAccess = accessedCols.some(isColName) && accessedCols.some(isIndex);
	const duplicateCols = accessedCols.some((col, index, list) => col !== undefined && list.indexOf(col) !== index);

	if(accessedCols.some(isColName)) {
		result.push({ operation: 'accessCols', operand: operand?.info.id, columns: accessedCols.filter(isColName) });
	}
	if(accessedCols.some(isIndex)) {
		result.push({ operation: 'accessCols', operand: operand?.info.id, columns: accessedCols.filter(isIndex).map(Math.abs) });
	}

	if(filterArg !== undefined && RArgument.isNotEmpty(filterArg)) {
		result.push({ operation: 'filterRows', operand: operand?.info.id, condition: condition });
		operand = undefined;
	}

	if(dropArg === undefined || accessedCols.length > 1) {
		if(unselectedCols === undefined || unselectedCols.length > 0) {
			result.push({ operation: 'removeCols', operand: operand?.info.id, colnames: unselectedCols?.map(toColName), maxIndex: unselectedCols?.every(isIndex) ? maxAbs(unselectedCols) : undefined });
			operand = undefined;
		}
		if(selectedCols === undefined || selectedCols.length > 0) {
			result.push({
				operation: 'subsetCols',
				operand:   operand?.info.id,
				colnames:  selectedCols?.map(toColName),
				...(duplicateCols || mixedAccess || (selectedCols === undefined && mayRepeat(selectArg, info)) ? { options: { duplicateCols: true } } : {})
			});
			// eslint-disable-next-line no-useless-assignment -- ends the chain
			operand = undefined;
		}
	}
	return result;
}

/** Maps a function filtering the rows of a data frame, such as `filter(df, id > 1)`, to abstract data frame operations. */
function mapDataFrameFilter(
	args: readonly PotentiallyEmptyRArgument<ParentInformation>[],
	params: { dataFrame: FunctionParameterLocation, special: string[] },
	ctx: AbsintContext<DataFrameStateDomain>,
	info: ResolveInfo
): DataFrameOperations {
	args = getEffectiveArgs(args, params.special);
	const dataFrame = getFunctionArgument(args, params.dataFrame, info);

	if(!isDataFrameArgument(dataFrame, ctx)) {
		return;
	} else if(args.length === 1) {
		return [{ operation: 'identity', operand: dataFrame.value.info.id }];
	}
	const result: DataFrameOperations = [];

	const filterArgs = args.filter(arg => arg !== dataFrame);
	const filterValues = filterArgs.map(arg => Resolve.argument.value(arg, info));

	const accessedNames = filterArgs.flatMap(arg => getUnresolvedSymbolsInExpression(arg, info.graph));
	const condition = filterValues.every(value => typeof value === 'boolean') ? filterValues.every(Boolean) : undefined;

	if(accessedNames.length > 0) {
		result.push({ operation: 'accessCols', operand: dataFrame.value.info.id, columns: accessedNames });
	}

	result.push({ operation: 'filterRows', operand: dataFrame.value.info.id, condition: condition });
	return result;
}

/** Maps a function selecting the columns of a data frame, such as `select(df, id, name)` or `select(df, -id)`, to abstract data frame operations. */
function mapDataFrameSelect(
	args: readonly PotentiallyEmptyRArgument<ParentInformation>[],
	params: { dataFrame: FunctionParameterLocation, special: string[] },
	ctx: AbsintContext<DataFrameStateDomain>,
	info: ResolveInfo
): DataFrameOperations {
	args = getEffectiveArgs(args, params.special);
	const dataFrame = getFunctionArgument(args, params.dataFrame, info);

	if(!isDataFrameArgument(dataFrame, ctx)) {
		return;
	}
	const result: DataFrameOperations = [];
	let operand: RNode<ParentInformation> | undefined = dataFrame.value;

	const selectArgs = args.filter(arg => arg !== dataFrame);

	let { selectedCols, unselectedCols } = getSelectedColumns(selectArgs, info);
	const accessedCols = [...selectedCols ?? [], ...unselectedCols ?? []];

	const mixedAccess = accessedCols.some(isColName) && accessedCols.some(isIndex);
	const duplicateAccess = accessedCols.some((col, _, list) => col !== undefined && list.filter(other => other === col).length > 1);
	const renamedCols = selectArgs.some(RArgument.isNamed);

	// map to top if columns are selected mixed by string and number, or are selected duplicate
	if(mixedAccess || duplicateAccess) {
		selectedCols = undefined;
		unselectedCols = [];
	}

	if(accessedCols.some(isColName)) {
		result.push({ operation: 'accessCols', operand: operand?.info.id, columns: accessedCols.filter(isColName) });
	}
	if(accessedCols.some(isIndex)) {
		result.push({ operation: 'accessCols', operand: operand?.info.id, columns: accessedCols.filter(isIndex).map(Math.abs) });
	}

	if(unselectedCols === undefined || unselectedCols.length > 0) {
		result.push({ operation: 'removeCols', operand: operand?.info.id, colnames: unselectedCols?.map(toColName) });
		operand = undefined;
	}
	if(selectedCols === undefined || selectedCols.length > 0 || unselectedCols?.length === 0) {
		result.push({
			operation: 'subsetCols',
			operand:   operand?.info.id,
			colnames:  selectedCols?.map(toColName),
			...(renamedCols ? { options: { renamedCols: true } } : {})
		});
		// eslint-disable-next-line no-useless-assignment -- ends the chain
		operand = undefined;
	}
	return result;
}

/**
 * Maps a function creating, modifying, or deleting the columns of a data frame, such as `mutate(df, id = id + 1)` or `transform(df, id = NULL)`, to abstract data frame operations.
 */
function mapDataFrameMutate(
	args: readonly PotentiallyEmptyRArgument<ParentInformation>[],
	params: {
		dataFrame:   FunctionParameterLocation,
		special:     string[],
		checkNames?: boolean,
		noDupNames?: boolean
	},
	ctx: AbsintContext<DataFrameStateDomain>,
	info: ResolveInfo
): DataFrameOperations {
	args = getEffectiveArgs(args, params.special);
	const dataFrame = getFunctionArgument(args, params.dataFrame, info);

	if(!isDataFrameArgument(dataFrame, ctx)) {
		return;
	} else if(args.length === 1) {
		return [{ operation: 'identity', operand: dataFrame.value.info.id }];
	}
	const result: DataFrameOperations = [];
	let operand: RNode<ParentInformation> | undefined = dataFrame.value;

	const mutateArgs = args.filter(arg => arg !== dataFrame);

	let deletedCols: (string | undefined)[] | undefined = mutateArgs
		.filter(isRNull)
		.map(arg => Resolve.argument.toName(arg, info));
	let mutatedCols: (string | undefined)[] | undefined = mutateArgs
		.filter(arg => !isRNull(arg))
		.map(arg => Resolve.argument.toName(arg, info));

	// only column names that are not created by mutation are preconditions on the operand
	const mutatedColSet = new Set(mutatedCols);
	const accessedNames = mutateArgs
		.flatMap(arg => getUnresolvedSymbolsInExpression(arg, info.graph))
		.filter(arg => !mutatedColSet.has(arg));

	deletedCols = filterValidNames(deletedCols, params.checkNames, params.noDupNames, undefined, true);
	mutatedCols = filterValidNames(mutatedCols, params.checkNames, params.noDupNames, undefined, true);

	if(accessedNames.length > 0) {
		result.push({ operation: 'accessCols', operand: operand?.info.id, columns: accessedNames });
	}

	if(mutatedCols === undefined || mutatedCols.length > 0 || deletedCols?.length === 0) {
		result.push({ operation: 'mutateCols', operand: operand?.info.id, colnames: mutatedCols });
		operand = undefined;
	}
	if(deletedCols === undefined || deletedCols.length > 0) {
		result.push({ operation: 'removeCols', operand: operand?.info.id, colnames: deletedCols, options: { maybe: true } });
		// eslint-disable-next-line no-useless-assignment -- ends the chain
		operand = undefined;
	}
	return result;
}

/** Maps a function grouping the rows of a data frame by columns, such as `group_by(df, id)`, to abstract data frame operations. */
function mapDataFrameGroupBy(
	args: readonly PotentiallyEmptyRArgument<ParentInformation>[],
	params: {
		dataFrame: FunctionParameterLocation,
		by:        FunctionParameterLocation,
		special:   string[]
	},
	ctx: AbsintContext<DataFrameStateDomain>,
	info: ResolveInfo
): DataFrameOperations {
	args = getEffectiveArgs(args, params.special);
	const dataFrame = getFunctionArgument(args, params.dataFrame, info);

	if(!isDataFrameArgument(dataFrame, ctx)) {
		return;
	} else if(args.length === 1) {
		return [{ operation: 'identity', operand: dataFrame.value.info.id }];
	}
	const result: DataFrameOperations = [];
	const byArgs = args.filter(arg => arg !== dataFrame);

	const accessedNames = byArgs.flatMap(arg => getUnresolvedSymbolsInExpression(arg, info.graph));
	const byNames = byArgs.map(arg => RArgument.isNamed(arg) ? Resolve.argument.toName(arg, info) : Resolve.argument.symbolName(arg, info));

	const mutatedCols = byArgs.some(RArgument.isNamed) || byNames.some(isUndefined);

	if(accessedNames.length > 0) {
		result.push({ operation: 'accessCols', operand: dataFrame.value.info.id, columns: accessedNames });
	}

	result.push({
		operation: 'groupBy',
		operand:   dataFrame.value.info.id,
		by:        byNames,
		...(mutatedCols ? { options: { mutatedCols: true } } : {})
	});
	return result;
}

/** Maps a function summarizing the columns of a data frame, such as `summarize(df, mean = mean(score))`, to abstract data frame operations. */
function mapDataFrameSummarize(
	args: readonly PotentiallyEmptyRArgument<ParentInformation>[],
	params: { dataFrame: FunctionParameterLocation, special: string[] },
	ctx: AbsintContext<DataFrameStateDomain>,
	info: ResolveInfo
): DataFrameOperations {
	args = getEffectiveArgs(args, params.special);
	const dataFrame = getFunctionArgument(args, params.dataFrame, info);

	if(!isDataFrameArgument(dataFrame, ctx)) {
		return;
	}
	const result: DataFrameOperations = [];
	const summarizeArgs = args.filter(arg => arg !== dataFrame);

	const summarizedCols = summarizeArgs.map(arg => Resolve.argument.toName(arg, info));

	// only column names that are not created by summarize are preconditions on the operand
	const accessedNames = summarizeArgs
		.flatMap(arg => getUnresolvedSymbolsInExpression(arg, info.graph))
		.filter(arg => !summarizedCols.includes(arg));

	if(accessedNames.length > 0) {
		result.push({ operation: 'accessCols', operand: dataFrame.value.info.id, columns: accessedNames });
	}

	result.push({ operation: 'summarize', operand: dataFrame.value.info.id, colnames: summarizedCols });
	return result;
}

/** Maps a function joining two data frames, such as `left_join(df1, df2, by = "id")` or `merge(df1, df2)`, to abstract data frame operations. */
function mapDataFrameJoin(
	args: readonly PotentiallyEmptyRArgument<ParentInformation>[],
	params: {
		dataFrame:      FunctionParameterLocation,
		otherDataFrame: FunctionParameterLocation,
		by:             FunctionParameterLocation,
		joinAll:        FunctionParameterLocation<boolean>,
		joinLeft:       FunctionParameterLocation<boolean>,
		joinRight:      FunctionParameterLocation<boolean>
	},
	ctx: AbsintContext<DataFrameStateDomain>,
	info: ResolveInfo
): DataFrameOperations {
	const dataFrame = getFunctionArgument(args, params.dataFrame, info);
	const joinAll = getArgumentValue(args, params.joinAll, info);
	const joinLeft = getArgumentValue(args, params.joinLeft, info);
	const joinRight = getArgumentValue(args, params.joinRight, info);

	if(!isDataFrameArgument(dataFrame, ctx)) {
		return;
	} else if(args.length === 1) {
		return [{ operation: 'identity', operand: dataFrame.value.info.id }];
	} else if(typeof joinAll !== 'boolean' || typeof joinLeft !== 'boolean' || typeof joinRight !== 'boolean') {
		return [{ operation: 'unknown', operand: dataFrame.value.info.id }];
	}
	const result: DataFrameOperations = [];

	const otherArg = getFunctionArgument(args, params.otherDataFrame, info);
	const byArg = getFunctionArgument(args, params.by, info);

	const otherDataFrame = ctx.getAbstractValue(otherArg) ?? DataFrameDomain.top(info.ctx.config.abstractInterpretation.dataFrame.maxColNames);
	let byCols: (string | number | undefined)[] | undefined;

	const joinType = getJoinType(joinAll || joinLeft, joinAll || joinRight);

	if(byArg !== undefined) {
		const byValue = Resolve.argument.value(byArg, info);

		if(isColName(byValue) || isIndex(byValue)) {
			byCols = [byValue];
		} else if(Array.isArray(byValue) && (byValue.every(isColName) || byValue.every(isIndex))) {
			byCols = byValue;
		}
	}

	/* `by = c(k1 = "k2")` and `join_by(k1 == k2)` pair different columns, of which the result keeps only one of the two */
	const byNode = byArg === undefined || byArg === EmptyArgument ? undefined : byArg.value;
	if(RFunctionCall.isNamed(byNode) && (byNode.arguments.some(a => a !== EmptyArgument && a.name !== undefined) || Identifier.getName(byNode.functionName.content) === 'join_by')) {
		byCols = undefined;
	}

	if(byCols?.some(isColName)) {
		result.push({ operation: 'accessCols', operand: dataFrame.value.info.id, columns: byCols.filter(isColName) });
	}
	if(byCols?.some(isIndex)) {
		result.push({ operation: 'accessCols', operand: dataFrame.value.info.id, columns: byCols.filter(isIndex) });
	}

	result.push({
		operation: 'join',
		operand:   dataFrame.value.info.id,
		other:     otherDataFrame,
		by:        byCols?.map(toColName),
		options:   { join: joinType, natural: byArg === undefined }
	});
	return result;
}

/** Maps a function that does not change the shape of a data frame, such as `relocate(df, id)` or `arrange(df, id)`, to abstract data frame operations. */
function mapDataFrameIdentity(
	args: readonly PotentiallyEmptyRArgument<ParentInformation>[],
	params: {
		dataFrame:          FunctionParameterLocation,
		special:            string[],
		disallowNamedArgs?: boolean
	},
	ctx: AbsintContext<DataFrameStateDomain>,
	info: ResolveInfo
): DataFrameOperations {
	args = getEffectiveArgs(args, params.special);
	const dataFrame = getFunctionArgument(args, params.dataFrame, info);

	if(!isDataFrameArgument(dataFrame, ctx)) {
		return;
	} else if(params.disallowNamedArgs && args.some(RArgument.isNamed)) {
		return [{ operation: 'unknown', operand: dataFrame.value.info.id }];
	}
	return [{ operation: 'identity', operand: dataFrame.value.info.id }];
}

/** Maps a function that is not explicitly supported but returns or modifies a data frame, such as `na.omit(df)` or `setNames(df, "id")`, to abstract data frame operations. */
function mapDataFrameUnknown(
	args: readonly PotentiallyEmptyRArgument<ParentInformation>[],
	params: {
		dataFrame?:      FunctionParameterLocation,
		constraintType?: Exclude<ConstraintType, ConstraintType.OperandPrecondition>
	},
	ctx: AbsintContext<DataFrameStateDomain>,
	info: ResolveInfo
): DataFrameOperations {
	let dataFrame;

	if(params.dataFrame !== undefined) {
		dataFrame = getFunctionArgument(args, params.dataFrame, info);
	} else {
		dataFrame = args.find(arg => isDataFrameArgument(arg, ctx));
	}

	if(!isDataFrameArgument(dataFrame, ctx)) {
		return;
	}
	return [{
		operation: 'unknown',
		operand:   dataFrame.value.info.id,
		...(params.constraintType !== undefined ? { type: params.constraintType } : {})
	}];
}

/** Maps a data frame access operation, such as `df$id`, `df["id"]`, or `df[1, 2]`, to abstract data frame operations. */
function mapDataFrameAccess(
	access: RAccess<ParentInformation>,
	ctx: AbsintContext<DataFrameStateDomain>,
	info: ResolveInfo
): DataFrameOperations {
	if(RAccess.isNamed(access)) {
		return mapDataFrameNamedColumnAccess(access, ctx, info);
	} else {
		return mapDataFrameIndexColRowAccess(access, ctx, info);
	}
}

/** Maps a string-based access of a data frame column, such as `df$id`, to abstract data frame operations. */
function mapDataFrameNamedColumnAccess(
	access: RNamedAccess<ParentInformation>,
	ctx: AbsintContext<DataFrameStateDomain>,
	info: ResolveInfo
): DataFrameOperations {
	const dataFrame = access.accessed;

	if(!isDataFrameArgument(dataFrame, ctx)) {
		return;
	}
	const colname = Resolve.argument.symbolName(access.access[0], info);

	return [{ operation: 'accessCols', operand: dataFrame.info.id, columns: colname ? [colname] : undefined }];
}

/** the largest absolute index of a list, which can hold more entries than a spread could pass as arguments */
function maxAbs(indices: readonly number[]): number {
	let max = -Infinity;
	for(const index of indices) {
		max = Math.max(max, Math.abs(index));
	}
	return max;
}

const LogicalOperators: ReadonlySet<string> = new Set(['<', '>', '<=', '>=', '==', '!=', '&', '|', '&&', '||', '%in%', '!']);

/** the calls yielding indices without repeating one: `sample` without replacement, `which`, and the sequences */
const DistinctIndices: ReadonlySet<BrandedIdentifier> = new Set(['sample', 'which', 'seq_len', 'seq_along', 'order']);

/**
 * Whether an index the semantics cannot resolve may name an entry twice or past the end, as `rep(1, 12)` does, rather than
 * select among the entries: a condition, a logical vector, a range (`id:name`) or distinct indices do not.
 */
function mayRepeat(arg: PotentiallyEmptyRArgument<ParentInformation> | undefined, info: ResolveInfo): boolean {
	const value = arg !== undefined && RArgument.isNotEmpty(arg) ? arg.value : undefined;
	if(value === undefined || ((RBinaryOp.is(value) || RUnaryOp.is(value)) && LogicalOperators.has(value.operator)) || (RBinaryOp.is(value) && value.operator === ':')) {
		return false;
	} else if(RFunctionCall.isNamed(value, DistinctIndices)) {
		const replace = getArgumentValue(value.arguments, 'replace', info);
		return replace !== undefined && replace !== false;
	}
	const resolved = Resolve.argument.value(arg, info);
	return !(typeof resolved === 'boolean' || (Array.isArray(resolved) && resolved.every(v => typeof v === 'boolean')));
}

/**
 * Whether the value of `node` may be `NULL`, which removes a column it is assigned to. A constant, an operator, a
 * function and a part of what is not `NULL` are not, an `if` without `else` is, a block is what it ends in, a call of a function of the program what
 * it returns, and a call of a built-in what its stated return type says, any type if it states none. Anything else may be.
 */
function mayBeNull(node: RNode<ParentInformation> | undefined, info: ResolveInfo, seen = new Set<NodeId>()): boolean {
	if(node === undefined || seen.has(node.info.id)) {
		return false;
	}
	seen.add(node.info.id);
	const graph = info.graph;
	if(isRNull(node)) {
		return true;
	} else if(RNumber.is(node) || RString.is(node) || RLogical.is(node) || RBinaryOp.is(node) || RUnaryOp.is(node) || RFunctionDefinition.is(node)) {
		return false;
	} else if(RIfThenElse.is(node)) {
		return node.otherwise === undefined || mayBeNull(node.then, info, seen) || mayBeNull(node.otherwise, info, seen);
	} else if(RExpressionList.is(node)) {
		return node.children.length === 0 || mayBeNull(node.children.at(-1), info, seen);
	} else if(RAccess.is(node) && node.operator === '[') {
		/* a single bracket selects part of what it accesses, `NULL` only if that is */
		return mayBeNull(node.accessed, info, seen);
	} else if(RSymbol.is(node)) {
		const sources = graph === undefined ? undefined : Dataflow.valueSources(node.info.id, graph);
		return sources === undefined || sources.some(v => v === node.info.id || mayBeNull(info.idMap?.get(v), info, seen));
	} else if(!RFunctionCall.is(node) || graph === undefined) {
		return true;
	}
	const callees = Dataflow.targetsOf(graph, node.info.id, EdgeType.Calls).map(t => graph.getVertex(t)).filter(v => DfgVertex.isFunctionDefinition(v));
	if(callees.length > 0) {
		return callees.some(fn => fn.exitPoints.length === 0 || fn.exitPoints.some(e => mayBeNull(info.idMap?.get(e.nodeId), info, seen)));
	} else if(!RFunctionCall.isNamed(node)) {
		return true;
	} else if(RFunctionCall.isNamed(node, Identifier.make('c'))) {
		return node.arguments.every(a => a === EmptyArgument || mayBeNull(a.value, info, seen));
	}
	const name = node.functionName.content;
	const returns = Record.get(info.ctx.env.builtInFunctionOf(name)?.config?.guards, Identifier.getName(name))?.returns;
	if(returns === 'argument') {
		return node.arguments.length === 0 || node.arguments[0] === EmptyArgument || mayBeNull(node.arguments[0].value, info, seen);
	}
	return typeof returns !== 'object' || returns.dispatchesOn !== undefined || (returns.types & RValueType.Null) !== 0;
}

/** whether the shape pins the number of columns down to exactly one */
function isSingleColumn(shape: DataFrameDomain | undefined): boolean {
	return shape !== undefined && shape.cols.isValue() && shape.cols.lower === 1 && shape.cols.upper === 1;
}

/** Maps an index-based access of the rows and columns of a data frame, such as `df[1, ]` or `df[["id"]]`, to abstract data frame operations. */
function mapDataFrameIndexColRowAccess(
	access: RIndexAccess<ParentInformation>,
	ctx: AbsintContext<DataFrameStateDomain>,
	info: ResolveInfo
): DataFrameOperations {
	const dataFrame = access.accessed;
	const drop = getArgumentValue(access.access, 'drop', info);
	const exact = getArgumentValue(access.access, 'exact', info);
	const args = access.access.filter(arg => RArgument.isEmpty(arg) || RArgument.isUnnamed(arg));

	if(!isDataFrameArgument(dataFrame, ctx)) {
		return;
	} else if(args.every(RArgument.isEmpty)) {
		return [{ operation: 'identity', operand: dataFrame.info.id }];
	}
	const result: DataFrameOperations = [];

	const rowArg = args.length < 2 ? undefined : args[0];
	const colArg = args.length < 2 ? args[0] : args[1];
	let rows: number[] | undefined = undefined;
	let columns: string[] | number[] | undefined = undefined;

	if(rowArg !== undefined && RArgument.isNotEmpty(rowArg)) {
		const rowValue = Resolve.argument.value(rowArg, info);

		if(isIndex(rowValue)) {
			rows = [rowValue];
		} else if(Array.isArray(rowValue) && rowValue.every(isIndex)) {
			rows = rowValue;
		}
		result.push({ operation: 'accessRows', operand: dataFrame.info.id, rows: rows?.map(Math.abs) });
	}
	if(colArg !== undefined && RArgument.isNotEmpty(colArg)) {
		const colValue = Resolve.argument.value(colArg, info);

		if(isIndex(colValue)) {
			columns = [colValue];
		} else if(isColName(colValue) && exact !== false) {
			columns = [colValue];
		} else if(Array.isArray(colValue) && colValue.every(isIndex)) {
			columns = colValue;
		} else if(Array.isArray(colValue) && colValue.every(isColName) && exact !== false) {
			columns = colValue;
		}
		result.push({
			operation: 'accessCols',
			operand:   dataFrame.info.id,
			columns:   columns?.every(isIndex) ? columns.map(Math.abs) : columns
		});
	}
	// A selection of rows from a data frame with exactly one column drops it to a vector, as `drop` defaults to `TRUE` there
	const singleColumn = args.length === 2 && rowArg !== undefined && RArgument.isNotEmpty(rowArg) && (colArg === undefined || RArgument.isEmpty(colArg)) && isSingleColumn(ctx.getAbstractValue(dataFrame));
	// The data frame extent is dropped if the operator `[[` is used, the argument `drop` is true, or only one column is accessed
	const dropExtent = access.operator === '[[' ? true :
		args.length === 2 && typeof drop === 'boolean' ? drop :
			singleColumn || rowArg !== undefined && (columns?.length === 1 ? isColName(columns[0]) || columns[0] > 0
				: columns === undefined && colArg !== undefined && RArgument.isNotEmpty(colArg));

	if(!dropExtent) {
		const rowSubset = rows === undefined || rows.every(row => row >= 0);
		const colSubset = columns === undefined || columns.every(col => isColName(col) || col >= 0);
		const rowZero = rows?.length === 1 && rows[0] === 0;
		const colZero = columns?.length === 1 && columns[0] === 0;
		const duplicateCols = columns !== undefined && new Set<string | number>(columns).size !== columns.length;

		let operand: RNode<ParentInformation> | undefined = dataFrame;

		if(rowArg !== undefined && RArgument.isNotEmpty(rowArg)) {
			if(rowSubset) {
				result.push({
					operation: 'subsetRows',
					operand:   operand?.info.id,
					rows:      rowZero ? 0 : rows?.filter(index => index !== 0).length,
					...(rows === undefined && mayRepeat(rowArg, info) ? { options: { repeats: true } } : {})
				});
			} else {
				result.push({
					operation: 'removeRows',
					operand:   operand?.info.id,
					rows:      rowZero ? 0 : rows?.filter(index => index !== 0).length,
					/* R drops nothing for an index beyond the extent, so the semantics has to know how far they reach */
					maxIndex:  rows !== undefined ? maxAbs(rows) : undefined
				});
			}
			operand = undefined;
		}
		if(colArg !== undefined && RArgument.isNotEmpty(colArg)) {
			if(colSubset) {
				result.push({
					operation: 'subsetCols',
					operand:   operand?.info.id,
					colnames:  colZero ? [] : columns?.map(toColName),
					...(duplicateCols || (columns === undefined && mayRepeat(colArg, info)) ? { options: { duplicateCols: true } } : {})
				});
			} else {
				result.push({
					operation: 'removeCols',
					operand:   operand?.info.id,
					colnames:  columns?.map(toColName),
					maxIndex:  columns?.every(isIndex) ? maxAbs(columns) : undefined
				});
			}
			// eslint-disable-next-line no-useless-assignment -- ends the chain
			operand = undefined;
		}
	}
	return result;
}

/** Maps an assignment to a data frame access, such as `df$id <- 1:5`, `df[] <- NULL`, or `df[1, 2] <- 0`, to abstract data frame operations. */
function mapDataFrameAccessAssignment(
	node: RNode<ParentInformation>,
	expression: RNode<ParentInformation>,
	ctx: AbsintContext<DataFrameStateDomain>,
	info: ResolveInfo
): DataFrameOperations {
	if(!RAccess.is(node)) {
		return;
	} else if(RAccess.isNamed(node)) {
		return mapDataFrameNamedColumnAssignment(node, expression, ctx, info);
	} else if(node.access.every(RArgument.isEmpty)) {
		return mapDataFrameContentAssignment(node, expression, ctx);
	} else {
		return mapDataFrameIndexColRowAssignment(node, expression, ctx, info);
	}
}

/** Maps an assignment to the content of a data frame, such as `df[] <- NULL`, to abstract data frame operations. */
function mapDataFrameContentAssignment(
	access: RAccess<ParentInformation>,
	expression: RNode<ParentInformation>,
	ctx: AbsintContext<DataFrameStateDomain>
): DataFrameOperations {
	const dataFrame = access.accessed;

	if(!isDataFrameArgument(dataFrame, ctx)) {
		return;
	}
	if(isRNull(expression)) {
		return [{ operation: 'subsetCols', operand: dataFrame.info.id, colnames: [], type: ConstraintType.OperandModification }];
	} else {
		return [{ operation: 'identity', operand: dataFrame.info.id, type: ConstraintType.OperandModification }];
	}
}

/** Maps an assignment to a string-based access of a data frame column, such as `df$id <- 1:5`, to abstract data frame operations. */
function mapDataFrameNamedColumnAssignment(
	access: RNamedAccess<ParentInformation>,
	expression: RNode<ParentInformation>,
	ctx: AbsintContext<DataFrameStateDomain>,
	info: ResolveInfo
): DataFrameOperations {
	const dataFrame = access.accessed;

	if(!isDataFrameArgument(dataFrame, ctx)) {
		return;
	}
	const colname = Resolve.argument.symbolName(access.access[0], info);

	if(isRNull(expression)) {
		return [{
			operation: 'removeCols',
			operand:   dataFrame.info.id,
			colnames:  colname ? [colname] : undefined,
			type:      ConstraintType.OperandModification,
			options:   { maybe: true }
		}];
	} else {
		return [{ operation: 'assignCols', operand: dataFrame.info.id, columns: colname ? [colname] : undefined, ...(mayBeNull(expression, info) ? { options: { maybeNull: true } } : {}) }];
	}
}

/** Maps an assignment to an index-based access of the rows and columns of a data frame, such as `df[1, 2] <- 0`, to abstract data frame operations. */
function mapDataFrameIndexColRowAssignment(
	access: RIndexAccess<ParentInformation>,
	expression: RNode<ParentInformation>,
	ctx: AbsintContext<DataFrameStateDomain>,
	info: ResolveInfo
): DataFrameOperations {
	const dataFrame = access.accessed;
	const args = access.access.filter(arg => RArgument.isEmpty(arg) || RArgument.isUnnamed(arg));

	if(!isDataFrameArgument(dataFrame, ctx) || args.every(RArgument.isEmpty)) {
		return;
	}
	const result: DataFrameOperations = [];
	const rowArg = args.length < 2 ? undefined : args[0];
	const colArg = args.length < 2 ? args[0] : args[1];

	if(rowArg !== undefined && RArgument.isNotEmpty(rowArg)) {
		const rowValue = Resolve.argument.value(rowArg, info);
		let rows: number[] | undefined = undefined;

		if(isIndex(rowValue)) {
			rows = [rowValue];
		} else if(Array.isArray(rowValue) && rowValue.every(isIndex)) {
			rows = rowValue;
		}
		result.push({ operation: 'assignRows', operand: dataFrame.info.id, rows });
	}
	if(colArg !== undefined && RArgument.isNotEmpty(colArg)) {
		const colValue = Resolve.argument.value(colArg, info);
		let columns: string[] | number[] | undefined = undefined;

		if(isColName(colValue)) {
			columns = [colValue];
		} else if(isIndex(colValue)) {
			columns = [colValue];
		} else if(Array.isArray(colValue) && (colValue.every(isColName) || colValue.every(isIndex))) {
			columns = colValue;
		}
		if(isRNull(expression)) {
			result.push({
				operation: 'removeCols',
				operand:   dataFrame.info.id,
				colnames:  columns?.map(toColName),
				type:      ConstraintType.OperandModification,
				options:   { maybe: true }
			});
		} else {
			result.push({ operation: 'assignCols', operand: dataFrame.info.id, columns, ...(mayBeNull(expression, info) ? { options: { maybeNull: true } } : {}) });
		}
	}
	return result;
}

/** Maps an assignment to the column names of a data frame, such as `colnames(df) <- c("id", "name")`, to abstract data frame operations. */
function mapDataFrameColNamesAssignment(
	node: RNode<ParentInformation>,
	expression: RNode<ParentInformation>,
	ctx: AbsintContext<DataFrameStateDomain>,
	info: ResolveInfo
): DataFrameOperations {
	const operand = getReplacementOperand(node, ctx);

	if(operand === undefined) {
		return;
	}
	const argument = info.idMap !== undefined ? toUnnamedArgument(expression, info.idMap) : undefined;
	const assignedNames = Resolve.argument.stringVector(argument, info);
	// the assignment is only partial if the replacement is nested in another replacement, such as `colnames(df)[1:2] <- ...`
	const parent = hasParentReplacement(node, ctx) ? ctx.getAstNode(node.info.parent) : undefined;

	return [{
		operation: 'setColNames',
		operand:   operand.value.info.id,
		colnames:  assignedNames,
		...(parent !== undefined ? { options: { partial: true } } : {})
	}];
}

/** Maps an assignment to the row names of a data frame, such as `rownames(df) <- c("a", "b")`, to abstract data frame operations. */
function mapDataFrameRowNamesAssignment(
	node: RNode<ParentInformation>,
	_expression: RNode<ParentInformation>,
	ctx: AbsintContext<DataFrameStateDomain>
): DataFrameOperations {
	const operand = getReplacementOperand(node, ctx);

	if(operand === undefined) {
		return;
	}
	return [{ operation: 'identity', operand: operand.value.info.id, type: ConstraintType.OperandModification }];
}

/** Maps an assignment to the dimension names of a data frame, such as `dimnames(df) <- list(NULL, c("id"))`, to abstract data frame operations. */
function mapDataFrameDimNamesAssignment(
	node: RNode<ParentInformation>,
	_expression: RNode<ParentInformation>,
	ctx: AbsintContext<DataFrameStateDomain>
): DataFrameOperations {
	const operand = getReplacementOperand(node, ctx);

	if(operand === undefined) {
		return;
	}
	return [{ operation: 'setColNames', operand: operand.value.info.id, colnames: undefined }];
}

/**
 * Gets the data frame operand of a replacement function call, such as `df` in `colnames(df) <- "id"`.
 * @param node - The R node of the replacement function call
 * @param ctx  - The context of the abstract interpretation analysis
 * @returns    The argument of the data frame operand, or `undefined` if the call has no single argument that is a data frame
 */
function getReplacementOperand(
	node: RNode<ParentInformation>,
	ctx: AbsintContext<DataFrameStateDomain>
): (RArgument<ParentInformation> & { value: RNode<ParentInformation> }) | undefined {
	if(!RFunctionCall.isNamed(node) || node.arguments.length !== 1) {
		return;
	}
	const operand = node.arguments[0];

	return isDataFrameArgument(operand, ctx) ? operand : undefined;
}

/** Checks whether a replacement function call is nested in another replacement function call, such as `colnames(df)[1:2] <- ...`. */
function hasParentReplacement(
	node: RNode<ParentInformation>,
	ctx: AbsintContext<DataFrameStateDomain>
): node is RNode<ParentInformation & { parent: NodeId }> {
	const parentVertex = ctx.getDfgVertex(node.info.parent);

	return DfgVertex.hasOrigin(parentVertex, BuiltInProcName.Replacement);
}

/** Gets the source and the parse request of the file or text that is read by a data frame read function (see {@link mapDataFrameRead}). */
function getRequestFromRead(
	fileNameArg: PotentiallyEmptyRArgument<ParentInformation> | undefined,
	textArg: PotentiallyEmptyRArgument<ParentInformation> | undefined,
	params: Parameters<typeof mapDataFrameRead>[1],
	info: ResolveInfo
) {
	let source: string | undefined;
	let request: RParseRequest | undefined;

	if(fileNameArg !== undefined && RArgument.isNotEmpty(fileNameArg)) {
		const fileName = Resolve.argument.value(fileNameArg, info);

		if(typeof fileName === 'string') {
			const text = unescapeSpecialChars(fileName);
			source = fileName;
			const referenceChain = fileNameArg.info.file ? [fileNameArg.info.file] : [];
			const sources = findSource(info.ctx.config.solver.resolveSource, fileName, { referenceChain, ctx: info.ctx });

			if(sources?.length === 1) {
				source = sources[0];
				// create request from resolved source file path
				request = { request: 'file', content: sources[0] };
			} else if(params.text === undefined && text.includes('\n')) {
				// create request from string if file name argument contains newline
				request = requestFromInput(text);
			}
		}
	} else if(textArg !== undefined && RArgument.isNotEmpty(textArg)) {
		const text = Resolve.argument.value(textArg, info);

		if(typeof text === 'string') {
			request = requestFromInput(unescapeSpecialChars(text));
		}
	}
	if(request?.request === 'file' && info.ctx.files.hasCached(request.content)) {
		request = info.ctx.files.resolveRequest(request).r;
	}
	return { source, request };
}

/** Gets all entries from a line of a CSV file using a custom separator char, quote char, and comment char */
function getEntriesFromCsvLine(line: string, sep: string = ',', quote: string = '"', comment: string = '', trim: boolean = true): (string | undefined)[] {
	sep = sep.length > 0 ? sep : '\\s';  // default to whitespace separator
	sep = escapeRegExp(sep, true);  // only allow tokens like `\s`, `\t`, or `\n` in separator, quote, and comment chars
	quote = escapeRegExp(quote);
	comment = escapeRegExp(comment);
	const quantifier = sep === '\\s' ? '+' : '*';  // do not allow unquoted empty entries in whitespace-separated files

	const LineCommentRegex = new RegExp(`[${comment}].*`);
	const CsvEntryRegex = new RegExp(`(?<=^|[${sep}])(?:[${quote}]((?:[^${quote}]|[${quote}]{2})*)[${quote}]|([^${sep}]${quantifier}))`, 'g');
	const DoubleQuoteRegex = new RegExp(`([${quote}])\\1`, 'g'); // regex for doubled quotes like `""` or `''`

	return (comment ? line.replace(LineCommentRegex, '') : line)
		.matchAll(CsvEntryRegex)
		.map(match => match[1]?.replace(DoubleQuoteRegex, '$1') ?? match[2])
		.map(entry => trim ? entry.trim() : entry)
		.toArray();
}

/** Resolves all selected columns in a select expression, such as `id`, `"id"`, `1`, `c(id, name)`, `c("id", "name")`, `1:2`, `-id`, `-1`, `-c(id, name)`, `c(-1, -2)`, etc. */
function getSelectedColumns(args: readonly (PotentiallyEmptyRArgument<ParentInformation> | undefined)[], info: ResolveInfo) {
	let selectedCols: (string | number | undefined)[] | undefined = [];
	let unselectedCols: (string | number | undefined)[] | undefined = [];
	const joinColumns = (columns1: (string | number | undefined)[] | undefined, columns2: (string | number | undefined)[] | undefined) => columns1 !== undefined && columns2 !== undefined ? [...columns1, ...columns2] : undefined;

	for(const arg of args) {
		if(arg !== undefined && RArgument.isNotEmpty(arg)) {
			if(RFunctionCall.isNamed(arg.value, 'c')) {
				const result = getSelectedColumns(arg.value.arguments, info);
				selectedCols = joinColumns(selectedCols, result.selectedCols);
				unselectedCols = joinColumns(unselectedCols, result.unselectedCols);
			} else if(RUnaryOp.is(arg.value) && arg.value.operator === '+' && info.idMap !== undefined) {
				const result = getSelectedColumns([toUnnamedArgument(arg.value.operand, info.idMap)], info);
				selectedCols = joinColumns(selectedCols, result.selectedCols);
				unselectedCols = joinColumns(unselectedCols, result.unselectedCols);
			} else if(RUnaryOp.is(arg.value) && arg.value.operator === '-' && info.idMap !== undefined) {
				const result = getSelectedColumns([toUnnamedArgument(arg.value.operand, info.idMap)], info);
				selectedCols = joinColumns(selectedCols, result.unselectedCols);
				unselectedCols = joinColumns(unselectedCols, result.selectedCols);
			} else if(RBinaryOp.is(arg.value) && arg.value.operator === ':' && info.idMap !== undefined) {
				const values = Resolve.argument.value(toUnnamedArgument(arg.value, info.idMap), { ...info, resolve: VariableResolve.Disabled });

				if(Array.isArray(values) && values.every(isIndex)) {
					selectedCols = joinColumns(selectedCols, values.filter(value => value >= 0));
					unselectedCols = joinColumns(unselectedCols, values.filter(value => value < 0).map(Math.abs));
				} else {
					selectedCols = undefined;
				}
			} else if(RSymbol.is(arg.value) || RString.is(arg.value)) {
				selectedCols?.push(Resolve.argument.symbolName(arg, info));
			} else if(RNumber.is(arg.value)) {
				selectedCols?.push(arg.value.content.num);
			} else {
				selectedCols = undefined;
			}
		}
	}
	return { selectedCols, unselectedCols };
}

/** Gets the type of a join operation based on whether all rows of the left and of the right data frame are kept (see {@link mapDataFrameJoin}). */
function getJoinType(keepLeft: boolean, keepRight: boolean): JoinType {
	if(keepLeft) {
		return keepRight ? JoinType.Full : JoinType.Left;
	}
	return keepRight ? JoinType.Right : JoinType.Inner;
}

function isColName(this: void, value: unknown): value is string {
	return typeof value === 'string';
}

function isIndex(this: void, value: unknown): value is number {
	return typeof value === 'number';
}

function toColName(this: void, value: unknown): string | undefined {
	return isColName(value) ? value : undefined;
}
