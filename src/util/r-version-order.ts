/** where the segment of `version` starting at `start` ends, at the next `.` or `-` or the end of the string */
function segmentEnd(version: string, start: number): number {
	let end = start;
	while(end < version.length && version[end] !== '.' && version[end] !== '-') {
		end++;
	}
	return end;
}

/** the number a segment stands for as `Number` reads it, `0` for anything that is none */
function segmentValue(version: string, start: number, end: number): number {
	/* past 15 digits summing them up would round differently than `Number` does */
	if(end - start > 15) {
		return Number(version.slice(start, end)) || 0;
	}
	let value = 0;
	for(let i = start; i < end; i++) {
		const digit = version.charCodeAt(i) - 48;
		if(digit < 0 || digit > 9) {
			return Number(version.slice(start, end)) || 0;
		}
		value = value * 10 + digit;
	}
	return value;
}

/** Compares two R version strings as R's `numeric_version` does: split on `.` and `-`, numerically, padded with zeros (`0.4-9 < 0.4.10 < 1.0`). */
export function compareRVersions(a: string | undefined, b: string | undefined): number {
	// an absent version sorts below any concrete one (so ascending order puts `undefined` first, descending last)
	if(a === undefined || b === undefined) {
		return a === b ? 0 : a === undefined ? -1 : 1;
	} else if(a === b) {
		return 0;
	}
	/* a string of n separators has n + 1 segments, so a segment starts at every index up to and including its length */
	for(let i = 0, j = 0; i <= a.length || j <= b.length;) {
		const endA = i <= a.length ? segmentEnd(a, i) : i, endB = j <= b.length ? segmentEnd(b, j) : j;
		const x = i <= a.length ? segmentValue(a, i, endA) : 0, y = j <= b.length ? segmentValue(b, j, endB) : 0;
		if(x !== y) {
			return x - y;
		}
		i = endA + 1;
		j = endB + 1;
	}
	return 0;
}
