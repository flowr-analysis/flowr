import Joi from 'joi';
import type { BaseQueryFormat, BaseQueryResult } from '../../base-query-format';
import type { SupportedQuery } from '../../query';
import { type SlicingCriteria, SlicingCriterion } from '../../../slicing/criterion/parse';
import type { NodeId } from '../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { SourceLocation } from '../../../util/range';
import { SliceDirection } from '../../../util/slice-direction';
import { isNotUndefined } from '../../../util/assert';
import { queryAlias } from '../../query-alias';
import { OriginQueryDefinition } from '../origin-query/origin-query-format';

/** Alias of the {@link OriginQuery} in forward direction, which takes several elements and answers criteria with locations. */
export interface AliasesQuery extends BaseQueryFormat {
	readonly type:      'aliases';
	readonly criteria?: SlicingCriteria;
	readonly id?:       NodeId[];
}
export interface AliasesQueryResult extends BaseQueryResult {
	readonly result: ([SlicingCriterion, SourceLocation[]] | [NodeId, NodeId[]])[];
}

export const AliasesQueryDefinition = {
	...queryAlias<AliasesQuery, AliasesQueryResult, typeof OriginQueryDefinition>({
		type:    'aliases',
		title:   'Aliases Query',
		aliasOf: { type: 'origin', direction: SliceDirection.Forward },
		of:      OriginQueryDefinition,
		note:    'for several elements at once, given as `criteria` (answered with locations) or as `id`',
		options: {
			criteria: Joi.array().items(Joi.string()).optional().description('The slicing criteria of the nodes we want to find the alias for, answered with locations.'),
			id:       Joi.array().items(Joi.number(), Joi.string()).optional().description('The NodeId of the nodes we want to find the alias for, answered with ids.')
		},
		toQueries: queries => queries.flatMap(({ criteria = [], id = [] }) => [...criteria, ...id.map(SlicingCriterion.fromId)].map(criterion => ({ criterion }))),
		toResult:  async({ results }, queries, { analyzer }) => {
			const { idMap } = await analyzer.normalize();
			const aliasesOf = (criterion: SlicingCriterion) => results[criterion]?.map(({ id }) => id) ?? [];
			return {
				result: queries.flatMap(({ criteria = [], id = [] }): AliasesQueryResult['result'] => [
					...criteria.map((c): [SlicingCriterion, SourceLocation[]] => [c, aliasesOf(c).map(a => SourceLocation.fromNode(idMap.get(a))).filter(isNotUndefined)]),
					...id.map((n): [NodeId, NodeId[]] => [n, aliasesOf(SlicingCriterion.fromId(n))])
				])
			};
		},
		summarize: (_formatter, { result }) => result.flatMap(([of, aliases]) =>
			[String(of), aliases.length === 0 ? '   ╰ has no aliases.' : `   ╰ has aliases ${aliases.map(a => `[${a.toString()}]`).join(', ')}`])
	}),
	completer:            undefined,
	flattenInvolvedNodes: (queryResults: BaseQueryResult): NodeId[] =>
		(queryResults as AliasesQueryResult).result.flatMap(([, aliases]) => (aliases as readonly (NodeId | SourceLocation)[]).filter((alias): alias is NodeId => !Array.isArray(alias)))
} as const satisfies SupportedQuery<'aliases'>;
