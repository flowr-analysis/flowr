import { type AutocompletablePaths,
	type ValueAtPath,
	type MergeableRecord,
	deepClonePreserveUnclonable,
	isPlainObject,
	getOnPath,
	setOnPath
} from './util/objects';
import { DefaultMaxOverlayDepth } from './dataflow/environments/frame-memory';
import path from 'path';
import fs from 'fs';
import os from 'os';
import { lazyLog, log, LogLevelNames, setLogLevel, type LogLevelName } from './util/log';
import { getParentDirectory } from './util/files';
import Joi from 'joi';
import type { BuiltInDefinitions } from './dataflow/environments/built-in-config';
import type { KnownParser } from './r-bridge/parser';
import type { DeepPartial, DeepWritable } from 'ts-essentials';
import type { DataflowProcessors } from './dataflow/processor';
import type { ParentInformation } from './r-bridge/lang-4.x/ast/model/processing/decorate';
import type { FlowrAnalyzerContext } from './project/context/flowr-analyzer-context';
import { ProjectKind } from './project/context/project-kind';
import type { BuiltInFlowrPluginArgs, BuiltInFlowrPluginName } from './project/plugins/plugin-registry';
import { type FlowrGasConfig, GasWikiRef } from './gas';
import type { InputClassifierConfig } from './queries/catalog/input-sources-query/simple-input-classifier';
import { InputType } from './queries/catalog/input-sources-query/input-types';
import { CellMoves, type CellRuns, RunsPerCell } from './notebook/runs-per-cell';
import { uniqueArray } from './util/collections/arrays';
import { SecureMode } from './util/secure-mode';
import type { BrandedNamespace } from './dataflow/environments/identifier';
import { CacheScope, GlobalCaches } from './util/global-caches';
import { DataflowLimits, type DataflowLimitValues, DefaultLimits } from './dataflow/limits';

/** Marks an option that decides what flowR executes or loads, it is dropped from untrusted configs (see {@link FlowrConfig.fromFile}). */
function securitySensitive<T extends Joi.Schema>(schema: T): T {
	return schema.meta({ securitySensitive: true }) as T;
}

/** Marks an option holding regular expressions, which the {@link SecureMode} drops from every config (ReDoS). */
function regexOption<T extends Joi.Schema>(schema: T): T {
	return schema.meta({ regex: true }) as T;
}

export enum VariableResolve {
	/** Don't resolve constants at all */
	Disabled = 'disabled',
	/** Use alias tracking to resolve */
	Alias = 'alias',
	/** Only resolve directly assigned builtin constants */
	Builtin = 'builtin'
}

/**
 * How a constrained dependency (e.g. `Imports: quantmod (>= 0.4-9)`) is resolved to a concrete version
 * against the signature database (see `solver.sigdb.versionSelection`).
 */
export enum VersionSelection {
	/** Resolve to the newest version satisfying the constraint (default; preserves the historic behavior). */
	Newest = 'newest',
	/** Resolve to the oldest version satisfying the constraint. */
	Oldest = 'oldest',
	/** Resolve to the version installed on the analyzing system (needs R; falls back to `newest` when unavailable). */
	System = 'system'
}

/** How to infer the working directory from a script */
export enum InferWorkingDirectory {
	/** Don't infer the working directory */
	No = 'no',
	/** Infer the working directory from the main script */
	MainScript = 'main-script',
	/** Infer the working directory from the active script */
	ActiveScript = 'active-script',
	/** Infer the working directory from any script */
	AnyScript = 'any-script'
}

/** How to handle fixed strings in a source path */
export enum DropPathsOption {
	/** Don't drop any parts of the sourced path */
	No = 'no',
	/** try to drop everything but the filename */
	Once = 'once',
	/** try to drop every folder of the path */
	All = 'all'
}

/** see {@link FlowrConfig.Schema}'s `resolveSource` for the per-field descriptions (kept there once, as that is what generates the published config docs) */
export interface FlowrLaxSourcingOptions extends MergeableRecord {
	readonly ignoreCapitalization:  boolean
	readonly inferWorkingDirectory: InferWorkingDirectory
	readonly searchPath:            string[]
	readonly dropPaths:             DropPathsOption
	readonly repeatedSourceLimit?:  number
	/**
	 * Regex replacements to try against a sourced file's candidate name, tried in order alongside the original
	 * name, e.g. `{ '.*\\.R$': 'main.R' }` makes `source("foo bar.R")` also try `main.R`.
	 */
	readonly applyReplacements?:    Record<string, string>[]
	readonly assumeFilesExist?:     boolean
	readonly unseenMethods?:        boolean
}

export type ConfigPlugin<T extends BuiltInFlowrPluginName | string> =
	T | string | (T extends BuiltInFlowrPluginName ? [T, BuiltInFlowrPluginArgs<T>?] : [string, unknown[]?]);

/**
 * A plugin name or a `[name, args]` tuple. The args reach the plugin constructor and override what the config
 * says (e.g., the on-demand mirrors), so an untrusted config keeps the plugin but loses its args.
 */
const ConfigPluginsSchema = Joi.array().items(Joi.alternatives().try(
	Joi.string(),
	Joi.array().ordered(Joi.string().required(), securitySensitive(Joi.array().items(Joi.any()))).min(1).max(2)
));

/** One {@link FlowrConfig.specializeConfig} entry: a config overwrite, optionally `inherit`ing another kind's overwrite (own keys win). */
export type SpecializeConfigEntry = DeepPartial<FlowrConfig> & { readonly inherit?: ProjectKind };

/** A config to amend, in which the built-in definitions stay as stated: they are replaced as a whole, not edited. */
type Writable<T> = T extends string | BuiltInDefinitions | RegExp | ((...args: never[]) => unknown) ? T
	: T extends object ? { -readonly [K in keyof T]: K extends 'specializeConfig' ? T[K] : Writable<T[K]> } : T;
export type WritableFlowrConfig = Writable<FlowrConfig>;

/**
 * The configuration file format for flowR.
 * @see {@link FlowrConfig.default} for the default configuration.
 * @see {@link FlowrConfig.Schema} for the Joi schema for validation.
 */
/*
 * Deliberately not a `MergeableRecord`: an index signature turns `keyof` into `string`, which swallows the
 * literal keys `AutocompletablePaths` needs for `FlowrConfig::configure` and `linkConfig` to complete.
 */
/** Whether the inline code of a notebook's text forms one cell per text block between two code chunks or one per line. */
export type InlineCellGrouping = 'block' | 'line';

/** How flowR splits notebooks into cells and how many orders of their cells it works through. */
export interface NotebookConfig {
	/** how the inline code of the text forms cells (default `block`) */
	readonly inlineCells:        InlineCellGrouping
	/** how often an order runs each code cell and each inline code of the text (default {@link RunsPerCell.Once} for both, as knitting does) */
	readonly runsPerCell:        CellRuns
	/** which cell an order may run next after the last one (default {@link CellMoves.Any}) */
	readonly moves:              CellMoves
	/** how many orders of the cells the cell-order query and the playground count at most (default 256) */
	readonly countedOrders:      number
	/** how many states of the session the cell-order query at most goes through to count exactly the orders that run all cells once (default 200,000), within `orderSearchSeconds` */
	readonly countedStates:      number
	/** how many of the orders that run all cells the playground shows (default 4) */
	readonly shownOrders:        number
	/** how many orders that run all cells the playground saves at most when downloading them (default 100,000) */
	readonly downloadedOrders:   number
	/** how many seconds the cell-order query at most counts the orders that run all cells, searches for the first of them, and for a statement to move out of a cycle, and the playground searches for them before it saves those it found as a file (default 5), as large notebooks and cells that may run again can make the search take minutes */
	readonly orderSearchSeconds: number
	/** how many random walks through the orders the cell-order query makes to estimate their number when it could not count them all (default 1,000), within `orderSearchSeconds` */
	readonly estimateProbes:     number
	/** whether a cell evaluating code flowR cannot see (`eval(parse(text = paste0(name, " <- 1")))`) may bind any name, as a `load` of unknown names does; unset, the cell-order query assumes it and every other analysis (the linter rules) does not */
	readonly evalBindsAny?:      boolean
}

/** How many bullets of a query result are listed on the first and on every deeper level, `0` lists all. */
export interface BulletLimits {
	readonly bullets?:    number
	readonly subbullets?: number
}

/** The steps to speed up searches (see {@link FlowrSearch}) and the linter, neither a search nor a rule has to know of them. */
export interface OptimizeConfig {
	/** Drop steps of a search without an effect and use cheaper ones where possible, for searches that are not built explicitly. */
	readonly simplifySearches: boolean
	/** Collect only what passes the filters a search starts with, instead of collecting all nodes to filter them afterward. */
	readonly filterEarly:      boolean
	/** Answer the same query (or an independent part of it) only once until the analysis changes. */
	readonly shareQueries:     boolean
}

/** What each instrument of {@link InstrumentConfig} decorates. */
export interface InstrumentTargets {
	/** the dataflow processors used during analysis; keep every processor correctness requires present */
	readonly dataflowExtractors: DataflowProcessors<ParentInformation>
}

/**
 * Hooks for code to decorate parts of the analysis,
 * stated in the configuration (`solver.instrument`) or for one context (`ctx.instrument`).
 * They may affect precision and performance arbitrarily, so prefer decorating what they are given over replacing it.
 */
export type InstrumentConfig = {
	-readonly [K in keyof InstrumentTargets]?:
	(target: InstrumentTargets[K], ctx: FlowrAnalyzerContext) => InstrumentTargets[K]
};

