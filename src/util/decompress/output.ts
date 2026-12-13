/** The bytes a decompressor has written so far, in one piece as the formats refer back to them. It grows as needed, but never beyond `limit` bytes. */
export class DecompressedOutput {
	public bytes = new Uint8Array(1 << 16);
	public length = 0;

	constructor(private readonly limit = Infinity) {}

	/**
	 * Makes room for `more` bytes.
	 * @throws a `RangeError` if there would be more than the limit in total
	 */
	reserve(more: number): void {
		const needed = this.length + more;
		if(needed > this.limit) {
			throw new RangeError(`Refusing to decompress more than ${this.limit} bytes`);
		}
		if(needed > this.bytes.length) {
			const grown = new Uint8Array(Math.max(needed, this.bytes.length * 2));
			grown.set(this.bytes.subarray(0, this.length));
			this.bytes = grown;
		}
	}

	/** What was written, without a copy. */
	finish(): Buffer {
		return Buffer.from(this.bytes.buffer, 0, this.length);
	}
}
