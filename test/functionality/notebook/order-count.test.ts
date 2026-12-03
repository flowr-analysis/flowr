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
import { countOrders, firstWorkingOrder, runsOf, workingOrders } from '../../../src/notebook/order-search';
import { boundOrders, countOrdersOverStates, estimateOrders } from '../../../src/notebook/order-count';
import { CellMoves, RunsPerCell, mayMove, possibleOrders } from '../../../src/notebook/runs-per-cell';
import type { KnownParser } from '../../../src/r-bridge/parser';

/** the statements the generated notebooks are made of, `$v` and `$w` standing for variables */
const Statements: readonly string[] = [
	'$v <- 1', '$v <- $w + 1', 'print($v)', 'rm($v)', '$v <- $v + 1', '$v[1] <- 2', 'library(MASS)', 'k <- fractions(0.5)',
	'if (runif(1) > 0.5) $v <- 2', 'g <- function() $v + 1', 'h <- g()', 'options(warn = 2)', 'as.integer("a")', 'set.seed(1)',
	'r <- runif(1)', 'plot(1:3)', 'abline(h = 1)', 'write.csv(data.frame(a = 1), "o.csv")', 'd <- read.csv("o.csv")',
	'rm(list = ls())', '$v <<- 3', 'assign("$v", 2)', 'd$c <- 1', 'lm(c ~ a, data = d)', 'for (i in 1:2) $v <- i', 'exists("$v")'
];
const Variables = ['a', 'b', 'c'];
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

/** the orders that run every cell once, by trying every order the search lists, which is the reference for every count */
const everyOrder = (facts: readonly CellFacts[]) => workingOrders(facts).toArray().filter(o => o.length === facts.length);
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
		assert.isAtLeast(possibleOrders(runsOf(facts, RunsPerCell.Once), moves), allowed, `no more orders than are possible, moving ${moves}`);
	}
	const bound = boundOrders(facts);
	assert.isDefined(bound);
	if(n > 0) {
		assert.isAtLeast((bound?.log10 ?? -Infinity) + 1e-9, Math.log10(n), 'the bound is no less than the count');
	} else if(bound?.log10 !== -Infinity) {
		assert.isAtLeast(bound?.log10 ?? -Infinity, 0, 'a bound of a notebook without an order is never negative');
	}
	const first = firstWorkingOrder(facts, Infinity);
	assert.strictEqual(first !== undefined, n > 0, 'there is a first order iff there is an order');
	if(first !== undefined) {
		assert.isTrue(checkOrder(facts, first).every(f => f.missing.every(m => m.soft)), 'the first order runs');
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
const topToBottom = (facts: readonly CellFacts[]) => facts.map((_, i) => i);

/**
 * Moves the cells into each order and analyzes the notebook anew: the order works iff the moved notebook runs top to bottom.
 * How many orders the moved notebook has may differ, as flowR folds values along the text (`u <- runif(1, 5, 10)` above
 * `if (u < 4) x <- 1` tells the branch never runs) and drops the column needs the notebook as written misses.
 */
async function verifyReordering(parser: KnownParser, cells: readonly string[], format: NotebookFormat, most: number): Promise<void> {
	const facts = await factsOf(parser, cells, format);
	const works = new Set(everyOrder(facts).map(o => o.join(',')));
	const random = seedrandom(cells.join('|'));
	const all = permutations(cells.length);
	const tried = all.length <= most ? all : Array.from({ length: most }, () => all[Math.floor(random() * all.length)]);
	for(const order of tried) {
		const moved = await factsOf(parser, order.map(i => cells[i]), format);
		const runs = checkOrder(moved, topToBottom(moved)).every(f => f.missing.every(m => m.soft));
		assert.strictEqual(runs, works.has(order.join(',')), `moved into ${order.join(',')}, the notebook runs top to bottom iff the order works`);
	}
}

describe('Counting the orders of notebooks', withTreeSitter(parser => {
	describe('moving the cells into an order', () => {
		for(const format of ['script', 'rmd'] as const) {
			for(let seed = 100; seed < 130; seed++) {
				const cells = generated(seed);
				test(label(`${format} ${seed}: ${cells.join(' | ').replaceAll('\n', '; ')}`, ['notebook-working-orders', 'notebook-reorder'], ['other']), async() => {
					await verifyReordering(parser, cells, format, 8);
				});
			}
		}
		/* a cell starting with `#|` may not run at all (`eval = FALSE`), so it has no place in an order */
		for(const c of AuditCases.filter(c => c.files === undefined && !c.cells.some(cell => cell.startsWith('#|')))) {
			test(label(`audit ${c.name}`, ['notebook-working-orders', 'notebook-reorder'], ['other']), async() => {
				await verifyReordering(parser, c.cells, 'rmd', 24);
			});
		}
	});
	describe('generated notebooks', () => {
		for(const format of ['script', 'rmd'] as const) {
			for(let seed = 0; seed < 45; seed++) {
				const cells = generated(seed);
				test(label(`${format} ${seed}: ${cells.join(' | ').replaceAll('\n', '; ')}`, ['notebook-order-count', 'notebook-working-orders'], ['other']), async() => {
					verifyCounts(await factsOf(parser, cells, format));
				});
			}
		}
	});
	describe('the audit notebooks', () => {
		for(const c of AuditCases.filter(c => c.files === undefined)) {
			test(label(c.name, ['notebook-order-count', 'notebook-working-orders'], ['other']), async() => {
				verifyCounts(await factsOf(parser, c.cells, 'rmd'));
			});
		}
	});
}));
