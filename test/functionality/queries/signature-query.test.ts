import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { withTreeSitter } from '../_helper/shell';
import { label } from '../_helper/label';
import { FlowrAnalyzerBuilder } from '../../../src/project/flowr-analyzer-builder';
import { FlowrAnalyzerPackageVersionsSigDbPlugin, SigDbPluginName } from '../../../src/project/plugins/package-version-plugins/flowr-analyzer-package-versions-sigdb-plugin';
import { SigDatabase, getSharedSigSourceSync } from '../../../src/project/sigdb/reader';
import { SigDbBuilder, writeShardedDatabase, writeSignatureDb } from '../../../src/project/sigdb/build';
import { defaultSigDbPaths } from '../../../src/project/sigdb/manifest';
import { writeCodecs } from '../../../src/project/sigdb/codec';
import { SigDbExt, FnProp, MaxDefaultLength, type SigFunctionInfo } from '../../../src/project/sigdb/schema';
import { executeQueries, Query, asciiSummaryOfQueryResult } from '../../../src/queries/query';
import { ArgProp } from '../../../src/dataflow/environments/built-in-props';
import { BuiltInIndex } from '../../../src/dataflow/environments/query-fn-props';
import { ansiFormatter } from '../../../src/util/text/ansi';
import { SignatureQueryDefinition, type SignatureQuery } from '../../../src/queries/catalog/signature-query/signature-query-format';
import { FlowrConfig } from '../../../src/config';
import { replCompleter } from '../../../src/cli/repl/core';
import { signatureFunctionInfo, signaturePackageInfo, cranMirrorSourceUrl, rSourceRef, signatureQueryCompleter } from '../../../src/queries/catalog/signature-query/signature-query-executor';
import { withGuards } from '../../../src/project/sigdb/guarded-source';
import { RBaseGuardsVersion } from '../../../src/data/r-base-guards.generated';
import fs from 'fs';
import os from 'os';
import path from 'path';

const fn = (name: string, opts: Partial<SigFunctionInfo> = {}): SigFunctionInfo => ({
	name, props: FnProp.Exported, params: [], callees: [], line: 1, ...opts
});

/** an in-memory database: a CRAN package `mypkg` with a located function, and a base package `base` */
async function buildDb(dir: string): Promise<SigDatabase> {
	const b = new SigDbBuilder();
	b.addPackage('mypkg', { latest: '1.0.0', downloads: 5 });
	b.addVersion('mypkg', '1.0.0', {
		cran:         true,
		dependencies: [{ name: 'rlang', type: 1 /* Imports */, constraint: '>= 1.0.0' }],
		functions:    [fn('foo', {
			params:  [{ name: 'a', props: ArgProp.NoDefault | ArgProp.Forced }, { name: 'b', default: '2' }],
			callees: ['bar'],
			file:    'R/foo.R',
			line:    5
		}), fn('bar', { file: 'R/foo.R', line: 20 }),
		// `print` is an S3 generic; its registered method `print.myclass` (the s3-method flag) lives in the same package
		fn('print', { file: 'R/print.R', line: 1 }),
		fn('print.myclass', { props: FnProp.Exported | FnProp.S3Method, file: 'R/print.R', line: 8 })]
	});
	b.addPackage('base', { latest: '4.5.3', core: true });
	b.addVersion('base', '4.5.3', { cran: false, functions: [fn('paste2', { file: 'R/paste.R', line: 10 }), fn('%*%', { file: 'R/matmul.R', line: 3 })] });
	// a multi-version CRAN package (dated, so every version is enumerable) for version exact/glob/range tests
	b.addPackage('multi', { latest: '2.1.0', downloads: 3 });
	b.addVersion('multi', '1.0.0', { cran: true, date: Date.UTC(2020, 0, 1), functions: [fn('m1')] });
	b.addVersion('multi', '2.0.0', { cran: true, date: Date.UTC(2021, 0, 1), functions: [fn('m2')] });
	// `trunc_fn`'s default is longer than MaxDefaultLength (10), so it is stored truncated with a `…` marker
	const multi21 = [fn('m2'), fn('m21'), fn('trunc_fn', { params: [{ name: 'cfg', default: 'list(a=1,b=2,c=3)' }] })];
	b.addVersion('multi', '2.1.0', { cran: true, date: Date.UTC(2022, 0, 1), functions: multi21 });
	await writeSignatureDb(path.join(dir, 'db'), b.build({ date: '2026-05-23', generated: 0 }));
	return SigDatabase.open(path.join(dir, `db${SigDbExt}`));
}