export interface FlowrConfig {
	readonly logLevel?:         LogLevelName
	readonly ignoreSourceCalls: boolean
	readonly ignoreLoadCalls:   boolean
	readonly semantics: {
		readonly environment: {
			readonly overwriteBuiltIns: {
				readonly loadDefaults?: boolean
				readonly definitions:   BuiltInDefinitions
			}
		}
		readonly ambient?: {
			/**
			 * Whether a call drawing on a graphics device (`plot`, `lines`, ...) writes what is drawn, the pseudo variable `#canvas`, defaults to false.
			 * Turn it on if the drawn plot is the output you slice for or compare, and keep it off if you only care about the
			 * graphics parameters (`par`), as every plot then depends on all earlier plots on the same device.
			 * It has to be set before the analysis runs, as the setting is applied when the calls are processed.
			 * @example
			 * ```ts
			 * const analyzer = await new FlowrAnalyzerBuilder().configure('semantics.ambient.drawingWritesDevice', true).build();
			 * ```
			 */
			readonly drawingWritesDevice?: boolean
		}
	},
	readonly defaultPlugins: ConfigPlugin<string>[]
	readonly repl: {
		quickStats:           boolean
		dfProcessorHeat:      boolean;
		/** Whether to show dim inline hints (e.g. `:help`) on the empty prompt; automatically disabled on non-interactive terminals */
		hints:                boolean;
		plugins:              (ConfigPlugin<string> | 'flowr:default')[]
		/** Automatically use the file protocol for inputs that look like paths (default `true`) */
		autoUseFileProtocol?: boolean
		/** Whether `:query` closes with the line stating how long the queries took (default `true`, `:query*` never prints it) */
		queryStats?:          boolean
		/** Whether `:version` grays out the plugins that did not activate during the last analysis (default `false`) */
		showPlugins?:         boolean
		/** Whether a line redrawn in place tells what the analysis is busy with (default `true`); automatically disabled on non-interactive terminals */
		fancyOut?:            boolean
		/** Whether `file://`, `watch://`, and URLs name what to load (the default), everything is taken as code otherwise */
		respectProtocols?:    boolean
		query?: {
			/** How much of a query result is listed (default 20 and 10), `0` lists everything */
			limits?: BulletLimits
		}
	}
	/** Only for the server, as started with `--server` */
	readonly server?: {
		/** For how many milliseconds matching the regular expressions of requests may block the server at once (default 1000), `0` does not limit them */
		readonly regexTimeout?: number
	}
	readonly project: {
		resolveUnknownPathsOnDisk: boolean
		failOnInaccessiblePath?:   boolean
		useProjectType?:           ProjectKind
		/** Whether the top level's visible results count as an output (the `print` category); off by default for a {@link ProjectKind.Package}, whose top level runs at install time. */
		assumeImplicitEcho?:       boolean
		/** The packages considered part of R itself; if unset, flowR derives them (for the assumed R version) from the signature database via `baseRPackages`. */
		basePackages?:             string[]
		implicitSources?:          string[]
		discovery?: {
			full?:    boolean
			perKind?: Partial<Record<ProjectKind, { include?: string[]; exclude?: string[] }>>
			ignore?:  string[]
		}
		classification?: {
			/** DESCRIPTION `Type:` values that mark a shiny app (default `shiny`, `shiny-app`, `shinyapp`). */
			shinyDescriptionTypes?: string[]
			/** File names a shiny app is assembled from (default `app.R`, `ui.R`, `server.R`, `global.R`). */
			shinyEntryFiles?:       string[]
			shinyUsagePattern?:     string
			/** File extensions marking a notebook (default `ipynb`, `rmd`, `rmarkdown`, `qmd`, `rnw`). */
			notebookExtensions?:    string[]
		}
	}
	readonly notebook: NotebookConfig
	readonly linter: {
		readonly disabledRules: string[]
		/**
		 * Rules carrying any of these {@link LintingRuleTag}s are excluded from the default rule set (a rule requested
		 * explicitly still runs). The `cmd-check` rules are only enabled for a {@link ProjectKind.Package} this way, so a
		 * configured list replaces that default: keep `cmd-check` in it to keep those rules off outside packages.
		 */
		readonly disabledTags?: string[]
	}
	/** Which steps speed up searches and the linter, the results are the same either way. */
	readonly optimize:          OptimizeConfig
	/**
	 * Teaches the {@link InputSourcesQuery|input-sources} analysis further frameworks; entries are *added* to what
	 * flowR knows already. Usually set per {@link ProjectKind} via {@link specializeConfig}. See {@link InputClassifierConfig}.
	 */
	readonly inputSources?:     DeepWritable<InputClassifierConfig<string[]>>
	/**
	 * Overwrite (parts of) this configuration per {@link ProjectKind}; an entry may `inherit` another kind's
	 * overwrite first (own keys win). Resolve with {@link FlowrConfig.forKind}.
	 */
	readonly specializeConfig?: Partial<Record<ProjectKind, SpecializeConfigEntry>>
	/** Engines to use for interacting with R code ({@link TreeSitterEngineConfig}, {@link RShellEngineConfig}); empty means all available engines. */
	readonly engines:           EngineConfig[]
	/** The default engine to use. If undefined, an arbitrary one from {@link engines} is used. */
	readonly defaultEngine?:    EngineConfig['type'];
	readonly solver: {
		readonly variables:         VariableResolve,
		readonly evalStrings:       boolean,
		readonly trackEnvironments: boolean
		readonly sigdb: {
			readonly enabled:                     boolean
			readonly loadProjectDependencies:     boolean
			readonly eagerlyLoad:                 boolean
			readonly eagerlyLoadExports:          boolean
			/** How many MiB of decoded package blobs every open bundle may hold together; a bigger budget re-reads and re-parses less, a smaller one keeps less in memory (default `16`). */
			readonly blobCacheBudgetMb?:          number
			/**
			 * R version assumed when resolving versioned (base-R) exports: a pin, or `"auto"` to detect the installed R
			 * (falling back to {@link DefaultAssumedRVersion} if none, e.g. tree-sitter). See {@link resolveAssumedRVersion}.
			 */
			readonly assumedRVersion?:            string
			/** Eagerly attach base-R namespaces (from a signature database) so bare base calls resolve without `library()` (default `false`; changes every analysis; needs a base-R signature database). */
			readonly linkBaseR:                   boolean
			/** Eagerly attach the namespaces of the project's declared `DESCRIPTION` dependencies (Imports/Depends) so their exports resolve without an explicit `library()` (default `false`; changes every analysis; needs a signature database resolving the declared packages). */
			readonly linkDescriptionDependencies: boolean
			/** Add a lightweight `Reads` edge from a bare base-R call to its signature-database function vertex (`built-in:pkg:fn`); base-R qualification stays edge-free unless this is on (default `false`; adds edges to every base call). */
			readonly linkBaseRCalls?:             boolean
			/** Add a lightweight `Reads` edge from a resolved package call (`pkg::fn`/attached export) to its signature-database function vertex (default `false`). */
			readonly linkPackageCalls?:           boolean
			/** Decompress the hot shards (base + most-downloaded) in a background task on startup, so the first `library()` lookup is warm (default `false`; useful for long-running servers/REPLs, not one-shot runs). */
			readonly warmInBackground?:           boolean
			readonly additionalPaths?:            string[]
			readonly downloadRepo?:               string
			readonly autoSync?:                   boolean
			readonly versionSelection?:           VersionSelection
			/** Force an exact version for specific packages (mapping a package name to a version), overriding both the project constraint and the {@link versionSelection} policy; a version missing from the database falls back with a warning (default `{}`). */
			readonly versionOverrides?:           Record<BrandedNamespace, string>
			/**
			 * Recovering a package no signature database knows (e.g. `maptools`) from its local install: `DESCRIPTION`
			 * states the version, `NAMESPACE` the exports. Opt-in, since it reads outside the analyzed project.
			 */
			readonly installedLibrary?:           {
				readonly enabled:            boolean
				readonly paths?:             string[]
				readonly useEnvironment?:    boolean
				readonly useProjectLibrary?: boolean
				readonly maxDepth?:          number
				readonly packages?:          string[]
			}
			/**
			 * Recovering a package no signature database knows from its source, fetched when the analyzed code uses
			 * it: from CRAN, Bioconductor, or the GitHub repository the project installs it from. Opt-in, as it
			 * accesses the network. What it fetched is cached, so a later analysis can work offline.
			 */
			readonly onDemand?:                   {
				readonly enabled:              boolean
				/** where to look, in order (default `github`, `cran`, `bioconductor`), a plugin may add sources of its own */
				readonly sources?:             string[]
				/** GitHub repositories (`owner/repo[/subdir][@ref]`) to fetch packages from, by package name */
				readonly repositories?:        Record<string, string>
				/** only recover packages whose name matches one of these regular expressions, empty means any */
				readonly packages?:            string[]
				/** the CRAN `src/contrib/` to fetch from (default `https://cloud.r-project.org/src/contrib/`) */
				readonly cranMirror?:          string
				/** the Bioconductor host (default `https://bioconductor.org`) */
				readonly bioconductorMirror?:  string
				/** the Bioconductor release to fetch from (default `release`) */
				readonly bioconductorRelease?: string
				/** whether to use the GitHub mirrors of CRAN and Bioconductor (`cran/<pkg>`, `bioc/<pkg>`, default true) */
				readonly githubMirrors?:       boolean
				/** the most packages to fetch for one analysis (default 25) */
				readonly maxPackages?:         number
				/** the most MiB a package archive may have (default 32), it may unpack to three times that */
				readonly maxArchiveMb?:        number
				/** only use what was fetched before, never the network (default false) */
				readonly offline?:             boolean
				/** how many hours to wait before asking again for a package no source had (default 24) */
				readonly retryAfterHours?:     number
				/** where to cache what was fetched (default the `on-demand` directory of the signature cache) */
				readonly cacheDir?:            string
			}
		}
		readonly versionManagement?: {
			readonly linkedVersionGroups?: string[][]
		}
		readonly transitiveSideEffectRounds?: number
		/** How many binding overlays may stack on one environment frame before a write flattens them (default {@link DefaultMaxOverlayDepth}); trades lookup cost against copy cost and never changes a result. */
		readonly maxOverlayDepth?:            number
		/** Where the analysis stops looking for a more precise answer, see {@link DataflowLimits} for each limit and its default. */
		readonly limits?:                     Partial<DataflowLimitValues>
		/**
		 * Packages to treat as attached without a `library()` call, on top of the base packages R attaches on
		 * startup (see {@link AttachedBasePackages}, which a bare name resolves against without this option).
		 */
		readonly assumeAttachedPackages?:     string[]
		readonly instrument:                  InstrumentConfig,
		readonly resolveSource?:              FlowrLaxSourcingOptions,
		slicer?: {
			readonly threshold?:  number
			readonly autoExtend?: boolean
		}
	}
	readonly abstractInterpretation: {
		readonly wideningThreshold: number;
		readonly followCalls:       boolean;
		readonly dataFrame: {
			readonly maxColNames:    number;
			readonly readLoadedData: {
				readonly readExternalFiles: boolean;
				readonly maxReadLines:      number;
			}
		}
	}

