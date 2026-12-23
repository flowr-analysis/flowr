/**
 * The main script to run flowR.
 *
 * If started with arguments, it may be used to run a single of the flowR scripts.
 * Otherwise, it will start a REPL that can call these scripts and return their results repeatedly.
 */
/* must stay first: it caches the compilation of everything loaded after it */
import './compile-cache';
import type { DeepReadonly } from 'ts-essentials';
import type { Server } from './repl/server/net';
import { flowrVersion, printVersionInformation } from '../util/version';
import commandLineUsage from 'command-line-usage';
import { log, setVerbose } from '../util/log';
import { ansiFormatter, ColorEffect, Colors, FontStyles, formatter, italic, setFormatter, voidFormatter } from '../util/text/ansi';
import commandLineArgs from 'command-line-args';
import { type EngineConfig, FlowrConfig, type KnownEngines } from '../config';
import { guard } from '../util/assert';
import { type ScriptInformation, scripts } from './common/scripts-info';
import { waitOnScript } from './repl/execute';
import { standardReplOutput } from './repl/commands/repl-main';
import { repl, replProcessAnswer } from './repl/core';
import { exitSafe } from '../util/proc';
import { printVersionRepl } from './repl/print-version';
import { defaultConfigFile, flowrMainOptionDefinitions, getScriptArguments, getScriptsText } from './flowr-main-options';
import type { KnownParser } from '../r-bridge/parser';
import fs from 'fs';
import { retrieveEngineInstances } from '../engines';
import { FlowrAnalyzerBuilder } from '../project/flowr-analyzer-builder';
import { SecureMode } from '../util/secure-mode';

export const toolName = 'flowr';

export interface FlowrCliOptions {
	'config-file':      string
	'config-json':      string
	'trust-config':     boolean
	'no-ansi':          boolean
	'no-fs':            boolean
	'r-path':           string | undefined
	'r-session-access': boolean
	secure:             boolean
	execute:            string | undefined
	help:               boolean
	port:               number
	script:             string | undefined
	server:             boolean
	verbose:            boolean
	version:            boolean
	ws:                 boolean
	'ws-allow-origin':  string[] | undefined
	'default-engine':   EngineConfig['type'] | undefined

	'engine.r-shell.disabled':  boolean
	'engine.r-shell.r-path':    string | undefined
	'engine.r-shell.pipe-bind': boolean

	'engine.tree-sitter.disabled':              boolean
	'engine.tree-sitter.wasm-path':             string | undefined
	'engine.tree-sitter.tree-sitter-wasm-path': string | undefined
	'engine.tree-sitter.lax':                   boolean
}

export const optionHelp = [
	{
		header:  `flowR (version ${flowrVersion().toString()})`,
		content: 'A static dataflow analyzer and program slicer for R programs'
	},
	{
		header:  'Synopsis',
		content: [
			`$ ${toolName} {bold --help}`,
			`$ ${toolName} {bold --version}`,
			`$ ${toolName} {bold --server}`,
			`$ ${toolName} {bold --execute} {italic ":parse 2 - 4"}`,
			`$ ${toolName} {bold slicer} {bold --help}`,
		]
	},
	{ header: 'Options', optionList: flowrMainOptionDefinitions }
];

function parseOptions(): FlowrCliOptions {
	try {
		return commandLineArgs(flowrMainOptionDefinitions) as FlowrCliOptions;
	} catch(e) {
		console.error(`${(e as Error).message}, see --help for what is available`);
		process.exit(1);
	}
}

const options = parseOptions();

setVerbose(options.verbose === true);
log.debug(`flowR ${flowrVersion().toString()}, node ${process.version}, ${process.platform}/${process.arch}`);
log.info('running with options', options);

if(options.secure) {
	SecureMode.enable();
}
if(SecureMode.isEnabled() && options['r-session-access']) {
	console.error('The secure mode forbids --r-session-access, as it would run R code');
	process.exit(1);
}

if(options['no-ansi'] || (process.env.NO_COLOR !== undefined && process.env.NO_COLOR !== '')) {
	log.info('disabling ansi colors');
	setFormatter(voidFormatter);
}

function createConfig(): FlowrConfig {
	// a file named by the user is trusted, a flowr.json found in the analyzed project is not
	const file = options['no-fs'] ? undefined : options['config-file'];
	const given = options['config-json'] || (file && fs.readFileSync(file, 'utf8'));
	let config = given ? FlowrConfig.parse(given)
		: options['no-fs'] ? FlowrConfig.default() : FlowrConfig.fromFile(defaultConfigFile, process.cwd(), options['trust-config']);
	if(config === undefined) {
		throw new Error('the given config is invalid');
	}

	// for all options that we manually supply that have a config equivalent, set them in the config
	config = FlowrConfig.amend(config, c => {
		(c.engines as EngineConfig[]) ??= [];

		function engine<E extends EngineConfig>(values: E): void {
			const engines = c.engines as EngineConfig[];
			const at = engines.findIndex(e => e.type === values.type);
			const given = Object.fromEntries(Object.entries(values).filter(([, v]) => v !== undefined));
			if(at < 0) {
				engines.push(given as E);
			} else {
				engines[at] = { ...engines[at], ...given };
			}
		}

		if(!options['engine.r-shell.disabled']) {
			engine({
				type:     'r-shell',
				rPath:    options['r-path'] || options['engine.r-shell.r-path'],
				pipeBind: options['engine.r-shell.pipe-bind']
			});
		}

		if(!options['engine.tree-sitter.disabled']) {
			engine({
				type:               'tree-sitter',
				wasmPath:           options['engine.tree-sitter.wasm-path'],
				treeSitterWasmPath: options['engine.tree-sitter.tree-sitter-wasm-path'],
				lax:                options['engine.tree-sitter.lax']
			});
		}

		if(options['default-engine']) {
			c.defaultEngine = options['default-engine'];
		}

		if(options['no-fs']) {
			(c.solver.sigdb as { enabled: boolean }).enabled = false;
		}

		return c;
	});

	const engine = options['default-engine'];
	if(engine && FlowrConfig.getForEngine(config, engine) === undefined) {
		throw new Error(`the default engine '${engine}' is disabled or unknown`);
	}
	return config;
}

