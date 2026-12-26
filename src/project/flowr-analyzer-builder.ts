import { type WritableFlowrConfig, type ConfigValueAt, type EngineConfig, type EngineConfigPath, FlowrConfig, type ValidFlowrConfigPaths } from '../config';
import { FlowrAnalyzer } from './flowr-analyzer';
import { retrieveEngineInstances } from '../engines';
import type { KnownParser } from '../r-bridge/parser';
import type { FlowrAnalyzerPlugin, PluginType } from './plugins/flowr-analyzer-plugin';
import type { NormalizeRequiredInput } from '../core/steps/all/core/10-normalize';
import { guard } from '../util/assert';
import { FlowrAnalyzerContext } from './context/flowr-analyzer-context';
import { FlowrAnalyzerCache } from './cache/flowr-analyzer-cache';
import { type BuiltInFlowrPluginName, type PluginToRegister, getPlugin, makePlugin } from './plugins/plugin-registry';
import { getOrSet } from '../util/collections/defaultmap';

/**
 * Builder for the {@link FlowrAnalyzer}, use it to configure all analysis aspects before creating the analyzer instance
 * with {@link FlowrAnalyzerBuilder#build|`.build()`} or {@link FlowrAnalyzerBuilder#buildSync|`.buildSync()`}.
 *
 * You can add new files and folders to analyze using the {@link FlowrAnalyzer#addRequest|`.addRequest()`} method on the resulting analyzer.
 * @see https://github.com/flowr-analysis/flowr/wiki/Analyzer
 * @example Let's create an analyzer for a single R script file:
 *
 * ```ts
 * const analyzer = new FlowrAnalyzerBuilder()
 *                      .setParser(new TreeSitterExecutor())
 *                      .buildSync()
 *                      .addRequest('file:///path/to/script.R')
 *
 * ```
 *
 * If you now want to get the dataflow information for the file, you can do this:
 *
 * ```ts
 * const dfInfo = await analyzer.dataflow();
 * console.log(dfInfo);
 * ```
 */
export class FlowrAnalyzerBuilder {
	private flowrConfig:                 WritableFlowrConfig = FlowrConfig.default();
	private parser?:                     KnownParser;
	private input?:                      Omit<NormalizeRequiredInput, 'context'>;
	private readonly plugins:            Map<PluginType, FlowrAnalyzerPlugin[]> = new Map();
	private readonly withDefaultPlugins: boolean;
	private defaultPlugins:              readonly FlowrAnalyzerPlugin[] = [];

	/**
	 * Creates a new builder for the {@link FlowrAnalyzer}.
	 * By default, the standard set of plugins as returned by {@link FlowrConfig#defaultPlugins} are registered.
	 * @param withDefaultPlugins - Whether to register the default plugins upon creation. Default is `true`.
	 * @see {@link FlowrDefaultPlugins} - for the default plugin set.
	 * @see {@link FlowrAnalyzerBuilder#registerPlugins} - to add more plugins.
	 * @see {@link FlowrAnalyzerBuilder#unregisterPlugins} - to remove plugins.
	 */
	constructor(withDefaultPlugins: boolean = true) {
		this.withDefaultPlugins = withDefaultPlugins;
		this.reloadDefaultPlugins();
	}

	/** Those given by the user stay, even if they share the name of a default one. */
	private reloadDefaultPlugins(): void {
		if(this.withDefaultPlugins) {
			for(const [type, plugins] of this.plugins) {
				this.plugins.set(type, plugins.filter(p => !this.defaultPlugins.includes(p)));
			}
			this.defaultPlugins = this.flowrConfig.defaultPlugins.map(p => makePlugin(p));
			this.registerPlugins(...this.defaultPlugins);
		}
	}

	/** Like {@link setConfig}, but keeps the plugins (and what was unregistered) unless the default ones changed. */
	private changeConfig(config: FlowrConfig): this {
		if(JSON.stringify(config.defaultPlugins) !== JSON.stringify(this.flowrConfig.defaultPlugins)) {
			return this.setConfig(config);
		}
		this.flowrConfig = config;
		return this;
	}

	/**
	 * Apply an amendment to the configuration the builder currently holds.
	 * This is mostly intended for more complex logic to transform the config.
	 * Please consider using {@link FlowrAnalyzerBuilder.configure} to set/amend individual values
	 * Per default, the value returned by {@link FlowrConfig.default} is used.
	 * @param func - Receives the current configuration of the builder and allows for amendment.
	 */
	// eslint-disable-next-line @typescript-eslint/no-invalid-void-type -- amendments usually mutate in place and return nothing
	public amendConfig(func: (config: WritableFlowrConfig) => FlowrConfig | void): this {
		return this.changeConfig(FlowrConfig.amend(this.flowrConfig, func));
	}

	/**
	 * Overwrite the configuration used by the resulting analyzer.
	 * This also unloads all default plugins and reloads them as set in the new config
	 * if the withDefaultPlugins flag was set in the constructor
	 * @param config - The new configuration.
	 */
	public setConfig(config: FlowrConfig): this {
		this.flowrConfig = config;
		this.reloadDefaultPlugins();
		return this;
	}

