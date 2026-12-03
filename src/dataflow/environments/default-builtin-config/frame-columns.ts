import { Identifier, PkgName } from '../identifier';
import { ModelFits } from './shared-configs';

/**
 * What a call does with the columns of a data frame, as far as the analysis of notebooks follows columns from cell to cell.
 * A call may play several roles (`select` takes its data apart and selects).
 */
export enum FrameColumnRole {
	/**
	 * Takes apart the data it is given first, which R stops on for a function.
	 * @example `subset(d, a > 0)`, `select(d, a)`, `with(d, a + b)`
	 */
	TakesData = 'takes-data',
	/**
	 * Adds a column for each of its named arguments to the data it is given.
	 * @example `mutate(d, c = a + 1)`, `transform(d, c = 1)`
	 */
	AddsNamed = 'adds-named',
	/**
	 * Gives rows of the frame it is given with all of its columns.
	 * @example `filter(d, a > 1)`, `head(d)`, `na.omit(d)`
	 */
	KeepsColumns = 'keeps-columns',
	/**
	 * Makes a data frame of its named arguments, see {@link FrameMakerOptions} for those that are no columns.
	 * @example `data.frame(x = 1, y = 2)`, `tibble(x = 1)`
	 */
	MakesFrame = 'makes-frame',
	/**
	 * Binds other data to the columns of the frame it is given, which may bring any column.
	 * @example `merge(d, e)`, `left_join(d, e)`
	 */
	Joins = 'joins',
	/**
	 * Binds its named arguments as columns and any other data as it is, as {@link FrameColumnRole.Joins} does.
	 * @example `cbind(d, c = 1)`
	 */
	BindsNamed = 'binds-named',
	/**
	 * Names the columns of a frame, as a replacement function.
	 * @example `names(d) <- c("a", "b")`, `colnames(d)[2] <- "b"`
	 */
	NamesColumns = 'names-columns',
	/**
	 * Gives a frame of exactly the columns of the one it is given.
	 * @example `as_tibble(d)`, `as.data.frame(d)`
	 */
	ConvertsFrame = 'converts-frame',
	/**
	 * Keeps the columns it names and drops those it negates.
	 * @example `select(d, a, b)`, `select(d, -a)`, `select(d, month = m)`
	 */
	Selects = 'selects',
	/**
	 * Keeps the columns its `select` argument names.
	 * @example `subset(d, a > 1, select = c(a, b))`
	 */
	SelectsByArgument = 'selects-by-argument',
	/**
	 * Renames columns, each named argument naming the new name of the column it gives.
	 * @example `rename(d, new = old)`
	 */
	Renames = 'renames',
	/**
	 * Names all columns of what it is given anew, by its `nm` argument.
	 * @example `setNames(d, c("a", "b"))`
	 */
	SetsNames = 'sets-names',
	/**
	 * Adds the columns its code assigns, as it runs the code within the frame.
	 * @example `within(d, c <- a + 1)`
	 */
	AssignsWithin = 'assigns-within',
	/**
	 * Fits a model of a formula, whose terms a prediction for new data finds in that data.
	 * @example `lm(y ~ x, data = d)`
	 */
	FitsFormula = 'fits-formula',
	/**
	 * Predicts with a model for new data, which needs the terms of the model's formula as columns.
	 * @example `predict(m, newdata = d)`
	 */
	Predicts = 'predicts'
}

