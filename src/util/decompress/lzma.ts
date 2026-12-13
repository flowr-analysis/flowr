import { DecompressedOutput } from './output';

/*
 * The decoders for `.xz` (LZMA2) and the older `.lzma`, the formats R's `save(compress = "xz")` writes and reads.
 * See the LZMA specification of the LZMA SDK and https://tukaani.org/xz/xz-file-format.txt
 */

const ProbabilityBits = 11;
const ProbabilityInit = 1 << (ProbabilityBits - 1);
const AdaptShift = 5;
const States = 12;
const MaxPositionStates = 16;
const FirstLiteralStates = 7;
const MinMatch = 2;
const LengthStates = 4;
const AlignBits = 4;
/** distance slots below are distances, the ones below {@link EndModelSlot} have their own probabilities */
const StartModelSlot = 4;
const EndModelSlot = 14;

const probabilities = (n: number) => new Uint16Array(n).fill(ProbabilityInit);

/** match lengths: below 8 and 16 by the position, the others not */
class LengthModel {
	readonly choice = probabilities(2);
	readonly low = probabilities(MaxPositionStates << 3);
	readonly mid = probabilities(MaxPositionStates << 3);
	readonly high = probabilities(1 << 8);
}

class LzmaDecoder {
	private range = 0;
	private code = 0;
	private at = 0;
	private end = 0;

	private lc = 0;
	private literalPositionMask = 0;
	private positionMask = 0;
	private state = 0;
	private reps: [number, number, number, number] = [0, 0, 0, 0];
	private literals = probabilities(0);
	private isMatch = probabilities(0);
	private isRep = probabilities(0);
	private isRepG0 = probabilities(0);
	private isRepG1 = probabilities(0);
	private isRepG2 = probabilities(0);
	private isRep0Long = probabilities(0);
	private slots = probabilities(0);
	private distances = probabilities(0);
	private align = probabilities(0);
	private matchLength = new LengthModel();
	private repLength = new LengthModel();
	/** where the dictionary starts in the output, a distance does not reach beyond */
	public dictionaryStart = 0;

	constructor(private readonly input: Uint8Array, private readonly out: DecompressedOutput) {}

	setProperties(byte: number): void {
		if(byte >= 9 * 5 * 5) {
			throw new Error('lzma: invalid properties');
		}
		this.lc = byte % 9;
		const lp = Math.floor(byte / 9) % 5;
		this.literalPositionMask = (1 << lp) - 1;
		this.positionMask = (1 << Math.floor(byte / 45)) - 1;
		this.literals = probabilities(0x300 << (this.lc + lp));
		this.resetState();
	}

	resetState(): void {
		this.state = 0;
		this.reps = [0, 0, 0, 0];
		this.literals.fill(ProbabilityInit);
		this.isMatch = probabilities(States * MaxPositionStates);
		this.isRep = probabilities(States);
		this.isRepG0 = probabilities(States);
		this.isRepG1 = probabilities(States);
		this.isRepG2 = probabilities(States);
		this.isRep0Long = probabilities(States * MaxPositionStates);
		this.slots = probabilities(LengthStates << 6);
		this.distances = probabilities(1 << (EndModelSlot >> 1));
		this.align = probabilities(1 << AlignBits);
		this.matchLength = new LengthModel();
		this.repLength = new LengthModel();
	}

	/** starts to read the range coded data of `input` from `at` to `end` */
	startRange(at: number, end: number): void {
		if(end > this.input.length || end - at < 5 || this.input[at] !== 0) {
			throw new Error('lzma: damaged data');
		}
		this.range = 0xffffffff;
		this.code = ((this.input[at + 1] << 24) | (this.input[at + 2] << 16) | (this.input[at + 3] << 8) | this.input[at + 4]) >>> 0;
		this.at = at + 5;
		this.end = end;
	}

	private normalize(): void {
		if(this.range < 0x1000000) {
			if(this.at >= this.end) {
				throw new Error('lzma: unexpected end of data');
			}
			this.range = (this.range << 8) >>> 0;
			this.code = ((this.code << 8) | this.input[this.at++]) >>> 0;
		}
	}

	private bit(model: Uint16Array, index: number): number {
		this.normalize();
		const p = model[index];
		const bound = (this.range >>> ProbabilityBits) * p;
		if(this.code < bound) {
			this.range = bound;
			model[index] = p + (((1 << ProbabilityBits) - p) >>> AdaptShift);
			return 0;
		}
		this.range -= bound;
		this.code -= bound;
		model[index] = p - (p >>> AdaptShift);
		return 1;
	}

	private directBits(n: number): number {
		let result = 0;
		for(let i = 0; i < n; i++) {
			this.normalize();
			this.range >>>= 1;
			const one = this.code >= this.range;
			if(one) {
				this.code -= this.range;
			}
			result = result * 2 + (one ? 1 : 0);
		}
		return result;
	}

