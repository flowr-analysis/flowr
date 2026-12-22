import fs, { type PathLike } from 'fs';
import type { RParseRequest } from '../../r-bridge/retriever';
import { type InvalidationEventHandler, InvalidationEventType } from '../cache/flowr-cache';
import type { Line } from '../../util/range';

/**
 * Just a readable alias for file paths, mostly for documentation purposes.
 * We separate {@link PathLike} types from string paths that are used for project paths.
 */
export type FilePath = string;

/**
 * Some files have a special meaning in R projects, e.g., the `DESCRIPTION` file in R packages.
 * This list may be extended in the future and reflects files that the {@link FlowrAnalyzer} can do something interesting with.
 * If you add an interesting file that is only part of your plugin infrastructure, please use the `other` role.
 */
export enum FileRole {
	/** The `DESCRIPTION` file in R packages, this is the only currently supported special file. */
	Description   = 'description',
	/** The `NAMESPACE` file in R packages, currently not specially supported. */
	Namespace     = 'namespace',
	/** The `NEWS` file in R packages */
	News          = 'news',
	/** Vignette files, e.g., R Markdown files in the `vignettes/` folder */
	Vignette      = 'vignette',
	/** Test source files, e.g., files in the `tests/` folder */
	Test          = 'test',
	/**
	 * Files below an `inst/` folder, which R installs verbatim into the package root (resources/scripts, e.g., `inst/REFERENCES.R`, `inst/CITATION`, `inst/extdata/...`).
	 * These are not part of the package namespace source, so tooling may want to treat them separately.
	 */
	Install       = 'install',
	/**
	 * Data files: a `data/datalist`, a package's system data (`R/sysdata.rda`, or the `R/sysdata.rdx` of an
	 * installed package), and any other data file, which has no special support.
	 */
	Data          = 'data',
	/** Manual pages (`man/*.Rd`) and an installed package's `help/AnIndex`, i.e. what documents a name. */
	Documentation = 'documentation',
	/** Signals separate license files, but please note, that DESCRIPTION files may contain license info too */
	License       = 'license',
	/** Files describing a project's virtual/pinned package environment, e.g., `renv.lock`, `rv.lock`, `uvr.lock` or rig's `rproj.lock`. */
	VirtualEnv    = 'virtual-env',
	/** A project manifest that is no `DESCRIPTION`, e.g. the `rproject.toml` of an rv project, the `uvr.toml` of a uvr project or the `rproj.toml` of a rig project. */
	Manifest      = 'manifest',
	/**
	 * R sources evaluated at startup, before any project code (`.Rprofile`, `Rprofile.site`).
	 * These commonly bootstrap a package manager, e.g. by sourcing `packrat/init.R` or `renv/activate.R`.
	 */
	Startup       = 'startup',
	/**
	 * Environment-variable definitions read at startup (`.Renviron`, `Renviron.site`). These are `KEY=value`
	 * files, not R source, so they are labeled but not parsed as R.
	 */
	Environment   = 'environment',
	/**
	 * Catch-all for any file that provides usable R source code to incorporate into the analysis.
	 * Please note, that the loading order/inclusion and even potential relevance of these source files
	 * is determined by the loading order plugins (cf. {@link PluginType.LoadingOrder})
	 * in the {@link FlowrAnalyzerLoadingOrderContext}.
	 */
	Source        = 'source',
	/** Other special files that are not specifically supported by flowR but may be interesting for some analyses. */
	Other         = 'other'
}

export type StringableContent = { toString(): string };

/**
 * This is the basic interface for all files known to the FlowrAnalyzer.
 * You can implement this interface to provide custom file loading mechanisms.
 * Mostly, we will be interested in text files (or decorations thereof).
 * If you want to load other file types, you either have to transform them into a presentation supported by flowR
 * or add your own file loader plugin (similar to the {@link FlowrAnalyzerDescriptionFilePlugin}).
 *
 * See {@link FlowrFile} for a basic single-cache implementation and {@link FlowrTextFile} for a text-file specific implementation.
 * If you want to pass in inline text files, see {@link FlowrInlineTextFile}.
 * @typeParam Content - The type of the content returned by the `content()` method.
 */
