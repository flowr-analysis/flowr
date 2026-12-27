import type { AnalysisProgressListener } from '../analysis-progress';
import { FlowrAnalyzerFilesContext, type RAnalysisRequest, type ReadOnlyFlowrAnalyzerFilesContext } from './flowr-analyzer-files-context';
import type { ProjectKind } from './project-kind';
import { FlowrAnalyzerDependenciesContext, type ReadOnlyFlowrAnalyzerDependenciesContext } from './flowr-analyzer-dependencies-context';
import type { Range } from 'semver';
import { type FlowrAnalyzerPlugin, PluginType } from '../plugins/flowr-analyzer-plugin';
import { FlowrAnalyzerLoadingOrderContext } from './flowr-analyzer-loading-order-context';
import type { FlowrAnalyzerLoadingOrderPlugin } from '../plugins/loading-order-plugins/flowr-analyzer-loading-order-plugin';
import type { FlowrAnalyzerPackageVersionsPlugin } from '../plugins/package-version-plugins/flowr-analyzer-package-versions-plugin';
import type { FlowrAnalyzerProjectDiscoveryPlugin } from '../plugins/project-discovery/flowr-analyzer-project-discovery-plugin';
import type { FlowrAnalyzerFilePlugin } from '../plugins/file-plugins/flowr-analyzer-file-plugin';
import { FlowrAnalyzerFunctionsContext } from './flowr-analyzer-functions-context';
import { type fileProtocol, type RParseRequestFromFile, type RParseRequests, requestFromInput } from '../../r-bridge/retriever';
import { FlowrConfig, type InstrumentConfig, type InstrumentTargets, resolveAssumedRVersion, mergeOverwrite } from '../../config';
import { setLogLevel, type LogLevelName } from '../../util/log';
import type { DeepPartial } from 'ts-essentials';
import { type FileRole, type FlowrFileProvider, FlowrInlineTextFile } from './flowr-file';
import { type ReadOnlyFlowrAnalyzerEnvironmentContext, FlowrAnalyzerEnvironmentContext } from './flowr-analyzer-environment-context';
import { type ReadOnlyFlowrAnalyzerMetaContext, FlowrAnalyzerMetaContext } from './flowr-analyzer-meta-context';
import type { FlowrAnalyzer, ForkOptions } from '../flowr-analyzer';
import { type ReadOnlyFlowrAnalyzerIncrementalAnalysisContext, FlowrAnalyzerIncrementalAnalysisContext } from './flowr-analyzer-incremental-analysis-context';
import { type InvalidationEvent, type InvalidationEventReceiver, InvalidationEventType } from '../cache/flowr-cache';
import { FlowrAnalyzerGasContext, type ReadOnlyFlowrAnalyzerGasContext } from './flowr-analyzer-gas-context';
import { FlowrAnalyzerDerivedContext, type ReadOnlyFlowrAnalyzerDerivedContext } from './flowr-analyzer-derived-context';
import type { FlowrAnalyzerGasPlugin } from '../plugins/gas-plugins/flowr-analyzer-gas-plugin';
import type { FlowrAnalyzerIncrementalDataflowUpdateTypePlugin } from '../plugins/incremental/incremental-dataflow/flowr-analyzer-incremental-dataflow-update-type-plugin';
import type { FlowrAnalyzerIncrementalDataflowHeuristicPlugin } from '../plugins/incremental/incremental-dataflow/flowr-analyzer-incremental-dataflow-heuristic-plugin';
import { type FnInfo, type FnInfoOptions, fnInfo } from '../../dataflow/environments/query-fn-props';
import { Identifier } from '../../dataflow/environments/identifier';
import { CacheScope, GlobalCaches } from '../../util/global-caches';

/**
 * This is a read-only interface to the {@link FlowrAnalyzerContext}.
 * It prevents you from modifying the context, but allows you to inspect it (which is probably what you want when using the {@link FlowrAnalyzer}).
 * If you are a {@link FlowrAnalyzerPlugin} and want to modify the context, you can use the {@link FlowrAnalyzerContext} directly.
 */
