import Joi from 'joi';
import type { BaseQueryFormat, BaseQueryResult, BasicQueryData } from '../../base-query-format';
import type { QueryResults, SupportedQuery } from '../../query';
import { queryHeader } from '../../query-print';
import { metaSince } from '../../query-meta';
import { CellGraph } from '../../../notebook/cell-graph';
import { CellRunner } from '../../../project/plugins/file-plugins/files/cell-runner';
import { type CellSplit, cellsInCycle, splitForCycle } from '../../../notebook/cell-split';
import { affectedCells, firstWorkingOrder, countOrders, type OrderCount, workingOrders, runsOf } from '../../../notebook/order-search';
import { analyzeNotebook, analyzeProject } from '../../../notebook/cell-order';
import { type projectFiles, projectEntry } from '../../../notebook/notebook-cells';
import { type CellRunState, runStates } from '../../../notebook/run-states';
import { describeFailure, describeHazard, describeLinks, describeRunStates, type RunStateText, describeNeed, describeNextSteps } from '../../../notebook/cell-texts';
import { countOrdersOverStates, estimateOrders, boundOrders } from '../../../notebook/order-count';
import { type OrderHazard, orderHazards } from '../../../notebook/order-hazards';
import type { CellFacts, CellIndex, NotebookCell } from '../../../notebook/cell-facts-model';
import { type CellNextStep, nextSteps } from '../../../notebook/next-steps';
import { checkOrder, type OrderFailure } from '../../../notebook/cell-session';
import { CellMoves, type CellRuns, possibleOrders, RunsPerCell } from '../../../notebook/runs-per-cell';

/**
 * Asks in which orders the code cells of a notebook can run. Cells are numbered from 0 in the order of the document.
 */
export interface CellOrderQuery extends BaseQueryFormat {
	readonly type:          'cell-order';
	/** the order to check, top to bottom if omitted */
	readonly order?:        readonly CellIndex[];
	/** how many working orders to list, none if omitted */
	readonly orders?:       number;
	/** the cells in the order a session ran them (a cell as often as it ran), to ask what this means for each cell */
	readonly session?:      readonly CellIndex[];
	/** cells whose code changed since they last ran in the session */
	readonly edited?:       readonly CellIndex[];
	/** cells that ran again or changed, to ask which other cells this affects */
	readonly changed?:      readonly CellIndex[];
	/** the cells as line ranges, if not those of the analyzed notebook */
	readonly cells?:        readonly NotebookCell[];
	/** whether to return the {@link CellGraph} of the cells */
	readonly graph?:        boolean;
	/** whether the units are the files of the project rather than the cells of a notebook, see {@link projectFiles}; `every` makes each file a unit, also those another file sources */
	readonly files?:        boolean | 'every';
	/** what to call the cells, to have the answer in words as well */
	readonly names?:        readonly string[];
	/** what runs the cells, which decides the state each cell starts afresh with (see `RunnerFreshState`): `knitr` (as knitting the document), `session` (one R session or console running cell after cell, keeping the plot and the working directory), or `jupyter`. By default the runner of the format: knitr for R Markdown, Quarto, and knitr Sweave, a session for `# %%` scripts, console transcripts, and Sweave. */
	readonly runner?:       `${CellRunner}`;
	/** how often an order runs each cell, for all cells or for code cells and inline code apart, `notebook.runsPerCell` of the configuration if omitted */
	readonly runs?:         `${RunsPerCell}` | CellRuns;
	/** which cell an order may run next after the last one, `notebook.moves` of the configuration if omitted */
	readonly moves?:        `${CellMoves}`;
	/** whether an `eval` of code flowR cannot see may bind any name (see `notebook.evalBindsAny` of the configuration, which it overrides), on if both are omitted */
	readonly evalBindsAny?: boolean;
}

/** The answer in words, the cells called by the names of the query. */
export interface CellOrderTexts {
	/** for each cell of the order that lacks something */
	readonly failures:  readonly string[]
	readonly hazards:   readonly string[]
	/** for each cell that reads what others provide */
	readonly links:     readonly string[]
	/** for each cell of the session that is not up to date */
	readonly states:    readonly (RunStateText & { readonly cell: CellIndex })[]
	/** for each cell of a session: its next-step mark and why */
	readonly nextSteps: readonly { readonly cell: CellIndex, readonly mark: CellNextStep['mark'], readonly note: string }[]
}

