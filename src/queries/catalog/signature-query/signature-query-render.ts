import { type OutputFormatter, bold, italic, faint, color, Colors, FontStyles } from '../../../util/text/ansi';
import { FunctionSemantics } from '../../../dataflow/fn/function-semantics';
import type { ReplOutput } from '../../../cli/repl/commands/repl-main';
import { cranPageUrl } from './signature-query-executor';
import { baseRPackages } from '../../../util/r-base-packages';
import { claimWords, returnWords } from '../../../dataflow/fn/guards/guard-claims';
import { mergedRelations } from '../../../dataflow/fn/guards/condition-grouping';
import type { SignatureFunctionView, SignaturePackageView, SignatureQueryResult } from './signature-query-format';
import type { FunctionOrigins } from './function-origin';
import { ArgProp } from '../../../dataflow/environments/built-in-props';
import { Identifier, type BrandedIdentifier, type BrandedNamespace } from '../../../dataflow/environments/identifier';

/** print an in-repl usage guide for the signature query */
export function printSignatureHelp(output: ReplOutput): void {
	const f = output.formatter;
	function ex(cmd: string, desc: string): void {
		output.stdout(`  ${bold(cmd, f)}\n      ${italic(desc, f)}`);
	}
	output.stdout(bold('Signature Database Query', f) + italic('  (inspects the databases that resolve library()/`::` calls)', f));
	output.stdout('');
	output.stdout(`${bold('Usage', f)}  :query @signature [<package>[@<version>][::<function>] [<function>]] [--param <name>]... [--required <n>] [<name>(<arg>, [<role>], *) [<prop>]] [--cg] [--cg-max <n>]`);
	output.stdout('');
	output.stdout(bold('Examples', f));
	ex(':query @signature', 'summarize the loaded databases');
	ex(':query @signature ggplot2', 'a package: version, exports, dependencies, links');
	ex(':query @signature ggplot2::aes', 'one function (or `ggplot2 aes`, `ggplot2@3.5.0 aes`)');
	ex(':query @signature gg* geom_*', 'glob search (versions also take ranges: >=4.0.0, 4.x)');
	ex(':query @signature gg*@* geom_*', 'search every release in the history, not just the latest');
	ex(':query @signature ggplot2@<=2021.05', 'select releases by date (YYYY.MM.DD: <=2026, >=2021.05)');
	ex(':query @signature ggplot2 * --param data --param mapping', 'functions with both parameters (repeat/comma-separate --param; alone it searches all packages)');
	ex(':query @signature p*([alias]) [invisible]', 'flowR\'s own view by argument roles and call properties: name(arg, [role], name[role], *) [prop]; `...` only counts when named');
	ex(':query @signature stats * --required 3', 'functions with exactly 3 required parameters');
	ex(':query @signature dplyr::lead --cg', 'a function plus its transitive call graph as a mermaid.live link');
	ex(':query @signature dplyr::lead --cg-max 80', 'the same, capped at 80 nodes instead of the default');
	output.stdout('');
	output.stdout(`${bold('Signature', f)}  ${color('required', Colors.Yellow, f)} params (no default) are yellow, ${italic('non-forced', f)} (lazily evaluated) italic, defaults dimmed`);
	output.stdout(`${bold('Fallback', f)}   names no database records are answered from flowR's own built-in configuration and marked ${color(BuiltInMark, Colors.Magenta, f)}`);
	output.stdout(italic(':query* dumps the full JSON (every function, the whole match set).', f));
}

/** how many names to show inline before an `+N more`: a short sample for a package's functions, more for lists */
const SampleFns = 5;
const MaxList   = 25;

/** what marks a hit that only flowR's built-in configuration states, so it is never read as a database record */
const BuiltInMark = '[flowR built-in]';

const baseSet = new Set(baseRPackages());

/** a package name linked to its CRAN page (unless it is base R / the `R` language pseudo-package) */
function linkPackage(name: BrandedNamespace, f: OutputFormatter): string {
	return name === 'R' || baseSet.has(name) ? name : f.hyperlink(name, cranPageUrl(name), true);
}

/** a `file:line` location, linked to its source when a url is known */
function linkLocation(file: string, line: number | undefined, url: string | undefined, f: OutputFormatter): string {
	const text = `${file}${line !== undefined ? `:${line}` : ''}`;
	return url ? f.hyperlink(text, url, true) : text;
}