export interface ReadOnlyFlowrAnalyzerContext {
	/** Project metadata such as name, version, and namespace. */
	readonly meta:             ReadOnlyFlowrAnalyzerMetaContext;
	/** Files to be analyzed and their loading order. */
	readonly files:            ReadOnlyFlowrAnalyzerFilesContext;
	/** Identified dependencies and their versions. */
	readonly deps:             ReadOnlyFlowrAnalyzerDependenciesContext;
	/** Environment information used during analysis. */
	readonly env:              ReadOnlyFlowrAnalyzerEnvironmentContext;
	/** The incremental context provides potential information for the next incremental analysis run */
	readonly inc:              ReadOnlyFlowrAnalyzerIncrementalAnalysisContext;
	/** The configuration options used by the analyzer. */
	readonly config:           FlowrConfig;
	/** class names of plugins that activated (produced a result) since the last reset; only filled when `config.repl.showPlugins` is set */
	readonly activatedPlugins: ReadonlySet<string>;
	/** What flowR knows about the function `name` (a bare or `pkg::` name), from its built-ins and the signature database, see {@link fnInfo}. */
	functionInfo(name: Identifier | string, options?: FnInfoOptions): FnInfo | undefined;
	/** The project kind the effective {@link config} is specialized for and the overrides it applies, or `undefined` when no specialization is in effect. */
	configSpecialization(): { readonly kind: ProjectKind, readonly overwrite: DeepPartial<FlowrConfig> } | undefined;
	/** The R version analysis assumes when resolving versioned (base-R) exports (see `solver.sigdb.assumedRVersion`). */
	readonly resolvedRVersion: string;
	/** Whether {@link resolvedRVersion} is a genuine signal (a config pin, project metadata, or an engine-detected version) rather than the fallback default. */
	readonly rVersionKnown:    boolean;
	/** Where {@link resolvedRVersion} comes from, as only {@link RVersionOrigin.Config} and {@link RVersionOrigin.Metadata} say anything about the analyzed code. */
	readonly rVersionOrigin:   RVersionOrigin;
	/** Classify the {@link ProjectKind} of the project, see {@link ReadOnlyFlowrAnalyzerFilesContext#projectKind}. */
	projectKind(): ProjectKind;
	/** The versions a dependency can possibly have, see {@link ReadOnlyFlowrAnalyzerDependenciesContext#inferredRange}. */
	inferredRange(name: string): Range | undefined;
	/**
	 * Resource-usage guard (gas).
	 * Call `ctx.gas.checkGas(key)` at expensive analysis sites to obtain the current pressure level.
	 * Returns `GasLevel.Normal` with zero overhead when gas is disabled for `key`.
	 * @see {@link ReadOnlyFlowrAnalyzerGasContext}
	 */
	readonly gas:              ReadOnlyFlowrAnalyzerGasContext;
	/**
	 * Whatever is computed from the current analysis on demand and shared until it changes,
	 * see {@link ReadOnlyFlowrAnalyzerDerivedContext#derive}.
	 */
	readonly derived:          ReadOnlyFlowrAnalyzerDerivedContext;
}

/** Where the R version an analysis assumes comes from, see {@link ReadOnlyFlowrAnalyzerContext.rVersionOrigin}. */
export const enum RVersionOrigin {
	/** pinned via `solver.sigdb.assumedRVersion` */
	Config   = 'config',
	/** stated by the project itself (e.g. a `DESCRIPTION` `Depends: R (>= x)`) */
	Metadata = 'metadata',
	/** detected from the R installation running the analysis, which says nothing about the analyzed code */
	Engine   = 'engine',
	/** nothing said anything, so the fallback default is used */
	Default  = 'default'
}

