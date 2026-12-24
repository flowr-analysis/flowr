import { assert, test } from 'vitest';
import { getPlugin } from '../../../../src/project/plugins/plugin-registry';

test('a registered plugin needs no arguments', () => {
	assert.isDefined(getPlugin('loading-order:description'));
	assert.isUndefined(getPlugin('no-such-plugin'));
});
