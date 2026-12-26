import { afterAll, describe, expect, test, vi } from 'vitest';
import fs from 'fs';
import path from 'path';
import { assumeLoadedPackages, withTreeSitter } from '../../../_helper/shell';
import { sigTmpDir, cleanupSigTmpDirs, sigdbAnalyzer, expFn, ver, fakeSigDb, hasBuiltInVertex as hasBuiltIn } from '../../../_helper/sigdb';
import type { TreeSitterExecutor } from '../../../../../src/r-bridge/lang-4.x/tree-sitter/tree-sitter-executor';
import { FlowrAnalyzerBuilder } from '../../../../../src/project/flowr-analyzer-builder';
import { DefaultAssumedRVersion, FlowrConfig, VersionSelection } from '../../../../../src/config';
import { FlowrAnalyzerPackageVersionsSigDbPlugin, SigDbPluginName, sigDbLog } from '../../../../../src/project/plugins/package-version-plugins/flowr-analyzer-package-versions-sigdb-plugin';
import { Dataflow } from '../../../../../src/dataflow/graph/df-helper';
import { ArgProp } from '../../../../../src/dataflow/environments/built-in-props';
import { baseRExportOwner } from '../../../../../src/util/r-base-packages';
import { executeCallContextQueries } from '../../../../../src/queries/catalog/call-context-query/call-context-query-executor';
import type { FlowrAnalyzer } from '../../../../../src/project/flowr-analyzer';
import { SigDatabase, type PackageSignatureSource } from '../../../../../src/project/sigdb/reader';
import { SigDbBuilder, writeSignatureDb } from '../../../../../src/project/sigdb/build';
import { SigDbExt, FnProp, DepType } from '../../../../../src/project/sigdb/schema';
import { NodeId } from '../../../../../src/r-bridge/lang-4.x/ast/model/processing/node-id';
import { type Environment, EnvType, REnvironment } from '../../../../../src/dataflow/environments/environment';
import { DfgVertex } from '../../../../../src/dataflow/graph/vertex';
import { Identifier } from '../../../../../src/dataflow/environments/identifier';
import { DfEdge, EdgeType } from '../../../../../src/dataflow/graph/edge';
import { FlowrAnalyzerPackageVersionsPlugin } from '../../../../../src/project/plugins/package-version-plugins/flowr-analyzer-package-versions-plugin';
import { SemVer } from 'semver';
import { label } from '../../../_helper/label';
import { testAnalyzerBuilder } from '../../../_helper/analyzer';
import { setMinLevelOfAllLogs } from '../../../_helper/log';
import { LogLevel } from '../../../../../src/util/log';
import { SlicingCriterion } from '../../../../../src/slicing/criterion/parse';
import { SourceRange } from '../../../../../src/util/range';
import type { AstIdMap } from '../../../../../src/r-bridge/lang-4.x/ast/model/processing/decorate';

assumeLoadedPackages('future');

afterAll(cleanupSigTmpDirs);

/** a version plugin that always throws -- stands in for a plugin choking on a malformed project file */
class ThrowingVersionsPlugin extends FlowrAnalyzerPackageVersionsPlugin {
	public readonly name = 'throwing-versions-plugin';
	public readonly description = 'A test plugin that always throws while resolving versions.';
	public readonly version = new SemVer('0.0.0');
	protected process(): void {
		throw new Error('boom: simulated malformed project file');
	}
}

/**
 * A tiny in-memory signature database: base R (`paste` -- a registered built-in -- and `qr`, which is not), the base
 * package `stats` shipped across two R releases with different export sets, and a plain CRAN package. Written to a
 * temp file and opened as a real {@link SigDatabase}.
 */
function buildDb(): SigDatabase {
	const b = new SigDbBuilder();
	b.addPackage('base', { latest: '4.5.0', core: true });
	b.addVersion('base', '4.5.0', ver([expFn('paste'), expFn('qr')]));
	b.addPackage('stats', { latest: '4.5.0', core: true });
	b.addVersion('stats', '4.4.0', ver([expFn('arima')]));                 // R 4.4: only arima
	b.addVersion('stats', '4.5.0', ver([expFn('arima'), expFn('newfn')])); // R 4.5: arima + newfn
	b.addPackage('cranpkg', { latest: '1.0.0', downloads: 5 });
	b.addVersion('cranpkg', '1.0.0', ver([expFn('cranfn')]));
	return SigDatabase.fromMemory(b.build({ date: '2026-05-23', generated: 0 }));
}

/** a config that opts into eager base-R namespace attachment (`solver.sigdb.linkBaseR`) */
function linkBaseRConfig(): FlowrConfig {
	return FlowrConfig.amend(FlowrConfig.default(), c => {
		c.solver.sigdb.linkBaseR = true;
	});
}

async function analyze(ts: TreeSitterExecutor, code: string, db: PackageSignatureSource, config?: FlowrConfig) {
	const analyzer = await sigdbAnalyzer(ts, db, config);
	analyzer.addRequest(code);
	return { df: await analyzer.dataflow(), analyzer };
}

/** whether the call `callName` resolves via a `Calls` edge to the export `pkg::fn`'s built-in vertex */
function callResolvesTo(df: Awaited<ReturnType<typeof analyze>>['df'], callName: string, pkg: string, fn: string): boolean {
	const target = String(NodeId.fromPkgFn(pkg, fn));
	const call = df.graph.vertices(true).find(([, v]) => DfgVertex.isFunctionCall(v) && Identifier.getName(v.name) === callName);
	const edges = call ? df.graph.outgoingEdges(call[0]) : undefined;
	return edges !== undefined && edges.entries().some(([to, e]) => String(to) === target && DfEdge.includesType(e, EdgeType.Calls));
}

