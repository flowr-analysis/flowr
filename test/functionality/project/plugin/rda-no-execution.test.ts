import { afterAll, assert, describe, test } from 'vitest';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { RDAParser, SexpType } from '../../../../src/project/plugins/file-plugins/files/flowr-rda-file';
import type { FlowrFileProvider } from '../../../../src/project/context/flowr-file';
import { label } from '../../_helper/label';
import { decompressBzip2 } from '../../../../src/util/decompress/bzip';

/**
 * Serialized R files (`.rda`, `.rds`, `.rdx`) are part of the analyzed, possibly hostile, project.
 * flowR reads them without running R: a namespace reference in such a file must not reach an R session.
 */
describe('Reading serialized R files runs no R', () => {
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'flowr-rda-no-exec-'));
	afterAll(() => fs.rmSync(dir, { recursive: true, force: true }));

	/** an XDR (version 2) serialization stream of a single namespace reference named `name` */
	function namespaceReference(name: string): Buffer {
		function int(v: number) {
			const b = Buffer.alloc(4);
			b.writeInt32BE(v);
			return b;
		}
		const bytes = Buffer.from(name, 'utf8');
		return Buffer.concat([
			Buffer.from('X\n'), int(2), int(0x040400), int(0x020300),
			int(SexpType.NamespaceSxp), int(0), int(1),
			/* CHARSXP, UTF-8 */ int(SexpType.CharSxp | (8 << 12)), int(bytes.length), bytes
		]);
	}

	test.each(['two', 'three'])(label('a crafted namespace name is not evaluated (%s quotes)', ['name-normal'], ['other']), quotes => {
		const marker = path.join(dir, `pwned-${quotes}`).replaceAll('\\', '/');
		const name = quotes === 'two'
			? `x"); file.create("${marker}"); invisible("`
			: `x", "y"); file.create("${marker}"); invisible("`;
		const file = path.join(dir, `evil-${quotes}.rds`);
		fs.writeFileSync(file, namespaceReference(name));
		const result = new RDAParser({ path: () => file } as unknown as FlowrFileProvider, false).parseObject();
		assert.isFalse(fs.existsSync(marker), 'the R code in the namespace name must not run');
		assert.strictEqual((result as { type?: SexpType }).type, SexpType.EnvSxp, 'the namespace is read as an (unknown) environment');
	});

	test(label('bzip2 decompression can be bounded', ['name-normal'], ['other']), () => {
		/* 600 MB of zeros, compressed with `bzip2 -9` */
		const bomb = Buffer.from('QlpoOTFBWSZTWQ4J4t8BX45AAMAAAAggADCATUZCoCWpCoCXMUFZJlNZDgni3wFfjkAAwAAACCAAMIBNRkKgJakKgJcxQVkmU1kOCeLfAV+OQADAAAAIIAAwgE1GQqAlqQqAlzFBWSZTWQ4J4t8BX45AAMAAAAggADCATUZCoCWpCoCXMUFZJlNZDgni3wFfjkAAwAAACCAAMIBNRkKgJakKgJcxQVkmU1kOCeLfAV+OQADAAAAIIAAwgE1GQqAlqQqAlzFBWSZTWQ4J4t8BX45AAMAAAAggADCATUZCoCWpCoCXMUFZJlNZDgni3wFfjkAAwAAACCAAMIBNRkKgJakKgJcxQVkmU1kOCeLfAV+OQADAAAAIIAAwgE1GQqAlqQqAlzFBWSZTWQ4J4t8BX45AAMAAAAggADCATUZCoCWpCoCXMUFZJlNZDgni3wFfjkAAwAAACCAAMIBNRkKgJakKgJcxQVkmU1kOCeLfAV+OQADAAAAIIAAwgE1GQqAlqQqAlzFBWSZTWQ4J4t8BX45AAMAAAAggADCATUZCoCWpCoCXMUFZJlNZJMxqJQAZWlAAwAAAIAAIIAAwzAUppiUkWxJSReLuSKcKEgDqDQYg', 'base64');
		assert.throws(() => decompressBzip2(bomb, 1_000_000), RangeError);
		assert.throws(() => decompressBzip2(bomb, 20_000_000), RangeError);
	});
});

/** R marks ASCII strings as such since 2.10 only, and strings in the session's encoding never: both come without an encoding flag. */
describe('Strings of serialized R files without an encoding flag', () => {
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'flowr-rda-native-'));
	afterAll(() => fs.rmSync(dir, { recursive: true, force: true }));

	const int = (v: number) => {
		const b = Buffer.alloc(4);
		b.writeInt32BE(v);
		return b;
	};
	/** `save()` of one object of that name, `NULL`, in version 2 or (stating `encoding`) version 3 of the format */
	const workspace = (name: Buffer, encoding?: string) => Buffer.concat([
		Buffer.from(encoding === undefined ? 'RDX2\nX\n' : 'RDX3\nX\n'), int(encoding === undefined ? 2 : 3), int(0x010601), int(0x010400),
		...encoding === undefined ? [] : [int(encoding.length), Buffer.from(encoding)],
		int(SexpType.ListSxp | (1 << 10)), int(SexpType.SymSxp), int(SexpType.CharSxp), int(name.length), name, int(254), int(254)
	]);

	test.each([
		['ASCII, as R 1.6 wrote it', Buffer.from('welding'), undefined, 'welding'],
		['UTF-8', Buffer.from('größe', 'utf8'), undefined, 'größe'],
		['Latin-1', Buffer.from('größe', 'latin1'), undefined, 'größe'],
		['the encoding the file states', Buffer.from([0xf0, 0xf2]), 'KOI8-R', 'ПР'],
		['an encoding unknown here', Buffer.from('größe', 'utf8'), 'no-such-encoding', 'größe']
	])(label('%s', ['name-normal'], ['other']), (title, name, encoding, expected) => {
		const file = path.join(dir, `${title.replace(/\W/g, '-')}.rda`);
		fs.writeFileSync(file, workspace(name, encoding));
		const objects = new RDAParser({ path: () => file } as unknown as FlowrFileProvider, true).parse();
		assert.deepStrictEqual(objects?.map(o => o.name), [expected]);
	});

	test(label('a workspace from before R 1.4 is unreadable, not empty', ['name-normal'], ['other']), () => {
		const file = path.join(dir, 'version-one.rda');
		fs.writeFileSync(file, Buffer.concat([Buffer.from('RDX1\n'), int(0), int(0)]));
		assert.throws(() => new RDAParser({ path: () => file } as unknown as FlowrFileProvider, true).parse(), /before R 1\.4/);
	});
});
