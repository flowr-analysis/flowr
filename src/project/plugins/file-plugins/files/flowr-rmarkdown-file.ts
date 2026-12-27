import { type FlowrFileProvider, FileRole, FlowrFile } from '../../../context/flowr-file';
import { guard } from '../../../../util/assert';
import { type Node, Parser } from 'commonmark';
import { DEFAULT_SCHEMA, load as loadYaml, Type } from 'js-yaml';
import { log } from '../../../../util/log';
import type { Line } from '../../../../util/range';
import type { FlowrAnalyzerContext } from '../../../context/flowr-analyzer-context';
import { findSource } from '../../../../dataflow/internal/process/functions/call/built-in/built-in-source';
import { CellRunner } from './cell-runner';

/**
 * This decorates a text file and parses its contents as an R Markdown file.
 * Finally, it provides access to the single cells, and all cells fused together as one R file.
 */
export class FlowrRMarkdownFile extends FlowrFile {
	/** knitr knits the chunks of R Markdown and Quarto */
	readonly runner = CellRunner.Knitr;
	private data?:       RmdInfo;
	private mergedCode?: string;

	private readonly included: string[] = [];
	/** the code each `child` option stood for when it was spliced in */
	private readonly children = new Map<string, string | undefined>();
	private readonly childFiles = new Map<CodeBlock, FlowrRMarkdownFile>();
	private readonly tolerantLines = new Set<Line>();

	/**
	 * Prefer the static {@link FlowrRMarkdownFile.from} method
	 * @param wrapped - the file to load as R Markdown
	 * @param context - the analyzer context the chunks are read with
	 */
	constructor(private readonly wrapped: FlowrFileProvider<string>, private readonly context: FlowrAnalyzerContext) {
		super(wrapped.path(), wrapped.roles ? [...wrapped.roles, FileRole.Source] : [FileRole.Source]);
		this.readFrom(wrapped);
	}

	protected override unload(): void {
		super.unload();
		this.data = undefined;
	}

	/** Gets the parsed R Markdown information */
	get rmd(): RmdInfo {
		if(!this.data) {
			this.loadContent();
		}
		guard(this.data !== undefined);
		return this.data;
	}

	get executableCells(): CodeBlock[] {
		const defaults = globalChunkOptions(this.rmd.options);
		return this.rmd.blocks.filter(b => isExecutableCell(b, defaults));
	}

	/** The text of the document itself, as its content is only the code it holds. */
	public rawText(): string {
		return this.wrapped.content().toString();
	}

	/**
	 * Loads and parses the content of the wrapped file.
	 * @returns RmdInfo
	 */
	protected loadContent(): string {
		const raw = this.wrapped.content();
		this.data = parseRMarkdownFile(raw);
		this.postProcessCodeBlocks();
		const defaults = globalChunkOptions(this.data.options);
		const cells = this.executableCells;
		const code = withInlineCode(cells, this.data.inline);
		this.mergedCode = restoreBlocksWithoutMd(code, countNewlines(raw));
		const starts = startLinesOf(code);
		for(const [i, cell] of code.entries()) {
			const child = this.childFiles.get(cell);
			for(let line = 0; line <= countNewlines(cell.code); line++) {
				if(child === undefined ? continuesAfterError(cell, defaults) : child.continuesAfterErrorAt(line + 1)) {
					this.tolerantLines.add(starts[i] + line);
				}
			}
		}
		guard(this.mergedCode !== undefined);
		return this.mergedCode;
	}

	public continuesAfterErrorAt(line: Line): boolean {
		this.content();
		return this.tolerantLines.has(line);
	}

	/** Postprocess blocks with options like child='other.Rmd' */
	private postProcessCodeBlocks() {
		guard(this.data !== undefined);
		this.included.length = 0;
		this.children.clear();
		this.childFiles.clear();
		this.tolerantLines.clear();
		for(const block of this.data.blocks) {
			const childOpt = block.options.get('child');
			if(childOpt === undefined) {
				continue;
			}
			const child = this.resolveChild(childOpt);
			const childFile = child && FlowrRMarkdownFile.from(child, this.context);
			const code = childFile?.content().toString();
			this.children.set(childOpt, code);
			if(childFile !== undefined && code !== undefined) {
				this.included.push(childFile.path());
				block.code = code;
				this.childFiles.set(block, childFile);
			}
		}
	}

