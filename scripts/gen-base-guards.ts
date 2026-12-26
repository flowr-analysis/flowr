// Regenerates `src/data/r-base-guards.generated.ts`: what the base packages' closures ask of their arguments (via `inspect-fn-guards`); `--json <path>` also dumps the guards
import { FunctionReport } from '../src/queries/catalog/inspect-function-query/inspect-function-query-format';
import { execFileSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { FlowrAnalyzerBuilder } from '../src/project/flowr-analyzer-builder';
import { requestFromInput } from '../src/r-bridge/retriever';
import { RBinaryOp } from '../src/r-bridge/lang-4.x/ast/model/nodes/r-binary-op';
import { NodeId } from '../src/r-bridge/lang-4.x/ast/model/processing/node-id';
import { storedGuardsOf, type StatedGuards } from '../src/dataflow/fn/guards/built-in-guards';
import { statedGuardsOf } from '../src/dataflow/fn/guards/stated-guards';
import { DefaultBuiltinConfig } from '../src/dataflow/environments/default-builtin-config';
import { builtInNames } from '../src/dataflow/environments/query-fn-props';
import { Identifier } from '../src/dataflow/environments/identifier';
import { ImplicitClasses } from '../src/dataflow/fn/guards/guard-knowledge';
import { writePacked } from './pack-generated';

const Target = path.join('src', 'data', 'r-base-guards.generated.ts');

interface Closure {
	readonly pkg:         string
	readonly name:        string
	readonly exported:    boolean
	readonly code:        string
	readonly methodOf?:   { readonly generic: string, readonly class: string }
	readonly dispatches?: string
}

const quoted = (name: string): string => '`' + name + '`';
const definition = ({ name, code }: Closure): string => `${quoted(name)} <- ${code}\n`;

function readClosures(file: string, pkg: string): Closure[] {
	return fs.readFileSync(file, 'utf8').split('\n').filter(l => l !== '').map(line => {
		const [name, exported, code, generic, cls, dispatches] = line.split('\t');
		return {
			pkg, name, exported: exported === 'TRUE', code: code.replace(/\\(.)/g, (_, c: string) => c === 'n' ? '\n' : c),
			...(generic === '' ? {} : { methodOf: { generic, class: cls } }),
			...(dispatches === '' ? {} : { dispatches })
		};
	});
}

async function guardsIn(closures: readonly Closure[], names: ReadonlySet<string>, into: Record<string, StatedGuards>): Promise<void> {
	const analyzer = await new FlowrAnalyzerBuilder().setEngine('tree-sitter').build();
	analyzer.addRequest(requestFromInput(closures.map(definition).join('\n')));
	const owners = new Map(closures.map(c => [c.name, c.pkg]));
	const { idMap } = await analyzer.normalize();
	const { guards = {} } = await analyzer.query({ type: 'inspect-function', report: [FunctionReport.Guards] });
	for(const [id, guard] of Object.entries(guards)) {
		const parentId = idMap.get(NodeId.normalize(id))?.info.parent;
		const parent = parentId === undefined ? undefined : idMap.get(parentId);
		const name = parent !== undefined && RBinaryOp.is(parent) ? parent.lhs.lexeme?.replaceAll('`', '') : undefined;
		const stated = statedGuardsOf(guard, idMap, n => owners.get(n)) ?? (guard.required.length > 0 ? { requires: '', required: guard.required } : undefined);
		if(name !== undefined && names.has(name) && stated !== undefined) {
			into[name] = stated;
		}
	}
}

// what flowR models itself keeps its built-in meaning over R's closure (`stop`, `match.arg`)
const Modeled: ReadonlySet<string> = new Set(DefaultBuiltinConfig.flatMap(d => d.type === 'constant' ? [] : builtInNames(d).map(Identifier.getName)));

/** the closures `from` calls transitively that flowR does not model itself */
function calledClosures(this: void, from: readonly Closure[], available: ReadonlyMap<string, Closure>): Closure[] {
	const found = new Map<string, Closure>();
	const queue = [...from];
	for(let next = queue.pop(); next !== undefined; next = queue.pop()) {
		for(const [, name] of next.code.matchAll(/([A-Za-z.][A-Za-z0-9._]*)\s*\(/g)) {
			const callee = available.get(name);
			if(callee !== undefined && !Modeled.has(name) && !found.has(name) && !from.includes(callee)) {
				found.set(name, callee);
				queue.push(callee);
			}
		}
	}
	return [...found.values()];
}

async function guardsOfPackage(pkg: string, closures: readonly Closure[], others: ReadonlyMap<string, Closure>): Promise<Record<string, StatedGuards>> {
	const guards: Record<string, StatedGuards> = {};
	const exported = closures.filter(c => c.exported);
	const own = new Map(closures.map(c => [c.name, c]));
	const available = new Map([...others, ...own]);
	/* one small program per closure, as a whole package makes the interprocedural part grow too fast */
	for(const closure of exported) {
		/* only the methods a value without a class attribute runs */
		const methods = closure.dispatches === undefined ? [] : (methodsOf.get(closure.name) ?? []).filter(m => m.methodOf?.class === 'default' || ImplicitClasses.includes(m.methodOf?.class ?? ''));
		const helpers = calledClosures([closure, ...methods], available);
		await guardsIn([closure, ...methods, ...helpers], new Set([closure.name]), guards);
	}
	return Object.fromEntries(Object.entries(guards).map(([name, stated]) => [name, { ...stated, ...relationOf(own.get(name)) }]));
}

const methodsOf = new Map<string, Closure[]>();

function relationOf(this: void, closure: Closure | undefined): Pick<StatedGuards, 'methodOf' | 'methods' | 'dispatches'> {
	if(closure === undefined) {
		return {};
	}
	const generic = closure.methodOf === undefined ? undefined : genericsByName.get(closure.methodOf.generic);
	const methods = closure.dispatches === undefined ? [] : (methodsOf.get(closure.name) ?? []).map(m => `${m.pkg}::${m.name}`).sort();
	return {
		...(closure.methodOf === undefined ? {} : { methodOf: { generic: generic === undefined ? closure.methodOf.generic : `${generic.pkg}::${generic.name}`, class: closure.methodOf.class } }),
		...(closure.dispatches === undefined ? {} : { dispatches: closure.dispatches, ...(methods.length > 0 ? { methods } : {}) })
	};
}

const genericsByName = new Map<string, Closure>();

async function main(): Promise<void> {
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'flowr-base-guards-'));
	execFileSync('Rscript', [path.join('scripts', 'gen-base-guards.R'), dir], { stdio: 'inherit' });
	const version = fs.readFileSync(path.join(dir, 'R-version'), 'utf8').trim();
	const all: Record<string, Record<string, StatedGuards>> = {};
	const packages = fs.readdirSync(dir).filter(f => f.endsWith('.closures.tsv')).sort().map(file => file.slice(0, -'.closures.tsv'.length)).map(pkg => [pkg, readClosures(path.join(dir, `${pkg}.closures.tsv`), pkg)] as const);
	/* base wins a name others export as well, as it is attached last */
	const exports = new Map([...packages.filter(([pkg]) => pkg !== 'base'), ...packages.filter(([pkg]) => pkg === 'base')].flatMap(([, closures]) => closures.filter(c => c.exported).map(c => [c.name, c] as const)));
	for(const closure of packages.flatMap(([, closures]) => closures)) {
		if(closure.methodOf !== undefined) {
			methodsOf.set(closure.methodOf.generic, [...methodsOf.get(closure.methodOf.generic) ?? [], closure]);
		}
	}
	for(const closure of exports.values()) {
		if(closure.dispatches !== undefined) {
			genericsByName.set(closure.name, closure);
		}
	}
	for(const [pkg, closures] of packages) {
		all[pkg] = await guardsOfPackage(pkg, closures, exports);
		console.log(`  ${pkg}: ${Object.keys(all[pkg]).length} functions`);
	}
	fs.rmSync(dir, { recursive: true });
	const json = process.argv.indexOf('--json');
	if(json >= 0) {
		fs.writeFileSync(process.argv[json + 1], JSON.stringify(all));
	}
	const stored = Object.fromEntries(Object.entries(all).map(([pkg, guards]) => [pkg, Object.fromEntries(Object.entries(guards).map(([name, guard]) => [name, storedGuardsOf(guard, `${pkg}::${name}`)]))]));
	writePacked(Target, `scripts/gen-base-guards.ts from R ${version}`, ["import type { BaseGuards } from '../dataflow/fn/guards/built-in-guards';"], [
		{ name: 'RBaseGuards', doc: 'What the closures of the base packages ask of their arguments, as `package -> name -> guards`.', type: 'BaseGuards', value: stored },
		{ name: 'RBaseGuardsVersion', doc: 'The R version {@link RBaseGuards} was read off.', type: 'string', value: version },
		{ name: 'RBaseGuardsDate', doc: 'The day {@link RBaseGuards} was read off, as an ISO date.', type: 'string', value: new Date().toISOString().slice(0, 10) }
	]);
	console.log(`wrote ${Target}`);
	process.exit(0);
}

void main();
