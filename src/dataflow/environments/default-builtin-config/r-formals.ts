import type { BuiltInDefinition, BuiltInDefinitions } from '../built-in-config';
import { Identifier, PkgName, type BrandedIdentifier, type BrandedNamespace } from '../identifier';
import { isBaseRPackage } from '../../../util/r-base-packages';
import { ArgProp, type ArgProps, type FnSig } from '../built-in-props';
import { RFormals } from '../../../data/r-formals.generated';
import { RDispatching, RForced } from '../../../data/r-forced.generated';
import { DefaultMap } from '../../../util/collections/defaultmap';
import { Record } from '../../../util/record';

/** The formals R renamed or flowR names differently, as `package::name -> stated formal -> formal of R`, so the roles stated for it stay on it. */
const Renamed: Readonly<Record<string, Readonly<Record<string, string>>>> = {
	'base::serverSocket':          { host: 'port' },
	'base::transform':             { x: '_data' },
	'grDevices::col2rgb':          { x: 'col' },
	'grDevices::adjustcolor':      { x: 'col' },
	'grDevices::colorRampPalette': { x: 'colors' },
	'grDevices::colorRamp':        { x: 'colors' },
	'curl::nslookup':              { url: 'host' },
	'data.table::setalloccol':     { x: 'DT' },
	'DBI::dbCreateTable':          { value: 'fields' },
	'RSQLite::dbCreateTable':      { value: 'fields' },
	'foreign::read.ssd':           { file: 'libname' },
	'foreign::write.foreign':      { file: 'datafile' },
	'googledrive::drive_get':      { file: 'path' },
	'haven::read_sas':             { file: 'data_file' },
	'haven::write_dta':            { file: 'path' },
	'haven::write_sas':            { file: 'path' },
	'haven::write_sav':            { file: 'path' },
	'haven::write_xpt':            { file: 'path' },
	'shiny::runGist':              { url: 'gist' },
	'yaml::yaml.load_file':        { file: 'input' }
};

/** Functions handing their `...` on to another of the package, whose formals they do not declare themselves take its place (`write.csv(x, file)` matches those of `write.table`). */
export const ForwardedTo: Readonly<Record<string, string>> = {
	'data.table::setindex': 'setkey',
	'knitr::knit_child':    'knit',
	'knitr::purl':          'knit',
	'utils::write.csv':     'write.table',
	'utils::write.csv2':    'write.table'
};

/** Whether the name is a plain function name, as the operators and syntax of the language state what they are for themselves. */
const Named = /^[A-Za-z.]/;

/** The formals R declares for `pkg::name`, if the package was installed when {@link RFormals} was generated and exports a function of that name. */
function declaredFormals(pkg: string, name: string): readonly BrandedIdentifier[] | undefined {
	const formals = Record.get(Record.get(RFormals(), pkg), name);
	return formals === undefined ? undefined : formals === '' ? [] : formals.split(',');
}

/** The formals the arguments of `pkg::name` are matched against: those R declares, the {@link ForwardedTo} ones in place of its `...`. */
export function formalsOfR(pkg: string, name: string): readonly BrandedIdentifier[] | undefined {
	const own = declaredFormals(pkg, name);
	const to = ForwardedTo[`${pkg}::${name}`];
	const target = to === undefined ? undefined : declaredFormals(pkg, to);
	return own === undefined || target === undefined ? own : own.flatMap(formal => formal === '...' ? target.filter(t => t === '...' || !own.includes(t)) : [formal]);
}

/**
 * The signature naming exactly the formals R declares. A formal keeps what `stated` says of it, one it did not name takes
 * what its `...` claimed for every such argument (the first alias aside), and without either claims nothing.
 */
function withFormalsOf(pkg: string, name: string, formals: readonly BrandedIdentifier[], stated: FnSig | undefined): FnSig {
	const renamed = Renamed[`${pkg}::${name}`] ?? {};
	const roles = new Map<BrandedIdentifier, ArgProps>(stated?.map(([formal, props]) => [Record.get(renamed, formal) ?? String(formal), props] as const));
	const rest = roles.get('...') ?? 0;
	return formals.map((formal, at) => [formal, roles.get(formal) ?? (at === 0 ? rest : rest & ~ArgProp.Alias)]);
}