/**
 * This summarizes the other context layers used by the {@link FlowrAnalyzer}.
 * Have a look at the attributes and layers listed below (e.g., {@link files} and {@link deps})
 * to get an idea of the capabilities provided by this context.
 * Besides these, this layer only orchestrates the different steps and layers, providing a collection of convenience methods.
 * In general, you do not have to worry about these details, as the {@link FlowrAnalyzerBuilder} and {@link FlowrAnalyzer} take care of them.
 *
 * To inspect, e.g., the loading order, you can do so via {@link ReadOnlyFlowrAnalyzerLoadingOrderContext#getLoadingOrder|files.loadingOrder.getLoadingOrder}.
 * To get information on a specific library, use {@link ReadOnlyFlowrAnalyzerDependenciesContext#getDependency|deps.getDependency}.
 * If you are just interested in inspecting the context, you can use {@link ReadOnlyFlowrAnalyzerContext} instead (e.g., via {@link inspect}).
 */
export class FlowrAnalyzerContext implements ReadOnlyFlowrAnalyzerContext, InvalidationEventReceiver {
	public readonly meta:    FlowrAnalyzerMetaContext;
	public readonly files:   FlowrAnalyzerFilesContext;
	public readonly deps:    FlowrAnalyzerDependenciesContext;
	public env:              FlowrAnalyzerEnvironmentContext;
	public readonly inc:     FlowrAnalyzerIncrementalAnalysisContext;
	/** class names of plugins that activated since the last reset; only filled when `config.repl.showPlugins` is set */
	public readonly activatedPlugins = new Set<string>();
	public readonly gas:     FlowrAnalyzerGasContext;
	public readonly derived: FlowrAnalyzerDerivedContext;
	/** told what the analysis is busy with, e.g. to show it to the user */
	public progress:         AnalysisProgressListener | undefined;
	/** instruments this context only, on top of what the (possibly shared) config states, see {@link instrumented} */
	public instrument:       InstrumentConfig = {};
	private _analyzer:       FlowrAnalyzer | undefined;

	public readonly plugins:    ReadonlyMap<PluginType, readonly FlowrAnalyzerPlugin[]>;
	/** the configuration as given, i.e. before {@link FlowrConfig.specializeConfig} is applied */
	public readonly baseConfig: FlowrConfig;
	/** the {@link config} per project kind it is specialized for, so that a kind always has the same object (`undefined` if not specialized) */
	private configs = new Map<ProjectKind | undefined, FlowrConfig>();
	/** set while classifying, as the classification must not read the config it decides, see {@link kindToSpecializeFor} */
	private _classifying = false;

	/** accumulated runtime overrides from {@link updateConfig}, applied on top of the specialized config so they always win */
	private runtimeOverrides: DeepPartial<FlowrConfig> | undefined;
	private _appliedLogLevel: LogLevelName | undefined;

	/**
	 * {@link baseConfig} specialized for the project {@link ProjectKind}, with any {@link updateConfig|runtime
	 * overrides} applied on top (those win over both base and specialization).
	 */
	public get config(): FlowrConfig {
		const cfg = this.specializedConfig();
		if(cfg.logLevel !== undefined && cfg.logLevel !== this._appliedLogLevel) {
			this._appliedLogLevel = cfg.logLevel;
			setLogLevel(cfg.logLevel);
		}
		return cfg;
	}

	private specializedConfig(): FlowrConfig {
		const kind = this.baseConfig.specializeConfig === undefined || this._classifying ? undefined : this.kindToSpecializeFor();
		let config = this.configs.get(kind);
		if(config === undefined) {
			config = kind === undefined ? this.baseConfig : FlowrConfig.forKind(this.baseConfig, kind);
			if(this.runtimeOverrides !== undefined) {
				// a fresh object, so the shared base is not mutated
				config = mergeOverwrite(config, this.runtimeOverrides) as FlowrConfig;
			}
			this.configs.set(kind, config);
		}
		return config;
	}

