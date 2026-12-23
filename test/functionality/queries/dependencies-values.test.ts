import { assert, describe, test } from 'vitest';
import { withTreeSitter } from '../_helper/shell';
import { analyze } from '../_helper/analyzer';
import { type DependencyInfo, Unknown  } from '../../../src/queries/catalog/dependencies-query/dependencies-query-format';

describe('Values of dependencies', withTreeSitter(parser => {
	async function dependencies(code: string) {
		return (await (await analyze(parser, code)).query([{ type: 'dependencies' }])).dependencies;
	}
	const values = (infos: readonly DependencyInfo[]) => infos.map(i => i.value).sort();

	/* R numbers the devices from 2 on, a new one takes the first free number, and closing one goes on with the next number */
	test.each<[code: string, file: string | undefined]>([
		['pdf("a.pdf")\ncon <- file("x")\nclose(con)\nplot(1)', 'a.pdf'],
		['pdf("a.pdf")\npng("b.png")\nplot(1)', 'b.png'],
		['pdf("a.pdf")\npng("b.png")\ndev.off()\nplot(1)', 'a.pdf'],
		['pdf("a.pdf")\npng("b.png")\ndev.off(2)\nplot(1)', 'b.png'],
		['pdf("a.pdf")\npng("b.png")\nsvg("c.svg")\ndev.off()\nplot(1)', 'a.pdf'],
		['pdf("a.pdf")\npng("b.png")\ndev.set(2)\nplot(1)', 'a.pdf'],
		['pdf("a.pdf")\npng("b.png")\ndev.off(2)\nsvg("c.svg")\ndev.set(2)\nplot(1)', 'c.svg'],
		['pdf("a.pdf")\npng("b.png")\ngraphics.off()\nplot(1)', undefined]
	])('the device of the plot in %j', async(code, file) => {
		assert.deepStrictEqual((await dependencies(code)).visualize.map(v => v.savedTo), [file]);
	});

	test.each<[code: string, expected: string[]]>([
		['pacman::p_load(char = c("dplyr", "ggplot2"))', ['dplyr', 'ggplot2', 'pacman']],
		['library(paste0("dpl", "yr", recycle0 = FALSE), character.only = TRUE)', ['dplyr']],
		['f <- function(pkg, co) library(pkg, character.only = co)', [Unknown]],
		['library(dplyr, character.only = F)', ['dplyr']]
	])('the packages of %j', async(code, expected) => {
		assert.deepStrictEqual(values((await dependencies(code)).library), expected);
	});

	test.each<[code: string, expected: string[]]>([
		['if(u) x <- "a.csv" else x <- "b.csv"\nlapply(c(x, "c.csv"), read.csv)', ['a.csv', 'b.csv', 'c.csv']],
		['if(u) x <- "a.csv" else x <- "b.csv"\nread.csv(c(x, "c.csv"))', ['a.csv', 'b.csv', 'c.csv']],
		['x <- c("a.csv", "b.csv")\nread.csv(x[[-1]])', [Unknown]],
		['x <- c("a.csv", "b.csv")\nread.csv(x[[2]])', ['b.csv']]
	])('the files read by %j', async(code, expected) => {
		assert.deepStrictEqual(values((await dependencies(code)).read), expected);
	});
}));