export interface CellOrderAnswer {
	/** each cell with what it needs from the others and what it does */
	readonly cells:            readonly CellFacts[]
	readonly order:            readonly CellIndex[]
	/** the cells of {@link CellOrderAnswer#order} that need something no cell before them provides */
	readonly failures:         readonly OrderFailure[]
	/** reads whose value depends on how often and in which order cells ran: a cell building on its own result, or a name several cells bind */
	readonly hazards:          readonly OrderHazard[]
	/** the working orders, each running as many cells as it can */
	readonly orders?:          readonly (readonly CellIndex[])[]
	/** the first order that runs all cells, preferring the order of the notebook, if one of the first few does */
	readonly firstOrder?:      readonly CellIndex[]
	/** whether there are more working orders than listed */
	readonly more?:            boolean
	readonly affected?:        readonly CellIndex[]
	/** for a session: what its runs mean for each cell that ran */
	readonly states?:          readonly CellRunState[]
	/**
	 * for a session: for each cell the mark of running it next (`safe`, `strands`, `blocked`, or `ran`, see {@link nextSteps}), searched
	 * from the session the runs left, cells that may run again (as `runs` allows, or {@link CellOrderQuery#edited}) counting as not run yet
	 */
	readonly nextSteps?:       readonly CellNextStep[]
	readonly graph?:           CellGraph
	readonly texts?:           CellOrderTexts
	/** how many orders run all cells, counting at most the configured `notebook.countedOrders` and searching at most `notebook.orderSearchSeconds` */
	readonly count:            number
	/** what ended the count early: `limit` (there are at least `count` orders) or `time` (there may be more), omitted if it counted all */
	readonly countCut?:        'limit' | 'time'
	/** if the count was cut: how many orders run all cells, their exact number if {@link CellOrderAnswer#countExact} is given, else an estimate from `notebook.estimateProbes` random walks (see {@link estimateOrders}) */
	readonly estimate?:        number
	/**
	 * `log10` of the exact number of orders that run all cells (see {@link countOrdersOverStates}), `null` if none does,
	 * omitted unless every cell runs exactly once and the count over at most `notebook.countedStates` states of the session
	 * finished within `notebook.orderSearchSeconds`
	 */
	readonly countExactLog10?: number | null
	/** the exact number of orders that run all cells, in decimal, whenever {@link CellOrderAnswer#countExactLog10} is given */
	readonly countExact?:      string
	/**
	 * `log10` of an upper bound on how many orders run all cells (see {@link boundOrders}): `null` if none does (the cells
	 * need each other in a cycle, or a cell needs what no other cell binds), omitted unless every cell runs exactly once
	 */
	readonly boundLog10?:      number | null
	/** whether {@link CellOrderAnswer#boundLog10} counts the orders that keep the precedences exactly rather than bounding them */
	readonly boundExact?:      boolean
	/** the cells that lack what no cell binds (see {@link CellFacts#lacks}): they fail in every order, which the orders do not show */
	readonly lacking:          readonly CellIndex[]
	/** how many orders there are at all as the cells run as often as assumed, omitted if they are endless (cells may run again) */
	readonly possible?:        number
	/** the cells that need each other so that no order runs them, and the move of one statement that mends it, if one does */
	readonly cycle?:           { readonly cells: readonly CellIndex[], readonly split?: CellSplit }
	/** for the files of a project: the file that says in which order they run, if there is one */
	readonly entry?:           string
}

export interface CellOrderQueryResult extends BaseQueryResult {
	readonly results: readonly CellOrderAnswer[];
}