	private resolveChild(child: string): FlowrFileProvider<string> | undefined {
		const paths = findSource(this.context.config.solver.resolveSource, child, { ctx: this.context, referenceChain: [this.path()] }) ?? [];
		if(paths.length > 1) {
			log.warn(`Found more than one path for child '${child}' in rmd file '${this.path()}'. Only using the first path: '${paths[0]}'`);
		}
		// register but do not request, the content is spliced in by the parent
		return paths.length === 0 ? undefined
			: (this.context.files.getFileByPath(paths[0]) ?? this.context.files.addFile(paths[0])) as FlowrFileProvider<string> | undefined;
	}

	public isOutdated(): boolean {
		try {
			return this.data !== undefined && this.children.entries().some(([option, code]) => {
				const child = this.resolveChild(option);
				return (child && FlowrRMarkdownFile.from(child, this.context).content().toString()) !== code;
			});
		} catch{
			return true;
		}
	}

	/** The paths this document splices into itself, only known once the content is loaded */
	public get includedFiles(): readonly string[] {
		guard(this.rmd !== undefined);
		return this.included;
	}

	/**
	 * Lifts a file to a {@link FlowrRMarkdownFile}, reusing it if already one and assigning roles.
	 * @param file - The file to lift or return if already an R Markdown file
	 * @param ctx  - The analyzer context the chunks are read with
	 * @param role - An optional role to assign to the file
	 */
	public static from(file: FlowrFileProvider<string> | FlowrRMarkdownFile, ctx: FlowrAnalyzerContext, role?: FileRole): FlowrRMarkdownFile {
		if(role) {
			file.assignRole(role);
		}
		return file instanceof FlowrRMarkdownFile ? file : new FlowrRMarkdownFile(file, ctx);
	}
}

export type CodeBlockOptions = Map<string, string>;

export interface CodeBlock {
	options:  CodeBlockOptions,
	code:     string,
	header:   string,
	startpos: { line: number, col: number }
}

export interface RmdInfo {
	blocks:  CodeBlock[]
	/** the inline R code of the text (an `r` and an expression in backticks), which knitr runs where it stands */
	inline:  InlineCode[]
	options: object
}

/** Inline R code of a sentence (an `r` and an expression in backticks), at the 1-based line and column its expression starts at. */
export interface InlineCode {
	readonly code: string
	readonly line: number
	readonly col:  number
}

/* knitr accepts R literals (`FALSE`, `F`), quarto yaml options accept `false` */
/** the values of the chunk option `eval` that keep a chunk from running */
export const NonExecutableEvalValues: ReadonlySet<string> = new Set(['F', 'FALSE', 'false', 'False']);

/**
 * Checks whether a code block is evaluated when the document is knitted (i.e. not `eval=FALSE`),
 * falling back to the document-wide default of {@link globalChunkOptions} if the chunk says nothing
 */
export function isExecutableCell(block: CodeBlock, defaults: CodeBlockOptions): boolean {
	const opt = block.options.get('eval') ?? defaults.get('eval');
	return opt === undefined || !NonExecutableEvalValues.has(opt);
}

/** the names of R that an option value (`eval = TRUE`) gives without reading a variable */
const OptionConstants: ReadonlySet<string> = new Set(['T', 'F', 'TRUE', 'FALSE', 'NULL', 'NA', 'Inf', 'NaN']);

/**
 * The variables the chunk options of the header read by option (`{r eval = cran}` reads `cran`), as knitr evaluates each
 * value as R code before the chunk runs: the names in it, but not those in strings, the functions it calls, the fields it accesses, or the names of the arguments it passes (`list(width.cutoff = 60)`).
 */
export function optionReads(header: string): Map<string, string[]> {
	const options = header.slice(3, -1).replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/g, '""');
	const reads = new Map<string, string[]>();
	/* knitr splits the options at the commas outside of parentheses, a part without `=` (a label) reads nothing */
	for(const part of options.split(/,(?![^(]*\))/)) {
		const [, option, value] = /^\s*([\w.]+)\s*=(?!=)(.*)$/s.exec(part) ?? [];
		const names = value === undefined ? [] : [...value.matchAll(/(?<![\w.$@])[A-Za-z.][\w.]*(?![\w.])(?!\s*\()(?!\s*=(?!=))/g)].map(m => m[0]).filter(n => !OptionConstants.has(n) && !/^\.\d/.test(n));
		/* knitr quotes the label (`label = my.chunk` names the chunk `my.chunk`), it reads nothing */
		if(option !== undefined && option !== 'label' && names.length > 0) {
			reads.set(option, names);
		}
	}
	return reads;
}

