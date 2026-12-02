import type { ReadOnlyFlowrAnalyzerContext } from '../project/context/flowr-analyzer-context';
import { type DataflowInformation, ControlDependency } from '../dataflow/info';
import type { NormalizedAst, ParentInformation } from '../r-bridge/lang-4.x/ast/model/processing/decorate';
import { RLoopConstructs, RNode } from '../r-bridge/lang-4.x/ast/model/model';
import { NodeId } from '../r-bridge/lang-4.x/ast/model/processing/node-id';
import { type DataflowGraphVertexInfo, DfgVertex, VertexType  } from '../dataflow/graph/vertex';
import { Dataflow } from '../dataflow/graph/df-helper';
import { FunctionSemantics } from '../dataflow/fn/function-semantics';
import { type Origin, OriginType } from '../dataflow/origin/dfg-get-origin';
import { type BrandedIdentifier, type BrandedNamespace, Identifier, PkgName } from '../dataflow/environments/identifier';
import { AmbientAccess, AmbientAccessKind } from '../dataflow/graph/ambient-access';
import { type AmbientAccessSummary, AmbientPart, AmbientVerb } from '../dataflow/environments/ambient-effect';
import { holds } from '../dataflow/internal/process/functions/call/built-in/built-in-ambient-state';
import { AmbientStateName } from '../dataflow/environments/ambient-state-name';
import { plotFunctionOwners, RGenerics, statedSignatureOf, statedSignatures } from '../dataflow/environments/default-builtin-config';
import { CellMoves, type CellRuns, mayMove, repeats, RunsPerCell, runsEvery } from './runs-per-cell';
import type { InlineCellGrouping } from '../config';
import type { DependencyInfo } from '../queries/catalog/dependencies-query/dependencies-query-format';
import { attachesPackage } from '../queries/catalog/dependencies-query/function-info/library-functions';
import { RString } from '../r-bridge/lang-4.x/ast/model/nodes/r-string';
import { RNumber } from '../r-bridge/lang-4.x/ast/model/nodes/r-number';
import { RSymbol } from '../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import { builtInLookup } from '../dataflow/environments/query-fn-props';
import { RLogical } from '../r-bridge/lang-4.x/ast/model/nodes/r-logical';
import { RAccess } from '../r-bridge/lang-4.x/ast/model/nodes/r-access';
import { RFunctionCall, EmptyArgument  } from '../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { RArgument } from '../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { MatchArgs } from '../dataflow/graph/match-args';
import { RIfThenElse } from '../r-bridge/lang-4.x/ast/model/nodes/r-if-then-else';
import { RForLoop } from '../r-bridge/lang-4.x/ast/model/nodes/r-for-loop';
import { RRepeatLoop } from '../r-bridge/lang-4.x/ast/model/nodes/r-repeat-loop';
import { CellRunner, freshStateOf, RunnerFreshState } from '../project/plugins/file-plugins/files/cell-runner';
import { CertainWarnings } from '../dataflow/fn/certain-warnings';
import { Resolve } from '../dataflow/environments/resolve-helper';
import { runsBodyOnce } from '../dataflow/internal/process/functions/call/built-in/built-in-for-loop';
import { RBinaryOp } from '../r-bridge/lang-4.x/ast/model/nodes/r-binary-op';
import { RPipe } from '../r-bridge/lang-4.x/ast/model/nodes/r-pipe';
import { RExpressionList } from '../r-bridge/lang-4.x/ast/model/nodes/r-expression-list';
import { RUnaryOp } from '../r-bridge/lang-4.x/ast/model/nodes/r-unary-op';
import { isRNull } from '../abstract-interpretation/data-frame/arguments';
import { RFunctionDefinition } from '../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';
import { type Line, SourceRange } from '../util/range';
import { uniqueArray } from '../util/collections/arrays';
import { DefaultMap, getOrSet } from '../util/collections/defaultmap';
import { relativeTo, RPath } from '../util/files';
import { Ternary } from '../util/logic';
import { BaseDatasets, BaseValues, baseRExportOwner, isBaseRPackage } from '../util/r-base-packages';
import { RValueType, type RValueTypes } from '../dataflow/environments/guard-facts';
import { guardFactsOf, typeBitsOf } from '../dataflow/fn/guards/guard-knowledge';
import { datasetShape, datasetsOf, MaxDatasetColumns } from '../util/r-datasets';
import { type CodeBlock, type CodeBlockOptions, cellOptionLines, continuesAfterError, ErrorTolerantValues, FlowrRMarkdownFile, globalChunkOptions, isExecutableCell, NonExecutableEvalValues, optionReads } from '../project/plugins/file-plugins/files/flowr-rmarkdown-file';
import { FlowrSweaveFile } from '../project/plugins/file-plugins/files/flowr-sweave-file';
import { FlowrRSessionFile } from '../project/plugins/file-plugins/files/flowr-rsession-file';
import { parseRSession } from '../project/plugins/file-plugins/files/r-session';
import { FlowrJupyterFile, jupyterCells } from '../project/plugins/file-plugins/files/flowr-jupyter-file';
import type { FlowrFileProvider } from '../project/context/flowr-file';
import { BuiltInProcName } from '../dataflow/environments/built-in-proc-name';
import { type DataflowGraph, FunctionArgument, UnknownSideEffect } from '../dataflow/graph/graph';
import { DfEdge, EdgeType } from '../dataflow/graph/edge';
import type { ReadonlyFlowrAnalysisProvider } from '../project/flowr-analyzer';
import { executeDependenciesQuery } from '../queries/catalog/dependencies-query/dependencies-query-executor';

/** A code cell of a notebook as the lines of its code, `head` and `tail` being the lines of its fences or marker if it has them. */
export interface NotebookCell {
	readonly from:        Line
	readonly to:          Line
	readonly head?:       Line
	readonly tail?:       Line
	/** the file the lines are in, any file of the analysis if omitted */
	readonly file?:       string
	/** what runs the cell, a session if omitted */
	readonly runner?:     CellRunner
	/** the chunk options the header of the cell sets, which override what `opts_chunk$set` set before */
	readonly sets?:       readonly string[]
	/** the variables its chunk options read, as knitr evaluates them before the cell runs (`eval = cran`) */
	readonly reads?:      readonly string[]
	/** the variables the chunk options knitr evaluates only after the cell ran read (`fig.cap = cap`, see {@link EvalAfter}) */
	readonly readsAfter?: readonly string[]
	/** knitr may not run the cell, as its `eval` is an expression (`eval = cran`), so what it removes may stay */
	readonly maybe?:      true
	/** knitr goes on after an error in the cell, as its options say `error = TRUE` */
	readonly tolerant?:   true
	/** the cell is inline code of the text, which knitr runs where it stands */
	readonly inline?:     true
	/** the names its runner binds before the first cell runs, as rmarkdown binds `params` when the yaml header declares them */
	readonly given?:      readonly string[]
	/** the label the chunk shares with another, for which knitr stops before it runs any chunk */
	readonly duplicate?:  string
}


/** Whether a name is bound to a function, to something else, or either. */
export enum SymbolKind {
	Function = 'function',
	Value = 'value',
	Any = 'any'
}

/** What a cell reads from the session or puts into it. */
export enum CellResource {
	/** a name of the global environment */
	Variable = 'variable',
	/** a name bound beside the global environment, as `attach` binds it: assigning the name does not replace it, nor does `rm(list = ls())` remove it */
	Attached = 'attached',
	/** a package on the search path */
	Package = 'package',
	/** a part of R's global state flowR tracks (an option, the random seed, the working directory, the plot, ...), without its `#` */
	State = 'state',
	/** a file a cell writes, which another reads */
	File = 'file',
	/** a column a cell adds to a data frame (`d$c <- 1`, `d <- mutate(d, c = 1)`), named `d$c`, which a cell reading the bare name (`lm(c ~ x, data = d)`) needs and binding `d` anew takes away */
	Column = 'column',
	/** a state a call puts the object a name holds in (`solve(lp)`), named `lp#solved`, which a call needing it (`get.variables(lp)`) needs and binding `lp` anew takes away */
	ObjectState = 'object-state'
}

export interface CellSymbol {
	readonly resource: CellResource
	readonly name:     string
	readonly kind:     SymbolKind
	/** for a binding the types its value has, for a read those the call it is handed to takes, any if omitted */
	readonly types?:   RValueTypes
	/** for a binding that its value has no class attribute, for a read the types the call takes of such a value */
	readonly plain?:   true | RValueTypes
}

/** The index of a code cell, counting from 0 the cells that run (so not those with `eval = FALSE`). */
export type CellIndex = number;

/** What a cell needs another cell to have run first: any one of `anyOf`, which the cells `providers` supply. */
export interface CellNeed {
	/** the name the cell reads, which for a package names the function it calls */
	readonly name:      string
	readonly resource:  CellResource
	readonly id:        NodeId
	/** where the cell reads it, if the read has a place in the code: the read, or the `source` or `eval` running the code it is in */
	readonly range?:    SourceRange
	/** the top-level expressions the read runs in, which fail without it (see {@link EffectPlace}) */
	readonly unit?:     NodeId
	readonly anyOf:     readonly CellSymbol[]
	readonly providers: readonly CellIndex[]
	/** the cell reads global state (an option, the seed, ...) another cell sets: it runs either way, but what it does depends on the order */
	readonly soft?:     true
	/** the cell reads the name only to change a part of it (`x[1] <- 5`), so running it again does not build on its own result */
	readonly changes?:  true
	/** the function definition whose body reads it, as the cell calls it: the cell needs it only if, as it runs, a name it needs is bound to that function */
	readonly of?:       NodeId
	/** the cell fails if the session has it, as a cell that surely warns fails once a cell before turned warnings into errors. The providers are the cells that put it there */
	readonly absent?:   true
	/** the need does not count if the session binds any of these, as `rm(x)` warns only without `x` */
	readonly unless?:   readonly CellSymbol[]
}

/** A function definition a value is, or holds as its element `at` (`list(run = function() 1)`). */
export interface HeldFunction {
	readonly fn:  NodeId
	readonly at?: string
	/** the definition whose call returned it (`h <- make()`), which the cell must call for the value to hold it (see {@link CellNeed.of}) */
	readonly of?: NodeId
}

/**
 * Where a cell does an effect: done once the code `range` is (an assignment, not just the name it binds), in the `unit` of
 * the top-level expressions sharing a line, named by its first, which knitr's `error = TRUE` runs as one.
 */
interface EffectPlace {
	readonly range?: SourceRange
	readonly unit?:  NodeId
}

/** What running a cell does to the session, in the order the cell does it, as the body of the function definition `of` does it only if the cell calls that definition (see {@link CellNeed.of}). */
export type CellEffect = EffectPlace & { readonly of?: NodeId } & (
	| {
		readonly binds:  CellSymbol
		/** the vertex that binds it */
		readonly id?:    NodeId
		/** the function definitions the value may be or hold (`f <- function() a`, `l <- list(run = function() a)`) */
		readonly fns?:   readonly HeldFunction[]
		/** the element of the value it binds anew (`ff$run <- f`), or some element if `true` (`x[1] <- 5`), keeping what the value holds elsewhere */
		readonly part?:  string | true
		/** the name whose value it binds (`g <- f`), and with it the functions that name holds as the cell runs */
		readonly alias?: string
		/** what the session has to hold for the cell to bind it, as `attach(e)` binds only what the environment holds then */
		readonly when?:  CellSymbol
	}
	| { readonly removes: CellSymbol }
	/** `rm(list = ls())` removes the names of the global environment, all but those it keeps and, unless `ls(all.names = TRUE)` lists them, those starting with a dot */
	| { readonly clears: true, readonly except?: readonly BrandedIdentifier[], readonly hidden?: true }
	/** `load` of a file whose names flowR does not know, or `attach` of what it cannot see into, may bind any name; `maybe` for an `eval` of unseen code, which a reader need not wait for */
	| { readonly bindsAny: CellResource.Variable | CellResource.Attached, readonly maybe?: true });

export interface CellFacts {
	readonly cell:    NotebookCell
	readonly needs:   readonly CellNeed[]
	/** what the cell reads and no other cell binds, before it binds it itself (`print(d); d <- 1`) or not at all. No order of the cells helps, but a run of the cell without it fails. */
	readonly lacks:   readonly CellNeed[]
	/** what the cell fails with if the session holds it (see {@link CellNeed.absent}), as a warning once a cell before set `options(warn = 2)` */
	readonly bans?:   readonly CellNeed[]
	readonly effects: readonly CellEffect[]
}

/** A read of a cell before the reads are resolved to the cells that provide them. */
interface CellRead extends CellSymbol, Pick<CellNeed, 'absent' | 'unless'> {
	readonly id:        NodeId
	readonly call:      boolean
	readonly soft?:     true
	/** a read of a function body the cell calls, which a binding of the cell itself may satisfy as well */
	readonly deferred?: true
	readonly changes?:  true
	readonly of?:       NodeId
	/** what satisfies the read as well */
	readonly or?:       readonly CellSymbol[]
	/** the data the read takes the name from, if not that around its node (`get("x", envir = e)`) */
	readonly data?:     NodeId
	/** only a column of the data satisfies the read (`d[, "b"]`), never a variable */
	readonly column?:   true
	/** where the read is, if not at its node (a chunk option of the header) */
	readonly range?:    SourceRange
	/** where in the body of a function the call `id` runs the read is */
	readonly inner?:    NodeId
}

/** The session between cells: what is bound, by {@link sessionKey}, and to what kind of value, with the function definitions it holds, `stacked` if `attach` put it on the search path more than once, so one `detach` leaves it. */
type Session = Map<string, { readonly kind: SymbolKind, readonly types?: RValueTypes, readonly plain?: true | RValueTypes, readonly fns?: readonly HeldFunction[], readonly stacked?: true }>;
const sessionKey = (s: Pick<CellSymbol, 'resource' | 'name'>) => `${s.resource} ${s.name}`;
const stacks = (session: Session, key: string) => key.startsWith(`${CellResource.Attached} `) && session.has(key) ? { stacked: true } as const : {};
/** the name a {@link CellEffect} binding any name stands for in the session, which no name of R is */
const AnyName = '';
const AnyValue = { kind: SymbolKind.Any } as const;

const variable = (name: string, kind: SymbolKind): CellSymbol => ({ resource: CellResource.Variable, name, kind });
const resource = (resource: CellResource, name: string): CellSymbol => ({ resource, name, kind: SymbolKind.Any });
/** a column of the data `frame`, named without the backticks a read may quote the name in, as for a name with a blank */
const column = (frame: string, name: string) => resource(CellResource.Column, `${frame}$${name.replace(/^`(.*)`$/s, '$1')}`);
/** the calls taking apart the data they are given first, which R stops on for a function (`subset(d, a > 0)`, `select(d, a)`) */
const FrameTakers: readonly Identifier[] = [...Identifier.fromAll(PkgName.Base, ['within', 'with', 'subset']), ...Identifier.fromAll(PkgName.Dplyr, ['select', 'rename']), Identifier.make('setNames', PkgName.Stats)];
/** the calls whose named arguments add columns to the data they are given (`mutate(d, c = 1)`) */
const ColumnAdders: readonly Identifier[] = [...Identifier.fromAll(PkgName.Dplyr, ['mutate', 'transmute', 'summarise', 'summarize', 'reframe']), Identifier.make('transform', PkgName.Base)];
/** the formals of calls that name the columns they make, which they take as names, not as reads (`gather(d, key = variable, value = value)`), with their position */
const NewColumnNames: readonly [Identifier, readonly (readonly [string, number])[]][] = [[Identifier.make('gather', PkgName.TidyR), [['key', 1], ['value', 2]]]];
/** the calls giving the rows of the frame they are given with its columns (`filter(d, a > 1)`), where any other call (`pivot_wider(d)`) may give any columns */
const ColumnKeepers: readonly Identifier[] = [...Identifier.fromAll(PkgName.Dplyr, ['filter', 'arrange', 'group_by', 'ungroup', 'rowwise', 'slice', 'slice_head', 'slice_tail', 'slice_min', 'slice_max', 'slice_sample']), ...Identifier.fromAll(PkgName.Utils, ['head', 'tail']), Identifier.make('na.omit', PkgName.Stats)];
/** the calls making a data frame of their named arguments (`data.frame(x = 1)`) */
const FrameMakers: readonly Identifier[] = [Identifier.make('data.frame', PkgName.Base), ...Identifier.fromAll(PkgName.Tibble, ['tibble', 'data_frame'])];
/** the named arguments of {@link FrameMakers} that are options, not columns */
const FrameOptions: ReadonlySet<string> = new Set(['row.names', 'check.rows', 'check.names', 'fix.empty.names', 'stringsAsFactors', '.rows', '.name_repair']);
/** the calls binding other data to the columns of the frame they are given (`merge(d, e)`), as `cbind(d, e)` does, which takes a function as well */
const FrameJoiners: readonly Identifier[] = [Identifier.make('merge', PkgName.Base), ...Identifier.fromAll(PkgName.Dplyr, ['left_join', 'right_join', 'inner_join', 'full_join', 'bind_cols'])];
const ColumnBinder = Identifier.make('cbind', PkgName.Base);
/** the replacement functions naming the columns of a frame (`names(d) <- c("a", "b")`) */
const Namers: readonly Identifier[] = [Identifier.make('names'), Identifier.make('colnames')];
/** the calls fitting a model of a formula, whose prediction for new data (`predict(m, newdata = d)`) finds the variables of the formula in that data */
const ModelFitters: readonly Identifier[] = Identifier.fromAll(PkgName.Stats, ['lm', 'glm']);
const Predictors: readonly Identifier[] = Identifier.fromAll(PkgName.Stats, ['predict', 'predict.lm', 'predict.glm']);
/** the calls giving a data frame of the columns of the one they are given (`as_tibble(d)`) */
const FrameKeepers: readonly Identifier[] = [...[PkgName.Tibble, PkgName.Dplyr].map(p => Identifier.make('as_tibble', p)), Identifier.make('as.data.frame', PkgName.Base)];
/** what a binding does to the columns of the frame it binds, in the order it does it: add one, drop one, or keep only some (`select(d, a, b)`) */
type ColumnOp = { readonly add: string } | { readonly drop: string } | { readonly keep: readonly string[] } | { readonly any: true };
const opColumns = (o: ColumnOp): readonly string[] => 'add' in o ? [o.add] : 'drop' in o ? [o.drop] : 'keep' in o ? o.keep : [];
const PlotState = resource(CellResource.State, 'plot');
/** the state of warnings being errors, which `options(warn = 2)` surely puts the session in */
const WarnsAsErrorsState = resource(CellResource.State, AmbientStateName.warnsAsErrorsSurely.slice(1));
const WarnLevelState = resource(CellResource.State, 'option:warn');
const DeviceState = resource(CellResource.State, AmbientStateName.deviceOpener.slice(1));
/** what `opts_chunk$set` of a knitted cell sets for the cells after it: to run no chunk, or to keep knitting after an error */
const ChunkOptions = { eval: [resource(CellResource.State, 'opts_chunk:eval=FALSE'), NonExecutableEvalValues], error: [resource(CellResource.State, 'opts_chunk:error=TRUE'), ErrorTolerantValues] } as const;
type ChunkOption = keyof typeof ChunkOptions;
/** `knitr::knit_exit()` ends knitting after its chunk, so no chunk after it runs, whatever its options say */
const KnitExitState = resource(CellResource.State, 'knit_exit');
/** the package options of knitr (`opts_knit`) that keep state of a chunk for the next, see {@link RunnerFreshState} */
const KnitOptions: Readonly<Record<string, KnitrOption>> = Object.fromEntries(Object.values(RunnerFreshState).flat().flatMap(f => f.keptBy ?? [])
	.map(o => [o, [resource(CellResource.State, `opts_knit:${o}=TRUE`), ErrorTolerantValues]]));
type KnitrOption = readonly [CellSymbol, ReadonlySet<string>];
const KnitrOptions = new Map<string, Readonly<Record<string, KnitrOption>>>([['opts_chunk', ChunkOptions], ['opts_knit', KnitOptions]]);
const SearchPathEntry = /^search-path:(.+)$/;
const StatedSignatures = statedSignatures();

/** Whether the cell starts with the state `name` afresh, as its runner gives each cell (see {@link RunnerFreshState}), unless the options set in `session` keep it. */
function startsAfresh(runner: CellRunner | undefined, name: string, session: Session = new Map()): boolean {
	const fresh = freshStateOf(runner, name);
	return fresh !== undefined && !(fresh.keptBy ?? []).some(o => session.has(sessionKey(KnitOptions[o][0])));
}

/**
 * The global state a notebook depends on across cells, without its `#`: a keyed entry (`option:digits`), the random seed,
 * or the working directory. The coarse rest (all options, every file, the output stream) would tie every cell to every other.
 */
function trackedState(name: string): string | undefined {
	const bare = name.slice(1);
	return /^(rng|wd)$/.test(bare) || (/^[\w-]+:./.test(bare) && !bare.endsWith(':*') && !bare.startsWith('sink:')) ? bare : undefined;
}

/** whether `ls()` lists every name of the global environment, those starting with a dot only with `all.names = TRUE`, and `undefined` for a call listing only some (`ls(pattern = "^a")`) */
function listsAll(node: RNode<ParentInformation> | undefined): { readonly hidden: boolean } | undefined {
	const args = RFunctionCall.isNamed(node, Identifier.make('ls')) ? node.arguments.map(a => a === EmptyArgument ? undefined : a) : [undefined];
	const all = valueOf(args.find(a => a?.name?.content === 'all.names'));
	return args.every(a => a?.name !== undefined && ['sorted', 'all.names'].includes(a.name.content)) ? { hidden: RLogical.is(all) ? all.content : all?.lexeme === 'T' } : undefined;
}

const clearsName = (e: { readonly except?: readonly BrandedIdentifier[], readonly hidden?: true }, name: string) => !e.except?.includes(name) && (e.hidden === true || !name.startsWith('.'));