	private tree(model: Uint16Array, offset: number, bits: number): number {
		let m = 1;
		for(let i = 0; i < bits; i++) {
			m = (m << 1) | this.bit(model, offset + m);
		}
		return m - (1 << bits);
	}

	/** like {@link tree}, with the least significant bit first */
	private reverseTree(model: Uint16Array, offset: number, bits: number): number {
		let m = 1;
		let result = 0;
		for(let i = 0; i < bits; i++) {
			const b = this.bit(model, offset + m);
			m = (m << 1) | b;
			result |= b << i;
		}
		return result;
	}

	private length(model: LengthModel, positionState: number): number {
		if(this.bit(model.choice, 0) === 0) {
			return this.tree(model.low, positionState << 3, 3);
		}
		return this.bit(model.choice, 1) === 0 ? 8 + this.tree(model.mid, positionState << 3, 3) : 16 + this.tree(model.high, 0, 8);
	}

	private distance(length: number): number {
		const slot = this.tree(this.slots, Math.min(length, LengthStates - 1) << 6, 6);
		if(slot < StartModelSlot) {
			return slot;
		}
		const bits = (slot >> 1) - 1;
		const base = (2 | (slot & 1)) * 2 ** bits;
		if(slot < EndModelSlot) {
			return base + this.reverseTree(this.distances, base - slot, bits);
		}
		return base + this.directBits(bits - AlignBits) * (1 << AlignBits) + this.reverseTree(this.align, 0, AlignBits);
	}

	private literal(position: number): void {
		const { out } = this;
		const previous = position > 0 ? out.bytes[out.length - 1] : 0;
		const offset = 0x300 * (((position & this.literalPositionMask) << this.lc) + (previous >> (8 - this.lc)));
		let symbol = 1;
		if(this.state >= FirstLiteralStates) {
			let match = out.bytes[out.length - this.reps[0] - 1];
			while(symbol < 0x100) {
				const expected = (match >> 7) & 1;
				match <<= 1;
				const b = this.bit(this.literals, offset + ((1 + expected) << 8) + symbol);
				symbol = (symbol << 1) | b;
				if(b !== expected) {
					break;
				}
			}
		}
		while(symbol < 0x100) {
			symbol = (symbol << 1) | this.bit(this.literals, offset + symbol);
		}
		out.reserve(1);
		out.bytes[out.length++] = symbol & 0xff;
		this.state = this.state < 4 ? 0 : this.state < 10 ? this.state - 3 : this.state - 6;
	}

	/** the length of the match to repeat, whose distance is then `reps[0]`; 0 for the single byte of a short repetition */
	private repeated(positionState: number): number {
		const { state, reps } = this;
		const afterLiteral = state < FirstLiteralStates;
		if(this.bit(this.isRepG0, state) === 0) {
			if(this.bit(this.isRep0Long, state * MaxPositionStates + positionState) === 0) {
				this.state = afterLiteral ? 9 : 11;
				return 1;
			}
		} else if(this.bit(this.isRepG1, state) === 0) {
			this.reps = [reps[1], reps[0], reps[2], reps[3]];
		} else if(this.bit(this.isRepG2, state) === 0) {
			this.reps = [reps[2], reps[0], reps[1], reps[3]];
		} else {
			this.reps = [reps[3], reps[0], reps[1], reps[2]];
		}
		const length = MinMatch + this.length(this.repLength, positionState);
		this.state = afterLiteral ? 8 : 11;
		return length;
	}

	/**
	 * Decodes until the output is `until` bytes long.
	 * @returns whether this was reached, and not the marker that ends a stream of unknown length
	 */
	decode(until: number): boolean {
		const { out } = this;
		while(out.length < until) {
			const position = out.length - this.dictionaryStart;
			const positionState = position & this.positionMask;
			if(this.bit(this.isMatch, this.state * MaxPositionStates + positionState) === 0) {
				this.literal(position);
				continue;
			}
			let length: number;
			if(this.bit(this.isRep, this.state) === 1) {
				length = this.repeated(positionState);
			} else {
				const coded = this.length(this.matchLength, positionState);
				const distance = this.distance(coded);
				if(distance === 0xffffffff) {
					return false;
				}
				this.reps = [distance, this.reps[0], this.reps[1], this.reps[2]];
				this.state = this.state < FirstLiteralStates ? 7 : 10;
				length = MinMatch + coded;
			}
			if(this.reps[0] >= position || out.length + length > until) {
				throw new Error('lzma: damaged data');
			}
			out.reserve(length);
			const { bytes } = out;
			for(let i = 0, from = out.length - this.reps[0] - 1; i < length; i++) {
				bytes[out.length++] = bytes[from++];
			}
		}
		return true;
	}
}

/**
 * Decompresses the data of a `.lzma` file.
 * @param input - The compressed data
 * @param limit - The maximum number of bytes to produce
 * @throws a `RangeError` if there are more than `limit` bytes, and an `Error` if the data is damaged
 */
