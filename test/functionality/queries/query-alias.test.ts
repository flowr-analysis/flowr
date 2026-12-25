import { assert, describe, test } from 'vitest';
import { withTreeSitter } from '../_helper/shell';
import { label } from '../_helper/label';
import { analyze } from '../_helper/analyzer';
import { mainQueryTypes, queryAliases, SupportedQueries, type Query } from '../../../src/queries/query';
import { FunctionReport } from '../../../src/queries/catalog/inspect-function-query/inspect-function-query-format';
import { SliceDirection } from '../../../src/util/slice-direction';
import { NodeId } from '../../../src/r-bridge/lang-4.x/ast/model/processing/node-id';

const Code = 'f <- function(n, g) if(n > 0) f(n - 1, g) else stop("no")\nx <- 1\ny <- x\nprint(y)';

describe('Query aliases', withTreeSitter(parser => {
	test.each(queryAliases())('%s says what it stands for', (alias, { query }) => {
		assert.include(mainQueryTypes() as string[], query.type, 'an alias stands for a query, not for another alias');
		const { description } = SupportedQueries[alias].schema.describe().flags as { description: string };
		assert.include(description, `Alias of @${query.type}`);
	});

	/** the part of the aliased query's answer an alias reports */
	test.each<{ alias: Query, of: Query, part: string }>([
		{ alias: { type: 'dataflow-cluster' }, of: { type: 'dataflow', clusters: true }, part: 'clusters' },
		{ alias: { type: 'inspect-recursion' }, of: { type: 'inspect-function' }, part: 'recursive' },
		{ alias: { type: 'inspect-higher-order' }, of: { type: 'inspect-function' }, part: 'higherOrder' },
		{ alias: { type: 'inspect-exception' }, of: { type: 'inspect-function' }, part: 'exceptions' },
		{ alias: { type: 'inspect-fn-props' }, of: { type: 'inspect-function' }, part: 'roles' },
		{ alias: { type: 'inspect-fn-guards', kind: 'explicit' }, of: { type: 'inspect-function', kind: 'explicit' }, part: 'guards' }
	])('$alias.type answers as $of.type', async({ alias, of, part }) => {
		const analyzer = await analyze(parser, Code);
		const [short, full] = [await analyzer.query(alias), await analyzer.query(of)] as unknown as Record<string, unknown>[];
		assert.isDefined(full[part]);
		assert.deepStrictEqual(short[part], full[part]);
	});

	test(label('a dice and a provenance are slices', ['name-normal'], ['other']), async() => {
		const analyzer = await analyze(parser, Code);
		const dice = await analyzer.query({ type: 'dice', from: ['2@x'], to: ['3@y'] });
		const sliced = await analyzer.query({ type: 'static-slice', from: ['2@x'], criteria: ['3@y'] });
		assert.sameMembers([...dice.slice.result], [...sliced.slice.result]);
		assert.strictEqual(sliced.reconstruct?.code, dice.reconstruct?.code);
		const provenance = await analyzer.query({ type: 'provenance', criterion: '4@y' });
		const traced = await analyzer.query({ type: 'static-slice', criteria: ['4@y'], provenance: true });
		assert.sameMembers(provenance, [...traced.slice.result]);
	});

	test(label('the aliases of a value are its origins read forward', ['name-normal'], ['other']), async() => {
		const analyzer = await analyze(parser, Code);
		const { idMap } = await analyzer.normalize();
		const forward = await analyzer.query({ type: 'origin', criterion: '2@x', direction: SliceDirection.Forward });
		assert.sameMembers(forward?.map(({ id }) => NodeId.recoverName(id, idMap)) ?? [], ['y', 'y']);
		/* both directions of one criterion keep an answer each */
		const { origin } = await analyzer.query([{ type: 'origin', criterion: '3@x' }, { type: 'origin', criterion: '3@x', direction: SliceDirection.Forward }]);
		assert.lengthOf(Object.keys(origin.results), 2);
	});

	test(label('one request may ask for the origins of several functions', ['name-normal'], ['other']), async() => {
		const analyzer = await analyze(parser, Code);
		const { signature } = await analyzer.query([{ type: 'signature', function: 'get', origins: true }, { type: 'signature', function: 'if', origins: true }]);
		assert.deepStrictEqual(signature.origins?.map(({ name }) => name), ['get', 'if']);
		assert.isTrue(signature.origins?.every(({ builtin }) => builtin.length > 0));
	});

	test(label('only what is asked about functions is reported', ['name-normal'], ['other']), async() => {
		const analyzer = await analyze(parser, Code);
		const { '.meta': _, ...some } = await analyzer.query({ type: 'inspect-function', report: [FunctionReport.Recursive, FunctionReport.Exceptions] });
		assert.sameMembers(Object.keys(some), ['recursive', 'exceptions']);
		const { '.meta': __, ...all } = await analyzer.query({ type: 'inspect-function' });
		assert.sameMembers(Object.keys(all), ['recursive', 'higherOrder', 'exceptions', 'roles', 'props', 'guards']);
	});
}));
