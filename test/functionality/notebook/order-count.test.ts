import { assert, describe, test } from 'vitest';
import seedrandom from 'seedrandom';
import { withTreeSitter } from '../_helper/shell';
import { analyze } from '../_helper/analyzer';
import { label } from '../_helper/label';
import { NotebookFormats, type NotebookFormat } from '../_helper/notebook';
import { AuditCases } from '../_helper/notebook-audit-cases';
import { expFn, fakeSigDb } from '../_helper/sigdb';
import { FlowrInlineTextFile } from '../../../src/project/context/flowr-file';
import { analyzeNotebook } from '../../../src/notebook/cell-order';
import type { CellFacts, CellIndex } from '../../../src/notebook/cell-facts-model';
import { checkOrder } from '../../../src/notebook/cell-session';
import { countOrders, firstWorkingOrder, workingOrders } from '../../../src/notebook/order-search';
import { boundOrders, countOrdersOverStates, estimateOrders } from '../../../src/notebook/order-count';
import { CellMoves, RunsPerCell, mayMove } from '../../../src/notebook/runs-per-cell';
import type { KnownParser } from '../../../src/r-bridge/parser';

/** the statements the generated notebooks are made of, `$v` and `$w` standing for variables */
const Statements: readonly string[] = [
	'$v <- 1', '$v <- $w + 1', 'print($v)', 'rm($v)', '$v <- $v + 1', '$v[1] <- 2', 'library(MASS)', 'k <- fractions(0.5)',
	'if (runif(1) > 0.5) $v <- 2', 'g <- function() $v + 1', 'h <- g()', 'options(warn = 2)', 'as.integer("a")', 'set.seed(1)',
	'r <- runif(1)', 'plot(1:3)', 'abline(h = 1)', 'write.csv(data.frame(a = 1), "o.csv")', 'd <- read.csv("o.csv")',
	'rm(list = ls())', '$v <<- 3', 'assign("$v", 2)', 'd$c <- 1', 'lm(c ~ a, data = d)', 'for (i in 1:2) $v <- i', 'exists("$v")',
	'c <- function(...) 1', 'exists <- function(x) FALSE', 'e <- new.env(parent = emptyenv())', 'with(e, $v)',
	'e <- list2env(list($v = 1), envir = NULL, parent = emptyenv())'
];
const Variables = ['a', 'b', 'z'];
const SigDb = fakeSigDb({ MASS: [expFn('fractions')] });

/** a notebook of 2 to 6 cells of 1 or 2 statements each, the same for the same seed */
function generated(seed: number): string[] {
	const random = seedrandom(`notebook-${seed}`);
	const pick = <T>(of: readonly T[]) => of[Math.floor(random() * of.length)];
	const statement = () => pick(Statements).replaceAll('$v', pick(Variables)).replaceAll('$w', pick(Variables));
	return Array.from({ length: 2 + Math.floor(random() * 5) }, () => Array.from({ length: 1 + Math.floor(random() * 2) }, statement).join('\n'));
}

async function factsOf(parser: KnownParser, cells: readonly string[], format: NotebookFormat): Promise<CellFacts[]> {
	const [file, text] = NotebookFormats[format];
	return analyzeNotebook(await analyze(parser, { request: 'file', content: file }, { files: [new FlowrInlineTextFile(file, text(cells))], sigDb: SigDb }));
}

/** the notebooks of at most this many cells have their orders found by trying every order, so that the reference does not share the search with what it checks */
const MostCellsToTry = 6;

/** whether the cells run in the order, as the session of each cell has what it needs */
const runsInOrder = (facts: readonly CellFacts[], order: readonly CellIndex[]) => checkOrder(facts, order).every(f => f.missing.every(m => m.soft));

/** the orders that run every cell once, by trying every order of a small notebook, which is the reference for every count */
function everyOrder(facts: readonly CellFacts[]): CellIndex[][] {
	if(facts.length <= MostCellsToTry) {
		return permutations(facts.length).filter(o => runsInOrder(facts, o));
	}
	return workingOrders(facts).toArray().filter(o => o.length === facts.length);
}
/** whether each step of the order is one `moves` allows */
const movesAs = (order: readonly CellIndex[], moves: CellMoves) => order.every((c, at) => mayMove(moves, order.slice(0, at), c));

/**
 * Checks every count of the orders of the notebook against the orders listed one by one: the search, the count over the
 * states (with and without splitting the cells that do not interact), the upper bound, the estimate, and the first order,
 * for every way of moving between cells.
 */
