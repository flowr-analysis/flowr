import { assert, describe, test } from 'vitest';
import { Environment, REnvironment, type REnvironmentInformation } from '../../../src/dataflow/environments/environment';
import { type InGraphIdentifierDefinition, Identifier, ReferenceType } from '../../../src/dataflow/environments/identifier';
import { envFingerprint, envFingerprintFor } from '../../../src/slicing/static/fingerprint';
import { contextFromInput } from '../../../src/project/context/flowr-analyzer-context';
import type { NodeId } from '../../../src/r-bridge/lang-4.x/ast/model/processing/node-id';

describe('Environment Fingerprint', () => {
	const clean = contextFromInput('').env.makeCleanEnv();
	function define(name: string, nodeId: NodeId, env: REnvironmentInformation, envState?: REnvironmentInformation): REnvironmentInformation {
		const definition: InGraphIdentifierDefinition & { name: Identifier } = { name: Identifier.make(name), type: ReferenceType.Variable, nodeId, definedAt: nodeId, cds: undefined, envState };
		return REnvironment.define(definition, false, env);
	}

	test('what a held environment binds counts', () => {
		const holding = (held: NodeId) => define('e', 1, clean, define('x', held, REnvironment.pushLocal(clean)));
		assert.strictEqual(envFingerprint(holding(2)), envFingerprint(holding(2)));
		assert.notStrictEqual(envFingerprint(holding(2)), envFingerprint(holding(3)));
	});

	test('only the names asked for count', () => {
		const print = envFingerprintFor(new Set([Identifier.getName(Identifier.make('f'))]));
		const env = define('f', 1, clean);
		assert.strictEqual(print(define('x', 2, env)), print(define('x', 3, env)));
		assert.notStrictEqual(print(env), print(define('f', 2, clean)));
		assert.strictEqual(print(env), print(define('f', 1, clean)), 'built anew, it binds the same');
		assert.notStrictEqual(print(env), print(REnvironment.pushLocal(define('f', 1, REnvironment.pushLocal(clean)))), 'bound in another frame');
	});

	test('the order of the definitions of a name does not count', () => {
		const either = (...ids: readonly NodeId[]) => {
			const env = { current: new Environment(clean.current), level: 1 };
			const name = Identifier.getName(Identifier.make('f'));
			env.current.writableMemory.set(name, ids.map(id => ({ name, type: ReferenceType.Function, nodeId: id, definedAt: id, cds: undefined })));
			return envFingerprint(env);
		};
		assert.strictEqual(either(1, 2), either(2, 1));
		assert.notStrictEqual(either(1, 2), either(1, 3));
	});

	test('deeply nested environments stay small', () => {
		let env = clean;
		/* spelled out, every level doubles the one before */
		for(let i = 0; i < 64; i++) {
			env = define(`b${i}`, 2 * i + 1, define(`a${i}`, 2 * i, env, env), env);
		}
		assert.isBelow(envFingerprint(env).length, 256);
	});

	test('an environment holding itself', () => {
		const frame = new Environment(clean.current);
		const env: REnvironmentInformation = { current: frame, level: 1 };
		const name = Identifier.getName(Identifier.make('self'));
		const self: InGraphIdentifierDefinition & { name: Identifier } = { name, type: ReferenceType.Variable, nodeId: 0, definedAt: 0, cds: undefined, envState: env };
		frame.writableMemory.set(name, [self]);
		assert.isString(envFingerprint(env));
	});
});
