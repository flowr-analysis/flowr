import { Dom } from '../page-lib/dom';

/** the count on a tab, none for nothing found, which needs no saying */
const countOf = (count: number | undefined) => count === undefined || count === 0 ? [] : [Dom.element('b', 'pcount', String(count))];

/** A tab of the panel: its id, as links name it, and the label on it. */
export interface PanelTab {
	readonly id:    string
	readonly label: string
}

/**
 * The tabs of the panel, one pane each, in a fixed order. Only the selected pane shows, and only it has to be built:
 * the page asks {@link PanelTabs#selected} before it computes what a pane shows, and builds the pane again once the tab
 * is selected. Tabs that do not fit scroll sideways, by wheel as well, and the selected one scrolls into view.
 */
export class PanelTabs {
	private readonly bar = Dom.element('div', 'ptabs');
	private readonly panes = new Map<string, { readonly tab: HTMLElement, readonly pane: HTMLElement }>();

	/** `kept` are the tabs whose panes the page fills once and an analysis leaves alone */
	constructor(private readonly host: HTMLElement, private readonly order: readonly PanelTab[], private chosen: string, private readonly onSelect: (id: string) => void, private readonly kept: ReadonlySet<string> = new Set()) {
		this.bar.setAttribute('role', 'tablist');
		this.bar.setAttribute('aria-label', 'what flowR says about the script');
		this.bar.addEventListener('wheel', event => {
			if(event.deltaY !== 0 && this.bar.scrollWidth > this.bar.clientWidth) {
				event.preventDefault();
				this.bar.scrollLeft += event.deltaY;
			}
		}, { passive: false });
		host.before(this.bar);
	}

	get selected(): string {
		return this.chosen;
	}

	/** empties all panes, before an analysis builds them again; they stay in place, so nothing jumps or flickers */
	clear(): void {
		for(const [id, { pane }] of this.panes) {
			if(!this.kept.has(id)) {
				pane.replaceChildren();
			}
		}
	}

	/** the pane of the tab `id` (made if there is none yet), its tab showing `count` next to the label */
	pane(id: string, count?: number): HTMLElement {
		const known = this.panes.get(id);
		if(known !== undefined) {
			known.tab.querySelector('.pcount')?.remove();
			known.tab.append(...countOf(count));
			return known.pane;
		}
		const label = this.order.find(t => t.id === id)?.label ?? id;
		const tab = Dom.button('ptab', '', label, () => this.select(id));
		tab.setAttribute('role', 'tab');
		tab.append(label, ...countOf(count));
		const pane = Dom.element('div', 'ppane');
		pane.setAttribute('role', 'tabpanel');
		pane.dataset.tab = id;
		this.panes.set(id, { tab, pane });
		/* tabs and panes in the order of the tabs, whatever order the page builds them in */
		const ids = this.order.map(t => t.id).filter(t => this.panes.has(t));
		this.bar.replaceChildren(...ids.map(t => this.panes.get(t)?.tab as HTMLElement));
		this.host.replaceChildren(...ids.map(t => this.panes.get(t)?.pane as HTMLElement));
		this.show();
		return pane;
	}

	/** selects the tab `id`, which builds its pane if the page had not */
	select(id: string): void {
		if(id === this.chosen) {
			return;
		}
		this.chosen = id;
		this.show();
		this.onSelect(id);
	}

	private show(): void {
		const chosen = this.panes.has(this.chosen) ? this.chosen : this.order.find(t => this.panes.has(t.id))?.id;
		for(const [id, { tab, pane }] of this.panes) {
			tab.setAttribute('aria-selected', String(id === chosen));
			pane.hidden = id !== chosen;
			if(id === chosen) {
				tab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
			}
		}
	}
}