function hookSignalHandlers(engines: { engines: KnownEngines; default: keyof KnownEngines }) {
	function end() {
		if(options.execute === undefined) {
			console.log(`\n${italic('Exiting...')}`);
		}
		Object.values(engines.engines).forEach(e => e?.close());
		exitSafe(0);
	}

	process.on('SIGINT', end);
	process.on('SIGTERM', end);
}

/** Work in the background that fails must not take a running session or server with it, and without a reader there is nothing left to do. */
function surviveRejections() {
	process.stdout.on('error', (e: NodeJS.ErrnoException) => {
		if(e.code !== 'EPIPE') {
			throw e;
		}
		process.exit(0);
	});
	process.on('unhandledRejection', e => {
		log.error(`Unhandled rejection: ${(e as Error)?.stack ?? String(e)}`);
		console.error(`Something failed in the background: ${(e as Error)?.message ?? String(e)}`);
	});
}

function getReplPlugins(config: FlowrConfig) {
	const plugins = config.repl.plugins.filter(p => p !== 'flowr:default');
	if(plugins.length !== config.repl.plugins.length) {
		return plugins.concat(config.defaultPlugins);
	} else {
		return plugins;
	}
}

async function mainRepl() {
	const config = createConfig();

	if(options.script) {
		const script = (scripts as DeepReadonly<Record<string, ScriptInformation>>)[options.script];
		guard(script !== undefined, `Unknown script target "${options.script}", pick one of ${getScriptsText()}.`);
		const target = script.target as string | undefined;
		guard(target !== undefined, `Unknown script target "${options.script}", pick one of ${getScriptsText()}.`);
		console.log(`Running script '${formatter.format(options.script, { style: FontStyles.Bold })}'`);
		log.debug(`Script maps to "${target}"`);
		await waitOnScript(`${__dirname}/${target}`, getScriptArguments(options.script, process.argv), undefined, true);
		return exitSafe(0);
	}

	if(options.help) {
		console.log(commandLineUsage(optionHelp));
		return exitSafe(0);
	}

	const engines = await retrieveEngineInstances(config);
	const defaultEngine = engines.engines[engines.default] as KnownParser;

	if(options.version) {
		const enginesList = Object.values(engines.engines);
		if(enginesList.length > 0) {
			await printVersionInformation(standardReplOutput, enginesList[0]);
			for(const engine of enginesList.slice(1)) {
				console.log('');
				await printVersionInformation(standardReplOutput, engine, true);
			}
		}
		for(const engine of enginesList) {
			engine?.close();
		}
		return exitSafe(0);
	}
	hookSignalHandlers(engines);

	const analyzer = new FlowrAnalyzerBuilder(false)
		.setParser(defaultEngine)
		.setConfig(config)
		.registerPlugins(...getReplPlugins(config))
		.buildSync();

	const allowRSessionAccess = options['r-session-access'] ?? false;
	if(options.execute) {
		return exitSafe(await replProcessAnswer(analyzer, standardReplOutput, options.execute, allowRSessionAccess) ? 0 : 1);
	} else {
		await printVersionRepl(defaultEngine);
		const w = (x: string) => ansiFormatter.format(x, { color: Colors.White, effect: ColorEffect.Foreground, style: FontStyles.Italic });
		console.log(w('use ') + ansiFormatter.format(':help', { color: Colors.White, effect: ColorEffect.Foreground, style: FontStyles.Bold })  + w(' to get a list of available commands.'));
		surviveRejections();
		await repl({ analyzer, allowRSessionAccess, ...(options['no-fs'] ? { historyFile: '' } : {}) });
	}
	exitSafe(0);
}

async function mainServer(useWebSocket: boolean) {
	const config = createConfig();
	const engines = await retrieveEngineInstances(config);
	hookSignalHandlers(engines);
	surviveRejections();
	// the server stack (incl. the `ws` websocket library) is only loaded when actually running a server,
	// so the common one-shot analysis path does not pay for evaluating it
	const { FlowRServer } = await import('./repl/server/server');
	const { NetServer, WebSocketServerWrapper } = await import('./repl/server/net');
	const backend: Server = useWebSocket ? new WebSocketServerWrapper(options['ws-allow-origin']) : new NetServer();
	await new FlowRServer(engines.engines, engines.default, options['r-session-access'], config, backend).start(options.port);
}

async function main() {
	try {
		guard(typeof (new Map()).entries().filter === 'function',
			`flowR requires a JavaScript runtime with Iterator Helper support (e.g. node >= 22), but this is node ${process.version}.`);
		if(options.server) {
			await mainServer(options.ws);
		} else {
			await mainRepl();
		}
	} catch(e) {
		const err = e as Error;
		console.error(formatter.format(`flowR failed to start: ${err.message}`, { color: Colors.Red, effect: ColorEffect.Foreground, style: FontStyles.Bold }));
		if(options.verbose) {
			console.error(err.stack);
		} else {
			console.error(italic('Run again with --verbose for the full stack trace.'));
		}
		exitSafe(1);
	}
}

void main();
