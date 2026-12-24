import type { RShell } from '../../r-bridge/shell';
import type Joi from 'joi';
import {
	type Queries,
	type Query,
	type QueryExample,
	type SupportedQuery,
	type SupportedQueryTypes,
	queryWikiPage,
	SupportedQueries,
	aliasedQueryType,
	mainQueryTypes,
	queryAliases,
	asciiSummaryOfQueryResult
} from '../../queries/query';
import { SupportedVirtualQueries, type SupportedVirtualQueryTypes } from '../../queries/virtual-query/virtual-queries';
import { autoGenHeader } from './doc-auto-gen';
import { section } from './doc-structure';
import { guard } from '../../util/assert';
import path from 'path';
import { jsonReplacer } from '../../util/json';
import { markdownFormatter } from '../../util/text/ansi';
import { FlowrWikiBaseRef } from './doc-files';
import type { VirtualCompoundConstraint } from '../../queries/virtual-query/compound-query';
import { codeBlock, jsonWithLimit } from './doc-code';
import { docTook } from './doc-timings';
import { FlowrAnalyzerBuilder } from '../../project/flowr-analyzer-builder';
import { FlowrInlineTextFile } from '../../project/context/flowr-file';
import { getReplCommand } from './doc-cli-option';
import type { SlicingCriteria } from '../../slicing/criterion/parse';
import type { GeneralDocContext } from '../wiki-mk/doc-context';
import type { KnownParser } from '../../r-bridge/parser';
import { fileProtocol, requestFromInput } from '../../r-bridge/retriever';
import { uniqueArray } from '../../util/collections/arrays';
import ts from 'typescript';
import { getTypePathLink, getTypesFromFolder, type TypeElementInSource } from './doc-types';
import { Mermaid } from '../../util/mermaid/mermaid';

const QueryDocFile = 'src/documentation/wiki-query.ts';

export interface ShowQueryOptions {
	readonly showCode?:       boolean;
	readonly collapseResult?: boolean;
	/** whether to add the detailed JSON results besides the prettified ones (default: true) */
	readonly withJson?:       boolean;
	readonly shorthand?:      string;
	readonly ctx?:            GeneralDocContext;
	/** additional in-memory files registered before the request, e.g. the targets of `source(...)` calls; a `code` of `file://<name>` analyzes one of them */
	readonly files?:          readonly { readonly name: string, readonly content: string }[];
	/** hook to configure the analyzer, e.g. to pin a version so the generated output does not follow the generating machine */
	readonly prepare?:        (builder: FlowrAnalyzerBuilder) => void;
}

/** Visualizes a query and its results in markdown format. */
export async function showQuery<
	Base extends SupportedQueryTypes,
	VirtualArguments extends VirtualCompoundConstraint<Base> = VirtualCompoundConstraint<Base>
>(
	parser: KnownParser, code: string | readonly string[],
	queries: Queries<Base, VirtualArguments>,
	{ showCode, collapseResult, withJson = true, shorthand, ctx, files, prepare }: ShowQueryOptions = {}
): Promise<string> {
	const now = performance.now();
	const builder = new FlowrAnalyzerBuilder().setParser(parser);
	prepare?.(builder);
	const analyzer = await builder.build();
	for(const file of files ?? []) {
		analyzer.addFile(new FlowrInlineTextFile(file.name, file.content));
	}
	/* code naming one of the files above analyzes that file, as a package's code is analyzed */
	for(const c of typeof code === 'string' ? [code] : code) {
		analyzer.addRequest(files?.some(f => `${fileProtocol}${f.name}` === c) ? requestFromInput(c) : c);
	}
	const results = await analyzer.query(queries);
	const duration = performance.now() - now;

	const metaInfo = `
The analysis${docTook(duration)} ran (including parsing and normalization and the query) within the generation environment.
	`.trim();

	const str = JSON.stringify(queries, jsonReplacer, ' ');
	const shown = `

${codeBlock('json', str.split('\n').join(' ').replace(/([{[])\s{2,}/g, '$1 ').replace(/\s{2,}([\]}])/g, ' $1'))}

${(function() {
	if((queries.length === 1 && Object.keys(queries[0]).length === 1) || shorthand) {
		return `(This can be shortened to \`@${queries[0].type}${shorthand ? ' ' + shorthand : ''}\` when used with the REPL command ${getReplCommand('query')}).`;
	} else {
		return '';
	}
})()}

