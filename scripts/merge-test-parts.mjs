/**
 * Merges what the parts (shards) of the functionality tests reported, so that readers get the files one full run would write.
 * Usage: node merge-test-parts.mjs <folder with one folder per part> <output folder>
 */
import fs from 'node:fs';
import path from 'node:path';

const [partsFolder, outFolder] = process.argv.slice(2);
if(!partsFolder || !outFolder) {
	console.error('usage: merge-test-parts.mjs <parts folder> <output folder>');
	process.exit(2);
}

/** What every part wrote to the given file, a part without it is an error */
function readParts(file) {
	return fs.readdirSync(partsFolder).sort().map(part => JSON.parse(fs.readFileSync(path.join(partsFolder, part, file), 'utf-8')));
}

/** The labels of each capability over all parts, their ids are unique already */
function mergeLabels(parts) {
	const merged = new Map();
	for(const [capability, labels] of parts.flat()) {
		merged.set(capability, (merged.get(capability) ?? []).concat(labels));
	}
	return [...merged];
}

/** Sums up the counts of the json reports of vitest, without their coverage, which Codecov merges */
function mergeResults(parts) {
	const merged = {
		startTime:   Math.min(...parts.map(p => p.startTime)),
		success:     parts.every(p => p.success),
		testResults: parts.flatMap(p => p.testResults)
	};
	for(const count of Object.keys(parts[0]).filter(key => key.startsWith('num'))) {
		merged[count] = parts.reduce((sum, p) => sum + p[count], 0);
	}
	return merged;
}

const labels = mergeLabels(readParts('flowr-test-details.json'));
const results = mergeResults(readParts('flowr-test-results.json'));
if(labels.length === 0 || results.numTotalTests === 0) {
	throw new Error('the parts report no labels or no tests, so something went wrong when they were written');
}
fs.mkdirSync(outFolder, { recursive: true });
fs.writeFileSync(path.join(outFolder, 'flowr-test-details.json'), JSON.stringify(labels));
fs.writeFileSync(path.join(outFolder, 'flowr-test-results.json'), JSON.stringify(results));
console.log(`merged ${results.numTotalTests} tests in ${results.testResults.length} files, with labels for ${labels.length} capabilities`);
