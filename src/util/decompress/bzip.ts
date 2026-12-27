import { DecompressedOutput } from './output';

const BlockSizeUnit = 100_000;
const MaxCodeBits = 20;
const SymbolsPerSelector = 50;
/** after this many equal bytes comes the number of further ones */
const RunOfEqual = 4;

/** the CRC-32 of bzip2, most significant bit first */
const CrcTable: Uint32Array = Uint32Array.from({ length: 256 }, (_, i) => {
	let c = i << 24;
	for(let k = 0; k < 8; k++) {
		c = c & 0x80000000 ? (c << 1) ^ 0x04c11db7 : c << 1;
	}
	return c >>> 0;
});

class BitReader {
	private window = 0;
	private available = 0;
	constructor(private readonly input: Uint8Array, public at: number) {}

	/** the next `n <= 24` bits */
	bits(n: number): number {
		while(this.available < n) {
			if(this.at >= this.input.length) {
				throw new Error('bzip2: unexpected end of data');
			}
			this.window = (this.window << 8) | this.input[this.at++];
			this.available += 8;
		}
		this.available -= n;
		return (this.window >>> this.available) & ((1 << n) - 1);
	}

	/** goes on with the next whole byte */
	align(): void {
		this.available = 0;
	}
}

/** a canonical Huffman code: `limit[l]` is the last code of length `l`, `offset[l]` leads from a code to its place in `symbols` */
interface HuffmanTable { readonly minimum: number, readonly limit: Int32Array, readonly offset: Int32Array, readonly symbols: Uint16Array }

function huffmanTable(lengths: Uint8Array): HuffmanTable {
	const counts = new Int32Array(MaxCodeBits + 1);
	for(const l of lengths) {
		counts[l]++;
	}
	const symbols = new Uint16Array(lengths.length);
	const limit = new Int32Array(MaxCodeBits + 1).fill(-1);
	const offset = new Int32Array(MaxCodeBits + 1);
	let code = 0;
	let place = 0;
	for(let l = 1; l <= MaxCodeBits; l++) {
		offset[l] = place - code;
		for(let s = 0; s < lengths.length; s++) {
			if(lengths[s] === l) {
				symbols[place++] = s;
			}
		}
		code += counts[l];
		limit[l] = code - 1;
		code <<= 1;
	}
	return { minimum: Math.min(...lengths), limit, offset, symbols };
}

function readSymbol(bits: BitReader, table: HuffmanTable): number {
	let length = table.minimum;
	let code = bits.bits(length);
	while(code > table.limit[length]) {
		if(++length > MaxCodeBits) {
			throw new Error('bzip2: invalid code');
		}
		code = (code << 1) | bits.bits(1);
	}
	return table.symbols[code + table.offset[length]];
}

function readTable(bits: BitReader, symbolCount: number): HuffmanTable {
	const lengths = new Uint8Array(symbolCount);
	let length = bits.bits(5);
	for(let s = 0; s < symbolCount; s++) {
		for(;;) {
			if(length < 1 || length > MaxCodeBits) {
				throw new Error('bzip2: invalid code length');
			}
			if(bits.bits(1) === 0) {
				break;
			}
			length += bits.bits(1) === 0 ? 1 : -1;
		}
		lengths[s] = length;
	}
	return huffmanTable(lengths);
}

/** moves the entry at `index` to the front, and answers it */
function toFront(list: Uint8Array, index: number): number {
	const value = list[index];
	list.copyWithin(1, 0, index);
	list[0] = value;
	return value;
}

/** the bytes a block uses, from a bitmap of bitmaps */
function readAlphabet(bits: BitReader): Uint8Array {
	const groups = bits.bits(16);
	const used: number[] = [];
	for(let g = 0; g < 16; g++) {
		const members = groups & (0x8000 >> g) ? bits.bits(16) : 0;
		for(let m = 0; m < 16; m++) {
			if(members & (0x8000 >> m)) {
				used.push(g * 16 + m);
			}
		}
	}
	return Uint8Array.from(used);
}

