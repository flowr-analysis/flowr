import type { ReadOnlyFlowrAnalyzerContext } from '../project/context/flowr-analyzer-context';
import type { DataflowInformation } from '../dataflow/info';
import type { NormalizedAst } from '../r-bridge/lang-4.x/ast/model/processing/decorate';
import type { ReadonlyFlowrAnalysisProvider } from '../project/flowr-analyzer';
import { CellRunner } from '../project/plugins/file-plugins/files/cell-runner';
import type { CellDependencies, CellFacts, CellFactsOptions, NotebookCell } from './cell-facts-model';
import { affectedCells, firstWorkingOrder, workingOrders } from './order-search';
import { cellDependencies, notebookCells, projectFiles, runAs, scriptCells } from './notebook-cells';
import { cellLinks, describeFailure, describeNeed, describeSymbol, describeHazard, describeLinks, describeRunStates } from './cell-texts';
import { checkOrder } from './cell-session';
import { orderHazards } from './order-hazards';
import { reorderCells } from './reorder-cells';
import { runStates } from './run-states';
import { CellFactsCollector } from './cell-facts-collector';
import { SessionEffects } from './session-effects';
import { ColumnTracker } from './column-tracker';
import { ReadCollector } from './read-collector';
import { CalledFunctions } from './called-functions';
import { AmbientEffects } from './ambient-effects';
import { NeedResolver } from './need-resolver';

/** The facts of the cells of the analyzed notebook (or of `cells` if given), derived once per analysis from its dataflow graph. */
export function analyzeNotebook(analyzer: ReadonlyFlowrAnalysisProvider, cells?: readonly NotebookCell[], runner?: CellRunner, options: CellFactsOptions = {}): Promise<CellFacts[]> {
	const settled = settledOptions(analyzer, options);
	const compute = async() => {
		const found = (cells ?? firstCells(analyzer)).map(c => runner === undefined ? c : runAs(c, runner));
		if(found.length === 0) {
			return [];
		}
		return cellFacts(found, await analyzer.normalize(), await analyzer.dataflow(), await cellDependencies(analyzer), analyzer.inspectContext(), settled);
	};
	return cells === undefined ? analyzer.derive(factsKey(runner === undefined ? analyzeNotebook : RunnerKeys[runner], settled), compute) : compute();
}

const settledOptions = (analyzer: ReadonlyFlowrAnalysisProvider, options: CellFactsOptions): CellFactsOptions => ({
	evalBindsAny: options.evalBindsAny ?? analyzer.flowrConfig.notebook.evalBindsAny ?? false
});

/** the first non-empty cells of a notebook file of the analysis, or of a plain text request */
function firstCells(analyzer: ReadonlyFlowrAnalysisProvider): readonly NotebookCell[] {
	const files = analyzer.inspectContext().files;
	const inline = analyzer.flowrConfig.notebook.inlineCells;
	const ofFiles = files.getAllFiles().map(f => notebookCells(f, inline).map(c => ({ ...c, file: f.path() })));
	const ofScripts = files.loadingOrder.getUnorderedRequests().map(r => r.request === 'text' ? scriptCells(r.content) : []);
	return [...ofFiles, ...ofScripts].find(c => c.length > 0) ?? [];
}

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

/**
 * The facts of the files of the analyzed project as {@link projectFiles}, derived once per analysis. With `everyFile`, each file
 * is a unit of its own, also one another file sources, to show what each file reads of the others rather than how they run.
 */
export function analyzeProject(analyzer: ReadonlyFlowrAnalysisProvider, everyFile = false, options: CellFactsOptions = {}): Promise<CellFacts[]> {
	const settled = settledOptions(analyzer, options);
	return analyzer.derive(factsKey(everyFile ? analyzeEveryFile : analyzeProject, settled), async() => {
		const units = await projectFiles(analyzer, everyFile);
		const deps = await cellDependencies(analyzer);
		if(units.length < 2) {
			return [];
		}
		const used = everyFile ? { ...deps, sources: undefined } : deps;
		return cellFacts(units, await analyzer.normalize(), await analyzer.dataflow(), used, analyzer.inspectContext(), settled);
	});
}
/* the key {@link analyzeProject} derives the facts of every file under */

const analyzeEveryFile = (analyzer: ReadonlyFlowrAnalysisProvider) => analyzeProject(analyzer, true);

/**
 * What each of the `cells` needs and does, read off the one dataflow graph of the whole notebook: a cell needs what it
 * reads before it binds it itself, the packages its calls come from, the files other cells write, and the global state
 * (options, the seed, the plot, ...) it reads.
 */
export function cellFacts(cells: readonly NotebookCell[], ast: NormalizedAst, df: DataflowInformation, deps: CellDependencies, ctx: ReadOnlyFlowrAnalyzerContext, options: CellFactsOptions = {}): CellFacts[] {
	const collector = new CellFactsCollector(cells, ast, df, deps, ctx, options);
	new SessionEffects(collector).collect();
	const columns = new ColumnTracker(collector);
	new ReadCollector(collector, columns).collect();
	columns.readIndexedColumns();
	columns.trackObjectStates();
	columns.trackPredictions();
	columns.trackColumnEffects();
	const called = new CalledFunctions(collector);
	called.collect();
	const ambient = new AmbientEffects(collector, called.ran);
	ambient.collect();
	return new NeedResolver(collector, columns, called, ambient).resolve();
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
