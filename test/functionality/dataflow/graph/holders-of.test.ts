import { assert, describe, test } from 'vitest';
import { FlowrAnalyzerBuilder } from '../../../../src/project/flowr-analyzer-builder';
import { requestFromInput } from '../../../../src/r-bridge/retriever';
import { Dataflow } from '../../../../src/dataflow/graph/df-helper';
import { SlicingCriterion } from '../../../../src/slicing/criterion/parse';

describe('Holders of a value', () => {
	test.each<{ name: string, code: string, from: SlicingCriterion, to: SlicingCriterion, holds?: boolean }>([
		{ name: 'an alias', code: 'e <- new.env()\ng <- e\ng$a <- 1', from: '1@new.env', to: '3@g' },
		{ name: 'handed on by a second function', code: 'mk <- function() new.env()\nmk2 <- function() mk()\ne <- mk2()\ne$a <- 1', from: '1@new.env', to: '4@e' },
		{ name: 'read from outside the function', code: 'e <- new.env()\nget1 <- function() e\ng <- get1()\ng$a <- 1', from: '1@new.env', to: '4@g' },
		{ name: 'handed through one function twice', code: 'id <- function(x) x\ne <- new.env()\na <- id(e)\nb <- id(a)\nb$a <- 1', from: '2@new.env', to: '5@b' },
		{ name: 'from a parameter or from outside', code: 'e <- new.env()\nget1 <- function() e\nh <- function(x) { v <- if(u) x else get1()\n v }\nr <- h(1)\nh(e)\nr$a <- 1', from: '1@new.env', to: '7@r' },
		{ name: 'not the call handing over another value', code: 'id <- function(x) x\ne <- new.env()\nid(e)\nb <- id(1)\nb$a <- 1', from: '2@new.env', to: '5@b', holds: false }
	])('$name', async({ code, from, to, holds = true }) => {
		const analyzer = await new FlowrAnalyzerBuilder().setEngine('tree-sitter').build();
		analyzer.addRequest(requestFromInput(code));
		const { graph } = await analyzer.dataflow();
		const { idMap } = await analyzer.normalize();
		assert.strictEqual(Dataflow.holdersOf(graph, SlicingCriterion.parse(from, idMap)).has(SlicingCriterion.parse(to, idMap)), holds);
	});
});
