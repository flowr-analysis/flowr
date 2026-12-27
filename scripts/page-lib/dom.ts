/**
 * The protocols whose addresses open a page. Everything else, like `javascript:` or `data:`, can run code, so it never
 * becomes the address of a link: add a protocol here to allow it. `file:` is here as the pages work opened from disk.
 */
const PageProtocols: ReadonlySet<string> = new Set(['https:', 'http:', 'file:']);

/** whether following `url` shows another page than this one, a query is how a page navigates within itself */
function leaves(url: URL): boolean {
	const here = new URL(document.baseURI);
	return url.protocol !== here.protocol || url.host !== here.host || url.pathname !== here.pathname || url.hash !== '';
}

/** where `address` leads from this page, an empty one would only lead back to it and counts as none */
function fromHere(address: string | undefined): URL | undefined {
	return address ? Dom.pageAddress(address, document.baseURI) : undefined;
}

/**
 * Helper functions to build the DOM of the pages.
 *
 * Addresses may come from the analyzed program or the URL of the page, so set them with {@link Dom.link},
 * {@link Dom.setAddress}, and {@link Dom.open} only, never through `href` or `window.open`.
 */
export const Dom = {
	/** a new element of the class, holding the given texts and nodes (`undefined` ones are left out) */
	element<K extends keyof HTMLElementTagNameMap>(
		this: void,
		tag: K,
		className?: string,
		...children: readonly (Node | string | undefined)[]
	): HTMLElementTagNameMap[K] {
		const node = document.createElement(tag);
		if(className) {
			node.className = className;
		}
		for(const child of children) {
			if(child !== undefined) {
				node.append(child);
			}
		}
		return node;
	},
	/** `node` with what it means on hover, if there is anything to say */
	titled<T extends HTMLElement>(this: void, node: T, title: string | undefined): T {
		if(title) {
			node.title = title;
		}
		return node;
	},
	/** `node` showing the icon `svg`, with the text it stands for as its title */
	icon<T extends HTMLElement>(this: void, node: T, svg: string, title: string): T {
		node.innerHTML = svg;
		node.title = title;
		node.setAttribute('aria-label', title);
		return node;
	},
	/** a plain button, with what it does said on hover */
	button(
		this: void,
		className: string | undefined,
		text: string,
		title?: string,
		onClick?: (event: MouseEvent) => void
	): HTMLButtonElement {
		const node = Dom.titled(Dom.element('button', className, text), title);
		node.type = 'button';
		if(onClick) {
			node.addEventListener('click', onClick);
		}
		return node;
	},
	/** a checkbox inside its label, which tells `onChange` whether it is ticked now */
	checkbox(
		this: void,
		className: string,
		checked: boolean,
		onChange: (checked: boolean) => void,
		...label: readonly (Node | string)[]
	): HTMLLabelElement {
		const box = Dom.element('input');
		box.type = 'checkbox';
		box.checked = checked;
		box.addEventListener('change', () => onChange(box.checked));
		return Dom.element('label', className, box, ...label);
	},
	/** the dialog `id`, made on first use, showing `content` over the page; a click beside it closes it */
	dialog(this: void, id: string, ...content: readonly (Node | string)[]): HTMLDialogElement {
		let dialog = document.getElementById(id) as HTMLDialogElement | null;
		if(dialog === null) {
			const made = dialog = Object.assign(Dom.element('dialog'), { id });
			made.addEventListener('click', event => event.target === made && made.close());
			document.body.append(made);
		}
		dialog.replaceChildren(...content);
		dialog.showModal();
		return dialog;
	},
	/** where `address` leads from the page at `base`, `undefined` if it is none or does not open a page */
	pageAddress(this: void, address: string, base: string): URL | undefined {
		try {
			const url = new URL(address, base);
			return PageProtocols.has(url.protocol) ? url : undefined;
		} catch{
			return undefined;
		}
	},
	/** points `link` to `address` if that opens a page, in a new tab if it is another one than this */
	setAddress(this: void, link: HTMLAnchorElement, address: string | undefined): void {
		const url = fromHere(address);
		if(url === undefined) {
			return;
		}
		link.href = url.href;
		if(leaves(url)) {
			link.target = '_blank';
			link.rel = 'noopener';
		}
	},
	/** a link saying `text`, leading to `address` as {@link Dom.setAddress} allows it, with what it leads to on hover */
	link(this: void, className: string | undefined, text: string, address: string | undefined, title?: string): HTMLAnchorElement {
		const node = Dom.titled(Dom.element('a', className, text), title);
		Dom.setAddress(node, address);
		return node;
	},
	/** opens `address` in a new tab, if it opens a page */
	open(this: void, address: string | undefined): void {
		const url = fromHere(address);
		if(url !== undefined) {
			window.open(url.href, '_blank', 'noopener');
		}
	},
	/** saves `text` as the file `name` */
	download(this: void, name: string, text: string): void {
		const link = Dom.element('a');
		link.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
		link.download = name;
		link.click();
		URL.revokeObjectURL(link.href);
	}
};