describe('SigDb Query', { concurrent: false }, withTreeSitter(parser => {
	let tmp: string;
	let db: SigDatabase;
	let prevSigDb: string | undefined;
	let prevDisable: string | undefined;

	beforeAll(async() => {
		tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'flowr-sigdb-query-'));
		db = await buildDb(tmp);
		// point the query's source resolution at just our temp database
		prevSigDb = process.env.FLOWR_SIGDB;
		prevDisable = process.env.FLOWR_DISABLE_DEFAULT_SIGDB;
		process.env.FLOWR_SIGDB = path.join(tmp, `db${SigDbExt}`);
		process.env.FLOWR_DISABLE_DEFAULT_SIGDB = '1';
	});
	afterAll(() => {
		db?.close();
		process.env.FLOWR_SIGDB = prevSigDb;
		if(prevDisable === undefined) {
			delete process.env.FLOWR_DISABLE_DEFAULT_SIGDB;
		} else {
			process.env.FLOWR_DISABLE_DEFAULT_SIGDB = prevDisable;
		}
		fs.rmSync(tmp, { recursive: true, force: true });
	});

	describe('capability: individual function info', () => {
		test('a located CRAN function yields its signature, location and CRAN-mirror link', () => {
			const info = signatureFunctionInfo(db, 'mypkg', 'foo');
			expect(info).toBeDefined();
			expect(info?.exported).toBe(true);
			expect(info?.version).toBe('1.0.0');
			expect(info?.parameters).toEqual([
				{ name: 'a', props: ArgProp.NoDefault | ArgProp.Forced },
				{ name: 'b', props: 0, default: '2' }
			]);
			expect(info?.callees).toEqual(['bar']);
			expect(info?.file).toBe('R/foo.R');
			expect(info?.line).toBe(5);
			expect(info?.sourceUrl).toBe('https://github.com/cran/mypkg/blob/1.0.0/R/foo.R#L5');
			expect(info?.docUrl).toBe('https://rdrr.io/cran/mypkg/man/foo.html');
		});

		test('an unknown function yields undefined', () => {
			expect(signatureFunctionInfo(db, 'mypkg', 'nope')).toBeUndefined();
		});

		test('the rdrr doc link uses the Rd help topic when it differs from the function name', async() => {
			const b = new SigDbBuilder();
			b.addPackage('topicpkg', { latest: '1.0.0', downloads: 1 });
			b.addVersion('topicpkg', '1.0.0', { cran: true, functions: [fn('filter', { topic: 'dplyr-filter' })] });
			const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'flowr-sig-topic-'));
			await writeSignatureDb(path.join(dir, 'db'), b.build({ date: '2026-05-23', generated: 0 }));
			const src = await SigDatabase.open(path.join(dir, `db${SigDbExt}`));
			expect(signatureFunctionInfo(src, 'topicpkg', 'filter')?.docUrl).toBe('https://rdrr.io/cran/topicpkg/man/dplyr-filter.html');
			src.close();
			fs.rmSync(dir, { recursive: true, force: true });
		});

		test('a proven-undocumented (no-doc) function carries no doc link', async() => {
			const b = new SigDbBuilder();
			b.addPackage('ndpkg', { latest: '1.0.0', downloads: 1 });
			b.addVersion('ndpkg', '1.0.0', { cran:      true, functions: [
				fn('documented'),
				fn('secret', { props: FnProp.Exported | FnProp.NoDoc })
			] });
			const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'flowr-sig-nodoc-'));
			await writeSignatureDb(path.join(dir, 'db'), b.build({ date: '2026-05-23', generated: 0 }));
			const src = await SigDatabase.open(path.join(dir, `db${SigDbExt}`));
			expect(signatureFunctionInfo(src, 'ndpkg', 'documented')?.docUrl).toBe('https://rdrr.io/cran/ndpkg/man/documented.html');
			expect(signatureFunctionInfo(src, 'ndpkg', 'secret')?.docUrl).toBeUndefined();
			src.close();
			fs.rmSync(dir, { recursive: true, force: true });
		});

		test('a base function carries what a call of it has to fulfill, read off R', async() => {
			const b = new SigDbBuilder();
			b.addPackage('utils', { latest: '4.5.0', core: true });
			b.addVersion('utils', '4.5.0', { cran: false, functions: [fn('combn'), fn('unknownToFlowr')] });
			const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'flowr-sig-guards-'));
			await writeSignatureDb(path.join(dir, 'db'), b.build({ date: '2026-05-23', generated: 0 }));
			const src = withGuards(await SigDatabase.open(path.join(dir, `db${SigDbExt}`)));
			const combn = src.functionByName('utils', 'combn');
			expect(combn?.guards?.formals?.m?.bounds).toEqual({ length: [1, 1], value: [0, null] });
			expect(combn?.guards?.origin?.r).toBe(RBaseGuardsVersion);
			expect(src.functions('utils')?.find(f => f.name === 'unknownToFlowr')?.guards).toBeUndefined();
			expect(signatureFunctionInfo(src, 'utils', 'combn')?.guards?.required).toEqual(combn?.guards?.required);
		});

		test('an S3 method links back to its generic (same package and base R)', async() => {
			const b = new SigDbBuilder();
			b.addPackage('base', { latest: '4.5.0' });
			b.addVersion('base', '4.5.0', { cran: false, functions: [fn('print')] });
			b.addPackage('s3pkg', { latest: '1.0.0', downloads: 1 });
			b.addVersion('s3pkg', '1.0.0', { cran:      true, functions: [
				fn('summary'),
				fn('summary.thing', { props: FnProp.Exported | FnProp.S3Method }),
				fn('print.thing', { props: FnProp.Exported | FnProp.S3Method }),
				fn('plain'),
				fn('data.frame') // a non-method whose prefix `data` is absent: no s3-method flag, so no bogus backlink
			] });
			const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'flowr-sig-s3-'));
			await writeSignatureDb(path.join(dir, 'db'), b.build({ date: '2026-05-23', generated: 0 }));
			const src = await SigDatabase.open(path.join(dir, `db${SigDbExt}`));
			expect(signatureFunctionInfo(src, 's3pkg', 'summary.thing')?.s3method).toEqual({ generic: 'summary', class: 'thing', package: 's3pkg' });
			expect(signatureFunctionInfo(src, 's3pkg', 'print.thing')?.s3method).toEqual({ generic: 'print', class: 'thing', package: 'base' });
			expect(signatureFunctionInfo(src, 's3pkg', 'plain')?.s3method).toBeUndefined();
			expect(signatureFunctionInfo(src, 's3pkg', 'data.frame')?.s3method).toBeUndefined(); // not registered -> no backlink
			src.close();
			fs.rmSync(dir, { recursive: true, force: true });
		});

		test('an S4 group member names its group, and the group entry answers for a member of its own', async() => {
			const b = new SigDbBuilder();
			b.addPackage('s4pkg', { latest: '1.0.0', downloads: 1 });
			b.addVersion('s4pkg', '1.0.0', { cran:      true, functions: [
				fn('Math', { props: FnProp.Exported | FnProp.NoDoc }),
				fn('sqrt', { props: FnProp.Exported | FnProp.NoDoc }),
				fn('plain')
			] });
			const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'flowr-sig-s4-'));
			await writeSignatureDb(path.join(dir, 'db'), b.build({ date: '2026-05-23', generated: 0 }));
			const src = await SigDatabase.open(path.join(dir, `db${SigDbExt}`));
			// an entry of its own: the group is named, but nothing was substituted for it
			expect(signatureFunctionInfo(src, 's4pkg', 'sqrt')?.s4group).toEqual({ group: 'Math' });
			// no entry of its own, so `Math` answers, under the name that was asked for
			const via = signatureFunctionInfo(src, 's4pkg', 'sin');
			expect(via?.name).toBe('sin');
			// the entry found is the group, so it also reports every member it answers for
			expect(via?.s4group?.group).toBe('Math');
			expect(via?.s4group?.viaGroup).toBe(true);
			expect(via?.s4group?.members).toContain('sin');
			expect(via?.s4group?.members).toContain('cumsum');
			expect(signatureFunctionInfo(src, 's4pkg', 'plain')?.s4group).toBeUndefined();
			// a name in no group finds nothing to fall back to
			expect(signatureFunctionInfo(src, 's4pkg', 'nowhere')).toBeUndefined();
			src.close();
			fs.rmSync(dir, { recursive: true, force: true });
		});

		test('a CRAN function carries a location and CRAN-mirror source link', () => {
			const info = signatureFunctionInfo(db, 'mypkg', 'foo');
			expect(info?.file).toBe('R/foo.R');
			expect(info?.sourceUrl).toBe('https://github.com/cran/mypkg/blob/1.0.0/R/foo.R#L5');
		});

		test('a base-R function links into the R sources mirror at its release branch', () => {
			const info = signatureFunctionInfo(db, 'base', 'paste2');
			expect(info?.file).toBe('R/paste.R');
			expect(info?.sourceUrl).toBe('https://github.com/wch/r-source/blob/R-4-5-branch/src/library/base/R/paste.R#L10');
			expect(info?.manUrl).toBe('https://github.com/wch/r-source/blob/R-4-5-branch/src/library/base/man/paste2.Rd');
			// base R goes to R's own manual: rdrr.io serves an older release, so anything newer is dead there
			expect(info?.docUrl).toBe('https://stat.ethz.ch/R-manual/R-devel/library/base/html/paste2.html');
		});

		test('a CRAN function links its help source at the queried version, unlike the rdrr.io link', () => {
			const info = signatureFunctionInfo(db, 'mypkg', 'foo');
			expect(info?.manUrl).toBe('https://github.com/cran/mypkg/blob/1.0.0/man/foo.Rd');
			expect(info?.docUrl).toBe('https://rdrr.io/cran/mypkg/man/foo.html');
		});

		test('an S3 generic lists its same-package dispatch targets by name', () => {
			const info = signatureFunctionInfo(db, 'mypkg', 'print');
			expect(info?.s3generic).toBe(true);
			expect(info?.s3methods).toEqual(['print.myclass']);
			// a non-generic is not flagged even though the bundled call graphs reach `UseMethod` transitively
			expect(signatureFunctionInfo(db, 'mypkg', 'foo')?.s3generic).toBeUndefined();
		});

		test('a parameter default longer than the cap is stored (and returned) truncated', () => {
			const info = signatureFunctionInfo(db, 'multi', 'trunc_fn');
			const cfg = info?.parameters.find(p => p.name === 'cfg');
			const full = 'list(a=1,b=2,c=3)';
			expect(full.length).toBeGreaterThan(MaxDefaultLength);
			expect(cfg?.default).toBe(full.slice(0, MaxDefaultLength) + '…');
		});

		test('the package view reports version, kind, mirror and dependencies', () => {
			const view = signaturePackageInfo(db, 'mypkg');
			expect(view?.version).toBe('1.0.0');
			expect(view?.cran).toBe(true);
			expect(view?.repoUrl).toBe('https://github.com/cran/mypkg');
			expect(view?.functionCount).toBe(4);
			expect(view?.dependencies).toEqual([{ type: 'imports', name: 'rlang', constraint: '>= 1.0.0' }]);
		});
	});

	describe('cranMirrorSourceUrl', () => {
		test('links to the version tag with a line anchor', () => {
			expect(cranMirrorSourceUrl('gg.plot', '1.2-3', 'R/a.R', 5)).toBe('https://github.com/cran/gg.plot/blob/1.2-3/R/a.R#L5');
		});
		test('falls back to HEAD without a version and omits the anchor without a line', () => {
			expect(cranMirrorSourceUrl('pkg', undefined, 'R/a.R')).toBe('https://github.com/cran/pkg/blob/HEAD/R/a.R');
		});
	});

	describe('rSourceRef', () => {
		test('an R version maps to its release-series branch, the mirror carrying no per-patch tag', () => {
			expect(rSourceRef('4.3.1')).toBe('R-4-3-branch');
			expect(rSourceRef('3.6')).toBe('R-3-6-branch');
		});
		test('an unknown or unparseable version falls back to trunk', () => {
			expect(rSourceRef(undefined)).toBe('trunk');
			expect(rSourceRef('devel')).toBe('trunk');
		});
	});

	describe('fromLine parser', () => {
		const parse = (line: string[]) => SignatureQueryDefinition.fromLine?.({} as never, line, {} as never).query;
		/** parse the space-separated `input` line and assert it yields exactly one signature query with `expected`'s fields */
		function sigParse(desc: string, input: string, expected: Partial<Omit<SignatureQuery, 'type'>>): void {
			test(desc, () => expect(parse(input.length ? input.split(' ') : [])).toEqual([{ type: 'signature', ...expected }]));
		}

		sigParse('parses package and function positionals', 'mypkg foo', { package: 'mypkg', function: 'foo' });
		sigParse('ignores unknown --flags (positional-only)', 'mypkg --all', { package: 'mypkg' });
		sigParse('an empty line yields a bare summary query', '', {});
		sigParse('parses the `pkg::fn` shorthand', 'ggplot2::ggplot', { package: 'ggplot2', function: 'ggplot' });
		sigParse('parses `pkg@version`', 'ggplot2@3.5.0', { package: 'ggplot2', version: '3.5.0' });
		sigParse('parses a date bound in the version position', 'ggplot2@<=2021.05', { package: 'ggplot2', version: '<=2021.05' });
		sigParse('parses `pkg@version::fn` together', 'ggplot2@3.5.0::aes', { package: 'ggplot2', function: 'aes', version: '3.5.0' });
		sigParse('an explicit second positional wins over the `::` function', 'ggplot2::ggplot aes', { package: 'ggplot2', function: 'aes' });
		sigParse('keeps glob wildcards in package/function/version', 'gg*@3.* geom_*', { package: 'gg*', function: 'geom_*', version: '3.*' });
		sigParse('keeps positionals when a stray --flag is present', 'gg* geom_* --full', { package: 'gg*', function: 'geom_*' });
		sigParse('parses --param and defaults the package to * so it searches everywhere', '--param fuzz', { package: '*', parameters: ['fuzz'] });
		sigParse('parses --required alongside a package', 'mypkg --required 3', { package: 'mypkg', requiredParameters: 3 });
		sigParse('parses --param with package and function positionals', 'mypkg * --param a', { package: 'mypkg', function: '*', parameters: ['a'] });
		sigParse('collects a repeated --param into a list', 'mypkg --param a --param b', { package: 'mypkg', parameters: ['a', 'b'] });
		sigParse('splits a comma-separated --param into a list', 'mypkg --param a,b', { package: 'mypkg', parameters: ['a', 'b'] });
		sigParse('a function literally named help is queried, not treated as the help command', 'utils help', { package: 'utils', function: 'help' });
		test('a leading `help` prints the help and yields no query', () => {
			const out = { stdout: () => undefined, formatter: ansiFormatter } as never;
			expect(SignatureQueryDefinition.fromLine?.(out, ['help'], {} as never).query).toEqual([]);
		});
	});

	async function runQuery(query: Parameters<typeof executeQueries>[1]) {
		const analyzer = await new FlowrAnalyzerBuilder().setParser(parser)
			.unregisterPlugins(SigDbPluginName)
			.registerPlugins(new FlowrAnalyzerPackageVersionsSigDbPlugin(db))
			.build();
		const res = await executeQueries({ analyzer }, query);
		return { analyzer, res };
	}

	test(label('--cg attaches a mermaid.live call-graph link to a single function', [], ['other']), async() => {
		const plain = (await runQuery([{ type: 'signature', package: 'mypkg', function: 'print' }])).res.signature;
		expect(plain.function?.callGraph).toBeUndefined();
		const withCg = (await runQuery([{ type: 'signature', package: 'mypkg', function: 'print', callGraph: true }])).res.signature;
		expect(withCg.function?.callGraph).toMatch(/^https:\/\/mermaid\.live\/view#base64:/);
	});

	test(label('the function query returns the located function with its mirror link', [], ['other']), async() => {
		const { analyzer, res } = await runQuery([{ type: 'signature', package: 'mypkg', function: 'foo' }]);
		const out = res.signature;
		expect(out.function?.name).toBe('foo');
		expect(out.function?.sourceUrl).toBe('https://github.com/cran/mypkg/blob/1.0.0/R/foo.R#L5');
		const ascii = await asciiSummaryOfQueryResult(ansiFormatter, 0, res, analyzer, [{ type: 'signature', package: 'mypkg', function: 'foo' }]);
		expect(ascii).toContain('R/foo.R:5');
		expect(ascii).toContain('https://github.com/cran/mypkg/blob/1.0.0/R/foo.R#L5');
	});

	test(label('the package query reports the package view', [], ['other']), async() => {
		const { res } = await runQuery([{ type: 'signature', package: 'mypkg' }]);
		expect(res.signature.package?.name).toBe('mypkg');
		expect(res.signature.package?.functionCount).toBe(4);
	});

	test(label('an unknown function reports a not-found message with suggestions', [], ['other']), async() => {
		const { res } = await runQuery([{ type: 'signature', package: 'mypkg', function: 'fo' }]);
		expect(res.signature.function).toBeUndefined();
		expect(res.signature.message).toContain('does not define');
		expect(res.signature.suggestions).toContain('foo');
	});

	test(label('a function without a package is searched in every package', [], ['other']), async() => {
		const { res } = await runQuery([{ type: 'signature', function: 'foo' }]);
		expect(res.signature.matches?.map(m => m.package)).toEqual(['mypkg']);
	});

	test(label('the summary lists the loaded packages', [], ['other']), async() => {
		const { res } = await runQuery([{ type: 'signature' }]);
		expect(res.signature.packageCount).toBeGreaterThanOrEqual(2);
		expect(res.signature.package).toBeUndefined();
	});

	test(label('a CRAN package view carries the CRAN page, mirror and grouped dependencies', [], ['other']), async() => {
		const { analyzer, res } = await runQuery([{ type: 'signature', package: 'mypkg' }]);
		expect(res.signature.package?.cranPage).toBe('https://cran.r-project.org/package=mypkg');
		expect(res.signature.package?.repoUrl).toBe('https://github.com/cran/mypkg');
		// the CI env is not a TTY, so stand in an OSC 8 capable terminal to exercise hyperlink emission
		const osc8Formatter: typeof ansiFormatter = {
			...ansiFormatter,
			hyperlink: (text, url) => `\x1b]8;;${url}\x07${text}\x1b]8;;\x07`
		};
		const ascii = await asciiSummaryOfQueryResult(osc8Formatter, 0, res, analyzer, [{ type: 'signature', package: 'mypkg' }]);
		// OSC 8 terminal hyperlinks are emitted for the CRAN page and the dependency
		expect(ascii).toContain('https://cran.r-project.org/package=mypkg');
		expect(ascii).toContain('https://cran.r-project.org/package=rlang');
		expect(ascii).toContain('imports');   // grouped dependency section
	});

	test(label('a base-R package has no CRAN page and reports an R-version range', [], ['other']), async() => {
		const { res } = await runQuery([{ type: 'signature', package: 'base' }]);
		expect(res.signature.package?.base).toBe(true);
		expect(res.signature.package?.cranPage).toBeUndefined();
		expect(res.signature.package?.repoUrl).toBeUndefined();
	});

	test(label('a glob package + function search returns matches, not a single view', [], ['other']), async() => {
		const { res } = await runQuery([{ type: 'signature', package: 'my*', function: 'foo' }]);
		expect(res.signature.function).toBeUndefined();
		expect(res.signature.matches?.map(m => `${m.package}::${m.name}`)).toEqual(['mypkg::foo']);
	});

	test(label('a glob function matches several functions in a package', [], ['other']), async() => {
		const { res } = await runQuery([{ type: 'signature', package: 'mypkg', function: 'print*' }]);
		const names = res.signature.matches?.map(m => m.name).sort();
		expect(names).toEqual(['print', 'print.myclass']);
	});

	test(label('a function name that reads like a glob is the function it names', [], ['other']), async() => {
		const { res } = await runQuery([{ type: 'signature', package: 'base', function: '%*%' }]);
		expect(res.signature.matches).toBeUndefined();
		expect(res.signature.function?.name).toBe('%*%');
		expect(res.signature.function?.line).toBe(3);
		// `*` is in no package's sources, but flowR models it itself, and that is an exact hit all the same
		const { res: times } = await runQuery([{ type: 'signature', package: 'base', function: '*' }]);
		expect(times.signature.matches).toBeUndefined();
		expect(times.signature.function?.name).toBe('*');
		expect(times.signature.function?.flowrOnly).toBe(true);
	});

	test(label('a wildcard name nothing carries verbatim stays a search', [], ['other']), async() => {
		const { res } = await runQuery([{ type: 'signature', package: 'base', function: 'pas*' }]);
		expect(res.signature.function).toBeUndefined();
		// what the database records; the built-in fallback adds `paste`/`paste0` alongside, marked `flowrOnly`
		expect(res.signature.matches?.filter(m => !m.flowrOnly).map(m => m.name)).toEqual(['paste2']);
	});

	test(label('a glob package with no function lists matching packages', [], ['other']), async() => {
		const { res } = await runQuery([{ type: 'signature', package: 'm*' }]);
		expect(res.signature.matches).toBeUndefined();
		expect(res.signature.packages?.map(p => p.name).sort()).toEqual(['multi', 'mypkg']);
	});

	test(label('a parameter-name filter keeps only functions that have it', [], ['other']), async() => {
		const { res } = await runQuery([{ type: 'signature', package: 'mypkg', function: '*', parameters: ['a'] }]);
		expect(res.signature.matches?.map(m => `${m.package}::${m.name}`)).toEqual(['mypkg::foo']);
	});

	test(label('a parameter filter previews the matched parameters on each hit', [], ['other']), async() => {
		const { res } = await runQuery([{ type: 'signature', package: 'mypkg', function: '*', parameters: ['a'] }]);
		expect(res.signature.matches?.[0]?.parameters).toEqual(['a', 'b']);
		expect(res.signature.matches?.[0]?.matchedParameters).toEqual(['a']);
		const onB = await runQuery([{ type: 'signature', package: 'mypkg', function: '*', parameters: ['b'] }]);
		expect(onB.res.signature.matches?.[0]?.parameters).toEqual(['a', 'b']);
		expect(onB.res.signature.matches?.[0]?.matchedParameters).toEqual(['b']);
	});

	test(label('multiple --param names must all match (position-independent)', [], ['other']), async() => {
		const both = await runQuery([{ type: 'signature', package: 'mypkg', function: '*', parameters: ['b', 'a'] }]);
		expect(both.res.signature.matches?.map(m => m.name)).toEqual(['foo']);
		expect(both.res.signature.matches?.[0]?.matchedParameters).toEqual(['a', 'b']);
		const none = await runQuery([{ type: 'signature', package: 'mypkg', function: '*', parameters: ['a', 'zzz'] }]);
		expect(none.res.signature.matches ?? []).toEqual([]);
		expect(none.res.signature.searched).toBe(4);
	});

	test(label('a required-parameter-count filter keeps only functions with that many', [], ['other']), async() => {
		const one = await runQuery([{ type: 'signature', package: 'mypkg', requiredParameters: 1 }]);
		expect(one.res.signature.matches?.map(m => m.name)).toEqual(['foo']);
		const zero = await runQuery([{ type: 'signature', package: 'mypkg', requiredParameters: 0 }]);
		expect(zero.res.signature.matches?.map(m => m.name).sort()).toEqual(['bar', 'print', 'print.myclass']);
	});

	test(label('a bare parameter filter searches every package', [], ['other']), async() => {
		const { res } = await runQuery([{ type: 'signature', package: '*', parameters: ['a'] }]);
		// the database's hit first, then the built-ins declaring an `a` parameter (marked, see the fallback tests)
		expect(res.signature.matches?.filter(m => !m.flowrOnly).map(m => `${m.package}::${m.name}`)).toEqual(['mypkg::foo']);
		expect(res.signature.matches?.every(m => m.flowrOnly || m.package === 'mypkg')).toBe(true);
	});

	test(label('an exact version selects that release', [], ['other']), async() => {
		const { res } = await runQuery([{ type: 'signature', package: 'multi', version: '2.0.0' }]);
		expect(res.signature.package?.version).toBe('2.0.0');
	});

	test(label('a version glob matches multiple releases', [], ['other']), async() => {
		const { res } = await runQuery([{ type: 'signature', package: 'multi', version: '2.*' }]);
		expect(res.signature.packages?.[0]?.versions).toEqual(['2.0.0', '2.1.0']);
	});

	test(label('a version-glob function search lists the releases newest-first', [], ['other']), async() => {
		const { res } = await runQuery([{ type: 'signature', package: 'multi', function: 'm2', version: '2.*' }]);
		// newest-first so the truncation cap keeps the most recent releases
		expect(res.signature.matches?.map(m => m.version)).toEqual(['2.1.0', '2.0.0']);
	});

	test(label('a semver range matches multiple releases', [], ['other']), async() => {
		const { res } = await runQuery([{ type: 'signature', package: 'multi', version: '>=2.0.0' }]);
		expect(res.signature.packages?.[0]?.versions).toEqual(['2.0.0', '2.1.0']);
	});

	test(label('a date bound selects releases up to that year', [], ['other']), async() => {
		const { res } = await runQuery([{ type: 'signature', package: 'multi', version: '<=2020' }]);
		expect(res.signature.packages?.[0]?.versions).toEqual(['1.0.0']);
	});

	test(label('a date bound with month granularity selects only later releases', [], ['other']), async() => {
		const { res } = await runQuery([{ type: 'signature', package: 'multi', version: '>=2021.06' }]);
		expect(res.signature.packages?.[0]?.versions).toEqual(['2.1.0']);
	});

	test(label('a date bound also drives a function search', [], ['other']), async() => {
		const { res } = await runQuery([{ type: 'signature', package: 'multi', function: '*', version: '>=2021.06' }]);
		expect(res.signature.matches?.map(m => m.name).sort()).toEqual(['m2', 'm21', 'trunc_fn']);
	});

	test(label('a calendar-style version without a comparator is an exact version, not a date bound', [], ['other']), async() => {
		// `2021.01.01` must not be read as "the 2021-01-01 release" (which would wrongly return multi 2.0.0)
		const { res } = await runQuery([{ type: 'signature', package: 'multi', version: '2021.01.01' }]);
		expect(res.signature.package).toBeUndefined();
		expect(res.signature.message).toContain('is not in the loaded database');
	});

	test(label('an out-of-range month in a date bound matches nothing rather than rolling over', [], ['other']), async() => {
		const { res } = await runQuery([{ type: 'signature', package: 'multi', function: '*', version: '<=2021.13' }]);
		expect(res.signature.matches ?? []).toHaveLength(0);
	});

	test(label('an unavailable exact version is reported with the available ones', [], ['other']), async() => {
		const { res } = await runQuery([{ type: 'signature', package: 'multi', version: '9.9.9' }]);
		expect(res.signature.message).toContain('is not in the loaded database');
		expect(res.signature.message).toContain('1.0.0');
	});

	test(label('a version glob matching no release lists the available ones instead of an empty result', [], ['other']), async() => {
		const { res } = await runQuery([{ type: 'signature', package: 'multi', version: '9.*' }]);
		expect(res.signature.message).toContain('no release of \'multi\' matches \'9.*\'');
		expect(res.signature.message).toContain('1.0.0');
		expect(res.signature.matches ?? res.signature.packages).toBeUndefined();
	});

	test(label('a versioned function search reports the matching version', [], ['other']), async() => {
		const { res } = await runQuery([{ type: 'signature', package: 'multi', function: 'm21', version: '2.*' }]);
		expect(res.signature.matches?.map(m => `${m.name}@${m.version}`)).toEqual(['m21@2.1.0']);
	});

	test(label('a database mounted at runtime (:signature add) is reflected by the query', [], ['other']), async() => {
		const extraDir = fs.mkdtempSync(path.join(os.tmpdir(), 'flowr-sig-extra-'));
		const b = new SigDbBuilder();
		b.addPackage('runtimepkg', { latest: '0.1.0' });
		b.addVersion('runtimepkg', '0.1.0', { cran: true, functions: [fn('added_fn', { file: 'R/a.R', line: 3 })] });
		await writeSignatureDb(path.join(extraDir, 'extra'), b.build({ date: '2026-07-01', generated: 0 }));

		const analyzer = await new FlowrAnalyzerBuilder().setParser(parser)
			.unregisterPlugins(SigDbPluginName)
			.registerPlugins(new FlowrAnalyzerPackageVersionsSigDbPlugin(db))
			.build();
		// before mounting: unknown
		const before = await Query.one({ analyzer }, { type: 'signature', package: 'runtimepkg' });
		expect(before.package).toBeUndefined();
		// mount at runtime, then the query resolves it
		await analyzer.context().deps.addDatabaseSource(path.join(extraDir, `extra${SigDbExt}`));
		const after = await Query.one({ analyzer }, { type: 'signature', package: 'runtimepkg', function: 'added_fn' });
		expect(after.function?.name).toBe('added_fn');
		expect(after.function?.sourceUrl).toBe('https://github.com/cran/runtimepkg/blob/0.1.0/R/a.R#L3');
		fs.rmSync(extraDir, { recursive: true, force: true });
	});

	test(label('an exact old version resolves from a second (history) source, not just the first', [], ['other']), async() => {
		// mirror the shipped layout: one source keeps the latest release, another the older ones
		const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'flowr-sig-hist-'));
		const cur = new SigDbBuilder();
		cur.addPackage('splitpkg', { latest: '2.0.0' });
		cur.addVersion('splitpkg', '2.0.0', { cran: true, functions: [fn('f_new', { file: 'R/n.R', line: 1 })] });
		await writeSignatureDb(path.join(dir, 'current'), cur.build({ date: '2026-07-01', generated: 0 }));
		const hist = new SigDbBuilder();
		hist.addPackage('splitpkg', { latest: '1.0.0' });
		hist.addVersion('splitpkg', '1.0.0', { cran: true, functions: [fn('f_old', { file: 'R/o.R', line: 1 })] });
		await writeSignatureDb(path.join(dir, 'history'), hist.build({ date: '2020-01-01', generated: 0 }));

		const currentDb = await SigDatabase.open(path.join(dir, `current${SigDbExt}`));
		const historyDb = await SigDatabase.open(path.join(dir, `history${SigDbExt}`));
		const analyzer = await new FlowrAnalyzerBuilder().setParser(parser)
			.unregisterPlugins(SigDbPluginName)
			.registerPlugins(new FlowrAnalyzerPackageVersionsSigDbPlugin(currentDb, historyDb))
			.build();

		// the old version lives only in the second source -- it must still resolve
		const old = await Query.one({ analyzer }, { type: 'signature', package: 'splitpkg', version: '1.0.0', function: 'f_old' });
		expect(old.function?.name).toBe('f_old');
		// the latest still resolves from the first source
		const cur2 = await Query.one({ analyzer }, { type: 'signature', package: 'splitpkg', version: '2.0.0' });
		expect(cur2.package?.version).toBe('2.0.0');
		// an unavailable version lists BOTH sources' releases
		const none = await Query.one({ analyzer }, { type: 'signature', package: 'splitpkg', version: '9.9.9' });
		expect(none.message).toContain('1.0.0');
		expect(none.message).toContain('2.0.0');

		currentDb.close();
		historyDb.close();
		fs.rmSync(dir, { recursive: true, force: true });
	});

	describe('the built-in configuration as a fallback', () => {
		test(label('a glob search adds what only flowR states, marked as such', [], ['other']), async() => {
			const { res } = await runQuery([{ type: 'signature', package: 'base', function: 'past*' }]);
			const matches = res.signature.matches ?? [];
			// `paste2` is the synthetic database's; `paste`/`paste0` only flowR's built-in configuration states
			expect(matches.filter(m => !m.flowrOnly).map(m => m.name)).toEqual(['paste2']);
			const own = matches.filter(m => m.flowrOnly).map(m => m.name);
			expect(own).toContain('paste');
			expect(own).toContain('paste0');
			expect(matches.every(m => m.package === 'base')).toBe(true);
		});

		test(label('a package no database records is still answered from the built-ins', [], ['other']), async() => {
			const { res } = await runQuery([{ type: 'signature', package: 'ggplot2', function: 'geom_*' }]);
			const matches = res.signature.matches ?? [];
			expect(matches.map(m => m.name)).toContain('geom_point');
			expect(matches.every(m => m.flowrOnly && m.package === 'ggplot2')).toBe(true);
		});

		test(label('a parameter filter reaches the parameters the built-in declares', [], ['other']), async() => {
			const { res } = await runQuery([{ type: 'signature', package: 'base', function: '+', parameters: ['e1'] }]);
			const matches = res.signature.matches ?? [];
			expect(matches.map(m => m.name)).toEqual(['+']);
			expect(matches[0].flowrOnly).toBe(true);
			expect(matches[0].matchedParameters).toEqual(['e1']);
		});

		test(label('a required-parameter filter keeps the fallback out, as flowR states no defaults', [], ['other']), async() => {
			const { res } = await runQuery([{ type: 'signature', package: 'base', function: 'past*', requiredParameters: 0 }]);
			expect((res.signature.matches ?? []).some(m => m.flowrOnly)).toBe(false);
		});

		test(label('an unknown function offers the built-in names apart from the database\'s', [], ['other']), async() => {
			const { res } = await runQuery([{ type: 'signature', package: 'base', function: 'past' }]);
			expect(res.signature.suggestions).toContain('paste2');
			expect(res.signature.builtInSuggestions).toContain('paste');
			expect(res.signature.builtInSuggestions).not.toContain('paste2');
		});

		test(label('a language construct is found, with the signature and the primitive label R gives it', [], ['other']), async() => {
			// `if`, `for` and their kin have no entry in any package's sources, so flowR is the only one that answers
			for(const name of ['if', 'for', 'while', 'repeat']) {
				const bare = (await runQuery([{ type: 'signature', package: name }])).res.signature;
				expect(bare.function?.name, `bare ${name}`).toBe(name);
				expect(bare.function?.flowrOnly).toBe(true);
				expect(bare.function?.flowr?.props, `props of ${name}`).toContain('primitive');
				expect(bare.function?.parameters.length, `formals of ${name}`).toBeGreaterThan(0);
				const qualified = (await runQuery([{ type: 'signature', package: 'base', function: name }])).res.signature;
				expect(qualified.function?.name, `base::${name}`).toBe(name);
			}
			// the operands R's own `?Control` names, so the signature is researched rather than invented
			const ifView = (await runQuery([{ type: 'signature', package: 'if' }])).res.signature.function;
			expect(ifView?.parameters.map(p => p.name)).toEqual(['cond', 'cons.expr', 'alt.expr']);
			expect(ifView?.parameters.map(p => (p.props & ArgProp.NoDefault) !== 0)).toEqual([true, true, false]);
		});

		test(label('a glob search reaches the built-ins that state nothing', [], ['other']), async() => {
			const { res } = await runQuery([{ type: 'signature', package: 'base', function: 'i?' }]);
			const own = (res.signature.matches ?? []).filter(m => m.flowrOnly).map(m => m.name);
			expect(own).toContain('if');
		});

		test(label('the summary reports how many names the fallback covers', [], ['other']), async() => {
			const { res } = await runQuery([{ type: 'signature' }]);
			expect(res.signature.builtInCount).toBe(BuiltInIndex.default().entries.length);
		});

		test(label('the ascii summary marks the fallback hits', [], ['other']), async() => {
			const { analyzer, res } = await runQuery([{ type: 'signature', package: 'base', function: 'past*' }]);
			const text = await asciiSummaryOfQueryResult(ansiFormatter, 0, res, analyzer, [{ type: 'signature' }]);
			expect(text).toContain('flowR built-in');
		});
	});
}));

