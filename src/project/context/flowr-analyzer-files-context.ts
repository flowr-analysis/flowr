import { AbstractFlowrAnalyzerContext } from './abstract-flowr-analyzer-context';
import { type RecordedRun, recordsRuns } from '../plugins/file-plugins/files/recorded-runs';
import { type RParseRequestFromText, type RParseRequest, type RParseRequestFromFile, isParseRequest } from '../../r-bridge/retriever';
import { guard } from '../../util/assert';
import type { FlowrAnalyzerLoadingOrderContext, ReadOnlyFlowrAnalyzerLoadingOrderContext } from './flowr-analyzer-loading-order-context';
import { FlowrAnalyzerProjectDiscoveryPlugin } from '../plugins/project-discovery/flowr-analyzer-project-discovery-plugin';
import { FlowrAnalyzerFilePlugin } from '../plugins/file-plugins/flowr-analyzer-file-plugin';
import { type FilePath, FlowrFile, type FlowrFileProvider, FlowrTextFile, FileRole, FlowrInlineTextFile } from './flowr-file';
import type { FlowrDescriptionFile } from '../plugins/file-plugins/files/flowr-description-file';
import { log } from '../../util/log';
import fs from 'fs';
import path from 'path';
import { commonDirectory, relativeTo, RPath } from '../../util/files';
import { globMatcher } from '../../util/glob';
import type { FlowrNewsFile } from '../plugins/file-plugins/files/flowr-news-file';
import type { FlowrNamespaceFile } from '../plugins/file-plugins/files/flowr-namespace-file';
import type { FlowrManifestFile } from '../plugins/file-plugins/files/flowr-manifest-files';
import { type FlowrRdFile, type FlowrRdIndexFile, type FlowrRdMacroFile, type FlowrRdMetaFile, type FlowrRdTopicIndexFile, type RdIndex, FlowrDataListFile, rdIndexOf } from '../plugins/file-plugins/files/flowr-rd-file';
import { type SysdataObject, FlowrSysdataFile } from '../plugins/file-plugins/files/flowr-sysdata-file';
import type { ProjectKind } from './project-kind';
import { classifyProjectKind, resolveClassifyOptions, type ContentReader } from './classify-project-kind';
import type { ForkOptions } from '../flowr-analyzer';
import type { FlowrAnalyzerContext } from './flowr-analyzer-context';
import { type InvalidationEvent, type InvalidationEventReceiver, resetOnFullInvalidation } from '../cache/flowr-cache';

const fileLog = log.getSubLogger({ name: 'flowr-analyzer-files-context' });

/** This is a request to process a folder as a project, which will be expanded by the registered {@link FlowrAnalyzerProjectDiscoveryPlugin}s. */
export interface RProjectAnalysisRequest {
	readonly request: 'project';
	/** The path to the root folder (an absolute path is probably best here). */
	readonly content: string;
}

export type RAnalysisRequest = RParseRequest | RProjectAnalysisRequest;

export type RoleBasedFiles = {
	[FileRole.Description]:   FlowrDescriptionFile[];
	[FileRole.News]:          FlowrNewsFile[];
	[FileRole.Namespace]:     FlowrNamespaceFile[];
	[FileRole.Manifest]:      FlowrManifestFile[];
	/** what states which manual page documents a name: the `man/` pages and macros, an `INDEX`, and an installed package's `help/AnIndex` or `Meta/Rd.rds` */
	[FileRole.Documentation]: (FlowrRdFile | FlowrRdIndexFile | FlowrRdMacroFile | FlowrRdTopicIndexFile | FlowrRdMetaFile)[];
	/* currently no special support */
	[FileRole.Vignette]:      FlowrFileProvider[];
	[FileRole.Test]:          FlowrFileProvider[];
	[FileRole.Install]:       FlowrFileProvider[];
	[FileRole.License]:       FlowrFileProvider[];
	[FileRole.VirtualEnv]:    FlowrFileProvider[];
	[FileRole.Startup]:       FlowrFileProvider[];
	[FileRole.Environment]:   FlowrFileProvider[];
	[FileRole.Source]:        FlowrFileProvider[];
	/** a `data/datalist` ({@link FlowrDataListFile}), a package's system data ({@link FlowrSysdataFile}), or any other data file, which has no special support */
	[FileRole.Data]:          (FlowrDataListFile | FlowrSysdataFile | FlowrFileProvider)[];
	[FileRole.Other]:         FlowrFileProvider[];
};

