import { RString } from '../../../../r-bridge/lang-4.x/ast/model/nodes/r-string';
import { type FlowrFileProvider, type FileRole, FlowrWrappedFile, FlowrTextFile } from '../../../context/flowr-file';
import { type RAuthorInfo, AuthorRole, parseTextualAuthorString, parseRAuthorString } from '../../../../util/r-author';
import { splitAtEscapeSensitive, splitOnNestingSensitive } from '../../../../util/text/args';
import type { DeepReadonly } from 'ts-essentials';
import { type RLicenseElementInfo, parseRLicense } from '../../../../util/r-license';
import { Package, type PackageType } from '../../package-version-plugins/package';
import type { SemVer } from 'semver';
import { RVersion } from '../../../../util/r-version';

export type DCF = Map<string, string[]>;

/**
 * This decorates a text file and provides access to its content as a DCF (Debian Control File)-like structure.
 * Please use the static {@link FlowrDescriptionFile.from} method to create instances of this class.
 * To access description specific fields, use the provided methods like {@link license}, {@link authors}, {@link suggests}, and {@link collate}.
 * These methods parse and return the relevant information in structured formats.
 * To access raw fields, use the {@link content} method inherited from {@link FlowrFile}.
 */
export class FlowrDescriptionFile extends FlowrWrappedFile<DeepReadonly<DCF>> {
	/** @see {@link parseDCF} for details on the parsing logic. */
	protected loadContent(): DCF {
		return parseDCF(this.wrapped);
	}

	/** Creates a FlowrDescriptionFile from already-parsed DCF content, without re-parsing. */
	public static fromDCF(dcf: DCF, path: string, roles?: FileRole[]): FlowrDescriptionFile {
		const file = new FlowrDescriptionFile(new FlowrTextFile(path, roles));
		file.setContent(dcf);
		return file;
	}

	/** Returns the parsed license information from the 'License' field in the DESCRIPTION file. */
	public license(): RLicenseElementInfo[] | undefined {
		const licenses = this.content().get('License');
		if(!licenses) {
			return undefined;
		}
		return parseRLicenseField(...licenses);
	}

	/** Returns the parsed version from the 'Version' field in the DESCRIPTION file. */
	public version(): SemVer & { str: string } | undefined {
		const v = this.content().get('Version');
		if(!v || v.length === 0) {
			return undefined;
		}
		const verStr = v[0].trim();
		return RVersion.parse(verStr);
	}

	/** Returns the parsed authors from the `Authors@R` field in the DESCRIPTION file. */
	public authors(): RAuthorInfo[] | undefined {
		let authors = this.content().get('Authors@R');
		if(authors) {
			return authors.flatMap(parseRAuthorString);
		}
		authors = this.content().get('Author');
		const parsedAuthors: RAuthorInfo[] = authors?.flatMap(a => splitOnNestingSensitive(a, ',', { '<': '>', '[': ']', '(': ')' })).flatMap(a => parseTextualAuthorString(a, [AuthorRole.Author])) ?? [];
		return parsedAuthors.concat(
			this.content().get('Maintainer')?.flatMap(m => parseTextualAuthorString(m, [AuthorRole.Creator])) ?? []
		);
	}

	/** Returns the parsed suggested packages from the 'Suggests' field in the DESCRIPTION file. */
	public suggests(): Package[] | undefined {
		const suggests = this.content().get('Suggests');
		return suggests ? parsePackagesWithVersions(suggests, 'package') : undefined;
	}

	/** Returns the parsed enhanced packages from the 'Enhances' field in the DESCRIPTION file. */
	public enhances(): Package[] | undefined {
		const enhances = this.content().get('Enhances');
		return enhances ? parsePackagesWithVersions(enhances, 'package') : undefined;
	}

	/** Returns the 'Collate' field from the DESCRIPTION file. */
	public collate(): readonly string[] | undefined {
		const c = this.content().get('Collate');
		// we join newlines, and then split quote sensitive:
		return c ? splitAtEscapeSensitive(c.join(' '), true, ' ').map(s => RString.unquote(s).trim()).filter(s => s.length > 0) : undefined;
	}

	/** Returns the parsed dependencies from the 'Depends' field in the DESCRIPTION file. */
	public depends(): readonly Package[] | undefined {
		const deps = this.content().get('Depends');
		return deps ? parsePackagesWithVersions(deps, 'r') : undefined;
	}

	/**
	 * Returns the parsed linking dependencies from the 'LinkingTo' field in the DESCRIPTION file.
	 * This field is used for packages that need to link to C/C++ code and is treated similarly to 'Imports'.
	 */
	public linkingTo(): readonly Package[] | undefined {
		const lt = this.content().get('LinkingTo');
		return lt ? parsePackagesWithVersions(lt, 'package') : undefined;
	}

	/** Returns the parsed imports from the 'Imports' field in the DESCRIPTION file. */
	public imports(): readonly Package[] | undefined {
		const imps = this.content().get('Imports');
		return imps ? parsePackagesWithVersions(imps, 'package') : undefined;
	}

	/** Returns the package name from the 'Package' field in the DESCRIPTION file. */
	public packageName(): string | undefined {
		const names = this.content().get('Package');
		return names && names.length > 0 ? names[0] : names?.join(' ');
	}

	/** Returns the package title from the 'Title' field in the DESCRIPTION file. */
	public packageTitle(): string | undefined {
		const titles = this.content().get('Title');
		return titles && titles.length > 0 ? titles[0] : titles?.join(' ');
	}