function qualifiedName(res: Awaited<ReturnType<typeof analyze>>, callName: string): string | undefined {
	const dfg = res.df.graph;
	for(const [id, v] of dfg.vertices(true)) {
		if(DfgVertex.isFunctionCall(v) && Identifier.getName(v.name) === callName) {
			const q = Dataflow.qualify(id, dfg);
			return q === undefined ? undefined : Identifier.toString(q);
		}
	}
	return undefined;
}

function originProcs(res: Awaited<ReturnType<typeof analyze>>, callName: string): string[] {
	const dfg = res.df.graph;
	for(const [id, v] of dfg.vertices(true)) {
		if(DfgVertex.isFunctionCall(v) && Identifier.getName(v.name) === callName) {
			return (Dataflow.origin(dfg, id) ?? []).flatMap(o => 'proc' in o ? [o.proc] : []);
		}
	}
	return [];
}

async function callTargets(analyzer: FlowrAnalyzer, callName: string, namespace: string): Promise<NodeId[]> {
	const out = await executeCallContextQueries({ analyzer }, [{ type: 'call-context', callName, callTargetNamespace: namespace }]);
	return Object.values(out.kinds).flatMap(({ subkinds }) => Object.values(subkinds).flatMap(rs => rs.map(r => r.id)));
}

/** the attached namespace environment for `pkg` below the global env, if any */
function namespaceEnv(df: Awaited<ReturnType<typeof analyze>>['df'], pkg: string): Environment | undefined {
	for(let e: Environment = REnvironment.findGlobal(df.environment.current).parent; e.t !== undefined && !e.builtInEnv; e = e.parent) {
		if(e.n === pkg && e.t === EnvType.Namespace) {
			return e;
		}
	}
	return undefined;
}

/** write a minimal package project (DESCRIPTION + a single R script) into a fresh temp dir */
function writePackageProject(tmpPrefix: string, description: string, code: string): string {
	const dir = sigTmpDir(tmpPrefix);
	fs.writeFileSync(path.join(dir, 'DESCRIPTION'), `Package: mypkg\nVersion: 1.0.0\n${description}`);
	fs.mkdirSync(path.join(dir, 'R'));
	fs.writeFileSync(path.join(dir, 'R', 'foo.R'), code);
	return dir;
}