function wrapFile(file: string | FlowrFileProvider | RParseRequestFromFile, roles?: readonly FileRole[]): FlowrFileProvider {
	return typeof file === 'string' ? new FlowrTextFile(file, roles) : 'request' in file ? FlowrFile.fromRequest(file) : file;
}

/** the roles of the files that configure how every script is analyzed */
const ProjectRoles: ReadonlySet<FileRole> = new Set([FileRole.Description, FileRole.Namespace, FileRole.Manifest, FileRole.VirtualEnv, FileRole.Data]);

function emptyRoles(): RoleBasedFiles {
	return Object.fromEntries<FlowrFileProvider[]>(Object.values(FileRole).map(k => [k, []])) as RoleBasedFiles;
}

/**
 * This is the read-only interface for the files context, which is used to manage all files known to the {@link FlowrAnalyzer}.
 * It prevents you from modifying the available files, but allows you to inspect them (which is probably what you want when using the {@link FlowrAnalyzer}).
 * If you are a {@link FlowrAnalyzerProjectDiscoveryPlugin} and want to modify the available files, you can use the {@link FlowrAnalyzerFilesContext} directly.
 */
export interface ReadOnlyFlowrAnalyzerFilesContext {
	/** The name of this context. */
	readonly name:         string;
	/** The loading order context provides access to the loading order of script files in the project. */
	readonly loadingOrder: ReadOnlyFlowrAnalyzerLoadingOrderContext;
	/**
	 * Get all requests that have been added to this context.
	 * @example If you want to obtain all description files, use
	 * ```ts
	 * getFilesByRole(SpecialFileRole.Description)
	 * ```
	 */
	getFilesByRole<Role extends FileRole>(role: Role): RoleBasedFiles[Role];

	/**
	 * The project's manual, built from every {@link FileRole.Documentation} file loaded, answering which page
	 * documents a name. Built on each call rather than kept, so hold on to the result instead of asking per name.
	 */
	documentation(): RdIndex;

	/** The R objects `data(dataset)` brings into scope, per the project's `data/datalist`. Empty when no list mentions `dataset`, including projects that ship none. */
	datasetObjects(dataset: string): readonly string[];

	/** The objects a package's system data (`R/sysdata.rda`/`.rdx`) lazy-loads into its namespace: available package-internally, neither exported nor reachable through `data()`. Empty for a project that ships none. */
	sysdataObjects(): readonly SysdataObject[];

	/**
	 * Get all files known to this context.
	 * @returns An array of all files.
	 */
	getAllFiles(): FlowrFileProvider[];
	/**
	 * Get a file by its path.
	 * Checks both disk-backed files and inline files.
	 * However, this will not load new files that have not yet been requested by flowR.
	 * @param path - The exact path of the file.
	 * @returns    The file if found, otherwise `undefined`.
	 */
	getFileByPath(path: string): FlowrFileProvider | undefined;
	/**
	 * Check if the context has a cached file with the given path.
	 * @param path - The path to the file.
	 */
	hasCached(path: string): boolean;
	/**
	 * Check if the context has a file with the given path.
	 * Please note, that this may also check the file system, depending on the configuration
	 * (see {@link FlowrConfig.project.resolveUnknownPathsOnDisk}).
	 * @param path - The path to the file.
	 *
	 * If you do not know the exact path or, e.g., casing of the file, use {@link exists} instead.
	 */
	hasFile(path: string): boolean;
	/**
	 * Check if a file exists at the given path, optionally ignoring case.
	 * @param path       - The path to the file.
	 * @param ignoreCase - Whether to ignore case when checking for the file.
	 *
	 * Please note that this method checks the file system based on the configuration (see {@link FlowrConfig.project.resolveUnknownPathsOnDisk}).
	 * @returns          The actual path of the file if it exists, otherwise `undefined`.
	 */
	exists(path: string, ignoreCase: boolean): string | undefined;
	/** The project root folder (common directory of the requested roots), or `undefined` if none was requested. */
	root(): string | undefined;
	/** The path of `filePath` seen from the {@link root}. */
	relativePath(filePath: string): string;
	/** Until parsers support multiple request types from the virtual context system, we resolve their contents. */
	resolveRequest(r: RParseRequest): { r: RParseRequestFromText, path?: string };
	/** Get all files that have been considered during dataflow analysis. */
	consideredFilesList(): readonly string[];
	/**
	 * Classify the {@link ProjectKind} of the project from its files. A {@link ProjectKind.ShinyApp | shiny app}
	 * is detected first, as apps commonly ship a `DESCRIPTION` too. The finer distinctions rely on the source
	 * files, which are only known once the dataflow ran; before that a non-package project reports
	 * {@link ProjectKind.Unknown}. The result is cached and invalidated whenever the files change.
	 */
	projectKind(): ProjectKind;
	/**
	 * The root paths that were requested for analysis: the folder for a project request, or the containing
	 * folder for a single-file request. Useful to report back which inputs did not resolve to anything.
	 */
	getRequestedRoots(): readonly string[];

