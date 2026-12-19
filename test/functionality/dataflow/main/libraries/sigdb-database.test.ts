import { SigDict } from '../../../../../src/project/sigdb/dict';
import { afterAll, assert, describe, expect, test, vi } from 'vitest';
import fs from 'fs';
import path from 'path';
import { SigDatabase, SigDatabaseSet, readSignatureDb, verifyShardedDatabase } from '../../../../../src/project/sigdb/reader';
import { SigDbBuilder, writeSignatureDb, writeShardedDatabase, type ShardSpec } from '../../../../../src/project/sigdb/build';
import { writeManifest, SigDbManifestMagic, SigDbManifestSchema, type SigDbManifest } from '../../../../../src/project/sigdb/manifest';
import { readSigDbIndex, encodeIndex } from '../../../../../src/project/sigdb/index-format';
import { deriveLibraryExports } from '../../../../../src/project/sigdb/decode';
import { newestVersion } from '../../../../../src/project/sigdb/sigdb-version';
import { FnProp, DepType, SigDbMagic, SigDbSchema, SigDbExt, MaxDefaultLength, DefaultCranBase } from '../../../../../src/project/sigdb/schema';
import { SigDbIssues } from '../../../../../src/project/sigdb/issues';
import { readableExtsPreferred, zstdSupported } from '../../../../../src/project/sigdb/codec';
import { ArgProp } from '../../../../../src/dataflow/environments/built-in-props';
import { resolveSource } from '../../../../../src/project/sigdb/decompress';
import { selectDownloadVariants } from '../../../../../src/project/sigdb/sigdb-download';
import { sigTmpDir, cleanupSigTmpDirs, writeAndOpen, ver } from '../../../_helper/sigdb';

afterAll(cleanupSigTmpDirs);

const meta = { date: '2026-05-23', generated: 0 };