describe('Link libraries from a signature database (sigdb)', withTreeSitter(ts => {
	test(label('library(stats) attaches the base package exports for the assumed R version', ['library-loading', 'search-path'], ['dataflow']), async() => {
		const { df } = await analyze(ts, 'library(stats)\narima()', buildDb());
		expect(hasBuiltIn(df, 'stats', 'arima')).toBe(true);                 // the export links (not an unknown side effect)
		expect(callResolvesTo(df, 'arima', 'stats', 'arima')).toBe(true);
		expect(namespaceEnv(df, 'stats')?.memory.has('arima')).toBe(true);
	});

	test(label('detach undoes the attach, so a later call no longer resolves through the package', ['library-unloading', 'search-path'], ['dataflow']), async() => {
		const { df } = await analyze(ts, 'library(stats)\ndetach("package:stats")\narima()', buildDb());
		expect(callResolvesTo(df, 'arima', 'stats', 'arima')).toBe(false);
		expect(namespaceEnv(df, 'stats')).toBeUndefined();
	});

	test(label('a bare base call not in the built-in config resolves to the base package export', ['library-loading', 'search-path'], ['dataflow']), async() => {
		// eager base attach is opt-in (solver.sigdb.linkBaseR); no library() call needed once enabled
		const { df } = await analyze(ts, 'qr(m)', buildDb(), linkBaseRConfig());
		expect(hasBuiltIn(df, 'base', 'qr')).toBe(true);
		expect(callResolvesTo(df, 'qr', 'base', 'qr')).toBe(true);
	});

	test(label('pinning an older assumedRVersion selects that R release\'s exports', ['library-loading', 'search-path'], ['dataflow']), async() => {
		const db = buildDb();
		const pinned = FlowrConfig.amend(FlowrConfig.default(), c => {
			c.solver.sigdb.assumedRVersion = '4.4.0';
		});
		const { df, analyzer } = await analyze(ts, 'library(stats)\narima()\nnewfn()', db, pinned);
		expect(analyzer.inspectContext().resolvedRVersion).toBe('4.4.0');
		expect(callResolvesTo(df, 'arima', 'stats', 'arima')).toBe(true);   // arima shipped in R 4.4
		expect(hasBuiltIn(df, 'stats', 'newfn')).toBe(false);               // newfn only appeared in R 4.5
		expect(namespaceEnv(df, 'stats')?.memory.has('newfn')).toBe(false);

		// and the default (auto -> tree-sitter reports none -> DefaultAssumedRVersion) does pick up newfn
		const latest = await analyze(ts, 'library(stats)\nnewfn()', db);
		expect(latest.analyzer.inspectContext().resolvedRVersion).toBe(DefaultAssumedRVersion);
		expect(callResolvesTo(latest.df, 'newfn', 'stats', 'newfn')).toBe(true);
	});

	test(label('a name that is a registered built-in (paste) is not shadowed by a base export', ['library-loading', 'search-path'], ['dataflow']), async() => {
		const { df } = await analyze(ts, 'paste("a", "b")\nqr(m)', buildDb(), linkBaseRConfig());
		// qr (no built-in) is attached from base; paste (a built-in) is skipped, so it stays the built-in
		expect(namespaceEnv(df, 'base')?.memory.has('qr')).toBe(true);
		expect(namespaceEnv(df, 'base')?.memory.has('paste')).toBe(false);
		expect(hasBuiltIn(df, 'base', 'paste')).toBe(false);
		expect(callResolvesTo(df, 'paste', 'base', 'paste')).toBe(false);
	});

	test(label('a plain CRAN package resolves at its latest version', ['library-loading', 'search-path'], ['dataflow']), async() => {
		const { df } = await analyze(ts, 'library(cranpkg)\ncranfn()', buildDb());
		expect(hasBuiltIn(df, 'cranpkg', 'cranfn')).toBe(true);
		expect(callResolvesTo(df, 'cranfn', 'cranpkg', 'cranfn')).toBe(true);
	});

	test(label('a library call within a called function attaches globally', ['library-loading', 'search-path'], ['dataflow']), async() => {
		const db = buildDb();
		/* R attaches to the search path, not to the frame of the function doing it, so the call after it resolves */
		const called = await analyze(ts, 'f <- function() library(cranpkg)\nf()\ncranfn()', db);
		expect(qualifiedName(called, 'cranfn')).toBe('cranpkg::cranfn');
		/* without the call nothing ever attaches */
		const uncalled = await analyze(ts, 'f <- function() library(cranpkg)\ncranfn()', db);
		expect(qualifiedName(uncalled, 'cranfn')).toBeUndefined();
	});

	test(label('a call only has the side effects of the packages its body attaches', ['library-loading', 'search-path', 'side-effects-in-function-call'], ['dataflow']), async() => {
		async function effectsOn(code: string, callName = 'f') {
			const { df } = await analyze(ts, code, buildDb());
			const call = df.graph.vertices(true).find(([, v]) => DfgVertex.isFunctionCall(v) && Identifier.getName(v.name) === callName);
			return [...df.graph.edgesTo(call?.[0] as NodeId)].filter(([, e]) => DfEdge.includesType(e, EdgeType.SideEffectOnCall)).map(([from]) => String(from));
		}
		const cranfn = String(NodeId.fromPkgFn('cranpkg', 'cranfn'));
		/* the caller sees the package as well, so calling `f` does not redefine its exports */
		expect(await effectsOn('library(cranpkg)\nf <- function() 1\nf()\ncranfn()')).not.toContain(cranfn);
		expect(await effectsOn('f <- function() library(cranpkg)\nf()\ncranfn()')).toContain(cranfn);
		/* the same for a package the database does not know, whose load is all there is to link */
		expect(await effectsOn('library(nodbpkg)\nf <- function() 1\nf()')).toHaveLength(0);
		expect(await effectsOn('f <- function() library(nodbpkg)\ng <- function() f()\ng()', 'g')).toHaveLength(1);
	});

	test(label('a library call that cannot run attaches nothing', ['library-loading', 'search-path'], ['dataflow']), async() => {
		const res = await analyze(ts, 'if (FALSE) library(cranpkg)\ncranfn()', buildDb());
		expect(qualifiedName(res, 'cranfn')).toBeUndefined();
	});

	test(label('solver.sigdb.enabled: false disables resolution and unloads the database', ['library-loading'], ['dataflow']), async() => {
		const off = FlowrConfig.amend(FlowrConfig.default(), c => {
			c.solver.sigdb.enabled = false;
		});
		const { df, analyzer } = await analyze(ts, 'library(cranpkg)\ncranfn()', buildDb(), off);
		expect(hasBuiltIn(df, 'cranpkg', 'cranfn')).toBe(false);
		expect(analyzer.inspectContext().deps.loadedSignatureDatabases()).toHaveLength(0);
	});

	test(label('the resolved (assumed) R version is reported for analysis', ['library-loading'], ['dataflow']), async() => {
		const pinned = FlowrConfig.amend(FlowrConfig.default(), c => {
			c.solver.sigdb.assumedRVersion = '4.3.2';
		});
		const { analyzer } = await analyze(ts, 'x <- 1', buildDb(), pinned);
		expect(analyzer.inspectContext().resolvedRVersion).toBe('4.3.2');
	});

	test(label('calling the function a package function returned runs no closure of the program', ['library-loading', 'closures', 'side-effects-in-function-call'], ['dataflow']), async() => {
		const { df } = await analyze(ts, 'library(cranpkg)\nlab <- cranfn()\nlab(0.5)', buildDb());
		expect(hasBuiltIn(df, 'cranpkg', 'cranfn')).toBe(true);
		expect(df.graph.unknownSideEffects.size).toBe(0);
	});
}));

describe('edge-free base-R qualification (linkBaseR off: no namespaces, no dataflow edges)', withTreeSitter(ts => {
	test(label('baseRExportOwner maps base exports to their owner (from the precomputed store, not the loaded db)', ['library-loading'], ['dataflow']), () => {
		expect(baseRExportOwner('arima')).toBe('stats');   // a stats export
		expect(baseRExportOwner('sd')).toBe('stats');
		expect(baseRExportOwner('paste')).toBe('base');    // a base export (even though also a built-in)
		expect(baseRExportOwner('install.packages')).toBe('utils');
		expect(baseRExportOwner('cranfn')).toBeUndefined();          // not a base-R export
		expect(baseRExportOwner('does_not_exist')).toBeUndefined();
	});

	test(label('a bare base call is qualified by name without attaching a namespace or adding an edge', ['library-loading'], ['dataflow']), async() => {
		const res = await analyze(ts, 'arima(x)', buildDb());   // no library(), linkBaseR off
		expect(qualifiedName(res, 'arima')).toBe('stats::arima');        // qualified purely by lookup
		// ...and NOTHING was attached: no namespace env, no built-in vertex, no Calls edge
		expect(namespaceEnv(res.df, 'stats')).toBeUndefined();
		expect(hasBuiltIn(res.df, 'stats', 'arima')).toBe(false);
		expect(callResolvesTo(res.df, 'arima', 'stats', 'arima')).toBe(false);
	});

	test(label('a locally defined function shadowing a base name is NOT mistaken for the base export', ['library-loading'], ['dataflow']), async() => {
		const res = await analyze(ts, 'arima <- function(v) 1\narima(x)', buildDb());
		expect(qualifiedName(res, 'arima')).toBeUndefined();   // resolves to the user definition, so no base qualification
	});

	test(label('R call-position semantics: a non-function binding is skipped, a function binding shadows', ['library-loading', 'call-normal'], ['dataflow']), async() => {
		const db = buildDb();
		// `acf <- 3; acf(x <- 2)` -- R skips the non-function `acf` in call position and calls stats::acf, so we qualify
		const value = await analyze(ts, 'acf <- 3\nacf(x <- 2)', db);
		expect(qualifiedName(value, 'acf')).toBe('stats::acf');
		// `acf <- function(...)` IS callable, so (like R) it shadows the base function and we do NOT qualify
		const fn = await analyze(ts, 'acf <- function(z) z\nacf(x <- 2)', db);
		expect(qualifiedName(fn, 'acf')).toBeUndefined();
	});

	test(label('an explicitly namespaced call is returned as written (already qualified)', ['library-loading'], ['dataflow']), async() => {
		const res = await analyze(ts, 'utils::arima(x)', buildDb());
		expect(qualifiedName(res, 'arima')).toBe('utils::arima');
	});

	test(label('a call-context query with callTargetNamespace finds a bare base call (its real consumer)', ['library-loading'], ['dataflow']), async() => {
		const { analyzer } = await analyze(ts, 'arima(x)\ncranfn()', buildDb());   // no library(), linkBaseR off
		// `callTargetNamespace: 'stats'` resolves the bare base call `arima()` to stats (documented query semantics)
		expect(await callTargets(analyzer, 'arima', 'stats')).toHaveLength(1);
		expect(await callTargets(analyzer, 'arima', 'graphics')).toHaveLength(0);   // not that namespace
		expect(await callTargets(analyzer, 'cranfn', 'stats')).toHaveLength(0);     // a non-base call is not base-qualified
	});
}));