	readonly incremental: {
		readonly alwaysIncremental: boolean;

		readonly parsing: {
			readonly activated: boolean;

			readonly heuristics: {
				readonly activated:       boolean;
				readonly mtime:           boolean;
				readonly linesFrom:       number;
				readonly bytesFrom:       number;
				readonly alwaysWithEdits: boolean;
				readonly minFiles:        number
			}
		}
		readonly dataflow: {
			/** Hand out the last dataflow analysis again if the files did not change besides their comments, which costs next to nothing. */
			readonly reuse:         boolean;
			/** Resume the analysis of a file after its last unchanged top-level statement, from checkpoints the analysis before kept, see {@link checkpoints}. */
			readonly activated:     boolean;
			/** After how many of the last top-level statements to keep a checkpoint to resume from (each copies the graph). */
			readonly checkpoints:   number;
			/** Keep checkpoints only for files with at least this many top-level statements. */
			readonly minStatements: number;
		}
	}

	/**
	 * Resource-usage guard (gas) configuration; disabled by default (every feature factor `0`), enable by setting a
	 * feature's factor `> 0`. See {@link FlowrGasConfig}, {@link ReadOnlyFlowrAnalyzerGasContext}.
	 */
	readonly gas: FlowrGasConfig;
}

type PlainFlowrConfigPaths = AutocompletablePaths<Omit<FlowrConfig, 'specializeConfig'>>;

/**
 * Every path into the configuration, which is what {@link FlowrConfig.setInConfig} and
 * {@link FlowrAnalyzerBuilder#configure|configure()} take and what an editor completes.
 *
 * {@link FlowrConfig.specializeConfig} is spelled out one overwrite deep, not walked: it holds a partial
 * configuration per {@link ProjectKind}, so walking it re-enters the whole configuration once per kind.
 */
export type ValidFlowrConfigPaths =
	| PlainFlowrConfigPaths
	| 'specializeConfig'
	| `specializeConfig.${ProjectKind}`
	| `specializeConfig.${ProjectKind}.${PlainFlowrConfigPaths | 'inherit'}`;

/** Whether library exports should be resolved from a signature database (`solver.sigdb.enabled`). */
export function isSigDbEnabled(config: FlowrConfig | undefined): boolean {
	return config?.solver.sigdb.enabled === true;
}

/**
 * Default of `gas.countedCheckEvery`: how many calls one accounting of an armed check covers, both for a
 * dataflow budget and for the slicer's traversal. Such a check only has to catch work that has run away, so
 * the sampling is deliberately coarse.
 */
export const DefaultCountedCheckEvery = 128;

/** Default of `solver.transitiveSideEffectRounds`: round cap for the transitive side-effect fixpoint in {@link produceDataFlowGraph}, which stops on its own once a round adds nothing. */
export const DefaultTransitiveSideEffectRounds = 32;

/**
 * R version assumed for analysis when `solver.sigdb.assumedRVersion` is `"auto"` and none could be detected.
 * Kept in step with the newest base-R release in the bundled sigdb (see `newestRVersion` in the generated
 * base-package cache) so the default hits the precomputed base-package fast path.
 */
export const DefaultAssumedRVersion = '4.5.3';

/**
 * The R version analysis should assume when resolving versioned (base-R) exports (see `solver.sigdb.assumedRVersion`):
 * an explicit pin wins, otherwise a real `detected` version (from the engine's `rVersion()`, ignoring `none`/`unknown`),
 * otherwise {@link DefaultAssumedRVersion}. Pure and synchronous, so a resolver can call it per lookup.
 */
export function resolveAssumedRVersion(config: FlowrConfig | undefined, detected?: string): string {
	const assumed = config?.solver.sigdb.assumedRVersion;
	if(assumed && assumed !== 'auto') {
		return assumed;
	}
	if(detected && detected !== 'none' && detected !== 'unknown') {
		return detected;
	}
	return DefaultAssumedRVersion;
}

export interface TreeSitterEngineConfig extends MergeableRecord {
	readonly type:                'tree-sitter'
	/** The path to the tree-sitter-r WASM binary to use; defaults to {@link DEFAULT_TREE_SITTER_R_WASM_PATH}. */
	readonly wasmPath?:           string
	readonly treeSitterWasmPath?: string
	/**
	 * Whether to keep parsing code that does not parse, so what tree-sitter did understand is still analyzed;
	 * the strict parser rejects the file instead. Off by default.
	 * @example
	 * ```ts
	 * new FlowrAnalyzerBuilder().setEngine('tree-sitter').configure('engine.tree-sitter.lax', true)
	 * ```
	 */
	readonly lax?:                boolean
}

export interface RShellEngineConfig extends MergeableRecord {
	readonly type:      'r-shell'
	/** The path to the R executable to use; defaults to {@link DEFAULT_R_PATH}. */
	readonly rPath?:    string
	/**
	 * Whether to enable R's experimental pipe-bind operator `=>` (`x |> name => body`) by setting
	 * `_R_USE_PIPEBIND_` for the R session. R itself keeps this off by default, as the operator is
	 * experimental and has never shipped in a release version of R; off by default here as well.
	 * @example
	 * ```ts
	 * new FlowrAnalyzerBuilder().setEngine('r-shell').configure('engine.r-shell.pipeBind', true)
	 * ```
	 */
	readonly pipeBind?: boolean
}

export type EngineConfig = TreeSitterEngineConfig | RShellEngineConfig;

/** The options one engine accepts, its `type` discriminator excluded. */
type EngineOptions<T extends EngineConfig['type']> = Omit<Extract<EngineConfig, { type: T }>, 'type'>;

/**
 * The dotted paths addressing a single engine's option, e.g. `engine.tree-sitter.lax`.
 * {@link FlowrConfig.engines} is an array, so these do not exist as real paths; the setters below understand
 * them anyway, which is what lets `configure('engine.tree-sitter.lax', true)` work and matches how the CLI
 * already spells the flag.
 */
export type EngineConfigPath = {
	[T in EngineConfig['type']]: { [K in keyof EngineOptions<T>]: `engine.${T}.${K & string}` }[keyof EngineOptions<T>]
}[EngineConfig['type']];

/**
 * Sets one option of one engine, which {@link FlowrConfig.engines|the engine list} holds as an array entry rather
 * than under a path of its own; this is what an {@link EngineConfigPath} resolves to. The entry is created if the
 * engine has none yet, and an empty list, which stands for "every available engine", is first written out so that
 * naming one engine does not silently narrow the analysis to it.
 */
function setEngineOption(config: FlowrConfig, engine: EngineConfig['type'], option: string, value: unknown): void {
	const engines = config.engines;
	if(engines.length === 0) {
		engines.push(...Object.values(defaultEngineConfigs).map(e => ({ ...e })));
	}
	const existing = engines.find(e => e.type === engine);
	const entry: Record<string, unknown> = existing ?? { type: engine };
	if(existing === undefined) {
		engines.push(entry as EngineConfig);
	}
	entry[option] = value;
}

export type KnownEngines = { [T in EngineConfig['type']]?: KnownParser };

const defaultEngineConfigs: { [T in EngineConfig['type']]: EngineConfig & { type: T } } = {
	'tree-sitter': { type: 'tree-sitter' },
	'r-shell':     { type: 'r-shell' }
};

export const FlowrDefaultPlugins = [
	'file:description',
	'versions:description',
	'versions:sigdb',
	'versions:library',
	'versions:on-demand',
	'versions:namespace',
	'versions:renv',
	'versions:rv',
	'versions:uvr',
	'versions:rig',
	'versions:packrat',
	'versions:session-info',
	'loading-order:description',
	'loading-order:implicit-sources',
	'loading-order:rprofile',
	'loading-order:included-files',
	'meta:description',
	'meta:rproject',
	'meta:uvr',
	'meta:rig',
	'meta:rig-script',
	'file-roles:vignette',
	'file-roles:test',
	'file-roles:inst',
	'file:rmd',
	'file:qmd',
	'file:rnw',
	'file:ipynb',
	'file:namespace',
	'file:news',
	/* the macro plugin before the page one, so `man/macros/` never reads as a page */
	'file:rd-macros',
	'file:rd',
	'file:rd-index',
	'file:rd-topics',
	'file:rd-meta',
	'file:datalist',
	/* the sysdata plugin before the rda one, so `R/sysdata.rda` never reads as a plain workspace */
	'file:sysdata',
	'file:rda',
	'file:license',
	'file:virtualenv',
	'file:rproject',
	'file:uvr',
	'file:rig',
	'file:rprofile',
] satisfies ConfigPlugin<string>[];

/** deep-merge two config overwrites (or a user config onto the defaults) with `own` winning; objects merge, arrays/scalars replace (matching {@link specialize}'s array-as-leaf treatment) */
export function mergeOverwrite(parent: DeepPartial<FlowrConfig>, own: DeepPartial<FlowrConfig>): DeepPartial<FlowrConfig> {
	const result: Record<string, unknown> = { ...parent };
	for(const [key, value] of Object.entries(own)) {
		const prev = (parent as Record<string, unknown>)[key];
		result[key] = isPlainObject(prev) && isPlainObject(value)
			? mergeOverwrite(prev, value as DeepPartial<FlowrConfig>) : value;
	}
	return result;
}

/** The effective overwrite for `kind`, following {@link SpecializeConfigEntry.inherit} (cycle-guarded; own keys win, `inherit` stripped), or `undefined` when nothing is overwritten. */
function resolveSpecialization(specializeConfig: FlowrConfig['specializeConfig'], kind: ProjectKind, seen: Set<ProjectKind> = new Set()): DeepPartial<FlowrConfig> | undefined {
	const entry = specializeConfig?.[kind];
	if(!entry || seen.has(kind)) {
		return undefined;
	}
	seen.add(kind);
	const { inherit, ...own } = entry;
	const parent = inherit !== undefined ? resolveSpecialization(specializeConfig, inherit, seen) : undefined;
	const resolved = parent !== undefined ? mergeOverwrite(parent, own) : own;
	return Object.keys(resolved).length > 0 ? resolved : undefined;
}

/**
 * Applies `overwrite` to `current`, key by key, keeping every value that differs from `base`: only a value nobody
 * configured is left to the overwrite. An array is replaced, but for the linter's `disabledRules`.
 */
function specialize(current: unknown, base: unknown, overwrite: unknown): unknown {
	if(overwrite === undefined) {
		return current;
	} else if(isPlainObject(current) && isPlainObject(overwrite)) {
		const result: Record<string, unknown> = { ...current };
		for(const [key, value] of Object.entries(overwrite)) {
			const own = current[key];
			/* disabling a rule adds to what the kind disables, only an empty list takes that back */
			result[key] = key === 'disabledRules' && Array.isArray(own) && JSON.stringify(own) !== JSON.stringify((base as Record<string, unknown> | undefined)?.[key])
				? (own.length > 0 ? uniqueArray(own.concat(value)) : own)
				: specialize(own, isPlainObject(base) ? base[key] : undefined, value);
		}
		return result;
	}
	return JSON.stringify(current) === JSON.stringify(base) ? overwrite : current;
}