async function executeCellOrderQuery({ analyzer }: BasicQueryData, queries: readonly CellOrderQuery[]): Promise<CellOrderQueryResult> {
	const start = Date.now();
	const results = await Promise.all(queries.map(async(q): Promise<CellOrderAnswer> => {
		/* the orders assume that an eval of code flowR cannot see may bind any name, unless told otherwise */
		const options = { evalBindsAny: q.evalBindsAny ?? analyzer.flowrConfig.notebook.evalBindsAny ?? true };
		const facts = q.files ? await analyzeProject(analyzer, q.files === 'every', options) : await analyzeNotebook(analyzer, q.cells, q.runner as CellRunner | undefined, options);
		const order = q.order ?? facts.map((_, i) => i);
		const { runsPerCell, moves: configured, countedOrders, countedStates, orderSearchSeconds, estimateProbes } = analyzer.flowrConfig.notebook;
		const moves = (q.moves ?? configured) as CellMoves;
		const runs = (q.runs ?? runsPerCell) as RunsPerCell | CellRuns;
		const possible = possibleOrders(runsOf(facts, runs), moves);
		// the orders as far as the order of the cells is concerned, as checkOrder (failures) and firstOrder see them: what a
		// cell lacks fails it in every order alike, so it is told apart (lacking) instead of ending each order there
		const orders = q.orders ? workingOrders(facts, false, runs, moves).take(q.orders + 1).toArray() : undefined;
		const failures = checkOrder(facts, order);
		const hazards = orderHazards(facts);
		const states = q.session === undefined ? undefined : runStates(facts, q.session, new Set(q.edited));
		const steps = q.session === undefined ? undefined : nextSteps(facts, q.session, { runs, moves, edited: new Set(q.edited), seconds: orderSearchSeconds });
		/* a file goes by its name, a cell is a cell */
		const name = (i: CellIndex) => q.files ? q.names?.[i] ?? facts[i].cell.file ?? `file ${i + 1}` : `cell ${q.names?.[i] ?? i + 1}`;
		const first = firstWorkingOrder(facts, countedOrders, runs, moves, orderSearchSeconds);
		/* the exact count gives the count up to the limit as well, so only without it does the search count the orders one by one */
		const exact = countOrdersOverStates(facts, countedStates, orderSearchSeconds, runs, moves);
		const counted: OrderCount = exact === undefined ? countOrders(facts, countedOrders, orderSearchSeconds, runs, moves)
			: exact.count >= BigInt(countedOrders) ? { count: countedOrders, cut: 'limit' } : { count: Number(exact.count) };
		const bound = boundOrders(facts, runs);
		const cycle = first === undefined ? cellsInCycle(facts) : [];
		return {
			cells:           facts,
			order,
			failures,
			hazards,
			orders:          orders?.slice(0, q.orders),
			firstOrder:      first,
			count:           counted.count,
			countCut:        counted.cut,
			estimate:        counted.cut === undefined ? undefined : exact === undefined ? estimateOrders(facts, estimateProbes, orderSearchSeconds, runs, moves) : Number(exact.count),
			countExactLog10: exact?.log10,
			countExact:      exact?.count.toString(),
			boundLog10:      bound === undefined ? undefined : Number.isFinite(bound.log10) ? bound.log10 : null,
			boundExact:      bound?.exact,
			lacking:         facts.flatMap((f, i) => f.lacks.some(n => !n.soft) ? [i] : []),
			possible:        Number.isFinite(possible) ? possible : undefined,
			cycle:           cycle.length === 0 ? undefined : { cells: cycle, split: q.files ? undefined : await splitForCycle(analyzer, orderSearchSeconds, options) },
			entry:           q.files ? projectEntry(analyzer) : undefined,
			more:            orders === undefined ? undefined : orders.length > (q.orders ?? 0),
			affected:        q.changed === undefined ? undefined : affectedCells(facts, q.changed),
			states,
			nextSteps:       steps,
			graph:           q.graph ? CellGraph.compute((await analyzer.dataflow()).graph, facts) : undefined,
			texts:           q.names === undefined ? undefined : {
				failures:  failures.flatMap(f => describeFailure(f, name) ?? []),
				hazards:   hazards.map(h => describeHazard(h, name)),
				links:     describeLinks(facts, name),
				states:    [...describeRunStates(facts, states ?? [], name)].map(([cell, text]) => ({ cell, ...text })),
				nextSteps: describeNextSteps(steps ?? [], name)
			}
		};
	}));
	return { ...metaSince(start), results };
}

