/** Rounds a number to the specified number of decimal places. */
export function roundToDecimals(value: number, decimals: number): number {
	const factor = 10 ** decimals;
	return Math.round(value * factor) / factor;
}

/**
 * `n!` as a number, exact up to `18!` and `Infinity` from `171!` on.
 * @example
 * ```ts
 * factorial(4); // 24
 * ```
 */
export function factorial(n: number): number {
	let product = 1;
	for(let k = 2; k <= n; k++) {
		product *= k;
	}
	return product;
}

/**
 * The binomial coefficient `n` choose `k`, the number of ways to pick `k` of `n` things, `0` for `k` outside `0..n`.
 * @example
 * ```ts
 * binomial(5, 2); // 10
 * ```
 */
export function binomial(n: number, k: number): number {
	if(k < 0 || k > n) {
		return 0;
	}
	let product = 1;
	for(let i = 1; i <= Math.min(k, n - k); i++) {
		product = product * (n - i + 1) / i;
	}
	return Math.round(product);
}

/**
 * `log10(n!)`, which stays finite where `n!` overflows.
 * @example
 * ```ts
 * log10Factorial(200); // 374.896...
 * ```
 */
export function log10Factorial(n: number): number {
	let sum = 0;
	for(let k = 2; k <= n; k++) {
		sum += Math.log10(k);
	}
	return sum;
}

/**
 * `log10` of a positive big integer, which may be far beyond what a number holds.
 * @example
 * ```ts
 * log10BigInt(10n ** 400n); // 400
 * ```
 */
export function log10BigInt(x: bigint): number {
	if(x <= 0n) {
		return -Infinity;
	}
	const digits = x.toString();
	return Math.log10(Number(`0.${digits.slice(0, 17)}`)) + digits.length;
}