/** the values of the chunk option `error` that keep knitting after an error */
export const ErrorTolerantValues: ReadonlySet<string> = new Set(['T', 'TRUE', 'true', 'True']);

/** the values of the chunk option `error` that stop knitting at an error, `2` stopping R as well */
const ErrorStoppingValues: ReadonlySet<string> = new Set([...NonExecutableEvalValues, '2']);

/** Checks whether knitr may keep going when the chunk raises an error: `error=TRUE`, `0`, or an expression knitr evaluates (`error = !interactive()`) */
export function continuesAfterError(block: CodeBlock, defaults: CodeBlockOptions): boolean {
	const opt = block.options.get('error') ?? defaults.get('error');
	return opt !== undefined && !ErrorStoppingValues.has(opt);
}

/**
 * The chunk option defaults of the document, which quarto collects under `execute:` in the
 * frontmatter and rmarkdown under `knitr: opts_chunk:`
 */
export function globalChunkOptions(frontmatter: object): CodeBlockOptions {
	const knitr = (frontmatter as { knitr?: { opts_chunk?: unknown } }).knitr;
	return scalarOptions([(frontmatter as { execute?: unknown }).execute, knitr?.opts_chunk]);
}

/** The scalar entries of the given yaml objects as options, later ones overriding earlier ones. */
function scalarOptions(sources: readonly unknown[]): CodeBlockOptions {
	const options: CodeBlockOptions = new Map();
	for(const source of sources) {
		if(typeof source !== 'object' || source === null) {
			continue;
		}
		for(const [key, value] of Object.entries(source)) {
			if(value !== null && typeof value !== 'object') {
				options.set(key, String(value));
			}
		}
	}
	return options;
}

const FrontmatterDelimiter = '---';
/** An R expression of the frontmatter (`!r Sys.Date()`, or `!expr` as rmarkdown calls it as well), which flowR does not evaluate. */
export interface YamlRExpression {
	readonly expression: string
}
/** the yaml schema rmarkdown reads the frontmatter with, which knows R expressions as well, so a header using one still parses */
const FrontmatterSchema = DEFAULT_SCHEMA.extend(['!r', '!expr'].map(tag => new Type(tag, { kind: 'scalar', construct: (expression: string | null): YamlRExpression => ({ expression: expression ?? '' }) })));
/** yaml comments do not make a block non-empty, so they are dropped before the emptiness check */
const YamlCommentLine = /^\s*#[^\n]+/gm;

/**
 * Reads the yaml frontmatter `raw` opens with, `undefined` if it has none.
 * Only yaml is accepted: a fence naming another language (`---js`) must not reach an evaluating parser.
 */
function parseFrontmatter(raw: string): unknown {
	const content = raw.charCodeAt(0) === 0xfeff ? raw.slice(1) : raw;
	if(!content.startsWith(FrontmatterDelimiter) || content.charAt(FrontmatterDelimiter.length) === FrontmatterDelimiter.slice(-1)) {
		return undefined;
	}
	const afterOpen = content.slice(FrontmatterDelimiter.length);
	const firstBreak = afterOpen.search(/\r?\n/);
	if(firstBreak === -1) {
		return undefined;
	}
	const language = afterOpen.slice(0, firstBreak).trim().toLowerCase();
	if(language !== '' && language !== 'yaml' && language !== 'yml') {
		return undefined;
	}
	const body = afterOpen.slice(firstBreak);
	const closeIndex = body.indexOf(`\n${FrontmatterDelimiter}`);
	const block = closeIndex === -1 ? body : body.slice(0, closeIndex);
	return block.replace(YamlCommentLine, '').trim() === '' ? {} : loadYaml(block, { schema: FrontmatterSchema });
}

/**
 * Parse the contents of a RMarkdown file into complete code and blocks
 * @returns   Rmd Info
 */