/** render one parameter: without a default in yellow, non-forced (lazily evaluated) italicised, default dimmed */
function renderParameter(f: OutputFormatter, p: SignatureFunctionView['parameters'][number]): string {
	if(p.name === '...') {
		return String(p.name);
	}
	const forced = (p.props & ArgProp.Forced) !== 0;
	const lazy = forced ? {} : { style: FontStyles.Italic };
	const name = p.default === undefined ? color(p.name, Colors.Yellow, f, lazy) : forced ? p.name : italic(p.name, f);
	return p.default !== undefined ? `${name} = ${faint(p.default, f)}` : name;
}

/** render a function signature as `name(a, b = default, ...)`; see {@link renderParameter} for the per-parameter styling */
function renderSignature(f: OutputFormatter, fn: SignatureFunctionView): string {
	/* flowR declares no formals for `if` and its kin, and `if()` would read as a call that takes none */
	if(fn.flowrOnly && fn.parameters.length === 0) {
		return bold(fn.name, f);
	}
	return `${bold(fn.name, f)}(${fn.parameters.map(p => renderParameter(f, p)).join(', ')})`;
}

/** render the full view of a single function into `result` */
export function pushFunction(result: string[], f: OutputFormatter, fn: SignatureFunctionView): void {
	const generic = fn.s3generic ? `  ${color('S3 generic', Colors.Magenta, f, { style: FontStyles.Bold })}` : '';
	result.push(`   ╰ ${color(fn.package, Colors.Cyan, f, { style: FontStyles.Bold })}::${bold(fn.name, f)}${fn.version ? ` ${color('v' + fn.version, Colors.Green, f)}` : ''}${generic}`);
	result.push(`      ╰ ${renderSignature(f, fn)}`);
	/* what the signature styling does not already say: everything the database states beyond forced/no-default */
	const roles = fn.parameters
		.map(p => [p.name, FunctionSemantics.call.argument.words(p.props & ~(ArgProp.Forced | ArgProp.NoDefault))] as const)
		.filter(([, words]) => words.length > 0)
		.map(([name, words]) => `${name}: ${words.join('+')}`);
	if(roles.length > 0) {
		result.push(`      ╰ ${italic('roles', f)}   ${roles.join(', ')}`);
	}
	const origin = fn.guards?.origin;
	if(origin !== undefined && origin.source !== 'builtin' && origin.r !== fn.version) {
		result.push(`      ╰ ${italic(`contracts of R ${origin.r}${origin.date === undefined ? '' : `, updated ${origin.date}`}`, f)}`);
	}
	for(const [formal, claim] of Object.entries(fn.guards?.formals ?? {})) {
		result.push(`      ╰ ${italic('guard', f)}   ${formal}: ${claimWords(claim).join(', ')}`);
	}
	if(fn.guards?.requires) {
		result.push(`      ╰ ${italic('requires', f)} ${fn.guards.requires}`);
	}
	for(const { holds, unless } of mergedRelations(fn.guards?.relations ?? [])) {
		result.push(`      ╰ ${italic('relation', f)} ${holds}${unless === undefined ? '' : ` unless ${unless}`}`);
	}
	if(fn.guards?.returns !== undefined || fn.guards?.passes !== undefined) {
		result.push(`      ╰ ${italic('returns', f)}  ${returnWords(fn.guards.returns, fn.guards.passes).join(', ')}`);
	}
	for(const { requires, kind, fails, via } of fn.guards?.because ?? []) {
		const where = `${kind === 'explicit' ? 'checked by' : 'R fails in'} ${fails}${via === undefined ? '' : `, reached through ${via.map(v => Identifier.toPreludeString(Identifier.parse(v))).join(', ')}`}`;
		result.push(`      ╰ ${italic('because', f)}  ${requires}: ${where}`);
	}
	if(fn.flowrOnly) {
		// nothing below comes from the database, so say so instead of rendering its empty fields as facts
		const silent = fn.flowr ? '' : ', and flowR states nothing about it beyond defining it';
		result.push(`      ╰ ${italic(`only flowR knows this one, the signature database has no entry${silent}`, f)}`);
	} else {
		const tags = [fn.exported ? color('exported', Colors.Green, f) : color('internal', Colors.Yellow, f),
			...fn.properties.filter(p => p !== 'exported').map(p => italic(p, f))];
		result.push(`      ╰ ${tags.join('  ')}`);
	}
	if(fn.file) {
		const loc = `${fn.file}${fn.line !== undefined ? `:${fn.line}` : ''}`;
		result.push(`      ╰ ${italic('source', f)}  ${fn.sourceUrl ? `${loc}  ${f.hyperlink(fn.sourceUrl, fn.sourceUrl)}` : loc}`);
	}
	if(fn.docUrl || fn.manUrl) {
		const links = [
			...(fn.docUrl ? [f.hyperlink('rdrr.io', fn.docUrl)] : []),
			...(fn.manUrl ? [f.hyperlink(fn.version ? `man v${fn.version}` : 'man', fn.manUrl)] : [])
		];
		result.push(`      ╰ ${italic('docs', f)}    ${links.join('  ')}`);
	}
	if(fn.s3method) {
		result.push(`      ╰ ${italic('S3 method of', f)} ${color(`${fn.s3method.package}::${fn.s3method.generic}`, Colors.Magenta, f)} ${italic(`(class ${fn.s3method.class})`, f)}`);
	}
	if(fn.s4group) {
		const said = fn.s4group.viaGroup
			? `answered by ${fn.package}::${fn.s4group.group}, which covers the whole group`
			: `a package may answer it for its own class with setMethod('${fn.s4group.group}', ...)`;
		result.push(`      ╰ ${italic('S4 group', f)} ${color(fn.s4group.group, Colors.Magenta, f)} ${italic(`(${said})`, f)}`);
		if(fn.s4group.members) {
			result.push(`        ${italic('covers', f)} ${fn.s4group.members.map(m => color(m, Colors.Cyan, f)).join(', ')}`);
		}
	}
	if(fn.flowr) {
		const args = (fn.flowr.args ?? []).map(a => `${a.name}${a.roles.length > 0 ? `: ${a.roles.join('+')}` : ''}`);
		const props = fn.flowr.props.map(p => color(p, Colors.Blue, f)).join(', ');
		const returns = fn.flowr.returns ? italic(`returns ${fn.flowr.returns}`, f) : '';
		const line = [props, args.length > 0 ? italic(`(${args.join(', ')})`, f) : '', returns].filter(s => s !== '').join('  ');
		if(line !== '') {
			result.push(`      ╰ ${italic('flowR', f)}   ${line}`);
		}
		if(fn.flowr.parameters && !fn.flowrOnly) {
			result.push(`      ╰ ${italic('flowR', f)}   ${italic('reads it as', f)} ${bold(fn.name, f)}(${fn.flowr.parameters.join(', ')})`);
		}
	}
	function listLine(label: string, items: readonly BrandedIdentifier[], max: number): void {
		if(!items.length) {
			return;
		}
		const more = items.length > max ? italic(` (+${items.length - max} more)`, f) : '';
		result.push(`      ╰ ${italic(label, f)} (${items.length}): ${items.slice(0, max).join(', ')}${more}`);
	}
	listLine('dispatches to', fn.s3methods ?? [], MaxList);
	listLine('calls', fn.callees, MaxList);
	if(fn.callGraph) {
		result.push(`      ╰ ${italic('call graph', f)}  ${f.hyperlink('mermaid', fn.callGraph, true)}`);
	}
}