	/**
	 * Apply a runtime {@link FlowrConfig} update. It is layered on top of the specialized config (so it wins over
	 * project-kind specialization) and never mutates the shared {@link baseConfig}. The analysis cache must be
	 * invalidated separately (see {@link FlowrAnalyzer.updateConfig}), as the results were computed under the old config.
	 */
	public updateConfig(update: DeepPartial<FlowrConfig>): void {
		const overrides = this.runtimeOverrides;
		const configs = this.configs;
		this.runtimeOverrides = mergeOverwrite(this.runtimeOverrides ?? {}, update);
		this.configs = new Map(); // recompute on next `config` access
		try {
			const { error } = FlowrConfig.Schema.validate(this.config, { allowUnknown: false, abortEarly: false });
			if(error) {
				throw new Error(`invalid config update: ${error.message}`);
			}
		} catch(e) {
			this.runtimeOverrides = overrides;
			this.configs = configs;
			throw e;
		}
		this.configChanged();
	}

	/**
	 * Discards every {@link updateConfig} override made so far, reverting {@link config} back to {@link baseConfig} (specialized for the project kind).
	 * This is the configuration the context was created with, *not* the {@link FlowrConfig.default|default one} of flowR.
	 */
	public resetConfig(): void {
		this.runtimeOverrides = undefined;
		this.configs = new Map();
		this.configChanged();
	}

	/** Pass the new configuration on to whatever read the one before, and drop what was decided by it. */
	private configChanged(): void {
		this.projectChanged();
		const { gas, project, semantics } = this.config;
		this.gas.configure(gas);
		if(this.env.builtInsConfig !== semantics.environment.overwriteBuiltIns) {
			this.env = new FlowrAnalyzerEnvironmentContext(this);
		}
		if(!project.resolveUnknownPathsOnDisk) {
			this.files.forgetFoundOnDisk();
		}
	}

	/** The project kind the effective {@link config} is specialized for, plus the overrides it applies, or `undefined` when no specialization is in effect. */
	public configSpecialization(): { readonly kind: ProjectKind, readonly overwrite: DeepPartial<FlowrConfig> } | undefined {
		if(this.baseConfig.specializeConfig === undefined || this._classifying) {
			return undefined;
		}
		const kind = this.kindToSpecializeFor();
		const overwrite = FlowrConfig.specializationFor(this.baseConfig, kind);
		return overwrite ? { kind, overwrite } : undefined;
	}

	/** {@link projectKind}, resolved with {@link baseConfig}, as classifying the project reads the config again */
	private kindToSpecializeFor(): ProjectKind {
		this._classifying = true;
		try {
			return this.projectKind();
		} finally {
			this._classifying = false;
		}
	}

	/**
	 * @param config  - The configuration to analyze with.
	 * @param plugins - The plugins to run, either already grouped by their {@link PluginType} or as a plain list.
	 */
	constructor(config: FlowrConfig, plugins: ReadonlyMap<PluginType, readonly FlowrAnalyzerPlugin[]> | readonly FlowrAnalyzerPlugin[] = []) {
		const byType = Array.isArray(plugins) ? Map.groupBy(plugins as readonly FlowrAnalyzerPlugin[], p => p.type)
			: plugins as ReadonlyMap<PluginType, readonly FlowrAnalyzerPlugin[]>;
		this.plugins = byType;
		this.baseConfig = config;
		const loadingOrder = new FlowrAnalyzerLoadingOrderContext(this, byType.get(PluginType.LoadingOrder) as FlowrAnalyzerLoadingOrderPlugin[]);
		this.files = new FlowrAnalyzerFilesContext(loadingOrder, (byType.get(PluginType.ProjectDiscovery) ?? []) as FlowrAnalyzerProjectDiscoveryPlugin[],
			(byType.get(PluginType.FileLoad) ?? []) as FlowrAnalyzerFilePlugin[]);
		this.env = new FlowrAnalyzerEnvironmentContext(this);
		this.inc = new FlowrAnalyzerIncrementalAnalysisContext(
			(byType.get(PluginType.IncrementalDataflowUpdateType) ?? []) as FlowrAnalyzerIncrementalDataflowUpdateTypePlugin[],
			(byType.get(PluginType.IncrementalDataflowHeuristic) ?? []) as FlowrAnalyzerIncrementalDataflowHeuristicPlugin[]);
		const functions = new FlowrAnalyzerFunctionsContext(this);
		this.deps  = new FlowrAnalyzerDependenciesContext(functions, (byType.get(PluginType.DependencyIdentification) ?? []) as FlowrAnalyzerPackageVersionsPlugin[]);
		// the plugins contributing the metadata are the ones the dependency context runs on demand
		this.meta = new FlowrAnalyzerMetaContext(() => this.deps.ensureStaticsLoaded());
		this.gas  = new FlowrAnalyzerGasContext(this, config.gas, (byType.get(PluginType.Gas) ?? []) as FlowrAnalyzerGasPlugin[]);
		this.derived = new FlowrAnalyzerDerivedContext(this.gas);
	}