/** The shortest start of `key` that none of its `siblings` share, which is how a path stays short and readable. */
function shortestPrefix(key: string, siblings: readonly string[] = []): string {
	for(let length = 1; length < key.length; length++) {
		const prefix = key.slice(0, length);
		if(!siblings.some(other => other !== key && other.startsWith(prefix))) {
			return prefix;
		}
	}
	return key;
}

/**
 * The full path a possibly shortened one names, walking `within` a segment at a time: a segment that names a
 * key outright is that key, otherwise it has to start exactly one of them.
 */
function expandPath(path: string, within: unknown): string | undefined {
	const full: string[] = [];
	let at: unknown = within;
	for(const segment of path.split('.')) {
		if(at === null || typeof at !== 'object') {
			return undefined;
		}
		const keys = Object.keys(at);
		const key = keys.includes(segment) ? segment : keys.filter(other => other.startsWith(segment));
		if(typeof key !== 'string' && key.length !== 1) {
			return undefined;
		}
		const found = typeof key === 'string' ? key : key[0];
		full.push(found);
		at = (at as Record<string, unknown>)[found];
	}
	return full.length > 0 ? full.join('.') : undefined;
}

/**
 * flowR's configuration: its default, reading one from disk, and getting or setting a single value at a
 * dotted path (an {@link EngineConfigPath} included).
 * @helper project
 */