export function parseRMarkdownFile(raw: string): RmdInfo {
	let frontmatter: unknown;
	try {
		frontmatter = parseFrontmatter(raw);
	} catch(e) {
		log.warn(`Failed to parse frontmatter of Rmd file, ignoring it. Error was: ${JSON.stringify(e)}`);
	}
	const walker = new Parser().parse(raw).walker();
	const blocks: CodeBlock[] = [];
	const codeLines = new Set<number>();
	let e;
	while((e = walker.next())) {
		const node = e.node;
		if(node.type === 'code_block' && node.sourcepos) {
			for(let line = node.sourcepos[0][0]; line <= node.sourcepos[1][0]; line++) {
				codeLines.add(line);
			}
		}
		if(!isRCodeBlock(node)) {
			continue;
		}
		const options = parseCodeBlockOptions(node.info, node.literal);
		const engineOpt = options.get('engine');
		if(engineOpt === undefined || engineOpt.trim().toLowerCase() === 'r') {
			blocks.push({ code: node.literal, options, header: node.info, startpos: { line: node.sourcepos[0][0] + 1, col: 0 } });
		}
	}
	const hidden = parseHiddenChunks(raw, blocks);
	for(const { code, startpos } of hidden) {
		for(const at of code.split('\n').keys()) {
			codeLines.add(startpos.line + at);
		}
	}
	blocks.push(...hidden);
	blocks.push(...parseIncludeShortcodes(raw));
	blocks.sort((a, b) => a.startpos.line - b.startpos.line);
	return { blocks, inline: parseInlineCode(raw, codeLines), options: typeof frontmatter === 'object' && frontmatter !== null ? frontmatter : {} };
}

