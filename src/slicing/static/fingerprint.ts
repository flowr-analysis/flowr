import objectHash from 'object-hash';
import { Environment, REnvironment, type REnvironmentInformation, isDefaultBuiltInEnvironment } from '../../dataflow/environments/environment';
import type { BrandedIdentifier, IdentifierDefinition } from '../../dataflow/environments/identifier';
import { Frame, type MemoryView } from '../../dataflow/environments/frame-memory';
import type { NodeId } from '../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { getOrSet, memoize } from '../../util/collections/defaultmap';

export type Fingerprint = string;

const HashOptions = {
	algorithm:                 'md5',
	excludeKeys:               (key: string) => key === 'id' || key === 'value',
	respectFunctionProperties: false,
	respectFunctionNames:      false,
	ignoreUnknown:             true,
	replacer:                  (v: unknown) => isDefaultBuiltInEnvironment(v) ? undefined : isEnvironmentState(v) ? envFingerprint(v) : v
} as const satisfies objectHash.NormalOption;

/** Whether a definition holds `v` as an environment, which spelled out with all it holds in turn outgrows what a string can hold in larger programs. */
function isEnvironmentState(v: unknown): v is REnvironmentInformation {
	return typeof v === 'object' && v !== null && 'level' in v && 'current' in v && v.current instanceof Environment;
}

/* definitions, bindings, and frames are shared across the environments a slice builds, and a definition may hold
 * a whole environment of its own (`envState`), so each is hashed once instead of on every fingerprint. Bindings
 * are keyed apart from the frame because cloning shares them until one side writes (see {@link Environment#clone}):
 * the graph holds many frames per distinct set of bindings, and hashing that set is what costs. */
const definitionHashes = new WeakMap<IdentifierDefinition & object, Fingerprint>();
const memoryHashes = new WeakMap<MemoryView & object, Fingerprint>();
const frameHashes = new WeakMap<Environment, Fingerprint>();

let circular = 0;

function definitionHash(definition: IdentifierDefinition): Fingerprint {
	let hash = definitionHashes.get(definition);
	if(hash === undefined) {
		/* an environment it holds may hold the definition itself */
		definitionHashes.set(definition, `open:${circular++}`);
		hash = objectHash(definition, HashOptions);
		definitionHashes.set(definition, hash);
	}
	return hash;
}

/** digests plain strings and primitives as one string, which spares {@link objectHash} a reflective walk (and works in the browser, where `crypto` is stubbed) */
function digest(parts: readonly unknown[]): Fingerprint {
	return objectHash(JSON.stringify(parts), HashOptions);
}

function memoryHash(memory: MemoryView): Fingerprint {
	let hash = memoryHashes.get(memory);
	if(hash !== undefined) {
		return hash;
	}
	const lazy = memory instanceof Frame ? memory.lazy() : undefined;
	if(lazy !== undefined) {
		/* an attached package's exports: hashing what they bind would build a definition for every one of them */
		hash = digest([lazy.origin, ...lazy.keys()]);
	} else {
		hash = digest(bindingsOf(memory));
	}
	memoryHashes.set(memory, hash);
	return hash;
}

function bindingsOf(memory: MemoryView, names?: ReadonlySet<BrandedIdentifier>): string[] {
	const entries: string[] = [];
	for(const [name, definitions] of memory) {
		if(names === undefined || names.has(name)) {
			entries.push(`${String(name)}=${definitions.map(definitionHash).join(',')}`);
		}
	}
	return entries.sort();
}

function frameHash(frame: Environment): Fingerprint {
	return getOrSet(frameHashes, frame, () => digest([frame.n, frame.t, frame.closure, frame.globalEnv === true, memoryHash(frame.memory)]));
}

/**
 * Calculate a fingerprint for the given R environment information
 * @see {@link fingerprint}
 */
export function envFingerprint(env: REnvironmentInformation, hashOf: (frame: Environment) => Fingerprint = frameHash): Fingerprint {
	const parts: Fingerprint[] = [String(env.level)];
	let frame: Environment | undefined = env.current;
	while(frame !== undefined && !frame.builtInEnv) {
		parts.push(hashOf(frame));
		frame = frame.parent;
	}
	return parts.join('|');
}

/**
 * {@link envFingerprint} over the looked-up `names` only. The prints are numbers given to what they spell out, which is cheaper
 * than hashing it, so they only compare with those of the same returned function.
 */
export function envFingerprintFor(names: ReadonlySet<BrandedIdentifier>): (env: REnvironmentInformation) => Fingerprint {
	let printed = 0;
	const numbered = memoize((_spelled: string): Fingerprint => String(printed++));
	const bindings = memoize((memory: MemoryView) => bindingsOf(memory, names));
	const bound = memoize((memory: MemoryView) => numbered(bindings(memory).join('\n')));
	const hashOf = memoize((frame: Environment) => frame.memory instanceof Frame && frame.memory.lazy() !== undefined ? frameHash(frame)
		: numbered(JSON.stringify([frame.n, frame.t, frame.closure, frame.globalEnv === true, bound(frame.memory)])));
	return env => {
		const attached: Fingerprint[] = [];
		for(const frame of REnvironment.frames(env.current)) {
			if(frame.t !== undefined) {
				attached.push(hashOf(frame));
			} else if(bindings(frame.memory).length > 0) {
				return numbered(envFingerprint(env, hashOf));
			}
		}
		return numbered(attached.join('|'));
	};
}

/**
 * Calculate a fingerprint for the given node id and environment fingerprint
 * @see {@link envFingerprint}
 */
export function fingerprint(id: NodeId, envFingerprint: Fingerprint, onlyForSideEffects: boolean): Fingerprint {
	return `${id}-${envFingerprint}-${onlyForSideEffects ? '0' : '1'}`;
}
