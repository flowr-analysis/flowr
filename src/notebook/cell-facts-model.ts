import type { NodeId } from '../r-bridge/lang-4.x/ast/model/processing/node-id';
import type { BrandedIdentifier } from '../dataflow/environments/identifier';
import type { DependencyInfo } from '../queries/catalog/dependencies-query/dependencies-query-format';
import type { CellRunner } from '../project/plugins/file-plugins/files/cell-runner';
import type { SourceRange, Line  } from '../util/range';
import { BaseDatasets, BaseValues, baseRExportOwner } from '../util/r-base-packages';
import type { RValueTypes } from '../dataflow/environments/guard-facts';
import { datasetShape } from '../util/r-datasets';
import { EvalAfter } from './notebook-cells';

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
	/** a column that may be there, as a call that adds the columns its arguments name adds one only if they exist (see {@link column}) */
	readonly maybe?:   true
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
export interface EffectPlace {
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

export const variable = (name: string, kind: SymbolKind): CellSymbol => ({ resource: CellResource.Variable, name, kind });

export const resource = (resource: CellResource, name: string): CellSymbol => ({ resource, name, kind: SymbolKind.Any });

/** a column of the data `frame`, named without the backticks a read may quote the name in, as for a name with a blank */
export const column = (frame: string, name: string, maybe?: true): CellSymbol => ({
	...resource(CellResource.Column, `${frame}$${name.replace(/^`(.*)`$/s, '$1')}`),
	...maybe === undefined ? {} : { maybe }
});

export const clearsName = (e: { readonly except?: readonly BrandedIdentifier[], readonly hidden?: true }, name: string) => {
	return !e.except?.includes(name) && (e.hidden === true || !name.startsWith('.'));
};

/** How {@link cellFacts} reads what it cannot see. */
export interface CellFactsOptions {
	/** whether a cell evaluating code flowR cannot see may bind any name, `notebook.evalBindsAny` of the configuration if omitted, else off */
	readonly evalBindsAny?: boolean
}

export const matches = (want: SymbolKind, have: SymbolKind) => want === SymbolKind.Any || have === SymbolKind.Any || want === have;

/** whether a value of the types `have` is one `want` takes, either of them any if not known */
export const fits = (want: RValueTypes | undefined, have: RValueTypes | undefined) => want === undefined || have === undefined || (want & have) !== 0;

/** whether the value a binding holds is one the read takes, as what a call takes of a value without a class may be less */
export const takes = (want: Pick<CellSymbol, 'types' | 'plain'>, have: Pick<CellSymbol, 'types' | 'plain'> | undefined) => fits(want.types, have?.types)
	&& (have?.plain !== true || typeof want.plain !== 'number' || fits(want.plain, have.types));

/** a variable is found in the global environment and beside it, where `attach` puts it */
export const lookups = (want: CellSymbol): readonly CellResource[] => {
	return want.resource === CellResource.Variable ? [CellResource.Variable, CellResource.Attached] : [want.resource];
};

export const binds = (have: CellSymbol, want: CellSymbol) => lookups(want).includes(have.resource)
	&& have.name === want.name
	&& have.maybe === want.maybe
	&& matches(want.kind, have.kind)
	&& takes(want, have);

export const bindsSymbol = (e: CellEffect, want: CellSymbol) => 'binds' in e && binds(e.binds, want);

export const provides = (facts: CellFacts, want: CellSymbol) => facts.effects.some(e => bindsSymbol(e, want));

export const bindsAnyOf = (e: CellEffect, want: CellSymbol) => 'bindsAny' in e && lookups(want).includes(e.bindsAny);

/** What the dependencies query found that the cells depend on: the packages they attach, the files they read, and the scripts they source. */
export interface CellDependencies {
	readonly libraries: readonly DependencyInfo[]
	readonly reads:     readonly DependencyInfo[]
	readonly sources?:  readonly DependencyInfo[]
	/** the files the calls write, by the path they name if known */
	readonly writes?:   readonly DependencyInfo[]
}

/**
 * Whether R provides the name itself in the way it is read: a call finds the functions of the base packages, any other read
 * the data sets R ships, or a function of the base packages, which many calls take as any value (`glimpse(df)`, `c(q, 1)`).
 */
export const providedByR = (name: string, kind: SymbolKind) => kind !== SymbolKind.Value && baseRExportOwner(name) !== undefined
	|| kind !== SymbolKind.Function && (BaseValues.has(name) || BaseDatasets.has(name) || datasetShape(name) !== undefined);