export const CellOrderQueryDefinition = {
	title:           'Cell Order Query',
	executor:        executeCellOrderQuery,
	asciiSummarizer: (formatter, _analyzer, queryResults, result) => {
		const out = queryResults as QueryResults<'cell-order'>['cell-order'];
		result.push(queryHeader('cell-order', formatter, out['.meta'].timing));
		for(const r of out.results) {
			result.push(`   ╰ ${r.order.join(' -> ')} ${r.failures.length === 0 ? 'works' : `fails at ${r.failures.map(f => `cell ${f.cell} (needs ${f.missing.map(describeNeed).join(', ')})`).join(', ')}`}`);
			for(const h of r.hazards) {
				result.push(`     ╰ cell ${h.cell} ${h.kind} on \`${h.need.name}\` (cells ${h.providers.join(', ')})`);
			}
			for(const o of r.orders ?? []) {
				result.push(`     ╰ works: ${o.join(' -> ')}`);
			}
			for(const s of r.states ?? []) {
				result.push(`     ╰ cell ${s.cell}: ${s.state}`);
			}
			const words = r.texts?.nextSteps;
			for(const [i, s] of (r.nextSteps ?? []).entries()) {
				result.push(`     ╰ next: cell ${s.cell}: ${s.mark}${words?.[i]?.note ? ` (${words[i].note})` : ''}`);
			}
			if(r.affected) {
				result.push(`     ╰ affected: ${r.affected.join(', ')}`);
			}
		}
		return true;
	},
	schema: Joi.object({
		type:         Joi.string().valid('cell-order').required().description('The type of the query.'),
		order:        Joi.array().items(Joi.number().integer().min(0)).optional().description('The order of the cells to check, top to bottom if omitted.'),
		orders:       Joi.number().integer().min(0).optional().description('How many working orders to list.'),
		session:      Joi.array().items(Joi.number().integer().min(0)).optional().description('The cells in the order a session ran them, to find which cells are stale, out of order, or lacked something.'),
		edited:       Joi.array().items(Joi.number().integer().min(0)).optional().description('Cells whose code changed since they last ran in the session.'),
		changed:      Joi.array().items(Joi.number().integer().min(0)).optional().description('Cells that ran again or changed, to find which cells this affects.'),
		cells:        Joi.array().items(Joi.object({ from: Joi.number().required(), to: Joi.number().required(), head: Joi.number().optional(), tail: Joi.number().optional(), file: Joi.string().optional(), runner: Joi.string().optional(), sets: Joi.array().items(Joi.string()).optional(), inline: Joi.boolean().valid(true).optional() })).optional().description('The cells as line ranges, if not those of the analyzed notebook.'),
		graph:        Joi.boolean().optional().description('Whether to return the cell graph: the dataflow graph of what the cells read of each other.'),
		files:        Joi.alternatives(Joi.boolean(), Joi.valid('every')).optional().description('Whether the units are the files of the project (each notebook as one) rather than the cells of a notebook; every makes each file a unit, also those another file sources.'),
		names:        Joi.array().items(Joi.string()).optional().description('What to call the cells, to have the answer in words as well.'),
		runs:         Joi.alternatives(Joi.string().valid(...Object.values(RunsPerCell)), Joi.object({ code: Joi.string().valid(...Object.values(RunsPerCell)).required(), inline: Joi.string().valid(...Object.values(RunsPerCell)).required() })).optional().description('How often an order runs each cell (once, at-most-once, at-least-once, any), for all cells or for code cells and inline code apart; notebook.runsPerCell of the configuration if omitted.'),
		moves:        Joi.string().valid(...Object.values(CellMoves)).optional().description('Which cell an order may run next after the last one (any, never-jump-back, never-jump-ahead, blocks); notebook.moves of the configuration if omitted.'),
		evalBindsAny: Joi.boolean().optional().description('Whether an eval of code flowR cannot see may bind any name; overrides notebook.evalBindsAny of the configuration, true if both are omitted.'),
		runner:       Joi.string().valid(...Object.values(CellRunner)).optional().description('What runs the cells: knitr (each chunk starts with a fresh plot and the directory of the document), a session (an R console keeping both across cells), or jupyter; the runner of the format by default.')
	}).description('Checks whether the cells of a notebook run in a given order, lists the orders they run in, and which cells a change affects.'),
	examples: [
		{
			title:       'Running the cells top to bottom',
			description: 'The first cell prints `total` before the second assigns it, so this order fails.',
			code:        '# %%\nprint(total)\n# %%\ntotal <- 1 + 2',
			query:       { type: 'cell-order' }
		},
		{
			title:       'Cells a change affects',
			description: 'The `changed` option names the cells that ran again or were edited, and the answer lists the cells this affects. Cell 1 assigns `total`, so the cell 0 printing it is affected.',
			code:        '# %%\nprint(total)\n# %%\ntotal <- 1 + 2',
			query:       { type: 'cell-order', changed: [1] }
		}
	]
} as const satisfies SupportedQuery<'cell-order'>;