	/**
	 * The total number of files known to this context (every file added via {@link addFile}, both disk-backed and inline).
	 *
	 * This is unrelated to {@link getFilesByRole}: A file counted here may have no role, one role, or several
	 * (summing `getFilesByRole(role).length` over all roles can both over-count (multi-role files) and under-count (roleless files) relative to this method).
	 *
	 * Files that were merely considered during dataflow analysis (see {@link consideredFilesList}) but never actually added to the context are not included.
	 * @returns The number of files currently held by this context.
	 */
	getFileCount(): number;
	/**
	 * Whether there is any code to analyze, i.e. whether the analysis was handed at least one request. Without one
	 * (e.g. for a package holding data only, or a folder with no R files), the analysis cannot run.
	 */
	hasRequests(): boolean;
}

/**
 * Whether the file system says the path is there. Where there is none, as in a browser, the stub standing
 * in for `fs` answers every question with itself, so only a real `true` counts as an answer.
 */
function onDisk(path: string): boolean {
	return fs.existsSync(path) === true;
}

/** Whether there is a file to read, which neither a folder nor a pipe is, as reading the latter may block forever. */
function isFileOnDisk(path: string): boolean {
	return onDisk(path) && fs.statSync(path).isFile();
}

/**
 * This is the analyzer file context to be modified by all plugins that affect the files.
 * If you are interested in inspecting these files, refer to {@link ReadOnlyFlowrAnalyzerFilesContext}.
 * Plugins, however, can use this context directly to modify files.
 */
export class FlowrAnalyzerFilesContext extends AbstractFlowrAnalyzerContext<RProjectAnalysisRequest, (RParseRequest | FlowrFile<string>)[], FlowrAnalyzerProjectDiscoveryPlugin> implements ReadOnlyFlowrAnalyzerFilesContext, InvalidationEventReceiver {
	public readonly name = 'flowr-analyzer-files-context';

	public readonly loadingOrder:      FlowrAnalyzerLoadingOrderContext;
	/* all project files etc., this contains *all* (non-inline) files, loading orders etc. are to be handled by plugins */
	private files:                     Map<FilePath, FlowrFileProvider> = new Map<FilePath, FlowrFileProvider>();
	/** the files nobody added, but which were found on disk when something asked for them */
	private readonly foundOnDisk = new Set<FlowrFileProvider>();
	/** what is only part of the project as {@link discoverImplicitSources} found it */
	private implicitSources = new Set<FilePath>();
	/** set to classify the project without its {@link implicitSources} */
	private withoutImplicit = false;
	private inlineFiles:               FlowrFileProvider[] = [];
	private readonly fileLoaders:      readonly FlowrAnalyzerFilePlugin[];
	private readonly context:          FlowrAnalyzerContext;
	/** these are all the paths of files that have been considered by the dataflow graph (even if not added) */
	private readonly consideredFiles:  string[] = [];
	/** User-registered project discovery plugins; if non-empty, they replace the default. */
	private readonly discoveryPlugins: readonly FlowrAnalyzerProjectDiscoveryPlugin[];

