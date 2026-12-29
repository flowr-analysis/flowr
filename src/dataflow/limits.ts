import type { FlowrConfig } from '../config';

/** Where the dataflow analysis stops looking for a more precise answer, each with its default and what it bounds. */
export const DataflowLimits = {
	wideVertexEdges:        [64, 'From this many edges at a vertex on, those of each type asked for are kept in a list of their own. It never changes a result.'],
	dotsExpansions:         [16, 'How many argument lists the dots handed on through calls may stand for before the binding is unknown.'],
	instanceFlow:           [64, 'How many vertices the walk for the holders of an instance visits before it settles for what it found.'],
	pairsOfUses:            [4096, 'With more pairs than this of a read and a write of an environment, or of a write and a call running it, all of them go through the first write.'],
	contextSensitiveSteps:  [128, 'How many steps the walk for the functions a value may be takes with the calls it is in before it forgets them. Without the calls, a visit covers them all, which reaches the same functions and maybe more, so the walk stays sound.'],
	sharedWalkStates:       [50_000, 'How many vertices, each counted once per call it is reached in, the walks for functions shared by all calls keep. Beyond that they forget the calls as well, which bounds their memory.'],
	nameBindingSteps:       [2000, 'How many nodes answering whether a name is bound may look at.'],
	dispatchContexts:       [64, 'How many contexts of calls a dispatch is decided for on its own, beyond that all of them share one decision.'],
	dispatchContextDepth:   [3, 'How many calls deep the contexts of a dispatch go, the call of the function holding it the first.'],
	orderDepth:             [3, 'How many calls deep the order of two calls is followed through the functions holding them.'],
	handedOnSteps:          [512, 'How many nodes the value of a called variable is followed through.'],
	fileWriteLevels:        [5000, 'How many levels of calls leading to a file write are told apart, their number grows exponentially with how deep functions call each other.'],
	codeStrings:            [64, 'How many strings evaluated code may stand for before it is unknown, as each of them is analyzed on its own.'],
	objectDepth:            [8, 'How deep the values of variables holding environments are followed.'],
	promiseHandOn:          [4, 'How many calls deep a promise handed on, or a callee that writes, is followed.'],
	symbolValueDepth:       [8, 'How deep the values a symbol may hold are followed to tell whether it is a function.'],
	functionsOfUnknownName: [32, 'How many functions a lookup of an unknown name may run. With more it is just an unknown function, as linking all of them makes every program one call graph.'],
	formulaHolders:         [1024, 'With more holders than this, a formula is taken to be evaluated anywhere, so its names read every binding they may see.'],
	classProducers:         [64, 'How many producers the walk for the class of one value visits before it gives up.'],
	argumentRoleDepth:      [6, 'How far a value is followed back through names and calls for the role of an argument.'],
	resultDepth:            [6, 'How far the result of a function is followed through the blocks and returns wrapping it.'],
	callSiteContexts:       [16, 'How many argument lists a call may stand for across the calls reaching it, more leave the arguments as they are written.'],
	callSiteDepth:          [8, 'How many calls deep arguments are followed.'],
	callSiteReads:          [1024, 'How many nodes the search for a parameter a value reads looks at before it gives up.'],
	strictnessRounds:       [8, 'How many rounds a cycle of definitions gets to settle whether it forces its arguments.'],
	guardCombinations:      [64, 'How many combinations of the values the arguments may hold a guard is evaluated for.'],
	guardInheritedSize:     [128, 'How many nodes the condition a callee hands on may have.'],
	guardTermDepth:         [8, 'How deep the local definitions and predicates of a guard are followed.'],
	guardCalleeDepth:       [256, 'How deep calls are followed for the guards of a function.'],
	guardAlternatives:      [64, 'How many alternatives of the methods of a generic are spelled out before only the guards they share are kept.'],
	foldedStrings:          [256, 'How many strings a fold such as paste0(i, j) may yield.'],
	sequenceLength:         [4096, 'How many elements of a sequence are named one by one.'],
	unrolledRuns:           [16, 'How many runs of a loop the walk for a value tells apart.'],
	valueFrames:            [8, 'How many frames of calls the walk for a value keeps apart.'],
} as const;

/** The limits in `solver.limits` of the {@link FlowrConfig}, see {@link DataflowLimits} for what each of them bounds. */
export type DataflowLimitValues = { -readonly [Limit in keyof typeof DataflowLimits]: number };

/** The limits {@link FlowrConfig.default} starts from. */
export const DefaultLimits = Object.fromEntries(Object.entries(DataflowLimits).map(([limit, [value]]) => [limit, value])) as Readonly<DataflowLimitValues>;

/** The limits the config of the running analysis states, see {@link useLimitsOf}. */
export const limits: Readonly<DataflowLimitValues> = { ...DefaultLimits };

/** Has everything from here on keep to the limits of `config`, with the defaults for those it does not state. */
export function useLimitsOf(config: FlowrConfig | undefined): void {
	for(const limit of Object.keys(DefaultLimits) as (keyof DataflowLimitValues)[]) {
		(limits as DataflowLimitValues)[limit] = config?.solver.limits?.[limit] ?? DefaultLimits[limit];
	}
}