describe('base-R origin: correct with linkBaseR off (edge-free) and on (real edge)', withTreeSitter(ts => {
	// `arima` is a real `stats` export in the generated base-package store *and* in our tiny db, so both the edge-free lookup (off) and the eager-attach edge (on) have something to resolve to.
	test(label('a bare base call qualifies to the same package with the option off and on', ['library-loading', 'search-path'], ['dataflow']), async() => {
		const db = buildDb();

		// OFF (default): nothing is attached, there is NO Calls edge and NO built-in:stats:arima origin, yet the call is still qualified to stats::arima purely from the precomputed base-export index
		const off = await analyze(ts, 'arima(x)', db);
		expect(qualifiedName(off, 'arima')).toBe('stats::arima');
		expect(callResolvesTo(off.df, 'arima', 'stats', 'arima')).toBe(false);
		expect(originProcs(off, 'arima')).not.toContain('built-in:stats:arima');   // truly edge-free

		// ON: the same call now resolves through a real dataflow edge whose origin carries the built-in id, and toQualified reports the identical name -- this time *from the origin*, not the fallback
		const on = await analyze(ts, 'arima(x)', db, linkBaseRConfig());
		expect(qualifiedName(on, 'arima')).toBe('stats::arima');
		expect(callResolvesTo(on.df, 'arima', 'stats', 'arima')).toBe(true);
		expect(originProcs(on, 'arima')).toContain('built-in:stats:arima');         // the link option wired the origin
	});
}));

describe('sigdb system: real base exports from the generated list qualify end-to-end', withTreeSitter(ts => {
	// a system-level check that drives the *generated* base-export list through a full analysis: none of these names are in a loaded db (linkBaseR off), so every qualification comes from `baseRExportOwner`
	test(label('a mix of real base calls each resolve to their true owning package', ['library-loading', 'search-path'], ['dataflow']), async() => {
		const db = buildDb();   // db only knows cranpkg/base/stats fixtures -- these names are NOT in it
		const cases: readonly [call: string, owner: string][] = [
			['sd', 'stats'], ['glm', 'stats'],           // stats
			['Reduce', 'base'], ['qr', 'base'],          // base
			['install.packages', 'utils'],               // utils
		];
		const code = cases.map(([c]) => `${c}(x)`).join('\n');
		const res = await analyze(ts, code, db);
		for(const [call, owner] of cases) {
			expect(baseRExportOwner(call), `${call} is a generated base export`).toBe(owner);   // the source of truth
			expect(qualifiedName(res, call), `${call} qualifies end-to-end`).toBe(`${owner}::${call}`);
			expect(callResolvesTo(res.df, call, owner, call)).toBe(false);   // still nothing attached (linkBaseR off)
		}
	});
}));

describe('plugin robustness: a throwing version plugin does not abort the analysis', withTreeSitter(ts => {
	test(label('a plugin that throws is isolated; the other plugins still resolve the library', ['library-loading'], ['dataflow']), async() => {
		const db = buildDb();
		// register a plugin that always throws ALONGSIDE the working sigdb plugin
		const analyzer = await new FlowrAnalyzerBuilder().setParser(ts)
			.unregisterPlugins(SigDbPluginName)
			.registerPlugins(new ThrowingVersionsPlugin(), new FlowrAnalyzerPackageVersionsSigDbPlugin(db))
			.build();
		analyzer.addRequest('library(stats)\narima()');
		const verbose = process.env['FLOWR_VERBOSE'] === 'true';
		if(!verbose) {
			setMinLevelOfAllLogs(LogLevel.Fatal);
		}
		try {
			// the whole analysis still completes and stats still resolves -- the throw was contained to its plugin
			const df = await analyzer.dataflow();
			expect(callResolvesTo(df, 'arima', 'stats', 'arima')).toBe(true);
		} finally {
			if(!verbose) {
				setMinLevelOfAllLogs(LogLevel.Error);
			}
		}
	});
}));

