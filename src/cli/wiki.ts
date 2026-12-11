import { exitSafe } from '../util/proc';
import { makeDocContextForTypes } from '../documentation/wiki-mk/doc-context';
import { RShell } from '../r-bridge/shell';
import { TreeSitterExecutor } from '../r-bridge/lang-4.x/tree-sitter/tree-sitter-executor';
import type { DocMakerArgs, DocMakerLike, DocMakerOutputArgs } from '../documentation/wiki-mk/doc-maker';
import fs from 'fs';
import { setMinLevelOfAllLogs } from '../../test/functionality/_helper/log';
import { LogLevel } from '../util/log';
import commandLineUsage, { type OptionDefinition } from 'command-line-usage';
import commandLineArgs from 'command-line-args';
import { flowrVersion } from '../util/version';
import { WikiFaq } from '../documentation/wiki-faq';
import { ansiFormatter, ColorEffect, Colors, FontStyles } from '../util/text/ansi';
import {
	WikiCore, WikiDataflowGraph,
	WikiEngine,
	WikiHelperObjects,
	WikiInterface, WikiLintingAndTesting,
	WikiNormalizedAst,
	WikiQuery,
	WikiSearch
} from '../documentation';
import { WikiCfg } from '../documentation/wiki-cfg';
import { WikiOnboarding } from '../documentation/wiki-onboarding';
import { WikiAnalyzer } from '../documentation/wiki-analyzer';
import { IssueLintingRule } from '../documentation/issue-linting-rule';
import { DocReadme } from '../documentation/doc-readme';
import { WikiLinter } from '../documentation/wiki-linter';
import os from 'os';
import { WikiSetup } from '../documentation/wiki-setup';
import { WikiOverview } from '../documentation/wiki-overview';
import { WikiAbsint } from '../documentation/wiki-absint';
import { WikiCreateLintingRules } from '../documentation/wiki-create-linting-rules';
import { WikiSignatureDatabase } from '../documentation/wiki-signature-database';

export const AllWikiDocuments = [
	new WikiFaq(),
	new WikiSearch(),
	new WikiCfg(),
	new WikiQuery(),
	new WikiOnboarding(),
	new WikiAnalyzer(),
	new WikiEngine(),
	new WikiHelperObjects(),
	new WikiNormalizedAst(),
	new WikiCore(),
	new WikiSetup(),
	new WikiOverview(),
	new WikiInterface(),
	new WikiDataflowGraph(),
	new WikiLintingAndTesting(),
	new WikiLinter(),
	new WikiAbsint(),
	new WikiCreateLintingRules(),
	new WikiSignatureDatabase(),
	new IssueLintingRule(),
	new DocReadme()
] as const satisfies DocMakerLike[];

export type ValidWikiDocumentTargets = ReturnType<typeof AllWikiDocuments[number]['getTarget']>;
export type ValidWikiDocumentTargetsNoSuffix = ValidWikiDocumentTargets extends `${infer Name}.${string}` ? Name : never;

function sortByLeastRecentChanged(wikis: DocMakerLike[]): DocMakerLike[] {
	return wikis.slice().sort((a, b) => {
		const aStat = fs.existsSync(a.getProducer()) ? fs.statSync(a.getProducer()) : undefined;
		const bStat = fs.existsSync(b.getProducer()) ? fs.statSync(b.getProducer()) : undefined;
		const aMTime = aStat ? aStat.mtime.getTime() : 0;
		const bMTime = bStat ? bStat.mtime.getTime() : 0;
		return bMTime - aMTime;
	});
}

const GitHubPageCharacterLimit = 450_000;

function warnIfNearGitHubLimit(file: string): void {
	let size: number;
	try {
		size = fs.readFileSync(file, 'utf-8').length;
	} catch{
		return;
	}
	if(size > GitHubPageCharacterLimit) {
		console.warn(ansiFormatter.format(`  [${file}] has ${size} characters, which is over the ${GitHubPageCharacterLimit} GitHub renders a wiki page up to; split it or trim it`, { style: FontStyles.Bold, color: Colors.Yellow, effect: ColorEffect.Foreground }));
	}
}