describe(`sigdb database (schema ${SigDbSchema})`, () => {
	test('builder + full read: dictionary/blobs/pkgs/meta round-trip, deterministic hash', async() => {
		const b = new SigDbBuilder();
		b.addPackage('ggplot2', { latest: '3.5.1', downloads: 100 });
		b.addVersion('ggplot2', '3.5.1', ver([
			{ name: 'aes', props: FnProp.Exported, params: [{ name: 'x' }], callees: ['c'], file: 'R/aes.R', line: 10 },
			{ name: 'helper', props: 0, params: [], callees: [], file: 'R/util.R', line: 3 }
		]));
		const db = b.build(meta);
		expect(db.format).toBe(SigDbMagic);
		expect(db.schema).toBe(SigDbSchema);
		expect(db.content.packages).toBe(1);
		expect(db.content.functions).toBe(2);
		expect(db.content.hash).toMatch(/^[0-9a-f]{16}$/);

		// every produced variant round-trips identically: the plain file, the always-written `.br` fallback,
		// and the `.zst` written additionally when this Node supports zstd
		const dir = sigTmpDir('sigdb-codecs-');
		await writeSignatureDb(path.join(dir, 'db'), db);
		const plain = path.join(dir, `db${SigDbExt}`);
		const producedExts = zstdSupported() ? ['.br', '.zst'] : ['.br'];
		for(const suffix of [SigDbExt, `${SigDbExt}.idx`, ...producedExts.map(e => `${SigDbExt}${e}`)]) {
			expect(fs.existsSync(path.join(dir, `db${suffix}`))).toBe(true);
		}
		expect(fs.existsSync(`${plain}.gz`)).toBe(false);   // `.gz` is legacy read-only, no longer written
		for(const f of [plain, ...producedExts.map(e => `${plain}${e}`)]) {
			const back = await readSignatureDb(f);
			expect(back.content.hash).toBe(db.content.hash);
			expect(back.strings).toEqual(db.strings);
			expect(back.pkgs).toEqual(db.pkgs);
			expect(back.meta).toEqual(db.meta);
		}
	});

	test('writing a bundle always produces the brotli `.br` fallback plus the `.zst` when zstd is supported', async() => {
		const b = new SigDbBuilder();
		b.addPackage('p', { latest: '1.0' });
		b.addVersion('p', '1.0', ver([{ name: 'f', props: FnProp.Exported, params: [], callees: [], line: 1 }]));
		const db = b.build(meta);
		const dir = sigTmpDir('sigdb-default-');
		await writeSignatureDb(path.join(dir, 'db'), db);
		// `.br` is always written (universal fallback); `.zst` only when this Node can produce/read it
		expect(fs.existsSync(path.join(dir, `db${SigDbExt}.br`))).toBe(true);
		expect(fs.existsSync(path.join(dir, `db${SigDbExt}.zst`))).toBe(zstdSupported());
		// the reader prefers `.zst` when available; the `.br` fallback always opens on any Node
		const rd = await SigDatabase.open(path.join(dir, `db${SigDbExt}.br`));
		expect(rd.has('p')).toBe(true);
		rd.close();
	});

	test('lookup(): backwards-compatible LibraryExports (exported/internal/deprecated/locations/cranUrl)', () => {
		const b = new SigDbBuilder();
		b.addPackage('p', { latest: '2.0', archived: false });
		b.addVersion('p', '2.0', ver([
			{ name: 'pub', props: FnProp.Exported, params: [], callees: [], file: 'R/a.R', line: 5 },
			{ name: 'dep', props: FnProp.Exported | FnProp.Deprecated, params: [], callees: [], file: 'R/a.R', line: 9 },
			{ name: 'priv', props: 0, params: [], callees: [], file: 'R/b.R', line: 1 }
		]));
		const db = b.build(meta);
		const info = deriveLibraryExports(SigDict.of(db.strings), db.blobs[db.pkgs['p']], db.meta['p'], 'p');
		expect(info?.version).toBe('2.0');
		expect(info?.exported.toSorted()).toEqual(['dep', 'pub']);
		expect(info?.internal).toEqual(['priv']);
		expect(info?.deprecated).toEqual(['dep']);
		expect(info?.cran).toBe(true);
		expect(info?.cranUrl).toBe(`${DefaultCranBase}p_2.0.tar.gz`);
		expect(info?.locations?.get('pub')).toEqual({ file: 'R/a.R', line: 5 });
	});

	test('non-cran version -> cran=false, no cranUrl', () => {
		const b = new SigDbBuilder();
		b.addPackage('local', { latest: '0.1' });
		b.addVersion('local', '0.1', ver([{ name: 'f', props: FnProp.Exported, params: [], callees: [], line: 1 }], false));
		const db = b.build(meta);
		const info = deriveLibraryExports(SigDict.of(db.strings), db.blobs[db.pkgs['local']], db.meta['local'], 'local');
		expect(info?.cran).toBe(false);
		expect(info?.cranUrl).toBeUndefined();
	});

	test('version fallback uses R-version order, not lexical, when the recorded latest is absent', () => {
		const b = new SigDbBuilder();
		// recorded latest "2.0.0" is NOT among the stored versions -> fall back to the highest present
		b.addPackage('p', { latest: '2.0.0' });
		b.addVersion('p', '0.9.0', ver([{ name: 'old', props: FnProp.Exported, params: [], callees: [], line: 1 }]));
		b.addVersion('p', '0.10.0', ver([{ name: 'new', props: FnProp.Exported, params: [], callees: [], line: 1 }]));
		const db = b.build(meta);
		// 0.10.0 > 0.9.0 by R's numeric-version order (lexical string sort would wrongly pick 0.9.0)
		const info = deriveLibraryExports(SigDict.of(db.strings), db.blobs[db.pkgs['p']], db.meta['p'], 'p');
		expect(info?.version).toBe('0.10.0');
		expect(info?.exported).toEqual(['new']);
	});

	test('the latest version is the recorded one, not the most recently dated or the highest', () => {
		const b = new SigDbBuilder();
		// a GitHub build of the next version, dated after the CRAN release; and an older release without a date
		b.addPackage('p', { latest: '1.2.1' });
		b.addVersion('p', '1.2.0', { cran: true, functions: [], date: Date.UTC(2025, 0, 1) });
		b.addVersion('p', '1.2.1', { cran: true, functions: [] });
		b.addVersion('p', '1.2.1.9000', { cran: false, functions: [], date: Date.UTC(2026, 2, 1) });
		const db = b.build(meta);
		expect(newestVersion(db.blobs[db.pkgs['p']], db.meta['p'][0])).toBe('1.2.1');
		// without a recorded latest the dates decide, and without dates R's version order
		expect(newestVersion(db.blobs[db.pkgs['p']], '9.9')).toBe('1.2.1.9000');
		expect(newestVersion({ ...db.blobs[db.pkgs['p']], dates: {} }, '9.9')).toBe('1.2.1.9000');
	});

	test('sharing: identical functions across versions pool once; identical packages share a blob', () => {
		const fn = { name: 'f', props: FnProp.Exported, params: [{ name: 'x', forced: true }], callees: ['g'], file: 'R/f.R', line: 2 };
		const b = new SigDbBuilder();
		b.addPackage('a', { latest: '2.0' });
		b.addVersion('a', '1.0', ver([fn]));
		b.addVersion('a', '2.0', ver([fn]));
		b.addPackage('b', { latest: '2.0' });
		b.addVersion('b', '1.0', ver([fn]));
		b.addVersion('b', '2.0', ver([fn]));
		const db = b.build(meta);
		const blob = db.blobs[db.pkgs['a']];
		expect(blob.fns.length).toBe(1);
		expect(blob.sigs.length).toBe(1);
		expect(blob.cgs.length).toBe(1);
		expect(db.pkgs['a']).toBe(db.pkgs['b']); // whole-package dedup
		expect(db.blobs.length).toBe(1);
	});

	test('partial reader (SigDatabase): seeks one package; lookup + rich functions match', async() => {
		const b = new SigDbBuilder();
		b.addPackage('alpha', { latest: '1.0' });
		b.addVersion('alpha', '1.0', ver([{ name: 'a1', props: FnProp.Exported, params: [{ name: 'z', props: ArgProp.NoDefault }, { name: 'w', default: 'NULL' }], callees: ['helper', 'c'], file: 'R/a.R', line: 4 }]));
		b.addPackage('beta', { latest: '2.0' });
		b.addVersion('beta', '2.0', ver([{ name: 'b1', props: 0, params: [], callees: [], file: 'R/b.R', line: 1 }]));
		const db = b.build(meta);

		const dir = sigTmpDir('sigdb-p-');
		const { writeSignatureDb } = await import('../../../../../src/project/sigdb/build');
		await writeSignatureDb(path.join(dir, 'db'), db);
		const plain = path.join(dir, `db${SigDbExt}`);

		const idx = readSigDbIndex(plain);
		expect(idx.pkgs['alpha']).toBeDefined();
		expect(idx.meta['alpha'][0]).toBe('1.0');

		const rd = await SigDatabase.open(plain);
		expect(rd.has('alpha')).toBe(true);
		expect(rd.has('nope')).toBe(false);
		expect(rd.packageNames().sort()).toEqual(['alpha', 'beta']);

		const info = rd.lookup('alpha');
		expect(info?.exported).toEqual(['a1']);

		const fns = rd.functions('alpha', '1.0');
		expect(fns?.length).toBe(1);
		expect(fns?.[0].signature.map(p => p.name)).toEqual(['z', 'w']);
		expect((fns?.[0].signature[0].props ?? 0) & ArgProp.NoDefault).toBeTruthy(); // missing -> required
		expect(fns?.[0].signature[1].default).toBe('NULL');
		expect(fns?.[0].callees.toSorted()).toEqual(['c', 'helper']);
		rd.close();
	});

	test('the Rd help topic round-trips (surviving the frequency reorder) only when it differs from the function name', async() => {
		const b = new SigDbBuilder();
		b.addPackage('p', { latest: '1.0' });
		// the shared high-frequency callee reorders the dictionary, so a low-frequency topic string must be remapped with it
		const shared = ['common', 'common', 'common'];
		b.addVersion('p', '1.0', ver([
			{ name: 'lead', props: FnProp.Exported, params: [], callees: shared, topic: 'lead-lag' },
			{ name: 'lag', props: FnProp.Exported, params: [], callees: shared, topic: 'lead-lag' },
			{ name: 'select', props: FnProp.Exported, params: [], callees: shared, topic: 'select' },
			{ name: 'mutate', props: FnProp.Exported, params: [], callees: shared }
		]));
		const dir = sigTmpDir('sigdb-topic-');
		await writeSignatureDb(path.join(dir, 'db'), b.build(meta));
		// the topic must survive every shipped variant: the plain bundle and both compressed codecs
		const variants = [`db${SigDbExt}`, `db${SigDbExt}.br`, ...(zstdSupported() ? [`db${SigDbExt}.zst`] : [])];
		for(const variant of variants) {
			const cache = sigTmpDir('sigdb-topic-cache-');
			const rd = await SigDatabase.open(path.join(dir, variant), { cacheDir: cache });
			const byName = new Map(rd.functions('p', '1.0')?.map(f => [f.name, f]));
			expect(byName.get('lead')?.topic, variant).toBe('lead-lag');
			expect(byName.get('lag')?.topic, variant).toBe('lead-lag');
			expect(byName.get('select')?.topic, variant).toBeUndefined();
			expect(byName.get('mutate')?.topic, variant).toBeUndefined();
			rd.close();
		}
	});

	test('the origin of a re-export round-trips (surviving the frequency reorder), with and without a topic', async() => {
		const b = new SigDbBuilder();
		b.addPackage('p', { latest: '1.0' });
		const shared = ['common', 'common', 'common'];
		b.addVersion('p', '1.0', ver([
			{ name: '%>%', props: FnProp.Exported, params: [], callees: [], reexportOf: 'magrittr' },
			{ name: 'tibble', props: FnProp.Exported, params: [], callees: shared, topic: 'reexports', reexportOf: 'tibble' },
			{ name: 'own', props: FnProp.Exported, params: [], callees: shared, topic: 'own-topic' },
			{ name: 'plain', props: FnProp.Exported, params: [], callees: shared }
		]));
		const dir = sigTmpDir('sigdb-reexport-');
		await writeSignatureDb(path.join(dir, 'db'), b.build(meta));
		const variants = [`db${SigDbExt}`, `db${SigDbExt}.br`, ...(zstdSupported() ? [`db${SigDbExt}.zst`] : [])];
		for(const variant of variants) {
			const rd = await SigDatabase.open(path.join(dir, variant), { cacheDir: sigTmpDir('sigdb-reexport-cache-') });
			const byName = new Map(rd.functions('p', '1.0')?.map(f => [f.name, f]));
			expect(byName.get('%>%')?.reexportOf, variant).toBe('magrittr');
			expect(byName.get('%>%')?.topic, variant).toBeUndefined();
			expect(byName.get('tibble')?.reexportOf, variant).toBe('tibble');
			expect(byName.get('tibble')?.topic, variant).toBe('reexports');
			expect(byName.get('own')?.reexportOf, variant).toBeUndefined();
			expect(byName.get('own')?.topic, variant).toBe('own-topic');
			expect(byName.get('plain')?.reexportOf, variant).toBeUndefined();
			expect(rd.lookup('p', '1.0')?.reexports, variant).toEqual(new Map([['%>%', 'magrittr'], ['tibble', 'tibble']]));
			rd.close();
		}
	});

	test('the no-doc property round-trips so the query can suppress a guessed doc link', async() => {
		const b = new SigDbBuilder();
		b.addPackage('p', { latest: '1.0' });
		b.addVersion('p', '1.0', ver([
			{ name: 'documented', props: FnProp.Exported, params: [], callees: [] },
			{ name: 'undocumented', props: FnProp.Exported | FnProp.NoDoc, params: [], callees: [] }
		]));
		const dir = sigTmpDir('sigdb-nodoc-');
		await writeSignatureDb(path.join(dir, 'db'), b.build(meta));
		const rd = await SigDatabase.open(path.join(dir, `db${SigDbExt}`));
		const byName = new Map(rd.functions('p', '1.0')?.map(f => [f.name, f]));
		expect(byName.get('undocumented')?.props).toContain('no-doc');
		expect(byName.get('documented')?.props).not.toContain('no-doc');
		rd.close();
	});

	test('a newline in a string is flattened so the newline-delimited dictionary never shifts on read', async() => {
		const b = new SigDbBuilder();
		b.addPackage('p', { latest: '1.0' });
		b.addVersion('p', '1.0', ver([
			// a dirty topic with a trailing newline + text would, unflattened, split the dict and shift every later index
			{ name: 'dirty', props: FnProp.Exported, params: [], callees: [], topic: 'realtopic\n#### trailing block' },
			{ name: 'after', props: FnProp.Exported, params: [], callees: [], file: 'R/after.R', topic: 'after-topic' }
		]));
		const dir = sigTmpDir('sigdb-nl-');
		await writeSignatureDb(path.join(dir, 'db'), b.build(meta));
		const rd = await SigDatabase.open(path.join(dir, `db${SigDbExt}`));
		const byName = new Map(rd.functions('p', '1.0')?.map(f => [f.name, f]));
		expect(byName.get('dirty')?.topic).not.toContain('\n');       // flattened
		expect(byName.get('after')?.topic).toBe('after-topic');       // not shifted by the dirty string
		expect(byName.get('after')?.file).toBe('R/after.R');
		rd.close();
	});

	test('transitiveCallees expands local callees within a version, keeps names outside the set as leaves, and respects version sets', async() => {
		const b = new SigDbBuilder();
		b.addPackage('p', { latest: '2.0' });
		b.addVersion('p', '1.0', ver([
			{ name: 'a', props: FnProp.Exported, params: [], callees: ['b', 'extfun'] },
			{ name: 'b', props: FnProp.Exported, params: [], callees: ['c'] },
			{ name: 'c', props: FnProp.Exported, params: [], callees: [] },
			{ name: 'rec', props: FnProp.Exported, params: [], callees: ['rec'] }
		]));
		b.addVersion('p', '2.0', ver([
			{ name: 'a', props: FnProp.Exported, params: [], callees: ['b'] }
		]));
		const dir = sigTmpDir('sigdb-tcg-');
		await writeSignatureDb(path.join(dir, 'db'), b.build(meta));
		const rd = await SigDatabase.open(path.join(dir, `db${SigDbExt}`));
		expect(rd.transitiveCallees('p', 'a', '1.0')).toEqual(['b', 'c', 'extfun']);
		expect(rd.transitiveCallees('p', 'rec', '1.0')).toEqual(['rec']);
		expect(rd.transitiveCallees('p', 'a', '2.0')).toEqual(['b']);
		expect(rd.transitiveCallees('p', 'nope', '1.0')).toBeUndefined();
		rd.close();
	});

	test('parameter props packing: forced + no default', () => {
		const b = new SigDbBuilder();
		b.addPackage('p', { latest: '1.0' });
		b.addVersion('p', '1.0', ver([{ name: 'f', props: FnProp.Exported, params: [{ name: 'a', props: ArgProp.Forced | ArgProp.NoDefault }], callees: [], line: 1 }]));
		const db = b.build(meta);
		const sig = db.blobs[db.pkgs['p']].sigs[0];
		expect((sig[0] as [number, number])[1]).toBe(ArgProp.Forced | ArgProp.NoDefault);
	});

	test('overlong parameter defaults are stored truncated (dictionary stays compact); short ones verbatim', () => {
		const longDefault = 'c(' + Array.from({ length: 40 }, (_, i) => `"col_${i}"`).join(', ') + ')';
		expect(longDefault.length).toBeGreaterThan(MaxDefaultLength);
		const b = new SigDbBuilder();
		b.addPackage('p', { latest: '1.0' });
		b.addVersion('p', '1.0', ver([
			{ name: 'f', props: FnProp.Exported, params: [{ name: 'x', default: longDefault }, { name: 'y', default: 'NULL' }], callees: [], line: 1 }
		]));
		const dict = b.build(meta).strings;
		expect(dict).not.toContain(longDefault);                              // the full 7 KB-style default is dropped
		expect(dict).toContain(longDefault.slice(0, MaxDefaultLength) + '…'); // ...a truncated preview is kept
		expect(dict).toContain('NULL');                                       // short defaults are unchanged
	});
});