${collapseResult ? ' <details> <summary style="color:gray">Show Results</summary>' : ''}

${collapseResult ? '' : '_Results (prettified and summarized):_'}

${
	await asciiSummaryOfQueryResult(markdownFormatter, duration, results, analyzer, queries)
}

${withJson ? `<details> <summary style="color:gray">Show Detailed Results as Json</summary>

${collapseResult ? '' : `${metaInfo}

The JSON contains the ids of the nodes in question (see the ${ctx ? ctx.linkPage('wiki/Interface', 'Interface') : `[Interface](${FlowrWikiBaseRef}/Interface)`} wiki page).`}

${jsonWithLimit(results)}

</details>
` : ''}

${
	showCode ? `
<details> <summary style="color:gray">Original Code</summary>

${codeBlock('r', typeof code === 'string' ? code : code.join('\n'))}

</details>
	` : ''
}

${collapseResult ? '</details>' : ''}

	`;
	/* a worked example of a query page shows only what it adds, without the blank lines of the parts it leaves out */
	return collapseResult ? shown.replace(/\n\s*\n(\s*\n)+/g, '\n\n').trim() + '\n' : shown;
}

export interface QueryDocumentation {
	/** only for virtual queries, active ones carry their {@link SupportedQuery.title} */
	readonly name?:            string;
	readonly type:             'virtual' | 'active';
	readonly shortDescription: string;
	readonly buildExplanation: (shell: RShell, ctx: GeneralDocContext) => string | Promise<string>;
}

export const RegisteredQueries = { 'active': new Map<string, QueryDocumentation>(), 'virtual': new Map<string, QueryDocumentation>() };

/** Registers a new documentation for a query. */
export function registerQueryDocumentation(query: SupportedQueryTypes | SupportedVirtualQueryTypes, doc: QueryDocumentation) {
	const map = RegisteredQueries[doc.type];
	if(map.has(query)) {
		throw new Error(`Query ${query} already registered`);
	}
	map.set(query, doc);
}

/** Registers the documentation of an active query, see {@link registerQueryDocumentation}. */
export function registerActiveQuery(query: SupportedQueryTypes, shortDescription: string, buildExplanation: QueryDocumentation['buildExplanation']) {
	registerQueryDocumentation(query, { type: 'active', shortDescription, buildExplanation });
}

/**
 * Creates a REPL shorthand for the given slicing criteria and R code (`f` requests a forward slice,
 * `i` inlines resolvable `source()` calls into the reconstruction; the flags may be combined as `fi`).
 */
export function sliceQueryShorthand(criteria: SlicingCriteria, code: string, forward?: boolean, inline?: boolean) {
	return `(${(criteria.join(';'))})${forward ? 'f' : ''}${inline ? 'i' : ''} "${code}"`;
}

/** The display name of a query, from its definition or, for a virtual query, its documentation. */
export function getQueryTitle(id: string): string {
	const title = (SupportedQueries[id as SupportedQueryTypes] as SupportedQuery | undefined)?.title
		?? RegisteredQueries.virtual.get(id)?.name;
	guard(title !== undefined, () => `Query ${id} is not documented!`);
	return title;
}

/** Mirrors the `[Linting Rule] ...` pages, see `getPageNameForLintingRule`. An alias is documented on the page of the query it stands for. */
export function getPageNameForQuery(id: string): string {
	return queryWikiPage(getQueryTitle(id in SupportedQueries ? aliasedQueryType(id as SupportedQueryTypes) : id));
}

function queryPageUrl(id: string): string {
	return `${FlowrWikiBaseRef}/${encodeURIComponent(getPageNameForQuery(id).replaceAll(' ', '-'))}`;
}

/** `linkText` defaults to the query's title. */
export function linkToQueryOfName(id: SupportedQueryTypes | SupportedVirtualQueryTypes, linkText?: string) {
	return `[${linkText ?? getQueryTitle(id)}](${queryPageUrl(id)})`;
}

/**
 * The table of contents for one kind of query, its entries sorted by the title they are shown under.
 * @param type - whether to list the active or the virtual queries
 */
export function tocForQueryType(type: 'active' | 'virtual') {
	const queries = [...RegisteredQueries[type].keys()].sort((a, b) => getQueryTitle(a).localeCompare(getQueryTitle(b)));
	const result: string[] = [];
	for(const id of queries) {
		result.push(`1. ${linkToQueryOfName(id as SupportedQueryTypes)} (\`${id}\`):\\\n    ${RegisteredQueries[type].get(id)?.shortDescription}`);
	}
	return result.join('\n');
}

