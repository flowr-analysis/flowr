import type { ReadOnlyFlowrAnalyzerContext } from '../project/context/flowr-analyzer-context';
import { type DataflowInformation, ControlDependency } from '../dataflow/info';
import type { NormalizedAst, ParentInformation } from '../r-bridge/lang-4.x/ast/model/processing/decorate';
import { RNode } from '../r-bridge/lang-4.x/ast/model/model';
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
import { statedSignatureOf, statedSignatures } from '../dataflow/environments/default-builtin-config';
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
import { datasetShape, MaxDatasetColumns } from '../util/r-datasets';
import { type CodeBlock, type CodeBlockOptions, continuesAfterError, ErrorTolerantValues, FlowrRMarkdownFile, globalChunkOptions, isExecutableCell, NonExecutableEvalValues, optionReads } from '../project/plugins/file-plugins/files/flowr-rmarkdown-file';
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
	readonly from:      Line
	readonly to:        Line
	readonly head?:     Line
	readonly tail?:     Line
	/** the file the lines are in, any file of the analysis if omitted */
	readonly file?:     string
	/** what runs the cell, a session if omitted */
	readonly runner?:   CellRunner
	/** the chunk options the header of the cell sets, which override what `opts_chunk$set` set before */
	readonly sets?:     readonly string[]
	/** the variables its chunk options read, as knitr evaluates them before the cell runs (`eval = cran`) */
	readonly reads?:    readonly string[]
	/** knitr may not run the cell, as its `eval` is an expression (`eval = cran`), so what it removes may stay */
	readonly maybe?:    true
	/** knitr goes on after an error in the cell, as its options say `error = TRUE` */
	readonly tolerant?: true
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
	/** the cell fails if the session has it, as a cell that surely warns fails once a cell before turned warnings into errors; the providers are the cells that put it there */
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
	/** `load` of a file whose names flowR does not know, or `attach` of what it cannot see into, may bind any name */
	| { readonly bindsAny: CellResource.Variable | CellResource.Attached });

