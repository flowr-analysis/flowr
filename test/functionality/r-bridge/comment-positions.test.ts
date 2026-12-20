import { assert, describe, test } from 'vitest';
import { withTreeSitter } from '../_helper/shell';
import { analyze } from '../_helper/analyzer';
import { RNode } from '../../../src/r-bridge/lang-4.x/ast/model/model';
import { RExpressionList } from '../../../src/r-bridge/lang-4.x/ast/model/nodes/r-expression-list';
import { NodeId } from '../../../src/r-bridge/lang-4.x/ast/model/processing/node-id';

describe('Comments between the parts of a construct', withTreeSitter(parser => {
	/** the types and lexemes of every node but the comments, which is what the code means */
	async function shapeOf(code: string): Promise<string[]> {
		const ast = await (await analyze(parser, code)).normalize();
		const shape: string[] = [];
		RNode.visitAst(ast.ast.files.map(f => f.root), n => {
			shape.push(`${n.type} ${RExpressionList.is(n) ? '' : NodeId.recoverName(n.info.id, ast.idMap) ?? ''}`);
			return false;
		});
		return shape;
	}

	test.each([
		['f <- function(x)\n# hi\n{ stop(x) }', 'f <- function(x)\n{ stop(x) }'],
		['f <- function() # hi\n# there\nstop("a")', 'f <- function()\nstop("a")'],
		['f <- \\(x) # hi\nx', 'f <- \\(x)\nx'],
		['f <- function(x # hi\n= 2) x', 'f <- function(x\n= 2) x'],
		['f <- function(x = # hi\n2) x', 'f <- function(x =\n2) x'],
		['x$ # hi\na', 'x$\na'],
		['f <- function # hi\n(x) x', 'f <- function\n(x) x'],
		['f <- function(x, # hi\n y) x', 'f <- function(x,\n y) x'],
		['f <- function( # hi\nx) x', 'f <- function(\nx) x'],
		['x@ # hi\na', 'x@\na'],
		['pkg:: # hi\na', 'pkg::\na'],
		['pkg::a( # hi\n1)', 'pkg::a(\n1)'],
		['f(a = # hi\n1)', 'f(a =\n1)'],
		['f(a # hi\n= 1)', 'f(a\n= 1)'],
		['f(1 # hi\n, 2)', 'f(1\n, 2)'],
		['- # hi\n1', '-\n1'],
		['! # hi\nx', '!\nx'],
		['1 + # hi\n2', '1 +\n2'],
		['x <- # hi\n2', 'x <-\n2'],
		['x |> # hi\nf()', 'x |>\nf()'],
		['y ~ # hi\nx', 'y ~\nx'],
		['~ # hi\nx', '~\nx'],
		['( # hi\nx)', '(\nx)'],
		['(x # hi\n)', '(x\n)'],
		['x[ # hi\n1]', 'x[\n1]'],
		['x[1 # hi\n, 2]', 'x[1\n, 2]'],
		['x[[ # hi\n1]]', 'x[[\n1]]'],
		['x[[1 # hi\n]]', 'x[[1\n]]'],
		['if( # hi\na) b', 'if(\na) b'],
		['if(a # hi\n) b', 'if(a\n) b'],
		['if(a) # hi\nb', 'if(a)\nb'],
		['if(a) b else # hi\nc', 'if(a) b else\nc'],
		['{ if(a) b # hi\nelse c }', '{ if(a) b\nelse c }'],
		['while( # hi\na) b', 'while(\na) b'],
		['while(a # hi\n) b', 'while(a\n) b'],
		['while(a) # hi\nb', 'while(a)\nb'],
		['for( # hi\ni in x) b', 'for(\ni in x) b'],
		['for(i # hi\nin x) b', 'for(i\nin x) b'],
		['for(i in # hi\nx) b', 'for(i in\nx) b'],
		['for(i in x # hi\n) b', 'for(i in x\n) b'],
		['for(i in x) # hi\nb', 'for(i in x)\nb'],
		['repeat # hi\nb', 'repeat\nb'],
		['if # hi\n(a) b', 'if\n(a) b'],
		['while # hi\n(a) b', 'while\n(a) b'],
		['for # hi\n(i in x) b', 'for\n(i in x) b'],
		['{ # hi\na }', '{\na }'],
	])('%j reads as %j', async(commented, plain) => {
		assert.deepStrictEqual(await shapeOf(commented), await shapeOf(plain));
	});
}));
