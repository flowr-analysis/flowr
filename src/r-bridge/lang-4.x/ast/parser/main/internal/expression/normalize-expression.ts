import type { NormalizerData } from '../../normalizer-data';
import { getWithTokenType, retrieveMetaStructure } from '../../normalize-meta';
import { tryNormalizeAccess } from '../normalize-access';
import { partitionArray } from '../../../../../../../util/collections/arrays';
import type { RNode } from '../../../../model/model';
import { normalizeExpressions, splitComments } from '../structure/normalize-expressions';
import { tryNormalizeFunctionCall } from '../functions/normalize-call';
import { tryNormalizeFunctionDefinition } from '../functions/normalize-definition';
import { RType } from '../../../../model/type';
import { normalizeComment } from '../other/normalize-comment';
import type { JsonEntry } from '../../../json/format';
import { RDelimiter } from '../../../../model/nodes/info/r-delimiter';
import { RComment } from '../../../../model/nodes/r-comment';

/**
 * Returns an expression list if there are multiple children, otherwise returns the single child directly with no expr wrapper
 * @param data  - The data used by the parser (see {@link NormalizerData})
 * @param entry - The JSON object to extract the meta-information from
 */
export function normalizeExpression(data: NormalizerData, entry: JsonEntry): RNode {

	const { content, location } = retrieveMetaStructure(entry);

	const childrenSource = entry.children;
	const typed = getWithTokenType(childrenSource);

	const { others, comments } = splitComments(typed);

	const childData: NormalizerData = { ...data, currentRange: location, currentLexeme: content };

	const special = tryNormalizeFunctionCall(childData, others)
		?? tryNormalizeAccess(childData, others)
		?? tryNormalizeFunctionDefinition(childData, others);
	if(special !== undefined) {
		special.info.adToks = [...special.info.adToks ?? [], ...comments.map(x => normalizeComment(data, x.content))];
		return special;
	}

	const children = normalizeExpressions(childData, childrenSource);

	const [delimiters, nodes] = partitionArray(children, x => RDelimiter.is(x) || RComment.is(x));

	if(nodes.length === 1) {
		const result = nodes[0] as RNode;
		result.info.adToks = result.info.adToks ? result.info.adToks.concat(delimiters) : delimiters.slice();
		return result;
	} else {
		return {
			type:     RType.ExpressionList,
			grouping: undefined,
			location,
			children: nodes as RNode[],
			lexeme:   content,
			info:     { fullRange: childData.currentRange, adToks: delimiters, fullLexeme: childData.currentLexeme }
		};
	}
}