	/** Clone state from the source context into this context */
	public fork(source: FlowrAnalyzerContext, options?: ForkOptions): void {
		for(const plugin of source.activatedPlugins) {
			this.activatedPlugins.add(plugin);
		}

		if(source.runtimeOverrides !== undefined) {
			this.updateConfig(source.runtimeOverrides);
		}
		this.files.fork(source.files, options);
		this.inc.fork(source.inc);
		this.gas.fork(source.gas);
		this.deps.fork(source.deps);
		this.env.fork(source.env);
		this.meta.fork(source.meta);
	}

	/**
	 * Provides the analyzer associated with this context, if any.
	 * This is usually set when the context is used within an analyzer instance.
	 * Please note, that this may be `undefined` if the context is used standalone (e.g., during setup or in plugins that do not have access to the analyzer).
	 */
	get analyzer(): FlowrAnalyzer | undefined {
		return this._analyzer;
	}

	setAnalyzer(analyzer: FlowrAnalyzer) {
		this._analyzer = analyzer;
	}

	/** Record the engine's auto-detected R version (used when `solver.sigdb.assumedRVersion` is `"auto"`). */
	public setDetectedRVersion(version: string): void {
		this.deps.setDetectedRVersion(version);
	}

	/** The R version analysis assumes when resolving versioned (base-R) exports (see {@link resolveAssumedRVersion}). */
	public get resolvedRVersion(): string {
		return resolveAssumedRVersion(this.config, this.deps.getDetectedRVersion());
	}

	/** Whether {@link resolvedRVersion} is a genuine signal (a config pin, project metadata, or engine detection) rather than the fallback default. */
	public get rVersionKnown(): boolean {
		return this.rVersionOrigin !== RVersionOrigin.Default;
	}

	/** Where {@link resolvedRVersion} comes from, which decides what it says about the analyzed code. */
	public get rVersionOrigin(): RVersionOrigin {
		const setting = this.config.solver.sigdb.assumedRVersion;
		if(setting !== undefined && setting !== 'auto') {
			return RVersionOrigin.Config;
		} else if(this.meta.getRVersion() !== undefined) {
			return RVersionOrigin.Metadata;
		} else if(this.deps.getDetectedRVersion() !== undefined && this.deps.getDetectedRVersion() !== 'none' && this.deps.getDetectedRVersion() !== 'unknown') {
			return RVersionOrigin.Engine;
		}
		return RVersionOrigin.Default;
	}

	/** Classify the {@link ProjectKind} of the project (delegates to the cached {@link FlowrAnalyzerFilesContext#projectKind}). */
	public projectKind(): ProjectKind {
		return this.files.projectKind();
	}

	/** The versions a dependency can possibly have (delegates to {@link FlowrAnalyzerDependenciesContext#inferredRange}). */
	public inferredRange(name: string): Range | undefined {
		return this.deps.inferredRange(name);
	}

	/** delegate request addition */
	public addRequests(requests: readonly RAnalysisRequest[]): void {
		this.files.addRequests(requests);
		this.projectChanged(!this.files.missedFile && requests.every(r => r.request === 'text' || (r.request === 'file' && /\.R$/i.test(r.content))));
	}

	public addFile(f: string | FlowrFileProvider | RParseRequestFromFile, roles?: readonly FileRole[]): FlowrFileProvider | undefined {
		const added = this.files.addFile(f, roles);
		this.projectChanged();
		return added;
	}