/** Updates and optionally re-creates all flowR wikis. */
export async function makeAllWikis(force: boolean, filter: string[] | undefined) {
	const setupStart = new Date();
	console.log('Setting up wiki generation...');
	const shell = new RShell();
	console.log('  * R shell initialized');
	await TreeSitterExecutor.initTreeSitter();
	const treeSitter = new TreeSitterExecutor();
	console.log('  * Tree-sitter parser initialized');
	const ctx = makeDocContextForTypes(shell);
	console.log('  * Wiki context prepared');
	if(force) {
		console.log(ansiFormatter.format('Forcing wiki regeneration (existing files will be overwritten)', { style: FontStyles.Bold, color: Colors.Yellow, effect: ColorEffect.Foreground }));
	}
	const info: DocMakerArgs & DocMakerOutputArgs = {
		ctx,
		shell, treeSitter,
		force,
		readFileSync(f: fs.PathLike) {
			try {
				return fs.readFileSync(f);
			} catch{
				return undefined;
			}
		},
		writeFileSync: fs.writeFileSync
	};

	console.log(`Setup for wiki generation took ${(Date.now() - setupStart.getTime())}ms`);
	const changedWikis = new Set<string>();
	const failed: string[] = [];
	try {
		const sortedDocs = sortByLeastRecentChanged(AllWikiDocuments);
		console.log(`Generating ${sortedDocs.length} wikis/docs, sorted by most recently updated...`);
		for(const doc of sortedDocs) {
			const type = doc.getTarget().toLowerCase().includes('wiki') ? 'Wiki' : 'Doc';
			if(filter && !filter.some(f => doc.getTarget().includes(f))) {
				console.log(`  * Skipping ${type} (filtered out): ${doc.getTarget()}`);
				continue;
			}
			const now = new Date();
			console.log(ansiFormatter.format(`  [${doc.getTarget()}] Updating ${type}...`, { style: FontStyles.Bold, color: Colors.Cyan, effect: ColorEffect.Foreground }));
			let changed: boolean;
			try {
				changed = await doc.make(info);
			} catch(error) {
				failed.push(doc.getTarget());
				console.error(`  [${doc.getTarget()}] Error while generating ${type}:`, error);
				continue;
			}
			const text = changed ? `${type} updated` : `${type} identical, no changes made`;
			if(changed) {
				changedWikis.add(doc.getTarget());
			}
			const color = changed ? Colors.Green : Colors.White;
			console.log(ansiFormatter.format(`  [${doc.getTarget()}] ${text}: ${doc.getTarget()} (took ${Date.now() - now.getTime()}ms)`, { color, effect: ColorEffect.Foreground }));
			for(const out of doc.getWrittenSubfiles()) {
				changedWikis.add(out);
				console.log(`    - Also updated: ${out}`);
			}
			for(const out of [doc.getTarget(), ...doc.getWrittenSubfiles()]) {
				warnIfNearGitHubLimit(out);
			}
		}
	} finally {
		shell.close();
	}
	if(failed.length > 0) {
		console.error(`    * Failed to generate ${failed.length} wiki/doc files: ${failed.join(', ')}`);
		process.exitCode = 1;
	}
	console.log('All wikis processed in ' + (new Date().getTime() - setupStart.getTime()) + 'ms');
	console.log(`    * Changed ${changedWikis.size} wiki/doc files.`);
	// write a temp file in the os temp dir with the changed wikis
	const filename = `${os.tmpdir()}/flowr-wiki-changed-files.txt`;
	fs.writeFileSync(`${filename}`, Array.from(changedWikis).join('\n'));
	console.log(`    * List of changed wikis/docs written to ${filename}`);
}

if(require.main === module) {
	const wikiOptions: OptionDefinition[] = [
		{ name: 'force', alias: 'F', type: Boolean, description: 'Overwrite existing wiki files, even if nothing changes' },
		{ name: 'filter', alias: 'f', type: String, multiple: true, description: 'Only generate wikis whose target path contains the given string' },
		{ name: 'help', alias: 'h', type: Boolean, description: 'Print this usage guide for the wiki generator' },
		{ name: 'keep-alive', type: Boolean, description: 'Keep-alive wiki generator (only sensible with a reloading script like node --watch)' },
	];

	interface WikiCliOptions {
		force:        boolean;
		filter?:      string[];
		help:         boolean;
		'keep-alive': boolean;
	}

	const optionHelp = [
		{
			header:  `flowR (version ${flowrVersion().toString()})`,
			content: 'Documentation (wiki, issue, ...) generator for flowR'
		},
		{ header: 'Synopsis', content: ['$ wiki {bold --help}', '$ wiki {bold --force}', '$ wiki {bold --filter} {italic "dataflow"}'] },
		{ header: 'Options', optionList: wikiOptions }
	];

	setMinLevelOfAllLogs(LogLevel.Fatal);
	// parse args
	const options = commandLineArgs(wikiOptions) as WikiCliOptions;
	if(options.help) {
		console.log(commandLineUsage(optionHelp));
		process.exit(0);
	}
	void makeAllWikis(options.force, options.filter).catch(err => {
		console.error('Error while generating wikis:', err);
		exitSafe(1);
	}).then(() => {
		if(options['keep-alive']) {
			console.log('Wiki generator running in keep-alive mode...');
			setInterval(() => {
				// do nothing, just keep alive
			}, 100);
		}
	});
}