/** The aliases, only those of the query `of` if given, with what they stand for; empty if there are none. */
export function queryAliasTable(of?: SupportedQueryTypes): string {
	const aliases = queryAliases(of);
	return aliases.length === 0 ? '' : `| Alias | Only another name for |\n|---|---|\n${aliases.map(([alias, aliasOf]) =>
		`| \`${alias}\` | ${linkToQueryOfName(aliasOf.query.type as SupportedQueryTypes)}: \`${JSON.stringify(aliasOf.query)}\`${aliasOf.note ? `, ${aliasOf.note}` : ''} |`).join('\n')}\n`;
}

/** How the aliases of a query are explained on its page. */
function aliasesOfQuery(id: SupportedQueryTypes): string {
	const table = queryAliasTable(id);
	return table === '' ? '' : `${section('Aliases', 3)}\n\nThe following query types are no queries of their own. Each runs this query with the settings shown and reports only the part they ask for:\n\n${table}`;
}

/** the flags of a described Joi schema the docs read */
interface DescribedFlags {
	readonly only?:        boolean
	readonly presence?:    string
	readonly description?: string
	readonly default?:     unknown
}

/** a Joi type as it reads in the docs: `string[]`, `"a" | "b"`, `object` */
function typeOf(d: Joi.Description): string {
	const allowed = (d.allow as unknown[] | undefined)?.filter(a => a !== null);
	if(allowed?.length && (d.flags as DescribedFlags | undefined)?.only) {
		return allowed.map(a => JSON.stringify(a)).join(' \\| ');
	}
	if(d.type === 'alternatives') {
		const options = (d.matches as readonly { readonly schema?: Joi.Description }[] | undefined)?.flatMap(m => m.schema ? [typeOf(m.schema)] : []);
		return options?.length ? uniqueArray(options).join(' \\| ') : 'any';
	}
	const items = (d.items as Joi.Description[] | undefined)?.[0];
	if(d.type === 'array' && items) {
		const item = typeOf(items);
		return item.includes('|') ? `(${item})[]` : `${item}[]`;
	}
	return d.type ?? 'any';
}

function escapeCell(text: string): string {
	return text.replaceAll('\n', ' ').replaceAll('|', '\\|');
}

/** The options a query takes, read off its schema: their type, whether they are needed, and what they do. */
export function queryOptions(schema: Joi.ObjectSchema): string {
	const keys = Object.entries((schema.describe().keys ?? {}) as Record<string, Joi.Description>).filter(([key]) => key !== 'type');
	if(keys.length === 0) {
		return `${section('Options', 3)}\n\nThe query takes no options besides its \`type\`.\n`;
	}
	const rows = keys.map(([key, d]) => {
		const flags = (d.flags ?? {}) as DescribedFlags;
		const fallback = flags.default === undefined ? '' : ` (default: \`${JSON.stringify(flags.default)}\`)`;
		return `| \`${key}\` | ${typeOf(d)} | ${flags.presence === 'required' ? 'yes' : 'no'} | ${escapeCell((flags.description ?? '') + fallback)} |`;
	});
	return `${section('Options', 3)}\n\nBesides its \`type\`, the query takes:\n\n| Option | Type | Required | Description |\n|---|---|---|---|\n${rows.join('\n')}\n`;
}

