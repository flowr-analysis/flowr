import { Identifier, PkgName } from '../identifier';

/**
 * What a call does that code following the flow of a notebook relies on, beyond what its processor and tags state.
 * A role is given to the call as flowR resolved it, so a user definition of the same name never plays one. As flowR resolves a call
 * by what the code defines before it, a notebook whose cells run in another order may reach the function of R or the definition instead,
 * so a notebook gives a role to no call of a name some cell binds as a variable (see `CellFactsCollector.calledFunction`).
 * To add a role, add a member and the functions that play it to the table below.
 * @example
 * ```ts
 * // a role of `nchar`, played by `base::nchar`
 * CallRoles.set(CallRole.CountsCharacters, [Identifier.make('nchar', PkgName.Base)]);
 * ```
 */
export enum CallRole {
	/**
	 * Looks a name up by a string and answers whether it is there, which a guarded definition relies on.
	 * @example `exists("x")`
	 */
	AsksExistence = 'asks-existence',
	/**
	 * Looks a name up by a string and gives a default instead of failing if it is not there.
	 * @example `get0("x")`
	 */
	GetsIfPresent = 'gets-if-present',
	/**
	 * Lists the names of an environment.
	 * @example `ls()`, `objects(all.names = TRUE)`
	 */
	ListsNames = 'lists-names',
	/**
	 * Shows a value, which replays a recorded plot for a plot object.
	 * @example `print(p)`
	 */
	Prints = 'prints',
	/**
	 * Takes the elements of the first vector that are not in the second.
	 * @example `setdiff(ls(), "keep")`
	 */
	SetDifference = 'set-difference',
	/**
	 * Stops knitting the document, so no later chunk runs.
	 * @example `knit_exit()`
	 */
	ExitsKnit = 'exits-knit',
	/**
	 * Records the plot drawn on the current device as a value.
	 * @example `p <- recordPlot()`
	 */
	RecordsPlot = 'records-plot',
	/**
	 * Evaluates its expression for a variable it binds itself, `x` unless `xname` says otherwise.
	 * @example `curve(sin(x), 0, 1)`
	 */
	BindsCurveVariable = 'binds-curve-variable',
	/**
	 * Combines its arguments into one vector or list.
	 * @example `c("a", "b")`
	 */
	Combines = 'combines',
	/**
	 * Sets the parent of an environment, as a replacement function.
	 * @example `parent.env(e) <- emptyenv()`
	 */
	SetsParentEnvironment = 'sets-parent-environment'
}

/** The functions playing each {@link CallRole}. */
const CallRoles: ReadonlyMap<CallRole, readonly Identifier[]> = new Map([
	[CallRole.AsksExistence, [Identifier.make('exists', PkgName.Base)]],
	[CallRole.GetsIfPresent, [Identifier.make('get0', PkgName.Base)]],
	[CallRole.ListsNames, Identifier.fromAll(PkgName.Base, ['ls', 'objects'])],
	[CallRole.Prints, [Identifier.make('print', PkgName.Base)]],
	[CallRole.SetDifference, [Identifier.make('setdiff', PkgName.Base)]],
	[CallRole.ExitsKnit, [Identifier.make('knit_exit', PkgName.Knitr)]],
	[CallRole.RecordsPlot, [Identifier.make('recordPlot', PkgName.GrDevices)]],
	[CallRole.BindsCurveVariable, [Identifier.make('curve', PkgName.Graphics)]],
	[CallRole.Combines, [Identifier.make('c', PkgName.Base)]],
	[CallRole.SetsParentEnvironment, [Identifier.make('parent.env<-', PkgName.Base)]]
]);

/**
 * Helper object for the {@link CallRole}s of functions.
 * @helper dataflow
 */
export const CallRoleTable = {
	name: 'CallRoleTable',
	/**
	 * Whether the function `fn`, as flowR resolved the call, plays the `role`.
	 * @example
	 * ```ts
	 * CallRoleTable.plays(Identifier.make('exists', PkgName.Base), CallRole.AsksExistence); // true
	 * ```
	 */
	plays(this: void, fn: Identifier | undefined, role: CallRole): boolean {
		return fn !== undefined && CallRoles.get(role)?.some(f => Identifier.matches(fn, f)) === true;
	}
} as const;
