import { spawnSync } from 'child_process';
import { assert, describe, test } from 'vitest';
import { decompressBzip2 } from '../../../src/util/decompress/bzip';
import { decompressLzma, decompressXz } from '../../../src/util/decompress/lzma';

/** reproducible noise */
function noise(length: number, mask: number): Buffer {
	let seed = 1;
	return Buffer.from(Uint8Array.from({ length }, () => {
		seed = (seed * 1103515245 + 12345) % 0x80000000;
		return (seed >> 8) & mask;
	}));
}

const Table = `a,b\n${Array.from({ length: 60 }, (_, i) => `${i},${i * i}\n`).join('')}`;

const Formats = [
	{ name: 'bzip2', decompress: decompressBzip2, tool: ['bzip2', '-9c'], table: 'QlpoOTFBWSZTWSjcg2oAANVZAAAQAAR/4DAAMAE0wg1U/00DUJCp/oKjTTINT9EmSZU044Hm9aE5iiconiUTlEyUblE1KOZowkkpol8mczt+ePXZkNuG4dNvXluS0cbi223UMW398vw+nvfbMv1qJux5LwPbxEryPZfb7v7QRvRGxBaPR6AAVVmbwt7qqBRu/pJfTarYgAFnpOcPr5attggA7chkmsvytz3kLmVzuVx7+rVx7jSybt01qrus2wUt6kagu78h8vRrjq+Qq91QKEDY3dFrlLMVZgvLGrK7fUDFZQI4ebx4UDCP8XckU4UJAo3INqA=' },
	{ name: 'xz',    decompress: decompressXz,    tool: ['xz', '-6c'], table: '/Td6WFoAAATm1rRGBMD8AawDIQEWAAAAAAAAAIJDp8vgAasA9F0AMIsIQKZsVOQ+d/KlTZsYqoHV4R1AVPBdRbMLol1gspgLt8SSsSTEHNlo3aB0FWzew2cGr1P55Kx6dXO3HsNKh/CjWMdoECYMsAr2nERqJXVgLQpU5sKHez0G+oBBMTCQtkkwPh3bz24PNscUcygalZX1RRFtMZiGzyBk4g4G/DK303wGy3qgdG/KrnNbpHFhDqfQyXkhOrCW46KgTc9QJ0ZM1dMBWpxgPtZMF6ou0k3UisBOveet8dIwWI6q+7JfQWMqCNsQx28LOu1G+PDPpJquDKTXH1H1EL5nxUwyHWVL6OO4fY73YVwPhrkaw5JbDwUktAArnpYa5sn1/wABmAKsAwAAdwtbTbHEZ/sCAAAAAARZWg==' },
	{ name: 'lzma',  decompress: decompressLzma,  tool: ['xz', '-6c', '--format=lzma'], table: 'XQAAgAD//////////wAwiwhApmxU5D538qVNmxiqgdXhHUBU8F1FswuiXWCymAu3xJKxJMQc2WjdoHQVbN7DZwavU/nkrHp1c7cew0qH8KNYx2gQJgywCvacRGoldWAtClTmwod7PQb6gEExMJC2STA+HdvPbg82xxRzKBqVlfVFEW0xmIbPIGTiDgb8MrfTfAbLeqB0b8quc1ukcWEOp9DJeSE6sJbjoqBNz1AnRkzV0wFanGA+1kwXqi7STdSKwE69563x0jBYjqr7sl9BYyoI2xDHbws67Ub48M+kmq4MpNcfUfUQvmfFTDIdZUvo47h9jvdhXA+GuRrDklswcD/L//Y5/AA=' }
] as const;

const Inputs: Readonly<Record<string, Buffer>> = {
	'nothing':           Buffer.alloc(0),
	'a run of four':     Buffer.from('aaaa'),
	'the longest run':   Buffer.alloc(259, 7),
	'noise':             noise(300_000, 255),
	'two symbols':       noise(300_000, 1),
	/* the runs of one bzip2 block are far more than the 900 kB it holds */
	'runs in one block': Buffer.concat([noise(1000, 255), Buffer.alloc(3_000_000, 3), noise(100_000, 7), Buffer.alloc(2_000_000)])
};

describe.each(Formats)('Decompress $name', ({ decompress, tool: [command, ...args], table }) => {
	const compressed = Buffer.from(table, 'base64');
	test('a table', () => {
		assert.strictEqual(decompress(compressed).toString(), Table);
	});
	test('no more than the limit', () => {
		assert.strictEqual(decompress(compressed, Table.length).length, Table.length);
		assert.throws(() => decompress(compressed, Table.length - 1), RangeError);
	});
	test('data that ends early is an error', () => {
		assert.throws(() => decompress(compressed.subarray(0, compressed.length / 2)), Error);
	});
	describe.skipIf(spawnSync(command, ['--version'], { input: '' }).status !== 0)('what the tool compressed', () => {
		test.each(Object.entries(Inputs))('%s', (_, data) => {
			const packed = spawnSync(command, args, { input: data, maxBuffer: 2 ** 30 }).stdout;
			assert.isTrue(decompress(packed).equals(data));
		});
	});
});

test('several streams in one file', () => {
	for(const { decompress, table } of Formats.slice(0, 2)) {
		const stream = Buffer.from(table, 'base64');
		assert.strictEqual(decompress(Buffer.concat([stream, stream])).toString(), Table + Table);
	}
});