const lineCount = (code: string) => code.replace(/\n$/, '').split('\n').length;
/** a cell whose code starts in the line after the fence `head` and is closed by a fence after it */
const fenced = (head: number, code: string, runner: CellRunner, sets?: readonly string[]): NotebookCell => ({ head, from: head + 1, to: head + lineCount(code), tail: head + lineCount(code) + 1, runner, ...sets?.length ? { sets } : {} });
/** the label of a chunk, the first option of its header without a value (`{r setup, echo = FALSE}`) or the option `label` */
function chunkLabel(block: CodeBlock): string | undefined {
	const named = block.options.get('label');
	/* as xfun's `quote_label`: the options after the engine, an unquoted label runs to the last comma before the first `=` (`{{id}}-a`, `sim_(0,1,1)`) */
	const params = /^\{[a-zA-Z0-9_]+(.*)\}\s*$/s.exec(block.header.trim())?.[1].replace(/^[\s,]+|[\s,]+$/g, '') ?? '';
	const first = /^(["'])(.*?)\1\s*(?:,|$)/s.exec(params)?.[2] ?? /^([^'"][^=]*)(?:,|\s*$)/s.exec(params)?.[1];
	const label = (named ?? first)?.trim().replace(/^(["'])(.*)\1$/, '$2');
	return label === undefined || label === '' ? undefined : label;
}
/** the chunk options knitr evaluates after the chunk ran, its default `eval.after` */
const EvalAfter: ReadonlySet<string> = new Set(['fig.cap', 'fig.scap', 'fig.alt']);
/** a knitted chunk, with what its options read */
function chunk(block: CodeBlock, runner: CellRunner, defaults: CodeBlockOptions, given: readonly string[]): NotebookCell {
	const reads = optionReads(block.header);
	const after = uniqueArray([...reads].filter(([o]) => EvalAfter.has(o)).flatMap(([, names]) => names));
	EvalAfter.forEach(o => reads.delete(o));
	const cell = { ...given.length > 0 ? { given } : {}, ...fenced(block.startpos.line - 1, block.code, runner, Object.keys(ChunkOptions).filter(o => block.options.has(o))), ...continuesAfterError(block, defaults) ? { tolerant: true } as const : {} };
	const evaluates = block.options.get('eval');
	const maybe = reads.has('eval') || evaluates !== undefined && !ErrorTolerantValues.has(evaluates) && !NonExecutableEvalValues.has(evaluates);
	return { ...cell, ...reads.size > 0 ? { reads: uniqueArray([...reads.values()].flat()) } : {}, ...after.length > 0 ? { readsAfter: after } : {}, ...maybe ? { maybe: true } as const : {} };
}

/**
 * The code cells of a notebook: the chunks of R Markdown, Quarto, and Sweave, the code cells of a Jupyter notebook,
 * the commands of an R console transcript, or the `# %%` cells of a script. A file that has none is no notebook.
 */
export function notebookCells(file: FlowrFileProvider | undefined, inlineCells: InlineCellGrouping = 'block'): NotebookCell[] {
	if(file instanceof FlowrRMarkdownFile) {
		const defaults = globalChunkOptions(file.rmd.options);
		/* rmarkdown (and quarto, which knits through it) binds `params` before the first chunk if the yaml header declares them, and only then */
		const params = (file.rmd.options as { params?: unknown }).params;
		const given = params === undefined || params === null ? [] : ['params'];
		const text = Map.groupBy(file.rmd.inline.map(i => i.line), line => inlineCells === 'line' ? line : file.rmd.blocks.filter(b => b.startpos.line < line).length);
		const inline = [...text.values()].map(lines => ({ from: lines[0], to: lines[lines.length - 1], inline: true, ...given.length > 0 ? { given } : {} } as const));
		/* knitr stops at a label two chunks with code share, before it runs any chunk (also chunks it does not evaluate count); an empty chunk reuses the code of its label */
		const labels = file.rmd.blocks.map(b => b.code.split('\n').slice(cellOptionLines(b.code).length).join('\n').trim() === '' ? undefined : chunkLabel(b));
		const twice = new Set(labels.filter((l, i) => l !== undefined && labels.indexOf(l) !== i));
		return [...file.rmd.blocks.filter(b => b.code !== '' && isExecutableCell(b, defaults)).map(b => {
			const label = chunkLabel(b);
			const cell = chunk(b, file.runner, defaults, given);
			return label !== undefined && twice.has(label) ? { ...cell, duplicate: label } : cell;
		}), ...inline].sort((a, b) => a.from - b.from);
	}
	if(file instanceof FlowrSweaveFile) {
		return file.rnw.blocks.flatMap(b => b.type === 'content' && b.options.eval !== false && b.content !== '' ? [fenced(b.startLine, b.content, file.runner)] : []);
	}
	if(file instanceof FlowrRSessionFile) {
		return parseRSession(file.rawText()).flatMap(s => s.kind === 'input' && s.lines.some(l => l.trim() !== '') ? [{ from: s.firstLine, to: s.firstLine + s.lines.length - 1 }] : []);
	}
	if(file instanceof FlowrJupyterFile) {
		let line = 1;
		return jupyterCells(file.rawText()).flatMap(([code, source]) => {
			const from = line;
			line += source.split('\n').length;
			return code && source.trim() !== '' ? [{ from, to: line - 1, runner: file.runner }] : [];
		});
	}
	return scriptCells(file?.content().toString() ?? '');
}

/** The `# %%` cells of a script, a `# %% [markdown]` cell holding text. */
export function scriptCells(text: string): NotebookCell[] {
	const rows = text.split(/\r?\n/);
	const heads = rows.flatMap((row, at) => /^#\s?%%/.test(row) ? [at + 1] : []);
	return heads.flatMap((head, i) => {
		let to = (heads[i + 1] ?? rows.length + 1) - 1;
		while(to > head && rows[to - 1].trim() === '') {
			to--;
		}
		return /\[markdown\]/i.test(rows[head - 1]) ? [] : [{ head, from: head + 1, to }];
	});
}

/** The facts of the cells of the analyzed notebook (or of `cells` if given), derived once per analysis from its dataflow graph. */
export function analyzeNotebook(analyzer: ReadonlyFlowrAnalysisProvider, cells?: readonly NotebookCell[], runner?: CellRunner, options: CellFactsOptions = {}): Promise<CellFacts[]> {
	const settled = settledOptions(analyzer, options);
	const compute = async() => {
		const files = analyzer.inspectContext().files;
		const found = (cells ?? [...files.getAllFiles().map(f => notebookCells(f, analyzer.flowrConfig.notebook.inlineCells).map(c => ({ ...c, file: f.path() }))), ...files.loadingOrder.getUnorderedRequests().map(r => r.request === 'text' ? scriptCells(r.content) : [])].find(c => c.length > 0) ?? [])
			.map(c => runner === undefined ? c : runAs(c, runner));
		return found.length === 0 ? [] : cellFacts(found, await analyzer.normalize(), await analyzer.dataflow(), await cellDependencies(analyzer), analyzer.inspectContext(), settled);
	};
	return cells === undefined ? analyzer.derive(factsKey(runner === undefined ? analyzeNotebook : RunnerKeys[runner], settled), compute) : compute();
}

/** How {@link cellFacts} reads what it cannot see. */
export interface CellFactsOptions {
	/** whether a cell evaluating code flowR cannot see may bind any name, `notebook.evalBindsAny` of the configuration if omitted, else off */
	readonly evalBindsAny?: boolean
}
const settledOptions = (analyzer: ReadonlyFlowrAnalysisProvider, options: CellFactsOptions): CellFactsOptions => ({ evalBindsAny: options.evalBindsAny ?? analyzer.flowrConfig.notebook.evalBindsAny ?? false });

/** a key for each runner to keep the facts of a notebook run by a runner other than its own apart, see {@link analyzeNotebook} */
const RunnerKeys: Readonly<Record<CellRunner, object>> = { [CellRunner.Session]: {}, [CellRunner.Knitr]: {}, [CellRunner.Jupyter]: {} };
/* the facts with unseen evals binding any name are derived under keys of their own */
const UnseenEvalKeys = new WeakMap<object, object>();
const factsKey = (key: object, options: CellFactsOptions): object => {
	if(!options.evalBindsAny) {
		return key;
	}
	let other = UnseenEvalKeys.get(key);
	if(other === undefined) {
		UnseenEvalKeys.set(key, other = {});
	}
	return other;
};

/** The cell as `runner` runs it, whatever runs it by its format: a session or Jupyter does not evaluate the chunk options of knitr (`eval = cran`) and runs each cell one asks it to, and binds no `params` as rmarkdown does. A cell that goes on after an error (`error = TRUE`) still does, as flowR reads its code as wrapped in `tryCatch`, which only promises more orders. */
export function runAs(cell: NotebookCell, runner: CellRunner): NotebookCell {
	if(runner === CellRunner.Knitr) {
		return { ...cell, runner };
	}
	const { sets: _s, reads: _r, readsAfter: _a, maybe: _m, given: _g, duplicate: _d, ...rest } = cell;
	return { ...rest, runner };
}

async function cellDependencies(analyzer: ReadonlyFlowrAnalysisProvider): Promise<CellDependencies> {
	const deps = await executeDependenciesQuery({ analyzer }, [{ type: 'dependencies', enabledCategories: ['library', 'read', 'source', 'write'] }]);
	return { libraries: deps.library ?? [], reads: deps.read ?? [], sources: deps.source ?? [], writes: deps.write ?? [] };
}

/** Whether a file another file of the project sources names `path`, so it runs as part of that file. */
const sourcedFile = (path: string, sources: readonly DependencyInfo[]) => sources.some(s => typeof s.value === 'string' && s.value !== '' && path.endsWith(s.value) && !path.endsWith(`${s.value}/`));

/**
 * The files of a project as the units that run one after another, in flowR's loading order: each script or notebook as
 * one cell of all its lines, but not a file another file sources, as it runs as part of that file. A notebook is one unit
 * as a whole, as running a cell, then a whole file, and then another cell is no order anyone means.
 */
export async function projectFiles(analyzer: ReadonlyFlowrAnalysisProvider, everyFile = false): Promise<NotebookCell[]> {
	const files = analyzer.inspectContext().files;
	const sources = everyFile ? [] : (await cellDependencies(analyzer)).sources ?? [];
	return files.loadingOrder.getLoadingOrder().flatMap(r => {
		const file = r.request === 'file' ? files.getFileByPath(r.content) : undefined;
		const text = file === undefined ? '' : 'rawText' in file && typeof file.rawText === 'function' ? String(file.rawText()) : file.content().toString();
		return r.request !== 'file' || sourcedFile(r.content, sources) ? [] : [{ from: 1, to: Math.max(1, lineCount(text)), file: r.content }];
	});
}

/**
 * The facts of the files of the analyzed project as {@link projectFiles}, derived once per analysis. With `everyFile`, each file
 * is a unit of its own, also one another file sources, to show what each file reads of the others rather than how they run.
 */
export function analyzeProject(analyzer: ReadonlyFlowrAnalysisProvider, everyFile = false, options: CellFactsOptions = {}): Promise<CellFacts[]> {
	const settled = settledOptions(analyzer, options);
	return analyzer.derive(factsKey(everyFile ? analyzeEveryFile : analyzeProject, settled), async() => {
		const units = await projectFiles(analyzer, everyFile);
		const deps = await cellDependencies(analyzer);
		return units.length < 2 ? [] : cellFacts(units, await analyzer.normalize(), await analyzer.dataflow(), everyFile ? { ...deps, sources: [] } : deps, analyzer.inspectContext(), settled);
	});
}
/* the key {@link analyzeProject} derives the facts of every file under */
const analyzeEveryFile = (analyzer: ReadonlyFlowrAnalysisProvider) => analyzeProject(analyzer, true);

/** The names of files that run a project as a whole, as `main.R` or a makefile, which say in which order the other files run. */
const EntryFile = /(^|[\\/])(main|run|run_all|runall|make|_targets)\.R$|(^|[\\/])(Makefile|DESCRIPTION)$/i;

/**
 * The file that says in which order the files of a project run, if the project has one: a file named like an entry
 * (`main.R`, `_targets.R`, a makefile, a package's `DESCRIPTION`) in the root of the project, or an order flowR knows for sure, else `undefined`.
 * An entry deeper down (a package in a subfolder) runs only its own part of the project.
 */
export function projectEntry(analyzer: ReadonlyFlowrAnalysisProvider): string | undefined {
	const files = analyzer.inspectContext().files;
	const root = files.root();
	return files.getAllFiles().map(f => f.path()).find(p => EntryFile.test(p) && !/[\\/]/.test(root === undefined ? p : relativeTo(root, p))) ?? (files.loadingOrder.currentKnownOrder() === undefined ? undefined : 'the known loading order');
}

/** What a symbol stands for, said in words: `dplyr` as `package dplyr`, the state `option:digits` as `option digits`, or the name itself. */
export function describeSymbol(symbol: Pick<CellSymbol, 'resource' | 'name'>): string {
	switch(symbol.resource) {
		case CellResource.Package: return `package ${symbol.name}`;
		case CellResource.File:    return `file ${symbol.name}`;
		case CellResource.State:   return symbol.name.replace(/:/g, ' ');
		default:                   return symbol.name;
	}
}

/** What a cell needs, said in words: `mutate (package dplyr)`, `file out`, `option digits`, or the name it reads. */
export function describeNeed(need: Pick<CellNeed, 'name' | 'resource' | 'anyOf'>): string {
	switch(need.resource) {
		case CellResource.Package: return `${need.name} (${need.anyOf.map(describeSymbol).join(' or ')})`;
		case CellResource.File:
		case CellResource.State:   return describeSymbol(need);
		default:                   return need.name;
	}
}

const matches = (want: SymbolKind, have: SymbolKind) => want === SymbolKind.Any || have === SymbolKind.Any || want === have;
/** whether a value of the types `have` is one `want` takes, either of them any if not known */
const fits = (want: RValueTypes | undefined, have: RValueTypes | undefined) => want === undefined || have === undefined || (want & have) !== 0;
/** whether the value a binding holds is one the read takes, as what a call takes of a value without a class may be less */
const takes = (want: Pick<CellSymbol, 'types' | 'plain'>, have: Pick<CellSymbol, 'types' | 'plain'> | undefined) => fits(want.types, have?.types)
	&& (have?.plain !== true || typeof want.plain !== 'number' || fits(want.plain, have.types));
/** a variable is found in the global environment and beside it, where `attach` puts it */
const lookups = (want: CellSymbol): readonly CellResource[] => want.resource === CellResource.Variable ? [CellResource.Variable, CellResource.Attached] : [want.resource];
export const binds = (have: CellSymbol, want: CellSymbol) => lookups(want).includes(have.resource) && have.name === want.name && matches(want.kind, have.kind) && takes(want, have);
const bindsSymbol = (e: CellEffect, want: CellSymbol) => 'binds' in e && binds(e.binds, want);
const provides = (facts: CellFacts, want: CellSymbol) => facts.effects.some(e => bindsSymbol(e, want));
const bindsAnyOf = (e: CellEffect, want: CellSymbol) => 'bindsAny' in e && lookups(want).includes(e.bindsAny);

/** What the dependencies query found that the cells depend on: the packages they attach, the files they read, and the scripts they source. */
export interface CellDependencies {
	readonly libraries: readonly DependencyInfo[]
	readonly reads:     readonly DependencyInfo[]
	readonly sources?:  readonly DependencyInfo[]
	/** the files the calls write, by the path they name if known */
	readonly writes?:   readonly DependencyInfo[]
}

/**
 * What each of the `cells` needs and does, read off the one dataflow graph of the whole notebook: a cell needs what it
 * reads before it binds it itself, the packages its calls come from, the files other cells write, and the global state
 * (options, the seed, the plot, ...) it reads.
 */
export function cellFacts(cells: readonly NotebookCell[], ast: NormalizedAst, df: DataflowInformation, deps: CellDependencies, ctx: ReadOnlyFlowrAnalyzerContext, options: CellFactsOptions = {}): CellFacts[] {
	const graph = df.graph;
	const isCall = (id: NodeId | undefined, proc: BuiltInProcName) => DfgVertex.hasOrigin(graph.getVertex(id ?? ''), proc);
	const lineCell = (id: NodeId) => {
		const node = NodeId.nodeOf(id, ast.idMap);
		const line = SourceRange.getStartLine(SourceRange.fromNode(node));
		return line === undefined ? -1 : cells.findIndex(c => (c.file === undefined || c.file === node?.info.file) && line >= c.from && line <= c.to);
	};
	const sourcedBy = (deps.sources ?? []).flatMap(s => s.nodeId === undefined || typeof s.value !== 'string' || s.value === '' ? [] : [{ file: s.value, by: s.nodeId }]);
	const sourcedAt = (by: NodeId, id: NodeId) => {
		const call = ast.idMap.get(by);
		const at = RFunctionCall.isNamed(call) ? call.functionName.location : undefined;
		return at !== undefined && String(id).includes(`:${at[0]}:${at[1]}-`);
	};
	const evaluatedBy = new Map(graph.verticesOfType(VertexType.FunctionCall).filter(([, v]) => DfgVertex.hasOrigin(v, BuiltInProcName.Eval))
		.flatMap(([id]) => Dataflow.targetsOf(graph, id, EdgeType.Returns).map(t => [t, id] as const)));
	const rootOf = (id: NodeId) => RNode.findEnclosing(id, ast.idMap, n => n.info.parent === undefined);
	const parsedBy = new Map(evaluatedBy.entries().flatMap(([t, by]) => {
		const root = rootOf(t);
		return root === undefined || root === rootOf(by) ? [] : [[root, by] as const];
	}));
	const hostOf = (id: NodeId): NodeId => {
		const by = parsedBy.size === 0 ? undefined : parsedBy.get(rootOf(id) as NodeId);
		return by === undefined ? id : hostOf(by);
	};
	const runnerOf = (at: NodeId, seen = new Set<NodeId>()): NodeId => {
		const id = hostOf(at);
		const file = ast.idMap.get(id)?.info.file;
		const sources = sourcedBy.filter(s => file?.endsWith(s.file) === true && !seen.has(s.by));
		const source = sources.length > 1 ? sources.find(s => sourcedAt(s.by, id)) ?? sources[0] : sources[0];
		return source === undefined ? id : runnerOf(source.by, seen.add(source.by));
	};
	const cellOf = (at: NodeId) => lineCell(runnerOf(at));
	const assigning = (n: RNode<ParentInformation>) => [BuiltInProcName.Assignment, BuiltInProcName.SuperAssignment, BuiltInProcName.Replacement].some(p => isCall(n.info.id, p));
	const doneBy = (id: NodeId): NodeId => {
		for(let n = DfgVertex.isVariableDefinition(graph.getVertex(id)) ? ast.idMap.get(id) : undefined; n !== undefined && (n.info.id === id || RAccess.is(n) || RArgument.is(n) || RFunctionCall.is(n) || RBinaryOp.is(n) || RUnaryOp.is(n) || RPipe.is(n)); n = RNode.directParent(n, ast.idMap)) {
			if(assigning(n)) {
				const around = RNode.directParent(n, ast.idMap);
				return RBinaryOp.is(around) && around.lhs === n ? around.info.id : n.info.id;
			}
		}
		return id;
	};
	const wrappers = new Set<NodeId>();
	const topLevel = (e: RNode<ParentInformation>): readonly RNode<ParentInformation>[] => {
		const inner = valueOf(RFunctionCall.is(e) && cells[lineCell(e.info.id)]?.tolerant ? e.arguments[0] : undefined);
		if(!RExpressionList.is(inner)) {
			return [e];
		}
		wrappers.add(e.info.id);
		return inner.children;
	};
	const unitOf = new Map<NodeId, NodeId>();
	for(const { root } of ast.ast.files) {
		let unit: NodeId | undefined;
		let end = -Infinity;
		for(const e of root.children.flatMap(topLevel)) {
			const [start, , last] = SourceRange.fromNode(e) ?? [Infinity, 0, -Infinity];
			unit = unit === undefined || start > end ? e.info.id : unit;
			end = Math.max(end, last);
			unitOf.set(e.info.id, unit);
		}
	}
	const placeOf = (id: NodeId, done = false): EffectPlace => {
		const runner = runnerOf(id);
		const node = NodeId.nodeOf(runner === id && done ? doneBy(id) : runner, ast.idMap);
		const top = RNode.findEnclosing(runner, ast.idMap, n => unitOf.has(n.info.id));
		return { range: SourceRange.fromNode(node), ...top === undefined ? {} : { unit: unitOf.get(top) } };
	};
	const posOf = (id: NodeId): readonly [number, number, number, number] => SourceRange.fromNode(NodeId.nodeOf(hostOf(id), ast.idMap)) ?? [0, 0, 0, 0];
	const endsBefore = (a: NodeId, b: NodeId) => doneBefore(posOf(a), posOf(b));
	const before = (a: NodeId, b: NodeId) => {
		const [pa, pb] = [posOf(a), posOf(b)];
		return pa[0] - pb[0] || pa[1] - pb[1];
	};
	const raw: { reads: CellRead[], effects: { at: NodeId, inner?: NodeId, effect: CellEffect }[] }[] = cells.map(() => ({ reads: [], effects: [] }));
	const placed = (at: NodeId, e: CellEffect) => ({ at, effect: { ...e, ...placeOf(at, true), ...'binds' in e ? { id: at } : {} } });
	const effect = (at: NodeId | undefined, e: CellEffect) => at === undefined ? undefined : raw[cellOf(at)]?.effects.push(placed(at, e));
	const read = (r: CellRead) => raw[cellOf(r.id)]?.reads.push(r);

	const removed = new Set<NodeId>();
	const qualified = Dataflow.qualifyAll(graph);
	const calledFunction = (id: NodeId) => {
		const call = graph.getVertex(id);
		return qualified.get(id) ?? (DfgVertex.isFunctionCall(call) && Dataflow.origin(graph, id)?.some(o => o.type === OriginType.BuiltInFunctionOrigin) ? call.name : undefined);
	};
	const fileOf = (id: NodeId) => NodeId.nodeOf(id, ast.idMap)?.info.file;
	const bodies = new Set(graph.verticesOfType(VertexType.FunctionDefinition).flatMap(([fn, f]) => [...f.subflow.graph].filter(id => {
		const file = fileOf(id);
		return file === fileOf(fn) || sourcedBy.some(s => file?.endsWith(s.file) === true);
	})));
	const topCalls = (proc?: BuiltInProcName) => graph.verticesOfType(VertexType.FunctionCall).filter(([id, v]) => !bodies.has(id) && (proc === undefined || DfgVertex.hasOrigin(v, proc)));
	const bodyEffects = new DefaultMap<NodeId, { at: NodeId, effect: CellEffect }[]>(() => []);
	const effectOf = (at: NodeId, e: CellEffect) => {
		const fn = bodies.has(at) ? RNode.findEnclosing(at, ast.idMap, RFunctionDefinition.is) : undefined;
		return fn === undefined ? effect(at, e) : bodyEffects.get(fn).push({ at, effect: e });
	};
	const attachedAnywhere = new Set<string>();
	for(const lib of deps.libraries) {
		if(lib.nodeId !== undefined && lib.value !== undefined && attachesPackage(lib)) {
			for(const pkg of [lib.value, ...Dataflow.library.attaches(ctx, lib.value)]) {
				attachedAnywhere.add(pkg);
				effectOf(lib.nodeId, { binds: resource(CellResource.Package, pkg) });
			}
		}
	}
	const scopedCalls = new Set(graph.verticesOfType(VertexType.FunctionCall).filter(([, v]) => DfgVertex.hasOrigin(v, BuiltInProcName.Local) || DfgVertex.hasOrigin(v, BuiltInProcName.With)).map(([id]) => id));
	const scoped = new Set([...scopedCalls]
		.flatMap(id => {
			const call = ast.idMap.get(id);
			return call === undefined ? [] : [...RNode.collectAllIds(call)].filter(inner => inner !== id);
		}));
	const evaluating = (n: RNode<ParentInformation>) => scopedCalls.has(n.info.id) || isCall(n.info.id, BuiltInProcName.Eval);
	const inFrameOf = (value: NodeId, read: NodeId) => {
		const frame = DfgVertex.isVariableDefinition(graph.getVertex(value)) ? undefined : RNode.findEnclosing(value, ast.idMap, evaluating);
		return frame !== undefined && RNode.findEnclosing(read, ast.idMap, n => n.info.id === frame) !== undefined;
	};
	const boundBefore = (definition: NodeId, read: NodeId) => {
		const assignment = DfgVertex.isVariableDefinition(graph.getVertex(definition)) ? Dataflow.targetsOf(graph, definition, EdgeType.DefinedBy).find(t => DfgVertex.isFunctionCall(graph.getVertex(t))) : undefined;
		return assignment === undefined ? before(definition, read) < 0 : endsBefore(assignment, read);
	};
	const calls: NodeId[] = [];
	const inFormula = (id: NodeId) => RNode.findEnclosing(id, ast.idMap, n => (RBinaryOp.is(n) || RUnaryOp.is(n)) && n.operator === '~') !== undefined;
	const formulaPronoun = (name: string, id: NodeId) => /^\.([xy]|\.\d+)?$/.test(name) && inFormula(id);
	/* `curve(sin(x))` evaluates its expression for the values it binds to `x` (or to what `xname` names) itself */
	const curveVariable = (name: string, id: NodeId) => {
		for(let node = ast.idMap.get(id), parent = node && RNode.directParent(node, ast.idMap); node !== undefined && parent !== undefined; node = parent, parent = RNode.directParent(parent, ast.idMap)) {
			const fn = RFunctionCall.is(parent) ? calledFunction(parent.info.id) : undefined;
			if(RFunctionCall.is(parent) && fn !== undefined && Identifier.matches(fn, Identifier.make('curve', PkgName.Graphics))) {
				const args = parent.arguments.flatMap(a => a === EmptyArgument ? [] : [a]);
				const expr = args.find(a => a.name !== undefined && Identifier.getName(a.name.content) === 'expr') ?? args.find(a => a.name === undefined);
				const xname = valueOf(args.find(a => a.name !== undefined && Identifier.getName(a.name.content) === 'xname'));
				return expr === node && name === (RString.is(xname) ? xname.content.str : 'x');
			}
		}
		return false;
	};
	/* the name of a column a call makes (`gather(d, key = variable)`) is no read */
	const newColumnName = (node: RNode<ParentInformation> | undefined) => {
		const arg = RSymbol.is(node) ? RNode.directParent(node, ast.idMap) : undefined;
		const call = RArgument.is(arg) ? RNode.directParent(arg, ast.idMap) : undefined;
		const fn = RFunctionCall.is(call) ? calledFunction(call.info.id) : undefined;
		const formals = fn === undefined ? undefined : NewColumnNames.find(([f]) => Identifier.matches(fn, f))?.[1];
		if(formals === undefined || !RArgument.is(arg) || !RFunctionCall.is(call)) {
			return false;
		}
		const named = arg.name === undefined ? undefined : String(Identifier.getName(arg.name.content));
		/* a piped call is given its data first, so the positions count from the argument after it */
		const positional = call.arguments.filter(a => a !== EmptyArgument && a.name === undefined);
		const parent = RNode.directParent(call, ast.idMap);
		const at = positional.indexOf(arg) + (onMagrittrRhs(call) || RPipe.is(parent) && parent.rhs === call ? 1 : 0);
		return formals.some(([name, position]) => named === name || named === undefined && at === position);
	};
	/* magrittr calls a name standing alone on the right-hand side (`d %>% clean_names` calls `clean_names(d)`) */
	const onMagrittrRhs = (node: RNode<ParentInformation> | undefined) => {
		const arg = node === undefined ? undefined : RNode.directParent(node, ast.idMap);
		const pipe = arg === undefined ? undefined : RNode.directParent(arg, ast.idMap);
		return RFunctionCall.isNamed(pipe) && MagrittrPipes.has(String(Identifier.getName(pipe.functionName.content))) && pipe.arguments[1] === arg
			|| RBinaryOp.is(arg) && MagrittrPipes.has(arg.operator) && arg.rhs === node;
	};
	const pipedFunction = (node: RNode<ParentInformation> | undefined) => RSymbol.is(node) && onMagrittrRhs(node);
	/* magrittr binds `.` to the value piped in for the right-hand side (`ab %>% setdiff(b, .)`) */
	const pipedDot = (name: string, id: NodeId) => {
		for(let node = name === '.' ? ast.idMap.get(id) : undefined, parent = node && RNode.directParent(node, ast.idMap); node !== undefined && parent !== undefined; node = parent, parent = RNode.directParent(parent, ast.idMap)) {
			if(RBinaryOp.is(parent) && MagrittrPipes.has(parent.operator) && parent.rhs === node
				|| RFunctionCall.isNamed(parent) && MagrittrPipes.has(String(Identifier.getName(parent.functionName.content))) && parent.arguments[1] === node) {
				return true;
			}
		}
		return false;
	};
	const resolveInfo = { ...Resolve.info(graph, ctx), idMap: ast.idMap, graph };
	const runsOnce = (loop: NodeId) => {
		const node = ast.idMap.get(loop);
		return RForLoop.is(node) && runsBodyOnce(node, resolveInfo);
	};
	const scopes = cells.map(() => new Set<NodeId>());
	for(const [id] of graph.vertices(true)) {
		if(!bodies.has(id)) {
			scopes[cellOf(id)]?.add(id);
		}
	}
	const values = valueReads(graph, ast, qualified);
	const attachedBy = (o: Origin): Origin => {
		const by = Dataflow.targetsOf(graph, o.id, EdgeType.Reads).find(t => isCall(t, BuiltInProcName.Attach));
		return by === undefined ? o : { type: OriginType.ConstantOrigin, id: by };
	};
	const unknownEffects = new Set(graph.unknownSideEffects.values().map(UnknownSideEffect.id));
	const stopsOn = (id: NodeId): boolean => {
		const at = ast.idMap.get(RNode.findEnclosing(id, ast.idMap, n => RIfThenElse.is(n) || RFunctionCall.isNamed(n, Identifier.make('stopifnot'))) ?? '');
		return RIfThenElse.is(at) ? [at.then, ...at.otherwise === undefined ? [] : [at.otherwise]].some(b => [...RNode.collectAllIds(b)].some(n => RFunctionCall.isNamed(ast.idMap.get(n), Identifier.make('stop')))) : at !== undefined;
	};
	const caught = (id: NodeId): boolean => {
		for(let at = ast.idMap.get(id); at !== undefined;) {
			const parent = RNode.directParent(at, ast.idMap);
			if(RFunctionCall.is(parent) && !wrappers.has(parent.info.id) && isCall(parent.info.id, BuiltInProcName.Try) && parent.arguments.find(a => a !== EmptyArgument) === at
				&& (RFunctionCall.isNamed(parent, Identifier.make('try')) || parent.arguments.some(a => a !== EmptyArgument && a.name?.content === Identifier.make('error')))) {
				return true;
			}
			at = parent;
		}
		return false;
	};
	const asksFor = (condition: RNode<ParentInformation>, name: string) => RFunctionCall.isNamed(condition, Identifier.make('exists')) && condition.arguments.some(a => {
		const value = valueOf(a);
		return RString.is(value) && value.content.str === name;
	});
	const existsGuarded = (id: NodeId, name: string) => RNode.findEnclosing(id, ast.idMap, n => RIfThenElse.is(n) && asksFor(n.condition, name)) !== undefined;
	const bindsIfMissing = (definition: NodeId, name: string) => RNode.findEnclosing(definition, ast.idMap, n => RIfThenElse.is(n) && RUnaryOp.is(n.condition) && n.condition.operator === '!' && asksFor(n.condition.operand, name)
		&& RNode.findEnclosing(definition, ast.idMap, t => t === n.then) !== undefined) !== undefined;
	const argOf = (call: NodeId, names: readonly string[], position?: number) => {
		const vertex = graph.getVertex(call);
		const args = DfgVertex.isFunctionCall(vertex) ? vertex.args.filter(a => a !== EmptyArgument) : [];
		const arg = args.find(a => names.includes(String(a.name))) ?? (position === undefined ? undefined : args.filter(a => a.name === undefined)[position]);
		return arg === undefined ? undefined : valueOf(ast.idMap.get(arg.nodeId));
	};
	const envArgOf = (call: NodeId, position?: number) => argOf(call, ['envir', 'env', 'pos'], position);
	const binderOf = (id: NodeId) => {
		const call = ast.idMap.get(RNode.findEnclosing(id, ast.idMap, n => RFunctionCall.is(n) && (isCall(n.info.id, BuiltInProcName.Assignment) || isCall(n.info.id, BuiltInProcName.ListToEnv) || evaluating(n))) ?? '');
		return RFunctionCall.is(call) ? { call, env: envArgOf(call.info.id, isCall(call.info.id, BuiltInProcName.Assignment) ? 2 : isCall(call.info.id, BuiltInProcName.With) ? 0 : 1) } : undefined;
	};
	const envReadBy = (id: NodeId) => {
		const call = RNode.findEnclosing(id, ast.idMap, n => n.info.id !== id && evaluating(n));
		const env = call === undefined ? undefined : envArgOf(call, isCall(call, BuiltInProcName.With) ? 0 : 1);
		return env === undefined || RNode.collectAllIds(env).has(id) ? undefined : env;
	};
	const bindsGlobally = (id: NodeId) => {
		const binder = binderOf(id);
		return Dataflow.definedBySuperAssignment(graph, id) || (binder?.env !== undefined ? namesGlobal(binder.env) : !scoped.has(id) && !isCall(binder?.call.info.id, BuiltInProcName.ListToEnv)
			&& !Dataflow.targetsOf(graph, id, EdgeType.DefinedBy).some(t => inOtherEnvironment(graph.getVertex(t), ast)));
	};
	const parentOf = (node: RNode<ParentInformation> | undefined): EnvParent => RFunctionCall.isNamed(node, Identifier.make('emptyenv')) ? EnvParent.Empty : RFunctionCall.isNamed(node, Identifier.make('baseenv')) ? EnvParent.Base : EnvParent.Global;
	const parents = new DefaultMap<string, EnvParent[]>(() => []);
	for(const [id, vertex] of graph.verticesOfType(VertexType.VariableDefinition).filter(([id]) => !bodies.has(id) && bindsGlobally(id))) {
		const value = vertex.source?.length === 1 ? ast.idMap.get(vertex.source[0]) : undefined;
		const replaces = Dataflow.targetsOf(graph, id, EdgeType.DefinedBy).map(t => graph.getVertex(t)).some(t => DfgVertex.isFunctionCall(t) && Identifier.getName(t.name) === 'parent.env<-');
		const made = value === undefined ? undefined : graph.getVertex(value.info.id);
		const parent = replaces ? parentOf(value) : DfgVertex.hasOrigin(made, BuiltInProcName.NewEnv) ? parentOf(argOf(value?.info.id ?? '', ['parent'], 1))
			: DfgVertex.hasOrigin(made, BuiltInProcName.ListToEnv) && envArgOf(value?.info.id ?? '', 1) === undefined ? parentOf(argOf(value?.info.id ?? '', ['parent']))
				: newListEnvironment(value, graph) !== undefined ? EnvParent.Empty : EnvParent.Other;
		if(replaces || vertex.par !== true) {
			parents.get(RString.unquote(NodeId.recoverName(id, ast.idMap) ?? '')).push(parent);
		}
	}
	const isolation = (frame: string | undefined): EnvParent | undefined => {
		const all = frame === undefined ? [] : parents.get(frame);
		return all.length === 0 || all.some(p => p === EnvParent.Other || p === EnvParent.Global) ? undefined : all.includes(EnvParent.Base) ? EnvParent.Base : EnvParent.Empty;
	};
	const environments = new Set(parents.entries().filter(([, all]) => !all.includes(EnvParent.Other)).map(([name]) => name));
	const isolated = (env: RNode<ParentInformation> | undefined) => isolation(rootFrame(env)) !== undefined;
	const attachedWhen = (attach: NodeId, name: string) => {
		const frame = isCall(attach, BuiltInProcName.Attach) ? rootFrame(argOf(attach, ['what'], 0)) : undefined;
		return frame !== undefined && environments.has(frame) ? { when: column(frame, name) } : {};
	};
	/* the cells with sources flowR cannot see into, with the calls that run them */
	const unseenSources = new Map<CellIndex, NodeId[]>();
	const addSource = (id: NodeId) => unseenSources.set(cellOf(id), [...unseenSources.get(cellOf(id)) ?? [], id]);
	/* `source` handed to the apply family (`lapply(files, source)`) is called as the value it reads, not by its name */
	const readsBuiltIn = (id: NodeId, vertex: DataflowGraphVertexInfo, name: string) => DfgVertex.isFunctionCall(vertex) && Dataflow.targetsOf(graph, id, EdgeType.Reads).some(t => NodeId.isBuiltIn(t) && NodeId.fromBuiltIn(t) === name);
	const sources = (id: NodeId, vertex: DataflowGraphVertexInfo) => DfgVertex.hasOrigin(vertex, BuiltInProcName.Source) || readsBuiltIn(id, vertex, 'source');
	/* `load` called but by name binds in the frame calling it, unless told the global environment (`lapply(files, load, .GlobalEnv)`) */
	const loadsGlobally = (vertex: DataflowGraphVertexInfo) => {
		const second = DfgVertex.isFunctionCall(vertex) ? vertex.args.filter(FunctionArgument.isPositional)[1] : undefined;
		const value = second === undefined ? undefined : valueOf(ast.idMap.get(second.nodeId));
		return inGlobalEnvironment(vertex, ast) ?? (value !== undefined && namesGlobal(value));
	};
	/* the sources and loads to the global environment flowR cannot see into within function bodies, which the cells calling the function run */
	const sourcesInBodies: NodeId[] = [];
	const loadsInBodies: NodeId[] = [];
	/* the calls of each cell into code flowR cannot see, which read the graphics state without being stated to draw (`quantro::matdensity(x)`), and so may open a plot */
	const opaque = cells.map((): { at: NodeId, inner: NodeId }[] => []);
	/* the calls within function bodies of names nothing defines, which the body resolves only once called, and so may draw as well */
	const opaqueInBodies = graph.verticesOfType(VertexType.FunctionCall).filter(([id, v]) => bodies.has(id) && Array.isArray(v.origin) && v.origin.every(o => o === 'function')
		&& Identifier.getNamespace(v.name) === undefined && Dataflow.targetsOf(graph, id, EdgeType.Calls).length === 0 && Dataflow.targetsOf(graph, id, EdgeType.Reads).every(t => !NodeId.isBuiltIn(t))).map(([id]) => id).toArray();
	for(const [id, vertex] of graph.vertices(true)) {
		const loads = DfgVertex.hasOrigin(vertex, BuiltInProcName.Load) || readsBuiltIn(id, vertex, 'load') && loadsGlobally(vertex);
		/* evaluating code flowR cannot see (`eval(parse(text = sprintf("%s_n = 1", x)))`) may bind any name, as a load does */
		const evaluatesUnseen = options.evalBindsAny === true && DfgVertex.hasOrigin(vertex, BuiltInProcName.Eval) && unknownEffects.has(id);
		const into = loads || evaluatesUnseen ? CellResource.Variable : DfgVertex.hasOrigin(vertex, BuiltInProcName.Attach) ? CellResource.Attached : undefined;
		if(unknownEffects.has(id) && bodies.has(id) && (DfgVertex.hasOrigin(vertex, BuiltInProcName.Load) || readsBuiltIn(id, vertex, 'load')) && loadsGlobally(vertex)) {
			loadsInBodies.push(id);
		}
		const unknown = unknownEffects.has(id) && !bodies.has(id) && !inOtherEnvironment(vertex, ast);
		if(unknown && sources(id, vertex)) {
			addSource(id);
		} else if(unknownEffects.has(id) && bodies.has(id) && !inOtherEnvironment(vertex, ast) && sources(id, vertex)) {
			sourcesInBodies.push(id);
		}
		if(unknown && into !== undefined) {
			effect(id, { bindsAny: into, ...evaluatesUnseen ? { maybe: true } as const : {} });
		} else if(into === CellResource.Attached) {
			attachedNames(graph, ast, id).forEach(name => effectOf(id, { binds: resource(CellResource.Attached, name), ...attachedWhen(id, name) }));
		}
		if(DfgVertex.isFunctionCall(vertex) && DfgVertex.hasOrigin(vertex, BuiltInProcName.Rm) && (!bodies.has(id) || inGlobalEnvironment(vertex, ast) === true)) {
			const remove = scoped.has(id) || inOtherEnvironment(vertex, ast) ? () => undefined : (e: CellEffect) => effectOf(id, e);
			for(const arg of vertex.args.filter(FunctionArgument.isPositional)) {
				const name = RString.unquote(NodeId.recoverName(arg.nodeId, ast.idMap) ?? '');
				if(name !== '') {
					removed.add(arg.nodeId);
					remove({ removes: resource(CellResource.Variable, name) });
				}
			}
			const value = argOf(id, ['list']);
			const setdiff = RFunctionCall.isNamed(value, Identifier.make('setdiff')) ? value : undefined;
			const listed = listsAll(setdiff === undefined ? value : valueOf(setdiff.arguments[0]));
			if(listed !== undefined) {
				remove({ clears: true, ...setdiff === undefined ? {} : { except: setdiff.arguments.slice(1).flatMap(a => a === EmptyArgument ? [] : [...RNode.collectAllIds(a)].map(i => ast.idMap.get(i)).filter(RString.is).map(n => n.content.str)) }, ...listed.hidden ? { hidden: true } : {} });
			} else {
				stringsOf(value).forEach(name => remove({ removes: resource(CellResource.Variable, name) }));
			}
		}
	}
	for(const [id, vertex] of graph.verticesOfType(VertexType.FunctionCall).filter(([id]) => cells[cellOf(id)]?.runner === CellRunner.Knitr)) {
		const node = ast.idMap.get(id);
		if(Identifier.getName(vertex.name) === 'knit_exit' && (vertex.cds?.length ?? 0) === 0 && !bodies.has(id)) {
			effect(id, { binds: KnitExitState });
		}
		const fn = RFunctionCall.isUnnamed(node) ? node.calledFunction : undefined;
		const options = RAccess.isNamed(fn) && RSymbol.is(fn.accessed) && fn.access[0].value?.lexeme === 'set' ? KnitrOptions.get(String(Identifier.getName(fn.accessed.content))) : undefined;
		if(!RFunctionCall.isUnnamed(node) || options === undefined) {
			continue;
		}
		for(const arg of node.arguments.flatMap(a => {
			const value = valueOf(a);
			return a !== EmptyArgument && a.name === undefined && RFunctionCall.isNamed(value, Identifier.make('list')) ? value.arguments : [a];
		})) {
			const option = arg === EmptyArgument ? undefined : Object.hasOwn(options, String(arg.name?.content)) ? options[String(arg.name?.content)] : undefined;
			const value = valueOf(arg);
			const constant = RLogical.is(value) || RSymbol.is(value) && (value.lexeme === 'T' || value.lexeme === 'F');
			if(option !== undefined) {
				if(!constant || option[1].has(value.lexeme)) {
					effect(id, { binds: option[0] });
				} else if(!bodies.has(id)) {
					effect(id, { removes: option[0] });
				}
			}
		}
	}
	const promises = new Map(graph.verticesOfType(VertexType.FunctionCall).flatMap(([id]) => {
		const promise = FunctionSemantics.call.quoted.promiseOf(graph, id);
		return promise === undefined ? [] : [[promise.promise, promise.binding] as const];
	}));
	const forcedAt = new DefaultMap<NodeId, NodeId[]>(binding => {
		const name = RString.unquote(NodeId.recoverName(binding, ast.idMap) ?? '');
		return graph.verticesOfType(VertexType.Use).filter(([id]) => !bodies.has(id) && NodeId.recoverName(id, ast.idMap) === name
			&& (definedBy(graph, id).length === 0 || Dataflow.targetsOf(graph, id, EdgeType.Reads).includes(binding))).map(([id]) => id).toArray();
	});
	const runsAt = (id: NodeId): readonly NodeId[] => {
		const promise = promises.size === 0 ? undefined : RNode.findEnclosing(id, ast.idMap, n => promises.has(n.info.id));
		if(promise !== undefined) {
			return forcedAt.get(promises.get(promise) as NodeId);
		}
		if(RNode.findEnclosing(id, ast.idMap, n => isCall(n.info.id, BuiltInProcName.Quote)) === undefined) {
			return [id];
		}
		const evaluated = RNode.findEnclosing(id, ast.idMap, n => evaluatedBy.has(n.info.id));
		return evaluated === undefined ? [] : [evaluatedBy.get(evaluated) as NodeId];
	};
	const dataOf = (id: NodeId): RNode<ParentInformation> | undefined => {
		for(let from = ast.idMap.get(id), at = from === undefined ? undefined : RNode.directParent(from, ast.idMap); at !== undefined; from = at, at = RNode.directParent(at, ast.idMap)) {
			if(!RFunctionCall.is(at)) {
				continue;
			}
			const args = at.arguments.flatMap(a => a === EmptyArgument || a === from ? [] : [a]);
			const named = args.find(a => a.name !== undefined && ['data', '.data', 'envir', 'env'].includes(String(Identifier.getName(a.name.content))));
			const pipe = RNode.directParent(at, ast.idMap);
			const piped = (RPipe.is(pipe) || RBinaryOp.is(pipe) && pipe.operator === '%>%') && pipe.rhs === at ? (RArgument.is(pipe.lhs) ? pipe.lhs.value : pipe.lhs) : undefined;
			if(named !== undefined && !(RSymbol.is(named.value) && named.value.lexeme === '.')) {
				return named.value;
			} else if(piped !== undefined) {
				return piped;
			}
			const first = at.arguments[0] === from && !inFormula(id) ? undefined : args.find(a => a.name === undefined);
			if(first?.value !== undefined && !maskedBy(at.info.id, first.value.info.id)) {
				return first.value;
			}
		}
		return undefined;
	};
	const partly = (id: NodeId) => {
		const v = graph.getVertex(id);
		return DfgVertex.isVariableDefinition(v) && v.par === true;
	};
	const loadsOf = (ids: readonly NodeId[], seen = new Set<NodeId>()): NodeId[] => ids.filter(id => !seen.has(id) && seen.add(id))
		.flatMap(id => isCall(id, BuiltInProcName.Library) ? [id] : partly(id) ? loadsOf(Dataflow.targetsOf(graph, id, EdgeType.Reads), seen) : []);
	// a loop quotes its body as well (`for (i in x) f(i)`), but runs it in the environment it is in, which is no data mask
	/* whether the definition binds a data.table: what a function of data.table made, kept through changing part of it (`dt$grp <- 1`) or binding it anew; once per definition, a definition being asked already counting as none */
	const dataTableDefs = new Map<NodeId, boolean>();
	const bindsDataTable = (def: NodeId): boolean => {
		const known = dataTableDefs.get(def);
		if(known !== undefined) {
			return known;
		}
		dataTableDefs.set(def, false);
		const node = ast.idMap.get(def);
		const assignment = node === undefined ? undefined : RNode.directParent(node, ast.idMap);
		const value = RBinaryOp.is(assignment) && assignment.lhs === node ? assignment.rhs : undefined;
		const fn = RFunctionCall.is(value) ? calledFunction(value.info.id) : undefined;
		const result = fn !== undefined && Identifier.getNamespace(fn) === 'data.table' || RSymbol.is(value) && holdsDataTable(value)
			|| Dataflow.targetsOf(graph, def, EdgeType.Reads).some(t => DfgVertex.isVariableDefinition(graph.getVertex(t)) && bindsDataTable(t));
		dataTableDefs.set(def, result);
		return result;
	};
	const holdsDataTable = (symbol: RNode<ParentInformation>): boolean => RSymbol.is(symbol)
		&& (Dataflow.origin(graph, symbol.info.id) ?? []).some(o => o.type === OriginType.ReadVariableOrigin && bindsDataTable(o.id));
	/* data.table evaluates the index of `dt[i, j]` within the table */
	const inDataTableIndex = (id: NodeId) => {
		for(let node = ast.idMap.get(id), parent = node && RNode.directParent(node, ast.idMap); node !== undefined && parent !== undefined; node = parent, parent = RNode.directParent(parent, ast.idMap)) {
			if(RAccess.is(parent) && parent.operator === '[' && parent.accessed !== node && holdsDataTable(parent.accessed)) {
				return true;
			}
		}
		return false;
	};
	const masked = (id: NodeId) => inDataTableIndex(id) || graph.edgesTo(id).entries().some(([from, e]) => DfEdge.includesType(e, EdgeType.NonStandardEvaluation) && DfgVertex.isFunctionCall(graph.getVertex(from)) && !RLoopConstructs.is(ast.idMap.get(from)))
		|| Dataflow.targetsOf(graph, id, EdgeType.Reads).some(t => {
			const data = dataOf(id);
			return data !== undefined && (t === data.info.id || t === data.info.parent);
		});
	const maskedBy = (call: NodeId, id: NodeId) => {
		const edge = graph.edgesTo(id).get(call);
		return edge !== undefined && DfEdge.includesType(edge, EdgeType.NonStandardEvaluation);
	};
	const accepted = (id: NodeId): Pick<CellSymbol, 'types' | 'plain'> => {
		const node = ast.idMap.get(id);
		const arg = node === undefined ? undefined : RNode.directParent(node, ast.idMap);
		const call = RArgument.is(arg) && arg.info.parent !== undefined ? graph.getVertex(arg.info.parent) : undefined;
		const info = DfgVertex.isFunctionCall(call) ? ctx.functionInfo(call.name) : undefined;
		const formal = info === undefined || !DfgVertex.isFunctionCall(call) ? undefined
			: MatchArgs.toSpec(call.args, Object.fromEntries(info.parameters.map(p => [p, p]))).entries().find(([, ids]) => ids.some(a => a === id || a === arg?.info.id))?.[0];
		const claim = formal === undefined ? undefined : info?.contract?.formals?.[formal];
		const plain = claim?.unclassedTypes ?? claim?.types;
		return { ...claim?.types === undefined || info?.contract?.dispatches === formal ? {} : { types: typeBitsOf(claim.types) }, ...plain === undefined ? {} : { plain: typeBitsOf(plain) } };
	};
	const takesNoFunction = (id: NodeId) => !takes(accepted(id), { types: RValueType.Function, plain: true });
	const guardFacts = guardFactsOf(ctx);
	/** the types of what a definition assigns, read off its own value only: a constant or a function, which have no class, or what a function of R is stated to return */
	const valueTypes = (id: NodeId): Pick<CellSymbol, 'types' | 'plain'> | undefined => {
		const value = Dataflow.assignedValueOf(id, graph);
		const vertex = value === undefined ? undefined : graph.getVertex(value);
		const node = value === undefined ? undefined : ast.idMap.get(value);
		const plain = DfgVertex.isFunctionDefinition(vertex) ? RValueType.Function : RNumber.is(node) ? node.content.complexNumber ? RValueType.Complex : node.content.markedAsInt ? RValueType.Integer : RValueType.Double
			: RString.is(node) ? RValueType.Character : RLogical.is(node) ? RValueType.Logical : undefined;
		if(plain !== undefined) {
			return { types: plain, plain: true };
		}
		const fn = value === undefined ? undefined : calledFunction(value);
		const facts = fn === undefined || Identifier.getNamespace(fn) !== undefined && !isBaseRPackage(String(Identifier.getNamespace(fn))) ? undefined : guardFacts(Identifier.getName(fn));
		const returned = facts?.pkg === undefined ? facts?.returns : undefined;
		return typeof returned === 'object' && returned.dispatchesOn === undefined ? { types: returned.types } : undefined;
	};
	const data = new Set(graph.vertices(true).flatMap(([id, vertex]) => {
		const fn = DfgVertex.isFunctionCall(vertex) ? calledFunction(id) : undefined;
		const first = fn !== undefined && DfgVertex.isFunctionCall(vertex) && [...FrameTakers, ...ColumnAdders, ...FrameJoiners].some(f => Identifier.matches(fn, f)) ? vertex.args.find(FunctionArgument.isPositional) : undefined;
		if(first !== undefined) {
			return [first.nodeId];
		}
		const node = ast.idMap.get(id);
		const parent = node === undefined ? undefined : RNode.directParent(node, ast.idMap);
		return masked(id) ? [dataOf(id)?.info.id] : RAccess.is(parent) && parent.accessed === node ? [id] : [];
	}));
	const bindings: { at: NodeId, frame: string, ops: readonly ColumnOp[], keeps: boolean }[] = [];
	for(const [id, vertex] of topCalls(BuiltInProcName.Rm)) {
		const env = envArgOf(id);
		for(const arg of RSymbol.is(env) ? vertex.args.filter(FunctionArgument.isPositional) : []) {
			bindings.push({ at: id, frame: String(Identifier.getName((env as RSymbol<ParentInformation>).content)), ops: [{ drop: RString.unquote(NodeId.recoverName(arg.nodeId, ast.idMap) ?? '') }], keeps: true });
		}
	}
	const lookupOf = (id: NodeId): CellRead | undefined => {
		const node = ast.idMap.get(id);
		const named = RFunctionCall.is(node) && isCall(id, BuiltInProcName.Get) ? valueOf(node.arguments.find(a => a !== EmptyArgument)) : undefined;
		if(!RString.is(named)) {
			return undefined;
		}
		const asks = (RFunctionCall.isNamed(node, Identifier.make('exists')) || RFunctionCall.isNamed(node, Identifier.make('get0'))) && !stopsOn(id);
		const ofR = baseRExportOwner(named.content.str) !== undefined;
		return { ...variable(named.content.str, SymbolKind.Any), id, call: false, data: envArgOf(id, 1)?.info.id, ...asks || ofR ? { soft: true } : {} };
	};
	const lookedUp = new Set(graph.verticesOfType(VertexType.FunctionCall).filter(([, v]) => DfgVertex.hasOrigin(v, BuiltInProcName.Get))
		.flatMap(([, v]) => v.args.filter(a => a !== EmptyArgument).slice(0, 1).map(a => a.nodeId)));
	for(const [id, vertex, at] of graph.vertices(true).flatMap(([id, vertex]) => runsAt(id).map(at => [id, vertex, at] as const))) {
		const c = cellOf(at);
		if(c < 0 || removed.has(id) || bodies.has(id) || lookedUp.has(id) || RArgument.is(ast.idMap.get(id)) && !DfgVertex.isVariableDefinition(vertex)) {
			continue;
		}
		const name = DfgVertex.isFunctionCall(vertex) ? Identifier.getName(vertex.name) : NodeId.recoverName(id, ast.idMap);
		const node = ast.idMap.get(id);
		if(name === undefined || RSymbol.is(node) && Identifier.getNamespace(node.content) !== undefined || formulaPronoun(name, id) || pipedDot(name, id) || newColumnName(node) || curveVariable(name, id)) {
			continue;
		}
		const partial = partly(id);
		const piped = DfgVertex.isVariableDefinition(vertex) && graph.ingoingEdges(id)?.entries().some(([from, e]) => DfEdge.includesType(e, EdgeType.Reads) && DfEdge.includesType(e, EdgeType.Argument)
			&& !isCall(from, BuiltInProcName.Replacement)) === true;
		if(DfgVertex.isVariableDefinition(vertex)) {
			if(bindsGlobally(id)) {
				const element = partial ? replacedElement(id, ast) : undefined;
				const { kind, fns } = partial ? { kind: SymbolKind.Any, fns: element === undefined ? [] : boundValue(graph, element.value).fns.map(h => ({ fn: h.fn, at: element.at })) } : boundValue(graph, id);
				const value = fns.length === 0 || partial ? undefined : Dataflow.assignedValueOf(id, graph);
				const alias = value === undefined || !DfgVertex.isUse(graph.getVertex(value)) ? undefined : ast.idMap.get(value);
				const types = partial ? undefined : valueTypes(id);
				effect(at, { binds: { ...variable(RString.unquote(name), kind), ...types }, ...fns.length > 0 ? { fns } : {}, ...partial ? { part: element?.at ?? true } : {}, ...RSymbol.is(alias) && Identifier.getNamespace(alias.content) === undefined ? { alias: alias.lexeme } : {} });
				bindings.push({ at, frame: RString.unquote(name), ...addedColumns(id, graph, ast, calledFunction, partial || piped, attachedAnywhere) });
			} else {
				const env = binderOf(id)?.env;
				if(RSymbol.is(env)) {
					bindings.push({ at, frame: String(Identifier.getName(env.content)), ops: [{ add: RString.unquote(name) }], keeps: true });
				}
			}
			if(!piped && !partial) {
				continue;
			}
		}
		const call = DfgVertex.isFunctionCall(vertex) || pipedFunction(node);
		const assignment = DfgVertex.hasOrigin(vertex, BuiltInProcName.Assignment) || DfgVertex.hasOrigin(vertex, BuiltInProcName.SuperAssignment);
		const written = RBinaryOp.is(node) ? Identifier.make(node.operator) : RFunctionCall.isNamed(node) ? Identifier.getName(node.functionName.content) : undefined;
		const callee = DfgVertex.isFunctionCall(vertex) ? vertex.name : undefined;
		if(call && assignment && written !== undefined && written !== Identifier.getName(callee)) {
			read({ ...variable(String(written), SymbolKind.Function), id: at, call: true });
		}
		if(!call && !partial && !piped && !DfgVertex.isUse(vertex) || call && (assignment || Identifier.getNamespace(callee) !== undefined)) {
			continue;
		}
		const user = (partial || piped ? Dataflow.targetsOf(graph, id, EdgeType.Reads).filter(t => DfgVertex.isVariableDefinition(graph.getVertex(t)) || isCall(t, BuiltInProcName.Library)).map((target): Origin => ({ type: OriginType.ReadVariableOrigin, id: target })) : definedBy(graph, id)).map(attachedBy)
			.filter(o => !inFormula(id) || !isCall(o.id, BuiltInProcName.Library))
			.filter(o => !call || RNode.findEnclosing(o.id, ast.idMap, n => n.info.id === id) === undefined);
		const kind = call ? SymbolKind.Function : values.has(id) || data.has(id) ? SymbolKind.Value : SymbolKind.Any;
		const lookup = call ? lookupOf(id) : undefined;
		if(call && lookup !== undefined) {
			const target = DfgVertex.isFunctionCall(vertex) ? vertex.args.find(a => a !== EmptyArgument) : undefined;
			const resolved = target === undefined ? [] : definedBy(graph, target.nodeId);
			if(resolved.length === 0 || isolated(envArgOf(id, 1)) || resolved.some(o => cellOf(o.id) !== c || before(o.id, id) > 0)) {
				read(lookup);
			}
		}
		if(call) {
			calls.push(id);
		}
		const ownBefore = (o: { id: NodeId }) => cellOf(o.id) === c && (boundBefore(o.id, at) || inFrameOf(o.id, id));
		const local = (o: { id: NodeId }) => ownBefore(o) && (vertex.cds !== undefined || unconditional(graph, o.id, runsOnce) || bindsIfMissing(o.id, name));
		const dominates = (o: { id: NodeId }) => local(o) && !bodies.has(o.id) && (unconditional(graph, o.id, runsOnce, vertex.cds) || bindsIfMissing(o.id, name));
		const own = user.filter(o => ownBefore(o) && !bodies.has(o.id) && (!existsGuarded(o.id, name) || bindsIfMissing(o.id, name)));
		if((!user.every(local) && !user.some(dominates) || user.length === 0 || isolated(envReadBy(id))) && node !== undefined && !RFunctionCall.isUnnamed(node)) {
			const lazy = loadsOf(user.map(o => o.id)).flatMap(l => raw[cellOf(l)]?.effects
				.flatMap(e => e.at === l && 'binds' in e.effect && e.effect.binds.resource === CellResource.Package ? [e.effect.binds] : []) ?? []);
			read({ ...variable(name, kind), id: at, call, data: envReadBy(id)?.info.id, ...existsGuarded(id, name) || caught(id) || own.length > 0 ? { soft: true } : {}, ...partial ? { changes: true } : {}, ...lazy.length > 0 ? { or: lazy } : {} });
			const assigned = user.some(o => o.type === OriginType.ReadVariableOrigin);
			for(const o of assigned ? [] : user.filter(o => !local(o) && !isAssigned(graph, o.id) && !isCall(o.id, BuiltInProcName.Library))) {
				effect(o.id, { binds: { resource: CellResource.Attached, name, kind }, ...attachedWhen(o.id, name) });
			}
		}
	}
	for(const [id] of topCalls(BuiltInProcName.Access)) {
		const node = ast.idMap.get(id);
		if(!RAccess.is(node) || node.operator !== '[' || !RSymbol.is(node.accessed)) {
			continue;
		}
		const { names, rows } = indexedColumns(node);
		for(const name of rows && names.length < 2 ? [] : names) {
			read({ ...variable(name, SymbolKind.Value), id, call: false, data: node.accessed.info.id, column: true });
		}
	}
	const madeColumns = (node: RNode<ParentInformation> | undefined, seen: ReadonlySet<NodeId> = new Set()): readonly string[] | undefined => {
		if(RSymbol.is(node)) {
			const origins = Dataflow.origin(graph, node.info.id) ?? [];
			if(origins.length === 0) {
				return datasetShape(Identifier.getName(node.content))?.columns;
			}
			return meetColumns(origins.map(o => o.type === OriginType.ReadVariableOrigin ? columnsAt(o.id, seen) : undefined));
		}
		return RFunctionCall.is(node) && isCall(node.info.id, BuiltInProcName.NewEnv) ? [] : frameColumns(node, RFunctionCall.is(node) ? calledFunction(node.info.id) : undefined);
	};
	/*
	 * the columns at a definition, kept while the known bindings stay the same: an answer that cut a cycle short at some
	 * definitions on the path holds wherever those definitions are on the path again (the same on every such path)
	 */
	const knownColumns = new Map<NodeId, { readonly bindings: number, readonly columns: readonly string[] | undefined, readonly cutAt: ReadonlySet<NodeId> }>();
	let cutAt = new Set<NodeId>();
	const columnsAt = (def: NodeId, seen: ReadonlySet<NodeId>): readonly string[] | undefined => {
		if(seen.has(def)) {
			cutAt.add(def);
			return undefined;
		}
		const known = knownColumns.get(def);
		if(known !== undefined && known.bindings === bindings.length && [...known.cutAt].every(c => seen.has(c))) {
			known.cutAt.forEach(c => cutAt.add(c));
			return known.columns;
		}
		const outer = cutAt;
		cutAt = new Set();
		const columns = columnsAtOnce(def, seen);
		cutAt.delete(def);
		knownColumns.set(def, { bindings: bindings.length, columns, cutAt });
		cutAt.forEach(c => outer.add(c));
		cutAt = outer;
		return columns;
	};
	const columnsAtOnce = (def: NodeId, seen: ReadonlySet<NodeId>): readonly string[] | undefined => {
		const path = new Set(seen).add(def);
		const target = ast.idMap.get(def);
		const assignment = target === undefined ? undefined : RNode.directParent(target, ast.idMap);
		const binding = bindings.find(b => b.at === def && b.frame === RString.unquote(NodeId.recoverName(def, ast.idMap) ?? ''));
		const assigned = RBinaryOp.is(assignment) && assignment.lhs.info.id === def && isCall(assignment.info.id, BuiltInProcName.Assignment);
		const from = assigned ? madeColumns(binding?.keeps === true ? rootData(assignment.rhs) : assignment.rhs, path)
			: meetColumns(Dataflow.targetsOf(graph, def, EdgeType.Reads).filter(t => DfgVertex.isVariableDefinition(graph.getVertex(t))).map(t => columnsAt(t, path)));
		return (binding?.ops ?? []).reduce<readonly string[] | undefined>((have, o) => 'any' in o ? undefined : 'keep' in o ? o.keep : have === undefined ? undefined : 'add' in o ? uniqueArray([...have, o.add]) : have.filter(c => c !== o.drop), from);
	};
	const builtIns = builtInLookup(ctx);
	const objectStates = new Set<string>();
	for(const [id, vertex] of topCalls()) {
		const stated = builtIns(qualified.get(id) ?? vertex.name)?.objectState
			?? attachedAnywhere.values().map(p => builtIns(Identifier.make(Identifier.getName(vertex.name), p as BrandedNamespace))?.objectState).find(s => s !== undefined);
		const first = vertex.args.find(a => a !== EmptyArgument);
		const object = stated === undefined || first === undefined ? undefined : valueOf(ast.idMap.get(first.nodeId));
		if(stated === undefined || !RSymbol.is(object)) {
			continue;
		}
		const state = (name: string) => resource(CellResource.ObjectState, `${Identifier.getName(object.content)}#${name}`);
		if(stated.needs !== undefined) {
			read({ ...state(stated.needs), id, call: false });
			objectStates.add(state(stated.needs).name);
		}
		if(stated.sets !== undefined) {
			effect(id, { binds: state(stated.sets) });
			objectStates.add(state(stated.sets).name);
		}
	}
	for(const { at, frame } of bindings.filter(b => !b.keeps)) {
		objectStates.values().filter(s => s.startsWith(`${frame}#`)).forEach(s => effect(at, { removes: resource(CellResource.ObjectState, s) }));
	}
	const termsOf = (def: NodeId): readonly string[] | undefined => {
		const target = ast.idMap.get(def);
		const assignment = target === undefined ? undefined : RNode.directParent(target, ast.idMap);
		const fit = RBinaryOp.is(assignment) && assignment.lhs.info.id === def ? assignment.rhs : undefined;
		const fn = RFunctionCall.is(fit) ? calledFunction(fit.info.id) : undefined;
		const formula = fn !== undefined && ModelFitters.some(m => Identifier.matches(fn, m)) && RFunctionCall.is(fit)
			? valueOf(fit.arguments.flatMap(a => a === EmptyArgument ? [] : [a]).find(a => a.name === undefined || Identifier.getName(a.name.content) === 'formula')) : undefined;
		if(!RBinaryOp.is(formula) || formula.operator !== '~') {
			return undefined;
		}
		const symbols = [...RNode.collectAllIds(formula.rhs)].map(id => ast.idMap.get(id)).filter(n => RSymbol.is(n) && !RFunctionCall.isNamed(RNode.directParent(n, ast.idMap)));
		return symbols.some(n => RSymbol.is(n) && n.lexeme === '.') ? undefined : symbols.flatMap(n => RSymbol.is(n) ? [n.lexeme] : []);
	};
	const boundAnywhere = (name: string) => providedByR(name, SymbolKind.Value) || raw.some(r => r.effects.some(e => 'bindsAny' in e.effect || 'binds' in e.effect && e.effect.binds.name === name));
	for(const [id] of topCalls()) {
		const fn = calledFunction(id);
		const node = ast.idMap.get(id);
		if(fn === undefined || !Predictors.some(p => Identifier.matches(fn, p)) || !RFunctionCall.is(node)) {
			continue;
		}
		const args = node.arguments.flatMap(a => a === EmptyArgument ? [] : [a]);
		const positional = args.filter(a => a.name === undefined);
		const model = valueOf(positional[0]);
		const columns = madeColumns(valueOf(args.find(a => a.name !== undefined && Identifier.getName(a.name.content) === 'newdata') ?? positional[1])) ?? [];
		const fitted = RSymbol.is(model) ? bindings.filter(b => b.frame === Identifier.getName(model.content) && !b.keeps) : [];
		const fits = (def: NodeId) => termsOf(def)?.every(t => columns.includes(t) || boundAnywhere(t)) ?? true;
		if(!RSymbol.is(model) || columns.length === 0 || fitted.every(b => fits(b.at))) {
			continue;
		}
		const state = resource(CellResource.ObjectState, `${Identifier.getName(model.content)}#fits:${columns.join(',')}`);
		read({ ...state, id, call: false });
		fitted.forEach(b => effect(b.at, fits(b.at) ? { binds: state } : { removes: state }));
	}
	const known = new Map<string, Set<string>>();
	bindings.forEach(({ frame, ops }) => ops.forEach(o => opColumns(o).forEach(c => getOrSet(known, frame, () => new Set()).add(c))));
	const dataRead = (r: Pick<CellRead, 'id' | 'data'>) => r.data === undefined ? dataOf(r.id) : ast.idMap.get(r.data);
	raw.flatMap(r => r.reads).filter(r => !r.call).forEach(r => {
		const frame = rootFrame(dataRead(r)) ?? '';
		(known.get(frame) ?? (masked(r.id) && bindings.some(b => b.frame === frame) ? known.set(frame, new Set()).get(frame) : undefined))?.add(r.name);
	});
	const added = (frame: string, name: string) => bindings.some(b => b.frame === frame && b.ops.some(o => 'add' in o && o.add === name));
	const maybe = (frame: string, name: string) => column(frame, `${name}?`);
	for(const { at, frame, ops, keeps } of bindings.filter(b => known.has(b.frame))) {
		const all = [...known.get(frame) ?? []];
		const removes = (names: readonly string[]) => names.forEach(c => [column(frame, c), maybe(frame, c)].forEach(s => effect(at, { removes: s })));
		for(const o of keeps ? ops : [{ keep: [] }, { any: true } as const, ...ops]) {
			if('any' in o) {
				all.forEach(c => effect(at, { binds: maybe(frame, c) }));
				continue;
			}
			removes('add' in o ? [] : 'drop' in o ? [o.drop] : all.filter(c => !o.keep.includes(c)));
			('drop' in o ? [] : opColumns(o)).forEach(c => effect(at, { binds: column(frame, c) }));
		}
	}
	const columnRead = ({ name, ...r }: Pick<CellRead, 'id' | 'data' | 'name'>): readonly CellSymbol[] => {
		const data = dataRead(r);
		const frame = RSymbol.is(data) ? data.lexeme : undefined;
		const changes = (does: (o: ColumnOp) => boolean) => bindings.some(b => b.frame === frame && b.ops.some(does));
		const drops = changes(o => 'any' in o || 'drop' in o && o.drop === name || 'keep' in o && !o.keep.includes(name));
		/* the dot within a masked call is the value a function is applied to (`funs(sum(is.na(.)))`, `~ mean(.)`), not a column */
		return frame === undefined || !known.has(frame) || name === '.' ? [] : added(frame, name) && !changes(o => 'any' in o) ? [column(frame, name)] : drops ? [column(frame, name), maybe(frame, name)] : [];
	};
	const maskingPackage = (id: NodeId) => graph.edgesTo(id).entries().flatMap(([from, e]) => {
		const fn = DfEdge.includesType(e, EdgeType.NonStandardEvaluation) ? qualified.get(from) : undefined;
		const ns = fn === undefined ? undefined : Identifier.getNamespace(fn);
		return fn !== undefined && ns !== undefined && !isBaseRPackage(String(ns)) && baseRExportOwner(Identifier.getName(fn)) !== undefined ? [String(ns)] : [];
	}).toArray()[0];
	const inData = (id: NodeId, name: string) => masked(id) && madeColumns(dataOf(id))?.includes(name) === true && columnRead({ id, name }).length === 0;
	const mayBeColumn = (r: Pick<CellRead, 'id' | 'data' | 'name'>) => (masked(r.id) || inFormula(r.id) && dataRead(r) !== undefined) && madeColumns(dataRead(r))?.includes(r.name) !== false;
	const madeBefore = (id: NodeId, name: string) => {
		for(let node = ast.idMap.get(id), parent = node && RNode.directParent(node, ast.idMap); node !== undefined && parent !== undefined; node = parent, parent = RNode.directParent(parent, ast.idMap)) {
			const fn = RFunctionCall.is(parent) ? calledFunction(parent.info.id) : undefined;
			const at = RFunctionCall.is(parent) ? parent.arguments.indexOf(node as RArgument<ParentInformation>) : -1;
			if(fn !== undefined && at > 0 && ColumnAdders.some(f => Identifier.matches(fn, f)) && (parent as RFunctionCall<ParentInformation>).arguments.slice(0, at).some(a => a !== EmptyArgument && a.name !== undefined && Identifier.getName(a.name.content) === name)) {
				return true;
			}
		}
		return false;
	};
	const bound = raw.map(r => r.effects.flatMap(({ at, effect: e }) => 'binds' in e && e.binds.resource === CellResource.Variable ? [{ at, e }] : []).sort((a, b) => before(a.at, b.at)));
	const functionsNamed = new DefaultMap<string, Set<NodeId>>(() => new Set());
	const elementsOf = new DefaultMap<NodeId, Set<string | undefined>>(() => new Set());
	const collect = () => {
		for(let grew = true; grew;) {
			grew = false;
			for(const { e } of bound.flat()) {
				const into = functionsNamed.get(e.binds.name);
				const size = into.size;
				e.fns?.forEach(h => elementsOf.get(h.fn).add(h.at));
				[...e.fns?.map(h => h.fn) ?? [], ...e.alias === undefined ? [] : functionsNamed.get(e.alias)].forEach(fn => into.add(fn));
				grew ||= into.size > size;
			}
		}
	};
	collect();
	const calledName = (call: NodeId) => {
		const node = ast.idMap.get(call);
		const fn = RFunctionCall.isNamed(node) ? node.functionName : RFunctionCall.isUnnamed(node) ? RAccess.is(node.calledFunction) ? node.calledFunction.accessed : undefined : node;
		return RSymbol.is(fn) && Identifier.getNamespace(fn.content) === undefined ? String(Identifier.getName(fn.content)) : RString.is(fn) ? fn.content.str : undefined;
	};
	const anyNamed = new Set<NodeId>();
	const ownBinding = (cell: CellIndex, name: string, at: NodeId): typeof bound[number][number] | undefined => {
		const own = bound[cell]?.findLast(b => b.e.binds.name === name && before(b.at, at) < 0);
		return own?.e.alias === undefined ? own : ownBinding(cell, own.e.alias, own.at);
	};
	const targetsOf = (top: NodeId) => (call: NodeId, of: NodeId | undefined): [NodeId, NodeId | undefined][] => {
		const name = calledName(call);
		const node = ast.idMap.get(call);
		const element = RFunctionCall.isUnnamed(node) ? elementName(node.calledFunction) : undefined;
		const named = name === undefined ? anyNamed : element === undefined ? functionsNamed.get(name) : new Set(functionsNamed.get(name).values().filter(fn => elementsOf.get(fn).has(undefined) || elementsOf.get(fn).has(element)));
		const found = Dataflow.origin(graph, call)?.some(o => o.type === OriginType.BuiltInFunctionOrigin) ? Dataflow.calleeIdsOf(graph, call) : Dataflow.callTargetsOf(call, graph);
		const own = name === undefined ? bound[cellOf(top)]?.filter(b => before(b.at, top) < 0) ?? [] : [ownBinding(cellOf(top), name, top)].filter(b => b !== undefined);
		return uniqueArray(name === undefined ? found : [...found, ...named]).flatMap((t): [NodeId, NodeId | undefined][] => !named.has(t) || own.some(b => b.e.fns?.some(h => h.fn === t)) ? [[t, of]] : name !== undefined && own.length > 0 ? [] : [[t, t]]);
	};
	for(const { e } of bound.flat()) {
		const value = e.id === undefined ? undefined : Dataflow.assignedValueOf(e.id, graph);
		const name = value === undefined || !DfgVertex.isFunctionCall(graph.getVertex(value)) ? undefined : calledName(value);
		if(value === undefined || name === undefined || functionsNamed.get(name).size === 0) {
			continue;
		}
		const returned = targetsOf(value)(value, undefined).flatMap(([t, of]) => {
			const fn = graph.getVertex(t);
			return DfgVertex.isFunctionDefinition(fn) ? fn.exitPoints.flatMap(p => boundValue(graph, p.nodeId).fns.map(h => of === undefined ? h : { ...h, of })) : [];
		});
		if(returned.length > 0) {
			(e as { fns?: readonly HeldFunction[] }).fns = returned;
		}
	}
	collect();
	functionsNamed.values().forEach(fns => fns.forEach(fn => anyNamed.add(fn)));
	const ran = new Map<NodeId, readonly [NodeId, NodeId | undefined][]>();
	for(const id of calls) {
		const called = openReadsOfCalled(id, graph, scoped, targetsOf(id));
		ran.set(id, called.runs);
		const runsAny = (inner: readonly NodeId[]) => !bodies.has(id) && inner.some(s => called.runs.some(([fn]) => RNode.findEnclosing(s, ast.idMap, n => n.info.id === fn) !== undefined));
		if(runsAny(sourcesInBodies)) {
			addSource(id);
		}
		if(!bodies.has(id)) {
			opaqueInBodies.filter(o => called.runs.some(([fn]) => RNode.findEnclosing(o, ast.idMap, n => n.info.id === fn) !== undefined)).forEach(inner => opaque[cellOf(id)]?.push({ at: id, inner }));
		}
		if(runsAny(loadsInBodies)) {
			effect(id, { bindsAny: CellResource.Variable });
		}
		for(const [open, of] of called.reads) {
			const name = NodeId.recoverName(open, ast.idMap);
			const call = DfgVertex.isFunctionCall(graph.getVertex(open));
			const lookup = lookupOf(open);
			const tag = of === undefined ? {} : { of };
			if(lookup !== undefined) {
				read({ ...lookup, id, deferred: true, ...tag });
			}
			if(name !== undefined) {
				read({ ...variable(name, call ? SymbolKind.Function : values.has(open) ? SymbolKind.Value : SymbolKind.Any), id, inner: open, call, deferred: true, data: envReadBy(open)?.info.id, ...tag });
			}
		}
	}
	const present = (read: string, at: NodeId) => {
		const file = ast.idMap.get(at)?.info.file;
		return ctx.files.hasFile(read) || file !== undefined && ctx.files.hasFile(RPath.join(RPath.dirname(file), read));
	};
	const fileReads = new Map(deps.reads.flatMap(r => r.nodeId === undefined || typeof r.value !== 'string' ? [] : [[r.nodeId, !present(r.value, r.nodeId)] as const]));
	const entries = new Map<NodeId, string>();
	const detached = new Map<NodeId, string>();
	let functions: ReadonlyMap<NodeId, AmbientAccess> | undefined;
	const activeCloses: [number, (typeof raw)[number]['effects'][number]][] = [];
	/* printing a plot `recordPlot()` recorded (`print(p)`) draws it anew with base graphics, which later draws add to */
	const replaysRecorded = (id: NodeId): boolean => {
		const node = ast.idMap.get(id);
		const shown = RFunctionCall.isNamed(node, Identifier.make('print')) ? valueOf(node.arguments[0]) : node;
		return RSymbol.is(shown) && (Dataflow.origin(graph, shown.info.id) ?? []).some(o => {
			const def = o.type === OriginType.ReadVariableOrigin ? ast.idMap.get(o.id) : undefined;
			const assignment = def === undefined ? undefined : RNode.directParent(def, ast.idMap);
			const value = RBinaryOp.is(assignment) && assignment.lhs === def ? assignment.rhs : undefined;
			const fn = RFunctionCall.is(value) ? calledFunction(value.info.id) : undefined;
			return fn !== undefined && Identifier.matches(fn, Identifier.make('recordPlot', PkgName.GrDevices));
		});
	};
	for(const [c, scope] of scopes.entries()) {
		const into = (e: CellEffect, at: NodeId, inner?: NodeId) => raw[c].effects.push({ inner, ...placed(at, e) });
		const stateOf = (name: string) => name.startsWith('file:') ? resource(CellResource.File, name.slice(5)) : resource(CellResource.State, name);
		/* a read of a file not there needs the file or the directory it is in, other state (the seed, an option) is read either way */
		const apply = (ambient: AmbientAccess, call?: NodeId, of?: NodeId) => {
			const tag = of === undefined ? {} : { of };
			for(const [state, ids] of ambient[AmbientAccessKind.Write]) {
				if(state === AmbientStateName.plot) {
					ids.values().filter(replaysRecorded).forEach(id => into({ binds: PlotState, ...tag }, call ?? id, id));
				}
				if(state === AmbientStateName.unknownOption) {
					ids.forEach(id => into({ removes: WarnsAsErrorsState, ...tag }, call ?? id, id));
				}
				const name = trackedState(String(state));
				const entry = SearchPathEntry.exec(name ?? '')?.[1];
				for(const id of name === undefined ? [] : ids) {
					if(entry !== undefined && isCall(id, BuiltInProcName.Attach)) {
						entries.set(id, name as string);
					}
					if(entry === undefined || !isCall(id, BuiltInProcName.Detach)) {
						into({ binds: stateOf(name as string), ...tag }, call ?? id, id);
					}
				}
			}
			for(const id of ambient[AmbientAccessKind.Read].get(AmbientStateName.graphics) ?? []) {
				const fn = qualified.get(id);
				if(!ambient.draws.has(id) && (fn === undefined || statedSignatureOf(StatedSignatures, Identifier.getName(fn), Identifier.getNamespace(fn))?.ambient?.some(a => a.family === AmbientPart.Device) !== true)) {
					opaque[c].push({ at: call ?? id, inner: id });
				}
			}
			for(const [state, ids] of ambient[AmbientAccessKind.Read]) {
				const name = trackedState(String(state));
				ids.forEach(id => name === undefined ? undefined : raw[c].reads.push({ ...stateOf(name), id: call ?? id, inner: id, call: false, ...tag, soft: fileReads.get(id) === true && (name === 'wd' || stateOf(name).resource === CellResource.File) || stateOf(name).resource === CellResource.File && stopsOn(id) ? undefined : true }));
			}
			for(const [state, ids] of ambient[AmbientAccessKind.Kill]) {
				const name = trackedState(String(state));
				const pkg = SearchPathEntry.exec(name ?? '')?.[1];
				ids.forEach(id => name === undefined ? undefined : into({ removes: pkg === undefined ? stateOf(name) : resource(CellResource.Package, pkg), ...tag }, call ?? id, id));
				ids.forEach(id => pkg === undefined ? undefined : detached.set(id, name as string));
			}
			for(const [name, ids] of ambient.variables) {
				ids.values().filter(id => !isCall(id, BuiltInProcName.Rm)).forEach(id => into({ binds: variable(String(name), SymbolKind.Any), ...tag }, call ?? id, id));
			}
			const mayHappen = (a: AmbientAccessSummary, draw: NodeId) => {
				const node = ast.idMap.get(draw);
				const args = RFunctionCall.is(node) ? node.arguments : [];
				return (a.when === undefined || holds(a.when, args) !== Ternary.Never) && (a.unless === undefined || holds(a.unless, args) !== Ternary.Always);
			};
			for(const draw of ambient.draws) {
				/* a draw flowR resolves to no function of R (a generic a method of the notebook extends, `plot` within `plot.smry`) does what R's function of that name states */
				const vertex = graph.getVertex(draw);
				const fn = qualified.get(draw) ?? (DfgVertex.isFunctionCall(vertex) && Identifier.getNamespace(vertex.name) === undefined ? vertex.name : undefined);
				const signature = fn === undefined ? undefined : statedSignatureOf(StatedSignatures, Identifier.getName(fn), Identifier.getNamespace(fn));
				const accesses = signature?.ambient
					?.filter(a => a.family === AmbientPart.Device).flatMap(a => a.accesses).filter(a => (a.part === AmbientPart.Plot || a.part === AmbientPart.Device) && mayHappen(a, draw)) ?? [];
				const does = (verb: AmbientVerb) => accesses.some(a => a.access === verb);
				const closesActive = accesses.some(a => a.access === AmbientVerb.Closes && !a.names.includes('every'));
				const adds = does(AmbientVerb.Adds) && !does(AmbientVerb.Resets);
				if(adds || closesActive && !startsAfresh(cells[c].runner, PlotState.name)) {
					const orStarts = adds && accesses.some(a => a.orStarts === 'plot' || a.orStarts === 'device' && (cells[c].runner ?? CellRunner.Session) === CellRunner.Session);
					/* a function of a package of the same name (`geojson::polygon`), stated only for another package, may draw nothing, unless it is a method of R's generic (`lines`) */
					const ns = fn === undefined ? undefined : Identifier.getNamespace(fn);
					const masked = fn !== undefined && ns !== undefined && !isBaseRPackage(String(ns)) && signature?.pkg !== ns
						&& !plotFunctionOwners(Identifier.getName(fn)).includes(ns) && !RGenerics.has(Identifier.getName(fn));
					raw[c].reads.push({ ...PlotState, id: call ?? draw, inner: draw, call: false, ...tag, ...adds ? {} : { or: [DeviceState] }, ...orStarts || masked ? { soft: true } : {} });
				}
				if(does(AmbientVerb.Resets)) {
					into({ binds: PlotState, ...tag }, call ?? draw, draw);
				}
				if(does(AmbientVerb.Closes)) {
					into({ removes: PlotState, ...tag }, call ?? draw, draw);
					if(closesActive) {
						activeCloses.push([c, raw[c].effects[raw[c].effects.length - 1]]);
					}
				}
			}
		};
		apply(Dataflow.sideEffects.ambientAccess(df, scope, { includeCallees: false }));
		for(const id of calls.filter(id => scope.has(id))) {
			for(const [fn, of] of ran.get(id) ?? []) {
				functions ??= Dataflow.sideEffects.ambientAccessOfFunctions(df, false);
				apply(functions.get(fn) ?? AmbientAccess.empty, id, of);
				bodyEffects.get(fn).forEach(e => into(of === undefined ? e.effect : { ...e.effect, of }, id, e.at));
			}
		}
	}

	/* a recorded plot on a line of its own is printed, and so drawn anew (the dataflow notes that print at the symbol, which is no call) */
	for(const top of unitOf.keys().filter(t => RSymbol.is(ast.idMap.get(t)) && replaysRecorded(t))) {
		effect(top, { binds: PlotState });
	}
	/* a plot a call flowR cannot see may have opened before need not come from another cell */
	for(const [c, r] of raw.entries()) {
		r.reads = r.reads.map(u => u.resource === CellResource.State && u.name === PlotState.name && u.soft !== true
			&& opaque[c].some(o => endsBefore(o.at, u.id) || o.at === u.id && u.inner !== undefined && endsBefore(o.inner, u.inner)) ? { ...u, soft: true } : u);
	}
	/* a draw within an argument of the call opening the plot (`plot(x, panel.first = abline(h = 2))`) runs once the call opened it */
	for(const r of raw) {
		const opens = r.effects.filter(e => bindsSymbol(e.effect, PlotState)).map(e => e.inner ?? e.at);
		r.reads = r.reads.filter(u => u.resource !== CellResource.State || u.name !== PlotState.name
			|| !opens.some(at => at !== (u.inner ?? u.id) && RNode.findEnclosing(u.inner ?? u.id, ast.idMap, n => n.info.id === at) !== undefined));
	}
	const conditional = (id: NodeId | undefined) => id !== undefined && (graph.getVertex(id)?.cds?.length ?? 0) > 0;
	for(const r of raw) {
		r.effects = r.effects.filter(({ at, inner, effect: e }) => !('removes' in e || 'clears' in e || bindsSymbol(e, WarnsAsErrorsState)) || !conditional(at) && !conditional(inner));
		const sure = new Set(r.effects.filter(({ effect: e }) => bindsSymbol(e, WarnsAsErrorsState)).map(e => e.at));
		r.effects = r.effects.flatMap(e => bindsSymbol(e.effect, WarnLevelState) && !sure.has(e.at)
			? [e, { ...e, effect: { removes: WarnsAsErrorsState, ...e.effect.of === undefined ? {} : { of: e.effect.of }, range: e.effect.range, unit: e.effect.unit } }] : [e]);
	}
	for(const top of unitOf.keys().filter(t => cellOf(t) >= 0)) {
		const { effects, reads } = raw[cellOf(top)];
		const forbid = (id: NodeId, unless?: string) => {
			if(!effects.some(({ at, effect }) => bindsSymbol(effect, WarnLevelState) && before(at, id) <= 0)) {
				reads.push({ ...WarnsAsErrorsState, id, call: false, absent: true, ...unless === undefined ? {} : { unless: [variable(unless, SymbolKind.Any)] } });
			}
		};
		CertainWarnings.sites(top, resolveInfo).forEach(site => forbid(site));
		CertainWarnings.removals(top, resolveInfo).forEach(({ id, names }) => names
			.filter(n => !effects.some(({ at, effect: e }) => bindsSymbol(e, variable(n, SymbolKind.Any)) && before(at, id) < 0)).forEach(n => forbid(id, n)));
	}
	const forcing = FunctionSemantics.promiseForcing(graph, { ctx });
	const scope = (id: NodeId) => RNode.findEnclosing(id, ast.idMap, RFunctionDefinition.is);
	const encloses = (outer: NodeId | undefined, id: NodeId) => outer !== undefined && RNode.findEnclosing(id, ast.idMap, n => n.info.id === outer) !== undefined;
	const mayBeSkipped = (id: NodeId | undefined) => id !== undefined && (graph.getVertex(id)?.cds ?? []).some(cd => {
		if(cd.byPromise) {
			const targets = DfgVertex.isFunctionCall(graph.getVertex(cd.id)) ? Dataflow.calleeIdsOf(graph, cd.id) : [cd.id];
			return targets.length > 0 && targets.every(t => t === cd.id || DfgVertex.isFunctionDefinition(graph.getVertex(t))) && forcing(cd.id, id) !== Ternary.Always;
		}
		const node = ast.idMap.get(cd.id);
		if(!encloses(cd.id, id) && (RFunctionCall.is(node) || scope(cd.id) !== scope(id) || scope(id) === undefined && !encloses(RNode.findEnclosing(cd.id, ast.idMap, RLoopConstructs.is), id))) {
			return false;
		}
		const around = [node, node === undefined ? undefined : RNode.directParent(node, ast.idMap)];
		const loop = around.find(RForLoop.is);
		return !around.some(n => RRepeatLoop.is(n)) && (loop === undefined || !runsOnce(loop.info.id));
	});

	for(const [c, effect] of activeCloses.filter(([c]) => raw.some((r, j) => j !== c && r.effects.some(e => bindsSymbol(e.effect, DeviceState))))) {
		raw[c].effects = raw[c].effects.filter(e => e !== effect);
	}
	const attaches = topCalls(BuiltInProcName.Attach).map(([id]) => id).toArray().sort(before);
	for(const [id] of topCalls(BuiltInProcName.Detach)) {
		const entry = detached.get(id);
		const by = entry === undefined ? attaches.filter(a => before(a, id) < 0).slice(-1) : attaches.filter(a => entries.get(a) === entry);
		if(entry !== undefined) {
			read({ ...by.length > 0 ? resource(CellResource.State, entry) : resource(CellResource.Package, SearchPathEntry.exec(entry)?.[1] as string), id, call: false });
		}
		for(const { effect: e } of raw.flatMap(r => r.effects).filter(e => by.some(a => RNode.findEnclosing(e.at, ast.idMap, n => n.info.id === a) !== undefined))) {
			const name = 'binds' in e && e.binds.resource === CellResource.Attached ? e.binds.name : 'bindsAny' in e && e.bindsAny === CellResource.Attached ? AnyName : undefined;
			if(name !== undefined) {
				effect(id, { removes: resource(CellResource.Attached, name) });
			}
		}
	}
	const optionReads = new Set<NodeId>();
	cells.forEach((cell, i) => cell.reads?.forEach(name => {
		optionReads.add(`${i}-option-${name}`);
		raw[i].reads.push({ ...variable(name, SymbolKind.Any), id: `${i}-option-${name}`, call: false, range: SourceRange.from(cell.head ?? cell.from, 1) });
	}));
	/* what the cell binds itself is there once knitr evaluates these */
	cells.forEach((cell, i) => cell.readsAfter?.filter(name => !raw[i].effects.some(e => bindsSymbol(e.effect, variable(name, SymbolKind.Any)))).forEach(name => {
		optionReads.add(`${i}-option-after-${name}`);
		raw[i].reads.push({ ...variable(name, SymbolKind.Any), id: `${i}-option-after-${name}`, call: false, range: SourceRange.from(cell.tail ?? cell.to, 1) });
	}));
	const made = new Set<NodeId>();
	const readsAlways = ({ of, inner, call, soft }: CellRead) => of !== undefined && inner !== undefined && !call && soft !== true
		&& RSymbol.is(ast.idMap.get(inner)) && !lookedUp.has(inner) && RNode.findEnclosing(inner, ast.idMap, RFunctionDefinition.is) === of && ControlDependency.minus(graph.getVertex(inner)?.cds ?? [], graph.getVertex(of)?.cds ?? []).length === 0
		&& !masked(inner) && (!scoped.has(inner) || data.has(inner)) && !inFormula(inner);
	const avoidable = (use: CellRead) => readsAlways(use) && unseenSources.size === 0 && functionsNamed.values().some(fns => fns.has(use.of as NodeId) && fns.size > 1);
	const facts: CellFacts[] = cells.map((cell, i) => ({ cell, effects: raw[i].effects.sort((a, b) => before(a.at, b.at) || (a.inner === undefined || b.inner === undefined ? 0 : before(a.inner, b.inner))).map(e => e.effect), needs: [], lacks: [] }));
	const settable: Session = new Map(Object.values(KnitOptions).filter(([option]) => facts.some(o => provides(o, option))).map(([option]) => [sessionKey(option), AnyValue]));
	let spelled: ReadonlySet<string> | undefined;
	const spells = (name: string) => (spelled ??= new Set(ast.idMap.values().flatMap(n => RString.is(n) ? [n.content.str] : RAccess.isNamed(n) ? [n.access[0].value?.lexeme ?? '']
		: RArgument.isNamed(n) ? [String(Identifier.getName(n.name.content))] : []))).has(name);
	/* an unseen source may define the name: one of another cell, or one of the cell's own that runs before the read */
	const mayBeSourced = (id: NodeId) => unseenSources.entries().some(([j, ids]) => j !== cellOf(id) || ids.some(s => endsBefore(s, id)));
	const failsToRead = (id: NodeId, name: string) => deps.libraries.length === 0 && !mayBeSourced(id) && !scoped.has(id) && graph.getVertex(id)?.cds === undefined
		&& Dataflow.targetsOf(graph, id, EdgeType.Reads).length === 0 && !spells(name);
	/* asked for every read and every package attached, and each answer decodes the signature of the function, so asked once */
	const packages = new Map<string, BrandedNamespace | undefined>();
	const packageOf = (name: string, pkg?: string) => {
		const key = `${pkg ?? ''}::${name}`;
		if(!packages.has(key)) {
			packages.set(key, ctx.functionInfo(pkg === undefined ? name : Identifier.from([name, pkg]))?.package);
		}
		return packages.get(key);
	};
	/* the directory of each file a call reads or writes by a path known as a single value; with no `setwd` anywhere, a relative path in another directory names another file of the same name */
	const directories = new Map([...deps.reads, ...deps.writes ?? []].flatMap(d => d.nodeId === undefined || typeof d.value !== 'string' || d.value === '' || RPath.normalize(d.value).startsWith('/') ? [] : [[d.nodeId, RPath.dirname(RPath.normalize(d.value))] as const]));
	const setsWd = raw.some(r => r.effects.some(e => 'binds' in e.effect && e.effect.binds.resource === CellResource.State && e.effect.binds.name === 'wd'));
	const mayBeSameFile = (use: CellRead, provider: CellIndex) => {
		const read = directories.get(use.inner ?? use.id) ?? directories.get(use.id);
		return setsWd || read === undefined || raw[provider].effects.some(({ at, inner, effect: e }) => 'binds' in e && e.binds.resource === CellResource.File && e.binds.name === use.name
			&& [directories.get(inner ?? at), directories.get(at)].every(w => w === undefined || w === read));
	};
	/* a package the cell attaches whose exports flowR does not know may export any function it calls (`%>%`), whatever other cells attach */
	const unseenExports = [...attachedAnywhere].filter(l => ctx.deps.getDependency(l)?.namespaceInfo === undefined).map(l => resource(CellResource.Package, l));
	const attachesUnseenExports = (f: CellFacts) => unseenExports.some(l => provides(f, l));
	/* the packages attached anywhere that may lazy-load data flowR does not know of: it knows no data sets of them and they export (next to) no functions, as data packages do (`gapminder`, `ISLR`), unlike `knitr` or `here` */
	const unknownAttached = [...attachedAnywhere].filter(l => datasetsOf(l as BrandedNamespace).length === 0 && (ctx.deps.getDependency(l)?.namespaceInfo?.exportedSymbols.length ?? 0) <= MaxDataPackageExports);
	const holdsBefore = (effects: readonly { at: NodeId, effect: CellEffect }[], symbols: readonly CellSymbol[], id: NodeId) => effects.filter(e => endsBefore(e.at, id))
		.reduce((held, { effect: e }) => {
			if('binds' in e && symbols.some(s => binds(e.binds, s))) {
				held.add(sessionKey(e.binds));
			} else if('removes' in e) {
				held.delete(sessionKey(e.removes));
			}
			return held;
		}, new Set<string>()).size > 0;
	/* what an unseen source may define, added once every cell knows its needs, so a later call does not take the source for the only provider */
	/* what the unseen sources of a cell may define, once per cell and symbol */
	const mayDefine = new Map<string, [CellIndex, CellSymbol]>();
	for(const [i, f] of facts.entries()) {
		const needs = f.needs as CellNeed[];
		const lacks = f.lacks as CellNeed[];
		const others = (does: (o: CellFacts, j: CellIndex) => boolean) => facts.flatMap((o, j) => j !== i && does(o, j) ? [j] : []);
		const providing = (symbols: readonly CellSymbol[]) => others(o => symbols.some(s => provides(o, s)));
		const same = (a: CellRead, b: CellRead) => a.resource === b.resource && a.name === b.name && a.soft === b.soft && a.of === b.of && a.column === b.column && a.data === b.data;
		/* a column the data mask of a package's function reads (`filter(mtcars, mpg > 20)` of dplyr) needs that package where R has a function of that name too (`stats::filter`), which evaluates it as is */ /* a read that may not run (`if (cond) print(x)`, in a loop) need not be satisfied for the cell to run: R may skip it */
		const reads = raw[i].reads.map(u => u.soft !== true && (mayBeSkipped(u.id) || mayBeSkipped(u.inner)) ? { ...u, soft: true } as const : u).flatMap(u => {
			if(u.resource === CellResource.Variable && !u.call && (madeBefore(u.id, u.name) || f.cell.given?.includes(u.name))) {
				return [];
			}
			if(u.resource !== CellResource.Variable || u.call || !inData(u.id, u.name)) {
				return [u];
			}
			const pkg = maskingPackage(u.id);
			return pkg === undefined ? [] : [{ ...u, ...resource(CellResource.Package, pkg), or: [variable(u.name, SymbolKind.Any)] }];
		});
		for(const use of reads.filter((u, at, all) => all.findIndex(o => same(o, u) && o.kind === u.kind) === at && (u.kind !== SymbolKind.Any || !all.some(o => same(o, u) && o.kind !== SymbolKind.Any)))) {
			const symbol = { resource: use.resource, name: use.name, kind: use.kind, ...use.resource === CellResource.Variable && !use.call ? accepted(use.id) : {} };
			const anyOf = [symbol, ...use.or ?? []];
			const where = { name: use.name, resource: use.resource, id: use.id, ...placeOf(use.id), ...use.range === undefined ? {} : { range: use.range }, ...use.of === undefined ? {} : { of: use.of }, ...use.absent ? { absent: true } as const : {}, ...use.unless === undefined ? {} : { unless: use.unless } };
			/* the dataflow links no read to what the body of a called function binds globally (`assign("x", 1, envir = .GlobalEnv)`), the effects of the call do */
			const setBefore = raw[i].effects.some(e => anyOf.some(s => (s.resource !== CellResource.Variable || use.deferred || e.inner !== undefined && bodies.has(e.inner)) && bindsSymbol(e.effect, s)) && (use.deferred ? before(e.at, use.id) < 0 : endsBefore(e.at, use.id)
				|| e.at === use.id && e.inner !== undefined && use.inner !== undefined && endsBefore(e.inner, use.inner)))
				|| raw[i].effects.some(e => bindsAnyOf(e.effect, symbol) && endsBefore(e.at, use.id));
			if(setBefore) {
				continue;
			}
			const frame = use.resource === CellResource.Variable && use.data !== undefined ? rootFrame(ast.idMap.get(use.data)) : undefined;
			const isolatedBy = isolation(frame);
			if(frame !== undefined && isolatedBy !== undefined && !(isolatedBy === EnvParent.Base && providedByR(use.name, use.kind))) {
				const changed = columnRead(use);
				const own = changed.length > 0 ? changed : [column(frame, use.name)];
				if(use.soft !== true && !raw[i].effects.some(e => own.some(s => bindsSymbol(e.effect, s)) && endsBefore(e.at, use.id))) {
					needs.push({ ...where, anyOf: own, providers: providing(own) });
					made.add(where.id);
				}
				continue;
			}
			/* a name a data mask may find as a column of its data (`gather(d, k, v, reg1)`) is not the variable removed */
			const removedBefore = use.resource === CellResource.Variable && facts.some(o => provides(o, symbol)) && raw[i].effects.some(e => endsBefore(e.at, use.id)
				&& ('removes' in e.effect && e.effect.removes.name === use.name || 'clears' in e.effect && clearsName(e.effect, use.name))) && !mayBeColumn(use)
				/* removing the own binding of a name R binds (`mean`) leaves R's */
				&& !(use.call && providedByR(use.name, use.kind));
			if(removedBefore) {
				if(use.soft !== true) {
					needs.push({ ...where, anyOf: [], providers: [] });
				}
				continue;
			}
			if(use.resource === CellResource.State && startsAfresh(f.cell.runner, use.name, settable)) {
				if(use.name === PlotState.name && use.soft !== true) {
					needs.push({ ...where, anyOf: [symbol], providers: [] });
				}
				continue;
			}
			const providers = use.column ? [] : providing(anyOf).filter(j => use.resource !== CellResource.File || mayBeSameFile(use, j));
			const asColumn = use.resource !== CellResource.Variable || use.call || use.soft || use.deferred && use.data === undefined ? [] : columnRead(use);
			const columnProviders = providing(asColumn);
			const byR = use.resource === CellResource.Variable && !use.column && providedByR(use.name, use.kind);
			if(holdsBefore(raw[i].effects, asColumn, use.id)) {
				continue;
			}
			const exporting = use.resource === CellResource.Variable ? [...attachedAnywhere].filter(l => packageOf(use.name, l) !== undefined || ctx.deps.getDependency(l)?.has(use.name) === true) : [];
			/* cells that only change part of the value (`d$x <- 1`) or bind it anew from itself (`d <- d[1, ]`) need it already, as a package attached may lazy-load it */
			const rebuilds = (p: CellIndex) => raw[p].reads.some(r => r.resource === CellResource.Variable && !r.call && r.name === use.name);
			const partly = use.resource === CellResource.Variable && !use.call && !byR && exporting.length === 0
				&& providers.every(p => rebuilds(p) || !facts[p].effects.some(e => 'binds' in e && e.part === undefined && anyOf.some(s => binds(e.binds, s))));
			if(providers.length > 0) {
				const libs = (partly ? unknownAttached : exporting).map(l => resource(CellResource.Package, l));
				if(libs.some(l => provides(f, l))) {
					continue;
				}
				const libProviders = providing(libs);
				needs.push({ ...where, anyOf: [...anyOf, ...asColumn, ...libs], providers: uniqueArray([...providers, ...columnProviders, ...libProviders]).sort((a, b) => a - b), soft: use.soft ?? (byR && (providedByR(use.name, SymbolKind.Value) || !takesNoFunction(use.id)) || asColumn.length === 0 && mayBeColumn(use) ? true : undefined), changes: use.changes });
				continue;
			}
			if(columnProviders.length > 0) {
				needs.push({ ...where, anyOf: asColumn, providers: columnProviders, ...providedByR(use.name, SymbolKind.Any) ? { soft: true } : {} });
				const data = dataRead(use);
				if(!byR && (madeColumns(data) !== undefined || environments.has(rootFrame(data) ?? ''))) {
					made.add(where.id);
				}
				continue;
			}
			if(use.resource !== CellResource.Variable || use.column) {
				continue;
			}
			const base = byR ? 'base' : packageOf(use.name);
			const node = ast.idMap.get(use.id);
			const named = RFunctionCall.isNamed(node) && Identifier.getName(node.functionName.content) === use.name;
			const unseen = base === undefined && named && exporting.length === 0;
			/* a function or value the cell's own unseen source, run before the read, may define, before another cell's `load` that may bind anything */
			if(base === undefined && exporting.length === 0 && unseenSources.get(i)?.some(s => endsBefore(s, use.id))) {
				continue;
			}
			const anyProviders = base === undefined ? others(o => o.effects.some(e => bindsAnyOf(e, symbol))) : [];
			if(anyProviders.length > 0) {
				/* a package attached anywhere may export the function (`read_csv` of `library(tidyverse)`) or lazy-load the data as well as a `load` binds it */
				const attachers = (exporting.length > 0 ? exporting : use.call ? [...attachedAnywhere] : unknownAttached).map(l => resource(CellResource.Package, l));
				if(attachers.some(l => provides(f, l))) {
					continue;
				}
				/* only what an eval may bind is no reason the reader fails */
				const maybe = anyProviders.every(j => facts[j].effects.every(e => !bindsAnyOf(e, symbol) || 'maybe' in e && e.maybe === true));
				needs.push({ ...where, anyOf: [symbol, ...attachers], providers: uniqueArray([...anyProviders, ...providing(attachers)]).sort((a, b) => a - b), ...maybe ? { soft: true } as const : {} });
				continue;
			}
			const own = raw[i].effects.filter(e => bindsSymbol(e.effect, symbol));
			if(use.soft !== true && !byR && !mayBeColumn(use) && unknownAttached.length === 0 && own.some(e => graph.getVertex(e.at)?.cds === undefined) && !own.some(e => where.range !== undefined && doneBefore(e.effect.range, where.range))) {
				lacks.push({ ...where, anyOf: [symbol], providers: [] });
				continue;
			}
			const unbound = !use.call && use.soft !== true && (use.deferred !== true || readsAlways(use) && Dataflow.targetsOf(graph, use.inner as NodeId, EdgeType.Reads).length === 0) && base === undefined && !inFormula(use.id) && !mayBeColumn(use);
			const skippers = unbound ? providing([ChunkOptions.eval[0], KnitExitState]) : [];
			if(skippers.length > 0) {
				needs.push({ ...where, anyOf: [ChunkOptions.eval[0], KnitExitState], providers: skippers });
				continue;
			}
			const lazy = unbound && !masked(use.id);
			const candidates = exporting.length > 0 || base !== undefined || !named && !lazy ? exporting : [...attachedAnywhere];
			const libs = !use.call && !lazy || base !== undefined && !attachedAnywhere.has(String(base)) ? [] : candidates.map(l => resource(CellResource.Package, l));
			if(libs.some(l => provides(f, l)) || use.call && attachesUnseenExports(f)) {
				continue;
			}
			const sourcing = unseen ? [...unseenSources.keys()].filter(j => j !== i) : [];
			sourcing.forEach(j => mayDefine.set(`${j} ${JSON.stringify(symbol)}`, [j, symbol]));
			const libProviders = others((o, j) => libs.some(l => provides(o, l)) || sourcing.includes(j));
			if(libProviders.length > 0) {
				needs.push({ ...where, resource: CellResource.Package, anyOf: sourcing.length > 0 ? [...libs, symbol] : libs, providers: libProviders, ...use.soft ? { soft: true } : {} });
			} else if((lazy || unseen && use.soft !== true && use.deferred !== true && !masked(use.id)) && !provides(f, symbol) && failsToRead(use.id, use.name)) {
				lacks.push({ ...where, anyOf: [symbol], providers: [] });
			} else if(base === undefined && avoidable(use)) {
				needs.push({ ...where, anyOf: [symbol], providers: [] });
			}
		}
		if(f.cell.maybe) {
			needs.forEach((n, k) => needs[k] = optionReads.has(n.id) ? n : { ...n, soft: true });
		}
		if(f.cell.duplicate !== undefined && f.cell.runner === CellRunner.Knitr) {
			needs.push({ name: `unique label ${f.cell.duplicate}`, resource: CellResource.State, id: `${i}-label`, range: SourceRange.from(f.cell.head ?? f.cell.from, 1), anyOf: [], providers: [] });
		}
		(f as { bans?: readonly CellNeed[] }).bans = needs.filter(n => n.absent);
		(f as { needs: readonly CellNeed[] }).needs = needs.filter(n => !n.absent);
	}
	mayDefine.values().forEach(([j, symbol]) => (facts[j].effects as CellEffect[]).push({ binds: symbol }));
	const isColumn = (n: CellNeed) => !made.has(n.id) && n.anyOf.length > 0 && n.anyOf.every(s => s.resource === CellResource.Column || s.resource === CellResource.ObjectState);
	const missingColumns = () => checkOrder(facts, facts.keys().toArray()).flatMap(f => f.missing.filter(isColumn));
	for(let missing = missingColumns(); missing.length > 0; missing = missingColumns()) {
		for(const f of facts) {
			(f as { needs: readonly CellNeed[] }).needs = f.needs.filter(n => !isColumn(n) || !missing.some(m => m.id === n.id));
		}
	}
	return facts;
}

/**
 * What the definition binds: a function if its value may be one (`f <- function() 1`, or `g <- make()` where `make`
 * returns one), else a value, or either if it comes from a call flowR does not know, and the function definitions the
 * value may be or hold as an element of a list (`list(run = function() 1)`).
 */
function boundValue(graph: DataflowGraph, id: NodeId): { kind: SymbolKind, fns: HeldFunction[] } {
	let kind = SymbolKind.Value;
	const fns: HeldFunction[] = [];
	const seen = new Set<NodeId>();
	for(const todo: [NodeId, boolean, string | undefined][] = [[id, false, undefined]]; todo.length > 0;) {
		const [at, element, name] = todo.pop() as [NodeId, boolean, string | undefined];
		for(const source of Dataflow.valueSources(at, graph) ?? []) {
			const vertex = graph.getVertex(source);
			if(DfgVertex.isFunctionDefinition(vertex)) {
				kind = element ? kind : SymbolKind.Function;
				fns.push(name === undefined ? { fn: source } : { fn: source, at: name });
				continue;
			}
			const returned = Dataflow.targetsOf(graph, source, EdgeType.Returns).filter(t => !seen.has(t));
			const elements = DfgVertex.isFunctionCall(vertex) && DfgVertex.hasOrigin(vertex, BuiltInProcName.List) ? vertex.args.flatMap(a => a === EmptyArgument || seen.has(a.nodeId) ? [] : [a]) : [];
			[...returned, ...elements.map(a => a.nodeId)].forEach(t => seen.add(t));
			todo.push(...returned.map((t): [NodeId, boolean, string | undefined] => [t, element, name]), ...elements.map((a): [NodeId, boolean, string | undefined] => [a.nodeId, true, name ?? a.name]));
			if(!element && kind !== SymbolKind.Function && DfgVertex.isFunctionCall(vertex) && Dataflow.origin(graph, source) === undefined) {
				kind = SymbolKind.Any;
			}
		}
	}
	return { kind, fns: fns.filter((h, i) => fns.findIndex(o => o.fn === h.fn && o.at === h.at) === i) };
}

/**
 * The columns the definition `def` of a frame adds (`d$c <- 1`, `d <- d |> mutate(c = 1)`), leaving out one it reads as well
 * (`d$c <- d$c * 2`), which was there before, and whether the value it binds builds on the frame (so it `keeps` its columns).
 */
function addedColumns(def: NodeId, graph: DataflowGraph, ast: NormalizedAst, calledFunction: (id: NodeId) => Identifier | undefined, keeps: boolean, attached: ReadonlySet<string>): { ops: readonly ColumnOp[], keeps: boolean } {
	const origin = (n: RNode<ParentInformation>) => DfgVertex.hasOrigin(graph.getVertex(n.info.id), BuiltInProcName.Assignment) || DfgVertex.hasOrigin(graph.getVertex(n.info.id), BuiltInProcName.Replacement);
	const found = ast.idMap.get(RNode.findEnclosing(def, ast.idMap, origin) ?? '');
	const target = RFunctionCall.is(found) ? undefined : found;
	const assignment = RAccess.is(target) ? RNode.directParent(target, ast.idMap) : target;
	if(target !== undefined && (!RBinaryOp.is(assignment) || !RAccess.is(target) && !RNode.collectAllIds(assignment.lhs).has(def))) {
		return { ops: [], keeps };
	}
	if(found !== undefined && Namers.some(n => RFunctionCall.isNamed(found, n))) {
		const outer = RNode.directParent(found, ast.idMap);
		const indexed = RAccess.is(outer) && outer.accessed === found;
		const assigned = indexed ? RNode.directParent(outer, ast.idMap) : outer;
		const names = RBinaryOp.is(assigned) && assigned.lhs === (indexed ? outer : found) ? stringsOf(assigned.rhs) : [];
		return { ops: names.length === 0 ? [{ any: true }] : indexed ? names.map(add => ({ add })) : [{ keep: names }], keeps: true };
	}
	const piped = RFunctionCall.is(found) ? found.arguments[1] : undefined;
	const value = !RBinaryOp.is(assignment) ? valueOf(piped) : assignment.rhs === target ? assignment.lhs : assignment.rhs;
	const within = (node: RNode<ParentInformation> | undefined) => [...RNode.collectAllIds(node)].map(id => ast.idMap.get(id));
	const frame = NodeId.recoverName(def, ast.idMap);
	const columnOf = (node: RNode<ParentInformation> | undefined) => {
		const last = RAccess.is(node) && RSymbol.is(node.accessed) && node.accessed.lexeme === frame ? node.access[node.access.length - 1] : undefined;
		const at = valueOf(last);
		return RSymbol.is(at) && RAccess.isNamed(node) ? at.lexeme : RString.is(at) ? at.content.str : undefined;
	};
	const reads = (node: RNode<ParentInformation> | undefined, name: string | undefined) => within(node).some(n => RSymbol.is(n) && n.lexeme === name || columnOf(n) === name);
	if(RAccess.is(target)) {
		const name = columnOf(target);
		return { ops: name === undefined ? [{ any: true }] : reads(value, name) ? [] : [isRNull(value) ? { drop: name } : { add: name }], keeps: true };
	}
	const adds = (node: RNode<ParentInformation> | undefined, piped = false): ColumnOp[] => {
		if(node !== undefined && DfgVertex.hasOrigin(graph.getVertex(node.info.id), BuiltInProcName.Pipe)) {
			return (RBinaryOp.is(node) || RPipe.is(node) ? [node.lhs, node.rhs].map(valueOf) : RFunctionCall.is(node) ? node.arguments.map(a => valueOf(a)) : []).flatMap((n, i) => adds(n, i > 0));
		}
		if(RAccess.is(node) && node.operator === '[') {
			const names = indexedColumns(node).names;
			return [...adds(node.accessed), ...names.length > 0 ? [{ keep: names }] : []];
		}
		if(!RFunctionCall.is(node)) {
			return [];
		}
		const fn = calledFunction(node.info.id);
		const data = piped ? undefined : node.arguments.find(a => a !== EmptyArgument && a.name === undefined);
		const args = node.arguments.flatMap(a => a === EmptyArgument || a === data ? [] : [a]);
		const before = adds(valueOf(data));
		const named = (a: RArgument<ParentInformation>) => a.name === undefined ? undefined : String(Identifier.getName(a.name.content));
		const is = (...candidates: readonly Identifier[]) => fn !== undefined && candidates.some(c => Identifier.matches(fn, c));
		if(is(Identifier.make('select', PkgName.Dplyr))) {
			/* `select(d, id, month = m)` keeps `m` under the name `month` */
			const renamed = args.flatMap(a => named(a) !== undefined && RSymbol.is(a.value) ? [[named(a) as string, a.value.lexeme] as const] : []);
			const plain = selection(args.filter(a => a.name === undefined).map(a => a.value));
			const kept = plain.length === 1 && 'keep' in plain[0] ? plain[0].keep : undefined;
			return [...before, ...kept !== undefined ? [{ keep: [...kept, ...renamed.map(([to]) => to)] }]
				: [...plain, ...plain.length === 0 ? [] : renamed.flatMap(([to, from]): ColumnOp[] => [{ drop: from }, { add: to }])]];
		}
		if(is(Identifier.make('subset', PkgName.Base))) {
			const select = args.find(a => named(a) === 'select');
			return [...before, ...select === undefined ? [] : selection([select.value])];
		}
		if(is(...FrameJoiners, ColumnBinder)) {
			return [...before, ...args.map((a): ColumnOp => named(a) === undefined || !is(ColumnBinder) ? { any: true } : { add: named(a) as string })];
		}
		if(is(Identifier.make('setNames', PkgName.Stats))) {
			const names = stringsOf(args.find(a => a.name === undefined || named(a) === 'nm'));
			return names.length === 0 ? before : [...before, { keep: names }];
		}
		if(is(Identifier.make('rename', PkgName.Dplyr))) {
			return [...before, ...args.flatMap(a => RSymbol.is(a.value) && named(a) !== undefined ? [{ drop: a.value.lexeme }, { add: named(a) as string }] : [])];
		}
		if(is(Identifier.make('within', PkgName.Base))) {
			return [...before, ...args.flatMap(a => within(a.value).flatMap(n => RBinaryOp.is(n) && DfgVertex.hasOrigin(graph.getVertex(n.info.id), BuiltInProcName.Assignment) && RSymbol.is(n.lhs) && !reads(n.rhs, n.lhs.lexeme) ? [{ add: n.lhs.lexeme }] : []))];
		}
		if(fn !== undefined && [...ColumnKeepers, ...FrameKeepers].some(k => Identifier.getName(k) === Identifier.getName(fn))) {
			return before;
		} else if(!is(...ColumnAdders)) {
			return [...before, { any: true }];
		}
		return [...before, ...args.flatMap(a => {
			const name = named(a);
			return name === undefined || isRNull(a.value) || reads(a.value, name) ? [] : [{ add: name }];
		})];
	};
	const dataset = (node: RNode<ParentInformation> | undefined): readonly string[] | undefined => {
		if(RFunctionCall.is(node) && DfgVertex.hasOrigin(graph.getVertex(node.info.id), BuiltInProcName.NewEnv)) {
			return [];
		}
		const list = newListEnvironment(node, graph);
		if(list !== undefined) {
			const names = list.arguments.map(a => a === EmptyArgument || a.name === undefined ? undefined : String(Identifier.getName(a.name.content)));
			return names.every(n => n !== undefined) ? names : undefined;
		}
		const fn = RFunctionCall.is(node) ? calledFunction(node.info.id) : undefined;
		if(fn !== undefined && RFunctionCall.is(node) && FrameKeepers.some(k => Identifier.matches(fn, k))) {
			return node.arguments.length === 1 ? dataset(valueOf(node.arguments[0])) : undefined;
		}
		if(!RSymbol.is(node) || Dataflow.origin(graph, node.info.id)?.some(o => DfgVertex.isVariableDefinition(graph.getVertex(o.id))) === true) {
			return frameColumns(node, fn);
		}
		const shapes = ['datasets', ...attached].flatMap(p => datasetShape(Identifier.getName(node.content), p as BrandedNamespace) ?? []);
		return shapes.length === 1 && shapes[0].columns.length < MaxDatasetColumns ? shapes[0].columns : undefined;
	};
	const columns = dataset(value);
	return columns === undefined ? { ops: adds(value, piped !== undefined), keeps: keeps || within(value).some(n => RSymbol.is(n) && n.lexeme === frame) } : { ops: [{ keep: columns }], keeps: false };
}

/** the name of the element an access takes (`run` of `ff$run` and `ff[["run"]]`), if it names one */
function elementName(node: RNode<ParentInformation> | undefined): string | undefined {
	const at = RAccess.is(node) && node.access.length === 1 ? valueOf(node.access[0]) : undefined;
	return RAccess.isNamed(node) && RSymbol.is(at) ? at.lexeme : RString.is(at) && RAccess.is(node) && node.operator === '[[' ? at.content.str : undefined;
}

/** the element a replacement of the variable `def` binds anew (`ff$run <- v`, `ff[["run"]] <- v`) and the value it binds there */
function replacedElement(def: NodeId, ast: NormalizedAst): { at: string, value: NodeId } | undefined {
	const target = ast.idMap.get(def);
	const access = target === undefined ? undefined : RNode.directParent(target, ast.idMap);
	const assignment = RAccess.is(access) && access.accessed === target ? RNode.directParent(access, ast.idMap) : undefined;
	const at = elementName(access);
	return RBinaryOp.is(assignment) && assignment.lhs === access && at !== undefined ? { at, value: assignment.rhs.info.id } : undefined;
}

/** The parent an environment is made with: none, the base environment, or another (the global one, by default), or `Other` for a value no environment flowR knows. */
enum EnvParent {
	Empty = 'empty',
	Base = 'base',
	Global = 'global',
	Other = 'other'
}

/** The list a call makes a new environment of (`as.environment(list(y = 1))`, `list2env(list(y = 1))`), whose names it binds. */
function newListEnvironment(node: RNode<ParentInformation> | undefined, graph: DataflowGraph): RFunctionCall<ParentInformation> | undefined {
	const toEnv = DfgVertex.hasOrigin(graph.getVertex(node?.info.id ?? ''), BuiltInProcName.ListToEnv);
	if(!RFunctionCall.is(node) || !toEnv && !RFunctionCall.isNamed(node, Identifier.make('as.environment')) || node.arguments.length !== 1 && !toEnv) {
		return undefined;
	}
	const list = valueOf(node.arguments[0]);
	const given = node.arguments.slice(1).filter(a => a !== EmptyArgument && (a.name === undefined || Identifier.getName(a.name.content) === 'envir'));
	return RFunctionCall.isNamed(list, Identifier.make('list')) && given.length === 0 ? list : undefined;
}

/** the variable the data comes from, along its first arguments (`d |> filter(a > 1)`, `subset(d, a > 1)`) */
function rootData(node: RNode<ParentInformation> | undefined): RSymbol<ParentInformation> | undefined {
	if(RSymbol.is(node)) {
		return node;
	}
	const first = RFunctionCall.is(node) ? node.arguments[0] : RBinaryOp.is(node) || RPipe.is(node) ? node.lhs : undefined;
	return first === undefined ? undefined : rootData(valueOf(first));
}
const rootFrame = (node: RNode<ParentInformation> | undefined) => rootData(node)?.lexeme;

/** the columns all of the given have, unknown if any is */
const meetColumns = (all: readonly (readonly string[] | undefined)[]): readonly string[] | undefined => all.length === 0 || all.includes(undefined) ? undefined : (all as (readonly string[])[]).reduce((a, b) => a.filter(c => b.includes(c)));

/** what a selection of columns (`a, b`, `c(a, b)`, `-a`) does: keep the columns it names or drop those it negates */
function selection(exprs: readonly (RNode<ParentInformation> | undefined)[]): ColumnOp[] {
	const symbols = (node: RNode<ParentInformation> | undefined): string[] | undefined => {
		const args = combined(node);
		return args.every(RSymbol.is) ? args.map(a => a.lexeme) : undefined;
	};
	const kept = exprs.map(symbols);
	const dropped = exprs.map(e => RUnaryOp.is(e) && e.operator === '-' ? symbols(e.operand) : undefined);
	return kept.every(k => k !== undefined) ? [{ keep: kept.flat() }] : dropped.every(d => d !== undefined) ? dropped.flat().map(drop => ({ drop })) : [];
}

/** the columns a call making a data frame (`data.frame(a = 1)`) gives it, if it names them all */
function frameColumns(node: RNode<ParentInformation> | undefined, fn: Identifier | undefined): readonly string[] | undefined {
	if(!RFunctionCall.is(node) || fn === undefined || !FrameMakers.some(m => Identifier.matches(fn, m))) {
		return undefined;
	}
	const names = node.arguments.map(a => a === EmptyArgument || a.name === undefined ? undefined : String(Identifier.getName(a.name.content))).filter(n => n === undefined || !FrameOptions.has(n));
	return names.every(n => n !== undefined) ? names : undefined;
}

/** the columns `d[, c("a", "b")]` or `d["a"]` names, and whether it picks rows as well */
function indexedColumns(node: RAccess<ParentInformation>): { names: readonly string[], rows: boolean } {
	const indices = node.access.filter(a => a === EmptyArgument || a.name === undefined);
	return { names: indices.length === 1 || indices.length === 2 ? stringsOf(indices[indices.length - 1]) : [], rows: indices.length === 2 && indices[0] !== EmptyArgument };
}

/** the strings a constant names, as `"b"` or `c("a", "b")` */
function stringsOf(node: RNode<ParentInformation> | typeof EmptyArgument | undefined): string[] {
	const args = combined(valueOf(node));
	return args.length > 0 && args.every(RString.is) ? args.map(a => a.content.str) : [];
}

/** the values `c(a, b)` combines, or the node itself */
const combined = (node: RNode<ParentInformation> | undefined) => RFunctionCall.isNamed(node, Identifier.make('c')) ? node.arguments.map(a => valueOf(a)) : [node];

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
		}
		return DfgVertex.isVariableDefinition(graph.getVertex(from)) ? [NodeId.recoverName(from, ast.idMap) ?? ''] : RSymbol.is(node) ? datasetShape(Identifier.getName(node.content))?.columns ?? [] : [];
	}).filter(n => n !== '').toArray() ?? [];
}