describe('SigDb additionalPaths config', { concurrent: false }, withTreeSitter(parser => {
	test.for<[name: string, paths: (root: string) => string[]]>([
		['a directory', root => [path.join(root, 'db')]],
		// both files have the same name, so discovery alone only finds the first
		...['', ...writeCodecs().map(c => c.ext)].map((ext): [string, (root: string) => string[]] =>
			[`a second 'extra.manifest.json${ext}'`, root => ['other', 'db'].map(d => path.join(root, d, `extra.manifest.json${ext}`))])
	])('a database in solver.sigdb.additionalPaths is discovered and queryable: %s', async([, paths]) => {
		const root = fs.mkdtempSync(path.join(os.tmpdir(), 'flowr-sig-addpath-'));
		const dir = path.join(root, 'db');
		const other = new SigDbBuilder();
		other.addPackage('otherpkg', { latest: '0.1.0' });
		other.addVersion('otherpkg', '0.1.0', { cran: true, functions: [fn('other_fn', { file: 'R/o.R', line: 1 })] });
		fs.mkdirSync(path.join(root, 'other'));
		fs.mkdirSync(dir);
		const write = (to: string, db: SigDbBuilder) =>
			writeShardedDatabase(path.join(to, 'extra'), db.buildSharded({ date: '2026-07-01', generated: 0 }, [{ tier: 'current' }]), path.join(to, 'extra.manifest.json'));
		await write(path.join(root, 'other'), other);
		const b = new SigDbBuilder();
		b.addPackage('cfgpkg', { latest: '0.2.0' });
		b.addVersion('cfgpkg', '0.2.0', { cran: true, functions: [fn('cfg_fn', { file: 'R/c.R', line: 7 })] });
		await write(dir, b);
		// additionalPaths group with the default discovery, so clear the hermetic disable flag around this test
		// (in the test body, not a hook, so it is immune to sibling describes racing on these env vars); a sibling
		// describe can also leave FLOWR_SIGDB pointing at a now-deleted temp db, so clear that too
		const prevDisable = process.env.FLOWR_DISABLE_DEFAULT_SIGDB;
		const prevSigDb = process.env.FLOWR_SIGDB;
		delete process.env.FLOWR_DISABLE_DEFAULT_SIGDB;
		delete process.env.FLOWR_SIGDB;
		try {
			const analyzer = await new FlowrAnalyzerBuilder().setParser(parser)
				.amendConfig(c => {
					c.solver.sigdb.additionalPaths = paths(root);
				})
				.build();
			const res = await Query.one({ analyzer }, { type: 'signature', package: 'cfgpkg', function: 'cfg_fn' });
			expect(res.function?.name).toBe('cfg_fn');
			expect(res.function?.sourceUrl).toBe('https://github.com/cran/cfgpkg/blob/0.2.0/R/c.R#L7');
		} finally {
			if(prevDisable === undefined) {
				delete process.env.FLOWR_DISABLE_DEFAULT_SIGDB;
			} else {
				process.env.FLOWR_DISABLE_DEFAULT_SIGDB = prevDisable;
			}
			if(prevSigDb === undefined) {
				delete process.env.FLOWR_SIGDB;
			} else {
				process.env.FLOWR_SIGDB = prevSigDb;
			}
			fs.rmSync(root, { recursive: true, force: true });
		}
	});
}));