/** The worked examples of a query, each run here so the results shown are those of the current flowR. */
async function queryExamples(shell: RShell, ctx: GeneralDocContext, examples: readonly QueryExample[]): Promise<string> {
	const shown: string[] = [];
	for(const { title, description, code, query, files } of examples) {
		const shownFiles = files?.map(f => `File \`${f.name}\`:\n\n${codeBlock(f.name.endsWith('.R') ? 'r' : 'text', f.content)}\n`).join('\n') ?? '';
		shown.push(`${section(title, 4)}\n\n${description ?? ''}\n\n${shownFiles}${code.startsWith(fileProtocol) ? '' : codeBlock('r', code) + '\n'}${await showQuery(shell, code, [query as Query], { collapseResult: true, ctx, files })}`);
	}
	return `${section('Examples', 3)}\n\n${shown.join('\n\n')}`;
}

interface ResultField {
	readonly name: string
	readonly type: ts.TypeNode | undefined
	readonly doc:  string
}

interface ResultType {
	readonly decl:   TypeElementInSource
	/** `undefined` for an alias without fields of its own, like `Record<NodeId, ExceptionPoint[]>` */
	readonly fields: readonly ResultField[] | undefined
}

/** types with more fields than this are linked, not expanded, like the configuration, unless they belong to the queries */
const MaxExpandedFields = 12;
const MaxResultTypes = 4;
/** results made of fewer types are listed as a table of their fields, not drawn */
const MinDiagramTypes = 4;

function expands({ decl, fields }: ResultType): boolean {
	return (fields?.length ?? 0) <= MaxExpandedFields || decl.filePath.includes(`${path.sep}queries${path.sep}`);
}

function propertiesOf(members: ts.NodeArray<ts.TypeElement>, docOf: (n: ts.Node) => string): ResultField[] {
	return members.filter(ts.isPropertySignature).map(m => ({ name: m.name.getText() + (m.questionToken ? '?' : ''), type: m.type, doc: docOf(m) }));
}

function fieldsOfTypeNode(type: ts.TypeNode, docOf: (n: ts.Node) => string): ResultField[] {
	if(ts.isTypeLiteralNode(type)) {
		return propertiesOf(type.members, docOf);
	} else if(ts.isIntersectionTypeNode(type)) {
		return type.types.flatMap(t => fieldsOfTypeNode(t, docOf));
	} else if(ts.isMappedTypeNode(type)) {
		return [{ name: `[${type.typeParameter.name.getText()} in ${type.typeParameter.constraint?.getText() ?? ''}]${type.questionToken ? '?' : ''}`, type: type.type, doc: '' }];
	}
	return [];
}

function fieldsOf(decl: TypeElementInSource, docOf: (n: ts.Node) => string): readonly ResultField[] | undefined {
	const node = decl.node;
	const fields = ts.isInterfaceDeclaration(node) ? propertiesOf(node.members, docOf)
		: ts.isTypeAliasDeclaration(node) ? fieldsOfTypeNode(node.type, docOf) : [];
	/* a brand like the `__brand` of `NodeId` is no field one reads */
	return fields.length > 0 ? fields.filter(f => !f.name.startsWith('__')) : undefined;
}

