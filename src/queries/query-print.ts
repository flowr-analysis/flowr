import { SourceLocation, SourceRange } from '../util/range';
import { type OutputFormatter, bold, italic, markdownFormatter } from '../util/text/ansi';
import type { QueryResults } from './query';
import { NodeId } from '../r-bridge/lang-4.x/ast/model/processing/node-id';
import { textWithTooltip } from '../util/html-hover-over';
import type { CallContextQuerySubKindResult } from './catalog/call-context-query/call-context-query-format';
import { printAsMs } from '../util/text/time';
import type { AstIdMap, ParentInformation } from '../r-bridge/lang-4.x/ast/model/processing/decorate';
import type { ReadonlyFlowrAnalysisProvider } from '../project/flowr-analyzer';
import { RNode } from '../r-bridge/lang-4.x/ast/model/model';
import type { BulletLimits } from '../config';
import fs from 'fs';

/** The first line of a query's ascii summary: its name and how long it took (`plainMs` for a plain `ms` suffix). */
export function queryHeader(name: string, formatter: OutputFormatter, timing: number, plainMs = false): string {
	return `Query: ${bold(name, formatter)} (${plainMs ? `${timing.toFixed(0)}ms` : printAsMs(timing, 0)})`;
}

/** The bullet naming a function definition of an `inspect-*` summary with its location. */
export function functionBullet(id: NodeId, formatter: OutputFormatter, idMap: AstIdMap<ParentInformation>): string {
	return `  - Function ${bold(id, formatter)} (${SourceLocation.format(SourceLocation.fromNode(idMap.get(NodeId.normalize(id))))})`;
}

function nodeString(nodeId: NodeId | { id: NodeId, info?: object }, formatter: OutputFormatter, idMap: AstIdMap<ParentInformation>): string {
	const isObj = typeof nodeId === 'object' && nodeId !== null && 'id' in nodeId;
	const id = isObj ? nodeId.id : nodeId;
	const info = isObj ? nodeId.info : undefined;
	if(NodeId.isBuiltIn(id)) {
		return italic(NodeId.toPkgFn(id)?.join('::') ?? NodeId.fromBuiltIn(id), formatter) + (info ? ` (${JSON.stringify(info)})` : '');
	}
	if(id === NodeId.unknownGlobal) {
		return italic('unknown function', formatter);
	}
	const node = idMap.get(id);
	if(node === undefined) {
		return `${italic('unknown node', formatter)} ${id}${info ? ` (${JSON.stringify(info)})` : ''}`;
	}
	return `${italic('`' + (RNode.lexeme(node) ?? 'UNKNOWN').replace(/\s*\n\s*/g, ' ') + '`', formatter)} (L.${SourceRange.getStartLine(node.location)}${info ? ', ' + JSON.stringify(info) : ''})`;
}

function asciiCallContextHit({ id, calls = [], linkedIds = [], aliasRoots = [] }: CallContextQuerySubKindResult, formatter: OutputFormatter, idMap: AstIdMap<ParentInformation>): string {
	const withAll = (items: readonly (NodeId | { id: NodeId, info?: object })[], noun: string) => items.length > 0 ? ` with ${items.length} ${noun}${items.length > 1 ? 's' : ''} (${items.map(c => nodeString(c, formatter, idMap)).join(', ')})` : '';
	const node = idMap.get(id);
	/* that `mean(x)` calls `mean` is no news, only what the code does not tell is */
	const lexeme = node && RNode.lexeme(node);
	const targets = calls.filter(c => !NodeId.isBuiltIn(c) || !lexeme?.includes(NodeId.fromBuiltIn(c)));
	return node === undefined ? bold('UNKNOWN: ' + JSON.stringify({ calls, linkedIds }), formatter)
		: nodeString(id, formatter, idMap) + (targets.length > 0 ? ` → ${targets.map(c => nodeString(c, formatter, idMap)).join(', ')}` : '') + withAll(linkedIds, 'link') + withAll(aliasRoots, 'alias root');
}

/** Converts call context query results to an ASCII representation */
export function asciiCallContext(formatter: OutputFormatter, results: QueryResults<'call-context'>['call-context'], idMap: AstIdMap<ParentInformation>): string {
	const hits = (n: number) => `${n} hit${n === 1 ? '' : 's'}`;
	return Object.entries(results['kinds']).flatMap(([kind, { subkinds }]) => [
		`   ╰ ${bold(kind, formatter)} (${hits(Object.values(subkinds).reduce((acc, cur) => acc + cur.length, 0))}):`,
		...Object.entries(subkinds).flatMap(([subkind, values]) => [
			`     ╰ ${bold(subkind, formatter)} (${hits(values.length)}):`,
			...values.map(hit => `       ╰ ${asciiCallContextHit(hit, formatter, idMap)}`)
		])
	]).join('\n');
}

/**
 * Shortens every list of bullets in the `lines` of a summary to its limit, naming how many are left out. Bullets belong to one list
 * if they are indented alike below the same line, and the lines below a bullet left out are left out with it.
 */
export function limitBullets(lines: readonly string[], { bullets = 0, subbullets = 0 }: BulletLimits = {}): string[] {
	const result: string[] = [];
	const lists: { readonly indent: number, count: number }[] = [];
	const limitAt = (depth: number) => (depth === 0 ? bullets : subbullets) || Infinity;
	const isLeftOut = () => lists.some(({ count }, depth) => count > limitAt(depth));
	function closeListsBelow(indent: number) {
		for(let last = lists.at(-1); last !== undefined && last.indent > indent; last = lists.at(-1)) {
			lists.pop();
			const left = last.count - limitAt(lists.length);
			if(left > 0 && !isLeftOut()) {
				result.push(`${' '.repeat(last.indent)}... ${left} more (repl.query.limits.${lists.length === 0 ? 'bullets' : 'subbullets'})`);
			}
		}
	}
	for(const line of lines) {
		const indent = line.search(/\S|$/);
		closeListsBelow(indent);
		const list = lists.at(-1);
		if(list?.indent === indent) {
			list.count++;
		} else if(indent > 0) {
			lists.push({ indent, count: 1 });
		}
		if(!isLeftOut()) {
			result.push(line);
		}
	}
	closeListsBelow(0);
	return result;
}

/**
 * Summarizes a list of node IDs, shortening the output if it is too long
 * @example
 * ```ts
 * summarizeIdsIfTooLong(markdownFormatter, ['id1', 'id2', 'id3']);
 * // returns 'id1, id2, id3'
 * summarizeIdsIfTooLong(markdownFormatter, [<array of many ids>]);
 * // returns 'id1, id2, id3, ... (see JSON)' with a tooltip containing the full JSON array
 * ```
 */
export function summarizeIdsIfTooLong(formatter: OutputFormatter, ids: readonly NodeId[]) {
	const naive = ids.join(', ');
	if(naive.length <= 20) {
		return naive;
	}
	let acc = String(ids[0]);
	let i = 1;
	while(i < ids.length && acc.length <= 20) {
		acc += ', ' + ids[i++];
	}
	if(i < ids.length) {
		acc += ', ... (see JSON)';
	}
	return formatter === markdownFormatter ? textWithTooltip(acc, JSON.stringify(ids)) : acc;
}

/** The requested roots that do not exist, if the analyzer found no requests to analyze at all (`undefined` otherwise). */
export function missingRootsWithoutRequests(analyzer: ReadonlyFlowrAnalysisProvider): string[] | undefined {
	const files = analyzer.inspectContext().files;
	return !files.hasRequests() ? files.getRequestedRoots().filter(p => !fs.existsSync(p)) : undefined;
}