/** render the full view of a single package into `result` */
export function pushPackage(result: string[], f: OutputFormatter, p: SignaturePackageView): void {
	const kind = p.base ? color(' base R', Colors.Yellow, f, { style: FontStyles.Bold })
		: p.cran ? color(' CRAN', Colors.Blue, f, { style: FontStyles.Bold }) : '';
	result.push(`   ╰ ${color(p.name, Colors.Cyan, f, { style: FontStyles.Bold })} ${color('v' + p.version, Colors.Green, f)}${p.resolved ? italic(` (analyzer resolved ${p.resolved})`, f) : ''}${kind}`);
	if(p.releaseDate) {
		result.push(`      ╰ ${italic(`released ${p.releaseDate}`, f)}`);
	}
	if(p.cranPage) {
		result.push(`      ╰ ${italic('docs', f)}    ${f.hyperlink(p.cranPage, p.cranPage)}`);
	}
	const links: string[] = [];
	if(p.repoUrl) {
		links.push(f.hyperlink('mirror', p.repoUrl));
	}
	if(p.cranUrl) {
		links.push(f.hyperlink('tarball', p.cranUrl));
	}
	if(links.length) {
		result.push(`      ╰ ${links.join('  ')}`);
	}
	if(p.coreVersions?.length) {
		const first = p.coreVersions[0], last = p.coreVersions[p.coreVersions.length - 1];
		result.push(`      ╰ ${italic('in R versions', f)}: ${first === last ? first : `${first} to ${last}`} (${p.coreVersions.length})`);
	}
	result.push(`      ╰ ${italic('exports', f)} (${p.exportsTotal}): ${p.functionCount} functions, ${p.constants.length} constants, ${p.internalCount} internal, ${p.deprecated.length} deprecated`);
	if(p.constants.length) {
		const shown = p.constants.slice(0, MaxList);
		const more = p.constants.length > shown.length ? italic(` … +${p.constants.length - shown.length} more`, f) : '';
		result.push(`      ╰ ${italic('constants', f)}: ${shown.join(', ')}${more}`);
	}
	if(p.dependencies.length) {
		result.push(`      ╰ ${italic('dependencies', f)} (${p.dependencies.length})`);
		for(const [type, list] of Map.groupBy(p.dependencies, d => d.type)) {
			result.push(`         ╰ ${italic(type, f)}: ${list.map(d => `${linkPackage(d.name, f)}${d.constraint ? italic(` ${d.constraint}`, f) : ''}`).join(', ')}`);
		}
	}
	if(p.functions.length) {
		result.push(`      ╰ ${italic('functions', f)} (${p.functions.length})`);
		const sample = p.functions.slice(0, SampleFns).map(fn => bold(fn.name, f)).join(', ');
		const more = p.functions.length > SampleFns ? italic(` … +${p.functions.length - SampleFns} more (:query* for the full JSON)`, f) : '';
		result.push(`         ╰ ${italic('e.g.', f)} ${sample}${more}`);
	}
}