export function decompressLzma(input: Uint8Array, limit?: number): Buffer {
	if(input.length < 13) {
		throw new Error('lzma: unexpected end of data');
	}
	const header = Buffer.from(input.buffer, input.byteOffset, 13);
	const size = header.readBigUInt64LE(5);
	const out = new DecompressedOutput(limit);
	const decoder = new LzmaDecoder(input, out);
	decoder.setProperties(input[0]);
	decoder.startRange(13, input.length);
	decoder.decode(size === 0xffffffffffffffffn ? Infinity : Number(size));
	return out.finish();
}

const XzMagic = [0xfd, 0x37, 0x7a, 0x58, 0x5a, 0x00];
const XzHeaderSize = 12;
const Lzma2Filter = 0x21;
/** how many bytes the check after a block has, by its kind */
const CheckSizes = [0, 4, 4, 4, 8, 8, 8, 16, 16, 16, 32, 32, 32, 64, 64, 64];

/** the chunks of an LZMA2 stream from `at` on, answers where it ends */
function decodeLzma2(input: Uint8Array, at: number, out: DecompressedOutput): number {
	const decoder = new LzmaDecoder(input, out);
	decoder.dictionaryStart = out.length;
	for(;;) {
		const control = input[at++];
		if(control === 0) {
			return at;
		} else if(control === undefined || (control > 2 && control < 0x80)) {
			throw new Error('xz: damaged data');
		}
		const sizeLow = (input[at] << 8) + input[at + 1] + 1;
		at += 2;
		if(control <= 2) {
			/* stored as it is */
			if(control === 1) {
				decoder.dictionaryStart = out.length;
			}
			if(at + sizeLow > input.length) {
				throw new Error('xz: unexpected end of data');
			}
			out.reserve(sizeLow);
			out.bytes.set(input.subarray(at, at + sizeLow), out.length);
			out.length += sizeLow;
			at += sizeLow;
			continue;
		}
		const size = ((control & 0x1f) << 16) + sizeLow;
		const packed = (input[at] << 8) + input[at + 1] + 1;
		at += 2;
		const reset = (control >> 5) & 3;
		if(reset === 3) {
			decoder.dictionaryStart = out.length;
		}
		if(reset >= 2) {
			decoder.setProperties(input[at++]);
		} else if(reset === 1) {
			decoder.resetState();
		}
		out.reserve(size);
		decoder.startRange(at, at + packed);
		if(!decoder.decode(out.length + size)) {
			throw new Error('xz: damaged data');
		}
		at += packed;
	}
}

/** a number of 7 bits per byte, the least significant first */
function variableLength(input: Uint8Array, at: number): [value: number, next: number] {
	let value = 0;
	for(let i = 0; i < 9; i++) {
		const byte = input[at + i];
		value += (byte & 0x7f) * 2 ** (7 * i);
		if((byte & 0x80) === 0) {
			return [value, at + i + 1];
		}
	}
	throw new Error('xz: damaged data');
}

/** Checks that the only filter of the block whose header starts at `at` is LZMA2, without the ones for machine code. */
function checkFilters(input: Uint8Array, at: number): void {
	const flags = input[at + 1];
	let next = at + 2;
	for(const present of [0x40, 0x80]) {
		if(flags & present) {
			next = variableLength(input, next)[1];
		}
	}
	const [filter] = variableLength(input, next);
	if((flags & 3) !== 0 || filter !== Lzma2Filter) {
		throw new Error('xz: only LZMA2 without further filters is supported');
	}
}

const aligned = (n: number) => Math.ceil(n / 4) * 4;

/**
 * Decompresses the data of an `.xz` file, one or more streams. The checks of the blocks are not verified.
 * @param input - The compressed data
 * @param limit - The maximum number of bytes to produce
 * @throws a `RangeError` if there are more than `limit` bytes, and an `Error` if the data is damaged
 */
export function decompressXz(input: Uint8Array, limit?: number): Buffer {
	const out = new DecompressedOutput(limit);
	const isStart = (at: number) => XzMagic.every((b, i) => input[at + i] === b);
	if(!isStart(0)) {
		throw new Error('xz: not an xz stream');
	}
	for(let start = 0; isStart(start);) {
		const checkSize = CheckSizes[input[start + 7] & 0xf];
		let at = start + XzHeaderSize;
		while(input[at] !== 0) {
			if(at >= input.length) {
				throw new Error('xz: unexpected end of data');
			}
			checkFilters(input, at);
			/* sizes are multiples of four from the start of the stream on */
			const data = at + (input[at] + 1) * 4;
			at = start + aligned(decodeLzma2(input, data, out) - start) + checkSize;
		}
		/* the index lists the blocks once more, and the footer follows */
		let [records, next] = variableLength(input, at + 1);
		for(; records > 0; records--) {
			next = variableLength(input, variableLength(input, next)[1])[1];
		}
		at = start + aligned(next - start) + 4 + XzHeaderSize;
		/* streams may be padded with zeros */
		while(at < input.length && input[at] === 0) {
			at++;
		}
		start = at;
	}
	return out.finish();
}