/** Whether the definition happens whenever the code around it runs (that is under the conditions `within`): what `load` binds depends only on the load itself, and the body of a loop that `runsOnce` runs as well. */
const unconditional = (graph: DataflowGraph, id: NodeId, runsOnce: (loop: NodeId) => boolean, within: readonly ControlDependency[] = []) => graph.getVertex(id)?.cds?.every(cd => DfgVertex.hasOrigin(graph.getVertex(cd.id), BuiltInProcName.Load) || within.some(w => w.id === cd.id && w.when === cd.when) || cd.when === true && runsOnce(cd.id)) ?? true;

/** Whether `id` is a name `rm` is given, which it does not read. */
const removesNamed = (graph: DataflowGraph, id: NodeId) => graph.edgesTo(id).entries().some(([from, e]) => DfEdge.includesType(e, EdgeType.NonStandardEvaluation) && DfgVertex.hasOrigin(graph.getVertex(from), BuiltInProcName.Rm));

/** Whether the definition is an assignment or what one assigns, which flowR knows as a definition of its own. */
const isAssigned = (graph: DataflowGraph, id: NodeId): boolean => DfgVertex.isVariableDefinition(graph.getVertex(id)) || graph.ingoingEdges(id)?.entries().some(([from, e]) => DfEdge.includesType(e, EdgeType.DefinedBy) && DfgVertex.isVariableDefinition(graph.getVertex(from))) === true;