export const FlowrConfig = {
	name: 'FlowrConfig',
	/**
	 * The default configuration for flowR, used when no config file is found or when a config file is missing some options.
	 * You can use this as a base for your own config and only specify the options you want to change.
	 */
	default(this: void): FlowrConfig {
		return {
			logLevel:          'fatal',
			ignoreSourceCalls: false,
			ignoreLoadCalls:   false,
			semantics:         {
				environment: { overwriteBuiltIns: { loadDefaults: true, definitions: [] } },
				ambient:     { drawingWritesDevice: false }
			},
			defaultPlugins: FlowrDefaultPlugins,
			repl:           {
				quickStats:          false,
				dfProcessorHeat:     false,
				hints:               true,
				plugins:             ['flowr:default'],
				autoUseFileProtocol: true,
				queryStats:          true,
				showPlugins:         false,
				fancyOut:            true,
				respectProtocols:    true,
				query:               { limits: { bullets: 20, subbullets: 10 } }
			},
			project:  { resolveUnknownPathsOnDisk: true, failOnInaccessiblePath: false, assumeImplicitEcho: true },
			notebook: { inlineCells: 'block', runsPerCell: { code: RunsPerCell.Once, inline: RunsPerCell.Once }, moves: CellMoves.Any, countedOrders: 256, countedStates: 200_000, shownOrders: 4, downloadedOrders: 100_000, orderSearchSeconds: 5, estimateProbes: 1000 },
			linter:   {
				/* tests and the R CMD check rules only make sense for a package, which re-enables them below */
				disabledRules: ['software-has-tests'],
				disabledTags:  ['cmd-check']
			},
			optimize:         { simplifySearches: true, filterEarly: true, shareQueries: true },
			specializeConfig: {
				/* a package's top-level code runs at install time, its results are not echoed to anyone */
				[ProjectKind.Package]:  { project: { assumeImplicitEcho: false }, solver: { resolveSource: { assumeFilesExist: true } }, linter: { disabledRules: [], disabledTags: [] } },
				[ProjectKind.Project]:  { solver: { resolveSource: { assumeFilesExist: true } } },
				[ProjectKind.ShinyApp]: {
					/* shiny evaluates global.R before the supporting files in R/, and the app itself last */
					project: { implicitSources: ['global.R', 'R/*.R', 'ui.R', 'server.R', 'app.R'] },
					solver:  { resolveSource: { assumeFilesExist: true } }
				},
				[ProjectKind.Script]:   { inherit: ProjectKind.Unknown },
				[ProjectKind.Notebook]: { inherit: ProjectKind.Unknown },
				[ProjectKind.Unknown]:  { linter: { disabledRules: ['software-has-license', 'software-has-tests'] } }
			},
			engines:       [],
			defaultEngine: 'tree-sitter',
			solver:        {
				variables:         VariableResolve.Alias,
				limits:            { ...DefaultLimits },
				evalStrings:       true,
				trackEnvironments: true,
				sigdb:             { enabled: true, loadProjectDependencies: true, eagerlyLoad: false, eagerlyLoadExports: false, blobCacheBudgetMb: 16, assumedRVersion: 'auto', linkBaseR: false, linkDescriptionDependencies: false, linkBaseRCalls: false, linkPackageCalls: false, warmInBackground: false, additionalPaths: [], autoSync: false, versionSelection: VersionSelection.Newest, versionOverrides: {}, installedLibrary: { enabled: false, paths: [], useEnvironment: true, useProjectLibrary: true, maxDepth: 3, packages: [] }, onDemand: { enabled: false } },
				versionManagement: { linkedVersionGroups: [] },
				resolveSource:     {
					dropPaths:             DropPathsOption.No,
					ignoreCapitalization:  true,
					inferWorkingDirectory: InferWorkingDirectory.ActiveScript,
					searchPath:            [],
					repeatedSourceLimit:   2,
					assumeFilesExist:      false,
					unseenMethods:         false
				},
				transitiveSideEffectRounds: DefaultTransitiveSideEffectRounds,
				maxOverlayDepth:            DefaultMaxOverlayDepth,
				instrument:                 { dataflowExtractors: undefined },
				slicer:                     { threshold: 50, autoExtend: false }
			},
			abstractInterpretation: {
				wideningThreshold: 4,
				followCalls:       true,
				dataFrame:         { maxColNames: 50, readLoadedData: { readExternalFiles: true, maxReadLines: 1e6 } }
			},
			incremental: {
				alwaysIncremental: false,
				parsing:           {
					activated:  false,
					heuristics: { activated: true, mtime: true, linesFrom: 500, bytesFrom: 50_000, alwaysWithEdits: false, minFiles: 1 }
				},
				dataflow: { reuse: true, activated: false, checkpoints: 2, minStatements: 0 }
			},
			gas: {
				thresholds: { memory: { problematic: 0.7,       critical: 0.9 }, timeMs: { problematic: 100_000,   critical: 120_000 } },
				features:   {}
			}
		};
	},
	/**
	 * The Joi schema for validating a config file, use this to validate your config file before using it. You can also use this to generate documentation for the config file format.
	 */
	Schema: Joi.object({
		logLevel:          Joi.string().valid(...Object.keys(LogLevelNames)).optional().description('flowR\'s global minimum log level, applied when the config is loaded.'),
		ignoreSourceCalls: Joi.boolean().optional().description('Whether source calls should be ignored, causing {@link processSourceCall}\'s behavior to be skipped.'),
		ignoreLoadCalls:   Joi.boolean().optional().description('Whether load calls should be ignored, causing {@link processLoadCall}\'s behavior to be skipped.'),
		semantics:         Joi.object({
			environment: Joi.object({
				overwriteBuiltIns: Joi.object({
					loadDefaults: Joi.boolean().optional().description('Should the default configuration still be loaded?'),
					definitions:  Joi.array().items(Joi.object()).optional().description('The definitions to load/overwrite.')
				}).optional().description('Do you want to overwrite (parts) of the builtin definition?')
			}).optional().description('Semantics regarding how to handle the R environment.'),
			ambient: Joi.object({
				drawingWritesDevice: Joi.boolean().optional().description('Whether calls drawing on a graphics device (e.g., `plot`) count as writing to it, which the ambient state queries then report.')
			}).optional().description('Semantics regarding the global state (options, devices, files, ...) calls access.')
		}).description('Configure language semantics and how flowR handles them.'),
		defaultPlugins: ConfigPluginsSchema.optional().description('The default plugins to load when creating a new instance of FlowrAnalyzer'),
		repl:           Joi.object({
			quickStats:          Joi.boolean().optional().description('Whether to show quick stats in the REPL after each evaluation, with `fancyOut` including how much each phase contributed.'),
			dfProcessorHeat:     Joi.boolean().optional().description('This instruments the dataflow processors to count how often each processor is called.'),
			hints:               Joi.boolean().optional().description('Whether to show dim inline hints on the empty prompt (automatically disabled on non-interactive terminals).'),
			plugins:             ConfigPluginsSchema.optional().description('The plugins to load in REPL mode'),
			autoUseFileProtocol: Joi.boolean().optional().description('Prepend the file protocol to a repl input that looks like a path, instead of only warning about it.'),
			queryStats:          Joi.boolean().optional().description('Whether `:query` closes with the line stating how long the queries took (`:query*` never prints it).'),
			showPlugins:         Joi.boolean().optional().description('Whether `:version` grays out the plugins that did not activate during the last analysis.'),
			fancyOut:            Joi.boolean().optional().description('Whether a status line tells what the analysis is currently busy with, e.g. the file and line the dataflow analysis is at (automatically disabled on non-interactive terminals).'),
			respectProtocols:    Joi.boolean().optional().description('Whether `file://`, `watch://`, and URLs (or what looks like a path) in a repl input name what to load (default), everything is taken as code otherwise.'),
			query:               Joi.object({
				limits: Joi.object({
					bullets:    Joi.number().integer().min(0).optional().description('How many top-level bullets to list (default 20), 0 lists all.'),
					subbullets: Joi.number().integer().min(0).optional().description('How many bullets to list below another one (default 10), 0 lists all.')
				}).optional().description('Limits how much of the result of a query is listed.')
			}).optional().description('How `:query` presents results.')
		}).description('Configuration options for the REPL.'),
		server: Joi.object({
			regexTimeout: securitySensitive(Joi.number().integer().min(0).optional()).description('For how many milliseconds matching the regular expressions of requests may block the server at once (default 1000), 0 does not limit them. The same holds for everything else in the process of the server, but nothing outside of it.')
		}).optional().description('Configuration options for the server.'),
		project: Joi.object({
			resolveUnknownPathsOnDisk: Joi.boolean().optional().description('Whether to resolve unknown paths loaded by the r project disk when trying to source/analyze files.'),
			failOnInaccessiblePath:    Joi.boolean().optional().description('Whether a directory that cannot be traversed during file discovery (e.g. due to permissions) aborts the analysis; when false (the default) such paths are logged and skipped.'),
			basePackages:              Joi.array().items(Joi.string()).optional().description('The packages considered part of R itself (base and recommended); if unset, flowR uses its built-in list.'),
			implicitSources:           Joi.array().items(Joi.string()).optional().description('Files a framework loads on its own, without any source() call (e.g. global.R in a shiny app), in the order they are loaded; flowR orders the matching project files accordingly and analyzes them as one program. Entries are case-insensitive globs matched against the file path, a plain name matches any file with that name, and entries matching no project file are warned about. Usually set per project kind via specializeConfig.'),
			useProjectType:            Joi.string().valid(...Object.values(ProjectKind)).optional().description('Overwrite the project kind flowR would otherwise infer from the analyzed files, e.g. when auto-detection guesses wrong.'),
			assumeImplicitEcho:        Joi.boolean().optional().description('Whether the top level of the analyzed code is echoed, so that every visible result printed there is collected as an output by the dependencies query (default true, false for a package).'),
			discovery:                 Joi.object({
				full:    Joi.boolean().optional().description('Collect every file below the project root (greedy) instead of only the files the detected project kind needs (default false).'),
				perKind: Joi.object().pattern(Joi.string().valid(...Object.values(ProjectKind)), Joi.object({
					include: Joi.array().items(Joi.string()).optional(),
					exclude: Joi.array().items(Joi.string()).optional()
				})).optional().description('Per-kind include/exclude glob overrides layered on the default scoping.'),
				ignore: Joi.array().items(Joi.string()).optional().description('Case-insensitive globs that drop matching files from the intelligent discovery, regardless of kind (e.g. .Renviron to ignore environment files).')
			}).optional().description('Scoping options for the default project discovery.'),
			classification: Joi.object({
				shinyDescriptionTypes: Joi.array().items(Joi.string()).optional().description('DESCRIPTION Type: values that mark a shiny app.'),
				shinyEntryFiles:       Joi.array().items(Joi.string()).optional().description('File names a shiny app is assembled from.'),
				shinyUsagePattern:     regexOption(Joi.string().optional()).description('Regex source evidencing shiny usage in an entry file.'),
				notebookExtensions:    Joi.array().items(Joi.string()).optional().description('File extensions marking a notebook.')
			}).optional().description('Overrides for the signals flowR uses to classify the project kind.')
		}).description('Project specific configuration options.'),
		notebook: Joi.object({
			inlineCells: Joi.string().valid('block', 'line').optional().description('Whether the inline code of a notebook\'s text forms one cell per text block between two code chunks (`block`) or one per line (`line`).'),
			runsPerCell: Joi.object({
				code:   Joi.string().valid(...Object.values(RunsPerCell)).optional().description('How often an order runs each code cell: exactly once (`once`, as knitting does), `at-most-once`, `at-least-once`, or any number of times (`any`), as a live session may.'),
				inline: Joi.string().valid(...Object.values(RunsPerCell)).optional().description('How often an order runs each inline code of the text, with the same choices as for code cells.')
			}).optional().description('How often an order runs each cell.'),
			moves:              Joi.string().valid(...Object.values(CellMoves)).optional().description('Which cell an order may run next after the last one: any, never one above it (`never-jump-back`), never more than the next one (`never-jump-ahead`), or only the last again or one that did not run yet (`blocks`).'),
			countedOrders:      Joi.number().integer().min(1).optional().description('How many orders of the cells the cell-order query and the playground count at most.'),
			countedStates:      Joi.number().integer().min(1).optional().description('How many states of the session the cell-order query at most goes through to count exactly the orders that run all cells once.'),
			estimateProbes:     Joi.number().integer().min(0).optional().description('How many random walks through the orders the cell-order query makes to estimate their number when it could not count them all.'),
			shownOrders:        Joi.number().integer().min(0).optional().description('How many of the orders that run all cells the playground shows.'),
			downloadedOrders:   Joi.number().integer().min(1).optional().description('How many orders that run all cells the playground saves at most when downloading them.'),
			orderSearchSeconds: Joi.number().min(0).optional().description('How many seconds the cell-order query at most counts the orders that run all cells, searches for the first of them, and for a statement to move out of a cycle, and the playground searches for them before it saves those it found as a file.'),
			evalBindsAny:       Joi.boolean().optional().description('Whether a cell evaluating code flowR cannot see may bind any name, see the cell-order query; unset, only that query assumes it.')
		}).optional().description('How flowR splits notebooks into cells and how many orders of their cells it works through.'),
		linter: Joi.object({
			disabledRules: Joi.array().items(Joi.string()).description('Linting rule names excluded from the default rule set (a rule requested explicitly via a linter query still runs). They add to what the kind of project disables, an empty list replaces that. Usually set per project kind via specializeConfig.'),
			disabledTags:  Joi.array().items(Joi.string()).optional().description('Linting rule tags whose rules are excluded from the default rule set (a rule requested explicitly via a linter query still runs). By default the cmd-check rules are disabled for everything but a package; a configured list replaces that default.')
		}).description('Linter configuration options.'),
		optimize: Joi.object({
			simplifySearches: Joi.boolean().optional()
				.description('Drop steps of a search without an effect and use cheaper ones where possible, '
					+ 'for searches that are not built explicitly.'),
			filterEarly: Joi.boolean().optional()
				.description('Collect only what passes the filters a search starts with, '
					+ 'instead of collecting all nodes to filter them afterward.'),
			shareQueries: Joi.boolean().optional()
				.description('Answer the same query (or an independent part of it) only once until the analysis changes.')
		}).optional().description('Which steps speed up searches and the linter, the results are the same either way.'),
		inputSources: Joi.object({
			pure:              Joi.array().items(Joi.string()).optional().description('Functions that only pass the constantness of their arguments on.'),
			...Object.fromEntries(Object.values(InputType).map(t => [t, Joi.array().items(Joi.string()).optional().description(`Functions whose result is a '${t}' input.`)])),
			linkedObjects:     Joi.array().items(Joi.object()).optional().description('Objects a framework provides without a definition in the code, e.g. shiny\'s input.'),
			linkedEntryPoints: Joi.array().items(Joi.object()).optional().description('Calls that hand a function to a framework, which binds its objects to the parameters by position.')
		}).optional().description('Further frameworks the input-sources analysis should know about; entries are added to flowR\'s defaults.'),
		specializeConfig: Joi.object().pattern(Joi.string().valid(...Object.values(ProjectKind)), Joi.object({
			inherit: Joi.string().valid(...Object.values(ProjectKind)).optional().description('Inherit another kind\'s overwrite first (merged before this entry\'s own keys, which win).')
		}).unknown(true)).optional()
			.description('Overwrite (parts of) the configuration depending on the project kind flowR detects, e.g. to give a shiny app its implicit sources.'),
		engines: Joi.array().items(Joi.alternatives(
			Joi.object({
				type:               Joi.string().required().valid('tree-sitter').description('Use the tree sitter engine.'),
				wasmPath:           securitySensitive(Joi.string().optional()).description('The path to the tree-sitter-r WASM binary to use. If this is undefined, this uses the default path.'),
				treeSitterWasmPath: securitySensitive(Joi.string().optional()).description('The path to the tree-sitter WASM binary to use. If this is undefined, this uses the default path.'),
				lax:                Joi.boolean().optional().description('Whether to use the lax parser for parsing R code (allowing for syntax errors). If this is undefined, the strict parser will be used.')
			}).description('The configuration for the tree sitter engine.'),
			Joi.object({
				type:     Joi.string().required().valid('r-shell').description('Use the R shell engine.'),
				rPath:    securitySensitive(Joi.string().optional()).description('The path to the R executable to use. If this is undefined, this uses the default path.'),
				pipeBind: Joi.boolean().optional().description('Whether to enable R\'s experimental pipe-bind operator "=>" by setting _R_USE_PIPEBIND_ for the R session (default false); R itself keeps this off by default, as it is experimental and has never shipped in a release version of R.')
			}).description('The configuration for the R shell engine.')
		)).description('The engine or set of engines to use for interacting with R code. An empty array means all available engines will be used.'),
		defaultEngine: Joi.string().optional().valid('tree-sitter', 'r-shell').description('The default engine to use for interacting with R code. If this is undefined, an arbitrary engine from the specified list will be used.'),
		solver:        Joi.object({
			variables:         Joi.string().valid(...Object.values(VariableResolve)).description('How to resolve variables and their values.'),
			evalStrings:       Joi.boolean().description('Should we include eval(parse(text="...")) calls in the dataflow graph?'),
			trackEnvironments: Joi.boolean().optional().description('Track user-created environments (new.env, assign/get/local with envir=, dollar-assign, attach). When false, all envir-style calls fall through conservatively.'),
			sigdb:             Joi.object({
				enabled:                     Joi.boolean().optional().description('Resolve library()/use() exports from a signature database (default true); when false no database is consulted.'),
				loadProjectDependencies:     Joi.boolean().optional().description('Load the project\'s declared dependencies from its metadata files (DESCRIPTION Imports/Depends, rproject.toml, uvr.toml, rig rproj.toml and script blocks, renv.lock, rv.lock, uvr.lock, rig lockfiles) (default true); when false these files are not read for dependencies.'),
				eagerlyLoad:                 Joi.boolean().optional().description('Parse the database up front rather than on the first package load (default false, ignored if disabled).'),
				eagerlyLoadExports:          Joi.boolean().optional().description('Add a vertex for every export on load rather than on demand (default false); keeps the dataflow graph small.'),
				assumedRVersion:             Joi.string().optional().description('R version assumed when resolving versioned (base-R) exports: a pin like "4.5" or "auto" to detect the installed R (default "auto").'),
				linkBaseR:                   Joi.boolean().optional().description('Eagerly attach base-R namespaces so bare base calls resolve without library() (default false).'),
				linkBaseRCalls:              Joi.boolean().optional().description('Add a lightweight Reads edge from a bare base-R call to its signature-database function vertex (default false; base-R qualification is edge-free otherwise).'),
				linkPackageCalls:            Joi.boolean().optional().description('Add a lightweight Reads edge from a resolved package call to its signature-database function vertex (default false).'),
				linkDescriptionDependencies: Joi.boolean().optional().description('Eagerly attach the namespaces of the project\'s declared DESCRIPTION dependencies (Imports/Depends) so their exports resolve without an explicit library() (default false).'),
				warmInBackground:            Joi.boolean().optional().description('Decompress the hot shards (base + most-downloaded) in a background task on startup so the first library() lookup is warm (default false; for long-running servers/REPLs).'),
				additionalPaths:             securitySensitive(Joi.array().items(Joi.string()).optional()).description('Extra directories or bundle/manifest files searched for signature databases (alongside the shipped default and $FLOWR_SIGDB_DIR); a downloaded full-history bundle placed here is mounted automatically.'),
				downloadRepo:                securitySensitive(Joi.string().optional()).description('GitHub owner/repo the full-history bundle is downloaded from via ":signature download" (default "flowr-analysis/flowr"; the release tag comes from the committed sigdb.remote.json unless a version is given).'),
				autoSync:                    securitySensitive(Joi.boolean().optional()).description('On startup, re-download shards whose committed sigdb.remote.json hash no longer matches the cache, in the background (default false; opt-in network sync after a git pull).'),
				installedLibrary:            Joi.object({
					enabled:           Joi.boolean().required().description('Recover packages no signature database knows from their installed copy (default false).'),
					paths:             securitySensitive(Joi.array().items(Joi.string()).optional()).description('Library directories to search; when empty they are discovered from the environment and the project.'),
					useEnvironment:    Joi.boolean().optional().description('Search the libraries R_LIBS_USER/R_LIBS/R_LIBS_SITE name (default true).'),
					useProjectLibrary: Joi.boolean().optional().description('Search a project-local renv/packrat library (default true).'),
					maxDepth:          Joi.number().optional().description('How far to descend into the nested layout of a project-local library (default 3).'),
					packages:          regexOption(Joi.array().items(Joi.string()).optional()).description('Only recover packages whose name matches one of these regular expressions; empty means any.')
				}).optional().description('Recovering packages no signature database knows from the copy installed on this machine.'),
				onDemand: Joi.object({
					enabled:             securitySensitive(Joi.boolean().required()).description('Fetch and recover the sources of packages no signature database knows when the analyzed code uses them (default false, accesses the network).'),
					sources:             Joi.array().items(Joi.string()).optional().description('Where to look, in order: github, cran, bioconductor, or a source a plugin adds (default ["github", "cran", "bioconductor"]).'),
					repositories:        securitySensitive(Joi.object().pattern(Joi.string(), Joi.string()).optional()).description('GitHub repositories (owner/repo[/subdir][@ref]) to fetch packages from, by package name. The analyzed project may name more (DESCRIPTION Remotes, install_github calls).'),
					packages:            regexOption(Joi.array().items(Joi.string()).optional()).description('Only recover packages whose name matches one of these regular expressions, empty means any.'),
					cranMirror:          securitySensitive(Joi.string().optional()).description('The CRAN src/contrib/ to fetch from, over https (default https://cloud.r-project.org/src/contrib/). It may be on the local network.'),
					bioconductorMirror:  securitySensitive(Joi.string().optional()).description('The Bioconductor host, over https (default https://bioconductor.org). It may be on the local network.'),
					bioconductorRelease: Joi.string().pattern(/^(release|devel|\d+\.\d+)$/).optional().description('The Bioconductor release to fetch from: release, devel, or a number like 3.20 (default release).'),
					githubMirrors:       Joi.boolean().optional().description('Use the GitHub mirrors of CRAN (cran/<pkg>) and Bioconductor (bioc/<pkg>) (default true).'),
					maxPackages:         Joi.number().min(0).optional().description('The most packages to fetch for one analysis (default 25).'),
					maxArchiveMb:        Joi.number().min(0).optional().description('The most MiB a package archive may have (default 32). It may unpack to three times that, at most 128 MiB.'),
					offline:             Joi.boolean().optional().description('Only use what was fetched before, never the network (default false).'),
					retryAfterHours:     Joi.number().min(0).optional().description('How many hours to wait before asking again for a package no source had (default 24).'),
					cacheDir:            securitySensitive(Joi.string().optional()).description('Where to cache what was fetched (default the on-demand directory of the signature cache).')
				}).optional().description('Recovering packages no signature database knows from their sources on CRAN, Bioconductor, or GitHub.'),
				blobCacheBudgetMb: Joi.number().min(0).optional().description('How many MiB of decoded package blobs every open bundle may hold together (default 16).'),
				versionSelection:  Joi.string().valid(...Object.values(VersionSelection)).optional().description('When a project constrains a dependency, resolve to the newest (default), oldest, or system-installed version satisfying it; system needs R and falls back to newest. Base-R packages always resolve against the assumed R version.'),
				versionOverrides:  Joi.object().pattern(Joi.string(), Joi.string()).optional().description('Force an exact version for specific packages (name -> version), overriding both the project constraint and the versionSelection policy (default {}).')
			}).description('Resolving library exports from a signature database.'),
			versionManagement: Joi.object({
				linkedVersionGroups: Joi.array().items(Joi.array().items(Joi.string())).optional().description('Groups of packages that must resolve to the same version; version guessing intersects each group so its members stay mutually compatible (default []).')
			}).description('Policies for reasoning about dependency versions.'),
			assumeAttachedPackages:     Joi.array().items(Joi.string()).optional().description('Packages to treat as attached without a `library()` call, so what the built-in configuration states about them applies to the analyzed code. The base packages R attaches on startup already resolve without it.'),
			transitiveSideEffectRounds: Joi.number().min(1).optional().description(`How many rounds the transitive side-effect fixpoint may run before it is cut off (default ${DefaultTransitiveSideEffectRounds}); the propagation stops on its own as soon as a round adds nothing.`),
			maxOverlayDepth:            Joi.number().min(0).optional().description(`How many binding overlays may stack on one environment frame before a write flattens them (default ${DefaultMaxOverlayDepth}); a pure performance knob, trading lookup cost against copy cost without changing any result.`),
			limits:                     Joi.object(Object.fromEntries(Object.entries(DataflowLimits).map(([limit, [value, bounds]]) => [limit, Joi.number().min(0).optional().description(`${bounds} (default ${value})`)])))
				.optional().description('Where the analysis stops looking for a more precise answer. Higher limits are more precise but slower.'),
			instrument: Joi.object({
				dataflowExtractors: securitySensitive(Joi.any().optional()).description('These keys are only intended for use within code, allowing to instrument the dataflow analyzer!')
			}),
			resolveSource: Joi.object({
				dropPaths:             Joi.string().valid(...Object.values(DropPathsOption)).description('Allow to drop the first or all parts of the sourced path, if it is relative.'),
				ignoreCapitalization:  Joi.boolean().description('Search for filenames matching in the lowercase.'),
				inferWorkingDirectory: Joi.string().valid(...Object.values(InferWorkingDirectory)).description('Try to infer the working directory from the main or any script to analyze.'),
				searchPath:            Joi.array().items(Joi.string()).description('Additionally search in these paths.'),
				repeatedSourceLimit:   Joi.number().optional().description('How often the same file can be sourced within a single run? Please be aware: in case of cyclic sources this may not reach a fixpoint so give this a sensible limit.'),
				applyReplacements:     regexOption(Joi.array().items(Joi.object())).description('Provide name replacements for loaded files'),
				assumeFilesExist:      Joi.boolean().optional().description('Assume a sourced file is always there, making what it defines certain instead of conditional on the source call.'),
				unseenMethods:         Joi.boolean().optional().description('Whether a sourced file flowR cannot read may bind S3/S4 methods that later calls dispatch to. This is sound, but chains every later call that may dispatch, so it is off by default.')
			}).optional().description('If lax source calls are active, flowR searches for sourced files much more freely, based on the configurations you give it. This option is only in effect if `ignoreSourceCalls` is set to false.'),
			slicer: Joi.object({
				threshold:  Joi.number().optional().description('The maximum number of iterations to perform on a single function call during slicing.'),
				autoExtend: Joi.boolean().optional().description('If set, the slicer will gain an additional post-pass.')
			}).optional().description('The configuration for the slicer.')
		}).description('How to resolve constants, constraints, cells, ...'),
		abstractInterpretation: Joi.object({
			wideningThreshold: Joi.number().min(1).description('The threshold for the number of visitations of a node at which widening should be performed to ensure the termination of the fixpoint iteration.'),
			followCalls:       Joi.boolean().description('Whether the abstract interpretation is interprocedural, i.e. whether it steps into the functions a call may dispatch to.'),
			dataFrame:         Joi.object({
				maxColNames:    Joi.number().min(0).description('The maximum number of columns names to infer for data frames before over-approximating the column names to top.'),
				readLoadedData: Joi.object({
					readExternalFiles: Joi.boolean().description('Whether data frame shapes should be extracted from loaded external files, such as CSV files.'),
					maxReadLines:      Joi.number().min(1).description('The maximum number of lines to read when extracting data frame shapes from loaded files, such as CSV files.')
				}).description('Configuration options for reading data frame shapes from loaded external data files, such as CSV files.')
			}).description('The configuration of the shape inference for data frames.')
		}).description('The configuration options for abstract interpretation.'),
		incremental: Joi.object({
			alwaysIncremental: Joi.boolean().description('Always take the incremental path, regardless of heuristics.'),
			parsing:           Joi.object({
				activated:  Joi.boolean().description('If set, incremental parsing will be used.'),
				heuristics: Joi.object({
					activated:       Joi.boolean().optional().description('If set, the heuristics for incremental parsing will be used.'),
					mtime:           Joi.boolean().optional().description('Skip reparsing entirely if the file\'s modification time is unchanged since the last parse.'),
					linesFrom:       Joi.number().min(0).optional().description('Only consider incremental parsing for files with at least this many lines.'),
					bytesFrom:       Joi.number().min(0).optional().description('Only consider incremental parsing for files with at least this many bytes.'),
					alwaysWithEdits: Joi.boolean().optional().description('Always take the incremental path whenever there is a computed edit region, regardless of the other thresholds.'),
					minFiles:        Joi.number().min(1).optional().description('Only apply these heuristics once the project has at least this many files loaded.'),
				}),
			}),
			dataflow: Joi.object({
				reuse:         Joi.boolean().optional().description('Hand out the last dataflow analysis again if the files did not change besides their comments.'),
				activated:     Joi.boolean().description('Resume the analysis of a file after its last unchanged top-level statement, from checkpoints the analysis before kept.'),
				checkpoints:   Joi.number().integer().min(0).optional().description('After how many of the last top-level statements to keep a checkpoint to resume from (each copies the graph).'),
				minStatements: Joi.number().integer().min(0).optional().description('Keep checkpoints only for files with at least this many top-level statements.'),
			}),
		}),
		gas: Joi.object({
			thresholds: Joi.object({
				memory: Joi.object({
					problematic: Joi.number().min(0).max(1).optional().description('Heap fraction (0-1) above which Problematic is returned, for every feature without an entry of its own.'),
					critical:    Joi.number().min(0).max(1).optional().description('Heap fraction (0-1) above which Critical is returned, for every feature without an entry of its own.')
				}).pattern(Joi.string(), Joi.object({
					problematic: Joi.number().min(0).max(1).optional().description('Heap fraction (0-1) above which Problematic is returned for this feature.'),
					critical:    Joi.number().min(0).max(1).optional().description('Heap fraction (0-1) above which Critical is returned for this feature.')
				})).optional().description('Heap-usage fraction thresholds (0-1), either shared or given per feature key (with `default` covering the rest).'),
				timeMs: Joi.object({
					problematic: Joi.number().min(0).optional().description('Elapsed ms above which Problematic is returned, for every feature without an entry of its own.'),
					critical:    Joi.number().min(0).optional().description('Elapsed ms above which Critical is returned, for every feature without an entry of its own.')
				}).pattern(Joi.string(), Joi.object({
					problematic: Joi.number().min(0).optional().description('Elapsed ms above which Problematic is returned for this feature.'),
					critical:    Joi.number().min(0).optional().description('Elapsed ms above which Critical is returned for this feature.')
				})).optional().description('Elapsed analysis time thresholds in milliseconds, either shared or given per feature key (with `default` covering the rest).'),
				steps: Joi.object({
					problematic: Joi.number().min(0).optional().description('Processed AST nodes above which Problematic is returned, for every feature without an entry of its own.'),
					critical:    Joi.number().min(0).optional().description('Processed AST nodes above which the extraction is cut short, for every feature without an entry of its own.')
				}).pattern(Joi.string(), Joi.object({
					problematic: Joi.number().min(0).optional().description('Processed AST nodes above which Problematic is returned for this feature.'),
					critical:    Joi.number().min(0).optional().description('Processed AST nodes above which the extraction is cut short for this feature.')
				})).optional().description('Processed-AST-node thresholds, counted rather than sampled; only a key that arms a budget (`dataflow`) reads them.'),
				vertices: Joi.object({
					problematic: Joi.number().min(0).optional().description('Created dataflow vertices above which Problematic is returned, for every feature without an entry of its own.'),
					critical:    Joi.number().min(0).optional().description('Created dataflow vertices above which the extraction is cut short, for every feature without an entry of its own.')
				}).pattern(Joi.string(), Joi.object({
					problematic: Joi.number().min(0).optional().description('Created dataflow vertices above which Problematic is returned for this feature.'),
					critical:    Joi.number().min(0).optional().description('Created dataflow vertices above which the extraction is cut short for this feature.')
				})).optional().description('Created-dataflow-vertex thresholds, counted like `steps`.')
			}).optional().description('Thresholds for all gas checks (scaled by per-feature factor), boundable per feature.'),
			features:          Joi.object().pattern(Joi.string(), Joi.number().min(0).optional()).optional().description('Per-feature sensitivity factors. 0 or absent disables gas checking for that feature. A factor of 2 makes the feature twice as sensitive. Recognised keys: `source`, `side-effect-linking`, `linter`, `slicer`, `dataflow`.'),
			countedCheckEvery: Joi.number().min(1).optional().description(`How many counted steps pass between two accountings of an armed check, be it a dataflow budget or the slicer's traversal (default ${DefaultCountedCheckEvery}); trades overshoot against the cost of the check.`),
			heapProvider:      Joi.function().optional().description('Custom heap statistics source (programmatic configs only), overriding the built-in v8/performance.memory detection.')
		}).optional().description(`Resource-usage guard (gas) configuration. All feature factors default to 0 (disabled). See ${GasWikiRef}.`)
	}).description('The configuration file format for flowR.'),
	/**
	 * Parses the given JSON string as a flowR config file, returning the resulting config object if the parsing and validation were successful, or `undefined` if there was an error.
	 * `from` names the config in what is logged.
	 */
	parse(this: void, jsonString: string, trusted = true, from = 'the given config'): FlowrConfig | undefined {
		try {
			const parsed   = JSON.parse(jsonString) as FlowrConfig;
			const dropped = trusted && !SecureMode.isEnabled() ? [] : FlowrConfig.dropUntrusted(parsed);
			if(dropped.length > 0) {
				console.warn(SecureMode.isEnabled()
					? `[flowR] Ignoring ${dropped.join(', ')}, the secure mode does not allow them in any config.`
					: `[flowR] Ignoring ${dropped.join(', ')} from the project config, pass --config-file or --trust-config to use them.`);
			}
			const validate = FlowrConfig.Schema.validate(parsed, { abortEarly: false });
			if(!validate.error) {
				// assign default values to all config options except for the specified ones
				const defaults = FlowrConfig.default();
				for(const p of leafPaths(parsed)) {
					dropSpecialized(defaults, p, getOnPath(parsed, p.join('.')));
				}
				return mergeOverwrite(defaults, parsed) as FlowrConfig;
			} else {
				log.error(`Failed to validate ${from}: ${validate.error.message}`);
				return undefined;
			}
		} catch(e) {
			log.error(`Failed to parse ${from}: ${(e as Error).message}`);
		}
	},
	/** Paths (`*` matching any key) of all {@link securitySensitive} options, also within `specializeConfig`. */
	securitySensitivePaths(this: void): readonly (readonly string[])[] {
		return taggedPaths('securitySensitive');
	},
	/** Paths of all {@link regexOption} options, see {@link FlowrConfig.securitySensitivePaths}. */
	regexPaths(this: void): readonly (readonly string[])[] {
		return taggedPaths('regex');
	},
	/** Removes all {@link FlowrConfig.securitySensitivePaths} from the raw config (in place), returns the removed paths. */
	dropSecuritySensitive(this: void, raw: unknown): string[] {
		return FlowrConfig.securitySensitivePaths().flatMap(p => dropPath(raw, p, ''));
	},
	/** Like {@link FlowrConfig.dropSecuritySensitive}, but in {@link SecureMode} also drops the {@link FlowrConfig.regexPaths}. */
	dropUntrusted(this: void, raw: unknown): string[] {
		const dropped = [...dropPrototypeKeys(raw, ''), ...FlowrConfig.dropSecuritySensitive(raw)];
		return SecureMode.isEnabled() ? [...dropped, ...FlowrConfig.regexPaths().flatMap(p => dropPath(raw, p, ''))] : dropped;
	},
	/** Creates a new flowr config that has the updated values. */
	// eslint-disable-next-line @typescript-eslint/no-invalid-void-type -- amendments usually mutate in place and return nothing
	amend(this: void, config: FlowrConfig, amendmentFunc: (config: WritableFlowrConfig) => FlowrConfig | void): FlowrConfig {
		const newConfig = FlowrConfig.clone(config);
		return amendmentFunc(newConfig) ?? newConfig;
	},
	/** Clones the given flowr config object. */
	clone(this: void, config: FlowrConfig): FlowrConfig {
		return deepClonePreserveUnclonable(config);
	},
	/**
	 * Loads the flowr config from the given file or the default locations.
	 * Please note that you can also use this without a path parameter to
	 * infer the config from flowR's default locations.
	 * This is mostly useful for user-facing features.
	 * A relative `configFile` is searched for in the working directory and its parents. That file belongs to the analyzed
	 * project, so its {@link securitySensitive} options are dropped unless `trustProjectConfig` is set.
	 */
	fromFile(this: void, configFile?: string, configWorkingDirectory = process.cwd(), trustProjectConfig = false): FlowrConfig {
		let config: FlowrConfig;
		try {
			// the secure mode never searches for a project config
			const searched = configFile !== undefined && !path.isAbsolute(configFile);
			config = loadConfigFromFile(searched && SecureMode.isEnabled() ? undefined : configFile, configWorkingDirectory, trustProjectConfig);
		} catch(e) {
			log.error(`Failed to load config: ${(e as Error).message}`);
			config = FlowrConfig.default();
		}
		if(config.logLevel !== undefined) {
			setLogLevel(config.logLevel);
		}
		return config;
	},
	/**
	 * Resolves the configuration for the given {@link ProjectKind} by applying the matching
	 * {@link FlowrConfig.specializeConfig} entry to every key it names. What you configured wins over the entry, which in
	 * turn wins over flowR's default; a value counts as configured if it differs from the default, or was parsed or set on its path.
	 * Returns `config` itself if the kind has no entry, so callers can use this freely.
	 */
	forKind(this: void, config: FlowrConfig, kind: ProjectKind): FlowrConfig {
		const overwrite = FlowrConfig.specializationFor(config, kind);
		return overwrite ? specialize(config, FlowrConfig.default(), overwrite) as FlowrConfig : config;
	},

	/** The overwrite {@link FlowrConfig.forKind} applies for `kind` (with {@link SpecializeConfigEntry.inherit} resolved), or `undefined`. */
	specializationFor(this: void, config: FlowrConfig, kind: ProjectKind): DeepPartial<FlowrConfig> | undefined {
		return resolveSpecialization(config.specializeConfig, kind);
	},
	/** Gets the configuration for the given engine type from the config. */
	getForEngine<T extends EngineConfig['type']>(this: void, config: FlowrConfig, engine: T): EngineConfig & { type: T } | undefined {
		const engines = config.engines;
		if(engines.length > 0) {
			return engines.find(e => e.type === engine) as EngineConfig & { type: T } | undefined;
		} else {
			return defaultEngineConfigs[engine];
		}
	},
	/**
	 * The keys `config` changed against the {@link FlowrConfig.default|default}, as `a.b.c=<json>` lines with shortest unique prefixes.
	 * A whole configuration is a long document while an edit to it is usually one line, which is what makes
	 * this the form to hand around: a link, a command line, a bug report.
	 * @see {@link FlowrConfig.applyPaths} - to read them back
	 * @example
	 * ```ts
	 * FlowrConfig.changedPaths(config); // ['so.si.en=false']
	 * ```
	 */
	changedPaths(this: void, config: FlowrConfig): string[] {
		const found: string[] = [];
		function walk(current: unknown, base: unknown, path: string[], siblings: readonly string[][]): void {
			if(current !== null && base !== null && typeof current === 'object' && typeof base === 'object'
				&& !Array.isArray(current) && !Array.isArray(base)) {
				const keys = uniqueArray([...Object.keys(current), ...Object.keys(base)]);
				for(const key of keys) {
					walk((current as Record<string, unknown>)[key], (base as Record<string, unknown>)[key],
						[...path, key], [...siblings, keys]);
				}
			} else if(JSON.stringify(current) !== JSON.stringify(base)) {
				const short = path.map((key, at) => shortestPrefix(key, siblings[at]));
				found.push(`${short.join('.')}=${JSON.stringify(current)}`);
			}
		}
		walk(config, FlowrConfig.default(), [], []);
		return found;
	},

	/**
	 * The inverse of {@link FlowrConfig.changedPaths}: the default configuration with those keys set again.
	 * A line that names no known key, or whose value is not readable, is skipped rather than guessed at.
	 */
	applyPaths(this: void, paths: Iterable<string>, base: FlowrConfig = FlowrConfig.default()): FlowrConfig {
		const config = structuredClone(base);
		for(const line of paths) {
			const at = line.indexOf('=');
			const key = at < 0 ? undefined : expandPath(line.slice(0, at), config);
			if(key === undefined) {
				continue;
			}
			const value = line.slice(at + 1);
			try {
				if(value === 'undefined') {
					dropPath(config, key.split('.'), '');
				} else {
					setOnPath(config, key, JSON.parse(value));
				}
			} catch{ /* a value nobody can read is one to leave alone */ }
		}
		return config;
	},

	/**
	 * Returns a new config object with the given value set at the given key, where the key is a dot-separated path to the value in the config object.
	 * @see {@link setInConfigInPlace} for a version that modifies the config object in place instead of returning a new one.
	 * @example
	 * ```ts
	 * const config = FlowrConfig.default();
	 * const newConfig = FlowrConfig.setInConfig(config, 'solver.variables', VariableResolve.Builtin);
	 * console.log(config.solver.variables); // Output: "alias"
	 * console.log(newConfig.solver.variables); // Output: "builtin"
	 * ```
	 */
	setInConfig<Path extends ValidFlowrConfigPaths | EngineConfigPath>(this: void, config: FlowrConfig, key: Path, value: ConfigValueAt<Path>): FlowrConfig {
		const clone = FlowrConfig.clone(config);
		FlowrConfig.setInConfigInPlace(clone, key, value);
		return clone;
	},
	/**
	 * Modifies the given config object in place by setting the given value at the given key, where the key is a dot-separated path to the value in the config object.
	 * An {@link EngineConfigPath} (`engine.<type>.<option>`) is understood as well.
	 * @see {@link setInConfig} for a version that returns a new config object instead of modifying the given one in place.
	 */
	setInConfigInPlace<Path extends ValidFlowrConfigPaths | EngineConfigPath>(this: void, config: FlowrConfig, key: Path, value: ConfigValueAt<Path>): void {
		const engine = /^engine\.([^.]+)\.(.+)$/.exec(key);
		if(engine) {
			setEngineOption(config, engine[1] as EngineConfig['type'], engine[2], value);
		} else {
			dropSpecialized(config, key.split('.'), value);
			setOnPath(config, key, value);
		}
	},
} as const;