/** The functions playing each {@link FrameColumnRole}. */
const FrameColumnRoles: readonly (readonly [FrameColumnRole, readonly Identifier[]])[] = [
	[FrameColumnRole.TakesData, [...Identifier.fromAll(PkgName.Base, ['within', 'with', 'subset']), ...Identifier.fromAll(PkgName.Dplyr, ['select', 'rename']), Identifier.make('setNames', PkgName.Stats)]],
	[FrameColumnRole.AddsNamed, [...Identifier.fromAll(PkgName.Dplyr, ['mutate', 'transmute', 'summarise', 'summarize', 'reframe']), Identifier.make('transform', PkgName.Base)]],
	[FrameColumnRole.KeepsColumns, [
		...Identifier.fromAll(PkgName.Dplyr, ['filter', 'arrange', 'group_by', 'ungroup', 'rowwise', 'slice', 'slice_head', 'slice_tail', 'slice_min', 'slice_max', 'slice_sample']),
		...Identifier.fromAll(PkgName.Utils, ['head', 'tail']), Identifier.make('na.omit', PkgName.Stats)
	]],
	[FrameColumnRole.MakesFrame, [Identifier.make('data.frame', PkgName.Base), ...Identifier.fromAll(PkgName.Tibble, ['tibble', 'data_frame'])]],
	[FrameColumnRole.Joins, [Identifier.make('merge', PkgName.Base), ...Identifier.fromAll(PkgName.Dplyr, ['left_join', 'right_join', 'inner_join', 'full_join', 'bind_cols'])]],
	[FrameColumnRole.BindsNamed, [Identifier.make('cbind', PkgName.Base)]],
	[FrameColumnRole.NamesColumns, [Identifier.make('names<-', PkgName.Base), Identifier.make('colnames<-', PkgName.Base)]],
	[FrameColumnRole.ConvertsFrame, [...Identifier.fromAllIn([PkgName.Tibble, PkgName.Dplyr], ['as_tibble']), Identifier.make('as.data.frame', PkgName.Base)]],
	[FrameColumnRole.Selects, [Identifier.make('select', PkgName.Dplyr)]],
	[FrameColumnRole.SelectsByArgument, [Identifier.make('subset', PkgName.Base)]],
	[FrameColumnRole.Renames, [Identifier.make('rename', PkgName.Dplyr)]],
	[FrameColumnRole.SetsNames, [Identifier.make('setNames', PkgName.Stats)]],
	[FrameColumnRole.AssignsWithin, [Identifier.make('within', PkgName.Base)]],
	[FrameColumnRole.FitsFormula, ModelFits],
	[FrameColumnRole.Predicts, Identifier.fromAll(PkgName.Stats, ['predict', 'predict.lm', 'predict.glm'])]
];

/** The named arguments of the calls making a frame ({@link FrameColumnRole.MakesFrame}) that are options, not columns. */
export const FrameMakerOptions: ReadonlySet<string> = new Set(['row.names', 'check.rows', 'check.names', 'fix.empty.names', 'stringsAsFactors', '.rows', '.name_repair']);

/** The formals of calls that name the columns they make, which they take as names rather than reads, with their position (`gather(d, key = variable, value = value)`). */
const NewColumnFormals: readonly { readonly fn: Identifier, readonly formals: readonly NewColumnFormal[] }[] = [
	{ fn: Identifier.make('gather', PkgName.TidyR), formals: [{ name: 'key', position: 1 }, { name: 'value', position: 2 }] }
];

/** A formal of a call that names a column the call makes, and where it stands among the arguments without a name. */
export interface NewColumnFormal {
	readonly name:     string
	readonly position: number
}

/**
 * Helper object for what calls do with the columns of data frames, see {@link FrameColumnRole}.
 * @helper dataflow
 */
export const FrameColumns = {
	name: 'FrameColumns',
	/**
	 * Whether the function `fn` plays the `role`, by its namespace if it names one, or by its name alone with `byName`.
	 * @example
	 * ```ts
	 * FrameColumns.plays(Identifier.make('mutate', PkgName.Dplyr), FrameColumnRole.AddsNamed); // true
	 * ```
	 */
	plays(this: void, fn: Identifier | undefined, role: FrameColumnRole, byName = false): boolean {
		const name = fn === undefined ? undefined : Identifier.getName(fn);
		return fn !== undefined && FrameColumnRoles.some(([r, fns]) => r === role && fns.some(f => byName ? Identifier.getName(f) === name : Identifier.matches(fn, f)));
	},
	/** Whether `fn` plays any of the `roles`, see {@link FrameColumns.plays}. */
	playsAny(this: void, fn: Identifier | undefined, roles: readonly FrameColumnRole[], byName = false): boolean {
		return roles.some(r => FrameColumns.plays(fn, r, byName));
	},
	/**
	 * The formals of `fn` that name new columns, with their position, if it has any.
	 * @example
	 * ```ts
	 * FrameColumns.newColumnFormals(Identifier.make('gather', PkgName.TidyR)); // [{ name: 'key', position: 1 }, { name: 'value', position: 2 }]
	 * ```
	 */
	newColumnFormals(this: void, fn: Identifier | undefined): readonly NewColumnFormal[] | undefined {
		return fn === undefined ? undefined : NewColumnFormals.find(n => Identifier.matches(fn, n.fn))?.formals;
	}
} as const;