	/** Returns the (lower-cased) 'Type' field of the DESCRIPTION file, e.g. `package`, `shiny`, or `compendium`. */
	public type(): string | undefined {
		const types = this.content().get('Type');
		return types && types.length > 0 ? types[0].trim().toLowerCase() : undefined;
	}
}

/**
 * Parses the 'License' field from an R DESCRIPTION file into SPDX license expressions.
 * @param licenseField - The 'License' field from the DESCRIPTION file as an array of strings.
 * @returns            An array of SPDX license information objects if parsing was successful.
 */
export function parseRLicenseField(...licenseField: string[]): RLicenseElementInfo[] {
	return licenseField.map(parseRLicense);
}

/** fields holding prose, in which a comma separates nothing */
const FreeTextFields: ReadonlySet<string> = new Set(['Title', 'Description', 'Author']);

function emplaceDCF(key: string, val: string, result: Map<string, string[]>) {
	let values: string[];
	if(key.includes('@')) {
		values = [val.trim()];
	} else if(FreeTextFields.has(key)) {
		values = val.trim() === '' ? [] : [val.trim().replace(/\s+/g, ' ')];
	} else {
		values = val ? cleanValues(val) : [];
	}
	result.set(key, values);
}

const dcfIndentRegex = /^\s/;
const dcfFieldRegex = /^([^\s:][^:]*):(.*)$/;
/** the lines that separate two records: empty, or the `.`-only line the format also allows */
const DcfRecordBreaks: ReadonlySet<string> = new Set(['', '.']);

/** A field of a text in the 'Debian Control Format', with the first and last line it spans (from 1). */
export interface DCFField {
	readonly name:  string;
	readonly start: number;
	value:          string;
	end:            number;
}

/**
 * The fields of a text in the 'Debian Control Format', `undefined` wherever a blank (or `.`-only) line separates two records,
 * which is what makes a repository `PACKAGES` index differ from a `DESCRIPTION`.
 * @param content      - The raw text to parse
 * @param singleRecord - Ignore the separators (what a `DESCRIPTION` wants)
 */
export function* dcfFields(content: string, singleRecord: boolean): Generator<DCFField | undefined> {
	let field: DCFField | undefined;
	/* a leading byte order mark counts as whitespace, which would make the first field a continuation line */
	for(const [i, line] of (content.charCodeAt(0) === 0xFEFF ? content.slice(1) : content).split(/\r?\n/).entries()) {
		const separates = !singleRecord && DcfRecordBreaks.has(line.trim());
		const [, name, value] = dcfFieldRegex.exec(line) ?? [];
		if(field !== undefined && (separates || name !== undefined)) {
			yield field;
			field = undefined;
		}
		if(separates) {
			yield undefined;
		} else if(name !== undefined) {
			field = { name: name.trim(), value: value.trim(), start: i + 1, end: i + 1 };
		} else if(field !== undefined && dcfIndentRegex.test(line) && line.trim() !== '') {
			field.value = `${field.value}\n${line.trim()}`.trim();
			field.end = i + 1;
		}
	}
	if(field !== undefined) {
		yield field;
	}
}

function walkDCF(content: string, singleRecord: boolean): DCF[] {
	const records: DCF[] = [new Map<string, string[]>()];
	for(const field of dcfFields(content, singleRecord)) {
		if(field !== undefined) {
			emplaceDCF(field.name, field.value, records[records.length - 1]);
		} else if(records[records.length - 1].size > 0) {
			records.push(new Map<string, string[]>());
		}
	}
	return records;
}

/**
 * Parses the given file in the 'Debian Control Format' as a single record, the shape of a `DESCRIPTION`:
 * blank lines do not separate, and a key given more than once keeps its last value.
 * @param file - The file (or raw text) to parse
 * @see {@link parseDCFRecords} - for control files that hold many records
 */
export function parseDCF(file: FlowrFileProvider | string): DCF {
	return walkDCF(typeof file === 'string' ? file : file.content().toString(), true)[0];
}

/**
 * Parses a control file that holds **many** records in the 'Debian Control Format', e.g. a repository
 * `PACKAGES` index or a `packrat.lock`, where each record describes one package and must not be merged
 * with its neighbors.
 * @param file - The file (or raw text) to parse
 * @see {@link parseDCF} - for the single-record shape of a `DESCRIPTION`
 */
export function parseDCFRecords(file: FlowrFileProvider | string): DCF[] {
	return walkDCF(typeof file === 'string' ? file : file.content().toString(), false)
		.filter(r => r.size > 0);
}

const splitRegex = /[\n\r]+/g;
function cleanValues(values: string): string[] {
	return values.split(splitRegex).flatMap(l => splitAtEscapeSensitive(l, false, ','))
		.map(s => s.trim())
		.filter(s => s.length > 0);
}

const VersionRegex = /([a-zA-Z0-9.]+)(?:\s*\(([><=~!]+)\s*([^)]+)\))?\s*/;

/**
 * Parses package strings with optional version constraints into Package objects.
 * @param packageStrings - The package strings to parse
 * @param type           - The type of the packages (e.g., 'r' or 'package')
 */
export function parsePackagesWithVersions(packageStrings: readonly string[], type?: PackageType): Package[] {
	let str = packageStrings.join(' ');
	let match: RegExpExecArray | null;
	const packages: Package[] = [];
	// match until exhaustion
	while((match = VersionRegex.exec(str)) !== null) {
		const [, name, operator, version] = match;

		const range = Package.parsePkgVersionRange(operator, version);
		packages.push(new Package({ name: name, type: type, versionConstraints: range ? [range] : undefined }));
		str = str.slice(match.index + match[0].length);
	}
	return packages;
}