describe('sigdb source mounting: preload survives re-registration', withTreeSitter(ts => {
	test(label('a preloaded .br bundle is not lost when the plugin is re-registered (process)', ['library-loading'], ['dataflow']), async() => {
		const dir = sigTmpDir('link-sigdb-');
		const b = new SigDbBuilder();
		b.addPackage('cranpkg', { latest: '1.0.0', downloads: 5 });
		b.addVersion('cranpkg', '1.0.0', ver([expFn('cranfn')]));
		await writeSignatureDb(path.join(dir, 'db'), b.build({ date: '2026-05-23', generated: 0 }));
		const brPath = path.join(dir, `db${SigDbExt}.br`);   // the `.br` fallback is always written; only preload() can open a `.br` shard (loadSync cannot)

		// control: WITHOUT preload the .br cannot be mounted synchronously, so cranpkg does not resolve
		const noPreload = await analyze(ts, 'library(cranpkg)\ncranfn()', brPath as unknown as PackageSignatureSource);
		expect(hasBuiltIn(noPreload.df, 'cranpkg', 'cranfn')).toBe(false);

		// with preload the .br is mounted; re-registering the SAME instance (build -> process()) must keep it
		const plugin = new FlowrAnalyzerPackageVersionsSigDbPlugin(brPath);
		await plugin.preload();
		const analyzer = await new FlowrAnalyzerBuilder().setParser(ts)
			.unregisterPlugins(SigDbPluginName).registerPlugins(plugin).build();
		analyzer.addRequest('library(cranpkg)\ncranfn()');
		const df = await analyzer.dataflow();
		expect(hasBuiltIn(df, 'cranpkg', 'cranfn')).toBe(true);   // preloaded bundle survived process()
	});
}));

describe('sigdb system: the assumed R version gates which base packages are attached', withTreeSitter(ts => {
	/** a db whose base package `parallel` mirrors reality: it only became R-core in R 2.14.0 (per the base-package store) */
	function dbWithParallel(): SigDatabase {
		return fakeSigDb({ parallel: [expFn('mclapply')] });
	}

	function linkBaseAt(rVersion: string): FlowrConfig {
		return FlowrConfig.amend(FlowrConfig.default(), c => {
			c.solver.sigdb.linkBaseR = true;
			c.solver.sigdb.assumedRVersion = rVersion;
		});
	}

	test(label('parallel attaches for R 4.5 but not for R 2.10 (it predates the package in core)', ['library-loading', 'search-path'], ['dataflow']), async() => {
		const db = dbWithParallel();
		// R 4.5.0: `parallel` is a base package -> its export is attached and the bare call resolves
		const modern = await analyze(ts, 'mclapply(x)', db, linkBaseAt('4.5.0'));
		expect(modern.analyzer.inspectContext().resolvedRVersion).toBe('4.5.0');
		expect(hasBuiltIn(modern.df, 'parallel', 'mclapply')).toBe(true);
		// R 2.10.0: `parallel` was not yet part of R core, so the base-package list excludes it -> nothing attached
		const ancient = await analyze(ts, 'mclapply(x)', db, linkBaseAt('2.10.0'));
		expect(ancient.analyzer.inspectContext().resolvedRVersion).toBe('2.10.0');
		expect(hasBuiltIn(ancient.df, 'parallel', 'mclapply')).toBe(false);
	});
}));

describe('assumed-R fallback when the version predates every recorded core release', withTreeSitter(ts => {
	test(label('falls back to the closest supported version and logs it once as info', ['library-loading', 'search-path'], ['dataflow']), async() => {
		const db = buildDb();   // stats shipped in R 4.4.0 and 4.5.0
		const ancient = FlowrConfig.amend(FlowrConfig.default(), c => {
			c.solver.sigdb.assumedRVersion = '3.0.0';   // older than the earliest recorded (4.4.0)
		});
		const infoSpy = vi.spyOn(sigDbLog, 'info');
		const { df, analyzer } = await analyze(ts, 'library(stats)\narima()', db, ancient);
		expect(analyzer.inspectContext().resolvedRVersion).toBe('3.0.0');
		// arima is present in the closest (earliest, 4.4.0) release, so resolution still succeeds
		expect(callResolvesTo(df, 'arima', 'stats', 'arima')).toBe(true);
		expect(infoSpy).toHaveBeenCalledWith(expect.stringContaining('predates the earliest recorded core release of stats'));
		infoSpy.mockRestore();
	});
}));

describe('sigdb system: rich package information is available end-to-end', withTreeSitter(ts => {
	/** a database whose single package carries exports, per-function signatures, call graphs AND declared dependencies */
	function richDb(): SigDatabase {
		const b = new SigDbBuilder();
		b.addPackage('richpkg', { latest: '1.2.3', downloads: 9 });
		b.addVersion('richpkg', '1.2.3', {
			cran:      true,
			functions: [
				{ name:   'greet', props:  FnProp.Exported, params: [
					{ name: 'name', props: ArgProp.NoDefault | ArgProp.Forced },
					{ name: 'greeting', default: '"hi"' },
					{ name: '...' }
				], callees: ['cat', 'paste'], file: 'R/greet.R', line: 1 },
				{ name: 'helper', props: 0, params: [{ name: 'x' }], callees: [], file: 'R/util.R', line: 3 }
			],
			dependencies: [
				{ name: 'utils', type: DepType.Imports, constraint: '>= 2.0' },
				{ name: 'methods', type: DepType.Depends }
			]
		});
		return SigDatabase.fromMemory(b.build({ date: '2026-05-23', generated: 0 }));
	}

	test(label('an argument the signature surely forces misses what is defined after the call', ['library-loading', 'formals-promises'], ['dataflow']), async() => {
		const { df } = await analyze(ts, 'library(richpkg)\nx <- 1\ng <- greet(x, x)\nx <- 5\ng()', richDb());
		const idMap = df.graph.idMap as AstIdMap;
		const linesRead = (criterion: SlicingCriterion) => Dataflow.targetsOf(df.graph, SlicingCriterion.parse(criterion, idMap), EdgeType.Reads).map(t => SourceRange.getStartLine(idMap.get(t)?.location));
		expect(linesRead('3:12')).toEqual([2]);
		expect(linesRead('3:15')).toEqual([2, 4]);
	});

	test(label('the analyzer resolves library() from the database, which also exposes signatures, call graphs and dependencies', ['library-loading', 'search-path'], ['dataflow']), async() => {
		const db = richDb();

		// (1) end-to-end through the analyzer: library(richpkg) attaches the exported function, not the internal helper
		const { df, analyzer } = await analyze(ts, 'library(richpkg)\ngreet()\nhelper()', db);
		expect(hasBuiltIn(df, 'richpkg', 'greet')).toBe(true);
		expect(callResolvesTo(df, 'greet', 'richpkg', 'greet')).toBe(true);
		expect(hasBuiltIn(df, 'richpkg', 'helper')).toBe(false);   // internal (not exported) -> not attached

		// (2) the analyzer's dependency view surfaces the resolved exports + version
		const dep = analyzer.inspectContext().deps.getDependency('richpkg');
		expect(dep?.namespaceInfo?.exportedSymbols).toContain('greet');
		expect(dep?.resolvedVersion).toBe('1.2.3');

		// (3) the mounted database exposes the rich per-function view: signature (forced/optional/default) + call graph
		const greet = (db.functions('richpkg') ?? []).find(f => f.name === 'greet');
		expect(greet?.exported).toBe(true);
		expect(greet?.signature.map(p => p.name)).toEqual(['name', 'greeting', '...']);
		expect(greet?.signature[0]).toMatchObject({ name: 'name', props: ArgProp.Forced | ArgProp.NoDefault });
		expect(greet?.signature[1]).toMatchObject({ name: 'greeting', props: 0, default: '"hi"' });
		expect(greet?.callees).toEqual(['cat', 'paste']);

		// (4) ...and the declared DESCRIPTION dependencies with their version qualifiers (order-independent)
		expect([...(db.dependencies('richpkg') ?? [])].sort((a, b) => a.name.localeCompare(b.name))).toEqual([
			{ name: 'methods', type: DepType.Depends },
			{ name: 'utils', type: DepType.Imports, constraint: '>= 2.0' }
		]);
		db.close();
	});
}));