describe('sigdb dictionary lines', () => {
	/* every escape JSON.stringify may write, a pair and lone surrogates, empty names, and both line forms */
	const names = ['a"b', 'back\\slash', 'tab\tx', 'cr\rx', 'bs\bx', 'ff\fx', 'slash/x', 'uml\u00e4ut', 'ctl\u0001x', 'emoji\u{1F600}', 'lone\ud800x', 'low\udc00y', '', 'x', ''];
	const asWritten = (name: string): string => Buffer.from(name, 'utf8').toString('utf8');
	test.each([
		['the blob form', [JSON.stringify(['d', 0, names.join('\n')])]],
		['the legacy form', [JSON.stringify(['d', 0, names])]],
		['both, out of order', [JSON.stringify(['d', 7, names.slice(7).join('\n')]), JSON.stringify(['d', 0, names.slice(0, 7)])]]
	])('%s decodes to the names', (_, lines) => {
		expect([...SigDict.ofLines(Buffer.from(lines.join('\n') + '\n'))]).toEqual(names.map(asWritten));
	});
	test('no lines, no names', () => {
		expect(SigDict.ofLines(Buffer.alloc(0)).length).toBe(0);
	});
});

describe('sigdb tiers, shards and federation', () => {
	const exp = (name: string) => ({ name, props: FnProp.Exported, params: [], callees: [], line: 1 });
	function builder(): SigDbBuilder {
		const b = new SigDbBuilder();
		// hot: many downloads, two versions; cold: few downloads, two versions
		b.addPackage('hot', { latest: '2.0', downloads: 1000 });
		b.addVersion('hot', '1.0', ver([exp('h_old')]));
		b.addVersion('hot', '2.0', ver([exp('h_new')]));
		b.addPackage('cold', { latest: '2.0', downloads: 1 });
		b.addVersion('cold', '1.0', ver([exp('c_old')]));
		b.addVersion('cold', '2.0', ver([exp('c_new')]));
		return b;
	}

	test('current tier keeps only the latest version', () => {
		const db = builder().build({ ...meta, tier: 'current' });
		expect(Object.keys(db.blobs[db.pkgs['hot']].versions)).toEqual(['2.0']);
		expect(db.content.tier).toBe('current');
		expect(db.content.versions).toBe(2); // one per package
	});

	test('history tier keeps every version except the latest, partitioning `full` with `current` (no overlap)', () => {
		const hist = builder().build({ ...meta, tier: 'history' });
		const curr = builder().build({ ...meta, tier: 'current' });
		const full = builder().build({ ...meta, tier: 'full' });
		const versOf = (db: typeof hist, pkg: string) => Object.keys(db.blobs[db.pkgs[pkg]].versions).sort();
		// history drops the latest (2.0), keeping only the older 1.0
		expect(versOf(hist, 'hot')).toEqual(['1.0']);
		expect(hist.content.tier).toBe('history');
		// current ⊎ history is exactly full, with nothing shared -> zero redundancy when mounted together
		for(const pkg of ['hot', 'cold']) {
			const c = versOf(curr, pkg), h = versOf(hist, pkg);
			expect(h.filter(v => c.includes(v))).toEqual([]);                 // disjoint
			expect([...c, ...h].sort()).toEqual(versOf(full, pkg));           // complete
		}
	});

	test('history tier drops single-version packages entirely (not routed, so they do not resolve empty)', () => {
		const b = new SigDbBuilder();
		b.addPackage('multi', { latest: '2.0', downloads: 5 });
		b.addVersion('multi', '1.0', ver([exp('m1')]));
		b.addVersion('multi', '2.0', ver([exp('m2')]));
		b.addPackage('single', { latest: '1.0', downloads: 5 });  // only its latest exists
		b.addVersion('single', '1.0', ver([exp('s1')]));
		const hist = b.build({ ...meta, tier: 'history' });
		expect(Object.keys(hist.pkgs)).toEqual(['multi']);          // `single` has no non-latest version -> excluded
		expect(hist.blobs[hist.pkgs['multi']].versions).toHaveProperty('1.0');
	});

	test('popularity shard splits by download rank', () => {
		const top = builder().build({ ...meta, topN: 1, shard: 'top' });
		const rest = builder().build({ ...meta, topN: 1, shard: 'rest' });
		expect(Object.keys(top.pkgs)).toEqual(['hot']);
		expect(Object.keys(rest.pkgs)).toEqual(['cold']);
		expect(top.content.shard).toBe('top');
	});

	test('federation: a manifest routes packages to the right shard; current preferred, full fallback for old versions', async() => {
		const dir = sigTmpDir('sigdb-fed-');
		const b = builder();
		// four shards: current/full x top/rest
		const shards: SigDbManifest['shards'] = [];
		for(const tier of ['current', 'full'] as const) {
			for(const shard of ['top', 'rest'] as const) {
				const db = b.build({ ...meta, tier, topN: 1, shard });
				const id = `${tier}-${shard}`;
				await writeSignatureDb(path.join(dir, id), db);
				shards.push({ id, tier, shard, topN: 1, path: `${id}${SigDbExt}`, hash: db.content.hash, packages: db.content.packages, versions: db.content.versions });
			}
		}
		const manifest: SigDbManifest = { format: SigDbManifestMagic, schema: SigDbManifestSchema, date: meta.date, generated: 0, shards };
		writeManifest(path.join(dir, 'sigdb.manifest.json'), manifest);

		const set = await SigDatabaseSet.openManifest(path.join(dir, 'sigdb.manifest.json'));
		expect(set.has('hot')).toBe(true);
		expect(set.has('cold')).toBe(true);
		expect(set.packageNames().sort()).toEqual(['cold', 'hot']);
		// latest resolves via the (preferred) current shard
		expect(set.lookup('hot')?.version).toBe('2.0');
		expect(set.lookup('hot')?.exported).toEqual(['h_new']);
		// an old version is served by the full shard (not in current)
		expect(set.lookup('hot', '1.0')?.version).toBe('1.0');
		expect(set.lookup('hot', '1.0')?.exported).toEqual(['h_old']);
		expect(set.lookup('cold', '1.0')?.exported).toEqual(['c_old']);
		set.close();
	});

	test('manifest embeds indices: reads from .br-only shards (no .idx), lazily, with preload', async() => {
		const dir = sigTmpDir('sigdb-embed-');
		const cacheDir = sigTmpDir('sigdb-embed-cache-');
		const b = builder();
		const shards: SigDbManifest['shards'] = [];
		let globalMeta: SigDbManifest['meta'] = {};
		for(const tier of ['current', 'full'] as const) {
			const db = b.build({ ...meta, tier });
			const id = tier;
			const index = await writeSignatureDb(path.join(dir, id), db); // returns the SigDbIndex
			// keep ONLY the compressed shards (as a shipped package would); embed the compact index + hoist meta in the manifest
			fs.rmSync(path.join(dir, `${id}${SigDbExt}`));
			fs.rmSync(path.join(dir, `${id}${SigDbExt}.idx`));
			globalMeta = { ...globalMeta, ...index.meta };
			shards.push({ id, tier, path: `${id}${SigDbExt}`, hash: db.content.hash, packages: db.content.packages, versions: db.content.versions, idx: encodeIndex(index, false) });
		}
		const manifest: SigDbManifest = { format: SigDbManifestMagic, schema: SigDbManifestSchema, date: meta.date, generated: 0, meta: globalMeta, shards };
		writeManifest(path.join(dir, 'm.json'), manifest);
		// no plain or `.idx` sidecars remain, only the compressed shard variants + manifest
		expect(fs.readdirSync(dir).filter(f => f.endsWith(SigDbExt) || f.endsWith('.idx'))).toEqual([]);

		const set = await SigDatabaseSet.openManifest(path.join(dir, 'm.json'), { cacheDir });
		await set.preload(['hot']);                          // warm in the background
		expect(set.lookup('hot')?.exported).toEqual(['h_new']);   // from the current shard
		expect(set.lookup('hot', '1.0')?.exported).toEqual(['h_old']); // from the full shard (lazy decompress)
		set.close();
	});

	test('shardStatus tracks which shards are accessed and unpacked, flipping on first access', async() => {
		const dir = sigTmpDir('sigdb-shardstatus-');
		const cacheDir = sigTmpDir('sigdb-shardstatus-cache-');
		const b = builder();
		const shards: SigDbManifest['shards'] = [];
		let globalMeta: SigDbManifest['meta'] = {};
		for(const tier of ['current', 'full'] as const) {
			const db = b.build({ ...meta, tier });
			const index = await writeSignatureDb(path.join(dir, tier), db);
			fs.rmSync(path.join(dir, `${tier}${SigDbExt}`));       // ship only the compressed `.br` (nothing unpacked yet)
			fs.rmSync(path.join(dir, `${tier}${SigDbExt}.idx`));
			globalMeta = { ...globalMeta, ...index.meta };
			shards.push({ id: tier, tier, path: `${tier}${SigDbExt}`, hash: db.content.hash, packages: db.content.packages, versions: db.content.versions, idx: encodeIndex(index, false) });
		}
		writeManifest(path.join(dir, 'm.json'), { format: SigDbManifestMagic, schema: SigDbManifestSchema, date: meta.date, generated: 0, meta: globalMeta, shards });

		const set = SigDatabaseSet.openManifestSync(path.join(dir, 'm.json'), { cacheDir });
		const before = set.shardStatus();
		expect(before.map(s => s.id).sort()).toEqual(['current', 'full']);
		expect(before.every(s => s.compressed && !s.accessed && !s.unpacked)).toBe(true);

		set.lookup('hot');                                        // opens + unpacks the current shard only
		const after = set.shardStatus();
		expect(after.find(s => s.id === 'current')).toMatchObject({ accessed: true, unpacked: true });
		expect(after.find(s => s.id === 'full')).toMatchObject({ accessed: false, unpacked: false });
		set.close();
	});

	test('cache: SigDatabase.open decompresses a legacy .br into the cache and answers lookups', async() => {
		const dir = sigTmpDir('sigdb-cache-');
		const db = builder().build(meta);
		await writeSignatureDb(path.join(dir, 'db'), db); // the `.br` fallback is always written (legacy shipped bundles are `.br`)
		const cacheDir = sigTmpDir('sigdb-cachedir-');
		const rd = await SigDatabase.open(path.join(dir, `db${SigDbExt}.br`), { cacheDir });
		expect(rd.lookup('hot')?.exported).toEqual(['h_new']);
		rd.close();
		// the decompressed cache file now exists (under the cache dir's sigdb/ namespace) and is reused
		expect(fs.readdirSync(path.join(cacheDir, 'sigdb')).some(f => f.endsWith(SigDbExt))).toBe(true);
		const rd2 = await SigDatabase.open(path.join(dir, `db${SigDbExt}.br`), { cacheDir });
		expect(rd2.has('cold')).toBe(true);
		rd2.close();
	});

	test.skipIf(!zstdSupported())('cache: SigDatabase.open decompresses a new .zst into the cache and answers lookups', async() => {
		const dir = sigTmpDir('sigdb-cache-zst-');
		const db = builder().build(meta);
		await writeSignatureDb(path.join(dir, 'db'), db); // writes both, incl. the `.zst`
		const cacheDir = sigTmpDir('sigdb-cachedir-zst-');
		const rd = await SigDatabase.open(path.join(dir, `db${SigDbExt}.zst`), { cacheDir });
		expect(rd.lookup('hot')?.exported).toEqual(['h_new']);
		rd.close();
		expect(fs.readdirSync(path.join(cacheDir, 'sigdb')).some(f => f.endsWith(SigDbExt))).toBe(true);
	});
});

