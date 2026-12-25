import { sig, Forced } from './shared-signatures';
import { base, fn, pkg, runs, stats, utils, Primitive, Overrides, readsFile, writesFile } from './define-helpers';
import { Identifier, PkgName } from '../identifier';
import { BuiltInProcName } from '../built-in-proc-name';
import { ArgProp, CallProp, SemanticCallTag } from '../built-in-props';
import { Ambient } from '../ambient-effect';
import { PrintsUnlessGivenFile, ReadPrintingOptions } from './shared-configs';
import type { AnyBuiltInDefinition } from '../built-in-config';

/** The built-in definitions of the stats package and statistical modeling packages. */
export const StatsDefinitions = [
	fn(stats('na.omit'), BuiltInProcName.DefaultReadAllArgs, { props: CallProp.Pure, tags: [SemanticCallTag.Transforms], sig: sig({ object: Forced.Value, '...': Forced.Value }) },
		Primitive),
	/* the hypothesis tests: they compute a test statistic and hand it back visibly, which is the output a reader sees */
	fn([...stats('anova', 'ansari.test', 'aov', 'bartlett.test', 'binom.test', 'Box.test', 'chisq.test', 'cor.test', 'fisher.test', 'fligner.test', 'friedman.test', 'kruskal.test',
		'ks.test', 'manova', 'mantelhaen.test', 'mauchly.test', 'mcnemar.test', 'mood.test', 'oneway.test', 'pairwise.prop.test', 'pairwise.t.test', 'pairwise.wilcox.test', 'poisson.test',
		'PP.test', 'prop.test', 'prop.trend.test', 'quade.test', 'shapiro.test', 't.test', 'TukeyHSD', 'var.test', 'wilcox.test'), ...pkg(PkgName.Car, 'Anova', 'durbinWatsonTest',
		'leveneTest', 'linearHypothesis', 'ncvTest', 'outlierTest'), ...pkg(PkgName.LmTest, 'bgtest', 'bptest', 'coeftest', 'dwtest', 'gqtest', 'lrtest', 'raintest', 'resettest',
		'waldtest'), ...pkg(PkgName.NorTest, 'ad.test', 'cvm.test', 'lillie.test', 'pearson.test', 'sf.test'), ...pkg(PkgName.Tseries, 'adf.test', 'jarque.bera.test', 'kpss.test',
		'pp.test', 'runs.test', 'white.test'), ...pkg(PkgName.Rstatix, 'anova_test', 'chisq_test', 'cor_test', 'kruskal_test', 'shapiro_test', 't_test', 'wilcox_test'),
	...pkg(PkgName.Multcomp, 'glht')], BuiltInProcName.DefaultReadAllArgs, { props: CallProp.Pure, tags: [SemanticCallTag.Statistics] }),
	fn(pkg(PkgName.Lim, 'Read'), BuiltInProcName.DefaultReadAllArgs, readsFile('file')),
	fn(pkg(PkgName.Expss, 'read_spss'), BuiltInProcName.DefaultReadAllArgs, readsFile('file')),
	fn(pkg(PkgName.SimPhe, 'read.geno'), BuiltInProcName.DefaultReadAllArgs, readsFile('fname')),
	fn(pkg(PkgName.Geomorph, 'readland.tps'), BuiltInProcName.DefaultReadAllArgs,
		{ props: CallProp.Invisible, libFn: true, tags: [SemanticCallTag.File, SemanticCallTag.Reads], sig: sig({ file: Forced.Resource, '...': Forced.Value }) }),
	fn(pkg(PkgName.Stargazer, 'stargazer'), BuiltInProcName.DefaultReadAllArgs,
		{ props: CallProp.Invisible, libFn: true, tags: [SemanticCallTag.File, SemanticCallTag.Writes], sig: sig({ '...': Forced.Value, out: Forced.Resource | ArgProp.Optional }) }),
	fn(pkg(PkgName.Texreg, 'htmlreg', 'texreg'), BuiltInProcName.DefaultReadAllArgs,
		{ libFn: true, tags: [SemanticCallTag.File, SemanticCallTag.Writes], sig: sig({ l: Forced.Value, file: Forced.Resource | ArgProp.Optional }) }),
	fn(stats('read.ftable'), BuiltInProcName.DefaultReadAllArgs, { tags: [SemanticCallTag.File, SemanticCallTag.Reads], sig: sig({ file: Forced.Resource, '...': Forced.Value }) }),
	fn(pkg(PkgName.Claddis, 'write_nexus_matrix', 'write_tnt_matrix'), BuiltInProcName.DefaultReadAllArgs, writesFile('file_name', 'cladistic_matrix')),
	fn(pkg(PkgName.Hmisc, 'getHdata'), BuiltInProcName.DefineArgument,
		{ superAssignment: true, sig: sig({ '...': 0, list: ArgProp.Value, package: 0, 'lib.loc': 0, verbose: 0, envir: 0, overwrite: 0 }) }),
	fn(pkg(PkgName.Inferference, 'interference'), BuiltInProcName.Apply, { unquoteFunction: true, nameOfFunctionArgument: 'propensity_integrand', libFn: true }),
	fn([...stats('setNames'), ...pkg(PkgName.FastUtils, 'setNames')], BuiltInProcName.Default, { props: CallProp.Pure, sig: sig({ object: Forced.Value, nm: Forced.Value }) }),
	fn(base('scale'), BuiltInProcName.DefaultReadAllArgs, { props: CallProp.Pure, tags: [SemanticCallTag.Transforms] }),
	fn(utils('combn'), BuiltInProcName.Apply, runs(['x', 'm', 'FUN', 'simplify', '...'], ['FUN'])),
	fn(utils('maphash'), BuiltInProcName.Apply, runs(['h', 'FUN'], ['FUN'], 2)),
	/* the optimizers and integrators evaluate the function at points they pick */
	fn(stats('optim'), BuiltInProcName.Apply, runs(['par', 'fn', 'gr', '...', 'method', 'lower', 'upper', 'control', 'hessian'], ['fn', 'gr'])),
	fn(stats('optimHess'), BuiltInProcName.Apply, runs(['par', 'fn', 'gr', '...', 'control'], ['fn', 'gr'])),
	fn(stats('constrOptim'), BuiltInProcName.Apply, runs(['theta', 'f', 'grad', 'ui', 'ci', 'mu', 'control', 'method', 'outer.iterations', 'outer.eps', '...', 'hessian'], ['f', 'grad'])),
	fn(stats('nlm'), BuiltInProcName.Apply, runs(['f', 'p', '...', 'hessian', 'typsize', 'fscale', 'print.level', 'ndigit', 'gradtol', 'stepmax', 'steptol', 'iterlim', 'check.analyticals'], ['f'])),
	fn(stats('nlminb'), BuiltInProcName.Apply, runs(['start', 'objective', 'gradient', 'hessian', '...', 'scale', 'control', 'lower', 'upper'], ['objective', 'gradient', 'hessian'])),
	fn(stats('optimize', 'optimise'), BuiltInProcName.Apply, runs(['f', 'interval', '...', 'lower', 'upper', 'maximum', 'tol'], ['f'])),
	fn(stats('uniroot'), BuiltInProcName.Apply, runs(['f', 'interval', '...', 'lower', 'upper', 'f.lower', 'f.upper', 'extendInt', 'check.conv', 'tol', 'maxiter', 'trace'], ['f'])),
	fn(stats('integrate'), BuiltInProcName.Apply, runs(['f', 'lower', 'upper', '...', 'subdivisions', 'rel.tol', 'abs.tol', 'stop.on.error', 'keep.xy', 'aux'], ['f'])),
	fn(stats('dendrapply'), BuiltInProcName.Apply, runs(['X', 'FUN', '...', 'how'], ['FUN'])),
	fn(stats('addmargins'), BuiltInProcName.Apply, runs(['A', 'margin', 'FUN', 'quiet'], ['FUN'])),
	fn(stats('pairwise.table'), BuiltInProcName.Apply, runs(['compare.levels', 'level.names', 'p.adjust.method'], ['compare.levels'], 2)),
	/* the generic declares no more than its `...`, its methods take the function third (`aggregate(x, by, FUN)`, `aggregate(y ~ g, data, FUN)`) */
	fn(stats('aggregate'), BuiltInProcName.Apply, { ...runs(['x', 'by', 'FUN', '...'], ['FUN']), tags: [SemanticCallTag.Transforms] }),
	fn(stats('ave'), BuiltInProcName.Apply, { ...runs(['x', '...', 'FUN'], ['FUN']), keepsDots: true, tags: [SemanticCallTag.Transforms] }),
	fn(stats('filter'), BuiltInProcName.DefaultReadAllArgs,
		{ props: CallProp.Pure, sig: sig({ x: Forced.Value, filter: Forced.Value, method: Forced.Flag, sides: Forced.Value, circular: Forced.Flag, init: Forced.Value }) }),
	fn(stats('step'), BuiltInProcName.DefaultReadAllArgs,
		{ tags: [SemanticCallTag.Prints], sig: sig({ object: Forced.Value, scope: Forced.Value, scale: Forced.Value, direction: Forced.Flag, trace: Forced.Flag, steps: Forced.Value, k: Forced.Value }) }),
	fn(stats('as.formula'), BuiltInProcName.Default, { keepArgumentOut: true, props: CallProp.MayPure, sig: sig({ object: ArgProp.Alias | ArgProp.Forced, env: ArgProp.Value }) }),
	fn(stats('printCoefmat'), BuiltInProcName.DefaultReadAllArgs,
		{ ambient: ReadPrintingOptions, props: CallProp.Invisible, tags: [SemanticCallTag.Prints], sig: sig({ x: Forced.Value, digits: Forced.Value, '...': Forced.Value }) }),
	fn(stats('write.ftable'), BuiltInProcName.DefaultReadAllArgs,
		{ ambient: PrintsUnlessGivenFile(['x', 'file']), props: CallProp.Invisible, tags: [SemanticCallTag.File, SemanticCallTag.Writes], sig: sig({ x: Forced.Value, file: Forced.Resource | ArgProp.Optional, '...': Forced.Value }) }),
	fn(stats('median'), BuiltInProcName.DefaultReadAllArgs, { props: CallProp.Pure, sig: sig({ x: Forced.Value, 'na.rm': Forced.Flag, '...': Forced.Value }) },
		{ overrides: true, assumePrimitive: true }),
	fn([...stats('princomp'), Identifier.from(['rmvnorm', 'mvtnorm']), Identifier.from(['randomForest', 'randomForest']), Identifier.from(['rvonmises', 'circular']),
		...Identifier.fromAll('permute', ['permute', 'shuffle', 'shuffleSet']), ...pkg(PkgName.Dplyr, 'sample_n', 'sample_frac')], BuiltInProcName.DefaultReadAllArgs,
	{ ambient: Ambient.rng.adds, tags: [SemanticCallTag.Random] }, Overrides),
] as const satisfies AnyBuiltInDefinition[];
