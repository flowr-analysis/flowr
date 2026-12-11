import fs from 'fs';
import path from 'path';
import zlib from 'zlib';

const dir = process.argv[2] ?? 'dist/src/data/sigdb';
if(!fs.existsSync(dir)) {
	console.log(`no sigdb data at ${dir}`);
	process.exit(0);
}

const zstdDecompress = (zlib as { zstdDecompressSync?: (buf: Buffer) => Buffer }).zstdDecompressSync;
const decoders: Record<string, ((buf: Buffer) => Buffer) | undefined> = {
	'.br':  buf => zlib.brotliDecompressSync(buf, { params: { [zlib.constants.BROTLI_DECODER_PARAM_LARGE_WINDOW]: 1 } }),
	'.zst': zstdDecompress
};

let done = 0;
for(const file of fs.readdirSync(dir)) {
	const ext = path.extname(file);
	if(!(ext in decoders)) {
		continue;
	}
	const decode = decoders[ext];
	if(typeof decode !== 'function') {
		console.log(`  skip ${file} (zstd not supported in this Node version)`);
		continue;
	}
	const from = path.join(dir, file);
	const to = from.slice(0, -ext.length);
	if(fs.existsSync(to)) {
		continue;
	}
	const plain = decode(fs.readFileSync(from));
	fs.writeFileSync(to, plain);
	fs.rmSync(from);
	done++;
	console.log(`  decompress ${file} -> ${path.basename(to)} (${(plain.length / 1e6).toFixed(2)} MB)`);
}
console.log(`sigdb: decompressed ${done} shard${done === 1 ? '' : 's'} in ${dir}`);