describe('sigdb shared-dictionary shards, verification, R-core markers and release dates', () => {
	const exp = (name: string) => ({ name, props: FnProp.Exported, params: [], callees: [], line: 1 });
	function builder(): SigDbBuilder {
		const b = new SigDbBuilder();
		b.addPackage('hot', { latest: '2.0', downloads: 1000 });
		b.addVersion('hot', '1.0', { cran: true, functions: [exp('h_old')], date: Date.UTC(2020, 0, 1) });
		b.addVersion('hot', '2.0', { cran: true, functions: [exp('h_new')], date: Date.UTC(2021, 0, 1) });
		b.addPackage('cold', { latest: '2.0', downloads: 1 });
		b.addVersion('cold', '1.0', ver([exp('c_old')]));
		b.addVersion('cold', '2.0', ver([exp('c_new')]));
		// an R-core / base package (like the historical `mva`): its versions are the R releases it was part of core
		b.addPackage('mva', { latest: '1.9.1', core: true });
		b.addVersion('mva', '1.8.0', { cran: true, functions: [exp('cancor')], date: Date.UTC(2003, 9, 8) });
		b.addVersion('mva', '1.9.1', { cran: true, functions: [exp('cancor')], date: Date.UTC(2004, 5, 5) });
		return b;
	}
	// the real default layout: base R gets its own two shards + is excluded from the popularity shards
	const specs: ShardSpec[] = [
		{ tier: 'current', core: 'only' }, { tier: 'full', core: 'only' },
		{ tier: 'current', shard: 'top', topN: 1, core: 'exclude' }, { tier: 'current', shard: 'rest', topN: 1, core: 'exclude' },
		{ tier: 'full', shard: 'top', topN: 1, core: 'exclude' }, { tier: 'full', shard: 'rest', topN: 1, core: 'exclude' }
	];

	test('buildSharded pools every shard into ONE shared dictionary; base R is isolated into its own shards', () => {
		const sharded = builder().buildSharded(meta, specs);
		expect(sharded.shards.map(s => s.id)).toEqual(['base-current', 'base-full', 'current-top', 'current-rest', 'full-top', 'full-rest']);
		expect(sharded.dictHash).toMatch(/^[0-9a-f]{16}$/);
		for(const s of sharded.shards) {
			expect(s.hash).toMatch(/^[0-9a-f]{16}$/);
		}
		const byId = Object.fromEntries(sharded.shards.map(s => [s.id, Object.keys(s.pkgs).sort()]));
		expect(byId['base-current']).toEqual(['mva']);   // the only R-core package here
		expect(byId['base-full']).toEqual(['mva']);
		// base R must NOT leak into the popularity shards
		for(const id of ['current-top', 'current-rest', 'full-top', 'full-rest']) {
			expect(byId[id]).not.toContain('mva');
		}
		expect(byId['current-top']).toEqual(['hot']);    // most-downloaded non-core
		expect(byId['current-rest']).toEqual(['cold']);
	});

	test('writeShardedDatabase + SigDatabaseSet: shared dict loads once, routes across shards, verifies clean', async() => {
		const dir = sigTmpDir('sigdb-shared-');
		const cacheDir = sigTmpDir('sigdb-shared-cache-');
		const sharded = builder().buildSharded(meta, specs);
		const manifestFile = path.join(dir, 'sigs.manifest.json');
		const manifest = await writeShardedDatabase(path.join(dir, 'sigs'), sharded, manifestFile);
		// exactly one shared dictionary, referenced by every shard
		expect(manifest.dicts?.length).toBe(1);
		expect(manifest.shards.every(s => s.dict === manifest.dicts?.[0].id)).toBe(true);

		const set = await SigDatabaseSet.openManifest(manifestFile, { cacheDir });
		// latest via the current shard; an old version via the full shard — all through the shared dictionary
		expect(set.lookup('hot')?.exported).toEqual(['h_new']);
		expect(set.lookup('hot', '1.0')?.exported).toEqual(['h_old']);
		expect(set.lookup('cold', '1.0')?.exported).toEqual(['c_old']);

		// R-core markers
		expect(set.isBaseR('mva')).toBe(true);
		expect(set.isBaseR('hot')).toBe(false);
		expect(set.coreVersions('mva')?.map(v => v.str)).toEqual(['1.8.0', '1.9.1']); // from the full-history shard
		expect(set.coreVersions('hot')).toBeUndefined();

		// release dates (informative RVersion, not bare strings)
		expect(set.latestVersion('hot')?.str).toBe('2.0');
		expect(set.releaseDate('hot')?.getUTCFullYear()).toBe(2021);
		expect(set.releaseDate('hot', '1.0')?.getUTCFullYear()).toBe(2020);
		expect(set.releaseDates('hot').map(r => r.version.str)).toEqual(['1.0', '2.0']);
		set.close();

		// strong verification gate over the written .br files
		const report = await verifyShardedDatabase(manifestFile, { cacheDir, requirePackages: ['mva', 'hot'] });
		expect(report.errors).toEqual([]);
		expect(report.ok).toBe(true);
		expect(report.dictsOk).toBe(true);
		expect(report.shards.every(s => s.hashOk)).toBe(true);
	});

	test('shards are individually enable/disable-able: include/exclude by id', async() => {
		const dir = sigTmpDir('sigdb-toggle-');
		const cacheDir = sigTmpDir('sigdb-toggle-cache-');
		const sharded = builder().buildSharded(meta, specs);
		const manifestFile = path.join(dir, 'sigs.manifest.json');
		await writeShardedDatabase(path.join(dir, 'sigs'), sharded, manifestFile);

		// current-only: disable the two history shards entirely
		const cur = await SigDatabaseSet.openManifest(manifestFile, { cacheDir, excludeShards: ['full-top', 'full-rest'] });
		expect(cur.manifest.shards.map(s => s.id).sort()).toEqual(['base-current', 'base-full', 'current-rest', 'current-top']);
		expect(cur.lookup('hot')?.exported).toEqual(['h_new']);      // latest still resolves
		expect(cur.hasVersion('hot', '1.0')).toBe(false);            // history shard gone -> old version unreachable
		cur.close();

		// includeShards: load ONLY base R
		const baseOnly = await SigDatabaseSet.openManifest(manifestFile, { cacheDir, includeShards: ['base-current', 'base-full'] });
		expect(baseOnly.packageNames()).toEqual(['mva']);
		expect(baseOnly.has('hot')).toBe(false);
		baseOnly.close();

		// filtering everything away is an error, not a silent empty set
		await expect(SigDatabaseSet.openManifest(manifestFile, { cacheDir, includeShards: ['nope'] }))
			.rejects.toThrow(/no shards left/);
	});

	describe('damaged files', { concurrent: false }, () => {
		const cutOff = (file: string) => fs.truncateSync(file, fs.statSync(file).size >> 1);
		/** a shipped database, i.e., without the plain files, whose files that match are cut off */
		async function damaged(files: RegExp): Promise<{ set: SigDatabaseSet, dir: string, cacheDir: string }> {
			const dir = sigTmpDir('sigdb-damaged-');
			const cacheDir = sigTmpDir('sigdb-damaged-cache-');
			const manifestFile = path.join(dir, 'sigs.manifest.json');
			await writeShardedDatabase(path.join(dir, 'sigs'), builder().buildSharded(meta, specs), manifestFile);
			fs.readdirSync(dir).filter(f => f.endsWith(SigDbExt)).forEach(f => fs.rmSync(path.join(dir, f)));
			fs.readdirSync(dir).filter(f => files.test(f)).forEach(f => cutOff(path.join(dir, f)));
			SigDbIssues.takeNew();
			return { set: await SigDatabaseSet.openManifest(manifestFile, { cacheDir }), dir, cacheDir };
		}
		const best = readableExtsPreferred()[0].slice(1);

		test.skipIf(!zstdSupported()).each([
			['shard', new RegExp(`current-top.*${best}$`)], ['dictionary', new RegExp(`dict.*${best}$`)], ['manifest', new RegExp(`manifest.*${best}$`)]
		])('another copy stands in for a cut off %s', async(what, files) => {
			const { set, dir } = await damaged(files);
			const read = what === 'manifest' ? await SigDatabaseSet.openManifest(path.join(dir, `sigs.manifest.json.${best}`), { cacheDir: sigTmpDir() }) : set;
			expect(read.lookup('hot')?.exported).toEqual(['h_new']);
			expect(SigDbIssues.takeNew()).toEqual([expect.stringMatching(/can not be read .* using .* instead/)]);
			expect(SigDbIssues.takeNew(), 'each issue is told once').toEqual([]);
			set.close();
		});

		test.each([['shard', /current-top/], ['dictionary', /dict/]])('a %s without any intact copy costs its packages, not the analysis', async(_, files) => {
			const { set } = await damaged(files);
			await set.preload();
			/* the shard with the full history may still know the package */
			expect(() => set.lookup('hot')).not.toThrow();
			expect(SigDbIssues.takeNew().join()).toMatch(/ignoring the \d+ packages it holds; use `:signature download`/);
			set.close();
		});

		test('a cut off copy in the cache is unpacked again', async() => {
			const { set, dir, cacheDir } = await damaged(/$^/);
			expect(set.lookup('hot')?.exported).toEqual(['h_new']);
			set.close();
			const cache = path.join(cacheDir, 'sigdb');
			fs.readdirSync(cache).forEach(f => cutOff(path.join(cache, f)));
			const again = await SigDatabaseSet.openManifest(path.join(dir, 'sigs.manifest.json'), { cacheDir });
			expect(again.lookup('hot')?.exported).toEqual(['h_new']);
			expect(SigDbIssues.takeNew()).toEqual([]);
			again.close();
		});
	});

	describe('damaged plain files and unpacked copies', { concurrent: false }, () => {
		const zero = (file: string) => fs.writeFileSync(file, Buffer.alloc(fs.statSync(file).size));
		async function written(): Promise<{ dir: string, manifestFile: string, shardFile: (id: string) => string, dictFile: string }> {
			const dir = sigTmpDir('sigdb-damaged-plain-');
			const manifestFile = path.join(dir, 'sigs.manifest.json');
			const { shards, dicts } = await writeShardedDatabase(path.join(dir, 'sigs'), builder().buildSharded(meta, specs), manifestFile);
			SigDbIssues.takeNew();
			assert(dicts !== undefined);
			return { dir, manifestFile, shardFile: id => path.join(dir, shards.find(s => s.id === id)?.path ?? ''), dictFile: path.join(dir, dicts[0].path) };
		}
		/** runs with the default cache being a fresh folder, and gives that folder */
		async function withCache(run: (cache: string) => Promise<void>): Promise<void> {
			const cache = sigTmpDir('sigdb-damaged-cache-');
			vi.stubEnv('FLOWR_SIGDB_CACHE', cache);
			try {
				await run(path.join(cache, 'sigdb'));
			} finally {
				vi.unstubAllEnvs();
			}
		}

		test.each(['shard', 'dictionary', 'manifest'] as const)('a compressed copy stands in for a cut off plain %s', what => withCache(async() => {
			const { manifestFile, shardFile, dictFile } = await written();
			const file = { shard: shardFile('current-top'), dictionary: dictFile, manifest: manifestFile }[what];
			fs.truncateSync(file, fs.statSync(file).size >> 1);
			const set = await SigDatabaseSet.openManifest(manifestFile);
			expect(set.lookup('hot')?.exported).toEqual(['h_new']);
			expect(SigDbIssues.takeNew()).toEqual([expect.stringContaining(`${file} can not be read`)]);
			set.close();
		}));

		test('a broken dictionary makes nothing up and leaves no file open', () => withCache(async() => {
			const { dir, manifestFile } = await written();
			fs.readdirSync(dir).filter(f => f.includes('dict')).forEach(f => zero(path.join(dir, f)));
			const set = await SigDatabaseSet.openManifest(manifestFile);
			const closed = vi.spyOn(SigDatabase.prototype, 'close');
			for(let i = 0; i < 3; i++) {
				expect(set.lookup('hot')).toBeUndefined();
			}
			expect(closed).toHaveBeenCalledTimes(2);
			closed.mockRestore();
			set.close();
		}));

		test('a package in a damaged part is looked up in the other shard, also for its versions', () => withCache(async() => {
			const { manifestFile, shardFile } = await written();
			zero(shardFile('full-top'));
			const set = await SigDatabaseSet.openManifest(manifestFile);
			expect(set.latestVersion('hot')?.str).toBe('2.0');
			expect(set.lookup('hot')?.exported).toEqual(['h_new']);
			expect(set.lookup('hot', '1.0')).toBeUndefined();
			expect(SigDbIssues.takeNew().join()).toContain(`${shardFile('full-top')} is damaged`);
			set.close();
		}));

		test('a damaged unpacked copy of the right size is restored', () => withCache(async cache => {
			const { dir, manifestFile } = await written();
			fs.readdirSync(dir).filter(f => f.endsWith(SigDbExt)).forEach(f => fs.rmSync(path.join(dir, f)));
			const open = async() => {
				const set = await SigDatabaseSet.openManifest(manifestFile);
				const exported = set.lookup('hot')?.exported;
				set.close();
				return exported;
			};
			expect(await open()).toEqual(['h_new']);
			fs.readdirSync(cache).filter(f => f.endsWith(SigDbExt)).forEach(f => zero(path.join(cache, f)));
			await open();
			expect(SigDbIssues.takeNew().join()).toContain('it is restored on the next start');
			expect(await open()).toEqual(['h_new']);
		}));
	});

	test('a shard whose file is gone is dropped instead of failing every lookup routed to it', async() => {
		const dir = sigTmpDir('sigdb-missing-');
		const cacheDir = sigTmpDir('sigdb-missing-cache-');
		const manifestFile = path.join(dir, 'sigs.manifest.json');
		await writeShardedDatabase(path.join(dir, 'sigs'), builder().buildSharded(meta, specs), manifestFile);
		const all = await SigDatabaseSet.openManifest(manifestFile, { cacheDir });
		const gone = all.manifest.shards.find(s => s.id === 'current-top');
		all.close();
		assert(gone !== undefined);
		for(const f of fs.readdirSync(dir).filter(f => f.startsWith(gone.path))) {
			fs.rmSync(path.join(dir, f));
		}

		const set = await SigDatabaseSet.openManifest(manifestFile, { cacheDir });
		expect(set.manifest.shards.map(s => s.id)).not.toContain('current-top');
		expect(set.lookup('mva')).toBeDefined();
		set.close();
	});

	test('a truncated decompressed cache file is decompressed again', async() => {
		const dir = sigTmpDir('sigdb-trunc-');
		const cacheDir = sigTmpDir('sigdb-trunc-cache-');
		const manifestFile = path.join(dir, 'sigs.manifest.json');
		await writeShardedDatabase(path.join(dir, 'sigs'), builder().buildSharded(meta, specs), manifestFile);
		const first = await SigDatabaseSet.openManifest(manifestFile, { cacheDir });
		await first.preload();
		const expected = first.lookup('hot')?.exported;
		first.close();
		for(const f of fs.readdirSync(cacheDir).filter(f => f.endsWith('.sigs.ndjson'))) {
			fs.truncateSync(path.join(cacheDir, f), 3);
		}

		const again = await SigDatabaseSet.openManifest(manifestFile, { cacheDir });
		expect(again.lookup('hot')?.exported).toEqual(expected);
		again.close();
	});

	test('verification catches a tampered shard hash', async() => {
		const dir = sigTmpDir('sigdb-tamper-');
		const sharded = builder().buildSharded(meta, specs);
		const manifestFile = path.join(dir, 'sigs.manifest.json');
		const manifest = await writeShardedDatabase(path.join(dir, 'sigs'), sharded, manifestFile);
		// corrupt one shard's expected hash in the manifest
		manifest.shards[0].hash = '0000000000000000';
		writeManifest(manifestFile, manifest);
		const report = await verifyShardedDatabase(manifestFile);
		expect(report.ok).toBe(false);
		expect(report.errors.some(e => e.includes('recomputed hash'))).toBe(true);
	});

	test('a database without any string still verifies', async() => {
		const dir = sigTmpDir('sigdb-empty-');
		const sharded = new SigDbBuilder().buildSharded(meta, [{ tier: 'current' }]);
		const manifestFile = path.join(dir, 'sigs.manifest.json');
		await writeShardedDatabase(path.join(dir, 'sigs'), sharded, manifestFile);
		const report = await verifyShardedDatabase(manifestFile);
		expect(report.errors).toEqual([]);
		expect(report.ok).toBe(true);
	});

	test('an in-memory database answers exactly as the same bundle written to disk does', async() => {
		const db = builder().build(meta);
		const dir = sigTmpDir('sigdb-memory-');
		const onDisk = await writeAndOpen(dir, db);
		const inMemory = SigDatabase.fromMemory(db);
		expect(inMemory.packageNames()).toEqual(onDisk.packageNames());
		for(const pkg of onDisk.packageNames()) {
			expect(inMemory.lookup(pkg)).toEqual(onDisk.lookup(pkg));
			expect(inMemory.releaseDates(pkg)).toEqual(onDisk.releaseDates(pkg));
			expect(inMemory.isBaseR(pkg)).toBe(onDisk.isBaseR(pkg));
		}
		// re-hashing works too, so the blobs are reachable without any byte ranges to seek to
		expect(inMemory.allBlobs()).toEqual(onDisk.allBlobs());
		expect(inMemory.contentHash()).toBe(onDisk.contentHash());
		inMemory.close();
		onDisk.close();
	});

	test('release dates survive a full write/read round-trip on a single bundle', async() => {
		const dir = sigTmpDir('sigdb-dates-');
		const db = builder().build(meta);
		const rd = await writeAndOpen(dir, db);
		expect(rd.isBaseR('mva')).toBe(true);
		expect(rd.coreVersions('mva')?.map(v => v.str)).toEqual(['1.8.0', '1.9.1']);
		expect(rd.latestVersion('hot')?.str).toBe('2.0');
		expect(rd.releaseDate('mva', '1.9.1')?.getUTCFullYear()).toBe(2004);
		rd.close();
	});
});