/** the names of the types a type node refers to, `Entity` for `readonly Entity[]` */
function referencedTypes(type: ts.Node | undefined): string[] {
	if(type === undefined) {
		return [];
	}
	const own = ts.isTypeReferenceNode(type) ? [ts.isQualifiedName(type.typeName) ? type.typeName.right.text : type.typeName.text] : [];
	return [...own, ...type.getChildren().flatMap(referencedTypes)];
}

function typeText(type: ts.Node | undefined): string {
	const text = type?.getText().replaceAll(/\s+/g, ' ').replaceAll('readonly ', '') ?? 'unknown';
	return text.length > 60 ? text.slice(0, 57) + '...' : text;
}

/** The result type of a query and the types it is made of, breadth first, as far as they are interfaces or type aliases of the code. */
function resultTypesOf(info: readonly TypeElementInSource[], root: string): ResultType[] {
	const docs = new Map(info.map(e => [e.node, e.comments?.join(' ').replaceAll('\n', ' ') ?? '']));
	const docOf = (n: ts.Node) => docs.get(n) ?? '';
	const result: ResultType[] = [];
	const seen = new Set<string>([root]);
	for(const name of seen) {
		const decl = info.find(e => e.name === name && (e.kind === 'interface' || e.kind === 'type'));
		if(decl === undefined) {
			continue;
		}
		const fields = fieldsOf(decl, docOf);
		if(fields?.length === 0) {
			continue;
		}
		result.push({ decl, fields });
		if(result.length >= MaxResultTypes || !expands({ decl, fields })) {
			continue;
		}
		const refs = fields?.flatMap(f => referencedTypes(f.type)) ?? (ts.isTypeAliasDeclaration(decl.node) ? referencedTypes(decl.node.type) : []);
		for(const ref of refs) {
			const known = info.find(e => e.name === ref && (e.kind === 'interface' || e.kind === 'type'));
			if(seen.size < MaxResultTypes && known !== undefined && fieldsOf(known, docOf)?.length !== 0) {
				seen.add(ref);
			}
		}
	}
	return result;
}

/**
 * What a query returns: its result type and the types it is made of, as a class diagram if there are many, else as a table of their fields.
 * The result type is found by name, `InspectEntityQueryResult` for `inspect-entity`.
 */
export function queryResultFormat(ctx: GeneralDocContext, info: readonly TypeElementInSource[], id: string): string {
	const root = id.replace(/(^|-)([a-z])/g, (_, __: string, c: string) => c.toUpperCase()) + 'QueryResult';
	const types = resultTypesOf(info, root);
	guard(types.length > 0, () => `The result type ${root} of query ${id} is not found, please name it after the query`);
	const names = new Set(types.map(t => t.decl.name));
	const classes = types.map(({ decl, fields }) => {
		const body = fields === undefined ? [`= ${typeText((decl.node as ts.TypeAliasDeclaration).type)}`] : !expands({ decl, fields }) ? [`${fields.length} fields`] : fields.map(f => `${f.name}: ${typeText(f.type)}`);
		return `class ${decl.name}{\n${body.map(b => '    ' + Mermaid.escape(b)).join('\n')}\n}\nclick ${decl.name} href "${getTypePathLink(decl)}" "${Mermaid.escape(decl.comments?.join(' ').replaceAll('\n', ' ') ?? '')}"`;
	});
	const edges = types.flatMap(({ decl, fields }) => (fields ?? [{ name: '', type: (decl.node as ts.TypeAliasDeclaration).type, doc: '' }])
		.flatMap(f => uniqueArray(referencedTypes(f.type)).filter(r => names.has(r) && r !== decl.name).map(r => `${decl.name} --> ${r}${f.name ? ` : ${Mermaid.escape(f.name)}` : ''}`)));
	const diagram = types.length >= MinDiagramTypes ? codeBlock('mermaid', `classDiagram\ndirection LR\n${classes.join('\n')}\n${uniqueArray(edges).join('\n')}`) : undefined;
	const rows = diagram ? [] : types.filter(expands).flatMap(({ decl, fields }) => (fields ?? [{ name: '', type: (decl.node as ts.TypeAliasDeclaration).type, doc: decl.comments?.join(' ') ?? '' }]).map(f => `| \`${[types.length > 1 || !f.name ? decl.name : '', f.name].filter(Boolean).join('.')}\` | \`${escapeCell(typeText(f.type))}\` | ${escapeCell(f.doc)} |`));
	return `${section('Result', 3)}

The query answers with ${ctx.link(root)}${diagram ? ', made up of the types below (click one to see its definition)' : ''}:

${diagram ?? `| Field | Type | Meaning |\n|---|---|---|\n${rows.join('\n')}`}
`;
}