/** undoes the Huffman, run-length, and move-to-front coding of a block, the bytes are left in the low bits of `block` */
function readBlockBytes(bits: BitReader, block: Uint32Array): number {
	const alphabet = readAlphabet(bits);
	const endOfBlock = alphabet.length + 1;
	const tableCount = bits.bits(3);
	const selectorCount = bits.bits(15);
	if(alphabet.length === 0 || tableCount < 2 || tableCount > 6 || selectorCount === 0) {
		throw new Error('bzip2: invalid block header');
	}
	const order = Uint8Array.from({ length: tableCount }, (_, i) => i);
	const selectors = new Uint8Array(selectorCount);
	for(let i = 0; i < selectorCount; i++) {
		let index = 0;
		while(bits.bits(1) === 1) {
			if(++index >= tableCount) {
				throw new Error('bzip2: invalid selector');
			}
		}
		selectors[i] = toFront(order, index);
	}
	const tables = Array.from({ length: tableCount }, () => readTable(bits, alphabet.length + 2));

	let count = 0;
	let run = 0;
	let runDigit = 1;
	for(let read = 0; ; read++) {
		const selector = Math.floor(read / SymbolsPerSelector);
		if(selector >= selectorCount) {
			throw new Error('bzip2: more symbols than selectors');
		}
		const symbol = readSymbol(bits, tables[selectors[selector]]);
		if(symbol <= 1) {
			/* a run of the front byte, its length in digits of 1 and 2 */
			run += runDigit * (symbol + 1);
			runDigit *= 2;
			if(run > block.length) {
				throw new Error('bzip2: block too long');
			}
			continue;
		}
		if(count + run + (symbol === endOfBlock ? 0 : 1) > block.length) {
			throw new Error('bzip2: block too long');
		}
		block.fill(alphabet[0], count, count + run);
		count += run;
		run = 0;
		runDigit = 1;
		if(symbol === endOfBlock) {
			return count;
		}
		block[count++] = toFront(alphabet, symbol - 1);
	}
}

/** undoes the Burrows-Wheeler transform and the first run-length coding: what a block holds may be far more than the block size */
function writeBlock(block: Uint32Array, count: number, origin: number, out: DecompressedOutput): number {
	const starts = new Uint32Array(256);
	for(let i = 0; i < count; i++) {
		starts[block[i]]++;
	}
	for(let b = 0, sum = 0; b < 256; b++) {
		const n = starts[b];
		starts[b] = sum;
		sum += n;
	}
	for(let i = 0; i < count; i++) {
		block[starts[block[i] & 0xff]++] |= i << 8;
	}
	let crc = 0xffffffff;
	let next = block[origin] >>> 8;
	let previous = -1;
	let equal = 0;
	for(let i = 0; i < count; i++) {
		const entry = block[next];
		const byte = entry & 0xff;
		next = entry >>> 8;
		const times = equal === RunOfEqual ? byte : 1;
		const value = equal === RunOfEqual ? previous : byte;
		equal = equal === RunOfEqual ? 0 : byte === previous ? equal + 1 : 1;
		/* the byte after a run starts a new one, whatever it is */
		previous = equal === 0 ? -1 : byte;
		out.reserve(times);
		for(let t = 0; t < times; t++) {
			out.bytes[out.length++] = value;
			crc = (crc << 8) ^ CrcTable[(crc >>> 24) ^ value];
		}
	}
	return ~crc >>> 0;
}

function isStreamStart(input: Uint8Array, at: number): boolean {
	return input[at] === 0x42 && input[at + 1] === 0x5a && input[at + 2] === 0x68 && input[at + 3] >= 0x31 && input[at + 3] <= 0x39;
}

/**
 * Decompresses `input`, one or more bzip2 streams.
 * @param input - The compressed data
 * @param limit - The maximum number of bytes to produce
 * @throws a `RangeError` if there are more than `limit` bytes, and an `Error` if the data is damaged
 */
export function decompressBzip2(input: Uint8Array, limit?: number): Buffer {
	const out = new DecompressedOutput(limit);
	if(!isStreamStart(input, 0)) {
		throw new Error('bzip2: not a bzip2 stream');
	}
	for(let start = 0; isStreamStart(input, start);) {
		const block = new Uint32Array((input[start + 3] - 0x30) * BlockSizeUnit);
		const bits = new BitReader(input, start + 4);
		for(;;) {
			const magic = [bits.bits(24), bits.bits(24)];
			const crc = bits.bits(16) * 0x10000 + bits.bits(16);
			if(magic[0] === 0x177245 && magic[1] === 0x385090) {
				break;
			} else if(magic[0] !== 0x314159 || magic[1] !== 0x265359) {
				throw new Error('bzip2: no block where one should start');
			} else if(bits.bits(1) === 1) {
				throw new Error('bzip2: randomized blocks are not supported');
			}
			const origin = bits.bits(24);
			const count = readBlockBytes(bits, block);
			if(origin >= count) {
				throw new Error('bzip2: invalid origin');
			}
			if(writeBlock(block, count, origin, out) !== crc) {
				throw new Error('bzip2: checksum mismatch');
			}
		}
		bits.align();
		start = bits.at;
	}
	return out.finish();
}