describe('sigdb dependencies and feature selection', () => {
	function withDeps(): SigDbBuilder {
		const b = new SigDbBuilder();
		b.addPackage('p', { latest: '2.0' });
		b.addVersion('p', '1.0', { cran:         true, functions:    [{ name: 'f', props: FnProp.Exported, params: [], callees: [], file: 'R/f.R', line: 1 }],
			dependencies: [{ name: 'R', type: DepType.Depends, constraint: '>= 3.5.0' }, { name: 'R6', type: DepType.Imports }] });
		b.addVersion('p', '2.0', { cran:         true, functions:    [{ name: 'f', props: FnProp.Exported, params: [], callees: [], file: 'R/f.R', line: 1 }],
			dependencies: [{ name: 'R6', type: DepType.Imports }, { name: 'testthat', type: DepType.Suggests, constraint: '>= 2.1.0' }] });
		return b;
	}

	test('dependencies decode per version with type + version qualifier', () => {
		const db = withDeps().build({ ...meta });
		const blob = db.blobs[db.pkgs['p']];
		// round-trip via a written bundle + the reader
		return (async() => {
			const dir = sigTmpDir('sigdb-deps-');
			const rd = await writeAndOpen(dir, db);
			const v2 = rd.dependencies('p');           // latest
			expect(v2).toEqual([
				{ name: 'R6', type: DepType.Imports },
				{ name: 'testthat', type: DepType.Suggests, constraint: '>= 2.1.0' }
			]);
			const v1 = rd.dependencies('p', '1.0');
			expect(v1).toContainEqual({ name: 'R', type: DepType.Depends, constraint: '>= 3.5.0' });
			rd.close();
			// unchanged-across-versions dep lists would pool; here they differ, so two entries
			expect(blob.deps.length).toBe(2);
		})();
	});

	test('feature selection: dependencies-only bundle omits signatures, call graphs and locations', () => {
		const b = new SigDbBuilder();
		b.addPackage('p', { latest: '1.0' });
		b.addVersion('p', '1.0', { cran:      true, functions: [
			{ name: 'f', props: FnProp.Exported, params: [{ name: 'x', default: 'NULL' }], callees: ['g', 'h'], file: 'R/f.R', line: 9 }
		], dependencies: [{ name: 'R6', type: DepType.Imports }] });
		const db = b.build({ ...meta, features: { signatures: false, callGraphs: false, locations: false } });
		const blob = db.blobs[db.pkgs['p']];
		expect(db.content.features).toEqual({ signatures: false, callGraphs: false, locations: false, dependencies: true, classes: true, contracts: true, natives: true });
		expect(blob.sigs.length).toBe(0);   // no signatures stored
		expect(blob.cgs.length).toBe(0);    // no call graphs stored
		const [, sigIdx, cgIdx, bits, fileIdx] = blob.fns[0];
		expect(sigIdx).toBe(-1);
		expect(cgIdx).toBe(-1);
		expect(fileIdx).toBe(-1);           // no location
		expect(bits & FnProp.Exported).toBeTruthy(); // exported flag kept (the export view still works)
		expect(blob.deps.length).toBe(1);   // dependencies kept
	});

	test('exports view still works when only dependencies+exports are stored', () => {
		const b = new SigDbBuilder();
		b.addPackage('p', { latest: '1.0' });
		b.addVersion('p', '1.0', { cran:      true, functions: [
			{ name: 'pub', props: FnProp.Exported, params: [], callees: [], file: 'R/a.R', line: 1 },
			{ name: 'priv', props: 0, params: [], callees: [], file: 'R/a.R', line: 2 }
		] });
		const db = b.build({ ...meta, features: { signatures: false, callGraphs: false } });
		const info = deriveLibraryExports(SigDict.of(db.strings), db.blobs[db.pkgs['p']], db.meta['p'], 'p');
		expect(info?.exported).toEqual(['pub']);
		expect(info?.internal).toEqual(['priv']);
	});
});