describe('version selection for a constrained CRAN dependency (solver.sigdb.versionSelection / versionOverrides)', withTreeSitter(ts => {
	/** a CRAN package `multi` stored in three dated releases (1.0.0, 1.5.0, 2.0.0) so versions can be enumerated */
	function multiVersionDb(): SigDatabase {
		const b = new SigDbBuilder();
		const day = (d: string) => new Date(d).getTime();
		b.addPackage('multi', { latest: '2.0.0', downloads: 7 });
		b.addVersion('multi', '1.0.0', { cran: true, functions: [expFn('mfn')], date: day('2020-01-01') });
		b.addVersion('multi', '1.5.0', { cran: true, functions: [expFn('mfn')], date: day('2021-01-01') });
		b.addVersion('multi', '2.0.0', { cran: true, functions: [expFn('mfn')], date: day('2022-01-01') });
		return SigDatabase.fromMemory(b.build({ date: '2026-05-23', generated: 0 }));
	}

	async function resolvedMultiVersion(constraint: string, config?: FlowrConfig): Promise<string | undefined> {
		const analyzer = await sigdbAnalyzer(ts, multiVersionDb(), config);
		const dir = writePackageProject('link-vsel-', `Imports: multi (${constraint})\n`, 'library(multi)\nmfn()\n');
		analyzer.addRequest('file://' + dir);
		await analyzer.dataflow();
		return analyzer.inspectContext().deps.getDependency('multi')?.resolvedVersion;
	}

	function selectionConfig(selection: VersionSelection, overrides?: Record<string, string>): FlowrConfig {
		return FlowrConfig.amend(FlowrConfig.default(), c => {
			c.solver.sigdb.versionSelection = selection;
			if(overrides) {
				c.solver.sigdb.versionOverrides = overrides;
			}
		});
	}

	function versionCase(name: string, constraint: string, config: FlowrConfig | undefined, expected: string) {
		test(label(name, ['library-loading'], ['dataflow']), async() => {
			expect(await resolvedMultiVersion(constraint, config)).toBe(expected);
		});
	}

	versionCase('the default (newest) resolves a `>=` constraint to the latest satisfying version', '>= 1.2.0', undefined, '2.0.0');
	versionCase('newest is explicit and resolves the same way', '>= 1.2.0', selectionConfig(VersionSelection.Newest), '2.0.0');
	versionCase('oldest resolves a `>=` constraint to the lowest satisfying version', '>= 1.2.0', selectionConfig(VersionSelection.Oldest), '1.5.0');
	versionCase('oldest still respects the lower bound', '>= 0.5.0', selectionConfig(VersionSelection.Oldest), '1.0.0');
	/* 1.0.0 does NOT satisfy `>= 1.2.0`, yet the override wins over both the constraint and the newest policy */
	versionCase('a per-package override forces an exact version (newest policy)', '>= 1.2.0', selectionConfig(VersionSelection.Newest, { multi: '1.0.0' }), '1.0.0');
	versionCase('a per-package override forces an exact version (oldest policy)', '>= 1.2.0', selectionConfig(VersionSelection.Oldest, { multi: '2.0.0' }), '2.0.0');
	/* the tree-sitter parser exposes no installedPackageVersions, so `system` gracefully falls back to newest */
	versionCase('system selection with no R available falls back to newest-satisfying', '>= 1.2.0', selectionConfig(VersionSelection.System), '2.0.0');

	/* `current` and `history` are databases of their own, with the older releases only in the latter */
	test.for<[name: string, selection: VersionSelection, installed: string | undefined, constraint: string, expected: string, override?: string]>([
		['newest takes the first database that fits', VersionSelection.Newest, undefined, '>= 1.2.0', '2.0.0'],
		['newest goes on to the next one if none fits', VersionSelection.Newest, undefined, '< 2.0.0', '1.5.0'],
		['oldest looks at all of them', VersionSelection.Oldest, undefined, '>= 1.2.0', '1.5.0'],
		['system finds the installed version in a later one', VersionSelection.System, '1.0.0', '>= 1.2.0', '1.0.0'],
		['system falls back to newest for an unknown version', VersionSelection.System, '0.1.0', '>= 1.2.0', '2.0.0'],
		['an override finds its version in a later one', VersionSelection.Newest, undefined, '>= 1.2.0', '1.0.0', '1.0.0']
	])('over several databases: %s', async([, selection, installed, constraint, expected, override]) => {
		const only = (...versions: string[]) => {
			const b = new SigDbBuilder();
			b.addPackage('multi', { latest: versions[versions.length - 1], downloads: 7 });
			for(const v of versions) {
				b.addVersion('multi', v, { cran: true, functions: [expFn('mfn')] });
			}
			return SigDatabase.fromMemory(b.build({ date: '2026-05-23', generated: 0 }));
		};
		const plugin = new FlowrAnalyzerPackageVersionsSigDbPlugin(only('2.0.0'), only('1.0.0', '1.5.0'));
		if(installed !== undefined) {
			(plugin as unknown as { installedVersions: ReadonlyMap<string, string> }).installedVersions = new Map([['multi', installed]]);
		}
		const analyzer = await testAnalyzerBuilder(ts, { config: selectionConfig(selection, override === undefined ? undefined : { multi: override }), sigDb: false }).registerPlugins(plugin).build();
		analyzer.addRequest('file://' + writePackageProject('link-several-', `Imports: multi (${constraint})\n`, 'library(multi)\nmfn()\n'));
		await analyzer.dataflow();
		expect(analyzer.inspectContext().deps.getDependency('multi')?.resolvedVersion).toBe(expected);
	});
}));