export interface CellFacts {
	readonly cell:    NotebookCell
	readonly needs:   readonly CellNeed[]
	/** what the cell reads and no other cell binds, before it binds it itself (`print(d); d <- 1`) or not at all: no order of the cells helps, but a run of the cell without it fails */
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

/** The session between cells: what is bound, by {@link sessionKey}, and to what kind of value, with the function definitions it holds. */
type Session = Map<string, { readonly kind: SymbolKind, readonly fns?: readonly HeldFunction[] }>;
const sessionKey = (s: Pick<CellSymbol, 'resource' | 'name'>) => `${s.resource} ${s.name}`;
/** the name a {@link CellEffect} binding any name stands for in the session, which no name of R is */
const AnyName = '';
const AnyValue = { kind: SymbolKind.Any } as const;

const variable = (name: string, kind: SymbolKind): CellSymbol => ({ resource: CellResource.Variable, name, kind });
const resource = (resource: CellResource, name: string): CellSymbol => ({ resource, name, kind: SymbolKind.Any });
const column = (frame: string, name: string) => resource(CellResource.Column, `${frame}$${name}`);
/** the calls taking apart the data they are given first, which R stops on for a function (`subset(d, a > 0)`, `select(d, a)`) */
const FrameTakers: readonly Identifier[] = [...Identifier.fromAll(PkgName.Base, ['within', 'with', 'subset']), ...Identifier.fromAll(PkgName.Dplyr, ['select', 'rename']), Identifier.make('setNames', PkgName.Stats)];
/** the calls whose named arguments add columns to the data they are given (`mutate(d, c = 1)`) */
const ColumnAdders: readonly Identifier[] = [...Identifier.fromAll(PkgName.Dplyr, ['mutate', 'transmute', 'summarise', 'summarize', 'reframe']), Identifier.make('transform', PkgName.Base)];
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
const setsWarnLevel = (e: CellEffect) => 'binds' in e && e.binds.resource === CellResource.State && e.binds.name === 'option:warn';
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

/** whether `ls()` lists every name of the global environment, those starting with a dot only with `all.names = TRUE`; `undefined` for a call listing only some (`ls(pattern = "^a")`) */
function listsAll(node: RNode<ParentInformation> | undefined): { readonly hidden: boolean } | undefined {
	const args = RFunctionCall.isNamed(node, Identifier.make('ls')) ? node.arguments.map(a => a === EmptyArgument ? undefined : a) : [undefined];
	const all = valueOf(args.find(a => a?.name?.content === 'all.names'));
	return args.every(a => a?.name !== undefined && ['sorted', 'all.names'].includes(a.name.content)) ? { hidden: RLogical.is(all) ? all.content : all?.lexeme === 'T' } : undefined;
}

const clearsName = (e: { readonly except?: readonly BrandedIdentifier[], readonly hidden?: true }, name: string) => !e.except?.includes(name) && (e.hidden === true || !name.startsWith('.'));

const lineCount = (code: string) => code.replace(/\n$/, '').split('\n').length;
/** a cell whose code starts in the line after the fence `head` and is closed by a fence after it */
const fenced = (head: number, code: string, runner: CellRunner, sets?: readonly string[]): NotebookCell => ({ head, from: head + 1, to: head + lineCount(code), tail: head + lineCount(code) + 1, runner, ...sets?.length ? { sets } : {} });
/** a knitted chunk, with what its options read */
function chunk(block: CodeBlock, runner: CellRunner, defaults: CodeBlockOptions): NotebookCell {
	const reads = optionReads(block.header);
	const cell = { ...fenced(block.startpos.line - 1, block.code, runner, Object.keys(ChunkOptions).filter(o => block.options.has(o))), ...continuesAfterError(block, defaults) ? { tolerant: true } as const : {} };
	/* knitr may skip a chunk whose `eval` is not a constant (`eval = requireNamespace("a")`) */
	const evaluates = block.options.get('eval');
	const maybe = reads.has('eval') || evaluates !== undefined && !ErrorTolerantValues.has(evaluates) && !NonExecutableEvalValues.has(evaluates);
	return { ...cell, ...reads.size > 0 ? { reads: uniqueArray([...reads.values()].flat()) } : {}, ...maybe ? { maybe: true } as const : {} };
}

/**
 * The code cells of a notebook: the chunks of R Markdown, Quarto, and Sweave, the code cells of a Jupyter notebook,
 * the commands of an R console transcript, or the `# %%` cells of a script. A file that has none is no notebook.
 */
export function notebookCells(file: FlowrFileProvider | undefined): NotebookCell[] {
	if(file instanceof FlowrRMarkdownFile) {
		const defaults = globalChunkOptions(file.rmd.options);
		/* inline code runs where it stands in the text, as a cell of its own line */
		const inline = uniqueArray(file.rmd.inline.map(i => i.line)).map(line => ({ from: line, to: line }));
		return [...file.rmd.blocks.filter(b => b.code !== '' && isExecutableCell(b, defaults)).map(b => chunk(b, file.runner, defaults)), ...inline].sort((a, b) => a.from - b.from);
	}
	if(file instanceof FlowrSweaveFile) {
		return file.rnw.blocks.flatMap(b => b.type === 'content' && b.options.eval !== false && b.content !== '' ? [fenced(b.startLine, b.content, file.runner)] : []);
	}
	if(file instanceof FlowrRSessionFile) {
		/* an empty prompt, as a transcript ends with, runs nothing */
		return parseRSession(file.rawText()).flatMap(s => s.kind === 'input' && s.lines.some(l => l.trim() !== '') ? [{ from: s.firstLine, to: s.firstLine + s.lines.length - 1 }] : []);
	}
	if(file instanceof FlowrJupyterFile) {
		/* the cells follow each other line by line, as flowR reads the notebook (text cells as comments) */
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
export function analyzeNotebook(analyzer: ReadonlyFlowrAnalysisProvider, cells?: readonly NotebookCell[], runner?: CellRunner): Promise<CellFacts[]> {
	const compute = async() => {
		const files = analyzer.inspectContext().files;
		/* code given as text rather than as a file may have cells as well */
		const found = (cells ?? [...files.getAllFiles().map(f => notebookCells(f).map(c => ({ ...c, file: f.path() }))), ...files.loadingOrder.getUnorderedRequests().map(r => r.request === 'text' ? scriptCells(r.content) : [])].find(c => c.length > 0) ?? [])
			.map(c => runner === undefined ? c : runAs(c, runner));
		return found.length === 0 ? [] : cellFacts(found, await analyzer.normalize(), await analyzer.dataflow(), await cellDependencies(analyzer), analyzer.inspectContext());
	};
	return cells === undefined ? analyzer.derive(runner === undefined ? analyzeNotebook : RunnerKeys[runner], compute) : compute();
}

/** a key for each runner to keep the facts of a notebook run by a runner other than its own apart, see {@link analyzeNotebook} */
const RunnerKeys: Readonly<Record<CellRunner, object>> = { [CellRunner.Session]: {}, [CellRunner.Knitr]: {}, [CellRunner.Jupyter]: {} };

/** The cell as `runner` runs it, whatever runs it by its format: a session or Jupyter does not evaluate the chunk options of knitr (`eval = cran`) and runs each cell one asks it to. A cell that goes on after an error (`error = TRUE`) still does, as flowR reads its code as wrapped in `tryCatch`, which only promises more orders. */
export function runAs(cell: NotebookCell, runner: CellRunner): NotebookCell {
	if(runner === CellRunner.Knitr) {
		return { ...cell, runner };
	}
	const { sets: _s, reads: _r, maybe: _m, ...rest } = cell;
	return { ...rest, runner };
}

async function cellDependencies(analyzer: ReadonlyFlowrAnalysisProvider): Promise<CellDependencies> {
	const deps = await executeDependenciesQuery({ analyzer }, [{ type: 'dependencies', enabledCategories: ['library', 'read', 'source'] }]);
	return { libraries: deps.library ?? [], reads: deps.read ?? [], sources: deps.source ?? [] };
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
export function analyzeProject(analyzer: ReadonlyFlowrAnalysisProvider, everyFile = false): Promise<CellFacts[]> {
	return analyzer.derive(everyFile ? analyzeEveryFile : analyzeProject, async() => {
		const units = await projectFiles(analyzer, everyFile);
		const deps = await cellDependencies(analyzer);
		return units.length < 2 ? [] : cellFacts(units, await analyzer.normalize(), await analyzer.dataflow(), everyFile ? { ...deps, sources: [] } : deps, analyzer.inspectContext());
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
/** a variable is found in the global environment and beside it, where `attach` puts it */
const lookups = (want: CellSymbol): readonly CellResource[] => want.resource === CellResource.Variable ? [CellResource.Variable, CellResource.Attached] : [want.resource];
export const binds = (have: CellSymbol, want: CellSymbol) => lookups(want).includes(have.resource) && have.name === want.name && matches(want.kind, have.kind);
const provides = (facts: CellFacts, want: CellSymbol) => facts.effects.some(e => 'binds' in e && binds(e.binds, want));
const bindsAnyOf = (e: CellEffect, want: CellSymbol) => 'bindsAny' in e && lookups(want).includes(e.bindsAny);

/** What the dependencies query found that the cells depend on: the packages they attach, the files they read, and the scripts they source. */
export interface CellDependencies {
	readonly libraries: readonly DependencyInfo[]
	readonly reads:     readonly DependencyInfo[]
	readonly sources?:  readonly DependencyInfo[]
}

/**
 * What each of the `cells` needs and does, read off the one dataflow graph of the whole notebook: a cell needs what it
 * reads before it binds it itself, the packages its calls come from, the files other cells write, and the global state
 * (options, the seed, the plot, ...) it reads.
 */
export function cellFacts(cells: readonly NotebookCell[], ast: NormalizedAst, df: DataflowInformation, deps: CellDependencies, ctx: ReadOnlyFlowrAnalyzerContext): CellFacts[] {
	const graph = df.graph;
	const lineCell = (id: NodeId) => {
		/* a call flowR makes up for an anonymous function a call runs (`Map(function(a) a + off, x)`) is where the function is */
		const node = NodeId.nodeOf(id, ast.idMap);
		const line = SourceRange.getStartLine(SourceRange.fromNode(node));
		return line === undefined ? -1 : cells.findIndex(c => (c.file === undefined || c.file === node?.info.file) && line >= c.from && line <= c.to);
	};
	/* the code of a sourced script runs in the cell that sources it */
	const sourcedBy = (deps.sources ?? []).flatMap(s => s.nodeId === undefined || typeof s.value !== 'string' || s.value === '' ? [] : [{ file: s.value, by: s.nodeId }]);
	/* whether flowR read the code of node `id` for the call `by` of `source`, which names the ids of what it reads by where the name of the call is */
	const sourcedAt = (by: NodeId, id: NodeId) => {
		const call = ast.idMap.get(by);
		const at = RFunctionCall.isNamed(call) ? call.functionName.location : undefined;
		return at !== undefined && String(id).includes(`:${at[0]}:${at[1]}-`);
	};
	/* the code `eval` runs, which flowR links to it by a returns edge: quoted code of the notebook, or a string it parses into a tree of its own */
	const evaluatedBy = new Map(graph.verticesOfType(VertexType.FunctionCall).filter(([, v]) => DfgVertex.hasOrigin(v, BuiltInProcName.Eval))
		.flatMap(([id]) => Dataflow.targetsOf(graph, id, EdgeType.Returns).map(t => [t, id] as const)));
	const rootOf = (id: NodeId) => RNode.findEnclosing(id, ast.idMap, n => n.info.parent === undefined);
	const parsedBy = new Map(evaluatedBy.entries().flatMap(([t, by]) => {
		const root = rootOf(t);
		return root === undefined || root === rootOf(by) ? [] : [[root, by] as const];
	}));
	/* the code of a string `eval(parse(text = "..."))` runs where the `eval` is */
	const hostOf = (id: NodeId): NodeId => {
		const by = parsedBy.size === 0 ? undefined : parsedBy.get(rootOf(id) as NodeId);
		return by === undefined ? id : hostOf(by);
	};
	/* the code of the notebook running a node: itself, or the `eval` or `source` running the code it is in, through as many files sourcing one another as it takes (a file sourced in a cycle stays where it is) */
	const runnerOf = (at: NodeId, seen = new Set<NodeId>()): NodeId => {
		const id = hostOf(at);
		const file = ast.idMap.get(id)?.info.file;
		const sources = sourcedBy.filter(s => file?.endsWith(s.file) === true && !seen.has(s.by));
		/* a file sourced more than once (by two cells) is read anew for each call, its ids carrying where the call is (`helpers.R:6:1-0`) */
		const source = sources.length > 1 ? sources.find(s => sourcedAt(s.by, id)) ?? sources[0] : sources[0];
		return source === undefined ? id : runnerOf(source.by, seen.add(source.by));
	};
	const cellOf = (at: NodeId) => lineCell(runnerOf(at));
	/* a cell runs its top-level expressions one by one, an assignment binding once its value is there (`x <- g()` binds nothing if `g` fails), a replacement (`names(x) <- v`) with the assignment around it */
	const assigning = (n: RNode<ParentInformation>) => [BuiltInProcName.Assignment, BuiltInProcName.SuperAssignment, BuiltInProcName.Replacement].some(p => DfgVertex.hasOrigin(graph.getVertex(n.info.id), p));
	const doneBy = (id: NodeId): NodeId => {
		for(let n = DfgVertex.isVariableDefinition(graph.getVertex(id)) ? ast.idMap.get(id) : undefined; n !== undefined && (n.info.id === id || RAccess.is(n) || RArgument.is(n) || RFunctionCall.is(n) || RBinaryOp.is(n) || RUnaryOp.is(n) || RPipe.is(n)); n = RNode.directParent(n, ast.idMap)) {
			if(assigning(n)) {
				const around = RNode.directParent(n, ast.idMap);
				return RBinaryOp.is(around) && around.lhs === n ? around.info.id : n.info.id;
			}
		}
		return id;
	};
	/* flowR reads the code of a chunk knitr goes on after an error in as wrapped in `tryCatch({...})`, knitr runs the expressions within */
	const wrappers = new Set<NodeId>();
	const topLevel = (e: RNode<ParentInformation>): readonly RNode<ParentInformation>[] => {
		const block = RFunctionCall.is(e) && cells[lineCell(e.info.id)]?.tolerant ? e.arguments[0] : undefined;
		const inner = block === undefined || block === EmptyArgument ? undefined : block.value;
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
	/* whether the code of `a` ends before that of `b` starts, so a removal is done before a read, not around it */
	const endsBefore = (a: NodeId, b: NodeId) => doneBefore(posOf(a), posOf(b));
	const before = (a: NodeId, b: NodeId) => {
		const [pa, pb] = [posOf(a), posOf(b)];
		return pa[0] - pb[0] || pa[1] - pb[1];
	};
	/* an effect a call has as it runs a function is `at` the call, `inner` where in the body */
	const raw: { reads: CellRead[], effects: { at: NodeId, inner?: NodeId, effect: CellEffect }[] }[] = cells.map(() => ({ reads: [], effects: [] }));
	const placed = (at: NodeId, e: CellEffect) => ({ at, effect: { ...e, ...placeOf(at, true), ...'binds' in e ? { id: at } : {} } });
	const effect = (at: NodeId | undefined, e: CellEffect) => at === undefined ? undefined : raw[cellOf(at)]?.effects.push(placed(at, e));
	const read = (r: CellRead) => raw[cellOf(r.id)]?.reads.push(r);

	const removed = new Set<NodeId>();
	const qualified = Dataflow.qualifyAll(graph);
	/* the function a call calls, a built-in flowR cannot tie to a package (as no package database says where `data.frame` comes from) by its name */
	const calledFunction = (id: NodeId) => {
		const call = graph.getVertex(id);
		return qualified.get(id) ?? (DfgVertex.isFunctionCall(call) && Dataflow.origin(graph, id)?.some(o => o.type === OriginType.BuiltInFunctionOrigin) ? call.name : undefined);
	};
	/* the bodies of the functions, which run only once called */
	/* the code of a file a function sources (`source("a.R", local = TRUE)`) is part of the body only where the file runs as part of the one sourcing it, with the call flowR makes up for an anonymous function where the function is */
	const fileOf = (id: NodeId) => NodeId.nodeOf(id, ast.idMap)?.info.file;
	const bodies = new Set(graph.verticesOfType(VertexType.FunctionDefinition).flatMap(([fn, f]) => [...f.subflow.graph].filter(id => {
		const file = fileOf(id);
		return file === fileOf(fn) || sourcedBy.some(s => file?.endsWith(s.file) === true);
	})));
	/* what the code of a function body does, which happens where a call runs the function */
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
	/* what `local(...)` and `with(...)` define stays in an environment of their own */
	const scopedCalls = new Set(graph.verticesOfType(VertexType.FunctionCall).filter(([, v]) => DfgVertex.hasOrigin(v, BuiltInProcName.Local) || DfgVertex.hasOrigin(v, BuiltInProcName.With)).map(([id]) => id));
	const scoped = new Set([...scopedCalls]
		.flatMap(id => {
			const call = ast.idMap.get(id);
			return call === undefined ? [] : [...RNode.collectAllIds(call)].filter(inner => inner !== id);
		}));
	/* whether `value` is part of the data a call evaluating `read` in a frame of its own builds the frame from, rather than a definition of what it evaluates; `eval` too evaluates its `envir` first */
	const evaluating = (n: RNode<ParentInformation>) => scopedCalls.has(n.info.id) || DfgVertex.hasOrigin(graph.getVertex(n.info.id), BuiltInProcName.Eval);
	const inFrameOf = (value: NodeId, read: NodeId) => {
		const frame = DfgVertex.isVariableDefinition(graph.getVertex(value)) ? undefined : RNode.findEnclosing(value, ast.idMap, evaluating);
		return frame !== undefined && RNode.findEnclosing(read, ast.idMap, n => n.info.id === frame) !== undefined;
	};
	/* a definition binds once its assignment ran, which in a loop (`for(i in 1:3) x <- x + i`) is after the read of the first iteration */
	const boundBefore = (definition: NodeId, read: NodeId) => {
		const assignment = DfgVertex.isVariableDefinition(graph.getVertex(definition)) ? Dataflow.targetsOf(graph, definition, EdgeType.DefinedBy).find(t => DfgVertex.isFunctionCall(graph.getVertex(t))) : undefined;
		return assignment === undefined ? before(definition, read) < 0 : endsBefore(assignment, read);
	};
	const calls: NodeId[] = [];
	const inFormula = (id: NodeId) => RNode.findEnclosing(id, ast.idMap, n => (RBinaryOp.is(n) || RUnaryOp.is(n)) && n.operator === '~') !== undefined;
	/* `.` of a formula, or the arguments of one used as a function (`~ mean(.x)`), name no variable */
	const formulaPronoun = (name: string, id: NodeId) => /^\.([xy]|\.\d+)?$/.test(name) && inFormula(id);
	const resolveInfo = { ...Resolve.info(graph, ctx), idMap: ast.idMap, graph };
	const runsOnce = (loop: NodeId) => {
		const node = ast.idMap.get(loop);
		return RForLoop.is(node) && runsBodyOnce(node, resolveInfo);
	};
	/* the code each cell runs itself, not the bodies of the functions it defines */
	const scopes = cells.map(() => new Set<NodeId>());
	for(const [id] of graph.vertices(true)) {
		if(!bodies.has(id)) {
			scopes[cellOf(id)]?.add(id);
		}
	}
	const values = valueReads(graph, ast, qualified);
	/* what `attach` brings in (flowR links it to the attach) the attach binds, not the assignment that bound it before (`e$v <- 1; attach(e)`) */
	const attachedBy = (o: Origin): Origin => {
		const by = Dataflow.targetsOf(graph, o.id, EdgeType.Reads).find(t => DfgVertex.hasOrigin(graph.getVertex(t), BuiltInProcName.Attach));
		return by === undefined ? o : { type: OriginType.ConstantOrigin, id: by };
	};
	const unknownEffects = new Set(graph.unknownSideEffects.values().map(UnknownSideEffect.id));
	/* whether the condition `id` decides an `if` whose branches stop the cell (`if (!exists("x")) stop()`), or `stopifnot` asserts it */
	const stopsOn = (id: NodeId): boolean => {
		const enclosing = RNode.findEnclosing(id, ast.idMap, n => RIfThenElse.is(n) || RFunctionCall.isNamed(n, Identifier.make('stopifnot')));
		const at = enclosing === undefined ? undefined : ast.idMap.get(enclosing);
		if(!RIfThenElse.is(at)) {
			return at !== undefined;
		}
		return [at.then, ...at.otherwise === undefined ? [] : [at.otherwise]].some(b => [...RNode.collectAllIds(b)].some(n => RFunctionCall.isNamed(ast.idMap.get(n), Identifier.make('stop'))));
	};
	/* whether `id` runs in the expression of `try(...)` or of `tryCatch(..., error = )`, which catches its failure */
	const caught = (id: NodeId): boolean => {
		for(let at = ast.idMap.get(id); at !== undefined;) {
			const parent = RNode.directParent(at, ast.idMap);
			if(RFunctionCall.is(parent) && !wrappers.has(parent.info.id) && DfgVertex.hasOrigin(graph.getVertex(parent.info.id), BuiltInProcName.Try) && parent.arguments.find(a => a !== EmptyArgument) === at
				&& (RFunctionCall.isNamed(parent, Identifier.make('try')) || parent.arguments.some(a => a !== EmptyArgument && a.name?.content === Identifier.make('error')))) {
				return true;
			}
			at = parent;
		}
		return false;
	};
	/* a read that only runs once `exists("x")` said so (`if (exists("x")) x`) runs either way, without it it is just skipped */
	const asksFor = (condition: RNode<ParentInformation>, name: string) => RFunctionCall.isNamed(condition, Identifier.make('exists')) && condition.arguments.some(a => {
		const value = valueOf(a === EmptyArgument ? undefined : a);
		return RString.is(value) && value.content.str === name;
	});
	/* an `if` around the read asks for it, which the code shows whatever flowR folds the condition to */
	const existsGuarded = (id: NodeId, name: string) => RNode.findEnclosing(id, ast.idMap, n => RIfThenElse.is(n) && asksFor(n.condition, name)) !== undefined;
	/* `if(!exists("x")) x <- 1` leaves x bound either way */
	const bindsIfMissing = (definition: NodeId, name: string) => RNode.findEnclosing(definition, ast.idMap, n => RIfThenElse.is(n) && RUnaryOp.is(n.condition) && n.condition.operator === '!' && asksFor(n.condition.operand, name)
		&& RNode.findEnclosing(definition, ast.idMap, t => t === n.then) !== undefined) !== undefined;
	/* the argument of a call by one of `names` or at `position`, also what a pipe hands to the call (`list(x = 1) |> list2env(e)`), as flowR puts it first among the arguments of the call */
	const argOf = (call: NodeId, names: readonly string[], position?: number) => {
		const vertex = graph.getVertex(call);
		const args = DfgVertex.isFunctionCall(vertex) ? vertex.args.filter(a => a !== EmptyArgument) : [];
		const arg = args.find(a => names.includes(String(a.name))) ?? (position === undefined ? undefined : args.filter(a => a.name === undefined)[position]);
		return arg === undefined ? undefined : valueOf(ast.idMap.get(arg.nodeId));
	};
	const envArgOf = (call: NodeId, position?: number) => argOf(call, ['envir', 'env', 'pos'], position);
	/* the call binding the definition `id` elsewhere than where it runs (`assign("x", 1, envir = e)`, `list2env(list(x = 1), e)`, `local(x <- 1, e)`), and the environment it names */
	const binderOf = (id: NodeId) => {
		const has = (n: RNode<ParentInformation>, origin: BuiltInProcName) => DfgVertex.hasOrigin(graph.getVertex(n.info.id), origin);
		const call = ast.idMap.get(RNode.findEnclosing(id, ast.idMap, n => RFunctionCall.is(n) && (has(n, BuiltInProcName.Assignment) || has(n, BuiltInProcName.ListToEnv) || evaluating(n))) ?? '');
		return RFunctionCall.is(call) ? { call, env: envArgOf(call.info.id, has(call, BuiltInProcName.Assignment) ? 2 : has(call, BuiltInProcName.With) ? 0 : 1) } : undefined;
	};
	/* the environment code evaluated in one reads from (`eval(quote(x), e)`, `with(e, x)`), which the environment it is given is not part of */
	const envReadBy = (id: NodeId) => {
		const call = RNode.findEnclosing(id, ast.idMap, n => n.info.id !== id && evaluating(n));
		const env = call === undefined ? undefined : envArgOf(call, DfgVertex.hasOrigin(graph.getVertex(call), BuiltInProcName.With) ? 0 : 1);
		return env === undefined || RNode.collectAllIds(env).has(id) ? undefined : env;
	};
	/* whether the definition binds in the global environment: as named, or where it runs, but `list2env` without one makes a new environment, and `local` a frame of its own */
	const bindsGlobally = (id: NodeId) => {
		const binder = binderOf(id);
		if(Dataflow.definedBySuperAssignment(graph, id)) {
			return true;
		}
		return binder?.env !== undefined ? namesGlobal(binder.env) : !scoped.has(id) && !DfgVertex.hasOrigin(graph.getVertex(binder?.call.info.id ?? ''), BuiltInProcName.ListToEnv)
			&& !Dataflow.targetsOf(graph, id, EdgeType.DefinedBy).some(t => inOtherEnvironment(graph.getVertex(t), ast));
	};
	/* the parent of the environment a definition binds (`e <- new.env(parent = emptyenv())`, `parent.env(e) <- baseenv()`), the global one unless named otherwise */
	const parentOf = (node: RNode<ParentInformation> | undefined): EnvParent => RFunctionCall.isNamed(node, Identifier.make('emptyenv')) ? EnvParent.Empty : RFunctionCall.isNamed(node, Identifier.make('baseenv')) ? EnvParent.Base : EnvParent.Global;
	const parents = new DefaultMap<string, EnvParent[]>(() => []);
	for(const [id, vertex] of graph.verticesOfType(VertexType.VariableDefinition).filter(([id]) => !bodies.has(id) && bindsGlobally(id))) {
		const value = vertex.source?.length === 1 ? ast.idMap.get(vertex.source[0]) : undefined;
		const replaces = Dataflow.targetsOf(graph, id, EdgeType.DefinedBy).map(t => graph.getVertex(t)).some(t => DfgVertex.isFunctionCall(t) && Identifier.getName(t.name) === 'parent.env<-');
		const made = value === undefined ? undefined : graph.getVertex(value.info.id);
		/* `as.environment(list(y = 1))` has no parent, `list2env(list(y = 1))` and `new.env()` the one they name */
		const parent = replaces ? parentOf(value) : DfgVertex.hasOrigin(made, BuiltInProcName.NewEnv) ? parentOf(argOf(value?.info.id ?? '', ['parent'], 1))
			: DfgVertex.hasOrigin(made, BuiltInProcName.ListToEnv) && envArgOf(value?.info.id ?? '', 1) === undefined ? parentOf(argOf(value?.info.id ?? '', ['parent']))
				: newListEnvironment(value, graph) !== undefined ? EnvParent.Empty : EnvParent.Other;
		if(replaces || vertex.par !== true) {
			parents.get(RString.unquote(NodeId.recoverName(id, ast.idMap) ?? '')).push(parent);
		}
	}
	/* a name read through an environment whose every binding has a parent other than the global environment is found there, or among the functions of R if that parent is the base environment */
	const isolation = (frame: string | undefined): EnvParent | undefined => {
		const all = frame === undefined ? [] : parents.get(frame);
		return all.length === 0 || all.some(p => p === EnvParent.Other || p === EnvParent.Global) ? undefined : all.includes(EnvParent.Base) ? EnvParent.Base : EnvParent.Empty;
	};
	/* the names every cell binds to an environment, which holds only what a cell puts into it */
	const environments = new Set(parents.entries().filter(([, all]) => !all.includes(EnvParent.Other)).map(([name]) => name));
	const isolated = (env: RNode<ParentInformation> | undefined) => isolation(rootFrame(env)) !== undefined;
	/* `attach(e)` copies what the environment holds as it runs */
	const attachedWhen = (attach: NodeId, name: string) => {
		const frame = DfgVertex.hasOrigin(graph.getVertex(attach), BuiltInProcName.Attach) ? rootFrame(argOf(attach, ['what'], 0)) : undefined;
		return frame !== undefined && environments.has(frame) ? { when: column(frame, name) } : {};
	};
	/* the cells that source code flowR cannot see, which may define the functions no cell defines */
	const unseenSources = new Set<CellIndex>();
	for(const [id, vertex] of graph.vertices(true)) {
		/* a load or attach that binds names flowR does not know may bind any name */
		const into = DfgVertex.hasOrigin(vertex, BuiltInProcName.Load) ? CellResource.Variable : DfgVertex.hasOrigin(vertex, BuiltInProcName.Attach) ? CellResource.Attached : undefined;
		if(DfgVertex.hasOrigin(vertex, BuiltInProcName.Source) && unknownEffects.has(id) && !bodies.has(id) && !inOtherEnvironment(vertex, ast)) {
			unseenSources.add(cellOf(id));
		}
		if(into !== undefined && unknownEffects.has(id) && !bodies.has(id) && !inOtherEnvironment(vertex, ast)) {
			effect(id, { bindsAny: into });
		} else if(into === CellResource.Attached) {
			attachedNames(graph, ast, id).forEach(name => effectOf(id, { binds: resource(CellResource.Attached, name), ...attachedWhen(id, name) }));
		}
		/* what `rm` removes, read off the call itself: flowR applies a removal within the file it is in, and knows none of a name not bound yet */
		/* in a function body only a removal from the global environment counts */
		if(DfgVertex.isFunctionCall(vertex) && DfgVertex.hasOrigin(vertex, BuiltInProcName.Rm) && (!bodies.has(id) || inGlobalEnvironment(vertex, ast) === true)) {
			/* what it names it never reads, but within `local` or another environment it removes no global */
			const remove = scoped.has(id) || inOtherEnvironment(vertex, ast) ? () => undefined : (e: CellEffect) => effectOf(id, e);
			for(const arg of vertex.args.filter(FunctionArgument.isPositional)) {
				const name = RString.unquote(NodeId.recoverName(arg.nodeId, ast.idMap) ?? '');
				if(name !== '') {
					removed.add(arg.nodeId);
					remove({ removes: resource(CellResource.Variable, name) });
				}
			}
			const list = vertex.args.find(a => a !== EmptyArgument && a.name === 'list');
			const value = list === undefined || list === EmptyArgument ? undefined : valueOf(ast.idMap.get(list.nodeId));
			const strings = (node: RNode<ParentInformation> | undefined) => [...node === undefined ? [] : RNode.collectAllIds(node)].map(i => ast.idMap.get(i)).filter(RString.is).map(n => n.content.str);
			if(value === undefined) {
				continue;
			}
			/* `rm(list = setdiff(ls(), "x"))` clears all but the names it keeps, `rm(list = "x")` removes those it names; anything else (`ls(pattern = "^a")`, a variable) may remove only some, so it removes nothing for sure */
			const setdiff = RFunctionCall.isNamed(value, Identifier.make('setdiff')) && value.arguments[0] !== EmptyArgument ? value : undefined;
			const listed = listsAll(setdiff === undefined ? value : valueOf(setdiff.arguments[0] as RArgument<ParentInformation>));
			if(listed !== undefined) {
				remove({ clears: true, ...setdiff === undefined ? {} : { except: setdiff.arguments.slice(1).flatMap(a => a === EmptyArgument ? [] : strings(a)) }, ...listed.hidden ? { hidden: true } : {} });
			} else if(RString.is(value) || RFunctionCall.isNamed(value, Identifier.make('c')) && value.arguments.every(a => a !== EmptyArgument && RString.is(valueOf(a)))) {
				strings(value).forEach(name => remove({ removes: resource(CellResource.Variable, name) }));
			}
		}
	}
	/* `knitr::opts_chunk$set(eval = FALSE)` keeps the chunks after it from running, `error = TRUE` lets knitting go on after an error, `opts_knit$set(global.device = TRUE)` keeps the plot */
	for(const [id, vertex] of graph.verticesOfType(VertexType.FunctionCall).filter(([id]) => !bodies.has(id) && cells[cellOf(id)]?.runner === CellRunner.Knitr)) {
		const node = ast.idMap.get(id);
		if(Identifier.getName(vertex.name) === 'knit_exit' && (vertex.cds?.length ?? 0) === 0) {
			effect(id, { binds: KnitExitState });
		}
		const fn = RFunctionCall.isUnnamed(node) ? node.calledFunction : undefined;
		const options = RAccess.isNamed(fn) && RSymbol.is(fn.accessed) && fn.access[0].value?.lexeme === 'set' ? KnitrOptions.get(String(Identifier.getName(fn.accessed.content))) : undefined;
		if(!RFunctionCall.isUnnamed(node) || options === undefined) {
			continue;
		}
		/* the options are given one by one or as a list (`opts_knit$set(list(global.par = TRUE))`) */
		for(const arg of node.arguments.flatMap(a => {
			const value = valueOf(a === EmptyArgument ? undefined : a);
			return a !== EmptyArgument && a.name === undefined && RFunctionCall.isNamed(value, Identifier.make('list')) ? value.arguments : [a];
		})) {
			const option = arg === EmptyArgument ? undefined : Object.hasOwn(options, String(arg.name?.content)) ? options[String(arg.name?.content)] : undefined;
			const value = valueOf(arg === EmptyArgument ? undefined : arg);
			/* a value other than a logical constant (`error = !identical(...)`, `eval = params$solutions`) may hold, which only lets the chunks after it fail less */
			if(option !== undefined && (RLogical.is(value) || RSymbol.is(value) && (value.lexeme === 'T' || value.lexeme === 'F'))) {
				effect(id, option[1].has(value.lexeme) ? { binds: option[0] } : { removes: option[0] });
			} else if(option !== undefined) {
				effect(id, { binds: option[0] });
			}
		}
	}
	/* the code a promise (`delayedAssign`) holds runs where a read of the variable it is bound to forces it, a promise no cell reads never runs */
	const promises = new Map(graph.verticesOfType(VertexType.FunctionCall).flatMap(([id]) => {
		const promise = FunctionSemantics.call.quoted.promiseOf(graph, id);
		return promise === undefined ? [] : [[promise.promise, promise.binding] as const];
	}));
	const forces = new Map<NodeId, NodeId[]>();
	const forcedAt = (binding: NodeId): NodeId[] => getOrSet(forces, binding, () => {
		const name = RString.unquote(NodeId.recoverName(binding, ast.idMap) ?? '');
		return graph.verticesOfType(VertexType.Use).filter(([id]) => !bodies.has(id) && NodeId.recoverName(id, ast.idMap) === name
			&& (definedBy(graph, id).length === 0 || Dataflow.targetsOf(graph, id, EdgeType.Reads).includes(binding))).map(([id]) => id).toArray();
	});
	/* the code `quote` holds runs where an `eval` runs it, else nowhere */
	const runsAt = (id: NodeId): readonly NodeId[] => {
		const promise = promises.size === 0 ? undefined : RNode.findEnclosing(id, ast.idMap, n => promises.has(n.info.id));
		if(promise !== undefined) {
			return forcedAt(promises.get(promise) as NodeId);
		}
		if(RNode.findEnclosing(id, ast.idMap, n => DfgVertex.hasOrigin(graph.getVertex(n.info.id), BuiltInProcName.Quote)) === undefined) {
			return [id];
		}
		const evaluated = RNode.findEnclosing(id, ast.idMap, n => evaluatedBy.has(n.info.id));
		return evaluated === undefined ? [] : [evaluatedBy.get(evaluated) as NodeId];
	};
	/* the data the closest call around a read is given (`data = d`, its first argument, or what is piped into it) */
	const dataOf = (id: NodeId): RNode<ParentInformation> | undefined => {
		for(let from = ast.idMap.get(id), at = from === undefined ? undefined : RNode.directParent(from, ast.idMap); at !== undefined; from = at, at = RNode.directParent(at, ast.idMap)) {
			if(!RFunctionCall.is(at)) {
				continue;
			}
			const args = at.arguments.flatMap(a => a === EmptyArgument || a === from ? [] : [a]);
			const named = args.find(a => a.name !== undefined && ['data', '.data', 'envir', 'env'].includes(String(Identifier.getName(a.name.content))));
			/* a call a pipe gives its first argument (`mtcars |> subset(mpg > 20)`, `mtcars %>% filter(mpg > 20)`) has the left side as its data, as has the placeholder (`d %>% lm(y ~ x, data = .)`) */
			const pipe = RNode.directParent(at, ast.idMap);
			const piped = (RPipe.is(pipe) || RBinaryOp.is(pipe) && pipe.operator === '%>%') && pipe.rhs === at ? (RArgument.is(pipe.lhs) ? pipe.lhs.value : pipe.lhs) : undefined;
			if(named !== undefined && !(RSymbol.is(named.value) && named.value.lexeme === '.')) {
				return named.value;
			} else if(piped !== undefined) {
				return piped;
			}
			/* a call masking its first argument too (`aes(x, y)`) has no data of its own */
			const first = at.arguments[0] === from ? undefined : args.find(a => a.name === undefined);
			if(first?.value !== undefined && !maskedBy(at.info.id, first.value.info.id)) {
				return first.value;
			}
		}
		return undefined;
	};
	/* a name a data mask reads (`aes(x = x)` within `ggplot(d, ...)`, `lm(y ~ x, data = d)`) is the column of the data where the data has it, as R asks the data first */
	/* flowR keeps the mark only on a name the code does not bind (`cyl <- 3` in another cell), but links any it reads to the data as well */
	const masked = (id: NodeId) => graph.edgesTo(id).entries().some(([from, e]) => DfEdge.includesType(e, EdgeType.NonStandardEvaluation) && DfgVertex.isFunctionCall(graph.getVertex(from)))
		|| Dataflow.targetsOf(graph, id, EdgeType.Reads).some(t => {
			const data = dataOf(id);
			return data !== undefined && (t === data.info.id || t === data.info.parent);
		});
	const maskedBy = (call: NodeId, id: NodeId) => {
		const edge = graph.edgesTo(id).get(call);
		return edge !== undefined && DfEdge.includesType(edge, EdgeType.NonStandardEvaluation);
	};
	/* what an access (`df$a`, `df[[1]]`) or a data mask (`with(df, a)`) takes apart is data, which no function of R is */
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
	/* `rm("x", envir = e)` takes the name out of the environment */
	for(const [id, vertex] of graph.verticesOfType(VertexType.FunctionCall).filter(([id, v]) => DfgVertex.hasOrigin(v, BuiltInProcName.Rm) && !bodies.has(id))) {
		const env = envArgOf(id);
		for(const arg of RSymbol.is(env) ? vertex.args.filter(FunctionArgument.isPositional) : []) {
			bindings.push({ at: id, frame: String(Identifier.getName((env as RSymbol<ParentInformation>).content)), ops: [{ drop: RString.unquote(NodeId.recoverName(arg.nodeId, ast.idMap) ?? '') }], keeps: true });
		}
	}
	/* `get("x", envir = e)` and `exists("x")` read the name they are given (flowR resolves it on a vertex of its own) in the environment they are given, unless the cell binds it itself */
	const lookupOf = (id: NodeId): CellRead | undefined => {
		const node = ast.idMap.get(id);
		const named = RFunctionCall.is(node) && DfgVertex.hasOrigin(graph.getVertex(id), BuiltInProcName.Get) ? valueOf(node.arguments.find(a => a !== EmptyArgument)) : undefined;
		if(!RString.is(named)) {
			return undefined;
		}
		/* `exists` and `get0` ask without failing, so what it reads changes only what the cell does, unless the cell stops without it */
		const asks = (RFunctionCall.isNamed(node, Identifier.make('exists')) || RFunctionCall.isNamed(node, Identifier.make('get0'))) && !stopsOn(id);
		/* `get("c")` finds a function of R as well, which a plain read like `lm(data = data)` cannot use */
		const ofR = baseRExportOwner(named.content.str) !== undefined;
		return { ...variable(named.content.str, SymbolKind.Any), id, call: false, data: envArgOf(id, 1)?.info.id, ...asks || ofR ? { soft: true } : {} };
	};
	/* the name `get("x")` looks up is read by the call itself, below, not as a symbol `"x"` */
	const lookedUp = new Set(graph.verticesOfType(VertexType.FunctionCall).filter(([, v]) => DfgVertex.hasOrigin(v, BuiltInProcName.Get)).flatMap(([, v]) => {
		const target = v.args.find(a => a !== EmptyArgument);
		return target === undefined ? [] : [target.nodeId];
	}));
	for(const [id, vertex, at] of graph.vertices(true).flatMap(([id, vertex]) => runsAt(id).map(at => [id, vertex, at] as const))) {
		/* where the code runs, which for quoted code is where it is evaluated */
		const c = cellOf(at);
		if(c < 0 || removed.has(id) || bodies.has(id) || lookedUp.has(id) || RArgument.is(ast.idMap.get(id)) && !DfgVertex.isVariableDefinition(vertex)) {
			continue;
		}
		/* the name a call resolved to, as an operator's lexeme is all of `x %>% f` */
		const name = DfgVertex.isFunctionCall(vertex) ? Identifier.getName(vertex.name) : NodeId.recoverName(id, ast.idMap);
		/* `knitr::opts_chunk` reads no global */
		const node = ast.idMap.get(id);
		/* nor does `.` of a formula (`y ~ .`), which stands for the other columns of the data */
		if(name === undefined || RSymbol.is(node) && Identifier.getNamespace(node.content) !== undefined || formulaPronoun(name, id)) {
			continue;
		}
		/* a partial definition (`x[1] <- 5`, `x$a <- 1`) changes what is bound already, so it reads it and binds it anew */
		const partial = DfgVertex.isVariableDefinition(vertex) && vertex.par === true;
		/* the left side of an assigning pipe (`x %<>% rev`) is what the call it is piped into reads, before it is bound anew */
		/* not the name `ee$x <- 4` binds in the environment `ee` (the replacement takes it as an argument) */
		const piped = DfgVertex.isVariableDefinition(vertex) && graph.ingoingEdges(id)?.entries().some(([from, e]) => DfEdge.includesType(e, EdgeType.Reads) && DfEdge.includesType(e, EdgeType.Argument)
			&& !DfgVertex.hasOrigin(graph.getVertex(from), BuiltInProcName.Replacement)) === true;
		if(DfgVertex.isVariableDefinition(vertex)) {
			if(bindsGlobally(id)) {
				const element = partial ? replacedElement(id, ast) : undefined;
				const { kind, fns } = partial ? { kind: SymbolKind.Any, fns: element === undefined ? [] : boundValue(graph, element.value).fns.map(h => ({ fn: h.fn, at: element.at })) } : boundValue(graph, id);
				const value = fns.length === 0 || partial ? undefined : Dataflow.assignedValueOf(id, graph);
				const alias = value === undefined || !DfgVertex.isUse(graph.getVertex(value)) ? undefined : ast.idMap.get(value);
				effect(at, { binds: variable(RString.unquote(name), kind), ...fns.length > 0 ? { fns } : {}, ...partial ? { part: element?.at ?? true } : {}, ...RSymbol.is(alias) && Identifier.getNamespace(alias.content) === undefined ? { alias: alias.lexeme } : {} });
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
		const call = DfgVertex.isFunctionCall(vertex);
		/* an assignment reads what it assigns, not a function (flowR may link one within `local` to the function it returns) */
		const assignment = DfgVertex.hasOrigin(vertex, BuiltInProcName.Assignment) || DfgVertex.hasOrigin(vertex, BuiltInProcName.SuperAssignment);
		/* an operator that assigns (`x %<>% rev`, which flowR runs as `x <- rev(x)`) is a call of the package it comes from */
		const written = RBinaryOp.is(node) ? Identifier.make(node.operator) : RFunctionCall.isNamed(node) ? Identifier.getName(node.functionName.content) : undefined;
		if(assignment && DfgVertex.isFunctionCall(vertex) && written !== undefined && written !== Identifier.getName(vertex.name)) {
			read({ ...variable(String(written), SymbolKind.Function), id: at, call: true });
		}
		if(!call && !partial && !piped && !DfgVertex.isUse(vertex) || call && (assignment || Identifier.getNamespace(vertex.name) !== undefined)) {
			continue;
		}
		/* what a partial definition reads: the definitions of its name before it (or the lazy data it changes), not the replacement call it reads as well */
		const user = (partial || piped ? Dataflow.targetsOf(graph, id, EdgeType.Reads).filter(t => DfgVertex.isVariableDefinition(graph.getVertex(t)) || DfgVertex.hasOrigin(graph.getVertex(t), BuiltInProcName.Library)).map((target): Origin => ({ type: OriginType.ReadVariableOrigin, id: target })) : definedBy(graph, id)).map(attachedBy)
			/* a formula (`lm(mpg ~ wt, data = d)`) finds the columns of its data before the lazy data of a package */
			.filter(o => !inFormula(id) || !DfgVertex.hasOrigin(graph.getVertex(o.id), BuiltInProcName.Library))
			/* a function the call is handed and runs (the handler of `withCallingHandlers`) is no definition of the name it calls */
			.filter(o => !call || RNode.findEnclosing(o.id, ast.idMap, n => n.info.id === id) === undefined);
		const kind = call ? SymbolKind.Function : values.has(id) || data.has(id) ? SymbolKind.Value : SymbolKind.Any;
		const lookup = call ? lookupOf(id) : undefined;
		if(lookup !== undefined && DfgVertex.isFunctionCall(vertex)) {
			const target = vertex.args.find(a => a !== EmptyArgument);
			const resolved = target === undefined ? [] : definedBy(graph, target.nodeId);
			if(resolved.length === 0 || isolated(envArgOf(id, 1)) || resolved.some(o => cellOf(o.id) !== c || before(o.id, id) > 0)) {
				read(lookup);
			}
		}
		if(call) {
			calls.push(id);
		}
		/* a definition of the cell itself only satisfies the read if it always happens before, as the data of `evalq(y <- x, list(x = 2))` does, which runs first */
		const ownBefore = (o: { id: NodeId }) => cellOf(o.id) === c && (boundBefore(o.id, at) || inFrameOf(o.id, id));
		const local = (o: { id: NodeId }) => ownBefore(o) && (vertex.cds !== undefined || unconditional(graph, o.id, runsOnce) || bindsIfMissing(o.id, name));
		/* one that always happens before satisfies it whatever else may reach it (`i <- 1; while (i < 9) i <- i + 1`), as does one under the same conditions as the read (`g({ x <- 1; x })`) */
		const dominates = (o: { id: NodeId }) => local(o) && !bodies.has(o.id) && (unconditional(graph, o.id, runsOnce, vertex.cds) || bindsIfMissing(o.id, name));
		/* a call of what an expression gives (`opts_chunk$set(...)`) names nothing it reads, but runs what the function it gives reads */
		/* where a definition of the cell before it may bind it (`if (a) x <- 1`), the read need not fail */
		const own = user.filter(o => ownBefore(o) && !bodies.has(o.id) && (!existsGuarded(o.id, name) || bindsIfMissing(o.id, name)));
		if((!user.every(local) && !user.some(dominates) || user.length === 0 || isolated(envReadBy(id))) && node !== undefined && !RFunctionCall.isUnnamed(node)) {
			/* lazy data (`lung` once `library(survival)` ran) needs the package that ships it attached, as a cell binding the name would do */
			const lazy = user.filter(o => DfgVertex.hasOrigin(graph.getVertex(o.id), BuiltInProcName.Library)).flatMap(o => raw[cellOf(o.id)]?.effects
				.flatMap(e => e.at === o.id && 'binds' in e.effect && e.effect.binds.resource === CellResource.Package ? [e.effect.binds] : []) ?? []);
			read({ ...variable(name, kind), id: at, call, data: envReadBy(id)?.info.id, ...existsGuarded(id, name) || caught(id) || own.length > 0 ? { soft: true } : {}, ...partial ? { changes: true } : {}, ...lazy.length > 0 ? { or: lazy } : {} });
			/* what flowR resolves the read to binds the name, even where no assignment does (`attach`, `assign`, ...) */
			/* unless it reads a variable, as calling `g` after `g <- make()` reaches the function `make` returns as well */
			const assigned = user.some(o => o.type === OriginType.ReadVariableOrigin);
			for(const o of assigned ? [] : user.filter(o => !local(o) && !isAssigned(graph, o.id) && !DfgVertex.hasOrigin(graph.getVertex(o.id), BuiltInProcName.Library))) {
				effect(o.id, { binds: { resource: CellResource.Attached, name, kind }, ...attachedWhen(o.id, name) });
			}
		}
	}
	/* `d[, "b"]` and `d["b"]` fail without the column, `d[1, "b"]`, `d[["b"]]`, and `d$b` give `NULL`, but `d[1, c("a", "b")]` fails again */
	for(const [id, vertex] of graph.verticesOfType(VertexType.FunctionCall).filter(([id]) => !bodies.has(id))) {
		const node = ast.idMap.get(id);
		if(!RAccess.is(node) || node.operator !== '[' || !RSymbol.is(node.accessed) || !DfgVertex.hasOrigin(vertex, BuiltInProcName.Access)) {
			continue;
		}
		const { names, rows } = indexedColumns(node);
		for(const name of rows && names.length < 2 ? [] : names) {
			read({ ...variable(name, SymbolKind.Value), id, call: false, data: node.accessed.info.id, column: true });
		}
	}
	/* the columns the data certainly has, as the call making it names them (`data.frame(x = 1)`, an environment from `new.env()` has none), also through every assignment a name reads, unless it is not known */
	const madeColumns = (node: RNode<ParentInformation> | undefined, seen: ReadonlySet<NodeId> = new Set()): readonly string[] | undefined => {
		if(RSymbol.is(node)) {
			const origins = Dataflow.origin(graph, node.info.id) ?? [];
			/* a name no code binds is the data set of R it names (`with(mtcars, mpg)`), if it is one */
			if(origins.length === 0) {
				return datasetShape(Identifier.getName(node.content))?.columns;
			}
			return meetColumns(origins.map(o => o.type === OriginType.ReadVariableOrigin ? columnsAt(o.id, seen) : undefined));
		}
		return RFunctionCall.is(node) && DfgVertex.hasOrigin(graph.getVertex(node.info.id), BuiltInProcName.NewEnv) ? [] : frameColumns(node, RFunctionCall.is(node) ? calledFunction(node.info.id) : undefined);
	};
	/* what the definition binds: what its value has, or what the definitions a partial one (`d$c <- 1`) reads have, as it changes them */
	const columnsAt = (def: NodeId, seen: ReadonlySet<NodeId>): readonly string[] | undefined => {
		if(seen.has(def)) {
			return undefined;
		}
		const path = new Set(seen).add(def);
		const target = ast.idMap.get(def);
		const assignment = target === undefined ? undefined : RNode.directParent(target, ast.idMap);
		const binding = bindings.find(b => b.at === def && b.frame === RString.unquote(NodeId.recoverName(def, ast.idMap) ?? ''));
		const assigned = RBinaryOp.is(assignment) && assignment.lhs.info.id === def && DfgVertex.hasOrigin(graph.getVertex(assignment.info.id), BuiltInProcName.Assignment);
		const from = assigned ? madeColumns(binding?.keeps === true ? rootData(assignment.rhs) : assignment.rhs, path)
			: meetColumns(Dataflow.targetsOf(graph, def, EdgeType.Reads).filter(t => DfgVertex.isVariableDefinition(graph.getVertex(t))).map(t => columnsAt(t, path)));
		return (binding?.ops ?? []).reduce<readonly string[] | undefined>((have, o) => 'any' in o ? undefined : 'keep' in o ? o.keep : have === undefined ? undefined : 'add' in o ? uniqueArray([...have, o.add]) : have.filter(c => c !== o.drop), from);
	};
	/* the state a call puts the object its first argument names in, or needs it in, as flowR's built-ins state */
	const builtIns = builtInLookup(ctx);
	const objectStates = new Set<string>();
	for(const [id, vertex] of graph.verticesOfType(VertexType.FunctionCall)) {
		/* a function of a package flowR does not resolve the call to is that of an attached package stating it */
		const stated = bodies.has(id) ? undefined : builtIns(qualified.get(id) ?? vertex.name)?.objectState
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
	/* the variables the formula of the model a definition fits reads (`m <- lm(y ~ a + log(b))`), if flowR knows them */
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
	/* R finds a variable the new data lacks where the formula was made, which only a binding no cell makes (an unknown one) leaves out */
	const boundAnywhere = (name: string) => providedByR(name, SymbolKind.Value) || raw.some(r => r.effects.some(e => 'bindsAny' in e.effect || 'binds' in e.effect && e.effect.binds.name === name));
	/* `predict(m, newdata = data.frame(a = 1))` needs a cell to have fitted `m` of no variable but those of the new data, which binding `m` anew takes away */
	for(const [id] of graph.verticesOfType(VertexType.FunctionCall)) {
		const fn = bodies.has(id) ? undefined : calledFunction(id);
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
	/* the columns of the frames whose columns a cell changes, as named or read; a binding not building on the frame may bind any of them */
	const known = new Map<string, Set<string>>();
	bindings.forEach(({ frame, ops }) => ops.forEach(o => opColumns(o).forEach(c => (known.get(frame) ?? known.set(frame, new Set()).get(frame))?.add(c))));
	const dataRead = (r: Pick<CellRead, 'id' | 'data'>) => r.data === undefined ? dataOf(r.id) : ast.idMap.get(r.data);
	/* a name a data mask reads may be a column of a frame of columns no cell names (`d <- read.csv(f)`) as well */
	raw.flatMap(r => r.reads).filter(r => !r.call).forEach(r => {
		const frame = rootFrame(dataRead(r)) ?? '';
		(known.get(frame) ?? (masked(r.id) && bindings.some(b => b.frame === frame) ? known.set(frame, new Set()).get(frame) : undefined))?.add(r.name);
	});
	const added = (frame: string, name: string) => bindings.some(b => b.frame === frame && b.ops.some(o => 'add' in o && o.add === name));
	const maybe = (frame: string, name: string) => column(frame, `${name}?`);
	for(const { at, frame, ops, keeps } of bindings.filter(b => known.has(b.frame))) {
		const all = [...known.get(frame) ?? []];
		const removes = (names: readonly string[]) => names.forEach(c => [column(frame, c), maybe(frame, c)].forEach(s => effect(at, { removes: s })));
		if(!keeps) {
			removes(all);
			all.forEach(c => effect(at, { binds: maybe(frame, c) }));
		}
		for(const o of ops) {
			if('any' in o) {
				all.forEach(c => effect(at, { binds: maybe(frame, c) }));
				continue;
			}
			removes('add' in o ? [] : 'drop' in o ? [o.drop] : all.filter(c => !o.keep.includes(c)));
			('drop' in o ? [] : opColumns(o)).forEach(c => effect(at, { binds: column(frame, c) }));
		}
	}
	/* a column a cell adds was not there before, any other may come with the frame unless a cell drops it, and a cell merging in other data may add any */
	const columnRead = ({ name, ...r }: Pick<CellRead, 'id' | 'data' | 'name'>): readonly CellSymbol[] => {
		/* the calls the frame goes through first (`d %>% mutate(b = 1) %>% filter(b > 0)`) may add any column */
		const data = dataRead(r);
		const frame = RSymbol.is(data) ? data.lexeme : undefined;
		const changes = (does: (o: ColumnOp) => boolean) => bindings.some(b => b.frame === frame && b.ops.some(does));
		const drops = changes(o => 'any' in o || 'drop' in o && o.drop === name || 'keep' in o && !o.keep.includes(name));
		return frame === undefined || !known.has(frame) ? [] : added(frame, name) && !changes(o => 'any' in o) ? [column(frame, name)] : drops ? [column(frame, name), maybe(frame, name)] : [];
	};
	/* the package of the function masking `id` (`dplyr` of `filter(d, a > 1)`), if R has a function of its name as well */
	const maskingPackage = (id: NodeId) => graph.edgesTo(id).entries().flatMap(([from, e]) => {
		const fn = DfEdge.includesType(e, EdgeType.NonStandardEvaluation) ? qualified.get(from) : undefined;
		const ns = fn === undefined ? undefined : Identifier.getNamespace(fn);
		return fn !== undefined && ns !== undefined && !isBaseRPackage(String(ns)) && baseRExportOwner(Identifier.getName(fn)) !== undefined ? [String(ns)] : [];
	}).toArray()[0];
	/* unless a cell may drop the column again */
	const inData = (id: NodeId, name: string) => masked(id) && madeColumns(dataOf(id))?.includes(name) === true && columnRead({ id, name }).length === 0;
	/* a name a data mask reads may be a column where flowR does not know the columns of the data (`r <- read.csv(f) |> mutate(s = r)`) */
	const mayBeColumn = (r: Pick<CellRead, 'id' | 'data' | 'name'>) => masked(r.id) && madeColumns(dataRead(r))?.includes(r.name) !== false;
	/* a column an earlier argument of a call adding columns makes (`summarise(n = n(), across(!n))`) is there for the later ones */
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
	/* the functions the cells bind under each name, also through the names they bind anew (`g <- f`) */
	const bound = raw.map(r => r.effects.flatMap(({ at, effect: e }) => 'binds' in e && e.binds.resource === CellResource.Variable ? [{ at, e }] : []).sort((a, b) => before(a.at, b.at)));
	const functionsNamed = new DefaultMap<string, Set<NodeId>>(() => new Set());
	/* the elements the cells bind each function as (`run` of `ff$run <- function() 1`), none for a function bound as a whole */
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
	/* the name a call looks its function up by (`f` of `f()` and `ff$run()`, and of the call flowR makes for `Reduce(f, x)` and `do.call("f", x)`), and the element it calls (`run`) */
	const calledName = (call: NodeId) => {
		const node = ast.idMap.get(call);
		const fn = RFunctionCall.isNamed(node) ? node.functionName : RFunctionCall.isUnnamed(node) ? RAccess.is(node.calledFunction) ? node.calledFunction.accessed : undefined : node;
		return RSymbol.is(fn) && Identifier.getNamespace(fn.content) === undefined ? String(Identifier.getName(fn.content)) : RString.is(fn) ? fn.content.str : undefined;
	};
	const calledElement = (call: NodeId) => {
		const node = ast.idMap.get(call);
		return RFunctionCall.isUnnamed(node) ? elementName(node.calledFunction) : undefined;
	};
	/* a call runs the function its name is bound to as it runs: what the cell binds before it, else any function a cell binds under the name (`g()` before a cell binds `g <- function() ...`), which only counts if the session holds it then */
	/* a call of no name (`Map(f, x)`) runs a function any name may hold */
	const anyNamed = new Set<NodeId>();
	/* the binding of `name` the cell makes last before `at`, through the names it binds anew (`g <- f`), if it makes one */
	const ownBinding = (cell: CellIndex, name: string, at: NodeId): typeof bound[number][number] | undefined => {
		const own = bound[cell]?.findLast(b => b.e.binds.name === name && before(b.at, at) < 0);
		return own?.e.alias === undefined ? own : ownBinding(cell, own.e.alias, own.at);
	};
	const targetsOf = (top: NodeId) => (call: NodeId, of: NodeId | undefined): [NodeId, NodeId | undefined][] => {
		const name = calledName(call);
		const element = calledElement(call);
		/* `ff$run()` runs what a cell binds as that element or as all of `ff` */
		const named = name === undefined ? anyNamed : element === undefined ? functionsNamed.get(name) : new Set(functionsNamed.get(name).values().filter(fn => elementsOf.get(fn).has(undefined) || elementsOf.get(fn).has(element)));
		/* a function of R (`ls()`) runs what flowR links it to call, not the definitions it reads */
		const found = Dataflow.origin(graph, call)?.some(o => o.type === OriginType.BuiltInFunctionOrigin) ? Dataflow.calleeIdsOf(graph, call) : Dataflow.callTargetsOf(call, graph);
		const own = name === undefined ? bound[cellOf(top)]?.filter(b => before(b.at, top) < 0) ?? [] : [ownBinding(cellOf(top), name, top)].filter(b => b !== undefined);
		return uniqueArray(name === undefined ? found : [...found, ...named]).flatMap((t): [NodeId, NodeId | undefined][] => !named.has(t) || own.some(b => b.e.fns?.some(h => h.fn === t)) ? [[t, of]] : name !== undefined && own.length > 0 ? [] : [[t, t]]);
	};
	/* a binding of what a call returns (`h <- make()`) holds what the definition the call runs returns */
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
	/* calling a function reads what its body leaves open (and that of whatever it calls), wherever the function was defined */
	const ran = new Map<NodeId, readonly [NodeId, NodeId | undefined][]>();
	for(const id of calls) {
		const called = openReadsOfCalled(id, graph, scoped, targetsOf(id));
		ran.set(id, called.runs);
		for(const [open, of] of called.reads) {
			const name = NodeId.recoverName(open, ast.idMap);
			const call = DfgVertex.isFunctionCall(graph.getVertex(open));
			const lookup = lookupOf(open);
			if(lookup !== undefined) {
				read({ ...lookup, id, deferred: true, ...of === undefined ? {} : { of } });
			}
			if(name !== undefined) {
				read({ ...variable(name, call ? SymbolKind.Function : values.has(open) ? SymbolKind.Value : SymbolKind.Any), id, inner: open, call, deferred: true, data: envReadBy(open)?.info.id, ...of === undefined ? {} : { of } });
			}
		}
	}
	/* a file read is a hard need where the project does not have the file, so only the cell writing it can make it; a relative path is where the notebook is, as knitr, RStudio, and a session started there read it (not where flowR runs) */
	const present = (read: string, at: NodeId) => {
		const file = ast.idMap.get(at)?.info.file;
		return ctx.files.hasFile(read) || file !== undefined && ctx.files.hasFile(RPath.join(RPath.dirname(file), read));
	};
	const fileReads = new Map(deps.reads.flatMap(r => r.nodeId === undefined || typeof r.value !== 'string' ? [] : [[r.nodeId, !present(r.value, r.nodeId)] as const]));
	/* the search path entry each attach makes and each detach takes away, by its name */
	const entries = new Map<NodeId, string>();
	const detached = new Map<NodeId, string>();
	/* what each cell does to the global state, through the functions it calls as well, where flowR knows it: a body does it where a call runs the function, as it is bound then */
	let functions: ReadonlyMap<NodeId, AmbientAccess> | undefined;
	const activeCloses: [number, (typeof raw)[number]['effects'][number]][] = [];
	for(const [c, scope] of scopes.entries()) {
		const into = (e: CellEffect, at: NodeId, inner?: NodeId) => raw[c].effects.push({ inner, ...placed(at, e) });
		const stateOf = (name: string) => name.startsWith('file:') ? resource(CellResource.File, name.slice(5)) : resource(CellResource.State, name);
		/* what `ambient` accesses, at the `call` running it as part of the definition `of` if it is that of a function body */
		const apply = (ambient: AmbientAccess, call?: NodeId, of?: NodeId) => {
			const tag = of === undefined ? {} : { of };
			for(const [state, ids] of ambient[AmbientAccessKind.Write]) {
				/* options flowR cannot name (`options(op)`) may set `warn` back */
				if(state === AmbientStateName.unknownOption) {
					ids.forEach(id => into({ removes: WarnsAsErrorsState, ...tag }, call ?? id, id));
				}
				const name = trackedState(String(state));
				const entry = SearchPathEntry.exec(name ?? '')?.[1];
				for(const id of name === undefined ? [] : ids) {
					const detaches = DfgVertex.hasOrigin(graph.getVertex(id), BuiltInProcName.Detach);
					if(entry !== undefined && DfgVertex.hasOrigin(graph.getVertex(id), BuiltInProcName.Attach)) {
						entries.set(id, name as string);
					}
					if(entry === undefined || !detaches) {
						into({ binds: stateOf(name as string), ...tag }, call ?? id, id);
					}
				}
			}
			for(const [state, ids] of ambient[AmbientAccessKind.Read]) {
				const name = trackedState(String(state));
				/* asking for a file (`file.exists`) changes only what the cell does, unless the cell stops without it */
				ids.forEach(id => name === undefined ? undefined : raw[c].reads.push({ ...stateOf(name), id: call ?? id, inner: id, call: false, ...tag, soft: fileReads.get(id) === true || stateOf(name).resource === CellResource.File && stopsOn(id) ? undefined : true }));
			}
			for(const [state, ids] of ambient[AmbientAccessKind.Kill]) {
				const name = trackedState(String(state));
				/* `detach(package:dplyr)` takes the package off the search path, and fails if it is not on it */
				const pkg = SearchPathEntry.exec(name ?? '')?.[1];
				ids.forEach(id => name === undefined ? undefined : into({ removes: pkg === undefined ? stateOf(name) : resource(CellResource.Package, pkg), ...tag }, call ?? id, id));
				ids.forEach(id => pkg === undefined ? undefined : detached.set(id, name as string));
			}
			/* the global variables the functions it calls bind, as `x <<- 1` in a function body does, but not those a body removes (`rm(x, envir = globalenv())`), as its call does */
			for(const [name, ids] of ambient.variables) {
				ids.values().filter(id => !DfgVertex.hasOrigin(graph.getVertex(id), BuiltInProcName.Rm)).forEach(id => into({ binds: variable(String(name), SymbolKind.Any), ...tag }, call ?? id, id));
			}
			/* an access the arguments of the call rule out (`contour(z, add = TRUE)` opens no plot) does not happen */
			const mayHappen = (a: AmbientAccessSummary, draw: NodeId) => {
				const node = ast.idMap.get(draw);
				const args = RFunctionCall.is(node) ? node.arguments : [];
				return (a.when === undefined || holds(a.when, args) !== Ternary.Never) && (a.unless === undefined || holds(a.unless, args) !== Ternary.Always);
			};
			for(const draw of ambient.draws) {
				const fn = qualified.get(draw);
				const accesses = fn === undefined ? [] : statedSignatureOf(StatedSignatures, Identifier.getName(fn), Identifier.getNamespace(fn))?.ambient
					?.filter(a => a.family === AmbientPart.Device).flatMap(a => a.accesses).filter(a => (a.part === AmbientPart.Plot || a.part === AmbientPart.Device) && mayHappen(a, draw)) ?? [];
				const does = (verb: AmbientVerb) => accesses.some(a => a.access === verb);
				/* closing the active device fails without one, closing every one (`graphics.off()`) does not */
				const closesActive = accesses.some(a => a.access === AmbientVerb.Closes && !a.names.includes('every'));
				/* a high-level plot (`barplot`) opens the plot it adds to, and closing a fresh plot closes the device of the cell itself */
				const adds = does(AmbientVerb.Adds) && !does(AmbientVerb.Resets);
				if(adds || closesActive && !startsAfresh(cells[c].runner, PlotState.name)) {
					/* closing needs a device open, which a device (`pdf(NULL)`) opens without a plot; a call that starts a plot of its own without
					 * any device (`curve(add = TRUE)`) fails only if a session opened one, but knitr and Jupyter open one for every cell, and grid draws on a page of its own */
					const orStarts = adds && accesses.some(a => a.orStarts === 'plot' || a.orStarts === 'device' && (cells[c].runner ?? CellRunner.Session) === CellRunner.Session);
					raw[c].reads.push({ ...PlotState, id: call ?? draw, inner: draw, call: false, ...tag, ...adds ? {} : { or: [DeviceState] }, ...orStarts ? { soft: true } : {} });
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

	/* a removal that may not happen (`if (cond) rm(x)`, in a loop or a branch) may leave what it removes, so it removes nothing for sure; `options(warn = 2)` turns warnings into errors, any other setting of `warn` (or a restore, `options(op)`) may undo that */
	const conditional = (id: NodeId | undefined) => id !== undefined && (graph.getVertex(id)?.cds?.length ?? 0) > 0;
	for(const r of raw) {
		r.effects = r.effects.filter(({ at, inner, effect: e }) => !('removes' in e || 'clears' in e || 'binds' in e && binds(e.binds, WarnsAsErrorsState)) || !conditional(at) && !conditional(inner));
		const sure = new Set(r.effects.filter(({ effect: e }) => 'binds' in e && binds(e.binds, WarnsAsErrorsState)).map(e => e.at));
		r.effects = r.effects.flatMap(e => setsWarnLevel(e.effect) && !sure.has(e.at)
			? [e, { ...e, effect: { removes: WarnsAsErrorsState, ...e.effect.of === undefined ? {} : { of: e.effect.of }, range: e.effect.range, unit: e.effect.unit } }] : [e]);
	}
	/* a cell that surely warns (or removes a name it lacks, `rm(x)`) fails once warnings are errors, unless it (or a function it calls) sets `warn` itself before */
	for(const top of unitOf.keys().filter(t => cellOf(t) >= 0)) {
		const { effects, reads } = raw[cellOf(top)];
		const forbid = (id: NodeId, unless?: string) => {
			if(!effects.some(({ at, effect }) => setsWarnLevel(effect) && before(at, id) <= 0)) {
				reads.push({ ...WarnsAsErrorsState, id, call: false, absent: true, ...unless === undefined ? {} : { unless: [variable(unless, SymbolKind.Any)] } });
			}
		};
		CertainWarnings.sites(top, resolveInfo).forEach(site => forbid(site));
		CertainWarnings.removals(top, resolveInfo).forEach(({ id, names }) => names
			.filter(n => !effects.some(({ at, effect: e }) => 'binds' in e && binds(e.binds, variable(n, SymbolKind.Any)) && before(at, id) < 0)).forEach(n => forbid(id, n)));
	}
	/* whether R may skip the node: it is in a branch, the body of a loop that may not run once, the right side of `&&` or `||`, or a promise the function called may not force (`f <- function(d) NULL; f(a)`) */
	const forcing = FunctionSemantics.promiseForcing(graph, { ctx });
	const mayBeSkipped = (id: NodeId | undefined) => id !== undefined && (graph.getVertex(id)?.cds ?? []).some(cd => {
		if(cd.byPromise) {
			/* the function of a call flowR cannot follow (`summary(m)` of R) forces what it is given, a default (holder: the parameter) is forced as the body asks for it */
			const targets = DfgVertex.isFunctionCall(graph.getVertex(cd.id)) ? Dataflow.calleeIdsOf(graph, cd.id) : [cd.id];
			return targets.length > 0 && targets.every(t => t === cd.id || DfgVertex.isFunctionDefinition(graph.getVertex(t))) && forcing(cd.id, id) !== Ternary.Always;
		}
		const node = ast.idMap.get(cd.id);
		const around = [node, node === undefined ? undefined : RNode.directParent(node, ast.idMap)];
		const loop = around.find(RForLoop.is);
		return !around.some(n => RRepeatLoop.is(n)) && (loop === undefined || !runsOnce(loop.info.id));
	});

	/* closing the active device (`dev.off()`) makes the device opened before it active again, with its plot, so where another cell opens a device (`pdf(NULL)`) the plot may stay */
	const opensDevice = (j: number) => raw[j].effects.some(e => 'binds' in e.effect && e.effect.binds.resource === CellResource.State && e.effect.binds.name === DeviceState.name);
	for(const [c, effect] of activeCloses.filter(([c]) => raw.some((_, j) => j !== c && opensDevice(j)))) {
		raw[c].effects = raw[c].effects.filter(e => e !== effect);
	}
	/* `detach` takes away what the attach of the entry it names brought in (`detach()` what the last attach before it did), and fails without the entry */
	const attaches = graph.verticesOfType(VertexType.FunctionCall).filter(([id, v]) => DfgVertex.hasOrigin(v, BuiltInProcName.Attach) && !bodies.has(id)).map(([id]) => id).toArray().sort(before);
	for(const [id] of graph.verticesOfType(VertexType.FunctionCall).filter(([id, v]) => DfgVertex.hasOrigin(v, BuiltInProcName.Detach) && !bodies.has(id))) {
		const at = raw[cellOf(id)];
		const entry = detached.get(id);
		const by = entry === undefined ? attaches.filter(a => before(a, id) < 0).slice(-1) : attaches.filter(a => entries.get(a) === entry);
		if(entry !== undefined) {
			const pkg = SearchPathEntry.exec(entry)?.[1] as string;
			at?.reads.push({ ...by.length > 0 ? resource(CellResource.State, entry) : resource(CellResource.Package, pkg), id, call: false });
		}
		for(const { effect: e } of raw.flatMap(r => r.effects).filter(e => by.some(a => RNode.findEnclosing(e.at, ast.idMap, n => n.info.id === a) !== undefined))) {
			const name = 'binds' in e && e.binds.resource === CellResource.Attached ? e.binds.name : 'bindsAny' in e && e.bindsAny === CellResource.Attached ? AnyName : undefined;
			if(name !== undefined) {
				at?.effects.push(placed(id, { removes: resource(CellResource.Attached, name) }));
			}
		}
	}
	/* knitr evaluates the chunk options in the session before the chunk runs, as `eval = cran` reads `cran` */
	const optionReads = new Set<NodeId>();
	for(const [i, cell] of cells.entries()) {
		cell.reads?.forEach(name => {
			optionReads.add(`${i}-option-${name}`);
			raw[i].reads.push({ ...variable(name, SymbolKind.Any), id: `${i}-option-${name}`, call: false, range: SourceRange.from(cell.head ?? cell.from, 1) });
		});
	}
	const made = new Set<NodeId>();
	/* a read of a function body no cell binds fails as a call runs the definition, which an order binding the name to another one avoids, unless the body reads it only under a condition or as a column of the data (`b` of `with(d, b)`) */
	const avoidable = ({ of, inner, call, soft }: CellRead) => of !== undefined && inner !== undefined && !call && soft !== true && unseenSources.size === 0 && functionsNamed.values().some(fns => fns.has(of) && fns.size > 1)
		&& RSymbol.is(ast.idMap.get(inner)) && !lookedUp.has(inner) && RNode.findEnclosing(inner, ast.idMap, RFunctionDefinition.is) === of && ControlDependency.minus(graph.getVertex(inner)?.cds ?? [], graph.getVertex(of)?.cds ?? []).length === 0
		&& !masked(inner) && (!scoped.has(inner) || data.has(inner)) && !inFormula(inner);
	const facts: CellFacts[] = cells.map((cell, i) => ({ cell, effects: raw[i].effects.sort((a, b) => before(a.at, b.at) || (a.inner === undefined || b.inner === undefined ? 0 : before(a.inner, b.inner))).map(e => e.effect), needs: [], lacks: [] }));
	/* the options of knitr some cell sets */
	const settable: Session = new Map(Object.values(KnitOptions).filter(([option]) => facts.some(o => provides(o, option))).map(([option]) => [sessionKey(option), AnyValue]));
	/* the names the notebook spells other than as a read (a string, a field, an argument name), which code flowR does not follow may bind (`.GlobalEnv$v <- 1`) */
	let spelled: ReadonlySet<string> | undefined;
	const spells = (name: string) => (spelled ??= new Set(ast.idMap.values().flatMap(n => RString.is(n) ? [n.content.str] : RAccess.isNamed(n) ? [n.access[0].value?.lexeme ?? '']
		: RArgument.isNamed(n) ? [String(Identifier.getName(n.name.content))] : []))).has(name);
	/* a value no cell, package, or R binds, which flowR resolves to nothing, fails to read where the cell reads it in its own environment, always */
	const failsToRead = (id: NodeId, name: string) => deps.libraries.length === 0 && unseenSources.size === 0 && !scoped.has(id) && graph.getVertex(id)?.cds === undefined
		&& Dataflow.targetsOf(graph, id, EdgeType.Reads).length === 0 && !spells(name);
	const packageOf = (name: string, pkg?: string) => ctx.functionInfo(pkg === undefined ? name : Identifier.from([name, pkg]))?.package;
	/* whether the effects done before `id` leave any of the symbols bound (`d <- data.frame(a = 1)` binds `d$a`, but drops `d$b`) */
	const holdsBefore = (effects: readonly { at: NodeId, effect: CellEffect }[], symbols: readonly CellSymbol[], id: NodeId) => effects.filter(e => endsBefore(e.at, id))
		.reduce((held, { effect: e }) => {
			if('binds' in e && symbols.some(s => binds(e.binds, s))) {
				held.add(sessionKey(e.binds));
			} else if('removes' in e) {
				held.delete(sessionKey(e.removes));
			}
			return held;
		}, new Set<string>()).size > 0;
	for(const [i, f] of facts.entries()) {
		const needs = f.needs as CellNeed[];
		const lacks = f.lacks as CellNeed[];
		/* the first read of a name stands for all later ones of the cell, a read that needs a function or a value for those that take either */
		const same = (a: CellRead, b: CellRead) => a.resource === b.resource && a.name === b.name && a.soft === b.soft && a.of === b.of && a.column === b.column && a.data === b.data;
		/* a column the data mask of a package's function reads (`filter(mtcars, mpg > 20)` of dplyr) needs that package where R has a function of that name too (`stats::filter`), which evaluates it as is */ /* a read that may not run (`if (cond) print(x)`, in a loop) need not be satisfied for the cell to run: R may skip it */
		const reads = raw[i].reads.map(u => u.soft !== true && (mayBeSkipped(u.id) || mayBeSkipped(u.inner)) ? { ...u, soft: true } as const : u).flatMap(u => {
			if(u.resource === CellResource.Variable && !u.call && madeBefore(u.id, u.name)) {
				return [];
			}
			if(u.resource !== CellResource.Variable || u.call || !inData(u.id, u.name)) {
				return [u];
			}
			const pkg = maskingPackage(u.id);
			return pkg === undefined ? [] : [{ ...u, ...resource(CellResource.Package, pkg), or: [variable(u.name, SymbolKind.Any)] }];
		});
		for(const use of reads.filter((u, at, all) => all.findIndex(o => same(o, u) && o.kind === u.kind) === at && (u.kind !== SymbolKind.Any || !all.some(o => same(o, u) && o.kind !== SymbolKind.Any)))) {
			const symbol = { resource: use.resource, name: use.name, kind: use.kind };
			const anyOf = [symbol, ...use.or ?? []];
			const where = { name: use.name, resource: use.resource, id: use.id, ...placeOf(use.id), ...use.range === undefined ? {} : { range: use.range }, ...use.of === undefined ? {} : { of: use.of }, ...use.absent ? { absent: true } as const : {}, ...use.unless === undefined ? {} : { unless: use.unless } };
			/* a cell that sets the state it reads (draws on the plot it opens) or binds what a function it calls reads before the call needs no other cell for it */
			/* a call that sets state reads its arguments first (`options(digits = getOption("digits") - 1)`) */
			/* as does a cell attaching the package a value may come from before reading it (`require(dplyr); starwars`) */
			const setBefore = raw[i].effects.some(e => 'binds' in e.effect && anyOf.some(s => (s.resource !== CellResource.Variable || use.deferred) && binds((e.effect as { binds: CellSymbol }).binds, s)) && (use.deferred ? before(e.at, use.id) < 0 : endsBefore(e.at, use.id)
				/* within the call, what the function does before (`pdf(NULL); plot(1)`), but not what it binds as it runs (`y <<- y + 1`) for what it reads */
				|| e.at === use.id && e.inner !== undefined && use.inner !== undefined && endsBefore(e.inner, use.inner)))
				|| raw[i].effects.some(e => bindsAnyOf(e.effect, symbol) && endsBefore(e.at, use.id));
			if(setBefore) {
				continue;
			}
			/* a name read through an environment of no global parent is only one a cell puts into it */
			const frame = use.resource === CellResource.Variable && use.data !== undefined ? rootFrame(ast.idMap.get(use.data)) : undefined;
			const isolatedBy = isolation(frame);
			if(frame !== undefined && isolatedBy !== undefined && !(isolatedBy === EnvParent.Base && providedByR(use.name, use.kind))) {
				/* also a column the environment comes with (`as.environment(list(y = 1))`) */
				const changed = columnRead(use);
				const own = changed.length > 0 ? changed : [column(frame, use.name)];
				if(use.soft !== true && !raw[i].effects.some(e => 'binds' in e.effect && own.some(s => binds((e.effect as { binds: CellSymbol }).binds, s)) && endsBefore(e.at, use.id))) {
					needs.push({ ...where, anyOf: own, providers: facts.flatMap((o, j) => j !== i && own.some(s => provides(o, s)) ? [j] : []) });
					made.add(where.id);
				}
				continue;
			}
			/* a cell that removes a variable before it reads it (`rm(list = ls()); a + 1`) lacks it whatever ran before */
			/* only what a cell binds is in the global environment that `rm` clears, R's own functions are not */
			const removedBefore = use.resource === CellResource.Variable && facts.some(o => provides(o, symbol)) && raw[i].effects.some(e => endsBefore(e.at, use.id)
				&& ('removes' in e.effect && e.effect.removes.name === use.name || 'clears' in e.effect && clearsName(e.effect, use.name)));
			if(removedBefore) {
				/* no symbol of any session satisfies it, and what only asks for it (`exists("x")`) gets the same whatever ran before */
				if(use.soft !== true) {
					needs.push({ ...where, anyOf: [], providers: [] });
				}
				continue;
			}
			/* state the cell starts afresh with comes from no other cell, a draw without a plot of its own fails, unless a cell has knitr keep it */
			if(use.resource === CellResource.State && startsAfresh(f.cell.runner, use.name, settable)) {
				if(use.name === PlotState.name && use.soft !== true) {
					needs.push({ ...where, anyOf: [symbol], providers: [] });
				}
				continue;
			}
			const providers = use.column ? [] : facts.flatMap((o, j) => j !== i && anyOf.some(s => provides(o, s)) ? [j] : []);
			/* a name the data has is its column even where a variable of that name exists */
			const asColumn = use.resource !== CellResource.Variable || use.call || use.soft || use.deferred && use.data === undefined ? [] : columnRead(use);
			const columnProviders = facts.flatMap((o, j) => j !== i && asColumn.some(s => provides(o, s)) ? [j] : []);
			/* what R provides itself (base functions, data sets) runs without any cell, a cell redefining it only changes what it reads */
			const byR = use.resource === CellResource.Variable && !use.column && providedByR(use.name, use.kind);
			/* a column the cell adds itself before it reads it (`d <- data.frame(n = 1); ggplot(d, aes(fill = n))`) needs no other cell, whatever cell binds a variable of the name */
			if(holdsBefore(raw[i].effects, asColumn, use.id)) {
				continue;
			}
			const exporting = use.resource === CellResource.Variable ? [...attachedAnywhere].filter(l => packageOf(use.name, l) !== undefined) : [];
			if(providers.length > 0) {
				/* a package a cell attaches may export the name as well (`n` of `dplyr`, read before `n <- 10`, `mutate()` before a cell defines it) */
				const libs = exporting.map(l => resource(CellResource.Package, l));
				if(libs.some(l => provides(f, l))) {
					continue;
				}
				const libProviders = facts.flatMap((o, j) => j !== i && libs.some(l => provides(o, l)) ? [j] : []);
				/* a column of data no cell binds (`ggplot(mpg, aes(displ, hwy))`) is there whatever ran before */
				const unknownColumn = asColumn.length === 0 && mayBeColumn(use);
				needs.push({ ...where, anyOf: [...anyOf, ...asColumn, ...libs], providers: uniqueArray([...providers, ...columnProviders, ...libProviders]).sort((a, b) => a - b), soft: use.soft ?? (byR || unknownColumn ? true : undefined), changes: use.changes });
				continue;
			}
			if(use.resource !== CellResource.Variable) {
				continue;
			}
			/* a value no cell binds may be a column a cell adds (`lm(c ~ x, data = d)` after `d$c <- 1`) */
			if(columnProviders.length > 0) {
				/* where the data lacks the column, the mask finds what R provides under the name (`where(is.numeric)`) */
				needs.push({ ...where, anyOf: asColumn, providers: columnProviders, ...providedByR(use.name, SymbolKind.Any) ? { soft: true } : {} });
				/* data made by a call naming its columns (`data.frame(a = 1)`) has no other, nor has an environment but what a cell puts into it */
				const data = dataRead(use);
				if(!byR && (madeColumns(data) !== undefined || environments.has(rootFrame(data) ?? ''))) {
					made.add(where.id);
				}
				continue;
			}
			if(use.column) {
				continue;
			}
			const base = byR ? 'base' : packageOf(use.name);
			const node = ast.idMap.get(use.id);
			const named = RFunctionCall.isNamed(node) && Identifier.getName(node.functionName.content) === use.name;
			/* a named call no cell defines and no package attached exports may call what code a cell sources defines, which binds just that */
			const unseen = base === undefined && named && exporting.length === 0;
			/* what no cell binds by name, a cell binding any name may bind */
			const anyProviders = base === undefined ? facts.flatMap((o, j) => j !== i && o.effects.some(e => bindsAnyOf(e, symbol)) ? [j] : []) : [];
			if(anyProviders.length > 0) {
				needs.push({ ...where, anyOf: [symbol], providers: anyProviders });
				continue;
			}
			/* what only the cell binds, after it reads it, and R does not provide, the cell lacks whenever it runs, unless it may be a column */
			const own = raw[i].effects.filter(e => 'binds' in e.effect && binds(e.effect.binds, symbol));
			if(use.soft !== true && !byR && !mayBeColumn(use) && own.some(e => graph.getVertex(e.at)?.cds === undefined) && !own.some(e => where.range !== undefined && doneBefore(e.effect.range, where.range))) {
				lacks.push({ ...where, anyOf: [symbol], providers: [] });
				continue;
			}
			/* a value no cell binds fails to read, unless a cell before keeps knitr from running the cell at all, but a function body or a formula (`lm(y ~ x, data = d)`) may read it from elsewhere */
			const unbound = !use.call && use.soft !== true && use.deferred !== true && base === undefined && !inFormula(use.id) && !mayBeColumn(use);
			const skippers = unbound ? facts.flatMap((o, j) => j !== i && (provides(o, ChunkOptions.eval[0]) || provides(o, KnitExitState)) ? [j] : []) : [];
			if(skippers.length > 0) {
				needs.push({ ...where, anyOf: [ChunkOptions.eval[0], KnitExitState], providers: skippers });
				continue;
			}
			/* a named call no package flowR knows exports may come from any attached package, as flowR may know a package only in part (`make.lp` of `lpSolveAPI`, `glimpse` that `tibble` re-exports), and so may such a value as lazy data (`un_votes` of `unvotes`) */
			const lazy = unbound && !masked(use.id);
			const candidates = exporting.length > 0 || base !== undefined || !named && !lazy ? exporting : [...attachedAnywhere];
			const libs = !use.call && !lazy || base !== undefined && !attachedAnywhere.has(String(base)) ? [] : candidates.map(l => resource(CellResource.Package, l));
			if(libs.some(l => provides(f, l)) || unseen && unseenSources.has(i)) {
				continue;
			}
			const sourcing = unseen ? [...unseenSources].filter(j => j !== i) : [];
			sourcing.forEach(j => (facts[j].effects as CellEffect[]).push({ binds: symbol }));
			const libProviders = facts.flatMap((o, j) => j !== i && (libs.some(l => provides(o, l)) || sourcing.includes(j)) ? [j] : []);
			if(libProviders.length > 0) {
				needs.push({ ...where, resource: CellResource.Package, anyOf: sourcing.length > 0 ? [...libs, symbol] : libs, providers: libProviders, ...use.soft ? { soft: true } : {} });
			} else if((lazy || unseen && use.soft !== true && use.deferred !== true && !masked(use.id)) && !provides(f, symbol) && failsToRead(use.id, use.name)) {
				/* as does a call of a function no cell, package, or R defines (`g()`), where no cell attaches a package or sources code flowR does not see */
				lacks.push({ ...where, anyOf: [symbol], providers: [] });
			} else if(base === undefined && avoidable(use)) {
				needs.push({ ...where, anyOf: [symbol], providers: [] });
			}
		}
		/* what a cell knitr may not run reads it may not need, only what its options read knitr always evaluates */
		if(f.cell.maybe) {
			needs.forEach((n, k) => needs[k] = optionReads.has(n.id) ? n : { ...n, soft: true });
		}
		(f as { bans?: readonly CellNeed[] }).bans = needs.filter(n => n.absent);
		(f as { needs: readonly CellNeed[] }).needs = needs.filter(n => !n.absent);
	}
	/* a column counts as added only if the data had none of that name before, and an object state as needed only if no other call put the object in it, which the order of the notebook shows: there, it is there whenever read */
	const isColumn = (n: CellNeed) => !made.has(n.id) && n.anyOf.length > 0 && n.anyOf.every(s => s.resource === CellResource.Column || s.resource === CellResource.ObjectState);
	for(let missing = checkOrder(facts, facts.keys().toArray()).flatMap(f => f.missing.filter(isColumn)); missing.length > 0; missing = checkOrder(facts, facts.keys().toArray()).flatMap(f => f.missing.filter(isColumn))) {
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
	/* whether the value is an element, and which one of the value bound */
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
	/* `d$c <- v` is a replacement of the access, `d <- v` an assignment, and `d %<>% f()` an assigning call binding what its right side gives */
	const origin = (n: RNode<ParentInformation>) => DfgVertex.hasOrigin(graph.getVertex(n.info.id), BuiltInProcName.Assignment) || DfgVertex.hasOrigin(graph.getVertex(n.info.id), BuiltInProcName.Replacement);
	const found = ast.idMap.get(RNode.findEnclosing(def, ast.idMap, origin) ?? '');
	const target = RFunctionCall.is(found) ? undefined : found;
	const assignment = RAccess.is(target) ? RNode.directParent(target, ast.idMap) : target;
	if(target !== undefined && (!RBinaryOp.is(assignment) || !RAccess.is(target) && !RNode.collectAllIds(assignment.lhs).has(def))) {
		return { ops: [], keeps };
	}
	/* `names(d) <- c("a", "b")` names all columns anew, `names(d)[2] <- "b"` one of them */
	if(found !== undefined && Namers.some(n => RFunctionCall.isNamed(found, n))) {
		const outer = RNode.directParent(found, ast.idMap);
		const indexed = RAccess.is(outer) && outer.accessed === found;
		const assigned = indexed ? RNode.directParent(outer, ast.idMap) : outer;
		const names = RBinaryOp.is(assigned) && assigned.lhs === (indexed ? outer : found) ? stringsOf(assigned.rhs) : [];
		return { ops: names.length === 0 ? [{ any: true }] : indexed ? names.map(add => ({ add })) : [{ keep: names }], keeps: true };
	}
	const piped = RFunctionCall.is(found) ? found.arguments[1] : undefined;
	const value = !RBinaryOp.is(assignment) ? valueOf(piped === EmptyArgument ? undefined : piped) : assignment.rhs === target ? assignment.lhs : assignment.rhs;
	const within = (node: RNode<ParentInformation> | undefined) => [...RNode.collectAllIds(node)].map(id => ast.idMap.get(id));
	const frame = NodeId.recoverName(def, ast.idMap);
	/* the column `d$c` or `d[["c"]]` names */
	const columnOf = (node: RNode<ParentInformation> | undefined) => {
		const last = RAccess.is(node) && RSymbol.is(node.accessed) && node.accessed.lexeme === frame ? node.access[node.access.length - 1] : undefined;
		const at = valueOf(last === EmptyArgument ? undefined : last);
		return RSymbol.is(at) && RAccess.isNamed(node) ? at.lexeme : RString.is(at) ? at.content.str : undefined;
	};
	const reads = (node: RNode<ParentInformation> | undefined, name: string | undefined) => within(node).some(n => RSymbol.is(n) && n.lexeme === name || columnOf(n) === name);
	if(RAccess.is(target)) {
		const name = columnOf(target);
		/* `d$c <- NULL` drops the column */
		/* a column flowR cannot name (`d[[nm]] <- 1`) may be any */
		return { ops: name === undefined ? [{ any: true }] : reads(value, name) ? [] : [isRNull(value) ? { drop: name } : { add: name }], keeps: true };
	}
	/* the named arguments of the calls adding columns along the pipe that gives the value, but not one reading the column it sets (`mutate(d, c = c + 1)`) */
	const adds = (node: RNode<ParentInformation> | undefined, piped = false): ColumnOp[] => {
		if(node !== undefined && DfgVertex.hasOrigin(graph.getVertex(node.info.id), BuiltInProcName.Pipe)) {
			return (RBinaryOp.is(node) || RPipe.is(node) ? [node.lhs, node.rhs] : RFunctionCall.is(node) ? node.arguments.map(a => valueOf(a === EmptyArgument ? undefined : a)) : []).flatMap((n, i) => adds(n, i > 0));
		}
		/* `d[, c("a", "b")]` keeps the columns it names */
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
		const before = adds(valueOf(data === EmptyArgument ? undefined : data));
		const named = (a: RArgument<ParentInformation>) => a.name === undefined ? undefined : String(Identifier.getName(a.name.content));
		const is = (...candidates: readonly Identifier[]) => fn !== undefined && candidates.some(c => Identifier.matches(fn, c));
		/* `select(d, a, b)` and `subset(d, select = c(a, b))` keep only the columns they name, `select(d, -a)` drops them, and `rename(d, b = a)` drops `a` for `b` */
		if(is(Identifier.make('select', PkgName.Dplyr))) {
			return [...before, ...selection(args.filter(a => a.name === undefined).map(a => a.value))];
		}
		if(is(Identifier.make('subset', PkgName.Base))) {
			const select = args.find(a => named(a) === 'select');
			return [...before, ...select === undefined ? [] : selection([select.value])];
		}
		/* `cbind(d, b = 1)` adds the columns it names, and what it or `merge(d, e)` binds on any other */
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
		/* `within(d, c <- 1)` adds the variables its expression assigns */
		if(is(Identifier.make('within', PkgName.Base))) {
			return [...before, ...args.flatMap(a => within(a.value).flatMap(n => RBinaryOp.is(n) && DfgVertex.hasOrigin(graph.getVertex(n.info.id), BuiltInProcName.Assignment) && RSymbol.is(n.lhs) && !reads(n.rhs, n.lhs.lexeme) ? [{ add: n.lhs.lexeme }] : []))];
		}
		/* by name, as a frame is rarely given to another function of the name (`stats::filter`) */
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
	/* the columns of the one data set that a name no cell binds is (`d <- as_tibble(mtcars)`), unless the table of data sets left some out */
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
			const first = node.arguments[0];
			return node.arguments.length === 1 && first !== EmptyArgument ? dataset(valueOf(first)) : undefined;
		}
		if(!RSymbol.is(node) || Dataflow.origin(graph, node.info.id)?.some(o => DfgVertex.isVariableDefinition(graph.getVertex(o.id))) === true) {
			/* or the columns a call making the frame names (`data.frame(a = 1)`) */
			return frameColumns(node, fn);
		}
		const shapes = ['datasets', ...attached].flatMap(p => datasetShape(Identifier.getName(node.content), p as BrandedNamespace) ?? []);
		return shapes.length === 1 && shapes[0].columns.length < MaxDatasetColumns ? shapes[0].columns : undefined;
	};
	const columns = dataset(value);
	/* `d %<>% select(a)` gives the frame to the call as its first argument */
	return columns === undefined ? { ops: adds(value, piped !== undefined), keeps: keeps || within(value).some(n => RSymbol.is(n) && n.lexeme === frame) } : { ops: [{ keep: columns }], keeps: false };
}

/** the name of the element an access takes (`run` of `ff$run` and `ff[["run"]]`), if it names one */
function elementName(node: RNode<ParentInformation> | undefined): string | undefined {
	const at = RAccess.is(node) && node.access.length === 1 && node.access[0] !== EmptyArgument ? valueOf(node.access[0]) : undefined;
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
	const list = valueOf(node.arguments[0] === EmptyArgument ? undefined : node.arguments[0]);
	const given = node.arguments.slice(1).filter(a => a !== EmptyArgument && (a.name === undefined || Identifier.getName(a.name.content) === 'envir'));
	return RFunctionCall.isNamed(list, Identifier.make('list')) && given.length === 0 ? list : undefined;
}

/** the variable the data comes from, along its first arguments (`d |> filter(a > 1)`, `subset(d, a > 1)`) */
function rootData(node: RNode<ParentInformation> | undefined): RSymbol<ParentInformation> | undefined {
	if(RSymbol.is(node)) {
		return node;
	}
	const first = RFunctionCall.is(node) ? node.arguments[0] : RBinaryOp.is(node) || RPipe.is(node) ? node.lhs : undefined;
	return first === undefined || first === EmptyArgument ? undefined : rootData(valueOf(first));
}
const rootFrame = (node: RNode<ParentInformation> | undefined) => rootData(node)?.lexeme;

/** the columns all of the given have, unknown if any is */
function meetColumns(all: readonly (readonly string[] | undefined)[]): readonly string[] | undefined {
	return all.length === 0 || all.includes(undefined) ? undefined : (all as (readonly string[])[]).reduce((a, b) => a.filter(c => b.includes(c)));
}

/** what a selection of columns (`a, b`, `c(a, b)`, `-a`) does: keep the columns it names or drop those it negates */
function selection(exprs: readonly (RNode<ParentInformation> | undefined)[]): ColumnOp[] {
	const symbols = (node: RNode<ParentInformation> | undefined): string[] | undefined => {
		const args = RFunctionCall.isNamed(node, Identifier.make('c')) ? node.arguments.map(a => valueOf(a === EmptyArgument ? undefined : a)) : [node];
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
	const value = valueOf(node === EmptyArgument ? undefined : node);
	if(RString.is(value)) {
		return [value.content.str];
	}
	const args = RFunctionCall.isNamed(value, Identifier.make('c')) ? value.arguments.map(a => valueOf(a === EmptyArgument ? undefined : a)) : [];
	return args.length > 0 && args.every(RString.is) ? args.map(a => a.content.str) : [];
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
		}
		return DfgVertex.isVariableDefinition(graph.getVertex(from)) ? [NodeId.recoverName(from, ast.idMap) ?? ''] : RSymbol.is(node) ? datasetShape(Identifier.getName(node.content))?.columns ?? [] : [];
	}).filter(n => n !== '').toArray() ?? [];
}

/** Whether the definition happens whenever the code around it runs (that is under the conditions `within`): what `load` binds depends only on the load itself, and the body of a loop that `runsOnce` runs as well. */
const unconditional = (graph: DataflowGraph, id: NodeId, runsOnce: (loop: NodeId) => boolean, within: readonly ControlDependency[] = []) => graph.getVertex(id)?.cds?.every(cd => DfgVertex.hasOrigin(graph.getVertex(cd.id), BuiltInProcName.Load) || within.some(w => w.id === cd.id && w.when === cd.when) || cd.when === true && runsOnce(cd.id)) ?? true;

/** Whether `id` is a name `rm` is given, which it does not read. */
const removesNamed = (graph: DataflowGraph, id: NodeId) => graph.edgesTo(id).entries().some(([from, e]) => DfEdge.includesType(e, EdgeType.NonStandardEvaluation) && DfgVertex.hasOrigin(graph.getVertex(from), BuiltInProcName.Rm));

/** Whether the definition is an assignment or what one assigns, which flowR knows as a definition of its own. */
function isAssigned(graph: DataflowGraph, id: NodeId): boolean {
	return DfgVertex.isVariableDefinition(graph.getVertex(id)) || graph.ingoingEdges(id)?.entries().some(([from, e]) => DfEdge.includesType(e, EdgeType.DefinedBy) && DfgVertex.isVariableDefinition(graph.getVertex(from))) === true;
}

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

/** Whether the call works in the global environment, as its `envir` names it (`rm(x, envir = globalenv())`), `undefined` if it names none. */
function inGlobalEnvironment(vertex: DataflowGraphVertexInfo | undefined, ast: NormalizedAst): boolean | undefined {
	const envir = DfgVertex.isFunctionCall(vertex) ? vertex.args.find(a => a !== EmptyArgument && a.name === 'envir') : undefined;
	const value = envir === undefined || envir === EmptyArgument ? undefined : valueOf(ast.idMap.get(envir.nodeId));
	return value === undefined ? undefined : namesGlobal(value);
}

const GlobalFrameCalls: ReadonlySet<BrandedIdentifier> = new Set<BrandedIdentifier>(['globalenv', 'environment', 'topenv', 'parent.frame']);
/** Whether code at the top level names the global environment by `node`: `globalenv()`, `environment()`, `topenv()`, `parent.frame()`, `.GlobalEnv`, or its position `1` (`assign("x", 1, pos = 1)`). */
function namesGlobal(node: RNode<ParentInformation>): boolean {
	return RFunctionCall.isNamed(node, GlobalFrameCalls) && node.arguments.length === 0
		|| RSymbol.is(node) && node.content === Identifier.make('.GlobalEnv') || RNumber.is(node) && node.content.num === 1;
}

/** Whether the call works in the environment its `envir` names (`rm(x, envir = e)`), other than the global one. */
const inOtherEnvironment = (vertex: DataflowGraphVertexInfo | undefined, ast: NormalizedAst) => inGlobalEnvironment(vertex, ast) === false;

/** the value of an argument, or the node itself if it is none */
const valueOf = (node: RNode<ParentInformation> | undefined) => RArgument.isWithValue(node) ? node.value : node;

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
		/* the default of a parameter the call gives an argument for is never evaluated */
		const defaulted = (id: NodeId) => graph.getVertex(id)?.cds?.some(cd => cd.byPromise === true && Dataflow.targetsOf(graph, cd.id, EdgeType.DefinedByOnCall).some(t => given.has(t))) === true;
		/* the hook a call registers (`on.exit(print(x))`) runs when the function registering it ends, within it */
		const hooks = DfgVertex.hasOrigin(caller, BuiltInProcName.RegisterHook) ? [...given].filter(a => DfgVertex.isFunctionDefinition(graph.getVertex(a))) : [];
		for(const [target, of] of [...targetsOf(at, from), ...hooks.map(h => [h, from] as const)]) {
			const fn = graph.getVertex(target);
			if(seen.has(`${target} ${of}`) || !DfgVertex.isFunctionDefinition(fn)) {
				continue;
			}
			seen.add(`${target} ${of}`);
			runs.push([target, of]);
			const scope = graph.idMap === undefined || graph.idMap.has(target) ? target : RNode.findEnclosing(at, graph.idMap, RFunctionDefinition.is) ?? target;
			/* what the function defines, in the functions it defines as well (`inner <- function() v <<- 1`) */
			/* and what the files it sources define (`source("a.R", local = TRUE)`) */
			const inside = (id: NodeId) => fn.subflow.graph.has(id) || graph.idMap !== undefined && RNode.findEnclosing(id, graph.idMap, n => n.info.id === scope) !== undefined;
			for(const id of fn.subflow.graph) {
				const vertex = graph.getVertex(id);
				const resolved = definedBy(graph, id);
				if(!defaulted(id) && (DfgVertex.isUse(vertex) && !removesNamed(graph, id) && !RArgument.is(graph.idMap?.get(id)) || DfgVertex.isFunctionCall(vertex) && Identifier.getNamespace(vertex.name) === undefined) && (resolved.length === 0 || resolved.some(o => (!inside(o.id) || !boundBefore(graph, o.id, id)) && !scoped.has(o.id)))) {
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
	return !Dataflow.definedBySuperAssignment(graph, def) || assignment !== undefined && at !== undefined && (assignment[2] < at[0] || assignment[2] === at[0] && assignment[3] < at[1]);
}

/** The key of what the session binds that satisfies `need`, if it binds any: the name itself, or for a variable whatever binds any name (`load`). */
const bindingOf = (session: Session, need: Pick<CellNeed, 'anyOf'>) => need.anyOf.flatMap(want => lookups(want).flatMap(r => [
	sessionKey({ resource: r, name: want.name }), ...want.resource === CellResource.Variable ? [sessionKey({ resource: r, name: AnyName })] : []
]).filter(key => session.has(key) && matches(want.kind, session.get(key)?.kind ?? SymbolKind.Any)))[0];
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
			session.set(sessionKey(e.binds), { kind: e.binds.kind, fns: [...kept, ...(alias === undefined ? e.fns?.filter(live) : alias.fns) ?? []] });
			by.set(sessionKey(e.binds), at);
		} else if('bindsAny' in e) {
			session.set(sessionKey({ resource: e.bindsAny, name: AnyName }), AnyValue);
			by.set(sessionKey({ resource: e.bindsAny, name: AnyName }), at);
		} else if(facts.cell.maybe) {
			/* what a cell knitr may not run removes may stay */
			continue;
		} else if('removes' in e) {
			session.delete(sessionKey(e.removes));
		} else {
			/* `rm(list = ls())` clears the global environment, but leaves attached names, packages, state, and files alone */
			for(const key of session.keys().filter(k => k.startsWith(`${CellResource.Variable} `) && clearsName(e, k.slice(CellResource.Variable.length + 1))).toArray()) {
				session.delete(key);
			}
		}
	}
	/* knitr reads its options as a chunk starts and ends, so the chunk setting one keeps nothing yet */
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

/** Every order in which the cells run without missing anything, each running as many cells as it can, cells earlier in the notebook first. An order that ends before all cells ran left the others unable to run (e.g., after an `rm`). With `withLacks`, a cell that lacks what no order provides (see {@link CellFacts#lacks}) does not run either, so that every order listed runs without an error; without, the orders are those that run as far as the order of the cells is concerned, as a reordering asks. */
export function* workingOrders(facts: readonly CellFacts[], withLacks = false): Generator<CellIndex[]> {
	const order: CellIndex[] = [];
	function* extend(session: Session): Generator<CellIndex[]> {
		let extended = false;
		for(const [i, f] of facts.entries()) {
			if(!order.includes(i) && missingIn(session, f, withLacks).every(n => n.soft)) {
				extended = true;
				const next = new Map(session);
				run(next, f);
				order.push(i);
				yield* extend(next);
				order.pop();
			}
		}
		if(!extended) {
			yield [...order];
		}
	}
	yield* extend(new Map());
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

/** The first order in which every cell runs, preferring the order of the notebook, if one of the first `tries` orders is one. */
export function firstWorkingOrder(facts: readonly CellFacts[], tries = 256): CellIndex[] | undefined {
	return workingOrders(facts).take(tries).find(o => o.length === facts.length);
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
	/* the lines that move as one: a cell, and with `withText` the text above it, but never the text above the first cell */
	const blocks = movable.map((c, k) => ({ from: withText && k > 0 ? end(movable[k - 1]) + 1 : facts[c].cell.head as number, to: end(c) }));
	/* without the text of the cells (code given as text has none) there is nothing to move */
	if(rows.length < blocks[blocks.length - 1].to) {
		return undefined;
	}
	const blockOf = (line: Line) => blocks.findIndex(b => line >= b.from && line <= b.to);
	for(const order of workingOrders(facts).take(tries).filter(o => o.length === facts.length)) {
		const wanted = order.flatMap(i => movable.includes(i) ? [movable.indexOf(i)] : []);
		/* lays the blocks out in the wanted order, the lines between them staying, and keeps where each cell lands */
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
			/* the blank lines that part a moved text from the cell before it are not needed in the first place */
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
	/* for each run, what the cell lacked, and the run whose binding each of its needs used */
	const session: Session = new Map();
	const by = new Map<string, number>();
	const replayed = runs.map((c, at) => {
		/* the session also lacks what only the cell itself binds, after it reads it */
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
			/* a provider ran again since, or the one it used changed or is stale itself */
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
		/* a soft read as well: what `exists("x")` or an option gives decides what the cell computes */
		const below = facts[i].needs.find(n => (usedCell(k, n) ?? -1) > i);
		/* a cell building on its own result that ran more than once since the run that bound what it builds on, its own first run counting */
		const again = facts[i].needs.filter(n => buildsOnItself(facts[i], n)).find(n => runs.slice(Math.max(0, replayed[k].used.get(n) ?? 0), k + 1).filter(c => c === i).length > 1);
		/* the facts are those of the code as it is now, so they say nothing about the run of a cell edited since */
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