	/* files that are part of the analysis, e.g. source files */
	private byRole:           RoleBasedFiles = emptyRoles();
	/** cached {@link projectKind}, invalidated whenever the files change (added or reset) */
	private projectKindCache: ProjectKind | undefined = undefined;
	private requestedRoots:   string[] = [];
	/** directories already scanned by {@link discoverImplicitSources}, so a sibling implicit source is not re-triggered for every file added from it */
	private implicitSourceDirs = new Set<string>();
	/** cached {@link root}, fixed on first use as the ids built from it have to stay stable */
	private rootCache:        string | undefined = undefined;
	private rootResolved      = false;
	/** whether a file was looked for that is not there, so that adding it later changes what was analyzed */
	public missedFile         = false;
	private caseIndex:        Map<string, Map<string, FilePath>> | undefined = undefined;
	private readonly readdirCache = new Map<string, readonly string[] | undefined>();

	constructor(context: FlowrAnalyzerContext, loadingOrder: FlowrAnalyzerLoadingOrderContext, plugins: readonly FlowrAnalyzerProjectDiscoveryPlugin[], fileLoaders: readonly FlowrAnalyzerFilePlugin[]) {
		super(loadingOrder.getAttachedContext(), FlowrAnalyzerProjectDiscoveryPlugin.defaultPlugin(), []);
		this.discoveryPlugins = plugins;
		this.context = context;
		this.fileLoaders = [...fileLoaders, FlowrAnalyzerFilePlugin.defaultPlugin()];
		this.loadingOrder = loadingOrder;
	}

	public reset(): void {
		this.loadingOrder.reset();
		this.files = new Map<FilePath, FlowrFileProvider>();
		this.consideredFiles.length = 0;
		this.inlineFiles.length = 0;
		this.byRole = emptyRoles();
		this.projectKindCache = undefined;
		this.requestedRoots.length = 0;
		this.rootCache = undefined;
		this.rootResolved = false;
		this.caseIndex = undefined;
		this.readdirCache.clear();
		this.implicitSourceDirs.clear();
		this.implicitSources.clear();
		this.missedFile = false;
		this.foundOnDisk.clear();
	}

	/** Forget the files that are only known as the configuration allowed to look for them on disk. */
	public forgetFoundOnDisk(): void {
		this.dropFound(false);
	}

	/** Drop the files nobody added, either the implicit sources or all others. */
	private dropFound(implicit: boolean): void {
		for(const file of this.foundOnDisk) {
			const key = RPath.of(file.path());
			if(this.implicitSources.has(key) === implicit) {
				this.forget(file);
				this.context.inc.handleFileReplaced(file);
				this.files.delete(key);
				this.foundOnDisk.delete(file);
			}
		}
		this.caseIndex = undefined;
		this.projectKindCache = undefined;
	}

	private addRoot(root: string): void {
		this.requestedRoots.push(root);
		this.rootResolved = false;
	}

	public fork(source: FlowrAnalyzerFilesContext, options?: ForkOptions): void {
		const decoupleFiles = options?.decoupleFiles ?? false;

		for(const file of source.getAllFiles()) {
			const added = decoupleFiles && file instanceof FlowrInlineTextFile ? this.addFile(file.copy(), file.roles) : this.addFile(file);
			if(added !== undefined && source.foundOnDisk.has(file)) {
				this.foundOnDisk.add(added);
			}
		}

		for(const consideredFile of source.consideredFilesList()) {
			this.addConsideredFile(consideredFile);
		}

		this.loadingOrder.fork(source.loadingOrder);
		this.requestedRoots = source.requestedRoots.slice();
		this.implicitSourceDirs = new Set(source.implicitSourceDirs);
		this.implicitSources = new Set(source.implicitSources);
		this.rootCache = source.rootCache;
		this.rootResolved = source.rootResolved;
	}

	/** The directory the analysis was asked about: a `project`'s folder, or the one holding the requested file(s). */
	public root(): string | undefined {
		if(!this.rootResolved) {
			this.rootResolved = true;
			this.rootCache = commonDirectory(this.requestedRoots);
		}
		return this.rootCache;
	}

	/** The path of `filePath` seen from the {@link root}, see {@link relativeTo}. */
	public relativePath(filePath: string): string {
		const root = this.root();
		return root === undefined ? filePath : relativeTo(root, filePath);
	}