function verifyCounts(facts: readonly CellFacts[]): void {
	const orders = everyOrder(facts);
	const n = orders.length;
	assert.deepStrictEqual(countOrders(facts, Infinity), { count: n }, 'the search counts every order');
	for(const apart of [true, false]) {
		assert.strictEqual(countOrdersOverStates(facts, 1_000_000, Infinity, RunsPerCell.Once, CellMoves.Any, apart)?.count, BigInt(n), `the count over the states, apart: ${apart}`);
	}
	for(const moves of Object.values(CellMoves)) {
		const allowed = orders.filter(o => movesAs(o, moves)).length;
		assert.strictEqual(countOrders(facts, Infinity, Infinity, RunsPerCell.Once, moves).count, allowed, `the search, moving ${moves}`);
		assert.strictEqual(countOrdersOverStates(facts, 1_000_000, Infinity, RunsPerCell.Once, moves)?.count, BigInt(allowed), `the count over the states, moving ${moves}`);
	}
	const bound = boundOrders(facts);
	assert.isDefined(bound);
	if(n > 0) {
		assert.isAtLeast((bound?.log10 ?? -Infinity) + 1e-9, Math.log10(n), 'the bound is no less than the count');
	}
	const first = firstWorkingOrder(facts, Infinity);
	assert.strictEqual(first !== undefined, n > 0, 'there is a first order iff there is an order');
	if(first !== undefined) {
		assert.isTrue(runsInOrder(facts, first), 'the first order runs');
	}
	if(n === 0) {
		assert.strictEqual(estimateOrders(facts, 50), 0, 'no walk finds an order where there is none');
	}
	const atMostOnce = workingOrders(facts, false, RunsPerCell.AtMostOnce).toArray().length;
	assert.strictEqual(countOrders(facts, Infinity, Infinity, RunsPerCell.AtMostOnce).count, atMostOnce, 'the search counts the orders skipping cells');
}

/** every order of the cells `0` to `n - 1` */
function permutations(n: number): CellIndex[][] {
	if(n === 0) {
		return [[]];
	}
	return permutations(n - 1).flatMap(p => Array.from({ length: n }, (_, at) => [...p.slice(0, at), n - 1, ...p.slice(at)]));
}
const topToBottom = (of: readonly unknown[]): CellIndex[] => of.map((_, i) => i);

/** the notebook as written reversed, then up to two other orders drawn at random, the same for the same cells */
function sampleOrders(cells: readonly string[]): readonly CellIndex[][] {
	const random = seedrandom(cells.join('|'));
	const orders = new Map<string, CellIndex[]>();
	const add = (order: CellIndex[]) => orders.set(order.join(','), order);
	add(topToBottom(cells).reverse());
	for(let draw = 0; draw < 2; draw++) {
		const order = topToBottom(cells);
		for(let i = order.length - 1; i > 0; i--) {
			const j = Math.floor(random() * (i + 1));
			[order[i], order[j]] = [order[j], order[i]];
		}
		add(order);
	}
	return [...orders.values()];
}

/**
 * Moves the cells into each sampled order and analyzes the notebook anew: the order works iff the moved notebook runs top to bottom.
 * How many orders the moved notebook has may differ, as flowR folds values along the text (`u <- runif(1, 5, 10)` above
 * `if (u < 4) x <- 1` tells the branch never runs) and drops the column needs the notebook as written misses.
 */
async function verifyReordering(parser: KnownParser, cells: readonly string[], format: NotebookFormat, facts: readonly CellFacts[]): Promise<void> {
	const works = new Set(everyOrder(facts).map(o => o.join(',')));
	for(const order of sampleOrders(cells)) {
		const moved = await factsOf(parser, order.map(i => cells[i]), format);
		assert.strictEqual(runsInOrder(moved, topToBottom(moved)), works.has(order.join(',')), `moved into ${order.join(',')}, the notebook runs top to bottom iff the order works`);
	}
}

/** whether the cells may all run, as a cell starting with `#|` may not run at all (`eval = FALSE`) and has no place in an order */
const allRun = (cells: readonly string[]) => !cells.some(cell => cell.startsWith('#|'));
const Capabilities = ['notebook-order-count', 'notebook-working-orders', 'notebook-reorder'] as const;

describe('Counting the orders of notebooks', withTreeSitter(parser => {
	for(const format of ['script', 'rmd'] as const) {
		for(let seed = 0; seed < 20; seed++) {
			const cells = generated(seed);
			test(label(`${format} ${seed}: ${cells.join(' | ').replaceAll('\n', '; ')}`, [...Capabilities], ['other']), async() => {
				const facts = await factsOf(parser, cells, format);
				verifyCounts(facts);
				await verifyReordering(parser, cells, format, facts);
			});
		}
	}
	for(const c of AuditCases.filter(c => c.files === undefined)) {
		test(label(`audit ${c.name}`, [...Capabilities], ['other']), async() => {
			const facts = await factsOf(parser, c.cells, 'rmd');
			verifyCounts(facts);
			if(allRun(c.cells)) {
				await verifyReordering(parser, c.cells, 'rmd', facts);
			}
		});
	}
}));
