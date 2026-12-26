import type { BaseQueryFormat, BaseQueryResult } from '../../base-query-format';
import type { AstIdMap } from '../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import type { SupportedQuery } from '../../query';
import { summarizeIdsIfTooLong } from '../../query-print';
import { queryAlias } from '../../query-alias';
import { NormalizedAstQueryDefinition } from '../normalized-ast-query/normalized-ast-query-format';

/** Alias of the {@link NormalizedAstQuery}, reporting only the `idMap` of the normalized AST. */
export interface IdMapQuery extends BaseQueryFormat {
	readonly type: 'id-map';
}

export interface IdMapQueryResult extends BaseQueryResult {
	readonly idMap: AstIdMap;
}

export const IdMapQueryDefinition = queryAlias<IdMapQuery, IdMapQueryResult, typeof NormalizedAstQueryDefinition>({
	type:      'id-map',
	title:     'Id-Map Query',
	aliasOf:   { type: 'normalized-ast' },
	of:        NormalizedAstQueryDefinition,
	note:      'only its `idMap`',
	toResult:  ({ normalized }) => ({ idMap: normalized.idMap }),
	summarize: (formatter, { idMap }) => [`   ╰ Id List: {${summarizeIdsIfTooLong(formatter, Array.from(idMap.keys()))}}`]
}) satisfies SupportedQuery<'id-map'>;
