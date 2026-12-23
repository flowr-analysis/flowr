import { RString } from '../../../r-bridge/lang-4.x/ast/model/nodes/r-string';
import type { ReplCodeCommand } from './repl-main';
import { type OutputFormatter, FontStyles } from '../../../util/text/ansi';
import { type JsonEntry, convertPreparedParsedData, prepareParsedData } from '../../../r-bridge/lang-4.x/ast/parser/json/format';
import { extractLocation, getTokenType } from '../../../r-bridge/lang-4.x/ast/parser/main/normalize-meta';
import type Parser from 'web-tree-sitter';
import type { SyntaxNode } from 'web-tree-sitter';
import { type ParseStepOutputSingleFile, ParserName } from '../../../r-bridge/parser';
import { FlowrFile } from '../../../project/context/flowr-file';

type DepthList =  { depth: number, node: JsonEntry, leaf: boolean }[];

/** shared pre-order-to-depth-list traversal, `toEntry` converts a node and `children` reads its (mutable) child array */
function toDepthList<T>(root: T, toEntry: (node: T) => JsonEntry, children: (node: T) => T[]): DepthList {
	const visit: { depth: number, node: T }[] = [{ depth: 0, node: root }];
	const result: DepthList = [];

	while(visit.length > 0) {
		const current = visit.pop();
		if(current === undefined) {
			continue;
		}

		const kids = children(current.node);

		result.push({ depth: current.depth, node: toEntry(current.node), leaf: kids.length === 0 });
		kids.reverse();

		const nextDepth = current.depth + 1;

		for(const c of kids) {
			visit.push({ depth: nextDepth, node: c });
		}
	}
	return result;
}

function toDepthMap(entry: JsonEntry): DepthList {
	return toDepthList(entry, e => e, e => e.children);
}

/** The parser gives what it expected but did not find as an empty node. */
function labelOf(this: void, node: Parser.SyntaxNode): string {
	return node.isMissing ? `missing ${node.type}` : node.type;
}

function treeSitterToJsonEntry(node: Parser.SyntaxNode): JsonEntry {
	return {
		token:    labelOf(node),
		children: [],
		text:     node.text,
		id:       node.id,
		parent:   node.parent?.id ?? -1,
		terminal: node.isNamed,
		line1:    node.startPosition.row + 1,
		col1:     node.startPosition.column + 1,
		line2:    node.endPosition.row + 1,
		col2:     node.endPosition.column + 1
	};
}

function treeSitterToDepthList(node: Parser.SyntaxNode): DepthList {
	return toDepthList(node, treeSitterToJsonEntry, n => n.children);
}

function lastElementInNesting(i: number, list: Readonly<DepthList>, depth: number): boolean {
	for(let j = i + 1; j < list.length; j++) {
		if(list[j].depth < depth) {
			return true;
		}
		if(list[j].depth === depth) {
			return false;
		}
	}
	// only more deeply nested come after
	return true;
}

function initialIndentation(i: number, depth: number, deadDepths: Set<number>, nextDepth: number, list: Readonly<DepthList>, f: OutputFormatter): string {
	let result = `${i === 0 ? '' : '\n'}${f.getFormatString({ style: FontStyles.Faint })}`;
	// we know there never is something on the same level as the expression list
	for(let d = 1; d < depth; d++) {
		result += deadDepths.has(d) ? '  ' : '│ ';
	}

	if(nextDepth < depth) {
		result += '╰ ';
	} else if(i > 0) {
		// check if we are maybe the last one with this depth until someone with a lower depth comes around
		const isLast = lastElementInNesting(i, list, depth);
		result += isLast ? '╰ ' : '├ ';
		if(isLast) {
			deadDepths.add(depth);
		}
	}
	return result;
}

function retrieveLocationString(locationRaw: JsonEntry) {
	const extracted = extractLocation(locationRaw);
	if(extracted[0] === extracted[2] && extracted[1] === extracted[3]) {
		return ` (${extracted[0]}:${extracted[1]})`;
	} else if(extracted[0] === extracted[2]) {
		return ` (${extracted[0]}:${extracted[1]}─${extracted[3]})`;
	} else {
		return ` (${extracted[0]}:${extracted[1]}─${extracted[2]}:${extracted[3]})`;
	}
}