/** Stands in {@link ForcedFormals.formals} for what the `...` takes without a name, as a name may be that of a formal of the function the `...` is handed on to. */
export const UnnamedDots: BrandedIdentifier = '..';

/** Stands in {@link ForcedFormals.formals} for the first argument of a call when the `...` takes it, what a generic like `seq` dispatches on. */
export const FirstOfDots: BrandedIdentifier = '..1';

/** What R evaluates of the arguments of a function, see {@link forcedFormalsOf}. */
export interface ForcedFormals {
	/** the formals every call that returns evaluates if they are given */
	readonly formals:    ReadonlySet<BrandedIdentifier>
	/** whether the rest is up to a method, which may ignore it */
	readonly dispatches: boolean
}

const knownForced = new DefaultMap<string, ForcedFormals | undefined>(key => {
	const { pkg, name } = JSON.parse(key) as { pkg: string, name: string };
	const formals = Record.get(Record.get(RForced(), pkg), name);
	return formals === undefined ? undefined : { formals: new Set(formals.split(',')), dispatches: Record.get(RDispatching(), pkg)?.includes(name) ?? false };
});

/** What the code of `pkg::name` in R evaluates of its arguments, `undefined` if {@link RForced} does not tell. */
export function forcedFormalsOf(pkg: BrandedNamespace, name: BrandedIdentifier): ForcedFormals | undefined {
	return knownForced.get(JSON.stringify({ pkg, name }));
}

/**
 * Whether R's code refutes that every call of `pkg::name` evaluates the `formal`, which a signature stated for several functions or every kind of object may claim.
 * Only of the packages of R itself, whose code is the same for everyone.
 */
export function mayStayUnevaluated(pkg: BrandedNamespace, name: BrandedIdentifier, formal: BrandedIdentifier): boolean {
	const inR = isBaseRPackage(pkg) ? forcedFormalsOf(pkg, name) : undefined;
	return inR !== undefined && !inR.formals.has(formal) && !(formal === '...' && inR.formals.has(UnnamedDots));
}

/** The functions of R a definition names: a replacement is the function `name<-` (`name<<-` calls the same one). */
export function functionsOfR(def: BuiltInDefinition): Identifier[] {
	switch(def.type) {
		case 'function':
			return def.names;
		case 'replacement':
			return def.names.map(id => Identifier.make(`${Identifier.getName(id)}<-`, Identifier.getNamespace(id)));
		default:
			return [];
	}
}

/** The formals {@link markFormals} gives the function, `undefined` where R's are unknown and the stated ones stay. */
function markedFormalsOf(id: Identifier): readonly BrandedIdentifier[] | undefined {
	const name = String(Identifier.getName(id));
	return Named.test(name) ? formalsOfR(String(Identifier.getNamespace(id) ?? PkgName.Base), name) : undefined;
}

/**
 * The definitions with the formals R declares, the roles stated before kept by name: a stated `sig` only contributes what each formal is used for.
 * A definition naming several functions with different formals is split by them, one whose formals R does not tell keeps what it states.
 */
export function markFormals(definitions: BuiltInDefinitions): BuiltInDefinitions {
	return definitions.flatMap((def): BuiltInDefinitions => {
		if(def.type !== 'function' && def.type !== 'replacement') {
			return [def];
		}
		/* a replacement call names its value `value`, as R does, so it binds by R's formals of `name<-` */
		const ofR = new Map((def.names as readonly Identifier[]).map((id, at) => [id, functionsOfR(def)[at]] as const));
		const groups = new Map<string | undefined, Identifier[]>();
		for(const id of def.names as readonly Identifier[]) {
			const key = markedFormalsOf(ofR.get(id) ?? id)?.join(',');
			groups.set(key, [...groups.get(key) ?? [], id]);
		}
		if(groups.size === 1 && groups.has(undefined)) {
			return [def];
		}
		return [...groups].map(([key, names]) => {
			if(key === undefined) {
				return { ...def, names };
			}
			const first = ofR.get(names[0]) ?? names[0];
			const sig = withFormalsOf(String(Identifier.getNamespace(first) ?? PkgName.Base), String(Identifier.getName(first)), key === '' ? [] : key.split(','), def.config?.sig);
			return { ...def, names, config: { ...def.config, sig } } as BuiltInDefinition;
		});
	});
}