/** The value a {@link ValidFlowrConfigPaths} or an {@link EngineConfigPath} takes. */
export type ConfigValueAt<Path> =
	Path extends `engine.${infer T}.${infer K}`
		? T extends EngineConfig['type'] ? (K extends keyof EngineOptions<T> ? EngineOptions<T>[K] : never) : never
		: Path extends ValidFlowrConfigPaths ? ValueAtPath<FlowrConfig, Path> : never;

/** Path to the user-global `flowr.json`, read as a fallback when no project config is found. */
export function globalConfigFilePath(): string {
	const base = process.env.FLOWR_CONFIG_HOME
		?? (process.env.XDG_CONFIG_HOME ? path.join(process.env.XDG_CONFIG_HOME, 'flowr') : undefined)
		?? (process.env.APPDATA ? path.join(process.env.APPDATA, 'flowr') : undefined)
		?? path.join(os.homedir?.() || os.tmpdir(), '.config', 'flowr');
	return path.join(base, 'flowr.json');
}

/**
 * Persist `dbPath` as the first of `solver.sigdb.additionalPaths` in the global config (creating it, preserving the user's raw JSON);
 * idempotent, returns the file written. The first database that knows a package answers for it, so a newer download has to lead.
 */
export function persistSigDbPathToGlobalConfig(dbPath: string): string {
	const file = globalConfigFilePath();
	let raw: object = {};
	try {
		raw = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf-8')) as object : {};
	} catch(e) {
		log.warn(`Could not read global config ${file}, recreating it: ${(e as Error).message}`);
	}
	const current: unknown = getOnPath(raw, 'solver.sigdb.additionalPaths');
	const paths = Array.isArray(current) ? current as string[] : [];
	setOnPath(raw, 'solver.sigdb.additionalPaths', uniqueArray([dbPath, ...paths]));
	fs.mkdirSync(path.dirname(file), { recursive: true });
	fs.writeFileSync(file, JSON.stringify(raw, null, '\t') + '\n');
	return file;
}