	receive(event: InvalidationEvent): void {
		resetOnFullInvalidation(this, event);
		this.readdirCache.clear();
		this.forgetConsideredFiles();
		this.loadingOrder.requireRerun();
		for(const file of this.files.values()) {
			if(file.isOutdated?.()) {
				file.invalidate();
			}
		}
	}

	/** Record that a file has been considered during dataflow analysis. */
	public addConsideredFile(path: string): void {
		this.consideredFiles.push(path);
		this.projectKindCache = undefined;
	}

	/** Forget the files an earlier dataflow analysis considered, as the next one considers its own, see {@link consideredFilesList}. */
	public forgetConsideredFiles(): void {
		this.consideredFiles.length = 0;
		this.projectKindCache = undefined;
	}

	/** Get all files that have been considered during dataflow analysis. */
	public consideredFilesList(): readonly string[] {
		return this.consideredFiles;
	}

	public projectKind(): ProjectKind {
		return this.projectKindCache ??= this.ctx.config.project.useProjectType ?? this.classifyProject();
	}

	public getRequestedRoots(): readonly string[] {
		return this.requestedRoots;
	}

	private classifyProject(): ProjectKind {
		const opts = resolveClassifyOptions(this.ctx.config.project.classification);
		const descriptions = this.getFilesByRole(FileRole.Description);
		const reader = (f: FlowrFileProvider): ContentReader => () => {
			try {
				return f.content().toString();
			} catch{
				return undefined;
			}
		};
		// the readable entry files by (lower-cased) name, plus every known file name for the coarser checks
		const entries = new Map<string, ContentReader>();
		const names = new Set<string>();
		const isImplicit = (p: string) => this.implicitSources.has(RPath.of(p));
		/* what an earlier analysis found on disk must not change how the next one starts out */
		for(const f of this.getAllFiles().filter(f => !this.foundOnDisk.has(f) || (!this.withoutImplicit && isImplicit(f.path())))) {
			const name = path.basename(f.path()).toLowerCase();
			names.add(name);
			if(opts.shinyEntryFiles.has(name)) {
				entries.set(name, reader(f));
			}
		}
		const pending = this.loadingOrder.getUnorderedRequests().filter(r => r.request === 'file').map(r => r.content);
		for(const p of [...pending, ...this.consideredFiles].filter(p => !this.withoutImplicit || !isImplicit(p))) {
			const name = path.basename(p).toLowerCase();
			names.add(name);
			if(opts.shinyEntryFiles.has(name) && !entries.has(name)) {
				entries.set(name, reader(this.getFileByPath(p) ?? new FlowrTextFile(p)));
			}
		}
		return classifyProjectKind({ names, entries, descriptionTypes: descriptions.map(d => d.type() ?? ''), descriptionCount: descriptions.length }, opts);
	}

	/** Add multiple requests to the context. This is just a convenience method that calls {@link addRequest} for each request. */
	public addRequests(requests: readonly RAnalysisRequest[]): void {
		/* every folder first, so that the files of one request are seen from the same root as those of the others */
		for(const request of requests) {
			if(request.request !== 'text') {
				this.addRoot(request.request === 'file' ? path.dirname(request.content) : request.content);
			}
		}
		requests.forEach(r => this.addRequest(r));
	}

	/**
	 * Add a request to the context. If the request is of type `project`, it will be expanded using the registered {@link FlowrAnalyzerProjectDiscoveryPlugin}s.
	 * User-registered discovery plugins replace the built-in default; if none are registered, the default runs.
	 */
	private addRequest(request: RAnalysisRequest): void {
		if(request.request !== 'project') {
			if(request.request === 'file') {
				this.implicitSources.delete(RPath.of(request.content));
				this.discoverImplicitSources(request.content);
				/* registers the file with its roles now, so they do not depend on whether it was parsed yet */
				const file = this.resolveFile(request.content);
				if(file !== undefined) {
					this.foundOnDisk.delete(file);
				}
			}
			this.loadingOrder.addRequest(request);
			this.projectKindCache = undefined;
			return;
		}
		this.activeDiscoveryPlugins().flatMap(p => p.processor(this.ctx, request)).forEach(req => this.addDiscovered(req));
	}

