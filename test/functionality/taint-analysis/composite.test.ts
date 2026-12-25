import { describe, test } from 'vitest';
import { testCompositeTaintAnalysis, testTaintAnalysis } from './helper';
import { TaintFnCategory } from '../../../src/taint-analysis/function-categories';
import { TaintAnalysisDefinition } from '../../../src/taint-analysis/builder/taint-analysis-definition';
import { FiniteDomainBuilder } from '../../../src/taint-analysis/builder/domain';
import { Identifier } from '../../../src/dataflow/environments/identifier';
import { Bottom, Top } from '../../../src/abstract-interpretation/domains/lattice';
import { normalizationKnownConstant, ZScore } from '../../../src/taint-analysis/predefined/normalization';
import { randomnessAnalysis } from '../../../src/taint-analysis/predefined/randomness-analysis';
import type { TaintProduct } from '../../../src/taint-analysis/taint-visitor';
import type { ProductReduction } from '../../../src/abstract-interpretation/domains/partial-product-domain';

describe('Composite Taint Analysis', () => {
	describe('direct product of two custom analyses', () => {
		const TagA = Symbol('A');
		const TagB = Symbol('B');

		const domainA = new FiniteDomainBuilder<Top, Bottom, [Top, Bottom, typeof TagA]>()
			.addLeqOrder(Bottom, TagA)
			.addLeqOrder(TagA, Top)
			.build();
		const domainB = new FiniteDomainBuilder<Top, Bottom, [Top, Bottom, typeof TagB]>()
			.addLeqOrder(Bottom, TagB)
			.addLeqOrder(TagB, Top)
			.build();

		const alpha = TaintAnalysisDefinition.create('alpha', domainA).from()
			.through({ identifier: Identifier.make('c'), taint: TagA }).getPartialDefinition();
		const beta = TaintAnalysisDefinition.create('beta', domainB).from()
			.through({ identifier: Identifier.make('list'), taint: TagB }).getPartialDefinition();

		const composed = TaintAnalysisDefinition.compose('alpha-x-beta', [alpha, beta]);

		test('each component only tags its own source, the other is Top', async() => {
			await testCompositeTaintAnalysis(`
				x <- c(1, 2, 3)
				y <- list(1, 2, 3)`,
			composed,
			{
				'1@x': { alpha: TagA, beta: Top },
				'2@y': { alpha: Top, beta: TagB },
			});
		});
	});

	test('components keep the rules of their function categories', async() => {
		const Tag = Symbol('Tag');
		const domain = new FiniteDomainBuilder<Top, Bottom, [Top, Bottom, typeof Tag]>().addLeqOrder(Bottom, Tag).addLeqOrder(Tag, Top).build();
		const define = (name: string) => TaintAnalysisDefinition.create(name, domain).on(TaintFnCategory.pureComputer)
			.from({ identifier: Identifier.make('taint'), taint: Tag }).getPartialDefinition();
		const code = 'x <- taint()\ny <- sqrt(x)';
		await testTaintAnalysis(code, define('single'), { '2@y': Tag });
		await testCompositeTaintAnalysis(code, TaintAnalysisDefinition.compose('both', [define('a'), define('b')]), { '2@y': { a: Tag, b: Tag } });
	});

	describe('direct product of predefined scale and randomness analyses', () => {
		const composed = TaintAnalysisDefinition.compose('scale-x-randomness', [normalizationKnownConstant, randomnessAnalysis]);

		test('combines the per-node taint of both analyses', async() => {
			await testCompositeTaintAnalysis(`
				x <- scale(x)`,
			composed,
			{
				'1@x': { 'normalization-constant': ZScore, randomness: Top },
			});
		});
	});

	describe('reduced product of predefined scale and randomness analyses', () => {
		// reduction: once a value is z-score scaled, treat the randomness component as Bottom (a contrived interaction)
		const collapseRandomnessOnZScore: ProductReduction<TaintProduct> = value => {
			if(value['normalization-constant']?.value === ZScore && value['randomness'] !== undefined) {
				return { ...value, randomness: value['randomness'].bottom() };
			}
			return value;
		};

		const composed = TaintAnalysisDefinition.compose('scale-x-randomness-reduced', [normalizationKnownConstant, randomnessAnalysis], {
			reductions: [collapseRandomnessOnZScore]
		});

		test('the reduction refines the randomness component based on the scale component', async() => {
			await testCompositeTaintAnalysis(`
				x <- scale(x)`,
			composed,
			{
				'1@x': { 'normalization-constant': ZScore, randomness: Bottom },
			});
		});
	});
});