/** per schema meta tag, of which there are a handful */
const taggedPathsCache = GlobalCaches.map<string, readonly (readonly string[])[]>('config-tagged-paths', CacheScope.Process, 64);

function taggedPaths(meta: string): readonly (readonly string[])[] {
	let paths = taggedPathsCache.get(meta);
	if(paths === undefined) {
		const base = collectTaggedPaths(FlowrConfig.Schema.describe(), meta);
		paths = [...base, ...base.map(p => ['specializeConfig', '*', ...p])];
		taggedPathsCache.set(meta, paths);
	}
	return paths;
}

interface JoiDescription {
	readonly keys?:    Record<string, JoiDescription>
	readonly items?:   readonly JoiDescription[]
	readonly ordered?: readonly JoiDescription[]
	readonly matches?: readonly { readonly schema?: JoiDescription }[]
	readonly metas?:   readonly Record<string, unknown>[]
}

function collectTaggedPaths(d: JoiDescription | undefined, meta: string, at: readonly string[] = []): string[][] {
	if(!d) {
		return [];
	} else if(d.metas?.some(m => m[meta] === true)) {
		return [[...at]];
	}
	return [
		...Object.entries(d.keys ?? {}).flatMap(([k, v]) => collectTaggedPaths(v, meta, [...at, k])),
		...(d.items ?? []).flatMap(i => collectTaggedPaths(i, meta, [...at, '*'])),
		...(d.ordered ?? []).flatMap((o, i) => collectTaggedPaths(o, meta, [...at, String(i)])),
		...(d.matches ?? []).flatMap(m => collectTaggedPaths(m.schema, meta, at))
	];
}