	/** The registered discovery plugins, or the built-in default when none are registered. */
	private activeDiscoveryPlugins(): readonly FlowrAnalyzerProjectDiscoveryPlugin[] {
		return this.discoveryPlugins.length > 0 ? this.discoveryPlugins : [FlowrAnalyzerProjectDiscoveryPlugin.defaultPlugin()];
	}

	/** Adds a request a discovery plugin produced: expands it further if it is itself a parse request, otherwise adds the file directly. */
	private addDiscovered(req: RParseRequest | FlowrFileProvider): void {
		if(isParseRequest(req)) {
			this.addRequest(req);
		} else {
			this.addFile(req, req.roles);
		}
	}

	/** Update the implicit sources, as the project may have become one with such sources since the requests, or may no longer be one. */
	public updateImplicitSources(): void {
		if(this.implicitSources.size > 0 && !this.hasImplicitSourcesByItself()) {
			this.loadingOrder.removeRequests(r => r.request === 'file' && this.implicitSources.has(RPath.of(r.content)));
			this.dropFound(true);
			this.implicitSources.clear();
			this.implicitSourceDirs.clear();
		}
		for(const request of this.loadingOrder.getUnorderedRequests()) {
			if(request.request === 'file') {
				this.discoverImplicitSources(request.content);
			}
		}
	}

	/** Whether the project is one with implicit sources even without those found so far. */
	private hasImplicitSourcesByItself(): boolean {
		this.withoutImplicit = true;
		this.projectKindCache = undefined;
		try {
			return (this.ctx.config.project.implicitSources?.length ?? 0) > 0;
		} finally {
			this.withoutImplicit = false;
			this.projectKindCache = undefined;
		}
	}

	/**
	 * A single-file request otherwise skips project discovery entirely, so a sibling `project.implicitSources`
	 * entry (e.g. a shiny app's `s.R` next to the analyzed `t.R`) would never be found. If `implicitSources` is
	 * configured, scan `fileContent`'s directory once and add whatever matches.
	 */
	private discoverImplicitSources(fileContent: string): void {
		const implicit = this.ctx.config.project.implicitSources;
		if(!implicit || implicit.length === 0) {
			return;
		}
		const dir = RPath.dirname(fileContent);
		if(this.implicitSourceDirs.has(dir)) {
			return;
		}
		this.implicitSourceDirs.add(dir);
		if(!onDisk(dir) || !fs.statSync(dir).isDirectory()) {
			return;
		}
		const matchers = implicit.map(entry => globMatcher(entry));
		for(const req of this.activeDiscoveryPlugins().flatMap(p => p.processor(this.ctx, { request: 'project', content: dir }))) {
			const filePath = isParseRequest(req) ? (req.request === 'file' ? req.content : undefined) : req.path();
			if(filePath === undefined || RPath.of(filePath) === RPath.of(fileContent) || !matchers.some(m => m(filePath))) {
				continue;
			}
			const key = RPath.of(filePath);
			const known = this.files.get(key);
			const nobodyAdded = known === undefined || this.foundOnDisk.has(known);
			const isNew = this.implicitSources.has(key) || !(isParseRequest(req) ? this.loadingOrder.hasRequest(req) : known);
			this.addDiscovered(req);
			if(isNew) {
				this.implicitSources.add(key);
			}
			const file = this.files.get(key);
			if(file !== undefined && nobodyAdded) {
				this.foundOnDisk.add(file);
			}
		}
	}

	/** Add multiple files to the context. This is just a convenience method that calls {@link addFile} for each file. */
	public addFiles(files: (string | FlowrFileProvider | RParseRequestFromFile)[]): void {
		files.forEach(file => this.addFile(file));
	}