	public addFiles(f: (string | FlowrFileProvider | RParseRequestFromFile)[]): void {
		this.files.addFiles(f);
		this.projectChanged();
	}

	/** Tell everyone that the results so far, including those the analyzer caches, do not hold for the project anymore. */
	public projectChanged(onlyExtend = false): void {
		(this._analyzer ?? this).receive({ type: InvalidationEventType.ProjectChange, onlyExtend });
	}

	/**
	 * Get a read-only version of this context.
	 * This is useful if you want to pass the context to a place where you do not want it to be modified or just to reduce
	 * the available methods.
	 */
	public inspect(): ReadOnlyFlowrAnalyzerContext {
		return this;
	}

	/** `target` as decorated by the instruments of the config and then those of {@link instrument|this context}. */
	public instrumented<K extends keyof InstrumentTargets>(key: K, target: InstrumentTargets[K]): InstrumentTargets[K] {
		const configured = this.config.solver.instrument[key]?.(target, this) ?? target;
		return this.instrument[key]?.(configured, this) ?? configured;
	}

	public functionInfo(name: Identifier | string, options?: FnInfoOptions): FnInfo | undefined {
		return fnInfo(typeof name === 'string' ? Identifier.parse(name) : name, this, options);
	}

	/**
	 * Reset the context to its initial state, e.g., removing all files, dependencies, and loading orders.
	 * This also releases the module-level caches holding data of the analyzed program (see {@link GlobalCaches}).
	 */
	public reset(): void {
		GlobalCaches.clear(CacheScope.Analysis);
		this.files.reset();
		this.deps.reset();
		this.meta.reset();
		this.gas.reset();
		this.activatedPlugins.clear();
		this.receive({ type: InvalidationEventType.Full });
	}

	receive(event: InvalidationEvent): void {
		if(event.type === InvalidationEventType.SingleFileInvalidate && this.files.describesProject(event.filePath)) {
			this.inc.forgetDataflow();
		}
		this.meta.receive(event);
		this.files.receive(event);
		this.deps.receive(event);
		this.inc.receive(event);
		/* what became stale is analyzed again, and that gets the full contingent */
		this.gas.receive(event);
		this.derived.receive(event);
	}
}

/**
 * Lifting {@link requestFromInput} to create a full {@link FlowrAnalyzerContext} from input requests.
 * Please use this only for a "quick" setup, or to have compatibility with the pre-project flowR era.
 * Otherwise, refer to a {@link FlowrAnalyzerBuilder} to create a fully customized {@link FlowrAnalyzer} instance.
 * @see {@link requestFromInput} - for details on how inputs are processed into requests.
 * @see {@link contextFromSources} - to create a context from source code strings directly.
 */
export function contextFromInput(input: `${typeof fileProtocol}${string}` | string | readonly string[] | RParseRequests, config = FlowrConfig.default(), plugins?: FlowrAnalyzerPlugin[]): FlowrAnalyzerContext {
	const context = new FlowrAnalyzerContext(config, plugins);
	const requests = typeof input === 'string' || Array.isArray(input) && input.every(i => typeof i === 'string') ? requestFromInput(input) : input;
	context.addRequests(Array.isArray(requests) ? requests : [requests]);
	return context;
}

/**
 * Create a {@link FlowrAnalyzerContext} from a set of source code strings.
 * @param sources - A record mapping file paths to their source code content.
 * @param config  - Configuration options for the analyzer.
 * @param plugins - Optional plugins to extend the analyzer's functionality.
 * @see {@link contextFromInput}    - to create a context from input requests.
 * @see {@link FlowrInlineTextFile} - to create inline text files for the sources.
 */
export function contextFromSources(sources: Record<string, string>, config = FlowrConfig.default(), plugins?: FlowrAnalyzerPlugin[]): FlowrAnalyzerContext {
	const context = new FlowrAnalyzerContext(config, plugins);
	for(const [p, c] of Object.entries(sources)) {
		context.addFile(new FlowrInlineTextFile(p, c));
	}
	return context;
}