/** The reads that are arguments a call takes as plain data (like both sides of `==`), which a function cannot be. */
function valueReads(graph: DataflowGraph, ast: NormalizedAst, qualified: ReadonlyMap<NodeId, Identifier | undefined>): Set<NodeId> {
	const reads = new Set<NodeId>();
	for(const [id, vertex] of graph.vertices(true)) {
		const fn = DfgVertex.isFunctionCall(vertex) ? qualified.get(id) : undefined;
		const formals = fn === undefined ? undefined : statedSignatureOf(StatedSignatures, Identifier.getName(fn), Identifier.getNamespace(fn))?.args;
		if(formals === undefined || !DfgVertex.isFunctionCall(vertex)) {
			continue;
		}
		const dots = formals.findIndex(([name]) => name === '...');
		for(const [i, arg] of vertex.args.entries()) {
			if(arg === EmptyArgument) {
				continue;
			}
			const formal = arg.name === undefined ? dots < 0 || i < dots ? formals[i] : undefined : formals.find(([name]) => name === arg.name);
			const node = ast.idMap.get(arg.nodeId);
			if(formal?.[1].includes('atomic') && node !== undefined) {
				reads.add(RArgument.isWithValue(node) ? node.value.info.id : node.info.id);
			}
		}
	}
	return reads;
}