/** render the function hits of a wildcard search into `result` */
export function pushMatches(result: string[], f: OutputFormatter, out: SignatureQueryResult): void {
	const matches = out.matches ?? [];
	const cap = out.truncated ? italic(` (capped at ${matches.length})`, f) : '';
	const scanned = out.searched !== undefined && out.searched > (out.matchCount ?? matches.length)
		? faint(` (of ${out.searched.toLocaleString()} searched)`, f) : '';
	const onlyLatest = out.latestOnly && out.searched !== undefined
		? faint(' latest versions only, add ', f) + italic('@*', f) + faint(' to the package to search the history', f) : '';
	result.push(`   ╰ ${bold(String(out.matchCount ?? matches.length), f)} function${matches.length === 1 ? '' : 's'} matched${scanned}${cap}${onlyLatest}`);
	const fromBuiltIns = matches.filter(m => m.flowrOnly).length;
	if(fromBuiltIns > 0) {
		// the fallback answers are the ones no database records, so say which they are before listing them
		result.push(`      ${italic(`${fromBuiltIns} of them marked ${BuiltInMark} come from flowR's built-in configuration, not from a signature database`, f)}`);
	}
	for(const m of matches) {
		const matched = new Set(m.matchedParameters ?? []);
		const params = m.parameters?.length
			? `${italic('(', f)}${m.parameters.map(p => matched.has(p) ? color(p, Colors.Yellow, f, { style: FontStyles.Bold }) : italic(p, f)).join(italic(', ', f))}${italic(')', f)}`
			: '';
		const loc = m.file ? `  ${linkLocation(m.file, m.line, m.sourceUrl, f)}` : '';
		// one link on a search hit: the version-exact help page when there is one, else the rdrr.io page
		const doc = m.manUrl ? `  ${f.hyperlink('man', m.manUrl)}` : (m.docUrl ? `  ${f.hyperlink('docs', m.docUrl)}` : '');
		const own = m.flowrOnly ? `  ${color(BuiltInMark, Colors.Magenta, f, { style: FontStyles.Bold })}` : '';
		result.push(`      ╰ ${color(m.package, Colors.Cyan, f)}::${bold(m.name, f)}${params}${m.version ? italic(` v${m.version}`, f) : ''}${loc}${doc}${own}`);
	}
}

/** render the package hits of a wildcard package search into `result` */
export function pushPackages(result: string[], f: OutputFormatter, out: SignatureQueryResult): void {
	const packages = out.packages ?? [];
	const cap = out.truncated ? italic(` (capped at ${packages.length})`, f) : '';
	result.push(`   ╰ ${bold(String(packages.length), f)} package${packages.length === 1 ? '' : 's'} matched${cap}`);
	for(const pm of packages) {
		const name = pm.cranPage ? f.hyperlink(color(pm.name, Colors.Cyan, f), pm.cranPage, true) : color(pm.name, Colors.Cyan, f);
		const kind = pm.base ? italic(' base R', f) : pm.cran ? italic(' CRAN', f) : '';
		const vers = pm.versions ? `: ${pm.versions.join(', ')}` : pm.latest ? ` ${color('v' + pm.latest, Colors.Green, f)}` : '';
		result.push(`      ╰ ${name}${vers}${kind}`);
	}
}

/** render the summary of the loaded databases into `result` */
export function pushSummary(result: string[], f: OutputFormatter, out: SignatureQueryResult): void {
	// the fallback pool answers whether or not a database is loaded, so it is reported in both cases
	const builtIns = out.builtInCount
		? `      ╰ ${bold(String(out.builtInCount), f)} names come from flowR's built-in configuration ${italic(`(the ${BuiltInMark} fallback, answered even when no database records them)`, f)}`
		: undefined;
	if(out.databases.length === 0 && out.sourceCount === 0) {
		result.push(`   ╰ ${italic('No signature databases are loaded (the solver may be disabled or no bundle was found).', f)}`);
		if(builtIns) {
			result.push(builtIns);
		}
		return;
	}
	result.push(`   ╰ ${bold(String(out.packageCount), f)} packages across ${out.sourceCount} source${out.sourceCount === 1 ? '' : 's'}`);
	if(builtIns) {
		result.push(builtIns);
	}
	for(const db of out.databases) {
		result.push(`      ╰ ${color(db.scope, Colors.Cyan, f)}${db.version ? ` v${db.version}` : ''}${db.date ? italic(` (${db.date})`, f) : ''}`);
	}
	if(out.shards && out.shards.length > 0) {
		const accessed = out.shards.filter(s => s.accessed).length;
		const unpacked = out.shards.filter(s => s.unpacked).length;
		result.push(`      ╰ ${italic('shards', f)}: ${accessed}/${out.shards.length} accessed, ${unpacked}/${out.shards.length} unpacked`);
		const byScope = [...Map.groupBy(out.shards, s => s.id.split('-', 1)[0])].sort(([a], [b]) => a.localeCompare(b));
		for(const [scope, inScope] of byScope) {
			const list = inScope.map(s => {
				const state = s.accessed ? color('accessed', Colors.Green, f) : s.unpacked ? color('unpacked', Colors.Yellow, f) : faint('on disk', f);
				return `${color(s.id, Colors.Cyan, f)} ${state}`;
			}).join(', ');
			result.push(`         ╰ ${italic(scope, f)}: ${list}`);
		}
	}
}

/** where a function comes from: the packages exporting it, those `asked` for that do not, and flowR's own definitions */
export function pushFunctionOrigins(result: string[], formatter: OutputFormatter, out: FunctionOrigins, asked: readonly BrandedNamespace[] = []): void {
	if(out.packages.length === 0 && out.builtin.length === 0) {
		result.push(`   ╰ ${italic(`No package or built-in definition known for ${out.name}`, formatter)}`);
		return;
	}
	for(const hit of out.packages) {
		const where = hit.file ? ` ${faint(`(${hit.file}${hit.line !== undefined ? `:${hit.line}` : ''})`, formatter)}` : '';
		const params = hit.parameters?.length ? ` ${faint(`(${hit.parameters.join(', ')})`, formatter)}` : '';
		result.push(`   ╰ ${bold(hit.package, formatter)}${params}${hit.exported ? '' : faint(' (internal)', formatter)}${where}`);
	}
	for(const pkg of asked.filter(p => !out.packages.some(h => h.package === p))) {
		result.push(`   ╰ ${italic(`No definition known in ${pkg}`, formatter)}`);
	}
	for(const b of out.builtin) {
		const ns = b.namespace ? `${b.namespace}::` : '';
		const bits = [
			b.processor ? `processor ${b.processor}` : undefined,
			b.evalHandler ? `eval ${b.evalHandler}` : undefined,
			b.assumePrimitive ? 'primitive' : undefined,
			...b.tags
		].filter((s): s is string => s !== undefined);
		result.push(`   ╰ ${italic('flowR built-in', formatter)} ${bold(`${ns}${out.name}`, formatter)} [${b.kind}]${bits.length ? ` ${faint(bits.join(', '), formatter)}` : ''}`);
	}
}