	// we have a type safe export to ease auto-completion
	/**
	 * Set a specific value in the configuration used by the resulting analyzer.
	 *
	 * Besides the configuration's own paths this takes an {@link EngineConfigPath}, so an engine option that
	 * lives in an array entry is reachable the same way as everything else:
	 * @example
	 * ```ts
	 * new FlowrAnalyzerBuilder()
	 *   .setEngine('tree-sitter')
	 *   .configure('engine.tree-sitter.lax', true)   // parse on, syntax errors and all
	 * ```
	 */
	public configure<K extends ValidFlowrConfigPaths | EngineConfigPath>(
		key: K,
		value: ConfigValueAt<K>
	): this;
	/** Set a specific value in the configuration used by the resulting analyzer. */
	public configure(key: ValidFlowrConfigPaths | EngineConfigPath, value: unknown): this {
		return this.changeConfig(FlowrConfig.setInConfig(this.flowrConfig, key, value as never));
	}

	/**
	 * Set the parser instance used by the analyzer.
	 * This is an alternative to {@link FlowrAnalyzerBuilder#setEngine} if you already have a parser instance.
	 * Please be aware, that if you want to parallelize multiple analyzers, there should be separate parser instances.
	 */
	public setParser(parser: KnownParser): this {
		this.parser = parser;
		return this;
	}

	/**
	 * Set the engine and hence the parser that will be used by the analyzer.
	 * This is an alternative to {@link FlowrAnalyzerBuilder#setParser} if you do not have a parser instance at hand.
	 * @param engine - The engine to analyze with; its own options are set with
	 *               {@link FlowrAnalyzerBuilder#configure|configure} (`engine.tree-sitter.lax`, ...).
	 */
	public setEngine(engine: EngineConfig['type']): this {
		this.parser = undefined;
		return this.configure('defaultEngine', engine);
	}

	/** Additional parameters for the analyses. */
	public setInput(input: Omit<NormalizeRequiredInput, 'context'>): this {
		this.input = input;
		return this;
	}

	/**
	 * Register one or multiple additional plugins.
	 * For the default plugin set, please refer to {@link FlowrDefaultPlugins}, they can be registered
	 * by passing `true` to the {@link FlowrAnalyzerBuilder} constructor.
	 * @param plugin - One or multiple plugins to register.
	 * @see {@link FlowrAnalyzerBuilder#unregisterPlugins} to remove plugins.
	 */
	public registerPlugins<T extends BuiltInFlowrPluginName | string>(...plugin: readonly PluginToRegister<T>[]): this {
		for(const p of plugin) {
			const s = makePlugin(p);
			getOrSet(this.plugins, s.type, () => []).push(s);
		}
		return this;
	}

	/**
	 * Remove one or multiple plugins, given as such, by their name, or by the name they are registered with.
	 * @see {@link FlowrAnalyzerBuilder#registerPlugins} to add plugins.
	 */
	public unregisterPlugins(...plugin: readonly (FlowrAnalyzerPlugin | string | BuiltInFlowrPluginName)[]): this {
		for(const p of plugin) {
			const name = typeof p === 'string' ? getPlugin(p, [])?.name ?? p : p.name;
			for(const [type, plugins] of this.plugins) {
				this.plugins.set(type, plugins.filter((pl) => pl.name !== name));
			}
		}
		return this;
	}

	/**
	 * Create the {@link FlowrAnalyzer} instance using the given information.
	 * Please note that the only reason this is `async` is that if no parser is set,
	 * we need to retrieve the default engine instance which is an async operation.
	 * If you have already initialized the engine (e.g., with {@link TreeSitterExecutor#initTreeSitter}),
	 * you can use the synchronous version {@link FlowrAnalyzerBuilder#buildSync} instead.
	 */
	public async build(): Promise<FlowrAnalyzer> {
		if(!this.parser) {
			const engines = await retrieveEngineInstances(this.flowrConfig, true);
			this.parser = engines.engines[engines.default] as KnownParser;
		}
		const analyzer = this.buildSync();
		// when the assumed R version is auto (the default), detect the engine's R version once and record it, so
		// versioned (base-R) resolution and `:version` reflect the installed R (or the default when it reports none)
		const assumed = this.flowrConfig.solver.sigdb.assumedRVersion;
		if(assumed === undefined || assumed === 'auto') {
			try {
				analyzer.context().setDetectedRVersion(await this.parser.rVersion());
			} catch{ /* leave undetected: resolveAssumedRVersion falls back to the default assumed version */ }
		}
		return analyzer;
	}

	/**
	 * {@link FlowrAnalyzerBuilder#build|Build} the analyzer and {@link FlowrAnalyzer#addRequest|add} the given requests to it,
	 * e.g., `await new FlowrAnalyzerBuilder().setParser(parser).buildFor('x <- 1')`.
	 */
	public async buildFor(...request: Parameters<FlowrAnalyzer['addRequest']>): Promise<FlowrAnalyzer> {
		return (await this.build()).addRequest(...request);
	}

	/**
	 * Synchronous version of {@link FlowrAnalyzerBuilder#build}, please only use this if you have set the parser using
	 * {@link FlowrAnalyzerBuilder#setParser} before, otherwise an error will be thrown.
	 */
	public buildSync(): FlowrAnalyzer {
		guard(this.parser !== undefined, 'No parser set, please use the setParser or setEngine method to set a parser before building the analyzer');

		const context = new FlowrAnalyzerContext(this.flowrConfig, this.plugins);
		if(this.flowrConfig.solver.sigdb.enabled && this.flowrConfig.solver.sigdb.eagerlyLoad) {
			context.deps.eagerlyLoadSignatureDatabases();
		}
		const cache = FlowrAnalyzerCache.create({ parser: this.parser, context, ...(this.input ?? {}) });

		return new FlowrAnalyzer(
			this.parser,
			context,
			cache
		);
	}
}
