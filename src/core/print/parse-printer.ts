import type { SyntaxNode, Tree } from 'web-tree-sitter';
import { type QuadSerializationConfiguration, serialize2quads } from '../../util/quads';
import { convertPreparedParsedData, prepareParsedData } from '../../r-bridge/lang-4.x/ast/parser/json/format';
import type { MergeableRecord } from '../../util/objects';

function toRecord({ type, text, children, startPosition: start, endPosition: end }: SyntaxNode): MergeableRecord {
	return {
		type,
		location: [start.row + 1, start.column + 1, end.row + 1, end.column],
		...(children.length === 0 ? { text } : { children: children.map(toRecord) })
	};
}

/**
 * Serialize parsed R code to quads, be it the parse data of the R shell or the syntax tree of tree-sitter
 * @see {@link serialize2quads}
 * @see {@link QuadSerializationConfiguration}
 */
export function parseToQuads(parsed: string | Tree, config: QuadSerializationConfiguration): string {
	return serialize2quads(typeof parsed === 'string' ? convertPreparedParsedData(prepareParsedData(parsed)) : toRecord(parsed.rootNode), config);
}
