import { assert, describe, test } from 'vitest';
import { namesWithScaleFacts, scaleFactsOf } from '../../../../src/dataflow/environments/default-builtin-config/scales';
import { formalsOfR } from '../../../../src/dataflow/environments/default-builtin-config/r-formals';
import { Identifier, PkgName } from '../../../../src/dataflow/environments/identifier';
import { baseRExportOwner } from '../../../../src/util/r-base-packages';
import { label } from '../../_helper/label';
import { formalsDecidingWith } from '../../../../src/dataflow/environments/scale-facts';

const packageOf = (id: Identifier) => String(Identifier.getNamespace(id) ?? PkgName.Base);

describe('The scale facts', () => {
	test(label('every function with scale facts is exported by its package', ['name-normal'], ['other']), () => {
		assert.deepStrictEqual(namesWithScaleFacts().filter(id => baseRExportOwner(Identifier.getName(id)) !== packageOf(id)).map(Identifier.toString), []);
	});
	test(label('every formal a scale fact names is one of the function, where its formals are known', ['name-normal'], ['other']), () => {
		const wrong = namesWithScaleFacts().flatMap(id => {
			const facts = scaleFactsOf(id);
			const formals = formalsOfR(packageOf(id), String(Identifier.getName(id)))?.map(String);
			if(facts === undefined || formals === undefined) {
				return [];
			}
			const named = ('keeps' in facts ? [facts.keeps] : 'yieldsBy' in facts ? formalsDecidingWith(facts.yieldsBy) : []).map(String);
			return named.filter(formal => !formals.includes(formal)).map(formal => `${Identifier.toString(id)}: ${formal}`);
		});
		assert.deepStrictEqual(wrong, []);
	});
});