/**
 * Whether R provides the name itself in the way it is read: a call finds the functions of the base packages, any other read
 * the data sets R ships, or a function of the base packages, which many calls take as any value (`glimpse(df)`, `c(q, 1)`).
 */
const providedByR = (name: string, kind: SymbolKind) => kind !== SymbolKind.Value && baseRExportOwner(name) !== undefined
	|| kind !== SymbolKind.Function && (BaseValues.has(name) || BaseDatasets.has(name) || datasetShape(name) !== undefined);

/** the most functions a package may export to count as one that may ship data flowR does not know (`palmerpenguins` exports `path_to_file`) */
const MaxDataPackageExports = 3;

/** the pipes of magrittr, which bind `.` to the value piped in */
const MagrittrPipes: ReadonlySet<string> = new Set(['%>%', '%T>%', '%$%', '%<>%']);

/** Whether the call works in the global environment, as its `envir` names it (`rm(x, envir = globalenv())`), `undefined` if it names none. */
function inGlobalEnvironment(vertex: DataflowGraphVertexInfo | undefined, ast: NormalizedAst): boolean | undefined {
	const envir = DfgVertex.isFunctionCall(vertex) ? vertex.args.find(a => a !== EmptyArgument && a.name === 'envir') : undefined;
	const value = envir === undefined || envir === EmptyArgument ? undefined : valueOf(ast.idMap.get(envir.nodeId));
	return value === undefined ? undefined : namesGlobal(value);
}

