import { singleCriterionLineParser, type BaseQueryFormat, type BaseQueryResult } from '../../base-query-format';
import type { SupportedQuery } from '../../query';
import { sliceResultKeys } from '../slice-query-options';
import type { NodeId } from '../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { Dataflow } from '../../../dataflow/graph/df-helper';
import type { SlicingCriterion } from '../../../slicing/criterion/parse';
import { queryAlias } from '../../query-alias';
import { StaticSliceQueryDefinition } from '../static-slice-query/static-slice-query-format';
import Joi from 'joi';

/** Alias of the {@link StaticSliceQuery} with `provenance`, reporting only the ids. */
export interface ProvenanceQuery extends BaseQueryFormat {
	readonly type:          'provenance';
	/** The slicing criterion to use as a start */
	readonly criterion:     SlicingCriterion,
	/** Whether to stop on fdef boundaries */
	readonly restrictFdef?: boolean;
}

export interface ProvenanceQueryResult extends BaseQueryResult {
	/** Maps the requested criteria to the returned ids */
	results: Record<string, NodeId[]>
}

/** Checks whether the given argument represents a fdef boundary with an `f` suffix. */
export function fdefBoundaryParser(argument: string): boolean {
	const endBracket = argument.indexOf(')');
	return argument[endBracket + 1] === 'f';
}

export const ProvenanceQueryDefinition = {
	...queryAlias<ProvenanceQuery, ProvenanceQueryResult, typeof StaticSliceQueryDefinition>({
		type:    'provenance',
		title:   'Provenance Query',
		aliasOf: { type: 'static-slice', provenance: true, noReconstruction: true },
		of:      StaticSliceQueryDefinition,
		note:    'for one `criterion`, only the ids, and `withinFunction` is called `restrictFdef`',
		options: {
			criterion:    Joi.string().required().description('The slicing criterion to use, the only one of the `criteria`.'),
			restrictFdef: StaticSliceQueryDefinition.schema.extract('withinFunction')
		},
		toQueries: queries => {
			const keys = sliceResultKeys(queries, ({ criterion }) => criterion);
			return queries.map(({ criterion, restrictFdef }, i) => ({ criteria: [criterion], withinFunction: restrictFdef, name: keys[i] }));
		},
		toResult:  ({ results }) => ({ results: Object.fromEntries(Object.entries(results).map(([key, { slice }]) => [key, [...slice.result]])) }),
		summarize: async(_formatter, { results }, analyzer) => {
			const { graph } = await analyzer.dataflow();
			return Object.entries(results).flatMap(([key, ids]) => [
				`   ╰ Provenance for ${key}`,
				`     ╰ [Mermaid Url](${Dataflow.visualize.mermaid.url(Dataflow.reduceGraph(graph, new Set(ids)))})`
			]);
		}
	}),
	perQueryResults:      true,
	fromLine:             singleCriterionLineParser('provenance', 'provenance', line => ({ restrictFdef: fdefBoundaryParser(line[0]) })),
	syntax:               '@provenance (<criterion>)[f] <code | file://path>',
	flattenInvolvedNodes: (result: BaseQueryResult) => Object.values((result as ProvenanceQueryResult).results).flat()
} as const satisfies SupportedQuery<'provenance'>;