	/**
	 * Add a file to the context. If the file has a special role, it will be added to the corresponding list of special files.
	 * This method also applies any registered {@link FlowrAnalyzerFilePlugin}s to the file before adding it to the context.
	 * A file already known under the same path (e.g., reached by both a request and implicit-source discovery) is kept, it only gains the new roles.
	 */
	public addFile(file: string | FlowrFileProvider | RParseRequestFromFile | undefined, roles?: readonly FileRole[]) {
		if(file === undefined) {
			return;
		}
		const wrapped = wrapFile(file, roles);
		const known = wrapped.path() === FlowrFile.INLINE_PATH ? undefined : this.files.get(RPath.of(wrapped.path()));
		if(known !== undefined) {
			this.foundOnDisk.delete(known);
			/* the same file on disk again only adds its roles, a provider of its own replaces the known one */
			if(known === file || wrapped instanceof FlowrTextFile) {
				this.addRoles(known, [...wrapped.roles ?? [], ...roles ?? []]);
				return known;
			}
			this.forget(known);
			this.context.inc.handleFileReplaced(known);
			known.roles?.forEach(r => wrapped.assignRole(r));
		}
		const f = this.fileLoadPlugins(wrapped);
		f.addOnInvalidate(c => this.context.analyzer?.receive(c));
		if(f.path() === FlowrFile.INLINE_PATH) {
			this.inlineFiles.push(f);
		} else {
			this.files.set(RPath.of(f.path()), f);
			this.caseIndex = undefined;
		}
		f.roles?.forEach(r => this.byRole[r].push(f as never));
		this.projectKindCache = undefined;
		return f;
	}

	/** Whether the file at `path` states something about the project as a whole, rather than being a script of it. */
	public describesProject(path: string): boolean {
		return this.getFileByPath(path)?.roles?.some(r => ProjectRoles.has(r)) ?? false;
	}

	private forget(file: FlowrFileProvider): void {
		for(const r of file.roles ?? []) {
			const files = this.byRole[r] as FlowrFileProvider[];
			const at = files.indexOf(file);
			if(at >= 0) {
				files.splice(at, 1);
			}
		}
	}

	private addRoles(file: FlowrFileProvider, roles: readonly FileRole[]): void {
		for(const r of roles) {
			if(!file.roles?.includes(r)) {
				file.assignRole(r);
				this.byRole[r].push(file as never);
				this.projectKindCache = undefined;
			}
		}
	}

	public hasCached(path: string): boolean {
		return this.files.has(RPath.of(path));
	}

	public hasFile(path: string): boolean {
		const has = this.hasCached(path) || (this.ctx.config.project.resolveUnknownPathsOnDisk && isFileOnDisk(path));
		this.missedFile ||= !has;
		return has;
	}

	private fileIndex(): ReadonlyMap<string, ReadonlyMap<string, FilePath>> {
		if(this.caseIndex === undefined) {
			const paths = Map.groupBy(this.files.values().map(file => file.path()), f => RPath.dirname(f).toLowerCase());
			this.caseIndex = new Map(paths.entries().map(([dir, fs]) => [dir, new Map(fs.toReversed().map(f => [RPath.basename(f).toLowerCase(), f]))]));
		}
		return this.caseIndex;
	}

	private readdir(dir: string): readonly string[] | undefined {
		const cached = this.readdirCache.get(dir);
		if(cached !== undefined || this.readdirCache.has(dir)) {
			return cached;
		}
		let entries: readonly string[] | undefined = undefined;
		if(onDisk(dir)) {
			try {
				entries = fs.readdirSync(dir);
			} catch(e) {
				fileLog.warn(`Could not read '${dir}': ${e instanceof Error ? e.message : String(e)}`);
			}
		}
		this.readdirCache.set(dir, entries);
		return entries;
	}

	public exists(p: string, ignoreCase: boolean): string | undefined {
		try {
			const has = this.hasFile(p);
			if(has || !ignoreCase) {
				return has ? p : undefined;
			}
			const file = RPath.basename(p).toLowerCase();
			// try to find in local known files first
			const known = this.fileIndex().get(RPath.dirname(p).toLowerCase())?.get(file);
			if(known !== undefined) {
				return known;
			}
			if(this.ctx.config.project.resolveUnknownPathsOnDisk) {
				const dir = path.dirname(p);
				let realDir = dir;
				let files = this.readdir(dir);
				if(files === undefined) {
					// try to find a dir in parent
					const parentDir = path.dirname(dir);
					const dirName = path.basename(dir).toLowerCase();
					const foundDir = this.readdir(parentDir)?.find(f => f.toLowerCase() === dirName);
					if(foundDir) {
						realDir = path.join(parentDir, foundDir);
						files = this.readdir(realDir);
					}
				}
				const found = files?.find(f => f.toLowerCase() === file);
				const real = found && path.join(realDir, found);
				return real && this.hasFile(real) ? real : undefined;
			}
			return undefined;
		} catch(e) {
			fileLog.warn(`Could not resolve '${p}': ${e instanceof Error ? e.message : String(e)}`);
			return undefined;
		}
	}