const GlobalFrameCalls: ReadonlySet<BrandedIdentifier> = new Set<BrandedIdentifier>(['globalenv', 'environment', 'topenv', 'parent.frame']);
/** Whether code at the top level names the global environment by `node`: `globalenv()`, `environment()`, `topenv()`, `parent.frame()`, `.GlobalEnv`, or its position `1` (`assign("x", 1, pos = 1)`). */
const namesGlobal = (node: RNode<ParentInformation>): boolean => RFunctionCall.isNamed(node, GlobalFrameCalls) && node.arguments.length === 0
	|| RSymbol.is(node) && node.content === Identifier.make('.GlobalEnv') || RNumber.is(node) && node.content.num === 1;

/** Whether the call works in the environment its `envir` names (`rm(x, envir = e)`), other than the global one. */
const inOtherEnvironment = (vertex: DataflowGraphVertexInfo | undefined, ast: NormalizedAst) => inGlobalEnvironment(vertex, ast) === false;

/** the value of an argument, or the node itself if it is none, nothing for an empty argument */
const valueOf = (node: RNode<ParentInformation> | typeof EmptyArgument | undefined) => node === EmptyArgument ? undefined : RArgument.isWithValue(node) ? node.value : node;

/**
 * Where the code defines what `id` reads or calls, leaving out R's own functions and constants. A read of a value bound
 * without an assignment (`x` once `attach(list(x = 1))` or `list2env(list(x = 1))` ran) has no origin, but reads the value or the argument naming it, and lazy data (`lung` once `library(survival)` ran) the load attaching it.
 */
const definedBy = (graph: DataflowGraph, id: NodeId): Origin[] => Dataflow.origin(graph, id)?.filter(o => o.type !== OriginType.BuiltInFunctionOrigin && o.type !== OriginType.ConstantOrigin)
	?? (DfgVertex.isUse(graph.getVertex(id)) ? Dataflow.targetsOf(graph, id, EdgeType.Reads).filter(t => !NodeId.isBuiltIn(t) && (DfgVertex.isValue(graph.getVertex(t)) || DfgVertex.hasOrigin(graph.getVertex(t), BuiltInProcName.Library) || RArgument.is(graph.idMap?.get(t)) || DfgVertex.isVariableDefinition(graph.getVertex(t))))
		.map((t): Origin => DfgVertex.isVariableDefinition(graph.getVertex(t)) ? { type: OriginType.ReadVariableOrigin, id: t } : { type: OriginType.ConstantOrigin, id: t }) : []);

/**
 * The reads the functions a call runs leave open, through the functions these call in turn: the reads of their bodies
 * that resolve to nothing of the body itself (which is all a parameter or a local is) nor to what `local` defines (in `scoped`) the function is made in,
 * and the functions it runs, each with the definition whose call it runs within (see {@link CellNeed.of}).
 */
function openReadsOfCalled(call: NodeId, graph: DataflowGraph, scoped: ReadonlySet<NodeId>, targetsOf: (call: NodeId, of: NodeId | undefined) => readonly (readonly [NodeId, NodeId | undefined])[]): { reads: [NodeId, NodeId | undefined][], runs: [NodeId, NodeId | undefined][] } {
	const seen = new Set<string>();
	const found: [NodeId, NodeId | undefined][] = [];
	const runs: [NodeId, NodeId | undefined][] = [];
	for(const todo: [NodeId, NodeId | undefined][] = [[call, undefined]]; todo.length > 0;) {
		const [at, from] = todo.pop() as [NodeId, NodeId | undefined];
		const caller = graph.getVertex(at);
		const given = new Set(DfgVertex.isFunctionCall(caller) ? caller.args.flatMap(a => a === EmptyArgument ? [] : [a.nodeId]) : []);
		const defaulted = (id: NodeId) => graph.getVertex(id)?.cds?.some(cd => cd.byPromise === true && Dataflow.targetsOf(graph, cd.id, EdgeType.DefinedByOnCall).some(t => given.has(t))) === true;
		const hooks = DfgVertex.hasOrigin(caller, BuiltInProcName.RegisterHook) ? [...given].filter(a => DfgVertex.isFunctionDefinition(graph.getVertex(a))) : [];
		for(const [target, of] of [...targetsOf(at, from), ...hooks.map(h => [h, from] as const)]) {
			const fn = graph.getVertex(target);
			if(seen.has(`${target} ${of}`) || !DfgVertex.isFunctionDefinition(fn)) {
				continue;
			}
			seen.add(`${target} ${of}`);
			runs.push([target, of]);
			const scope = graph.idMap === undefined || graph.idMap.has(target) && !hooks.includes(target) ? target : RNode.findEnclosing(at, graph.idMap, RFunctionDefinition.is) ?? target;
			const inside = (id: NodeId) => fn.subflow.graph.has(id) || graph.idMap !== undefined && RNode.findEnclosing(id, graph.idMap, n => n.info.id === scope) !== undefined;
			/* a name that is a parameter of a function around the called one, which the closure finds first (`f` of `threePC <- function(f) function(x) f(x)`) */
			const parameterAround = (id: NodeId) => {
				const name = NodeId.recoverName(id, graph.idMap);
				const idMap = graph.idMap;
				for(let around = idMap === undefined ? undefined : RNode.strictlyEnclosingFunction(target, idMap); around !== undefined && idMap !== undefined; around = RNode.strictlyEnclosingFunction(around, idMap)) {
					const definition = idMap.get(around);
					if(RFunctionDefinition.is(definition) && definition.parameters.some(p => Identifier.getName(p.name.content) === name)) {
						return true;
					}
				}
				return false;
			};
			for(const id of fn.subflow.graph) {
				const vertex = graph.getVertex(id);
				const resolved = definedBy(graph, id);
				if(!defaulted(id) && (DfgVertex.isUse(vertex) && !removesNamed(graph, id) && !RArgument.is(graph.idMap?.get(id)) || DfgVertex.isFunctionCall(vertex) && Identifier.getNamespace(vertex.name) === undefined) && !parameterAround(id) && (resolved.length === 0 || resolved.some(o => (!inside(o.id) || !boundBefore(graph, o.id, id)) && !scoped.has(o.id)))) {
					found.push([id, of]);
				}
			}
			todo.push(...Dataflow.callsIn(fn, graph).map(([id]): [NodeId, NodeId | undefined] => [id, of]));
		}
	}
	return { reads: found, runs };
}

/** Whether the body binds what it reads before the read: a global it binds (`b <<- b + 1`) only once the assignment is done. */
function boundBefore(graph: DataflowGraph, def: NodeId, read: NodeId): boolean {
	const node = graph.idMap?.get(def);
	const assignment = SourceRange.fromNode(node === undefined || graph.idMap === undefined ? undefined : RNode.directParent(node, graph.idMap));
	const at = SourceRange.fromNode(graph.idMap?.get(read));
	return !Dataflow.definedBySuperAssignment(graph, def) || assignment !== undefined && at !== undefined && doneBefore(assignment, at);
}

/** The key of what the session binds that satisfies `need`, if it binds any: the name itself, or for a variable whatever binds any name (`load`). */
const bindingOf = (session: Session, need: Pick<CellNeed, 'anyOf'>) => {
	for(const want of need.anyOf) {
		for(const key of keysOf(want)) {
			const have = session.get(key);
			if(have !== undefined && matches(want.kind, have.kind ?? SymbolKind.Any) && takes(want, have)) {
				return key;
			}
		}
	}
	return undefined;
};
/** the session keys that may bind what is wanted, in the order {@link bindingOf} tries them, built once per want */
const wantedKeys = new WeakMap<CellSymbol, readonly string[]>();
function keysOf(want: CellSymbol): readonly string[] {
	let keys = wantedKeys.get(want);
	if(keys === undefined) {
		keys = lookups(want).flatMap(r => [
			sessionKey({ resource: r, name: want.name }), ...want.resource === CellResource.Variable ? [sessionKey({ resource: r, name: AnyName })] : []
		]);
		wantedKeys.set(want, keys);
	}
	return keys;
}
const satisfied = (session: Session, need: CellNeed) => (bindingOf(session, need) !== undefined) !== (need.absent === true)
	|| need.unless !== undefined && bindingOf(session, { anyOf: need.unless }) !== undefined;
/** the function definitions a cell running in the session calls: those a need that counts is bound to, as the call of the name resolves to whatever it is bound to then */
function liveDefinitions(session: Session, needs: readonly CellNeed[]): ReadonlySet<NodeId> {
	const live = new Set<NodeId>();
	for(let grew = true; grew;) {
		const before = live.size;
		needs.filter(n => n.of === undefined || live.has(n.of)).forEach(n => session.get(bindingOf(session, n) ?? '')?.fns?.forEach(h => live.add(h.fn)));
		grew = live.size > before;
	}
	return live;
}
/** whether the need or effect counts as the cell runs, as it is no part of a function body or the cell calls that function (see {@link liveDefinitions}) */
const counts = (live: ReadonlySet<NodeId>) => (n: { readonly of?: NodeId }) => n.of === undefined || live.has(n.of);
/** the needs of a cell running in the session: a read of a function body counts only if the cell calls that function */
const liveNeeds = (session: Session, needs: readonly CellNeed[]) => needs.filter(counts(liveDefinitions(session, needs)));
/** whether a cell before set the chunk option for the knitted cell, unless its own header sets it */
const chunkOption = (session: Session, cell: NotebookCell, option: ChunkOption) => cell.runner === CellRunner.Knitr
	&& (option === 'eval' && session.has(sessionKey(KnitExitState)) || cell.sets?.includes(option) !== true && session.has(sessionKey(ChunkOptions[option][0])));
/** whether knitting goes on after the knitted cell fails, as its options or a cell before say `error = TRUE` */
const continues = (session: Session, cell: NotebookCell) => cell.tolerant === true || chunkOption(session, cell, 'error');
/** what the cell misses when it runs in the session: nothing if knitr does not run it, and only softly if knitting goes on after it fails */
function missingIn(session: Session, facts: CellFacts, withLacks = false): CellNeed[] {
	const missing = chunkOption(session, facts.cell, 'eval') ? [] : liveNeeds(session, [...facts.needs, ...facts.bans ?? [], ...withLacks ? facts.lacks : []]).filter(n => !satisfied(session, n));
	return continues(session, facts.cell) ? missing.map(n => ({ ...n, soft: true })) : missing;
}

/** Whether the code `a` is done before `b` starts, `a` being anywhere if not known. */
const doneBefore = (a: SourceRange | undefined, b: SourceRange) => a === undefined || a[2] < b[0] || a[2] === b[0] && a[3] < b[1];

/**
 * Runs the cell in the session as run `at`, noting in `by` which run bound what. A cell lacking what it needs stops at the
 * first read it lacks, doing nothing it is not done with before, and with knitr's `error = TRUE` goes on with the next unit of expressions.
 */
function run(session: Session, facts: CellFacts, at = -1, by = new Map<string, number>()): void {
	if(chunkOption(session, facts.cell, 'eval')) {
		return;
	}
	const started: Session = new Map(Object.values(KnitOptions).map(([option]) => sessionKey(option)).filter(k => session.has(k)).map(k => [k, AnyValue]));
	const needs = [...facts.needs, ...facts.lacks, ...facts.bans ?? []];
	const live = counts(liveDefinitions(session, needs));
	const failing = needs.filter(live).filter(n => !n.soft && n.range !== undefined && !satisfied(session, n));
	const tolerant = continues(session, facts.cell);
	const done = (e: CellEffect) => failing.every(n => tolerant && n.unit !== undefined && n.unit !== e.unit || doneBefore(e.range, n.range as SourceRange));
	for(const e of facts.effects.filter(live).filter(done)) {
		if('binds' in e) {
			if(e.when !== undefined && !session.has(sessionKey(e.when))) {
				continue;
			}
			const alias = e.alias === undefined ? undefined : session.get(sessionKey(variable(e.alias, SymbolKind.Any)));
			const kept = e.part === undefined ? [] : session.get(sessionKey(e.binds))?.fns?.filter(h => e.part === true || h.at !== e.part) ?? [];
			const key = sessionKey(e.binds);
			session.set(key, { kind: e.binds.kind, ...e.binds.types === undefined ? {} : { types: e.binds.types, plain: e.binds.plain }, fns: [...kept, ...(alias === undefined ? e.fns?.filter(live) : alias.fns) ?? []], ...stacks(session, key) });
			by.set(key, at);
		} else if('bindsAny' in e) {
			const key = sessionKey({ resource: e.bindsAny, name: AnyName });
			session.set(key, { ...AnyValue, ...stacks(session, key) });
			by.set(key, at);
		} else if(facts.cell.maybe) {
			continue;
		} else if('removes' in e) {
			if(!session.get(sessionKey(e.removes))?.stacked) {
				session.delete(sessionKey(e.removes));
			}
		} else {
			for(const key of session.keys().filter(k => k.startsWith(`${CellResource.Variable} `) && clearsName(e, k.slice(CellResource.Variable.length + 1))).toArray()) {
				session.delete(key);
			}
		}
	}
	const afresh = (name: string) => startsAfresh(facts.cell.runner, name, started) || startsAfresh(facts.cell.runner, name, session);
	for(const key of session.keys().filter(k => k.startsWith(`${CellResource.State} `) && afresh(k.slice(CellResource.State.length + 1))).toArray()) {
		session.delete(key);
	}
}

/** A cell that lacked something when it ran, `at` being its place in the order. */
export interface OrderFailure {
	readonly cell:    CellIndex
	readonly at:      number
	readonly missing: readonly CellNeed[]
}

/** Runs the cells in `order` in one fresh session and reports each cell that needs something the session lacks when it runs. */
export function checkOrder(facts: readonly CellFacts[], order: readonly CellIndex[]): OrderFailure[] {
	const session: Session = new Map();
	return order.flatMap((cell, at) => {
		const missing = missingIn(session, facts[cell]);
		run(session, facts[cell]);
		return missing.length > 0 ? [{ cell, at, missing }] : [];
	});
}

/** The session as a fresh one holds it after some cells ran, as {@link sessionsAlong} hands it out. */
export type OrderSession = ReadonlyMap<string, unknown>;