describe('auto-attach the project\'s declared DESCRIPTION dependencies (solver.sigdb.linkDescriptionDependencies)', withTreeSitter(ts => {
	async function analyzeProject(dir: string, config?: FlowrConfig) {
		const analyzer = await sigdbAnalyzer(ts, buildDb(), config);
		analyzer.addRequest('file://' + dir);
		return { df: await analyzer.dataflow(), analyzer };
	}

	function linkDescConfig(loadProjectDependencies = true): FlowrConfig {
		return FlowrConfig.amend(FlowrConfig.default(), c => {
			c.solver.sigdb.linkDescriptionDependencies = true;
			c.solver.sigdb.loadProjectDependencies = loadProjectDependencies;
		});
	}

	test(label('a bare call to a DESCRIPTION-imported package export resolves to its namespace without library()', ['library-loading', 'search-path'], ['dataflow']), async() => {
		// mypkg Imports cranpkg (which the db resolves, exporting cranfn); foo.R calls cranfn() with NO library()
		const dir = writePackageProject('link-desc-', 'Imports: cranpkg\n', 'cranfn()\n');
		const { df } = await analyzeProject(dir, linkDescConfig());
		expect(callResolvesTo(df, 'cranfn', 'cranpkg', 'cranfn')).toBe(true);
		expect(namespaceEnv(df, 'cranpkg')?.memory.has('cranfn')).toBe(true);
	});

	test(label('the attach is off by default: the same bare call does not resolve to the namespace', ['library-loading'], ['dataflow']), async() => {
		const dir = writePackageProject('link-desc-', 'Imports: cranpkg\n', 'cranfn()\n');
		const { df } = await analyzeProject(dir);   // default config: linkDescriptionDependencies off
		expect(callResolvesTo(df, 'cranfn', 'cranpkg', 'cranfn')).toBe(false);
		expect(namespaceEnv(df, 'cranpkg')).toBeUndefined();
	});

	test(label('solver.sigdb.loadProjectDependencies: false stops the declared dependency from being loaded or attached', ['library-loading'], ['dataflow']), async() => {
		const dir = writePackageProject('link-desc-', 'Imports: cranpkg\n', 'cranfn()\n');
		// even with the attach flag on, disabling loading means cranpkg is never read from the DESCRIPTION
		const { df, analyzer } = await analyzeProject(dir, linkDescConfig(false));
		expect(analyzer.inspectContext().deps.getDependencies().map(d => d.name)).not.toContain('cranpkg');
		expect(callResolvesTo(df, 'cranfn', 'cranpkg', 'cranfn')).toBe(false);
		expect(namespaceEnv(df, 'cranpkg')).toBeUndefined();
	});

	test(label('with loading enabled the declared dependency is present in the dependency context', ['library-loading'], ['dataflow']), async() => {
		const dir = writePackageProject('link-desc-', 'Imports: cranpkg\n', 'cranfn()\n');
		const { analyzer } = await analyzeProject(dir, linkDescConfig());
		expect(analyzer.inspectContext().deps.getDependencies().map(d => d.name)).toContain('cranpkg');
	});

	describe('Packages attached alongside', () => {
		/** `dependent` depends on `carrier`, and `tidyverse` stands for a meta-package attaching a core set */
		function attachDb(): SigDatabase {
			const b = new SigDbBuilder();
			b.addPackage('carrier', { latest: '1.0.0' });
			b.addVersion('carrier', '1.0.0', ver([expFn('carried')]));
			b.addPackage('hidden', { latest: '1.0.0' });
			b.addVersion('hidden', '1.0.0', ver([expFn('hiddenfn')]));
			b.addPackage('dependent', { latest: '1.0.0' });
			b.addVersion('dependent', '1.0.0', { ...ver([expFn('dependentfn')]),
				dependencies: [{ name: 'carrier', type: DepType.Depends }, { name: 'hidden', type: DepType.Suggests }] });
			b.addPackage('dplyr', { latest: '1.0.0' });
			b.addVersion('dplyr', '1.0.0', ver([expFn('mutate')]));
			b.addPackage('tidyverse', { latest: '2.0.0' });
			b.addVersion('tidyverse', '2.0.0', { ...ver([expFn('tidyverse_update')]),
				dependencies: [{ name: 'dplyr', type: DepType.Imports }] });
			return SigDatabase.fromMemory(b.build({ date: '2026-05-23', generated: 0 }));
		}

		function attachCase(name: string, code: string, checks: readonly (readonly [callName: string, pkg: string, fn: string, expected: boolean])[]) {
			test(label(name, ['library-loading', 'search-path'], ['dataflow']), async() => {
				const { df } = await analyze(ts, code, attachDb());
				for(const [callName, pkg, fn, expected] of checks) {
					expect(callResolvesTo(df, callName, pkg, fn)).toBe(expected);
				}
			});
		}

		attachCase('what a package depends on is attached with it, what it only suggests is not', 'library(dependent)\ncarried()\nhiddenfn()',
			[['carried', 'carrier', 'carried', true], ['hiddenfn', 'hidden', 'hiddenfn', false]]);
		attachCase('a meta-package attaches the core set no metadata states', 'library(tidyverse)\nmutate(d)', [['mutate', 'dplyr', 'mutate', true]]);
		attachCase('loading a namespace attaches nothing alongside', 'requireNamespace("dependent")\ncarried()', [['carried', 'carrier', 'carried', false]]);
	});
}));