/** knitr's inline code (`r` and an expression in backticks) and quarto's (`{r}` and an expression), the expression after the engine and the blanks */
const InlineCodeRegex = /`(?:r|\{r\})[ \t]+([^`]+)`/g;

/** The inline R code of the lines that are no code block, the front matter included, as knitr evaluates it there as well. */
function parseInlineCode(raw: string, codeLines: ReadonlySet<number>): InlineCode[] {
	return raw.split(LineRegex).flatMap((text, at) => codeLines.has(at + 1) ? [] : [...text.matchAll(InlineCodeRegex)].map(m => ({
		code: m[1].trimEnd(),
		line: at + 1,
		col:  (m.index ?? 0) + m[0].indexOf(m[1]) + 1
	})));
}

/** The `cells` with the inline code between them, that of a line as a block of its own with each expression at its column. */
export function withInlineCode(cells: readonly CodeBlock[], inline: readonly InlineCode[]): CodeBlock[] {
	const lines = new Map<number, string>();
	for(const { code, line, col } of inline) {
		const current = lines.get(line);
		/* several on one line are separate statements, so all but the first follow a `;` */
		const before = current === undefined ? '' : `${current};`;
		lines.set(line, before.padEnd(col - 1) + code);
	}
	const blocks = [...lines].map(([line, code]) => ({ code: `${code}\n`, options: new Map<string, string>(), header: '', startpos: { line, col: 0 } }));
	return [...cells, ...blocks].sort((a, b) => a.startpos.line - b.startpos.line);
}

/** knitr's lines opening and closing a chunk of R Markdown (`all_patterns$md`), which it finds wherever they stand */
const KnitrChunkBegin = /^[\t >]*```+\s*(\{[rR](?:[\s,].*)?\})\s*$/;
const KnitrChunkEnd = /^[\t >]*```+\s*$/;

/**
 * The chunks knitr (and quarto) run that are no code block of their own to CommonMark: within an HTML comment or block,
 * or within an outer fence of more backticks, as knitr finds chunks by their lines alone. `found` are the chunks known already.
 */
function parseHiddenChunks(raw: string, found: readonly CodeBlock[]): CodeBlock[] {
	const rows = raw.split(LineRegex);
	const known = new Set(found.map(b => b.startpos.line - 1));
	const hidden: CodeBlock[] = [];
	for(let at = 0; at < rows.length; at++) {
		const header = KnitrChunkBegin.exec(rows[at])?.[1];
		if(header === undefined) {
			continue;
		}
		const end = rows.findIndex((row, i) => i > at && KnitrChunkEnd.test(row));
		const to = end < 0 ? rows.length : end;
		if(!known.has(at + 1)) {
			const code = rows.slice(at + 1, to).join('\n') + '\n';
			const options = parseCodeBlockOptions(header, code);
			const engine = options.get('engine');
			if(engine === undefined || engine.trim().toLowerCase() === 'r') {
				hidden.push({ code, options, header, startpos: { line: at + 2, col: 0 } });
			}
		}
		at = to;
	}
	return hidden;
}

const IncludeShortcodeRegex = /{{<\s*include\s+["']?(.+?)["']?\s*>}}/;

/** Collects quarto's `{{< include other.qmd >}}` as blocks carrying a `child`, resolved like knitr's option */
function parseIncludeShortcodes(raw: string): CodeBlock[] {
	return raw.split(LineRegex).flatMap((line, i) => {
		const match = IncludeShortcodeRegex.exec(line);
		return match ? [{ code: '', options: new Map([['child', match[1]]]), header: '', startpos: { line: i + 1, col: 0 } }] : [];
	});
}

/**
 * The info string of an R chunk, `{r}` or `{r label, eval = FALSE}`, which has to be all of it as knitr's chunk pattern wants:
 * the `[\s,]` keeps `{rust}` out, the anchors the blocks knitr and quarto only show (`{{r}}`, `{.r}`, `{.python label="{r}"}`)
 */
export const RTagRegex = /^{[rR](?:[\s,].*)?}$/;

/** Checks whether a CommonMark node is an R code block */
export function isRCodeBlock(node: Node): node is Node & { literal: string, info: string } {
	return node.type === 'code_block' && node.literal !== null && node.info !== null && RTagRegex.test(node.info);
}

const LineRegex = /\r\n|\r|\n/;
function countNewlines(str: string): number {
	return str.split(LineRegex).length - 1;
}

/** The line each of the blocks starts at once restored, later than in the document if a block before it (a `child`) grew. */
function startLinesOf(blocks: readonly CodeBlock[]): readonly number[] {
	let line = 1;
	return blocks.map(block => {
		const start = Math.max(line, block.startpos.line);
		line = start + countNewlines(block.code);
		return start;
	});
}

/** Restores an Rmd file from code blocks, filling non-code lines with empty lines */
export function restoreBlocksWithoutMd(blocks: readonly CodeBlock[], totalLines: number): string {
	let line = 1;
	let output = '';

	function goToLine(n: number) {
		const diff = Math.max(n - line, 0);
		line += diff;
		output += '\n'.repeat(diff);
	}

	for(const block of blocks) {
		goToLine(block.startpos.line);
		output += block.code;
		line += countNewlines(block.code);
	}
	goToLine(totalLines + 1);
	return output;
}

const OptionsRegex = /([\w_.-]*)\s*[:=]\s*["']?([^,"']*)/g;

/** Parses the options of an R code block from its header and content */
export function parseCodeBlockOptions(header: string, content: string): CodeBlockOptions {
	const headerOpts = header.length === 3 // '{r}' => header.length=3 (no options in header)
		? ''
		: header.slice(3, -1).trim();

	// keep the indentation, yaml block scalars rely on it
	const cellLines = cellOptionLines(content).map(line => line.trim().slice(2).replace(/^ /, ''));
	return new Map([...parseOptionString(headerOpts), ...parseCellOptions(cellLines)]);
}

/** The `#|` lines that open a code block, which state its options rather than code */
export function cellOptionLines(content: string): string[] {
	const lines = content.split('\n');
	const code = lines.findIndex(line => !line.trim().startsWith('#|'));
	return lines.slice(0, code < 0 ? lines.length : code);
}

/** Parses knitr's `key=value` option syntax as used in the chunk header */
function parseOptionString(opts: string): CodeBlockOptions {
	const parsedOptions = new Map<string, string>();
	for(const match of opts.matchAll(OptionsRegex)) {
		if(match[1] && match[2] !== undefined) { // key must not be empty, but value can be empty string for example
			parsedOptions.set(match[1], match[2].trim());
		}
	}
	return parsedOptions;
}

/** Parses the `#|` options quarto writes as yaml, falling back to knitr's `key=value` syntax */
function parseCellOptions(lines: readonly string[]): CodeBlockOptions {
	if(lines.length === 0) {
		return new Map();
	}
	try {
		const parsed: unknown = parseFrontmatter(`---\n${lines.join('\n')}\n---\n`);
		// a bare scalar is knitr's `key=value` syntax, not yaml
		if(typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed) && Object.keys(parsed).length > 0) {
			return scalarOptions([parsed]);
		}
	} catch(e) {
		log.warn(`Failed to parse cell options as yaml, falling back to the header syntax. Error was: ${JSON.stringify(e)}`);
	}
	return parseOptionString(lines.join(', '));
}