/** The sessions along `order` in a fresh session: the one before the first cell, after the first, and so on, as {@link checkOrder} runs them. */
export function sessionsAlong(facts: readonly CellFacts[], order: readonly CellIndex[]): OrderSession[] {
	const session: Session = new Map();
	const along: OrderSession[] = [new Map(session)];
	for(const cell of order) {
		run(session, facts[cell]);
		along.push(new Map(session));
	}
	return along;
}

/**
 * Whether `order` runs without a cell missing what is not soft, as {@link checkOrder} tells, given that its first `start`
 * cells ran into `session` (see {@link sessionsAlong}) without; it stops at the first cell that misses something.
 */
export function runsFrom(facts: readonly CellFacts[], order: readonly CellIndex[], start = 0, session: OrderSession = new Map()): boolean {
	const now: Session = new Map(session as Session);
	for(let at = start; at < order.length; at++) {
		if(missingIn(now, facts[order[at]]).some(n => !n.soft)) {
			return false;
		}
		run(now, facts[order[at]]);
	}
	return true;
}

/** the cells that ran and the session after them, the same for two paths that lead to the same state */
const stateKey = (order: readonly CellIndex[], session: Session, moves: CellMoves) => JSON.stringify([uniqueArray(order).sort((x, y) => x - y), [...session].sort(([x], [y]) => x.localeCompare(y)), moves === CellMoves.Any ? -1 : order.at(-1)]);

/** how often an order runs each of the cells, as `runs` says for all of them or for code cells and inline code apart */
export function runsOf(facts: readonly CellFacts[], runs: RunsPerCell | CellRuns): RunsPerCell[] {
	return facts.map(f => typeof runs === 'string' ? runs : f.cell.inline ? runs.inline : runs.code);
}

/**
 * Every order in which the cells run without missing anything, cells not run yet and earlier in the notebook first, each
 * cell running as often as `runs` allows and moving from cell to cell as `moves` allows. An order that cannot go on, as
 * no cell can run (e.g., after an `rm`), ends a path, and so does one that ran every cell. An order may run a cell again
 * only if that leads to a state of the session the path has not been in, and no order runs more than twice as many cells
 * as there are, so no path winds through every state of a large session. Every order along a path
 * that runs the cells that have to run (see {@link completes}) is listed, the longest first.
 * With `withLacks`, a cell that lacks what no order provides (see {@link CellFacts#lacks}) does not run either, so that
 * every order listed runs without an error. Without, the orders are those that run as far as the order of the cells is
 * concerned, as a reordering asks.
 */
export function* workingOrders(facts: readonly CellFacts[], withLacks = false, runs: RunsPerCell | CellRuns = RunsPerCell.Once, moves = CellMoves.Any): Generator<CellIndex[]> {
	const each = runsOf(facts, runs);
	const order: CellIndex[] = [];
	const again = each.some(repeats);
	const seen = new Set<string | undefined>([stateKey([], new Map(), moves)]);
	function* extend(session: Session): Generator<CellIndex[]> {
		let extended = false;
		const ran = new Set(order), complete = ranMust(each, order);
		const cells = again ? facts.keys().toArray().sort((a, b) => Number(ran.has(a)) - Number(ran.has(b))) : facts.keys();
		for(const i of again && (ran.size === facts.length || order.length >= facts.length * 2) ? [] : cells) {
			if((repeats(each[i]) || !ran.has(i)) && mayMove(moves, order, i) && missingIn(session, facts[i], withLacks).every(n => n.soft)) {
				const next = new Map(session);
				run(next, facts[i]);
				order.push(i);
				const key = again ? stateKey(order, next, moves) : undefined;
				if(key === undefined || !seen.has(key)) {
					extended = true;
					seen.add(key);
					yield* extend(next);
					seen.delete(key);
				}
				order.pop();
			}
		}
		if(order.length > 0 ? !extended || complete : !extended && !complete) {
			yield [...order];
		}
	}
	yield* extend(new Map());
}

/** whether the `order` ran every cell that has to run, as `each` says per cell */
const ranMust = (each: readonly RunsPerCell[], order: readonly CellIndex[]) => each.every((r, i) => !runsEvery(r) || order.includes(i));

/**
 * Whether some order may run every cell that has to run, as `each` says per cell, as far as what the cells bind goes: a cell
 * may run once all it needs (but what it may do without) is bound by a cell that may run, or knitr skips it or goes on after
 * it fails. If a cell that has to run never may (`z <- w + 1` and `w <- z + 1`), no order runs all, which this tells at once,
 * where the search would try every order of the other cells first.
 */
function mayComplete(facts: readonly CellFacts[], each: readonly RunsPerCell[], session: Session = new Map(), ran: ReadonlySet<CellIndex> = new Set()): boolean {
	/* what the session may hold under each key: what it holds now and whatever a cell that may run binds */
	const now = new Map<string, Pick<CellSymbol, 'kind' | 'types' | 'plain'>[]>([...session].map(([k, v]) => [k, [v]]));
	const held = new Map(now);
	const hold = (key: string, value: Pick<CellSymbol, 'kind' | 'types' | 'plain'>) => held.set(key, [...held.get(key) ?? [], value]);
	const knitSkips = [ChunkOptions.eval[0], ChunkOptions.error[0], KnitExitState].map(sessionKey);
	const skipped = (f: CellFacts) => f.cell.tolerant === true || f.cell.runner === CellRunner.Knitr && knitSkips.some(k => held.has(k));
	const bound = (need: CellNeed) => need.soft === true || need.of !== undefined || need.absent === true || need.unless !== undefined
		/* what no other cell provides (the plot of a knitted chunk) only the session may hold already */
		|| need.anyOf.some(want => lookups(want).some(r => (need.providers.length === 0 ? now : held).get(sessionKey({ resource: r, name: want.name }))?.some(h => matches(want.kind, h.kind) && takes(want, h))
			|| want.resource === CellResource.Variable && (need.providers.length === 0 ? now : held).has(sessionKey({ resource: r, name: AnyName }))));
	const may = new Set<CellIndex>();
	for(let grew = true; grew;) {
		grew = false;
		for(const [i, f] of facts.entries()) {
			if(!ran.has(i) && !may.has(i) && (skipped(f) || f.needs.every(bound))) {
				may.add(i);
				grew = true;
				f.effects.forEach(e => 'binds' in e ? hold(sessionKey(e.binds), e.binds) : 'bindsAny' in e ? hold(sessionKey({ resource: e.bindsAny, name: AnyName }), AnyValue) : undefined);
			}
		}
	}
	return each.every((r, i) => !runsEvery(r) || ran.has(i) || may.has(i));
}

/** Whether the `order` runs every cell that `runs` asks it to run. */
export function completes(facts: readonly CellFacts[], order: readonly CellIndex[], runs: RunsPerCell | CellRuns = RunsPerCell.Once): boolean {
	return ranMust(runsOf(facts, runs), order);
}

/** The cells that may have to run again once the `changed` cells ran again or changed, as they (transitively) read what these provide. */
export function affectedCells(facts: readonly CellFacts[], changed: readonly CellIndex[]): CellIndex[] {
	const affected = new Set(changed);
	for(let grew = true; grew;) {
		grew = false;
		for(const [i, f] of facts.entries()) {
			if(!affected.has(i) && f.needs.some(n => n.providers.some(p => affected.has(p)))) {
				affected.add(i);
				grew = true;
			}
		}
	}
	return [...affected].filter(c => !changed.includes(c)).sort((a, b) => a - b);
}

/** What makes the result of a notebook depend on how often and in which order its cells ran, beyond whether they run. */
export enum HazardKind {
	/** the cell reads what it binds itself (`x <- x + 1`), so each time it runs again it builds on its own last result */
	Accumulates = 'accumulates',
	/** several cells bind what the cell reads, each without reading it, so the cell gets the value of whichever ran last */
	Competes = 'competes',
	/** the cell draws on a plot another cell opens, so each time it runs again it draws once more */
	Draws = 'draws'
}

export interface OrderHazard {
	readonly kind:      HazardKind
	readonly cell:      CellIndex
	readonly need:      CellNeed
	/** for {@link HazardKind.Accumulates} the cells that bind the name first, for {@link HazardKind.Competes} those binding it anew */
	readonly providers: readonly CellIndex[]
}

/* closing the device (`dev.off()`), which any open device satisfies, draws nothing */
const drawsOn = (need: CellNeed) => need.resource === CellResource.State && need.name === PlotState.name && !need.anyOf.some(s => s.name === DeviceState.name);
/** whether the cell binds the variable or state (as `runif` advances the seed) it needs from another cell, after reading it, but not a plot it opens anew after drawing on the old one */
const rebinds = (facts: CellFacts, need: CellNeed) => !need.changes && (need.resource === CellResource.Variable || need.resource === CellResource.State && !drawsOn(need)) && need.anyOf.some(s => provides(facts, s));
/** whether running the cell again changes what it did before: it builds on its own result or draws once more */
const buildsOnItself = (facts: CellFacts, need: CellNeed) => rebinds(facts, need) || drawsOn(need);
const reads = (facts: CellFacts, need: CellNeed) => facts.needs.some(n => n.resource === need.resource && n.name === need.name);

/**
 * The reads of the cells whose result depends on more than whether the cells run: a cell building on its own last result,
 * which gives another result each time it runs again, and a read of a name several cells bind anew, which gets the value of
 * whichever of them ran last.
 */
export function orderHazards(facts: readonly CellFacts[]): OrderHazard[] {
	return facts.flatMap((f, cell) => f.needs.flatMap((need): OrderHazard[] => {
		if(rebinds(f, need)) {
			return [{ kind: HazardKind.Accumulates, cell, need, providers: need.providers }];
		}
		if(drawsOn(need) && need.providers.length > 0) {
			return [{ kind: HazardKind.Draws, cell, need, providers: need.providers }];
		}
		const anew = need.resource === CellResource.Variable ? need.providers.filter(p => !reads(facts[p], need)) : [];
		return anew.length > 1 ? [{ kind: HazardKind.Competes, cell, need, providers: anew }] : [];
	}));
}

/**
 * The first order that runs every cell `runs` asks for, moving as `moves` allows, preferring the order of the notebook, if
 * one of the first `tries` orders is one and the search takes no longer than `seconds`.
 */
export function firstWorkingOrder(facts: readonly CellFacts[], tries = 256, runs: RunsPerCell | CellRuns = RunsPerCell.Once, moves = CellMoves.Any, seconds = Infinity): CellIndex[] | undefined {
	const each = runsOf(facts, runs);
	if(!mayComplete(facts, each)) {
		return undefined;
	}
	const end = Date.now() + seconds * 1000;
	if(!each.some(repeats)) {
		return searchOnce(facts, each, end, moves, 1, tries).first;
	}
	let tried = 0;
	for(const order of workingOrders(facts, false, runs, moves)) {
		if(completes(facts, order, runs)) {
			return order;
		}
		if(++tried >= tries || Date.now() > end) {
			return undefined;
		}
	}
	return undefined;
}

/** the most states a search keeps in mind, each a whole session as text, so that a long search does not run out of memory; past it, states are searched again */
const MaxRememberedStates = 100_000;

/**
 * The search of {@link firstWorkingOrder} and {@link countOrders} for cells that run at most once: what may follow depends
 * only on the cells that ran, the session they left, and with `moves` the last of them, so the orders from such a state
 * are counted once, up to `limit`, and a state from which some cell that has to run never may (see {@link mayComplete})
 * is a dead end at once. The first order counted is the first {@link workingOrders} lists. As there, the search gives up
 * after `tries` orders that get stuck (a dead end counting as one) or once past `end`.
 */
function searchOnce(facts: readonly CellFacts[], each: readonly RunsPerCell[], end: number, moves: CellMoves, limit: number, tries = Infinity): OrderCount & { readonly first?: CellIndex[] } {
	const order: CellIndex[] = [];
	const known = new Map<string, number>();
	let steps = 0, tried = 0, late = false;
	let first: CellIndex[] | undefined;
	const count = (session: Session): number => {
		const key = stateKey(order, session, moves);
		const done = known.get(key) ?? (mayComplete(facts, each, session, new Set(order)) ? undefined : 0);
		if(done !== undefined) {
			tried += done === 0 ? 1 : 0;
			if(known.size < MaxRememberedStates) {
				known.set(key, done);
			}
			return done;
		}
		let found = 0, extended = false;
		for(const i of facts.keys()) {
			/* the clock is read now and then only, it costs more than a step */
			late ||= tried >= tries || ++steps % 64 === 0 && Date.now() > end;
			if(found >= limit || late) {
				break;
			}
			if(!order.includes(i) && mayMove(moves, order, i) && missingIn(session, facts[i]).every(n => n.soft)) {
				extended = true;
				const next = new Map(session);
				run(next, facts[i]);
				order.push(i);
				found += count(next);
				order.pop();
			}
		}
		if(order.length > 0 && ranMust(each, order)) {
			found++;
			first ??= [...order];
		} else if(!extended) {
			tried++;
		}
		found = Math.min(found, limit);
		if(!late && known.size < MaxRememberedStates) {
			known.set(key, found);
		}
		return found;
	};
	const total = count(new Map());
	return { count: total, first, ...late ? { cut: 'time' } as const : total >= limit ? { cut: 'limit' } as const : {} };
}

/** How many orders a search counted (see {@link countOrders}), and what ended it early, if anything did. */
export interface OrderCount {
	readonly count: number
	/** `limit`: there are at least `count` orders, `time`: the search ran out of time, so there may be more */
	readonly cut?:  'limit' | 'time'
}

/**
 * Counts the orders that run every cell `runs` asks for, moving as `moves` allows, up to `limit` of them and for at most
 * `seconds`. As {@link checkOrder} does, it treats what a cell lacks (see {@link CellFacts#lacks}) as provided, since no
 * order helps with it: so a notebook whose order of the cells is fine counts its orders even if a cell lacks something.
 */
export function countOrders(facts: readonly CellFacts[], limit: number, seconds = Infinity, runs: RunsPerCell | CellRuns = RunsPerCell.Once, moves = CellMoves.Any): OrderCount {
	const each = runsOf(facts, runs);
	if(!mayComplete(facts, each)) {
		return { count: 0 };
	}
	const end = Date.now() + seconds * 1000;
	if(!each.some(repeats)) {
		const { first: _, ...counted } = searchOnce(facts, each, end, moves, limit);
		return counted;
	}
	let count = 0, seen = 0;
	for(const order of workingOrders(facts, false, runs, moves)) {
		if(completes(facts, order, runs) && ++count >= limit) {
			return { count, cut: 'limit' };
		}
		/* the clock is read now and then only, it costs more than an order */
		if(++seen % 64 === 0 && Date.now() > end) {
			return { count, cut: 'time' };
		}
	}
	return { count };
}

/** The exact number of orders that run every cell once (see {@link countOrdersOverStates}), `log10` of it (`null` if there is none), and how many states the count went through. */
export interface ExactOrderCount {
	readonly count:  bigint
	readonly log10:  number | null
	/** the count as a number, if it is below 2^53 */
	readonly exact?: number
	readonly states: number
}

/** Who reads and who writes each key of the session (see {@link sessionAccess}). */
interface SessionAccess {
	readonly readers: ReadonlyMap<string, ReadonlySet<CellIndex>>
	readonly writers: ReadonlyMap<string, ReadonlySet<CellIndex>>
	/** for each key, the cells that read it through their needs alone, with those needs */
	readonly byNeeds: ReadonlyMap<string, ReadonlyMap<CellIndex, readonly CellNeed[]>>
}

/**
 * The cells that may read and that may write each key of the session, `undefined` for an effect it does not know. A cell
 * reads all {@link missingIn} and {@link run} look up: its needs, lacks, bans and what they do not count `unless`, as
 * {@link keysOf} looks them up with the names any binding binds, knitr's chunk options and `knit_exit`, the package
 * options keeping state, and what its effects read (the name `when` binds, the `alias`, and what a binding of a `part`,
 * of the search path, or a removal finds). A soft need is no read unless some need or effect of the cell belongs to a
 * function body or binds a function a call returned (`of`): it never stops the cell nor what the cell does, and only
 * decides through the functions it binds (see {@link liveDefinitions}) which of those count. A cell writes what it binds
 * or removes, `rm(list = ls())` any name of the global environment, and the state its runner gives it afresh.
 */
function sessionAccess(facts: readonly CellFacts[]): SessionAccess | undefined {
	const readers = new Map<string, Set<CellIndex>>();
	const writers = new Map<string, Set<CellIndex>>();
	const note = (to: Map<string, Set<CellIndex>>, key: string, i: CellIndex) => {
		const has = to.get(key);
		if(has === undefined) {
			to.set(key, new Set([i]));
		} else {
			has.add(i);
		}
	};
	const knitKeys = [KnitExitState, ChunkOptions.eval[0], ChunkOptions.error[0]].map(sessionKey);
	const keptKeys = Object.values(KnitOptions).map(([option]) => sessionKey(option));
	const clearing: CellIndex[] = [];
	const byNeeds = new Map<string, Map<CellIndex, CellNeed[]>>();
	const otherwise = new Map<string, Set<CellIndex>>();
	for(const [i, f] of facts.entries()) {
		const read = (key: string) => {
			note(readers, key, i);
			note(otherwise, key, i);
		};
		const readFor = (need: CellNeed) => (key: string) => {
			note(readers, key, i);
			let cells = byNeeds.get(key);
			if(cells === undefined) {
				byNeeds.set(key, cells = new Map<CellIndex, CellNeed[]>());
			}
			cells.set(i, [...cells.get(i) ?? [], need]);
		};
		const write = (key: string) => note(writers, key, i);
		if(f.cell.runner === CellRunner.Knitr) {
			knitKeys.forEach(read);
		}
		if(RunnerFreshState[f.cell.runner ?? CellRunner.Session].length > 0) {
			keptKeys.forEach(read);
		}
		const needs = [...f.needs, ...f.lacks, ...f.bans ?? []];
		const partly = needs.some(n => n.of !== undefined) || f.effects.some(e => e.of !== undefined || 'fns' in e && e.fns?.some(h => h.of !== undefined));
		for(const need of needs.filter(n => partly || n.soft !== true)) {
			[...need.anyOf, ...need.unless ?? []].forEach(want => keysOf(want).forEach(readFor(need)));
		}
		for(const e of f.effects) {
			if('binds' in e) {
				const key = sessionKey(e.binds);
				write(key);
				if(e.part !== undefined || e.binds.resource === CellResource.Attached) {
					read(key);
				}
				if(e.when !== undefined) {
					read(sessionKey(e.when));
				}
				if(e.alias !== undefined) {
					read(sessionKey(variable(e.alias, SymbolKind.Any)));
				}
			} else if('bindsAny' in e) {
				const key = sessionKey({ resource: e.bindsAny, name: AnyName });
				write(key);
				read(key);
			} else if('removes' in e) {
				const key = sessionKey(e.removes);
				write(key);
				read(key);
			} else if('clears' in e) {
				clearing.push(i);
			} else {
				return undefined;
			}
		}
	}
	/* what a cell may remove of all the session has: any name of the global environment, and state its runner gives it afresh */
	for(const key of readers.keys()) {
		clearing.forEach(i => key.startsWith(`${CellResource.Variable} `) && note(writers, key, i));
		const state = key.startsWith(`${CellResource.State} `) ? key.slice(CellResource.State.length + 1) : undefined;
		if(state !== undefined) {
			facts.forEach((f, i) => freshStateOf(f.cell.runner, state) !== undefined && note(writers, key, i));
		}
	}
	otherwise.forEach((cells, key) => cells.forEach(i => byNeeds.get(key)?.delete(i)));
	return { readers, writers, byNeeds };
}

/**
 * The cells that may interact through the session, in groups (each in the order of the notebook), `undefined` for an
 * effect it does not know: a key (see {@link sessionAccess}) ties the cells that read it to those that write it, and a
 * key no cell reads ties no cell, as nothing a cell runs or misses depends on it. So a cell runs and acts on the keys of
 * its group alone, and the orders of the notebook are the interleavings of those of its groups (as
 * {@link countOrdersOverStates} splits the cells left in each state). With the groups come the keys each cell reads.
 */
export function interactionGroups(facts: readonly CellFacts[]): { readonly groups: CellIndex[][], readonly reads: ReadonlySet<string>[] } | undefined {
	const access = sessionAccess(facts);
	if(access === undefined) {
		return undefined;
	}
	const parent = facts.map((_, i) => i);
	const root = (i: CellIndex): CellIndex => parent[i] === i ? i : (parent[i] = root(parent[i]));
	const reads = facts.map(() => new Set<string>());
	for(const [key, read] of access.readers) {
		read.forEach(i => reads[i].add(key));
		const written = access.writers.get(key);
		if(written !== undefined) {
			const [first, ...rest] = [...read, ...written];
			rest.forEach(i => parent[root(i)] = root(first));
		}
	}
	const groups = new Map<CellIndex, CellIndex[]>();
	facts.forEach((_, i) => groups.set(root(i), [...groups.get(root(i)) ?? [], i]));
	return { groups: [...groups.values()], reads };
}

/** the cells of a set of cells, bit `i` standing for cell `i` */
function* cellsIn(set: bigint): Generator<CellIndex> {
	for(let i = 0; set !== 0n; i++, set >>= 1n) {
		if((set & 1n) === 1n) {
			yield i;
		}
	}
}
const cellBit = (i: CellIndex) => 1n << BigInt(i);
/** what a reader sees of a value of the session: its kind and types, if it holds no function (`undefined` if it does, as then what counts may change) */
const plainValue = (v: Pick<CellSymbol, 'kind' | 'types' | 'plain'> & { readonly fns?: readonly unknown[] }) => (v.fns ?? []).length > 0 ? undefined
	: `${v.kind ?? SymbolKind.Any} ${v.types ?? ''} ${v.types === undefined ? '' : v.plain === true ? 'plain' : v.plain ?? ''}`;
/** the plain value (see {@link plainValue}) the cell writes under the key whenever it writes there, `undefined` if it may write another, a function, or remove the key */
function writesPlainly(f: CellFacts, key: string): string | undefined {
	if(key.startsWith(`${CellResource.State} `) && freshStateOf(f.cell.runner, key.slice(CellResource.State.length + 1)) !== undefined) {
		return undefined;
	}
	let value: string | undefined;
	for(const e of f.effects) {
		const [at, now] = 'binds' in e ? [sessionKey(e.binds), e.alias === undefined ? plainValue({ ...e.binds, fns: e.fns }) : undefined]
			: 'bindsAny' in e ? [sessionKey({ resource: e.bindsAny, name: AnyName }), plainValue(AnyValue)]
				: 'removes' in e ? [sessionKey(e.removes), undefined]
					: [key.startsWith(`${CellResource.Variable} `) ? key : '', undefined];
		if(at === key) {
			if(now === undefined || value !== undefined && value !== now) {
				return undefined;
			}
			value = now;
		}
	}
	return value;
}

/** whether the cell, wherever it touches the key, only takes it away (a removal, `rm(list = ls())`, or state its runner gives it afresh), so that it never puts it there */
function onlyRemoves(f: CellFacts, key: string): boolean {
	return f.effects.every(e => 'binds' in e ? sessionKey(e.binds) !== key : 'bindsAny' in e ? sessionKey({ resource: e.bindsAny, name: AnyName }) !== key : true);
}

/**
 * Counts exactly the orders that run every cell once, as {@link countOrders} does without a limit, by a search over the
 * states of the session that remembers the count from each state, as model counters do with their components:
 * - The orders from a state are the sum, over each cell that may run next, of those from the state it leads to, as
 *   {@link missingIn} and {@link run} look at the session and nothing else, and {@link mayMove} at the last cell (with
 *   `moves`). A state from which some cell never may run (see {@link mayComplete}) has none.
 * - A state is the cells left and of the session only the keys they read (see {@link sessionAccess}), as no other key
 *   decides what they do; so on a fixed order of needs the states are the downsets of the needs.
 * - With `apart` (and `moves` allowing any), the cells left split into parts that do not interact: a key ties those left
 *   that read it to those left that write it, unless it is settled (the session holds it, and every write left puts back
 *   what a reader sees there, see {@link writesPlainly}, as a second `library(dplyr)` does, or the session does not hold it
 *   and every write left only takes it away, see {@link onlyRemoves}). Nor does it tie a cell that reads it only for needs
 *   met for good (the session binds what they want to a plain value no write left changes, and none of their keys holds a
 *   function now or later): they stay met whatever runs, as the needs of a call to a function any of several loaded packages
 *   may provide do once one of them is loaded. No cell of one part then sees
 *   what a cell of another does, so an order is valid iff its restriction to each part is (Mazurkiewicz traces), and the
 *   orders are the ways to interleave the parts, `n! / (n_1! ··· n_k!)`, times the product of their orders. As this holds
 *   in each state, cells that only read what a cell before set up count over the sum of their states, not their product.
 *
 * `undefined` unless every cell runs exactly once, or once the count went through more than `states` states or took
 * longer than `seconds`, so that the caller falls back to a bound (see {@link boundOrders}).
 */
