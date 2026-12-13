import { assert, test } from 'vitest';
import { DefaultBuiltinConfig } from '../../../../src/dataflow/environments/default-builtin-config';
import { Identifier } from '../../../../src/dataflow/environments/identifier';
import { RFormals } from '../../../../src/data/r-formals.generated';
import { Record } from '../../../../src/util/record';

/** handed on with `...`, or (`make_constructor` of ggplot2) to the function it generates a wrapper for */
const HandedOn: ReadonlySet<string> = new Set(['setReplaceMethod', 'make_constructor']);

/** The argument names a configuration states below `at`: `nameArg: { name: 'Class' }`, `environmentArg: 'where'`, and the ones of `args`. */
function* argumentNames(config: unknown, at: readonly string[] = []): Generator<readonly [where: string, name: string]> {
	if(typeof config !== 'object' || config === null) {
		return;
	}
	for(const [key, value] of Object.entries(config)) {
		const here = [...at, key];
		if(typeof value !== 'string') {
			yield* argumentNames(value, here);
		} else if((key === 'name' && at[0] !== 'binds') || key.endsWith('Arg') || at.at(-1) === 'args') {
			yield [here.join('.'), value];
		}
	}
}

/* `setGeneric` had the `fun` of S7's `new_generic` for its `def`, and so no formals for `setGeneric("f", def = function(x) ...)` */
test('the built-in definitions name the arguments as R does', () => {
	const wrong: string[] = [];
	let checked = 0;
	for(const definition of DefaultBuiltinConfig) {
		if(definition.type !== 'function') {
			continue;
		}
		/* the facets of an entity are no arguments */
		const config = { ...definition.config, sig: undefined, entity: undefined };
		for(const id of definition.names.map(n => typeof n === 'string' ? Identifier.parse(n) : n)) {
			const name = Identifier.getName(id);
			const namespace = Identifier.getNamespace(id);
			const versions = Object.entries(RFormals()).filter(([pkg]) => namespace === undefined || pkg === namespace).map(([, fns]) => Record.get(fns, name)).filter(f => f !== undefined);
			if(versions.length === 0 || HandedOn.has(String(name))) {
				continue;
			}
			checked++;
			const formals = new Set(versions.flatMap(v => v.split(',')));
			for(const [where, argument] of argumentNames(config)) {
				if(!formals.has(argument)) {
					wrong.push(`${String(Identifier.toString(id))}: ${where} is ${argument}, but there are only ${[...formals].join(', ')}`);
				}
			}
		}
	}
	assert.isAbove(checked, 1000);
	assert.deepStrictEqual(wrong, []);
});