function depthListToTextTree(list: Readonly<DepthList>, f: OutputFormatter): string {
	let result = '';

	const deadDepths = new Set<number>();
	let i = 0;
	for(const { depth, node, leaf } of list) {
		if(depth > 10) {
			result += '...';
			break;
		}
		const nextDepth = i + 1 < list.length ? list[i + 1].depth : 0;

		deadDepths.delete(depth);
		result += initialIndentation(i, depth, deadDepths, nextDepth, list, f);

		result += f.reset();

		const content = node.text;
		const location = retrieveLocationString(node);

		const type = getTokenType(node);

		if(leaf) {
			const suffix = `${f.format(content ? JSON.stringify(content) : '', { style: FontStyles.Bold })}${f.format(location, { style: FontStyles.Italic })}`;
			result += `${type} ${suffix}`;
		} else {
			result += f.format(type, { style: FontStyles.Bold });
		}

		i++;
	}
	return result;
}

function findErrors(node: SyntaxNode): SyntaxNode[] {
	const errors: SyntaxNode[] = [];

	if(node.type === 'ERROR' || node.isMissing) {
		errors.push(node);
	}

	for(const child of node.children) {
		errors.push(...findErrors(child));
	}

	return errors;
}

export const parseCommand: ReplCodeCommand = {
	description:   'Prints ASCII Art of the parsed, unmodified AST',
	isCodeCommand: true,
	usageExample:  ':parse',
	aliases:       ['p'],
	script:        false,
	argsParser:    (line: string) => {
		return {
			// Threat the whole input line as R code
			rCode:     RString.unquote(line.trim()),
			remaining: []
		};
	},
	fn: async({ output, analyzer }) => {
		const result = (await analyzer.parse()).files;
		const parserInfo = analyzer.parserInformation();

		if(parserInfo.name === ParserName.Shell) {
			for(const { parsed, filePath } of result as ParseStepOutputSingleFile<string>[]) {
				if(filePath && filePath !== FlowrFile.INLINE_PATH) {
					output.stdout(output.formatter.format(`File: ${filePath}\n`, { style: FontStyles.Underline }));
				}
				const object = toDepthMap(convertPreparedParsedData(prepareParsedData(parsed)));
				output.stdout(depthListToTextTree(object, output.formatter));
			}
		} else {
			// print the tree-sitter ast
			for(const { parsed, filePath } of result as ParseStepOutputSingleFile<Parser.Tree>[]) {
				if(filePath && filePath !== FlowrFile.INLINE_PATH) {
					output.stdout(output.formatter.format(`File: ${filePath}\n`, { style: FontStyles.Underline }));
				}
				const object = treeSitterToDepthList(parsed.rootNode);
				output.stdout(depthListToTextTree(object, output.formatter));
				if(parsed.rootNode.hasError) {
					output.stdout(output.formatter.format('\n\nThe parsed AST contains errors, enable lax mode to normalize partially!\n', { style: FontStyles.Italic }));
					// print the error nodes grouped by line:
					const errors = findErrors(parsed.rootNode);
					const errorsByLine = new Map<number, SyntaxNode[]>();
					for(const error of errors) {
						const line = error.startPosition.row + 1;
						if(!errorsByLine.has(line)) {
							errorsByLine.set(line, []);
						}
						errorsByLine.get(line)?.push(error);
					}
					output.stdout(output.formatter.format('Errors by line:\n', { style: FontStyles.Bold }));
					for(const [line, nodes] of Array.from(errorsByLine.entries()).sort((a, b) => a[0] - b[0])) {
						output.stdout(output.formatter.format(`  Line ${line}: ${nodes.map(labelOf).join(', ')}`, { style: FontStyles.Italic }));
					}
				}
			}
		}
	}
};
