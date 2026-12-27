/** `3 items`, or `1 item` */
export function counted(n: number, what: string): string {
	return `${n} ${what}${n === 1 ? '' : 's'}`;
}
