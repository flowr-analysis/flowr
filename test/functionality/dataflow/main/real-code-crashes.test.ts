import { assert, describe, test } from 'vitest';
import { withTreeSitter } from '../../_helper/shell';
import { analyze } from '../../_helper/analyzer';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { Resolve } from '../../../../src/dataflow/environments/resolve-helper';

/* code of CRAN vignettes the dataflow analysis crashed on */
describe('Code the dataflow once crashed on', withTreeSitter(parser => {
	const cases: Readonly<Record<string, string>> = {
		'a data frame piped into an in-place setter':      'library(data.table)\nd <- data.frame(a = 1)\nd |> setDT()',
		'calls named like members of a JavaScript object': 'toString(1); valueOf(2); constructor <- 1; hasOwnProperty <- function() 1\nhasOwnProperty(); print(constructor)'
	};
	for(const [name, code] of Object.entries(cases)) {
		test(name, async() => {
			const { graph } = await (await analyze(parser, code)).dataflow();
			assert.isAbove(graph.vertices(true).toArray().length, 0);
		});
	}
	test('writes into an environment by functions a sourced file defines', async() => {
		const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'flowr-source-'));
		fs.writeFileSync(path.join(dir, 'lib.R'), 'e <- new.env()\nassign("a", list(), envir = e)\nreg <- function(id) {\n  l <- get("a", envir = e)\n  assign("a", l, pos = e)\n}\ncap <- function(id) get("a", envir = e)');
		fs.writeFileSync(path.join(dir, 'main.R'), `source("${path.relative(process.cwd(), path.join(dir, 'lib.R'))}")\n${Array.from({ length: 12 }, (_, i) => `reg("f${i}")\ncap("f${i}")`).join('\n')}`);
		try {
			const { environment } = await (await analyze(parser, `file://${path.join(dir, 'main.R')}`)).dataflow();
			assert.isBelow(Resolve.byName('e', environment)?.length ?? 0, 50);
		} finally {
			fs.rmSync(dir, { recursive: true, force: true });
		}
	}, 30_000);
}));
