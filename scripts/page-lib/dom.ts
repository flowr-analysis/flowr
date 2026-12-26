
/** a new element with its class and text set in one line, the two properties most creations want */
export function el<K extends keyof HTMLElementTagNameMap>(tag: K, className?: string, text?: string): HTMLElementTagNameMap[K] {
	const node = document.createElement(tag);
	if(className) {
		node.className = className;
	}
	if(text !== undefined) {
		node.textContent = text;
	}
	return node;
}

/** opens `link` in a new tab, safely: the target/rel pair every outbound link sets */
export function blank<T extends HTMLAnchorElement>(link: T): T {
	link.target = '_blank';
	link.rel = 'noopener';
	return link;
}

/** where `address` leads from this page, `undefined` if it is none or, like `javascript:`, runs code instead of opening a page */
export function pageAddress(address: string, base: string): string | undefined {
	try {
		const { protocol, href } = new URL(address, base);
		/* the pages work opened from disk as well */
		return protocol === 'https:' || protocol === 'http:' || protocol === 'file:' ? href : undefined;
	} catch{
		return undefined;
	}
}

/** points `link` to `address`, if that is a page */
export function pointTo<T extends HTMLAnchorElement>(link: T, address: string): T {
	const page = pageAddress(address, document.baseURI);
	if(page !== undefined) {
		link.href = page;
	}
	return link;
}

/** a plain button, with what it does said on hover */
export function button(className: string | undefined, text: string, title: string, onClick: (event: MouseEvent) => void): HTMLButtonElement {
	const node = el('button', className, text);
	node.type = 'button';
	node.title = title;
	node.addEventListener('click', onClick);
	return node;
}

/** a new element of its class holding `children`, for the many that are no more than a box around others */
export function wrap<K extends keyof HTMLElementTagNameMap>(tag: K, className: string | undefined, ...children: readonly (Node | string)[]): HTMLElementTagNameMap[K] {
	const node = el(tag, className);
	node.append(...children);
	return node;
}

/** `node` showing the icon `svg`, with the text it stands for as its title */
export function withIcon<T extends HTMLElement>(node: T, svg: string, title: string): T {
	node.innerHTML = svg;
	node.title = title;
	node.setAttribute('aria-label', title);
	return node;
}

/** the dialog `id`, made on first use, showing `content` over the page; a click beside it closes it */
export function showDialog(id: string, ...content: readonly (Node | string)[]): HTMLDialogElement {
	let dialog = document.getElementById(id) as HTMLDialogElement | null;
	if(dialog === null) {
		const made = dialog = Object.assign(el('dialog'), { id });
		made.addEventListener('click', event => event.target === made && made.close());
		document.body.append(made);
	}
	dialog.replaceChildren(...content);
	dialog.showModal();
	return dialog;
}

/** `3 items`, or `1 item` */
export const counted = (n: number, what: string): string => `${n} ${what}${n === 1 ? '' : 's'}`;

/** a checkbox inside its label, which tells `onChange` whether it is ticked now */
export function checkbox(className: string, checked: boolean, onChange: (checked: boolean) => void, ...label: readonly (Node | string)[]): HTMLLabelElement {
	const box = el('input');
	box.type = 'checkbox';
	box.checked = checked;
	box.addEventListener('change', () => onChange(box.checked));
	return wrap('label', className, box, ...label);
}