/**
 * Removes every own `__proto__` key: merging the config assigns it as the prototype, which hides the options below it
 * from {@link dropPath} while reads still find them (e.g. `specializeConfig.package.solver.sigdb.__proto__.downloadRepo`).
 */
function dropPrototypeKeys(obj: unknown, at: string): string[] {
	if(obj === null || typeof obj !== 'object') {
		return [];
	}
	const record = obj as Record<string, unknown>;
	const dropped: string[] = [];
	for(const key of Object.keys(record)) {
		const next = at === '' ? key : `${at}.${key}`;
		if(key === '__proto__') {
			Reflect.deleteProperty(record, key);
			dropped.push(next);
		} else {
			dropped.push(...dropPrototypeKeys(record[key], next));
		}
	}
	return dropped;
}

function dropPath(obj: unknown, path: readonly string[], at: string): string[] {
	if(obj === null || typeof obj !== 'object' || path.length === 0) {
		return [];
	}
	const [head, ...rest] = path;
	const record = obj as Record<string, unknown>;
	const dropped: string[] = [];
	const keys = head === '*' ? Object.keys(record) : Object.hasOwn(record, head) ? [head] : [];
	// back to front, so removing an array element does not shift the ones still to visit
	for(const key of Array.isArray(obj) ? keys.reverse() : keys) {
		const next = at === '' ? key : `${at}.${key}`;
		if(rest.length > 0) {
			dropped.push(...dropPath(record[key], rest, next));
		} else if(Array.isArray(obj) ? obj.splice(Number(key), 1).length > 0 : Reflect.deleteProperty(record, key)) {
			dropped.push(next);
		}
	}
	return dropped;
}

function leafPaths(obj: unknown): string[][] {
	return isPlainObject(obj) ? Object.entries(obj).flatMap(([key, value]) => leafPaths(value).map(p => [key, ...p])) : [[]];
}

/** Forgets what the kinds of projects overwrite at `path`, for a value which is configured explicitly. */
function dropSpecialized(config: FlowrConfig, path: readonly string[], value: unknown): void {
	if(path.join('.') !== 'linter.disabledRules' || !Array.isArray(value) || value.length === 0) {
		dropPath(config.specializeConfig, ['*', ...path], '');
		return;
	}
	/* the kinds still add to the list (see specialize), only those enabling rules again are dropped */
	for(const entry of Object.values(config.specializeConfig ?? {})) {
		if(entry.linter?.disabledRules?.length === 0) {
			dropPath(entry, path, '');
		}
	}
}

function loadConfigFromFile(configFile: string | undefined, workingDirectory: string, trustProjectConfig: boolean): FlowrConfig {
	if(configFile !== undefined) {
		if(path.isAbsolute(configFile) && fs.existsSync(configFile)) {
			const ret = FlowrConfig.parse(fs.readFileSync(configFile, { encoding: 'utf-8' }), true, configFile);
			if(ret) {
				lazyLog(log, 'info', () => `Using config ${configFile}: ${JSON.stringify(ret)}`);
				return ret;
			}
		}
		let searchPath = path.resolve(workingDirectory);
		do{
			const configPath = path.join(searchPath, configFile);
			if(fs.existsSync(configPath)) {
				const ret = FlowrConfig.parse(fs.readFileSync(configPath, { encoding: 'utf-8' }), trustProjectConfig, configPath);
				if(ret) {
					lazyLog(log, 'info', () => `Using config ${configPath}: ${JSON.stringify(ret)}`);
					return ret;
				}
			}
			// move up to parent directory
			searchPath = getParentDirectory(searchPath);
		} while(fs.existsSync(searchPath));
	}

	const global = globalConfigFilePath();
	if(fs.existsSync(global)) {
		const ret = FlowrConfig.parse(fs.readFileSync(global, { encoding: 'utf-8' }), true, global);
		if(ret) {
			log.info(`Using global config ${global}`);
			return ret;
		}
	}

	log.info('Using default config');
	return FlowrConfig.default();
}