export interface FlowrFileProvider<Content extends { toString(): string } = { toString(): string }> {
	/**
	 * The role(s) of this file, if any, in general your file should _not_ decide for itself what role it has in the project context,
	 * this is for the loaders plugins to decide (cf. {@link PluginType}) as they can, e.g., respect ignore files, updated mappings, etc.
	 * However, they will 1) set this role as soon as they decide on it (using {@link assignRole}) and 2) try to respect an already assigned role (however, user configurations may override this).
	 */
	roles?: readonly FileRole[];

	/**
	 * The path to the file, this is used for identification and logging purposes.
	 * If the file does not exist on disk, this can be a virtual path (e.g. for inline files).
	 * Even though this is a getter, please make sure that the operation is cheap and deterministic (some decorators may overwrite the path, e.g., because they support other protocols).
	 */
	path(): string;

	/**
	 * The content of the file, this may be cached by the implementation and does not have to be expensive.
	 * You can used stream based implementations but right now there is no external, project-wide expressions of life cycles for files.
	 * So make sure your implementation closes the resource as soon as possible.
	 */
	content(): Content;
	/** The text the {@link content} was parsed from, for files whose content is not their text (e.g. a DESCRIPTION or an R Markdown document). */
	rawText?(): string;
	/** Whether what runs the file goes on with the next expression if the one starting on the given line of the {@link content} raises an error, as knitr does for a chunk with `error=TRUE`. */
	continuesAfterErrorAt?(line: Line): boolean;

	/**
	 * Assign a role to this file, this should be done by the loader plugins (cf. {@link PluginType}).
	 * **Do not call this method yourself unless you are a file-loader plugin and/or really know what you are doing, this may break plugin assumptions!**
	 */
	assignRole(role: FileRole): void;

	/** Set the appropriate callback to trigger updates in case of an 'invalidate' */
	addOnInvalidate(callback: InvalidationEventHandler<Content>): void;

	/** Remove a previously added callback */
	removeOnInvalidate(callback: InvalidationEventHandler<Content>): void;

	/** Reload the file content because something has changed. */
	invalidate(): void;

	/** Whether the loaded content holds that of other files, which changed since. */
	isOutdated?(): boolean;
}

/**
 * A basic implementation of the {@link FlowrFileProvider} interface that caches the content after the first load (i.e., updates on disk are ignored).
 *
 * See {@link FlowrTextFile} for a text-file specific implementation and {@link FlowrInlineTextFile} for inline text files.
 */
export abstract class FlowrFile<Content extends StringableContent = StringableContent> implements FlowrFileProvider<Content> {
	private contentCache: Content | undefined;
	protected filePath:   PathLike;
	private _roles?:      FileRole[];
	private onInvalidate: InvalidationEventHandler<Content>[] = [];
	/** the file this one gets its content from, see {@link readFrom} */
	private source?:      FlowrFileProvider;
	public static readonly INLINE_PATH = '@inline';

	public constructor(filePath: PathLike, roles?: readonly FileRole[]) {
		this.filePath = filePath;
		this._roles     = roles ? Array.from(roles) : undefined;
	}

	public get roles(): readonly FileRole[] | undefined {
		return this._roles;
	}

	public path(): string {
		return this.filePath.toString();
	}

	public content(): Content {
		if(this.contentCache === undefined) {
			this.contentCache = this.loadContent();
		}
		return this.contentCache;
	}

	/**
	 * Allows to overwrite the content cache.
	 * @protected
	 */
	protected setContent(content: Content): void {
		this.contentCache = content;
	}

	protected abstract loadContent(): Content;