describe('signature query completer', () => {
	// the completer reads the discoverable bundle (not a synthetic db) and these cases query CRAN packages, so
	// only run when the full bundle is present -- CI ships just the base-R floor (no ggplot2), so it skips there
	const bundled = defaultSigDbPaths().some(p => getSharedSigSourceSync(p)?.has('ggplot2'));
	// the shared test setup disables the default bundle for hermetic runs; the completer honors that flag, so
	// clear it here (the completer is exactly the case that wants the shipped bundle) and restore it afterwards
	let prevDisable: string | undefined;
	beforeAll(() => {
		prevDisable = process.env.FLOWR_DISABLE_DEFAULT_SIGDB;
		delete process.env.FLOWR_DISABLE_DEFAULT_SIGDB;
	});
	afterAll(() => {
		if(prevDisable === undefined) {
			delete process.env.FLOWR_DISABLE_DEFAULT_SIGDB;
		} else {
			process.env.FLOWR_DISABLE_DEFAULT_SIGDB = prevDisable;
		}
	});

	test.runIf(bundled)(label('completes package names in the first position', [], ['other']), () => {
		const { completions } = signatureQueryCompleter(['ggplot'], false);
		expect(completions).toContain('ggplot2 ');
		expect(completions.every(c => c.startsWith('ggplot'))).toBe(true);
	});

	test.runIf(bundled)(label('completes a package\'s functions in the second position and via pkg::', [], ['other']), () => {
		const spaced = signatureQueryCompleter(['ggplot2', 'aes'], false).completions;
		expect(spaced).toContain('aes ');
		expect(spaced).toContain('aes_string ');
		const dbl = signatureQueryCompleter(['ggplot2::aes'], false).completions;
		expect(dbl).toContain('ggplot2::aes ');
		expect(dbl.every(c => c.startsWith('ggplot2::aes'))).toBe(true);
	});

	test.runIf(bundled)(label('completes packages and functions fuzzily', [], ['other']), () => {
		expect(signatureQueryCompleter(['ggplt2'], false).completions).toContain('ggplot2 ');
		expect(signatureQueryCompleter(['ggplot2', 'string'], false).completions).toContain('aes_string ');
		expect(signatureQueryCompleter(['ggplot2::string'], false).completions).toContain('ggplot2::aes_string ');
		/* the repl must not filter them again, and that for the command just as for the query */
		for(const command of [':query @signature', ':signature query']) {
			expect(replCompleter(`${command} ggplot2::string`, FlowrConfig.default())[0]).toContain('ggplot2::aes_string ');
		}
	});

	test.runIf(bundled)(label('caps a broad set at 200 but spreads them across the alphabet', [], ['other']), () => {
		const { completions } = signatureQueryCompleter(['ggplot2'], true);   // every ggplot2 function
		expect(completions.length).toBe(200);
		const letters = new Set(completions.map(c => c.trim()[0]?.toLowerCase()));
		expect(letters.size).toBeGreaterThan(10);   // not just the alphabetical head
	});

	test.runIf(bundled)(label('offers nothing for a version fragment or an unknown package', [], ['other']), () => {
		expect(signatureQueryCompleter(['ggplot2@4'], false).completions).toEqual([]);
		expect(signatureQueryCompleter(['nope', 'x'], false).completions).toEqual([]);
	});

	test.runIf(bundled)(label('offers nothing past the function argument', [], ['other']), () => {
		expect(signatureQueryCompleter(['ggplot2', 'aes', '-'], false).completions).toEqual([]);
	});
});