	/**
	 * Runs the file loaders on `f`. They match the path below the folder `f` shares with the {@link root}, so the folders
	 * holding the project (say, a package checked out below a `test` folder) assign no role.
	 */
	private fileLoadPlugins(f: FlowrFileProvider) {
		let fFinal: FlowrFileProvider = f;
		const root = this.root();
		const shared = root === undefined || f.path() === FlowrFile.INLINE_PATH ? undefined : commonDirectory([root, path.dirname(f.path())]);
		const relative = shared === undefined ? f.path() : relativeTo(shared, f.path());
		for(const loader of this.fileLoaders) {
			if(loader.applies(relative)) {
				fileLog.debug(`Applying file loader ${loader.name} to file ${f.path()}`);
				const res = loader.processor(this.ctx, fFinal);
				if(Array.isArray(res)) {
					fFinal = res[0];
					if(!res[1]) {
						break;
					}
				} else {
					fFinal = res;
					break;
				}
			}
		}
		return fFinal;
	}

	/** Resolve the file at `path`, loading it from disk through the {@link FlowrAnalyzerFilePlugin}s if unknown. */
	public resolveFile(path: string): FlowrFileProvider | undefined {
		const file = this.files.get(RPath.of(path));
		if(file !== undefined && file !== null) {
			return file;
		}
		if(this.ctx.config.project.resolveUnknownPathsOnDisk) {
			fileLog.debug(`File ${path} not found in context, trying to load from disk.`);
			if(isFileOnDisk(path)) {
				const found = this.addFile(new FlowrTextFile(path));
				if(found !== undefined) {
					this.foundOnDisk.add(found);
				}
				return found;
			}
		}
		this.missedFile = true;
		return undefined;
	}

	public resolveRequest(r: RParseRequest): { r: RParseRequestFromText, path?: string } {
		if(r.request === 'text') {
			return { r };
		}

		const file = this.resolveFile(r.content);
		guard(file !== undefined && file !== null, `File ${r.content} not found in context.`);

		const content = file.content();
		return { r: { request: 'text', content: typeof content === 'string' ? content : '' }, path: file.path() };
	}

	/**
	 * Get all requests that have been added to this context.
	 * This is a convenience method that calls {@link FlowrAnalyzerLoadingOrderContext.getLoadingOrder}.
	 */
	public computeLoadingOrder(): readonly RParseRequest[] {
		return this.loadingOrder.getLoadingOrder();
	}

	public documentation(): RdIndex {
		return rdIndexOf(this.getFilesByRole(FileRole.Documentation));
	}

	public datasetObjects(dataset: string): readonly string[] {
		for(const file of this.getFilesByRole(FileRole.Data)) {
			const objects = file instanceof FlowrDataListFile ? file.objectsOf(dataset) : [];
			if(objects.length > 0) {
				return objects;
			}
		}
		return [];
	}

	public sysdataObjects(): readonly SysdataObject[] {
		return this.getFilesByRole(FileRole.Data).flatMap(file => file instanceof FlowrSysdataFile ? file.content() : []);
	}


	public getFilesByRole<Role extends FileRole>(role: Role): RoleBasedFiles[Role] {
		return this.byRole[role];
	}

	public getAllFiles(): FlowrFileProvider[] {
		return [...this.files.values(), ...this.inlineFiles];
	}

	public getFileByPath(path: string): FlowrFileProvider | undefined {
		return this.files.get(RPath.of(path)) ?? this.inlineFiles.find(f => f.path() === path);
	}

	/** the runs a notebook or transcript recorded with their output, `undefined` if the file is not found or records none */
	public recordedRuns(path: string): readonly RecordedRun[] | undefined {
		const file = this.getFileByPath(path);
		return recordsRuns(file) ? file.recorded() : undefined;
	}

	public getFileCount(): number {
		return this.files.size + this.inlineFiles.length;
	}

	public hasRequests(): boolean {
		return this.loadingOrder.getUnorderedRequests().length > 0;
	}
}
