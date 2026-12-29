import { assert, describe, it } from 'vitest';
import { withTreeSitter } from '../../_helper/shell';
import { getAllLinkedFunctionDefinitions, sharedFunctionWalks } from '../../../../src/dataflow/internal/linker';
import { label } from '../../_helper/label';
import { NodeId } from '../../../../src/r-bridge/lang-4.x/ast/model/processing/node-id';
import { SlicingCriterion } from '../../../../src/slicing/criterion/parse';
import { Dataflow } from '../../../../src/dataflow/graph/df-helper';
import { EdgeType } from '../../../../src/dataflow/graph/edge';
import { analyze } from '../../_helper/analyzer';
import { FlowrConfig } from '../../../../src/config';

describe('Linked Function Definitions', withTreeSitter(ts => {
	function expectLinkedFns(lab: string, code: string, expect: Record<string, { fns?: string[], bi?: string[] }>) {
		it(label(lab, [], ['dataflow']), async() => {
			const a = await analyze(ts, code);
			const df = await a.dataflow();
			const idMap = (await a.normalize()).idMap;
			try {
				for(const [call, { fns, bi }] of Object.entries(expect)) {
					const callId = SlicingCriterion.tryParse(call, idMap) ?? call;
					const [lfns, lbi] = getAllLinkedFunctionDefinitions(new Set([callId]), df.graph);

					assert.deepStrictEqual(Array.from(lbi).sort(), (bi ?? []).sort(), `linked bi for call ${call}`);
					// decode linked function names
					const expected = (fns ?? []).map(n => SlicingCriterion.tryParse(n, idMap) ?? n).sort();
					assert.deepStrictEqual(Array.from(lfns, l => l.id).sort(), expected, `linked fns for call ${call}`);
				}
			} catch(e) {
				console.log(e);
				console.log('Code:\n' + code);
				console.log(Dataflow.visualize.mermaid.url(df.graph));
				throw e;
			}
		});
	}

	expectLinkedFns('one definition', 'x <- function(a) { a + 1 }', {
		'1@x': { fns: ['1@function'] }
	});
	expectLinkedFns('alias bi', 'x <- c', {
		'1@x': { bi: [NodeId.toBuiltIn('c')] }
	});
	expectLinkedFns('alias bi with sconst', 'if(u) c <- 3\nx <- c', {
		'2@x': { bi: [NodeId.toBuiltIn('c')] }
	});
	expectLinkedFns('one definition ho', 'x <- function(a) { a + 1 }\ny <- function() { x } \nh <- y()', {
		'3@h': { fns: ['1@function'] }
	});
	expectLinkedFns('hidden with get', 'x <- function(a) { a + 1 }\ny <- function() { get("x") } \nh <- y()', {
		'3@h': { fns: ['1@function'] }
	});
	expectLinkedFns('hidden with side-effect', 'y <- function() {\nx <<- function(a) { a + 1 } }\ny()\nh <- x', {
		'4@h': { fns: ['2@function'] }
	});
	expectLinkedFns('unreturned fn', 'y <- function() {\nfunction(); 2 }\nh <- y()', {
		'4@h': { fns: [] }
	});
	expectLinkedFns('multiple defs', 'x <- function(a) { a + 1 }\nk <- function() function() 2\ny <- function() { if(u) { x } else { k() } } \nh <- y()', {
		// `k` returns its inner function, so the second `function` of line 2 is the one that gets linked
		'4@h': { fns: ['1@function', '2@[2]function'] }
	});
	expectLinkedFns('double alias chain', 'f <- function() 1\ng <- f\nh <- g', {
		'3@h': { fns: ['1@function'] }
	});
	expectLinkedFns('indirected to no def', 'x <- function(a) { a + 1 }\ny <- x()', {
		'2@y': { fns: [] }
	});
	expectLinkedFns('what holds a function put into it, as a list does', `
ggp <- function(\`_x\` = NULL, ...) {
   e <- new.env(parent = emptyenv())
   x <- function() { eval('x') }
   e$a <- x
   e
}
example <- ggp("example", a,
  def = abc(),
  onDo = function(...) {
    foo()
  }
)
	`, {
		'8@example': { fns: ['4@function'] }
	});

	describe('while linking changes the graph', () => {
		/** a chain of aliases of the first of two functions, with more steps than `solver.limits.contextSensitiveSteps`, a walk gives up on telling calls apart */
		async function chain(length = 20, config = FlowrConfig.default()) {
			const a = await analyze(ts, `f1 <- function() 1\ng <- function() 2\nw <- 3\n${Array.from({ length }, (_, i) => `f${i + 2} <- f${i + 1}`).join('\n')}`, { config });
			const graph = (await a.dataflow()).graph;
			const idMap = (await a.normalize()).idMap;
			const id = (criterion: SlicingCriterion) => SlicingCriterion.tryParse(criterion, idMap) as NodeId;
			return { graph, id, ask: () => getAllLinkedFunctionDefinitions(new Set([id(`${length + 3}@f${length + 1}`)]), graph) };
		}
		it('a long walk sees what is linked since the last one', async() => {
			const { graph, id, ask } = await chain(1200);
			graph.withoutSharedTargetWalks(() => {
				assert.deepStrictEqual(Array.from(ask()[0], l => l.id), [id('1@function')]);
				graph.addEdge(id('3@w'), id('2@function'), EdgeType.Reads);
				assert.deepStrictEqual(Array.from(ask()[0], l => l.id), [id('1@function')], 'nothing on its way changed');
				graph.addEdge(id('1@f1'), id('3@w'), EdgeType.Reads);
				assert.sameMembers(Array.from(ask()[0], l => l.id), [id('1@function'), id('2@function')]);
			});
		});
		it('shared walks find the same once they may keep no more', async() => {
			const { graph, id } = await chain(200, FlowrConfig.setInConfig(FlowrConfig.default(), 'solver.limits', { sharedWalkStates: 10 }));
			assert.deepStrictEqual(Array.from(sharedFunctionWalks(graph).resolve(new Set([id('203@f201')]))[0], l => l.id), [id('1@function')]);
		});
		it('a walk is done anew once something it visited changes', async() => {
			const { graph, id, ask } = await chain();
			graph.withoutSharedTargetWalks(() => {
				ask();
				graph.addEdge(id('1@f1'), id('2@function'), EdgeType.Reads);
				assert.sameMembers(Array.from(ask()[0], l => l.id), [id('1@function'), id('2@function')]);
				graph.removeEdgeType(id('1@f1'), id('2@function'), EdgeType.Reads);
				assert.deepStrictEqual(Array.from(ask()[0], l => l.id), [id('1@function')]);
			});
		});
	});
}));