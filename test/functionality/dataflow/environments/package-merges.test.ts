import { assert, describe, test } from 'vitest';
import { FlowrAnalyzerBuilder } from '../../../../src/project/flowr-analyzer-builder';
import { Package } from '../../../../src/project/plugins/package-version-plugins/package';
import { requestFromInput } from '../../../../src/r-bridge/retriever';
import { type Environment, type PackageMerges, REnvironment } from '../../../../src/dataflow/environments/environment';
import { DefaultMap } from '../../../../src/util/collections/defaultmap';
import { DfgVertex } from '../../../../src/dataflow/graph/vertex';
import { isNotUndefined } from '../../../../src/util/assert';

const Code = `library(pkgA)
f <- function(x) { y <- x; fa(y) }
f(1)
library(pkgB)
g <- function(x) { fb(x); f(x) }
if(u) library(pkgC)
g(2)
fa <- function() 3
f(4)`;

describe('Sharing the merged packages between overwrites', () => {
	test('gives the same environments, with each set of packages merged once', async() => {
		const analyzer = await new FlowrAnalyzerBuilder().setEngine('tree-sitter').build();
		for(const pkg of ['pkgA', 'pkgB', 'pkgC']) {
			analyzer.context().deps.addDependency(Package.fromConstants(pkg, 'export(fa)\nexport(fb)', ['fa', 'fb']));
		}
		analyzer.addRequest(requestFromInput(Code));
		const { graph, environment: end } = await analyzer.dataflow();
		const seen = graph.vertices(true).map(([, v]) => DfgVertex.isFunctionCall(v) ? v.environment ?? v.methodsAt : undefined).filter(isNotUndefined).toArray();
		const packagesOf = (env: Environment): Environment => env.t !== undefined || env.builtInEnv ? env : packagesOf(env.parent);
		const layersOf = (env: Environment) => REnvironment.frames(env).map(({ n, t, memory }) => ({ n, t, memory: [...memory] })).toArray();

		const packages: PackageMerges = new DefaultMap(() => new Map<Environment, Environment>());
		const mergedTo = new Map<Environment, Environment>();
		for(const environment of seen) {
			const shared = REnvironment.overwrite(end, environment, undefined, packages);
			assert.deepStrictEqual(layersOf(shared.current), layersOf(REnvironment.overwrite(end, environment).current));
			const own = packagesOf(environment.current);
			assert.strictEqual(packagesOf(shared.current), mergedTo.get(own) ?? packagesOf(shared.current));
			mergedTo.set(own, packagesOf(shared.current));
		}
		assert.isAbove(mergedTo.size, 1, 'the calls see different packages');
		assert.isBelow(mergedTo.size, seen.length, 'several calls see the same packages');
	});
});
