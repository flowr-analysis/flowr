// Writes `src/data/r-forced.generated.ts`: which formals of the functions flowR defines R evaluates whenever a call returns, as `package -> name -> formals`
import path from 'path';
import { execFileSync } from 'child_process';
import { WrittenBuiltinDefinitions } from '../src/dataflow/environments/default-builtin-config';
import { functionsOfR } from '../src/dataflow/environments/default-builtin-config/r-formals';
import { Identifier, PkgName } from '../src/dataflow/environments/identifier';
import { writePacked } from './pack-generated';

const wanted = new Set(WrittenBuiltinDefinitions.flatMap(def => functionsOfR(def)).map(id => `${String(Identifier.getNamespace(id) ?? PkgName.Base)}\t${String(Identifier.getName(id))}`));
const output = execFileSync('Rscript', [path.join(__dirname, 'gen-r-forced.R')], { input: [...wanted].sort().join('\n') + '\n', encoding: 'utf8', maxBuffer: 1 << 26 });
const forced: Record<string, Record<string, string>> = {};
const dispatching: Record<string, string[]> = {};
const versions: Record<string, string> = { R: execFileSync('Rscript', ['-e', 'cat(as.character(getRversion()))'], { encoding: 'utf8' }) };
for(const line of output.split('\n').filter(Boolean)) {
	const [pkg, name, formals, dispatches] = line.split('\t');
	if(pkg === '@') {
		versions[name] = formals;
		continue;
	}
	(forced[pkg] ??= {})[name] = formals;
	if(dispatches === 'TRUE') {
		(dispatching[pkg] ??= []).push(name);
	}
}
const byKey = <T>(o: Record<string, T>): Record<string, T> => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)));
writePacked(path.join(__dirname, '..', 'src', 'data', 'r-forced.generated.ts'), 'scripts/gen-r-forced.ts', [], [
	{ name: 'RForcedVersions', doc: 'The versions of R and of the packages {@link RForced} is read from.', type: 'Readonly<Record<string, string>>', value: byKey(versions) },
	{ name: 'RForced', doc: 'The formals every call of a function that returns evaluates if they are given, as `package -> name -> comma separated formals` (empty for none), for the functions flowR defines.', type: 'Readonly<Record<string, Readonly<Record<string, string>>>>', value: Object.fromEntries(Object.entries(byKey(forced)).map(([pkg, names]) => [pkg, byKey(names)])) },
	{ name: 'RDispatching', doc: 'The functions of {@link RForced} that hand their arguments on to a method, which may ignore them, as `package -> names`.', type: 'Readonly<Record<string, readonly string[]>>', value: byKey(dispatching) }
]);