describe('R attaches its startup packages below whatever the code attaches', withTreeSitter(ts => {
	/** `stats` and `base` (both attached on startup) share the export `mask` with two plain CRAN packages */
	function maskDb(): SigDatabase {
		return fakeSigDb({ base: [expFn('mask')], stats: [expFn('mask')], maskpkg: [expFn('mask')], otherpkg: [expFn('mask')] });
	}

	/* title, code, and the qualified name `mask()` must resolve to (undefined if it must stay unresolved) */
	const MaskCases: readonly [string, string, string | undefined][] = [
		['library(maskpkg) then library(stats) leaves stats below maskpkg', 'library(maskpkg)\nlibrary(stats)\nmask()', 'maskpkg::mask'],
		['library(maskpkg) then library(base) leaves base below maskpkg', 'library(maskpkg)\nlibrary(base)\nmask()', 'maskpkg::mask'],
		['re-attaching base does not stop maskpkg attached after it', 'library(base)\nlibrary(maskpkg)\nmask()', 'maskpkg::mask'],
		['re-attaching stats does not stop maskpkg attached after it', 'library(stats)\nlibrary(maskpkg)\nmask()', 'maskpkg::mask'],
		['a startup package still brings its exports into scope', 'library(stats)\nmask()', 'stats::mask'],
		['re-attaching maskpkg is a no-op, otherpkg attached after it stays on top', 'library(maskpkg)\nlibrary(otherpkg)\nlibrary(maskpkg)\nmask()', 'otherpkg::mask'],
		['attaching otherpkg then maskpkg puts maskpkg on top', 'library(otherpkg)\nlibrary(maskpkg)\nmask()', 'maskpkg::mask'],
		['a global binding made before the attach still wins', 'library(maskpkg)\nmask <- function(x) x\nmask()', undefined],
		['a global binding made after the attach still wins', 'mask <- function(x) x\nlibrary(maskpkg)\nmask()', undefined],
		['the attach is looked up when the body runs', 'f <- function() mask()\nlibrary(maskpkg)\nf()', 'maskpkg::mask'],
		['the attach is not leaked into a sibling scope', 'f <- function() { library(maskpkg) }\ng <- function() mask()\ng()', undefined],
	];
	test.each(MaskCases.map(([title, code, expected]) =>
		[label(title, ['library-loading', 'search-path'], ['dataflow']), code, expected] as const
	))('%s', async(_title, code, expected) => {
		expect(qualifiedName(await analyze(ts, code, maskDb()), 'mask')).toBe(expected);
	});
}));

describe('S3 dispatch through a generic only the signature database knows', withTreeSitter(ts => {
	/* `toString` dispatches like `length` does, but flowR knows it is generic only from the database (checked against R) */
	test(label('the method of the generic stays in the slice', ['oop-s3-dispatch'], ['slice']), async() => {
		const analyzer = await sigdbAnalyzer(ts, fakeSigDb({ base: [{ ...expFn('toString'), props: FnProp.Exported | FnProp.Generic }] }));
		analyzer.addRequest('toString.zz <- function(x, ...) "ZZ"\no <- structure(1, class = "zz")\nv <- toString(o)');
		const sliced = await analyzer.query([{ type: 'static-slice', criteria: ['3@v'] }]);
		expect((Object.values(sliced['static-slice'].results)[0] as { reconstruct: { code: string } }).reconstruct.code).toContain('toString.zz <- function(x, ...) "ZZ"');
	});
}));

describe('an S4 method on a primitive does not shadow base', withTreeSitter(ts => {
	/* as a database built before R's rule was known stores lubridate: `+` flagged both exported and an S4 method */
	const s4 = (name: string) => ({ ...expFn(name), props: FnProp.Exported | FnProp.S4Method });
	const db = () => fakeSigDb({
		base:  [expFn('print')],
		lubri: [s4('+'), s4('['), s4('$'), s4('show'), expFn('log'), expFn('ymd')]
	});
	const code = 'library(lubri)\nx <- 1 + 2\ny <- list(a = 1)[1]\nz <- list(a = 1)$a\nymd(x)\nlog(x)\nshow(x)';

	test.each([
		['+', 'base::+'], ['[', 'base::['], ['$', 'base::$'],
		/* a method on a closure generic is the generic R exports, and a closure named like a primitive is an export */
		['show', 'lubri::show'], ['log', 'lubri::log'], ['ymd', 'lubri::ymd']
	] as const)(label('%s resolves to %s', ['library-loading', 'search-path', 'oop-s4'], ['dataflow']), async(name, expected) => {
		const res = await analyze(ts, code, db());
		expect(qualifiedName(res, name)).toBe(expected);
		expect(hasBuiltIn(res.df, 'lubri', name)).toBe(expected.startsWith('lubri'));
	});
}));