async function explainQuery(shell: RShell, ctx: GeneralDocContext, id: string, { shortDescription, buildExplanation }: QueryDocumentation, info: readonly TypeElementInSource[]) {
	const name = getQueryTitle(id);
	const supported = SupportedQueries[id as SupportedQueryTypes] as SupportedQuery | undefined;
	const syntax = supported?.syntax;
	return `
${autoGenHeader({ filename: QueryDocFile, purpose: 'query API' })}
${section(name + `&emsp;<sup>[<a href="${FlowrWikiBaseRef}/Query-API">overview</a>]</sup>`, 2, name)}

${shortDescription}\\
_This query is requested with the type \`${id}\`._${syntax ? `\\\nRun in the REPL: \`:query ${syntax}\`` : ''}

${await buildExplanation(shell, ctx)}

${supported ? queryOptions(supported.schema) : ''}

${supported ? aliasesOfQuery(id as SupportedQueryTypes) : ''}

${supported ? queryResultFormat(ctx, info, id) : ''}

${supported?.examples ? await queryExamples(shell, ctx, supported.examples) : ''}

<details>

<summary style="color:gray">Implementation Details</summary>

The ${name} is executed by ${ctx.link((supported?.executor ?? SupportedVirtualQueries[id as SupportedVirtualQueryTypes]).name)}.

</details>

`.trim();
}

/** Keyed by the file path each page is written to. */
export async function queryPages(shell: RShell, ctx: GeneralDocContext, type: 'active' | 'virtual'): Promise<Record<string, string>> {
	const result: Record<string, string> = {};
	const info = type === 'active' ? getTypesFromFolder({ rootFolder: path.resolve(__dirname, '../..') }).info : [];
	for(const [id, doc] of RegisteredQueries[type].entries()) {
		result[path.join('wiki', `${getPageNameForQuery(id)}.md`)] = await explainQuery(shell, ctx, id, doc, info);
	}
	return result;
}

/** Without this, a new query would silently end up without a wiki page. */
export function assertAllQueriesDocumented(): void {
	const undocumented = [
		...mainQueryTypes().filter(q => !RegisteredQueries.active.has(q)),
		...Object.keys(SupportedVirtualQueries).filter(q => !RegisteredQueries.virtual.has(q))
	];
	guard(undocumented.length === 0, () =>
		`The quer${undocumented.length === 1 ? 'y' : 'ies'} ${undocumented.map(q => `'${q}'`).join(', ')} ${undocumented.length === 1 ? 'has' : 'have'} no documentation! `
		+ `Please add a 'registerQueryDocumentation' entry in ${QueryDocFile}.`);
	const stale = [
		...[...RegisteredQueries.active.keys()].filter(q => !mainQueryTypes().includes(q as SupportedQueryTypes)),
		...[...RegisteredQueries.virtual.keys()].filter(q => !(q in SupportedVirtualQueries))
	];
	guard(stale.length === 0, () =>
		`The documentation of ${stale.map(q => `'${q}'`).join(', ')} refers to (a) query type(s) that no longer exist(s).`);
}