describe('sigdb dependency string indices survive the frequency-sort remap', () => {
	test('a rare dependency name/constraint decodes correctly even when the dictionary is heavily reordered', () => {
		const b = new SigDbBuilder();
		// many hot functions/callees so the frequency sort pushes the rare dependency strings to high indices
		const hot = Array.from({ length: 50 }, (_, i) => ({ name: `hot${i}`, props: FnProp.Exported, params: [], callees: ['common', 'c', 'paste', 'list'], line: i }));
		b.addPackage('p', { latest: '1.0' });
		b.addVersion('p', '1.0', { cran:         true, functions:    hot,
			dependencies: [{ name: 'a_very_rare_pkg_name', type: DepType.Imports, constraint: '>= 9.9.9-rare' }] });
		const db = b.build({ ...meta }); // optimizeStrings default on
		const blob = db.blobs[db.pkgs['p']];
		const dep = blob.deps[0][0];
		expect(db.strings[dep[0]]).toBe('a_very_rare_pkg_name');
		expect(db.strings[(dep as [number, number, number])[2]]).toBe('>= 9.9.9-rare');
	});
});

describe('sigdb dual-codec output + runtime-availability source selection', () => {
	const exp = (name: string) => ({ name, props: FnProp.Exported, params: [], callees: [], line: 1 });
	function shardedBuilder(): SigDbBuilder {
		const b = new SigDbBuilder();
		b.addPackage('hot', { latest: '1.0', downloads: 100 });
		b.addVersion('hot', '1.0', ver([exp('h')]));
		b.addPackage('cold', { latest: '1.0', downloads: 1 });
		b.addVersion('cold', '1.0', ver([exp('c')]));
		return b;
	}
	const specs: ShardSpec[] = [{ tier: 'current', shard: 'top', topN: 1 }, { tier: 'current', shard: 'rest', topN: 1 }];

	test('a sharded write emits the `.br` fallback beside every `.zst` for shards, dictionary and manifest', async() => {
		const dir = sigTmpDir('sigdb-dual-');
		const sharded = shardedBuilder().buildSharded(meta, specs);
		const manifestFile = path.join(dir, 'sigs.manifest.json');
		const manifest = await writeShardedDatabase(path.join(dir, 'sigs'), sharded, manifestFile);
		// the brotli fallback exists for the manifest, the shared dictionary and every shard...
		expect(fs.existsSync(`${manifestFile}.br`)).toBe(true);
		expect(fs.existsSync(path.join(dir, `${manifest.dicts?.[0].path}.br`))).toBe(true);
		for(const s of manifest.shards) {
			expect(fs.existsSync(path.join(dir, `${s.path}.br`))).toBe(true);
			expect(fs.existsSync(path.join(dir, `${s.path}.zst`))).toBe(zstdSupported());   // `.zst` only when supported
		}
		expect(fs.existsSync(`${manifestFile}.zst`)).toBe(zstdSupported());
		// no legacy `.gz` is produced anymore
		expect(fs.readdirSync(dir).some(f => f.endsWith('.gz'))).toBe(false);
	});

	test('resolveSource prefers `.zst` when this Node supports it, and falls back to `.br` when only `.br` exists', async() => {
		const dir = sigTmpDir('sigdb-resolve-');
		const sharded = shardedBuilder().buildSharded(meta, specs);
		const manifest = await writeShardedDatabase(path.join(dir, 'sigs'), sharded, path.join(dir, 'sigs.manifest.json'));
		const rel = manifest.shards[0].path;   // e.g. `sigs.current-top.sigs.ndjson`

		// a shipped bundle has only the compressed variants (no plain sidecar): copy just `.br` + `.zst` across
		const shipped = sigTmpDir('sigdb-shipped-');
		for(const e of zstdSupported() ? ['.br', '.zst'] : ['.br']) {
			fs.copyFileSync(path.join(dir, `${rel}${e}`), path.join(shipped, `${rel}${e}`));
		}
		// both variants present -> the preferred one is `.zst` when supported, else the `.br` fallback
		expect(resolveSource(shipped, rel)).toBe(path.join(shipped, `${rel}${zstdSupported() ? '.zst' : '.br'}`));

		// simulate a runtime that cannot use `.zst` (or a `.br`-only bundle): a dir holding only the `.br`
		const brOnly = sigTmpDir('sigdb-br-only-');
		fs.copyFileSync(path.join(dir, `${rel}.br`), path.join(brOnly, `${rel}.br`));
		expect(resolveSource(brOnly, rel)).toBe(path.join(brOnly, `${rel}.br`));   // never a missing/undecodable `.zst`
	});

	test('selectDownloadVariants picks exactly one variant per logical shard: `.zst` when supported, else `.br`', () => {
		// the release hosts both variants of two logical shards plus a `.br`-only legacy shard
		const listed = [
			'current.dict.sigs.ndjson.br', 'current.dict.sigs.ndjson.zst',
			'current.current-top.sigs.ndjson.br', 'current.current-top.sigs.ndjson.zst',
			'legacy.base-current.sigs.ndjson.br'   // only `.br` published -> always chosen regardless of zstd
		];
		const picked = selectDownloadVariants(listed).sort();
		const preferred = zstdSupported() ? '.zst' : '.br';
		expect(picked).toEqual([
			`current.current-top.sigs.ndjson${preferred}`,
			`current.dict.sigs.ndjson${preferred}`,
			'legacy.base-current.sigs.ndjson.br'
		].sort());
		expect(picked.length).toBe(3);   // one per logical shard, never both variants of the same one
	});
});
