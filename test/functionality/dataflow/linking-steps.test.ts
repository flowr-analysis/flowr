import { assert, describe, test, vi } from 'vitest';
import { FlowrAnalyzerBuilder } from '../../../src/project/flowr-analyzer-builder';
import { requestFromInput } from '../../../src/r-bridge/retriever';
import { DataflowGraph } from '../../../src/dataflow/graph/graph';
import { DerivedAnswers, EdgeChanges } from '../../../src/dataflow/graph/graph-view';
import { Dataflow } from '../../../src/dataflow/graph/df-helper';

/** Jobs registering their methods with a queue which runs whatever it holds, so each of its calls may run every method on every instance. */
function jobQueue(jobs: number): string {
	return `
Queue <- R6::R6Class("Queue", public = list(todo = list(), last = NULL,
	add = function(f) { self$todo <- c(self$todo, f); self$last <- f; invisible(self) },
	run = function() { for(f in self$todo) f(); self$last() }
))
q <- Queue$new()
${Array.from({ length: jobs }, (_, i) => `
Job${i} <- R6::R6Class("Job${i}", public = list(n = 0, queue = NULL,
	go = function() { self$n <- self$n + 1; self$queue <- q$add(self$go); q$add(function() self$done(self)); self },
	done = function(x) { self$n <- x$n; self$queue$run(); x }
))
job${i} <- Job${i}$new()
job${i}$go()$done(job${i})`).join('\n')}
q$run()`;
}

/** Instances handed on through a shared environment. */
function registry(instances: number): string {
	return `
reg <- new.env()
keep <- function(x) { reg$all <- x; reg$all }
${Array.from({ length: instances }, (_, i) => `
Peer${i} <- R6::R6Class("Peer${i}", public = list(n = 0, peer = NULL,
	go = function() { self$n <- 1; self$peer <- keep(self); self$peer$done(self); self },
	done = function(x) { self$n <- x; self$peer <- keep(x); self$peer$go(); x }
))
p${i} <- Peer${i}$new()
keep(p${i})$go()$done(keep(p${i}))`).join('\n')}`;
}

async function graphOf(code: string): Promise<DataflowGraph> {
	const analyzer = await new FlowrAnalyzerBuilder().setEngine('tree-sitter').build();
	analyzer.addRequest(requestFromInput(code));
	return (await analyzer.dataflow()).graph;
}

/** Has every question start over, as if nothing was known from an earlier one. */
function forgetViews(): void {
	const shared = vi.spyOn(DataflowGraph.prototype, 'view');
	const view = shared.getMockImplementation();
	shared.mockImplementation(function(this: DataflowGraph, kind) {
		/* a count of changes is all it is by being kept */
		return kind as unknown === EdgeChanges && view !== undefined ? view.call(this, kind) : new kind(this);
	});
	vi.spyOn(DerivedAnswers.prototype, 'answer').mockImplementation((_known, _key, make) => make(new Set()));
}

describe.sequential('Linking methods to the instances they may run on', () => {
	test.each([['a job queue', jobQueue(4)], ['a registry', registry(4)]])('%s: what is kept between the walks does not change the graph', async(_, code) => {
		const kept = await graphOf(code);
		forgetViews();
		try {
			const anew = await graphOf(code);
			const difference = Dataflow.diffGraphs({ graph: kept, name: 'kept' }, { graph: anew, name: 'anew' });
			assert.isTrue(difference.isEqual(), difference.comments()?.join('\n'));
		} finally {
			vi.restoreAllMocks();
		}
	});

	test('a new edge does not make the walks start over', async() => {
		const stepsFor = async(jobs: number) => {
			const looks = vi.spyOn(DataflowGraph.prototype, 'edgesTo');
			try {
				await graphOf(jobQueue(jobs));
				return looks.mock.calls.length;
			} finally {
				looks.mockRestore();
			}
		};
		const few = await stepsFor(6);
		const twice = await stepsFor(12);
		assert.isBelow(twice, 5 * few, 'twice the jobs give four times the pairs of a call and a method');
	});
});