export function countOrdersOverStates(facts: readonly CellFacts[], states: number, seconds = Infinity, runs: RunsPerCell | CellRuns = RunsPerCell.Once, moves = CellMoves.Any, apart = true): ExactOrderCount | undefined {
	const each = runsOf(facts, runs);
	if(each.some(r => r !== RunsPerCell.Once)) {
		return undefined;
	}
	const done = (count: bigint, states: number): ExactOrderCount => ({ count, log10: count === 0n ? null : log10Big(count), ...count < 2n ** 53n ? { exact: Number(count) } : {}, states });
	if(!mayComplete(facts, each)) {
		return done(0n, 0);
	} else if(facts.length === 0) {
		/* an order runs some cell, as {@link countOrders} counts them */
		return done(0n, 1);
	}
	const end = Date.now() + seconds * 1000;
	const all = (1n << BigInt(facts.length)) - 1n;
	const access = sessionAccess(facts);
	const setOf = (cells: ReadonlySet<CellIndex>) => cells.values().reduce((s, i) => s | cellBit(i), 0n);
	/* who reads each key (everyone, without the keys), and the keys that tie cells, with who writes which plain value there */
	const readersOf = new Map(access?.readers.entries().map(([key, cells]) => [key, setOf(cells)]));
	const ties = access?.writers.entries().filter(([key]) => readersOf.has(key)).map(([key, cells]) => {
		const plainly = new Map<string, bigint>();
		cells.forEach(i => {
			const value = writesPlainly(facts[i], key);
			if(value !== undefined) {
				plainly.set(value, (plainly.get(value) ?? 0n) | cellBit(i));
			}
		});
		return { key, readers: readersOf.get(key) as bigint, writers: setOf(cells), plainly, byNeeds: access?.byNeeds.get(key), removing: setOf(new Set(cells.values().filter(i => onlyRemoves(facts[i], key)))) };
	}).toArray() ?? [];
	const tieOf = new Map(ties.map(t => [t.key, t]));
	/* whether every write left of the key puts back the plain value (see writesPlainly), or any plain value if none is given */
	const keeps = (key: string, left: bigint, value?: string) => {
		const tie = tieOf.get(key);
		const plain = tie === undefined ? 0n : value === undefined ? tie.plainly.values().reduce((a, b) => a | b, 0n) : tie.plainly.get(value) ?? 0n;
		return tie === undefined || (tie.writers & left & ~plain) === 0n;
	};
	/*
	 * A need is met for good once the session binds what it wants to a plain value every write left puts back, and every
	 * key it may bind holds no function, now or after a write left. Then it stays met whatever runs, and as no function
	 * hangs on it, it decides nothing else (see liveDefinitions): the cells left that write its keys no longer matter to
	 * the cell that needs it, as a clause the assignment satisfies no longer ties its variables in a model counter.
	 * A need of the cell being absent (see CellNeed.absent) is never met for good, as a write may break it.
	 */
	const metForGood = (need: CellNeed, left: bigint, session: Session) => {
		const key = need.absent === true ? undefined : bindingOf(session, need);
		const value = key === undefined ? undefined : plainValue(session.get(key) as Pick<CellSymbol, 'kind'>);
		return key !== undefined && value !== undefined && keeps(key, left, value) && need.anyOf.every(want => keysOf(want).every(k => {
			const held = session.get(k);
			return (held === undefined || plainValue(held) !== undefined) && keeps(k, left);
		}));
	};
	const parts = (left: bigint, session: Session): bigint[] => {
		let groups: bigint[] = [];
		const met = new Map<CellNeed, boolean>();
		const metNow = (need: CellNeed) => met.get(need) ?? met.set(need, metForGood(need, left, session)).get(need);
		for(const { key, readers, writers, plainly, byNeeds, removing } of ties) {
			let read = readers & left;
			const written = writers & left;
			const held = session.get(key), value = held === undefined ? undefined : plainValue(held);
			/* settled: the session holds a plain value every write left puts back, or nothing and every write left only takes it away */
			const settled = held === undefined ? (written & ~removing) === 0n : value !== undefined && (written & ~(plainly.get(value) ?? 0n)) === 0n;
			if(read === 0n || written === 0n || settled) {
				continue;
			}
			/* a cell reading the key only for needs met for good is no longer tied by it */
			byNeeds?.forEach((needs, i) => {
				if((read & cellBit(i)) !== 0n && needs.every(metNow)) {
					read &= ~cellBit(i);
				}
			});
			if(read !== 0n) {
				let part = read | written;
				groups = groups.filter(g => (g & part) === 0n || (part |= g, false));
				groups.push(part);
			}
		}
		const tied = groups.reduce((a, b) => a | b, 0n);
		return [...groups, ...cellsIn(left & ~tied).map(cellBit)];
	};
	/* a value of the session by number, the same for the same text, each value turned into text once */
	const numbers = new WeakMap<object, number>(), texts = new Map<string, number>();
	const numberOf = (value: object) => {
		let n = numbers.get(value);
		if(n === undefined) {
			const text = JSON.stringify(value);
			n = texts.get(text) ?? texts.size;
			texts.set(text, n);
			numbers.set(value, n);
		}
		return n;
	};
	const stateKey = (left: bigint, session: Session, last: CellIndex | undefined) =>
		`${left.toString(36)} ${last ?? ''} ${session.entries().filter(([key]) => ((readersOf.get(key) ?? (access === undefined ? all : 0n)) & left) !== 0n).map(([key, value]) => `${key}\u0000${numberOf(value)}`).toArray().sort().join('\u0001')}`;
	const split = apart && moves === CellMoves.Any && access !== undefined;
	const order: CellIndex[] = [];
	const known = new Map<string, bigint>();
	let steps = 0, over = false;
	const count = (left: bigint, session: Session): bigint => {
		if(left === 0n) {
			return 1n;
		}
		const key = stateKey(left, session, moves === CellMoves.Any ? undefined : order.at(-1));
		const have = known.get(key);
		if(have !== undefined || over) {
			return have ?? 0n;
		}
		let found = 0n;
		const apartFrom = split ? parts(left, session) : [left];
		if(apartFrom.length > 1) {
			/* the small parts first, as one with no order makes the count 0 at once; each part chooses its places among those before */
			found = 1n;
			let ran = 0n;
			for(const part of apartFrom.map(p => [p, BigInt(cellsIn(p).reduce(n => n + 1, 0))] as const).sort(([, a], [, b]) => Number(a - b))) {
				const [cells, size] = part;
				for(let k = 1n; k <= size; k++) {
					found = found * (ran + k) / k;
				}
				ran += size;
				found *= count(cells, session);
				if(found === 0n) {
					break;
				}
			}
		} else if(mayComplete(facts, each, session, new Set(cellsIn(all & ~left)))) {
			for(const i of cellsIn(left)) {
				/* the clock is read now and then only, it costs more than a step */
				over ||= ++steps % 64 === 0 && Date.now() > end;
				if(over) {
					return 0n;
				}
				if(mayMove(moves, order, i) && missingIn(session, facts[i]).every(n => n.soft)) {
					const next = new Map(session);
					run(next, facts[i]);
					order.push(i);
					found += count(left & ~cellBit(i), next);
					order.pop();
				}
			}
		}
		over ||= known.size >= states;
		known.set(key, found);
		return found;
	};
	const total = count(all, new Map());
	return over ? undefined : done(total, known.size);
}

/**
 * Estimates how many orders run every cell `runs` asks for, moving as `moves` allows, as Knuth's estimator of the size of
 * a backtrack tree does: each of up to `probes` walks (for at most `seconds`) follows a random path of the orders and
 * counts each complete order on it as many times as there are paths like it (the product of the choices along the way).
 * The mean is unbiased, and the walks are the same for the same `seed`. `undefined` if a cell may run again, as there
 * are infinitely many orders then, or if no walk ran.
 */
export function estimateOrders(facts: readonly CellFacts[], probes: number, seconds = Infinity, runs: RunsPerCell | CellRuns = RunsPerCell.Once, moves = CellMoves.Any, seed = 1): number | undefined {
	const each = runsOf(facts, runs);
	if(each.some(repeats)) {
		return undefined;
	}
	const end = Date.now() + seconds * 1000;
	/* mulberry32, a small generator good enough to pick a child */
	let state = seed >>> 0;
	const random = () => {
		state = (state + 0x6D2B79F5) >>> 0;
		let t = Math.imul(state ^ state >>> 15, 1 | state);
		t ^= t + Math.imul(t ^ t >>> 7, 61 | t);
		return ((t ^ t >>> 14) >>> 0) / 4294967296;
	};
	let total = 0, walks = 0;
	/* a walk cut short by the time would bias the estimate, so it does not count */
	walking: for(; walks < probes && Date.now() <= end; walks++) {
		const order: CellIndex[] = [];
		const session: Session = new Map();
		let sum = 0;
		for(let weight = 1; ;) {
			if(Date.now() > end) {
				break walking;
			}
			if(order.length > 0 && ranMust(each, order)) {
				sum += weight;
			}
			const next = facts.keys().filter(i => !order.includes(i) && mayMove(moves, order, i) && missingIn(session, facts[i]).every(n => n.soft)).toArray();
			if(next.length === 0) {
				break;
			}
			const i = next[Math.floor(random() * next.length)];
			run(session, facts[i]);
			order.push(i);
			weight *= next.length;
		}
		total += sum;
	}
	return walks === 0 ? undefined : total / walks;
}

/** An upper bound on the orders that run every cell once (see {@link boundOrders}): `log10` of it, and whether it is their exact number as far as the precedences go. */
export interface OrderBound {
	readonly log10: number
	readonly exact: boolean
}

/** the most steps (downsets times cells) the exact count of the orders of a part of the precedences takes, past which it bounds them instead */
const MaxDownsetSteps = 250_000;

/**
 * The cells each cell has to run after in every order that runs all cells once without a cell missing what is not soft,
 * or `undefined` if no such order exists, as a cell needs what no other cell binds. A need tells so only if it counts
 * whenever the cell runs (not soft, no part of a function body, not one the cell needs absent or that something else
 * excuses) and the cell cannot be skipped or go on after failing (knitr's `eval`, `error`, or `knit_exit` set by a cell):
 * the session starts empty and only the effects of cells put a key there, so if just one other cell has an effect that
 * may put a key the need looks up, that cell ran before. A need several cells may satisfy adds nothing.
 */
function precedences(facts: readonly CellFacts[]): CellIndex[][] | undefined {
	const skips = new Set([ChunkOptions.eval[0], ChunkOptions.error[0], KnitExitState].map(sessionKey));
	const putters = new Map<string, Set<CellIndex>>();
	for(const [i, f] of facts.entries()) {
		for(const e of f.effects) {
			const key = 'binds' in e ? sessionKey(e.binds) : 'bindsAny' in e ? sessionKey({ resource: e.bindsAny, name: AnyName }) : undefined;
			if(key !== undefined) {
				putters.set(key, (putters.get(key) ?? new Set()).add(i));
			}
		}
	}
	const knitSkips = [...skips].some(k => putters.has(k));
	const after: CellIndex[][] = facts.map(() => []);
	for(const [j, f] of facts.entries()) {
		if(f.cell.tolerant === true || f.cell.runner === CellRunner.Knitr && knitSkips) {
			continue;
		}
		for(const need of f.needs) {
			if(need.soft === true || need.of !== undefined || need.absent === true || need.unless !== undefined) {
				continue;
			}
			const by = new Set(need.anyOf.flatMap(keysOf).flatMap(k => [...putters.get(k) ?? []]).filter(i => i !== j));
			if(by.size === 0) {
				return undefined;
			} else if(by.size === 1) {
				after[j].push(by.values().next().value as CellIndex);
			}
		}
	}
	return after.map(a => uniqueArray(a));
}

const log10Factorial = (n: number) => {
	let s = 0; for(let k = 2; k <= n; k++) {
		s += Math.log10(k);
	} return s;
};
const log10Big = (x: bigint) => {
	const s = x.toString(); return Math.log10(Number(`0.${s.slice(0, 17)}`)) + s.length;
};

/** the linear extensions of the precedences among the `cells` (which `before` relates only among themselves): exactly by their downsets, if there are few enough */
function countExtensions(cells: readonly CellIndex[], before: readonly (readonly CellIndex[])[]): bigint | undefined {
	const at = new Map(cells.map((c, k) => [c, k]));
	const pre = cells.map(c => before[c].map(p => 1n << BigInt(at.get(p) as number)).reduce((a, b) => a | b, 0n));
	let layer = new Map<bigint, bigint>([[0n, 1n]]), steps = 0;
	for(let size = 0; size < cells.length; size++) {
		steps += layer.size * cells.length;
		if(steps > MaxDownsetSteps) {
			return undefined;
		}
		const next = new Map<bigint, bigint>();
		for(const [down, ways] of layer) {
			for(let k = 0; k < cells.length; k++) {
				const bit = 1n << BigInt(k);
				if((down & bit) === 0n && (pre[k] & down) === pre[k]) {
					const to = down | bit;
					next.set(to, (next.get(to) ?? 0n) + ways);
				}
			}
		}
		layer = next;
	}
	return layer.values().next().value ?? 0n;
}

/** `log10` of a bound on the linear extensions of the precedences among the `cells`: those of the chains of a greedy partition into chains, the longest path left first */
function chainBound(cells: readonly CellIndex[], before: readonly (readonly CellIndex[])[]): number {
	const left = new Set(cells);
	const chains: number[] = [];
	while(left.size > 0) {
		/* cells in topological order, then the longest path among those left */
		const best = new Map<CellIndex, number>(), prev = new Map<CellIndex, CellIndex>();
		const done = new Set<CellIndex>(), topo: CellIndex[] = [];
		const visit = (c: CellIndex) => {
			const stack: [CellIndex, number][] = [[c, 0]];
			while(stack.length > 0) {
				const top = stack[stack.length - 1];
				const ps = before[top[0]];
				if(top[1] < ps.length) {
					const p = ps[top[1]++];
					if(left.has(p) && !done.has(p)) {
						done.add(p);
						stack.push([p, 0]);
					}
				} else {
					stack.pop();
					topo.push(top[0]);
				}
			}
		};
		for(const c of left) {
			if(!done.has(c)) {
				done.add(c);
				visit(c);
			}
		}
		let end = topo[0];
		for(const c of topo) {
			let length = 1;
			for(const p of before[c]) {
				if(left.has(p) && (best.get(p) as number) + 1 > length) {
					length = (best.get(p) as number) + 1;
					prev.set(c, p);
				}
			}
			best.set(c, length);
			if(length > (best.get(end) as number)) {
				end = c;
			}
		}
		chains.push(best.get(end) as number);
		for(let c: CellIndex | undefined = end; c !== undefined; c = prev.get(c)) {
			left.delete(c);
		}
	}
	return log10Factorial(cells.length) - chains.reduce((s, c) => s + log10Factorial(c), 0);
}

/**
 * An upper bound on how many orders run every cell once without a cell missing what is not soft, as {@link countOrders}
 * counts them with {@link RunsPerCell.Once} (moving as it likes; restricted moves only allow fewer): the orders of the
 * cells that keep the precedences every such order keeps (a cell needs what only one other cell may bind), counted
 * exactly over the downsets of each connected part of the precedences while they are few, else bounded by a partition
 * of the part into chains (`n!` over the product of the factorials of the chain lengths). Returns `log10` of the bound,
 * `-Infinity` if no order runs (the precedences form a cycle, or a cell needs what no other cell binds), and `exact` if
 * it is the number of orders that keep the precedences, which is still at least the number of orders that run.
 * `undefined` unless every cell runs exactly once.
 */
export function boundOrders(facts: readonly CellFacts[], runs: RunsPerCell | CellRuns = RunsPerCell.Once): OrderBound | undefined {
	if(runsOf(facts, runs).some(r => r !== RunsPerCell.Once)) {
		return undefined;
	}
	const before = precedences(facts);
	if(before === undefined) {
		return { log10: -Infinity, exact: true };
	}
	/* the connected parts of the precedences run interleaved in any way: the multinomial of their sizes times the orders of each */
	const part = facts.map((_, i) => i);
	const find = (i: number): number => part[i] === i ? i : part[i] = find(part[i]);
	before.forEach((ps, j) => ps.forEach(p => part[find(p)] = find(j)));
	const parts = new Map<number, CellIndex[]>();
	facts.forEach((_, i) => parts.set(find(i), [...parts.get(find(i)) ?? [], i]));
	/* a cycle: some cell never has all cells it runs after run before it */
	const indegree = before.map(ps => ps.length), queue = indegree.flatMap((d, i) => d === 0 ? [i] : []);
	const follows: CellIndex[][] = facts.map(() => []);
	before.forEach((ps, j) => ps.forEach(p => follows[p].push(j)));
	for(let k = 0; k < queue.length; k++) {
		follows[queue[k]].forEach(j => --indegree[j] === 0 ? queue.push(j) : undefined);
	}
	if(queue.length < facts.length) {
		return { log10: -Infinity, exact: true };
	}
	let log10 = log10Factorial(facts.length), exact = true;
	for(const cells of parts.values()) {
		log10 -= log10Factorial(cells.length);
		if(cells.length < 3) {
			continue;
		}
		const counted = countExtensions(cells, before);
		if(counted === undefined) {
			exact = false;
			log10 += chainBound(cells, before);
		} else {
			log10 += log10Big(counted);
		}
	}
	return { log10: Math.min(log10, log10Factorial(facts.length)), exact };
}

/** How to move the cells of a notebook so that it runs top to bottom: the lines `from` to `to` become `text`. */
export interface Reordering {
	readonly from:  Line
	readonly to:    Line
	readonly text:  string
	/** the order the cells run in afterwards, top to bottom */
	readonly order: readonly CellIndex[]
}

/**
 * Moves the cells of `rows` so that the notebook runs top to bottom, or `undefined` if it does already or no order of
 * the first `tries` does. Only cells with fences or markers move, as text. With `withText`, the text above a cell (up
 * to the cell before it) moves along with it, inline code in it included, else the text stays where it is. Either
 * way, the inline code of the text must still find what it reads in the cells above it.
 */
export function reorderCells(rows: readonly string[], facts: readonly CellFacts[], withText = false, tries = 256): Reordering | undefined {
	const runs = (order: readonly CellIndex[]) => checkOrder(facts, order).every(f => f.missing.every(m => m.soft));
	const movable = facts.flatMap((f, i) => f.cell.head === undefined ? [] : [i]);
	if(movable.length < 2 || runs(facts.map((_, i) => i))) {
		return undefined;
	}
	const end = (i: CellIndex) => facts[i].cell.tail ?? facts[i].cell.to;
	const blocks = movable.map((c, k) => ({ from: withText && k > 0 ? end(movable[k - 1]) + 1 : facts[c].cell.head as number, to: end(c) }));
	if(rows.length < blocks[blocks.length - 1].to) {
		return undefined;
	}
	const blockOf = (line: Line) => blocks.findIndex(b => line >= b.from && line <= b.to);
	for(const order of workingOrders(facts).take(tries).filter(o => o.length === facts.length)) {
		const wanted = order.flatMap(i => movable.includes(i) ? [movable.indexOf(i)] : []);
		const out: string[] = [];
		const landed = new Map<CellIndex, number>();
		const place = (from: Line, to: Line, keep: (line: Line) => boolean) => {
			facts.forEach((f, i) => keep(f.cell.from) && f.cell.from >= from && f.cell.from <= to ? landed.set(i, out.length + f.cell.from - from) : undefined);
			out.push(...rows.slice(from - 1, to));
		};
		for(const [k, w] of wanted.entries()) {
			if(k > 0) {
				place(blocks[k - 1].to + 1, blocks[k].from - 1, line => blockOf(line) < 0);
				if(withText && w === 0) {
					out.push('');
				}
			}
			let from: Line = blocks[w].from;
			while(k === 0 && withText && from < blocks[w].to && rows[from - 1].trim() === '') {
				from++;
			}
			place(from, blocks[w].to, line => blockOf(line) === w);
		}
		const key = (i: CellIndex) => landed.get(i) ?? (facts[i].cell.from < blocks[0].from ? facts[i].cell.from - blocks[0].from : out.length + facts[i].cell.from);
		const after = facts.map((_, i) => i).sort((x, y) => key(x) - key(y));
		if(runs(after)) {
			return { from: blocks[0].from, to: blocks[blocks.length - 1].to, text: out.join('\n'), order: after };
		}
	}
	return undefined;
}

/** What the runs of a session mean for a cell that ran, in the order they are checked. */
export enum RunState {
	/** its code changed since it ran, so its run says nothing about the code as it is now */
	Edited = 'edited',
	/** when it last ran, something it needs was missing, see {@link CellRunState#missing} */
	Missing = 'missing',
	/** it used what only a cell below provides, which running the notebook top to bottom does not reproduce */
	OutOfOrder = 'out of order',
	/** it builds on its own last result and ran again since a cell it reads first bound it, see {@link CellRunState#because} */
	Repeated = 'repeated',
	/** a cell it reads changed, ran again, or is stale itself since it ran, see {@link CellRunState#because} */
	Stale = 'stale',
	UpToDate = 'up to date'
}

export interface CellRunState {
	readonly cell:     CellIndex
	readonly state:    RunState
	/** for {@link RunState.Missing}: what the cell lacked when it last ran */
	readonly missing?: readonly CellNeed[]
	/** for {@link RunState.OutOfOrder}: what it used of a cell below */
	readonly below?:   CellNeed
	/** for {@link RunState.Stale}: the cell it reads that changed, ran again, or is stale, for {@link RunState.Repeated}: the cell to run before it */
	readonly because?: CellIndex
}

/**
 * What the `runs` of a session (the cells in the order they ran, a cell as often as it ran) mean for each cell that ran.
 * `edited` are the cells whose code changed since they last ran.
 */
export function runStates(facts: readonly CellFacts[], runs: readonly CellIndex[], edited: ReadonlySet<CellIndex> = new Set()): CellRunState[] {
	const last = new Map(runs.map((c, k) => [c, k]));
	const session: Session = new Map();
	const by = new Map<string, number>();
	const replayed = runs.map((c, at) => {
		const needs = [...facts[c].needs, ...facts[c].lacks, ...facts[c].bans ?? []];
		const missing = liveNeeds(session, needs).filter(n => !n.soft && !satisfied(session, n));
		const used = new Map(facts[c].needs.map(n => [n, by.get(bindingOf(session, n) ?? '') ?? -1]));
		run(session, facts[c], at, by);
		return { missing, used };
	});
	const usedCell = (k: number, need: CellNeed): CellIndex | undefined => runs[replayed[k].used.get(need) ?? -1];
	const stale = new Map<CellIndex, CellIndex>();
	for(let grew = true; grew;) {
		grew = false;
		for(const [i, k] of last) {
			const cause = stale.has(i) ? undefined : facts[i]?.needs.flatMap(n => [...n.providers.filter(p => (last.get(p) ?? -1) > k), usedCell(k, n)])
				.find(p => p !== undefined && (edited.has(p) || stale.has(p) || (last.get(p) ?? -1) > k));
			if(cause !== undefined) {
				stale.set(i, cause);
				grew = true;
			}
		}
	}
	return [...last].sort(([a], [b]) => a - b).map(([i, k]): CellRunState => {
		const missing = replayed[k].missing;
		const below = facts[i].needs.find(n => (usedCell(k, n) ?? -1) > i);
		const again = facts[i].needs.filter(n => buildsOnItself(facts[i], n)).find(n => runs.slice(Math.max(0, replayed[k].used.get(n) ?? 0), k + 1).filter(c => c === i).length > 1);
		return edited.has(i) ? { cell: i, state: RunState.Edited }
			: missing.length > 0 ? { cell: i, state: RunState.Missing, missing }
				: below !== undefined ? { cell: i, state: RunState.OutOfOrder, below }
					: again !== undefined ? { cell: i, state: RunState.Repeated, because: again.providers.find(p => !reads(facts[p], again)) ?? again.providers[0] }
						: stale.has(i) ? { cell: i, state: RunState.Stale, because: stale.get(i) }
							: { cell: i, state: RunState.UpToDate };
	});
}

/** What to call a cell (or a file of a project) in a message, by its index: `cell 3` by default, `cell 3 / plot` in the playground, `a.R` for a file. */
export type CellNamer = (cell: CellIndex) => string;
const byNumber: CellNamer = i => `cell ${i + 1}`;
const listed = (cells: readonly CellIndex[], name: CellNamer, join = ' or ') => uniqueArray(cells).map(name).join(join);

/** A run state in words: a short label, the reason behind it, and whether the run went wrong rather than only being out of date. */
export interface RunStateText {
	readonly label:  string
	readonly reason: string
	readonly issue:  boolean
}

/** The `states` of {@link runStates} in words, for each cell that is not up to date. */
export function describeRunStates(facts: readonly CellFacts[], states: readonly CellRunState[], name: CellNamer = byNumber): Map<CellIndex, RunStateText> {
	const of = new Map(states.map(s => [s.cell, s]));
	const texts = new Map<CellIndex, RunStateText>();
	for(const s of states) {
		const cause = s.because ?? s.cell;
		switch(s.state) {
			case RunState.Missing:
				texts.set(s.cell, { label: `missing ${s.missing?.map(describeNeed).join(', ')}`, reason: `when this cell last ran, ${s.missing?.map(m => `${describeNeed(m)}${m.providers.length === 0 ? '' : ` (from ${listed(m.providers, name)})`}`).join(', ')} did not exist yet`, issue: true });
				break;
			case RunState.OutOfOrder:
				texts.set(s.cell, { label: 'out of order', reason: `this cell used ${s.below === undefined ? 'a value' : describeNeed(s.below)} from ${listed(s.below?.providers.filter(p => p > s.cell) ?? [], name)}, which comes after it. Run top to bottom, it gets something else.`, issue: true });
				break;
			case RunState.Repeated:
				texts.set(s.cell, { label: 'repeated', reason: `this cell ran again without ${listed([cause], name)} before it, so it built on its own last result. Run ${listed([cause], name)}, then this cell.`, issue: true });
				break;
			case RunState.Edited: {
				const affected = affectedCells(facts, [s.cell]).filter(a => of.has(a));
				texts.set(s.cell, { label: 'edited', reason: `changed since it ran${affected.length > 0 ? `. The results of ${listed(affected, name, ', ')} may be out of date` : ''}`, issue: false });
				break;
			}
			case RunState.Stale: {
				const why = of.get(cause)?.state === RunState.Edited ? 'changed since this cell ran' : of.get(cause)?.state === RunState.Stale ? 'is out of date itself. Run it first' : 'ran again after this cell';
				texts.set(s.cell, { label: 'stale', reason: `${listed([cause], name)} ${why}. Run this cell again.`, issue: false });
				break;
			}
			default:
				break;
		}
	}
	return texts;
}

/** What a cell failing in an order lacks and which cells provide it, `undefined` if it only reads global state another cell sets. */
export function describeFailure(failure: OrderFailure, name: CellNamer = byNumber): string | undefined {
	const errs = uniqueArray(failure.missing.filter(m => !m.soft && m.absent).flatMap(m => m.providers));
	if(errs.length > 0) {
		return `${name(failure.cell)} warns, which ${listed(errs, name)} turned into an error with options(warn = 2)`;
	}
	const hard = failure.missing.filter(m => !m.soft);
	const needs = uniqueArray(hard.map(describeNeed));
	const from = uniqueArray(hard.flatMap(m => m.providers));
	const after = from.filter(p => p > failure.cell);
	return hard.length === 0 ? undefined : from.length === 0 ? `${name(failure.cell)} uses ${needs.join(', ')}, which no cell before it provides`
		: after.length === 0 ? `${name(failure.cell)} uses ${needs.join(', ')} from ${listed(from, name)}, which failed or was removed again before`
			: `${name(failure.cell)} uses ${needs.join(', ')} from ${listed(after, name)}, which comes after it`;
}

/** A hazard of {@link orderHazards} in words: what the cell reads, and what to run before it. */
export function describeHazard(hazard: OrderHazard, name: CellNamer = byNumber): string {
	switch(hazard.kind) {
		case HazardKind.Accumulates: return `${name(hazard.cell)} changes ${describeNeed(hazard.need)} based on its old value, so rerun ${listed(hazard.providers, name)} first`;
		case HazardKind.Draws:       return `${name(hazard.cell)} adds to the plot of ${listed(hazard.providers, name)}, so rerun ${listed(hazard.providers, name)} first`;
		default:                     return `${name(hazard.cell)} uses ${describeNeed(hazard.need)}, which ${listed(hazard.providers, name, ' and ')} both set, so it gets whichever ran last`;
	}
}

/** A cell that reads what others provide: what it reads, in words, and the cells it reads it from. */
export interface CellLink {
	readonly cell:  CellIndex
	readonly reads: readonly string[]
	readonly from:  readonly CellIndex[]
}

/**
 * For each cell that reads what others provide: what and from which, without the global state it reads.
 * A need no cell provides links no cells, {@link describeFailure} reports it instead.
 */
export function cellLinks(facts: readonly CellFacts[]): CellLink[] {
	return facts.flatMap((f, cell) => {
		const hard = f.needs.filter(n => !n.soft && n.providers.length > 0);
		return hard.length === 0 ? [] : [{ cell, reads: uniqueArray(hard.map(describeNeed)), from: uniqueArray(hard.flatMap(n => n.providers)) }];
	});
}

/** The {@link cellLinks} in words, as `cell 2 reads x from cell 1`, or `b.R reads x from a.R` with a namer for files. */
export function describeLinks(facts: readonly CellFacts[], name: CellNamer = byNumber): string[] {
	return cellLinks(facts).map(l => `${name(l.cell)} reads ${l.reads.join(', ')} from ${listed(l.from, name, ', ')}`);
}

/**
 * Helper object for the cells of a notebook: which cells there are, what each needs of the others, the orders they run in,
 * what reruns and edits mean for them, and all of this in words. See {@link CellGraph} for the cells as a dataflow graph.
 * @helper project
 */
export const CellOrder = {
	name:       'CellOrder',
	cells:      notebookCells,
	analyze:    analyzeNotebook,
	check:      checkOrder,
	orders:     workingOrders,
	firstOrder: firstWorkingOrder,
	affected:   affectedCells,
	links:      cellLinks,
	hazards:    orderHazards,
	runStates,
	reorder:    reorderCells,
	describeSymbol,
	describeNeed,
	describeFailure,
	describeHazard,
	describeLinks,
	describeRunStates
} as const;
