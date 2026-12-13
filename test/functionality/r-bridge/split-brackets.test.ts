import { assert, describe, test } from 'vitest';
import { withTreeSitter } from '../_helper/shell';
import { joinClosingBrackets } from '../../../src/r-bridge/lang-4.x/tree-sitter/split-brackets';
import { analyze } from '../_helper/analyzer';

/* each pair parses to the same in R */
const Same: readonly (readonly [apart: string, joined: string])[] = [
	['x[[i] ]', 'x[[i]] '],
	['x[[i]\n  ]\ny', 'x[[i]]\n  \ny'],
	['x[[i] ] <- y[[j]  ]', 'x[[i]]  <- y[[j]]  '],
	['x[[y[[1] ] ] ]', 'x[[y[[1]]  ]] '],
	['x[y[[1] ] ]', 'x[y[[1]]  ]'],
	['x[[y[1] ] ]', 'x[[y[1] ]] '],
	['x[[f(a, "] ]")] ]', 'x[[f(a, "] ]")]] '],
	['x[["]"] ]', 'x[["]"]] '],
	['x[[i # [[ ] ]\n] ]', 'x[[i # [[ ] ]\n]] '],
	['x[[r"(] ])"] ]', 'x[[r"(] ])"]] '],
	['x[[`a] ]`] ]', 'x[[`a] ]`]] '],
	['x[[a %[[% b] ]', 'x[[a %[[% b]] '],
	['x[[{ a[1] }] ]', 'x[[{ a[1] }]] ']
];

describe('The closing brackets of `[[` may be apart', withTreeSitter(parser => {
	test.each(Same)('%j', async(apart, joined) => {
		assert.strictEqual(joinClosingBrackets(apart), joined);
		const ast = await (await analyze(parser, `${apart}\nf <- function(x) x`)).normalize();
		assert.isNotTrue(ast.hasError);
		assert.isTrue(ast.idMap.values().some(n => n.lexeme === 'f'), 'what follows is kept');
	});

	test.each(['x[[i]]', 'x[y[i] ]', 'x[y[[i]] ]', 'x[[y[i]]]', '"x[[i] ]"', '# x[[i] ]', 'x[[i', ']] ]', ''])('%j is left as it is', code => {
		assert.isUndefined(joinClosingBrackets(code));
	});

	test('an error elsewhere is still one', async() => {
		assert.isTrue((await (await analyze(parser, 'x[[i] ]\ny <- )')).normalize()).hasError);
	});
}));
