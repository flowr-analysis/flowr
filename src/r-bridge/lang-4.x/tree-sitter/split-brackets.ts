/** What may hold brackets that open and close nothing: comments, raw and plain strings, quoted names, and special operators. */
const Skipped = /#[^\n]*|[rR](["'])(-*)(?:\([\s\S]*?\)\2\1|\[[\s\S]*?\]\2\1|\{[\s\S]*?\}\2\1)|"(?:[^"\\]|\\[\s\S])*"|'(?:[^'\\]|\\[\s\S])*'|`(?:[^`\\]|\\[\s\S])*`|%[^%\n]*%/y;
/** The closing brackets of a `[[` R allows to be apart, up to the second one. */
const ApartClosing = /\](\s+)\]/y;
const Closing: Readonly<Record<string, string>> = { ')': '(', '}': '{', ']': '[' };

/**
 * R reads the end of `x[[i]]` as two brackets, so `x[[i] ]` is fine as well, while the grammar of tree-sitter only knows `]]` and
 * fails on it. This moves the second bracket to the first (`x[[i]] `), which means the same and leaves everything else where it is.
 * @returns the code to parse instead, `undefined` if there is no such access
 */
export function joinClosingBrackets(code: string): string | undefined {
	const open: string[] = [];
	let joined = '';
	let copied = 0;
	for(let at = 0; at < code.length; at++) {
		const char = code[at];
		if(char === '(' || char === '{') {
			open.push(char);
		} else if(char === '[') {
			const double = code[at + 1] === '[';
			open.push(double ? '[[' : '[');
			at += double ? 1 : 0;
		} else if(char === ']' && open.at(-1) === '[[') {
			open.pop();
			ApartClosing.lastIndex = at;
			const apart = ApartClosing.exec(code);
			if(apart !== null) {
				joined += `${code.slice(copied, at)}]]${apart[1]}`;
				copied = at + apart[0].length;
			}
			at = apart !== null ? at + apart[0].length - 1 : code[at + 1] === ']' ? at + 1 : at;
		} else if(Closing[char] !== undefined && open.at(-1) === Closing[char]) {
			open.pop();
		} else {
			Skipped.lastIndex = at;
			/* an `r` that ends a name starts no raw string */
			if(!((char === 'r' || char === 'R') && /[\w.]/.test(code[at - 1] ?? '')) && Skipped.test(code)) {
				at = Skipped.lastIndex - 1;
			}
		}
	}
	return copied === 0 ? undefined : joined + code.slice(copied);
}

/** A lone CR ends a line for R but not for the grammar; the length and hence every offset stays. */
export function loneCrAsLineFeed(code: string): string {
	return code.replace(/\r(?!\n)/g, '\n');
}