	public assignRole(role: FileRole): void {
		if(this._roles === undefined) {
			this._roles = [role];
		} else if(this._roles.includes(role)) {
			// already assigned
			return;
		} else {
			this._roles.push(role);
		}
	}

	/**
	 * Creates a {@link FlowrFile} from a given {@link RParseRequest}.
	 * @see {@link FlowrTextFile}
	 * @see {@link FlowrInlineTextFile}
	 */
	public static fromRequest(request: RParseRequest): FlowrFile<string> {
		if(request.request === 'file') {
			return new FlowrTextFile(request.content);
		} else {
			return new FlowrInlineTextFile(FlowrFile.INLINE_PATH, request.content);
		}
	}

	public addOnInvalidate(callback: InvalidationEventHandler<Content>): void {
		this.onInvalidate.push(callback);
	}

	public removeOnInvalidate(callback: InvalidationEventHandler<Content>): void {
		this.onInvalidate = this.onInvalidate.filter(cb => cb !== callback);
	}

	/** Reload this file together with `source`, whichever of the two is invalidated. */
	protected readFrom(source: FlowrFileProvider): void {
		this.source = source;
		source.addOnInvalidate(() => this.reload());
	}

	public invalidate(): void {
		if(this.source) {
			this.source.invalidate();
		} else {
			this.reload();
		}
	}

	/** Drop everything loaded from the file. */
	protected unload(): void {
		this.contentCache = undefined;
	}

	private reload(): void {
		const oldContent = this.contentCache;
		this.unload();
		for(const invalidator of this.onInvalidate) {
			invalidator({ type: InvalidationEventType.SingleFileInvalidate, oldContent, filePath: this.path()  });
		}
	}
}

/** A basic implementation of the {@link FlowrFileProvider} interface for text files that caches the content after the first load (i.e., updates on disk are ignored). */
export class FlowrTextFile extends FlowrFile<string> {
	protected loadContent(): string {
		return fs.readFileSync(this.filePath, 'utf8');
	}
}

/**
 * A basic implementation of the {@link FlowrFileProvider} interface for (constant) inline text files.
 * This is also useful for "special" files like the `DESCRIPTION` file in R packages that you want to pass in directly.
 * These will be handled by the {@link FlowrAnalyzerDescriptionFilePlugin} (e.g., by using the {@link FlowrDescriptionFile#from} method decorator).
 */
export class FlowrInlineTextFile extends FlowrFile<string> {
	private contentStr: string;

	constructor(path: PathLike, content: string, roles?: readonly FileRole[]) {
		super(path, roles);
		this.contentStr = content;
	}

	public copy(): FlowrInlineTextFile {
		return new FlowrInlineTextFile(this.path(), this.contentStr, this.roles);
	}

	protected loadContent(): string {
		return this.contentStr;
	}

	/**
	 * Update the content of this inline file and invalidate the cache to trigger updates in the analysis.
	 * @see {@link FlowrFile#invalidate}
	 */
	public updateInlineContent(newContent: string): void {
		this.contentStr = newContent;
		this.invalidate();
	}
}

/**
 * A {@link FlowrFile} that decorates another file to expose its raw content as something parsed.
 * Prefer the static {@link FlowrWrappedFile.from|from}, which avoids re-wrapping and handles roles.
 */
export abstract class FlowrWrappedFile<Content extends StringableContent = StringableContent> extends FlowrFile<Content> {
	public constructor(protected readonly wrapped: FlowrFileProvider) {
		super(wrapped.path(), wrapped.roles);
		this.readFrom(wrapped);
	}

	/** The text the content was parsed from, e.g. to locate what the parsed content holds in the file. */
	public rawText(): string {
		return this.wrapped.content().toString();
	}

	/** Lifts a file to the class this is called on, reusing it if already one and assigning `role`. */
	public static from<T>(this: new(file: FlowrFileProvider) => T, file: FlowrFileProvider, role?: FileRole): T {
		if(role) {
			file.assignRole(role);
		}
		return file instanceof this ? file : new this(file);
	}
}
